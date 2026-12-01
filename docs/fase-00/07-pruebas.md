# Estrategia de pruebas

## Baseline verificado en fase 00

19 pruebas unitarias aprobadas y build aprobado; salidas en [evidencia](evidencia/). No hay suite de navegador, integración HTTP de handlers ni regresión visual automatizada. No se instalaron runners nuevos. La evidencia no demuestra que los módulos de evento existan ni certifica producción.

## Matriz propuesta

| Capa | Casos y aserciones | Momento |
| --- | --- | --- |
| Contrato | Documento válido, tipos erróneos, unknown keys/version, IDs repetidos, profundidad/tamaño, referencia rota, zona/offset y datos incompletos | Fase 01 |
| Migraciones | Fixtures antes/después, determinismo, conserva original, rechazo de migración ausente, estabilidad de digest | Fase 01 |
| Registro | Dependencias transitivas, ciclos, conflicto, versión exacta incompatible, planned en producción, opciones prohibidas | Fase 01 |
| Plan de render | Orden y cardinalidad, variantes, secciones disabled sin nodos/anchors/medios, módulos sin sección, grants insuficientes | Fase 01 |
| Runtime DOM | mount/update/dispose; reactivar no duplica listeners; retirar módulo cancela efectos; foco válido | Fase 01 técnica |
| Demo | Todos los servicios simulados; cero solicitudes a pagos/correo/escrituras reales; fixture ficticia reproducible | Fase 01 |
| Bridge comercial | Tabla completa de importes, IVA, anticipo/full, addons duplicados, custom y IDs inválidos | Antes de conectar cotizador |
| Handlers | Métodos, JSON inválido, validación, 429, errores de proveedor con mock, respuesta sin correo configurado, cuerpo crudo del webhook | Fase de integración, sin llamadas reales |
| Persistencia | Roundtrip config, owner correcto, conflicto 409, idempotencia, snapshot inmutable y recuperación autorizada | Al aprobar persistencia |
| Grants | JSON forjado no habilita API; owner A no ve B; rol staff no administra; revocación y publicación retirada | Antes de habilitar funcionalidad real |
| Publicación | Misma revisión produce salida semántica igual; proyección no filtra contacto/invitados/desactivados; rollback conserva historial | Antes de publicación real |

Proponer Node test para dominio puro y, sujeto a aprobación de dependencia, Playwright para DOM/E2E y capturas. Ejecutar con servicios externos interceptados/mocks; las claves de pruebas criptográficas actuales son datos sintéticos. No usar credenciales reales ni escenarios cobrables para pruebas de unidad.

## Responsive y accesibilidad

Matriz mínima propuesta: 320, 375, 768, 1024 y 1440 CSS px, retrato y un paisaje móvil; texto largo, sin imagen, secciones vacías, zoom 200% y reflow equivalente a 400%. Al llegar a navegador automatizado, cubrir Chromium, Firefox y WebKit y una validación manual móvil real antes de producción.

Comprobar ausencia de overflow horizontal, orden lógico, botones utilizables y tipografía legible. Teclado completo, foco visible, entrada/salida del modal y Tab atrapado apropiadamente, etiquetas/errores, lectores de pantalla, encabezados, alt, estados live y contraste de todas las combinaciones permitidas. Validar tokens y no solo valores por defecto. Objetivo de diseño: WCAG 2.2 AA, pendiente de validación; no se declara cumplimiento por pasar un escáner.

Proponer axe-core en la fase de navegador, más revisión manual. Probar prefers-reduced-motion, ausencia de autoplay obligatorio y que no haya trampas de scroll/teclado. La lógica comercial de scroll queda fuera del runtime de eventos.

## Seguridad

Casos de abuso: HTML/JS en texto, URLs javascript/data arbitrarias, CSS peligroso en tokens, prototype pollution, exceso de tamaño/profundidad, enumeración de drafts, acceso entre proyectos, ID de asset ajeno, tokens expirados y grants modificados. El renderer no usa innerHTML con contenido editable. Futuras APIs autenticadas requieren CSRF/origen según el mecanismo de sesión, límites compartidos y expiración de enlaces.

Antes de una integración de pagos posterior: mocks verifican firma alterada, timestamp vencido, evento duplicado, estado no pagado, moneda/importe incorrecto, checkout de otro proyecto y reintentos. No modificar pasarelas en fase 01 para satisfacer estos casos. Subidas futuras requieren MIME real, cuotas, sanitización y control de acceso; no entran en fase 01.

## Regresiones comerciales y visuales

