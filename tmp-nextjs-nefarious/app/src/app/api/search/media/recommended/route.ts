import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings/getSettings';
import { tmdb } from '@/lib/services/tmdb';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const mediaType = (searchParams.get('media_type') || 'tv').toLowerCase();
    const idStr = searchParams.get('tmdb_media_id');
    if (!idStr) {
        return NextResponse.json({ error: 'tmdb_media_id required' }, { status: 400 });
    }

    const id = Number(idStr);
    if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: 'Invalid tmdb_media_id' }, { status: 400 });
    }
    if (!['movie', 'tv'].includes(mediaType)) {
        return NextResponse.json({ error: 'Invalid media_type' }, { status: 400 });
    }

    try {
        const settings = await getSettings();
        const payload = await (mediaType === 'movie'
            ? tmdb.movies.recommendations(id, settings)
            : tmdb.tv.recommendations(id, settings));
        return NextResponse.json(payload);
    } catch {
        return NextResponse.json({ error: 'TMDB error' }, { status: 502 });
    }
}
