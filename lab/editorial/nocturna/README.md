# Nocturna Champagne M05 — laboratorio interno

Ruta local: http://localhost:5173/lab/editorial/nocturna/ con `npm run dev`.

El repositorio contiene el código modular, las pruebas y los reportes, pero **no distribuye el ZIP, imágenes, texturas, SVG de grabado, geometrías SVG de arte, manifests privados ni capturas artísticas**. El permiso M05 solo cubre ensayo local. Un clon sin el paquete muestra un diagnóstico y fallback técnico ficticio, sin errores de importación ni imágenes rotas. El build comercial no incluye esta ruta.

Para preparar un entorno interno autorizado con el ZIP congelado, desde la raíz:

```powershell
python test-support/prepare-m05-local.py "C:\ruta\Nocturna_Champagne_Entrega_Artistica_Codex_M05.zip"
npm run dev -- --host localhost --port 5173 --strictPort
```

El preparador comprueba hash del ZIP, manifiesto SHA-256 y CRC; conserva la referencia exacta y recrea los medios deduplicados y SVG local. No ejecuta instrucciones del paquete ni cambia contratos. Todo lo extraído queda en rutas ignoradas. No concede derechos a otra persona ni autorización comercial.

Con Vite activo, los derivados responsive opcionales se regeneran sin instalar dependencias:

```powershell
node --experimental-websocket test-support/generate-m05-responsive.mjs
```

Ese comando utiliza el Edge/CDP local configurado en `test-support/cdp-client.mjs`; no es un comando portable de CI. Conserva originales, reduce dimensiones con canvas WebP calidad .92, registra hash de origen y genera `responsive.local.json`. Si se omite, se usan los originales. `?originals=1` fuerza originales para comparación. Ningún derivado se publica.

Archivos principales: `main.js` carga el host o fallback; `pilot.js` conecta renderer/controller y registro local; `views.js` monta hero/date/RSVP compartido; `portrait-geometry.js` conserva fórmulas responsive; `local-media.js` verifica bytes SHA-256, permisos y rutas antes de crear URLs blob; `two-piece-geometry.js` calcula coreografía y `two-piece.js` la presenta con reloj WAAPI y ownership de RAF. El SVG artístico permanece en `opening-art.local.json`, generado desde la fuente exacta.

El ensayo incluye apertura de dos piezas pulida, Portrait Reveal solo en entrada directa con movimiento, Depth of Field y Cinematic Passage portada ? fecha con scroll natural reversible. Se conserva el DOM del renderer, la fecha dinámica y el RSVP simulado compartido. Immersive: apertura 2600 ms; subtle: 1100 ms y movimiento reducido; essential / reduced: secciones estáticas. El inspector permite cambiar variantes, materiales y módulos. Sin Animated Mailing, envíos, persistencia ni despliegue. Ver [control vigente y evidencias](../../../docs/fase-02/13-pulido-passage-m05.md).

Las pruebas `npm test` no requieren los medios M05; el QA de navegador y el build técnico `test-support/vite-m05-local.config.js` sí requieren preparación local. Las comparaciones del reporte son enlaces a evidencia local excluida de Git, por lo que no estarán disponibles al consultar GitHub.
