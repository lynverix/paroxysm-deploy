<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/lynverix/paroxysm/main/assets/paroxysm/paroxysm_darkmode_logo.png">
    <img src="https://raw.githubusercontent.com/lynverix/paroxysm/main/assets/paroxysm/paroxysm_lightmode_logo.png" alt="paroxysm" width="420">
  </picture>
</p>

<p align="center">Put <a href="https://github.com/lynverix/paroxysm">paroxysm</a> on your own link.</p>

This repo holds one page, `index.html`. Host it anywhere that serves plain files and you get your own paroxysm site. The page finds a working jsDelivr server and opens paroxysm from there, so your site never has to carry paroxysm itself, and paroxysm keeps updating on its own.

You don't need to know how to code. Pick one of the options below; most take a couple of minutes and a free account.

Just want to open paroxysm on your own computer? [paroxysm-static-svg](https://github.com/lynverix/paroxysm-static-svg) has the files for that.

## One-click deploys

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/lynverix/paroxysm-deploy)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/lynverix/paroxysm-deploy)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Flynverix%2Fparoxysm-deploy&project-name=paroxysm&repository-name=paroxysm)

Click a button, sign in, and confirm. Your link shows up when the deploy finishes, something like `paroxysm-xxxx.onrender.com`, `something.netlify.app` or `something.vercel.app`.

Render builds straight from this repo using `render.yaml` and makes a free static site, which doesn't go to sleep the way Render's free web services do. Netlify and Vercel first copy the repo into your GitHub account, so you'll need a GitHub account for those two.

## GitHub Pages

1. Click **Fork** at the top of this page, then **Create fork**.
2. In your fork, open **Settings > Pages**.
3. Under "Build and deployment", set the source to **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.
4. Wait a minute or two. Your site will be at `https://<your-username>.github.io/paroxysm-deploy/`.

## Cloudflare Pages

1. Fork this repo (see step 1 above).
2. In the Cloudflare dashboard, go to **Workers & Pages** and click **Create application**.
3. Choose Pages, then **Import an existing Git repository**, and pick your fork.
4. Set the build command to `exit 0` and the build output directory to `/`.
5. Click **Save and Deploy**. Your site will be at `something.pages.dev`.

## Cloudflare Pages with a decoy page

This build follows [zaka13alt](https://github.com/zaka13alt)'s approach (no proof-of-work, so nothing here trips ad blockers or anti-miner filters):

- **Decoy entry.** `/` is a plain study-notes site ("StudyDesk") with the launcher's code obfuscated. Real browsers are sent on to `/s` (the launcher, `noindex`) automatically; anything that doesn't run JavaScript just keeps seeing the notes site.
- **Edge IP gate** (`functions/_middleware.js`). Datacenter, hosting and VPN IPs — where crawlers, scanners and filter classifiers live — only ever get the decoy (`decoy.html`); real residential and school IPs get the launcher. This is zaka's server-side IP gate, run at the Cloudflare edge instead of on a VPS. Tune the ASN list / org regex in the middleware. Note it can false-positive a visitor on a VPN or a school that egresses through a cloud IP.
- **Hold switch** (`ping.json`). `{"h":1}` keeps every visitor on the decoy (safe mode) without a rebuild; `{"h":0}` lets them through.
- **`single.svg`**, an about:blank version that moves the launcher into a tab with no address of its own and sends the original tab to Google Classroom.

1. Install [Node](https://nodejs.org) 20 or newer, then in a terminal run `npx wrangler login` and sign in to Cloudflare.
2. Put a project name in `name` in `cloudflare/wrangler.toml`, then run `npx wrangler pages project create <your name> --production-branch main`.
3. In your copy of this repo, go into `cloudflare` and run `npm install`.
4. Run `npm run deploy`. Your site will be at `<your name>.pages.dev` (the decoy at `/`, the launcher at `/s`, the about:blank version at `/single.svg`). The IP gate only has real ASN data in production, not in local `wrangler pages dev`.
5. For your own domain: in the Cloudflare dashboard open **Workers & Pages**, click your project, then **Custom domains** > **Set up a custom domain**. The domain has to be on Cloudflare first.

When the launcher changes, update this repo and run `npm run deploy` again.

## Anywhere else

Any host that can serve a static website over HTTPS works. Download [`index.html`](index.html) and upload it as your site's main page. Nothing else is needed: no server code, no build step, no settings.

## Google Apps Script

Apps Script gives you a link on `script.google.com`, so it looks like any other Google page. It takes a few more steps than the options above.

1. Go to [script.google.com](https://script.google.com) and click **New project**.
2. Replace everything in `Code.gs` with [`apps-script/Code.gs`](apps-script/Code.gs).
3. Click **+** next to Files, choose **HTML**, and name it `index`. Replace its contents with [`index.html`](index.html) from this repo.
4. Click **Deploy > New deployment**. Click the gear next to "Select type" and choose **Web app**.
5. Set "Execute as" to **Me** and "Who has access" to **Anyone**, then click **Deploy**. Google asks you to authorize the project the first time.
6. Copy the link that ends in `/exec`. That's your paroxysm.

Google sets the tab's title and icon itself, so paroxysm's Tab disguise setting can't change them here. Instead, add `?tab=` and one of these names to the end of your link, for example `…/exec?tab=docs`:

| Name | The tab says |
|---|---|
| `docs` | Untitled document - Google Docs |
| `classroom` | Home - Classroom |
| `drive` | My Drive - Google Drive |
| `canvas` | Dashboard |
| `khan` | Khan Academy \| Free Online Courses |
| `wikipedia` | Wikipedia, the free encyclopedia |
| `notion` | Notion – The all-in-one workspace |
| `github` | GitHub |

Without `?tab=`, the tab just says "paroxysm". If you want more than one disguise, bookmark one link per name.

Sites made with a personal Google account also show a "created by a Google Apps Script user" banner at the top. You can close it.

## Keeping it up to date

paroxysm updates itself from jsDelivr, whichever way you host it. You only need to redeploy when `index.html` in this repo changes, which shouldn't happen often.

- On Render, open your site in the dashboard and choose **Manual Deploy > Deploy latest commit**.
- For GitHub Pages and Cloudflare Pages, open your fork on GitHub and click **Sync fork**. The host picks up the change by itself.
- Netlify and Vercel copy the repo instead of forking it, so there's nothing to sync. Paste the new `index.html` over the old one in your copy on GitHub.
- In Apps Script, paste the new `index.html` into your `index` file, then go to **Deploy > Manage deployments**, click the pencil, set the version to **New version**, and click **Deploy**. Use Manage deployments rather than New deployment, or your link will change.

## Good to know

- Every site keeps its own bookmarks, settings and chats. They won't carry over from the downloaded `index.svg` or from another site you made.
- Your site still needs jsDelivr the first time someone opens it. After that, paroxysm can start from the copy that browser already downloaded, even if jsDelivr gets blocked.
- On your own site, paroxysm's Tab disguise (Settings > Cloaking) changes the real tab title and icon. Apps Script is the exception, as described above.
- If the page says it's taking longer than usual, the button below the message opens paroxysm straight from jsDelivr instead.
