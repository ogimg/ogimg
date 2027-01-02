import { notFound } from 'next/navigation'
import { brands } from '@/lib/editor/brands'
import { logoFile } from '@/lib/logos/source'

// The logos to browse are made with the site. Any other is made the first time
// someone asks for it, and kept after that.
export const dynamic = 'force-static'
export const generateStaticParams = () =>
  brands.flatMap(({ id }) =>
    ['light', 'dark'].map((tone) => ({ tone, file: `${id}.svg` })),
  )

type Params = { params: Promise<{ tone: string; file: string }> }

export async function GET(_: Request, { params }: Params) {
  const { tone, file } = await params
  if ((tone !== 'light' && tone !== 'dark') || !file.endsWith('.svg'))
    notFound()
  const svg = await logoFile(file.slice(0, -'.svg'.length), tone)
  if (!svg) notFound()
  return new Response(svg, {
    headers: {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': 'public, max-age=86400',
      // It is a picture. Opened on its own, nothing in it may run either.
      'content-security-policy':
        "default-src 'none'; style-src 'unsafe-inline'",
    },
  })
}
