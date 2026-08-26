'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Mic, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { api } from '~/utils/api';

export default function HubPage({ params }: { params: { server_id: string } }) {
	const { server_id } = params;
	const [categoryName, setCategoryName] = useState('Temporary Channels');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [successMsg, setSuccessMsg] = useState<string | null>(null);

	const utils = api.useUtils();
	const getGuild = api.guild.getGuild.useQuery({ id: server_id });

	const createHub = api.hub.create.useMutation({
		onSuccess: () => {
			utils.guild.getGuild.invalidate({ id: server_id });
			setSuccessMsg('Voice Channel Hub created successfully!');
			setError(null);
			setIsSubmitting(false);
		},
		onError: (err) => {
			setError(err.message || 'Failed to create Voice Channel Hub');
			setSuccessMsg(null);
			setIsSubmitting(false);
		}
	});

	const deleteHub = api.hub.delete.useMutation({
		onSuccess: () => {
			utils.guild.getGuild.invalidate({ id: server_id });
			setSuccessMsg('Voice Channel Hub deleted successfully.');
			setError(null);
			setIsSubmitting(false);
		},
		onError: (err) => {
			setError(err.message || 'Failed to delete Voice Channel Hub');
			setSuccessMsg(null);
			setIsSubmitting(false);
		}
	});

	const guildData = getGuild.data?.guild;
	const hasHub = Boolean(guildData?.hub && guildData?.hubChannel);

	async function handleCreate(e: React.FormEvent) {
		e.preventDefault();
		if (!categoryName.trim()) return;
		setIsSubmitting(true);
		setError(null);
		setSuccessMsg(null);
		createHub.mutate({ guildId: server_id, name: categoryName.trim() });
	}

	async function handleDelete() {
		if (!confirm('Are you sure you want to delete the Voice Channel Hub? This will remove the category and Join-to-Create channel from Discord.')) {
			return;
		}
		setIsSubmitting(true);
		setError(null);
		setSuccessMsg(null);
		deleteHub.mutate({ guildId: server_id });
	}

	return (
		<div className="p-6 max-w-4xl mx-auto space-y-6">
			{/* Breadcrumb Header */}
			<div className="flex items-center gap-3">
				<Button variant="ghost" size="icon" asChild>
					<Link href={`/dashboard/${server_id}`}>
						<ChevronLeft size={20} />
					</Link>
				</Button>
				<div>
					<h1 className="text-2xl font-bold flex items-center gap-2">
						<Mic className="text-[#5865F2]" size={28} />
						Voice Channel Hub
					</h1>
					<p className="text-slate-500 dark:text-slate-400 text-sm">
						Allow users to automatically create temporary, private voice channels when joining a hub channel.
					</p>
				</div>
			</div>

			{/* Alert Messages */}
			{successMsg && (
				<div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 flex items-center gap-3 text-sm">
					<CheckCircle2 size={18} />
					{successMsg}
				</div>
			)}
			{error && (
				<div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center gap-3 text-sm">
					<AlertCircle size={18} />
					{error}
				</div>
			)}

			{/* Status & Configuration Card */}
			<div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
				<div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
					<div>
						<h2 className="text-lg font-semibold">Hub Status</h2>
						<p className="text-xs text-slate-500">
							Current status of the Join-to-Create voice system on this server.
						</p>
					</div>
					<div className="flex items-center gap-2">
						<span className={`w-3 h-3 rounded-full ${hasHub ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`} />
						<span className="text-sm font-medium">
							{hasHub ? 'Active' : 'Not Configured'}
						</span>
					</div>
				</div>

				{hasHub ? (
					<div className="space-y-4">
						<div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-2 text-sm">
							<p className="text-slate-700 dark:text-slate-300 font-medium">
								✅ Voice Channel Hub is active on your Discord server!
							</p>
							<p className="text-slate-500 text-xs leading-relaxed">
								When members join the <strong>Join To Create</strong> voice channel under your designated category, the bot will automatically create a custom voice channel for them with manage permissions, and delete it once empty.
							</p>
						</div>

						<div className="pt-2 flex justify-end">
							<Button
								variant="destructive"
								onClick={handleDelete}
								disabled={isSubmitting}
								className="flex items-center gap-2"
							>
								<Trash2 size={16} />
								Delete Voice Hub
							</Button>
						</div>
					</div>
				) : (
					<form onSubmit={handleCreate} className="space-y-4">
						<div>
							<label className="block text-sm font-medium mb-1">
								Category Name
							</label>
							<input
								type="text"
								value={categoryName}
								onChange={(e) => setCategoryName(e.target.value)}
								placeholder="e.g. Temporary Channels"
								className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:border-[#5865F2]"
								required
							/>
							<p className="text-xs text-slate-500 mt-1">
								The Discord channel category where temporary user channels will be created.
							</p>
						</div>

						<div className="pt-2 flex justify-end">
							<Button
								type="submit"
								disabled={isSubmitting || !categoryName.trim()}
								className="bg-[#5865F2] hover:bg-[#4752C4] text-white flex items-center gap-2"
							>
								<Plus size={16} />
								Create Voice Hub
							</Button>
						</div>
					</form>
				)}
			</div>
		</div>
	);
}
