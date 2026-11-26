# Modernización del sitio ISP&L — Diseño

Fecha: 2026-11-26 · Pedido de Diego: "hacer la página más moderna, apoyándose en otras páginas de optimización".

## Qué miramos

Homepages de Gurobi, Timefold, Hexaly, Optilogic y Optimal Dynamics (nextmv redirige a FICO; no se leyó).

| Patrón | Dónde aparece | Por qué atrae |
|---|---|---|
| Hero que nombra el problema y promete un resultado, con dos CTA (uno de contacto, uno de "ver") | todos | En 5 segundos se entiende qué resuelven y qué hacer |
| Visual de producto real en el hero (dashboard, wizard, demo) | Timefold, Optimal Dynamics, Optilogic | Muestra que la herramienta existe, no solo la idea |
| Franja de números concretos justo debajo del hero | Hexaly ("400 companies"), Optilogic ("300k+ SKUs"), Timefold, Optimal Dynamics ("80%") | Credibilidad inmediata |
| Franja de confianza (logos de clientes / instituciones / certificaciones) | todos | Respaldo sin leer |
| Caso destacado con la métrica como título y "antes / después" | Optimal Dynamics ("With / Without Automation"), Hexaly ("saves 15%…") | El resultado se lee antes que el método |
| "Cómo funciona" en 3–4 pasos | Timefold ("How it works") | Baja la incertidumbre de cómo es trabajar juntos |
| Banda de CTA de cierre antes del pie | todos | Segunda oportunidad de conversión |
| Tipografía sans compacta, fondos oscuros con textura técnica sutil, tarjetas limpias | todos | Lenguaje visual "tech" actual |

Lo que **no** aplica a un grupo de investigación: "free trial", badges SOC2/ISO, logos de clientes (no tenemos permiso para nombrarlos), benchmarks contra solvers comerciales.

## Estado actual (qué le falta)

- Hero con título institucional ("Ingeniería de Sistemas de…") y como visual el logo `logo_new.jfif`: no muestra qué hace el grupo ni ningún resultado.
- Los números reales existen pero están enterrados en tarjetas cerradas y en `demo.html` (2 h → 76 s, 99,1 % de ocupación, alerta 7 h antes).
- Investigación y Cursos viven en un carrusel con autoplay: esconde contenido y los carruseles automáticos ya no se usan en sitios de este tipo.
- No hay "cómo trabajamos" ni CTA de cierre; el único CTA a contacto es el orbe flotante.
- Títulos en serif (Source Serif 4): se lee académico/editorial, no "tecnología".

## Decisiones

1. **Hero:** eyebrow `CONICET · UNC · IPQA`; título orientado al resultado "Decisiones óptimas para <span>producción y logística</span>"; subtítulo = el tagline actual; CTA primario "Cuéntanos tu problema" → `#contacto`, secundario "Ver demos" → `#demos`. Visual: el loop `demo-optimizador-carga-loop.webm` en un marco tipo ventana de app (con `poster`). Fondo: SVG de red (nodos y rutas) con animación lenta de trazo, apagada con `prefers-reduced-motion`.
2. **Franja de métricas** debajo del hero, 4 cifras ya publicadas en el sitio — no se inventan números:
   - `76 s` — plan diario de carga (antes 2 h)
   - `99,1 %` — ocupación promedio de camiones
   - `7 h` — de anticipación ante faltantes en depósito
   - `+15 años` — de investigación operativa aplicada
   Debajo, franja de respaldo: logo IPQA (`assets/IPQA-light.png`) + "CONICET" + "Universidad Nacional de Córdoba" como texto. Sin contador animado (el valor cambia con el idioma: `99,1` / `99.1`).
3. **Cómo trabajamos** (después de "Quiénes somos"): 4 pasos — Entendemos el problema · Lo modelamos · Validamos con tus datos · Integramos la herramienta.
4. **Caso destacado** al inicio de "Proyectos con la Industria": "Carga de camiones: de 2 horas a 76 segundos", tabla antes/después (planificación 2 h → 76 s; rearmado en playa: sí → no; ocupación promedio → 99,1 %), link a `demo.html#carga`.
5. **Sin carrusel:** Investigación y Cursos pasan a secciones normales, una debajo de la otra. Se borra el JS/CSS del carrusel y sus claves `carousel.*`.
6. **Banda CTA** antes de Contacto: "¿Tienes un problema de planificación que no cierra?" + botón a `#contacto`.
7. **Lenguaje visual:** títulos en `Inter Tight` (700/800, tracking −0.02em), cuerpo en `Inter`; se quita Source Serif 4. Botones en píldora. Paleta: se mantienen los teal actuales y el acento ámbar; se agrega `--ink-950: #051a22` para hero y banda CTA. Tarjetas de capacidades en grilla "bento" (la primera ocupa 2 columnas en desktop).

## Reglas que se mantienen

- Sitio estático sin build: HTML + CSS + JS vanilla. Sin frameworks ni dependencias nuevas.
- Todo texto visible nuevo lleva `data-i18n` y existe en `es` y `en`. Registro del sitio: tuteo neutro ("tienes", "cuéntanos").
- `demo.html` y el worker de contacto no cambian.
