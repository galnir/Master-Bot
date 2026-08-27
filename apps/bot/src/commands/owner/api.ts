import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { PermissionFlagsBits } from 'discord.js';
import {
	setApiKey,
	getApiKey,
	deleteApiKey,
	listApiKeys,
	applyYouTubeRefreshToken,
	SERVICE_DESCRIPTIONS
} from '../../lib/apiKeyManager';
import { EmbedBuilder } from 'discord.js';

const SERVICES = Object.keys(SERVICE_DESCRIPTIONS);

const SERVICES_SET = SERVICES.filter(s => s !== 'youtube-refresh-token');

@ApplyOptions<Command.Options>({
	name: 'api',
	description: 'Manage API keys for bot services (DM only, bot owner)',
	preconditions: ['DMOnly', 'OwnerOnly']
})
export class ApiCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(
			builder =>
				builder
					.setName(this.name)
					.setDescription(this.description)
					.setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
					.addSubcommand(sub =>
						sub
							.setName('set')
							.setDescription('Set an API key for a service')
							.addStringOption(opt =>
								opt
									.setName('service')
									.setDescription('The service to configure')
									.setRequired(true)
									.addChoices(...SERVICES_SET.map(s => ({ name: s, value: s })))
							)
							.addStringOption(opt =>
								opt.setName('key').setDescription('The API key or secret').setRequired(true)
							)
					)
					.addSubcommand(sub =>
						sub
							.setName('get')
							.setDescription('Check if a specific service is configured')
							.addStringOption(opt =>
								opt
									.setName('service')
									.setDescription('The service to check')
									.setRequired(true)
									.addChoices(...SERVICES.map(s => ({ name: s, value: s })))
							)
					)
					.addSubcommand(sub =>
						sub.setName('list').setDescription('List all configured API keys')
					)
					.addSubcommand(sub =>
						sub
							.setName('delete')
							.setDescription('Remove an API key from the database')
							.addStringOption(opt =>
								opt
									.setName('service')
									.setDescription('The service to remove')
									.setRequired(true)
									.addChoices(...SERVICES.map(s => ({ name: s, value: s })))
							)
					)
					.addSubcommand(sub =>
						sub
							.setName('youtube-oauth')
							.setDescription('Complete the YouTube OAuth flow to get a refresh token')
					),
			{ idHints: [] }
		);
	}

	public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
		if (interaction.guildId) {
			return interaction.reply({
				content: ':x: API key commands can only be used in DMs with the bot.',
				ephemeral: true
			});
		}

		const sub = interaction.options.getSubcommand();

		if (sub === 'set') return this.handleSet(interaction);
		if (sub === 'get') return this.handleGet(interaction);
		if (sub === 'list') return this.handleList(interaction);
		if (sub === 'delete') return this.handleDelete(interaction);
		if (sub === 'youtube-oauth') return this.handleYouTubeOAuth(interaction);
		return undefined;
	}

	private async handleSet(interaction: Command.ChatInputCommandInteraction) {
		const service = interaction.options.getString('service', true);
		const key = interaction.options.getString('key', true);

		await setApiKey(service, key);

		const embed = new EmbedBuilder()
			.setTitle('API Key Saved')
			.setColor('#1DB954')
			.setDescription(`**${service}** has been saved to the database.`)
			.setFooter({
				text: 'Restart the bot for most keys to take effect. YouTube refresh token is applied immediately.'
			});

		if (service === 'youtube-refresh-token') {
			const applied = await applyYouTubeRefreshToken(key);
			embed.setFooter({
				text: applied
					? 'Refresh token applied to LavaLink — no restart needed.'
					: 'Failed to apply to LavaLink — check logs.'
			});
		}

		return interaction.reply({ embeds: [embed], ephemeral: true });
	}

	private async handleGet(interaction: Command.ChatInputCommandInteraction) {
		const service = interaction.options.getString('service', true);
		const value = getApiKey(service);
		const desc = SERVICE_DESCRIPTIONS[service] || service;

		const embed = new EmbedBuilder()
			.setTitle(service)
			.setColor(value ? '#1DB954' : '#FF0000')
			.setDescription(desc)
			.addFields({
				name: 'Status',
				value: value ? '✅ Configured' : '❌ Not set',
				inline: true
			});

		if (value) {
			const masked =
				value.length > 10
					? `${value.slice(0, 4)}${'*'.repeat(value.length - 8)}${value.slice(-4)}`
					: '****';
			embed.addFields({ name: 'Value', value: `\`${masked}\``, inline: true });
		}

		return interaction.reply({ embeds: [embed], ephemeral: true });
	}

	private async handleList(interaction: Command.ChatInputCommandInteraction) {
		const keys = listApiKeys();
		const embed = new EmbedBuilder()
			.setTitle('API Keys')
			.setColor('#1DB954')
			.setDescription(
				keys
					.map(
						k =>
							`**${k.service}** — ${k.configured ? '✅ Configured' : '❌ Not set'}${
								k.configured && k.masked !== '(not set)' ? `\n\`${k.masked}\`` : ''
							}`
					)
					.join('\n\n')
			)
			.setFooter({ text: 'Keys marked ✅ are loaded and active' });

		return interaction.reply({ embeds: [embed], ephemeral: true });
	}

	private async handleDelete(interaction: Command.ChatInputCommandInteraction) {
		const service = interaction.options.getString('service', true);
		const deleted = await deleteApiKey(service);

		const embed = new EmbedBuilder()
			.setTitle(deleted ? 'API Key Removed' : 'Not Found')
			.setColor(deleted ? '#1DB954' : '#FF0000')
			.setDescription(
				deleted
					? `**${service}** has been removed from the database.`
					: `**${service}** was not configured.`
			);

		return interaction.reply({ embeds: [embed], ephemeral: true });
	}

	private async handleYouTubeOAuth(interaction: Command.ChatInputCommandInteraction) {
		await interaction.deferReply({ ephemeral: true });

		const existing = getApiKey('youtube-refresh-token');
		if (existing) {
			const masked = `${existing.slice(0, 4)}${'*'.repeat(existing.length - 8)}${existing.slice(-4)}`;
			return interaction.editReply({
				content: `YouTube refresh token is already configured: \`${masked}\`\n\nUse \`/api delete youtube-refresh-token\` first if you want to re-authorize.`
			});
		}

		const embed = new EmbedBuilder()
			.setTitle('YouTube OAuth Setup')
			.setColor('#FF0000')
			.setDescription(
				'To complete YouTube OAuth, follow these steps:\n\n' +
					'1. **Restart the bot** (LavaLink will show a device code in the console)\n' +
					'2. The console will display a URL and code like:\n' +
					'```\n' +
					'go to https://www.google.com/device and enter code XXXX-XXXX-XXXX\n' +
					'```\n' +
					'3. Visit that URL with a **burner Google account** (not your main!)\n' +
					'4. Enter the code and authorize\n' +
					'5. Copy the refresh token from the logs (or run `/api get youtube-refresh-token`)\n\n' +
					'⚠️ **Use a burner account** — YouTube may flag accounts used by bots.'
			)
			.setFooter({ text: 'After completing, the token is saved automatically and applied to LavaLink.' });

		return interaction.editReply({ embeds: [embed] });
	}
}
