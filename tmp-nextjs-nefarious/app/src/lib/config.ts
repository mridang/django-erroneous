import { z } from 'zod';

// This schema validates and parses environment variables from your .env file
const configSchema = z.object({
    TMDB_TOKEN: z.string().default('21c8985a267ac3f11ea75baf2c05c3ba'),

    JACKETT_HOST: z.string().default('localhost'),
    JACKETT_PORT: z.coerce.number().default(9117),
    JACKETT_TOKEN: z.string(),

    TRANSMISSION_HOST: z.string().default('localhost'),
    TRANSMISSION_PORT: z.coerce.number().default(9091),
    TRANSMISSION_USER: z.string().optional(),
    TRANSMISSION_PASS: z.string().optional(),
    TRANSMISSION_TV_DOWNLOAD_DIR: z.string().default('tv/'),
    TRANSMISSION_MOVIE_DOWNLOAD_DIR: z.string().default('movies/'),

    UNPROCESSED_PATH: z.string().default('.nefarious-unprocessed-downloads'),
});

// Create a singleton config object by parsing environment variables
export const config = configSchema.parse(process.env);
