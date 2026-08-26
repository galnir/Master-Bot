import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { container } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { trpcNode } from '../../trpc';

@ApplyOptions<Command.Options>({
	name: 'set',
	description: 'Configure bot settings for this server',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
				.addSubcommand(sub =>
					sub
						.setName('volume')
						.setDescription('Set the default music volume for this server')
						.addIntegerOption(opt =>
							opt
								.setName('level')
								.setDescription('Volume level (0-150)')
								.setMinValue(0)
								.setMaxValue(150)
								.setRequired(true)
						)
				)
				.addSubcommand(sub =>
					sub
						.setName('autorole')
						.setDescription('Set a role to auto-assign to new members')
						.addRoleOption(opt =>
							opt
								.setName('role')
								.setDescription('The role to auto-assign (leave empty to disable)')
								.setRequired(false)
						)
				)
				.addSubcommand(sub =>
					sub
						.setName('logchannel')
						.setDescription('Set the channel for server logs')
						.addChannelOption(opt =>
							opt
								.setName('channel')
								.setDescription('The channel for logs (leave empty to disable)')
								.setRequired(false)
						)
				)
				.addSubcommand(sub =>
					sub
						.setName('logging')
						.setDescription('Enable or disable server logging')
						.addBooleanOption(opt =>
							opt
								.setName('enabled')
								.setDescription('Enable or disable logging')
								.setRequired(true)
						)
				)
				.addSubcommand(sub =>
					sub
						.setName('command')
						.setDescription('Enable or disable a command for this server')
						.addStringOption(opt =>
							opt
								.setName('target')
								.setDescription('The command to toggle')
								.setRequired(true)
								.setAutocomplete(true)
						)
						.addBooleanOption(opt =>
							opt
								.setName('enabled')
								.setDescription('Enable or disable the command')
								.setRequired(true)
						)
				)
				.addSubcommandGroup(group =>
					group
						.setName('twitch')
						.setDescription('Twitch notification settings')
						.addSubcommand(sub =>
							sub
								.setName('channel')
								.setDescription('Set the default channel for Twitch notifications')
								.addChannelOption(opt =>
									opt
										.setName('channel')
										.setDescription('The channel for Twitch alerts (leave empty to disable)')
										.setRequired(false)
								)
						)
						.addSubcommand(sub =>
							sub
								.setName('add')
								.setDescription('Add a Twitch streamer to track')
								.addStringOption(opt =>
									opt
										.setName('streamer')
										.setDescription('The Twitch streamer name')
										.setRequired(true)
								)
						)
						.addSubcommand(sub =>
							sub
								.setName('remove')
								.setDescription('Remove a Twitch streamer from tracking')
								.addStringOption(opt =>
									opt
										.setName('streamer')
										.setDescription('The Twitch streamer name')
										.setRequired(true)
								)
						)
						.addSubcommand(sub =>
							sub
								.setName('list')
								.setDescription('Show all tracked Twitch streamers')
						)
				)
				.addSubcommandGroup(group =>
					group
						.setName('hub')
						.setDescription('Voice Channel Hub (Join-to-Create) settings')
						.addSubcommand(sub =>
							sub
								.setName('setup')
								.setDescription('Set up Join-to-Create temporary voice channel hub')
								.addStringOption(opt =>
									opt
										.setName('category')
										.setDescription('Category name for temporary channels (default: Temporary Channels)')
										.setRequired(false)
								)
						)
						.addSubcommand(sub =>
							sub
								.setName('delete')
								.setDescription('Delete the Join-to-Create voice channel hub')
						)
				)
				.addSubcommandGroup(group =>
					group
						.setName('welcome')
						.setDescription('Welcome message settings')
						.addSubcommand(sub =>
							sub
								.setName('message')
								.setDescription('Set the welcome message text')
								.addStringOption(opt =>
									opt
										.setName('text')
										.setDescription('Welcome message text (4-100 chars)')
										.setMinLength(4)
										.setMaxLength(100)
										.setRequired(true)
								)
						)
						.addSubcommand(sub =>
							sub
								.setName('channel')
								.setDescription('Set the text channel for welcome messages')
								.addChannelOption(opt =>
									opt
										.setName('channel')
										.setDescription('The channel for welcome messages (leave empty to disable)')
										.setRequired(false)
								)
						)
						.addSubcommand(sub =>
							sub
								.setName('toggle')
								.setDescription('Enable or disable welcome messages')
								.addBooleanOption(opt =>
									opt
										.setName('enabled')
										.setDescription('Enable or disable welcome messages')
										.setRequired(true)
								)
						)
				)
		);
	}

	public override autocompleteRun(interaction: import('discord.js').AutocompleteInteraction) {
		const commands = interaction.client.application?.commands.cache;
		const focused = interaction.options.getFocused(true);

		if (focused.name === 'target') {
			const result = commands
				?.sorted((a, b) => a.name.localeCompare(b.name))
				.filter(c => c.name.startsWith(focused.value.toLowerCase()))
				.map(c => ({ name: c.name, value: c.name }))
				.slice(0, 25);

			return interaction.respond(result || []);
		}

		return interaction.respond([]);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const group = interaction.options.getSubcommandGroup(false);
		const sub = interaction.options.getSubcommand();

		if (group === 'twitch') {
			switch (sub) {
				case 'channel':
					return this.setTwitchChannel(interaction);
				case 'add':
					return this.addTwitchStreamer(interaction);
				case 'remove':
					return this.removeTwitchStreamer(interaction);
				case 'list':
					return this.listTwitchStreamers(interaction);
			}
		}

		if (group === 'hub') {
			switch (sub) {
				case 'setup':
					return this.setupHub(interaction);
				case 'delete':
					return this.deleteHub(interaction);
			}
		}

		if (group === 'welcome') {
			switch (sub) {
				case 'message':
					return this.setWelcomeMessage(interaction);
				case 'channel':
					return this.setWelcomeChannel(interaction);
				case 'toggle':
					return this.toggleWelcome(interaction);
			}
		}

		switch (sub) {
			case 'volume':
				return this.setVolume(interaction);
			case 'autorole':
				return this.setAutorole(interaction);
			case 'logchannel':
				return this.setLogChannel(interaction);
			case 'logging':
				return this.setLogging(interaction);
			case 'command':
				return this.setCommand(interaction);
			default:
				return interaction.reply({ content: ':x: Unknown subcommand.', ephemeral: true });
		}
	}

	private async setVolume(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const level = interaction.options.getInteger('level', true);

		try {
			await trpcNode.guild.updateVolume.mutate({
				guildId: guild.id,
				volume: level
			});

			const embed = new EmbedBuilder()
				.setTitle('Volume Updated')
				.setColor(0x57f287)
				.setDescription(`Default music volume set to **${level}%**.`)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to update volume.', ephemeral: true });
		}
	}

	private async setAutorole(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const role = interaction.options.getRole('role');

		try {
			if (!role) {
				await trpcNode.guild.setAutorole.mutate({
					guildId: guild.id,
					autorole: null
				});

				const embed = new EmbedBuilder()
					.setTitle('Autorole Disabled')
					.setColor(0xed4245)
					.setDescription('Auto-role has been disabled for this server.')
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			}

			const botMember = await guild.members.fetchMe();
			if (!botMember) {
				return interaction.reply({ content: ':x: Failed to fetch bot member.', ephemeral: true });
			}

			if (role.position >= botMember.roles.highest.position) {
				return interaction.reply({
					content: ':x: I cannot assign this role. It is higher than or equal to my highest role.',
					ephemeral: true
				});
			}

			await trpcNode.guild.setAutorole.mutate({
				guildId: guild.id,
				autorole: role.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Autorole Set')
				.setColor(0x57f287)
				.addFields(
					{ name: 'Role', value: `<@&${role.id}>`, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setDescription('New members will automatically receive this role.')
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to set autorole.', ephemeral: true });
		}
	}

	private async setLogChannel(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const channelOption = interaction.options.getChannel('channel');

		try {
			if (!channelOption) {
				await trpcNode.guild.setLogChannel.mutate({
					guildId: guild.id,
					logChannel: null
				});

				const embed = new EmbedBuilder()
					.setTitle('Log Channel Removed')
					.setColor(0xed4245)
					.setDescription('Logging has been disabled for this server.')
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			}

			const channel = guild.channels.cache.get(channelOption.id);
			if (!channel || !channel.isTextBased()) {
				return interaction.reply({
					content: ':x: Please select a text channel.',
					ephemeral: true
				});
			}

			await trpcNode.guild.setLogChannel.mutate({
				guildId: guild.id,
				logChannel: channelOption.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Log Channel Set')
				.setColor(0x57f287)
				.addFields(
					{ name: 'Channel', value: `<#${channelOption.id}>`, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to set log channel.', ephemeral: true });
		}
	}

	private async setLogging(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const enabled = interaction.options.getBoolean('enabled', true);

		try {
			if (enabled) {
				const logging = await trpcNode.guild.getLogging.query({ guildId: guild.id });
				if (!logging.logChannel) {
					return interaction.reply({
						content: ':x: You must set a log channel first with `/set logchannel`.',
						ephemeral: true
					});
				}
			}

			await trpcNode.guild.setLoggingEnabled.mutate({
				guildId: guild.id,
				enabled
			});

			const embed = new EmbedBuilder()
				.setTitle(enabled ? 'Logging Enabled' : 'Logging Disabled')
				.setColor(enabled ? 0x57f287 : 0xed4245)
				.addFields(
					{ name: 'Status', value: enabled ? 'Enabled' : 'Disabled', inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to toggle logging.', ephemeral: true });
		}
	}

	private async setCommand(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const commandName = interaction.options.getString('target', true).toLowerCase();
		const enabled = interaction.options.getBoolean('enabled', true);

		try {
			const { disabledCommands } = await trpcNode.command.getDisabledCommands.query({
				guildId: guild.id
			});

			const isCurrentlyDisabled = disabledCommands.includes(commandName);

			if (enabled && isCurrentlyDisabled) {
				// Enable it (remove from disabled)
				await trpcNode.command.toggleCommand.mutate({
					guildId: guild.id,
					commandId: commandName,
					status: false
				});

				const embed = new EmbedBuilder()
					.setTitle('Command Enabled')
					.setColor(0x57f287)
					.addFields(
						{ name: 'Command', value: `\`/${commandName}\``, inline: true },
						{ name: 'Server', value: guild.name, inline: true }
					)
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			} else if (!enabled && !isCurrentlyDisabled) {
				// Disable it (add to disabled)
				await trpcNode.command.toggleCommand.mutate({
					guildId: guild.id,
					commandId: commandName,
					status: true
				});

				const embed = new EmbedBuilder()
					.setTitle('Command Disabled')
					.setColor(0xed4245)
					.addFields(
						{ name: 'Command', value: `\`/${commandName}\``, inline: true },
						{ name: 'Server', value: guild.name, inline: true }
					)
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			} else if (enabled && !isCurrentlyDisabled) {
				return interaction.reply({
					content: `:white_check_mark: \`/${commandName}\` is already enabled.`,
					ephemeral: true
				});
			} else {
				return interaction.reply({
					content: `:white_check_mark: \`/${commandName}\` is already disabled.`,
					ephemeral: true
				});
			}
		} catch {
			return interaction.reply({ content: ':x: Failed to toggle command.', ephemeral: true });
		}
	}

	private async setTwitchChannel(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const channelOption = interaction.options.getChannel('channel');

		try {
			if (!channelOption) {
				await trpcNode.guild.setTwitchChannel.mutate({
					guildId: guild.id,
					twitchChannel: null
				});

				const embed = new EmbedBuilder()
					.setTitle('Twitch Channel Removed')
					.setColor(0xed4245)
					.setDescription('Twitch notifications have been disabled for this server.')
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			}

			const channel = guild.channels.cache.get(channelOption.id);
			if (!channel || !channel.isTextBased()) {
				return interaction.reply({
					content: ':x: Please select a text channel.',
					ephemeral: true
				});
			}

			await trpcNode.guild.setTwitchChannel.mutate({
				guildId: guild.id,
				twitchChannel: channelOption.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Twitch Channel Set')
				.setColor(0x57f287)
				.addFields(
					{ name: 'Channel', value: `<#${channelOption.id}>`, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to set Twitch channel.', ephemeral: true });
		}
	}

	private async addTwitchStreamer(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const { client } = container;
		const streamerName = interaction.options.getString('streamer', true);

		try {
			const user = await client.twitch.api.getUser({
				login: streamerName,
				token: client.twitch.auth.access_token
			});

			if (!user) {
				return interaction.reply({
					content: `:x: Twitch user **${streamerName}** not found.`,
					ephemeral: true
				});
			}

			const twitchData = await trpcNode.guild.getTwitchChannel.query({ guildId: guild.id });
			const targetChannelId = twitchData.twitchChannel;

			if (!targetChannelId) {
				return interaction.reply({
					content: ':x: No Twitch notification channel set. Use `/set twitch channel` first.',
					ephemeral: true
				});
			}

			const targetChannel = guild.channels.cache.get(targetChannelId);
			if (!targetChannel || !targetChannel.isTextBased()) {
				return interaction.reply({
					content: ':x: The configured Twitch channel is no longer valid. Use `/set twitch channel` to set a new one.',
					ephemeral: true
				});
			}

			if (twitchData.notifyList.includes(user.id)) {
				return interaction.reply({
					content: `:x: **${user.display_name}** is already being tracked.`,
					ephemeral: true
				});
			}

			// Add to Twitch notify list on client
			const { notify } = await import('../../lib/twitch/notifyChannels.js');

			if (client.twitch.notifyList[user.id]) {
				client.twitch.notifyList[user.id].sendTo = [
					...client.twitch.notifyList[user.id].sendTo,
					targetChannelId
				];
			} else {
				client.twitch.notifyList[user.id] = {
					sendTo: [targetChannelId],
					live: false,
					logo: user.profile_image_url,
					messageSent: false,
					messageHandler: {}
				};
			}

			// Save to DB
			await trpcNode.twitch.create.mutate({
				userId: user.id,
				userImage: user.profile_image_url,
				channelId: targetChannelId,
				sendTo: client.twitch.notifyList[user.id].sendTo
			});

			const newNotifyList = [...twitchData.notifyList, user.id];
			await trpcNode.twitch.createViaTwitchNotification.mutate({
				name: guild.name,
				guildId: guild.id,
				notifyList: newNotifyList,
				ownerId: guild.ownerId,
				userId: interaction.user.id
			});

			// Start polling
			const newQuery: string[] = Object.keys(client.twitch.notifyList);
			await notify(newQuery);

			const embed = new EmbedBuilder()
				.setTitle('Streamer Added')
				.setColor(0x57f287)
				.addFields(
					{ name: 'Streamer', value: `**${user.display_name}**`, inline: true },
					{ name: 'Channel', value: `<#${targetChannelId}>`, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch (error: any) {
			if (error.status === 400) {
				return interaction.reply({
					content: `:x: "${streamerName}" is not a valid Twitch username.`,
					ephemeral: true
				});
			}
			return interaction.reply({ content: ':x: Failed to add streamer.', ephemeral: true });
		}
	}

	private async removeTwitchStreamer(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const { client } = container;
		const streamerName = interaction.options.getString('streamer', true);

		try {
			const user = await client.twitch.api.getUser({
				login: streamerName,
				token: client.twitch.auth.access_token
			});

			if (!user) {
				return interaction.reply({
					content: `:x: Twitch user **${streamerName}** not found.`,
					ephemeral: true
				});
			}

			const twitchData = await trpcNode.guild.getTwitchChannel.query({ guildId: guild.id });

			if (!twitchData.notifyList.includes(user.id)) {
				return interaction.reply({
					content: `:x: **${user.display_name}** is not being tracked.`,
					ephemeral: true
				});
			}

			// Remove from guild notify list
			const filteredNotifyList = twitchData.notifyList.filter(id => id !== user.id);
			await trpcNode.twitch.updateTwitchNotifications.mutate({
				guildId: guild.id,
				notifyList: filteredNotifyList
			});

			// Clean up from client notify list
			const notifyDB = await trpcNode.twitch.findUserById.query({ id: user.id });
			if (notifyDB.notification) {
				const filteredChannelIds = notifyDB.notification.channelIds.filter(
					id => id !== twitchData.twitchChannel
				);

				if (filteredChannelIds.length === 0) {
					await trpcNode.twitch.delete.mutate({ userId: user.id });
					delete client.twitch.notifyList[user.id];
				} else {
					await trpcNode.twitch.updateNotification.mutate({
						userId: user.id,
						channelIds: filteredChannelIds
					});
					if (client.twitch.notifyList[user.id]) {
						client.twitch.notifyList[user.id].sendTo = filteredChannelIds;
					}
				}
			}

			const embed = new EmbedBuilder()
				.setTitle('Streamer Removed')
				.setColor(0xed4245)
				.setDescription(`**${user.display_name}** has been removed from tracking.`)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to remove streamer.', ephemeral: true });
		}
	}

	private async listTwitchStreamers(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const { client } = container;

		try {
			const twitchData = await trpcNode.guild.getTwitchChannel.query({ guildId: guild.id });

			if (twitchData.notifyList.length === 0) {
				return interaction.reply({
					content: ':x: No streamers are being tracked. Use `/set twitch add` to add one.',
					ephemeral: true
				});
			}

			const users = await client.twitch.api.getUsers({
				ids: twitchData.notifyList,
				token: client.twitch.auth.access_token
			});

			const description = users.map(
				(user: any) => `**${user.display_name}**`
			).join('\n');

			const embed = new EmbedBuilder()
				.setTitle('Tracked Twitch Streamers')
				.setColor(0x9146ff)
				.setDescription(description)
				.setFooter({
					text: twitchData.twitchChannel
						? `Notifications sent to <#${twitchData.twitchChannel}>`
						: 'No notification channel set'
				})
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to fetch streamer list.', ephemeral: true });
		}
	}

	private async setupHub(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const categoryName = interaction.options.getString('category') || 'Temporary Channels';
		await interaction.deferReply();

		try {
			await trpcNode.hub.create.mutate({
				guildId: guild.id,
				name: categoryName
			});

			const embed = new EmbedBuilder()
				.setTitle('Voice Channel Hub Created')
				.setColor(0x57f287)
				.setDescription(
					`Voice channel hub has been created under category **${categoryName}**!\n\n` +
					`Users joining the **Join To Create** channel will automatically get a private voice channel created for them.`
				)
				.setTimestamp();

			return interaction.editReply({ embeds: [embed] });
		} catch (error) {
			return interaction.editReply({
				content: ':x: Failed to create Voice Channel Hub. Please ensure the bot has channel management permissions.'
			});
		}
	}

	private async deleteHub(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		await interaction.deferReply();

		try {
			await trpcNode.hub.delete.mutate({
				guildId: guild.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Voice Channel Hub Deleted')
				.setColor(0xed4245)
				.setDescription('The Voice Channel Hub category and Join-to-Create channel have been removed.')
				.setTimestamp();

			return interaction.editReply({ embeds: [embed] });
		} catch (error) {
			return interaction.editReply({
				content: ':x: Failed to delete Voice Channel Hub or no hub was currently configured.'
			});
		}
	}

	private async setWelcomeMessage(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const message = interaction.options.getString('text', true);

		try {
			await trpcNode.welcome.setMessage.mutate({
				guildId: guild.id,
				message
			});

			const embed = new EmbedBuilder()
				.setTitle('Welcome Message Set')
				.setColor(0x57f287)
				.setDescription(`Welcome message text updated to:\n\n> ${message}`)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to set welcome message.', ephemeral: true });
		}
	}

	private async setWelcomeChannel(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const channelOption = interaction.options.getChannel('channel');

		try {
			if (!channelOption) {
				await trpcNode.welcome.setChannel.mutate({
					guildId: guild.id,
					channelId: ''
				});

				const embed = new EmbedBuilder()
					.setTitle('Welcome Channel Disabled')
					.setColor(0xed4245)
					.setDescription('Welcome message channel has been cleared.')
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			}

			const channel = guild.channels.cache.get(channelOption.id);
			if (!channel || !channel.isTextBased()) {
				return interaction.reply({
					content: ':x: Please select a text channel.',
					ephemeral: true
				});
			}

			await trpcNode.welcome.setChannel.mutate({
				guildId: guild.id,
				channelId: channelOption.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Welcome Channel Set')
				.setColor(0x57f287)
				.addFields(
					{ name: 'Channel', value: `<#${channelOption.id}>`, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to set welcome channel.', ephemeral: true });
		}
	}

	private async toggleWelcome(interaction: Command.ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const enabled = interaction.options.getBoolean('enabled', true);

		try {
			await trpcNode.welcome.toggle.mutate({
				guildId: guild.id,
				status: enabled
			});

			const embed = new EmbedBuilder()
				.setTitle(enabled ? 'Welcome Messages Enabled' : 'Welcome Messages Disabled')
				.setColor(enabled ? 0x57f287 : 0xed4245)
				.addFields(
					{ name: 'Status', value: enabled ? 'Enabled' : 'Disabled', inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: ':x: Failed to toggle welcome messages.', ephemeral: true });
		}
	}
}
