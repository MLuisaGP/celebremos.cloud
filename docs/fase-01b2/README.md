# 01B.2 — Laboratorios cinematográficos experimentales

Estado actualizado 2026-12-01: **01B.2 ya fue publicado con autorización posterior** en `43131cb7be800b221b22b20c581b6d3b9c6a1a16`, verificado contra `origin/yesi`. Las nuevas correcciones de cierre siguen locales y sin commit/push. Ver [cierre técnico](01-cierre-tecnico.md) y [preparación artística 02.0](../fase-02/README.md).

Actualización de consolidación: las correcciones de cierre y documentación técnica 02.0 también se publicaron con autorización en `a843cb623eb1b49fe1a51551f1adc13f23cfcf22`. Referencias artísticas excluidas. El [control ejecutivo](../fase-02/07-control-ejecutivo.md) distingue esa publicación de la infraestructura técnica nueva que sigue local.

El reporte siguiente conserva las mediciones de la entrega original. No es Editorial ni producto terminado. No se instalaron dependencias ni se ejecutó despliegue. ExperienceConfig sigue en `1.0.0-draft.2` y el schema no se modificó.

## Rutas locales

Con Vite iniciado (`npm run dev -- --host localhost --port 5173 --strictPort`):

- **Experience Lab:** http://localhost:5173/lab/experience/
- **Motion Lab:** http://localhost:5173/lab/motion/
- Laboratorio de núcleo conservado: http://localhost:5173/lab/

Ambas nuevas rutas tienen guard DEV y noindex, no son entradas del build comercial y no se enlazan desde la landing. No tienen autenticación: una ruta sin enlaces **no es** control de acceso. No servir las fuentes en producción. Los servicios funcionales son simulados, no hay API de invitados ni persistencia remota.

Experience Lab: abrir u omitir, anterior/siguiente/índice, auto explícito, pausa/reanudar, directo, repetir, perfiles, ubicación dinámica, reduced motion y audio sintético opcional. Motion Lab: Portrait Reveal y Depth of Field, play/pause/restart/cancel/seek, progreso y prueba separada de scroll natural. Cancelar restituye la composición completa. No hay wheel interception ni scroll suave obligatorio.

## Cierre de 01A y publicación autorizada

Los tres commits selectivos están en `origin/yesi`, verificados con ls-remote:

| Commit | Contenido |
| --- | --- |
| `2428ac9cff6b80a4cb717e1517ee95305260cc34` | Solo script npm test → node --test |
| `8fcdce4480027eb09144d130270a78c1eb6bac7e` | Correcciones/cierre de 01A, QA y análisis del residual |
| `cbb48a968f38b09e755301e042b5c44175e78f25` | Investigación/documentación 01B.1 |

El residual original de 55 píxeles se localizó en seis regiones de glifos; sus métricas eran iguales. Se generaron recortes x6 de baseline/resultado/diferencia. La repetición controlada de 1440 coincidió; se documentó variación no funcional de rasterización, conservando el fallo de una captura global fluctuante. No se cambió el sitio para satisfacer pixel-perfect. Ver [cierre actualizado](../fase-01a/04-cierre-revision.md).

Estado histórico al redactar la entrega original: autorización hasta cbb48a9. Posteriormente se autorizó y publicó 01B.2 en 43131cb. Las nuevas correcciones del cierre enlazado arriba siguen fuera del índice.

## Arquitectura efectiva

| Pieza | Responsabilidad |
| --- | --- |
| ExperienceController | Estado de experiencia, único temporizador de avance, navegación, generaciones y motivos de pausa |
| createNativeMotion | Adaptador WAAPI de presets propios con prepare/play/pause/resume/cancel/dispose, seek y refresh definidos |
| createAudioEngine | Consentimiento explícito, HTMLAudio, mute/volumen, suspensión por motivo, cancelación y destrucción |
| createMetrics/listen | Contadores propios de listeners/observers/timers/RAF/animaciones/audio y muestras RAF |
| createComposition | DOM decorativo original y roles conocidos para retrato/planos; no duplica formulario ni texto semántico |
| Renderer/plan de 01A | Continúan siendo dueños del contenido y módulos; el controller no calcula precios ni concede permisos |

