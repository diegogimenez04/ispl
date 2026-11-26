# Modernización del sitio ISP&L — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Llevar `index.html` al lenguaje de los sitios de optimización actuales: hero orientado al resultado con demo real, métricas visibles, caso antes/después, "cómo trabajamos", CTA de cierre y tipografía sans.

**Architecture:** Sitio estático (HTML + `css/styles.css` + JS vanilla). Las traducciones salen de `js/main.js` a `js/i18n.js` (`window.ISPL_I18N = { es, en }`) para poder testearlas con `node:test` + `node:vm`. Un único archivo de tests, `tools/site.test.mjs`, lee `index.html`, `css/styles.css` y `js/*.js` como texto y verifica estructura, anclas e i18n.

**Tech Stack:** HTML/CSS/JS sin build, Node 26 (`node --test`, sin dependencias), Google Fonts.

**Spec:** `docs/superpowers/specs/2026-11-26-modernizacion-sitio-design.md`

## Global Constraints

- Sin dependencias npm nuevas ni paso de build. Los tests usan solo módulos `node:*`.
- Todo texto visible nuevo lleva `data-i18n` (o `-ph`/`-alt`/`-aria`) y su clave existe en `es` y `en`.
- Registro del copy: tuteo neutro, como el sitio actual ("tienes", "cuéntanos"). Sin números que no estén ya publicados en el sitio.
- Toda animación nueva se apaga dentro de `@media (prefers-reduced-motion: reduce)`.
- No se tocan `demo.html`, `js/demo.js` ni `worker/`.
- Rama `modernizacion-sitio` desde `main`; un commit por tarea; mensajes terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Verificación visual con `npm run serve` (http://localhost:8080); nada de servidores colgados al terminar.

## Review Focus

1. **Cambiar ES → EN deja texto nuevo en castellano** — test `i18n: claves de index.html existen en es y en` (Tarea 1), corre en todas las tareas.
2. **Un link del nav o del hero apunta a un `id` que ya no existe** (al sacar el carrusel o renombrar secciones) — test `anclas: todo href="#x" tiene un id x` (Tarea 1).
3. **Usuario con movimiento reducido ve la red del hero animándose** — test `hero: animación de red apagada con reduced-motion` (Tarea 3).
4. **El video del hero no arranca (autoplay bloqueado, sin JS)** y queda un marco negro — test `hero: video con poster, muted y playsinline` (Tarea 3).
5. **En 390 px el marco del video o la franja de métricas desbordan horizontalmente** — paso de verificación manual con `document.documentElement.scrollWidth <= innerWidth` (Tareas 3, 4 y 8).

---

### Task 1: Extraer traducciones a `js/i18n.js` y armar los tests del sitio

**Files:**
- Create: `js/i18n.js`, `tools/site.test.mjs`
- Modify: `js/main.js:4-309` (el objeto `translations`), `index.html:401`, `package.json`

**Interfaces:**
- Produces: `window.ISPL_I18N = { es: {...}, en: {...} }` (en `js/i18n.js`, cargado antes de `main.js`); en `main.js`, `var translations = window.ISPL_I18N;`.
- Produces (helpers en `tools/site.test.mjs`, que usan todas las tareas): `read(path): string` (lee relativo a la raíz del repo), `html` (string de `index.html`), `css` (string de `styles.css`), `loadI18n(): {es, en}` (ejecuta `js/i18n.js` en `vm.createContext({ window: {} })`), `keysIn(html): Set<string>` (valores de `data-i18n`, `data-i18n-ph`, `data-i18n-alt`, `data-i18n-aria`), `section(id): string` (HTML desde `id="<id>"` hasta el `</section>` de cierre de ese nivel).
- `package.json`: `"test": "node --test tools/"`.

- [ ] **Step 1: Escribir los tests**

```js
test("i18n: es y en tienen las mismas claves", () => {
  const { es, en } = loadI18n();
  assert.deepEqual(Object.keys(en).sort(), Object.keys(es).sort());
});
test("i18n: claves de index.html existen en es y en", () => {
  const { es, en } = loadI18n();
  for (const k of keysIn(html)) { assert.ok(k in es, `falta es:${k}`); assert.ok(k in en, `falta en:${k}`); }
});
test("anclas: todo href=\"#x\" tiene un id x", () => {
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.match(html, new RegExp(`id="${id}"`), `#${id}`);
});
test("index carga i18n.js antes que main.js", () => {
  assert.ok(html.indexOf('src="js/i18n.js"') > -1 && html.indexOf('src="js/i18n.js"') < html.indexOf('src="js/main.js"'));
});
```

- [ ] **Step 2: Correr** `npm test` — Expected: FAIL (no existe `js/i18n.js`).
- [ ] **Step 3: Mover el objeto `translations` tal cual a `js/i18n.js`** como `window.ISPL_I18N = {...}` (IIFE no necesaria), agregar `<script src="js/i18n.js"></script>` antes de `main.js` y reemplazar el literal en `main.js` por `window.ISPL_I18N`. Si el test de claves falla por claves preexistentes faltantes en `en`, agregarlas (es un bug real de hoy).
- [ ] **Step 4: Correr** `npm test` — Expected: 4 PASS. Abrir el sitio, cambiar a EN y volver a ES: textos cambian como antes.
- [ ] **Step 5: Commit** `git add js/i18n.js js/main.js index.html package.json tools/site.test.mjs && git commit -m "Sitio: traducciones en js/i18n.js y tests con node:test"`

### Task 2: Tipografía y tokens

**Files:** Modify: `index.html:10-12` (fuentes), `css/styles.css:1-60` (`:root`, `h1…h4`), `css/styles.css:212-250` (`.btn*`). Test: `tools/site.test.mjs`.

**Interfaces:** Produces: `--font-display: "Inter Tight", "Inter", system-ui, sans-serif`, `--ink-950: #051a22`, `--radius-pill: 999px` (los usan las tareas 3, 4 y 8).

