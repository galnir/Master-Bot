import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'mute',
	description: 'Timeout a member',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class MuteCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
				.addUserOption(option =>
					option
						.setName('user')
						.setDescription('The user to timeout')
						.setRequired(true)
				)
				.addStringOption(option =>
					option
						.setName('duration')
						.setDescription('Duration of the timeout')
						.setRequired(true)
						.addChoices(
							{ name: '1 minute', value: '1m' },
							{ name: '5 minutes', value: '5m' },
							{ name: '10 minutes', value: '10m' },
							{ name: '1 hour', value: '1h' },
							{ name: '1 day', value: '1d' },
							{ name: '1 week', value: '1w' }
						)
				)
				.addStringOption(option =>
					option
						.setName('reason')
						.setDescription('Reason for the timeout')
						.setRequired(false)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const targetUser = interaction.options.getUser('user', true);
		const durationStr = interaction.options.getString('duration', true);
		const reason = interaction.options.getString('reason') || 'No reason provided';

		const member = await guild.members.fetch(targetUser.id).catch(() => null);
		if (!member) {
			return interaction.reply({ content: 'User not found in this server.', ephemeral: true });
		}

		if (!member.moderatable) {
			return interaction.reply({
				content: 'I cannot timeout this user. They may have a higher role than me.',
				ephemeral: true
			});
		}

		const durationMs = this.parseDuration(durationStr);
		if (!durationMs) {
			return interaction.reply({ content: 'Invalid duration.', ephemeral: true });
		}

		try {
			await member.timeout(durationMs, reason);

			const embed = new EmbedBuilder()
				.setTitle('Member Timed Out')
				.setColor('Yellow')
				.addFields(
					{ name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
					{ name: 'Duration', value: durationStr, inline: true },
					{ name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
					{ name: 'Reason', value: reason, inline: false }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to timeout the user.', ephemeral: true });
		}
	}

	private parseDuration(str: string): number | null {
		const map: Record<string, number> = {
			'1m': 60_000,
			'5m': 5 * 60_000,
			'10m': 10 * 60_000,
			'1h': 3_600_000,
			'1d': 86_400_000,
			'1w': 604_800_000
		};
		return map[str] || null;
	}
}
