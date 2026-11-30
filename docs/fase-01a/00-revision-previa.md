# Revisión previa de contratos y alcance efectivo — 01A

Estado: revisión previa terminada; implementación pendiente de aprobación del alcance detallado aquí. Fecha: 2026-11-30, America/Mexico_City. Esta entrega solo añade este documento; no se implementa código del núcleo ni se inicia 01B.

## Base comprobada

Rama `yesi`, HEAD `e58a45cec0271610ffcdb0ed38d7f094c511bffb`. Working tree conserva cambios previos en `.gitignore`, `package.json`, `public/assets/logo.svg`, `vite.config.js`, y archivos/carpetas no rastreados `.htaccess`, `README.md`, `scripts/`, `docs/`. No se hace reset, stash, staging, commit, push ni deploy.

SHA-256 del logo al revisar: `6A1B17B94ED979226125276D0A5CE8F4047018186F4FEBE69103D0275D9CFCA5`, coincidente con el baseline 00B. El logo no se edita.

Se leyeron los 15 Markdown raíz de docs/fase-00 (README y 01–14), sus siete JSON activos y el inventario de evidencia histórica. Las reglas efectivas provienen de la solicitud actual y, después, de los documentos 02/03/04/06/08/10/11/13. Las referencias externas no se volvieron a consultar: esta es una revisión del contrato suministrado, no una nueva evaluación de tecnologías o de la invitación anterior.

## Contrato efectivo propuesto para implementación

Identificador conservado: `ExperienceConfig`, `schemaVersion: 1.0.0-draft.2`. La solicitud actual especifica draft.2; por tanto no se promoverá automáticamente a 1.0.0 aunque un párrafo histórico del documento 03 lo proponga al aprobar. Cualquier promoción estable será decisión posterior.

| Bloque | Significado y validación |
| --- | --- |
| `schemaVersion`, `configId`, `revision` | Versión exacta soportada, ID opaco limitado, entero de revisión >= 1 |
| `event` | Tipo semántico registrado, locale, timezone y etiqueta para other; no una variante visual |
| `template` | Familia, versión exacta y versión del registro; debe existir un manifest compatible |
| `tokens` | Claves admitidas por manifest, colores hex, enums de fuentes/espaciado; no CSS ni URLs libres |
| `sections` | Orden autoral, ID único, tipo/variante registrados, enabled, contentKey y moduleId opcional |
| `modules` | ID y versión, enabled y options tipadas; selección solicitada, no autorización |
| `content` | Bloques semánticos referidos por sección, texto plano, límites y referencias de assets; sin HTML ejecutable |
| `commercialSelection` | IDs vigentes de paquete/addons y deposit/full; sin precios, descuentos, paid ni grants; no conectado a APIs |
| `assets` | Referencia exacta a manifest de medios; recursos pendientes no se sirven |
| `experience` | Registro/perfil/apertura/movimiento/transiciones/navigation/scenes/audio/accesibilidad/compatibilidad; validación estructural sin ejecución cinematográfica |

Una config es fuente única de autoría. Preferencias de visitante, foco, formularios simulados, escena activa, pausas y contexto de autorización no se serializan en ella. Apariencia, contenido y selección comercial permanecen separados. Digest SHA-256 sobre configuración normalizada canónica, excluyendo configId/revision; no representa pago o permiso.

Reglas: referencias existentes y versiones exactas; IDs únicos; sin claves de control desconocidas, contaminación de prototipo ni código; dependencias sin ciclos; compatibilidad por tipo/familia/módulo/perfil; errores `{code,path,message,severity}`. Una sección disabled no genera DOM, enlaces, listeners ni peticiones; su contenido permanece en config para reactivación. Una sección activa con módulo desactivado es inválida. Escena referida a sección declarada pero disabled puede conservarse como autoría y se omite del plan derivado; sección inexistente es error.

Límites iniciales: config 64 KiB UTF-8 y profundidad 12, máximo 30 secciones, 30 módulos, 30 escenas, una escena por sectionId y 100 referencias de medios. Manifiestos/registros aparte: hasta 256 KiB y 100 assets por manifest. Hero requerido al publicar según manifest; esta fase no publica y admite diagnóstico de borrador incompleto sin servir configuraciones peligrosas.

Los perfiles immersive/subtle/essential se validan según sus registros y manifest. La salida de 01A es siempre documento técnico estático/directo con aviso de que narrativa/audio no están ejecutados. Mantiene perfil/config originales sin fingir que el recorrido funciona. No hay apertura, timeline, reloj de avance, audio ni controller cinematográfico en esta fase.

## Verificación de ejemplos

