import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'kick',
	description: 'Kick a member from the server',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class KickCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
				.addUserOption(option =>
					option
						.setName('user')
						.setDescription('The user to kick')
						.setRequired(true)
				)
				.addStringOption(option =>
					option
						.setName('reason')
						.setDescription('Reason for the kick')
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
		const reason = interaction.options.getString('reason') || 'No reason provided';

		const member = await guild.members.fetch(targetUser.id).catch(() => null);
		if (!member) {
			return interaction.reply({ content: 'User not found in this server.', ephemeral: true });
		}

		if (!member.kickable) {
			return interaction.reply({
				content: 'I cannot kick this user. They may have a higher role than me.',
				ephemeral: true
			});
		}

		if (targetUser.id === interaction.user.id) {
			return interaction.reply({ content: 'You cannot kick yourself.', ephemeral: true });
		}

		try {
			await member.kick(reason);

			const embed = new EmbedBuilder()
				.setTitle('Member Kicked')
				.setColor('Orange')
				.addFields(
					{ name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
					{ name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
					{ name: 'Reason', value: reason, inline: false }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to kick the user.', ephemeral: true });
		}
	}
}
