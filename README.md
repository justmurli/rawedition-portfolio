# Raw Edition Portfolio (`@rawedition.co`)

Zero-build dark editorial Three.js portfolio featuring:
- **Preloader** (`000 → 100`)
- **View 1 — Gallery (`#gallery`):** 20-slot interactive 3D sphere supporting both `16:9` and `9:16` clips, drag inertia, custom `Overview` cursor pill, bottom overview card, and live video player.
- **View 2 — Projects (`#projects`):** 2-column grid with Card 01 & Card 02 video showcase tiles + Card 03 large editorial title & contact details tile, circular italic `View` cursor bubble, and fullscreen lightbox.
- **View 3 — About (`#about`):** Infinite 360° scroll orbit around a glossy dark-chrome 3D mascot head with 10 editable numbered milestones.
- **Floating Bottom Glass Dock** with expanding active tabs and quick-menu popover.

## Run Locally

Because this site uses ES modules (`<script type="module">`), open it through any simple local HTTP server (for example VS Code **Live Server**, or `python -m http.server 8000` / `npx serve .` once installed).

## Customize Anytime

- **Text, branding, links, milestones, and clip metadata:** Edit `config.js`.
- **Add / replace video clips:** Drop compressed `.mp4` files into `media/clips/` (`slot-01.mp4` … `slot-20.mp4`, `proj-01.mp4`, `proj-02.mp4`). See `media/clips/README.md` for recommended `ffmpeg` compression commands.

## Deploy to Vercel

1. Push this folder to a GitHub repository (or upload directly in Vercel).
2. Framework Preset: **Other** (no build command needed, Output Directory: `.`).
3. Deploy — `vercel.json` already configures clean URLs and aggressive caching for `/media/clips/*`.
