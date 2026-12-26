import { Demo } from './demos'
import { Feature } from './feature'

/** A hairline grid. The one pixel gaps show the line color underneath. */
export function Features() {
  return (
    <div className="grid gap-px border-hairline border-t bg-hairline lg:grid-cols-12">
      <Feature
        className="lg:col-span-7"
        title="Pick any part of any page"
        text="Paste a link and ogimg photographs the whole page. Scroll it, press the section you like, and it lands on a cover."
      >
        <Demo id="page" />
      </Feature>
      <Feature
        className="lg:col-span-5"
        title="A border made of glass"
        text="Set how wide and how solid it is, round the corners, and tilt the whole picture in 3D."
      >
        <Demo id="border" />
      </Feature>
      <Feature
        className="lg:col-span-7"
        title="Fourteen wallpapers, any color"
        text="Cloth, glass, dunes and northern lights, painted live by your graphics card. Move one slider and no two are the same."
      >
        <Demo id="wallpaper" />
      </Feature>
      <Feature
        className="lg:col-span-5"
        title="Drop in a component"
        text="Twenty-six of them: code blocks, charts, checklists, buttons, big numbers. Each takes on the colors of your design, and every word stays editable."
      >
        <Demo id="parts" />
      </Feature>
      <Feature
        className="lg:col-span-5"
        title="Fonts that go together"
        text="Thirty-eight open source typefaces, and thirteen pairs that set the whole design in one press."
      >
        <Demo id="fonts" />
      </Feature>
      <Feature
        className="lg:col-span-7"
        title="Print any picture in dots"
        text="Dither, scan, halftone or ASCII, on photos and on fourteen scenes. Pick the ink, the paper and the dot size."
      >
        <Demo id="print" />
      </Feature>
      <Feature
        className="lg:col-span-4"
        title="Say what matters"
        text="Arrows, pens, numbered steps, and a blur for what nobody should read."
      >
        <Demo id="annotate" />
      </Feature>
      <Feature
        className="lg:col-span-4"
        title="Backdrops that match"
        text="Drop in a picture and get backdrops mixed from its own colors."
      >
        <Demo id="palette" />
      </Feature>
      <Feature
        className="lg:col-span-4"
        title="One design, every size"
        text="Thirteen canvases, or your own. The layers move with you when you switch."
      >
        <Demo id="sizes" />
      </Feature>
      <Feature
        className="max-md:hidden lg:col-span-12"
        title="Quick from the keyboard"
        text="Press a key on yours and watch it here. Every one of these works in the editor."
        centered
      >
        <Demo id="keys" />
      </Feature>
      <Feature
        className="lg:col-span-5"
        title="Everything you made, kept"
        text="Projects save as you work, in this browser. Search, sort, rename and duplicate them on one page."
      >
        <Demo id="projects" />
      </Feature>
      <Feature
        className="lg:col-span-7"
        title="Tags, ready to paste"
        text="Preview the link, fill in your address and copy finished tags for plain HTML or a Next.js metadata export."
      >
        <Demo id="tags" />
      </Feature>
    </div>
  )
}
