# Registro de módulos propuesto

Versión de registro: `1.0.0-draft.2`. Todos los módulos de experiencia listados abajo están **planned en este repositorio**. Catálogo, cotizador y APIs comerciales existentes no equivalen a estos módulos operativos. La auditoría no cubre implementaciones externas.

## Forma de una entrada

El ejemplo [modulo-registro.propuesta.json](modulo-registro.propuesta.json) define campos propuestos; las referencias a handlers/schemas/implementaciones son IDs de catálogo de código futuro, no rutas dinámicas del usuario.

| Campo | Regla |
| --- | --- |
| `id`, `version` | Identificador estable, release exacto; no reciclar ID de una función retirada |
| `status` | `planned`, `prototype`, `implemented`, `verified`, `deprecated`, `retired` |
| `dependencies` | IDs y rangos soportados; resolver versiones exactas y rechazar ciclos |
| `conflicts` | IDs u opciones excluyentes explícitas |
| `compatibility` | Versiones de contrato, tipos de evento, contextos y requisitos de plataforma |
| `capabilities` | Acciones y scopes exigidos en producción; nunca concedidos por el registro |
| `optionsSchema` | JSON Schema propuesto por módulo: allowlist y límites |
| `validationRules` | IDs de reglas semánticas ejecutadas en cliente y servidor |
| `presentation` | Tipos de sección opcionales; variantes las declara cada plantilla |
| `implementations` | Adaptador demo y runtime real; null indica ausencia |

Promoción de estados: prototype exige demo simulada explícita; implemented exige runtime y pruebas; verified exige integración, accesibilidad y seguridad revisadas. `deprecated` conserva lectura compatible y guía de migración; `retired` bloquea nuevas publicaciones, con plan de soporte para las antiguas. No vender como disponible algo planned/prototype. El catálogo comercial actual se conserva sin redefinir sus promesas durante esta fase.

## Inventario inicial para aprobación

Todos usan versión inicial propuesta `0.1.0-proposal`. Las dependencias de esta tabla son obligatorias cuando el módulo está habilitado; el manifest puede restringir más, nunca suprimir una dependencia funcional.

| ID estable | Función | Dependencias | Capacidades de producción propuestas |
| --- | --- | --- | --- |
| `invitation` | Experiencia base, contenido y secciones | Ninguna | `invitation.read` sobre proyecto publicado |
| `event-program` | Programa semántico | invitation | `invitation.read` |
| `event-location` | Dirección/enlace permitido | invitation | `invitation.read` |
| `rsvp` | Confirmación; modo open o invite_only | invitation | `rsvp.open.write` o `rsvp.invite.write`, según modo |
| `guestbook` | Dedicatorias con moderación futura | invitation | `guestbook.write`; lectura pública solo si aprobada |
| `host-dashboard` | Confirmaciones/libro para anfitrión | rsvp, guestbook | `host.read`, más rol owner/editor |
| `guest-import` | Precarga de invitados | rsvp en modo invite_only | `guests.import` |
| `family-passes` | Cupos y enlaces de grupo | guest-import | `passes.manage` |
| `access-qr` | Credenciales y validación de entrada | family-passes | `access.issue` |
| `qr-scanner` | Escaneo/PWA operativa | access-qr | `access.scan`, más rol staff |
| `guestbook-pdf` | Exportar dedicatorias | guestbook | `guestbook.export`, más rol owner/editor |
| `media-upload` | Subir fotos/videos | invitation | `media.upload`, scope invitado/proyecto |
| `collaborative-gallery` | Mostrar medios autorizados | media-upload | `media.read`, scope público o invitado según política |

`rsvp.options.mode` es enum, no dos módulos que se activen a la vez. Cambiar open→invite_only requiere guest-import para precarga si se utiliza ese flujo y grants adecuados; no convertir respuestas previas silenciosamente. `access-qr` y su cadena requieren invite_only. Una galería estática decorativa puede ser sección de plantilla con assets controlados y no equivale a galería colaborativa.

