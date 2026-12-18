/**
 * JanSamadhan landing - GSAP 3.13.0 + ScrollTrigger 3.13.0 (wwwroot/lib/gsap/).
 * Under 6 KB: menu, hero entrance, lifecycle scrub, proof compare, map pins.
 */
(function () {
  "use strict";
  var gsap = window.gsap, ST = window.ScrollTrigger;

  /* Mobile menu: native <dialog>, no animation. */
  function initMenu() {
    var trigger = document.querySelector("[data-menu-trigger]"), dialog = document.querySelector("[data-menu]");
    if (!trigger || !dialog || typeof dialog.showModal !== "function") return;
    trigger.hidden = false;
    trigger.addEventListener("click", function () { if (!dialog.open) dialog.showModal(); });
    dialog.addEventListener("click", function (e) {
      if (e.target.closest("[data-menu-close]") || e.target === dialog || e.target.closest("a")) dialog.close();
    });
  }

  /* Hero entrance: GSAP moment 1 of 2, once, motion allowed only. */
  function initHeroEntrance() {
    if (!gsap) return;
    var frame = document.querySelector(".hero__media"), image = frame && frame.querySelector("img");
    var reveals = document.querySelectorAll(".hero__reveal"), card = document.querySelector(".hero__card-anchor .case-card");
    if (!frame || !image || !reveals.length) return;
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
      frame.style.willChange = "transform";
      if (card) card.style.willChange = "transform";
      function done() {
        frame.style.willChange = "";
        if (card) card.style.willChange = "";
      }
      var tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: done });
      tl.fromTo(image, { scale: 1.04 }, { scale: 1, duration: 0.9 }, 0);
      tl.fromTo(reveals, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.08 }, 0.1);
      if (card) tl.fromTo(card, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 }, 0.22);
      return function () { tl.kill(); done(); };
    });
  }

  /* Case lifecycle: GSAP moment 2 of 2, one scrubbed timeline, no pin. */
  function initLifecycle() {
    if (!gsap || !ST) return;
    var root = document.querySelector("[data-lifecycle]"), line = root && root.querySelector("[data-lifecycle-progress]");
    var dots = root && root.querySelectorAll("[data-lifecycle-dot]");
    if (!root || !line || !dots || !dots.length) return;
    var mm = gsap.matchMedia();
    function scrub(horizontal) {
      return function () {
        gsap.set(line, horizontal ? { scaleX: 0 } : { scaleY: 0 });
        gsap.set(dots, { scale: 0.6, autoAlpha: 0 });
        var tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: "#lifecycle", start: "top 72%", end: "bottom 58%", scrub: true, invalidateOnRefresh: true, markers: false }
        });
        tl.to(line, horizontal ? { scaleX: 1, duration: 1 } : { scaleY: 1, duration: 1 }, 0);
        tl.to(dots, { scale: 1, autoAlpha: 1, duration: 0.08, stagger: 0.23 }, 0);
        return function () {
          if (tl.scrollTrigger) tl.scrollTrigger.kill();
          tl.kill();
          gsap.set(line, { clearProps: "all" });
          gsap.set(dots, { clearProps: "all" });
        };
      };
    }
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", scrub(true));
    mm.add("(prefers-reduced-motion: no-preference) and (max-width: 767px)", scrub(false));
  }

  /* Proof of work: native range, side-by-side without JS. */
  function initProofCompare() {
    var compare = document.querySelector("[data-proof-compare]"), range = compare && compare.querySelector("[data-proof-range]");
    if (!compare || !range) return;
    range.hidden = false;
    compare.classList.add("is-enhanced");
    function sync() {
      var value = Number(range.value);
      compare.style.setProperty("--compare", value + "%");
      range.setAttribute("aria-valuetext", value + "% before shown");
    }
    range.addEventListener("input", sync);
    sync();
  }

  /* Map pins: vanilla class/aria toggle + polite live region, no GSAP. */
  function initMapPins() {
    var rows = document.querySelectorAll("[data-case]"), live = document.querySelector("[data-map-live]");
    var pins = document.querySelectorAll("[data-marker]");
    if (!rows.length || !live || !pins.length) return;
    rows.forEach(function (row) {
      row.addEventListener("click", function (e) {
        e.preventDefault();
        var id = row.getAttribute("data-case");
        rows.forEach(function (other) {
          if (other === row) other.setAttribute("aria-current", "true");
          else other.removeAttribute("aria-current");
        });
        pins.forEach(function (pin) { pin.classList.toggle("is-active", pin.getAttribute("data-marker") === id); });
        live.textContent = id + ", " + row.getAttribute("data-category") + ", " + row.getAttribute("data-status") + ", highlighted on map";
      });
    });
  }

  /* Refresh ScrollTrigger after fonts and proof images settle. */
  function initRefreshHooks() {
    if (!ST) return;
    function refresh() { ST.refresh(); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    document.querySelectorAll(".proof-compare img").forEach(function (img) {
      if (img.complete) return;
      img.addEventListener("load", refresh, { once: true });
      img.addEventListener("error", refresh, { once: true });
    });
  }

  function init() {
    initMenu();
    initHeroEntrance();
    initProofCompare();
    initMapPins();
    if (gsap && ST) {
      gsap.registerPlugin(ST);
      initLifecycle();
      initRefreshHooks();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
