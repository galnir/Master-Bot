'use server';

import { prisma } from '@master-bot/db';
import { auth } from '@master-bot/auth';

export async function getQueueState(guildId: string) {
	const queue = await prisma.guildQueue.findUnique({
		where: { guildId }
	});

	if (!queue) {
		return { current: null, tracks: [] };
	}

	const tracks = JSON.parse(queue.tracks || '[]');
	return { current: queue.current, tracks };
}

export async function getCommands(guildId: string) {
	const commands = await prisma.queueCommand.findMany({
		where: { guildId, processed: false },
		orderBy: { createdAt: 'asc' }
	});
	return { commands };
}

export async function markProcessed(id: string) {
	await prisma.queueCommand.update({
		where: { id },
		data: { processed: true }
	});
}

export async function sendCommand(
	guildId: string,
	action: string,
	data?: any
) {
	await prisma.queueCommand.create({
		data: {
			guildId,
			action,
			data: data ? JSON.stringify(data) : null
		}
	});
}

export async function syncQueueState(
	guildId: string,
	current: any,
	tracks: string
) {
	await prisma.guildQueue.upsert({
		where: { guildId },
		update: { current, tracks },
		create: { guildId, current, tracks }
	});
}

export async function sendSkipCommand(guildId: string) {
	return sendCommand(guildId, 'skip');
}

export async function sendRemoveCommand(guildId: string, position: number) {
	return sendCommand(guildId, 'remove', { position });
}

export async function sendReorderCommand(
	guildId: string,
	from: number,
	to: number
) {
	return sendCommand(guildId, 'reorder', { from, to });
}

export async function sendClearCommand(guildId: string) {
	return sendCommand(guildId, 'clear');
}

export async function getSavedPlaylists(userId: string) {
	const playlists = await prisma.playlist.findMany({
		where: { userId },
		include: { songs: true },
		orderBy: { id: 'asc' }
	});
	return { playlists };
}

export async function saveAsPlaylist(
	guildId: string,
	name: string,
	userId: string
) {
	const queue = await prisma.guildQueue.findUnique({
		where: { guildId }
	});

	if (!queue) {
		return { success: false, error: 'No queue found for this guild' };
	}

	const tracks = JSON.parse(queue.tracks || '[]');
	if (tracks.length === 0 && !queue.current) {
		return { success: false, error: 'Queue is empty' };
	}

	const playlist = await prisma.playlist.create({
		data: {
			name,
			user: { connect: { id: userId } }
		}
	});

	const songsToCreate: any[] = [];

	if (queue.current) {
		const current =
			typeof queue.current === 'string'
				? JSON.parse(queue.current)
				: queue.current;
		songsToCreate.push({
			length: current.length ?? current.duration ?? 0,
			track: current.track ?? current.encoded ?? '',
			identifier: current.identifier ?? '',
			author: current.author ?? '',
			isStream: current.isStream ?? false,
			position: 0,
			title: current.title ?? 'Unknown',
			uri: current.uri ?? '',
			isSeekable: current.isSeekable ?? true,
			sourceName: current.sourceName ?? 'unknown',
			thumbnail: current.thumbnail ?? '',
			added: current.added ?? Date.now(),
			playlistId: playlist.id
		});
	}

	tracks.forEach((track: any, index: number) => {
		songsToCreate.push({
			length: track.length ?? track.duration ?? 0,
			track: track.track ?? track.encoded ?? '',
			identifier: track.identifier ?? '',
			author: track.author ?? '',
			isStream: track.isStream ?? false,
			position: index + 1,
			title: track.title ?? 'Unknown',
			uri: track.uri ?? '',
			isSeekable: track.isSeekable ?? true,
			sourceName: track.sourceName ?? 'unknown',
			thumbnail: track.thumbnail ?? '',
			added: track.added ?? Date.now(),
			playlistId: playlist.id
		});
	});

	if (songsToCreate.length > 0) {
		await prisma.song.createMany({ data: songsToCreate });
	}

	return { success: true, playlist };
}

export async function loadPlaylistIntoQueue(
	guildId: string,
	playlistId: number
) {
	const playlist = await prisma.playlist.findUnique({
		where: { id: playlistId },
		include: { songs: true }
	});

	if (!playlist) {
		return { success: false, error: 'Playlist not found' };
	}

	for (const song of playlist.songs) {
		await sendCommand(guildId, 'addTracks', {
			query: song.uri,
			encoded: song.track
		});
	}

	return { success: true };
}

export async function deletePlaylist(userId: string, name: string) {
	await prisma.playlist.deleteMany({
		where: { userId, name }
	});
	return { success: true };
}
