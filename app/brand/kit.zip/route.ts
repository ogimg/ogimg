import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { zip } from '@/lib/site/zip'

// Made once, with the site, from the files that are there.
export const dynamic = 'force-static'

const home = join(process.cwd(), 'public')

/** Every brand file and the link card in one download. */
export async function GET() {
  const names = (await readdir(join(home, 'brand')))
    .filter((name) => /\.(svg|png)$/.test(name))
    .sort()
  const files = await Promise.all([
    ...names.map(async (name) => ({
      name: `ogimg/${name}`,
      bytes: await readFile(join(home, 'brand', name)),
    })),
    readFile(join(home, 'og-image.png')).then((bytes) => ({
      name: 'ogimg/link-card.png',
      bytes,
    })),
  ])
  return new Response(new Uint8Array(zip(files)), {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': 'attachment; filename="ogimg-brand.zip"',
    },
  })
}
