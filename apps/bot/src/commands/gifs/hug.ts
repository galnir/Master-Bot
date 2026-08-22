import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';

@ApplyOptions<Command.Options>({
	name: 'hug',
	description: 'Replies with a random hug gif!',
	preconditions: ['isCommandDisabled']
})
export class HugCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder.setName(this.name).setDescription(this.description)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		try {
			const response = await fetch('https://nekos.best/api/v2/hug', {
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
