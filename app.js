import * as THREE from "three";
import { SITE, GALLERY_SLOTS, PROJECTS, ABOUT } from "./config.js";

/* ============================================================================
   Shared Helpers & State
   ============================================================================ */

const ROUTES = ["gallery", "projects", "about"];
let activeRoute = "gallery";
let galleryAPI = null;
let aboutAPI = null;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function getDrivePreviewUrl(driveId) {
  return `https://drive.google.com/file/d/${driveId}/preview`;
}

function getDriveThumbUrl(driveId) {
  return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`;
}

function getRouteFromHash() {
  const hash = window.location.hash.replace("#", "").toLowerCase();
  return ROUTES.includes(hash) ? hash : "gallery";
}

function checkLocalFileExists(url) {
  return fetch(url, { method: "HEAD" })
    .then((res) => res.ok)
    .catch(() => false);
}

/* ============================================================================
   Branding & Preloader
   ============================================================================ */

function hydrateStaticChrome() {
  document.title = `${SITE.brand} — ${SITE.instagramHandle} · ${SITE.roleShort}`;
  document.getElementById("pre-left").textContent = SITE.name;
  document.getElementById("pre-center").textContent = SITE.brand;
  document.getElementById("pre-right").textContent = SITE.roleShort;
  document.getElementById("dock-brand").textContent = SITE.brand;
  document.getElementById("dock-menu-note").textContent = SITE.availability;
  document.getElementById("projects-heading").innerHTML = PROJECTS.headingHtml;
  document.getElementById("projects-footer").textContent = SITE.footer;
}

function runPreloader() {
  const el = document.getElementById("preloader");
  const countEl = document.getElementById("pre-count");
  if (prefersReducedMotion) {
    countEl.textContent = "100";
    el.classList.add("is-done");
    return;
  }

  const duration = 1150;
  const start = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(eased * 100);
    countEl.textContent = String(val).padStart(3, "0");
    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      setTimeout(() => el.classList.add("is-done"), 180);
    }
  }

  requestAnimationFrame(tick);
}

/* ============================================================================
   Dock Navigation & Hash Router
   ============================================================================ */

function setDockMenuOpen(open) {
  const menu = document.getElementById("dock-menu");
  const btn = document.getElementById("dock-menu-btn");
  menu.classList.toggle("is-open", open);
  btn.setAttribute("aria-expanded", String(open));
}

function switchRoute(route, updateHash = true) {
  if (!ROUTES.includes(route)) route = "gallery";
  activeRoute = route;

  if (updateHash && window.location.hash !== `#${route}`) {
    window.history.replaceState(null, "", `#${route}`);
  }

  ROUTES.forEach((r) => {
    document.getElementById(`view-${r}`).classList.toggle("is-active", r === route);
  });

  document.querySelectorAll(".dock-tab").forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.route === route);
  });

  setDockMenuOpen(false);
  closeLightbox();
  document.getElementById("cursor-pill").classList.remove("is-visible");
  document.getElementById("cursor-circle").classList.remove("is-visible");

  if (galleryAPI) galleryAPI.setActive(route === "gallery");
  if (aboutAPI) aboutAPI.setActive(route === "about");
}

function initDock() {
  document.querySelectorAll("[data-route]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      switchRoute(el.dataset.route);
    });
  });

  const menuBtn = document.getElementById("dock-menu-btn");
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
    setDockMenuOpen(!isOpen);
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dock-wrap")) {
      setDockMenuOpen(false);
    }
  });

  window.addEventListener("hashchange", () => {
    switchRoute(getRouteFromHash(), false);
  });
}

/* ============================================================================
   Fullscreen Lightbox (Local MP4 or Google Drive Preview)
   ============================================================================ */

const lightboxEl = document.getElementById("lightbox");
const lbStageEl = document.getElementById("lb-stage");

async function openLightbox({ title, role, year, desc, tools, src, driveId }) {
  document.getElementById("lb-title").textContent = title || "";
  const roleParts = [role, year].filter(Boolean).join(" · ");
  document.getElementById("lb-role").textContent = roleParts;
  document.getElementById("lb-desc").textContent = desc || "";
  document.getElementById("lb-tools").textContent = tools ? `Tools: ${tools}` : "";

  lbStageEl.innerHTML = "";
  lightboxEl.classList.add("is-open");

  const hasLocal = src ? await checkLocalFileExists(src) : false;

  if (hasLocal) {
    const video = document.createElement("video");
    video.src = src;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = true;
    lbStageEl.appendChild(video);
    video.play().catch(() => {});
  } else if (driveId) {
    const iframe = document.createElement("iframe");
    iframe.src = getDrivePreviewUrl(driveId);
    iframe.allow = "autoplay; fullscreen";
    iframe.allowFullscreen = true;
    lbStageEl.appendChild(iframe);
  } else {
    const fallback = document.createElement("div");
    fallback.className = "proj-media-fallback";
    fallback.innerHTML = `
      <div class="proj-media-fallback-title">${escapeHtml(title || "Clip Slot")}</div>
      <div class="proj-media-fallback-sub">Drop MP4 into media/clips/ to preview</div>
    `;
    lbStageEl.appendChild(fallback);
  }
}

