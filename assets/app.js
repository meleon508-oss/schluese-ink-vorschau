/* Shared JS: cursor, tweaks, nav, marquee helpers, placeholder art */

(function () {
  // ---------- TWEAK DEFAULTS (persistable) ----------
  const DEFAULTS = window.TWEAK_DEFAULTS || {
    variant: "a",
    accent: "#a01818",
    grain: 0.10
  };
  window.TWEAK_DEFAULTS = DEFAULTS;

  // Load stored variant from session so it persists across pages
  const stored = sessionStorage.getItem("si-tweaks");
  const current = Object.assign({}, DEFAULTS, stored ? JSON.parse(stored) : {});

  function apply(t) {
    document.documentElement.setAttribute("data-variant", t.variant || "a");
    if (t.accent) document.documentElement.style.setProperty("--accent", t.accent);
    if (typeof t.grain === "number") document.documentElement.style.setProperty("--grain", t.grain);
    sessionStorage.setItem("si-tweaks", JSON.stringify(t));
  }
  apply(current);

  function setTweak(k, v) {
    current[k] = v;
    apply(current);
    try { window.parent.postMessage({ type: "__edit_mode_set_keys", edits: { [k]: v } }, "*"); } catch (e) {}
  }
  window.__siSetTweak = setTweak;
  window.__siTweaks = current;

  // ---------- CURSOR ----------
  document.addEventListener("DOMContentLoaded", () => {
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    document.body.appendChild(cursor);
    document.addEventListener("mousemove", (e) => {
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    });
    const hoverables = "a, button, .piece, .artist, .chip, .pchip, .size, .style-row, .faq-q, .card";
    document.addEventListener("mouseover", (e) => { if (e.target.closest(hoverables)) cursor.classList.add("hover"); });
    document.addEventListener("mouseout", (e) => { if (e.target.closest(hoverables)) cursor.classList.remove("hover"); });

    // Tweaks panel wiring (if present on page)
    const panel = document.getElementById("tweaks");
    if (panel) {
      // variant
      panel.querySelectorAll(".variants button").forEach(b => {
        if (b.dataset.v === current.variant) b.classList.add("on");
        b.addEventListener("click", () => {
          panel.querySelectorAll(".variants button").forEach(x => x.classList.remove("on"));
          b.classList.add("on");
          setTweak("variant", b.dataset.v);
        });
      });
      // accent swatches
      panel.querySelectorAll("#accentSw .sw").forEach(s => {
        if (s.dataset.c === current.accent) s.classList.add("sel");
        s.addEventListener("click", () => {
          panel.querySelectorAll("#accentSw .sw").forEach(x => x.classList.remove("sel"));
          s.classList.add("sel");
          setTweak("accent", s.dataset.c);
        });
      });
      // grain
      const gs = panel.querySelector("#grainSlider");
      if (gs) {
        gs.value = current.grain;
        gs.addEventListener("input", e => setTweak("grain", parseFloat(e.target.value)));
      }
    }

    // Edit-mode protocol — register before announcing
    window.addEventListener("message", (e) => {
      if (!e.data || !e.data.type) return;
      if (e.data.type === "__activate_edit_mode") panel && panel.classList.add("on");
      if (e.data.type === "__deactivate_edit_mode") panel && panel.classList.remove("on");
    });
    try { window.parent.postMessage({ type: "__edit_mode_available" }, "*"); } catch (e) {}

    // smooth scroll for in-page anchors
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id.length > 1) {
          const t = document.querySelector(id);
          if (t) { e.preventDefault(); t.scrollIntoView({ behavior: "smooth", block: "start" }); }
        }
      });
    });

    // active nav link
    const path = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav a.navlink").forEach(a => {
      const href = a.getAttribute("href");
      if (href === path || (path === "" && href === "index.html")) a.classList.add("active");
    });

    // ---------- BURGER + MOBILE MENU ----------
    const nav = document.querySelector(".nav");
    if (nav) {
      // inject burger into .nav .right
      const right = nav.querySelector(".right");
      if (right && !right.querySelector(".burger")) {
        const burger = document.createElement("button");
        burger.className = "burger";
        burger.setAttribute("aria-label", "Menü öffnen");
        burger.innerHTML = "<span></span><span></span><span></span>";
        right.appendChild(burger);

        // build mobile menu
        const menu = document.createElement("div");
        menu.className = "mobile-menu";
        menu.innerHTML = `
          <a href="studio.html"><span>Studio</span><span class="num">01</span></a>
          <a href="artist.html"><span>Artist</span><span class="num">02</span></a>
          <a href="galerie.html"><span>Galerie</span><span class="num">03</span></a>
          <a href="stile.html"><span>Stile</span><span class="num">04</span></a>
          <a href="preise.html"><span>Preise</span><span class="num">05</span></a>
          <a href="termin.html"><span>Termin</span><span class="num">06</span></a>
          <a href="faq.html"><span>FAQ</span><span class="num">07</span></a>
          <a href="kontakt.html"><span>Kontakt</span><span class="num">08</span></a>
          <div class="foot">
            <span>Schorfheidestraße 36 · 16348 Wandlitz</span>
            <a href="tel:+4917237499 80">0172 374 99 80</a>
          </div>`;
        document.body.appendChild(menu);

        burger.addEventListener("click", () => {
          burger.classList.toggle("open");
          menu.classList.toggle("on");
          document.body.style.overflow = menu.classList.contains("on") ? "hidden" : "";
        });
        menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
          burger.classList.remove("open");
          menu.classList.remove("on");
          document.body.style.overflow = "";
        }));
      }
    }
  });

  // ---------- PLACEHOLDER ART GENERATOR ----------
  window.makeArt = function (seed, mood) {
    mood = mood || "dark";
    let s = seed;
    const r = (n) => { s = (s * 9301 + 49297) % 233280; return n * (s / 233280); };
    const paths = [];
    const isPaper = document.documentElement.getAttribute("data-variant") === "c";
    const bg = mood === "dark" && !isPaper ? "#141110" : "#e4daC4";
    const fg = mood === "dark" && !isPaper ? "#e9e4da" : "#1a1613";
    const accent = "#a01818";
    // rough portrait-like shapes
    for (let i = 0; i < 22; i++) {
      const x1 = r(500), y1 = r(500), x2 = r(500), y2 = r(500), x3 = r(500), y3 = r(500);
      const w = 0.5 + r(2.2);
      const op = 0.2 + r(0.8);
      const col = i === 7 ? accent : fg;
      paths.push(`<path d="M${x1},${y1} Q${x2},${y2} ${x3},${y3}" stroke="${col}" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round"/>`);
    }
    for (let i = 0; i < 140; i++) {
      paths.push(`<circle cx="${r(500)}" cy="${r(500)}" r="${.4 + r(1.3)}" fill="${fg}" opacity="${.2 + r(.7)}"/>`);
    }
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 500' preserveAspectRatio='xMidYMid slice'><rect width='500' height='500' fill='${bg}'/>${paths.join("")}</svg>`;
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
  };
})();
