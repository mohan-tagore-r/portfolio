# Portfolio

The portfolio of Mohan Tagore R, designed as a system architecture diagram. Live at [mohan-tagore-r.vercel.app](https://mohan-tagore-r.vercel.app). It is a static [Astro](https://astro.build) site with no tracking, no backend and no API keys.

## Run locally

Needs Node 22.12 or later.

```sh
npm install
npm run dev      # http://localhost:4321
npm test         # search, generated files, curl card
npm run build    # type-check and build to dist/
```

## Edit content

Everything lives in [`src/data/profile.ts`](src/data/profile.ts). The page, `/llms.txt`, `/resume.json`, the structured data and the curl card are all generated from it.

- **Links:** replace placeholders such as `EMAIL_HERE`. Until then they show as dashed boxes in `npm run dev` and are left out of the built site.
- **Designs:** the section and its diagram node stay hidden until at least one entry in `designs` has a real link. Run `npm run og` after the first one.
- **TODOs:** `todo` notes are never published. `npm run build` lists the ones still open.
- **Resume:** replace `public/Mohan_Tagore_R_Resume.pdf`, keeping the file name.
- **Social image:** run `npm run og` after changing the name, title, status or headline numbers.

## Deploy

Import the repo in Vercel and keep the detected Astro settings. Every push to the main branch redeploys. For a custom domain, set the `SITE_URL` environment variable to its full URL.

`curl https://<site>` returns a plain-text card: a route in `vercel.json` sends curl to the prebuilt `/card.txt`. It only applies on Vercel, not in `npm run dev`.

## Lucy

Lucy, the voice guide in the About section, uses the browser's built-in speech. There is no AI model, API key or cost. Everything Lucy says comes from [`src/data/lucy-playbook.json`](src/data/lucy-playbook.json); `src/lib/ask.ts` only picks the entry that fits. The voice depends on the visitor's device, and without one Lucy answers in text.

The Speak button uses the browser's speech recognition and is hidden where that is missing. Some browsers send the audio to their own speech service. It needs HTTPS or localhost.