- [ ] **Step 1: Tests**

```js
test("fuentes: Inter Tight sí, Source Serif no", () => {
  assert.match(html, /family=Inter\+Tight:wght@600;700;800/);
  assert.doesNotMatch(html + css, /Source.Serif/);
});
test("tokens nuevos definidos", () => {
  for (const t of ["--ink-950: #051a22", "--radius-pill: 999px", '--font-display: "Inter Tight"']) assert.ok(css.includes(t), t);
});
```

- [ ] **Step 2: Correr** `npm test` — Expected: FAIL en los 2 tests nuevos.
- [ ] **Step 3: Implementar.** Link de Google Fonts con `Inter:wght@400;500;600;700` + `Inter+Tight:wght@600;700;800`. Títulos `h1–h4`: `font-family: var(--font-display); letter-spacing: -0.02em;`. `.btn` con `border-radius: var(--radius-pill)`.
- [ ] **Step 4: Correr** `npm test` — Expected: PASS. Mirar el sitio: ningún título quedó en serif.
- [ ] **Step 5: Commit** `"Sitio: títulos en Inter Tight y tokens nuevos"`

### Task 3: Hero orientado al resultado con demo y red animada

**Files:** Modify: `index.html:45-61`, `js/i18n.js` (claves `hero.*`), `css/styles.css:287-408`, `js/main.js:577-600` (observer de videos). Test: `tools/site.test.mjs`.

**Interfaces:** Consumes: tokens de la Tarea 2. Produces: `.hero-network` (SVG `aria-hidden="true"` dentro de `.hero-bg`), `.hero-window` (marco del video), `.hero-trust` (eyebrow).

Copy (ES / EN):
- `hero.eyebrow`: `CONICET · UNC · IPQA` / `CONICET · UNC · IPQA`
- `hero.title`: `Decisiones óptimas para <span>producción y logística</span>` / `Optimal decisions for <span>production and logistics</span>`
- `hero.tagline`: sin cambios.
- `hero.cta_primary` (→ `#contacto`): `Cuéntanos tu problema` / `Tell us about your problem`
- `hero.cta_demos` (→ `#demos`): `Ver demos` / `See the demos`
- `hero.window_label`: `Optimizador de carga · plan por eje` / `Load optimizer · per-axle plan`
- Se borran `hero.cta_projects`, `hero.visual_*` si quedan sin uso.

