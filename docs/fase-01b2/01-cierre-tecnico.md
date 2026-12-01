# Cierre técnico 01B.2 — preparación 02.0

Fecha: 2026-12-01. Rama: `yesi`. HEAD y `git ls-remote origin refs/heads/yesi` verificados en `43131cb7be800b221b22b20c581b6d3b9c6a1a16`. Ese commit ya publicó 01B.2 con autorización posterior al reporte original. Las correcciones de este cierre son locales, sin staging, commit, push ni despliegue.

Actualización ejecutiva: se recibió autorización específica para consolidar y publicar este cierre y la documentación técnica de 02.0 en yesi. Se excluyen HTML, capturas y recursos artísticos con distribución pendiente. Los hashes y el resultado remoto se registran en `docs/fase-02/07-control-ejecutivo.md` después de crear los commits. Las menciones de estado local más abajo describen el momento original de la auditoría.

## Correcciones comprobadas

| Observación | Cambio y verificación |
| --- | --- |
| Autoavance deshabilitado | `play` y armado del hold respetan `navigation.autoAdvance.enabled`; prueba sin temporizador aunque se solicite play. |
| Observers desactualizados | Conjunto propietario reconcilia identidades del DOM; retira nodos antiguos y registra los nuevos sin duplicados. Navegador: 5 → 6 con ubicación → 5 sin ubicación → 5 tras update. |
| Entradas repetidas por apariencia | `revealed` sobrevive update y eliminación temporal de secciones declaradas; IDs retirados de la configuración se purgan. Tanto entradas documentales como escenas evitan reproducirse de nuevo. `repeat` limpia explícitamente el historial. |
| Scroll programático confundido con manual | Se atiende intención wheel/touch/teclado/scrollbar; un evento genérico scroll ya no pausa por sí mismo. No se cancela la acción nativa. Scroll programático de otra aplicación no se trata como gesto del visitante. |
| Preferencia reducida perdida | Se conserva la elección del visitante separada de la media query; preferencia efectiva = visitante OR sistema. Sobrevive cambio de sistema y remount en navegador. Desactivar reducción no inicia auto. |
| Audio de generación anterior | Update, navegación y omisión de apertura cancelan audio pendiente aunque la nueva configuración también lo habilite. Se conserva consentimiento separado. |
| Foco y formulario | Se mantiene la reconciliación por ID y estado del renderer; actualización de apariencia no reinicia la respuesta simulada. Regresión de navegador ejecutada. |

Cambios: `src/experience/immersive/controller.js`, nuevo `observation-set.js`, `lab/experience/main.js`, guard local en `lab/motion/main.js` y cinco pruebas en `tests/experience-immersive.test.js`. No se modificaron schema, precios ni servicios comerciales.

## Transferencia: desarrollo y compilación aislada

Presupuesto original conservado: **350 KiB = 358,400 bytes**. Baseline histórico: 645,399 bytes en Vite dev. Se eliminaron imports duplicados de fixtures essential/subtle; ahora se derivan de la fixture técnica común conservando las referencias de perfil conocidas. No se ocultan errores ni se eleva el umbral.

Muestra nueva con Edge headless, caché desactivada, carga inicial del laboratorio cerrado. Ver [medición por archivo](evidencia/cierre/transferencia-por-archivo.json). `transferSize` incluye sobrecarga HTTP; decodedBodySize permite distinguir compresión. Los resultados optimizados dependen de gzip en el preview local.

| Archivo o grupo dev | Transferencia observada aproximada, bytes |
| --- | ---: |
| Cliente Vite | 182,835 |
| Validación de configuración | 83,137 |
| Entrada del laboratorio | 52,512 |
| Controller | 50,638 |
| Validador de schema | 32,277 |
| Registro | 21,491 |
| Motion nativo | 21,059 |
| Operaciones | 19,944 |
| Renderer | 19,061 |
| Vistas | 18,637 |

La muestra de dev fue **564,876 bytes: sigue fuera del presupuesto**. El detalle exacto y el total vigente están en el JSON, que puede cambiar al repetir la medición. Imports dinámicos podrían diferir herramientas de Motion Lab, pero renderer/validación/registro son necesarios al arrancar Experience Lab; diferirlos no elimina su coste total. Separar manifest de activos y registros por familia es la siguiente optimización razonable cuando existan familias reales. No convertir la validación en una petición remota.

