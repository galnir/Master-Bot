import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { env } from '../../env';

@ApplyOptions<Command.Options>({
	name: 'jojo',
	description: 'Replies with a random jojo gif!',
	preconditions: ['isCommandDisabled']
})
export class JojoCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder.setName(this.name).setDescription(this.description)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		try {
			if (!env.GIPHY_API)
				return await interaction.reply({
					content: 'GIF feature is not configured. Please contact an admin.'
				});

			const response = await fetch(
				`https://api.giphy.com/v1/gifs/random?api_key=${env.GIPHY_API}&tag=jojo+bizarre+adventure&rating=pg-13`
			);
			const json = await response.json();

			if (!json.data || !json.data.images)
				return await interaction.reply({
					content: 'Something went wrong! Please try again later.'
				});

			return await interaction.reply({
				content: json.data.images.original.url
			});
		} catch (e) {
			return await interaction.reply({
				content: 'Something went wrong! Please try again later.'
			});
		}
	}
}