- [ ] **Step 1: Tests**

```js
test("hero: CTA primario a contacto y secundario a demos", () => {
  const h = section("inicio");
  assert.match(h, /class="btn btn-primary"[^>]*href="#contacto"|href="#contacto"[^>]*class="btn btn-primary"/);
  assert.match(h, /href="#demos"/);
});
test("hero: video con poster, muted y playsinline", () => {
  const v = section("inicio").match(/<video[^>]*>/)?.[0] ?? "";
  for (const a of ["muted", "playsinline", "loop", 'poster="assets/demos/demo-optimizador-carga.jpg"']) assert.ok(v.includes(a), a);
});
test("hero: red decorativa oculta a lectores de pantalla", () => {
  assert.match(section("inicio"), /<svg[^>]*class="hero-network"[^>]*aria-hidden="true"|<svg[^>]*aria-hidden="true"[^>]*class="hero-network"/);
});
test("hero: animación de red apagada con reduced-motion", () => {
  const blocks = [...css.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/g)].map(m => m[1]).join("");
  assert.match(blocks, /\.hero-network[^{]*\{[^}]*animation:\s*none/);
});
```

- [ ] **Step 2: Correr** `npm test` — Expected: FAIL en los 4.
- [ ] **Step 3: Implementar.** Fondo `var(--ink-950)` con el gradiente teal actual encima al 60 %. `.hero-network`: SVG inline de ~12 nodos (`circle`) y ~16 aristas (`line`) en `viewBox="0 0 1200 600"`, trazo `rgba(71,194,207,.25)`; las aristas animan `stroke-dashoffset` en 18 s `infinite`. `.hero-window`: barra superior con 3 puntos + `hero.window_label`, el `<video>` adentro (source `demo-optimizador-carga-loop.webm`). Sumar el video del hero al selector del observer existente (`.video-item video, .hero-window video`).
- [ ] **Step 4: Correr** `npm test` — Expected: PASS. En el navegador a 1280 px y 390 px: video corre, ES/EN cambian el copy, `document.documentElement.scrollWidth <= innerWidth` da `true` en 390 px; con "reduce motion" emulado en DevTools la red queda quieta.
- [ ] **Step 5: Commit** `"Hero: título orientado al resultado, demo en ventana y red animada"`

### Task 4: Franja de métricas y respaldo institucional

**Files:** Modify: `index.html` (nuevo `<section class="metrics-strip" id="resultados">` entre `#inicio` y `#acerca`), `js/i18n.js` (claves `metrics.*`), `css/styles.css`. Test: `tools/site.test.mjs`.

Copy (valor ES / valor EN — etiqueta ES / etiqueta EN), claves `metrics.vN` y `metrics.lN`:
1. `76 s` / `76 s` — `plan diario de carga, antes 2 h` / `daily load plan, down from 2 h`
2. `99,1 %` / `99.1%` — `ocupación promedio de camiones` / `average truck utilization`
3. `7 h` / `7 h` — `de anticipación ante faltantes en depósito` / `early warning of warehouse shortages`
4. `+15 años` / `15+ years` — `de investigación operativa aplicada` / `of applied operations research`
- `metrics.trust`: `Respaldo institucional` / `Institutional backing`; luego `<img src="assets/IPQA-light.png" data-i18n-alt="metrics.ipqa_alt">` (`Logo del IPQA` / `IPQA logo`) y los textos `CONICET` y `Universidad Nacional de Córdoba` (`metrics.unc`: EN `National University of Córdoba`).

- [ ] **Step 1: Tests**

```js
test("métricas: 4 cifras con valor y etiqueta traducibles", () => {
  const m = section("resultados");
  assert.equal((m.match(/class="metric"/g) || []).length, 4);
  for (let i = 1; i <= 4; i++) { assert.ok(m.includes(`data-i18n="metrics.v${i}"`)); assert.ok(m.includes(`data-i18n="metrics.l${i}"`)); }
});
test("métricas: valores ES son los publicados", () => {
  const { es } = loadI18n();
  assert.deepEqual([1,2,3,4].map(i => es[`metrics.v${i}`]), ["76 s", "99,1 %", "7 h", "+15 años"]);
});
test("métricas: logo IPQA con alt", () => assert.match(section("resultados"), /<img[^>]*IPQA-light\.png[^>]*(alt|data-i18n-alt)=/));
```

