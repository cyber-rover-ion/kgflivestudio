const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const devices = new Map();
let sceneModule;

// Navigation and controls work even when the optional CDN libraries are unavailable.
const menu = document.querySelector(".menu-button");
const nav = document.querySelector("#nav");
function closeMenu() {
  menu?.setAttribute("aria-expanded", "false");
  nav?.classList.remove("open");
}
menu?.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
});
nav?.addEventListener("click", event => { if (event.target.closest("a")) closeMenu(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
document.addEventListener("click", event => {
  if (!event.target.closest(".site-header")) closeMenu();
});

function loadScript(url, globalName) {
  if (window[globalName]) return Promise.resolve(true);
  return new Promise(resolve => {
    const script = document.createElement("script");
    const timer = setTimeout(() => { script.remove(); resolve(false); }, 8000);
    script.src = url; script.async = true;
    script.onload = () => { clearTimeout(timer); resolve(Boolean(window[globalName])); };
    script.onerror = () => { clearTimeout(timer); script.remove(); resolve(false); };
    document.head.append(script);
  });
}

function fallbackMode(state) {
  const screen = state.element.querySelector(".device-screen");
  if (!screen) return;
  if (state.mode === "stream") { screen.innerHTML = state.original; return; }
  const audio = state.mode === "audio";
  const rows = audio ? ["Microphone · On", "Game audio · On", "Volume control"]
    : ["Viewer A · Pinned", "Viewer B · Unread", "Live chat"];
  screen.innerHTML = state.brand + "<small>INTERFACE CONCEPT</small><strong>" +
    (audio ? "Audio mixer" : "Live chat") + "</strong>" +
    rows.map(row => '<div class="screen-setting"><small>' + row + "</small></div>").join("");
}

for (const element of document.querySelectorAll("[data-device]")) {
  const screen = element.querySelector(".device-screen");
  const state = {
    element, scene: null, near: false, visible: false, loading: false, failed: false,
    mode: "stream", angle: 0, progress: 0, original: screen?.innerHTML || "",
    brand: screen?.querySelector(".screen-brand")?.outerHTML || ""
  };
  devices.set(element.dataset.device, state);
}

async function initializeScene(state) {
  if (state.loading || state.scene || state.failed || !state.near) return;
  state.loading = true;
  try {
    sceneModule ||= import("./three-scene.js");
    const { createPhoneScene } = await sceneModule;
    if (!state.near) return;
    const fail = () => {
      state.failed = true;
      state.element.classList.remove("is-ready");
      state.scene?.dispose(); state.scene = null;
    };
    const scene = createPhoneScene(state.element, {
      showcase: state.element.dataset.device === "showcase",
      onReady: () => state.element.classList.add("is-ready"),
      onFailure: fail
    });
    if (!scene) { fail(); return; }
    state.scene = scene;
    scene.setMode(state.mode); scene.setAngle(state.angle); scene.setProgress(state.progress);
    scene.setVisible(state.visible);
  } catch {
    state.failed = true;
    state.element.classList.remove("is-ready");
  } finally { state.loading = false; }
}

if ("IntersectionObserver" in window) {
  const nearObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const state = devices.get(entry.target.dataset.device);
      state.near = entry.isIntersecting;
      if (state.near) initializeScene(state);
      else {
        state.scene?.dispose(); state.scene = null; state.failed = false;
        state.element.classList.remove("is-ready");
      }
    }
  }, { rootMargin: "250px" });
  const visibleObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const state = devices.get(entry.target.dataset.device);
      state.visible = entry.isIntersecting;
      state.scene?.setVisible(state.visible && !document.hidden);
    }
  });
  for (const state of devices.values()) {
    nearObserver.observe(state.element); visibleObserver.observe(state.element);
  }
  document.addEventListener("visibilitychange", () => {
    for (const state of devices.values()) state.scene?.setVisible(state.visible && !document.hidden);
  });
}

