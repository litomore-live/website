# Contributing to LitoMore Live

## Develop locally

Use Node.js 24 or later. Run `npm ci` to install dependencies and `npm run dev` to start Vite. The checked-in content snapshot lets you work on the site with just this repository.

Run `npm test` for the content and rendering tests. Run `npm run build` to check TypeScript, generate `dist/` and validate the static pages. The home page, notes archive, project pages, individual notes and voice picker each have their own HTML file. Serve `dist/` at the domain root. Use `npm run preview` to inspect the build with Vite or `npm run preview:pages` to run it locally with Cloudflare Pages. Wrangler reads the output directory from [wrangler.jsonc](wrangler.jsonc).

## Change content or design

Edit stream reports in [litomore-live/notes](https://github.com/litomore-live/notes). Voice names, chat commands, exclusions, audio samples, and text-to-speech code are maintained in [litomore-live/voices](https://github.com/litomore-live/voices). To preview upstream changes on the site, follow [Update the content snapshot](MAINTENANCE.md#update-the-content-snapshot).

Use the [design guide](DESIGN.md) for typography, layout, artwork sources, and image prompts.

### Embed a video in a note

Put a direct MP4 or WebM link in its own paragraph. The link text becomes the player caption and still opens the original file. For a side-by-side comparison, separate the links with a middle dot in the same paragraph.

```markdown
[Centered dialog](./demos/dialog.mp4) · [Sidebar](./demos/sidebar.webm)
```

The players stack on narrow screens. Links inside sentences stay inline.

## Credits

- LitoMore's stream notes are distributed under [CC BY-NC-SA 4.0](public/licenses/notes.txt).
- The character artwork and avatar come from [litomore-live/assets](https://github.com/litomore-live/assets) under [CC0 1.0](public/licenses/artwork.txt).
- Cherry Bomb One is distributed under the [SIL Open Font License 1.1](public/licenses/cherry-bomb-one.txt).
- The MP3 samples come from [litomore-live/voices](https://github.com/litomore-live/voices). Their redistribution terms are unconfirmed. The [upstream license notice](public/licenses/voices.txt) covers source code, images, and image prompts.
