# Dropping In Video Thumbnails

Drop screenshot/cover images (`.jpg`, `.png`, or `.webp`) into this folder to give every tile on the **3D Gallery Sphere** and **Project Cards** a real crisp thumbnail instantly — with zero CORS issues and instant loading!

## Filenames

**3D Gallery Sphere:**
- `slot-01.jpg` → Apex — Final Render (`9:16`)
- `slot-02.jpg` → Barrie Vertical Final (`9:16`)
- `slot-03.jpg` → Design Business Client (`16:9`)
- `slot-04.jpg` → Teeth Regrowing — Educational (`9:16`)
- `slot-05.jpg` → Music Video — Test Subject (`9:16`)
- `slot-06.jpg` → Renovation — Final (`16:9`)
- `slot-07.jpg` … `slot-20.jpg` → Future clips

**Featured Project Cards:**
- `proj-01.jpg` → Card 01 (Design Business Client, `16:9`)
- `proj-02.jpg` → Card 02 (Renovation Final, `16:9`)

## Priority Order
1. If `media/clips/slot-XX.mp4` exists → loops the real video automatically
2. Else if `media/thumbs/slot-XX.jpg` (or `.png` / `.webp`) exists → shows your thumbnail image
3. Else → shows the styled cinema thumbnail card with title, category badge, and play button
