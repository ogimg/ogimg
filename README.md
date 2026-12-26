# ogimg

Design Open Graph images on a real canvas, right in your browser. Free, open source, no account and no watermark.

[Open the editor](https://ogimg.art/editor) · [Browse templates](https://ogimg.art/#templates)

![The ogimg editor with a wallpaper and a headline on the canvas](public/ogimg-editor.png)

## What it does

- **Start from a link.** Paste a web address and get finished previews built from the site's hero, headline, icon and colors. Retake it in dark mode with one click.
- **Take the OG image a site already has.** Choose "OG image" for a link and its own image lands on the canvas, whole. Download the original file or copy it into another project. The page itself is photographed too, so you can switch between the two.
- **Templates from your websites.** Every site you open stays under Templates, with its own image and a set of designs made from its page.
- **Any part of a page.** Open the whole page, scroll it, and press a section or drag your own frame. The part you pick arrives in full sharpness.
- **Components.** Thirty-four ready pieces: headlines, handwritten notes, quotes, stats, reviews, buttons, code, prices, posts and more. Each takes on your design's colors, moves as one piece and stays editable down to the last word.
- **Layers.** Add any number of text, image, shape, arrow, drawing, icon and numbered step layers. Drag, resize and rotate them on the canvas, with snapping and multi-select.
- **Scribbles.** Ten hand-drawn arrows and ten marks, from circles to underlines, with short notes in pen. Change the words, the color, the width of the pen or the direction.
- **Print effects.** Turn photos and fifteen scenes into dither, scan, halftone or ASCII, in the ink and paper you choose.
- **Borders and tilt.** Give a picture a glass border and set its width, strength and corners. Card, stack and fan are there too, and everything tilts in 3D.
- **Gradients.** Seven styles: mesh, fluid, silk, orbs, linear, radial and conic. Drag the colors on the canvas, lock the ones you like and shuffle the rest, then add ribbed glass or pixels. Ask for new colors, a new layout or a surprise, or browse a batch of fresh mixes. Everything blends in OKLab.
- **Wallpapers.** Twenty-six of them. Fourteen are lit surfaces painted by your graphics card: cloth, dunes, northern lights, an eclipse, ribbed glass, petals and more. Twelve look made by hand: pipes, cut paper, ribbon, beads, pleats and more. Each has three colorways, takes any palette, and never looks the same twice.
- **Backdrops.** Gradients, wallpapers, prints, solids and photos, with eleven patterns and seven kinds of light, plus backdrops built from your picture's own colors. Black and white words turn over by themselves when a new backdrop would hide them.
- **Fonts.** 39 open source typefaces, searchable and shown in your own words, and thirteen pairs that set the whole design in one press.
- **Redaction.** Blur or pixelate part of a screenshot.
- **Preview.** See the link as X, LinkedIn, Slack, Discord and Messages show it, in light and in dark. ogimg points out a title that will be cut off or a size that will be cropped, then hands you finished tags for HTML or Next.js.
- **Export.** PNG, JPEG or WebP at 1×, 2× or 3×, or copy straight to the clipboard.
- **Sound.** Six small sets of interface sounds, made in the browser. Off until you pick one.
- **Projects.** Everything you make is kept at `/projects`: search, sort, rename, duplicate, download or delete, one at a time or many at once.

Designs save in your browser. Images you add are never uploaded. A link is opened by the server, which sends back a picture of the page and its share image, and may cache them for an hour.

## Shortcuts

| Keys | Action |
| --- | --- |
| V, H | Select, move a zoomed canvas |
| T, I, W | Text, image, website |
| R, O, L, A | Rectangle, ellipse, line, arrow |
| P, M | Pen, highlighter |
| N, B | Numbered step, blur or pixelate |
| ⇧ C, ⇧ L, ⇧ R | New backdrop colors, new layout, surprise me |
| ⌘ Z, ⇧ ⌘ Z | Undo, redo |
| ⌘ C, ⌘ V, ⌘ D | Copy, paste, duplicate |
| ⌘ G, ⇧ ⌘ G | Group, ungroup |
| ⌘ ], ⌘ [ | Bring forward, send backward. Add ⇧ for front and back |
| ⌘ 0, ⌘ 1 | Fit canvas, actual size |
| ⌘ E, ⇧ ⌘ E | Export, choose format and size |
| ⇧ ⌘ C | Copy the image as PNG |
| ⇧ ⌘ ⌫ | Clear the canvas |
| Arrows | Nudge by 1px. Add ⇧ for 10px |

Double-click a layer inside a group to work on it alone. While dragging, hold ⇧ to stay on one axis, ⌥ to drag a copy, and ⌘ to turn off snapping. On Windows and Linux, use Ctrl for ⌘ and Alt for ⌥.

## Run locally

Use Node.js 24 to match CI.

```bash
git clone https://github.com/ogimg/ogimg.git
cd ogimg
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000), or go straight to [the editor](http://localhost:3000/editor).

### Website capture

`/api/capture` opens a page in headless Chrome. It also brings back the page's Open Graph image, found in its `og:image` and `twitter:image` tags or at common addresses such as `/og.png` and `/opengraph-image`. A PNG, JPEG or WebP under 2 MB arrives as the original file. It needs no account or key:

- **On your computer** it uses the Chrome, Edge, Brave or Chromium you already have. If yours lives somewhere unusual, set `CHROME_PATH`. Addresses on `localhost` work too, so you can preview a site before it ships.
- **On Vercel** it uses the bundled `@sparticuz/chromium`. Private addresses are refused, and each visitor gets 30 captures every five minutes.
- **On other hosts** install Chrome and set `CHROME_PATH`.

## Project structure

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix and Zustand.

```
app/                  Routes, metadata and design tokens
components/
  ui/                 Button, dialog, popover, menu and other primitives
  fields/             Sliders, tiles, pads and color controls
  editor/             The editor: stage, dock, panels, inspector, export
  landing/            Homepage sections, with live demos in features/
  site/               What the brand and sponsors pages share
  keyboard/           The mechanical keyboard
  projects/           The projects page
  layout/             Navbar, footer and hairlines
  dither/, motion/    Hero shader and entrance effects
lib/
  editor/             Document model, store, groups, templates, looks, components
  capture/            Opens a website and photographs all of it or a part
  render/             Canvas renderer: text, images, gradients, wallpapers, effects
  site/               llms.txt and index.md, written from the same data as the pages
  sound/              Interface sounds, made from tones and noise
assets/fonts/         Self-hosted fonts
tests/                Unit tests for lib/
```

One renderer draws thumbnails, the live canvas and exports, so what you see is what you download. [DESIGN.md](DESIGN.md) covers the visual system.

### Add a template

Add an entry to `lib/editor/templates/studio.ts`. Text is placed by its aligned edge and top, in canvas pixels. `npm test` checks that ids are unique and every image exists.

### Add a component

A component is a function in `lib/editor/parts` that receives the design's colors and returns layers, placed from its own top left corner. Add it to one of the four lists and it appears in the Components panel, measured, scaled and grouped.

### Add a look

Looks lay out one picture and its words, whatever site they came from. Add a recipe to `lib/editor/looks.ts`. It receives the headline, colors and picture, and returns a backdrop and layers.

### Add a gradient

Presets are plain data in `lib/editor/presets.ts`. A new style needs an entry in `gradientStyles` in `lib/editor/gradient.ts` and a `paint` function in `lib/render/gradient-shader.ts`. Its sliders and its tile in the editor follow from those two.

### Add a wallpaper

A wallpaper is one `paint` function in `lib/render/wallpaper-shader.ts`. It gets the colors as a ramp, a seed, a scale and the strength of the light, and shares the gradient engine. Add its id to `LitId`, and its name and colorways to `lib/editor/wallpapers.ts`. The handmade ones are drawn on a canvas in `lib/render/craft`, with their colors in `lib/editor/crafts.ts`.

### Add a sponsor, or a contact address

Sponsors are a list in `constants/sponsors.ts`, shown on `/sponsors`. Fill in `CONTACT_EMAIL` in `constants/site.ts` and the footer, `llms.txt` and `index.md` all show it.

### Add a font

Put the `.woff2` files in `assets/fonts` and the copyright line in its `LICENSE.md`. Load it in `lib/fonts.ts` and describe it in `lib/editor/fonts.ts`. `npm test` checks that all four agree.

### Add a sound pack

Sounds are recipes of tones and noise in `lib/sound/packs.ts`. A pack answers seven actions, and appears in the sound menu by itself.

### Add a scene

A scene is a function in `lib/render/scenes.ts` that returns ink density for a point. Give it a name in `sceneNames` and it appears in the editor. Scenes painted with brushes and gradients go in `lib/render/artwork.ts`.

## Contributing

Read the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md). Open pull requests against `staging`, and run the checks first:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run lint:fix` applies automatic fixes.

## License and credits

ogimg is licensed under the [Apache License 2.0](LICENSE). Fonts are under the [SIL Open Font License](assets/fonts/LICENSE.md). The gradient shaders are adapted from [gradii](https://github.com/keshav-exe/gradii) by Keshav Bagaade, under the MIT License. The handwritten notes are inspired by [chanhdai.com](https://github.com/ncdai/chanhdai.com) by Nguyen Chanh Dai, who also made their font and first arrow. See [third-party notices](THIRD_PARTY_NOTICES.md).

Built by [Megh Bari](https://github.com/megh-bari) · [@meghtrix](https://x.com/meghtrix) · [@ogimg_art](https://x.com/ogimg_art) · [Sponsor](https://github.com/sponsors/megh-bari)

## Star History

<a href="https://www.star-history.com/#ogimg/ogimg&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&legend=top-left" />
 </picture>
</a>