Siete JSON activos parsean. Los tres ExperienceConfig tienen referencias centrales coherentes con los manifests propuestos y el mismo contenido/selección comercial. Se comprobaron 59 enlaces locales de Markdown, sin rotos. Es revisión documental de sintaxis y referencias, no validación completa de producción: ese validador todavía no existe.

Se comprobaron cuatro assets declarados, siete variantes en total: ningún archivo de esas variantes existe en public, todos tienen rights pending y hashes null. El manifest es planned. El único ejemplo JSON de entrada modular detalla qr-scanner; el inventario de los demás módulos está en la tabla del documento 04 y no constituye todavía un registro ejecutable ni schemas completos de opciones.

## Decisiones relevantes antes de código

### P01 — Desactivación de módulos y consistencia del borrador

El contrato 03 rechaza sección activa con módulo desactivado, mientras A06 y el laboratorio piden poder desactivar módulos y retirar secciones. No son equivalentes un payload arbitrario y una operación editorial válida; falta explicitar esa diferencia.

Propuesta concreta: validar estrictamente configuraciones recibidas; el toggle del laboratorio es una transacción explícita que desactiva el módulo y sus secciones vinculadas a la vez. Se conserva contenido y se recomputa plan de escenas/navegación. Si quedan módulos dependientes activos, no guardar ni aplicar un estado inconsistente: bloquear el cambio y mostrar cuáles deben desactivarse. No activar dependencias, cobrar ni conceder permisos silenciosamente. En activación, exigir dependencias y restaurar solo secciones técnicas vinculadas conforme a una operación indicada por la interfaz.

### P02 — Fixtures ejecutables, recursos y estados planned

Los ejemplos de 00B son propuestas válidas para documentación, pero no fixtures listas para renderizar recursos o publicar. Cargar sus rutas reservadas daría 404 y contradiría la política de derechos. También falta un adaptador de laboratorio para los módulos básicos.

Propuesta concreta: conservar esos ejemplos como referencia y crear fixtures técnicas separadas sin fotografías, audio, video ni fuentes externas. Usar texto, CSS y fuentes del sistema, con manifest de assets vacío. No crear recursos ni marcar derechos cleared por conveniencia. Mantener referencias narrativas de propuesta solo como datos validados e inertes. Registrar adaptadores de demostración del núcleo separados de implementación productiva; productionAdapterId null y publicación/producción bloqueadas. Ningún módulo comercial pasa a verified por funcionar en el laboratorio.

Los cuatro módulos mínimos del laboratorio serán invitation, event-program, event-location y rsvp simulado local. Se puede declarar el resto del registro como planned para resolver dependencias y errores, sin implementarlos. No se construye QR, escáner, panel, libro real ni persistencia.

### Precisiones resueltas por la solicitud actual o por separación de fases

- Versión: se conserva draft.2, sin promoción estable automática.
- Editorial es familia piloto en exploración; Nocturna, Íntima y De autor no son variantes aprobadas. Propuesta: reservar `editorial` como planned y usar una familia técnica neutral separada para comprobar el renderer. No renombrar silenciosamente creative-first ni implementar sus direcciones artísticas.
- A12 pide guía/manifest/tokens revisados: en 01A se puede entregar la guía técnica y manifest neutral, pero la conformidad artística de Editorial queda pendiente. No declarar esa parte aprobada por realizar pruebas.
- Registros y schemas se materializan para el núcleo con opciones acotadas; la tabla comercial permanece sin integrar.
- La tabla de estados de doc 10 solo define reanudar hacia touring aunque menciona resumePhase; afecta a 01B. No implementarla ni resolverla mediante comportamiento cinematográfico en 01A.

## Alcance exacto propuesto

1. Contrato JSON Schema de draft.2 y validación JS compartida de forma, límites, referencias, semántica y compatibilidad, sin nuevas dependencias en este alcance.
2. Registro de plantillas/módulos y vocabularios narrativos declarativos con IDs/versiones; estados y fallbacks comprobables, sin ejecutar movimiento.
3. Normalización no destructiva, serialización canónica, digest y migración explícita draft.1→draft.2 probados con fixtures controladas; assets sin resolver generan diagnóstico, sin inventar derechos.
4. Plan de render puro por secciones habilitadas, con filtrado derivado de escenas/referencias; evaluación de contexto/grants con dobles técnicos y producción denegada.
5. Renderer DOM semántico neutral, `mount`, `update`, `destroy`/dispose, servicios simulados y datos locales en memoria; contenido conservado al cambiar tokens/apariencia.
6. Laboratorio interno en una página separada, sin enlace desde landing: selector de fixtures/perfiles estructurales, toggles transaccionales, tokens y panel de diagnósticos. Solo cambios mínimos de Vite necesarios para compilar esa entrada, preservando su configuración previa.
7. Estilos propios con raíz/clases/variables dedicadas, sin importar main ni CSS comercial, sin iframe ni cambios de CSP.
8. Pruebas unitarias y de integración del núcleo/DOM en el entorno disponible, suite heredada y build; comprobación de navegador cuando sea posible. Registrar límites, sin atribuir aprobación visual a unitarias.
9. Reporte final, instrucciones locales, guía para dirección creativa y resultados A01–A12. Sin staging/commit salvo autorización posterior y sin incluir ajustes ajenos.

