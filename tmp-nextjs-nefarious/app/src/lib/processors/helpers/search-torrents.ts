import { SEARCH_MEDIA_TYPE_MOVIE, SEARCH_MEDIA_TYPE_TV } from '@/lib/services/jackett';
import { getJackettSearchUrl } from '@/lib/utils';
import { NefariousSettings } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { JackettResult } from './torrent-types';

/**
 * Category lists mirror Python constants.
 */
const CAT_MOVIES = [2000, 2010, 2030, 2040, 2050, 2060, 2070];
const CAT_TV = [5000, 5010, 5020, 5030, 5040, 5060, 5070, 5080];

type MediaType = 'movie' | 'tv';

/**
 * Raw search wrapper (Python: SearchTorrents).
 */
export class SearchTorrents {
    ok = true;
    error_content: string | null = null;
    results: JackettResult[] = [];
    private settings!: NefariousSettings;

    constructor(
        private mediaType: MediaType,
        private query: string
    ) {}

    /**
     * Execute the HTTP call (mirrors Python behavior).
     */
    public async exec(): Promise<this> {
        if (this.mediaType !== SEARCH_MEDIA_TYPE_MOVIE && this.mediaType !== SEARCH_MEDIA_TYPE_TV) {
            throw new Error('Invalid media type');
        }
        this.settings = (await prisma.nefariousSettings.findFirst()) as NefariousSettings;
        const url = new URL(getJackettSearchUrl(this.settings));
        url.searchParams.set('apikey', this.settings.jackett_token);
        url.searchParams.set('Query', this.query);
        const cats = this.mediaType === SEARCH_MEDIA_TYPE_MOVIE ? CAT_MOVIES : CAT_TV;
        cats.forEach((c) => url.searchParams.append('Category[]', String(c)));

        const res = await fetch(url.toString(), {
            signal: AbortSignal.timeout(90_000),
        });
        console.info(`jackett search: query=${this.query}, url=${res.url}`);

        if (!res.ok) {
            this.ok = false;
            this.error_content = await res.text();
            return this;
        }
        try {
            const json = await res.json();
            this.results = json.Results || [];
        } catch (e) {
            this.ok = false;
            this.error_content = `JSON parse error: ${e}`;
        }
        return this;
    }
}

/**
 * Combined search aggregator (Python: SearchTorrentsCombined).
 */
export class SearchTorrentsCombined {
    ok = true;
    error_content = '';
    results: JackettResult[] = [];

    constructor(private searches: SearchTorrents[]) {}

    public async exec(): Promise<this> {
        await Promise.all(this.searches.map((s) => s.exec()));
        this.ok = this.searches.some((s) => s.ok);
        for (const s of this.searches) {
            if (s.ok) {
                this.results.push(...s.results);
            } else {
                this.error_content += `\n${s.error_content ?? ''}`;
            }
        }
        return this;
    }
}

/**
 * Convenience single search (parity naming).
 */
export async function searchTorrentsPythonStyle(
    mediaType: MediaType,
    query: string
): Promise<SearchTorrents> {
    return new SearchTorrents(mediaType, query).exec();
}

/**
 * Convenience combined (episode dual query).
 */
export async function searchTorrentsCombined(
    searches: SearchTorrents[]
): Promise<SearchTorrentsCombined> {
    return new SearchTorrentsCombined(searches).exec();
}
