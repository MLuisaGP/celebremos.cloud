# Infraestructura preparada y primer hito efectivo

Estado: **código técnico local**, sin arte Editorial ni cambio del contrato. Solo cierre/documentación tienen autorización de publicación en este punto de control. El piloto `/lab/editorial/nocturna/` todavía no existe.

## Extensiones acotadas

| Archivo | Punto preparado |
| --- | --- |
| src/experience/section-views.js | Descriptor confiable con función mount por representación. Neutral monta contenido directo; framed monta header + panel independiente, sin crear Íntima/De autor. |
| src/experience/runtime.css | Selector del rótulo técnico ajustado al nuevo header; estilos siguen limitados a exp-root. |
| src/experience/rsvp-service.js | Servicio simulado compartido; una conexión de listeners por formulario, estado externo a composición y dispose idempotente. Ningún fetch o persistencia. |
| src/experience/renderer.js | Roles por sección y callback confiable mountDecoration; desmonta decoración antes de retirar vista y restaura foco/estado. Errores decorativos pueden reportarse sin autorizar contenido externo. |
| src/experience/integration/registry.js | Resolución por ID+versión de assets, motion y geometría importados desde código propio; rechaza IDs/versiones desconocidos, roles ausentes y derechos no cleared. No recibe registros del cliente. |
| src/experience/integration/decorative-layers.js | Nodos nuevos div/img, contenedor aria-hidden + inert, sin clonar texto, formularios, IDs o controles. Recursos pasan por registry.asset. |
| src/experience/integration/geometry.js | Rectángulos relativos medidos sobre roles vivos dentro de su raíz; falla ante layout vacío o rol ajeno. Nada de coordenadas serializadas. |
| src/experience/integration/scroll-passage.js | Scroll natural reversible → seek de handle exclusivo, RAF coalescido; ResizeObserver, resize/orientación y font loadingdone; reducido/suspend/dispose cancelan trabajo y liberan ownership. |

El registro de integración es una API de código confiable, no una frontera que convierte una entrada externa en segura por llamarse registry. URL/licencias de assets requieren revisión en el manifest de autoría. Constructor no recibe ni interpreta JSON de visitante. El hook de decoración no debe lanzar después de retener recursos sin devolver dispose; cada fábrica es responsable de rollback de montajes fallidos.

Laboratorio técnico: **http://localhost:5173/lab/integration/** con Vite dev. Combina renderer y ExperienceController actuales en perfil subtle, fixture ficticia, dos árboles HTML y ornamentos CSS propios. La profundidad es una señal técnica de scroll, no fidelidad artística. Mantiene un único formulario. Preferencia reducida del visitante se combina con sistema; visibilidad/BFCache suspenden el passage. Los controles del host duran lo mismo que la página; destroy libera la instancia del renderer y el passage. No se añadieron entradas al build comercial ni dependencias.

Ejecución: `npm run dev -- --host localhost --port 5173 --strictPort`. Las funciones son puntos de extensión de código, sin nuevos campos de ExperienceConfig. La integración artística futura conectará el lifecycle del passage a los motivos del controller; no se implementó un segundo reloj narrativo. Montar primero la vista viva, medir después del layout/fuentes y destruir passage antes de sus nodos.

## Estrategia de apertura de dos piezas (sin implementarla)

1. Capas propias: fondo de sobre z2, solapa abierta z3, carta/retrato z4, bolsillo frontal z5 y solapa cerrada z6. El lacre es hijo de la solapa; cambia con ella, sin vuelo autónomo. Ocultar contenido mediante oclusión física del bolsillo, no un fade de todo el sobre.
2. Carta y retrato son piezas independientes. La variante type-only extrae solo carta; no hay tarjeta vacía. Retrato completo y acercamiento comparten semántica, pero cambian crop/destino medidos. El destino siempre es el DOM vivo de portada, nunca texto dibujado dentro de una imagen.
3. Medir destinos tras layout/font ready mediante roles; normalizar al sistema de coordenadas del overlay. Recalcular en resize, orientación, cambio de texto o fuente, conservando progreso normalizado. Rectángulos, oclusión y curvas quedan en código registrado, no en configuración.
4. Timeline de referencia ~2600 ms immersive / ~1100 subtle / omitida essential. E2 smoothstep por segmentos: aproximación 0–170, lacre 65–240, solapa 190–750, extracción 650–1370, descenso 1020–2460, retrato 1120–2470, carta/texto 1160–2500, material 1540–2420 y handoff 2500–2600. Son objetivos de comparación sujetos a revisión artística.
5. Sobre conserva opacity=1 durante el descenso hasta salir de cuadro. La disolución afecta material/bordes de carta y foto, no el contenido final. Handoff verifica coincidencia de rect/escala/tipografía; liberar overlay solo cuando el DOM final está listo. No simplificarlo a fade global.
6. Handle propio prepare/play/pause/resume/seek/refresh/cancel/dispose, generación verificada. Skip/error/reducido exponen estado final completo. Duplicados decorativos aria-hidden/inert, sin IDs, listeners de formulario o foco. Congelar contenido durante una medición o invalidar generación si cambia; no perseguir un destino retirado.

