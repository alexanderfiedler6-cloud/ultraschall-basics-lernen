/* Eigene Vorlage von A. F. */
/* Shared core of "Nachtdienst" and "Fall des Tages": {de,en} UI dictionary with per-item language, storage under the
   localStorage key "spiele-user" (synced by SurgLib's account.js when present), seeded randomness, the daily-case pick,
   scoring and complication rules (pure, tested in tests/test_spiele.js) and the task renderers ported from
   lernquest/web/run.html (MCQ, case decision, OR-step order, image hotspot/angle). */
(function (G) {
"use strict";

/* ---------------------------------------------------------------- language */
const T = {
  // common
  next: { de: "Weiter (Leertaste)", en: "Next (Space)" }, check: { de: "Prüfen (Enter)", en: "Check (Enter)" },
  right: { de: "Richtig.", en: "Correct." }, wrong: { de: "Falsch.", en: "Wrong." },
  src: { de: (b, p) => `Quelle: ${b}, S. ${p}`, en: (b, p) => `Source: ${b}, p. ${p}` },
  good: { de: "Gute Entscheidung.", en: "Good decision." }, ok: { de: "Vertretbar.", en: "Acceptable." }, bad: { de: "Schlechte Entscheidung.", en: "Poor decision." },
  orderQ: { de: "Bring die Schritte in die richtige Reihenfolge.", en: "Put the steps in the right order." },
  orderOk: { de: "Reihenfolge stimmt.", en: "The order is right." }, orderBad: { de: "So ist die richtige Reihenfolge:", en: "This is the right order:" },
  rightIs: { de: "Richtig ist: ", en: "Correct: " }, whyNot: { de: "Warum nicht: ", en: "Why not: " },
  clickHint: { de: "Tippe auf die richtige Stelle.", en: "Tap the right spot." },
  angleHint: { de: "Zwei Punkte für die erste Achse (proximal, dann distal), dann zwei für die zweite.", en: "Two points for the first axis (proximal, then distal), then two for the second." },
  angleRes: { de: (a, r) => `Dein Winkel: ${a}° · Referenz: ${r}°.`, en: (a, r) => `Your angle: ${a}° · reference: ${r}°.` },
  hint: { de: "Hinweis vom Oberarzt", en: "Hint from your attending" },
  hintOrder: { de: "Die ersten zwei Schritte sind gesetzt.", en: "The first two steps are set." },
  noHint: { de: "Dazu hat der Oberarzt keinen Tipp.", en: "No tip for this one." },
  lang: { de: "Sprache", en: "Language" }, auto: { de: "automatisch", en: "automatic" },
  sound: { de: "Ton", en: "Sound" }, on: { de: "an", en: "on" }, off: { de: "aus", en: "off" },
  chapter: { de: "Zum Kapitel", en: "Open chapter" }, mindmap: { de: "Zur Mindmap", en: "Open mind map" },
  // task heads
  hMC: { de: "FRAGE", en: "QUESTION" }, hCase: { de: "NÄCHSTER SCHRITT", en: "NEXT STEP" }, hOrder: { de: "OP-SCHRITTE", en: "OR STEPS" },
  hImg: { de: "BILD", en: "IMAGE" }, hDx: { de: "DIAGNOSE", en: "DIAGNOSIS" }, hKlass: { de: "EINTEILUNG", en: "CLASSIFICATION" },
  hOp: { de: "OPERATION", en: "OPERATION" }, hCloze: { de: "LÜCKE", en: "GAP" }, comp: { de: "KOMPLIKATION", en: "COMPLICATION" },
  dxQ: { de: "Welches Krankheitsbild liegt vor?", en: "Which condition is this?" },
  dxQsl: { de: "Zu welchem Thema gehört dieser Fall?", en: "Which topic does this case belong to?" },
  opQ: { de: "Welche Operation passt zu diesem Krankheitsbild?", en: "Which operation fits this condition?" },
  klassQ: { de: (h, n) => `${n}${h ? " (" + h + ")" : ""}: welche Stufe passt?`, en: (h, n) => `${n}${h ? " (" + h + ")" : ""}: which grade fits?` },
  clozeQ: { de: "Was gehört in die Lücke?", en: "What fills the gap?" },
};
const tr = (k, lang, ...a) => { const e = T[k]; if (!e) return k; const v = e[lang] != null ? e[lang] : e.de; return typeof v === "function" ? v(...a) : v; };

/* ---------------------------------------------------------------- storage ("spiele-user") + account hook */
const KEY = "spiele-user";
function load() {
  let v = null;
  try { v = JSON.parse(G.localStorage.getItem(KEY) || "null"); } catch (e) { v = null; }
  if (!v || typeof v !== "object") v = {};
  v.v = 1; v.set = v.set || {}; v.fdt = v.fdt || {}; v.nd = v.nd || {}; v.nd.h = v.nd.h || []; v.nd.best = v.nd.best || {};
  return v;
}
function save(v) {
  try { G.localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* private mode: stays in memory */ }
  // account hook: SurgLib's account.js (inlined by the build when present) syncs "spiele-user" like "duell-user"
  try { if (G.SLAccount && G.SLAccount.changed) G.SLAccount.changed(KEY); } catch (e) { /* offline */ }
}
function onRemote(f) { try { if (G.SLAccount && G.SLAccount.onUpdate) G.SLAccount.onUpdate(k => { if (k === KEY) f(load()); }); } catch (e) { /* no account */ } }

/* ---------------------------------------------------------------- seeded randomness */
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = typeof seed === "number" ? seed >>> 0 : hash(seed); return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle(a, r) { r = r || Math.random; a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------------------------------------------------------------- dates (local calendar day) */
const isoDay = d => { d = d || new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const dayNum = iso => { const [y, m, d] = iso.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const addDays = (iso, n) => { const t = new Date((dayNum(iso) + n) * 864e5); return t.toISOString().slice(0, 10); };
const deDate = iso => { const [y, m, d] = iso.split("-"); return `${d}.${m}.${y}`; };

/* ---------------------------------------------------------------- Fall des Tages */
const FDT = {
  // same date -> same case for everyone; order is fixed (append-only), so with N >= 365 no case repeats within a year
  caseFor(order, pool, start, iso) {
    const N = order.length; if (!N) return null;
    const i = ((dayNum(iso) - dayNum(start)) % N + N) % N;
    for (let k = 0; k < N; k++) { const id = order[(i + k) % N]; if (!pool || pool[id]) return id; }
    return null;
  },
  // rec.g: one mark per clue: "w" wrong guess, "r" solved, "s" revealed without guess, "" not needed
  dxPoints(rec) { const K = rec.g.length, k = rec.g.indexOf("r"); return k < 0 ? 0 : Math.round(100 * (K - k) / K); },
  points(rec) { return FDT.dxPoints(rec) + (rec.tx === true ? 50 : 0); },
  pattern(rec) {
    const sq = { w: "🟥", r: "🟩", s: "⬛", "": "⬜" };
    return rec.g.map(x => sq[x || ""]).join("") + (rec.tx == null ? "" : " " + (rec.tx ? "🟩" : "🟥"));
  },
  share(iso, rec, streak, lang) {
    const de = lang !== "en";
    return [(de ? "Fall des Tages " : "Case of the day ") + deDate(iso),
      (de ? "Hinweise " : "Clues ") + rec.g.map(x => ({ w: "🟥", r: "🟩", s: "⬛", "": "⬜" })[x || ""]).join("") +
      (rec.tx == null ? "" : (de ? " · Therapie " : " · Therapy ") + (rec.tx ? "🟩" : "🟥")),
      `${FDT.points(rec)} ${de ? "Punkte" : "points"}` + (streak > 1 ? ` · ${de ? "Serie" : "streak"} ${streak}` : "")].join("\n");
  },
  // consecutive days played (not from the archive), ending today or yesterday
  streak(hist, today) {
    let d = hist[today] && !hist[today].arch ? today : addDays(today, -1), n = 0;
    while (hist[d] && !hist[d].arch) { n++; d = addDays(d, -1); }
    return n;
  },
};

/* ---------------------------------------------------------------- Nachtdienst rules */
const SHIFT_MIN = 540;   // 22:00 -> 07:00
const LEVELS = {
  pj:  { de: "PJ", en: "Final-year student", real: 840, arrive: [55, 85], chain: 2, wait: 1.6, d: [1, 1, 2], jokers: 4, loss: 0.6, mult: 1 },
  ass: { de: "Assistenz", en: "Resident", real: 720, arrive: [42, 70], chain: 3, wait: 1.25, d: [1, 2, 2], jokers: 3, loss: 0.85, mult: 1.25 },
  fa:  { de: "Facharzt", en: "Specialist", real: 720, arrive: [34, 58], chain: 3, wait: 1.0, d: [2, 2, 3], jokers: 2, loss: 1, mult: 1.5 },
  oa:  { de: "Oberarzt", en: "Attending", real: 660, arrive: [28, 48], chain: 4, wait: 0.75, d: [2, 3, 3], jokers: 1, loss: 1.2, mult: 2 },
};
const URG_WAIT = { 1: 150, 2: 90, 3: 50 };   // game minutes a patient may wait before deteriorating (x level factor)
const ND = {
  SHIFT_MIN, LEVELS, URG_WAIT,
  newShift(level) {
    const L = LEVELS[level];
    return { level, t: 0, ruhe: 100, score: 0, jokers: L.jokers, coffee: 2, pause: 0, pats: [], done: 0, lost: 0, comps: 0,
             wrong: [], weak: {}, events: [], next: 6, over: false };
  },
  rate: st => SHIFT_MIN / LEVELS[st.level].real,           // game minutes per real second
  waitFor: (st, urg) => Math.round(URG_WAIT[urg] * LEVELS[st.level].wait),
  clock(t) { const m = (22 * 60 + Math.floor(t)) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; },
  admit(st, p) { p.state = "waiting"; p.arrived = st.t; p.deadline = st.t + ND.waitFor(st, p.urg); p.comps = p.comps || 0; st.pats.push(p); return p; },
  // answer to one task of the active patient; grade: "good" | "ok" | "bad"
  answer(st, p, grade, secs) {
    const L = LEVELS[st.level];
    if (grade === "bad") return ND.complicate(st, p, "wrong");
    const pts = Math.round((grade === "good" ? 100 + Math.max(0, 40 - Math.round(secs)) : 50) * L.mult);
    st.score += pts; return { kind: "ok", pts };
  },
  // patient finished all tasks of the chain
  discharge(st, p) { const L = LEVELS[st.level]; p.state = "done"; st.done++; st.ruhe = Math.min(100, st.ruhe + 5); const pts = Math.round(50 * L.mult); st.score += pts; return { kind: "done", pts }; },
  // wrong answer or waited too long: Ruhe drops, the patient comes back more urgent with a harder follow-up;
  // the third complication of one patient means transfer to intensive care (lost)
  complicate(st, p, why) {
    const L = LEVELS[st.level];
    st.comps++; p.comps = (p.comps || 0) + 1;
    st.ruhe = Math.max(0, st.ruhe - Math.round((why === "late" ? 10 : 14) * L.loss));
    if (p.comps >= 3) { p.state = "lost"; st.lost++; st.ruhe = Math.max(0, st.ruhe - Math.round(6 * L.loss)); if (st.ruhe <= 0) st.over = true; return { kind: "lost", why }; }
    p.urg = Math.min(3, (p.urg || 1) + 1); p.state = "waiting"; p.hard = true; p.deadline = st.t + ND.waitFor(st, p.urg);
    if (st.ruhe <= 0) st.over = true;
    return { kind: "comp", why };
  },
  joker(st) { if (st.jokers <= 0) return false; st.jokers--; st.score = Math.max(0, st.score - 30); return true; },
  coffee(st, realSec) { if (st.coffee <= 0 || st.pause > 0) return false; st.coffee--; st.pause = realSec || 20; return true; },
  // advance the clock by realSec seconds; returns events (late patients); the page adds arrivals when st.t >= st.next
  tick(st, realSec) {
    const ev = [];
    if (st.over) return ev;
    if (st.pause > 0) { st.pause = Math.max(0, st.pause - realSec); return ev; }
    st.t = Math.min(SHIFT_MIN, st.t + realSec * ND.rate(st));
    for (const p of st.pats) if (p.state === "waiting" && st.t > p.deadline) ev.push(Object.assign({ p }, ND.complicate(st, p, "late")));
    if (st.t >= SHIFT_MIN) st.over = true;
    return ev;
  },
  nextGap(st, r) { const a = LEVELS[st.level].arrive; return a[0] + (r || Math.random)() * (a[1] - a[0]); },
};

/* ---------------------------------------------------------------- text helpers */
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const strip = t => String(t || "").replace(/\s*\[\d+(?:\s*[,–-]\s*\d+)*\]/g, "").normalize("NFKC");
// mind-map text blocks: [a/b/c] alternatives shown muted, empty placeholders as …
const PH = /^(\s*|\.\.\.|…|Anzahl|Wert|Datum|Uhrzeit|Name|Beruf|x|n)$/i;
function fmt(t) {
  return esc(t).replace(/\[([^\]]*)\]/g, (_, a) => PH.test(a) ? "<span class=alt>…</span>" : `<span class=alt>${a.split("/").map(s => s.trim()).filter(Boolean).join(" / ")}</span>`)
    .replace(/▒▒▒/g, "<span class=mask>▒▒▒</span>").replace(/\n/g, "<br>");
}
function srcLine(sources, text, lang) {
  const m = String(text || "").match(/\[(\d+)/); if (!m || !sources) return "";
  const s = sources[m[1]]; return s ? tr("src", lang, esc(s.b), esc(s.p)) : "";
}

/* ---------------------------------------------------------------- links to SurgLib and the mind maps
   hub (https top window, also when framed by the hub): the SurgLib website under the hub's surglib/ path
   (absolute URL, so the hub does not take it for an app), mind maps hub-relative (the hub opens that app);
   file:// (also inside lockwrap's srcdoc iframe, which resolves relative links against the outer file): absolute
   local paths. Without a website page the old single file is the fallback. */
const LOCAL_SL = "file:///E:/SurgLib_Learn/", LOCAL_MM = "file:///E:/Dragon-Textbausteine/";
function hubBase() {
  try { const t = G.top.location; if (/^https?:$/.test(t.protocol)) return t.href.replace(/[#?].*$/, "").replace(/[^/]*$/, ""); } catch (e) { /* cross-origin top */ }
  try { if (/^https?:$/.test(G.location.protocol)) return G.location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, ""); } catch (e) { /* none */ }
  return null;
}
function links(base) {
  base = base === undefined ? hubBase() : base;
  return {
    hub: !!base,
    sl(ch, as, sec) {
      if (as) return (base ? base + "surglib/" : LOCAL_SL + "site/") + `${as}/${ch}/index.html` + (sec ? "#s-" + sec : "");
      return (base ? "Lernen/" : LOCAL_SL) + "SurgLib_Learn.html#" + ch + (sec ? "/" + sec : "");
    },
    // hub: mind maps are hub apps (a/*.bin), not files -> open the hub with #mindmaps / #nfa (also from games inside
    // the SurgLib website, whose base is <hub>/surglib/...); offline: the local Dragon files
    mm(file) {
      if (!base) return LOCAL_MM + file;
      const root = base.replace(/surglib\/.*$/, "").replace(/(Lernen|spiele)\/$/, "");
      return root + (/NFA/i.test(file) ? "#nfa" : "#mindmaps");
    },
  };
}

/* ---------------------------------------------------------------- task renderers (ported from lernquest run.html)
   render(host, task, done) -> controller {pick(i), go(), hint()}; done({grade, ok, pick}) runs when the player
   presses "Weiter" after the feedback. task.lang decides the strings. */
const L5 = "ABCDE";
function render(host, task, done) {
  const lg = task.lang || "en", ctl = { pick() {}, go() {}, hint() { return false; } };
  let finished = false;
  const head = `<div class="tk-head">${esc(task.head || "")}</div>`;
  const pre = (task.pre || "");
  const finish = (res, html) => {
    finished = true;
    host.insertAdjacentHTML("beforeend", `<div class="tk-fb ${res.grade}">${html}</div>${task.src ? `<div class="tk-src">${task.src}</div>` : ""}${task.link || ""}
      <button class="btn pri tk-go" type="button">${tr("next", lg)}</button>`);
    const go = host.querySelector(".tk-go"); go.focus({ preventScroll: true });
    go.onclick = () => { go.disabled = true; done(res); };
    ctl.go = () => go.click(); ctl.pick = () => {}; ctl.hint = () => false;
  };
  if (task.type === "mc" || task.type === "case") {
    const opts = task.type === "case" ? task.choices.map(c => c[0]) : task.opts;
    let picked = null; const off = new Set();
    const draw = () => {
      host.innerHTML = head + pre + `<div class="tk-q">${task.qhtml || esc(strip(task.stem))}</div>` + (task.hintHtml || "") + `<div class="tk-opts">` + opts.map((o, i) => {
        const cls = picked == null ? (off.has(i) ? "off" : "") : task.type === "case" ? (i === picked ? task.choices[i][2] : "") : i === task.a ? "right" : i === picked ? "wrong" : "";
        return `<button class="opt ${cls}" type="button" data-o="${i}" ${picked != null || off.has(i) ? "disabled" : ""}><b>${L5[i] || i + 1}</b><span>${esc(strip(o))}</span></button>`;
      }).join("") + `</div>`;
      host.querySelectorAll("[data-o]").forEach(x => x.onclick = () => choose(+x.dataset.o));
    };
    const choose = i => {
      if (picked != null || finished || i >= opts.length || off.has(i)) return;
      picked = i; draw();
      if (task.type === "case") {
        const c = task.choices[i], grade = c[2] === "good" ? "good" : c[2] === "ok" ? "ok" : "bad";
        if (task.srcOf) task.src = task.srcOf(c[3]);
        finish({ grade, ok: grade !== "bad", pick: i, next: c[1] }, `<b>${tr(grade, lg)}</b> ${esc(strip(c[3]))}`);
      } else {
        const ok = i === task.a, w = !ok && task.why && task.why[i] ? `<div class="tk-why">${tr("whyNot", lg)}${esc(strip(task.why[i]))}</div>` : "";
        finish({ grade: ok ? "good" : "bad", ok, pick: i }, `<b>${tr(ok ? "right" : "wrong", lg)}</b> ${ok ? "" : tr("rightIs", lg) + esc(strip(opts[task.a])) + ". "}${esc(strip(task.x || ""))}${w}`);
      }
    };
    ctl.pick = choose;
    ctl.hint = () => {
      if (picked != null) return false;
      const bad = task.type === "case" ? opts.map((o, i) => i).filter(i => task.choices[i][2] === "bad" && !off.has(i))
                                       : opts.map((o, i) => i).filter(i => i !== task.a && !off.has(i));
      if (!bad.length) return false;
      const n = Math.max(1, Math.floor(bad.length / 2)), gone = shuffle(bad).slice(0, n);
      gone.forEach(i => off.add(i));
      const w = gone.map(i => task.type === "case" ? task.choices[i][3] : (task.why || [])[i]).find(Boolean);
      task.hintHtml = `<div class="tk-hint"><b>${tr("hint", lg)}:</b> ${w ? tr("whyNot", lg) + "<i>" + esc(strip(opts[gone[0]])) + "</i>: " + esc(strip(w)) : "−" + gone.length}</div>`;
      draw(); return true;
    };
    draw();
  } else if (task.type === "order") {
    const items = task.items, order = shuffle(items.map((x, i) => i)); let sel = [];
    const draw = () => {
      host.innerHTML = head + pre + `<div class="tk-q">${esc(strip(task.q || tr("orderQ", lg)))}</div>` + (task.hintHtml || "") + `<div class="tk-opts">` +
        order.map((i, k) => `<button class="opt ${sel.includes(i) ? "sel" : ""}" type="button" data-o="${k}"><b>${sel.includes(i) ? sel.indexOf(i) + 1 : "·"}</b><span>${esc(strip(items[i]))}</span></button>`).join("") +
        `</div><button class="btn pri tk-check" type="button" ${sel.length === items.length ? "" : "disabled"}>${tr("check", lg)}</button>`;
      host.querySelectorAll("[data-o]").forEach(x => x.onclick = () => { const i = order[+x.dataset.o]; if (task.fixed && i < task.fixed) return; sel = sel.includes(i) ? sel.filter(y => y !== i) : sel.concat(i); draw(); });
      host.querySelector(".tk-check").onclick = check;
    };
    const check = () => {
      if (finished || sel.length !== items.length) return;
      const ok = sel.every((x, i) => x === i);
      host.innerHTML = head + `<div class="tk-q">${esc(strip(task.q || ""))}</div><ol class="tk-ol">${items.map(x => `<li>${esc(strip(x))}</li>`).join("")}</ol>`;
      finish({ grade: ok ? "good" : "bad", ok }, `<b>${tr(ok ? "right" : "wrong", lg)}</b> ${tr(ok ? "orderOk" : "orderBad", lg)}`);
    };
    ctl.pick = k => { const x = host.querySelectorAll("[data-o]")[k]; if (x && !finished) x.click(); };
    ctl.go = () => { if (!finished) check(); };
    ctl.hint = () => { if (task.fixed || finished) return false; task.fixed = 2; sel = [0, 1].concat(sel.filter(i => i > 1)); task.hintHtml = `<div class="tk-hint"><b>${tr("hint", lg)}:</b> ${tr("hintOrder", lg)}</div>`; draw(); return true; };
    draw();
  } else if (task.type === "img") {
    const t = task.t, media = t.svg ? t.svg : `<img src="${t.src}" alt="">`;
    host.innerHTML = head + pre + `<div class="tk-q">${esc(strip(t.prompt))}</div><div class="tk-sign">${tr(t.type === "angle" ? "angleHint" : "clickHint", lg)}</div>
      <div class="tk-stage">${media}</div>`;
    const st = host.querySelector(".tk-stage"), el = st.querySelector("svg, img");
    el.style.maxWidth = "100%"; el.style.height = "auto"; el.style.cursor = "crosshair"; el.style.display = "block";
    const pts = [];
    const dot = (x, y, c) => st.insertAdjacentHTML("beforeend", `<i class="tk-dot" style="left:${x}px;top:${y}px;background:${c}"></i>`);
    el.onclick = e => {
      if (finished) return;
      const r = el.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (t.type === "hotspot") {
        dot(px, py, "#e5534b");
        const ok = (t.targets || []).some(g => Math.hypot(px - g.x / 100 * r.width, py - g.y / 100 * r.height) <= g.r / 100 * r.width);
        (t.targets || []).forEach(g => st.insertAdjacentHTML("beforeend", `<i class="tk-ring" style="left:${g.x}%;top:${g.y}%;width:${2 * g.r / 100 * r.width}px;height:${2 * g.r / 100 * r.width}px"></i>`));
        finish({ grade: ok ? "good" : "bad", ok }, `<b>${tr(ok ? "right" : "wrong", lg)}</b> ${esc(strip(t.explanation))}`);
      } else if (t.type === "angle") {
        const p = el.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; pts.push(p.matrixTransform(el.getScreenCTM().inverse())); dot(px, py, "#e5534b");
        if (pts.length === 4) {
          const u = [pts[1].x - pts[0].x, pts[1].y - pts[0].y], w = [pts[3].x - pts[2].x, pts[3].y - pts[2].y];
          const a = Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)))) * 180 / Math.PI;
          const ok = Math.abs(a - t.answer) <= (t.tol || 7), NS = "http://www.w3.org/2000/svg";
          (t.axes || []).forEach(x => { const l = G.document.createElementNS(NS, "line"); [["x1", x[0]], ["y1", x[1]], ["x2", x[2]], ["y2", x[3]], ["stroke", "#4cc38a"], ["stroke-width", 3], ["stroke-dasharray", "8 6"]].forEach(([k, v]) => l.setAttribute(k, v)); el.appendChild(l); });
          finish({ grade: ok ? "good" : "bad", ok }, `<b>${tr(ok ? "right" : "wrong", lg)}</b> ${tr("angleRes", lg, Math.round(a), t.answer)} ${esc(strip(t.explanation))}`);
        }
      }
    };
    ctl.hint = () => { if (finished || t.type !== "hotspot" || task.hinted) return false; task.hinted = true;
      const g = (t.targets || [])[0]; if (!g) return false;
      st.insertAdjacentHTML("beforeend", `<i class="tk-zone" style="left:${Math.max(0, g.x - 25)}%;top:${Math.max(0, g.y - 25)}%;width:50%;height:50%"></i>`);
      host.querySelector(".tk-sign").insertAdjacentHTML("beforeend", ` <b>${tr("hint", lg)}:</b> ${lg === "de" ? "im markierten Bereich." : "inside the marked area."}`); return true; };
  }
  return ctl;
}

/* ---------------------------------------------------------------- sound (off by default; tiny WebAudio beeps) */
let AC = null;
function beep(kind, on) {
  if (!on) return;
  try {
    AC = AC || new (G.AudioContext || G.webkitAudioContext)();
    const seq = { pager: [[880, .09], [0, .05], [880, .09], [0, .05], [1175, .14]], ok: [[660, .08], [990, .12]], bad: [[220, .22]], end: [[523, .12], [659, .12], [784, .2]] }[kind] || [[600, .1]];
    let t = AC.currentTime;
    for (const [f, d] of seq) {
      if (f) { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); }
      t += d;
    }
  } catch (e) { /* no audio */ }
}

const API = { T, tr, KEY, load, save, onRemote, hash, rng, shuffle, isoDay, dayNum, addDays, deDate, FDT, ND, links, esc, strip, fmt, srcLine, render, beep };
if (typeof module !== "undefined" && module.exports) module.exports = API; else G.SP = API;
})(typeof window !== "undefined" ? window : globalThis);
