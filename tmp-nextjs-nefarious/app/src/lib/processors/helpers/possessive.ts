/**
 * Regex mirroring Python: `(?!\\w)'s\\b` with ignore case.
 */
const POSSESSIVE_REGEX = /(?!\w)'s\b/gi;

/**
 * Strip possessive apostrophes for retry (Handmaid's -> Handmaids).
 */
export function stripPossessiveApostrophes(title: string): string {
    return title.replace(POSSESSIVE_REGEX, 's');
}

/**
 * Detect if a title contains possessive apostrophes.
 */
export function hasPossessiveApostrophes(title: string): boolean {
    return POSSESSIVE_REGEX.test(title);
}
