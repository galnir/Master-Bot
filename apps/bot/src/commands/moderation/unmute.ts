import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'unmute',
	description: 'Remove a timeout from a member',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class UnmuteCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
				.addUserOption(option =>
					option
						.setName('user')
						.setDescription('The user to remove timeout from')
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

		const member = await guild.members.fetch(targetUser.id).catch(() => null);
		if (!member) {
			return interaction.reply({ content: 'User not found in this server.', ephemeral: true });
		}

		if (!member.isCommunicationDisabled()) {
			return interaction.reply({ content: 'This user is not timed out.', ephemeral: true });
		}

		try {
			await member.timeout(null, `Removed by ${interaction.user.tag}`);

			const embed = new EmbedBuilder()
				.setTitle('Timeout Removed')
				.setColor('Green')
				.addFields(
					{ name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
					{ name: 'Moderator', value: `${interaction.user.tag}`, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to remove timeout.', ephemeral: true });
		}
	}
}
