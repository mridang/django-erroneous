import { ParserBase } from './base-parser';
import { QUALITIES_LIST } from '@/lib/quality';

const TV_REGEX_LIST: [string, RegExp][] = [
    ['Standard SxxExx', /(?<title>.+?)[._\s]+s(?<season>\d{1,2})e(?<episode>\d{1,3})/i],
    ['Standard xxXxx', /(?<title>.+?)[._\s]+(?<season>\d{1,2})x(?<episode>\d{1,3})/i],
    ['Season Pack', /(?<title>.+?)[._\s]+s(?<season>\d{1,2})\b(?!e\d)/i],
];

export class TVParser extends ParserBase {
    public parse(): void {
        const normalizedTitle = this.normalizeTitle(this.titleQuery);
        for (const [, regex] of TV_REGEX_LIST) {
            const match = normalizedTitle.match(regex);
            if (match?.groups?.title && match.groups.season) {
                this.match = {
                    title: this.normalizeMediaTitle(match.groups.title),
                    season: parseInt(match.groups.season, 10),
                    episode: match.groups.episode ? parseInt(match.groups.episode, 10) : null,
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

    public isMatch(title: string, season: number, episode?: number): boolean {
        if (!this.match) {
            return false;
        }

        const titleMatches = this.match.title === this.normalizeMediaTitle(title);
        const seasonMatches = this.match.season === season;

        if (episode !== undefined) {
            return titleMatches && seasonMatches && this.match.episode === episode;
        } else {
            return titleMatches && seasonMatches && this.match.episode === null;
        }
    }
}
