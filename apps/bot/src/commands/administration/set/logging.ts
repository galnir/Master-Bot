import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetLoggingCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubCommand: {
				parentCommandName: 'set',
				slashSubcommand: builder =>
					builder
						.setName('logging')
						.setDescription('Enable or disable server logging')
						.addBooleanOption(opt =>
							opt
								.setName('enabled')
								.setDescription('Enable or disable logging')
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
}
