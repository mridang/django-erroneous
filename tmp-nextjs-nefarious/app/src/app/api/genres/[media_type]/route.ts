import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings/getSettings';
import { tmdb } from '@/lib/services/tmdb';

export async function GET(
	request: NextRequest,
	// --- CHANGE STARTS HERE ---
	{ params }: { params: Promise<{ media_type: string }> } // params is now a Promise
	// --- CHANGE ENDS HERE ---
) {
	const resolvedParams = await params;

	const mediaType = resolvedParams.media_type.toLowerCase();
    if (!['movie', 'tv'].includes(mediaType)) {
        return NextResponse.json({ error: 'Invalid media_type' }, { status: 400 });
    }
    try {
        const settings = await getSettings();
        const raw = (await (mediaType === 'movie'
            ? tmdb.genres.movieList(settings)
            : tmdb.genres.tvList(settings))) as { genres?: unknown[] };
        return NextResponse.json(raw.genres || []);
    } catch {
        return NextResponse.json({ error: 'TMDB error' }, { status: 502 });
    }
}
