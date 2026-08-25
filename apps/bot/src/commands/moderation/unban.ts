import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'unban',
	description: 'Unban a user from the server',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class UnbanCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
				.addStringOption(option =>
					option
						.setName('user-id')
						.setDescription('The user ID to unban')
						.setRequired(true)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const userId = interaction.options.getString('user-id', true);

		try {
			const ban = await guild.bans.fetch(userId).catch(() => null);
			if (!ban) {
				return interaction.reply({ content: 'User is not banned.', ephemeral: true });
			}

			await guild.members.unban(userId);

			const embed = new EmbedBuilder()
				.setTitle('Member Unbanned')
				.setColor('Green')
				.addFields(
					{ name: 'User', value: `${ban.user.tag} (${ban.user.id})`, inline: true },
					{ name: 'Moderator', value: `${interaction.user.tag}`, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to unban the user. Check the user ID.', ephemeral: true });
		}
	}
}
