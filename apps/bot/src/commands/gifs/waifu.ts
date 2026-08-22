import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ChannelType } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'waifu',
	description: 'Replies with a random waifu image!',
	preconditions: ['isCommandDisabled']
})
export class WaifuCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.addStringOption(option =>
					option
						.setName('tag')
						.setDescription('Filter by tag (e.g., waifu, maid, neko)')
						.setRequired(false)
				)
				.addStringOption(option =>
					option
						.setName('sort')
						.setDescription('Sort results by')
						.setRequired(false)
						.addChoices(
							{ name: 'Random', value: 'RANDOM' },
							{ name: 'Newest', value: 'NEWEST' },
							{ name: 'Oldest', value: 'OLDEST' }
						)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		try {
			const tag = interaction.options.getString('tag') || 'waifu';
			const sort = interaction.options.getString('sort') || 'RANDOM';

			// Detect if channel is NSFW
			const channel = interaction.channel;
			const isNsfw =
				channel?.type === ChannelType.GuildText && channel.nsfw;

			const params = new URLSearchParams({
				IncludedTags: tag,
				Sort: sort,
				IsNsfw: isNsfw ? 'All' : 'False',
				Limit: '1'
			});

			const response = await fetch(
				`https://api.waifu.im/images?${params.toString()}`
			);
			const json = await response.json();

			if (!json.items || json.items.length === 0)
				return await interaction.reply({
					content: 'Something went wrong! Please try again later.'
				});

			return await interaction.reply({
				content: json.items[0].url
			});
		} catch (e) {
			return await interaction.reply({
				content: 'Something went wrong! Please try again later.'
			});
		}
	}
}
