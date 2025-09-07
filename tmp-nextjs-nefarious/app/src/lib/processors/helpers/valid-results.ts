import { EnrichedJackettResult, JackettResult } from './torrent-types';
import { NefariousSettings } from '@prisma/client';
import { swapJackettHost, traceTorrentUrl } from '@/lib/utils';

/**
 * Trace each result to populate a reliable torrent_url (magnet or .torrent).
 * Skip failures (exactly like Python behavior).
 */
export async function resultsWithValidUrls(
    results: JackettResult[],
    settings: NefariousSettings
): Promise<EnrichedJackettResult[]> {
    const enriched: EnrichedJackettResult[] = [];
    for (const r of results) {
        try {
            const torrent_url =
                (r as any).MagnetUri || (await traceTorrentUrl(swapJackettHost(r.Link, settings)));
            const populated: EnrichedJackettResult = { ...r, torrent_url };
            console.info(`Valid Match: "${r.Title}" with ${r.Seeders} Seeders`);
            enriched.push(populated);
        } catch (e) {
            console.info(`Exception tracing torrent url: ${e}`);
        }
    }
    return enriched;
}
