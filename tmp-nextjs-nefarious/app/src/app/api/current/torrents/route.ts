import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings/getSettings';
import {getTorrent, getTransmissionClient} from '@/lib/services/transmission';
import { prisma } from '@/lib/prisma';

interface ResultItem {
    watchMedia: object;
    torrent?: object;
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const movieIds = searchParams
        .getAll('watch_movies')
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n) && n > 0);
    const tvShowIds = searchParams
        .getAll('watch_tv_shows')
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n) && n > 0);

    try {
        const settings = await getSettings();
        const transmission = getTransmissionClient(settings);
        const results: ResultItem[] = [];

        if (movieIds.length) {
            const movies = await prisma.watchMovie.findMany({ where: { id: { in: movieIds } } });
            for (const m of movies) {
                const item: ResultItem = { watchMedia: m };
                if (m.transmission_torrent_hash) {
                    try {
                        const torrent = await getTorrent(transmission, m.transmission_torrent_hash);
                        item.torrent = torrent;
                    } catch {
                        /* ignore missing */
                    }
                }
                results.push(item);
            }
        }

        if (tvShowIds.length) {
            // Collect episodes & seasons for those shows
            const episodes = await prisma.watchTVEpisode.findMany({
                where: { watch_tv_show_id: { in: tvShowIds } },
            });
            const seasons = await prisma.watchTVSeason.findMany({
                where: { watch_tv_show_id: { in: tvShowIds } },
            });

            for (const media of [...episodes, ...seasons]) {
                const item: ResultItem = { watchMedia: media };
                const hash = (media as { transmission_torrent_hash: string | null })
                    .transmission_torrent_hash;
                if (hash) {
                    try {
                        const torrent = await transmission.getTorrent(hash);
                        item.torrent = torrent;
                    } catch {
                        /* ignore */
                    }
                }
                results.push(item);
            }
        }

        return NextResponse.json(results, { status: 200 });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch current torrents' }, { status: 500 });
    }
}
