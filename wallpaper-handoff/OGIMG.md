# OGImg background studio

## Paste into a new session

```text
I’m building OGImg, an editor for 1200 × 630 social share cards. Create four original static backgrounds. I want to see four different silhouettes, light sources and placements of open space. Give each one a short name. Use the following directions as starting points and surprise me with the details.

1. Pinched Silver — A satin chrome sheet folds into a narrow triangular opening on the right. Broad white studio reflections fade into graphite. Keep the left half nearly black.
2. Solar Joint — A broken arc of ember light enters from the bottom left, with one intensely bright endpoint. A fine red halo falls into oxblood black. Leave the upper right quiet.
3. Apricot Screen — A warm orange mesh of tiny square dots stretches from the lower corners like a canopy. Let the density describe the curvature. Keep a large warm ivory sky above.
4. Blue Drift — Full-bleed milky cyan and warm white vapor dissolves into a dense cobalt pool at the lower right. Keep the upper left pale and calm. No sphere or black surround.

Make each one a separate, edge-to-edge image. Use a single focal point, precise lighting and restrained texture. Keep about half the composition clear for an editable headline. No baked-in text, logos, frames, UI, people, mockups or watermarks. No motion. Render at high resolution and check the final 1200 × 630 crop and a 320 × 168 thumbnail.

Show the four named previews together in my browser, with labels outside the artwork. Test headline contrast separately. Let me pick before adding anything to the project. Keep individual files and skip ZIPs. When I approve a direction, finish it at full quality and save the prompt and settings alongside the source.
```

This starter is a new brief based on the session. Swap the four ideas for a theme of your own. For the earlier generation prompts, see [the project archive](PROMPTS.md) and its [35 reference PNGs](references/). The archive covers desktop wallpapers too. For OGImg, use the share-card dimensions and delivery instructions above.

## What to carry forward

- **Art direction.** A single striking shape with space for type. Give Chrome Mist extra weight. Look at its elongated highlights and deep shadows. Change the shape, framing or light source for each new study. A hue shift alone rarely makes a strong second option.
- **Color.** Explore both OGImg blue `#2440FF` and independent palettes. Keep the darks rich. Give warm and cool colors a pale transition so the middle stays luminous. Pale backgrounds work well with dark type.
- **Texture.** Let the material decide. Try the crisp stepped edge of Ultra Step, the restrained glow of Ember Slot, the dot density of Marigold Mesh or the raspberry and lilac softness of Plum Haze. Use fine texture sparingly and inspect it at export size.
- **Photography.** Moon Tide pairs broken highlights with deep blues. Poppy Drift uses a single sharp flower, soft foreground and open sky. Preserve open sky or water for the headline.
- **Decisions.** The user picks from pictures. Choose the technical settings yourself. Default to four previews. If specific assets are already approved for integration, add those directly. Use the browser for review and preserve editable text and icons.
- **Avoid.** Muddy transitions, stripes, repetitive stamps, obvious noise overlays and busy highlights behind captions. Cloud Wash fills the whole image. The earlier circular mask on a black background was rejected.

## Prompt for an editable gradient

```text
Create four named, static OGImg gradient previews at 1200 × 630. Show them together in my browser. Include one in OGImg blue and explore other palettes freely. Choose the shape and material yourself. Include one deliberately pixelated design. Keep a quiet region for type. Show me the results before integrating them.

For the one I pick, use editable color stops, shape, surface, position, spread, texture size and strength. Shuffle should produce a fresh still composition only when clicked. Preserve locked colors and any surface I choose to keep. Store the seed so reopening and exporting reproduce the preview. No autoplay, time-based effects or flicker.
```

### Palette notes from the gradient sheet

Keep the stops in order. Blend in OKLab. The last stop below closes the loop. Studio stores five stops and returns to the first.

| Palette | Ordered colors |
| --- | --- |
| Cobalt | `#050817 #0B1F86 #1F4BFF #8DB0FF #EDF2FF #050817` |
| Tangerine | `#22050A #8A1220 #E8382C #FF8F2B #FFDDB0 #22050A` |
| Daybreak | `#07080F #1F4BFF #FFF0DC #FF8F2B #E8382C #07080F` |
| Vermilion | `#07080F #1B0809 #8E1C18 #FF4A30 #5A1211 #07080F` |
| OGImg blue | `#060A1B #10268C #2440FF #3361F5 #EFF5FF #060A1B` |

### Existing Studio recipes

Size and strength start at 100. The seed is `10 + phase / 18`.

