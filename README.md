# ogimg

Design Open Graph images on a real canvas, right in your browser. Free, open source, no account and no watermark.

[Open the editor](https://ogimg.art/editor) · [Browse templates](https://ogimg.art/#templates)

![The ogimg editor with a picture in a glass border](public/ogimg-editor.png)

## What it does

- **Start from a link.** Paste a web address and get finished previews built from the site's hero, headline, icon and colors. Retake it in dark mode with one click, or start from the share image the site uses today.
- **Layers.** Add any number of text, image, shape, arrow, drawing, icon and numbered step layers. Drag, resize and rotate them on the canvas, with snapping and multi-select.
- **Print effects.** Turn photos and fourteen scenes into dither, scan, halftone or ASCII, in the ink and paper you choose.
- **Borders and tilt.** Give a picture a glass border and set its width, strength and corners. Card, stack and fan are there too, and everything tilts in 3D.
- **Gradients.** Seven styles: mesh, fluid, silk, orbs, linear, radial and conic. Drag the colors on the canvas, lock the ones you like and shuffle the rest, then add ribbed glass or pixels. Everything blends in OKLab.
- **Backdrops.** Gradients, prints, solids and photos, plus backdrops built from your picture's own colors.
- **Redaction.** Blur or pixelate part of a screenshot.
- **Preview.** See the link as X, LinkedIn, Slack, Discord and Messages show it, then copy finished tags for HTML or Next.js.
- **Export.** PNG, JPEG or WebP at 1×, 2× or 3×, or copy straight to the clipboard.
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
| ⌘ Z, ⇧ ⌘ Z | Undo, redo |
| ⌘ C, ⌘ V, ⌘ D | Copy, paste, duplicate |
| ⌘ ], ⌘ [ | Bring forward, send backward. Add ⇧ for front and back |
| ⌘ 0, ⌘ 1 | Fit canvas, actual size |
| ⌘ E, ⇧ ⌘ E | Export, choose format and size |
| ⇧ ⌘ C | Copy the image as PNG |
| ⇧ ⌘ ⌫ | Clear the canvas |
| Arrows | Nudge by 1px. Add ⇧ for 10px |

While dragging, hold ⇧ to stay on one axis, ⌥ to drag a copy, and ⌘ to turn off snapping. On Windows and Linux, use Ctrl for ⌘ and Alt for ⌥.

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

`/api/capture` opens a page in headless Chrome. It also looks for the page's share image, first in its `og:image` and `twitter:image` tags, then at common addresses such as `/og.png` and `/opengraph-image`. It needs no account or key:

- **On your computer** it uses the Chrome, Edge, Brave or Chromium you already have. If yours lives somewhere unusual, set `CHROME_PATH`. Addresses on `localhost` work too, so you can preview a site before it ships.
- **On Vercel** it uses the bundled `@sparticuz/chromium`. Private addresses are refused, and each visitor gets 15 captures every five minutes.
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
  projects/           The projects page
  layout/             Navbar, footer and hairlines
  dither/, motion/    Hero shader and entrance effects
lib/
  editor/             Document model, store, history, templates, looks
  capture/            Opens a website and reads its hero, words and colors
  render/             Canvas renderer: text, images, gradients, scenes, effects
assets/fonts/         Self-hosted fonts
tests/                Unit tests for lib/
```

One renderer draws thumbnails, the live canvas and exports, so what you see is what you download. [DESIGN.md](DESIGN.md) covers the visual system.

### Add a template

Add an entry to `lib/editor/templates/studio.ts`. Text is placed by its aligned edge and top, in canvas pixels. `npm test` checks that ids are unique and every image exists.

### Add a look

Looks lay out one picture and its words, whatever site they came from. Add a recipe to `lib/editor/looks.ts`. It receives the headline, colors and picture, and returns a backdrop and layers.

### Add a gradient

Presets are plain data in `lib/editor/presets.ts`. A new style needs an entry in `gradientStyles` in `lib/editor/gradient.ts` and a `paint` function in `lib/render/gradient-shader.ts`. Its sliders and its tile in the editor follow from those two.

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

ogimg is licensed under the [Apache License 2.0](LICENSE). Fonts are under the [SIL Open Font License](assets/fonts/LICENSE.md). The gradient shaders are adapted from [gradii](https://github.com/keshav-exe/gradii) by Keshav Bagaade, under the MIT License. See [third-party notices](THIRD_PARTY_NOTICES.md).

Built by [Megh Bari](https://github.com/megh-bari) · [@meghtrix](https://x.com/meghtrix) · [@ogimg_art](https://x.com/ogimg_art) · [Sponsor](https://github.com/sponsors/megh-bari)

## Star History

<a href="https://www.star-history.com/#ogimg/ogimg&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&legend=top-left" />
 </picture>
</a>
