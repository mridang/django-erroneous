import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings/getSettings';
import { tmdb } from '@/lib/services/tmdb';

interface TvSeason {
    season_number: number;
    episodes?: unknown[];

    [k: string]: unknown;
}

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
        const detail = await (mediaType === 'movie'
            ? tmdb.movies.info(id, settings)
            : tmdb.tv.info(id, settings));

        if (mediaType === 'tv' && detail && typeof detail === 'object' && 'seasons' in detail) {
            const tvObj = detail as { seasons: TvSeason[]; id: number };
            // Omit season 0
            const filtered = (tvObj.seasons || []).filter((s) => s.season_number > 0);
            for (const season of filtered) {
                const seasonData = (await tmdb.tvSeasons.info(
                    tvObj.id,
                    season.season_number,
                    settings
                )) as { episodes?: unknown[] };
                season.episodes = seasonData.episodes || [];
            }
            (detail as { seasons: TvSeason[] }).seasons = filtered;
        }

        return NextResponse.json(detail);
    } catch {
        return NextResponse.json({ error: 'TMDB error' }, { status: 502 });
    }
}
