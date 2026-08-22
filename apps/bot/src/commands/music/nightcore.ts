import { ApplyOptions } from '@sapphire/decorators';
import { Command, CommandOptions } from '@sapphire/framework';
import { container } from '@sapphire/framework';

@ApplyOptions<CommandOptions>({
	name: 'nightcore',
	description: 'Enable/Disable Nightcore filter',
	preconditions: [
		'GuildOnly',
		'isCommandDisabled',
		'inVoiceChannel',
		'playerIsPlaying',
		'inPlayerVoiceChannel'
	]
})
export class NightcoreCommand extends Command {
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

		const currentNightcore = player.getData<boolean>('nightcore') ?? false;
		const newNightcore = !currentNightcore;
		player.setData('nightcore', newNightcore);

		if (newNightcore) {
			await player.filterManager.toggleNightcore(1.125, 1.125, 1);
		} else {
			await player.filterManager.toggleNightcore();
		}

		return await interaction.reply(
			`Nightcore ${newNightcore ? 'enabled' : 'disabled'}`
		);
	}
}
