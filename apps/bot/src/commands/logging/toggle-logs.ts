import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { trpcNode } from '../../trpc';

@ApplyOptions<Command.Options>({
	name: 'toggle-logs',
	description: 'Enable or disable server logging',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class ToggleLogsCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
				.addBooleanOption(option =>
					option
						.setName('enabled')
						.setDescription('Enable or disable logging')
						.setRequired(true)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const enabled = interaction.options.getBoolean('enabled', true);

		try {
			// Check if log channel is set
			const logging = await trpcNode.guild.getLogging.query({ guildId: guild.id });

			if (enabled && !logging.logChannel) {
				return interaction.reply({
					content: 'You must set a log channel first with `/setlogchannel`.',
					ephemeral: true
				});
			}

			await trpcNode.guild.setLoggingEnabled.mutate({
				guildId: guild.id,
				enabled
			});

			const embed = new EmbedBuilder()
				.setTitle(enabled ? 'Logging Enabled' : 'Logging Disabled')
				.setColor(enabled ? 0x57f287 : 0xed4245)
				.addFields(
					{ name: 'Status', value: enabled ? 'Enabled' : 'Disabled', inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to toggle logging.', ephemeral: true });
		}
	}
}