No se implementó esta coreografía con imágenes pendientes. Tipografía base de referencia es el stack local de sistema (Baskerville/Times New Roman/Arial); familias descargables del Typography Lab siguen pendientes. La ambientación solo se comparará usando recursos autorizados para ese ensayo.

## Cinematic Passage y responsabilidades

- Entrada temporal una vez: historial del controller por ID, repeat explícito, sin reinicio al cambiar tokens.
- Transformación por scroll: progreso reversible hero→date calculado sobre rectángulos vivos y aplicado con seek. No marca una entrada como repetida ni pide autoavance. Ningún wheel/touch preventDefault, scrollTo de seguimiento, scrollbar falsa o pin obligatorio.
- Microinteracción repetible: handle independiente y local a control/vista, cancelable; no comparte estado con entrada o passage.

El driver técnico ya implementa la segunda categoría con el preset nativo de profundidad. La composición artística continua (fondo, cámara, planos, retrato y tipografía) será otro preset/roles propios, no está implementada. Fecha→RSVP **no tiene morph continuo especificado en v2.4**: mantener llegada estática/discreta y esperar la nueva especificación del equipo. Essential y directo conservan contenido completo, sin apertura ni efectos. La eliminación de date desmontará el passage sin eliminar event.startsAt después de aprobar el contrato.

## Recursos bloqueados y entregas pendientes

| Recurso | Estado / tratamiento |
| --- | --- |
| HTML v2.4 con data URI | Copia exacta solo local, hash conservado, excluida de Git. No runtime. |
| 111 capturas artísticas | Solo ZIP/local; excluidas de Git. No pruebas propias de aceptación. |
| 22 imágenes del paquete | 21 WebP + JPEG de papel; autorización de distribución/ensayo pendiente. No se importan. |
| Escenario, planos, retratos y papel de dos piezas | Entrega por capas y manifest/derechos por uso pendiente. La existencia de imágenes embebidas no aprueba su reutilización. |
| Chromatic Lab Champagne/Plata | Pendiente de entrega y selección; no aprobar paletas por iniciativa técnica. |
| Typography Lab | Pendiente de propuesta/selección y archivos/licencias si se añaden fuentes. No descarga en esta fase. |
| Transición hacia RSVP | Nueva especificación artística pendiente; no inventar un morph. |
| Íntima/De autor | Exploraciones pequeñas del equipo, no implementadas. |

Los ZIP de Descargas y referencias locales siguen intactos. Los únicos materiales nuevos de demostración son DOM/colores planos técnicos y fixture ficticia; ningún recurso pendiente se distribuye o se usa como arte del piloto.

## Primer hito tras aprobación del contrato

Ruta local aislada `/lab/editorial/nocturna/`; dirección explícita nocturna, presets versionados, hero (full/close/type-only), date y RSVP simulado. Entrada directa y sobre de dos piezas, passage hero→date, perfiles y fallback. Primero integrar datos/servicios y DOM final estático, luego geometrías y coreografía comparada contra v2.4. Animated Mailing y demás capítulos se difieren. No presupuestar ni habilitar capacidades productivas. P01–P12 siguen siendo requisitos; actualmente se verificó infraestructura parcial, no se aceptó el piloto.

CSS/WAAPI cubre la prueba técnica. No hay un bloqueo concreto demostrado que justifique instalar GSAP ahora; no se instala. Si la coreografía futura no se mantiene con claridad, comparar sobre esa técnica concreta la solución nativa y candidata, bytes, código de cancelación/resize, FPS/dispositivos, mantenimiento, compatibilidad y licencia antes de elegir dependencia.
