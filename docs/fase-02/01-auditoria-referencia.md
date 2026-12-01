# Auditoría de Editorial Nocturna v2.4

## Procedencia e integridad

Fuente exacta: ZIP local `Nocturna_v24_Entrega_Artistica_Codex.zip`, 9,704,500 bytes; SHA-256 `24D842910AFE8CC85C18E6AC7B6C230AFE2F0860CF673DA24B026DED38A42A8E`.

HTML: [copia inalterada](referencia/referencia/Editorial_Nocturna_Entradas_v24.html), 1,953,192 bytes; SHA-256 `43938D1A4606586D529E2CC10AAD81177D17B2D9688470565F4E2D3134024E53`. [Hashes](evidencia/integridad.json), [inventario completo del ZIP](evidencia/zip-inventario.json). La documentación de entrega se conserva como fuente, no como instrucciones de ejecución. El hash acredita integridad, no licencia.

## Inspección de código y DOM

Dos scripts inline (aproximadamente 239,537 y 1,078 caracteres), CSS y recursos embebidos. Sin bibliotecas JS ni fuentes de red observadas durante la carga auditada. Tipografía efectiva del archivo: stacks de sistema Baskerville/Times New Roman/Arial; las seis parejas tipográficas de la documentación son propuestas, no fuentes instaladas por el prototipo.

DOM después de inicializar: 11 nodos section incluyendo una copia decorativa de hero sin ID; IDs semánticos hero/date/story/family/venue/itinerary/gallery/dress/gifts/rsvp. Dos formularios, 49 botones y dialogs galleryDialog/venueDialog. 23 imágenes, 22 data URI en la muestra; sin audio, video ni canvas. La inicialización crea copias adicionales: no confundir recuento DOM con número de recursos únicos. [Inventario observado](evidencia/prototipo-dom.json).

Controles: perfil immersive/subtle/essential; entrada direct/pieces/mailing; composición portrait/type; retrato close/full; detalles both/dress/gifts/none; familia auto/names/none. Son estados del prototipo, no enums aprobados del contrato.

| Área | Evidencia de código | Adaptación necesaria |
| --- | --- | --- |
| Entrada directa | Cámara/escala, luz y revelado por capas; duración documentada ~850 ms | Handle cancelable, final completo y opción directa sin movimiento. |
| Sobre de dos piezas | Planos de papel y retrato coordinados | Separar composición de datos y no duplicar elementos interactivos. |
| Animated Mailing | `renderOpening(t)`, interpolación geométrica, flap/pocket/card/sello; clon de hero para la pieza | Roles propiedad de la vista y timeline propiedad del adaptador, sin selectores globales. |
| Presentación/fecha | `render(v)` coordina cámara, blur y continuidad | Experiencia continua no debe convertirse en múltiples formularios o servicios. |
| Capítulos | Flags seenDate/Rsvp/Story/Venue/Itinerary y `checkArrival`/`animateChapter` | Historial del controller por ID, generación y repeat; sin flags globales por sección concreta. |
| Galería | Estado gSeen, generación/busy, clon decorativo y rect de origen para retorno | Servicio de presentación de medios; foco/restauración y cancelación ante resize/desmontaje. No álbum colaborativo. |
| Vestuario | Segundo script selecciona imágenes de variantes precompuestas | No es un motor productivo de recoloración ni IA; manifest de combinaciones autorizadas y fallback. |
| RSVP | Formulario de demostración | Conservar simulación sin red; el arte no decide persistencia o permisos. |
| Scrollbar | Rail superpuesto, temporizador ~850 ms, pointer capture | Opcional decorativo; mantener scrollbar/teclado nativos, no copiar overflow global. |

La especificación entregada describe Mailing de 2,600 ms (subtle ~1,100): aproximación 0–170; sello 65–240; flap 190–750; extracción 650–1370; expansión 210–920; descenso del sobre 1020–2460; retrato 1120–2470; texto 1160–2500; tarjeta 1240–2500; material 1540–2420; entrega 2500–2600. Son referencias autorales, no parámetros JSON aprobados. Ver [especificación original](referencia/documentacion/01-especificacion-artistica.md).

El monolito guarda nodos/estado en un IIFE y modifica root/body. Mezcla RAF con temporizador de respaldo de 80 ms, listeners globales y ResizeObserver del laboratorio. `chapterAnimations` puede cancelarse al cambiar perfil, pero falta un contrato único mount/update/destroy para toda la pieza. No copiarlo al renderer. Split tipográfico usa aria-label y glifos decorativos: mantener texto semántico único y verificar lectura real antes de integrar.

## Recursos, derechos y fallback

El inventario de entrega contiene 22 recursos únicos: escenario, retrato recortado, planos de profundidad, papel/grano, galería y variantes de vestuario. Ver [metadata original](referencia/recursos/inventario.json). La extensión/MIME del grano incluye JPEG: no resumir el paquete como exclusivamente WebP. No se incorporaron archivos fuente tipográficos ni audio/video. La entrega declara material de demostración generado con IA y provisional; esa declaración y los hashes no prueban autorización comercial ni derechos de imagen. Estado efectivo: **referencia, publicación pendiente**.

Al implementar, cada medio necesita manifest con identificador, dimensiones, bytes/hash, MIME, procedencia, licencia/autorización, usos por dirección y fallback. Falta de retrato debe seleccionar composición tipográfica completa, no un hueco. Fallo de plano decorativo elimina el efecto sin impedir contenido. No habilitar cargas de usuarios ni arrastrar data URI de ~2 MB al bundle.

## Responsive y accesibilidad: observado frente a pendiente

Código: rama small <=640 y reglas adicionales de tableta/escritorio; no reducir el sistema a una escala uniforme. Capturas autorales del ZIP no son verificaciones propias. Se cargó la copia exacta en Edge 158 headless por `file://`, perfil essential y entrada direct, a 447, 768 y 1440 px: scrollWidth igual al viewport y ningún error JS no capturado. Alturas hero 490/605/697; 59 controles enfocables en cada muestra. [Datos](evidencia/observacion-responsive.json) y capturas `evidencia/referencia-essential-*.png`.

Esto comprueba carga y geometría básica de esas muestras; no acredita calidad visual, teclado completo, lector de pantalla, contraste, zoom 200%, Safari/iOS ni todas las aperturas/transiciones. No se enviaron formularios ni se ejecutó servicio externo. No se certificaron visualmente los tres perfiles ni todas las combinaciones. Galería, retorno, clipboard, arrastre de rail, cambios de fuente y mailing completo requieren QA propio de integración. El prototipo fuerza essential bajo media query: el motor conservará la preferencia autoral separada de la efectiva del visitante.

Reutilizable como especificación: jerarquía de capas, composición editorial, ritmos, estados y reglas responsive. Reescribir con ownership: consultas globales, clones, flags de capítulos, listeners, reloj, formularios y recursos embebidos. Listón y libro pop-up permanecen en pausa.
