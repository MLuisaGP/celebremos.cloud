# Arquitectura de experiencias inmersivas — ampliación 00B

Estado: propuesta, 2026-11-30. Complementa [02-arquitectura.md](02-arquitectura.md) y el contrato `1.0.0-draft.2`. No implementa runtime ni aprueba dependencias. La referencia se analiza por separado en [14-referencia-funcional.md](14-referencia-funcional.md).

## Tres ejes independientes

| Eje | Persistencia y responsable | Valores propuestos |
| --- | --- | --- |
| Perfil autoral | ExperienceConfig, elegido por creador y validado por manifest | immersive, subtle, essential, cada uno con versión exacta |
| Navegación autoral | ExperienceConfig, independiente del perfil pero compatible con él | scenes o document |
| Preferencias de visitante | Solo sesión local, fuera de config/digest/cotización | directo, pausa, silencio, volumen, movimiento mínimo |

**immersive:** puede tener apertura interactiva, escenas, transiciones complejas y audio opcional. **subtle:** contenido convencional con efectos discretos; propuesta inicial document, sin apertura bloqueante. **essential:** contenido accesible inmediatamente, sin efectos decorativos, audio inicial ni avance temporizado. Immersive admite scenes o document si el manifest lo soporta; cambiar navegación no reescribe perfil. En futuras versiones podrían ampliarse combinaciones, solo mediante registro aprobado.

En todos los perfiles hay enlace/botón «Ir a la información» visible desde el inicio, con teclado y destino semántico. El contenido esencial no depende de concluir una apertura, cargar un video o habilitar sonido. El modo directo reutiliza las mismas secciones habilitadas y contenido; no es una copia manual de la invitación.

## Responsabilidades, no nueve clases obligatorias

| Componente conceptual | Entrada/salida y límite |
| --- | --- |
| RenderEngine | Config normalizada + plan efectivo → DOM semántico; mount/update/dispose; no controla timers narrativos |
| ExperienceController | Eventos y estado de sesión → comandos de navegación/pausa; único dueño de avance y escena activa |
| MotionEngine | Preset registrado + targets de una sección montada → manejadores play/pause/cancel/finish; no concede grants ni decide avanzar |
| SceneRegistry | Tipos de escena, requisitos de sección/módulo y semántica de interacción; no duplica content ni lógica de RSVP |
| OpeningRegistry | Aperturas/variantes, compatibilidad, fallback y controles de omisión; no contiene contenido privado |
| TransitionRegistry | Presets entre escenas, versiones y alternativa mínima; sin callbacks provenientes del JSON |
| AudioEngine | Assets autorizados + consentimiento efectivo → reproducción opcional; maneja errores de play y limpieza |
| AssetManager | Manifest + capacidades/presupuesto → variante o fallback; carga cancelable, versión, derechos y caché |
| PreferenceResolver | Política de configuración + preferencias de sesión + entorno → EffectiveExperience derivada y diagnósticos |

Implementación mínima futura: funciones puras para validación, registros y resolución; un controller con reducer/transiciones y adaptadores de DOM, movimiento, audio y recursos. Los tres registros narrativos pueden ser objetos del mismo paquete. Render y motion pueden compartir una capa de montaje con handles separados. No exigir jerarquía de clases ni un archivo por etiqueta; separar archivos cuando mejore prueba o independencia real.

```mermaid
flowchart TD
  C[ExperienceConfig] --> V[Validación de contrato y referencias]
  R[Registros y manifests versionados] --> V
  V --> P[PreferenceResolver]
  U[Preferencias de sesión y entorno] --> P
  G[Grants de servidor] --> P
  P --> E[Plan efectivo de secciones y escenas]
  E --> X[ExperienceController]
  E --> D[RenderEngine]
  X --> D
  X --> M[MotionEngine]
  X --> A[AudioEngine]
  F[AssetManager] --> D
  F --> M
  F --> A
```

El plan incluye IDs de secciones existentes y elegibles, no HTML clonado por escena. Los módulos conservan servicios independientes del diseño. Un formulario no se desmonta por pausa ni por cambio decorativo de preset. El contenido se monta una vez por superficie activa; al cambiar a directo se cancela movimiento y se conserva estado de formulario mediante el estado del módulo.

## Modelo de sesión y pausas

Estado efímero separado de ExperienceConfig:

