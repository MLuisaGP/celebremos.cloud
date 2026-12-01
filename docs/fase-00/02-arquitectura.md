# Arquitectura propuesta del motor

Estado: propuesta; ningún directorio de runtime descrito aquí se crea en fase 00.

## Separación de conceptos

| Concepto | Responsabilidad y autoridad | Ejemplo propuesto |
| --- | --- | --- |
| Tipo de evento | Clasificación semántica independiente de apariencia | `wedding`, con etiqueta localizada Boda |
| Familia de plantilla | Lenguaje visual y catálogo de variantes admitidas | `creative-first` (identificador provisional) |
| Versión de plantilla | Release inmutable de layouts/assets/manifest | `0.1.0`; nunca latest en publicación |
| Tokens visuales | Valores tipados permitidos por el manifest | Color accent, preset tipográfico y escala de espaciado |
| Variante de sección | Composición visual de un bloque semántico | hero/centered, program/timeline |
| Módulo funcional | Comportamiento independiente del diseño | RSVP, libro de firmas, QR |
| Contenido del evento | Datos que muestran las secciones | Título, fecha, programa, ubicación y medios |
| Configuración de borrador | Documento editable que combina lo anterior y selección comercial | Contrato `ExperienceConfig` |
| Cotización | Resultado de cálculo comercial del servidor, con vigencia y snapshot | `Quote`, vinculado a revisión/digest de configuración |
| Proyecto contratado | Agregado de negocio con propietario, alcance y estado | `ContractedProject`, distinto de pago y de publicación |
| Funcionalidades autorizadas | Grants de servidor por proyecto, acción y alcance | `rsvp.write`, `access.scan`; nunca un checkbox del cliente |

Una sección puede ser puramente visual (programa) y un módulo puede operar sin sección pública (panel anfitrión). `modules[].enabled` expresa intención; `sections[].enabled` expresa presencia editorial. Ninguno concede permisos. Ocultar una sección no cancela la contratación ni borra respuestas existentes.

## Límites y dependencias

```mermaid
flowchart LR
  C[ExperienceConfig versionada] --> V[Validación y normalización]
  T[Manifest de plantilla] --> V
  M[Registro de módulos] --> V
  V --> P[Plan de render]
  A[Contexto y grants de servidor] --> P
  P --> R[Runtime y adaptadores visuales]
  C --> B[Adaptador comercial]
  B --> Q[calculateQuote actual]
  Q --> S[Snapshot de cotización futuro]
  S --> J[Proyecto contratado futuro]
  J --> A
```

Dependencias propuestas: contrato y validación sin DOM; módulos sin importaciones de plantillas; plantillas consumen interfaces de módulos; bridge comercial conoce catálogo actual pero runtime visual no calcula importes. Los repositorios de persistencia quedan detrás de puertos, sin APIs de proveedor en el dominio.

Estructura futura orientativa:

```text
shared/experience/      contrato, normalización, migraciones, tipos de evento
shared/modules/         registro declarativo y resolución de dependencias
shared/commercial/      mapping paquete/capacidad, sin duplicar precios
src/experience/         renderer, ciclo de vida y adaptadores de servicios
src/templates/<family>/<version>/ manifest, estilos, variantes, assets
src/entries/            entradas de demo/editor/publicación separadas
api/_lib/experience/    validación servidor, grants y servicios futuros
fixtures/experience/   datos ficticios; sin clientes ni claves
```

No es una orden de crear carpetas ni una migración de la estructura comercial existente.

## Flujo de renderizado

1. Recibir un solo `ExperienceConfig` con versiones exactas. El editor aplica cambios como transacciones sobre ese documento, sin un segundo estado de plantilla.
2. Validar forma y límites, migrar copia explícita si procede, resolver referencias y validar manifest y registro. Nunca ejecutar código indicado por el JSON.
3. Resolver dependencias y compatibilidad. No activar silenciosamente módulos: devolver cambios requeridos para aceptación del usuario. Error de ciclo o versión desconocida impide publicación.
4. Construir plan derivado con secciones habilitadas, variante compatible, módulo habilitado y disponibilidad adecuada al contexto. El plan es efímero, no una segunda fuente persistida.
5. Crear únicamente nodos de secciones que pertenecen al plan; no esconder el contenido desactivado con CSS. No emitir tampoco navegación, cargas de medios, listeners ni peticiones asociadas.
6. Cargar módulos permitidos mediante un mapa de imports del build. Cada adaptador implementará `mount(root, data, services)` y devolverá `update`/`dispose`; desmontar limpia timers, observers y listeners.
7. Actualizar por IDs de sección y revisión; al desactivar ejecutar dispose y retirar nodos. Preservar foco de forma accesible. Cambiar estilo no elimina estado funcional persistido.

