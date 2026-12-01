# M05 — primera apertura artística de dos piezas

Estado: **funcional en laboratorio, para revisión artística**, sin despliegue ni aprobación comercial. Se detiene aquí, antes de Animated Mailing, Portrait Reveal adicional, DOF animado y Cinematic Passage artístico. Rama yesi; baseline consolidado previo `c7346084be57b0e11d1572a20aba5aac9251c7aa`. No cambia ExperienceConfig draft.3.

Commit técnico publicado y verificado en origin/yesi: **`019159961c019ca9f3ac1a072fbc00fc5a8c5164`**. Contiene 20 archivos de código, pruebas y reconstrucción. Este reporte y el [resumen numérico publicable](evidencia/apertura-m05-resumen-publicable.json) se consolidan aparte. Los hashes de ambas entregas se proporcionan al finalizar; ningún recurso artístico o ajuste concurrente se incluye en esos commits.

## Probar y revisar

Ruta: **http://localhost:5173/lab/editorial/nocturna/**. Por defecto muestra el sobre cerrado. Pulsar «Abrir invitación»; el inspector recuperable ofrece material, carta, lacre, ornamento, composición, perfil, acceso directo y repetir.

- [Comparación de hitos y grabaciones, solo local](evidencia/apertura-m05-local/comparacion-apertura.html).
- [Grabación móvil](evidencia/apertura-m05-local/390-opening.webm) y [escritorio](evidencia/apertura-m05-local/1440-opening.webm).
- [Extracción móvil](evidencia/apertura-m05-local/390-pilot-extraction.png), [entrega al DOM](evidencia/apertura-m05-local/1440-pilot-handoff.png).
- [ZIP estático con comparacion.html y sus 30 PNG](evidencia/apertura-m05-local/Nocturna_M05_Comparacion_Estatica.zip).
- [ZIP de apertura con comparaciones y videos asociados](evidencia/apertura-m05-local/Nocturna_M05_Apertura_Revision.zip).

Extraer cada ZIP y abrir su HTML desde la carpeta extraída; las rutas de imágenes/videos son relativas. Toda esta evidencia es local y está excluida de Git. Las grabaciones muestran reproducción WAAPI real, con 36 frames CDP por grabación codificados en VP8 mediante MediaRecorder disponible en Edge. Tienen sobrecarga de captura; no equivalen a medición de FPS ni a exportación audiovisual final.

## Implementación efectiva

Capas propias y separadas: fondo/forro, solapa con anverso y reverso, bolsillo frontal, lacre hijo de la solapa, carta y retrato independientes. La solapa rota con perspectiva y cambia detrás de las piezas al abrirse; el bolsillo permanece delante durante la extracción. Se adaptaron las geometrías y SVG propios de M05; el arte SVG se genera **solo localmente** desde la referencia congelada. No se ejecuta el monolito como runtime.

Champagne, Café con leche y Dorado conservan texturas y forros asociados. Carta marfil/oscura, ornamento botánico/seco/foil/ninguno y lacres plain/laurel/dark, con iniciales derivadas de protagonistas y grabado SVG independiente. La tarjeta fotográfica usa el papel oscuro de la referencia, independientemente de la carta marfil. Dorado conserva los gradientes de sombras suaves específicos. No se tiñe globalmente el conjunto ni se reemplazan materiales por colores planos.

La coreografía usa `smoothstep` por segmentos sobre **2600 ms immersive / 1100 ms subtle**: aproximación, lacre, solapa, extracción, descenso, aterrizaje y disolución de material. El sobre conserva opacity=1 durante todo el descenso y sale de escena. La superficie de fondo se retira al final para entregar al DOM vivo; esto no sustituye la apertura física por un fade global. El contenido final conserva opacidad durante la entrega para evitar una caída de contraste entre clon y original.

`two-piece-geometry.js` es puro; recibe dimensiones y rectángulos vivos. `two-piece.js` construye el adaptador, utiliza un reloj WAAPI y muestrea su progreso con un único RAF propietario. El ExperienceController existente coordina montaje, pausa, omisión, generación y destrucción. Conserva el progreso de apertura al actualizar apariencia; repetir solo ocurre por acción explícita. Resize y carga de fuentes recalculan destinos sin guardar coordenadas en el contrato.