```text
{ phase, activeSceneId, transitionTargetId, remainingHoldMs, resumePhase,
  pauseReasons: Set, interactionTokens: Set, pendingIntent,
  configRevision, runGeneration, visitedSceneIds,
  preferences: { direct, motion, muted, volume }, audioStatus }
```

`phase`: closed, opening, touring, paused, interacting, direct, completed, rebuilding, destroyed. Es una proyección del estado más los motivos; evitar booleanos contradictorios como playing y paused simultáneos. Audio tiene estado propio (locked, ready, playing, muted, suspended, failed) y no determina la validez de la navegación. No guardar índice, progreso o consentimiento en proyecto/cotización.

Motivos de suspensión: user, interaction, hidden-document, offscreen, focus-outside-stage, rebuilding, resource-wait. Reanudar elimina solo su propio motivo. Una interacción finalizada conserva `user`; volver a la pestaña conserva `interaction`. Cuando una interacción interrumpe autoplay, se exige «Reanudar recorrido» explícito antes de volver a temporizar. En 01B se prefiere seguridad a reanudación implícita.

| Estado / evento | Destino y efectos |
| --- | --- |
| Inicialización válida | closed si hay apertura elegible; direct si perfil/directo/reduced motion lo exige; touring manual en otro caso |
| closed + abrir | opening; gesto no implica consentimiento musical; controles de omisión ya disponibles |
| opening + terminar | touring; auto solo si habilitado y el visitante lo inició explícitamente |
| Cualquier estado vivo + ir a información | direct; cancelar apertura/transición/hold, audio detenido salvo consentimiento explícito separado; foco a encabezado de destino |
| touring + pausa | paused, añadir user; congelar tiempo restante y movimiento decorativo |
| touring/paused + iniciar interacción | interacting; token por módulo, cancelar hold y pausar transición antes de habilitar formulario |
| interacting + finalizar/cerrar | paused con reanudación explícita; si hay varios tokens, no liberar hasta que terminen todos |
| paused + reanudar | touring únicamente si no quedan motivos bloqueantes y sección válida; timer nuevo con mínimo de lectura |
| touring + siguiente/anterior/índice | transición atómica o instantánea según preferencia; actualizar escena y foco; nunca actuar mientras una edición/modal lo bloquea |
| Última escena + terminar | completed; sin bucle automático; enlaces a información y repetir |
| completed + repetir | reinicia sesión narrativa y visited; no borra formularios/respuestas ni revoca grants; consentimiento/silencio se conserva |
| Vivo + config nueva | rebuilding; validar primero, cancelar efectos obsoletos y reconciliar por ID; si es inválida conservar última válida con diagnóstico |
| Vivo + destroy | destroyed; todos los recursos liberados; callbacks obsoletos no pueden avanzar |
| destroyed + volver a montar | instancia/generación nueva desde config válida; no resucitar timers anteriores |

El usuario puede detener una transición para ir a directo inmediatamente. En navegación manual repetida se conserva como máximo el último destino intencional; no acumular cola de clicks. Si existe formulario dirty o diálogo, no descartarlo: preservar draft del módulo y pedir resolver su cierre en la interfaz del propio módulo; el acceso directo no puede borrar trabajo ni quedar bloqueado por una decoración.

## Escenas, interacción y reconstrucción

Las escenas son referencias a secciones; tipo `section-scene` para lectura y `module-scene` para interacción. Un sceneId no es un moduleId ni un sectionId. El array de escenas declara orden; no hay enlaces next/prev persistidos que deban repararse a mano. Cierre es estado/control del controller, no exige un bloque vacío adicional.

Primero filtrar secciones desactivadas y módulos no elegibles; luego compilar escenas referidas. Una escena cuyo único target se eliminó por configuración se elimina del plan junto con sus assets/controles/índice. Se permite una referencia declarada a sección existente desactivada para facilitar reactivación; referencia inexistente, duplicada o a módulo incompatible es error de autoría, no se ignora silenciosamente.

Si desaparece la escena activa: finalizar interacción limpiamente sin envío implícito, conservar draft privado del módulo cuando corresponda y mover a siguiente ID superviviente; si no hay siguiente, anterior; si no hay escenas, direct. Validar política de publicación: módulos no autorizados causan error, no se ocultarán para simular alcance comprado.

