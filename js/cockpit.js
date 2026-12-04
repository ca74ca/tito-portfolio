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
  const INTERVAL = 8000;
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

  function showSlide(index, { glitch = true, fromTile = null } = {}) {
    if (transitioning) return;
    index = (index + TOTAL) % TOTAL;
    if (index === current && video.getAttribute("src") === SLIDES[index].video) {
      return;
    }
    const slide = SLIDES[index];
    const apply = () => {
      current = index;
      video.poster = slide.poster;
      video.src = slide.video;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      if (!prefersReduced) {
        const play = () => video.play().catch(() => {});
        if (video.readyState >= 2) play();
        else video.addEventListener("loadeddata", play, { once: true });
      } else {
        video.pause();
      }
      updateGauge(index);
      renderDash(slide, index);
      renderTiles();
      root.dataset.slide = slide.id;
    };

    if (fromTile) fromTile.classList.add("is-locking");

    if (glitch && !prefersReduced && glass) {
      transitioning = true;
      glass.classList.add("is-glitching");
      window.setTimeout(() => {
        apply();
        window.setTimeout(() => {
          glass.classList.remove("is-glitching");
          if (fromTile) fromTile.classList.remove("is-locking");
          transitioning = false;
        }, 280);
      }, 140);
    } else {
      apply();
      if (fromTile) {
        window.setTimeout(() => fromTile.classList.remove("is-locking"), 400);
      }
    }
  }

  function armTimer() {
    if (timer) window.clearTimeout(timer);
    timer = null;
    if (paused || prefersReduced) return;
    timer = window.setTimeout(() => {
      showSlide(current + 1);
      armTimer();
    }, INTERVAL);
  }

  function setPaused(next) {
    paused = next;
    if (pauseBtn) {
      pauseBtn.textContent = paused ? "Play" : "Pause";
      pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      pauseBtn.setAttribute("aria-label", paused ? "Play auto-advance" : "Pause auto-advance");
    }
    if (paused) {
      if (timer) window.clearTimeout(timer);
      timer = null;
    } else {
      armTimer();
    }
  }

  // Tiles
  tileRows.forEach((row) => {
    row.addEventListener("click", (e) => {
      const btn = e.target.closest(".detect-tile");
      if (!btn) return;
      const idx = Number(btn.dataset.index);
      if (Number.isFinite(idx)) {
        showSlide(idx, { fromTile: btn });
        armTimer();
      }
    });
  });

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => setPaused(!paused));
  }

  // Pause auto-advance on hover/focus of the cockpit
  const hoverPause = () => { if (!paused) { if (timer) window.clearTimeout(timer); timer = null; } };
  const hoverResume = () => { if (!paused) armTimer(); };
  root.addEventListener("mouseenter", hoverPause);
  root.addEventListener("mouseleave", hoverResume);
  root.addEventListener("focusin", hoverPause);
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) hoverResume();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    e.preventDefault();
    showSlide(current + (e.key === "ArrowRight" ? 1 : -1));
    armTimer();
  });

  mqMobile.addEventListener("change", () => renderTiles());

  // Boot: first slide already has src in HTML; sync HUD and tiles
  current = 0;
  updateGauge(0);
  renderDash(SLIDES[0], 0);
  renderTiles();
  if (prefersReduced) {
    video.pause();
    setPaused(true);
  } else {
    video.play().catch(() => {});
    armTimer();
  }
})();
