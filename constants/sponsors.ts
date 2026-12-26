export type Sponsor = {
  name: string
  url: string
  /** A file in `public/sponsors`. An SVG that works on light and on dark. */
  logo?: string
  /** What they make, in a few words. */
  note: string
}

/** Add a line here and it shows on /sponsors. */
export const sponsors: Sponsor[] = []
