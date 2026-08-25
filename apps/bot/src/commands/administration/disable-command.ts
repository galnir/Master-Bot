import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { trpcNode } from '../../trpc';

@ApplyOptions<Command.Options>({
	name: 'disable-command',
	description: 'Disable a command for this server',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class DisableCommandCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
				.addStringOption(option =>
					option
						.setName('command')
						.setDescription('The command to disable')
						.setRequired(true)
						.setAutocomplete(true)
				)
		);
	}

	public override async autocompleteRun(
		interaction: import('discord.js').AutocompleteInteraction
	) {
		const commands = interaction.client.application?.commands.cache;
		const focused = interaction.options.getFocused(true);
		const result = commands
			?.sorted((a, b) => a.name.localeCompare(b.name))
			.filter(c => c.name.startsWith(focused.value.toLowerCase()))
			.map(c => ({ name: c.name, value: c.name }))
			.slice(0, 25);

		return interaction.respond(result || []);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const guild = interaction.guild;
		if (!guild) return;

		const commandName = interaction.options.getString('command', true).toLowerCase();

		try {
			const { disabledCommands } = await trpcNode.command.getDisabledCommands.query({
				guildId: guild.id
			});

			if (disabledCommands.includes(commandName)) {
				return interaction.reply({
					content: `Command \`/${commandName}\` is already disabled.`,
					ephemeral: true
				});
			}

			await trpcNode.command.toggleCommand.mutate({
				guildId: guild.id,
				commandId: commandName,
				status: true
			});

			const embed = new EmbedBuilder()
				.setTitle('Command Disabled')
				.setColor('Red')
				.addFields(
					{ name: 'Command', value: `\`/${commandName}\``, inline: true },
					{ name: 'Server', value: guild.name, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch {
			return interaction.reply({ content: 'Failed to disable command.', ephemeral: true });
		}
	}
}