`host-dashboard` no debe forzar publicar secciones RSVP/libro: habilitación funcional y presencia editorial están separadas. Si en el futuro se desea un panel independiente del libro habrá que versionar o reducir esta dependencia tras aprobación, no alterar su semántica silenciosamente.

Compatibilidad inicial propuesta: todos los tipos de evento, sujeta al manifest de cada plantilla; configuración `1.0.0-draft.2`; contextos demo/preview/production. En demo, los planned se representan solo por simulación aprobada; hoy no existe esa simulación. Publicación exige módulo verified y adaptador real. Un módulo sin sección no exige variante; uno con sección exige que el manifest soporte esa combinación.

## Resolución y autorización

Orden: validar IDs/versiones → verificar estado/contexto → expandir y comprobar dependencias → validar opciones y conflictos → comprobar compatibilidad de plantilla → evaluar grants por acción/scope → generar plan de render. Expandir produce un diagnóstico/propuesta, no añade costos ni módulos automáticamente. Si falta algo, publicación se bloquea con path y código.

No hay autorización booleana global: `access.scan` para staff no implica `passes.manage`, y `media.read` público no implica acceso al inventario privado. Cada API comprueba identidad o token de invitación, proyecto, acción y scope; los grants se obtienen de servidor, no del JSON ni de localStorage. La demo usa servicios simulados sin conferir grants reales.

Desactivar un módulo con dependientes activos devuelve error y lista de dependientes; la interfaz futura puede proponer desactivar todos y pedir aceptación de ese cambio de configuración. No elimina datos persistidos ni revoca por sí mismo el contrato. Las referencias de menú a secciones retiradas se eliminan del plan.

## Puente comercial propuesto

La tabla de capacidades incluidas se define en [05-integracion.md](05-integracion.md). Los módulos no almacenan `priceMxn`; un precio se obtiene siempre del catálogo autoritativo. Módulos adicionales aún sin producto/precio no se cobran ni habilitan automáticamente: quedan fuera de la venta online hasta decisión comercial expresa.

## Ampliación 00B: registros narrativos y módulos interactivos

Registro modular y registro narrativo son distintos: el primero describe capacidades funcionales; el segundo perfiles, aperturas, tipos de escena, presets, transiciones, lectura, controles, avisos y compatibilidad. [experience-registry.propuesta.json](experience-registry.propuesta.json) y [template-manifest.propuesta.json](template-manifest.propuesta.json) proponen IDs/versiones y combinaciones. Todos siguen planned; se debe pasar por prototype/verified según contexto antes de servirlos realmente.

La entrada de módulo agrega `presentation.experiencePolicy`: interactive boolean, autoAdvance suspend-while-active, resume explicit y directSurfaceRequired true cuando sea interactivo. Cada adaptador notifica beginInteraction(token)/endInteraction(token); para formularios, firmas, galerías, diálogos y apps staff el controller mantiene suspensión hasta cierre explícito. No depender solo de eventos focus de inputs: gestos de galería o dibujo pueden no tenerlos. El registro puede agrupar presets simples en un archivo de código futuro sin jerarquía de clases.

Un módulo no concede permisos por elegir immersive y un perfil no requiere contratar audio o escenas. El plan narrativo elimina escenas de secciones desactivadas, controles e índice derivados; desactivar módulos con dependencias aún exige el diagnóstico original. Si no quedan escenas se degrada a directo; no queda player vacío. Un módulo activo sin escena debe seguir accesible en su superficie directa autorizada.

Validación adicional: IDs desconocidos, referencias rotas, fallbacks cíclicos, preset incompatible con perfil/plantilla, auto en module-scene, directAccess distinto de always o reduced motion desactivable son errores. Publicación también exige recursos con derechos y compatibilidad verificados. Ninguna licencia/estado de registro concede grants comerciales.
