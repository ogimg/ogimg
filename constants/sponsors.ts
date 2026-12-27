export type Sponsor = {
  name: string
  url: string
  /** A file in `public/sponsors`. An SVG that works on light and on dark. */
  logo?: string
  /** What they make, in a few words. */
  note: string
  /** Gets one of the large places on /sponsors, with the note in it. */
  main?: boolean
}

/** Add a line here and it takes the next open slot on /sponsors and on `/`. */
export const sponsors: Sponsor[] = []
