/**
 * Prüft, ob die Zitate in den Belegen wirklich so in der Quelle stehen.
 *
 *   node docs/zitate-pruefen.js
 *   node docs/zitate-pruefen.js --bericht zitate-bericht.txt
 *   node docs/zitate-pruefen.js --frisch
 *
 * `belege-pruefen.js` klärt, ob ein Beleg noch am Text hängt. Dieses Skript
 * klärt die andere Hälfte: Jeder Beleg nennt in `stelle` die Fundstelle, oft
 * mit einem wörtlichen Zitat in « ». Quellen ändern sich, vor allem Wikipedia.
 * Darum wird jede Quelle neu geholt und jedes Zitat darin gesucht.
 *
 * Verglichen wird ohne Gross- und Kleinschreibung, ohne Satzzeichen und ohne
 * Leerzeichen, `ß` gilt als `ss`. Auslassungen (`…`, `[…]`) trennen ein Zitat
 * in Stücke, jedes Stück muss für sich vorkommen.
 *
 * Ergebnis pro Beleg:
 *
 *  - **wörtlich**: Jedes Stück steht so auf der Seite.
 *  - **wörtlich mit Zweitartikel**: Ein Stück steht in einem Artikel, den die
 *    `stelle` beim Namen nennt («im Artikel «…»»), nicht auf der verlinkten Seite.
 *  - **leicht abweichend**: Mindestens 55 Prozent der Dreiwortfolgen stimmen.
 *    Meist wurde die Quelle umformuliert oder das Zitat gekürzt. Nachlesen.
 *  - **offen**: Nicht gefunden. Entweder stammt das Zitat aus einer Zweitquelle,
 *    die hier nicht geholt wird, oder es stimmt nicht mehr. Nachlesen.
 *  - **nicht abrufbar**: Die Quelle liess sich nicht holen (PDF, Sperre, Ausfall).
 *
 * Nicht als Zitat gelten Wörter aus dem eigenen Lerntext, der Anker selbst und
 * früherer Wortlaut («Vorher stand hier …»). Buchbelege ohne `url` werden nur
 * gezählt, ein gedrucktes Werk lässt sich nicht abrufen.
 *
 * Das Skript ist eine Lesehilfe, keine Schranke. «leicht abweichend» und «offen»
 * sind Aufträge zum Nachlesen, keine Fehler. Darum endet es immer mit Code 0.
 *
 * Wikipedia drosselt schnell. Die Seiten werden deshalb als Wikitext in Paketen
 * zu 40 Titeln geholt, mit Pause dazwischen. Alles Geholte liegt sieben Tage im
 * Zwischenspeicher (Temp-Ordner des Systems, nicht im Repo). `--frisch` leert ihn.
 * Der erste Lauf dauert etwa zwei Minuten.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");

const REPO = path.resolve(__dirname, "..");
const INDEX = path.join(__dirname, "quellenauftrag-index.json");
const BELEGE_TS = path.join(REPO, "src/app/lernen/lernseite-2/_data/belege.ts");
const CACHE = path.join(os.tmpdir(), "ki26-zitate-cache");
const CACHE_TAGE = 7;
const UA = "ki-lernumgebung Zitatpruefung";
const FEHLT = "@@FEHLT@@";

const args = process.argv.slice(2);
const berichtIdx = args.indexOf("--bericht");
const BERICHT = berichtIdx >= 0 ? args[berichtIdx + 1] : null;
if (berichtIdx >= 0 && !BERICHT) {
  console.error("--bericht braucht einen Dateinamen.");
  process.exit(1);
}

if (!fs.existsSync(INDEX)) {
  console.error("Index fehlt. Zuerst: node docs/quellenauftrag.js");
  process.exit(1);
}
if (args.includes("--frisch")) fs.rmSync(CACHE, { recursive: true, force: true });
fs.mkdirSync(CACHE, { recursive: true });

const index = JSON.parse(fs.readFileSync(INDEX, "utf8"));
const src = fs.readFileSync(BELEGE_TS, "utf8");

const FELD = /\b([a-zA-Z]+):\s*("(?:[^"\\]|\\.)*")/g;
function felder(block) {
  const o = {};
  let m;
  FELD.lastIndex = 0;
  while ((m = FELD.exec(block))) o[m[1]] = JSON.parse(m[2]);
  return o;
}
function teil(name) {
  const i = src.indexOf("export const " + name);
  if (i < 0) return [];
  const ende = src.indexOf("\n];", i);
  return src
    .slice(i, ende < 0 ? undefined : ende)
    .split(/\r?\n  \{/)
    .slice(1)
    .map(felder);
}
const belege = teil("BELEGE").filter((b) => b.id && (b.url || b.titel));

/* ── Text aus HTML und Wikitext ─────────────────────────────────────────── */

