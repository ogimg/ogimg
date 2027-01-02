import { type Brand, brandAsset } from '@/lib/editor/brands'
import { cn } from '@/lib/utils'

/** The logo of a language, tool or app, in the version that fits the theme. */
export const BrandLogo = ({
  brand,
  className,
}: {
  brand: Brand
  className?: string
}) =>
  [false, true].map((dark) => (
    // biome-ignore lint/performance/noImgElement: small drawings, and the one that is hidden is never loaded.
    <img
      key={String(dark)}
      src={brandAsset(brand, dark)}
      alt=""
      loading="lazy"
      className={cn(
        'pointer-events-none object-contain',
        className,
        dark ? 'hidden dark:block' : 'dark:hidden',
      )}
    />
  ))