Crear baseline de landing, portafolio, tarjetas de paquetes y wizard (cuatro pasos, error y éxito), menú móvil y gracias, antes de conectar el motor. Fijar viewport, fuentes, timezone, reloj, animaciones y fixtures; esperar assets antes de capturar. Usar entorno con headers equivalentes al despliegue para probar CSP, frames y permisos. Vite dev por sí solo no representa esos headers.

Comparar capturas y DOM semántico; toda diferencia no esperada requiere revisión humana, no actualizar snapshots masivamente. Criterio inicial propuesto: cero diferencias visuales comerciales no aprobadas y cero cambios de importes; tolerancia de antialiasing se fija tras baseline reproducible y no oculta cambios de layout.

En fase 01 el runtime técnico debe renderizarse por separado. Instrumentar ausencia de imports de main/CSS comercial desde el runtime y ausencia de dependencia del motor en la landing. Build de todas las entradas aprobado y sin aumento del bundle comercial por imports del motor.

## Ejecución y reporte futuros

Por PR: unitarias, integración pertinente, build y revisión de diff; navegador/visuales cuando exista esa suite. Guardar versión de entorno, conteos, exit codes, capturas/diffs y lista de omitidos con motivo. Cambios de seguridad/contrato bloquean merge si fallan; no convertir fallos en skipped para dar verde. Los resultados nuevos deben distinguirse de los 19 casos heredados.

## Ampliación 00B: pruebas propuestas para experiencias

No se ejecutaron pruebas del futuro motor; siguen sin existir su runtime y runner de navegador. Esta tabla se implementaría después de autorización, con fake clock y adaptadores instrumentados para dominio/lifecycle, y navegador/dispositivos para render/audio/codec.

| Prueba | Aserción clave / subfase |
| --- | --- |
| Perfiles y refs | 3 perfiles válidos, preset desconocido, compatibilidad inválida, código/keyframes inyectados rechazados / 01A |
| Migración de draft | draft.1 conserva datos y pasa a essential silencioso; asset no resoluble bloquea publicación / 01A |
| Sesión separada | Cambiar mute/volumen/pause/direct no altera config/digest/precio/grants / 01A–01B |
| Máquina de estados | Tabla de estados/events, repeat/destroy/rebuild, eventos duplicados y callbacks de generación vieja / 01B |
| Pausa compuesta | user+interaction+hidden no reanuda al liberar solo uno; fake clock no dispara catch-up / 01B |
| Interacción sin foco | Firma por pointer y galería/modal notifican tokens y suspenden auto, no solo input focus / 01B |
| Reconfiguración | Eliminar escena actual o su módulo durante transición; reordenar conservando ID; cero escenas → directo / 01A–01B |
| Datos interactivos | Cambiar a directo/repetir no pierde formulario ni envía solicitud implícita / 01B |
| Reduced motion | Inicio y media query dinámica pasan a essential/document; controles/pause siguen; sin override oculto / 01B |
| Autoplay/audio | play rechazado, AudioContext suspendido, mute, silencio de SO/dispositivo, error de pista, cero bytes antes de opt-in / 01B |
| Assets | Ref/rights/hash/fallback inválidos, ciclo, HTTP error, decode/alpha fallido y timeout → fallback probado / 01A–01B |
| Limpieza | 20 ciclos con contadores/heap instrumentado; cero acumulación de RAF/timers/requests/listeners/animaciones / 01B |
| Acceso directo | Tab desde closed/opening y skip durante espera de red funciona; contenido sin JS decorativo ni audio / 01B |
| Rendimiento | Red/CPU/caché/dispositivo y cinco corridas registradas; budgets del doc 10, fallos reportados / 01B |

Matriz adicional: Safari iOS y Chrome Android reales, tablet y escritorio; registrar versión de OS/browser/dispositivo, orientación, DPR y codecs exactos de cada asset. WebKit automatizado no equivale a Safari en iPhone. Probar composición alfa sobre fondo claro/oscuro y captura de poster/MP4 opaco, no solo que canPlayType devuelva algo. Si no hay dispositivo registrar un hueco, no una aprobación. Pruebas visuales con animaciones detenidas en hitos definidos y clock fijo para evitar snapshots inestables.

Responsive conserva tamaños 320/375/768/1024/1440 px; teclado/lector/foco, información directa, controles de música y lectura sin movimiento en todos. Verificar ausencia de mensajes aria-live al avanzar automáticamente si generan ruido; anuncios de navegación explícita sí deben ser útiles. No duplicar contenido accesible en escena/documento oculto.

No se añaden herramientas ni dependencias durante 00B. La evidencia de pruebas/build existentes está en [evidencia/00b/](evidencia/00b/); valida regresión del sitio actual y no el diseño narrativo propuesto.
