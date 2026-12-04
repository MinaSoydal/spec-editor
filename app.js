"use strict";

/* ---------- Szimbólum táblák ---------- */

// \parancs → szimbólum (kis- és nagybetű számít)
const CMDS = {
  A: "∀", forall: "∀", E: "∃", exists: "∃",
  in: "∈", notin: "∉", and: "∧", or: "∨", not: "¬",
  N: "ℕ", Z: "ℤ", R: "ℝ", Q: "ℚ", C: "ℂ", L: "𝕃", S: "𝕊", K: "𝕂",
  sum: "Σ", prod: "Π", empty: "∅", sub: "⊆", subset: "⊂", cup: "∪", cap: "∩",
  x: "×", times: "×", inf: "∞", le: "≤", ge: "≥", ne: "≠", eq: "≡",
  to: "→", imp: "⇒", iff: "⇔", def: "≔",
  lfloor: "⌊", rfloor: "⌋", lceil: "⌈", rceil: "⌉",
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", lambda: "λ", pi: "π", sigma: "σ",
};

// Egyszerű karaktersorozat cserék – a sorrend számít!
const PAIRS = [
  ["<=>", "⇔"], ["≤>", "⇔"], ["<->", "↔"], ["=>", "⇒"], ["->", "→"],
  ["<=", "≤"], [">=", "≥"], ["!=", "≠"], ["/\\", "∧"], ["\\/", "∨"],
];

const TOOLBAR = [
  { name: "Címkék", items: ["Be:", "Ki:", "Ef:", "Uf:", "Sa:", "Def:"], label: true },
  { name: "Logika", items: ["∀", "∃", "∧", "∨", "¬", "→", "⇒", "⇔"] },
  { name: "Halmazok", items: ["∈", "∉", "⊆", "∪", "∩", "∅", "×"] },
  { name: "Típusok", items: ["ℕ", "ℤ", "ℝ", "𝕃", "𝕊", "𝕂"] },
  { name: "Relációk", items: ["≤", "≥", "≠", "≡"] },
  { name: "Egyéb", items: ["Σ", "Π", "∞", "⌊", "⌋", "⌈", "⌉", "[1..n]"] },
  { name: "Függvények", items: ["SZUMMA", "DARAB", "MAX", "MIN", "VAN", "MINDEN", "KERES", "KIVÁLASZT", "KIVÁLOGAT", "MÁSOL"], label: true },
];

const KEYWORDS = ["SZUMMA", "DARAB", "MAXIND", "MININD", "MAX", "MIN", "VAN", "MINDEN", "KERES",
  "KIVÁLASZT", "KIVÁLOGAT", "MÁSOL", "ELSŐ", "UTOLSÓ", "mod", "div", "ha", "különben"];