- [ ] **Step 2: Correr** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implementar.** Grilla de 4 columnas (2 en ≤ 860 px), valor en `--font-display` 800 `clamp(2rem, 4vw, 3rem)`, borde superior de 2 px teal. Franja de respaldo en una fila con separadores, tono `--slate-500`. Va con `data-reveal`.
- [ ] **Step 4: Correr** `npm test` — Expected: PASS. Ver en 390 px: dos columnas, sin desborde; en EN aparece `99.1%`.
- [ ] **Step 5: Commit** `"Inicio: franja de métricas y respaldo institucional"`

### Task 5: Sección "Cómo trabajamos"

**Files:** Modify: `index.html` (nueva `<section class="section" id="como-trabajamos">` después de `#acerca`), `js/i18n.js` (`process.*`), `css/styles.css`. Test: `tools/site.test.mjs`.

Copy ES / EN (`process.label` `Cómo trabajamos` / `How we work`; `process.title` `De la necesidad a la herramienta en uso` / `From need to tool in use`; pasos `process.sN_t` / `process.sN_d`):
1. `Entendemos el problema` — `Relevamos el proceso, sus restricciones y qué decisión hay que mejorar.` / `Understand the problem` — `We map the process, its constraints and the decision to improve.`
2. `Lo modelamos` — `Formulamos un modelo matemático que representa la operación y permite evaluar alternativas.` / `Model it` — `We build a mathematical model of the operation to evaluate alternatives.`
3. `Validamos con tus datos` — `Probamos el modelo sobre casos reales y ajustamos hasta que el plan sea ejecutable.` / `Validate with your data` — `We test the model on real cases and refine it until the plan is executable.`
4. `Integramos la herramienta` — `Entregamos una solución open source, local o en la nube, conectada a tus sistemas.` / `Integrate the tool` — `We deliver an open-source solution, on-premise or cloud, connected to your systems.`

- [ ] **Step 1: Test** `proceso: 4 pasos en lista ordenada` — `section("como-trabajamos")` contiene `<ol class="process-steps"` y exactamente 4 `<li`, cada uno con `data-i18n="process.sN_t"`.
- [ ] **Step 2: Correr** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implementar.** `ol` con contador CSS (`01`…`04` en teal), 4 columnas conectadas por una línea horizontal en desktop; vertical con línea a la izquierda en ≤ 860 px.
- [ ] **Step 4: Correr** `npm test` — Expected: PASS. Revisar ES/EN en 1280 y 390 px.
- [ ] **Step 5: Commit** `"Inicio: sección Cómo trabajamos"`

### Task 6: Caso destacado antes / después

**Files:** Modify: `index.html:184-190` (al comienzo de `#proyectos-industria`, antes de `.industry-families`), `js/i18n.js` (`case.*`), `css/styles.css`. Test: `tools/site.test.mjs`.

Copy ES / EN: `case.label` `Caso destacado` / `Featured case`; `case.title` `Carga de camiones: de 2 horas a 76 segundos` / `Truck loading: from 2 hours to 76 seconds`; `case.before` `Antes` / `Before`; `case.after` `Con el optimizador` / `With the optimizer`; filas (`case.rN_k`, `case.rN_before`, `case.rN_after`):
1. `Planificación diaria` / `Daily planning` — `2 h manuales` / `2 h by hand` — `76 s` / `76 s`
2. `Rearmado en playa` / `Re-loading at the yard` — `Frecuente` / `Frequent` — `No hace falta` / `Not needed`
3. `Ocupación promedio` / `Average utilization` — `—` / `—` — `99,1 %` / `99.1%`
- `case.cta` `Ver la demo` / `Watch the demo` → `demo.html#carga`.

