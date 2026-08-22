import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';

@ApplyOptions<Command.Options>({
	name: 'baka',
	description: 'Replies with a random baka gif!',
	preconditions: ['isCommandDisabled']
})
export class BakaCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder.setName(this.name).setDescription(this.description)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		try {
			const response = await fetch('https://nekos.best/api/v2/baka', {
				headers: { 'User-Agent': 'MasterBot (https://github.com/galnir/Master-Bot)' }
			});
			const json = await response.json();
			if (!json.results || json.results.length === 0)
				return await interaction.reply({
					content: 'Something went wrong! Please try again later.'
				});

			return await interaction.reply({ content: json.results[0].url });
		} catch (e) {
			return await interaction.reply({
				content: 'Something went wrong! Please try again later.'
			});
		}
	}
}