Los clones son decorativos, aria-hidden/inert, sin IDs de contenido, nombres de campos, enlaces, formularios o controles activos; los aparentes botones transportados son spans. Los IDs internos necesarios de gradientes SVG tienen namespace por instancia. Un solo RSVP vive en el renderer; no se clona ni se reinicia su servicio. Tras la apertura se restaura contenido semántico y foco; essential/reduced omiten el sobre. Restaurar movimiento no reproduce automáticamente la experiencia.

## Reconstrucción desde un clon limpio

Ver [README del laboratorio](../../lab/editorial/nocturna/README.md). El código y pruebas se publican selectivamente, no los medios, ZIP, HTML congelado, SVG artísticos, manifests locales, capturas o videos.

```powershell
python test-support/prepare-m05-local.py "C:\ruta\Nocturna_Champagne_Entrega_Artistica_Codex_M05.zip"
npm run dev -- --host localhost --port 5173 --strictPort
```

El preparador verifica ZIP/manifiesto/CRC y recrea assets.local.json, engraving.local.js y opening-art.local.json. No modifica el HTML de referencia. La geometría local no contiene imágenes data URI: las referencias se resuelven por hash a medios locales verificados. El bootstrap utiliza globs opcionales; si faltan medios, muestra diagnóstico y un fallback técnico con RSVP sin imágenes ni errores de importación. Si falta solo geometría de apertura, usa acceso directo con diagnóstico.

Con Edge/CDP del entorno disponible, `node --experimental-websocket test-support/generate-m05-responsive.mjs` crea derivados opcionales; sin ellos se usan originales. `?originals=1` fuerza originales para comparación; `?entry=direct` abre directo; `?profile=subtle` o `?profile=essential` comprueban perfiles. Estos parámetros solo gobiernan el host de laboratorio, no agregan campos a draft.3.

## Confianza y carga

`local-media.js` copia y cierra el manifest del host; exige autorización M05, derechos comerciales pending, ruta exacta `/lab/editorial/nocturna/media-local/<sha256>.<ext>` y coincidencia de hash. Comprueba además **los bytes descargados con SHA-256** antes de crear URLs blob para imágenes/texturas. Deduplica por URL/hash, revoca URLs al destruir la página y cancela solicitudes por generación. Los datos del visitante/configuración no pueden suministrar esa política. Fuera del contexto lab la excepción se ignora; producción y publicación siguen deshabilitadas.

Sobre cerrado carga escenario, exterior y cuerpo de lacre seleccionados; no carga todos los materiales. Antes de mover piezas se verifican y decodifican retrato, planos, papeles/forro y ornamento necesarios. El visitante ve «Preparando invitación» durante esa precarga. No se inicia extracción con recursos incompletos. La inspección de otros materiales es diferida. Al cargar familia/paleta distinta no se incluye su arte: no se implementaron otras direcciones.

Derivados justificados por el incumplimiento medido del control anterior: escenario 960 px (~74 kB) / 1440 px (~136 kB), retrato 720 px (~173 kB) / 900 px (~247 kB), canvas WebP calidad .92. Conservan relación de aspecto y alfa; originales exactos sin cambios, procedencia/hash registrados en responsive.local.json. Se compararon capturas original/derivado móvil y escritorio. No se promete resolución 4K nativa ni calidad idéntica bajo ampliación; la selección merece revisión artística, especialmente retina y recortes close.

## Verificación

