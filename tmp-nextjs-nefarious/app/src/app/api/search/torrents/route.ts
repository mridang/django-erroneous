import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings/getSettings';
import {
    searchTorrents,
    SEARCH_MEDIA_TYPE_MOVIE,
    SEARCH_MEDIA_TYPE_TV,
} from '@/lib/services/jackett';

const MEDIA_TYPES = new Set<string>([SEARCH_MEDIA_TYPE_MOVIE, SEARCH_MEDIA_TYPE_TV]);

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const mediaTypeRaw = (searchParams.get('media_type') || SEARCH_MEDIA_TYPE_MOVIE).toLowerCase();
    const mediaType = MEDIA_TYPES.has(mediaTypeRaw)
        ? (mediaTypeRaw as 'movie' | 'tv')
        : SEARCH_MEDIA_TYPE_MOVIE;

    if (!q || !q.trim()) {
        return NextResponse.json({ error: 'Missing query parameter q' }, { status: 400 });
    }

    try {
        const settings = await getSettings();
        const results = await searchTorrents(q.trim(), mediaType, settings);
        // Django returns a list of torrent result dicts; we just return raw Jackett results.
        return NextResponse.json(results, { status: 200 });
    } catch (e) {
        return NextResponse.json({ error: 'Torrent search failed' }, { status: 502 });
    }
}
