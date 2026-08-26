import { ApplyOptions } from '@sapphire/decorators';
import { Command, CommandOptions, container } from '@sapphire/framework';
import {
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle,
	EmbedBuilder,
	StringSelectMenuBuilder,
	type StringSelectMenuInteraction,
	type ButtonInteraction,
	type ChatInputCommandInteraction
} from 'discord.js';
import { readFileSync } from 'fs';
import { join } from 'path';
import { trpcNode } from '../../trpc';

interface CommandInfo {
	name: string;
	description: string;
	options: { name: string; description: string }[];
	category: string;
}

interface CategoryMeta {
	name: string;
	emoji: string;
	color: number;
	description: string;
}

interface CommandDetail {
	extended?: string;
	examples?: string[];
}

// Dynamically loaded from resources/help/categories.json
let CATEGORIES: Record<string, CategoryMeta> = {};
let COMMAND_DETAILS: Record<string, CommandDetail> = {};

function loadHelpContent(): void {
	try {
		const basePath = join(__dirname, '..', '..', 'resources', 'help');
		const rawCats = readFileSync(join(basePath, 'categories.json'), 'utf-8');
		CATEGORIES = JSON.parse(rawCats);
	} catch {
		// Fallback — should never happen if files are present
		CATEGORIES = {
			other: { name: 'Other', emoji: '❓', color: 0x95a5a6, description: 'Miscellaneous commands.' }
		};
	}
	try {
		const basePath = join(__dirname, '..', '..', 'resources', 'help');
		const rawCmds = readFileSync(join(basePath, 'command-details.json'), 'utf-8');
		COMMAND_DETAILS = JSON.parse(rawCmds);
	} catch {
		COMMAND_DETAILS = {};
	}
}

loadHelpContent();

@ApplyOptions<CommandOptions>({
	name: 'help',
	description: 'Browse all commands with interactive navigation',
	preconditions: ['isCommandDisabled']
})
export class HelpCommand extends Command {
	private userStates = new Map<string, { view: string; category?: string }>();

