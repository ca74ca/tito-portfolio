/* Enhances the static page: nav, video playback, optional data refresh. */
(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav?.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        header.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function setupVideo(root) {
    const video = root.querySelector("video");
    if (!video) return;
    const pauseBtn = root.querySelector('[data-action="pause"]');
    const soundBtn = root.querySelector('[data-action="unmute"]');
    const fullSrc = video.getAttribute("data-full");

    const setPausedLabel = () => {
      if (pauseBtn) pauseBtn.textContent = video.paused ? "Play" : "Pause";
    };

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        if (video.paused) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
        setPausedLabel();
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        const useFull = soundBtn.hasAttribute("data-full") && fullSrc;
        if (useFull && !video.dataset.fullLoaded) {
          video.loop = false;
          video.src = fullSrc;
          video.dataset.fullLoaded = "true";
          video.addEventListener(
            "loadedmetadata",
            () => {
              try { video.currentTime = 0; } catch (e) {}
              video.muted = false;
              video.play().catch(() => {});
              soundBtn.textContent = "Mute";
              setPausedLabel();
            },
            { once: true }
          );
          return;
        }
        video.muted = !video.muted;
        if (!video.muted && video.paused) video.play().catch(() => {});
        soundBtn.textContent = video.muted ? (useFull ? "Sound / full film" : "Sound") : "Mute";
        setPausedLabel();
      });
    }

    video.addEventListener("play", setPausedLabel);
    video.addEventListener("pause", setPausedLabel);
    setPausedLabel();

    return video;
  }

  const frames = Array.from(document.querySelectorAll("[data-video-root]"));
  const videos = frames.map(setupVideo).filter(Boolean);

  if (!prefersReduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target.querySelector("video");
          if (!video) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.4) {
            if (video.muted) video.play().catch(() => {});
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { threshold: [0, 0.4, 0.75] }
    );
    frames.forEach((f) => io.observe(f));
  } else if (prefersReduced) {
    videos.forEach((v) => {
      v.removeAttribute("autoplay");
      v.pause();
    });
  }

})();
