# Swattik Chatterjee · DevOps & Cloud portfolio

A portfolio built as a piece of infrastructure: the site is a **42U server rack**, and the game is an **RC car in a data center**.

**Stack:** React 18 · TypeScript · Vite 5 · CSS (no UI framework) · Three.js + cannon-es (lazy-loaded, only for drive mode) · WebAudio (synthesised sound, no audio files). There is no backend: all content lives in TypeScript data files.

---

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve dist/ locally
```

Node 18+ (20 recommended).

## Edit your content

All text lives in `src/content/` (profile, experience, projects, skills, certifications), **in English and German**: each file has an `en` and a `de` version, picked with `L(en, de)` from `src/i18n.ts`. When you change a fact, change it in both. Game texts are in `src/drive/mission.ts`, also in both languages.

Anything in `[square brackets]` is a placeholder: highlighted in `npm run dev` (with a checklist in the corner) and hidden in production. Still to fill in: LinkedIn and GitHub URLs (`profile.ts`) , the project links in `projects.ts` (RCADP, Suryadut, Parashurama, Khaww) and the Red Hat verification link (`certifications.ts`). Projects marked `tour: true` (max three, including the `pipeline` one) become racks in the 3D tour.

## CV (English and German PDFs)

The CV is generated from the same content files as the website, so it can't drift: the page is `#/cv` (German: `?lang=de#/cv`). After changing any content, run:

```
npm run build && npm run cv
```

This writes `public/assets/Swattik_Chatterjee_CV_EN.pdf` and `public/assets/Swattik_Chatterjee_Lebenslauf_DE.pdf` (uses the installed Microsoft Edge; set `CV_BROWSER=chrome` for Chrome). Every "Résumé" button downloads the CV in the page's language, with a small EN/DE button next to it for the other one. The phone number (`profile.phone`) appears only on the CV, never on the site. Then run `npm run build` once more so the new PDFs are in `dist/`.

## English / Deutsch

