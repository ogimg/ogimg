/** What the search needs of one logo: its file, its name and its other names. */
export type LogoEntry = [slug: string, name: string, also: string]

/**
 * Every logo there is, rounded down. The list is long and only loaded in the
 * editor, so this is for places that just say how many. A test checks it.
 */
export const logoCount = 5800
