---
version: alpha
name: ogimg
description: A browser editor for Open Graph images and link previews.
colors:
  background: "#fcfcfb"
  foreground: "#171719"
  card: "#ffffff"
  muted: "#f2f2f2"
  muted-foreground: "#66676e"
  border: "#e5e5e6"
  primary: "#1a1a1c"
  primary-foreground: "#ffffff"
  brand: "#2d55ef"
  workspace: "#f5f5f6"
  dots: "#d8d9df"
typography:
  sans:
    fontFamily: Inter
  editorial:
    fontFamily: Instrument Serif
  display:
    fontFamily: Space Grotesk
  mono:
    fontFamily: Geist Mono
---

## Overview

ogimg lets people try a design, customize it and export a link preview. The artwork carries the color and texture. Keep the surrounding controls compact and neutral so the exported image stays easy to judge.

## Colors

Use brand blue for focus rings and selection. Give the main action a solid, high-contrast fill. Keep secondary actions on the card surface with a thin border. Draw the workspace dots outside the artwork.

## Themes

Follow the system appearance until the visitor chooses a theme. Apply the choice to the interface and preserve the design's own colors in the gallery, canvas, social previews and downloads.

| Role | Dark |
| --- | --- |
| background | #111113 |
| foreground | #f5f5f6 |
| card | #1c1c1f |
| muted | #28282c |
| muted-foreground | #aaabb3 |
| border | #343439 |
| primary | #f4f4f5 |
| primary-foreground | #161617 |
| brand | #88a5ff |
| workspace | #121214 |
| dots | #333337 |

## Typography

Set the interface in Inter. Pair a tightly spaced heading with an italic serif second line on the homepage. In the artwork, let the chosen font shape the title and keep supporting copy in Inter. Wrap the title and scale the text block together when it exceeds the canvas.

## Layout

Center the active example in the homepage carousel and leave part of each neighboring design visible. Place the color controls directly below the examples.

In the editor, keep the canvas between template choices and a scrollable inspector. On narrow screens, move templates into a drawer and stack controls below the canvas. Keep the canvas aspect ratio independent of the available space.

## Elevation & Depth

Use a soft shadow to separate floating navigation and tools from the page. Separate adjacent panes with borders. Keep interface shadows outside the exported image.

## Components

Render template previews and exports with the same drawing logic. Show the selected template with a check and the chosen color with a ring. Provide accessible labels for icon buttons and visible keyboard focus.

Use short ease-out transitions for presses and theme icons. Give carousel movement more time than a button press. Respect reduced motion, remember the mute setting and keep every action understandable with sound off.
