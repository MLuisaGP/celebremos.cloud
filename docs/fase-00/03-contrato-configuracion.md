# Contrato de configuración propuesto

Nombre: `ExperienceConfig`. Versión de propuesta: `1.0.0-draft.2`. Estado: documento de diseño, todavía sin validador implementado. El ejemplo [configuracion-demo.propuesta.json](configuracion-demo.propuesta.json) es JSON válido con datos ficticios; no es una plantilla operativa.

## Forma y autoridad

| Campo | Tipo y regla | Autoridad |
| --- | --- | --- |
| `schemaVersion` | Versión exacta del contrato | Lista de versiones soportadas del servidor |
| `configId` | ID opaco estable, máximo 80 caracteres | Local en demo; servidor al guardar remotamente |
| `revision` | Entero >= 1 | Servidor en persistencia; revisión local antes de ella |
| `event` | `typeId`, `locale`, `timezone` | Datos editables; enums y zona IANA validados |
| `template` | `familyId`, `version`, `registryVersion` exactos | Manifest autorizado, no rutas ni imports arbitrarios |
| `tokens` | Objeto con claves admitidas por el manifest | Usuario dentro de allowlist de tipos/rangos |
| `sections` | Array ordenado de instancias `{id,type,variant,enabled,contentKey,moduleId}` | Orden editable; compatibilidad validada |
| `modules` | Array `{id,version,enabled,options}` | Intención editable; nunca permisos |
| `content` | Diccionario de bloques semánticos tipados por sección | Texto plano y referencias de medios, sin HTML/JS |
| `commercialSelection` | `{packageId,addonIds,paymentMode}` | Selección editable de IDs actuales, precios calculados en servidor |

Los campos son obligatorios excepto `sections[].moduleId`, que solo se usa para bloques vinculados a un módulo. No admitir claves desconocidas en objetos de control; `tokens`, `content` y `options` son extensibles únicamente a través de schemas del manifest y registro, sin propiedades arbitrarias ni prototipos. No realizar deep merge de entradas sin filtrar `__proto__`, `constructor` y `prototype`.

`event.typeId` usa IDs semánticos estables; no es una familia visual. Mapeo propuesto hacia el contrato legacy:

| typeId | Etiqueta legacy exacta |
| --- | --- |
| `wedding` | Boda |
| `quinceanera` | XV años |
| `birthday-family` | Cumpleaños o reunión familiar |
| `shower` | Despedida / Shower |
| `corporate` | Evento empresarial |
| `other` | Otro |

Para `other` se admite `event.typeLabel`, texto de 2–60 caracteres. Otros tipos no lo requieren. No modificar todavía EVENT_TYPES ni los payloads legacy. La familia puede admitir varios tipos y un tipo puede tener varias familias.

## Reglas normativas de la propuesta

