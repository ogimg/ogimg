# ogimg

Design Open Graph images for link previews in your browser. The editor is free and open source, with light and dark themes, optional sound effects, and watermark-free exports.

[Browse templates](https://ogimg.art/#templates) · [Open the editor](https://ogimg.art/editor)

## Make a link preview

1. Choose a template and try an accent color on the homepage. Select **Start designing** to carry both into the editor. You can also start with **Blank canvas**.
2. Pick a canvas size. The default **Open Graph** preset is 1200 × 630 pixels.
3. In **Text**, edit the title, subtitle, and footer. Choose a typeface and upload a logo. Drag on the canvas to position the text, or double-click to edit the title.
4. Choose a **Backdrop** such as a dither pattern, gradient, or photo. Drop or paste a screenshot onto the canvas. In **Image**, choose **Side by side** or **Stacked** and adjust the frame, shadow, and tilt.
5. Check the crop in **Preview** for LinkedIn, X, and Slack. In **Export**, download PNG, JPEG, or WebP at 1× or 2×, or copy a PNG to the clipboard.

To publish the image, upload the export to your site. Enter its public URL in **Preview**, choose **Copy og:image tag**, and paste the tag into your page’s `<head>`.

The editor saves your latest draft and uploaded images in this browser. Use **Open editor** to resume it. Export a copy before clearing site data or switching devices.

## Editor shortcuts

| Action         | macOS     | Windows and Linux |
| -------------- | --------- | ----------------- |
| Undo           | ⌘ Z       | Ctrl Z            |
| Redo           | ⌘ Shift Z | Ctrl Shift Z      |
| Paste an image | ⌘ V       | Ctrl V            |
| Open export    | ⌘ E       | Ctrl E            |

## Run locally

Use Node.js 24 and npm to match CI.

```bash
git clone https://github.com/ogimg/ogimg.git
cd ogimg
npm ci
npm run dev
```

Open the [homepage](http://localhost:3000) or go straight to the [editor](http://localhost:3000/editor). To run a production build locally, run `npm run build` followed by `npm start`.

## Project structure

The app uses Next.js 16, React 19, TypeScript, and Tailwind CSS.

- `app/` contains routes, metadata, and shared styles.
- `components/landing/` contains the interactive showcase and template gallery.
- `components/editor/` contains the canvas, controls, preview, and export dialogs.
- `lib/editor/` contains templates, canvas rendering, edit history, and draft storage.

See [DESIGN.md](DESIGN.md) for the visual system. Run `npm test` to check template colors and screenshot layouts.

## Contributing

Read the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md). For bugs or feature requests, check the [issue tracker](https://github.com/ogimg/ogimg/issues).

Open pull requests against `staging`. Run the same checks as CI before submitting changes.

```bash
npm run lint
npm run typecheck
npm run build
```

Use `npm run lint:fix` for Biome’s automatic fixes and `npm run format` for formatting. Release PRs promote `staging` into `main` with a merge commit.

## License and credits

ogimg is licensed under the [Apache License 2.0](LICENSE).

Built by [Megh Bari](https://github.com/megh-bari) · [@meghtrix](https://x.com/meghtrix) · [@ogimg_art](https://x.com/ogimg_art) · [Sponsor](https://github.com/sponsors/megh-bari)

## Star History

<a href="https://www.star-history.com/#ogimg/ogimg&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=ogimg/ogimg&type=date&legend=top-left" />
 </picture>
</a>
