import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'serverinfo',
	description: 'Display information about this server',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class ServerInfoCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder.setName(this.name).setDescription(this.description)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const embed = new EmbedBuilder()
			.setTitle(guild.name)
			.setThumbnail(guild.iconURL({ size: 256 }))
			.setColor('Aqua')
			.addFields(
				{
					name: 'Owner',
					value: `<@${guild.ownerId}>`,
					inline: true
				},
				{
					name: 'Created',
					value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`,
					inline: true
				},
				{
					name: 'ID',
					value: guild.id,
					inline: true
				},
				{
					name: 'Members',
					value: guild.memberCount.toString(),
					inline: true
				},
				{
					name: 'Roles',
					value: guild.roles.cache.size.toString(),
					inline: true
				},
				{
					name: 'Channels',
					value: guild.channels.cache.size.toString(),
					inline: true
				},
				{
					name: 'Emojis',
					value: guild.emojis.cache.size.toString(),
					inline: true
				},
				{
					name: 'Boost Level',
					value: guild.premiumTier.toString(),
					inline: true
				},
				{
					name: 'Boosts',
					value: guild.premiumSubscriptionCount?.toString() || '0',
					inline: true
				}
			)
			.setFooter({
				text: `Server ID: ${guild.id}`
			})
			.setTimestamp();

		return interaction.reply({ embeds: [embed] });
	}
}
