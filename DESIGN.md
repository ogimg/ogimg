---
version: 2
name: ogimg
description: A browser studio for Open Graph images.
colors:
  background: "#fbfbfc"
  workbench: "#f0f0f3"
  panel: "#ffffff"
  tile: "#f3f3f6"
  tile-strong: "#e8e8ed"
  foreground: "#0b0b0d"
  muted-foreground: "#62626c"
  faint: "#9c9ca6"
  hairline: "#e4e4e9"
  primary: "#3361f5"
  ink: "#2440ff"
  danger: "#d3281a"
typography:
  display:
    fontFamily: Host Grotesk
  sans:
    fontFamily: Geist
  mono:
    fontFamily: Geist Mono
---

## Idea

ogimg prints pictures. Its mark is an O on a grid of 12 by 12 pixels, with light on one side. It is always one color, and it is used at 12, 24, 36 pixels and so on, where every pixel is whole. Under the pointer the missing pixels fill in. A right click on it, or a long press, opens a menu with its files. On the brand page it stands between guides that touch its edges, never on a sheet. Its texture is ordered dither. The hero is a bank of clouds printed in dots, low enough to leave the headline on clean paper, drifting behind the live canvas. Everything around the print stays quiet, neutral and rounded.

## Color

The interface is black, white and grey, with one blue in two jobs. **Ink** marks selection, focus and printed art. **Primary** is the same blue a little softer, and it belongs to the main action.

A main action is `lit`: a gradient from light to deep, a darker edge, a thin highlight inside it and a short shadow in its own color. Everything is mixed from `--primary`, so there is one value to change. Only `Button variant="primary"` and the export button use it, and a view has one. Its partner is `soft`, paper with a gentle lower lip, used by `Button variant="secondary"`. Words on `lit` are always white.

On the homepage, picking a swatch under the canvas changes `--ink` and `--primary`, so the hero, the card, the buttons, the closing print and the focus rings all reprint together.

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| background | #fbfbfc | #0a0a0b | Page paper |
| workbench | #f0f0f3 | #0a0a0b | Behind the editor panels |
| panel | #ffffff | #151517 | Cards, menus, dialogs |
| board | #ebebef | #101012 | The sheet under the canvas |
| tile | #f3f3f6 | #202024 | Fields and choices inside a panel |
| tile-strong | #e8e8ed | #2d2d33 | Hovered tile |
| foreground | #0b0b0d | #f5f5f7 | Text |
| muted-foreground | #62626c | #a2a2ac | Supporting text |
| hairline | #e4e4e9 | #232328 | Rules |
| ink | #2440ff | #8496ff | Selection, focus, print |
| primary | #3361f5 | #3361f5 | The main action |

Components use these names, never raw hex values. The exceptions are colors that belong to a design, such as swatches. Code has three colors of its own: `code-keyword`, `code-string` and `code-number`.

## Type

Host Grotesk sets headings and the wordmark, in medium weight with tight tracking (-0.045em to -0.055em). Geist sets everything else. Numbers that change use tabular figures.

## Shape

Corners are concentric. A card is 24px, and with 12px of padding the fields inside are 14px. Popovers are 22px and dialogs 28px. Depth comes from `shadow-panel` for resting surfaces and `shadow-float` for anything above them. The stage goes the other way: `stage-well` sinks it below the cards, and the canvas lies on it with `shadow-board`.

## Drafting paper

`sheet` is a 24px grid with a cross at every fourth line. It means "nothing here yet, or work in progress", so it lies under the canvas, on an empty canvas, behind the link preview, and on empty states. One cross is always in the middle. Two sheets with the same middle line up, which is why the grid runs on from the table through an empty canvas.

## The editor

Three columns: what to start from, the canvas, and settings. The top bar reads left to right as project, history, output.

The canvas stays in the middle of the stage. It never drifts while it fits, and once zoomed in it moves only as far as its own edges. Its size sits above it and the tools sit below it, on the same white surface.

Settings are cards. One card holds one decision, opens and closes in place, and stays the way it was left. A closed card says what it is set to, so nothing has to be opened to be read. Cards that most designs never touch start closed.

The left panel has up to four tabs: looks, templates, components and layers. Only the open one shows its name, so the panel stays narrow.

The templates begin with the person's own websites. Each one keeps its Open Graph image and the designs made from its page. Adding a link there never touches a design that is under way.

A component lands as a group, in the colors of the design, and behaves as one piece. Its words and colors are listed together in the settings. A double-click steps inside. In the layers list a group is a single row that opens.

Black, white and grey words belong to the backdrop. When a new one is chosen and they would sink into it, they turn over together. A color someone picked is never touched.

The toolbar has one button per kind of thing: text, image, website, shapes, notes, stickers. Tools of one family share a button, and every tool keeps its key. A tool that would do nothing right now, such as moving a canvas that fits, is not shown.

The export button names the file it will make. Copying and the format are beside it. It is the only full pill in the top bar besides Preview, and its arrow turns into a check when the file is ready.

## Starting

