import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'userinfo',
	description: 'Display information about a user',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class UserInfoCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.addUserOption(option =>
					option
						.setName('user')
						.setDescription('The user to get info about')
						.setRequired(false)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const user = interaction.options.getUser('user') || interaction.user;
		const member = await guild.members.fetch(user.id).catch(() => null);

		const embed = new EmbedBuilder()
			.setAuthor({
				name: user.tag,
				iconURL: user.displayAvatarURL({ size: 256 })
			})
			.setColor(member?.displayHexColor || 'Aqua')
			.addFields(
				{
					name: 'ID',
					value: user.id,
					inline: true
				},
				{
					name: 'Username',
					value: user.username,
					inline: true
				},
				{
					name: 'Bot',
					value: user.bot ? 'Yes' : 'No',
					inline: true
				},
				{
					name: 'Account Created',
					value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`,
					inline: true
				}
			)
			.setThumbnail(user.displayAvatarURL({ size: 256 }))
			.setTimestamp();

		if (member) {
			embed.addFields(
				{
					name: 'Joined Server',
					value: `<t:${Math.floor(member.joinedTimestamp! / 1000)}:R>`,
					inline: true
				},
				{
					name: 'Nickname',
					value: member.nickname || 'None',
					inline: true
				},
				{
					name: 'Roles',
					value:
						member.roles.cache
							.filter(r => r.id !== guild.id)
							.map(r => `<@&${r.id}>`)
							.join(', ') || 'None',
					inline: false
				}
			);
		}

		return interaction.reply({ embeds: [embed] });
	}
}