const TEMPLATES = {
  "Összegzés": `Feladat: Összegzés
Be: n∈ℕ, x∈ℤ[1..n]
Ki: s∈ℤ
Ef: -
Uf: s=SZUMMA(i=1..n, x[i])`,
  "Megszámolás": `Feladat: Megszámolás
Be: n∈ℕ, x∈ℤ[1..n]
Ki: db∈ℕ
Ef: -
Uf: db=DARAB(i=1..n, T(x[i]))`,
  "Maximumkiválasztás": `Feladat: Maximumkiválasztás
Be: n∈ℕ, x∈ℤ[1..n]
Ki: maxind∈ℕ, maxért∈ℤ
Ef: n>0
Uf: (maxind,maxért)=MAX(i=1..n, x[i])`,
  "Eldöntés": `Feladat: Eldöntés
Be: n∈ℕ, x∈ℤ[1..n]
Ki: van∈𝕃
Ef: -
Uf: van=VAN(i=1..n, T(x[i]))`,
  "Mind eldöntés": `Feladat: Mind eldöntés
Be: n∈ℕ, x∈ℤ[1..n]
Ki: mind∈𝕃
Ef: -
Uf: mind=MINDEN(i=1..n, T(x[i]))`,
  "Keresés": `Feladat: Keresés
Be: n∈ℕ, x∈ℤ[1..n]
Ki: van∈𝕃, ind∈ℕ
Ef: -
Uf: (van,ind)=KERES(i=1..n, T(x[i]))`,
  "Kiválasztás": `Feladat: Kiválasztás
Be: n∈ℕ, x∈ℤ[1..n]
Ki: ind∈ℕ
Ef: ∃i∈[1..n]:(T(x[i]))
Uf: ind=KIVÁLASZT(i≥1, T(x[i]))`,
  "Másolás": `Feladat: Másolás
Be: n∈ℕ, x∈ℤ[1..n]
Ki: y∈ℤ[1..n]
Ef: -
Uf: y=MÁSOL(i=1..n, f(x[i]))`,
  "Kiválogatás": `Feladat: Kiválogatás
Be: n∈ℕ, x∈ℤ[1..n]
Ki: db∈ℕ, y∈ℤ[1..db]
Ef: -
Uf: (db,y)=KIVÁLOGAT(i=1..n, T(x[i]), x[i])`,
  "Kvantoros alak (példa)": `Feladat: Rendezett-e a sorozat?
Be: n∈ℕ, x∈ℤ[1..n]
Ki: rendezett∈𝕃
Ef: -
Uf: rendezett = ∀i∈[1..n-1]:(x[i] ≤ x[i+1])`,
};

const DEFAULT_TEXT = `Feladat: Hány pozitív szám van egy sorozatban, és van-e köztük páros?
Be: n∈ℕ, x∈ℤ[1..n]
Ki: db∈ℕ, van∈𝕃
Ef: -
Uf: db=DARAB(i=1..n, x[i]>0) ∧
    van=VAN(i=1..n, x[i]>0 ∧ páros(x[i]))
Def: páros: ℤ→𝕃, páros(a) = (a mod 2 = 0)

// Gépelj: \\A → ∀, \\in → ∈, <= → ≤, \\N → ℕ, x_i → alsó index
`;

/* ---------- DOM ---------- */

const $ = (s) => document.querySelector(s);
const ed = $("#editor");
const preview = $("#preview");
const warnings = $("#warnings");
const STORE = "specEditor.text";

/* ---------- Szöveg beszúrás (visszavonható) ---------- */

function insertAt(start, end, text) {
  ed.focus();
  ed.setSelectionRange(start, end);
  const ok = document.execCommand && document.execCommand("insertText", false, text);
  if (!ok) {
    ed.setRangeText(text, start, end, "end");
    ed.dispatchEvent(new Event("input"));
  }
}

function insertSymbol(sym, isLabel) {
  let { selectionStart: s, selectionEnd: e, value } = ed;
  let text = sym;
  if (isLabel && sym.endsWith(":")) {
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    text = (value.slice(lineStart, s).trim() ? "\n" : "") + sym + " ";
  } else if (isLabel) {
    text = sym + "(i=1..n, )";
    insertAt(s, e, text);
    const caret = s + text.length - 1;
    ed.setSelectionRange(caret, caret);
    return;
  }
  insertAt(s, e, text);
}

/* ---------- Automatikus csere gépelés közben ---------- */

let replacing = false;
function autoReplace(ev) {
  if (replacing) return;
  if (ev.inputType && !ev.inputType.startsWith("insert")) return;
  const pos = ed.selectionStart;
  if (pos !== ed.selectionEnd) return;
  const before = ed.value.slice(Math.max(0, pos - 24), pos);

  const m = before.match(/\\([A-Za-z]+)([^A-Za-z])$/);
  if (m && CMDS[m[1]]) {
    const start = pos - m[0].length;
    replacing = true;
    insertAt(start, pos - 1, CMDS[m[1]]);
    replacing = false;
    const caret = start + CMDS[m[1]].length + 1;
    ed.setSelectionRange(caret, caret);
    return;
  }
  for (const [k, v] of PAIRS) {
    if (before.endsWith(k)) {
      replacing = true;
      insertAt(pos - k.length, pos, v);
      replacing = false;
      return;
    }
  }
}

