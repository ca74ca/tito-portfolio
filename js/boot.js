/* System-boot intro: plays the HUD ring clip once per session, flashes on the flare, fades into the cockpit. */
(function () {
  const html = document.documentElement;
  const boot = document.getElementById("boot");
  let resolveDone;
  window.__bootDone = new Promise((r) => (resolveDone = r));

  if (!boot || !html.classList.contains("boot-on")) { resolveDone(); return; }

  const video = boot.querySelector("video");
  const skip = boot.querySelector(".boot-skip");
  const FLASH_AT = 2.75;   // seconds into boot-hud.mp4, where the centre flare blooms
  const HARD_CAP = 3500;   // ms, total intro budget
  let finished = false;
  let flashed = false;

  try { sessionStorage.setItem("tn-boot-seen", "1"); } catch (e) {}

  function finish(fast) {
    if (finished) return;
    finished = true;
    resolveDone(); // let the hero start playing from frame 0 underneath the fade
    boot.classList.add(fast ? "is-leaving-fast" : "is-leaving");
    window.setTimeout(() => {
      html.classList.remove("boot-on");
      boot.remove();
    }, fast ? 220 : 420);
    window.removeEventListener("keydown", onKey, true);
  }

  function doFlash() {
    if (flashed) return;
    flashed = true;
    boot.classList.add("is-flash");
    window.setTimeout(() => finish(false), 160);
  }

  function onKey() { finish(true); }

  video.addEventListener("timeupdate", () => { if (video.currentTime >= FLASH_AT) doFlash(); });
  video.addEventListener("ended", doFlash);
  video.addEventListener("error", () => finish(true));
  boot.addEventListener("click", () => finish(true));
  boot.addEventListener("touchstart", () => finish(true), { passive: true });
  window.addEventListener("keydown", onKey, true);
  if (skip) skip.addEventListener("click", (e) => { e.stopPropagation(); finish(true); });

  const p = video.play();
  if (p && p.catch) p.catch(() => finish(true)); // autoplay refused: go straight to the cockpit
  window.setTimeout(doFlash, HARD_CAP - 500);
  window.setTimeout(() => finish(true), HARD_CAP);
})();
