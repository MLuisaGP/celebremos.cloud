# Cierre técnico y revisión de 01A

Fecha: 2026-11-30, America/Mexico_City. Baseline: `cf55c185ebca5797ee0f5f9a3c37c82bd5449e96`, rama yesi. Este reporte complementa la entrega inicial; sus verificaciones de navegador eran entonces pendientes y ahora tienen evidencia real en Edge. No se inició 01B.2 ni se instalaron dependencias.

## Hallazgos y correcciones

### Validador y propiedades heredadas

Se confirmó que `schema.properties?.[key]` encontraba miembros de Object.prototype y podía tratar una función heredada como schema vacío. Se reemplazó por Object.hasOwn. La misma corrección se aplicó a $defs y const del intérprete, lookup de tokens y tipos de contenido. El registro de presentaciones nuevo usa accesos propios en familia/tipo/variante; la selección de fixture también los comprueba.

Pruebas negativas: toString, valueOf, hasOwnProperty, isPrototypeOf, propertyIsEnumerable y toLocaleString en schemas cerrados y tokens; properties con un prototipo que declara la clave; $defs heredada; tipo constructor; representación heredada. Continúan rechazándose claves de contaminación de prototipo, accessors, ciclos, campos de permisos y valores no JSON.

No hay dependencia nueva ni validador remoto. Los schemas propios se ejecutan con el subconjunto documentado del intérprete; no se declara compatibilidad universal con todo JSON Schema 2020-12.

### Cobertura narrativa y accesibilidad de módulos

No se cambió la forma serializada de ExperienceConfig draft.2. `scene-coverage.js` compila cobertura **derivada**, sin escribir escenas sintéticas en el documento del autor:

| Situación | Política efectiva |
| --- | --- |
| mode document | Todas las secciones activas son informativas y accesibles por navegación directa; no se inventa recorrido |
| mode scenes, escena declarada | Se conserva la declaración y su orden relativo |
| mode scenes, sección activa sin escena | Se deriva un target manual con ID interno `derived:sectionId`, no válido como ID de autoría ni persistido |
| Módulo activado dinámicamente | Sus secciones aparecen en la navegación directa y reciben target derivado si faltaba escena |
| Orden de targets derivados | Después de la sección precedente más cercana ya cubierta según sections; si no existe, antes de la primera; no reordena entre sí escenas explícitas |
| Transición de target derivado | Ref defaultTransition ya registrada/validada; el fallback de crossfade es none según registro. 01A no ejecuta ninguna transición |
| Sección desactivada | Se retira del DOM, enlaces, recursos y escenas efectivas; content y escenas de autoría se conservan |
| Módulo visual activo sin superficie activa | Preview rechazado con MODULE_SECTION_REQUIRED; el borrador puede estar incompleto, pero no se renderiza |

Así activar event-location en immersive produce hero→program→location derivada→rsvp, sin alterar las tres escenas de autoría. Desactivarlo retira la escena derivada. No se implementó scheduler, autoplay ni animación.

Draft.2 no contiene una bandera por sección que diga «exclusivamente informativa dentro de un recorrido». No se inventó una. Hoy esa exclusividad corresponde al modo document; en scenes todas las secciones habilitadas quedan cubiertas. Si se desea excluir una sección individual del recorrido conservándola en directo, se presentará primero una extensión de contrato para aprobación. Los targets derivados son salida del compilador, no una extensión del JSON recibido.

### Representaciones independientes del servicio

Se extrajo el montaje de secciones a `section-views.js`, con registro por implementación de familia, tipo y variante. renderer.js conserva validación del plan, lifecycle, orden, reconciliación y foco; no decide markup por los cuatro tipos.

Dos familias técnicas: technical-neutral/0.1.0 y technical-framed/0.1.0, ambas prototype, con mismas referencias de contenido y servicios. La segunda usa variantes framed y paneles sencillos. El laboratorio permite alternarlas. Comparten un solo componente funcional RSVP, un mismo callback simulado y estado por sectionId; no duplican confirmaciones, validación o lógica comercial. Editorial y Nocturna/Íntima/De autor continúan en exploración.

Cambiar de representación reconstruye el DOM necesario, conserva nombre/asistencia/estado simulado y restituye foco al campo equivalente. Retirar una sección enfocada lleva a un encabezado superviviente. Los controles de módulos recuperan el foco tras reconstruirse. Las pruebas reales y con doble DOM verifican un submit por evento y ausencia de listeners acumulados.

El punto de extensión sigue siendo una raíz semántica por sectionId. Futuros adaptadores podrán tener múltiples momentos/capas/timelines internos sin clonar contenido. No se agregaron esos comportamientos ni campos arbitrarios de instrucciones de animación.

