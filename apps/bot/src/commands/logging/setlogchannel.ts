import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { trpcNode } from '../../trpc';

@ApplyOptions<Command.Options>({
	name: 'setlogchannel',
	description: 'Set the channel for server logs',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetLogChannelCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
				.addChannelOption(option =>
					option
						.setName('channel')
						.setDescription('The channel for logs (leave empty to disable)')
						.setRequired(false)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const channelOption = interaction.options.getChannel('channel');

		try {
			if (!channelOption) {
				await trpcNode.guild.setLogChannel.mutate({
					guildId: guild.id,
					logChannel: null
				});

				const embed = new EmbedBuilder()
					.setTitle('Log Channel Removed')
					.setColor('Red')
					.setDescription('Logging has been disabled for this server.')
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			}

			// Verify it's a text channel
			const channel = guild.channels.cache.get(channelOption.id);
			if (!channel || !channel.isTextBased()) {
				return interaction.reply({
					content: 'Please select a text channel.',
					ephemeral: true
				});
			}

			await trpcNode.guild.setLogChannel.mutate({
				guildId: guild.id,
				logChannel: channelOption.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Log Channel Set')
				.setColor('Green')
				.addFields(
					{ name: 'Channel', value: `<#${channelOption.id}>`, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to set log channel.', ephemeral: true });
		}
	}
}
