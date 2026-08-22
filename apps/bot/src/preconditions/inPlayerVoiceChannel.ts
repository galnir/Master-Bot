import { ApplyOptions } from '@sapphire/decorators';
import {
	Precondition,
	type PreconditionOptions,
	type PreconditionResult
} from '@sapphire/framework';
import type {
	ChatInputCommandInteraction,
	GuildMember,
	VoiceBasedChannel
} from 'discord.js';
import { container } from '@sapphire/framework';

@ApplyOptions<PreconditionOptions>({
	name: 'inPlayerVoiceChannel'
})
export class inPlayerVoiceChannel extends Precondition {
	public override chatInputRun(
		interaction: ChatInputCommandInteraction
	): PreconditionResult {
		const member = interaction.member as GuildMember;
		// this precondition comes after a precondition that makes sure the user is in a voice channel
		const voiceChannel = member.voice!.channel as VoiceBasedChannel;

		const { client } = container;
		const player = client.music.players.get(interaction.guildId!);

		if (player?.voiceChannelId && player.voiceChannelId !== voiceChannel.id) {
			return this.error({
				message: `You're in the wrong channel! Join <#${player.voiceChannelId}>`
			});
		}

		return this.ok();
	}
}

declare module '@sapphire/framework' {
	export interface Preconditions {
		inPlayerVoiceChannel: never;
	}
}
