# 02A — primer control estático

Estado: contrato e infraestructura publicados en yesi; composición visual **solo local, pendiente de revisión**. No se completan todavía apertura de dos piezas ni Cinematic Passage artístico, conforme al punto de control obligatorio.

## Commits técnicos verificados

- `2259bbe4eb8ea84923cfad92528aea5bd944b94c`: infraestructura consolidada, RSVP compartido, vistas independientes y rollback de montajes parciales.
- `170cb3d17d9c2b1e817bccfc33f87723ef0e8425`: contrato draft.3, registros versionados, migración explícita, plan compartido y apertura desacoplada de navegación.

No contienen el HTML congelado, ZIP, recursos o capturas artísticas, ni el código del primer hito visual. Logo, main, ajustes concurrentes y servicios comerciales preservados. Sin despliegue ni dependencias nuevas.

## Contrato efectivo

`shared/experience/config.schema.json` y `registries.json` conservan draft.2. Nuevos `config.draft3.schema.json` y `registries.draft3.json` fijan draft.3. `validateConfig` selecciona versión y comparte reglas semánticas; `createRenderPlan` convierte ambas a un mismo modelo de vistas, sin segundo renderer. No hay migración durante lectura.

Draft.3 requiere dirección, paleta y tipografía como `{id,version}` compatibles con la versión de familia. Editorial = CC-F01. Los presets nocturna-base-v24/nocturna-system-v24 son base experimental de referencia, no aprobación comercial. Los overrides libres se rechazan por manifest. Una versión nueva no reemplaza silenciosamente referencias anteriores.

Fuente temporal única: `event.startsAt`; hero ya no guarda startsAt y dateContent contiene `source:event-start`. El plan incorpora la fecha a vistas internas sin modificar configuración. Se validan calendario real, offset e IANA, con pruebas de Hermosillo, Ciudad de México y New York. Un fold estacional requiere offset explícito que identifica el instante y genera aviso; el gap o un offset discordante se rechaza para publicación. Preview incompleta conserva aviso y muestra «Fecha por definir». Eliminar date no elimina event.startsAt.

`migrateDraft2(original)` devuelve snapshots independientes y resultado validado o diagnóstico sin config parcial. Conserva configId, IDs, módulos, contenido restante y selección comercial; mueve la fecha, incrementa revision y traduce solo las referencias técnicas registradas. Nunca convierte una familia técnica a Editorial. Familias desconocidas/no implementadas y fechas inválidas bloquean migración. No se ejecuta migración en masa ni se altera ninguna fixture antigua.

Apertura separada de navegación: perfiles immersive/subtle pueden abrir antes de documento y essential accede directamente. Auto permanece deshabilitado en document. Tests con handles técnicos cubren pausa, generación/reconstrucción, refresh, omisión, reduced y transición al documento. El registro declara editorial-two-piece como contrato técnico; **todavía no existe su coreografía artística**.

## Ruta y material local

Con Vite: **http://localhost:5173/lab/editorial/nocturna/**. Entradas del build comercial sin cambios. Archivos visuales locales en `lab/editorial/nocturna/{index.html,main.js,views.js,style.css}`; no se importan desde el sitio ni están publicados en Git.

Presentación, fecha independiente y RSVP simulado consumen renderer/servicio/controller compartidos. Selectores full/close/type-only, nombres dinámicos, date y RSVP opcionales, montaje/destrucción. Un formulario vivo, estado conservado y foco restituido al cambiar apariencia. No hay envío, upload, persistencia, música ni conexión remota.

Recursos: ilustración SVG geométrica original de 01B.2, manifest técnico con integridad y derechos de ensayo. No utiliza imágenes del ZIP. Si portrait no tiene recurso, el plan indica PORTRAIT_FALLBACK y resuelve type-only; un recurso pending referenciado se rechaza. Ninguna tarjeta vacía. Fondos y marco son gradientes CSS técnicos originales, no arquitectura fotográfica del prototipo.

## Comparación y desviaciones frente a v2.4 r1

Se mantiene como referencia el fondo oscuro, tinta marfil, acento cálido y stack local Baskerville/Times New Roman/Arial; el sistema no descarga fuentes. Se implementan composición lateral de escritorio y composición móvil con retrato detrás del texto, además de vista sin retrato. Se revisaron capturas propias móvil/escritorio y variantes.

Desviaciones explícitas: retrato geométrico con fondo rectangular, sin recorte fotográfico de protagonista; sin escenario arquitectónico, planos fotográficos, material de papel o luz del arte; proporciones y crop solo técnicos, no fidelidad final. No se afirma equivalencia artística ni se aprueban estas diferencias. El v2.4 sigue intacto localmente. El equipo debe entregar/autorizar para el ensayo escenario, retratos full/close con alpha, planos, materiales y tipografía/paletas que reemplacen los sustitutos. Fecha→RSVP no se presenta como morph existente: falta nueva especificación.

## Verificación

- **88 unitarias pasan**, cero fallos/omitidas: 82 previas + rollback parcial + cinco pruebas de draft.3. Incluyen migración válida/inválida, compatibilidad/versiones, fechas, fallback/derechos, apertura documental y ciclos.
- **24 comprobaciones Edge** para el hito: 18 combinaciones de 320/390/430/768/1024/1440 y tres variantes, montaje, foco/estado, módulos/fecha, nombres largos, reduced sin animaciones, 20 ciclos y ausencia de errores.
- **13 comprobaciones** de infraestructura y **26 de regresión 01B.2** pasan; evidencias históricas preservadas. Compilación comercial correcta y rutas lab fuera de dist.
- Capturas y datos propios **solo locales**: [resultados](evidencia/hito-estatico-local/result.json), [móvil full](evidencia/hito-estatico-local/390-portrait-full.png), [escritorio full](evidencia/hito-estatico-local/1440-portrait-full.png), [móvil sin retrato](evidencia/hito-estatico-local/390-type-only.png), [escritorio close](evidencia/hito-estatico-local/1440-portrait-close.png). Excluidos de Git hasta revisar el hito.

Medición inicial local Edge, Vite dev con caché desactivada: **599,405 bytes transferidos**, navegación ~157 ms en esa muestra; cliente Vite ~182.8 kB, módulo de validación transformado ~101 kB, controller ~55 kB. Incluye herramientas de desarrollo y ambos contratos/registros; **supera 350 KiB**. No se modifica presupuesto ni se presenta como build optimizado. La salida JSON registra transferencia por archivo. No se midió GPU, energía, dispositivo físico, p75 ni cinco repeticiones; la cifra no es certificación de rendimiento productivo.

P01–P12 siguen vigentes para piloto completo. Parcialmente cubiertos contrato/modularidad/ownership; P04/P05 de coreografía y continuidad **pendientes**, así como aceptación artística, contraste formal, zoom/lector de pantalla y Safari/iOS físicos. No declarar P01–P12 completos por este hito estático.

## Detención solicitada

Revisar composición final estática y sustitutos. No se inicia el segundo hito de apertura ni el tercero de passage artístico antes de esa revisión. El driver de scroll técnico ya existente permanece separado de la vista estática. El contrato aprobado ya está aplicado; no se pide aprobarlo nuevamente.
