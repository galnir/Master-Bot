/**
 * Returns the Lavalink node configuration from environment variables.
 * Uses LAVA_HOST, LAVA_PORT, LAVA_PASS, LAVA_SECURE (matching the .env format).
 * Throws if the required variables are not set.
 */
export function getLavalinkConfig() {
  const host = process.env.LAVA_HOST;
  const port = process.env.LAVA_PORT ? parseInt(process.env.LAVA_PORT, 10) : undefined;
  const password = process.env.LAVA_PASS;
  const secure = process.env.LAVA_SECURE === 'true';

  if (!host || !port || !password) {
    throw new Error(
      'LavaLink environment variables are not set. ' +
      'Please set LAVA_HOST, LAVA_PORT, and LAVA_PASS in your .env file.'
    );
  }

  return { host, port, password, secure };
}
