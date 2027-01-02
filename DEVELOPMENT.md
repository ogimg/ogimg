# Development

How ogimg is put together, and how to add to it. To get it running, see [Run locally](README.md#run-locally). For branches and pull requests, see [CONTRIBUTING.md](CONTRIBUTING.md).

- [Project structure](#project-structure)
- [Website capture](#website-capture)
- [Checks](#checks)
- Add a [template](#add-a-template), [component](#add-a-component), [logo](#add-a-logo), [look](#add-a-look), [gradient](#add-a-gradient), [wallpaper](#add-a-wallpaper), [scene](#add-a-scene), [font](#add-a-font), [sound pack](#add-a-sound-pack) [showcase card](#add-a-card-to-the-showcase) or [sponsor](#add-a-sponsor-or-a-contact-address)

## Project structure

```
app/                  Routes, metadata and design tokens
components/
  ui/                 Button, dialog, popover, menu and other primitives
  fields/             Sliders, tiles, pads and color controls
  editor/             The editor: stage, dock, panels, inspector, export
  landing/            Homepage sections, with live demos in features/
  about/              The letter and the ways to help on the about page
  brand-guide/        The parts of the brand page
  changelog/          The stories of the changelog and their pictures
  legal/              The frame of the privacy and terms pages
  site/               What the pages beside the landing page share
  showcase/           The cards that people made, and one of them large
  sponsors/           The sponsor wall and the strip on the homepage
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

## Website capture

`/api/capture` opens a page in headless Chrome. It also brings back the page's Open Graph image, found in its `og:image` and `twitter:image` tags or at common addresses such as `/og.png` and `/opengraph-image`. A PNG, JPEG or WebP under 2 MB arrives as the original file. It needs no account or key:

- **On your computer** it uses the Chrome, Edge, Brave or Chromium you already have. If yours lives somewhere unusual, set `CHROME_PATH`. Addresses on `localhost` work too, so you can preview a site before it ships.
- **On Vercel** it uses the bundled `@sparticuz/chromium`. Private addresses are refused, and each visitor gets 30 captures every five minutes.
- **On other hosts** install Chrome and set `CHROME_PATH`.

## Checks

Run these before you open a pull request. CI runs lint, typecheck, tests and build on Node.js 24:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run lint:fix` applies automatic fixes.

## Add a template

Add an entry to a file in `lib/editor/templates`. Drawings for the backdrop live in `lib/render/lines.ts` and `lib/render/soft.ts`. Text is placed by its aligned edge and top, in canvas pixels. `npm test` checks that ids are unique and every image exists.

## Add a component

A component is a function in `lib/editor/parts` that receives the design's colors and returns layers, placed from its own top left corner. Add it to one of the five lists and it appears in the Components panel, measured, scaled and grouped.

## Add a logo

Logos are not kept in this repository. They come from the `@thesvg/icons` package, and `npm update @thesvg/icons` brings the new ones. `lib/logos/source.ts` picks the ones under an open license, and `lib/logos/paint.ts` makes a version for light and one for dark. They are served from `/thesvg/light/<name>.svg` and `/thesvg/dark/<name>.svg`.

`lib/editor/brands.ts` lists the ones that the logo menu opens with, by the name of their file in theSVG. `npm test` checks that every one is there.

## Add an icon

Icons come from Lucide. People can search for all of them. To put one in the list they see first, add it to `lib/render/marks.ts`.

## Add a credit

When you use someone's work, add it to `constants/credits.ts`, which fills the [credits page](https://ogimg.dev/credits), and its license to `THIRD_PARTY_NOTICES.md`. A new font does not compile until it has a credit.

## Add a look

Looks lay out one picture and its words, whatever site they came from. Add a recipe to `lib/editor/looks.ts`. It receives the headline, colors and picture, and returns a backdrop and layers.

## Add a gradient

Presets are plain data in `lib/editor/presets.ts`. A new style needs an entry in `gradientStyles` in `lib/editor/gradient.ts` and a `paint` function in `lib/render/gradient-shader.ts`. Its sliders and its tile in the editor follow from those two.

## Add a wallpaper

A wallpaper is one `paint` function in `lib/render/wallpaper-shader.ts`. It gets the colors as a ramp, a seed, a scale and the strength of the light, and shares the gradient engine. Add its id to `LitId`, and its name and colorways to `lib/editor/wallpapers.ts`. The handmade ones are drawn on a canvas in `lib/render/craft`, with their colors in `lib/editor/crafts.ts`.

## Add to the changelog

When people can see or use something new, add a story to the newest month in `constants/changelog.ts`, in their words and not in ours. A story needs a picture, which is a small component in `components/changelog/pictures.tsx`. Smaller things need no picture: give them an icon, a name and one line under `notes`.

## Add a card to the showcase

Only add a card when its maker asked for it. Take the image from their site, put it in `public/showcase`, and add an entry to `constants/showcase.ts`. It takes the next open place on `/showcase`, and there is always one left to take. If they said that others can use it, rebuild it as a template and name that in `template`.

## Add a sponsor, or a contact address

Sponsors are a list in `constants/sponsors.ts`. Each one takes the next open slot on `/sponsors` and on the homepage, and `main: true` gives it a large place. There is always one slot left to take. Fill in `CONTACT_EMAIL` in `constants/site.ts` and the footer, `llms.txt` and `index.md` all show it.

## Add a font

Put the `.woff2` files in `assets/fonts` and the copyright line in its `LICENSE.md`. Load it in `lib/fonts.ts` and describe it in `lib/editor/fonts.ts`. `npm test` checks that all four agree.

## Add a sound pack

Sounds are recipes of tones and noise in `lib/sound/packs.ts`. A pack answers seven actions, and appears in the sound menu by itself.

## Add a scene

A scene is a function in `lib/render/scenes.ts` that returns ink density for a point. Give it a name in `sceneNames` and it appears in the editor. Scenes painted with brushes and gradients go in `lib/render/artwork.ts`.
