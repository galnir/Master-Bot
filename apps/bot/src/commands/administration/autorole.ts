import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { trpcNode } from '../../trpc';

@ApplyOptions<Command.Options>({
	name: 'autorole',
	description: 'Set a role to automatically assign to new members',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class AutoroleCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
				.addRoleOption(option =>
					option
						.setName('role')
						.setDescription('The role to auto-assign (leave empty to disable)')
						.setRequired(false)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const role = interaction.options.getRole('role');

		try {
			if (!role) {
				// Disable autorole
				await trpcNode.guild.setAutorole.mutate({
					guildId: guild.id,
					autorole: null
				});

				const embed = new EmbedBuilder()
					.setTitle('Autorole Disabled')
					.setColor('Red')
					.setDescription('Auto-role has been disabled for this server.')
					.setTimestamp();

				return interaction.reply({ embeds: [embed] });
			}

			// Check if bot can assign this role
			const botMember = await guild.members.fetchMe();
			if (!botMember) {
				return interaction.reply({ content: 'Failed to fetch bot member.', ephemeral: true });
			}

			if (role.position >= botMember.roles.highest.position) {
				return interaction.reply({
					content: 'I cannot assign this role. It is higher than or equal to my highest role.',
					ephemeral: true
				});
			}

			await trpcNode.guild.setAutorole.mutate({
				guildId: guild.id,
				autorole: role.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Autorole Set')
				.setColor('Green')
				.addFields(
					{ name: 'Role', value: `<@&${role.id}>`, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setDescription('New members will automatically receive this role.')
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to set autorole.', ephemeral: true });
		}
	}
}
