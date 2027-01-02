import { moreLogos } from '@/lib/logos/source'

export const dynamic = 'force-static'

/** The names of every logo in theSVG, for the search in the editor. */
export const GET = async () => Response.json(await moreLogos())