Para secciones vinculadas a una capacidad no autorizada: borrador muestra diagnóstico del editor fuera del documento público; demo usa simulación; publicación falla validación en lugar de ocultar silenciosamente un alcance contratado. El JSON público que se entregue finalmente excluye secciones desactivadas y contenido privado; el borrador privado conserva lo necesario para reactivarlas.

## Contextos

- **Demo:** fixture ficticia aprobada; adaptadores en memoria, sin pagos, correo, tracking de invitados ni escrituras reales. Resultado de RSVP expresamente simulado y reiniciable.
- **Preview privado:** misma configuración y renderer; identidad verificada antes de cargar un borrador. Incompletitud produce diagnósticos, sin conceder funcionalidades de producción.
- **Publicado:** revisión inmutable, manifiestos disponibles y grants de servidor; módulos interactivos llaman APIs con controles por proyecto/usuario/invitación. El servidor decide el contexto, no `?mode=production` del cliente.

## Aislamiento visual y de ejecución

Recomendación inicial: entrada HTML independiente para el runtime; no importar `src/js/main.js` ni CSS comercial. Reset exclusivo del runtime, clases con prefijo `exp-`, variables `--exp-*` sobre su raíz, y CSS Modules cuando ayude a plantillas. Evitar selectores globales de plantilla y JS que busque fuera de su raíz.

Vite soporta múltiples entradas HTML y CSS Modules; esto permite conservar el stack ([build multipágina](https://vite.dev/guide/build), [CSS y módulos](https://vite.dev/guide/features.html)). Se propone, no está configurado aún.

Una demo se puede abrir primero como página independiente. Un futuro editor con iframe requiere decisión explícita: CSP/X-Frame-Options actuales impiden embeber la respuesta. No se debilitan ahora. Si se aprueba embedding interno, limitar ancestros y mensajería por origen y esquema, sin `*`. Un subdominio para eventos es una alternativa posterior para aislar origen/cookies; no se modifica DNS ni hosting.

Shadow DOM no es la opción inicial: complica fuentes, accesibilidad, overlays y estilos de módulos sin aislar por sí solo toda lógica global. Un prefijo solo tampoco detiene CSS comercial global; por eso la entrada separada es la barrera primaria.

## Entrega a dirección creativa

Dirección creativa entregará diseño y matriz de variantes para tamaños móvil/escritorio, estados vacíos/error, reducción de movimiento y foco; aprobará tokens con tipos/rangos, fuentes licenciadas y assets propios/ficticios. El manifest vincula `section type → variant IDs`, tokens disponibles, tipos de evento, versiones de módulos soportadas y límites de medios.

No entregar HTML con lógica duplicada de RSVP/QR ni datos de clientes. No fijar campos mediante nombres de una pareja: usar slots semánticos. Una plantilla nueva aporta apariencia y manifest; reutiliza módulos, validación y servicios. Si requiere una función nueva, se registra y desarrolla aparte; el diseño no la declara implementada.

## Ampliación 00B: perfil, escenas y sesión

Al dominio original se agregan perfil de experiencia versionado, modo de navegación, apertura, escena, preset de movimiento/transición y manifest audiovisual. Perfil y apariencia de familia siguen siendo independientes: una familia puede ofrecer immersive/subtle/essential mediante su manifest. Las preferencias del invitado no se persisten dentro de la configuración del autor.

La descomposición de RenderEngine, MotionEngine, ExperienceController, registros, audio, recursos y PreferenceResolver está en [10-experiencias-inmersivas.md](10-experiencias-inmersivas.md); son responsabilidades que se podrán agrupar en funciones/adaptadores sencillos, no nueve clases obligatorias. El plan de render original se amplía con plan de escenas derivado después de validar/filtrar las secciones. Sin escenas compatibles se conserva siempre información directa.

Las reglas previas de módulos/grants, aislamiento CSS y datos ficticios se mantienen. El lifecycle mount/update/dispose ahora debe incluir animaciones, audio, timers, requests y la generación de sesión para descartar callbacks antiguos. Reducir movimiento o cambiar a directo no implica reescribir perfil, precio o estado contratado.
