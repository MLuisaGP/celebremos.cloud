# Roadmap y aceptación — actualizado por fase 00B

Estado: diseño propuesto. **Ni 01A ni 01B están autorizadas o implementadas.** La ampliación no modifica paquetes, precios, pagos, landing ni infraestructura.

## Fases y puertas de revisión

| Fase | Resultado | Puerta de salida |
| --- | --- | --- |
| 00 | Auditoría modular original y evidencia | Referencia histórica conservada |
| 00B | Contrato ampliado, perfiles, lifecycle, recursos, alternativas y este roadmap | Revisar propuestas y autorizar explícitamente 01A y/o 01B |
| 01A — motor modular | Validación, registros, fixture ficticia, renderer neutro y eliminación dinámica | Criterios A01–A12; entrega sin publicación |
| 01B — laboratorio de movimiento | Prueba aislada de apertura, tres escenas, navegación/pausa/directo/audio/fallback | Criterios B01–B16; elección tecnológica revisable |
| 02 | Familia visual definitiva de dirección creativa adaptada al contrato | Revisión creativa, responsive, a11y, recursos y compatibilidad; no publicación implícita |
| 03 | Editor privado, identidad, borradores y recuperación persistente | Proveedor, presupuesto, privacidad y concurrencia aprobados |
| 04 | Integración de solicitudes, cotizaciones y alcance contratado | Snapshots y contrato legacy probados; aprobación aparte para pagos |
| 05 | Funciones reales, grants y publicación con rollback | Revisión por módulo y operación; no activar planned |
| 06 | Medios colaborativos/QR/PWA y escala según prioridad | Quotas, offline, sincronización, soporte y costos resueltos |

01B consume las interfaces puras acordadas en 01A; puede prepararse su diseño visual en paralelo, pero su prueba debe integrarse contra el mismo contrato, no un runtime alternativo. Aprobar 01A no aprueba automáticamente 01B ni una dependencia. Cualquier cambio de librería, infraestructura, pagos o despliegue se tramita en el alcance que corresponda.

## 01A — Motor modular

Alcance: formalizar contrato draft.2 a versión revisada, validación estructural/semántica compartida, errores con path, registros e IDs, dependencias/grants con dobles de prueba, canonicalización/digest y migraciones explícitas. Renderer DOM técnico independiente, sin animación de producción; fixture ficticia, activación/desactivación y lifecycle. Interpretar perfiles en forma declarativa; su ejecución narrativa queda para 01B.

| ID | Criterio y evidencia |
| --- | --- |
| A01 | Rama fuera de main y diff de alcance; cambios previos preservados, logo sin sobrescribir |
| A02 | Contrato/schemas versionados: fixture válida, unknown keys/version, límites, token peligroso y refs rotas probados |
| A03 | Roundtrip y digest deterministas; migración conserva original y rechaza rutas ausentes; sesión no cambia digest |
| A04 | Resolver detecta ciclos/dependencias/conflictos/estado no publicable y compatibilidad perfil/plantilla/módulo |
| A05 | Una configuración abastece contenido de tres perfiles sin duplicar lógica ni textos |
| A06 | Desactivar sección/módulo retira DOM, navegación y cargas; no quedan refs inválidas, y dependencias activas dan diagnóstico |
| A07 | update/dispose no duplican listeners/timers; ausencia de grants impide adaptador productivo aunque JSON lo solicite |
| A08 | Entry point y CSS separados; no importar main/CSS comercial ni motor desde landing |
| A09 | Fixture íntegramente ficticia, cero llamadas reales a pagos/correo/datos; planned continúa planned |
| A10 | 19 pruebas actuales y build pasan, más pruebas nuevas reportadas separadamente; tabla comercial sin cambios |
| A11 | Renderer neutro a 320/375/768/1024/1440 px y teclado; baseline comercial sin diferencias no aprobadas |
| A12 | Guía creativa/manifest/tokens revisados; sin plantilla definitiva, editor público, BD, dependencia no aprobada, deploy ni cambios de pagos |

