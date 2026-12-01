# Control artístico: apertura → portada → fecha M05

Fecha: 2026-12-01. Rama `yesi`. Baseline `69b1e9855f2fc628eb4f1a4aa0044adcb6706565`.

Entrega local para revisión artística. No constituye aprobación visual definitiva. Se detiene aquí el recorrido: sin Animated Mailing, otras propuestas completas, envíos reales, cambios de contrato, instalaciones o despliegue.

## Revisión privada

- [Comparación HTML](evidencia/passage-m05-local/comparacion.html): 18 pares referencia/piloto, móvil 390×844 y escritorio 1440×900, full/close/sin retrato, progreso 0 / 0.5 / 1; apertura intermedia, llegada directa/sobre y RSVP.
- [ZIP autónomo](evidencia/passage-m05-local/Nocturna_M05_Passage_Revision_Privada.zip): HTML y sus 54 archivos asociados, con integridad ZIP y referencias comprobadas. Se abre extrayendo todo en una carpeta.
- Grabaciones: [móvil, sobre y scroll reversible](evidencia/passage-m05-local/390-envelope-hero-date-reversible.webm), [escritorio, sobre y scroll reversible](evidencia/passage-m05-local/1440-envelope-hero-date-reversible.webm), [reveal móvil](evidencia/passage-m05-local/390-direct-portrait-reveal.webm), [reveal escritorio](evidencia/passage-m05-local/1440-direct-portrait-reveal.webm).

Todo lo anterior permanece ignorado por Git: contiene arte autorizado únicamente para ensayo local. Los enlaces privados no funcionan desde un clon remoto. El ZIP no autoriza su publicación. No se altera la referencia congelada ni sus originales; su copia instrumentada permite terminar la apertura y fijar el progreso. En la comparación se igualan datos ficticios y dimensiones, conservando las diferencias compositivas identificadas abajo.

## Cambios y estructura

- `lab/editorial/nocturna/cinematic.js`: adaptador M05 con motion y geometría registrados por identificador/versiones estables, roles de escenario/hero/date y driver compartido `createScrollPassage`. Se conservan las ecuaciones artísticas de cámara, planos reales, luz, foco selectivo y tipografía. No es un fade entre pantallas.
- `cinematic.css`: escenario sticky aislado, track natural y presentación de RSVP. Portada y fecha son los nodos vivos del renderer, reubicados temporalmente; el escenario y mundo se devuelven antes de reconciliar o destruir. No hay una segunda invitación ni formulario clonado.
- `pilot.js`: montaje/actualización/destrucción de los adaptadores, política de entrada y foco. La llegada desde el sobre no dispara Portrait Reveal. La entrada directa con movimiento usa cámara, máscara de retrato y recorte tipográfico WAAPI; scroll o cancelación liberan el reveal. Essential y reduced muestran secciones estáticas, sin track narrativo. Repetir es una acción explícita que vuelve al inicio; el passage nunca controla ni intercepta el scroll.
- `two-piece.js`, `two-piece-geometry.js`, `two-piece.css`: continuidad de solapa/sombra, límite superior en formatos cortos, disolución progresiva del papel fotográfico, tinta y luz hasta el DOM final. Conservan materiales M05, oclusión de bolsillo/solapa y tiempos 2600/1100 ms. Medición cacheada al montar y en cambios de tamaño, orientación, fuentes/contenido; el draw utiliza transforms y geometría pura, sin lecturas de rectángulos por frame. Los márgenes del soporte se resuelven mediante escala.
- `views.js` y `src/experience/rsvp-service.js`: opciones nativas de asistencia en fieldset/radios, conservando el binding select anterior. El servicio compartido conserva nombre/asistencia/respuesta en memoria y dispone sus listeners. No realiza peticiones ni persiste.
- `tests/nocturna-passage.test.js`: cinco pruebas nuevas; scripts `test-support/nocturna-passage-*.mjs`, `package-nocturna-passage.py` y configuración baseline reproducen revisión, grabaciones, empaquetado y mediciones locales.

Si se desactiva fecha se elimina el passage y la sección; `event.startsAt` permanece intacto. Desactivar RSVP elimina completamente formulario y servicio. Cambios de variante conservan contenido y estado. El manifiesto y presets siguen separados de la lógica; Plata puede aportar otros presets/medios y otra dirección puede registrar representaciones propias sin adoptar este DOM. No se implementan Plata ni Íntima, ni se modifica draft.3.

## Ejecución local

Con la preparación privada M05 existente:

```powershell
npm run dev -- --host localhost --port 5173 --strictPort
```

Ruta: http://localhost:5173/lab/editorial/nocturna/ . Entrada directa: `?entry=direct`; alternativas `?profile=subtle`, `?profile=essential`, `?originals=1`. Inspector: variantes, módulos, contenido, materiales, pausar/omitir/repetir. El sitio comercial sigue en su ruta habitual.

El [README del laboratorio](../../lab/editorial/nocturna/README.md) documenta preparación autorizada y derivados. Un clon sin recursos utiliza el fallback técnico. Build de revisión independiente, sin publicDir comercial:

