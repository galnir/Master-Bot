import { ApplyOptions } from '@sapphire/decorators';
import { Listener, type ListenerOptions } from '@sapphire/framework';
import type { GuildMember, TextChannel } from 'discord.js';
import { trpcNode } from '../../trpc';

const DEFAULT_WELCOME_MESSAGE = "Welcome to **{server}**, {user}! We're glad to have you here 🎉";

@ApplyOptions<ListenerOptions>({
	name: 'guildMemberAdd'
})
export class GuildMemberListener extends Listener {
	public override async run(member: GuildMember): Promise<void> {
		try {
			// Do not send welcome messages for bot users
			if (member.user.bot) return;

			const guildQuery = await trpcNode.guild.getGuild.query({
				id: member.guild.id
			});

			if (!guildQuery || !guildQuery.guild) return;

			const { welcomeMessage, welcomeMessageEnabled, welcomeMessageChannel } = guildQuery.guild;

			// Do not send if welcome messages are disabled or no channel is set
			if (welcomeMessageEnabled === false || !welcomeMessageChannel) {
				return;
			}

			const channel = (await member.guild.channels.fetch(welcomeMessageChannel)) as TextChannel | null;
			if (!channel || !channel.isTextBased()) return;

			const rawText = (welcomeMessage && welcomeMessage.trim().length > 0)
				? welcomeMessage.trim()
				: DEFAULT_WELCOME_MESSAGE;

			const formattedMessage = rawText
				.replace(/\{user\}|\{mention\}/gi, `<@${member.id}>`)
				.replace(/\{username\}/gi, member.user.username)
				.replace(/\{server\}|\{guild\}/gi, member.guild.name);

			// Prepend user mention if custom text didn't include a user mention tag
			const finalContent = formattedMessage.includes(`<@${member.id}>`)
				? formattedMessage
				: `<@${member.id}> ${formattedMessage}`;

			await channel.send({ content: finalContent });
		} catch (error) {
			this.container.logger.error('Error sending welcome message:', error);
		}
	}
}