## 01B — Laboratorio de movimiento

Probar una apertura de sobre sencilla con tres escenas ficticias: bienvenida, programa y formulario simulado. Son composiciones técnicas neutras, no el primer diseño comercial aprobado. Interacción simula éxito local sin correo ni persistencia. Cierre como estado del controller. Assets sintéticos propios de laboratorio, con manifest measured y derechos resueltos; los paths de la propuesta actual no son recursos disponibles.

| ID | Criterio y evidencia |
| --- | --- |
| B01 | Apertura omitible desde primer render; información y teclado disponibles antes de descargar decoración |
| B02 | Tres escenas por IDs, anterior/siguiente/índice y finalización/repetición sin duplicar contenido funcional |
| B03 | Perfil, navegación y preferencias independientes; mismo contenido visible en immersive/subtle/essential y directo |
| B04 | Avance auto solo tras inicio explícito; pausa/reanuda conservan tiempo seguro y no acumulan avances al volver de pestaña |
| B05 | Formulario, firma o galería simulados emiten interacción; avance suspendido mientras estén activos y reanudación explícita |
| B06 | Pausa user + interaction + hidden se resuelven por motivo; cerrar formulario/volver a pestaña no anula pausa manual |
| B07 | Desactivar escena del programa y escena activa reconstruye el plan sin huecos/player huérfano, con foco válido |
| B08 | Cero escenas → directo; refs inexistentes → error; toggle durante transición cancela callbacks viejos por generación |
| B09 | Botón directo durante opening/touring/paused/interacting/completed mantiene datos editados y no espera animación |
| B10 | Reduced motion al inicio y dinámico cancela auto/efectos, usa essential/document y no vuelve a immersive automáticamente |
| B11 | Audio opt-in separado de abrir, inicialmente mudo; mute/volumen accesibles y bloqueo/rechazo de play no bloquea contenido |
| B12 | WebM alfa/HEVC alfa u otras variantes se seleccionan sin descargar todo; decode/timeout falla a poster/vector/MP4 opaco preparado; nunca caja negra obligatoria |
| B13 | Oculto/offscreen suspende efectos/audio; dispose limpia eventos, observers, timers, RAF, animaciones, video, audio y requests tras 20 ciclos |
| B14 | Evidencia en móvil/tablet/escritorio, Safari iOS y Chrome Android reales, más Chromium/Firefox/WebKit automatizados según disponibilidad; no presentar emulación como dispositivo real |
| B15 | Medir presupuestos del doc 10, teclado/foco/lector/reduced motion; informar incumplimientos y fallback, sin declarar AA por un escáner |
| B16 | CSS/WAAPI baseline; GSAP solo si se autoriza la dependencia y su uso; 19 pruebas y build conservados, sin producción ni cambios comerciales |

B12 admite comenzar con una decoración estática mientras se preparan los videos, pero no se considera cerrado el criterio de compatibilidad alfa hasta probar archivos reales en la matriz. Si faltan dispositivos o medios medidos/derechos, registrar criterio pendiente, no marcar 01B aprobada por pasar unitarias.

## Puertas compartidas y cierre de 00B

Las anteriores AC01–AC16 de fase 00 se redistribuyen: conservación/alcance A01/A12; contrato/migración A02/A03; resolver A04; fuente única A05; desmontaje A06/A07 y B07/B13; reutilización A05/A12; demo A09; grants A07; aislamiento A08; regresión A10/A11; responsive/accesibilidad A11 y B14/B15; guía creativa A12; reporte honesto A10 y B14–B16. No se rebajan criterios al dividir subfases.

Pendiente revisar [13-decisiones-cambios-00b.md](13-decisiones-cambios-00b.md), el contrato y presupuestos con desarrollo/dirección creativa. Al cerrar 00B detener trabajo; autorización expresa precede a implementar cualquiera de estas subfases. Una revisión del diseño no autoriza commit, push, producción, contratación ni instalación.