Se añadió `test-support/vite-lab.config.js` exclusivamente para QA local, con entradas explícitas Experience/Motion, `publicDir:false` y copia de solo los dos medios sintéticos propios y su manifest. No se usa en `npm run build`, Vercel ni sitio comercial. El modo explícito `technical-lab-local` permite ejecutar esos bundles fuera de DEV para medirlos. **No es autenticación ni autorización para publicar.**

La muestra optimizada inicial fue **25,949 bytes transferidos**, dentro del límite: HTML ~1.4 kB, JS Experience ~19.5 kB comprimido (~72.4 kB decodificado), JS compartido ~2.4 kB y CSS ~2.6 kB. No se solicitaron retrato/audio con la apertura cerrada. No equivale al coste completo tras consentir audio o abrir la composición. No es benchmark productivo, móvil físico, GPU ni p75; una muestra no acredita rendimiento estadístico. El JSON actualizado prevalece sobre estas cifras iniciales.

### Reproducción local

```powershell
npm test
npm run build
npm run dev -- --host localhost --port 5173 --strictPort
# En otra terminal, compilación técnica fuera de dist:
node node_modules/vite/bin/vite.js build --config test-support/vite-lab.config.js --mode technical-lab-local --outDir "$env:TEMP/celebremos-technical-lab-closure"
node node_modules/vite/bin/vite.js preview --config test-support/vite-lab.config.js --outDir "$env:TEMP/celebremos-technical-lab-closure" --host localhost --port 5175 --strictPort
```

Abrir `/lab/experience/` y `/lab/motion/`. Scripts CDP requieren Edge local, depuración remota en loopback y el perfil temporal que documenta `test-support/cdp-client.mjs`; no son runners portables de CI. No se instaló navegador ni dependencia. Para regenerar `closure-02-review.mjs`, levantar ambos puertos. El script artístico usa únicamente el archivo local.

## Resultados y límites

- **77 pruebas unitarias pasan, 0 fallan, 0 omitidas**: [salida](evidencia/cierre/pruebas.txt). Cinco nuevas cubren autoavance, historial, observers y cancelación de generación.
- **Build comercial pasa**: [salida](evidencia/cierre/compilacion-comercial.txt); las rutas lab siguen fuera de sus entradas. No se modifica el Vite comercial local preexistente.
- **26 comprobaciones de navegador pasan** al repetir el runner de 01B.2: [salida](evidencia/cierre/regresion-browser.txt), [resultado](evidencia/cierre/browser.json). Se conservó la evidencia histórica anterior, las nuevas capturas están bajo `evidencia/cierre/`.
- Reconciliación y destrucción: [resultado](evidencia/cierre/lifecycle-browser.json), contadores propios a cero. Preferencias: [resultado](evidencia/cierre/preferencias.json).
- El presupuesto dev permanece pendiente. No se repitieron en este cierre el ensayo limitado CPU/red ni BFCache nativo; la evidencia previa sigue siendo histórica. No hay certificación Safari, lector de pantalla, contraste de la propuesta artística ni dispositivos físicos.
- Los contadores propios no prueban ausencia absoluta de trabajo interno de navegador/Vite. No se declara regresión visual comercial pixel-perfect en esta sesión; no se editó el comercial y la compilación pasa.

Acoplamientos pendientes: composición importa el SVG propio y presupone roles de retrato/planos; presets son IDs de laboratorio y tipos hero/program/location/rsvp. No deben convertirse en Editorial mediante cambio de nombre. La sustitución propuesta mediante representaciones, técnicas y manifests confiables está en [fase 02](../fase-02/02-arquitectura-editorial.md).

## Estado y frontera

Preservados `.gitignore`, `.htaccess`, README raíz, scripts, docs/fase-00, vite.config.js y logo preexistentes. Logo SHA-256: `6A1B17B94ED979226125276D0A5CE8F4047018186F4FEBE69103D0275D9CFCA5`. No hay nuevas dependencias ni cambios comerciales. Este cierre corrige núcleo; **02A no está implementada**. La fase 02 solo audita y propone. No se concede permiso productivo a ningún módulo.
