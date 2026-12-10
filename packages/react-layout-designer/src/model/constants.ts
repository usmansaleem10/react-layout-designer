/*
 * Limits from the data contract. Kept apart from the Zod schemas so that importing
 * the model helpers never pulls Zod into a bundle.
 */
export const SECTION_KEY_PATTERN = /^[a-z][a-z0-9_]{0,49}$/;
export const HEADING_MAX = 80;
export const TEXT_MAX = 1000;
export const HEIGHT_MIN_MM = 1;
export const HEIGHT_MAX_MM = 200;