- IDs de sección únicos e inmutables durante edición: patrón `^[a-z][a-z0-9-]{0,63}$`; IDs de módulo/familia/tipo desde registros explícitos. No interpolarlos como selectores sin escape.
- `sections` define orden, no `position` duplicado. `contentKey` resuelve a una clave de `content` con el tipo de datos declarado para esa sección. Referencia inexistente es error.
- `moduleId` debe referir a un módulo configurado; una sección activa no puede referir a un módulo desactivado. Un módulo puede tener cero secciones (panel). El manifest declara cardinalidad por tipo; propuesta inicial: hero exactamente uno al publicar, demás 0..1, extensible mediante nueva versión.
- Tokens: colores como hex sRGB `#RRGGBB`; preset de fuente por ID aprobado; escala de espacio por enum. No CSS libre, URLs de fuente arbitrarias, estilos inline aportados por el usuario ni imports remotos.
- Texto plano: título 4–199 caracteres para compatibilidad con cotización, nombres ficticios en fixture, texto descriptivo hasta 2000 por bloque. El manifest define límites adicionales; excederlos devuelve error, no truncado silencioso.
- Fecha/hora de contenido: timestamp RFC3339 con offset y zona IANA en `event.timezone`; comprobar coherencia del offset con la zona. `startsAt` puede ser null en borrador, requerido al publicar si la experiencia muestra fecha. `dateOnly` para el bridge de cotización se calcula en la zona del evento, no por substring UTC. Publicación y fechas históricas se validan según contexto; la regla comercial de más de tres días aplica a nueva solicitud, no al render de un recuerdo publicado.
- Medios: `{assetId,alt}` referencia assets de un registro controlado. Validar titularidad, MIME, peso y dimensiones al incorporar medios en fases futuras. No aceptar rutas de disco, secretos, URLs con credenciales ni HTML/SVG arbitrario del usuario.
- Módulos: versión exacta, opciones tipadas por registro; dependencias satisfechas y sin ciclos. No ignorar módulos desconocidos al publicar.
- Límites iniciales propuestos: documento 64 KiB UTF-8, profundidad 12, máximo 30 secciones, 30 módulos y 100 referencias de medios. Son límites de aplicación, pendientes de aprobación; deben coincidir en cliente/servidor y responder error explícito.
- `commercialSelection`: IDs válidos desde catálogo actual; addons únicos; paymentMode estricto `deposit|full`. No se admiten totales, descuentos, `paid`, `grants` ni estado de contrato en este objeto.
- Distinguir validación estructural, referencial, semántica y de autorización. En borrador se permiten contenidos incompletos con diagnósticos; desconocimiento de versión, tamaño excesivo o entrada peligrosa siempre se rechaza. Publicación exige cero errores bloqueantes.

Formato de error futuro: `{code,path,message,severity}`, con path JSON Pointer. Ejemplos: `UNKNOWN_TEMPLATE_VERSION`, `MISSING_DEPENDENCY`, `INCOMPATIBLE_VARIANT`, `CAPABILITY_NOT_GRANTED`, `REVISION_CONFLICT`. No incluir secretos ni contenidos privados en logs.

## La misma configuración en seis usos

| Uso | Documento | Contexto externo |
| --- | --- | --- |
| Demo | Config fija ficticia | `demo`, servicios simulados |
| Personalización inmediata | Misma config con revisión local creciente | Sesión de editor, diagnósticos |
| Guardado de borrador | Config normalizada íntegra | Owner autenticado, revisión esperada |
| Recuperación de solicitud | Referencia a revisión inmutable de config | ID de solicitud, permisos y contacto privado |
| Cotización | Mismo snapshot; se extrae selección comercial | Contacto privado y cálculo autoritativo |
| Producción/publicación | Snapshot aprobado del mismo contrato | Proyecto, grants, permisos y política pública |

No se crean seis formatos visuales. Las proyecciones públicas y el plan de render se derivan del documento, no se editan por separado. Contactos del comprador, invitados, respuestas RSVP, dedicatorias, tokens de acceso y pagos viven fuera del JSON público.

Envolventes futuras, descritas sin introducir persistencia ahora:

```text
DraftRecord { id, ownerId, currentRevision, config, updatedAt }
RequestRecord { id, ownerId, configId, configRevision, configDigest, contactRef, createdAt }
QuoteRecord { id, requestId, configId, configRevision, configDigest,
              catalogVersion, selectionSnapshot, totalsSnapshot, currency,
              status, expiresAt, createdAt }
ContractedProject { id, ownerId, acceptedQuoteId, configRef, scopeSnapshot,
                    status, entitlementPolicyVersion }
GrantRecord { projectId, capabilityId, actions, scope, status,
              issuedAt, revokedAt, sourceRef }
PublicationRecord { id, projectId, configRef, configDigest,
                    templateRef, registryVersion, status, publishedAt }
```

`sourceRef` del grant puede ser contrato aceptado o aprobación administrativa auditada; una URL de éxito no es sourceRef. Cada operación obtiene owner/proyecto desde identidad verificada y comprueba acceso; no confía en IDs recibidos. Recuperación por enlace requerirá token opaco, expiración, hash en servidor y revocación, nunca un ID enumerable como autorización.

