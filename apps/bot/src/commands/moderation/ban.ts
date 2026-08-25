import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'ban',
	description: 'Ban a member from the server',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class BanCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
				.addUserOption(option =>
					option
						.setName('user')
						.setDescription('The user to ban')
						.setRequired(true)
				)
				.addStringOption(option =>
					option
						.setName('reason')
						.setDescription('Reason for the ban')
						.setRequired(false)
				)
				.addIntegerOption(option =>
					option
						.setName('days')
						.setDescription('Number of days of messages to delete (0-7)')
						.setMinValue(0)
						.setMaxValue(7)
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
		const days = interaction.options.getInteger('days') || 0;

		if (targetUser.id === interaction.user.id) {
			return interaction.reply({ content: 'You cannot ban yourself.', ephemeral: true });
		}

		const member = await guild.members.fetch(targetUser.id).catch(() => null);
		if (member && !member.bannable) {
			return interaction.reply({
				content: 'I cannot ban this user. They may have a higher role than me.',
				ephemeral: true
			});
		}

		try {
			await guild.members.ban(targetUser, { deleteMessageSeconds: days * 86400, reason });

			const embed = new EmbedBuilder()
				.setTitle('Member Banned')
				.setColor('Red')
				.addFields(
					{ name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
					{ name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
					{ name: 'Reason', value: reason, inline: false },
					{ name: 'Messages Deleted', value: `${days} day(s)`, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to ban the user.', ephemeral: true });
		}
	}
}
