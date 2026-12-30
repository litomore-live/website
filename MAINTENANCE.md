# Website maintenance

## Update the content snapshot

The repository includes the notes, voice catalog, and audio samples needed to build the site. LitoMore writes the stream notes in [litomore-live/notes](https://github.com/litomore-live/notes). The voice catalog, chat command names, exclusions, audio samples, and text-to-speech implementation live in [litomore-live/voices](https://github.com/litomore-live/voices).

Update the two local checkouts to the revisions you want to publish. Use a full Git checkout of the notes repository. The first and latest commits touching each Markdown file supply its publication and modification times. These can differ from the stream date. The sync script reads `../litomore-live-notes` and `../voices` by default. Run the sync command from the website repository. Then follow the [local agent instructions](AGENTS.md#local-updates) to prepare, translate, validate, and build the snapshot.

```sh
npm run sync:content
```

For checkouts elsewhere, pass their paths to the sync command.

```sh
NOTES_DIR=/path/to/notes VOICES_DIR=/path/to/voices npm run sync:content
```

Review the changes under `src/data/` and `public/audio/`. The site serves the audio files directly. Voice cards use the selected language. Each chat command uses the upstream `displayName` so viewers can paste it into chat exactly as shown.

## Incremental translation and classification

The update job runs the [request planner](scripts/localize-content.mjs) before deciding whether to call DeepSeek. An empty request skips the agent. Applying that empty result still removes retired content and updates the order of translated paragraphs.

- New notes request translations, bilingual titles, summaries and keywords, project IDs and one permanent English slug. The importer excludes the date heading and legacy title comment. The agent instructions and response fields are in [AGENTS.md](AGENTS.md).
- Edits use hashes of top-level Markdown blocks. Unchanged blocks, including moved paragraphs, keep their Chinese translations. Lists, tables and fenced code blocks each stay together. The agent gets the new blocks, section headings, removed translations and existing metadata. It returns translations for the requested indexes and only the metadata that needs changing. Missing fields can be backfilled independently.
- Edit published copy in `src/data/localization.json`. Keep the hashes, slug and Markdown block order intact. Apply validates the source hash, field list and assembled Markdown before replacing the cache. A failed update leaves the published cache unchanged.
- Voice names and greetings have independent hashes. Audio-only changes do not trigger translation.

## Search and links

English notes use `/notes/YYYY-MM-DD-slug/`. Chinese notes use the same path under `/zh`. The build creates Cloudflare Pages 301 rules for old date URLs, keeps RSS GUIDs stable and uses canonical links in the feeds and sitemap. Section links share English anchors across languages.

Edit [the project registry](src/projects.json) to add a project with its repository, optional website and bilingual description. Assign IDs in the note's `projects` array for older posts. The agent uses this registry for new work. Two matching notes qualify a project for a page. Related notes rank by shared projects and keywords, with newer notes first on ties.

Builds work offline after dependency installation. They generate per-language article chunks under ignored `src/generated/`, static HTML, 1200 × 630 share images and search metadata. Restart the dev server after a snapshot edit. `npm test` exercises the incremental planner and renderer. `npm run build` checks the final HTML, redirects, sitemap, feeds and cards. Use `npm run preview:pages` to test Cloudflare redirects.

After deploying the new paths, check the live redirects and submit [the sitemap](https://litomore.live/sitemap.xml) in the verified properties in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters/). Monitor indexing and compare impressions and clicks by language and project.


## Trigger an update from another repository

The website accepts `workflow_dispatch` on its default branch. Each run fetches the latest default branches of both content repositories. When the snapshot changes and the build passes, the GitHub App commits and pushes it to the website's default branch as `<app-slug>[bot]`. Updates run serially. An unchanged snapshot skips the build and commit. See the [Update workflow](.github/workflows/update.yml).

### Configure DeepSeek translation

The Update workflow calls the [Localize stream content GitHub Agentic Workflow](.github/workflows/localize.md) when there is new or changed text to translate. It handles translation and search metadata together in one agent run per pending batch. Fixed interface text lives in [`src/locale.ts`](src/locale.ts).

Set the website repository’s Actions secret `DEEPSEEK_API_KEY` to a DeepSeek API key. The workflow runs the Codex engine against DeepSeek’s OpenAI-compatible endpoint at `https://api.deepseek.com` using the `deepseek-flash` model. Both GitHub and local agents use the editorial rules in [AGENTS.md](AGENTS.md). After changing the workflow Markdown, run `gh aw compile localize` and include its generated lockfile. Failed translations or builds stop publication. Dispatch Update again to retry against the latest source revisions.

### Configure the GitHub App

1. Install the app on `litomore-live/website`. Grant **Actions** read and write access for dispatching the workflow and **Contents** read and write access for pushing snapshot updates. The workflow uses read-only checkouts for the two public content repositories.
2. In the organization's **Settings → Secrets and variables → Actions → Secrets**, add the secrets below. Grant access to `website` and each repository that sends a dispatch, including `notes` and `voices`.
3. Add `update.yml` to the website's default branch. If branch rules restrict direct pushes, allow the app to push content commits. To test manually, open **Actions → Update → Run workflow** and select the default branch.

| Organization Actions secret | Value |
| --- | --- |
| `LITOMORE_LIVE_APP_CLIENT_ID` | The **Client ID** from the GitHub App settings |
| `LITOMORE_LIVE_APP_PRIVATE_KEY` | The complete multiline PEM private key, including its header and footer |

### Caller example

The caller requests a short-lived token with `actions: write` on `website`. The website workflow requests its own `contents: write` token after the build succeeds. These steps can run on a content push to the caller's default branch.

```yaml
- name: Create website dispatch token
  id: website-app
  uses: actions/create-github-app-token@f418cff399f7aef4c2f0ad47e25ca7a6abbdd6fc # v3.4.0
  with:
    client-id: ${{ secrets.LITOMORE_LIVE_APP_CLIENT_ID }}
    private-key: ${{ secrets.LITOMORE_LIVE_APP_PRIVATE_KEY }}
    owner: litomore-live
    repositories: website
    permission-actions: write

- name: Update the live website
  env:
    GH_TOKEN: ${{ steps.website-app.outputs.token }}
  run: gh api --method POST repos/litomore-live/website/actions/workflows/update.yml/dispatches -f ref=main
```

## Deploy with Cloudflare Pages

1. Open **Workers & Pages** in Cloudflare and select **Create application** if prompted.
2. At the **bottom of the creation page**, follow the Cloudflare Pages link labeled **Get started** or **Continue to Pages**.
3. In Pages, choose **Import an existing Git repository** → **GitHub**. Authorize access to `litomore-live/website`, select the repository, and choose **Begin setup**.
4. Enter `litomore-live` as the project name, use the build settings below, and select **Save and Deploy**. After deployment, open the assigned `pages.dev` URL to verify the site. See [Cloudflare's Pages Git integration guide](https://developers.cloudflare.com/pages/get-started/git-integration/).

| Git build setting | Value |
| --- | --- |
| Repository | `litomore-live/website` |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |

Pages installs dependencies and uses Node.js 24 from `.node-version`. Pushes to `main`, including commits from the content sync bot, trigger production builds. Other branches can produce preview deployments. The checked-in snapshot supplies all build inputs. The GitHub App secrets used for content sync belong in GitHub Actions.

After the first deployment, add `litomore.live` under the Pages project's **Custom domains** and finish the DNS setup in Cloudflare. See [GitHub integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/) and [custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).
