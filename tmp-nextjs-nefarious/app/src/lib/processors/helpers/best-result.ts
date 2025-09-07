import { JackettResult } from './torrent-types';

/**
 * Select the result with highest seeder count.
 */
export function getBestTorrentResult<T extends JackettResult>(results: T[]): T | null {
    if (!results.length) {
        console.info('No valid best search result');
        return null;
    }
    let best = results[0];
    for (const r of results) {
        if (r.Seeders > best.Seeders) {
            best = r;
        }
    }
    return best;
}
