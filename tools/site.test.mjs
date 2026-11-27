import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
export const read = (p) => readFileSync(root + p, "utf8");
const html = read("index.html");
const css = read("css/styles.css");

function loadI18n() {
  assert.ok(existsSync(root + "js/i18n.js"), "falta js/i18n.js");
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(read("js/i18n.js"), ctx);
  return ctx.window.ISPL_I18N;
}

function keysIn(src) {
  const keys = new Set();
  for (const [, k] of src.matchAll(/data-i18n(?:-ph|-alt|-aria)?="([^"]+)"/g)) keys.add(k);
  return keys;
}

// HTML desde id="<id>" hasta el </section> que cierra ese elemento.
function section(id) {
  const start = html.lastIndexOf("<", html.indexOf(`id="${id}"`));
  assert.ok(start >= 0 && html.includes(`id="${id}"`), `no existe #${id}`);
  const re = /<\/?section\b/g;
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    depth += m[0] === "<section" ? 1 : -1;
    if (depth === 0) return html.slice(start, m.index + "</section>".length);
  }
  return html.slice(start);
}

test("i18n: es y en tienen las mismas claves", () => {
  const { es, en } = loadI18n();
  assert.deepEqual(Object.keys(en).sort(), Object.keys(es).sort());
});

test("i18n: claves de index.html existen en es y en", () => {
  const { es, en } = loadI18n();
  for (const k of keysIn(html)) {
    assert.ok(k in es, `falta es:${k}`);
    assert.ok(k in en, `falta en:${k}`);
  }
});