An empty canvas is a sheet of guides with one card on it: Image, Website, Demo. Every choice ends in a finished design, never a bare picture on white. The card uses full pills inside a 34px corner, which sets it apart from the panels as the one thing to press.

Looks live in the left panel, under the two pictures a site can start from: its page and the image it shares today. Each is drawn from the same picture, words and colors, so choosing between them is comparing results, not reading names.

## Choosing a part of a page

The whole page is one long sheet that scrolls. Pressing it picks the section underneath, and dragging frames any other part. Everything outside the frame is dimmed. The list beside it does the same from the keyboard. A cut from the sheet is used at once, and a sharper photo takes its place when it arrives, so nobody waits.

## Wallpapers

A wallpaper is a surface with light on it: cloth, sand, glass, sky. Each has one idea and one light, and leaves a calm area for words. It is a shader that reads two to eight colors as a ramp, so any palette works, and it looks the same at every export size. Do not trace another tool's backgrounds or use stock pictures.

## Showing ogimg

The landing page explains ogimg with ogimg: its own link, its own words, a picture of its own editor (`components/landing/own.ts`). No made-up customers, reviews or numbers. Placeholder words in a component say what belongs there, such as "Their name".

In the feature grid the picture grows until neighbors end on the same line (`DemoPicture`), and all cells of a row share two grid lines, so titles line up whatever the texts are. Pictures of ogimg are saved at twice the size they are shown, and `DesignPreview` draws one pixel for each pixel on the screen.

## Pictures

A picture sits in a glass border: a see-through rim that lets the backdrop's color in, with corners concentric to the picture inside. It may run off the right and bottom edges, so the part worth reading is larger. No window bars and no devices. They add detail that says nothing about the picture.

The landing page may show ogimg's own editor. Template artwork is drawn from parts of an interface, such as a dial, a switch or a few keys, large enough to read at thumbnail size. Never use a shrunken screenshot of an app.

## Hairlines

`Rails` draws two vertical lines that carry the page. `Hairline` crosses them and leaves a small node at each meeting point. `PageSection` puts a hairline above a section and sets its spacing. Use these three, not one-off borders.

## Fields

Every setting is one of the components in `components/fields`:

- `Card`: a group of settings that opens and closes, with a summary for when it is closed.
- `SliderField`: the whole bar is the control. Drag it, type over the number, or double-click to reset.
- `Segmented`: two to six options, with a thumb that slides. On a grey surface use `raised`, which has a white track.
- `Tile`: a choice you can recognize from a picture. `TileGrid` shows the first few and offers the rest.
- `NumberField`: an exact size in pixels, with one letter as its label.
- `PadField`: two related values on one surface, used for 3D tilt.
- `ColorField`: a swatch that opens the picker.
- `PanelTabs`: tabs for a narrow panel. The open one makes room for its name.

## Motion

| Moment | Treatment |
| --- | --- |
| Page load | Content comes into focus once: blur, 14px rise, 900ms, 70ms stagger. The clouds roll up over 1.8s |
| Scroll | `BlurIn` on a few large blocks. Never on every element |
| Website capture | A dither print rolls across the empty canvas while the site opens, then lifts off in Bayer order over 800ms to show the design |
| Press | Scale to 0.97 in 160ms |
| Menus and popovers | Scale from 0.97 at the trigger, 180ms in, 120ms out |
| Cards | Height follows `ease-spring`, a spring with no bounce: 320ms to open, 260ms to close |
| Template filter | Cards that stay glide to their new places, cards that leave sink back, and new ones rise into the gap. A 35ms step between them, and the page below follows |
| Panel tabs | The open tab grows and its name slides in, 320ms on `ease-spring` |
| New colors, new layout | The icon turns half a circle with every press |
| Theme | A clean edge wipes across the page in 700ms. Dark comes down from the top, light comes up from the bottom |
| Looks on the homepage | One dissolves into the next every 2.8s while in view, and stops as soon as the pointer enters |
| Clouds in the hero | Below the headline the dots thin out, then turn pale, and end before the canvas does |
| The keyboard | A key lights up in ink and sinks within one frame, and rises in 150ms. It types by itself until someone joins in |
| Keyboard actions | No animation |

Use `--ease-out` for entrances and `--ease-in-out` for movement on screen. Under reduced motion, movement becomes a short fade and the hero holds a still frame.

## Sound

Sounds are off until someone picks a set, and picking one plays it. Each set answers the same seven actions with its own material: soft tones, keys, wood, glass, bubbles or an old console. They are short, quiet and made in `lib/sound`. They confirm an action the person took and never play on their own. Everything must make sense with sound off.

The keyboard on the homepage is the exception, because a keyboard that is pressed is expected to sound. Each key has its own voice, worked out in `lib/sound/switches.ts`: a click, a landing that is deeper on long keys, and a lighter knock on the way up. It is silent while it types by itself.

## Writing

Plain verbs and sentence case. A button says what happens. An error says what went wrong and what to do next. Anything that removes work offers Undo instead of asking first.