| Name | Palette | Shape | Surface | Phase | Spread | Shift |
| --- | --- | --- | --- | ---: | ---: | ---: |
| First Light | Daybreak | Ribbon | Clean | 0 | 103 | 0 |
| Blue Prism | OGImg blue | Radial | Ribbed glass | −42 | 94 | −21 |
| Heatwave | Tangerine | Mesh | Smoke | 8 | 84 | 6 |
| Signal | Vermilion | Linear | Halftone | 5 | 72 | 0 |

**Cloud Wash** lives in the Gradient collection. Use type `cloud`, angle 150, seed 0.27, softness 70, detail 5 and stops `#E0F6FC #FFFBED #A6EDFF #56BDFF #0078FF`.

### How the gradient sheet works

In one WebGL fragment shader, calculate a position along the palette for each pixel. Let the surface change that position, then look up the color. Scale to the display and export resolution. Draw again on edits or resize.

- **Linear** uses a straight fade. **Radial** starts at a corner or just outside the frame. **Mesh** blends four to six soft points by distance. Keep light and dark anchors apart. **Ribbon** follows a large wave plus a smaller, faster one, spans roughly 40% of the height and fades at both edges.
- **Clean** uses barely perceptible noise to suppress banding. **Grain** varies which palette color each 1–2 px sample picks. **Dither** uses solid 4–5 px cells with an 8×8 Bayer matrix. **Pixel** uses about 16 flat squares along the short side.
- **Halftone** grows round dots on a 30° grid spaced about 15 px apart. **Ribbed glass** refracts and tilts the image in 45 px strips with a thin left highlight and a soft right shadow. **Thread** follows the curve with lines about 10 px apart, thinning at the edges.
- **Smoke** uses four decreasing noise layers, broad displacement, fine wisps and soft top lighting. Keep the cloud continuous. **Liquid metal** bends noise with noise to warp four palette repeats into pools with narrow white reflections and broad dark areas. **Silk** uses gently warped folds, soft highlights above each crest and a faint sheen in the shadows.

## Applying artwork to OGImg

For a session in the project, read `lib/editor/gallery.ts`, `lib/editor/studio.ts`, `lib/editor/presets.ts`, `lib/render/studio-shader.ts` and `lib/render/gradient-shader.ts` before editing. Retain the source PNG. A 1672 × 941 original loses about 32 px at both the top and bottom when center-cropped to the card ratio.

1. After approval, create a high-quality WebP at source resolution in `public/wallpapers/<slug>.webp` and a separate 360 px wide preview in `public/wallpapers/thumbs/<slug>.webp`. Good starting settings in Sharp are quality 95 for the original, 89 for the preview, smart subsampling and effort 5.
2. Register a stable ID and place it once in the appropriate gallery group. Use the full asset for export. Keep older saved designs working. Contours, Dunes, Stage and Mosaic were removed from the Classic picker.
3. Use artwork selectively in templates and the landing page. Keep existing IDs and editable layers. These six pairings show how placement can work.

| Template | Wallpaper | Where the text fits |
| --- | --- | --- |
| Tracer | Ember Fault | White headline above the red seam |
| Basso | Violet Fan | Upper left, opposite the fan’s vanishing point |
| Molten | Mercury Rain | Condensed ivory lettering to the right of the drop |
| Marble | Pearl Pressure | Dark serif type above the champagne ridge |
| Onyx | Blue Steel | Glass terminal and caption in the black upper left |
| Orbital | Acid Shift | Two short lines to the left of the chartreuse disk |

4. Review an actual PNG export in Chrome at full size and at thumbnail scale. Check small captions, margins, clipping, color banding and any distracting pattern. Run type checks and tests after code changes.

For geometric work, preserve the editor’s pattern fades, spread and invert options. Try a quiet center with patterned margins or a fine dashed grid with dots confined to two panels. The Print section already includes Hairline, Rails, Corners, Split, Ledger, Columns, Frame, Panels, Baseline and Compass.

## References from the conversation

[Backgrounds Supply](https://backgrounds.supply/) · [Pinterest moodboard search](https://in.pinterest.com/search/pins/?q=aesthic%20background) · [Meltkit](https://meltkit.com/) · [Pryzm](https://pryzm.design/) · [Sujin’s gradient post](https://x.com/SujinBuilds/status/2137077635113254967) · [Gradient cheat sheet](https://www.sujin.tech/prompts/gradients) · [PatternCraft, Geometric section](https://patterncraft.store/)
