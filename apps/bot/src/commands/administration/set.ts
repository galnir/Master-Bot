import { Subcommand } from '@kaname-png/plugin-subcommands-advanced';
import { ApplyOptions } from '@sapphire/decorators';
import { ApplicationCommandRegistry } from '@sapphire/framework';
import { PermissionFlagsBits } from 'discord.js';

@ApplyOptions<Subcommand.Options>({
	name: 'set',
	description: 'Configure bot settings for this server',
	preconditions: ['isCommandDisabled', 'GuildOnly']
})
export class SetCommand extends Subcommand {
	public override registerApplicationCommands(registry: ApplicationCommandRegistry) {
		registry.registerChatInputCommand(
			ctx => {
				// Register subcommand groups
				ctx.addSubcommandGroup(group =>
					group
						.setName('twitch')
						.setDescription('Twitch notification settings')
				);
				ctx.addSubcommandGroup(group =>
					group
						.setName('hub')
						.setDescription('Voice Channel Hub (Join-to-Create) settings')
				);
				ctx.addSubcommandGroup(group =>
					group
						.setName('welcome')
						.setDescription('Welcome message settings')
				);

				// Let the plugin register subcommands and group subcommands
				this.hooks.groups(this, ctx);
				this.hooks.subcommands(this, ctx);

				return ctx
					.setName(this.name)
					.setDescription(this.description)
					.setDefaultMemberPermissions(PermissionFlagsBits.Administrator);
			}
		);
	}
}
