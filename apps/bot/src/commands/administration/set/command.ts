import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetCommandSubcommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubCommand: {
				parentCommandName: 'set',
				slashSubcommand: builder =>
					builder
						.setName('command')
						.setDescription('Enable or disable a command for this server')
						.addStringOption(opt =>
							opt
								.setName('target')
								.setDescription('The command to toggle')
								.setRequired(true)
								.setAutocomplete(true)
						)
						.addBooleanOption(opt =>
							opt
								.setName('enabled')
								.setDescription('Enable or disable the command')
								.setRequired(true)
						)
			}
		});
	}

	public override autocompleteRun(interaction: import('discord.js').AutocompleteInteraction) {
		const commands = interaction.client.application?.commands.cache;
		const focused = interaction.options.getFocused(true);

		if (focused.name === 'target') {
			const result = commands
				?.sorted((a, b) => a.name.localeCompare(b.name))
				.filter(c => c.name.startsWith(focused.value.toLowerCase()))
				.map(c => ({ name: c.name, value: c.name }))
				.slice(0, 25);

			return interaction.respond(result || []);
		}

		return interaction.respond([]);
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const commandName = interaction.options.getString('target', true).toLowerCase();
		const enabled = interaction.options.getBoolean('enabled', true);

		try {
			const { disabledCommands } = await trpcNode.command.getDisabledCommands.query({
				guildId: guild.id
			});

			const isCurrentlyDisabled = disabledCommands.includes(commandName);

			if (enabled && isCurrentlyDisabled) {
				await trpcNode.command.toggleCommand.mutate({
					guildId: guild.id,
					commandId: commandName,
					status: false
				});

				const embed = new EmbedBuilder()
					.setTitle('Command Enabled')
					.setColor(0x57f287)
					.addFields(
						{ name: 'Command', value: `\`/${commandName}\``, inline: true },
						{ name: 'Server', value: guild.name, inline: true }
					)
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			} else if (!enabled && !isCurrentlyDisabled) {
				await trpcNode.command.toggleCommand.mutate({
					guildId: guild.id,
					commandId: commandName,
					status: true
				});

				const embed = new EmbedBuilder()
					.setTitle('Command Disabled')
					.setColor(0xed4245)
					.addFields(
						{ name: 'Command', value: `\`/${commandName}\``, inline: true },
						{ name: 'Server', value: guild.name, inline: true }
					)
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			} else if (enabled && !isCurrentlyDisabled) {
				return interaction.reply({
					content: `:white_check_mark: \`/${commandName}\` is already enabled.`,
					ephemeral: true
				});
			} else {
				return interaction.reply({
					content: `:white_check_mark: \`/${commandName}\` is already disabled.`,
					ephemeral: true
				});
			}
		} catch {
			return interaction.reply({ content: ':x: Failed to toggle command.', ephemeral: true });
		}
	}
}
