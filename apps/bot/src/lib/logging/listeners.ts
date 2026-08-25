import { Client, Events, GuildMember } from 'discord.js';
import { sendLog, logEmbed } from './sendLog';
import { trpcNode } from '../../trpc';
import Logger from '../logger';

export function registerLoggingListeners(client: Client): void {
	client.on(Events.GuildMemberAdd, async (member: GuildMember) => {
		// Auto-role assignment
		try {
			const guildData = await trpcNode.guild.getGuild.query({ id: member.guild.id });
			if (guildData.guild?.autorole) {
				const role = member.guild.roles.cache.get(guildData.guild.autorole);
				if (role) {
					await member.roles.add(role).catch(() => null);
				}
			}
		} catch {
			// Guild may not exist in DB yet
		}

		const embed = logEmbed('Member Joined', 0x57f287)
			.addFields(
				{ name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
				{ name: 'Account Created', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
			)
			.setThumbnail(member.user.displayAvatarURL({ size: 256 }));

		await sendLog(client, member.guild.id, embed);
	});

	client.on(Events.GuildMemberRemove, async (member) => {
		if (member.partial) return;

		const embed = logEmbed('Member Left', 0xed4245)
			.addFields(
				{ name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
				{ name: 'Roles', value: member.roles.cache.filter(r => r.id !== member.guild.id).map(r => r.name).join(', ') || 'None', inline: false }
			)
			.setThumbnail(member.user.displayAvatarURL({ size: 256 }));

		await sendLog(client, member.guild.id, embed);
	});

	client.on(Events.GuildBanAdd, async (ban) => {
		const embed = logEmbed('Member Banned', 0xed4245)
			.addFields(
				{ name: 'User', value: `${ban.user.tag} (${ban.user.id})`, inline: true },
				{ name: 'Reason', value: ban.reason || 'No reason provided', inline: false }
			)
			.setThumbnail(ban.user.displayAvatarURL({ size: 256 }));

		await sendLog(client, ban.guild.id, embed);
	});

	client.on(Events.GuildBanRemove, async (ban) => {
		const embed = logEmbed('Member Unbanned', 0x57f287)
			.addFields(
				{ name: 'User', value: `${ban.user.tag} (${ban.user.id})`, inline: true }
			)
			.setThumbnail(ban.user.displayAvatarURL({ size: 256 }));

		await sendLog(client, ban.guild.id, embed);
	});

	client.on(Events.MessageDelete, async (message) => {
		if (!message.guild || !message.author) return;
		if (message.author.bot) return;

		const embed = logEmbed('Message Deleted', 0xed4245)
			.addFields(
				{ name: 'Author', value: `${message.author.tag} (${message.author.id})`, inline: true },
				{ name: 'Channel', value: `<#${message.channel.id}>`, inline: true },
				{ name: 'Content', value: message.content?.substring(0, 1024) || '*No content*', inline: false }
			);

		await sendLog(client, message.guild.id, embed);
	});

	client.on(Events.MessageUpdate, async (oldMessage, newMessage) => {
		if (!oldMessage.guild || !oldMessage.author) return;
		if (oldMessage.author.bot) return;
		if (oldMessage.content === newMessage.content) return;

		const embed = logEmbed('Message Edited', 0xfee75c)
			.addFields(
				{ name: 'Author', value: `${oldMessage.author.tag} (${oldMessage.author.id})`, inline: true },
				{ name: 'Channel', value: `<#${oldMessage.channel.id}>`, inline: true },
				{ name: 'Before', value: oldMessage.content?.substring(0, 512) || '*No content*', inline: false },
				{ name: 'After', value: newMessage.content?.substring(0, 512) || '*No content*', inline: false }
			);

		await sendLog(client, oldMessage.guild.id, embed);
	});

	client.on(Events.VoiceStateUpdate, async (oldState, newState) => {
		const member = newState.member || oldState.member;
		if (!member) return;

		const guild = member.guild;

		if (!oldState.channel && newState.channel) {
			const embed = logEmbed('Voice Channel Joined', 0x57f287)
				.addFields(
					{ name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
					{ name: 'Channel', value: `<#${newState.channel.id}>`, inline: true }
				);
			await sendLog(client, guild.id, embed);
		} else if (oldState.channel && !newState.channel) {
			const embed = logEmbed('Voice Channel Left', 0xed4245)
				.addFields(
					{ name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
					{ name: 'Channel', value: `<#${oldState.channel.id}>`, inline: true }
				);
			await sendLog(client, guild.id, embed);
		} else if (oldState.channel && newState.channel && oldState.channel.id !== newState.channel.id) {
			const embed = logEmbed('Voice Channel Moved', 0xfee75c)
				.addFields(
					{ name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
					{ name: 'From', value: `<#${oldState.channel.id}>`, inline: true },
					{ name: 'To', value: `<#${newState.channel.id}>`, inline: true }
				);
			await sendLog(client, guild.id, embed);
		}
	});

	Logger.info('Logging listeners registered');
}
