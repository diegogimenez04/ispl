// Pone ?v=<fecha-hora> en los CSS/JS locales de index.html y demo.html.
// Correrlo antes de pushear a main cuando cambian css/ o js/, para que los
// navegadores no mezclen el HTML nuevo con un CSS/JS viejo de caché.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const version = new Date().toISOString().replace(/\D/g, "").slice(0, 12);

for (const page of ["index.html", "demo.html"]) {
  const path = root + page;
  const src = readFileSync(path, "utf8");
  const out = src.replace(/((?:href|src)="(?:css|js)\/[^"?]+)(?:\?v=[\w-]+)?"/g, `$1?v=${version}"`);
  writeFileSync(path, out);
}
console.log(`versión de assets: ${version}`);