function convertAll(text) {
  text = text.replace(/\\([A-Za-z]+)(?![A-Za-z])/g, (all, name) => CMDS[name] ?? all);
  for (const [k, v] of PAIRS) text = text.split(k).join(v);
  return text;
}

/* ---------- Előnézet ---------- */

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const kwRe = new RegExp(`(?<![\\p{L}\\d])(${KEYWORDS.join("|")})(?![\\p{L}\\d])`, "gu");
const setRe = /([ℕℤℝℚℂ𝕃𝕊𝕂])/gu;

function inline(s) {
  s = esc(s);
  s = s.replace(/_\{([^}]*)\}/g, "<sub>$1</sub>").replace(/_([\p{L}\d]+)/gu, "<sub>$1</sub>");
  s = s.replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/\^([\p{L}\d]+)/gu, "<sup>$1</sup>");
  s = s.replace(kwRe, '<span class="kw">$1</span>');
  s = s.replace(setRe, '<span class="set">$1</span>');
  return s;
}

const LABELS = { be: "Be", ki: "Ki", ef: "Ef", uf: "Uf", sa: "Sa", def: "Def" };

function render(text) {
  const out = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) { out.push('<div class="section-gap"></div>'); continue; }
    const c = line.match(/^\s*\/\/(.*)$/);
    if (c) { out.push(`<div class="comment">${esc(c[1].trim())}</div>`); continue; }
    const t = line.match(/^\s*feladat\s*:\s*(.*)$/i);
    if (t) { out.push(`<div class="title">${esc(t[1])}</div>`); continue; }
    const m = line.match(/^\s*(be|ki|ef|uf|sa|def)\s*:\s?(.*)$/i);
    if (m) {
      out.push(`<div class="row"><div class="label">${LABELS[m[1].toLowerCase()]}:</div><div class="cont">${inline(m[2])}</div></div>`);
    } else {
      out.push(`<div class="row"><div></div><div class="cont">${inline(line.trim())}</div></div>`);
    }
  }
  preview.innerHTML = out.join("");
}

/* ---------- Ellenőrzés ---------- */

function check(text) {
  const w = [];
  const code = text.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  for (const lab of ["Be", "Ki", "Ef", "Uf"]) {
    if (!new RegExp(`^\\s*${lab}\\s*:`, "im").test(code)) w.push(`Hiányzik a(z) „${lab}:” rész.`);
  }
  const pairs = { "(": ")", "[": "]", "{": "}" };
  const closers = { ")": "(", "]": "[", "}": "{" };
  code.split("\n").forEach((line, i) => {
    const stack = [];
    // [a..b) félig nyitott intervallumot nem jelzünk hibának
    for (const ch of line) {
      if (pairs[ch]) stack.push(ch);
      else if (closers[ch]) {
        if (stack.length && (stack[stack.length - 1] === closers[ch] || (ch === ")" && stack[stack.length - 1] === "["))) stack.pop();
        else { w.push(`${i + 1}. sor: fölösleges „${ch}”.`); break; }
      }
    }
    if (stack.length && !/(∧|∨|,|\(|=)\s*$/.test(line)) w.push(`${i + 1}. sor: lezáratlan „${stack.join(" ")}”.`);
    for (const u of line.matchAll(/\\([A-Za-z]+)/g)) w.push(`${i + 1}. sor: ismeretlen parancs „\\${u[1]}”.`);
  });
  warnings.innerHTML = w.map((x) => `<li>${esc(x)}</li>`).join("");
  $("#check-summary").textContent = w.length ? `⚠️ ${w.length} figyelmeztetés` : "✓ Rendben";
}

/* ---------- Frissítés, mentés ---------- */

let saveTimer;
function update() {
  render(ed.value);
  check(ed.value);
  $("#status-save").textContent = "Mentés…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    localStorage.setItem(STORE, ed.value);
    $("#status-save").textContent = "Mentve";
  }, 400);
}