function closeLightbox() {
  if (!lightboxEl.classList.contains("is-open")) return;
  lightboxEl.classList.remove("is-open");
  lbStageEl.innerHTML = "";
}

document.getElementById("lb-close").addEventListener("click", closeLightbox);
lightboxEl.addEventListener("click", (e) => {
  if (e.target === lightboxEl) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (lightboxEl.classList.contains("is-open")) {
      closeLightbox();
    } else if (galleryAPI) {
      galleryAPI.closeZoom();
    }
    setDockMenuOpen(false);
  }
});

/* ============================================================================
   View 1 — Three.js 3D Gallery Sphere (20 Slots)
   ============================================================================ */

function createSlotPlaceholderTexture(slot, index) {
  const isPortrait = slot.aspect === "9:16";
  const w = isPortrait ? 540 : 960;
  const h = isPortrait ? 960 : 540;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const hasClip = Boolean(slot.driveId || slot.filled);
  const [cTop, cBottom, cGlow] = slot.palette || ["#1c1c20", "#111114", "#2c2c32"];

  // Base cinematic thumbnail gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (hasClip) {
    grad.addColorStop(0, cTop);
    grad.addColorStop(0.55, cBottom);
    grad.addColorStop(1, "#0b0b0d");
  } else {
    grad.addColorStop(0, "#19191d");
    grad.addColorStop(1, "#101013");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Off-center studio light / bokeh glow so each card reads as a framed thumbnail
  const glowX = hasClip ? w * (0.28 + ((index * 19) % 45) / 100) : w * 0.5;
  const glowY = hasClip ? h * 0.36 : h * 0.45;
  const rad = ctx.createRadialGradient(glowX, glowY, 16, glowX, glowY, w * 0.72);
  if (hasClip) {
    rad.addColorStop(0, cGlow);
    rad.addColorStop(0.55, "rgba(255,255,255,0.03)");
    rad.addColorStop(1, "rgba(0,0,0,0)");
  } else {
    rad.addColorStop(0, "rgba(237,237,235,0.06)");
    rad.addColorStop(1, "rgba(0,0,0,0)");
  }
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal cinema vignette along bottom for text legibility
  const botGrad = ctx.createLinearGradient(0, h * 0.52, 0, h);
  botGrad.addColorStop(0, "rgba(0,0,0,0)");
  botGrad.addColorStop(1, hasClip ? "rgba(0,0,0,0.68)" : "rgba(0,0,0,0.38)");
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h * 0.52, w, h * 0.48);

  // Crisp subtle film grain / scan texture
  ctx.fillStyle = "rgba(255,255,255,0.028)";
  for (let i = 0; i < (hasClip ? 420 : 180); i++) {
    const gx = (i * 197 + index * 53) % w;
    const gy = (i * 311 + index * 97) % h;
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Subtle diagonal sheen stripe
  if (hasClip) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.35);
    const sheen = ctx.createLinearGradient(-w, 0, w, 0);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.065)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(-w, -h * 0.14, w * 2, h * 0.28);
    ctx.restore();
  }

  // Outer thumbnail border
  ctx.strokeStyle = hasClip ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.1)";
  ctx.lineWidth = hasClip ? 3 : 2;
  ctx.strokeRect(1.5, 1.5, w - 3, h - 3);

  // Viewfinder corner ticks (classic camera/video thumbnail look)
  const tickLen = isPortrait ? 20 : 24;
  const pad = 22;
  ctx.strokeStyle = hasClip ? "rgba(237,237,235,0.52)" : "rgba(237,237,235,0.16)";
  ctx.lineWidth = 2;
  // top-left
  ctx.beginPath();
  ctx.moveTo(pad, pad + tickLen);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + tickLen, pad);
  // top-right
  ctx.moveTo(w - pad - tickLen, pad);
  ctx.lineTo(w - pad, pad);
  ctx.lineTo(w - pad, pad + tickLen);
  // bottom-left
  ctx.moveTo(pad, h - pad - tickLen);
  ctx.lineTo(pad, h - pad);
  ctx.lineTo(pad + tickLen, h - pad);
  // bottom-right
  ctx.moveTo(w - pad - tickLen, h - pad);
  ctx.lineTo(w - pad, h - pad);
  ctx.lineTo(w - pad, h - pad - tickLen);
  ctx.stroke();

  if (hasClip) {
    // Top-left category pill badge
    const badgeLabel = `${String(index + 1).padStart(2, "0")}  ${(slot.category || "Video").toUpperCase()}`;
    ctx.font = `600 ${isPortrait ? 16 : 18}px Geist, sans-serif`;
    const bw = ctx.measureText(badgeLabel).width + 28;
    const bh = isPortrait ? 34 : 36;
    ctx.fillStyle = "rgba(18,18,20,0.68)";
    ctx.fillRect(36, 36, bw, bh);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, bw, bh);
    ctx.fillStyle = "#ededeb";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeLabel, 50, 36 + bh / 2 + 1);

    // Top-right aspect label
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(237,237,235,0.72)";
    ctx.font = `500 ${isPortrait ? 15 : 17}px Geist, sans-serif`;
    ctx.fillText(isPortrait ? "9:16" : "16:9", w - 38, 36 + bh / 2 + 1);

    // Center frosted play button circle
    const playR = isPortrait ? 44 : 46;
    const playY = h * 0.44;
    ctx.beginPath();
    ctx.arc(w / 2, playY, playR, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(237,237,235,0.14)";
    ctx.fill();
    ctx.strokeStyle = "rgba(237,237,235,0.52)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Play triangle
    ctx.beginPath();
    ctx.moveTo(w / 2 - 10, playY - 15);
    ctx.lineTo(w / 2 + 16, playY);
    ctx.lineTo(w / 2 - 10, playY + 15);
    ctx.closePath();
    ctx.fillStyle = "#ededeb";
    ctx.fill();

    // Bottom editorial title
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ededeb";
    ctx.font = `italic 400 ${isPortrait ? 38 : 48}px Newsreader, Georgia, serif`;
    wrapCanvasText(ctx, slot.title, w / 2, h - (isPortrait ? 148 : 112), w - 92, isPortrait ? 44 : 54);

    ctx.fillStyle = "rgba(237,237,235,0.68)";
    ctx.font = `500 ${isPortrait ? 14 : 15}px Geist, sans-serif`;
    ctx.fillText("WATCH PREVIEW  ·  " + (slot.year || "2026"), w / 2, h - (isPortrait ? 52 : 44));
  } else {
    // Subtle but clearly visible upcoming thumbnail frame
    ctx.fillStyle = "rgba(237,237,235,0.38)";
    ctx.font = `500 ${isPortrait ? 18 : 20}px Geist, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(String(index + 1).padStart(2, "0"), 38, 36);

    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(138,138,136,0.45)";
    ctx.font = `400 ${isPortrait ? 15 : 17}px Geist, sans-serif`;
    ctx.fillText(isPortrait ? "9:16" : "16:9", w - 38, 38);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(237,237,235,0.38)";
    ctx.font = `italic 400 ${isPortrait ? 32 : 38}px Newsreader, Georgia, serif`;
    ctx.fillText(`Slot ${String(index + 1).padStart(2, "0")}`, w / 2, h / 2 - 10);
    ctx.fillStyle = "rgba(138,138,136,0.48)";
    ctx.font = `500 ${isPortrait ? 13 : 14}px Geist, sans-serif`;
    ctx.fillText("DROP THUMB / CLIP", w / 2, h / 2 + 28);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => ctx.fillText(line, x, startY + i * lineHeight));
}

function initGallery() {
  const container = document.getElementById("view-gallery");
  const canvas = document.getElementById("gallery-canvas");
  const hintEl = document.getElementById("gal-hint");
  const captionEl = document.getElementById("gal-caption");
  const cursorPill = document.getElementById("cursor-pill");
  const overviewEl = document.getElementById("gal-overview");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c0c0d);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 10.6);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const sphereGroup = new THREE.Group();
  scene.add(sphereGroup);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-9, -9);

  const slots = GALLERY_SLOTS.slice(0, 20);
  const count = slots.length;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const meshes = [];
  const tempVec = new THREE.Vector3();

  slots.forEach((slot, i) => {
    const isPortrait = slot.aspect === "9:16";
    const planeW = isPortrait ? 1.18 : 2.02;
    const planeH = isPortrait ? 2.08 : 1.14;

    const geo = new THREE.PlaneGeometry(planeW, planeH);
    const placeholderTex = createSlotPlaceholderTexture(slot, i);
    const mat = new THREE.MeshBasicMaterial({
      map: placeholderTex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geo, mat);

    // Fibonacci sphere distribution with slight depth variation
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const radius = 3.7 + ((i * 7) % 5) * 0.24;

    const basePos = new THREE.Vector3(
      Math.cos(theta) * r * radius,
      y * radius * 0.86,
      Math.sin(theta) * r * radius
    );

    mesh.position.copy(basePos);
    mesh.lookAt(basePos.clone().multiplyScalar(2));

    mesh.userData = {
      slot,
      index: i,
      basePos: basePos.clone(),
      baseQuat: mesh.quaternion.clone(),
      baseScale: 1,
      hasLocalVideo: false,
      isPortrait,
    };

    sphereGroup.add(mesh);
    meshes.push(mesh);

    // Loading priority:
    // 1) Local compressed MP4 loop (media/clips/slot-XX.mp4)
    // 2) Local thumbnail image (media/thumbs/slot-XX.jpg / .png / .webp)
    // 3) Drive thumbnail best-effort (may be blocked by CORS in WebGL)
    // 4) Rich styled thumbnail canvas card
    const tryDriveThumb = () => {
      if (!slot.driveId || slot.useDriveThumb === false) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const iTex = new THREE.Texture(img);
        iTex.colorSpace = THREE.SRGBColorSpace;
        iTex.minFilter = THREE.LinearFilter;
        iTex.magFilter = THREE.LinearFilter;
        iTex.needsUpdate = true;
        mat.map = iTex;
        mat.needsUpdate = true;
      };
      img.src = getDriveThumbUrl(slot.driveId);
    };

    const tryLocalThumb = () => {
      if (!slot.thumb) {
        tryDriveThumb();
        return;
      }
      const candidates = [slot.thumb];
      if (slot.thumb.endsWith(".jpg")) {
        candidates.push(slot.thumb.replace(/\.jpg$/, ".png"));
        candidates.push(slot.thumb.replace(/\.jpg$/, ".webp"));
      }
      (async () => {
        for (const url of candidates) {
          const exists = await checkLocalFileExists(url);
          if (exists) {
            const img = new Image();
            img.onload = () => {
              const iTex = new THREE.Texture(img);
              iTex.colorSpace = THREE.SRGBColorSpace;
              iTex.minFilter = THREE.LinearFilter;
              iTex.magFilter = THREE.LinearFilter;
              iTex.needsUpdate = true;
              mat.map = iTex;
              mat.needsUpdate = true;
            };
            img.src = url;
            return;
          }
        }
        tryDriveThumb();
      })();
    };

    if (slot.src) {
      checkLocalFileExists(slot.src).then((exists) => {
        if (!exists) {
          tryLocalThumb();
          return;
        }
        const video = document.createElement("video");
        video.src = slot.src;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.crossOrigin = "anonymous";
        video.preload = "auto";
        video.addEventListener("canplay", () => {
          const vTex = new THREE.VideoTexture(video);
          vTex.colorSpace = THREE.SRGBColorSpace;
          vTex.minFilter = THREE.LinearFilter;
          vTex.magFilter = THREE.LinearFilter;
          mat.map = vTex;
          mat.needsUpdate = true;
          mesh.userData.hasLocalVideo = true;
          video.play().catch(() => {});
        }, { once: true });
      });
    } else {
      tryLocalThumb();
    }
  });

  // Rotation & drag physics
  let rotX = 0.14;
  let rotY = 0;
  let velX = 0;
  let velY = prefersReducedMotion ? 0 : 0.0014;
  let isDragging = false;
  let dragMoved = 0;
  let prevX = 0;
  let prevY = 0;
  let hoveredMesh = null;
  let zoomedMesh = null;
  let overviewOpen = false;
  let isActive = true;
  let rafId = 0;

  function openOverview(mesh) {
    const slot = mesh.userData.slot;
    overviewOpen = true;
    document.getElementById("ov-title").textContent = slot.title;
    document.getElementById("ov-meta").textContent = `${slot.category}, ${slot.year}`;
    document.getElementById("ov-desc").textContent = slot.description;

    const tagsEl = document.getElementById("ov-tags");
    tagsEl.innerHTML = (slot.tags || []).map((t) => `<span class="gal-tag">${escapeHtml(t)}</span>`).join("");

    const playBtn = document.getElementById("ov-play");
    const canPlay = Boolean(slot.driveId || mesh.userData.hasLocalVideo);
    playBtn.hidden = !canPlay;
    playBtn.onclick = () => {
      openLightbox({
        title: slot.title,
        role: slot.category,
        year: slot.year,
        desc: slot.description,
        tools: (slot.tags || []).join(", "),
        src: mesh.userData.hasLocalVideo ? slot.src : null,
        driveId: slot.driveId || null,
      });
    };

    overviewEl.classList.add("is-open");
    hintEl.classList.add("is-hidden");
    captionEl.classList.remove("is-visible");
  }

  function closeZoom() {
    zoomedMesh = null;
    overviewOpen = false;
    overviewEl.classList.remove("is-open");
    hintEl.classList.remove("is-hidden");
  }

  document.getElementById("ov-close").addEventListener("click", closeZoom);

  function onPointerDown(e) {
    if (!isActive || e.target.closest(".gal-overview")) return;
    isDragging = true;
    dragMoved = 0;
    prevX = e.clientX;
    prevY = e.clientY;
    container.classList.add("is-dragging");
  }

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    cursorPill.style.left = `${e.clientX}px`;
    cursorPill.style.top = `${e.clientY}px`;

    if (isDragging && !zoomedMesh) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      dragMoved += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.0052;
      velX = dy * 0.0042;
      rotY += velY;
      rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
      prevX = e.clientX;
      prevY = e.clientY;
      if (dragMoved > 14) hintEl.classList.add("is-hidden");
    }
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    container.classList.remove("is-dragging");

    if (dragMoved > 6 || !isActive || e.target.closest(".gal-overview")) return;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      const hit = hits[0].object;
      if (zoomedMesh === hit) {
        if (!overviewOpen) {
          openOverview(hit);
        } else {
          closeZoom();
        }
      } else {
        zoomedMesh = hit;
        openOverview(hit);
      }
    } else if (zoomedMesh) {
      closeZoom();
    }
  }

  container.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener("resize", onResize);

  const zoomTargetWorld = new THREE.Vector3();
  const zoomTargetLocal = new THREE.Vector3();
  const camWorldQuat = new THREE.Quaternion();
  const groupInvQuat = new THREE.Quaternion();
  const groupInvMatrix = new THREE.Matrix4();
  const targetLocalQuat = new THREE.Quaternion();

  function animate() {
    rafId = requestAnimationFrame(animate);
    if (!isActive) return;

    if (!isDragging && !zoomedMesh) {
      const drift = prefersReducedMotion ? 0 : 0.0012;
      velY = THREE.MathUtils.lerp(velY, drift, 0.025);
      velX *= 0.94;
      rotY += velY;
      rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
    }

    sphereGroup.rotation.x = THREE.MathUtils.lerp(sphereGroup.rotation.x, rotX, 0.1);
    sphereGroup.rotation.y = THREE.MathUtils.lerp(sphereGroup.rotation.y, rotY, 0.1);
    sphereGroup.updateMatrixWorld();

    // Hover raycast
    if (!isDragging) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      hoveredMesh = hits.length > 0 ? hits[0].object : null;

      if (hoveredMesh && !overviewEl.matches(":hover")) {
        container.classList.add("has-hover");
        cursorPill.textContent = zoomedMesh === hoveredMesh ? "Close" : "Overview";
        cursorPill.classList.add("is-visible");
        if (!zoomedMesh) {
          captionEl.textContent = hoveredMesh.userData.slot.title;
          captionEl.classList.add("is-visible");
        }
      } else {
        container.classList.remove("has-hover");
        cursorPill.classList.remove("is-visible");
        captionEl.classList.remove("is-visible");
      }
    }

    // Update each plane's zoom/depth state
    groupInvQuat.copy(sphereGroup.quaternion).invert();
    groupInvMatrix.copy(sphereGroup.matrixWorld).invert();
    camera.getWorldQuaternion(camWorldQuat);

    for (const mesh of meshes) {
      const isZoomed = mesh === zoomedMesh;
      if (isZoomed) {
        const dist = mesh.userData.isPortrait ? 4.85 : 4.2;
        zoomTargetWorld.set(0, 0.42, camera.position.z - dist);
        zoomTargetLocal.copy(zoomTargetWorld).applyMatrix4(groupInvMatrix);
        targetLocalQuat.copy(groupInvQuat).multiply(camWorldQuat);

        mesh.position.lerp(zoomTargetLocal, 0.11);
        mesh.quaternion.slerp(targetLocalQuat, 0.11);
        const s = THREE.MathUtils.lerp(mesh.scale.x, 1.48, 0.11);
        mesh.scale.setScalar(s);
        mesh.material.opacity = THREE.MathUtils.lerp(mesh.material.opacity, 1, 0.12);
      } else {
        mesh.position.lerp(mesh.userData.basePos, 0.08);
        mesh.quaternion.slerp(mesh.userData.baseQuat, 0.08);
        const isHovered = mesh === hoveredMesh && !zoomedMesh;
        const targetScale = isHovered ? 1.07 : 1.0;
        const s = THREE.MathUtils.lerp(mesh.scale.x, targetScale, 0.12);
        mesh.scale.setScalar(s);

        mesh.getWorldPosition(tempVec);
        const depthNorm = THREE.MathUtils.clamp((tempVec.z + 4.4) / 8.8, 0, 1);
        const hasClip = Boolean(mesh.userData.slot.driveId || mesh.userData.hasLocalVideo);
        const minOp = hasClip ? 0.56 : 0.28;
        const maxOp = hasClip ? 1.0 : 0.72;
        const targetOpacity = zoomedMesh
          ? 0.14
          : isHovered
            ? 1.0
            : THREE.MathUtils.lerp(minOp, maxOp, depthNorm);
        mesh.material.opacity = THREE.MathUtils.lerp(mesh.material.opacity, targetOpacity, 0.1);
      }
    }

    renderer.render(scene, camera);
  }

  animate();

  return {
    setActive(active) {
      isActive = active;
      if (!active) {
        cursorPill.classList.remove("is-visible");
        captionEl.classList.remove("is-visible");
      }
    },
    closeZoom,
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    },
  };
}

/* ============================================================================
   View 2 — Projects / Index
   ============================================================================ */

function initProjects() {
  const grid = document.getElementById("projects-grid");
  const cursorCircle = document.getElementById("cursor-circle");

  window.addEventListener("pointermove", (e) => {
    cursorCircle.style.left = `${e.clientX}px`;
    cursorCircle.style.top = `${e.clientY}px`;
  });

  PROJECTS.items.forEach((item) => {
    if (item.type === "details") {
      const card = document.createElement("article");
      card.className = "proj-card proj-card--details";
      card.innerHTML = `
        <div class="proj-details-panel">
          <div class="proj-details-top">
            <span class="proj-badge proj-details-badge">${escapeHtml(item.badge)}</span>
            <span class="proj-details-availability">${escapeHtml(item.status || "Available")}</span>
          </div>
          <div class="proj-details-main">
            <h2 class="proj-details-bigtitle">${item.bigTitleHtml}</h2>
            <p class="proj-details-tagline">${escapeHtml(item.tagline)}</p>
          </div>
          <div class="proj-details-links">
            <a class="proj-detail-link" href="mailto:${escapeHtml(SITE.email)}">${escapeHtml(SITE.email)} →</a>
            <a class="proj-detail-link" href="${escapeHtml(SITE.instagramUrl)}" target="_blank" rel="noreferrer">${escapeHtml(SITE.instagramHandle)} →</a>
            <a class="proj-detail-link" href="#about" data-route="about">About &amp; Studio →</a>
          </div>
        </div>
        <div class="proj-info">
          <div class="proj-title">${escapeHtml(item.title)}</div>
          <div class="proj-role">${escapeHtml(item.role)} · ${escapeHtml(item.year)}</div>
          <div class="proj-tools">${escapeHtml(item.tools)}</div>
        </div>
      `;
      card.querySelectorAll("[data-route]").forEach((link) => {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          switchRoute(link.dataset.route);
        });
      });
      grid.appendChild(card);
      return;
    }

    const card = document.createElement("button");
    card.type = "button";
    card.className = "proj-card";
    card.innerHTML = `
      <div class="proj-media">
        <span class="proj-badge">${escapeHtml(item.badge)}</span>
        <div class="proj-media-fallback">
          <div class="proj-media-fallback-title">${escapeHtml(item.fallbackTitle || item.title)}</div>
          <div class="proj-media-fallback-sub">${escapeHtml(item.driveId ? "Click to play preview" : "Drop MP4 to preview")}</div>
        </div>
      </div>
      <div class="proj-info">
        <div class="proj-title">${escapeHtml(item.title)}</div>
        <div class="proj-role">${escapeHtml(item.role)} · ${escapeHtml(item.year)}</div>
        <div class="proj-tools">${escapeHtml(item.tools)}</div>
      </div>
    `;

    const mediaEl = card.querySelector(".proj-media");
    let hasLocal = false;

    const appendProjectThumbOrDrive = () => {
      const tryDrive = () => {
        if (!item.driveId) return;
        const img = document.createElement("img");
        img.src = getDriveThumbUrl(item.driveId);
        img.alt = item.title;
        img.loading = "lazy";
        img.onerror = () => img.remove();
        mediaEl.appendChild(img);
      };
      if (!item.thumb) {
        tryDrive();
        return;
      }
      const candidates = [item.thumb];
      if (item.thumb.endsWith(".jpg")) {
        candidates.push(item.thumb.replace(/\.jpg$/, ".png"));
        candidates.push(item.thumb.replace(/\.jpg$/, ".webp"));
      }
      (async () => {
        for (const url of candidates) {
          if (await checkLocalFileExists(url)) {
            const img = document.createElement("img");
            img.src = url;
            img.alt = item.title;
            img.loading = "lazy";
            mediaEl.appendChild(img);
            return;
          }
        }
        tryDrive();
      })();
    };

    if (item.src) {
      checkLocalFileExists(item.src).then((exists) => {
        if (!exists) {
          appendProjectThumbOrDrive();
          return;
        }
        hasLocal = true;
        const video = document.createElement("video");
        video.src = item.src;
        video.muted = true;
        video.loop = true;
        video.autoplay = true;
        video.playsInline = true;
        mediaEl.appendChild(video);
        video.play().catch(() => {});
      });
    } else {
      appendProjectThumbOrDrive();
    }

    card.addEventListener("pointerenter", () => {
      if (activeRoute === "projects") cursorCircle.classList.add("is-visible");
    });
    card.addEventListener("pointerleave", () => {
      cursorCircle.classList.remove("is-visible");
    });
    card.addEventListener("click", () => {
      cursorCircle.classList.remove("is-visible");
      openLightbox({
        title: item.title,
        role: item.role,
        year: item.year,
        desc: item.description,
        tools: item.tools,
        src: hasLocal ? item.src : null,
        driveId: item.driveId || null,
      });
    });

    grid.appendChild(card);
  });
}

/* ============================================================================
   View 3 — About / Studio (3D Dark-Chrome Mascot + Infinite 360° Orbit)
   ============================================================================ */

function createStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x09090b);

  // Softbox studio light panels for authentic dark-chrome specular reflections
  const panels = [
    { pos: [0, 6, 4], rot: [Math.PI / 3, 0, 0], size: [8, 4], color: 0xffffff, intensity: 1.0 },
    { pos: [-7, 2, 3], rot: [0, Math.PI / 2.2, 0], size: [5, 7], color: 0xf4f4f6, intensity: 0.9 },
    { pos: [7, 1, 2], rot: [0, -Math.PI / 2.2, 0], size: [4, 6], color: 0xe6e6ec, intensity: 0.75 },
    { pos: [0, -5, 4], rot: [-Math.PI / 3, 0, 0], size: [10, 3], color: 0x6f6f76, intensity: 0.5 },
    { pos: [0, 4, -7], rot: [0, 0, 0], size: [10, 5], color: 0xd0d0d6, intensity: 0.7 },
  ];

  panels.forEach((p) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(p.color).multiplyScalar(p.intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.size[0], p.size[1]), mat);
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
  });

  const target = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();
  return target.texture;
}

function initAbout() {
  const view = document.getElementById("view-about");
  const canvas = document.getElementById("about-canvas");
  const track = document.getElementById("about-track");
  const hintEl = document.getElementById("about-hint");

  // Build Hero + 10 Numbered Milestones inside orbiting track
  const items = [];

  const heroEl = document.createElement("div");
  heroEl.className = "about-hero";
  heroEl.innerHTML = `
    <h1 class="about-hero-headline">${ABOUT.heroHeadlineHtml}</h1>
    <p class="about-hero-sub">${escapeHtml(ABOUT.heroSubtitle)}</p>
  `;
  track.appendChild(heroEl);
  items.push({ el: heroEl, offset: 0, isHero: true });

  const spacing = 560;
  const totalWidth = Math.max(window.innerWidth, 1280) + ABOUT.milestones.length * spacing + 320;

  ABOUT.milestones.forEach((m, i) => {
    const el = document.createElement("article");
    el.className = `about-milestone ${i % 2 === 0 ? "about-milestone--top" : "about-milestone--bottom"}`;

    let linksHtml = "";
    if (m.links && m.links.length) {
      linksHtml = `<div class="about-contact-links">${m.links.map((lk) => {
        if (lk.route) {
          return `<a class="about-contact-link" href="#${lk.route}" data-route="${lk.route}">${escapeHtml(lk.label)} →</a>`;
        }
        const attrs = lk.external ? `target="_blank" rel="noreferrer"` : "";
        return `<a class="about-contact-link" href="${escapeHtml(lk.href)}" ${attrs}>${escapeHtml(lk.label)} →</a>`;
      }).join("")}</div>`;
    }

    el.innerHTML = `
      <div class="about-m-label">${escapeHtml(m.label)}</div>
      <p class="about-m-copy ${m.italic ? "is-italic" : ""}">${escapeHtml(m.copy)}</p>
      ${linksHtml}
    `;

    el.querySelectorAll("[data-route]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        switchRoute(a.dataset.route);
      });
    });

    track.appendChild(el);
    items.push({
      el,
      offset: Math.max(window.innerWidth * 0.62, 720) + i * spacing,
      isHero: false,
    });
  });

  // Three.js glossy dark-chrome robot/mascot head
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.1, 7.2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene.environment = createStudioEnvMap(renderer);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3, 5, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdcdcff, 1.1);
  rimLight.position.set(-4, 2, -4);
  scene.add(rimLight);

  const mascot = new THREE.Group();
  scene.add(mascot);

  const darkChrome = new THREE.MeshPhysicalMaterial({
    color: 0x0b0b0e,
    metalness: 0.96,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.85,
  });

  const brightChrome = new THREE.MeshStandardMaterial({
    color: 0xcfcfd4,
    metalness: 0.98,
    roughness: 0.14,
    envMapIntensity: 1.6,
  });

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Head sphere
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.92, 64, 64), darkChrome);
  head.scale.set(1.02, 0.96, 1.0);
  mascot.add(head);

  // Subtle pill eyes on front curve
  const eyeGeo = new THREE.CapsuleGeometry(0.068, 0.19, 12, 24);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.22, -0.05, 0.87);
  leftEye.rotation.y = -0.22;
  leftEye.rotation.x = 0.04;
  mascot.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.24, -0.05, 0.86);
  rightEye.rotation.y = 0.22;
  rightEye.rotation.x = 0.04;
  mascot.add(rightEye);

  // Ear ports (left & right)
  [-1, 1].forEach((side) => {
    const earGroup = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.052, 24, 48), brightChrome);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.5, metalness: 0.4 }));
    cap.position.z = -0.01;
    earGroup.add(ring, cap);
    earGroup.position.set(side * 0.9, -0.04, 0);
    earGroup.rotation.y = side * (Math.PI / 2);
    mascot.add(earGroup);
  });

  // Top antenna
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.34, 16), brightChrome);
  stem.position.set(0, 1.02, 0);
  mascot.add(stem);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.068, 24, 24), brightChrome);
  tip.position.set(0, 1.22, 0);
  mascot.add(tip);

  // Floating tilted chrome ring base
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.044, 24, 64), brightChrome);
  haloRing.rotation.x = Math.PI / 2.2;
  haloRing.position.set(0, -1.24, 0);
  mascot.add(haloRing);

  // Infinite 360° scroll orbit state
  let scrollTarget = 0;
  let scrollCurrent = 0;
  let isDragging = false;
  let prevX = 0;
  let mouseX = 0;
  let mouseY = 0;
  let isActive = false;
  let rafId = 0;

  function wrapOffset(x, span) {
    return ((x + span * 0.5) % span + span) % span - span * 0.5;
  }

  function onWheel(e) {
    if (!isActive) return;
    e.preventDefault();
    scrollTarget += (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * 0.85;
    hintEl.classList.add("is-hidden");
  }

  function onPointerDown(e) {
    if (!isActive || e.target.closest("a")) return;
    isDragging = true;
    prevX = e.clientX;
    view.classList.add("is-dragging");
  }

  function onPointerMove(e) {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    if (!isDragging || !isActive) return;
    const dx = e.clientX - prevX;
    scrollTarget -= dx * 1.45;
    prevX = e.clientX;
    hintEl.classList.add("is-hidden");
  }

  function onPointerUp() {
    isDragging = false;
    view.classList.remove("is-dragging");
  }

  view.addEventListener("wheel", onWheel, { passive: false });
  view.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener("resize", onResize);

  const clock = new THREE.Clock();

  function animate() {
    rafId = requestAnimationFrame(animate);
    if (!isActive) return;

    const elapsed = clock.getElapsedTime();
    scrollCurrent = THREE.MathUtils.lerp(scrollCurrent, scrollTarget, 0.085);

    const vw = window.innerWidth;

    // Position Hero & Milestones in seamless infinite loop
    items.forEach((item) => {
      const wrapped = wrapOffset(item.offset - scrollCurrent, totalWidth);
      if (item.isHero) {
        const distNorm = Math.min(1, Math.abs(wrapped) / (vw * 0.72));
        item.el.style.transform = `translate3d(${wrapped}px, -52%, 0)`;
        item.el.style.opacity = String(1 - distNorm * 0.92);
      } else {
        const screenX = wrapped + vw * 0.5 - Math.min(410, vw * 0.36) * 0.5;
        const distNorm = Math.min(1, Math.abs(wrapped) / (vw * 0.85));
        item.el.style.transform = `translate3d(${screenX}px, 0, 0)`;
        item.el.style.opacity = String(Math.max(0, 1 - Math.pow(distNorm, 2.2)));
      }
    });

    // Mascot smoothly fades/scales in once scrolling past the opening hero
    const heroWrapped = wrapOffset(-scrollCurrent, totalWidth);
    const mascotVis = THREE.MathUtils.clamp(Math.abs(heroWrapped) / (vw * 0.42), 0, 1);

    const targetScale = THREE.MathUtils.lerp(0.01, 1.0, mascotVis);
    mascot.scale.setScalar(THREE.MathUtils.lerp(mascot.scale.x, targetScale, 0.1));
    mascot.visible = mascot.scale.x > 0.03;

    const bob = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.08;
    mascot.position.y = bob + 0.06;

    const spin = -scrollCurrent * 0.0012;
    mascot.rotation.y = THREE.MathUtils.lerp(mascot.rotation.y, mouseX * 0.42 + Math.sin(spin) * 0.55 - 0.3, 0.06);
    mascot.rotation.x = THREE.MathUtils.lerp(mascot.rotation.x, mouseY * 0.22 + 0.12, 0.06);
    haloRing.position.y = -1.24 - bob * 0.5;
    haloRing.rotation.z = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.08;

    renderer.render(scene, camera);
  }

  animate();

  return {
    setActive(active) {
      isActive = active;
      if (active) {
        scrollTarget = 0;
        scrollCurrent = 0;
        hintEl.classList.remove("is-hidden");
      }
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    },
  };
}

/* ============================================================================
   Boot
   ============================================================================ */

hydrateStaticChrome();
initDock();
galleryAPI = initGallery();
initProjects();
aboutAPI = initAbout();

switchRoute(getRouteFromHash(), false);
runPreloader();