test('anclas: todo href="#x" tiene un id x', () => {
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id}`);
  }
});

test("index carga i18n.js antes que main.js", () => {
  const i = html.search(/src="js\/i18n\.js[?"]/);
  assert.ok(i > -1 && i < html.search(/src="js\/main\.js[?"]/));
});

test("fuentes: Inter Tight sí, Source Serif no", () => {
  assert.match(html, /family=Inter\+Tight:wght@600;700;800/);
  assert.doesNotMatch(html + css, /Source.Serif/);
});

test("tokens nuevos definidos", () => {
  for (const t of ["--ink-950: #051a22", "--radius-pill: 999px", '--font-display: "Inter Tight"']) {
    assert.ok(css.includes(t), t);
  }
});

test("hero: CTA primario a contacto y secundario al demo", () => {
  const h = section("inicio");
  assert.match(h, /class="btn btn-primary"[^>]*href="#contacto"|href="#contacto"[^>]*class="btn btn-primary"/);
  assert.match(h, /href="demo\.html"[^>]*data-i18n="hero\.cta_demos"/);
});

test("hero: tesis aprendizaje automático / optimización con clave i18n", () => {
  assert.match(section("inicio"), /class="hero-thesis" data-i18n="hero\.thesis"/);
});

test("header: contacto como botón", () => {
  assert.match(html, /<a href="#contacto" class="nav-cta" data-i18n="nav\.contact">/);
  assert.match(css, /\.nav-menu a\.nav-cta\s*\{[^}]*background/);
});

test("métricas: grilla con divisores y cifras en color de marca", () => {
  assert.match(css, /\.metric \+ \.metric\s*\{[^}]*border-left/);
  assert.match(css, /\.metric-value\s*\{[^}]*color:\s*var\(--blue-700\)/);
});

test("hero: video con poster, muted y playsinline", () => {
  const v = section("inicio").match(/<video[^>]*>/)?.[0] ?? "";
  for (const a of ["muted", "playsinline", "loop", 'poster="assets/demos/demo-optimizador-carga.jpg"']) {
    assert.ok(v.includes(a), a);
  }
});

test("hero: red decorativa oculta a lectores de pantalla", () => {
  assert.match(section("inicio"), /<svg[^>]*class="hero-network"[^>]*aria-hidden="true"|<svg[^>]*aria-hidden="true"[^>]*class="hero-network"/);
});

const reducedMotionCss = () =>
  [...css.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/g)].map((m) => m[1]).join("\n");

test("hero: animación de red apagada con reduced-motion", () => {
  assert.match(reducedMotionCss(), /\.hero-network[^{]*\{[^}]*animation:\s*none/);
});

test("métricas: 4 cifras con valor y etiqueta traducibles", () => {
  const m = section("resultados");
  assert.equal((m.match(/class="metric"/g) || []).length, 4);
  for (let i = 1; i <= 4; i++) {
    assert.ok(m.includes(`data-i18n="metrics.v${i}"`), `v${i}`);
    assert.ok(m.includes(`data-i18n="metrics.l${i}"`), `l${i}`);
  }
});

test("métricas: valores ES son los publicados", () => {
  const { es } = loadI18n();
  assert.deepEqual([1, 2, 3, 4].map((i) => es[`metrics.v${i}`]), ["76 s", "99,1 %", "7 h", "+15 años"]);
});

test("métricas: logo IPQA con alt", () => {
  assert.match(section("resultados"), /<img[^>]*ipqa-dark-crop\.png[^>]*(alt|data-i18n-alt)=/);
});

test("proceso: 4 pasos en lista ordenada", () => {
  const s = section("como-trabajamos");
  assert.match(s, /<ol class="process-steps"/);
  assert.equal((s.match(/<li\b/g) || []).length, 4);
  for (let i = 1; i <= 4; i++) assert.ok(s.includes(`data-i18n="process.s${i}_t"`), `s${i}_t`);
});

test("orden: lo de mayor impacto primero", () => {
  const order = ['id="inicio"', 'id="resultados"', 'id="demos"', 'id="proyectos-industria"', 'id="como-trabajamos"',
    'id="acerca"', 'id="equipo"', 'id="lineas-investigacion"', 'class="cta-band"', 'id="contacto"'];
  const at = order.map((m) => html.indexOf(m));
  assert.ok(!at.includes(-1), `falta: ${order[at.indexOf(-1)]}`);
  assert.deepEqual([...at].sort((a, b) => a - b), at, "secciones fuera de orden");
});

test("caso: tabla con título accesible y sin celdas que se lean como 'guion'", () => {
  const s = section("demos");
  assert.match(s, /<table class="case-table">\s*<caption[^>]*data-i18n="case\.caption"/);
  for (const td of s.match(/<td[^>]*>.*?<\/td>/g) || []) {
    if (td.includes("—")) assert.match(td, /aria-hidden="true">—<\/span><span class="visually-hidden"/, td);
  }
});

test("caso: tabla antes/después y link a la demo, junto a las demos", () => {
  const s = section("demos");
  assert.match(s, /class="case-featured"/);
  const tbody = s.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? "";
  assert.equal((tbody.match(/<tr\b/g) || []).length, 3);
  assert.match(s, /href="demo\.html#carga"/);
  assert.ok(loadI18n().es["case.title"].includes("76 segundos"));
});

test("sin carrusel: no quedan restos en html, js ni css", () => {
  const js = read("js/main.js");
  assert.doesNotMatch(html, /portfolio-carousel|data-portfolio/);
  assert.doesNotMatch(js, /portfolio/i);
  assert.doesNotMatch(css, /\.portfolio-/);
  assert.ok(!Object.keys(loadI18n().es).some((k) => k.startsWith("carousel.")));
});

test("cta: banda antes de contacto con link", () => {
  const i = html.indexOf('class="cta-band"');
  assert.ok(i > -1 && i < html.indexOf('id="contacto"'));
  const band = html.slice(i, html.indexOf("</section>", i));
  assert.match(band, /href="#contacto"/);
  assert.match(band, /data-i18n="cta\.title"/);
});

test("bento: primera capacidad destacada", () => {
  const first = html.match(/<article class="capability-card[^"]*"/)?.[0] ?? "";
  assert.match(first, /capability-card--wide/);
});

test("industria: en ≤480 px una columna (la regla gana a la de ≤860 px)", () => {
  const mediaBlocks = [...css.matchAll(/@media \(max-width: (\d+)px\)\s*\{([\s\S]*?)\n\}/g)];
  const lastFor = (w, cols) => {
    let at = -1;
    for (const m of mediaBlocks) {
      if (m[1] === w && /\.industry-project-grid[\s\S]*?grid-template-columns:\s*/.test(m[2]) && m[2].includes(cols)) at = m.index;
    }
    return at;
  };
  const one = lastFor("480", "grid-template-columns: 1fr;");
  const two = lastFor("860", "repeat(2, minmax(0, 1fr))");
  assert.ok(one > -1 && two > -1, "faltan las reglas");
  assert.ok(one > two, "la regla de 480 px está antes que la de 860 px y pierde");
});

test("videos: no se reproducen solos con reduced-motion", () => {
  const js = read("js/main.js");
  const block = js.slice(js.indexOf("demoVideos"), js.indexOf("demoVideos") + 1500);
  assert.match(block, /prefers-reduced-motion: reduce/);
  assert.match(block, /\.controls = true/, "sin autoplay tienen que quedar controles para reproducir a mano");
});

test("caso: 'antes' del rearmado no afirma una frecuencia no publicada", () => {
  const { es, en } = loadI18n();
  assert.equal(es["case.r2_before"], "Necesario");
  assert.equal(en["case.r2_before"], "Required");
});

test("caché: CSS y JS locales llevan la misma ?v= en index y demo", () => {
  const refs = [html, read("demo.html")].flatMap((src) =>
    [...src.matchAll(/(?:href|src)="((?:css|js)\/[^"]+)"/g)].map((m) => m[1]));
  assert.ok(refs.length >= 4, "no encontré los assets");
  const versions = new Set(refs.map((r) => r.match(/\?v=([\w-]+)$/)?.[1]));
  assert.ok(!versions.has(undefined), `sin ?v=: ${refs.filter((r) => !/\?v=/.test(r)).join(", ")}`);
  assert.equal(versions.size, 1, `versiones distintas: ${[...versions]}`);
});

test("videos: cada loop WebM tiene su MP4 (Safari/iOS) y el archivo existe", () => {
  const webms = [...html.matchAll(/<source src="([^"]+)\.webm" type="video\/webm">\s*<source src="([^"]+)\.mp4" type="video\/mp4">/g)];
  assert.equal(webms.length, (html.match(/type="video\/webm"/g) || []).length, "hay un WebM sin MP4 al lado");
  for (const [, w, m] of webms) {
    assert.equal(w, m);
    assert.ok(existsSync(root + m + ".mp4"), m + ".mp4");
  }
});

test("contraste: etiquetas chicas en teal oscuro (≥4.5:1), no en --blue-600", () => {
  for (const sel of [".section-label", ".member-role", ".industry-project-index"]) {
    const rule = css.match(new RegExp(`\\n${sel.replace(".", "\\.")} \\{[^}]*\\}`))?.[0] ?? "";
    assert.match(rule, /color: var\(--blue-700\)/, sel);
  }
});

test("tarjetas plegables: el padding va en el summary para que toda la tarjeta cerrada sea clickeable", () => {
  const rule = (sel) => css.match(new RegExp(`\\n${sel.replace(/[.[\]]/g, "\\$&")} \\{[^}]*\\}`))?.[0] ?? "";
  for (const [card, summary] of [
    [".research-section details.card", ".research-section .card-summary"],
  ]) {
    assert.match(rule(card), /padding: 0;/, `${card} sin padding`);
    assert.match(rule(summary), /padding: 1\.1rem;/, `${summary} con el padding`);
  }
});

test("i18n: el texto del HTML coincide con el castellano (buscadores y sin JS)", () => {
  const { es } = loadI18n();
  const decode = (s) => s.replace(/&amp;/g, "&");
  for (const [, k, txt] of html.matchAll(/data-i18n="([^"]+)"[^>]*>([^<]*)<\//g)) {
    if (es[k].includes("<")) continue;
    assert.equal(decode(txt), es[k], k);
  }
});

test("i18n: castellano con tuteo, sin voseo", () => {
  const { es } = loadI18n();
  const voseo = /\b(intentá|escribinos|revisá|verificá|contanos|tenés|podés|querés|mirá|probá)\b/i;
  for (const [k, v] of Object.entries(es)) assert.doesNotMatch(v, voseo, k);
});

test("logo: símbolo en header, pie y favicon de index y demo", () => {
  for (const src of [html, read("demo.html")]) {
    assert.match(src, /<link rel="icon" type="image\/svg\+xml" href="assets\/ispl-logo\.svg">/);
    assert.match(src, /class="brand">\s*<img class="brand-logo" src="assets\/ispl-logo\.svg"/);
    assert.match(src, /class="footer-brand"><img class="footer-logo" src="assets\/ispl-logo-dark\.svg"/);
  }
  for (const f of ["assets/ispl-logo.svg", "assets/ispl-logo-dark.svg"]) {
    const svg = read(f);
    assert.doesNotMatch(svg, /<rect/, `${f}: sin fondo blanco`);
    assert.doesNotMatch(svg, /<script|on\w+=/, `${f}: sin scripts`);
  }
});

test("industria: los 7 proyectos se leen abiertos, sin acordeón", () => {
  const sec = section("proyectos-industria");
  assert.equal((sec.match(/<article class="card industry-project-card/g) || []).length, 7);
  assert.ok(!sec.includes("<details"), "sin <details>");
});

test("por qué ISP&L: tres puntos traducibles", () => {
  const sec = section("acerca");
  for (const i of [1, 2, 3]) {
    assert.ok(sec.includes(`data-i18n="why.t${i}"`), `t${i}`);
    assert.ok(sec.includes(`data-i18n="why.d${i}"`), `d${i}`);
  }
});

test("casos: sección oscura", () => {
  assert.match(html, /<section class="section section-dark" id="demos">/);
  assert.match(css, /\.section-dark\s*\{[^}]*var\(--ink-950\)/);
});

test("títulos de sección en peso 500, igual que el hero", () => {
  assert.match(css, /\.section-title\s*\{[^}]*font-weight:\s*500/);
  assert.match(css, /\.hero h1\s*\{[^}]*font-weight:\s*500/);
});

test("pie: navegación, correo y respaldo institucional", () => {
  const f = html.slice(html.indexOf('<footer class="site-footer">'), html.indexOf("</footer>"));
  assert.match(f, /href="#demos"/);
  assert.match(f, /mailto:ispylogistica@gmail\.com/);
  assert.match(f, /CONICET/);
});

test("cifras: cuentan al aparecer y no con reduced-motion", () => {
  const js = read("js/main.js");
  assert.match(js, /function countUp/);
  assert.match(js, /reduceMotionCount[\s\S]*!reduceMotionCount/);
});
