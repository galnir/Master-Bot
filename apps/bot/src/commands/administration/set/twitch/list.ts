import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { container } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetTwitchListCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubcommandInGroup: {
				parentCommandName: 'set',
				groupName: 'twitch',
				slashSubcommand: builder =>
					builder
						.setName('list')
						.setDescription('Show all tracked Twitch streamers')
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const { client } = container;

		try {
			const twitchData = await trpcNode.guild.getTwitchChannel.query({ guildId: guild.id });

			if (twitchData.notifyList.length === 0) {
				return interaction.reply({
					content: ':x: No streamers are being tracked. Use `/set twitch add` to add one.',
					ephemeral: true
				});
			}

			const users = await client.twitch.api.getUsers({
				ids: twitchData.notifyList,
				token: client.twitch.auth.access_token
			});

			const description = users.map(
				(user: any) => `**${user.display_name}**`
			).join('\n');

			const embed = new EmbedBuilder()
				.setTitle('Tracked Twitch Streamers')
				.setColor(0x9146ff)
				.setDescription(description)
				.setFooter({
					text: twitchData.twitchChannel
						? `Notifications sent to <#${twitchData.twitchChannel}>`
						: 'No notification channel set'
				})
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to fetch streamer list.', ephemeral: true });
		}
	}
}
