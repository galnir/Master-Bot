import { ApplyOptions } from '@sapphire/decorators';
import { Command, CommandOptions } from '@sapphire/framework';
import { container } from '@sapphire/framework';

@ApplyOptions<CommandOptions>({
	name: 'vaporwave',
	description: 'Apply vaporwave on the playing track!',
	preconditions: [
		'GuildOnly',
		'isCommandDisabled',
		'inVoiceChannel',
		'playerIsPlaying',
		'inPlayerVoiceChannel'
	]
})
export class VaporWaveCommand extends Command {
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

		const currentVaporwave = player.getData<boolean>('vaporwave') ?? false;
		const newVaporwave = !currentVaporwave;
		player.setData('vaporwave', newVaporwave);

		if (newVaporwave) {
			await player.filterManager.toggleVaporwave(1, 0.7, 1);
			await player.filterManager.toggleTremolo(14, 0.6);
		} else {
			await player.filterManager.toggleVaporwave();
			await player.filterManager.toggleTremolo();
		}

		return await interaction.reply(
			`Vaporwave ${newVaporwave ? 'enabled' : 'disabled'}`
		);
	}
}
