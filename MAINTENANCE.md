# Website maintenance

## Update the content snapshot

The repository includes the notes, voice catalog, and audio samples needed to build the site. LitoMore writes the stream notes in [litomore-live/notes](https://github.com/litomore-live/notes). The voice catalog, chat command names, exclusions, audio samples, and text-to-speech implementation live in [litomore-live/voices](https://github.com/litomore-live/voices).

Update the two local checkouts to the revisions you want to publish. The sync script reads `../litomore-live-notes` and `../voices` by default. Run the sync command from the website repository. Then follow the [local agent instructions](AGENTS.md#local-updates) to prepare, translate, validate, and build the snapshot.

```sh
npm run sync:content
```

For checkouts elsewhere, pass their paths to the sync command.

```sh
NOTES_DIR=/path/to/notes VOICES_DIR=/path/to/voices npm run sync:content
```

Review the changes under `src/data/` and `public/audio/`. The site serves the audio files directly. Voice cards use the selected language. Each chat command uses the upstream `displayName` so viewers can paste it into chat exactly as shown.

Notes appear newest first. The agent derives both titles and summaries from the full article body and translates the Markdown into Simplified Chinese. Import discards the legacy title comment under the date heading. Localized content lives in `src/data/localization.json`. Each entry records the hash of its source text so unrelated changes preserve manual edits. English pages use the original URLs and Chinese pages use `/zh/`.


## Trigger an update from another repository

The website accepts `workflow_dispatch` on its default branch. Each run fetches the latest default branches of both content repositories. When the snapshot changes and the build passes, the GitHub App commits and pushes it to the website's default branch as `<app-slug>[bot]`. Updates run serially. An unchanged snapshot skips the build and commit. See the [Update workflow](.github/workflows/update.yml).

### Configure DeepSeek translation

The Update workflow calls the [Localize stream content GitHub Agentic Workflow](.github/workflows/localize.md) when there is new or changed text to translate. It uses DeepSeek to generate bilingual note titles and summaries, Simplified Chinese note bodies and voice labels, and English translations of sample greetings. Fixed interface text lives in [`src/locale.ts`](src/locale.ts).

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