## Versionado, concurrencia y migraciones

Versión mayor rompe estructura o significado; menor agrega extensiones opcionales que el lector declara soportar; patch corrige especificación sin reinterpretar datos. Mientras sea draft no hay promesa de compatibilidad. El runtime debe declarar versiones soportadas: no aceptar automáticamente una versión futura por compartir major. Al aprobar, fijar `1.0.0` y guardar fixtures de referencia.

Migraciones puras, explícitas y secuenciales; conservar original, resultado y registro. Si una migración cambia alcance o visual requiere revisión, no publicar automáticamente. Plantillas, módulos, catálogo, política de grants y contrato tienen ciclos de versión separados.

Guardar con `expectedRevision`/ETag; conflicto devuelve 409 y conserva ambos cambios para resolución. Cada cotización apunta a revisión inmutable: editar crea nueva revisión y no modifica la cotización emitida. Revalidar precio y vigencia antes de futura contratación; una selección distinta exige nueva cotización.

Digest propuesto: SHA-256 sobre serialización JSON canónica de la configuración completa normalizada (claves ordenadas; orden de arrays preservado), excluyendo únicamente `configId` y `revision`. Sin timestamps volátiles dentro de config. Implementar y probar la canonicalización en fase 01. El digest detecta diferencias, no es firma ni autorización.

Publicación produce revisión inmutable y una proyección con contenido público permitido. Revertir publicación selecciona otra revisión validada; no muta el snapshot anterior. Revocar acceso debe aplicarse en APIs aunque quede un HTML cacheado.

## Ampliación 00B: contrato narrativo `1.0.0-draft.2`

Esta ampliación sustituye el identificador draft.1 de la propuesta activa; no existe un contrato estable desplegado que migrar. Se conserva el ejemplo anterior en [evidencia/00b/configuracion-original-draft1.json](evidencia/00b/configuracion-original-draft1.json). Mantener separados contenido/estilo, selección comercial y grants; se agregan `experience` y `assets` como campos raíz obligatorios del nuevo draft. No se aceptan campos de sesión/estado de reproducción como datos del borrador.

| Campo nuevo | Forma y reglas |
| --- | --- |
| `assets` | `{manifestId,version}` exactos hacia [manifiesto](asset-manifest-demo.propuesta.json), sin URLs arbitrarias en config |
| `experience.registry` | `{id,version}` del registro narrativo fijado |
| `experience.profile` | `{id,version}`; immersive/subtle/essential, independiente de navegación |
| `experience.opening` | `{id,version,variantId,assetIds}`; variante registrada compatible con perfil/plantilla; none exige variant none y sin assets |
| `experience.motionPreset` | Ref exacta registrada; no keyframes, easing, selectors, scripts ni callbacks |
| `experience.defaultTransition` | Ref registrada, alternativa none siempre disponible |
| `experience.navigation` | mode scenes/document; directAccess constante always; autoAdvance tipado según política de abajo |
| `experience.scenes` | Array ordenado `{id,typeId,version,sectionId,advance,transition,assetIds}`; no copia contenido ni persiste next/prev |
| `experience.audio` | enabled, musicAssetId, initialVolume [0,1], initialMuted constante true y sfx `{enabled,eventPreset,assetId}`; silencio no se interpreta como fallo |
| `experience.accessibility` | respectReducedMotion constante true, refs de controles/avisos, reducedMotion explícito con perfil essential/document/none/auto false/audio false |
| `experience.compatibility` | Ref policy progresiva de registro; el manifest y el dispositivo pueden reducir efectos, nunca quitar información |

Referencias son objetos `{id,version}` salvo IDs cuya versión queda fijada por su registro/manifiesto (sectionId, assetId, variantId, navigation mode). Todos se validan en allowlists compartidas; no imports dinámicos construidos desde input ni parámetros de timeline. No se guardan funciones serializadas, HTML, CSS libre ni expresiones de animación. Las implementaciones de presets pertenecen al build revisado.

