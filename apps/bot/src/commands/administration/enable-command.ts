import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { trpcNode } from '../../trpc';

@ApplyOptions<Command.Options>({
	name: 'enable-command',
	description: 'Enable a disabled command for this server',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class EnableCommandCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
				.addStringOption(option =>
					option
						.setName('command')
						.setDescription('The command to enable')
						.setRequired(true)
						.setAutocomplete(true)
				)
		);
	}

	public override async autocompleteRun(
		interaction: import('discord.js').AutocompleteInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return interaction.respond([]);

		try {
			const { disabledCommands } = await trpcNode.command.getDisabledCommands.query({
				guildId: guild.id
			});

			const focused = interaction.options.getFocused(true);
			const result = disabledCommands
				.filter(cmd => cmd.startsWith(focused.value.toLowerCase()))
				.map(cmd => ({ name: cmd, value: cmd }))
				.slice(0, 25);

			return interaction.respond(result);
		} catch {
			return interaction.respond([]);
		}
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const commandName = interaction.options.getString('command', true).toLowerCase();

		try {
			const { disabledCommands } = await trpcNode.command.getDisabledCommands.query({
				guildId: guild.id
			});

			if (!disabledCommands.includes(commandName)) {
				return interaction.reply({
					content: `Command \`/${commandName}\` is not disabled.`,
					ephemeral: true
				});
			}

			await trpcNode.command.toggleCommand.mutate({
				guildId: guild.id,
				commandId: commandName,
				status: false
			});

			const embed = new EmbedBuilder()
				.setTitle('Command Enabled')
				.setColor('Green')
				.addFields(
					{ name: 'Command', value: `\`/${commandName}\``, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to enable command.', ephemeral: true });
		}
	}
}
