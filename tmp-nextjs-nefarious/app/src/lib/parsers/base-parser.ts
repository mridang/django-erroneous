import * as unidecode from 'unidecode';
import { Resolution, Profile, QualityType, qualityFromExtension, Quality } from '../types/quality';
import { MediaRegexEntry, BaseMatch } from '../types/parser';

/**
 * Base parser class for media file parsing
 */
export abstract class ParserBase<T extends BaseMatch = BaseMatch> {
	protected titleQuery: string;
	protected mediaRegexList: MediaRegexEntry[] = [];
	protected match: T | null = null;

	protected static readonly wordDelimiterRegex = /(\s|\.|,|_|-|=|\|)+/;
	protected static readonly punctuationRegex = /[^\w\s]/;
	protected static readonly commonWordRegex = /\b(a|an|the|and|or|of)\b\s?/gi;
	protected static readonly duplicateSpacesRegex = /\s{2,}/;
	protected static readonly fileExtensionRegex = /\.[a-z0-9]{2,4}$/i;
	protected static readonly simpleTitleRegex = /(?:(480|720|1080|2160)[ip]|[xh][\W_]?26[45]|DD\W?5\W1|[<>?*:|]|848x480|1280x720|1920x1080|3840x2160|4096x2160|(8|10)b(it)?)\s*/gi;
	protected static readonly websitePrefixRegex = /^\[\s*[a-z]+(\.[a-z]+)+\s*\][- ]*|^www\.[a-z]+\.(?:com|net)[ -]*/i;
	protected static readonly cleanTorrentSuffixRegex = /\[(?:ettv|rartv|rarbg|cttv)\]$/i;
	protected static readonly cleanQualityBracketsRegex = /\[[a-z0-9 ._-]+\]$/;
	protected static readonly sampleFileRegex = /-sample\.\w{2,4}+$/i;

	protected static readonly resolutionRegex = /\b(?:(?<R480p>480p|640x480|848x480)|(?<R576p>576p)|(?<R720p>720p|1280x720)|(?<R1080p>1080p|1920x1080|1440p|FHD|1080i)|(?<R2160p>2160p|4k[-_. ](?:UHD|HEVC|BD)|(?:UHD|HEVC|BD)[-_. ]4k))\b/i;

	protected static readonly sourceRegex = /\b(?:(?<bluray>BluRay|Blu-Ray|HD-?DVD|BD)|(?<webdl>WEB[-_. ]DL|WEBDL|WebRip|AmazonHD|iTunesHD|NetflixU?HD|WebHD|[. ]WEB[. ](?:[xh]26[45]|DDP?5[. ]1)|\d+0p[. ]WEB[. ]|WEB-DLMux)|(?<hdtv>HDTV)|(?<bdrip>BDRip)|(?<brrip>BRRip)|(?<dvd>DVD|DVDRip|NTSC|PAL|xvidvd)|(?<dsr>WS[-_. ]DSR|DSR)|(?<regional>R[0-9]{1}|REGIONAL)|(?<scr>SCR|SCREENER|DVDSCR|DVDSCREENER)|(?<ts>TS|TELESYNC|HD-TS|HDTS|PDVD|TSRip|HDTSRip|HQ-TS)|(?<tc>TC|TELECINE|HD-TC|HDTC)|(?<cam>CAMRIP|CAM|HQCAM|HDCAM|HCAM|HDCAMRip|HD-CAM)|(?<wp>WORKPRINT|WP)|(?<pdtv>PDTV)|(?<sdtv>SDTV)|(?<tvrip>TVRip))\b/i;

	protected static readonly animeBlurayRegex = /bd(?:720|1080)|(?<=[-_. (\[])bd(?=[-_. )\]])/i;
	protected static readonly highDefPdtvRegex = /hr[-_. ]ws/i;
	protected static readonly rawHdRegex = /\b(?<rawhd>RawHD|1080i[-_. ]HDTV|Raw[-_. ]HD|MPEG[-_. ]?2)\b/i;
	protected static readonly hardcodedSubsRegex = /\b(?<hc>hc|korsub)\b/i;
	protected static readonly hdrRegex = /\bhdr\b/i;
	protected static readonly fivePointOneRegex = /\b(ddp?)?5[. ]1\b/i;