Fuera de alcance: 01B completo, apertura Editorial, integración de HTML v0.5, animación/audio/video de producción, GSAP/otras librerías de movimiento, configurador comercial, precios/pagos/cotizador/portafolio, APIs reales de invitados, persistencia remota, servicios y despliegues.

## Revisión de A01–A12 antes de implementar

| Criterio | Estado previo y evidencia que falta |
| --- | --- |
| A01 | Rama yesi y logo comprobados; preservar baseline durante implementación |
| A02 | Contrato revisado; faltan schema/validador y casos válidos/negativos |
| A03 | Política definida; faltan roundtrip/digest/migración probados |
| A04 | Inventarios propuestos; faltan registro ejecutable y resolver con pruebas |
| A05 | Contenido idéntico en tres ejemplos comprobado; falta renderer técnico común |
| A06 | Depende de ratificar P01; después probar DOM/anchors/recursos y dependencias |
| A07 | No hay runtime ni servicios productivos; probar lifecycle y rechazo de grants falsos en el núcleo |
| A08 | Aislamiento diseñado; falta entrada/CSS y verificación de imports |
| A09 | Ejemplos ficticios; P02 evita cargar recursos pendientes. Faltan fixtures ejecutables/simulaciones |
| A10 | Baseline nuevo: 19/19 y build exit 0; faltan pruebas nuevas y regresión posterior |
| A11 | Sin pruebas de navegador nuevas en revisión; pendiente tamaños/teclado/capturas o limitación explícita |
| A12 | Alcance técnico propuesto; guía/manifest por entregar. Editorial/direcciones visuales siguen pendientes de aprobación creativa |

## Estado de D01–D10

| Decisión | Interpretación para esta solicitud |
| --- | --- |
| D01 | Draft.2 es la versión solicitada; confirmar precisiones P01/P02 y alcance de esta revisión antes de código |
| D02 | Perfiles estructurales y acceso directo conservados; ejecución narrativa y prueba de navegación en 01B no autorizadas |
| D03 | Editorial piloto reconocida; ninguna dirección visual definitiva aprobada; usar renderer neutral |
| D04 | La solicitud inicia la revisión de 01A; implementación supeditada al paso previo y alcance aprobado; 01B excluida |
| D05 | No se propone nueva dependencia de movimiento ni se instala ninguna en revisión |
| D06 | Presupuestos/certificación de 01B diferidos; tamaños/teclado del renderer sí se verificarían en 01A |
| D07 | No servir assets pending; fixtures técnicas sin medios externos, conforme a P02 |
| D08 | No integrar ni reinterpretar paquetes/capacidades; precios/pagos sin cambios |
| D09 | Persistencia remota, identidad de producción y publicación diferidas |
| D10 | No hay autorización explícita de staging/commit; no realizarlos |

## Baseline ejecutado en esta revisión

- `npm test`: exit 0, 19 aprobadas, 0 fallidas, 0 omitidas.
- `npm run build`: exit 0, 17 módulos, Vite 6.4.6; no error de compilación.
- Siete JSON activos: parseo correcto; referencias centrales de perfiles, secciones, módulos y assets comprobadas.
- Los tres perfiles conservan content y commercialSelection idénticos.
- 59 enlaces locales de docs/fase-00 comprobados; ninguno roto.
- Recursos reservados: cuatro assets / siete variantes, cero archivos disponibles, rights pending.

Estas son verificaciones previas, no resultados del futuro motor. No se añadieron tests ni se ejecutaron pruebas visuales. Build solo regeneró dist ignorado; no se tocaron fuentes comerciales.

## Punto de aprobación

Se solicita aprobar P01, P02 y el alcance exacto anterior como interpretación de draft.2 para 01A. La pausa obedece al paso previo obligatorio de la solicitud del usuario: presentar reglas/inconsistencias/alcance antes de código y detenerse ante decisiones relevantes. No proviene de una restricción de herramienta o de una nueva política de aprobación.