const ENT = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", shy: "", thinsp: " ",
  ndash: "–", mdash: "—", hellip: "…", laquo: "«", raquo: "»",
  ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", bdquo: "„",
  auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß",
};
function entities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-zA-Z]+);/g, (m, n) => (n in ENT ? ENT[n] : m));
}
function html2text(h) {
  return entities(
    h
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<sup[^>]*class="[^"]*reference[^"]*"[\s\S]*?<\/sup>/gi, "")
      .replace(/<[^>]+>/g, " "),
  );
}
/* Fussnoten und Bildlegenden bleiben im Text: Belege zitieren auch daraus.
 * Vorlagen werden von innen nach aussen aufgelöst, ihre Parameterwerte bleiben. */
function wikitext2text(t) {
  t = t.replace(/<!--[\s\S]*?-->/g, " ");
  t = t.replace(/<ref[^>]*\/>/gi, " ").replace(/<\/?ref[^>]*>/gi, " ¶ ");
  for (let n = 0; n < 12; n++) {
    const vor = t;
    t = t.replace(/\{\{([^{}]*)\}\}/g, (_, inhalt) => {
      const teile = inhalt.split("|");
      if (teile.length === 1) return " ";
      return (
        " " +
        teile
          .slice(1)
          .map((p) => p.replace(/^\s*[\wäöüÄÖÜ -]{1,25}\s*=\s*/, ""))
          .join(" ") +
        " "
      );
    });
    if (t === vor) break;
  }
  for (let n = 0; n < 4; n++) {
    t = t.replace(/\[\[([^\[\]]*)\]\]/g, (_, inhalt) => {
      const p = inhalt.split("|");
      return p.length === 1 ? p[0] : p.slice(1).join(" ");
    });
  }
  t = t.replace(/\[https?:\/\/\S+\s+([^\]]*)\]/g, "$1").replace(/\[https?:\/\/\S+\]/g, " ");
  t = t.replace(/'{2,}/g, "").replace(/<[^>]+>/g, " ").replace(/[|!{}]/g, " ");
  return entities(t);
}

