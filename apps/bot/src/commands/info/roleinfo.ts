import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'roleinfo',
	description: 'Display information about a role',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class RoleInfoCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.addRoleOption(option =>
					option
						.setName('role')
						.setDescription('The role to get info about')
						.setRequired(true)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const role = interaction.options.getRole('role', true);
		const fullRole = await guild.roles.fetch(role.id).catch(() => null);
		if (!fullRole) {
			return interaction.reply({ content: 'Role not found.', ephemeral: true });
		}

		const permissions = fullRole.permissions.toArray();
		const displayPerms =
			permissions.length > 0
				? permissions
						.map(p => `\`${p}\``)
						.join(', ')
				: 'None';

		const embed = new EmbedBuilder()
			.setTitle(`Role: ${fullRole.name}`)
			.setColor(fullRole.color || 0x99aab5)
			.addFields(
				{
					name: 'ID',
					value: fullRole.id,
					inline: true
				},
				{
					name: 'Color',
					value: fullRole.hexColor,
					inline: true
				},
				{
					name: 'Position',
					value: fullRole.position.toString(),
					inline: true
				},
				{
					name: 'Members',
					value: fullRole.members.size.toString(),
					inline: true
				},
				{
					name: 'Mentionable',
					value: fullRole.mentionable ? 'Yes' : 'No',
					inline: true
				},
				{
					name: 'Hoisted',
					value: fullRole.hoist ? 'Yes' : 'No',
					inline: true
				},
				{
					name: 'Created',
					value: `<t:${Math.floor(fullRole.createdTimestamp / 1000)}:R>`,
					inline: true
				},
				{
					name: 'Permissions',
					value: displayPerms.length > 1024
						? displayPerms.substring(0, 1021) + '...'
						: displayPerms,
					inline: false
				}
			)
			.setTimestamp();

		return interaction.reply({ embeds: [embed] });
	}
}