	/**
	 * Creates a new parser instance
	 * @param title - The title to parse
	 */
	constructor(title: string) {
		this.titleQuery = title;
		this.parse();
	}

	/**
	 * Parses the title and extracts media information
	 * @returns The match result or null if no match found
	 */
	public parse(): T | null {
		const title = this.normalizeTitle(this.titleQuery);
		const matches = this.matches(title);

		if (matches && matches.length > 0) {
			this.match = matches[0] as T;

			if (this.match.title) {
				this.match.title = this.normalizeMediaTitle(this.match.title);
			}

			this.parseTags();
		}

		return this.match;
	}

	/**
	 * Parses quality, resolution and other tags from the title
	 */
	protected parseTags(): void {
		if (!this.match) return;

		const titleQuality = this.parseQuality(this.titleQuery);
		this.match.quality = titleQuality;
		this.match.resolution = this.parseResolution(this.titleQuery);
		this.match.hc = this.parseHardcodedSubs();
		this.match.hdr = this.parseHdr();
		this.match.five_point_one = this.parseFivePointOne();
	}

	/**
	 * Checks if the title has 5.1 surround sound
	 */
	protected parseFivePointOne(): boolean {
		return ParserBase.fivePointOneRegex.test(this.titleQuery);
	}

	/**
	 * Checks if the title has HDR
	 */
	protected parseHdr(): boolean {
		return ParserBase.hdrRegex.test(this.titleQuery);
	}

	/**
	 * Checks if the title has hardcoded subtitles
	 */
	protected parseHardcodedSubs(): boolean {
		return ParserBase.hardcodedSubsRegex.test(this.titleQuery);
	}