	public override registerApplicationCommands(registry: Command.Registry): void {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.addStringOption(option =>
					option
						.setName('command-name')
						.setDescription('Which command would you like to know about?')
						.setRequired(false)
						.setAutocomplete(true)
				)
		);
	}

	public override autocompleteRun(interaction: import('discord.js').AutocompleteInteraction) {
		const commands = interaction.client.application?.commands.cache;
		const focused = interaction.options.getFocused(true);
		const result = commands
			?.sorted((a, b) => a.name.localeCompare(b.name))
			.filter(c => c.name.startsWith(focused.value.toLowerCase()))
			.map(c => ({ name: c.name, value: c.name }))
			.slice(0, 25);

		return interaction.respond(result || []);
	}

	public override async chatInputRun(
		interaction: ChatInputCommandInteraction
	) {
		const query = interaction.options.getString('command-name')?.toLowerCase();

		if (query) {
			return this.showCommandDetail(interaction, query);
		}

		return this.showMainHub(interaction);
	}

	private getCommands(): CommandInfo[] {
		const { client } = container;
		const commands: CommandInfo[] = [];

		client.application?.commands.cache.forEach(cmd => {
			const category = this.getCategoryFromPath(cmd);
			commands.push({
				name: cmd.name,
				description: cmd.description,
				options: cmd.options.map(o => ({ name: o.name, description: o.description })),
				category
			});
		});

		return commands.sort((a, b) => a.name.localeCompare(b.name));
	}

	private async getDisabledCommandIds(guildId: string): Promise<Set<string>> {
		try {
			const data = await trpcNode.command.getDisabledCommands.query({ guildId });
			return new Set(data.disabledCommands);
		} catch {
			return new Set();
		}
	}

	private getCategoryFromPath(cmd: import('discord.js').ApplicationCommand): string {
		const cmdPath = (cmd as any).filePath as string | undefined;
		if (!cmdPath) return 'other';

		const match = cmdPath.match(/commands\/([^/]+)\//);
		return match ? match[1] : 'other';
	}

	private getCommandsByCategory(category: string, disabledIds?: Set<string>): CommandInfo[] {
		let cmds = this.getCommands().filter(c => c.category === category);
		if (disabledIds && disabledIds.size > 0) {
			cmds = cmds.filter(c => !disabledIds.has(c.name));
		}
		return cmds;
	}

	private buildMainHubEmbed(totalCommands: number, categoryCounts: Record<string, number>): EmbedBuilder {
		const description = Object.entries(CATEGORIES)
			.filter(([key]) => categoryCounts[key])
			.map(([key, cat]) => `${cat.emoji} **${cat.name}** — ${categoryCounts[key]} commands`)
			.join('\n');

		return new EmbedBuilder()
			.setTitle('Master-Bot Help')
			.setThumbnail(container.client.user?.displayAvatarURL({ size: 256 }) || null)
			.setColor(0x5865f2)
			.setDescription(
				`${totalCommands} commands across ${Object.keys(categoryCounts).length} categories\n\n` +
				description +
				'\n\nSelect a category or use the menu below to browse commands.'
			)
			.setTimestamp();
	}

	private buildCategoryButtons(categoryCounts: Record<string, number>): ActionRowBuilder<ButtonBuilder>[] {
		const activeCategories = Object.entries(CATEGORIES)
			.filter(([key]) => categoryCounts[key])
			.slice(0, 9);

		const rows: ActionRowBuilder<ButtonBuilder>[] = [];
		for (let i = 0; i < activeCategories.length; i += 3) {
			const row = new ActionRowBuilder<ButtonBuilder>();
			for (const [key, cat] of activeCategories.slice(i, i + 3)) {
				row.addComponents(
					new ButtonBuilder()
						.setCustomId(`help_cat_${key}`)
						.setLabel(`${cat.emoji} ${cat.name}`)
						.setStyle(ButtonStyle.Secondary)
				);
			}
			rows.push(row);
		}

		return rows;
	}

	private buildCommandSelectMenu(category?: string, disabledIds?: Set<string>): ActionRowBuilder<StringSelectMenuBuilder> {
		const commands = category
			? this.getCommandsByCategory(category, disabledIds)
			: this.getCommands().filter(c => !disabledIds?.has(c.name));
		const options = commands.slice(0, 25).map(cmd => ({
			label: `/${cmd.name}`,
			description: cmd.description.substring(0, 100),
			value: cmd.name
		}));

		return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
			new StringSelectMenuBuilder()
				.setCustomId('help_select')
				.setPlaceholder(category ? `Select a ${CATEGORIES[category]?.name || category} command...` : 'Select a command...')
				.addOptions(options.length > 0 ? options : [{ label: 'No commands available', value: '__none__' }])
		);
	}

	private async showMainHub(
		interaction: ChatInputCommandInteraction
	): Promise<void> {
		const guildId = interaction.guildId;
		const disabledIds = guildId ? await this.getDisabledCommandIds(guildId) : new Set<string>();

		this.userStates.set(interaction.user.id, { view: 'main' });

		const allCommands = this.getCommands().filter(c => !disabledIds.has(c.name));
		const counts: Record<string, number> = {};
		for (const cmd of allCommands) {
			counts[cmd.category] = (counts[cmd.category] || 0) + 1;
		}

		const embed = this.buildMainHubEmbed(allCommands.length, counts);
		const buttons = this.buildCategoryButtons(counts);
		const selectMenu = this.buildCommandSelectMenu(undefined, disabledIds);

		const reply = await interaction.reply({ embeds: [embed], components: [...buttons, selectMenu], fetchReply: true });

		this.setupMainHubCollector(reply, interaction.user.id, disabledIds);
	}

	private setupMainHubCollector(
		reply: import('discord.js').Message,
		userId: string,
		disabledIds: Set<string>
	): void {
		const collector = reply.createMessageComponentCollector({ time: 120000 });

		collector.on('collect', async (i) => {
			if (i.user.id !== userId) {
				i.reply({ content: 'This is not for you!', ephemeral: true });
				return;
			}

			if (i.isButton()) {
				const category = i.customId.replace('help_cat_', '');
				this.userStates.set(i.user.id, { view: 'category', category });
				await this.showCategory(i, category, disabledIds);
			} else if (i.isStringSelectMenu()) {
				const commandName = i.values[0];
				if (commandName === '__none__') return;
				await this.showCommandDetailFromComponent(i, commandName, undefined, disabledIds);
			}
		});

		collector.on('end', () => {
			this.userStates.delete(userId);
		});
	}

	private async showCategory(
		interaction: ButtonInteraction,
		category: string,
		disabledIds: Set<string>
	): Promise<void> {
		const cat = CATEGORIES[category] || { name: category, emoji: '❓', color: 0x95a5a6, description: '' };
		const commands = this.getCommandsByCategory(category, disabledIds);

		const description = commands.length > 0
			? commands.map(cmd => `**/${cmd.name}** — ${cmd.description}`).join('\n')
			: 'No commands available in this category.';

		const embed = new EmbedBuilder()
			.setTitle(`${cat.emoji} ${cat.name} Commands`)
			.setColor(cat.color)
			.setDescription(description)
			.setFooter({ text: cat.description || 'Select a command or go back' })
			.setTimestamp();

		const backRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
			new ButtonBuilder()
				.setCustomId('help_back')
				.setLabel('◀ Back')
				.setStyle(ButtonStyle.Primary)
		);

		const selectMenu = this.buildCommandSelectMenu(category, disabledIds);

		const reply = await interaction.update({
			embeds: [embed],
			components: [backRow, selectMenu],
			fetchReply: true
		});

		const collector = reply.createMessageComponentCollector({ time: 120000 });

		collector.on('collect', async (i) => {
			if (i.user.id !== interaction.user.id) {
				i.reply({ content: 'This is not for you!', ephemeral: true });
				return;
			}

			if (i.isButton() && i.customId === 'help_back') {
				await this.showMainHubFromButton(i, disabledIds);
			} else if (i.isStringSelectMenu()) {
				const commandName = i.values[0];
				if (commandName === '__none__') return;
				await this.showCommandDetailFromComponent(i, commandName, category, disabledIds);
			}
		});

		collector.on('end', () => {
			this.userStates.delete(interaction.user.id);
		});
	}

	private async showMainHubFromButton(
		interaction: ButtonInteraction,
		disabledIds: Set<string>
	): Promise<void> {
		this.userStates.set(interaction.user.id, { view: 'main' });

		const allCommands = this.getCommands().filter(c => !disabledIds.has(c.name));
		const counts: Record<string, number> = {};
		for (const cmd of allCommands) {
			counts[cmd.category] = (counts[cmd.category] || 0) + 1;
		}

		const embed = this.buildMainHubEmbed(allCommands.length, counts);
		const buttons = this.buildCategoryButtons(counts);
		const selectMenu = this.buildCommandSelectMenu(undefined, disabledIds);

		const reply = await interaction.update({
			embeds: [embed],
			components: [...buttons, selectMenu],
			fetchReply: true
		});

		this.setupMainHubCollector(reply, interaction.user.id, disabledIds);
	}

	private async showCommandDetail(
		interaction: ChatInputCommandInteraction,
		commandName: string
	): Promise<void> {
		const commands = this.getCommands();
		const command = commands.find(c => c.name === commandName);

		if (!command) {
			interaction.reply({ content: `Command \`/${commandName}\` not found.`, ephemeral: true });
			return;
		}

		const embed = this.buildCommandEmbed(command);
		const backRow = this.buildBackRow();

		const state = this.userStates.get(interaction.user.id);
		if (state?.category) {
			backRow.addComponents(
				new ButtonBuilder()
					.setCustomId(`help_cat_${state.category}`)
					.setLabel(`${CATEGORIES[state.category]?.emoji || ''} ${CATEGORIES[state.category]?.name || state.category}`)
					.setStyle(ButtonStyle.Secondary)
			);
		}

		const reply = await interaction.reply({ embeds: [embed], components: [backRow], fetchReply: true });

		this.setupDetailCollector(reply, interaction.user.id, state?.category);
	}

	private async showCommandDetailFromComponent(
		interaction: StringSelectMenuInteraction,
		commandName: string,
		returnCategory?: string,
		disabledIds?: Set<string>
	): Promise<void> {
		const commands = this.getCommands().filter(c => !disabledIds?.has(c.name));
		const command = commands.find(c => c.name === commandName);

		if (!command) {
			interaction.reply({ content: `Command \`/${commandName}\` not found.`, ephemeral: true });
			return;
		}

		const embed = this.buildCommandEmbed(command);
		const backRow = this.buildBackRow();

		const category = returnCategory || this.userStates.get(interaction.user.id)?.category;
		if (category) {
			backRow.addComponents(
				new ButtonBuilder()
					.setCustomId(`help_cat_${category}`)
					.setLabel(`${CATEGORIES[category]?.emoji || ''} ${CATEGORIES[category]?.name || category}`)
					.setStyle(ButtonStyle.Secondary)
			);
		}

		const reply = await interaction.update({
			embeds: [embed],
			components: [backRow],
			fetchReply: true
		});

		this.setupDetailCollector(reply, interaction.user.id, category);
	}

	private buildCommandEmbed(command: CommandInfo): EmbedBuilder {
		const cat = CATEGORIES[command.category] || { name: command.category, emoji: '❓', color: 0x95a5a6 };
		const detail = COMMAND_DETAILS[command.name];

		let content = command.description;

		if (detail?.extended) {
			content += `\n\n${detail.extended}`;
		}

		if (command.options.length > 0) {
			content += '\n\n**Options:**\n' +
				command.options.map(o => `• **${o.name}** — ${o.description}`).join('\n');
		}

		if (detail?.examples && detail.examples.length > 0) {
			content += '\n\n**Examples:**\n' +
				detail.examples.map(e => `\`${e}\``).join('\n');
		}

		return new EmbedBuilder()
			.setTitle(`${cat.emoji} /${command.name}`)
			.setColor(cat.color)
			.setDescription(content)
			.setFooter({ text: `Category: ${cat.name}` })
			.setTimestamp();
	}

	private buildBackRow(): ActionRowBuilder<ButtonBuilder> {
		return new ActionRowBuilder<ButtonBuilder>().addComponents(
			new ButtonBuilder()
				.setCustomId('help_back')
				.setLabel('◀ Back')
				.setStyle(ButtonStyle.Primary)
		);
	}

	private setupDetailCollector(
		reply: import('discord.js').Message,
		userId: string,
		returnCategory?: string
	): void {
		const collector = reply.createMessageComponentCollector({ time: 120000 });

		collector.on('collect', async (i) => {
			if (i.user.id !== userId) {
				i.reply({ content: 'This is not for you!', ephemeral: true });
				return;
			}

			if (i.isButton() && i.customId === 'help_back') {
				if (returnCategory) {
					const disabledIds = await this.getDisabledCommandIds(i.guildId ?? '');
					this.userStates.set(i.user.id, { view: 'category', category: returnCategory });
					await this.showCategory(i, returnCategory, disabledIds);
				} else {
					const disabledIds = await this.getDisabledCommandIds(i.guildId ?? '');
					await this.showMainHubFromButton(i, disabledIds);
				}
			} else if (i.isButton() && i.customId.startsWith('help_cat_')) {
				const category = i.customId.replace('help_cat_', '');
				const disabledIds = await this.getDisabledCommandIds(i.guildId ?? '');
				this.userStates.set(i.user.id, { view: 'category', category });
				await this.showCategory(i, category, disabledIds);
			}
		});

		collector.on('end', () => {
			this.userStates.delete(userId);
		});
	}
}