document.querySelectorAll("[data-mode]").forEach(button => {
  button.addEventListener("click", () => {
    const state = devices.get("showcase");
    state.mode = button.dataset.mode;
    document.querySelectorAll("[data-mode]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    state.scene?.setMode(state.mode); fallbackMode(state);
  });
});
document.querySelectorAll("[data-rotate]").forEach(button => {
  button.addEventListener("click", () => {
    const state = devices.get("showcase"), direction = Number(button.dataset.rotate);
    state.angle = direction === 0 ? 0 : Math.max(-.8, Math.min(.8, state.angle + direction * .2));
    state.element.style.setProperty("--angle", `${state.angle * 180 / Math.PI}deg`);
    state.scene?.setAngle(state.angle);
  });
});

document.querySelectorAll("[data-format-select]").forEach(button => {
  button.addEventListener("click", () => {
    const stage = document.querySelector(".format-stage"), format = button.dataset.formatSelect;
    stage.dataset.format = format;
    document.querySelectorAll("[data-format-select]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    document.querySelector(".format-description").textContent = format === "shorts"
      ? "Shorts Live uses a vertical 9:16 composition."
      : "Long-form Live uses a landscape 16:9 composition.";
    if (window.gsap && !reducedMotion.matches) {
      const target = stage.querySelector(format === "shorts" ? ".format-portrait" : ".format-landscape");
      gsap.fromTo(target, { scale: .94 }, { scale: 1, duration: .45, ease: "power3.out", overwrite: true });
    }
  });
});

const volume = document.querySelector("#volume");
volume?.addEventListener("input", () => {
  document.querySelector("#volume-value").value = `${volume.value}%`;
  document.querySelector(".meter").style.setProperty("--level", Number(volume.value) / 100);
});
document.querySelector(".pin-control")?.addEventListener("click", event => {
  const button = event.currentTarget, pinned = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(pinned));
  button.textContent = pinned ? "Comment pinned" : "Pin comment";
  document.querySelector(".chat-message")?.classList.toggle("is-pinned", pinned);
});
document.querySelector(".chat-message")?.classList.add("is-pinned");

async function initializeMotion() {
  const gsapLoaded = await loadScript("https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js", "gsap");
  if (!gsapLoaded) return;
  const triggerLoaded = await loadScript("https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js", "ScrollTrigger");
  if (!triggerLoaded) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    timeline
      .fromTo(".hero-light", { opacity: .25 }, { opacity: 1, duration: .5 })
      .fromTo(".site-header .brand, .site-header nav, .nav-download", { y: -6, opacity: .65 }, { y: 0, opacity: 1, duration: .35, stagger: .04 }, "<.1")
      .fromTo(".hero-line", { y: 15, opacity: .5 }, { y: 0, opacity: 1, duration: .48, stagger: .055 }, "<.12")
      .fromTo(".hero-description, .hero .actions", { y: 8, opacity: .65 }, { y: 0, opacity: 1, duration: .4, stagger: .06 }, "<.12")
      .fromTo(".hero .device-scene", { y: 14, scale: .97 }, { y: 0, scale: 1, duration: .7 }, "<.12")
      .fromTo(".hero .float-panel", { y: 8, opacity: .55 }, { y: 0, opacity: 1, duration: .36, stagger: .08 }, "<.22")
      .to(".hero .live-dot", { scale: 1.25, duration: .22, repeat: 1, yoyo: true }, "<.12");
    document.querySelectorAll("[data-reveal]").forEach(element => {
      gsap.fromTo(element, { y: 14, x: element.classList.contains("creator") ? 10 : 0 }, {
        x: 0, y: 0, duration: .6, ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 94%", once: true }
      });
    });
    for (const [selector, name] of [[".hero", "hero"], ["#showcase", "showcase"]]) {
      ScrollTrigger.create({
        trigger: selector, start: name === "hero" ? "top top" : "top bottom", end: name === "hero" ? "bottom top" : "bottom top",
        onUpdate: self => {
          const state = devices.get(name);
          state.progress = name === "hero" ? self.progress : self.progress * 2 - 1;
          state.scene?.setProgress(state.progress);
        }
      });
    }
    gsap.to(".hero .float-panel", { y: -12, opacity: 0, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    ScrollTrigger.create({ start: 1, end: "max", toggleClass: { targets: ".site-header", className: "scrolled" } });
    return () => {
      for (const state of devices.values()) { state.progress = 0; state.scene?.setProgress(0); }
    };
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
if (document.querySelector(".hero")) initializeMotion();
