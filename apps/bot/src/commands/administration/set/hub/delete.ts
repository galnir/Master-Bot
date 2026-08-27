import { Command } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder } from 'discord.js';
import { trpcNode } from '../../../../trpc';

@ApplyOptions<Command.Options>({
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetHubDeleteCommand extends Command {
	public constructor(context: Command.Context, options: Command.Options) {
		super(context, {
			...options,
			registerSubcommandInGroup: {
				parentCommandName: 'set',
				groupName: 'hub',
				slashSubcommand: builder =>
					builder
						.setName('delete')
						.setDescription('Delete the Join-to-Create voice channel hub')
			}
		});
	}

	public override async chatInputRun(interaction: import('discord.js').ChatInputCommandInteraction) {
		const guild = interaction.guild;
		if (!guild) return;

		await interaction.deferReply();

		try {
			await trpcNode.hub.delete.mutate({
				guildId: guild.id
			});

			const embed = new EmbedBuilder()
				.setTitle('Voice Channel Hub Deleted')
				.setColor(0xed4245)
				.setDescription('The Voice Channel Hub category and Join-to-Create channel have been removed.')
				.setTimestamp();

			return interaction.editReply({ embeds: [embed] });
		} catch (error) {
			return interaction.editReply({
				content: ':x: Failed to delete Voice Channel Hub or no hub was currently configured.'
			});
		}
	}
}
