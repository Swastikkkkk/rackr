// popup motion and small interactive pieces: pop-in on open, cursor spotlight on cards,
// and a placeholder that cycles through example asks (Aceternity "placeholders and vanish input")
(function () {
  const G = self.gsap;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const main = document.querySelector("main");

  // pop in the first paint, then anything added later (examples, recent, watches)
  const pop = (els, d = 0) => {
    if (!G || reduce || !els.length) return;
    G.fromTo(els, { opacity: 0, y: 10, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out", stagger: 0.04, delay: d, clearProps: "transform" });
  };
  pop([...main.children].filter((e) => !e.hidden));
  const seen = new WeakSet();
  new MutationObserver((ms) => {
    const add = [];
    for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && !seen.has(n) && n.matches(".rich,.row,.chip,.upd")) { seen.add(n); add.push(n); }
    pop(add);
  }).observe(main, { childList: true, subtree: true });

  // spotlight that follows the cursor on cards and rows
  const SPOT = ".rich,.row,details,.card,.vhelp,.stats div";
  main.addEventListener("pointermove", (e) => {
    const el = e.target.closest(SPOT); if (!el) return;
    if (!el.classList.contains("spot")) el.classList.add("spot");
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
  });

  // alerts dot turns green when a channel is on
  const sum = document.getElementById("alSum"), box = document.getElementById("phoneBox");
  if (sum && box) { const f = () => box.classList.toggle("on", /^on\b/.test(sum.textContent)); new MutationObserver(f).observe(sum, { childList: true, characterData: true, subtree: true }); f(); }

  // theme switch with a circular reveal from the switch (View Transitions)
  const html = document.documentElement, tb = document.getElementById("theme");
  const apply = (t) => { if (t === "light") html.dataset.theme = "light"; else delete html.dataset.theme; if (tb) { tb.setAttribute("aria-checked", String(t === "light")); } try { localStorage.setItem("rackr-theme", t); } catch {} };
  chrome.storage.local.get("theme").then((o) => { if (o && o.theme && o.theme !== (html.dataset.theme || "dark")) apply(o.theme); }).catch(() => {});
  if (tb) {
    tb.setAttribute("aria-checked", String(html.dataset.theme === "light"));
    tb.onclick = () => {
      const next = html.dataset.theme === "light" ? "dark" : "light";
      chrome.storage.local.set({ theme: next }).catch(() => {});
      if (!document.startViewTransition || reduce) { apply(next); return; }
      const r = tb.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(() => apply(next)).ready.then(() => {
        html.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] }, { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
      });
    };
  }

  // cycling placeholder
  const form = document.getElementById("ask"), q = document.getElementById("q");
  if (!form || !q) return;
  const ph = document.createElement("span"); ph.className = "ph"; form.appendChild(ph);
  const list = () => {
    const base = q.getAttribute("placeholder") || "";
    const fly = document.body.classList.contains("fly");
    const ex = fly
      ? ["delhi to bali and back in march", "india to anywhere and back, visa free", "bangalore to dubai and back, 5 nights", "delhi to bangkok, then bali, then home", "mumbai to tokyo and back in april, 2 adults"]
      : [...document.querySelectorAll("#examples button")].map((b) => (b.querySelector("b") || b).textContent.trim()).filter(Boolean);
    return [base.replace(/^(Where to\?|Ask anything,?)\s*e\.g\.\s*/i, ""), ...ex].filter((v, i, a) => v && a.indexOf(v) === i);
  };
  let i = 0, items = [];
  const show = () => {
    items = list(); if (!items.length) return;
    const t = `Try "${items[i % items.length]}"`;
    if (!G || reduce) { ph.textContent = t; return; }
    G.to(ph, { opacity: 0, y: -8, duration: 0.25, ease: "power2.in", onComplete: () => { ph.textContent = t; G.fromTo(ph, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }); } });
  };
  const typed = () => form.classList.toggle("typed", !!q.value);
  q.addEventListener("input", typed); typed();
  new MutationObserver(() => { i = 0; show(); }).observe(q, { attributes: true, attributeFilter: ["placeholder"] });
  show();
  setInterval(() => { if (!q.value) { i++; show(); } }, 3000);
  ph.textContent = `Try "${list()[0] || "60% off under 2000"}"`;
})();