### Borrador, preview y requisitos de publicación

`assessReadiness` distingue los tres resultados sin habilitar producción:

| Nivel | Regla |
| --- | --- |
| Borrador aceptable | Scaffold de control/identidad seguro y registrado; contenido de evento puede carecer de campos obligatorios o bloques; siguen rechazándose propiedades ajenas y tipos inválidos |
| Preview | Contrato y contenido completos para renderer técnico; referencias/dependencias válidas; min/max de secciones del manifest y superficies de módulos activos satisfechos |
| Requisitos estáticos de publicación | Preview más fecha requerida, manifest de familia verified, módulos verified con adaptador productivo declarado y recursos con derechos/integridad medidos |

Los drafts no son documentos arbitrarios: los campos estructurales siguen siendo obligatorios, y versiones desconocidas o entradas peligrosas no se aceptan. La relajación se limita a contenido; no hay guardado/persistencia en esta fase. Una fecha null puede mostrarse como «Por definir» en preview y bloquea requisitos de publicación.

Hero min=1 y max=1 en preview. Los demás tipos tienen min=0/max=1, pero un módulo visual activo exige su superficie; superar máximos también se rechaza en borrador. Una configuración incompleta no llega al renderer; se conserva el último preview válido.

`publication.requirementsMet` es una evaluación estática; `publication.enabled` y productionEnabled permanecen false. Los tests con registros confiables simulados demuestran requisitos estáticos satisfechos sin permitir contexto production. No se implementó publicación, autenticación o concesión real de grants.

## Reproducibilidad limpia

Se extrajo exactamente el árbol de cf55c18 mediante git archive a una carpeta temporal nueva. No se copiaron .env, README local, .htaccess, scripts locales ni cambios del logo antes de probar. Las unitarias no necesitaron paquetes adicionales.

