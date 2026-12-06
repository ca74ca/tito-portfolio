/* 2030 cockpit carousel */
(function () {
  const root = document.getElementById("cockpit");
  if (!root) return;

  const SLIDES = [
    {
      id: "ai-intro-video-1",
      title: "AI Intro Video 1",
      category: "AI VIDEO",
      tools: "Kling, Adobe After Effects, Luma AI, Adobe Creative Suite",
      href: "#ai-intro-video-1",
      video: "media/ai-intro-video-1.mp4",
      poster: "media/ai-intro-video-1.jpg",
      loop: "media/loops/ai-intro-video-1.mp4"
    },
    {
      id: "firefly-lego-sphere",
      title: "Firefly LEGO Sphere",
      category: "AI VIDEO",
      tools: "Kling, Adobe After Effects, Luma AI, Adobe Creative Suite",
      href: "#firefly-lego-sphere",
      video: "media/firefly-lego-sphere.mp4",
      poster: "media/firefly-lego-sphere.jpg",
      loop: "media/loops/firefly-lego-sphere.mp4"
    },
    {
      id: "varacis-sequence-03",
      title: "VARACIS — Sequence 03",
      category: "3D",
      tools: "Kling, Adobe After Effects, Luma AI, Adobe Creative Suite",
      href: "#varacis-sequence-03",
      video: "media/varacis-sequence-03.mp4",
      poster: "media/varacis-sequence-03.jpg",
      loop: "media/loops/varacis-sequence-03.mp4"
    },
    {
      id: "varacis-character-short",
      title: "VARACIS — Character Short",
      category: "3D",
      tools: "Kling, Adobe After Effects, Luma AI, Adobe Creative Suite",
      href: "#varacis-character-short",
      video: "media/varacis-short-4.mp4",
      poster: "media/varacis-short-4.jpg",
      loop: "media/loops/varacis-short-4.mp4"
    },
    {
      id: "outage-warning-sequence",
      title: "Outage & Warning Sequence",
      category: "CLIENT",
      tools: "Kling, Adobe After Effects, Luma AI, Adobe Creative Suite",
      href: "#outage-warning-sequence",
      video: "media/outage-sequence.mp4",
      poster: "media/outage-sequence.jpg",
      loop: "media/loops/outage-sequence.mp4"
    },
    {
      id: "nao-website-intro",
      title: "NAO Website Intro",
      category: "AI VIDEO",
      tools: "Kling, Adobe After Effects, Luma AI, Adobe Creative Suite",
      href: "#nao-website-intro",
      video: "media/nao-website-intro.mp4",
      poster: "media/nao-website-intro.jpg",
      loop: "media/loops/nao-website-intro.mp4"
    },
    {
      id: "delta-zone-intro-2",
      title: "Delta Zone Intro 2",
      category: "BRAND",
      tools: "Kling, Adobe After Effects, Luma AI, Adobe Creative Suite",
      href: "#delta-zone-intro-2",
      video: "media/delta-zone-intro-2.mp4",
      poster: "media/delta-zone-intro-2.jpg",
      loop: "media/loops/delta-zone-intro-2.mp4"
    }
  ];

  const TOTAL = SLIDES.length;
  const FALLBACK_PAD = 2000; // ms past the clip's duration if 'ended' never fires
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mqMobile = window.matchMedia("(max-width: 800px)");

  const glass = root.querySelector(".cockpit-glass");
  const video = root.querySelector(".cockpit-glass video");
  const gaugeIndex = root.querySelector("[data-gauge-index]");
  const gaugeTotal = root.querySelector("[data-gauge-total]");
  const pauseBtn = root.querySelector(".hud-pause");
  const tileRows = Array.from(root.querySelectorAll(".detect-row"));
  const dashPanels = Array.from(root.querySelectorAll(".dash-panel"));

  let current = 0;
  let timer = null;
  let paused = false;
  let transitioning = false;

  const pad = (n) => String(n).padStart(2, "0");
  const isMobile = () => mqMobile.matches;
  const useLoops = () => !prefersReduced && !isMobile();

  function nextIndices(from) {
    return [1, 2, 3].map((d) => (from + d) % TOTAL);
  }

  function chartPoints(seed) {
    // Stable decorative trace per slide
    const pts = [];
    let y = 16;
    for (let i = 0; i < 14; i++) {
      const wave = Math.sin((i + seed * 1.7) * 0.85) * 7;
      const bump = ((seed * 13 + i * 7) % 11) - 5;
      y = Math.max(4, Math.min(28, y + wave * 0.35 + bump * 0.4));
      pts.push(`${4 + i * 8},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }

  function renderDash(slide, index) {
    dashPanels.forEach((panel) => {
      const title = panel.querySelector(".dash-title");
      const sub = panel.querySelector(".dash-sub");
      const link = panel.querySelector(".dash-view");
      const poly = panel.querySelector(".dash-chart polyline");
      if (title) title.textContent = slide.title;
      if (sub) sub.textContent = `${pad(index + 1)}  ${slide.category}  ·  ${slide.tools}`;
      if (link) {
        link.setAttribute("href", slide.href);
        link.setAttribute("aria-label", `View project: ${slide.title}`);
      }
      if (poly) poly.setAttribute("points", chartPoints(index + 1));
    });
  }

  function renderTiles() {
    const idxs = nextIndices(current);
    tileRows.forEach((row) => {
      const buttons = Array.from(row.querySelectorAll(".detect-tile"));
      buttons.forEach((btn, i) => {
        const idx = idxs[i];
        const slide = SLIDES[idx];
        if (!slide) return;
        btn.dataset.index = String(idx);
        btn.setAttribute("aria-label", `Lock on to ${pad(idx + 1)} ${slide.category}: ${slide.title}`);
        const label = btn.querySelector(".detect-label");
        if (label) label.textContent = `${pad(idx + 1)} ${slide.category}`;
        const img = btn.querySelector("img");
        if (img) {
          img.src = slide.poster;
          img.alt = "";
        }
        const loopVid = btn.querySelector("video");
        if (loopVid) {
          if (useLoops()) {
            if (loopVid.getAttribute("src") !== slide.loop) {
              loopVid.src = slide.loop;
            }
            loopVid.muted = true;
            loopVid.loop = true;
            loopVid.playsInline = true;
            loopVid.play().catch(() => {});
          } else {
            loopVid.removeAttribute("src");
            loopVid.load();
          }
        }
      });
    });
  }

  function updateGauge(index) {
    if (gaugeIndex) gaugeIndex.textContent = pad(index + 1);
    if (gaugeTotal) gaugeTotal.textContent = "/" + pad(TOTAL);
  }

  const flash = root.querySelector(".glass-flash");
  const canHover = window.matchMedia("(hover: hover)").matches;
  let hoverHold = false;     // pointer over the windshield, or keyboard focus inside the cockpit
  let pendingAdvance = false; // clip ended while held/paused
  let booted = false;        // boot intro finished (or skipped)

  const held = () => paused || hoverHold || !booted;

  function clearFallback() {
    if (timer) window.clearTimeout(timer);
    timer = null;
  }

  function armFallback() {
    clearFallback();
    const d = video.duration;
    if (!Number.isFinite(d) || d <= 0) return;
    const remaining = Math.max(0, d - video.currentTime) * 1000 + FALLBACK_PAD;
    timer = window.setTimeout(() => {
      timer = null;
      if (!held()) advance();
    }, remaining);
  }

  function seekToZero(cb) {
    const finish = () => { if (cb) cb(); };
    const needsSeek = !Number.isFinite(video.currentTime) || video.currentTime > 0.04 || video.seeking;
    try {
      if (needsSeek) {
        const onSeeked = () => { video.removeEventListener("seeked", onSeeked); finish(); };
        video.addEventListener("seeked", onSeeked);
        video.currentTime = 0;
        window.setTimeout(() => { video.removeEventListener("seeked", onSeeked); finish(); }, 600);
        return;
      }
      video.currentTime = 0;
    } catch (e) {}
    finish();
  }

  function startFromZero() {
    // First frame must already be on the glass (flash finished). Then play from 0.
    seekToZero(() => {
      if (prefersReduced || held()) return;
      video.play().catch(() => {});
    });
  }

  function whenFirstFrame(cb) {
    // Don't trust a stale readyState from the previous clip after src changes.
    const src = video.getAttribute("src");
    const ready = () =>
      video.getAttribute("src") === src &&
      video.readyState >= 2 &&
      !video.seeking &&
      Number.isFinite(video.currentTime);
    if (ready()) { cb(); return; }
    let done = false;
    const go = () => { if (!done) { done = true; cb(); } };
    const onReady = () => { if (ready()) go(); };
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("seeked", onReady);
    window.setTimeout(() => { video.removeEventListener("loadeddata", onReady); video.removeEventListener("seeked", onReady); go(); }, 2500);
  }

  function loadSlide(index) {
    const slide = SLIDES[index];
    current = index;
    clearFallback();
    pendingAdvance = false;
    video.pause();
    video.loop = false;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.removeAttribute("poster"); // show the clip's own first frame, never a mid-clip still
    if (video.getAttribute("src") !== slide.video) {
      video.src = slide.video;
      try { video.load(); } catch (e) {}
    }
    try { video.currentTime = 0; } catch (e) {}
    updateGauge(index);
    renderDash(slide, index);
    renderTiles();
    root.dataset.slide = slide.id;
  }

  function showSlide(index, { fromTile = null } = {}) {
    if (transitioning) return;
    index = (index + TOTAL) % TOTAL;
    if (fromTile) fromTile.classList.add("is-locking");

    if (prefersReduced || !glass) {
      loadSlide(index);
      whenFirstFrame(startFromZero);
      if (fromTile) window.setTimeout(() => fromTile.classList.remove("is-locking"), 400);
      return;
    }

    transitioning = true;
    glass.classList.add("is-glitching");
    if (flash) {
      try { flash.currentTime = 0; } catch (e) {}
      flash.play().catch(() => {});
      glass.classList.add("is-flashing");
    }
    // Swap under the flash, then reveal and only then start the clip at 0.
    window.setTimeout(() => {
      loadSlide(index);
      whenFirstFrame(() => {
        glass.classList.remove("is-glitching");
        glass.classList.remove("is-flashing");
        window.setTimeout(() => {
          transitioning = false;
          if (fromTile) fromTile.classList.remove("is-locking");
          startFromZero();
        }, 220); // matches the .glass-flash fade-out
      });
    }, 180);
  }

  function advance() {
    showSlide(current + 1);
  }

  video.addEventListener("playing", armFallback);
  video.addEventListener("pause", clearFallback);
  video.addEventListener("ended", () => {
    clearFallback();
    if (transitioning) return;
    if (held()) { pendingAdvance = true; return; }
    advance();
  });

  function resumeIfFree() {
    if (held() || transitioning) return;
    if (pendingAdvance || video.ended) { pendingAdvance = false; advance(); return; }
    video.play().catch(() => {});
  }

  function setPaused(next) {
    paused = next;
    if (pauseBtn) {
      pauseBtn.textContent = paused ? "Play" : "Pause";
      pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      pauseBtn.setAttribute("aria-label", paused ? "Play the windshield video" : "Pause the windshield video");
    }
    if (paused) video.pause();
    else resumeIfFree();
  }

  // Tiles: an explicit pick always plays
  tileRows.forEach((row) => {
    row.addEventListener("click", (e) => {
      const btn = e.target.closest(".detect-tile");
      if (!btn) return;
      const idx = Number(btn.dataset.index);
      if (!Number.isFinite(idx)) return;
      if (paused) setPaused(false);
      hoverHold = false;
      showSlide(idx, { fromTile: btn });
    });
  });

  if (pauseBtn) pauseBtn.addEventListener("click", () => setPaused(!paused));

  // Hovering the windshield video (mouse only) or keyboard focus in the cockpit pauses the clip itself
  if (glass && canHover) {
    glass.addEventListener("mouseenter", () => { hoverHold = true; video.pause(); });
    glass.addEventListener("mouseleave", () => { hoverHold = false; resumeIfFree(); });
  }
  root.addEventListener("focusin", (e) => {
    const t = e.target;
    let kb = false;
    try { kb = t.matches(":focus-visible"); } catch (err) {}
    if (!kb || t.closest(".detect-tile") || t === pauseBtn) return;
    hoverHold = true; video.pause();
  });
  root.addEventListener("focusout", (e) => {
    if (!hoverHold) return;
    if (!root.contains(e.relatedTarget)) { hoverHold = false; resumeIfFree(); }
  });

  document.addEventListener("keydown", (e) => {
    if (!booted) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    e.preventDefault();
    if (paused) setPaused(false);
    showSlide(current + (e.key === "ArrowRight" ? 1 : -1));
  });

  mqMobile.addEventListener("change", () => renderTiles());

  // Boot: slide 01 is preloaded (preload=auto) while the intro runs; it starts at 0 after.
  loadSlide(0);
  if (prefersReduced) setPaused(true);

  function onBooted() {
    if (booted) return;
    booted = true;
    whenFirstFrame(startFromZero);
  }
  if (window.__bootDone) window.__bootDone.then(onBooted);
  else onBooted();

  // Test hook for verification recordings
  window.__cockpit = { get current() { return current; }, video };
})();
