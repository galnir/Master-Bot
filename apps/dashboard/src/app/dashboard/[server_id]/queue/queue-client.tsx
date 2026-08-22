'use client';

import { useState, useEffect, useCallback } from 'react';
import {
	getQueueState,
	getSavedPlaylists,
	sendSkipCommand,
	sendRemoveCommand,
	sendClearCommand,
	saveAsPlaylist,
	loadPlaylistIntoQueue,
	deletePlaylist
} from './actions';
import { Button } from '~/components/ui/button';

function formatDuration(ms: number): string {
	if (!ms || ms <= 0) return '0:00';
	const seconds = Math.floor(ms / 1000);
	const minutes = Math.floor(seconds / 60);
	const hours = Math.floor(minutes / 60);
	const secs = seconds % 60;
	if (hours > 0) {
		return `${hours}:${(minutes % 60).toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
	}
	return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

export default function QueueClient({
	params,
	userId
}: {
	params: { server_id: string };
	userId: string;
}) {
	const guildId = params.server_id;

	const [current, setCurrent] = useState<any>(null);
	const [tracks, setTracks] = useState<any[]>([]);
	const [playlists, setPlaylists] = useState<any[]>([]);
	const [loading, setLoading] = useState<string | null>(null);
	const [playlistName, setPlaylistName] = useState('');
	const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>('');
	const [initialLoad, setInitialLoad] = useState(true);

	const refreshQueue = useCallback(async () => {
		try {
			const queue = await getQueueState(guildId);
			setCurrent(queue.current);
			setTracks(queue.tracks);
		} catch {
			// Silent
		}
		setInitialLoad(false);
	}, [guildId]);

	const refreshPlaylists = useCallback(async () => {
		if (!userId) return;
		try {
			const result = await getSavedPlaylists(userId);
			setPlaylists(result.playlists);
		} catch {
			// Silent
		}
	}, [userId]);

	useEffect(() => {
		refreshQueue();
		refreshPlaylists();
		const interval = setInterval(refreshQueue, 3000);
		return () => clearInterval(interval);
	}, [refreshQueue, refreshPlaylists]);

	const handleSkip = async () => {
		setLoading('skip');
		await sendSkipCommand(guildId);
		await refreshQueue();
		setLoading(null);
	};

	const handleRemove = async (position: number) => {
		setLoading(`remove-${position}`);
		await sendRemoveCommand(guildId, position);
		await refreshQueue();
		setLoading(null);
	};

	const handleClear = async () => {
		if (!confirm('Clear all queued tracks?')) return;
		setLoading('clear');
		await sendClearCommand(guildId);
		await refreshQueue();
		setLoading(null);
	};

	const handleSavePlaylist = async () => {
		if (!playlistName.trim() || !userId) return;
		setLoading('save');
		const result = await saveAsPlaylist(
			guildId,
			playlistName.trim(),
			userId
		);
		if (result.success) {
			setPlaylistName('');
			await refreshPlaylists();
		} else {
			alert(result.error ?? 'Failed to save playlist');
		}
		setLoading(null);
	};

	const handleLoadPlaylist = async () => {
		if (!selectedPlaylistId) return;
		setLoading('load');
		await loadPlaylistIntoQueue(guildId, parseInt(selectedPlaylistId));
		await refreshQueue();
		setLoading(null);
	};

	const handleDeletePlaylist = async (name: string) => {
		if (!confirm(`Delete playlist "${name}"?`)) return;
		setLoading('delete');
		await deletePlaylist(userId, name);
		await refreshPlaylists();
		setLoading(null);
	};

	if (initialLoad) {
		return <div className="text-xl">Loading queue...</div>;
	}

	return (
		<div className="max-w-3xl space-y-8">
			<h1 className="text-3xl font-bold">Queue Management</h1>

			{/* Now Playing */}
			<div>
				<h2 className="text-xl font-semibold mb-3">Now Playing</h2>
				{current ? (
					<div className="flex items-center gap-4 p-4 rounded-lg bg-slate-700">
						<div className="flex-1 min-w-0">
							<p className="font-medium truncate">{current.title}</p>
							<p className="text-sm text-slate-300 truncate">
								{current.author}
							</p>
						</div>
						<div className="text-sm text-slate-400 whitespace-nowrap">
							{current.sourceName}
						</div>
						<div className="text-sm text-slate-400">
							{formatDuration(current.duration)}
						</div>
					</div>
				) : (
					<p className="text-slate-400">Nothing playing</p>
				)}
			</div>

			{/* Queued Tracks */}
			<div>
				<div className="flex items-center justify-between mb-3">
					<h2 className="text-xl font-semibold">
						Up Next ({tracks.length}{' '}
						{tracks.length === 1 ? 'song' : 'songs'})
					</h2>
					<div className="flex gap-2">
						<Button
							onClick={handleSkip}
							disabled={!current || loading === 'skip'}
							variant="default"
							className="bg-indigo-600 hover:bg-indigo-700"
						>
							{loading === 'skip' ? 'Skipping...' : 'Skip'}
						</Button>
						<Button
							onClick={handleClear}
							disabled={tracks.length === 0 || loading === 'clear'}
							variant="default"
							className="bg-red-600 hover:bg-red-700"
						>
							{loading === 'clear' ? 'Clearing...' : 'Clear Queue'}
						</Button>
					</div>
				</div>
				{tracks.length > 0 ? (
					<div className="space-y-2">
						{tracks.map((track: any, index: number) => (
							<div
								key={`${track.uri}-${index}`}
								className="flex items-center gap-3 p-3 rounded bg-slate-700/50"
							>
								<span className="text-sm text-slate-400 w-6 text-right">
									{index + 1}
								</span>
								<div className="flex-1 min-w-0">
									<p className="text-sm font-medium truncate">
										{track.title}
									</p>
									<p className="text-xs text-slate-400 truncate">
										{track.author}
									</p>
								</div>
								<span className="text-xs text-slate-400">
									{formatDuration(track.duration)}
								</span>
								<Button
									onClick={() => handleRemove(index)}
									disabled={loading !== null}
									variant="default"
									className="bg-red-600/50 hover:bg-red-600 text-xs px-2 py-1 h-auto"
								>
									{loading === `remove-${index}`
										? '...'
										: 'Remove'}
								</Button>
							</div>
						))}
					</div>
				) : (
					<p className="text-slate-400">No tracks in queue</p>
				)}
			</div>

			{/* Save as Playlist */}
			{tracks.length > 0 && (
				<div>
					<h2 className="text-xl font-semibold mb-3">
						Save as Playlist
					</h2>
					<div className="flex gap-2">
						<input
							type="text"
							value={playlistName}
							onChange={(e) => setPlaylistName(e.target.value)}
							placeholder="Playlist name"
							className="flex-1 px-3 py-2 rounded bg-slate-700 border border-slate-600 text-white placeholder-slate-400"
						/>
						<Button
							onClick={handleSavePlaylist}
							disabled={
								!playlistName.trim() || loading === 'save'
							}
							variant="default"
							className="bg-green-600 hover:bg-green-700"
						>
							{loading === 'save' ? 'Saving...' : 'Save'}
						</Button>
					</div>
				</div>
			)}

			{/* Load Playlist */}
			{playlists.length > 0 && (
				<div>
					<h2 className="text-xl font-semibold mb-3">
						Load Playlist
					</h2>
					<div className="flex gap-2">
						<select
							value={selectedPlaylistId}
							onChange={(e) =>
								setSelectedPlaylistId(e.target.value)
							}
							className="flex-1 px-3 py-2 rounded bg-slate-700 border border-slate-600 text-white"
						>
							<option value="">Select a playlist</option>
							{playlists.map((pl) => (
								<option key={pl.id} value={pl.id}>
									{pl.name} ({pl.songs.length} songs)
								</option>
							))}
						</select>
						<Button
							onClick={handleLoadPlaylist}
							disabled={
								!selectedPlaylistId || loading === 'load'
							}
							variant="default"
							className="bg-blue-600 hover:bg-blue-700"
						>
							{loading === 'load' ? 'Loading...' : 'Load'}
						</Button>
					</div>

					{/* Playlist management */}
					<div className="mt-4 space-y-2">
						{playlists.map((pl) => (
							<div
								key={pl.id}
								className="flex items-center justify-between p-3 rounded bg-slate-700/50"
							>
								<div>
									<p className="font-medium">{pl.name}</p>
									<p className="text-xs text-slate-400">
										{pl.songs.length} songs
									</p>
								</div>
								<Button
									onClick={() =>
										handleDeletePlaylist(pl.name)
									}
									disabled={loading !== null}
									variant="default"
									className="bg-red-600/50 hover:bg-red-600 text-xs px-2 py-1 h-auto"
								>
									Delete
								</Button>
							</div>
						))}
					</div>
				</div>
			)}
	 </div>
	);
}