```powershell
node node_modules/vite/bin/vite.js build --config test-support/vite-m05-local.config.js --mode m05-local-review --outDir "$env:TEMP/celebremos-m05-local"
node node_modules/vite/bin/vite.js preview --config test-support/vite-m05-local.config.js --outDir "$env:TEMP/celebremos-m05-local" --host localhost --port 5176 --strictPort
```

Los scripts CDP necesitan el Edge local configurado en `test-support/cdp-client.mjs`; no son CI portable. No se instaló ninguna dependencia. El build técnico contiene medios privados y no debe desplegarse.

## Verificación y resultados

- `npm test`: **102/102**, conservando las 97 anteriores. Cinco nuevas cubren reversibilidad/planos/luz, amplitud subtle, solapa en altura corta, radios con estado y cleanup de WAAPI.
- Navegador Edge 158: **142 comprobaciones** del passage en 320×568, 390×844, 768×1024, 1440×900 y 844×490, con full/close/type-only, avance/retroceso, módulos, fecha conservada, RSVP conservado, teclado, reduced y 20 ciclos de destrucción/montaje.
- Regresión de apertura: **113 comprobaciones**, sin fallos; progreso durante actualización, destinos finales, materiales, ausencia de clones interactivos/IDs duplicados, cancelación y limpieza.
- `npm run build` y build técnico optimizado: correctos. Los bundles comerciales principales siguen `main-BXbzSmZ3.js` y `components-DMgM-MQ5.css`.

Resultados detallados: [pruebas](evidencia/passage-m05-local/pruebas.txt), [navegador](evidencia/passage-m05-local/browser.json), [apertura](evidencia/passage-m05-local/opening-regression/review.json), [build comercial](evidencia/passage-m05-local/build-comercial.txt), [build técnico](evidencia/passage-m05-local/build-tecnico.txt), [grabaciones](evidencia/passage-m05-local/recordings.json). Capturar vídeo añade coste y altera cadencia: no se presenta como medición de FPS ni certificación de fluidez en dispositivos reales.

La primera captura de referencia conservaba `openingDone=false`; se corrigió la instrumentación y se regeneraron los pares. Una primera grabación en dev fue interrumpida por HMR (`__recording` ausente); las grabaciones entregadas se realizaron sobre el build técnico estable. No fueron fallos ocultados del renderer.

## Rendimiento

El [JSON completo](evidencia/passage-m05-local/performance.json) separa Vite dev 5173 y build optimizado 5176, tres muestras frías por escenario, móvil/escritorio, sobre/directa y condiciones limitadas. Límite simulado: CPU 4×, RTT 150 ms, descarga 200 000 B/s. Son mediciones locales de Edge, sin representar automáticamente hardware móvil real.

El presupuesto inicial es **350 KiB = 358 400 B**, separado del coste de precarga y recorrido completo. Los derivados autorizados y originales se conservan; se cargan únicamente medios del ensayo/selección actual y el inspector carga materiales al abrirse. No se descargan otras direcciones o paletas automáticamente.

La comparación de layout usa el mismo host nuevo y sustituye exclusivamente `two-piece.js` por el baseline remoto en un build temporal 5178: tres muestras de 90 pasos, sin capturas. Permite aislar la reducción de relayout del draw, sin atribuirla a todo el motor ni confundirla con FPS/GPU. Las cifras consolidadas se adjuntan al cierre de esta sección.

## Desviaciones, límites y decisiones pendientes

- Cámara y curvas proceden de M05. Se limita también el desplazamiento del retrato full en subtle, coherente con su amplitud reducida. Se mejora la máscara inferior/contraste móvil y se corrige el recorte superior; esas diferencias son propuestas a revisar.
- El piloto conserva la navegación de los módulos habilitados, sin el enlace a historia ni índice editorial de la referencia completa. Los controles de laboratorio y los detalles del evento son técnicos/ficticios. RSVP conserva nombre y estado; su panel y radios se aproximan a M05, sin reclamar identidad artística definitiva.
- La disolución del soporte y la transición de tinta/luz necesitan aprobación visual. Sin certificación de contraste WCAG completa, lector de pantalla real, Safari/iOS, Android físico, GPU o batería. Se verificaron semántica nativa, foco, inert, reduced y ausencia de overflow en la matriz automatizada.
- Se usan fuentes de sistema según el preset actual. No se incorporan fuentes, imágenes o música externas. Los derechos comerciales de los medios M05 permanecen pendientes; únicamente está autorizado este ensayo privado.
- Fecha → RSVP permanece estable, sin nueva transición narrativa. Animated Mailing y cualquier ampliación del recorrido quedan pendientes de autorización. Se requiere revisión artística del paquete privado antes del siguiente hito.

## Estado Git

Trabajo local sobre `yesi`, sin commit, staging, push ni despliegue de este control. `main` intacta. Se preservan los cambios concurrentes previos en `.gitignore`, `public/assets/logo.svg`, `vite.config.js`, `.htaccess`, `README.md`, `docs/fase-00/` y `scripts/`. No se modifican precios, APIs, pagos, cotizador o portafolio. El único archivo compartido funcional modificado es el binding de RSVP, compatible con select y probado por la suite existente.

Los recursos artísticos, manifests privados, evidencias y ZIP siguen ignorados por Git. El HEAD remoto de referencia continúa `69b1e9855f2fc628eb4f1a4aa0044adcb6706565`; este informe no afirma publicación de los avances locales.