const glatt = (s) => s.normalize("NFKC").toLowerCase().replace(/ß/g, "ss").replace(/­/g, "");
const norm = (s) => glatt(s).replace(/[^\p{L}\p{N}]+/gu, "");
const woerter = (s) => glatt(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/* ── Holen und zwischenspeichern ────────────────────────────────────────── */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cpfad = (key) =>
  path.join(CACHE, crypto.createHash("sha1").update(key).digest("hex").slice(0, 16) + ".txt");
function imCache(key) {
  const p = cpfad(key);
  if (!fs.existsSync(p)) return false;
  return Date.now() - fs.statSync(p).mtimeMs < CACHE_TAGE * 86400000;
}

async function holeWiki(lang, titel) {
  const offen = titel.filter((t) => !imCache(`wiki:${lang}:${t}`));
  for (let i = 0; i < offen.length; i += 40) {
    const paket = offen.slice(i, i + 40);
    const url =
      `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2` +
      `&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=` +
      encodeURIComponent(paket.join("|"));
    let j = null;
    for (let versuch = 0; versuch < 8 && !j; versuch++) {
      const r = await fetch(url, { headers: { "user-agent": UA } }).catch(() => null);
      if (r && r.ok) {
        j = await r.json();
      } else {
        console.log(`  Wikipedia antwortet nicht (${r ? r.status : "Netz"}), warte 30 Sekunden …`);
        await sleep(30000);
      }
    }
    if (!j) {
      console.log(`  Paket ${lang} ab Titel ${i + 1} fehlgeschlagen.`);
      for (const t of paket) fs.writeFileSync(cpfad(`wiki:${lang}:${t}`), FEHLT + " Wikipedia gedrosselt");
      continue;
    }
    const um = new Map();
    for (const n of j.query.normalized || []) um.set(n.from, n.to);
    for (const r of j.query.redirects || []) um.set(r.from, r.to);
    const seiten = new Map((j.query.pages || []).map((p) => [p.title, p]));
    for (const t of paket) {
      let ziel = t.replace(/_/g, " ");
      for (let k = 0; k < 4 && um.has(ziel); k++) ziel = um.get(ziel);
      const p = seiten.get(ziel);
      const inhalt = p && p.revisions ? p.revisions[0].slots.main.content : null;
      fs.writeFileSync(
        cpfad(`wiki:${lang}:${t}`),
        inhalt === null ? FEHLT + " Seite fehlt" : wikitext2text(inhalt),
      );
    }
    console.log(`  Wikipedia ${lang}: ${Math.min(i + 40, offen.length)}/${offen.length} Seiten`);
    if (i + 40 < offen.length) await sleep(9000);
  }
}

async function holeWeb(u) {
  if (imCache(u)) return;
  let txt = FEHLT + " ";
  try {
    const r = await fetch(u, {
      headers: { "user-agent": UA, "accept-language": "de,en;q=0.8" },
      redirect: "follow",
      signal: AbortSignal.timeout(45000),
    });
    const typ = r.headers.get("content-type") || "";
    if (!r.ok) txt += "HTTP " + r.status;
    else if (/pdf/i.test(typ) || /\.pdf($|\?)/i.test(u)) txt += "PDF";
    else txt = html2text(await r.text());
  } catch (err) {
    txt += String((err.cause && err.cause.code) || err.message || err).slice(0, 60);
  }
  fs.writeFileSync(cpfad(u), txt);
  await sleep(400);
}

/* ── Vergleich ──────────────────────────────────────────────────────────── */

const geladen = new Map();
function lade(key) {
  if (!geladen.has(key)) {
    const roh = fs.readFileSync(cpfad(key), "utf8");
    const tw = woerter(roh);
    const pos = new Map();
    for (let i = 0; i + 2 < tw.length; i++) {
      const k = tw[i] + " " + tw[i + 1] + " " + tw[i + 2];
      if (!pos.has(k)) pos.set(k, []);
      pos.get(k).push(i);
    }
    geladen.set(key, { roh, n: norm(roh), tw, pos, wset: new Set(tw) });
  }
  return geladen.get(key);
}

/* Anteil der Dreiwortfolgen des Zitats, die in der Quelle vorkommen, samt der
 * Stelle, an der die meisten davon beieinanderliegen. */
function naechsteStelle(zw, keys, eigenerKey) {
  let best = { anteil: 0, ctx: "", wo: "" };
  for (const key of keys) {
    const s = lade(key);
    let treffer = 0;
    const stimmen = new Map();
    for (let i = 0; i + 2 < zw.length; i++) {
      const p = s.pos.get(zw[i] + " " + zw[i + 1] + " " + zw[i + 2]);
      if (!p) continue;
      treffer++;
      for (const x of p) {
        const fach = Math.round((x - i) / 30);
        stimmen.set(fach, (stimmen.get(fach) || 0) + 1);
      }
    }
    const anteil = Math.round((100 * treffer) / (zw.length - 2));
    if (anteil > best.anteil) {
      const fach = [...stimmen.entries()].sort((a, c) => c[1] - a[1])[0][0];
      const ab = Math.max(0, fach * 30 - 4);
      best = {
        anteil,
        ctx: s.tw.slice(ab, ab + zw.length + 14).join(" "),
        wo: key === eigenerKey ? "" : ` (in ${key.replace(/^wiki:de:/, "Artikel ")})`,
      };
    }
  }
  return best;
}

(async () => {
  /* Quelle pro Beleg bestimmen. */
  const wiki = {};
  const web = new Set();
  for (const b of belege) {
    if (!b.url) continue;
    const basis = b.url.split("#")[0];
    const m = basis.match(/^https:\/\/([a-z]+)\.wikipedia\.org\/wiki\/(.+)$/);
    if (m) {
      const titel = decodeURIComponent(m[2]);
      (wiki[m[1]] ||= new Set()).add(titel);
      b._quelle = `wiki:${m[1]}:${titel}`;
    } else {
      web.add(basis);
      b._quelle = basis;
    }
  }
  /* Zweitartikel: «im Artikel «Name»» in der Stelle meint die deutsche Wikipedia. */
  const zweit = new Set();
  for (const b of belege) {
    for (const m of (b.stelle || "").matchAll(/(?:Artikel[sn]?|im|Im)\s+«([^»]{2,60})»/g)) {
      zweit.add(m[1].replace(/ /g, "_"));
    }
  }
  for (const z of zweit) (wiki.de ||= new Set()).add(z);

  console.log("Quellen holen …");
  for (const [lang, titel] of Object.entries(wiki)) await holeWiki(lang, [...titel]);
  let n = 0;
  for (const u of web) {
    await holeWeb(u);
    if (++n % 10 === 0 || n === web.size) console.log(`  übrige Seiten: ${n}/${web.size}`);
  }

  const zweitKeys = [...zweit]
    .map((z) => `wiki:de:${z}`)
    .filter((k) => !lade(k).roh.startsWith(FEHLT));

  const zeilen = [];
  const zahl = {
    woertlich: 0,
    zweitartikel: 0,
    abweichend: 0,
    offen: 0,
    ohneZitat: 0,
    buch: 0,
    nichtAbrufbar: 0,
  };

  for (const b of belege) {
    if (!b.url) {
      zahl.buch++;
      continue;
    }
    const stelle = b.stelle || "";
    const zitate = [...stelle.matchAll(/«([^»]+)»/g)].map((m) => ({
      text: m[1],
      davor: stelle.slice(Math.max(0, m.index - 70), m.index),
    }));
    if (!zitate.length) {
      zahl.ohneZitat++;
      continue;
    }
    const q = lade(b._quelle);
    if (q.roh.startsWith(FEHLT)) {
      zahl.nichtAbrufbar++;
      zeilen.push(
        `\n=== ${b.id} «${b.anker}» NICHT ABRUFBAR (${q.roh.slice(FEHLT.length).trim() || "unbekannt"})\n    ${b.url}`,
      );
      continue;
    }
    const block = norm((index[b.id] && index[b.id].text) || "");
    const befunde = [];
    let zweitGenutzt = false;

    for (const z of zitate) {
      /* Eigener oder früherer Wortlaut ist kein Quellenzitat. */
      if (/[Vv]orher|[Ff]rüher|im Lernset|Lernset-Text|im Text/.test(z.davor)) continue;
      const stuecke = z.text
        .split(/\s*(?:\[…\]|\[\.\.\.\]|…|\.\.\.)\s*/)
        .map((x) => x.replace(/[‹›\[\]]/g, " "));
      for (const t of stuecke) {
        const nt = norm(t);
        if (nt.length < 4) continue;
        if (q.n.includes(nt)) continue;
        if (block.includes(nt) || norm(b.anker || "").includes(nt)) continue;
        if (zweit.has(t.trim().replace(/ /g, "_"))) continue; // Artikelname
        if (zweitKeys.some((k) => lade(k).n.includes(nt))) {
          zweitGenutzt = true;
          continue;
        }
        const zw = woerter(t);
        if (zw.length < 4) {
          const fehlend = zw.filter((x) => !q.wset.has(x));
          befunde.push({
            art: "offen",
            text: t,
            info: fehlend.length
              ? "Wörter nicht auf der Seite: " + fehlend.join(", ")
              : "Wörter kommen vor, aber nicht als Folge",
          });
          continue;
        }
        const best = naechsteStelle(zw, [b._quelle, ...zweitKeys], b._quelle);
        befunde.push({
          art: best.anteil >= 55 ? "abweichend" : "offen",
          text: t,
          info:
            `${best.anteil} % der Wortfolgen gefunden${best.wo}` +
            (best.ctx ? `\n      Quelle: … ${best.ctx} …` : ""),
        });
      }
    }

    if (!befunde.length) {
      zahl[zweitGenutzt ? "zweitartikel" : "woertlich"]++;
      continue;
    }
    const offen = befunde.some((x) => x.art === "offen");
    zahl[offen ? "offen" : "abweichend"]++;
    zeilen.push(
      `\n=== ${b.id} «${b.anker}» ${offen ? "OFFEN" : "leicht abweichend"} [geprüft ${b.geprueft || "–"}]\n    ${b.url}`,
    );
    for (const x of befunde) zeilen.push(`  · [${x.art}] «${x.text}»\n      ${x.info}`);
  }

  const kopf = [
    `Belege: ${belege.length}`,
    `  wörtlich:                  ${zahl.woertlich}`,
    `  wörtlich mit Zweitartikel: ${zahl.zweitartikel}`,
    `  leicht abweichend:         ${zahl.abweichend}`,
    `  offen:                     ${zahl.offen}`,
    `  nicht abrufbar:            ${zahl.nichtAbrufbar}`,
    `  ohne Zitat in der Stelle:  ${zahl.ohneZitat}`,
    `  Buchbelege (ohne Adresse): ${zahl.buch}`,
    `Zweitartikel geholt: ${zweitKeys.length} von ${zweit.size}`,
  ].join("\n");

  console.log();
  console.log(kopf);
  if (BERICHT) {
    fs.writeFileSync(BERICHT, kopf + "\n" + zeilen.join("\n") + "\n");
    console.log(`\nEinzelbefunde: ${BERICHT}`);
  } else {
    console.log(zeilen.join("\n"));
  }
  console.log(`\nZwischenspeicher: ${CACHE} (${CACHE_TAGE} Tage, mit --frisch neu holen)`);
  console.log("«leicht abweichend» und «offen» heissen nachlesen, nicht korrigieren.");
})();
