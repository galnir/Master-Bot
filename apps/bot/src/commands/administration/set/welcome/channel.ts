import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetWelcomeChannelCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubcommandInGroup: {
				parentCommandName: 'set',
				groupName: 'welcome',
				slashSubcommand: builder =>
					builder
						.setName('channel')
						.setDescription('Set the text channel for welcome messages')
						.addChannelOption(opt =>
							opt
								.setName('channel')
								.setDescription('The channel for welcome messages (leave empty to disable)')
								.setRequired(false)
						)
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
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
}