`phase`, `resumePhase`, `pauseReasons`, `runGeneration`, activeSceneId, progress, autoRequested y preferences viven en memoria. No se serializan en ExperienceConfig. La apertura, escena, efectos de documento y audio tienen handles/canales separados; se pueden cancelar independientemente. Una pausa en opening conserva resumePhase=opening; al retirar solo uno de varios motivos no reanuda. Los callbacks comprueban generación y propiedad del handle antes de cambiar estado.

El perfil immersive usa una apertura sencilla, tres targets principales y cobertura derivada al activar ubicación. El perfil subtle usa documento natural y revelaciones observadas, sin capturar rueda; essential muestra información sin apertura/auto/efectos complejos. Directo y reduced motion cancelan el recorrido; retirar reduced motion no inicia por sí mismo una nueva experiencia. Para volver a recorrido se requiere repetir/iniciar explícitamente.

Auto no inicia al cargar, ni al abrir simplemente: se pide Reproducir auto. Solo lectura timed tiene hold de 8 s; módulo interactivo manual no autoavanza. Entrar al formulario suspende por token; salir deja pausa user para que reanudar sea explícito. El scroll manual suspende el guiado y elimina su solicitud auto; reanudar la pausa no restaura auto sin pedirlo de nuevo. No se impide teclado, enlaces, hashes o scroll del navegador.

Actualizar config valida antes de cancelar la versión viva; una entrada inválida conserva la experiencia. Una válida invalida callbacks viejos, conserva ID activo si existe y reconcilia contra el renderer; si desaparece, elige target superviviente. Cambiar perfil y retirar/agregar ubicación conserva el formulario. Repetir reinicia narrativa sin borrar el estado del módulo; destroy sí libera estado efímero y requiere montaje nuevo. BFCache usa pausa page-cache y conserva instancia, en vez de destruirla durante pagehide persisted.

No se creó un framework de timelines. La interfaz se limita a handles de animaciones registradas; puede añadirse otro backend después sin cambiar configuración, módulos o controller. La coordinación sigue en código propio, sin selectores, callbacks, coordenadas o keyframes recibidos del cliente.

## Recursos y derechos

- `lab/assets/portrait-v1.svg`: ilustración geométrica original, 800×900, sin imagen de persona real ni fuentes externas.
- `lab/assets/tone-v1.wav`: PCM mono, 16 kHz, 2 s, combinación matemática de tonos 220/330 Hz y envolvente; no música comercial.
- `lab/assets/manifest.json`: bytes y SHA-256 medidos, referencias de uso técnico y derechos de generación original.
- Planos de Depth of Field: gradientes CSS originales; blur se reduce en viewport limitado y se elimina en reduced motion.

Se registró familia técnica `technical-motion` y manifest de recursos, conservando draft.2. No hay nuevos campos del contrato. La fixture nueva tiene audio optativo habilitado como autoría, pero no crea ni solicita la pista hasta el consentimiento. El módulo SVG se carga solo si se construye la composición. No se copiaran medios, identidad o código de ERA/Editorial.

Audio: silencio inicial y botón separado de la apertura. La promesa play rechazada se maneja como estado blocked; un recurso fallido permite continuar en silencio. Pausa, mute, cancel, ocultación y destroy detienen reproducción; un motivo de suspensión restante impide reanudar. El volumen se limita a 0–1; la capacidad de ajustar volumen puede variar en otros dispositivos y no está certificada en Safari iOS.

## Pruebas y evidencias

