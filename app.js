(() => {
  const cfg = window.SS_CONFIG || {};
  const DEMO = !cfg.supabaseUrl;
  const NAMES = ["Pietro", "Gaia", "Luana", "Luigi", "Tommaso", "Stefano", "Sofia", "Amélie", "Daniel", "Simone"];
  const BULB_COLOURS = ["#f4c45a", "#e0533f", "#6fcf97", "#f7a1c4", "#7cc4ff"];
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };

  // ── Backend ──────────────────────────────────────────────────────────
  const headers = () => {
    const h = { "Content-Type": "application/json", apikey: cfg.supabaseKey };
    if ((cfg.supabaseKey || "").startsWith("eyJ")) h.Authorization = `Bearer ${cfg.supabaseKey}`;
    return h;
  };
  async function rpc(fn, args = {}) {
    if (DEMO) return demo[fn](args);
    const r = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/${fn}`, { method: "POST", headers: headers(), body: JSON.stringify(args) });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error(j?.message || `Server error ${r.status}`);
    return j;
  }
  // Local stand-in with the same answers as the real database, for previewing.
  const demo = (() => {
    const K = "ss-demo-v1";
    const load = () => store.get(K) || { people: {}, matches: null };
    const save = (s) => store.set(K, s);
    const draw = () => {
      for (;;) {
        const ring = [...NAMES].sort(() => Math.random() - 0.5);
        const m = {};
        ring.forEach((g, i) => (m[g] = ring[(i + 1) % ring.length]));
        if (m.Luigi !== "Tommaso" && m.Tommaso !== "Luigi") return m;
      }
    };
    return {
      ss_status() {
        const s = load();
        return { people: NAMES.map((n) => ({ name: n, joined: !!s.people[n] })), drawn: !!s.matches };
      },
      ss_join({ p_name, p_email, p_wishlist }) {
        const s = load(); const e = (p_email || "").trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return { error: "bad_email" };
        if (!NAMES.includes(p_name)) return { error: "unknown_name" };
        if (s.people[p_name]) return { error: "already_joined" };
        s.people[p_name] = { email: e, wishlist: p_wishlist || "" }; save(s); return { ok: true };
      },
      ss_run_draw() {
        const s = load();
        if (NAMES.some((n) => !s.people[n])) return { error: "not_everyone_joined" };
        if (!s.matches) { s.matches = draw(); save(s); }
        return { ok: true };
      },
      reset() { store.del(K); },
    };
  })();
  window.ssDemo = DEMO ? demo : undefined;

  // ── Static bits ──────────────────────────────────────────────────────
  document.querySelectorAll(".org-name").forEach((el) => (el.textContent = cfg.organiser || "Pietro"));
  if (cfg.budget) $("#budget-title").textContent = cfg.budget;
  const facts = [
    ["💶", cfg.budget || "€30 max"],
    ["📅", cfg.exchangeDate || "Date TBC"],
    cfg.exchangePlace ? ["📍", cfg.exchangePlace] : null,
  ].filter(Boolean);
  $("#facts").innerHTML = "";
  for (const [i, t] of facts) {
    const s = document.createElement("span"); s.className = "fact"; s.textContent = `${i} ${t}`; $("#facts").append(s);
  }
  if (DEMO) $("#demo-banner").hidden = false;

  // ── Status: garland + name chips ─────────────────────────────────────
  let status = { people: NAMES.map((n) => ({ name: n, joined: false })), drawn: false };
  const joinedCount = () => status.people.filter((p) => p.joined).length;

  function renderGarland() {
    const ul = $("#garland"); ul.innerHTML = "";
    const n = status.people.length;
    status.people.forEach((p, i) => {
      const t = 0.05 + (0.9 * i) / (n - 1);
      const y = (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 130 + t ** 2 * 10; // follows the wire curve
      const li = document.createElement("li");
      li.className = "bulb" + (p.joined ? " on" : "");
      li.style.left = `${t * 100}%`; li.style.top = `${y - 4}px`;
      li.style.setProperty("--c", BULB_COLOURS[i % BULB_COLOURS.length]);
      li.style.setProperty("--d", `${(i * 0.37) % 3}s`);
      const bulb = document.createElement("i");
      const label = document.createElement("span"); label.textContent = p.name;
      li.append(bulb, label);
      li.setAttribute("aria-label", `${p.name}: ${p.joined ? "joined" : "not yet"}`);
      ul.append(li);
    });
    const c = joinedCount();
    $("#counter").textContent = status.drawn
      ? `All ${n} lamps lit. The draw is done, check your inbox ✉️`
      : c === n ? `All ${n} lamps lit! Emails are coming soon ✉️`
      : `${c} of ${n} lamps lit`;
  }

  function renderChips() {
    const box = $("#name-chips"); const prev = box.querySelector("input:checked")?.value;
    box.innerHTML = "";
    for (const p of status.people) {
      const l = document.createElement("label"); l.className = "chip";
      const inp = document.createElement("input");
      inp.type = "radio"; inp.name = "who"; inp.value = p.name; inp.disabled = p.joined;
      if (prev === p.name && !p.joined) inp.checked = true;
      const s = document.createElement("span"); s.textContent = p.name;
      if (p.joined) l.title = `${p.name} has already joined`;
      l.append(inp, s); box.append(l);
    }
  }

  async function refresh() {
    try { status = await rpc("ss_status"); }
    catch (e) { $("#counter").textContent = "Couldn't reach the North Pole. Try reloading."; return; }
    renderGarland(); renderChips();
  }

  // ── Join ─────────────────────────────────────────────────────────────
  const ERR = {
    bad_email: "That email doesn't look right.",
    unknown_name: "Pick your name from the list.",
    already_joined: (n) => `${n} has already joined. If that wasn't you, tell ${cfg.organiser || "Pietro"}.`,
  };
  function showDone(name, email) {
    $("#join-view").hidden = true; $("#done-view").hidden = false;
    $("#done-title").textContent = `You're in, ${name}!`;
    const left = status.people.length - joinedCount();
    $("#done-text").textContent =
      (status.drawn
        ? "The draw is done. Your email is on its way."
        : left > 0
        ?`${left} more to go. Once all ten lamps are lit, ${cfg.organiser || "Pietro"} sends out the matches.`
        : `That's everyone! ${cfg.organiser || "Pietro"} will send out the matches soon.`) +
      ` Keep an eye on ${email || "your inbox"}, and on your spam folder too.`;
  }
  $("#join-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const name = $("#name-chips input:checked")?.value;
    const email = $("#email").value.trim();
    const err = $("#join-error"); err.textContent = "";
    if (!name) { err.textContent = "Pick your name first."; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = ERR.bad_email; $("#email").focus(); return; }
    const btn = $("#join-btn"); btn.disabled = true; btn.textContent = "Wrapping…";
    try {
      const res = await rpc("ss_join", { p_name: name, p_email: email, p_wishlist: $("#wishlist").value.trim() });
      if (res?.error) { const m = ERR[res.error]; err.textContent = typeof m === "function" ? m(name) : m || "Something went wrong."; await refresh(); return; }
      store.set("ss-me", { name, email });
      await refresh();
      $("#join-form").reset();
      showDone(name, email);
    } catch (e) {
      err.textContent = "Couldn't save that. Check your connection and try again.";
    } finally { btn.disabled = false; btn.textContent = "Count me in 🎄"; }
  });
  $("#another-btn").addEventListener("click", () => {
    store.del("ss-me"); $("#done-view").hidden = true; $("#join-view").hidden = false;
  });

  // ── Brussels skyline ─────────────────────────────────────────────────
  function skyline() {
    const svg = $("#skyline"); const NS = "http://www.w3.org/2000/svg";
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const el = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
    const H = 380, GROUND = 350;
    const back = el("g", { fill: "#121e3f" }), front = el("g", { fill: "#0b1430" });

    // Atomium, far right in the haze
    const at = el("g", { opacity: ".55", fill: "#1a2a56", stroke: "#1a2a56", "stroke-width": "5" }, back);
    const ax = 1330, ay = 120, s = 46;
    const nodes = [[0, -s], [-s, 0], [s, 0], [0, s], [0, 0], [-s * .6, -s * .6], [s * .6, -s * .6], [-s * .6, s * .6], [s * .6, s * .6]];
    for (const [x, y] of nodes) if (x || y) el("line", { x1: ax, y1: ay, x2: ax + x, y2: ay + y }, at);
    el("line", { x1: ax, y1: ay + s, x2: ax, y2: GROUND }, at);
    for (const [x, y] of nodes) el("circle", { cx: ax + x, cy: ay + y, r: 11 }, at);

    // Guild houses, two rows
    const house = (x, w, h, g, lit) => {
      const top = GROUND - h;
      el("rect", { x, y: top, width: w, height: h + 30 }, g);
      const type = Math.floor(rnd() * 3), gh = 30 + rnd() * 40;
      if (type === 0) { // stepped gable
        const steps = 4, sw = w / (steps * 2); let d = `M${x} ${top}`;
        for (let i = 0; i < steps; i++) d += ` V${top - (gh / steps) * (i + 1)} H${x + sw * (i + 1)}`;
        d += ` V${top - gh - 10} H${x + w - sw * steps}`;
        for (let i = steps - 1; i >= 0; i--) d += ` V${top - (gh / steps) * (i + 1)} H${x + w - sw * i}`;
        el("path", { d: d + ` V${top} Z` }, g);
      } else if (type === 1) { // bell gable
        el("path", { d: `M${x} ${top} C${x} ${top - gh * .5} ${x + w * .3} ${top - gh * .4} ${x + w * .35} ${top - gh} H${x + w * .65} C${x + w * .7} ${top - gh * .4} ${x + w} ${top - gh * .5} ${x + w} ${top} Z` }, g);
        el("circle", { cx: x + w / 2, cy: top - gh - 6, r: 6 }, g);
      } else { // pointed
        el("path", { d: `M${x} ${top} L${x + w / 2} ${top - gh - 10} L${x + w} ${top} Z` }, g);
      }
      if (!lit) return;
      const cols = Math.max(2, Math.floor(w / 22)), rows = Math.floor(h / 34);
      const cw = (w - 16) / cols;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
        el("rect", { x: x + 8 + c * cw + cw * .22, y: top + 14 + r * 34, width: cw * .56, height: 16, rx: 2, class: rnd() < .72 ? "win" : "win off", opacity: (.65 + rnd() * .35).toFixed(2) }, g);
    };
    for (let x = -20; x < 1460;) { const w = 60 + rnd() * 50; house(x, w, 150 + rnd() * 90, back, false); x += w - 4; }
    for (let x = -10; x < 1460;) {
      const w = 70 + rnd() * 50;
      if (x > 560 && x < 820) { x = 820; continue; } // space for the Town Hall
      house(x, w, 110 + rnd() * 70, front, true); x += w + 2;
    }

    // Town Hall with its spire
    const th = el("g", { fill: "#0b1430" });
    el("rect", { x: 580, y: 210, width: 240, height: 170 }, th);
    el("path", { d: "M580 210 L600 190 L800 190 L820 210 Z" }, th);
    el("rect", { x: 680, y: 70, width: 40, height: 140 }, th);
    el("path", { d: "M676 70 L700 4 L724 70 Z" }, th);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++)
      el("rect", { x: 592 + c * 25.5, y: 222 + r * 36, width: 12, height: 20, rx: 6, class: "win", opacity: ".85" }, th);
    for (let r = 0; r < 4; r++) el("rect", { x: 694, y: 86 + r * 30, width: 12, height: 16, rx: 6, class: "win" }, th);

    // The Grand-Place tree
    const tg = el("g", {});
    const tx = 700, base = GROUND + 6;
    [[150, 120], [120, 175], [90, 225], [58, 270]].forEach(([hw, top]) =>
      el("path", { d: `M${tx - hw} ${base - (275 - top) + 40} L${tx} ${top - 10} L${tx + hw} ${base - (275 - top) + 40} Z`, fill: "#1f5a45" }, tg));
    el("rect", { x: tx - 10, y: base - 14, width: 20, height: 20, fill: "#3a2418" }, tg);
    const lights = ["#f4c45a", "#e0533f", "#fff3c4", "#7cc4ff"];
    for (let i = 0; i < 46; i++) {
      const yy = 130 + rnd() * 210, spread = ((yy - 110) / 240) * 140;
      el("circle", { cx: tx + (rnd() * 2 - 1) * spread * .85, cy: yy, r: 2.6 + rnd() * 1.6, fill: lights[i % 4], class: "tree-light", style: `animation-delay:${(rnd() * 2.4).toFixed(2)}s` }, tg);
    }
    el("path", { d: "M700 92 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2 z", fill: "#f4c45a" }, tg);

    el("rect", { x: 0, y: GROUND, width: 1440, height: H - GROUND, fill: "#1b1c2e" });
  }

  // ── Snow ─────────────────────────────────────────────────────────────
  function snow() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = $("#snow"), ctx = c.getContext("2d");
    let W, H, flakes;
    const size = () => {
      W = c.width = innerWidth * devicePixelRatio; H = c.height = innerHeight * devicePixelRatio;
      flakes = Array.from({ length: Math.round(Math.min(120, innerWidth / 10)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (1 + Math.random() * 2.4) * devicePixelRatio, v: .3 + Math.random() * .9, o: Math.random() * 6 }));
    };
    size(); addEventListener("resize", size);
    const tick = (t) => {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = "rgba(255,255,255,.8)";
      for (const f of flakes) {
        f.y += f.v * devicePixelRatio; f.x += Math.sin(t / 1600 + f.o) * .4 * devicePixelRatio;
        if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  skyline(); snow(); renderGarland(); renderChips();
  refresh().then(() => { const me = store.get("ss-me"); if (me && status.people.find((p) => p.name === me.name)?.joined) showDone(me.name, me.email); });
  setInterval(() => { if (!document.hidden) refresh(); }, 20000);
})();
