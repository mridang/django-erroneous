import { WatchMovieWithProfile, WatchProcessorBase } from './base-processor';
import { prisma } from '@/lib/prisma';
import { ParserBase } from '@/lib/parsers/base-parser';
import { MovieParser } from '@/lib/parsers/movie-parser';
import { SEARCH_MEDIA_TYPE_MOVIE, SEARCH_MEDIA_TYPE_TV } from '@/lib/services/jackett';

/**
 * Processor for a single movie watch request.
 */
export class WatchMovieProcessor extends WatchProcessorBase<WatchMovieWithProfile> {
    protected mediaType: typeof SEARCH_MEDIA_TYPE_MOVIE | typeof SEARCH_MEDIA_TYPE_TV =
        SEARCH_MEDIA_TYPE_MOVIE;

    static async create(id: number): Promise<WatchMovieProcessor> {
        const movie = await prisma.watchMovie.findUnique({
            where: { id },
            include: { quality_profile: true },
        });
        if (!movie) {
            throw new Error(`WatchMovie id=${id} not found`);
        }
        return new WatchMovieProcessor(movie);
    }

    protected getParser(title: string): ParserBase {
        return new MovieParser(title);
    }

    protected getSearchQueries(): string[] {
        return [this.watchMedia.name];
    }

    protected isTitleMatch(parser: ParserBase): boolean {
        const year = this.watchMedia.release_date
            ? new Date(this.watchMedia.release_date).getFullYear().toString()
            : '';
        return parser.isMatch(this.watchMedia.name, year);
    }

    protected getDownloadDir(basePath: string): string {
        const unprocessed = process.env.UNPROCESSED_PATH || '.nefarious-unprocessed-downloads';
        return `${basePath}/${unprocessed}/${this.settings.transmission_movie_download_dir}`;
    }
}
