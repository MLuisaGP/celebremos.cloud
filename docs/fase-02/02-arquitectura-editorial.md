# Arquitectura propuesta de Editorial y compatibilidad

Actualización ejecutiva: la dirección será explícita y registrada, y date una sección independiente con fuente temporal única. La alternativa de inferir dirección que se estudia abajo queda descartada por instrucción posterior. Ver [propuesta efectiva para aprobación](08-contrato-minimo-draft3.md).

**Propuesta, no implementación ni modificación de draft.2.** Archivos revisados: `shared/experience/{config.schema.json,registries.json,validation.js,plan.js}`, `src/experience/{renderer.js,section-views.js}`, `src/experience/immersive/{controller.js,native-motion.js,compositions.js,audio.js}`, laboratorios y pruebas de núcleo/immersive. La familia editorial ya existe como `0.1.0-exploration`, planned, implementationId null: declarar una familia no la hace renderizable.

## Representaciones independientes

Hoy `section-views.js` resuelve familia → tipo → variante, pero devuelve solo className/overline. El contenido se monta desde un único `renderContent[type]`. Es adecuado para los dos estilos técnicos, insuficiente para tres composiciones editoriales independientes. El renderer ya mantiene estados por section.id y restaura foco por campo; conservar esa responsabilidad.

Cambio mínimo propuesto: cada entrada confiable de presentación resuelve una función de montaje propia y sus roles, con interfaz `mount(context) -> {element, dispose, roles}`. Contexto: contenido validado, constructor de nodos seguros, estado funcional por ID, servicios simulados y señales de ciclo de vida. Las tres direcciones registran funciones distintas por tipo y variante; no reciben HTML arbitrario ni funciones en JSON. Un servicio RSVP compartido posee validación/estado/acciones y la dirección construye su vista. No duplicar la lógica de enviar ni crear formularios en clones animados.

Nocturna puede usar capas arquitectónicas y retrato; Íntima, composición de papel y marcos; De autor, composición tipográfica y retícula distinta. Ninguna dirección hereda obligatoriamente la estructura de Nocturna. Los estilos viven bajo raíz aislada de experiencia, con prefijos propios o Shadow DOM ya adoptado por el host técnico; nada modifica body/root comercial. Animaciones reciben únicamente roles del elemento montado, nunca consultas documentales globales.

## Cómo representarlo sin cambiar inmediatamente el contrato

- Conservar `template.familyId: editorial`, versión fijada y `registryVersion`; no crear editorial-nocturna como familia comercial nueva.
- `sections[].variant` ya admite IDs estables como `nocturna-portrait`, `nocturna-type`, `intima-frame`, `de-autor-grid`. Son ejemplos **no registrados todavía**. El manifest de familia agrupa variantes compatibles por dirección y valida coherencia del conjunto; al cambiar dirección se transforman únicamente referencias de variantes/tokens, preservando contentKey e IDs funcionales.
- Un paquete confiable de dirección selecciona apertura, variantes y presets compatibles. Su versión queda fijada por la versión de familia. No guardar una segunda copia de dirección fuera de la configuración que pueda discrepar de las variantes.
- Si producto necesita persistir una dirección explícita incluso sin secciones, proponer `template.directionId` en una futura revisión. Hoy additionalProperties:false lo rechaza. Alternativa recomendada para el primer corte: inferir la dirección del conjunto registrado de variantes y rechazar mezclas, sin añadir ese campo. Decisión pendiente de aprobación.
- `experience` ya separa perfil, navegación, apertura, escenas y efectos. No introducir keyframes, selectores, URLs de JS o coordenadas en la configuración. Los IDs nuevos requieren entradas de registro y adaptador confiable; el schema genérico por sí solo no los autoriza.

## Matriz de contenido, función, vista y dependencias