- An **EN | DE** switch sits in the top bar, the badge page, the mobile menu, the footer and the game HUD. The choice is remembered.
- Share a German link with `?lang=de` (or force English with `?lang=en`), e.g. `https://your-site/?lang=de#/browse/recruiter`.
- Switching reloads the page so every part (including the 3D tour's floor markings, labels and video wall) is rebuilt in that language.

## Mobile

Tested at iPhone 14 Pro and Pixel 7 sizes: safe areas for notches and home bars (`env(safe-area-inset-*)`), a full-screen mobile menu, 44 px tap targets, no double-tap zoom or tap flash, dynamic viewport height in the game, and larger on-screen driving buttons.

## What's on the page

0. **Headline:** *"Zero downtime. Zero drama."* (`profile.heroLine`), followed by a **Proof in production** unit with four impact numbers from the CV.
1. **Power-on intro** (about 2.4 s, first visit per browser session, click or *Skip*): rack units light up, LEDs cascade green, the SC mark comes up and a POST line reads `POWER ON · POST OK · RAID OK · LINK UP · READY`. Only `transform`/`opacity` animate.
2. **Who's viewing?** shown every time the homepage opens, as an **access-badge reader**. Four badges reorder the rack:
   - *Recruiter*: Experience → Skills → Certifications → Projects → About
   - *Engineer*: Projects → Skills → Experience → Certifications → About
   - *Explorer*: goes straight into the data center tour (the on-call incident)
   - *Just browsing*: About (tray opened) → Projects → Experience → Skills → Certifications

   The avatar in the top bar switches badge. Profiles live in `PROFILES` in `src/data/catalog.ts`.
3. **The rack** (`src/pages/Browse.tsx`, styles in `src/styles/rack.css`). The page keeps the look of a server rack (steel frame, ears and screws, label tape, status LEDs, cable-manager bars between sections), but every unit is a **readable card in plain English** with nothing to open, so it works for non-technical visitors and in live demos:
   - **Top unit:** *"I keep production boring."*, contact buttons, and the live deploy console with a caption explaining it ("this website deploying itself through the automated pipeline I built").
   - **Experience:** one card per job: *Current role* / *Previous role*, dates, company, role, summary, key responsibilities with check marks, tools, *More about this role*.
   - **Projects:** the architecture diagram on a screen, plain status (*Running in production* / *Built and tested in my lab*), what it does and why it matters, tools, *See how it works*.
   - **Skills:** a skill board: a one-line summary of counts, a plain legend (*Use it at work every day / Built with it in my own lab / Learning it now*), and one module per area with colour-coded skill chips.
   - **Certifications:** certificate cards with issuer (Red Hat, Amazon Web Services), a seal on earned ones, and status (*Earned / In progress / Preparing*).
   - **About me** (intro and working principles) and **Contact** ("Let's work together"), both always visible.

   Section order follows the chosen badge. Units slide into the rails as you scroll. The building block is `src/components/rack/Unit.tsx`.
4. **Data center tour** (`#/drive`): see below.

Routes: `#/` (intro + badges), `#/browse/<profile>`, `#/browse/<profile>/project:zero-trust` (opens details), `#/drive`.

## Deploy to Vercel (fastest)

1. Push this folder to a GitHub repository.
2. On vercel.com, click **Add New → Project** and import the repo. The framework is detected as **Vite**. `vercel.json` already sets the build command, output folder, security headers (CSP, HSTS, X-Frame-Options and others) and long-term caching for hashed assets.
3. Click **Deploy**. Each push to `main` redeploys automatically, and pull requests get preview URLs.

Or use the CLI: `npm i -g vercel && vercel --prod`.

## Deploy with the DevOps pipeline (S3 + CloudFront, or Nginx)

The spec's own pipeline is included, so the portfolio also demonstrates CI/CD:

```
GitHub ──webhook──▶ Jenkins ──▶ install · typecheck · audit · build
                                   ├─▶ S3 sync + CloudFront invalidation   (DEPLOY_TARGET=s3)
                                   └─▶ Docker image ▶ candidate health check ▶ swap live Nginx container (DEPLOY_TARGET=docker)
```

- **`Dockerfile`**: multi-stage build (node:20-alpine, then nginx:1.27-alpine) with a `HEALTHCHECK`.
- **`nginx.conf`**: SPA routing, gzip, security headers, immutable caching for `/assets/`, and a `/healthz` endpoint for monitoring.
- **`Jenkinsfile`**: needs the *Docker Pipeline*, *Pipeline: AWS Steps* and *GitHub* plugins. Set `S3_BUCKET`, `CF_DIST_ID` and `DEPLOY_TARGET`, plus an `aws-portfolio-deploy` credential with least-privilege rights: S3 put/delete/list on the bucket and `cloudfront:CreateInvalidation`.

```bash
docker build -t devops-workspace .
docker run -p 8080:80 devops-workspace   # http://localhost:8080
```

## Project structure

```
src/
  content/         profile, experience, projects, skills, certifications   ← edit these
  data/catalog.ts  turns content into cards and the four rows
  pages/           Intro, Browse, Drive
  components/      Row (rails + cards), Art (generated posters), DetailModal, HeroCanvas, Diagram, Icons, Links
  drive/           World (Three.js scene, cannon-es physics, vehicle, zones), helpers (canvas textures, shapes)
  lib/             content (placeholder handling), sound (WebAudio synth: intro, engine, impacts)
  styles/          global.css
```

## Data center tour (the game): an on-call incident

**03:07 AM. You're on call. Production is down.** The visitor drives a remote-hands RC car through *Data Hall A* to restore service. The hall starts in alarm: red-tinted light, red LEDs, rotating red beacons on every broken system, and **INCIDENT IN PROGRESS** on the NOC video wall.

**The pager queue** (`src/drive/mission.ts`) holds six incidents, fixed in order. Each one is a real part of the portfolio:

| # | Alert | Station | Fix (shown while it runs) | What you learn |
|---|---|---|---|---|
| 1 | Production down | NOC desk | `pager ack` | who I am |
| 2 | App platform not responding | Alcove Realty rack | `systemctl restart app.service` | current role |
| 3 | TLS certificate expired | Secure cage (HSM) | `certbot renew` | certifications |
| 4 | Health checks failing | Test bench | `./smoke-tests.sh` | skills used at work |
| 5 | Bad release | Deployment Automation rack | `jenkins build deploy --tag last-good` | the pipeline project |
| 6 | Uplink flapping | Core network | `ip link set uplink0 up` | availability and contact |

- **Fixing:** drive onto the station and **hold position** (`FIX_SECONDS`, 1.8 s) while the command runs. The beacon turns green, the hall calms down step by step, the card shows *what this says about me*, and the pager beeps the next alert.
- **Stakes:** a 3-minute **SLA error budget** (`SLA_SECONDS`) counts down; going over doesn't end the run but shows as a breach.
- **Direction:** pager queue (top right), a **minimap** rotated to match the camera (broken = red, fixed = green, target ringed), plus the arrow over the car and a light beacon on the target.
- **Ending:** a **postmortem** with time to recover (MTTR), SLA met or breached, a timeline of every fix and its fact, and *Contact me / Résumé / Beat your MTTR*. Best MTTR is kept in the browser.

Also in the hall: see-through racks around the car (`World.seeThrough`), knock-over skill boxes, wet-floor signs, cable spools and a ramp; click any station object to open its details.

- **Car:** cannon-es `RaycastVehicle`, rear-wheel drive. WASD / arrows, Space brake, Shift boost, R reset; flips itself back over. Electric RC motor sound, impact thuds, pager beeps.
- **Touch:** on-screen buttons; the pager collapses to one line and the minimap moves under it.
- **Performance:** Three.js and physics load only when the tour opens; racks and LEDs are instanced.
- **Debugging:** add `?debug` to the URL for `window.__world`. Layout constants and station positions are at the top of `src/drive/World.ts`.

## Snapshots

`../snapshots/2026-12-01_netflix-style/` (plus a `.zip`) is the Netflix-style version from before the rack redesign. Its `ROLLBACK.md` explains how to restore it.

The previous version of the site (terminal + 3D office) is backed up in `../portfolio-v1-backup/`.
