import { AnnotateDemo } from './annotate-demo'
import { BorderDemo } from './border-demo'
import { CraftDemo } from './craft-demo'
import { Feature } from './feature'
import { KeyDemo } from './key-demo'
import { PaletteDemo } from './palette-demo'
import { PartsDemo } from './parts-demo'
import { PrintLab } from './print-lab'
import { ProjectsDemo } from './projects-demo'
import { SizesDemo } from './sizes-demo'
import { TagsDemo } from './tags-demo'

/** A hairline grid. The one pixel gaps show the line color underneath. */
export function Features() {
  return (
    <div className="grid gap-px border-hairline border-t bg-hairline lg:grid-cols-12">
      <Feature
        className="lg:col-span-7"
        title="Print any picture in dots"
        text="Dither, scan, halftone or ASCII, on photos and on fourteen scenes. Pick the ink, the paper and the dot size."
      >
        <PrintLab />
      </Feature>
      <Feature
        className="lg:col-span-5"
        title="A border made of glass"
        text="Set how wide and how solid it is, round the corners, and tilt the whole picture in 3D."
      >
        <BorderDemo />
      </Feature>
      <Feature
        className="lg:col-span-4"
        title="Say what matters"
        text="Arrows, pens, numbered steps, and a blur for what nobody should read."
      >
        <AnnotateDemo />
      </Feature>
      <Feature
        className="lg:col-span-4"
        title="Backdrops that match"
        text="Drop in a picture and get backdrops mixed from its own colors."
      >
        <PaletteDemo />
      </Feature>
      <Feature
        className="lg:col-span-4"
        title="One design, every size"
        text="Thirteen canvases, or your own. The layers move with you when you switch."
      >
        <SizesDemo />
      </Feature>
      <Feature
        className="lg:col-span-5"
        title="Components that fit in"
        text="Twenty-six ready pieces, from reviews to code. Each one takes on your colors and stays editable, word by word."
      >
        <PartsDemo />
      </Feature>
      <Feature
        className="lg:col-span-7"
        title="Backgrounds made by hand"
        text="Cut paper, satin, beads and ink, drawn in code. Mix new colors as often as you like."
      >
        <CraftDemo />
      </Feature>
      <Feature
        className="max-md:hidden lg:col-span-7"
        title="Quick from the keyboard"
        text="Every tool has a key. Press a few now and see."
      >
        <KeyDemo />
      </Feature>
      <Feature
        className="lg:col-span-5"
        title="Everything you made, kept"
        text="Projects save as you work, in this browser. Search, sort, rename and duplicate them on one page."
      >
        <ProjectsDemo />
      </Feature>
      <Feature
        className="lg:col-span-12 lg:grid lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-14 lg:[&>div:first-child]:order-2"
        title="Tags, ready to paste"
        text="Preview the link, fill in your address and copy finished tags for plain HTML or a Next.js metadata export."
      >
        <TagsDemo />
      </Feature>
    </div>
  )
}
