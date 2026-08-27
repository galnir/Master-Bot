import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetHubSetupCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubcommandInGroup: {
				parentCommandName: 'set',
				groupName: 'hub',
				slashSubcommand: builder =>
					builder
						.setName('setup')
						.setDescription('Set up Join-to-Create temporary voice channel hub')
						.addStringOption(opt =>
							opt
								.setName('category')
								.setDescription('Category name for temporary channels (default: Temporary Channels)')
								.setRequired(false)
						)
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		const categoryName = interaction.options.getString('category') || 'Temporary Channels';
		await interaction.deferReply();

		try {
			await trpcNode.hub.create.mutate({
				guildId: guild.id,
				name: categoryName
			});

			const embed = new EmbedBuilder()
				.setTitle('Voice Channel Hub Created')
				.setColor(0x57f287)
				.setDescription(
					`Voice channel hub has been created under category **${categoryName}**!\n\n` +
					`Users joining the **Join To Create** channel will automatically get a private voice channel created for them.`
				)
				.setTimestamp();

			return interaction.editReply({ embeds: [embed] });
		} catch (error) {
			return interaction.editReply({
				content: ':x: Failed to create Voice Channel Hub. Please ensure the bot has channel management permissions.'
			});
		}
	}
}