- **97 unitarias pasan**, sin fallos/omitidas: 92 anteriores + cinco pruebas de geometría/tiempos/ownership/hash/rutas. Incluyen veinte ciclos de motion, cancelación tardía, pausa, seek, refresh, aliases sin descargas duplicadas y rechazo de bytes alterados. [Salida local](evidencia/apertura-m05-local/pruebas.txt).
- **113 comprobaciones Edge pasan**: 390/768/1440, full/close/type-only, tres materiales, lacres y cartas diferentes, nombres cortos/largos, progreso conservado en update, ausencia de controles/IDs duplicados en overlay, entrega geométrica, opacidad del sobre, resize, reduced, omisión y 20 ciclos. [Resultado local](evidencia/apertura-m05-local/review.json).
- Verificación adicional real: subtle finaliza a 1100 ms, essential sin overlay, reduced inicial sin apertura. [Resultados](evidencia/apertura-m05-local/profile-checks.json).
- Fallback sin medios comprobado en servidor aislado que omite las referencias locales en memoria: un formulario técnico, cero imágenes, diagnóstico y ninguna excepción de importación. [Resultado](evidencia/apertura-m05-local/fallback.json).
- Las 26 regresiones previas de Experience/Motion Lab pasan; el runner conserva las evidencias históricas. Compilación comercial y técnica local correctas. Logo y contrato sin cambios; no se instalaron dependencias.

Hallazgos corregidos: callbacks RAF ya cancelados podían decrementar dos veces el contador; la primera copia fotográfica usaba marfil en vez del papel oscuro; la entrega con ambas copias semitransparentes reducía contraste; el preview técnico antiguo no copiaba la textura de grano requerida por su antigua whitelist. Se corrigieron ownership, papeles/entrega y build. La textura anulada por los estilos M05 ya no se precarga innecesariamente. No se presentan fallos intermedios como pruebas aprobadas.

## Rendimiento por etapa

Presupuesto **350 KiB = 358,400 bytes**, sin modificar. Muestra local Edge headless con caché desactivada; bytes transferSize con headers. [Desglose local](evidencia/apertura-m05-local/performance.json). El inspector no se incluye en el total inicial.

| Escenario optimizado | 390 px | 1440 px |
| --- | ---: | ---: |
| Sobre cerrado | 239,460 B | 301,388 B |
| Entrada directa | 330,152 B | 466,720 B |
| Precarga antes de abrir / final / recorrido implementado | 704,065 B | 840,633 B |
| Apertura + inspector predeterminado | 705,842 B | 842,410 B |
| Entrada directa + inspector | 610,592 B | 747,160 B |

Inicial cerrado cumple en las dos muestras; directo móvil cumple y **directo de escritorio incumple**. Coste completo de apertura sigue por encima; no se presenta el presupuesto como aprobado globalmente. La precarga adicional tardó ~94 ms móvil / ~104 ms escritorio en el preview local, antes de iniciar el reloj. No extrapolar a móvil físico o red lenta.

Vite dev, separado: cerrado ~1.05/1.08 MB, directo ~1.10/1.24 MB, final de apertura ~1.51/1.62 MB; incluye cliente Vite y módulos sin empaquetar. El recorrido final hero/date/RSVP no solicita otros capítulos. No se midió el coste de técnicas futuras. Una muestra por escenario no acredita p75, FPS, GPU, energía o memoria total del navegador.

## Desviaciones y punto de detención

Se compararon cerrado, solapa, extracción, asentamiento y entrega contra M05 en móvil/escritorio con tiempos detenidos por harness local. El archivo congelado sigue exacto; la copia instrumentada de revisión está excluida de Git. Las geometrías de piezas/destinos siguen M05, pero controles de laboratorio, caption, gradación de fondo y la entrega final tienen diferencias visibles; no se declara fidelidad definitiva ni igualdad pixel-perfect. Las grabaciones no sustituyen revisión artística humana.

Pendientes: revisión de la primera apertura, Safari/iOS/dispositivos físicos, lector de pantalla completo, contraste formal, fuentes distintas del sistema y validación de derivados en pantallas retina. La variante responsive se selecciona al arrancar; al cambiar orientación se recalculan geometrías, pero no se descarga otra resolución a mitad de una apertura. No se añadió scroll hijacking. RSVP permanece estable; no se inventa un morph fecha→RSVP.

**Detención después de esta primera apertura funcional.** Animated Mailing y otras direcciones quedan fuera; Portrait Reveal adicional, DOF animado y Passage artístico hero→date se abordarán tras validar este sobre, evitando repetir la revelación del retrato. Se conserva el driver técnico previo sin declararlo coreografía artística completada.
