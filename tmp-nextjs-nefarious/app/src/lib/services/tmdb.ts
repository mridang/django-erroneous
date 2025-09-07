import { NefariousSettings } from '@prisma/client';

const API_BASE_URL = 'https://api.themoviedb.org/3';

interface FetchParams {
    [key: string]: string | number | undefined;
}

async function fetchTMDB(path: string, settings: NefariousSettings, params: FetchParams = {}) {
    const url = new URL(`${API_BASE_URL}${path}`);
    url.searchParams.set('api_key', settings.tmdb_token);
    if (settings.language) {
        url.searchParams.set('language', settings.language);
    }
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
            url.searchParams.set(k, String(v));
        }
    });

    const response = await fetch(url.toString(), { signal: AbortSignal.timeout(15000) });
    if (!response.ok) {
        // Log + throw (caller decides status)
        console.error(`TMDB API error ${response.status} ${response.statusText} for ${path}`);
        throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
    }
    return response.json() as Promise<unknown>;
}

export interface TmdbPaged<T> {
    page: number;
    total_pages: number;
    total_results: number;
    results: T[];
}

export const tmdb = {
    movies: {
        info: (id: number, settings: NefariousSettings) => fetchTMDB(`/movie/${id}`, settings),
        similar: (id: number, settings: NefariousSettings) =>
            fetchTMDB(`/movie/${id}/similar`, settings),
        recommendations: (id: number, settings: NefariousSettings) =>
            fetchTMDB(`/movie/${id}/recommendations`, settings),
        videos: (id: number, settings: NefariousSettings) =>
				fetchTMDB(`/movie/${id}/videos`, settings),
    },
    tv: {
        info: (id: number, settings: NefariousSettings) => fetchTMDB(`/tv/${id}`, settings),
        similar: (id: number, settings: NefariousSettings) =>
            fetchTMDB(`/tv/${id}/similar`, settings),
        recommendations: (id: number, settings: NefariousSettings) =>
            fetchTMDB(`/tv/${id}/recommendations`, settings),
        videos: (id: number, settings: NefariousSettings) =>
            fetchTMDB(`/tv/${id}/videos`, settings),
    },
    tvSeasons: {
        info: (tvId: number, seasonNumber: number, settings: NefariousSettings) =>
            fetchTMDB(`/tv/${tvId}/season/${seasonNumber}`, settings),
    },
    tvEpisodes: {
        info: (
            tvId: number,
            seasonNumber: number,
            episodeNumber: number,
            settings: NefariousSettings
        ) => fetchTMDB(`/tv/${tvId}/season/${seasonNumber}/episode/${episodeNumber}`, settings),
    },
    find: {
        info: (externalId: string, settings: NefariousSettings) =>
            fetchTMDB(`/find/${externalId}`, settings, { external_source: 'imdb_id' }),
    },
    configuration: {
        info: (settings: NefariousSettings) => fetchTMDB('/configuration', settings),
        languages: (settings: NefariousSettings) => fetchTMDB('/configuration/languages', settings),
    },
    search: {
        multi: (query: string, page: number, settings: NefariousSettings) =>
            fetchTMDB('/search/multi', settings, { query, page }),
        movie: (query: string, page: number, settings: NefariousSettings) =>
            fetchTMDB('/search/movie', settings, { query, page }),
        tv: (query: string, page: number, settings: NefariousSettings) =>
            fetchTMDB('/search/tv', settings, { query, page }),
    },
    discover: {
        movie: (params: Record<string, string>, settings: NefariousSettings) =>
            fetchTMDB('/discover/movie', settings, params),
        tv: (params: Record<string, string>, settings: NefariousSettings) =>
            fetchTMDB('/discover/tv', settings, params),
    },
    genres: {
        movieList: (settings: NefariousSettings) => fetchTMDB('/genre/movie/list', settings),
        tvList: (settings: NefariousSettings) => fetchTMDB('/genre/tv/list', settings),
    },
};
