import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings/getSettings';
import { tmdb } from '@/lib/services/tmdb';

export async function GET(
    _req: NextRequest,
    { params }: { params: { media_type: string; media_id: string } }
) {
    const mediaType = params.media_type.toLowerCase();
    const id = Number(params.media_id);

    if (!['movie', 'tv'].includes(mediaType)) {
        return NextResponse.json({ error: 'Invalid media_type' }, { status: 400 });
    }
    if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: 'Invalid media_id' }, { status: 400 });
    }

    try {
        const settings = await getSettings();
        const videos = await (mediaType === 'movie'
            ? tmdb.movies.videos(id, settings)
            : tmdb.tv.videos(id, settings));
        return NextResponse.json(videos);
    } catch {
        return NextResponse.json({ error: 'TMDB error' }, { status: 502 });
    }
}
