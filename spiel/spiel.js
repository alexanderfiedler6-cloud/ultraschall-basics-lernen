/* Schockraum-Sono: Spielablauf. Nutzt SP.render aus spiele_core.js (Anki/spiele), FAELLE aus faelle.js, DATEN aus daten.js.
   Punkte: gute Entscheidung 100, vertretbar 50, falsch 0; Tipp vom Oberarzt -30; Zeitbonus je Fall.
   Abzeichen: Fall ohne Fehler und ohne Tipp gelöst. Stand im Browser (localStorage), nichts wird gesendet. */
(function () {
const SP = window.SP, F = window.FAELLE, D = window.DATEN;
const BASE = window.BILD_BASE || "../bilder/frei/", SCHEMA = window.SCHEMA_BASE || "schema/";
const KEY = "schockraum-sono-v1";
const $ = s => document.querySelector(s), app = $("#app");
const esc = SP.esc;
const ohneKeys = t => String(t || "").replace(/\s*\[[a-z][a-z0-9_]*\]/g, "");
let st = load(), lauf = null;

function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { team: "", best: {}, badges: {} }; } catch (e) { return { team: "", best: {}, badges: {} }; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* privates Fenster */ } }

function credit(id) {
  const b = D.bilder[id]; if (!b) return "";
  return `Bild: ${esc(b.urheber)}, <a href="${esc(b.seite)}" target="_blank" rel="noopener">Wikimedia Commons</a>, ${esc(b.lizenz)}`;
}
function quellen(keys) {
  const k = (keys || []).filter(x => D.quellen[x]);
  return k.length ? "Quelle: " + k.map(x => esc(D.quellen[x].kurz)).join("; ") : "";
}
function medienHtml(a) {
  if (a.bild) return `<figure class="sb-fig"><img src="${BASE + D.bilder[a.bild].datei}" alt="${esc(D.bilder[a.bild].titel)}"><figcaption>${credit(a.bild)}</figcaption></figure>`;
  if (a.schema) return `<figure class="sb-fig"><img src="${SCHEMA + a.schema}" alt="Schemazeichnung"><figcaption>Eigene Schemazeichnung (kein echtes Ultraschallbild)</figcaption></figure>`;
  return "";
}
function srcHtml(a, extra) {
  return [extra, quellen(a.q), a.bild && a.type === "img" ? credit(a.bild) : ""].filter(Boolean).join("<br>");
}

function baue(a, nr, n) {
  const head = `${a.head} · ${nr}/${n}`, base = { lang: "de", head };
  if (a.type === "mc") {
    const idx = SP.shuffle(a.opts.map((o, i) => i));
    return { ...base, type: "mc", stem: a.stem, opts: idx.map(i => a.opts[i]), a: idx.indexOf(a.a),
      why: a.why ? idx.map(i => a.why[i]) : null, x: ohneKeys(a.x), pre: medienHtml(a), src: srcHtml(a) };
  }
  if (a.type === "case") {
    const ch = SP.shuffle(a.choices).map(c => [c[0], c[1], c[2], ohneKeys(c[3])]);
    return { ...base, type: "case", stem: a.stem, choices: ch, pre: medienHtml(a), src: srcHtml(a) };
  }
  if (a.type === "order") return { ...base, type: "order", q: a.frage, items: a.items, src: srcHtml(a, esc(ohneKeys(a.x))) };
  if (a.type === "img") {
    const src = a.bild ? BASE + D.bilder[a.bild].datei : SCHEMA + a.schema;
    const loes = a.loesung ? `<figure class="sb-fig sb-loes"><img src="${BASE + D.bilder[a.loesung].datei}" alt="Lösungsbild"><figcaption>Lösungsbild. ${credit(a.loesung)}</figcaption></figure>` : "";
    return { ...base, type: "img", t: { type: "hotspot", src, prompt: a.prompt, targets: a.targets, explanation: a.explanation },
      pre: a.schema ? `<div class="sb-schema">Eigene Schemazeichnung (kein echtes Ultraschallbild)</div>` : "", src: srcHtml(a) + loes };
  }
}

const PUNKTE = { good: 100, ok: 50, bad: 0 };

