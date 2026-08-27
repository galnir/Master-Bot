import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { container } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetTwitchAddCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubcommandInGroup: {
				parentCommandName: 'set',
				groupName: 'twitch',
				slashSubcommand: builder =>
					builder
						.setName('add')
						.setDescription('Add a Twitch streamer to track')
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
			const targetChannelId = twitchData.twitchChannel;

			if (!targetChannelId) {
				return interaction.reply({
					content: ':x: No Twitch notification channel set. Use `/set twitch channel` first.',
					ephemeral: true
				});
			}

			const targetChannel = guild.channels.cache.get(targetChannelId);
			if (!targetChannel || !targetChannel.isTextBased()) {
				return interaction.reply({
					content: ':x: The configured Twitch channel is no longer valid. Use `/set twitch channel` to set a new one.',
					ephemeral: true
				});
			}

			if (twitchData.notifyList.includes(user.id)) {
				return interaction.reply({
					content: `:x: **${user.display_name}** is already being tracked.`,
					ephemeral: true
				});
			}

			const { notify } = await import('../../../../lib/twitch/notifyChannels.js');

			if (client.twitch.notifyList[user.id]) {
				client.twitch.notifyList[user.id].sendTo = [
					...client.twitch.notifyList[user.id].sendTo,
					targetChannelId
				];
			} else {
				client.twitch.notifyList[user.id] = {
					sendTo: [targetChannelId],
					live: false,
					logo: user.profile_image_url,
					messageSent: false,
					messageHandler: {}
				};
			}

			await trpcNode.twitch.create.mutate({
				userId: user.id,
				userImage: user.profile_image_url,
				channelId: targetChannelId,
				sendTo: client.twitch.notifyList[user.id].sendTo
			});

			const newNotifyList = [...twitchData.notifyList, user.id];
			await trpcNode.twitch.createViaTwitchNotification.mutate({
				name: guild.name,
				guildId: guild.id,
				notifyList: newNotifyList,
				ownerId: guild.ownerId,
				userId: interaction.user.id
			});

			const newQuery: string[] = Object.keys(client.twitch.notifyList);
			await notify(newQuery);

			const embed = new EmbedBuilder()
				.setTitle('Streamer Added')
				.setColor(0x57f287)
				.addFields(
					{ name: 'Streamer', value: `**${user.display_name}**`, inline: true },
					{ name: 'Channel', value: `<#${targetChannelId}>`, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch (error: any) {
			if (error.status === 400) {
				return interaction.reply({
					content: `:x: "${streamerName}" is not a valid Twitch username.`,
					ephemeral: true
				});
			}
			return interaction.reply({ content: ':x: Failed to add streamer.', ephemeral: true });
		}
	}
}