	/**
	 * Parses quality from the title
	 * @param name - The title to parse
	 * @returns The detected quality
	 */
	protected parseQuality(name: string): QualityType {
		name = name.trim().toLowerCase();
		const resolution = this.parseResolution(name);

		if (ParserBase.rawHdRegex.test(name)) {
			return Quality.RAW_HD;
		}

		const match = ParserBase.sourceRegex.exec(name);
		if (match && match.groups) {
			const groups = match.groups;

			if (groups.bluray) {
				if (name.includes('xvid')) return Quality.DVD;
				if (resolution === Resolution.R2160p) return Quality.BLURAY_2160P;
				if (resolution === Resolution.R1080p) return Quality.BLURAY_1080P;
				if (resolution === Resolution.R480P || resolution === Resolution.R576p) return Quality.DVD;
				return Quality.BLURAY_720P;
			}

			if (groups.webdl) {
				if (resolution === Resolution.R2160p) return Quality.WEBDL_2160P;
				if (resolution === Resolution.R1080p) return Quality.WEBDL_1080P;
				if (resolution === Resolution.R720p) return Quality.WEBDL_720P;
				if (name.includes('[webdl]')) return Quality.WEBDL_720P;
				return Quality.WEBDL_480P;
			}

			if (groups.hdtv) {
				if (resolution === Resolution.R2160p) return Quality.HDTV_2160P;
				if (resolution === Resolution.R1080p) return Quality.HDTV_1080P;
				if (resolution === Resolution.R720p) return Quality.HDTV_720P;
				if (name.includes('[hdtv]')) return Quality.HDTV_720P;
				return Quality.SDTV;
			}

			if (groups.brrip || groups.bdrip) {
				if (resolution === Resolution.R2160p) return Quality.BLURAY_2160P;
				if (resolution === Resolution.R1080p) return Quality.BLURAY_1080P;
				if (resolution === Resolution.R720p) return Quality.BLURAY_720P;
				return Quality.DVD;
			}

			if (groups.dvd) return Quality.DVD;
			if (groups.cam) return Quality.CAM;
			if (groups.scr) return Quality.DVDSCR;
			if (groups.regional) return Quality.REGIONAL;
			if (groups.ts) return Quality.TELESYNC;
			if (groups.tc) return Quality.TELECINE;

			if (groups.pdtv || groups.sdtv || groups.dsr || groups.tvrip) {
				if (resolution === Resolution.R1080p || name.includes('1080p')) return Quality.HDTV_1080P;
				if (resolution === Resolution.R720p || name.includes('720p')) return Quality.HDTV_720P;
				if (ParserBase.highDefPdtvRegex.test(name)) return Quality.HDTV_720P;
				return Quality.SDTV;
			}

			return Quality.UNKNOWN;
		}

		if (ParserBase.animeBlurayRegex.test(name)) {
			if ([Resolution.R480P, Resolution.R576p].includes(resolution) || name.includes('480p')) {
				return Quality.DVD;
			}
			if (resolution === Resolution.R1080p || name.includes('1080p')) {
				return Quality.BLURAY_1080P;
			}
			return Quality.BLURAY_720P;
		}

		if (resolution === Resolution.R2160p) return Quality.HDTV_2160P;
		if (resolution === Resolution.R1080p) return Quality.HDTV_1080P;
		if (resolution === Resolution.R720p) return Quality.HDTV_720P;
		if (resolution === Resolution.R480P) return Quality.SDTV;

		if (name.includes('x264')) return Quality.SDTV;
		if (name.includes('848x480')) return name.includes('dvd') ? Quality.DVD : Quality.SDTV;
		if (name.includes('1280x720')) return name.includes('bluray') ? Quality.BLURAY_720P : Quality.HDTV_720P;
		if (name.includes('1920x1080')) return name.includes('bluray') ? Quality.BLURAY_1080P : Quality.HDTV_1080P;
		if (name.includes('bluray720p')) return Quality.BLURAY_720P;
		if (name.includes('bluray1080p')) return Quality.BLURAY_1080P;

		const extension = this.getExtension(name);
		return extension ? qualityFromExtension(extension) : Quality.UNKNOWN;
	}

	/**
	 * Parses resolution from the title
	 * @param name - The title to parse
	 * @returns The detected resolution
	 */
	protected parseResolution(name: string): Resolution {
		const match = ParserBase.resolutionRegex.exec(name);
		if (!match || !match.groups) return Resolution.Unknown;

		const groups = match.groups;
		if (groups.R480p) return Resolution.R480P;
		if (groups.R576p) return Resolution.R576p;
		if (groups.R720p) return Resolution.R720p;
		if (groups.R1080p) return Resolution.R1080p;
		if (groups.R2160p) return Resolution.R2160p;

		return Resolution.Unknown;
	}

	/**
	 * Finds all regex matches in the normalized title
	 * @param name - The normalized title
	 * @returns Array of matches with captured groups
	 */
	protected matches(name: string): BaseMatch[] {
		const results: BaseMatch[] = [];

		for (const { name: matchName, pattern } of this.mediaRegexList) {
			const match = pattern.exec(name);
			if (match && match.groups) {
				const result: any = { match_name: matchName };

				for (const [key, value] of Object.entries(match.groups)) {
					if (value !== undefined) {
						if (result[key]) {
							if (Array.isArray(result[key])) {
								result[key].push(value);
							} else {
								result[key] = [result[key], value];
							}
						} else {
							result[key] = [value];
						}
					}
				}

				results.push(result);
			}
		}

		return results;
	}

	/**
	 * Normalizes media title for matching
	 * @param title - The title to normalize
	 * @returns Normalized title
	 */
	protected normalizeMediaTitle(title: string): string {
		title = this.transliterate(title);
		title = title.replace(ParserBase.wordDelimiterRegex, ' ');
		title = title.replace(ParserBase.punctuationRegex, '');
		title = title.replace(ParserBase.commonWordRegex, '');
		title = title.replace(ParserBase.duplicateSpacesRegex, ' ');
		return title.trim().toLowerCase();
	}

