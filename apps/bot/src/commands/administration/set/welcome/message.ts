import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetWelcomeMessageCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubcommandInGroup: {
				parentCommandName: 'set',
				groupName: 'welcome',
				slashSubcommand: builder =>
					builder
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
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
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
}
