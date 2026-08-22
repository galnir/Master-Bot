import { ApplyOptions } from '@sapphire/decorators';
import { Command, CommandOptions } from '@sapphire/framework';
import { container } from '@sapphire/framework';

@ApplyOptions<CommandOptions>({
	name: 'karaoke',
	description: 'Turn the playing track to karaoke',
	preconditions: [
		'GuildOnly',
		'isCommandDisabled',
		'inVoiceChannel',
		'playerIsPlaying',
		'inPlayerVoiceChannel'
	]
})
export class KaraokeCommand extends Command {
	public override registerApplicationCommands(
		registry: Command.Registry
	): void {
		registry.registerChatInputCommand({
			name: this.name,
			description: this.description
		});
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const { client } = container;

		const player = client.music.players.get(interaction.guild!.id);

		if (!player) {
			return await interaction.reply(':x: No player found!');
		}

		const currentKaraoke = player.getData<boolean>('karaoke') ?? false;
		const newKaraoke = !currentKaraoke;
		player.setData('karaoke', newKaraoke);

		if (newKaraoke) {
			await player.filterManager.toggleKaraoke(1, 1, 220, 100);
		} else {
			await player.filterManager.toggleKaraoke();
		}

		return await interaction.reply(
			`Karaoke ${newKaraoke ? 'enabled' : 'disabled'}`
		);
	}
}
