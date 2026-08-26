import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { PaginatedMessage } from '@sapphire/discord.js-utilities';
import { env } from '../../env';
import axios from 'axios';

interface IGDBCompany {
	company: { name: string };
	developer: boolean;
	publisher: boolean;
}

interface IGDBGame {
	id: number;
	name: string;
	first_release_date?: number;
	summary?: string;
	rating?: number;
	cover?: { url: string };
	screenshots?: { url: string }[];
	genres?: { name: string }[];
	platforms?: { name: string }[];
	involved_companies?: IGDBCompany[];
	game_modes?: { name: string }[];
	themes?: { name: string }[];
	url?: string;
}

let igdbAccessToken: string | null = null;
let igdbTokenExpiresAt = 0;

async function getIGDBAccessToken(): Promise<string> {
	if (igdbAccessToken && Date.now() < igdbTokenExpiresAt) {
		return igdbAccessToken;
	}

	const clientId = env.TWITCH_CLIENT_ID;
	const clientSecret = env.TWITCH_CLIENT_SECRET;

	if (!clientId || !clientSecret) {
		throw new Error('IGDB credentials not configured');
	}

	const response = await axios.post(
		'https://id.twitch.tv/oauth2/token',
		null,
		{
			params: {
				client_id: clientId,
				client_secret: clientSecret,
				grant_type: 'client_credentials'
			}
		}
	);

	igdbAccessToken = response.data.access_token;
	igdbTokenExpiresAt = Date.now() + (response.data.expires_in - 60) * 1000;
	return igdbAccessToken!;
}

@ApplyOptions<Command.Options>({
	name: 'game-search',
	description: 'Search for video game information',
	preconditions: ['isCommandDisabled']
})
export class GameSearchCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.addStringOption(option =>
					option
						.setName('game')
						.setDescription('The game you want to look up?')
						.setRequired(true)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		if (!env.TWITCH_CLIENT_ID || !env.TWITCH_CLIENT_SECRET) {
			return interaction.reply({
				content:
					'This command is disabled because the Twitch API credentials are not set.'
			});
		}

		const title = interaction.options.getString('game', true);

		const game = await this.searchGame(title);

		if (!game) {
			return interaction.reply({
				content: 'No game found with that name'
			});
		}

		const PaginatedEmbed = new PaginatedMessage();

		const releaseDate = game.first_release_date
			? new Date(game.first_release_date * 1000).toLocaleDateString()
			: 'TBA';

		const rating = game.rating
			? Math.round(game.rating / 10) + '/10'
			: 'None Listed';

		const coverUrl = game.cover
			? `https:${game.cover.url.replace('t_thumb', 't_cover_big')}`
			: '';

		const screenshotUrl =
			game.screenshots && game.screenshots.length > 0
				? `https:${game.screenshots[0].url.replace('t_thumb', 't_screenshot_big')}`
				: coverUrl;

		PaginatedEmbed.addPageEmbed(embed =>
			embed
				.setTitle(`Game Info: ${game.name}`)
				.setDescription(
					'>>> ' +
						'**Game Description**\n' +
						(game.summary
							? game.summary.slice(0, 2000)
							: 'No description available') +
						'...'
				)
				.setColor('Grey')
				.setThumbnail(coverUrl)
				.addFields(
					{
						name: 'Released',
						value: '> ' + releaseDate,
						inline: true
					},
					{
						name: 'Rating',
						value: '> ' + rating,
						inline: true
					},
					{
						name: 'Themes',
						value:
							'> ' +
							(game.themes
								?.map(t => t.name)
								.join(', ') || 'None Listed'),
						inline: true
					}
				)
				.setTimestamp()
		);

		const developers: string[] = [];
		const publishers: string[] = [];
		if (game.involved_companies) {
			for (const ic of game.involved_companies) {
				if (ic.developer) developers.push(ic.company.name);
				if (ic.publisher) publishers.push(ic.company.name);
			}
		}

		const platformArray =
			game.platforms?.map(p => p.name) ?? [];
		const genreArray =
			game.genres?.map(g => g.name) ?? [];
		const gameModes =
			(game as any).game_modes?.map((m: any) => m.name) ?? [];

		PaginatedEmbed.addPageEmbed(embed =>
			embed
				.setTitle(`Game Info: ${game.name}`)
				.setColor('Grey')
				.setThumbnail(screenshotUrl)
				.addFields(
					{
						name:
							developers.length === 1
								? 'Developer'
								: 'Developers',
						value:
							'> ' +
							(developers.length
								? developers.join(', ')
								: 'None Listed'),
						inline: true
					},
					{
						name:
							publishers.length === 1
								? 'Publisher'
								: 'Publishers',
						value:
							'> ' +
							(publishers.length
								? publishers.join(', ')
								: 'None Listed'),
						inline: true
					},
					{
						name:
							platformArray.length === 1
								? 'Platform'
								: 'Platforms',
						value:
							'> ' +
							(platformArray.length
								? platformArray.join(', ')
								: 'None Listed'),
						inline: true
					}
				)
				.addFields(
					{
						name:
							genreArray.length === 1 ? 'Genre' : 'Genres',
						value:
							'> ' +
							(genreArray.length
								? genreArray.join(', ')
								: 'None Listed'),
						inline: true
					},
					{
						name:
							gameModes.length === 1
								? 'Game Mode'
								: 'Game Modes',
						value:
							'> ' +
							(gameModes.length
								? gameModes.join(', ')
								: 'None Listed'),
						inline: true
					}
				)
				.setTimestamp()
		);

		if (PaginatedEmbed.actions.size > 0)
			PaginatedEmbed.actions.delete(
				'@sapphire/paginated-messages.goToPage'
			);
		return PaginatedEmbed.run(interaction);
	}

	private async searchGame(query: string): Promise<IGDBGame | null> {
		try {
			const token = await getIGDBAccessToken();

			const searchResponse = await axios.post(
				'https://api.igdb.com/v4/games',
				`search "${query.replace(/"/g, '\\"')}";\nfields name,first_release_date,summary,rating,cover.url,screenshots.url,genres.name,platforms.name,involved_companies.company.name,involved_companies.developer,involved_companies.publisher,themes.name,url;`,
				{
					headers: {
						'Client-ID': env.TWITCH_CLIENT_ID!,
						Authorization: `Bearer ${token}`,
						'Content-Type': 'text/plain'
					}
				}
			);

			const games = searchResponse.data as IGDBGame[];
			if (!games || games.length === 0) {
				return null;
			}

			return games[0];
		} catch (error: any) {
			if (error.response?.status === 429) {
				throw new Error(
					'Rate limit exceeded. Please try again in a few minutes.'
				);
			}
			throw new Error(
				'There was a problem getting data from the API, make sure you entered a valid game title'
			);
		}
	}
}
