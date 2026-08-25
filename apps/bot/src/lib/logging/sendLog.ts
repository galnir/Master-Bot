import { EmbedBuilder, TextChannel, Client } from 'discord.js';
import { trpcNode } from '../../trpc';
import Logger from '../logger';

export async function sendLog(
	client: Client,
	guildId: string,
	embed: EmbedBuilder
): Promise<void> {
	try {
		const guildData = await trpcNode.guild.getLogging.query({ guildId });

		if (!guildData.enabled || !guildData.logChannel) return;

		const guild = client.guilds.cache.get(guildId);
		if (!guild) return;

		const channel = guild.channels.cache.get(guildData.logChannel);
		if (!channel || !channel.isTextBased()) return;

		const logChannel = channel as TextChannel;
		await logChannel.send({ embeds: [embed.setTimestamp()] });
	} catch (err) {
		Logger.error(`Failed to send log in guild ${guildId}: ${err}`);
	}
}

export function logEmbed(title: string, color: number = 0x5865f2): EmbedBuilder {
	return new EmbedBuilder()
		.setTitle(title)
		.setColor(color)
		.setTimestamp();
}