- **72 unitarias aprobadas, 0 fallidas, 0 omitidas**: 56 anteriores más 16 de 01B.2. [Salida](evidencia/pruebas.txt).
- **Build comercial correcto**. Seis artefactos HTML/JS/CSS coinciden con SHA-256 del baseline de entorno público alineado; no hay laboratorios en dist. [Compilación](evidencia/compilacion.txt), [aislamiento](evidencia/build-isolation.json).
- **26 comprobaciones reales en Edge**, más **4 adicionales**: apertura/pausas, perfiles, estado funcional, ubicación derivada, reducido inicial/dinámico, consentimiento/mute, cinco viewports, ciclos y ausencia de red externa/errores no capturados. [QA](evidencia/browser.json), [adicionales](evidencia/additional-browser.json).
- 20 ciclos por laboratorio devuelven todos los contadores propios a cero. Unitarias prueban además timers, generaciones obsoletas, pausa simultánea, cancelación/fallo WAAPI y audio bloqueado/recurso fallido.
- BFCache **nativo** restaura marcador y formulario ficticio tras navegar a otra ruta y Atrás; pageshow persisted=true. Resultado en [rendimiento](evidencia/performance.json).
- Resize durante efecto mantiene un solo conjunto de animaciones; refresh conserva progreso y recalcula reducción de filtros por viewport.

Se inspeccionaron capturas propias: [apertura a mitad](evidencia/opening-half.png), [retrato a mitad](evidencia/portrait-half.png), [Portrait aislado](evidencia/motion-portrait-35.png), [Depth móvil](evidencia/depth-390.png). Responsive directo: [360](evidencia/experience-360.png), [390](evidencia/experience-390.png), [768](evidencia/experience-768.png), [1024](evidencia/experience-1024.png), [1440](evidencia/experience-1440.png).

[Grabación WebM de Portrait](evidencia/motion-portrait-recording.webm): frames del viewport CDP a ~10 fps codificados con MediaRecorder VP8 ya disponible. Tiene sobrecarga de captura y no se usa para medir rendimiento; no es una exportación cinematográfica de producción. No se instaló ffmpeg ni encoder externo.

Fallos intermedios: en el primer harness de audio no se solicitó la pista porque quedaban motivos de pausa de la prueba previa; se corrigió el escenario para retirar únicamente esos motivos antes de pedir reproducción, conservando la política del motor. Los tests unitarios de audio verifican explícitamente que con motivos activos no se reproduce. Los pequeños errores de escritura/import del desarrollo se corrigieron antes de medir; las suites finales no omiten tests.

## Expectativas frente a resultados de rendimiento

[Presupuestos definidos antes de medir](00-presupuestos.md). Edge 158 headless, una muestra normal y una limitada (CPU×4, 150 ms RTT, 1.6 Mbps bajada), Vite de desarrollo y caché desactivada. No es benchmark de GPU, Lighthouse, p75 de campo ni dispositivo físico.

| Métrica | Objetivo | Resultado |
| --- | --- | --- |
| Transferencia Motion Lab | <=350 KiB | 245,982 bytes en cada muestra: dentro |
| Transferencia Experience Lab | <=350 KiB | 645,399 bytes: **excede**, pendiente optimizar carga de registros/fixtures y módulos de desarrollo |
| Inicialización Motion Lab tras imports | <=200 ms / <=800 ms limitado | 4.5 / 6 ms: dentro |
| Inicialización Experience Lab tras imports | mismos límites | 9.8 / 22.5 ms: dentro |
| RAF frame interval p95, técnicas | <=34 ms / <=67 ms limitado | ~16.8 ms en ambas: dentro de estas muestras |
| Long tasks de la muestra Motion Lab | <=2 | 0; no extrapolar a todos los escenarios |
| Audio antes de consentimiento | 0 requests | 0 en ambos laboratorios medidos |
| Handles propios tras destroy | 0 | todos los contadores a 0, normal/limitado y 20 ciclos |
| RAF/timers al suspender | 0 activos | comprobado con pausa y falta de visibilidad; las animaciones quedan pausadas, se liberan al cancelar/destroy |

El presupuesto de transferencia **no se declara satisfecho globalmente**. Se mantiene el umbral original. Vite sirve módulos y datos sin el empaquetado productivo; aun así son bytes reales del laboratorio y requieren trabajo antes de aceptar carga ligera. No se optimizó alterando los headers o bundles del comercial. [Motion/performance/BFCache/fallos](evidencia/performance.json), [Experience](evidencia/experience-performance.json).

