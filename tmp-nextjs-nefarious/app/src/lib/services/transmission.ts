import {NefariousSettings} from '@prisma/client';
import {Torrent, Transmission} from '@ctrl/transmission';
import type {NormalizedTorrent} from '@ctrl/shared-torrent';

/**
 * Creates and configures a Transmission RPC client.
 *
 * @param settings - Connection settings for Transmission RPC
 * @returns Configured Transmission client instance
 */
export function getTransmissionClient(settings: NefariousSettings): Transmission {
	const protocol = 'http';
	const baseUrl = `${protocol}://${settings.transmission_host}:${settings.transmission_port}/transmission/rpc`;

	return new Transmission({
		baseUrl,
		username: settings.transmission_user ?? undefined,
		password: settings.transmission_pass ?? undefined,
		timeout: 20 * 1000,
	});
}

/**
 * Adds a torrent via URL or magnet link.
 *
 * @param client - Transmission RPC client
 * @param uri - HTTP URL or magnet link
 * @returns Object containing hash, name, and id (same as hash)
 */
export async function addTorrent(
	client: Transmission,
	uri: string
): Promise<{ hash: string; name: string; id: string }> {
	const res = await client.addMagnet(uri);
	if (res.result !== 'success') {
		throw new Error(`addTorrent failed: ${res.result}`);
	} else {
		const added = res.arguments['torrent-added'];
		return { hash: added.hashString, name: added.name, id: added.hashString };
	}
}

/**
 * Pauses a running torrent by hash.
 *
 * @param client - Transmission RPC client
 * @param hash - Torrent hash to pause
 */
export async function pauseTorrent(
	client: Transmission,
	hash: string
): Promise<void> {
	const res = await client.pauseTorrent(hash);
	if (res.result !== 'success') {
		throw new Error(`pauseTorrent failed for ${hash}: ${res.result}`);
	}
}

/**
 * Resumes a paused torrent by hash.
 *
 * @param client - Transmission RPC client
 * @param hash - Torrent hash to resume
 */
export async function resumeTorrent(
	client: Transmission,
	hash: string
): Promise<void> {
	const res = await client.resumeTorrent(hash);
	if (res.result !== 'success') {
		throw new Error(`resumeTorrent failed for ${hash}: ${res.result}`);
	}
}

/**
 * Retrieves normalized metadata for a torrent by hash.
 *
 * @param client - Transmission RPC client
 * @param hash - Torrent hash to fetch
 * @returns Normalized torrent data
 */
export async function getTorrent(
	client: Transmission,
	hash: string
): Promise<NormalizedTorrent> {
	return client.getTorrent(hash);
}

/**
 * Removes a torrent, optionally deleting its data.
 *
 * @param client - Transmission RPC client
 * @param hash - Torrent hash to remove
 * @param deleteData - Whether to delete data (default false)
 */
export async function removeTorrent(
	client: Transmission,
	hash: string,
	deleteData = false
): Promise<void> {
	const response = await client.removeTorrent(hash, deleteData);
	if (response.result !== 'success') {
		throw new Error(`removeTorrent failed for ${hash}: ${response.result}`);
	}
}

/**
 * Counts active torrents (not finished) in the session.
 *
 * @param client - Transmission RPC client
 * @returns Number of active torrents
 */
export async function countActiveTorrents(
	client: Transmission
): Promise<number> {
	const response = await client.listTorrents();
	if (response.result !== 'success') {
		throw new Error(`Counting active torrents failed: ${response.result}`);
	} else {
		return response.arguments.torrents.filter((t: Torrent) => !t.isFinished).length;
	}
}
