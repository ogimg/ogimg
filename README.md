# ogimg

Design Open Graph images on a real canvas, right in your browser. Free, open source, no account and no watermark.

[Open the editor](https://ogimg.art/editor) · [Browse templates](https://ogimg.art/#templates)

![The ogimg editor with a framed screenshot selected](public/ogimg-editor.png)

## What it does

- **Layers.** Add any number of text, image, shape, arrow, drawing, icon and numbered step layers. Drag, resize and rotate them on the canvas, with snapping and multi-select.
- **Print effects.** Turn photos and eight generated scenes into dither, scan, halftone or ASCII, in the ink and paper you choose.
- **Frames and tilt.** Put screenshots in a macOS, Safari, Windows, glass, card, stack, fan or phone frame, and tilt them in 3D.
- **Backdrops.** Prints, mesh gradients, solids and photos, plus backdrops built from your screenshot's own colors.
- **Redaction.** Blur or pixelate part of a screenshot.
- **Preview.** See the link as X, LinkedIn, Slack, Discord and Messages show it, then copy finished tags for HTML or Next.js.
- **Export.** PNG, JPEG or WebP at 1×, 2× or 3×, or copy straight to the clipboard.

Designs save in your browser. Images you add are never uploaded.

## Shortcuts

| Keys | Action |
| --- | --- |
| V, H | Select, pan |
| T, I | Text, image |
| R, O, L, A | Rectangle, ellipse, line, arrow |
| P, M | Pen, highlighter |
| N, B | Numbered step, blur or pixelate |
| ⌘ Z, ⇧ ⌘ Z | Undo, redo |
| ⌘ C, ⌘ V, ⌘ D | Copy, paste, duplicate |
| ⌘ ], ⌘ [ | Bring forward, send backward. Add ⇧ for front and back |
| ⌘ 0, ⌘ 1 | Fit canvas, actual size |
| ⌘ E | Export |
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

## Project structure

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix and Zustand.

```
app/                  Routes, metadata and design tokens
components/
  ui/                 Button, dialog, popover, menu and other primitives
  fields/             Sliders, tiles, pads and color controls
  editor/             The editor: stage, dock, panels, inspector, dialogs
  landing/            Homepage sections
  layout/             Navbar, footer and hairlines
  dither/, motion/    Hero shader and entrance effects
lib/
  editor/             Document model, store, history, geometry, templates
  render/             Canvas renderer: text, images, frames, scenes, effects
assets/fonts/         Self-hosted fonts
tests/                Unit tests for lib/
```

One renderer draws thumbnails, the live canvas and exports, so what you see is what you download. [DESIGN.md](DESIGN.md) covers the visual system.

### Add a template

Add an entry to `lib/editor/templates.ts`. Text is placed by its aligned edge and top, in canvas pixels. `npm test` checks that ids are unique and every image exists.

### Add a scene

A scene is a function in `lib/render/scenes.ts` that returns ink density for a point. Give it a name in `sceneNames` and it appears in the editor.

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

ogimg is licensed under the [Apache License 2.0](LICENSE). Fonts are under the [SIL Open Font License](assets/fonts/LICENSE.md).

Built by [Megh Bari](https://github.com/megh-bari) · [@meghtrix](https://x.com/meghtrix) · [@ogimg_art](https://x.com/ogimg_art) · [Sponsor](https://github.com/sponsors/megh-bari)

## Star History

<a href="https://www.star-history.com/#ogimg/ogimg&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&legend=top-left" />
 </picture>
</a>
