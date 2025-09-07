// src/lib/quality.ts

/**
 * Defines the raw data for video qualities, profiles, and file extension mappings.
 * This structure is designed to be easily managed and could be moved to a separate JSON file.
 */
const qualityData = {
	/**
	 * A list of all supported quality definitions.
	 */
	qualities: [
		{ weight: 0, name: 'Unknown', resolution: 0 },
		{ weight: 1, name: 'SDTV', resolution: 480 },
		{ weight: 2, name: 'DVD', resolution: 480 },
		{ weight: 3, name: 'WEBDL-1080p', resolution: 1080 },
		{ weight: 4, name: 'HDTV-720p', resolution: 720 },
		{ weight: 5, name: 'WEBDL-720p', resolution: 720 },
		{ weight: 6, name: 'Bluray-720p', resolution: 720 },
		{ weight: 7, name: 'Bluray-1080p', resolution: 1080 },
		{ weight: 8, name: 'WEBDL-480p', resolution: 480 },
		{ weight: 9, name: 'HDTV-1080p', resolution: 1080 },
		{ weight: 10, name: 'Raw-HD', resolution: 1080 },
		{ weight: 14, name: 'WEBRip-720p', resolution: 720 },
		{ weight: 15, name: 'WEBRip-1080p', resolution: 1080 },
		{ weight: 16, name: 'HDTV-2160p', resolution: 2160 },
		{ weight: 17, name: 'WEBRip-2160p', resolution: 2160 },
		{ weight: 18, name: 'WEBDL-2160p', resolution: 2160 },
		{ weight: 19, name: 'Bluray-2160p', resolution: 2160 },
		{ weight: 24, name: 'WORKPRINT', resolution: 0 },
		{ weight: 25, name: 'CAM', resolution: 0 },
		{ weight: 26, name: 'TELESYNC', resolution: 0 },
		{ weight: 27, name: 'TELECINE', resolution: 0 },
		{ weight: 28, name: 'DVDSCR', resolution: 480 },
		{ weight: 29, name: 'REGIONAL', resolution: 480 },
	],

	/**
	 * Defines profiles as collections of quality names.
	 */
	profiles: {
		'any': [
			'WORKPRINT', 'CAM', 'TELESYNC', 'TELECINE', 'DVDSCR', 'REGIONAL',
			'SDTV', 'DVD', 'BLURAY_720P', 'BLURAY_1080P', 'BLURAY_2160P',
			'WEBDL_720P', 'WEBDL_480P', 'WEBDL_1080P', 'WEBDL_2160P',
			'WEBRIP_720P', 'WEBRIP_1080P', 'WEBRIP_2160P', 'HDTV_720P',
			'HDTV_1080P', 'HDTV_2160P', 'RAW_HD',
		],
		'sd': [
			'WORKPRINT', 'CAM', 'TELESYNC', 'TELECINE', 'DVDSCR', 'REGIONAL',
			'SDTV', 'WEBDL-480p', 'DVD',
		],
		'hd-720p': ['HDTV-720p', 'WEBDL-720p', 'Bluray-720p'],
		'hd-1080p': ['HDTV-1080p', 'WEBDL-1080p', 'Bluray-1080p'],
		'ultra-hd': ['HDTV-2160p', 'WEBDL-2160p', 'Bluray-2160p'],
		'hd-720p-1080p': [
			'HDTV-720p', 'HDTV-1080p', 'WEBDL-720p', 'WEBDL-1080p',
			'Bluray-720p', 'Bluray-1080p',
		],
	},

	/**
	 * Maps file extensions to their default quality name.
	 */
	extensions: {
		'.webm': 'Unknown',
		'.m4v': 'SDTV',
		'.3gp': 'SDTV',
		'.nsv': 'SDTV',
		'.ty': 'SDTV',
		'.strm': 'SDTV',
		'.rm': 'SDTV',
		'.rmvb': 'SDTV',
		'.m3u': 'SDTV',
		'.ifo': 'SDTV',
		'.mov': 'SDTV',
		'.qt': 'SDTV',
		'.divx': 'SDTV',
		'.xvid': 'SDTV',
		'.bivx': 'SDTV',
		'.nrg': 'SDTV',
		'.pva': 'SDTV',
		'.wmv': 'SDTV',
		'.asf': 'SDTV',
		'.asx': 'SDTV',
		'.ogm': 'SDTV',
		'.ogv': 'SDTV',
		'.m2v': 'SDTV',
		'.avi': 'SDTV',
		'.bin': 'SDTV',
		'.dat': 'SDTV',
		'.dvr-ms': 'SDTV',
		'.mpg': 'SDTV',
		'.mpeg': 'SDTV',
		'.mp4': 'SDTV',
		'.avc': 'SDTV',
		'.vp3': 'SDTV',
		'.svq3': 'SDTV',
		'.nuv': 'SDTV',
		'.viv': 'SDTV',
		'.dv': 'SDTV',
		'.fli': 'SDTV',
		'.flv': 'SDTV',
		'.wpl': 'SDTV',
		'.img': 'DVD',
		'.iso': 'DVD',
		'.vob': 'DVD',
		'.mkv': 'HDTV-720p',
		'.ts': 'HDTV-720p',
		'.wtv': 'HDTV-720p',
		'.m2ts': 'Bluray-720p',
	},
};

