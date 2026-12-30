# LitoMore Live design guide

The home page takes its layout from a streamer's desktop. The introduction sits beside a pixel-art camera window and links to the Bilibili stream. Below it, visitors can open a recent note or play a chat voice sample.

## Color and typography

| Color | Value | Use |
| --- | --- | --- |
| Ink | `#30203e` | Body text, icons, window outlines, and hard shadows |
| Pale lavender | `#f5efff` | Graph-paper background behind the introduction |
| Purple | `#c5a6ff` | Stream link, notes icon, and play button |
| Mint | `#b6eddb` | Voice panel, audio player, and character backdrop |
| Pink | `#ffb9d4` | Character name tag and pixel hearts |

Use the [inline SVG lettering](src/Wordmark.tsx) for the wordmark, home page title, and camera illustration. The fixed outlines use [Jersey 10 Regular](https://fontsource.org/fonts/jersey-10) with one extra pixel of spacing on its 10-pixel grid. CSS adds an 8° slant. The wordmark renders with the HTML without a font download. Keep the page title available as text for screen readers. Set interface labels, article headings, and body copy in the system sans serif. Use tabular numerals for dates and sample lengths, and monospace for code and chat commands. Component styles and responsive breakpoints live in [src/styles.css](src/styles.css).

## Language

Write interface copy, note titles, accessibility labels, and project documentation in English. Show English voice names in the player and picker. Preserve the original wording of notes and sample greetings, including Chinese examples. Use the exact upstream voice name in each chat command so viewers can use them on Bilibili.

## Artwork and prompts

The interface and note sharing cards use [pixel icons](src/Icons.tsx) drawn on a 20 × 20 grid. Follow the [LitoMore Live UI icon prompt](https://github.com/litomore-live/ui/blob/main/prompts/components/icons.md) for new symbols. The pixel versions of Discord, QQ and GitHub share this grid. The site wordmark and character window use [Art.tsx](src/Art.tsx). Give icon-only controls an accessible name in both languages.

The home page uses an 800-pixel WebP of the transparent character. The organization avatar supplies the favicon. The page draws the window frame, grid, pixel hearts, and stars so they can adapt to the layout. See the [character artwork](https://github.com/litomore-live/assets/blob/main/characters/pixel-streamer/source.png) and [organization avatar](https://github.com/litomore-live/assets/blob/main/organization/github-avatar.png).

For new illustrations, keep the purple twin tails, pink headphones, mint hair clips, and stepped pixel outlines. Leave space for the page to render text and interactive controls. Start with the [character prompt](https://github.com/litomore-live/assets/blob/main/prompts/pixel-streamer.txt) or [profile cover prompt](https://github.com/litomore-live/assets/blob/main/prompts/profile-cover.txt).

## Sharing cards

The home page, stream notes, and chat voices use the three 1200 × 630 PNGs in [public/social](public/social). Individual notes share the notes artwork and supply their own title, date, and excerpt. The dark [GitHub repository preview](.github/social-preview.png) is a separate 1280 × 640 export for the repository's **Settings → Social preview**.

Edit the [template and archived exports](https://github.com/litomore-live/assets/tree/main/covers/website) in the assets repository, then copy the new exports into this repository. The assets repository keeps separate prompts for the [website cards](https://github.com/litomore-live/assets/blob/main/prompts/website-opengraph.txt) and the [GitHub preview](https://github.com/litomore-live/assets/blob/main/prompts/website-github-social-preview.txt).

During the build, [the card renderer](scripts/social-cards.mjs) draws each note's title, date and project icon alongside the existing character. It uses the bundled Cherry Bomb One, Inter and Noto Sans SC font packages. The generated files live in `dist/social/en/` and `dist/social/zh-CN/`.

## Layout and interaction

- On wide screens, pair the introduction with the character window and the notes panel with the voice player. Let the hero fill the remaining height on desktop. Tighten vertical spacing in shorter windows and allow the page to scroll when content needs more room. On narrow screens, show the introduction first, followed by the character, notes, and voices.
- The window controls belong to the illustration. Hide the decorative layer from screen readers and give the stream and notes links visible labels.
- Visitors start playback themselves. Selecting another sample or changing a filter stops the current audio. Update the play control to reflect its state and respect reduced-motion preferences for the waveform.
- Set each note in a single column, with clear headings, distinguishable links, and readable inline code.
