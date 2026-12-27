import Image from 'next/image'

const covers = [
  { file: 'changelog', alt: 'Drafts now sync while you type' },
  { file: 'vermilion', alt: 'Vermilion, selected posters' },
  { file: 'walkthrough', alt: 'Live: flip it when you are ready' },
  { file: 'penumbra', alt: 'Listening in the dark' },
  { file: 'monolith', alt: 'Objects for quiet rooms' },
  { file: 'tidewater', alt: 'Know what every link is worth' },
]

/** Six covers in cells that share the hairlines of the page. */
export const Covers = () => (
  <ul className="grid grid-cols-2 gap-px bg-hairline md:grid-cols-3">
    {covers.map(({ file, alt }) => (
      <li key={file} className="bg-background p-2.5 md:p-4">
        <Image
          src={`/cooking/${file}.webp`}
          alt={alt}
          width={800}
          height={420}
          sizes="(min-width: 768px) 360px, 46vw"
          className="w-full rounded-lg shadow-panel md:rounded-xl"
        />
      </li>
    ))}
  </ul>
)

const points = [
  {
    title: 'Starts from your link',
    text: 'Paste an address and get designs made from the page.',
  },
  {
    title: 'Works like a real canvas',
    text: 'Drag, resize, rotate and snap. Every word and layer can change.',
  },
  {
    title: 'Exports what you see',
    text: 'PNG, JPEG or WebP, up to 3× the size. No account, no watermark.',
  },
]

export const Points = () => (
  <ul className="grid gap-px bg-hairline md:grid-cols-3">
    {points.map(({ title, text }) => (
      <li key={title} className="bg-background px-6 py-7 md:px-8 md:py-9">
        <h3 className="font-medium text-[17px]">{title}</h3>
        <p className="mt-1.5 text-[15px] text-muted-foreground leading-relaxed">
          {text}
        </p>
      </li>
    ))}
  </ul>
)
