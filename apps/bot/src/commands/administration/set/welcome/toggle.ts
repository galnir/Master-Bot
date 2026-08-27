import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetWelcomeToggleCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubcommandInGroup: {
				parentCommandName: 'set',
				groupName: 'welcome',
				slashSubcommand: builder =>
					builder
						.setName('toggle')
						.setDescription('Enable or disable welcome messages')
						.addBooleanOption(opt =>
							opt
								.setName('enabled')
								.setDescription('Enable or disable welcome messages')
								.setRequired(true)
						)
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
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