`autoAdvance`: `{enabled,start,dwellPreset,resumeAfterInteraction}`; start/resume constantes explicit. Solo escenas de lectura con advance timed pueden usarlo; module-scene exige manual. El preset reading-standard define cotas de lectura 8–30 s en código/registro aprobado; no recibe fórmulas del cliente. enabled false no elimina controles manuales; document y essential exigen false. El visitante debe iniciar auto voluntariamente.

La transición de cada escena es la transición **de entrada** a ella; si se omite en una futura versión se usaría default, pero en este draft todos los ejemplos la declaran. Navegación atrás aplica la transición compatible sin inferir animaciones invertidas. El salto a directo y reduced motion siempre usa none, no espera la transición decorativa.

Límites conservados: JSON config 64 KiB y profundidad 12; agregar máximo 30 escenas, máximo una escena por sectionId en esta primera versión y 100 referencias de assets sumadas en contenido/apertura/escenas/audio. No sumar el tamaño de los binarios al JSON. Manifiestos/registro se validan aparte con límites propuestos 256 KiB y 100 assets por manifest; no embutirlos en config ni permitir ciclos de fallback.

Escena solo puede referir a sección declarada. Si esa sección está disabled, la escena es válida como autoría pero no entra al plan efectivo. Si la sección está activa y su módulo desactivado sigue siendo error; primero resolver esa inconsistencia, sin ocultarla. Un module-scene exige section.moduleId y notifications de interacción. En document los scenes se conservan como autoría o pueden ser []; el render de información se deriva de sections habilitadas, nunca solo de escenas.

Cada perfil/versión se cruza con el manifest, presets, requisitos del dispositivo y preferencias de sesión. Los registros/manifests de ejemplo tienen status planned/untested: son válidos como **propuesta**, no publicables ni garantía de implementación. La compatibilidad no se afirma a partir del nombre de un navegador.

La preferencia temporal de directo/mute/volume/pause, escena activa, progreso y motivos de suspensión viven fuera de ExperienceConfig. Por tanto no alteran snapshot, digest, cotización ni grants. Los defaults initialVolume/initialMuted sí forman parte de la autoría, pero jamás sustituyen consentimiento del invitado. Una mutación del perfil o recursos del borrador sí cambia digest y requiere nueva revisión del snapshot.

## Ejemplos actualizados y validez

- [Immersive](configuracion-demo.propuesta.json): apertura opcional, tres escenas (dos lectura y formulario simulado), audio ofertado pero inicialmente mudo.
- [Subtle](configuracion-subtle.propuesta.json): mismo contenido y selección comercial, navegación document, efectos gentle, sin avance ni audio inicial.
- [Essential](configuracion-essential.propuesta.json): mismo contenido directamente accesible, movimiento none, sin apertura, avance ni sonido.
- [Registro narrativo](experience-registry.propuesta.json), [manifest de plantilla](template-manifest.propuesta.json) y [manifest audiovisual](asset-manifest-demo.propuesta.json): vocabularios/resolución de referencias propuestos, sin runtime ni recursos físicos.

Validación de esta fase: parseo JSON y comprobación documental de referencias/IDs/compatibilidades centrales, descrita en evidencia/00b. No hay todavía validador de producción ni schema ejecutado por el sitio. 01A debe formalizar JSON Schema y validación semántica; 01B probar su ejecución con recursos sintéticos realmente creados y autorizados.

## Migración propuesta draft.1 → draft.2

Migración explícita y pura: conservar campos originales, fijar versiones soportadas y añadir perfil essential, document, apertura/motion/transition none, auto false, audio false y fallback accesible. Crear manifiesto aprobado para referencias de assets existentes; si no puede resolverse una referencia emitir diagnóstico y bloquear publicación, no inventar derechos. No escoger immersive por defecto ni reproducir música tras migración. Preservar original y registrar cambio de revisión/digest; no se ejecuta migración en fase 00B.
