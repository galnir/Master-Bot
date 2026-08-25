import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits, TextChannel } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'slowmode',
	description: 'Set the slowmode delay for a channel',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SlowmodeCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
				.addIntegerOption(option =>
					option
						.setName('seconds')
						.setDescription('Slowmode delay in seconds (0 to disable, max 21600)')
						.setMinValue(0)
						.setMaxValue(21600)
						.setRequired(true)
				)
				.addChannelOption(option =>
					option
						.setName('channel')
						.setDescription('The channel to set slowmode for')
						.setRequired(false)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const channelOption = interaction.options.getChannel('channel');
		const seconds = interaction.options.getInteger('seconds', true);

		const targetChannel = channelOption
			? guild.channels.cache.get(channelOption.id)
			: interaction.channel;

		if (!targetChannel || !targetChannel.isTextBased()) {
			return interaction.reply({ content: 'Invalid channel.', ephemeral: true });
		}

		const channel = targetChannel as TextChannel;

		try {
			await channel.setRateLimitPerUser(seconds);

			const embed = new EmbedBuilder()
				.setTitle('Slowmode Updated')
				.setColor('Aqua')
				.addFields(
					{ name: 'Channel', value: `<#${channel.id}>`, inline: true },
					{
						name: 'Slowmode',
						value: seconds === 0 ? 'Disabled' : `${seconds} second(s)`,
						inline: true
					},
					{ name: 'Moderator', value: `${interaction.user.tag}`, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to set slowmode.', ephemeral: true });
		}
	}
}
