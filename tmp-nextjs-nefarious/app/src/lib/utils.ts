import { NefariousSettings, WatchMovie, WatchTVEpisode, WatchTVSeason } from '@prisma/client';

type Media = WatchMovie | WatchTVSeason | WatchTVEpisode;

export function getJackettSearchUrl(settings: NefariousSettings): string {
    const indexer = settings.jackett_filter_index || 'all';
    return `http://${settings.jackett_host}:${settings.jackett_port}/api/v2.0/indexers/${indexer}/results`;
}

export function isMagnetUrl(url: string): boolean {
    return url.startsWith('magnet:');
}

/**
 * Replaces the Jackett host in a URL with the one from settings.
 * Useful if Jackett is behind a different internal/external address.
 */
export function swapJackettHost(url: string, settings: NefariousSettings): string {
    const parsed = new URL(url);
    parsed.hostname = settings.jackett_host;
    parsed.port = String(settings.jackett_port);
    return parsed.toString();
}

/**
 * Takes a Jackett download link and returns the final magnet or .torrent URL.
 */
export async function traceTorrentUrl(url: string): Promise<string> {
    if (isMagnetUrl(url)) {
        return url;
    }

    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30000) });

    // If redirected to a magnet link, use that.
    if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('Location');
        if (location && isMagnetUrl(location)) {
            return location;
        }
    }

    if (!response.ok) {
        throw new Error(`Failed to trace torrent URL: ${response.statusText}`);
    }

    return url;
}

/**
 * Sanitizes a path component to be safe for filesystems.
 */
export function sanitizePathComponent(title: string): string {
    if (!title) {
        return '';
    }
    return title
        .trim()
        .replace(/[^\w\s.():-]/g, '') // Remove unsafe characters
        .replace(/\s*:\s*/g, ' - '); // Replace colons
}

/**
 * Generates the new directory and file name for a completed download.
 */
export function getMediaNewPathAndName(
    media: Media,
    torrentName: string,
    isSingleFile: boolean
): { newDir: string | null; newName: string } {
    let baseName = '';
    let dirName: string | null = null;
    const year = media.release_date ? new Date(media.release_date).getFullYear() : '';

    if ('tmdb_movie_id' in media) {
        // WatchMovie
        baseName = `${media.name} (${year})`;
        dirName = isSingleFile ? baseName : null;
    } else {
        // TV Show (Season or Episode)
        // @ts-ignore
        const showName = media.watch_tv_show.name;
        const seasonNum = `S${String(media.season_number).padStart(2, '0')}`;

        if ('episode_number' in media) {
            // WatchTVEpisode
            const episodeNum = `E${String(media.episode_number).padStart(2, '0')}`;
            baseName = `${showName} - ${seasonNum}${episodeNum}`;
            dirName = `${showName}/Season ${media.season_number}`;
        } else {
            // WatchTVSeason
            baseName = `${showName} - ${seasonNum}`;
            dirName = showName;
        }
    }

    let finalName = sanitizePathComponent(baseName);
    if (isSingleFile) {
        const extensionMatch = torrentName.match(/\.[a-z0-9]{2,4}$/i);
        if (extensionMatch) {
            finalName += extensionMatch[0];
        }
    }

    return {
        newDir: dirName ? sanitizePathComponent(dirName) : null,
        newName: finalName,
    };
}
