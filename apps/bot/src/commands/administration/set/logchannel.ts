import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetLogchannelCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubCommand: {
				parentCommandName: 'set',
				slashSubcommand: builder =>
					builder
						.setName('logchannel')
						.setDescription('Set the channel for server logs')
						.addChannelOption(opt =>
							opt
								.setName('channel')
								.setDescription('The channel for logs (leave empty to disable)')
								.setRequired(false)
						)
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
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
					.setColor(0xed4245)
					.setDescription('Logging has been disabled for this server.')
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			}

			const channel = guild.channels.cache.get(channelOption.id);
			if (!channel || !channel.isTextBased()) {
				return interaction.reply({
					content: ':x: Please select a text channel.',
					ephemeral: true
				});
			}

			await trpcNode.guild.setLogChannel.mutate({
				guildId: guild.id,
				logChannel: channelOption.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Log Channel Set')
				.setColor(0x57f287)
				.addFields(
					{ name: 'Channel', value: `<#${channelOption.id}>`, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to set log channel.', ephemeral: true });
		}
	}
}
