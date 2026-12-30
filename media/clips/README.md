# Dropping In Your Video Clips

Your portfolio has **20 Gallery slots** (`slot-01.mp4` to `slot-20.mp4`) and **2 featured Project video slots** (`proj-01.mp4`, `proj-02.mp4`).

Right now, slots 01–06 are pre-linked to your Google Drive folder (`Video projects`) so clicking them opens the live Google Drive preview player automatically. Once you add compressed `.mp4` files to this folder, the 3D sphere and project cards will automatically detect and loop them directly on canvas!

## Recommended Filenames

- Gallery Sphere (20 slots): `slot-01.mp4` through `slot-20.mp4`
- Featured Project 1: `proj-01.mp4`
- Featured Project 2: `proj-02.mp4`

## Keep Web Clips Fast (Recommended Export / Compression)

Your raw Drive videos are 40–176 MB each, which is too heavy for smooth WebGL playback and exceeds GitHub's 100 MB file limit. Compress them to muted, fast-start web loops (~1–4 MB each) using `ffmpeg`:

```bash
# Landscape 16:9 clip (720p, muted, web-optimized)
ffmpeg -i "input.mp4" -an -vf "scale='min(1280,iw)':-2" -c:v libx264 -crf 28 -preset slow -movflags +faststart -t 12 slot-03.mp4

# Portrait 9:16 clip (720px tall, muted, web-optimized)
ffmpeg -i "input.mp4" -an -vf "scale=-2:'min(1280,ih)'" -c:v libx264 -crf 28 -preset slow -movflags +faststart -t 12 slot-01.mp4
```

Then edit titles, descriptions, tags, roles, and your About milestones anytime inside `config.js`.
