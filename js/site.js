/* Page behaviour: saved theme, menu, reveals, and the camera that follows the sections. */
(function () {
  "use strict";
  var doc = document.documentElement, body = document.body;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var world = null;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- theme: applied before paint in <head>, changed and saved here ---------- */
  var KEY = "rp-theme", toggle = $(".theme-toggle"), themeTimer;
  function theme() { return doc.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function setTheme(t, save) {
    if (save) { try { localStorage.setItem(KEY, t); } catch (e) { /* private mode: the choice lasts for this visit */ } }
    if (!reduced) {
      doc.classList.add("theme-fade"); clearTimeout(themeTimer);
      themeTimer = setTimeout(function () { doc.classList.remove("theme-fade"); }, 800);
    }
    doc.setAttribute("data-theme", t);
    $('meta[name="theme-color"]').content = t === "light" ? "#EDF2F2" : "#0A0E13";
    toggle.setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme");
    if (world) world.setTheme(t);
  }
  setTheme(theme(), false);
  doc.classList.remove("theme-fade");
  toggle.addEventListener("click", function () { setTheme(theme() === "light" ? "dark" : "light", true); });
  window.addEventListener("storage", function (e) { if (e.key === KEY && (e.newValue === "light" || e.newValue === "dark")) setTheme(e.newValue, false); });

  /* ---------- mobile menu ---------- */
  var nav = $(".nav"), burger = $(".menu-toggle");
  function menu(open) {
    nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", function () { menu(!nav.classList.contains("open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { menu(false); burger.focus(); } });
  document.addEventListener("click", function (e) { if (!nav.contains(e.target)) menu(false); });

  /* ---------- scroll reveal ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add("is-visible"); });

  /* ---------- stations: what the camera looks at in each section ---------- */
  var VIEWS = {
    hero: { panel: "globe", off: [0.8, 1.6, 0], yaw: -0.5, pitch: -0.34, roll: 0.2, size: [21, 17], drift: 0.25 },
    columns: { panel: "columns", yaw: -0.62, pitch: -0.5, roll: 0.16, size: [13.5, 10], drift: 0.5 },
    bubbles: { panel: "bubbles", yaw: -0.5, pitch: -0.28, roll: 0.12, size: [12, 10], drift: 0.5 },
    globe: { panel: "globe", off: [-2.6, -0.3, 2], yaw: -0.28, pitch: 0.1, roll: 0.1, size: [10.6, 10.2], drift: 0.5 },
    gallery: { panel: "globe", off: [5, -1, 0], yaw: -0.4, pitch: 0.26, roll: 0.08, size: [56, 27], drift: 0.2 },
    project0: { panel: "project0", yaw: -0.12, pitch: -0.05, roll: 0.012, size: [14.2, 9.1], drift: 0.2 },
    project1: { panel: "project1", yaw: -0.12, pitch: 0.06, roll: -0.01, size: [14.2, 9.1], drift: 0.2 },
    project2: { panel: "project2", yaw: -0.12, pitch: -0.05, roll: 0.01, size: [14.2, 9.1], drift: 0.2 },
    wide: { panel: "globe", off: [0, 2, 0], yaw: 0.62, pitch: 0.34, roll: -0.12, size: [44, 26], drift: 0.5 },
    schema: { panel: "schema", yaw: -0.55, pitch: -0.36, roll: 0.14, size: [13, 10], drift: 0.5 },
    rings: { panel: "rings", yaw: -0.6, pitch: -0.2, roll: 0.1, size: [10, 10], drift: 0.5 },
    contact: { panel: "globe", off: [2, 1, 0], yaw: 0.42, pitch: 0.2, roll: -0.14, size: [24, 17], drift: 0.2 }
  };
  // Phones have one narrow column, so a few views frame tighter there.
  var NARROW = { hero: { size: [13.5, 12], off: [-1, 0.4, 1] }, gallery: { off: [0, -5, 0], size: [32, 20] }, wide: { size: [34, 22] }, contact: { size: [15, 12], off: [-1, 0.4, 1] } };

  var stations = [], roles = $$(".role"), vh = innerHeight, vw = innerWidth, wide = true, flight = null;
  function measure() {
    vw = doc.clientWidth; wide = vw >= 1000;
    var y = window.scrollY;
    stations = $$("[data-world]").map(function (el) {
      var name = el.getAttribute("data-world"), r = el.getBoundingClientRect(), fig = el.matches("article") && $("[data-stage]", el), f = fig && fig.getBoundingClientRect();
      var v = Object.assign({}, VIEWS[name], wide ? null : NARROW[name]);
      return { el: el, name: name, view: v, top: r.top + y, height: r.height, layout: el.getAttribute("data-layout") || "side",
        fig: f && f.width ? { x: f.left, y: f.top + y, w: f.width, h: f.height } : null };
    });
    var last = roles[roles.length - 1].getBoundingClientRect(), first = roles[0].getBoundingClientRect();
    stations.route = [first.top + y, last.top + y];
    if (world) world.invalidate();
  }
  function region(s, y) {
    var c = PortfolioWorld.clamp, top = s.top - y;
    if (s.fig) return { cx: (s.fig.x + s.fig.w / 2) / vw, cy: c((s.fig.y - y + s.fig.h / 2) / vh - (wide ? 0 : 0.035), wide ? 0.4 : 0.25, 0.62), w: s.fig.w / vw * (wide ? 1.02 : 0.9), h: wide ? 0.8 : 0.46 };
    if (wide && s.layout === "side") return { cx: 0.745, cy: 0.53, w: 0.5, h: 0.84 };
    var stage = wide ? 0.62 : 0.5;
    return { cx: 0.5, cy: c(top / vh + stage * 0.56, wide ? 0.42 : 0.29, 0.6), w: 0.96, h: wide ? 0.62 : 0.42 };
  }
  function poseFor(s, y) {
    var q = PortfolioWorld.clamp((y + vh * 0.5 - s.top) / s.height, 0, 1), v = Object.assign({}, s.view);
    if (!reduced) v.yaw += (q - 0.5) * v.drift;
    return world.pose(v, region(s, y));
  }
  var PANEL_OF = { gallery: null, wide: null };
  function aim() {
    var y = window.scrollY, p, focus = {}, active = stations[0];
    if (flight) {
      var t = PortfolioWorld.smooth((performance.now() - flight.t0) / flight.ms), dest = stations[flight.i];
      p = world.blend(flight.from, poseFor(dest, y), t); active = dest;
      if (t >= 1) flight = null;
    } else {
      p = poseFor(stations[0], y);
      for (var i = 1; i < stations.length; i++) {
        var s = stations[i], k = PortfolioWorld.smooth((vh * 0.98 - (s.top - y)) / (vh * 0.62));
        if (reduced) k = k > 0.5 ? 1 : 0;
        if (k <= 0) break;
        if (k > 0.5) active = s;
        p = k >= 1 ? poseFor(s, y) : world.blend(p, poseFor(s, y), k);
      }
    }
    var name = active.name in PANEL_OF ? PANEL_OF[active.name] : active.view.panel;
    if (name) focus[name] = 1;
    world.goTo(p, focus);
    // Roles run from Houston today back to Hyderabad, and the globe turns with them.
    if (active.name === "globe") {
      var r = stations.route, u = PortfolioWorld.smooth((y + vh * 0.6 - r[0]) / Math.max(1, r[1] - r[0]));
      world.setGlobe(-92 + 170 * u);
    } else world.setGlobe(null);
  }

  /* ---------- page transition: content dissolves, the camera flies, the section lands ---------- */
  var main = $("#page"), busy = 0;
  function travel(hash, push) {
    var el = hash === "#top" ? $("#top") : document.getElementById(hash.slice(1));
    if (!el) return false;
    var id = ++busy;
    if (push && location.hash !== hash) history.pushState(null, "", hash);
    function land() {
      var gap = hash === "#top" || !wide ? 0 : -0.12 * vh; // wide sections centre their words, so land a little inside
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - gap, behavior: "instant" });
      el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true });
    }
    if (reduced || !world || !world.current()) { land(); return true; }
    var i = stations.findIndex(function (s) { return s.el === el; });
    main.classList.add("leaving");
    setTimeout(function () {
      if (id !== busy) return;
      flight = { from: Object.assign({}, world.current()), i: Math.max(0, i), t0: performance.now(), ms: 1500 };
      land();
      setTimeout(function () { if (id === busy) main.classList.remove("leaving"); }, 780);
    }, 260);
    return true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    menu(false);
    if (travel(a.getAttribute("href"), true)) e.preventDefault();
  });
  ["wheel", "touchmove"].forEach(function (n) { window.addEventListener(n, function () { if (flight) { flight = null; busy++; main.classList.remove("leaving"); } }, { passive: true }); });

  /* ---------- start the world ---------- */
  var canvas = $("#world");
  function fallback() { doc.classList.remove("world-on"); doc.classList.add("world-off"); }
  if (!window.THREE || !window.PortfolioWorld) { fallback(); return; }
  var shots = $$(".proj-shot");
  try {
    world = PortfolioWorld.create(canvas, {
      theme: theme(), reduced: reduced, small: Math.min(screen.width, screen.height) < 700 || innerWidth < 760,
      images: shots.map(function (f) { return $("img", f).getAttribute("src"); }),
      onProject: function (i) { shots[i].classList.add("in-3d"); } // the flat image steps aside only once its 3D twin exists
    });
  } catch (e) { world = null; fallback(); return; }
  doc.classList.add("world-on");

  var lastW = 0, lastH = 0;
  function resize() {
    var w = doc.clientWidth, h = canvas.clientHeight;
    vh = innerHeight;
    if (w !== lastW || Math.abs(h - lastH) > 2) { lastW = w; lastH = h; world.resize(w, h); }
    measure();
  }
  resize();
  window.addEventListener("resize", resize);
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(main);
  window.addEventListener("load", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  /* Pointer: hover moves the light parallax, a drag on empty space orbits the scene. */
  var drag = null;
  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "mouse") world.point(e.clientX, e.clientY);
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    world.drag(dx, e.pointerType === "mouse" ? dy : 0, drag.globe);
  }, { passive: true });
  window.addEventListener("pointerdown", function (e) {
    if (e.button !== 0 || e.target.closest("a,button,summary,p,h1,h2,h3,li,span,figcaption,.nav,.stat,.matrix-cell,.testi-card")) return;
    var s = e.target.closest("[data-world]");
    if (!s) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, globe: /hero|globe|contact/.test(s.getAttribute("data-world")) };
    world.hold(true); body.classList.add("dragging");
  });
  function release() { if (drag) { drag = null; world.hold(false); body.classList.remove("dragging"); } }
  ["pointerup", "pointercancel", "blur"].forEach(function (n) { window.addEventListener(n, release); });
  doc.addEventListener("pointerleave", function () { world.point(null); });

  var prev = performance.now(), alive = true;
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); alive = false; fallback(); });
  canvas.addEventListener("webglcontextrestored", function () { alive = true; doc.classList.add("world-on"); doc.classList.remove("world-off"); world.invalidate(); });
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!alive || document.hidden) { prev = now || prev; return; }
    now = now || performance.now();
    var dt = Math.max(0.001, (now - prev) / 1000); prev = now;
    aim();
    world.frame(dt);
  })();
})();
