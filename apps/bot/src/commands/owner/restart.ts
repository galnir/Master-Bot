import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { PermissionFlagsBits } from 'discord.js';
import { spawn } from 'child_process';
import { join } from 'path';
import { container } from '@sapphire/framework';

@ApplyOptions<Command.Options>({
	name: 'restart',
	description: 'Restart the bot or LavaLink server (DM only, bot owner)',
	preconditions: ['DMOnly', 'OwnerOnly']
})
export class RestartCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(
			builder =>
				builder
					.setName(this.name)
					.setDescription(this.description)
					.setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
					.addSubcommand(sub =>
						sub
							.setName('all')
							.setDescription('Restart the entire bot (LavaLink + bot process)')
							.addStringOption(opt =>
								opt
									.setName('mode')
									.setDescription('Restart mode (default: production)')
									.setRequired(false)
									.addChoices(
										{ name: 'Production', value: 'production' },
										{ name: 'Development', value: 'development' }
									)
							)
					)
					.addSubcommand(sub =>
						sub.setName('lavalink').setDescription('Soft restart LavaLink (refresh node connection)')
					),
			{ idHints: [] }
		);
	}

	public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
		const sub = interaction.options.getSubcommand();

		if (sub === 'all') return this.handleRestartAll(interaction);
		if (sub === 'lavalink') return this.handleRestartLavalink(interaction);
		return undefined;
	}

	private async handleRestartAll(interaction: Command.ChatInputCommandInteraction) {
		const mode = interaction.options.getString('mode') ?? 'production';
		const script = mode === 'development' ? 'dev.mjs' : 'start.mjs';

		await interaction.reply({
			content: `:arrows_counterclockwise: Restarting in **${mode}** mode...`,
			ephemeral: true
		});

		const cwd = join(process.cwd());
		const child = spawn('node', [`scripts/${script}`], {
			cwd,
			detached: true,
			stdio: 'ignore'
		});
		child.unref();

		setTimeout(() => process.exit(0), 1000);
		return undefined;
	}

	private async handleRestartLavalink(interaction: Command.ChatInputCommandInteraction) {
		await interaction.deferReply({ ephemeral: true });

		const music = (container.client as any).music;
		const nodeManager = music.nodeManager;

		try {
			const nodes = nodeManager.nodes;
			const node = nodes.values().next().value;

			if (!node) {
				return interaction.editReply({
					content: ':x: No LavaLink node found.'
				});
			}

			const nodeId = node.options?.id || node.name || 'Main';

			await nodeManager.disconnectAll();
			await nodeManager.deleteNode(nodeId);

			const host = process.env.LAVA_HOST || '127.0.0.1';
			const port = process.env.LAVA_PORT ? +process.env.LAVA_PORT : 2333;
			const pass = process.env.LAVA_PASS || 'youshallnotpass';
			const secure = process.env.LAVA_SECURE === 'true';

			const newNode = nodeManager.createNode({
				id: nodeId,
				authorization: pass,
				host,
				port,
				secure
			});

			newNode.connect();

			await interaction.editReply({
				content: `:white_check_mark: LavaLink node **${nodeId}** restarted. Reconnecting...`
			});
			return undefined;
		} catch (error: any) {
			await interaction.editReply({
				content: `:x: Failed to restart LavaLink: ${error?.message || error}`
			});
			return undefined;
		}
	}
}