Cambio de viewport/orientación: no reconstruir por pixel. Recalcular mediciones por breakpoint/capacidad y preservar activeSceneId/foco; si el preset ya no es apto usar fallback registrado. Cambio de preferencia a reduced motion: cancelar efectos y auto inmediatamente, pasar a documento/directo sin modificar config; no reiniciar música ni volver a immersive automáticamente al cambiar la preferencia del sistema.

No hay segundo reloj en MotionEngine: un scheduler del controller emite un evento de finalización por generación. Cada petición/callback lleva runGeneration y revisión para descartar respuestas antiguas. Pausa/visibilitychange congelan tiempo sin compensar al volver mediante varios avances rápidos. La duración de una animación no determina por sí sola el tiempo disponible para leer.

## Resolución de preferencias

Precedencia: seguridad/autorización → acceso directo explícito y reducción solicitada por usuario/SO → límites de dispositivo/red y errores → preferencias temporales restantes → perfil/política del autor. Ninguna preferencia habilita módulos, vuelve audible un sonido sin consentimiento ni permite sobrepasar un límite de seguridad.

`prefers-reduced-motion: reduce` obliga al fallback essential/document, apertura none, transición none, auto off y efectos sonoros off. Silencio inicial obligatorio; música solo tras control específico y reversible. No ofrecer un botón que ignore reduced motion del sistema en el laboratorio. Opción visitante de menos movimiento funciona también cuando el SO no lo indica. No inferir privacidad, grants o capacidad gráfica solo del user-agent.

Compatibilidad: manifest de plantilla declara combinaciones perfil/navegación/apertura y presets; registro declara capacidades necesarias (CSS3D, WAAPI, codecs); dispositivo se evalúa con feature detection, decode real y mediciones. Mobile/tablet/desktop son categorías de QA, no garantías. Ante incompatibilidad se degrada experiencia, nunca se oculta información del evento.

## Presupuestos iniciales propuestos

Objetivos para 01B, pendientes de medición y aprobación; no son resultados actuales. Medir solo la ruta separada del laboratorio, caché fría, viewport móvil 375 px, CPU 4x y red de referencia 1.6 Mbps / 150 ms RTT; registrar dispositivo/herramienta/versiones y cinco corridas. Safari iOS/Chrome Android reales se miden además sin asumir equivalencia al throttle.

| Presupuesto | Objetivo / acción al exceder |
| --- | --- |
| HTML+CSS+JS+fuentes críticos | <= 250 KiB transferidos comprimidos; JS inicial <= 100 KiB gzip, todo incluido en los 250 |
| Imagen crítica | <= 200 KiB; transferencia inicial total <= 500 KiB, incluyendo críticos y primeras imágenes |
| Decoración diferida | <= 2 MiB transferidos por escena bajo prueba; no descargar recorridos completos de inicio |
| Audio | 0 bytes antes de consentimiento de sonido; después metadata/stream con límite de fixture <= 1.5 MiB |
| LCP/CLS de laboratorio | LCP <= 2.5 s y CLS <= 0.1 como objetivos de lab, no certificación de campo |
| Respuesta a controles | <= 200 ms desde input a feedback; distinguirlo de INP de campo, objetivo futuro p75 <= 200 ms |
| Frames | Trabajo por frame <= 16.7 ms en equipo de referencia a 60 Hz; si hay caída sostenida, desactivar partículas/3D y medir fallback |
| Decodificación | Una decoración de video activa; siguiente escena solo metadata o poster, sin dos decoders pesados simultáneos |
| Ciclo de vida | Tras 20 montajes/cambios, conteo de timers/listeners/animaciones vuelve al baseline, sin crecimiento retenido acumulativo |

Carga progresiva: primero contenido semántico, controles y poster; luego apertura pequeña si apta; precargar escena inmediata siguiente solo tras interacción y si hay presupuesto. Fuentes no bloquean acceso; degradar a fuentes de sistema. `saveData`/red limitada cuando estén disponibles reducen carga; su ausencia no prueba red rápida. Nunca esperar un video para mostrar botón directo. Timeout propuesto de decoración 3 s → poster, máximo un reintento voluntario; no bloquear ni encadenar retries.

Offscreen o pestaña oculta suspende RAF, timers decorativos, video y audio; retornar no reproduce sonido que el invitado silenció y mantiene todas las pausas. Dispose cancela requests con AbortController, observers, eventos, timers, timelines/Animation, videos y nodos de audio; se vacían referencias y se revocan object URLs propias. No destruir servicios compartidos que pertenezcan a otra superficie.
