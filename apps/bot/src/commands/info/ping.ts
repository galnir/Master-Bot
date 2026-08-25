import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';

@ApplyOptions<Command.Options>({
	name: 'ping',
	description: 'Shows bot latency and connection info',
	preconditions: ['isCommandDisabled']
})
export class PingCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder.setName(this.name).setDescription(this.description)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const sent = await interaction.deferReply({ fetchReply: true });

		const roundtrip = sent.createdTimestamp - interaction.createdTimestamp;
		const wsPing = interaction.client.ws.ping;
		const uptime = interaction.client.uptime ?? 0;

		const days = Math.floor(uptime / 86400000);
		const hours = Math.floor((uptime % 86400000) / 3600000);
		const minutes = Math.floor((uptime % 3600000) / 60000);
		const seconds = Math.floor((uptime % 60000) / 1000);
		const uptimeStr = `${days}d ${hours}h ${minutes}m ${seconds}s`;

		const color =
			wsPing < 100 ? 'Green' : wsPing < 200 ? 'Yellow' : 'Red';

		const embed = new EmbedBuilder()
			.setTitle('Pong!')
			.addFields(
				{ name: 'WebSocket', value: `${wsPing}ms`, inline: true },
				{ name: 'API Latency', value: `${roundtrip}ms`, inline: true },
				{ name: 'Uptime', value: uptimeStr, inline: true }
			)
			.setColor(color)
			.setTimestamp();

		return interaction.editReply({ embeds: [embed] });
	}
}