- [ ] **Step 1: Test** `caso: tabla antes/después y link a la demo` — `section("proyectos-industria")` contiene `class="case-featured"`, un `<table` con 3 `<tr` en `<tbody>`, y `href="demo.html#carga"`; `es["case.title"]` incluye `76 segundos`.
- [ ] **Step 2: Correr** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implementar.** Tarjeta ancha de 2 columnas: izquierda título + CTA, derecha la tabla (columna "Antes" en `--slate-500`, "Con el optimizador" en teal 700 bold). `<th scope="col">` y `<th scope="row">`. En ≤ 640 px la tarjeta pasa a una columna.
- [ ] **Step 4: Correr** `npm test` — Expected: PASS. Ver ES/EN y el link.
- [ ] **Step 5: Commit** `"Industria: caso destacado de carga de camiones con antes y después"`

### Task 7: Investigación y Cursos sin carrusel

**Files:** Modify: `index.html:86-182`, `js/main.js` (bloque del carrusel, ~líneas 440-546, y las dos ramas `[data-portfolio-*]` de `applyLang`), `js/i18n.js` (borrar `carousel.*` en es y en), `css/styles.css:447-645` (reglas `.portfolio-*`). Test: `tools/site.test.mjs`.

**Interfaces:** Las secciones conservan `id="lineas-investigacion"` e `id="cursos"`; las tarjetas `details` siguen abriéndose.

- [ ] **Step 1: Tests**

```js
test("sin carrusel: no quedan restos en html, js ni css", () => {
  const js = read("js/main.js");
  assert.doesNotMatch(html, /portfolio-carousel|data-portfolio/);
  assert.doesNotMatch(js, /portfolio/i);
  assert.doesNotMatch(css, /\.portfolio-/);
  assert.ok(!Object.keys(loadI18n().es).some(k => k.startsWith("carousel.")));
});
```

- [ ] **Step 2: Correr** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implementar.** Sacar el wrapper `.portfolio-carousel`, flechas, dots y toggle; quitar la clase `portfolio-slide`. Las reglas útiles de `.portfolio-slide details.card` (summary sin marker, flecha `::after`, `[open]`) pasan a `details.card` genérico. `#cursos` deja de ser `section-alt` para alternar fondos.
- [ ] **Step 4: Correr** `npm test` — Expected: PASS (incluye anclas). En el navegador: nav "Investigación" baja a la sección, las tarjetas abren/cierran, consola sin errores.
- [ ] **Step 5: Commit** `"Investigación y Cursos: secciones fijas en lugar del carrusel"`

### Task 8: Capacidades en bento, banda CTA y pulido final

**Files:** Modify: `index.html:77-82` y antes de `#contacto`, `js/i18n.js` (`cta.*`), `css/styles.css:841-868` y cards. Test: `tools/site.test.mjs`.

Copy ES / EN: `cta.title` `¿Tienes un problema de planificación que no cierra?` / `Got a planning problem that won't add up?`; `cta.sub` `Lo analizamos contigo y te decimos si un modelo de optimización puede resolverlo.` / `We'll look at it with you and tell you whether an optimization model can solve it.`; `cta.button` `Escríbenos` / `Contact us` → `#contacto`.

- [ ] **Step 1: Tests** `cta: banda antes de contacto con link` — `html.indexOf('class="cta-band"') < html.indexOf('id="contacto"')` y la banda contiene `href="#contacto"` y `data-i18n="cta.title"`; `bento: primera capacidad destacada` — la primera `capability-card` tiene la clase `capability-card--wide`.
- [ ] **Step 2: Correr** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implementar.** `.capabilities-grid` a `grid-template-columns: repeat(3, 1fr)`; `--wide` ocupa 2 columnas en ≥ 861 px (1 en mobile). Tarjetas: borde `1px solid var(--slate-200)`, hover con borde teal y `translateY(-2px)` (sin transform en reduced-motion). `.cta-band`: fondo `var(--ink-950)` con la misma red SVG estática del hero al 40 %, texto blanco, botón primario.
- [ ] **Step 4: Verificación completa**
  - `npm test` — Expected: todos PASS.
  - `npm run serve` y recorrer 1280 px y 390 px, ES y EN: sin texto sin traducir, sin desborde (`scrollWidth <= innerWidth`), formulario de contacto sigue enviando el modal, `demo.html` intacta. Cortar el servidor al terminar.
- [ ] **Step 5: Commit** `"Inicio: capacidades en bento y banda de CTA antes de contacto"`
