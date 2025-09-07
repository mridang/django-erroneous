import { NefariousSettings } from '@prisma/client';
import { getJackettSearchUrl } from '@/lib/utils';

export const SEARCH_MEDIA_TYPE_TV = 'tv';
export const SEARCH_MEDIA_TYPE_MOVIE = 'movie';
type MediaType = 'tv' | 'movie';

const MOVIE_CATEGORIES = [2000, 2010, 2030, 2040, 2050, 2060, 2070];
const TV_CATEGORIES = [5000, 5010, 5020, 5030, 5040, 5060, 5070, 5080];

export async function searchTorrents(
    query: string,
    mediaType: MediaType,
    settings: NefariousSettings
) {
    const url = new URL(getJackettSearchUrl(settings));
    url.searchParams.append('apikey', settings.jackett_token);
    url.searchParams.append('Query', query);

    const categories = mediaType === SEARCH_MEDIA_TYPE_MOVIE ? MOVIE_CATEGORIES : TV_CATEGORIES;
    categories.forEach((cat) => url.searchParams.append('Category[]', String(cat)));

    console.log(`Searching Jackett: ${query}`);
    const response = await fetch(url.toString(), { signal: AbortSignal.timeout(90000) });

    if (!response.ok) {
        console.error('Jackett search error:', response.status, await response.text());
        throw new Error(`Jackett search failed with status: ${response.status}`);
    }

    const data = await response.json();
    return data.Results || [];
}