	/**
	 * Normalizes title for parsing
	 * @param title - The title to normalize
	 * @returns Normalized title
	 */
	protected normalizeTitle(title: string): string {
		title = this.transliterate(title);
		title = title.replace(ParserBase.websitePrefixRegex, '');
		title = title.replace(ParserBase.cleanTorrentSuffixRegex, '');

		const extension = this.getExtension(title);
		if (extension && EXTENSIONS[extension]) {
			title = title.replace(extension, '');
		}

		title = title.replace(ParserBase.simpleTitleRegex, ' ');
		title = title.replace(ParserBase.cleanQualityBracketsRegex, '');
		title = title.replace(ParserBase.duplicateSpacesRegex, ' ');

		return title.trim().toLowerCase();
	}

	/**
	 * Checks if parsed result matches the given title
	 * @param title - Title to match against
	 * @param args - Additional arguments for subclass implementations
	 * @returns True if matches
	 */
	public isMatch(title: string, ...args: any[]): boolean {
		if (!this.match) return false;
		return this._isMatch(title, ...args);
	}

	/**
	 * Checks if 5.1 surround sound requirement is met
	 * @param needsFivePointOne - Whether 5.1 is required
	 * @returns True if requirement is met
	 */
	public isFivePointOneMatch(needsFivePointOne = false): boolean {
		return needsFivePointOne ? (this.match?.five_point_one || false) : true;
	}

	/**
	 * Checks if HDR requirement is met
	 * @param needsHdr - Whether HDR is required
	 * @returns True if requirement is met
	 */
	public isHdrMatch(needsHdr = false): boolean {
		return needsHdr ? (this.match?.hdr || false) : true;
	}

	/**
	 * Checks if quality matches the profile
	 * @param profile - Quality profile to check against
	 * @returns True if quality is in profile
	 */
	public isQualityMatch(profile: Profile): boolean {
		return profile.qualities.includes(this.match?.quality || '');
	}

	/**
	 * Checks if hardcoded subs requirement is met
	 * @param allows - Whether hardcoded subs are allowed
	 * @returns True if requirement is met
	 */
	public isHardcodedSubsMatch(allows: boolean): boolean {
		return allows || !this.match?.hc;
	}

	/**
	 * Checks if title passes keyword exclusion filter
	 * @param exclusions - Keywords to exclude
	 * @returns True if no excluded keywords found
	 */
	public isKeywordSearchFilterMatch(exclusions: string[]): boolean {
		const words = this.titleQuery.toLowerCase().match(/\w+/g) || [];
		const lowerExclusions = exclusions.map(e => e.toLowerCase());
		return !words.some(word => lowerExclusions.includes(word));
	}

	/**
	 * Subclass-specific matching implementation
	 * @param args - Arguments for matching
	 * @returns True if matches
	 */
	protected abstract _isMatch(...args: any[]): boolean;

	/**
	 * Extracts file extension from name
	 * @param name - Filename to extract from
	 * @returns File extension or null
	 */
	protected getExtension(name: string): string | null {
		const match = ParserBase.fileExtensionRegex.exec(name);
		return match ? match[0].toLowerCase() : null;
	}

	/**
	 * Transliterates unicode to ASCII
	 * @param title - Title to transliterate
	 * @returns ASCII transliterated title
	 */
	protected transliterate(title: string): string {
		return unidecode(title);
	}

	/**
	 * Parses number words to digits
	 * @param number - Number word or digit string
	 * @returns Parsed number or null
	 */
	protected static parseNumberWord(number: string): number | null {
		const numbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
		if (number.match(/^\d+$/)) {
			return parseInt(number, 10);
		}
		const index = numbers.indexOf(number.toLowerCase());
		return index >= 0 ? index : null;
	}
}