Los contadores prueban ownership de nuestros handles, no ausencia absoluta de trabajo interno del navegador, Vite o driver de QA. RAF mide intervalos entre callbacks, no raster/GPU time. No se midieron cinco corridas ni móviles reales; faltan dispersión estadística y perfil de energía/memoria antes de producción.

## Recomendación sobre GSAP

**No hace falta instalarlo para aceptar la arquitectura experimental actual.** CSS/WAAPI cubrieron apertura, máscara+escala, planos/blur, seek, pausa, cancelación, resize y composición dentro/fuera de escenas con la misma interfaz. La coordinación permaneció acotada al adaptador y controller, sin duplicar el renderer.

La limitación de peso de Experience Lab no se resuelve añadiendo otra librería. Si futuras composiciones artísticas requieren muchas secuencias anidadas, labels, segmentación tipográfica robusta o scrub complejo, proponer una comparación medida de Timeline/SplitText/ScrollTrigger con idéntica fixture y pruebas de limpieza. Revisión de licencia para el futuro servicio personalizable y autorización de dependencia preceden a instalarlo. No se eligió GSAP ni se descartó para todas las fases.

## Guía de integración artística

1. Mantener las referencias semánticas de 01A y un único DOM interactivo. Una escena puede tener momentos internos sin crear sección/formulario por cada beat.
2. Crear un preset registrado del build y roles de DOM propios. Implementar prepare/play/pause/resume/cancel/dispose; seek es progreso normalizado 0–1 del efecto, no del formulario o del contrato.
3. Cancel devuelve contenido estático completo; dispose libera eventos/animaciones/observers/requests. Ningún callback sobrevive su generación.
4. Componer técnicas en una escena mediante un handle propietario. No escribir keyframes o código en JSON; cualquier necesidad de parámetros autorales nuevos requiere propuesta de contrato/versionado.
5. Assets originales/autorizados con bytes/hash medidos y fallback. No convertir media pending en cleared ni quemar nombres/fecha en arte reusable.
6. Mantener pausas por interacción y preferencias fuera de la config. El arte no envía formularios, concede permisos ni calcula precios.
7. Repetir reduced motion, foco/teclado, resize, BFCache, fallos y 20 ciclos, y medir budgets en móviles reales.

Editorial y sus tres direcciones no se integran en esta entrega. La estética es intencionalmente técnica y original.

## Inventario de 01B.2 y estado Git

Nuevos: src/experience/immersive/{controller.js,native-motion.js,audio.js,metrics.js,compositions.js}; lab/experience/{index.html,main.js}; lab/motion/{index.html,main.js}; lab/immersive.css; lab/assets/{portrait-v1.svg,tone-v1.wav,manifest.json}; fixtures/experience/immersive-motion.json; tests/experience-immersive.test.js; test-support/{immersive-review.mjs,immersive-performance.mjs,immersive-hitos.mjs}; docs/fase-01b2/ y evidencia.

Modificado únicamente para 01B.2 entre los archivos existentes: shared/experience/registries.json agrega familia/manifiesto experimentales. No se modifica config.schema.json, renderer de 01A, main, precios, pagos, cotizador, portafolio o dependencias. El ajuste previo de test ya está en su commit autorizado separado.

Los ajustes locales previos (.gitignore, logo, vite.config.js, .htaccess, README raíz, scripts y docs/fase-00) siguen preservados. SHA-256 del logo: `6A1B17B94ED979226125276D0A5CE8F4047018186F4FEBE69103D0275D9CFCA5`.

Estado histórico de la entrega original: HEAD/remoto cbb48a9, sin staging/commit/push de 01B.2 en ese momento. Estado remoto verificado actual: 43131cb; el cierre nuevo no se ha publicado. No se desplegó. Se detiene la implementación aquí para revisión, con transferencia dev de Experience Lab y validación de dispositivos físicos pendientes; no se inicia Editorial definitiva ni otra fase.
