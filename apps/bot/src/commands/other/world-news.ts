import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import {
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle,
	ComponentType,
	EmbedBuilder,
	type ChatInputCommandInteraction
} from 'discord.js';
import { getApiKey } from '../../lib/apiKeyManager';

interface NewsArticle {
	source: { id: string | null; name: string };
	author: string | null;
	title: string;
	description: string | null;
	url: string;
	urlToImage: string | null;
	publishedAt: string;
	content: string | null;
}

interface NewsAPIResponse {
	status: string;
	totalResults: number;
	articles: NewsArticle[];
	message?: string;
}

@ApplyOptions<Command.Options>({
	name: 'world-news',
	description: 'Fetch and view the latest world news headlines powered by NewsAPI.org'
})
export class WorldNewsCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand((builder) =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.addStringOption((option) =>
					option
						.setName('category')
						.setDescription('News category filter')
						.setRequired(false)
						.addChoices(
							{ name: 'General', value: 'general' },
							{ name: 'Business', value: 'business' },
							{ name: 'Technology', value: 'technology' },
							{ name: 'Entertainment', value: 'entertainment' },
							{ name: 'Sports', value: 'sports' },
							{ name: 'Science', value: 'science' },
							{ name: 'Health', value: 'health' }
						)
				)
				.addStringOption((option) =>
					option
						.setName('country')
						.setDescription('Two-letter country code filter')
						.setRequired(false)
						.addChoices(
							{ name: 'United States (US)', value: 'us' },
							{ name: 'United Kingdom (GB)', value: 'gb' },
							{ name: 'Canada (CA)', value: 'ca' },
							{ name: 'Australia (AU)', value: 'au' },
							{ name: 'Germany (DE)', value: 'de' },
							{ name: 'France (FR)', value: 'fr' },
							{ name: 'India (IN)', value: 'in' },
							{ name: 'Japan (JP)', value: 'jp' },
							{ name: 'Brazil (BR)', value: 'br' }
						)
				)
				.addStringOption((option) =>
					option
						.setName('query')
						.setDescription('Search topic or keyword')
						.setRequired(false)
				)
		);
	}

	public override async chatInputRun(interaction: ChatInputCommandInteraction) {
		await interaction.deferReply();

		const apiKey = getApiKey('news-api');
		if (!apiKey) {
			const noKeyEmbed = new EmbedBuilder()
				.setColor(0xe74c3c)
				.setTitle('🔑 NewsAPI Key Required')
				.setDescription(
					'The `/world-news` command requires a NewsAPI key to fetch live headlines.\n\n' +
					'**How to configure:**\n' +
					'1. Get a free API key at [NewsAPI.org](https://newsapi.org/register).\n' +
					'2. Add `NEWS_API=your_api_key` to your `.env` file.\n' +
					'3. Restart the bot.'
				)
				.setFooter({ text: 'Powered by NewsAPI.org' });

			return interaction.editReply({ embeds: [noKeyEmbed] });
		}

		const category = interaction.options.getString('category');
		const country = interaction.options.getString('country');
		const query = interaction.options.getString('query');

		try {
			let apiUrl: string;
			const params = new URLSearchParams();
			params.append('apiKey', apiKey);
			params.append('pageSize', '10');

			if (query) {
				apiUrl = 'https://newsapi.org/v2/everything';
				params.append('q', query);
				params.append('sortBy', 'publishedAt');
			} else {
				apiUrl = 'https://newsapi.org/v2/top-headlines';
				if (category) params.append('category', category);
				params.append('country', country || 'us');
			}

			const response = await fetch(`${apiUrl}?${params.toString()}`);
			const data = (await response.json()) as NewsAPIResponse;

			if (data.status !== 'ok' || !data.articles || data.articles.length === 0) {
				const emptyEmbed = new EmbedBuilder()
					.setColor(0xe67e22)
					.setTitle('📰 No Articles Found')
					.setDescription(
						data.message ||
						'No articles matching your selected criteria were found. Try adjusting your query or category filters.'
					)
					.setFooter({ text: 'Powered by NewsAPI.org' });

				return interaction.editReply({ embeds: [emptyEmbed] });
			}

			const pages: EmbedBuilder[] = data.articles.map((article, index) => {
				const embed = new EmbedBuilder()
					.setColor(0xff4f00)
					.setTitle(article.title)
					.setURL(article.url)
					.setDescription(article.description || article.content || 'No article preview available.')
					.setAuthor({
						name: `${article.source?.name || 'News Source'}${article.author ? ` • ${article.author}` : ''}`
					})
					.setFooter({
						text: `Powered by NewsAPI.org • Page ${index + 1} of ${data.articles.length}`
					});

				if (article.urlToImage && article.urlToImage.startsWith('http')) {
					embed.setThumbnail(article.urlToImage);
				}

				if (article.publishedAt) {
					embed.setTimestamp(new Date(article.publishedAt));
				}

				return embed;
			});

			if (pages.length === 1) {
				return interaction.editReply({ embeds: [pages[0]] });
			}

			let currentPage = 0;

			const getButtons = (page: number) => {
				return new ActionRowBuilder<ButtonBuilder>().addComponents(
					new ButtonBuilder()
						.setCustomId('first')
						.setLabel('⏮ First')
						.setStyle(ButtonStyle.Secondary)
						.setDisabled(page === 0),
					new ButtonBuilder()
						.setCustomId('prev')
						.setLabel('◀ Prev')
						.setStyle(ButtonStyle.Primary)
						.setDisabled(page === 0),
					new ButtonBuilder()
						.setCustomId('next')
						.setLabel('Next ▶')
						.setStyle(ButtonStyle.Primary)
						.setDisabled(page === pages.length - 1),
					new ButtonBuilder()
						.setCustomId('last')
						.setLabel('Last ⏭')
						.setStyle(ButtonStyle.Secondary)
						.setDisabled(page === pages.length - 1)
				);
			};

			const message = await interaction.editReply({
				embeds: [pages[currentPage]],
				components: [getButtons(currentPage)]
			});

			const collector = message.createMessageComponentCollector({
				componentType: ComponentType.Button,
				time: 120_000
			});

			collector.on('collect', async (i) => {
				if (i.user.id !== interaction.user.id) {
					await i.reply({ content: 'Only the user who initiated this command can navigate pages.', flags: 64 });
					return;
				}

				if (i.customId === 'first') currentPage = 0;
				else if (i.customId === 'prev') currentPage = Math.max(0, currentPage - 1);
				else if (i.customId === 'next') currentPage = Math.min(pages.length - 1, currentPage + 1);
				else if (i.customId === 'last') currentPage = pages.length - 1;

				await i.update({
					embeds: [pages[currentPage]],
					components: [getButtons(currentPage)]
				});
			});

			collector.on('end', async () => {
				const disabledButtons = new ActionRowBuilder<ButtonBuilder>().addComponents(
					new ButtonBuilder().setCustomId('first').setLabel('⏮ First').setStyle(ButtonStyle.Secondary).setDisabled(true),
					new ButtonBuilder().setCustomId('prev').setLabel('◀ Prev').setStyle(ButtonStyle.Primary).setDisabled(true),
					new ButtonBuilder().setCustomId('next').setLabel('Next ▶').setStyle(ButtonStyle.Primary).setDisabled(true),
					new ButtonBuilder().setCustomId('last').setLabel('Last ⏭').setStyle(ButtonStyle.Secondary).setDisabled(true)
				);

				try {
					await interaction.editReply({ components: [disabledButtons] });
				} catch {
					// Interaction may have expired
				}
			});

			return message;
		} catch (error) {
			this.container.logger.error('Error in /world-news command:', error);
			const errorEmbed = new EmbedBuilder()
				.setColor(0xe74c3c)
				.setTitle('❌ News Fetch Error')
				.setDescription('An error occurred while fetching news headlines. Please try again later.')
				.setFooter({ text: 'Powered by NewsAPI.org' });

			return interaction.editReply({ embeds: [errorEmbed] });
		}
	}
}