| Comando / estado en esa copia | Resultado |
| --- | --- |
| npm test del commit remoto, glob tests/*.test.js en Windows/Node 20.20 | Exit 1, patrón no encontrado |
| node --test, sin cambiar archivos | 49/49, exit 0 |
| Parche aislado que cambia únicamente script test a node --test; npm test | 49/49, exit 0 |
| npm run build con dependencias ya instaladas y lockfile idéntico | Exit 0 |

Solución propuesta multiplataforma: script `test: node --test`. Ya era el ajuste local preexistente de package.json; no se sobrescribió ni se mezcló en staging. [Parche separado](evidencia/cierre/reproducibilidad-package.patch), comprobado con git apply --check y aplicado solo a la copia temporal. De publicarse más adelante, irá en un commit de reproducibilidad separado del código modular, previa autorización.

Para servir/compilar sin instalar nada se usó una junction del node_modules instalado, con package-lock.json idéntico. Esa optimización de prueba exigió permitir explícitamente en **el servidor temporal** el directorio de webfonts de Font Awesome: sin ello Vite respondía 403 por estar fuera de fs.allow. Es una particularidad de la junction, no un ajuste que una instalación normal dentro de la copia necesite. No se cambió vite.config.js del proyecto por este motivo.

La página /lab/ también se abrió desde esa copia con Vite. No necesita el adaptador API local, .htaccess, .env.local ni el README de esta computadora para usar fixtures/formulario simulado. En una clonación futura sí es necesario instalar las dependencias del lockfile con autorización propia de esa preparación; en esta revisión no se instaló nada.

## Navegador real: diagnóstico y evidencias

El kernel de node_repl/Computer Use murió **antes** de importar sky: `windows sandbox failed: helper_unknown_error: setup refresh had errors`. No era un fallo de la app ni inexistencia de navegador. Se encontraron Edge y Chrome ya instalados.

Se usó Edge `158.0.4370.45` headless, perfil temporal aislado, DevTools solo en 127.0.0.1 y WebSocket nativo de Node 20 con --experimental-websocket. Sin instalar Playwright, paquetes ni extensiones; sin usar perfiles/cookies personales. No se desactivó el sandbox de Chromium.

Resultado del laboratorio servido por Vite: **22 comprobaciones reales aprobadas**. [Datos](evidencia/cierre/navegador.json), [BFCache nativo](evidencia/cierre/bfcache-nativo.json).

- 360, 390, 768, 1024 y 1440 CSS px: tres secciones y formulario, sin overflow horizontal observado.
- Tab desde documento a selector, foco al reconstruir representación y al retirar sección; navegación por enlaces con Atrás/Adelante.
- Toggle off/on conserva formulario y foco del control; cambio de representación conserva estado; 20 ciclos reales de mount/update/destroy producen 20 submits, sin nodos huérfanos.
- Pagehide persisted ya no destruye el renderer. Se verificaron eventos simulados **y** navegación real a gracias/Atrás: BFCache nativo restauró el marcador de sesión y el dato ficticio, con pageshow persisted=true.
- Cero excepciones/consola de error y cero solicitudes externas en el recorrido del laboratorio. No se enviaron formularios comerciales.
- Se corrigió overflow potencial del digest largo en controles con overflow-wrap; las capturas finales lo incluyen.

Capturas: [360](evidencia/cierre/lab-360.png), [390](evidencia/cierre/lab-390.png), [768](evidencia/cierre/lab-768.png), [1024](evidencia/cierre/lab-1024.png), [1440](evidencia/cierre/lab-1440.png). Son del laboratorio ficticio, no de sitios propietarios. La emulación de viewport en Edge no equivale a Safari iOS, Chrome Android real ni certificación WCAG/lector de pantalla.

### Regresión comercial: resultados y límites

Se sirvió el baseline limpio en un puerto separado. Solo para comparar se alinearon allí el logo concurrente y variables públicas VITE; no se copiaron secretos ni se alteró el logo de trabajo. Se usó reduced motion, espera de fuentes/layout y normalización de barras en las capturas comparables.

- Los seis artefactos JS/CSS/HTML comerciales comparados son **idénticos por SHA-256** al baseline con entorno público alineado: [comparación](evidencia/cierre/build-comparacion.json).
- El wizard llega al paso 4 con el mismo desglose, total $1,200 MXN y anticipo $600 MXN, sin POST ni checkout.
- La comparación estricta final de landing tiene 4/5 imágenes idénticas. A 1440 px quedan **55 píxeles diferentes de 1,296,000**, sin aprobarlos automáticamente: [diferencia](evidencia/cierre/diferencia-1440.json), [resultado](evidencia/cierre/regresion-comercial.json). El script estricto devolvió exit 1; esa comprobación no se declara aprobada.
- Una ejecución anterior difería solo en 288 píxeles de la barra móvil (x356–359/y0–71), confirmado por análisis de bitmap y conservado; otra tuvo fuentes 403 por la junction antes de corregir el servidor temporal. También hubo variaciones de una captura entre ejecuciones; no se actualizan baselines masivamente para ocultarlas.

No hay cambios de lógica/bundles comerciales ni diferencias detectadas en el cálculo. Queda pendiente estabilizar o revisar humanamente la comparación pixel-perfect residual; no se afirma regresión visual exhaustiva aprobada de todo el sitio.

## Pruebas, fallos atendidos y aceptación

Suite actual: **56 aprobadas, 0 fallidas, 0 omitidas** (49 del baseline más 7 casos nuevos), [salida](evidencia/cierre/pruebas.txt). Build actual exit 0, [salida](evidencia/cierre/compilacion.txt). El subconjunto de 30 pruebas iniciales de núcleo también volvió a pasar tras la extracción de vistas.

Durante el trabajo se detectaron y corrigieron imports relativos del harness, dos sustituciones incompletas del refactor y un acceso a control DOM todavía no añadido al HTML. Esos intentos de navegador/unitarias fallaron antes de la corrección; no se presentan como ejecución exitosa. La comparación pixel-perfect conserva su fallo residual y limitación separados de la suite unitaria verde.

| Criterio de 01A | Cierre |
| --- | --- |
| A01 | yesi, baseline conocido; logo/cambios previos conservados; sin staging/commit/push nuevos |
| A02 | Schema cerrado endurecido y negativas de herencia; borrador/preview diferenciados |
| A03 | Siguen pasando digest, normalización, migración y conservación de original |
| A04 | Dependencias/ciclos/versiones y cobertura derivada verificadas; producción deshabilitada |
| A05 | Dos representaciones, mismos datos/servicio/estado y perfiles estructurales |
| A06 | DOM real/doble: desactivar retira secciones, escenas, navegación y recursos exclusivos |
| A07 | 20 ciclos en DOM real y doble, un submit por evento y limpieza; BFCache corregido |
| A08 | Entrada/CSS separados; mismo build comercial y laboratorio fuera de dist |
| A09 | Fixtures y capturas ficticias, cero llamadas externas desde lab; ninguna función productiva habilitada |
| A10 | 56 unitarias y build aprobados; npm test limpio requiere parche portable separado |
| A11 | Matriz real de tamaños/teclado/foco/historial disponible; pixel-perfect comercial residual y dispositivos/lector reales pendientes |
| A12 | Guía técnica ampliada por vistas; conformidad artística de Editorial sigue pendiente |

## Inventario y estado Git

Modificados: schema-validator.js, validation.js, plan.js, registries.json, renderer.js, runtime.css, lab/index.html/main.js/lab.css, test-support/experience-dom.js, tests/experience-core.test.js y experience-renderer.test.js. Nuevos: scene-coverage.js, section-views.js, helpers CDP/QA/research en test-support, este reporte y evidencia propia; informe 01B.1 en docs/fase-01b/.

package.json no fue editado por esta revisión: su adaptación local anterior se conserva y se propone como parche aislado. .gitignore, logo, vite.config.js, .htaccess, README raíz, scripts y docs/fase-00 previos no se mezclan con estas correcciones. No se cambian main, precios, pagos, cotizador ni portafolio.

No hay nuevo commit/staging/push ni despliegue. HEAD permanece cf55c18; el inventario final se entrega junto a este reporte. El logo conserva SHA-256 `6A1B17B94ED979226125276D0A5CE8F4047018186F4FEBE69103D0275D9CFCA5`.

## Reproducción de QA

Para núcleo: npm test en este entorno, o node --test sin glob en una copia con el script remoto histórico. Para laboratorio: npm run dev -- --host localhost --port 5173 --strictPort y abrir http://localhost:5173/lab/.

El harness test-support/browser-review.mjs requiere el Edge headless temporal de esta revisión y Node --experimental-websocket. No usa dependencias externas. Para repetir, lanzar el Edge instalado con --headless=new, --remote-debugging-port=0, --remote-debugging-address=127.0.0.1 y --user-data-dir apuntando a la carpeta temporal celebremos-review-browser-01b1; después ejecutar node --experimental-websocket test-support/browser-review.mjs. No utilizar un perfil personal. Los helpers de comparación asumen además baseline Vite en 5174 y publican evidencia local, no sitios.

QA manual adicional: probar las cinco anchuras, Tab/Shift+Tab, llenar nombre ficticio, alternar neutral/paneles, toggle RSVP y location, retirar y reconstruir sección con foco, navegar hashes y otra página/Atrás, consultar consola/red, cerrar/remontar renderer y revisar capturas comerciales. Falta repetir en motores/dispositivos físicos y resolver el residual visual sin aprobarlo por inferencia.

Verificación final: los 20 enlaces locales de ambos reportes resuelven; registro de investigación con nueve técnicas y ningún implementationId; schema conserva draft.2. El índice de Git está vacío y los cuatro paths preexistentes (.gitignore, package.json, logo y vite.config.js) conservan exactamente su diff de entrada. [Estado Git final](evidencia/cierre/estado-git.txt). Se cerraron el Edge aislado y el Vite temporal de referencia; el servidor de desarrollo del proyecto en 5173 se conserva.

## Consolidación autorizada posterior: residual de 1440 px

Se analizaron los 55 píxeles originales, con sus coordenadas y colores en [pixeles.json](evidencia/residual/pixeles.json). Se agruparon en seis regiones: cuatro del kicker superior, una de SPAN.word y una del texto inferior de la hero. Todas las métricas de rectángulo, font, letter-spacing y transform coincidieron entre baseline y resultado: [elementos.json](evidencia/residual/elementos.json).

Recortes ampliados x6 por vecino próximo, sin suavizado: [baseline región 1](evidencia/residual/region-1-baseline.png), [resultado](evidencia/residual/region-1-actual.png), [diferencia roja](evidencia/residual/region-1-difference.png). Las regiones 2–6 tienen los mismos tres archivos en esa carpeta. Las diferencias están en bordes rasterizados de glifos, sin cambio de geometría o contenido. El máximo delta de canal original fue 46: no se descartaron por un umbral arbitrario.

Se repitió en el perfil temporal con reduced motion, fuentes cargadas, barras normalizadas y flags de rasterización (--disable-lcd-text, --font-render-hinting=none, --force-color-profile=srgb). **La comparación repetida de 1440 px es idéntica**, sin cambiar CSS, HTML o JS comerciales. Se clasifica el residual como variación no funcional de rasterización/antialiasing entre capturas, sin atribuir un bug específico al compositor. En esa repetición aún fluctuó una captura de 390 px; el comparador global estricto conserva exit 1 y no se declara toda la matriz pixel-perfect universalmente estable. El cierre técnico se acepta con esta limitación, conforme a la autorización del usuario.

Se autorizaron tres commits selectivos: ajuste de test multiplataforma, cierre 01A e investigación 01B.1. La autorización no cubre publicar 01B.2. Los hashes se verificarán contra origin/yesi y se entregarán por separado.
