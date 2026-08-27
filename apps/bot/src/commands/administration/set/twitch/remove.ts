import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { container } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetTwitchRemoveCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubcommandInGroup: {
				parentCommandName: 'set',
				groupName: 'twitch',
				slashSubcommand: builder =>
					builder
						.setName('remove')
						.setDescription('Remove a Twitch streamer from tracking')
						.addStringOption(opt =>
							opt
								.setName('streamer')
								.setDescription('The Twitch streamer name')
								.setRequired(true)
						)
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const { client } = container;
		const streamerName = interaction.options.getString('streamer', true);

		try {
			const user = await client.twitch.api.getUser({
				login: streamerName,
				token: client.twitch.auth.access_token
			});

			if (!user) {
				return interaction.reply({
					content: `:x: Twitch user **${streamerName}** not found.`,
					ephemeral: true
				});
			}

			const twitchData = await trpcNode.guild.getTwitchChannel.query({ guildId: guild.id });

			if (!twitchData.notifyList.includes(user.id)) {
				return interaction.reply({
					content: `:x: **${user.display_name}** is not being tracked.`,
					ephemeral: true
				});
			}

			const filteredNotifyList = twitchData.notifyList.filter(id => id !== user.id);
			await trpcNode.twitch.updateTwitchNotifications.mutate({
				guildId: guild.id,
				notifyList: filteredNotifyList
			});

			const notifyDB = await trpcNode.twitch.findUserById.query({ id: user.id });
			if (notifyDB.notification) {
				const filteredChannelIds = notifyDB.notification.channelIds.filter(
					id => id !== twitchData.twitchChannel
				);

				if (filteredChannelIds.length === 0) {
					await trpcNode.twitch.delete.mutate({ userId: user.id });
					delete client.twitch.notifyList[user.id];
				} else {
					await trpcNode.twitch.updateNotification.mutate({
						userId: user.id,
						channelIds: filteredChannelIds
					});
					if (client.twitch.notifyList[user.id]) {
						client.twitch.notifyList[user.id].sendTo = filteredChannelIds;
					}
				}
			}

			const embed = new EmbedBuilder()
				.setTitle('Streamer Removed')
				.setColor(0xed4245)
				.setDescription(`**${user.display_name}** has been removed from tracking.`)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to remove streamer.', ephemeral: true });
		}
	}
}
