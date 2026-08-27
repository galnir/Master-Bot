import type { Queue } from '../../lib/music/classes/Queue';
import { container } from '@sapphire/framework';

/**
 * Attaches a `trackEnd` listener to the provided Lavalink player. When a track finishes naturally,
 * it forwards the event to the `musicFinish` listener which advances the queue.
 */
export function attachTrackEndListener(queue: Queue): void {
  const player = queue.player;
  if (!player) return;

  // Ensure we don't register duplicate listeners.
  (player as any).removeAllListeners('trackEnd');

  (player as any).on('trackEnd', async (track: any, reason: string) => {
    const finishedNaturally = reason === 'FINISHED';
    // Emit a custom event that the MusicFinishListener listens for.
    container.client.emit('musicFinish', queue, !finishedNaturally ? true : false);
    // If the track finished naturally, advance the queue.
    if (finishedNaturally) {
      await queue.next({ skipped: false });
    }
  });
}
