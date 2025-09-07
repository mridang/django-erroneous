/**
 * Jackett raw result (Python: each dict in search.results).
 */
export interface JackettResult {
    Title: string;
    Size: number;
    Seeders: number;
    MagnetUri?: string;
    Link: string;

    [key: string]: unknown;
}

/**
 * Enriched result after tracing torrent/magnet URL.
 */
export interface EnrichedJackettResult extends JackettResult {
    torrent_url: string;
}