/**
 * Represents standard video resolutions as a string enum.
 */
export const Resolution = {
	R480p: '480p',
	R576p: '576p',
	R720p: '720p',
	R1080p: '1080p',
	R2160p: '2160p',
	Unknown: 'unknown',
} as const;

export type Resolution = (typeof Resolution)[keyof typeof Resolution];

/**
 * Represents a specific video quality.
 * @class Quality
 */
export class Quality {
	/**
	 * A map of all `Quality` instances, keyed by their lowercase name for efficient lookup.
	 * @private
	 * @static
	 */
	private static readonly _instances = new Map<string, Quality>(
		qualityData.qualities.map((q) => [
			q.name.toLowerCase(),
			new Quality(q.weight, q.name, q.resolution),
		])
	);

	/**
	 * Creates an instance of Quality.
	 * @param {number} weight - The ranking weight of the quality.
	 * @param {string} name - The display name of the quality (e.g., 'WEBDL-1080p').
	 * @param {number} resolution - The vertical resolution in pixels (e.g., 1080).
	 */
	constructor(
		public readonly weight: number,
		public readonly name: string,
		public readonly resolution: number
	) {}

	/**
	 * Returns the name of the quality.
	 * @returns {string} The quality name.
	 */
	public toString(): string {
		return this.name;
	}

	/**
	 * Retrieves a `Quality` instance by its name.
	 * @param {string} name - The name of the quality to find (case-insensitive).
	 * @returns {Quality | undefined} The corresponding `Quality` instance or undefined if not found.
	 */
	public static fromName(name: string): Quality | undefined {
		return Quality._instances.get(name.toLowerCase());
	}

	/**
	 * Gets an array of all available `Quality` instances.
	 * @returns {readonly Quality[]} A readonly array of all qualities.
	 */
	public static get all(): readonly Quality[] {
		return Array.from(Quality._instances.values());
	}
}

/**
 * Represents a collection of `Quality` instances that define a user preference.
 * @class Profile
 */
export class Profile {
	/**
	 * A map of all `Profile` instances, keyed by their lowercase name for efficient lookup.
	 * @private
	 * @static
	 */
	private static readonly _instances = new Map<string, Profile>(
		Object.entries(qualityData.profiles).map(([name, qualityNames]) => {
			const qualities = qualityNames
				.map((qName) => Quality.fromName(qName))
				.filter((q): q is Quality => q !== undefined);
			return [name.toLowerCase(), new Profile(name, qualities)];
		})
	);

	/**
	 * Creates an instance of Profile.
	 * @param {string} name - The name of the profile (e.g., 'hd-1080p').
	 * @param {readonly Quality[]} qualities - An array of `Quality` objects included in this profile.
	 */
	constructor(
		public readonly name: string,
		public readonly qualities: readonly Quality[]
	) {}

	/**
	 * Returns the name of the profile.
	 * @returns {string} The profile name.
	 */
	public toString(): string {
		return this.name;
	}

	/**
	 * Retrieves a `Profile` instance by its name.
	 * @param {string} name - The name of the profile to find (case-insensitive).
	 * @returns {Profile | undefined} The corresponding `Profile` instance or undefined if not found.
	 */
	public static fromName(name: string): Profile | undefined {
		return Profile._instances.get(name.toLowerCase());
	}

	/**
	 * Gets an array of all available `Profile` instances.
	 * @returns {readonly Profile[]} A readonly array of all profiles.
	 */
	public static get all(): readonly Profile[] {
		return Array.from(Profile._instances.values());
	}
}

/**
 * A readonly array of all defined `Quality` objects.
 */
export const ALL_QUALITIES: readonly Quality[] = Quality.all;

/**
 * A readonly array of all defined `Profile` objects.
 */
export const ALL_PROFILES: readonly Profile[] = Profile.all;

/**
 * A readonly array of all profile names.
 */
export const PROFILE_NAMES: readonly string[] = Profile.all.map((p) => p.name);

/**
 * A map associating file extensions with their default `Quality`.
 */
export const EXTENSIONS = new Map<string, Quality>(
	Object.entries(qualityData.extensions)
		.map(([ext, qualityName]) => {
			const quality = Quality.fromName(qualityName);
			return quality ? ([ext, quality] as const) : undefined;
		})
		.filter((entry): entry is [string, Quality] => entry !== undefined)
);

/**
 * Retrieves the default `Quality` associated with a file extension.
 * @param {string} extension - The file extension (e.g., '.mkv').
 * @returns {Quality} The associated `Quality`, or 'Unknown' if not found.
 */
export function qualityFromExtension(extension: string): Quality {
	return EXTENSIONS.get(extension) ?? Quality.fromName('Unknown')!;
}

/**
 * Gets a list of all known video file extensions.
 * @returns {string[]} An array of file extensions.
 */
export function getVideoExtensions(): string[] {
	return Array.from(EXTENSIONS.keys());
}
