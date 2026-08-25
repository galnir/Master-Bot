import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits, TextChannel } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'purge',
	description: 'Delete messages from the channel',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class PurgeCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
				.addIntegerOption(option =>
					option
						.setName('amount')
						.setDescription('Number of messages to delete (1-100)')
						.setMinValue(1)
						.setMaxValue(100)
						.setRequired(true)
				)
				.addUserOption(option =>
					option
						.setName('user')
						.setDescription('Only delete messages from this user')
						.setRequired(false)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const channel = interaction.channel as TextChannel | null;
		if (!channel) return;

		const amount = interaction.options.getInteger('amount', true);
		const targetUser = interaction.options.getUser('user');

		await interaction.deferReply({ ephemeral: true });

		try {
			const messages = await channel.messages.fetch({ limit: amount });
			const filtered = targetUser
				? messages.filter(m => m.author.id === targetUser.id)
				: messages;

			const deleted = await channel.bulkDelete(filtered, true);

			const embed = new EmbedBuilder()
				.setTitle('Messages Purged')
				.setColor('Green')
				.addFields(
					{ name: 'Channel', value: `<#${channel.id}>`, inline: true },
					{ name: 'Deleted', value: deleted.size.toString(), inline: true },
					{
						name: 'Filtered By',
						value: targetUser ? `${targetUser.tag}` : 'All users',
						inline: true
					}
				)
				.setTimestamp();

			return interaction.editReply({ embeds: [embed] });
		} catch {
			return interaction.editReply({
				content: 'Failed to delete messages. Messages older than 14 days cannot be bulk-deleted.'
			});
		}
	}
}
