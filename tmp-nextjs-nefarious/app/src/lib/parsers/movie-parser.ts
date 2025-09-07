import { ParserBase } from './base-parser';
import { QUALITIES_LIST } from '@/lib/quality';

const MOVIE_REGEX_LIST: [string, RegExp][] = [
    ['Normal movie format', /^(?<title>.+?)(?:[\s._(]+)(?<year>(19|20)\d{2})(?!p|i|\d)/i],
    ['Year in brackets', /^(?<title>.+?)\s*\[(?<year>(19|20)\d{2})\]/i],
];

export class MovieParser extends ParserBase {
    public parse(): void {
        const normalizedTitle = this.normalizeTitle(this.titleQuery);
        for (const [, regex] of MOVIE_REGEX_LIST) {
            const match = normalizedTitle.match(regex);
            if (match?.groups?.title && match.groups.year) {
                this.match = {
                    title: this.normalizeMediaTitle(match.groups.title),
                    year: match.groups.year,
                    quality: QUALITIES_LIST.find((q) => q.name === 'Unknown')!,
                    hdr: false,
                    five_point_one: false,
                    hardcoded_subs: false,
                };
                this.parseTags();
                return;
            }
        }
    }

    public isMatch(title: string, year: string): boolean {
        if (!this.match) {
            return false;
        }

        const titleMatches = this.match.title === this.normalizeMediaTitle(title);
        const yearMatches = !year || this.match.year === year;

        return titleMatches && yearMatches;
    }
}