| Prototipo | Contenido editorial | Capacidad funcional | Soporte efectivo actual / trabajo pendiente |
| --- | --- | --- | --- |
| Protagonistas | hero: hosts, título, fecha/descripción, cover | invitation | Tipo/schema disponibles; vistas Editorial, medios reales y composiciones pendientes. |
| Fecha destacada | Valor temporal y zona del evento | Ningún servicio remoto | hero.startsAt existe; no existe tipo date dedicado. Proponer schema date derivado de la misma fecha, sin duplicar valores. |
| Historia | Texto y capítulos | Ninguno | Nuevo schema/type/registro y vista; no convertirlo en event-program. |
| Familiares | Roles y nombres ficticios | Ninguno | Nuevo schema/type/registro; cantidad opcional y ausencia completa sin huecos. |
| Ubicación | location name/address | event-location | Base disponible; mapa externo, horarios y enlaces requieren campos validados/autorizados. No geolocalización automática. |
| Itinerario | program.items | event-program | Base disponible; adaptar presentación, no nuevo servicio solo por estilo. |
| Galería editorial | Lista ordenada de medios y alt | Presentación local de medios | Nuevo schema/type y adaptador de lightbox; **no** álbum colaborativo ni carga de fotos. |
| Vestimenta | Recomendaciones y variantes de ilustración | Ninguno | Nuevo schema/type y manifest de arte; recoloración solo variantes preautorizadas. |
| Regalos | Texto/enlaces opcionales | Ninguno por defecto | Nuevo schema/type; no cuentas reales ni integración financiera. No equiparar sección a pasarela. |
| RSVP | Descripción/pregunta | rsvp | Schema/servicio simulado disponibles. Vista accesible distinta; no API real, permisos ni persistencia. |
| Libro de firmas | Mensajes de demostración | Servicio independiente futuro | Fuera de 02A; ver auditoría separada. No reutilizar datos ni backend PHP directamente. |

Una representación depende de su schema de contenido y servicios requeridos; una técnica depende de roles/recursos/capacidades del navegador. Ninguna dependencia artística concede módulo contratado. `modules`, selección comercial y autorizaciones permanecen separadas; no agregar precios ni ligar regalos/galería a addons existentes por semejanza de nombre.

## Presets completos y límites de draft.2

`tokens` admite strings, máximo 20 propiedades y 80 caracteres por valor, pero la validación semántica de familia restringe claves y enums. El renderer actual solo aplica accent/background/text y spacing; escribir más tokens no crea su soporte. Propuesta: manifest de Editorial con `palettePreset` y `fontPreset` registrados; el compilador de tokens resuelve esos IDs a roles CSS completos confiables. No llenar 15 roles de paleta con 15 colores libres más tipografía/espaciado hasta rebasar el límite. Los overrides permitidos deben ser explícitos y comprobados por contraste. Ningún string se interpola como CSS libre.

Los presets tipográficos incluyen display/body/label/acento, escala, pesos, interlineado, tracking y fallback. Deben probarse después de font load, con textos largos, 200% zoom y cambio de dirección sin perder respuestas. Composición sin retrato y entrada elegida son referencias de variante/apertura distintas del perfil de movimiento.

## Propuesta de evolución y migración (sin ejecutarla)

1. Mantener `1.0.0-draft.2` intacto para fixtures existentes. Un nuevo registro de familia/variante y un adaptador técnico no requieren por sí solos un campo raíz.
2. Contenido nuevo date/story/family/gallery/dress/gifts sí exige schemas tipados y validación semántica. Hero existente cubre un primer corte sin sección date independiente, pero no permite declarar cualquier tipo nuevo. La fecha como capítulo propio debe aprobarse antes de codificar.
3. Proponer `draft.3` únicamente si se aprueban los nuevos tipos, directionId u otras referencias. Congelar ejemplos y tabla de compatibilidad junto con el schema, no cambiar el significado de draft.2 silenciosamente. Nuevos IDs en registro también necesitan versión, aunque no cambie la forma JSON.
4. Migración pura explícita draft.2 → revisión aprobada: conservar configId, IDs de sección/contentKey/módulo, contenido, selección comercial y preferencias autorales; fijar versiones; derivar date desde hero.startsAt con una sola fuente y diagnóstico si falta. Sin fotos ni textos inventados y sin promover pending a cleared. Config antigua sigue aceptada por su validador original; rollback conserva original. No migrar automáticamente al abrir.
5. Tests de ida/retención de datos, rechazo de campos desconocidos, presets de otra dirección, recursos pendientes y dependencias incompletas. El renderer conserva versión viva ante update inválido.

No existe todavía una configuración Editorial válida y ejecutable equivalente al HTML completo. Los ejemplos y registros de fase 02 son **propuestas de manifest**, no ExperienceConfig aprobadas ni fixtures para producción.
