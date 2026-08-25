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

interface CommandInfo {
	name: string;
	description: string;
	options: { name: string; description: string }[];
	category: string;
}

const CATEGORIES: Record<string, { name: string; emoji: string; color: number }> = {
	info: { name: 'Info', emoji: 'ℹ️', color: 0x5865f2 },
	music: { name: 'Music', emoji: '🎵', color: 0x57f287 },
	gifs: { name: 'GIFs', emoji: '🖼️', color: 0x9b59b6 },
	fun: { name: 'Fun', emoji: '🎲', color: 0xf1c40f },
	moderation: { name: 'Moderation', emoji: '🛡️', color: 0xe67e22 },
	administration: { name: 'Administration', emoji: '⚙️', color: 0xe74c3c },
	logging: { name: 'Logging', emoji: '📋', color: 0x1abc9c },
	twitch: { name: 'Twitch', emoji: '📺', color: 0x9146ff },
	other: { name: 'Other', emoji: '❓', color: 0x95a5a6 }
};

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

	private getCategoryFromPath(cmd: import('discord.js').ApplicationCommand): string {
		const cmdPath = (cmd as any).filePath as string | undefined;
		if (!cmdPath) return 'other';

		const match = cmdPath.match(/commands\/([^/]+)\//);
		return match ? match[1] : 'other';
	}

	private getCommandsByCategory(category: string): CommandInfo[] {
		return this.getCommands().filter(c => c.category === category);
	}

	private getCategoryCounts(): Record<string, number> {
		const counts: Record<string, number> = {};
		for (const cmd of this.getCommands()) {
			counts[cmd.category] = (counts[cmd.category] || 0) + 1;
		}
		return counts;
	}

	private buildMainHubEmbed(): EmbedBuilder {
		const counts = this.getCategoryCounts();
		const total = Object.values(counts).reduce((a, b) => a + b, 0);

		const description = Object.entries(CATEGORIES)
			.filter(([key]) => counts[key])
			.map(([key, cat]) => `${cat.emoji} **${cat.name}** — ${counts[key]} commands`)
			.join('\n');

		return new EmbedBuilder()
			.setTitle('Master-Bot Help')
			.setThumbnail(container.client.user?.displayAvatarURL({ size: 256 }) || null)
			.setColor(0x5865f2)
			.setDescription(`${total} commands across ${Object.keys(counts).length} categories\n\n${description}`)
			.setFooter({ text: 'Select a category or use the menu below' })
			.setTimestamp();
	}

	private buildCategoryButtons(): ActionRowBuilder<ButtonBuilder>[] {
		const counts = this.getCategoryCounts();
		const activeCategories = Object.entries(CATEGORIES)
			.filter(([key]) => counts[key])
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

	private buildCommandSelectMenu(category?: string): ActionRowBuilder<StringSelectMenuBuilder> {
		const commands = category ? this.getCommandsByCategory(category) : this.getCommands();
		const options = commands.slice(0, 25).map(cmd => ({
			label: `/${cmd.name}`,
			description: cmd.description.substring(0, 100),
			value: cmd.name
		}));

		return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
			new StringSelectMenuBuilder()
				.setCustomId('help_select')
				.setPlaceholder(category ? `Select a ${CATEGORIES[category]?.name || category} command...` : 'Select a command...')
				.addOptions(options)
		);
	}

	private async showMainHub(
		interaction: ChatInputCommandInteraction
	): Promise<void> {
		this.userStates.set(interaction.user.id, { view: 'main' });

		const embed = this.buildMainHubEmbed();
		const buttons = this.buildCategoryButtons();
		const selectMenu = this.buildCommandSelectMenu();

		const reply = await interaction.reply({ embeds: [embed], components: [...buttons, selectMenu], fetchReply: true });

		this.setupMainHubCollector(reply, interaction.user.id);
	}

	private setupMainHubCollector(
		reply: import('discord.js').Message,
		userId: string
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
				await this.showCategory(i, category);
			} else if (i.isStringSelectMenu()) {
				const commandName = i.values[0];
				await this.showCommandDetailFromComponent(i, commandName);
			}
		});

		collector.on('end', () => {
			this.userStates.delete(userId);
		});
	}

	private async showCategory(
		interaction: ButtonInteraction,
		category: string
	): Promise<void> {
		const cat = CATEGORIES[category] || { name: category, emoji: '❓', color: 0x95a5a6 };
		const commands = this.getCommandsByCategory(category);

		const description = commands
			.map(cmd => `**/${cmd.name}** — ${cmd.description}`)
			.join('\n');

		const embed = new EmbedBuilder()
			.setTitle(`${cat.emoji} ${cat.name} Commands`)
			.setColor(cat.color)
			.setDescription(description || 'No commands in this category.')
			.setFooter({ text: 'Select a command or go back' })
			.setTimestamp();

		const backRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
			new ButtonBuilder()
				.setCustomId('help_back')
				.setLabel('◀ Back')
				.setStyle(ButtonStyle.Primary)
		);

		const selectMenu = this.buildCommandSelectMenu(category);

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
				await this.showMainHubFromButton(i);
			} else if (i.isStringSelectMenu()) {
				const commandName = i.values[0];
				await this.showCommandDetailFromComponent(i, commandName, category);
			}
		});

		collector.on('end', () => {
			this.userStates.delete(interaction.user.id);
		});
	}

	private async showMainHubFromButton(
		interaction: ButtonInteraction
	): Promise<void> {
		this.userStates.set(interaction.user.id, { view: 'main' });

		const embed = this.buildMainHubEmbed();
		const buttons = this.buildCategoryButtons();
		const selectMenu = this.buildCommandSelectMenu();

		const reply = await interaction.update({
			embeds: [embed],
			components: [...buttons, selectMenu],
			fetchReply: true
		});

		this.setupMainHubCollector(reply, interaction.user.id);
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
		returnCategory?: string
	): Promise<void> {
		const commands = this.getCommands();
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

		let optionsText = '';
		if (command.options.length > 0) {
			optionsText = '\n\n**Options:**\n' +
				command.options.map(o => `• **${o.name}** — ${o.description}`).join('\n');
		}

		return new EmbedBuilder()
			.setTitle(`${cat.emoji} /${command.name}`)
			.setColor(cat.color)
			.setDescription(`${command.description}${optionsText}`)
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
					this.userStates.set(i.user.id, { view: 'category', category: returnCategory });
					await this.showCategory(i, returnCategory);
				} else {
					await this.showMainHubFromButton(i);
				}
			} else if (i.isButton() && i.customId.startsWith('help_cat_')) {
				const category = i.customId.replace('help_cat_', '');
				this.userStates.set(i.user.id, { view: 'category', category });
				await this.showCategory(i, category);
			}
		});

		collector.on('end', () => {
			this.userStates.delete(userId);
		});
	}
}
