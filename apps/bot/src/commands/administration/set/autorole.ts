import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetAutoroleCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubCommand: {
				parentCommandName: 'set',
				slashSubcommand: builder =>
					builder
						.setName('autorole')
						.setDescription('Set a role to auto-assign to new members')
						.addRoleOption(opt =>
							opt
								.setName('role')
								.setDescription('The role to auto-assign (leave empty to disable)')
								.setRequired(false)
						)
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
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
}