function start() {
  const geloest = F.filter(f => st.best[f.id] != null).length;
  const gesamt = F.reduce((s, f) => s + (st.best[f.id] || 0), 0);
  app.innerHTML = `
    <section class="sb-card">
      <h1>Schockraum-Sono</h1>
      <p>Sechs kurze Fälle aus Schockraum, Notaufnahme und Station. Du schallst, entscheidest und lernst dabei FAST, eFAST, Abdomen und Lunge. Pro Fall läuft die Uhr; ein Tipp vom Oberarzt kostet 30 Punkte.</p>
      <label class="sb-team">Team oder Name <input id="team" maxlength="30" value="${esc(st.team)}" placeholder="z. B. Team Morison"></label>
      <p class="mut small">Gelöst: ${geloest}/${F.length} · Bestpunkte gesamt: ${gesamt}</p>
    </section>
    <div class="sb-grid">${F.map((f, i) => `
      <button class="sb-fall" data-f="${i}">
        <span class="sb-ort">${esc(f.ort)}</span><b>${esc(f.titel)}</b>
        <span class="mut small">${f.aufgaben.length} Aufgaben${st.best[f.id] != null ? " · Best " + st.best[f.id] : ""}${st.badges[f.id] ? " · ★ " + esc(f.badge) : ""}</span>
      </button>`).join("")}
    </div>
    <p class="mut small">Lernspiel für die Lehre. Kein Ersatz für einen zertifizierten Kurs, keine klinische Entscheidungshilfe. Schemata sind als solche gekennzeichnet.</p>`;
  $("#team").oninput = e => { st.team = e.target.value.trim(); save(); };
  app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => fall(+b.dataset.f));
}

function fall(i) {
  const f = F[i];
  lauf = { i, k: 0, punkte: 0, tipps: 0, fehler: 0, t0: Date.now() };
  app.innerHTML = `<section class="sb-card"><span class="sb-ort">${esc(f.ort)}</span><h2>${esc(f.titel)}</h2><p>${esc(f.setting)}</p>
    <button class="btn pri" id="los">Los geht's</button> <button class="btn ghost" id="zur">Zurück</button></section>`;
  $("#los").onclick = () => aufgabe(); $("#zur").onclick = start;
}

let ctl = null;
function aufgabe() {
  const f = F[lauf.i], a = f.aufgaben[lauf.k];
  app.innerHTML = `<div class="sb-bar"><span>${esc(f.titel)}</span><span id="uhr">0 s</span><span>${lauf.punkte} Punkte</span>
    <button class="btn ghost small" id="tipp">Tipp (-30)</button></div><section class="sb-card" id="host"></section>`;
  const host = $("#host");
  ctl = SP.render(host, baue(a, lauf.k + 1, f.aufgaben.length), res => {
    lauf.punkte += PUNKTE[res.grade] || 0; if (!res.ok) lauf.fehler++;
    lauf.k++; lauf.k < f.aufgaben.length ? aufgabe() : ende();
  });
  $("#tipp").onclick = () => { if (ctl.hint()) { lauf.tipps++; lauf.punkte -= 30; $("#tipp").disabled = true; } else $("#tipp").textContent = "Kein Tipp"; };
}

function ende() {
  const f = F[lauf.i], sek = Math.round((Date.now() - lauf.t0) / 1000);
  const bonus = Math.max(0, Math.round((f.aufgaben.length * 45 - sek) / 2));
  const total = Math.max(0, lauf.punkte + bonus), perfekt = lauf.fehler === 0 && lauf.tipps === 0;
  st.best[f.id] = Math.max(st.best[f.id] || 0, total); if (perfekt) st.badges[f.id] = true; save();
  SP.beep && SP.beep(perfekt ? "good" : "ok", true);
  app.innerHTML = `<section class="sb-card"><h2>${esc(f.titel)}: geschafft</h2>
    <p class="sb-big">${total} Punkte</p>
    <p class="mut">${lauf.punkte} aus Antworten · ${bonus} Zeitbonus (${sek} s) · ${lauf.fehler} Fehler · ${lauf.tipps} Tipps</p>
    ${perfekt ? `<p class="sb-badge">★ Abzeichen: ${esc(f.badge)}</p>` : `<p class="mut">Ohne Fehler und ohne Tipp gibt es das Abzeichen „${esc(f.badge)}“.</p>`}
    <button class="btn pri" id="next">${lauf.i + 1 < F.length ? "Nächster Fall" : "Zur Übersicht"}</button>
    <button class="btn ghost" id="menu">Übersicht</button>
    <button class="btn ghost" id="copy">Ergebnis kopieren</button></section>`;
  $("#next").onclick = () => lauf.i + 1 < F.length ? fall(lauf.i + 1) : start();
  $("#menu").onclick = start;
  $("#copy").onclick = () => { const t = `${st.team || "Team"}: ${f.titel} ${total} Punkte${perfekt ? " ★" : ""}`; navigator.clipboard && navigator.clipboard.writeText(t); $("#copy").textContent = "Kopiert"; };
}

setInterval(() => { const u = $("#uhr"); if (u && lauf) u.textContent = Math.round((Date.now() - lauf.t0) / 1000) + " s"; }, 500);
document.addEventListener("keydown", e => {
  if (!ctl || e.target.tagName === "INPUT") return;
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); ctl.go(); }
  else if (/^[1-5]$/.test(e.key)) ctl.pick(+e.key - 1);
});
start();
})();
