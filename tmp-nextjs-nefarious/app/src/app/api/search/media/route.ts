import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings/getSettings';
import { tmdb } from '@/lib/services/tmdb';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const mediaType = (searchParams.get('media_type') || 'tv').toLowerCase();
    const query = searchParams.get('q') || '';
    const pageStr = searchParams.get('page') || '1';
    const page = Number(pageStr) || 1;

    if (!['movie', 'tv'].includes(mediaType)) {
        return NextResponse.json({ error: 'Invalid media_type' }, { status: 400 });
    }
    if (!query) {
        return NextResponse.json({ error: 'q required' }, { status: 400 });
    }

    try {
        const settings = await getSettings();
        const raw = await (mediaType === 'movie'
            ? tmdb.search.movie(query, page, settings)
            : tmdb.search.tv(query, page, settings));
        return NextResponse.json(raw);
    } catch (e) {
        return NextResponse.json({ error: 'TMDB error' }, { status: 502 });
    }
}
