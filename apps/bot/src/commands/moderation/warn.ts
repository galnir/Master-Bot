import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { trpcNode } from '../../trpc';

@ApplyOptions<Command.Options>({
	name: 'warn',
	description: 'Warn a member',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class WarnCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
				.addUserOption(option =>
					option
						.setName('user')
						.setDescription('The user to warn')
						.setRequired(true)
				)
				.addStringOption(option =>
					option
						.setName('reason')
						.setDescription('Reason for the warning')
						.setRequired(true)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const targetUser = interaction.options.getUser('user', true);
		const reason = interaction.options.getString('reason', true);

		if (targetUser.id === interaction.user.id) {
			return interaction.reply({ content: 'You cannot warn yourself.', ephemeral: true });
		}

		try {
			await trpcNode.warn.add.mutate({
				guildId: guild.id,
				userId: targetUser.id,
				moderator: interaction.user.tag,
				reason
			});

			const warnCount = await trpcNode.warn.count.query({
				guildId: guild.id,
				userId: targetUser.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Member Warned')
				.setColor('Yellow')
				.addFields(
					{ name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
					{ name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
					{ name: 'Total Warnings', value: warnCount.count.toString(), inline: true },
					{ name: 'Reason', value: reason, inline: false }
				)
				.setTimestamp();

			// Try to DM the user
			try {
				const dmEmbed = new EmbedBuilder()
					.setTitle(`You have been warned in ${guild.name}`)
					.setColor('Yellow')
					.addFields(
						{ name: 'Reason', value: reason },
						{ name: 'Total Warnings', value: warnCount.count.toString() }
					)
					.setTimestamp();

				await targetUser.send({ embeds: [dmEmbed] });
			} catch {
				// DMs may be disabled
			}

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to warn the user.', ephemeral: true });
		}
	}
}