function updatePos() {
  const before = ed.value.slice(0, ed.selectionStart).split("\n");
  $("#status-pos").textContent = `${before.length}:${before[before.length - 1].length + 1}`;
}

/* ---------- Eseménykezelők ---------- */

ed.addEventListener("input", (e) => { autoReplace(e); update(); updatePos(); });
["keyup", "click", "select"].forEach((t) => ed.addEventListener(t, updatePos));

ed.addEventListener("paste", (e) => {
  const txt = e.clipboardData?.getData("text/plain");
  if (txt == null) return;
  e.preventDefault();
  replacing = true;
  insertAt(ed.selectionStart, ed.selectionEnd, convertAll(txt));
  replacing = false;
});

ed.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    e.preventDefault();
    insertAt(ed.selectionStart, ed.selectionEnd, "    ");
  }
});

// Eszköztár
const tb = $("#toolbar");
for (const g of TOOLBAR) {
  const div = document.createElement("div");
  div.className = "group";
  div.title = g.name;
  for (const sym of g.items) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = sym;
    if (g.label) b.style.font = "600 .8rem Inter, sans-serif";
    b.addEventListener("mousedown", (e) => e.preventDefault());
    b.addEventListener("click", () => insertSymbol(sym, g.label));
    div.appendChild(b);
  }
  tb.appendChild(div);
}

// Sablonok
const sel = $("#templates");
for (const name of Object.keys(TEMPLATES)) sel.add(new Option(name, name));
sel.addEventListener("change", () => {
  const t = TEMPLATES[sel.value];
  sel.value = "";
  if (!t) return;
  const end = ed.value.length;
  const prefix = ed.value.trim() ? "\n\n" : "";
  insertAt(end, end, prefix + t + "\n");
});

// Másolás / letöltés / megnyitás / nyomtatás
$("#btn-copy").addEventListener("click", async () => {
  await navigator.clipboard.writeText(ed.value);
  flash("#btn-copy", "✅ Másolva");
});
$("#btn-download").addEventListener("click", () => {
  const blob = new Blob([ed.value], { type: "text/plain;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "specifikacio.txt" });
  a.click();
  URL.revokeObjectURL(a.href);
});
$("#file-open").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const txt = convertAll(await f.text());
  replacing = true;
  insertAt(0, ed.value.length, txt);
  replacing = false;
  e.target.value = "";
});
$("#btn-print").addEventListener("click", () => window.print());

function flash(sel, text) {
  const b = $(sel), old = b.textContent;
  b.textContent = text;
  setTimeout(() => (b.textContent = old), 1200);
}

// Súgó
const helpTable = $("#help-table");
const seen = new Set();
for (const [k, v] of Object.entries(CMDS)) {
  helpTable.insertAdjacentHTML("beforeend", `<div><code>\\${esc(k)}</code><span>${v}</span></div>`);
  seen.add(v);
}
for (const [k, v] of PAIRS) {
  if (k.startsWith("≤")) continue;
  helpTable.insertAdjacentHTML("beforeend", `<div><code>${esc(k)}</code><span>${v}</span></div>`);
}
$("#btn-help").addEventListener("click", () => $("#help").showModal());

// Téma
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  $("#btn-theme").textContent = t === "dark" ? "☀️" : "🌙";
  localStorage.setItem("specEditor.theme", t);
}
$("#btn-theme").addEventListener("click", () =>
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
setTheme(localStorage.getItem("specEditor.theme") ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

// Indítás
ed.value = localStorage.getItem(STORE) ?? DEFAULT_TEXT;
update();
updatePos();
