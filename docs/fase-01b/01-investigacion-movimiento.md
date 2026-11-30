# Investigación de movimiento — fase 01B.1

Fecha: 2026-11-30, America/Mexico_City. Estado: investigación y propuestas; **01B.2 no implementada ni autorizada**. No se instaló GSAP ni otra dependencia. Editorial, Nocturna, Íntima y De autor continúan en exploración artística. Portrait Reveal y Depth of Field se estudian como técnicas, no como diseños aprobados.

## Método, evidencia y límites

Se utilizó Edge 158.0.4370.45 headless ya instalado, con perfil temporal independiente y DevTools local. Se observaron páginas públicas, DOM, estilos calculados, librerías globales, metadatos de timelines y solicitudes. Los helpers usan WebSocket nativo de Node y no importan paquetes de automatización. La revisión de 01A y sus pruebas está separada en [04-cierre-revision.md](../fase-01a/04-cierre-revision.md).

No se copiaron scripts propietarios, fotografías, videos, fuentes o identidad como recursos del proyecto. Las capturas de ERA se inspeccionaron únicamente en almacenamiento temporal fuera del repositorio; la evidencia guardada aquí contiene selectores/metadatos y mediciones, no cuerpos de scripts ni medios. No se enviaron formularios. La emulación móvil no representa Safari iOS ni un teléfono físico.

Referencias: [ERA Residence](https://www.era-residence.com/), [ficha complementaria en Webflow](https://webflow.com/made-in-webflow/website/era-residence), [invitación propia](https://template-invitacion-boda.zaahdev.com/). La ficha de Webflow es contexto de procedencia, no prueba de cada técnica ni permiso para reutilizar recursos.

## Resultados observados, comprobados e hipótesis

### Observación visual y de ejecución

En escritorio se observó una introducción tipográfica sobre fondo oscuro, seguida por composición fotográfica de gran escala; hay elementos superpuestos y contenido que cambia al desplazarse. Se inspeccionaron el inicio y un estado a scrollY=5500. El wheel inicial no avanzó scrollY en la muestra; el desplazamiento programático posterior sí. No se concluye que todo el sitio use captura de rueda ni que esa respuesta sea un fallo.

El DOM presenta contenedor de transición, wrappers de recorte, caracteres separados, capas de imagen/ornamentos y videos. A 390 px emulados el ancho del documento fue 390, sin overflow horizontal en esa muestra. No se recorrió toda interacción ni se certificó accesibilidad o rendimiento de campo.

### Tecnología verificada

En ERA se comprobaron globals GSAP, ScrollTrigger, SplitText y Observer **3.15.1**, además de Lenis, Barba y Lottie presentes. Se observaron ScrollTriggers con scrub y targets de fondos/ornamentos; timelines tenían propiedades de desplazamiento, escala, opacidad y clipPath. Observer estaba presente, pero getAll devolvió 0 en la muestra: **no se demuestra su uso como controlador**.

No se verificó una implementación WebGL, un algoritmo de profundidad óptica o un ciclo completo de cancelación del autor. La presencia de una librería no prueba qué efecto construye. [Estructura](evidencia/era-estructura.json), [inspección](evidencia/era-observacion.json), [movimiento](evidencia/era-movimiento.json), [móvil](evidencia/era-mobile.json).

### Hipótesis de implementación para Celebremos

Revelaciones simples pueden componerse con overflow/clip y transform; escala y traslación de varias capas pueden sugerir cámara/profundidad sin una escena 3D real. La coordinación por scroll es candidata a ScrollTrigger, pero no es imprescindible para tres escenas con botones. Depth of Field mediante blur es una hipótesis para nuestro laboratorio, **no un efecto confirmado de ERA**. Tampoco se atribuye Portrait Reveal al referente inmobiliario.

## Análisis por tema solicitado

| Tema | Evidencia disponible | Interpretación o trabajo pendiente |
| --- | --- | --- |
| Tipografía por líneas/máscaras | DOM con split-word/split-char; SplitText verificado | No todas las revelaciones son necesariamente por líneas. Probar nuestra división responsive y semántica con recursos originales |
| Revelación fotográfica | Composición visual observada; clipPath y escala en timelines | Propiedad comprobada, sin copiar curvas, tiempos o composiciones del autor |
| Capas/profundidad | Fondos, imágenes y ornamentos separados con transforms | Sugiere profundidad perceptual; no demuestra geometría 3D o mapa de profundidad |
| Parallax | ScrollTriggers scrub y yPercent en fondos/ornamentos | Uso de desplazamiento vinculado a scroll comprobado en targets muestreados |
| Cámara simulada | Escala/traslación y fotocomposición | Técnica candidata; no una cámara WebGL confirmada |
| Multimedia | Ocho nodos video en la muestra; muted y paused en la consulta inicial | No demuestra codecs alfa, reproducción continua ni coste total de todas las rutas |
| Continuidad entre escenas | Contenedor de transición, secciones y Barba presente | No se verificaron todas las transiciones entre páginas ni su limpieza |
| Desplazamiento | Scrub presente; wheel y scroll programático diferenciados | Debe estudiarse con teclado/táctil reales; no inferir política de captura de entrada |
| Timelines/cancelación | GSAP globalTimeline y propiedades inspeccionadas | Cancelación del autor no certificada. Nuestra implementación debe tener ownership y dispose verificables |
| Móvil/escritorio | Dos viewports y layouts consultados | Los conteos de triggers variaron entre muestras/fases; no compararlos como benchmark ni prueba de fuga |
| Rendimiento | Bytes de transferencia de cuatro scripts registrados | No hay Lighthouse, CPU throttle, LCP/INP de campo ni benchmark fiable del sitio completo |
| Librerías | URLs y globals concordantes | Versiones runtime verificadas solo donde se consultó version; no extraer decisiones de arquitectura del catálogo Webflow |

Selectores como .transition-container, .split-char y clases de targets en evidencia son identificadores de investigación. No se incorporan a nuestros adaptadores.

## Referencia funcional propia

En el navegador se verificaron 14 secciones, controles de anterior/siguiente/índice/música y sello de apertura. Se accionó el sello identificado por su etiqueta; el reproductor pasó a visible y la pausa cambió la etiqueta a «Reanudar recorrido». La muestra aún reportaba la sección sobre activa: no se afirma que se completó todo el recorrido. No se enviaron formularios ni se leyeron datos de clientes para la investigación. [Evidencia](evidencia/referencia-invitacion.json).

Su papel es validar necesidades de apertura, pausa y acceso a módulos, no justificar copiar su controlador acoplado al DOM o sus estilos.

## Comparación tecnológica y criterio de selección

| Tecnología | Capacidades y complejidad | Peso/rendimiento | Compatibilidad y accesibilidad | Lifecycle/licencia y decisión propuesta |
| --- | --- | --- | --- | --- |
| CSS 3D | Perspectiva y planos transformados; sencillo en pocas capas | Sin runtime JS; capas grandes pueden consumir GPU/memoria | Degradar a 2D; DOM conserva información; evitar mareo | Quitar clases/estilos propios; API web, derechos de recursos aparte. Apertura/cámara simple candidata |
| clip-path y máscaras CSS | Recorte geométrico/gradiente; suficiente para reveals simples | Sin librería; pintura/composición depende de efecto/navegador | Feature detection y foto completa como fallback; nunca recortar el único texto accesible | Cancelar WAAPI o restituir estilos. Candidatas base para Portrait/Image Mask |
| SVG | Máscara/vector con geometría controlada | Bajo si simple, filtros/path complejos cuestan | ViewBox y tamaños adaptables; semántica/alt aparte | Recursos propios saneados; no SVG arbitrario. Candidato para ornamentación/apertura |
| WAAPI | play/pause/cancel y secuencias cortas sobre DOM | Sin descarga de librería; coordinación temporal/scroll requiere código propio | Probar motores; reduced motion y control manual explícitos | Handles por escena; manejar cancelación/promesas y restituir estado. Baseline recomendado para la primera prueba |
| GSAP Timeline | Composición, labels y coordinación de muchos elementos | Core adicional, carga diferida; transforma DOM pero no evita efectos caros | Hay que diseñar foco/motion reducido; no lo resuelve automáticamente | Matar/revertir solo lo propio. Justificable si coordinación supera con claridad la alternativa nativa |
| ScrollTrigger | Scroll, scrub, pin y refresh responsive | Plugin y medición de layout; no usar pin para todo | Scroll natural, teclado y directo siguen disponibles | kill de instancias propias; no killAll indiscriminado. Candidato si se aprueba un recorrido ligado al scroll |
| Observer | Normaliza gestos/rueda/touch | Coste de entrada más complejidad de arbitraje | Capturar rueda puede atrapar scroll/formularios; no es accesibilidad automática | disable/kill al salir; excluir controles. No requerido para 01B.2 mínimo |
| SplitText | Segmentación y resegmentación tras fuentes/resize | Añade plugin y nodos; dividir solo lo necesario | Su aria automático tiene límites con enlaces anidados; probar lectores y reflow | revert limpia estructura propia; candidato si dividir líneas robustamente lo justifica |
| Canvas/WebGL | Partículas o planos/escena compleja cuando DOM no basta | Bucle, texturas/decoders y GPU; sobrecoste alto de pipeline | Fallback estático y DOM accesible; context loss; móviles reales imprescindibles | Liberar RAF/contextos/texturas. No justificado para el mínimo actual; Three no se instala |
| Audiovisual alfa | Decoraciones pre-renderizadas complejas | Bytes, decodificación y variantes; no reemplaza contenido dinámico | VP9 alfa y HEVC alfa no son universales; poster/MP4 opaco diseñado | Pausar/cancelar carga al salir. Derechos y pipeline por separado; sin assets terceros |

Referencias técnicas: [CSS transform-style](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style), [clip-path](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path), [mask-image](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mask-image), [WAAPI](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API), [Observer](https://gsap.com/docs/v3/Plugins/Observer/), [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/), [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [HEVC alfa de Apple](https://developer.apple.com/videos/play/wwdc2019/506/).

Las APIs consultadas aportan capacidad, no presupuesto ni conformidad garantizados. SplitText documenta resegmentación/mascarado y limitaciones semánticas; ScrollTrigger diferencia disable/kill. Adoptar cualquiera requiere probar limpieza, contenido y foco propios, no asumirlos a partir de su documentación.

### Peso observado y licencia

En una visita sin throttle y con caché desactivada, Network.loadingFinished registró: core 26,536 bytes, ScrollTrigger 16,980, SplitText 3,949 y CustomEase 4,010; suma **51,475 bytes transferidos**. Son mediciones de esas respuestas CDN en ese navegador, no tamaño npm, garantía gzip ni bundle de nuestro futuro servicio. Observer no tuvo script separado medido; no asignarle coste cero por estar disponible en otro paquete.

El uso comercial de GSAP se describe en su [licencia oficial](https://gsap.com/community/standard-license/), con restricciones para determinados constructores visuales que compitan con Webflow. Nuestro futuro servicio personalizable requiere revisar su alcance concreto: presets registrados y un editor de timelines no son automáticamente la misma modalidad. No se concluye aquí que el futuro servicio esté permitido o prohibido; no se instala ni se adopta GSAP mediante este informe. Licencia del motor y derechos de imágenes/música/fuentes son decisiones distintas.

**Propuesta de elección:** CSS/WAAPI para revelación, apertura simple y transiciones cortas; investigar una prueba equivalente con GSAP Timeline si mejora coordinación y cancelación de forma medible. ScrollTrigger solo si se aprueba scroll como entrada del recorrido; SplitText si los textos multilinea dinámicos lo exigen; Observer queda opcional y requiere justificar captura de gestos. Canvas/WebGL y video alfa no son dependencias del primer laboratorio.

## Biblioteca de técnicas: propuesta, no runtime

Ver [registro-tecnicas.propuesta.json](registro-tecnicas.propuesta.json). Cada entrada tiene ID/version de investigación, roles DOM, capas, tecnologías candidatas, parámetros acotados, responsive, lifecycle, fallback, assets/coste y vínculo con draft.2. implementationId=null y status=research. No se importa desde shared/experience ni desde el laboratorio.

| Técnica / ID | Objetivo, DOM y capas | Parámetros propuestos y candidato | Responsive, limpieza, fallback y coste |
| --- | --- | --- | --- |
| Portrait Reveal / portrait-reveal | Revelar retrato original con frame/imagen/capa de máscara; no retratos del referente | Preset de origen, amplitud/escala/duración acotadas; CSS clip-path+WAAPI | Móvil reduce escala; cancelar y mostrar retrato completo al omitir/reduce; una imagen propia, coste medio |
| Depth of Field / depth-of-field | Separar frente/fondo sobre foco semántico; 2–3 capas | Blur máximo, distancia y amplitud en presets; CSS filter/transform+WAAPI | Desactivar blur móvil si excede coste; retirar filtros/capas; reduced estático nítido; coste alto por superficie pintada |
| Typography Reveal / typography-reveal | Revelar líneas sin perder texto accesible; wrapper/segmentos de presentación | Modo líneas/palabras y preset de stagger; CSS/WAAPI, SplitText candidato | Recalcular tras fuente/resize; revert segmentos; texto íntegro al reducir; coste bajo-medio de nodos |
| Image Mask / image-mask | Descubrir imagen por recorte; frame/imagen | Forma registrada inset/circle y amplitud; CSS mask/clip, SVG si se justifica | Aspect ratios adaptables; cancelar/restaurar imagen completa; imagen propia, coste medio |
| Multilayer Parallax / multilayer-parallax | Profundidad por desplazamientos relativos; plano accesible y decoraciones separadas | Capas 1–3 y desplazamiento máximo; CSS/WAAPI, ScrollTrigger candidato | Recortar amplitud móvil, pausa offscreen; no listeners al desactivar; composición estática; coste medio |
| Simulated Camera Motion / simulated-camera-motion | Zoom/pan de composición original; stage y planos | Zoom/pan máximos y trayectoria registrada; transform/WAAPI/GSAP | Recalcular bounds sin mover formularios; cancel devuelve pose legible; ninguna cámara 3D necesaria; coste medio |
| Scene Transition / scene-transition | Continuidad entre targets semánticos | Preset none/crossfade y dirección; WAAPI/Timeline | Directo inmediato, foco y datos conservados; cancelar ambas escenas sin callbacks viejos; coste medio si superpone dos capas |
| Environmental Motion / environmental-motion | Ornamentación no esencial; capa aria-hidden | Densidad, amplitud y frecuencia acotadas; CSS/WAAPI; Canvas solo si se mide mejor | Suspender fuera de vista; off en reduced motion; assets propios o vector; coste de bucle/batería controlado |
| Interactive Opening / interactive-opening | Sobre sencillo omitible; trigger accesible, frame y contenido directo | Variante y preset de apertura, no código; CSS 3D/WAAPI | Teclado y acceso directo desde inicio, cancelación atómica; reduced sin apertura; no autoriza música ni bloquea contenido |

En todas: desactivar sección cancela trabajo, libera observers/listeners/timers y deja de solicitar sus recursos exclusivos. Ninguna técnica posee permisos, precios, envío de formularios o identidad del evento. El estado funcional permanece en el módulo, fuera de su apariencia.

### Relación con draft.2 y posibles extensiones

Una escena sigue asociada a un sectionId, pero puede tener múltiples momentos, capas, poses y timelines **internos al adaptador registrado**. El núcleo no exige una sección nueva por beat. getSectionRoot es target semántico, no selector arbitrario del cliente. resolveSceneCoverage evita que se pierdan módulos al reconstruir el recorrido.

Para un mínimo 01B.2 se puede conservar draft.2: motionPreset/transitions/opening refs eligen composiciones de técnicas escritas en código propio. Los parámetros del registro de investigación son candidatos de diseño, **no campos nuevos admitidos en ExperienceConfig**. Si se desea permitir al cliente editar técnicas por escena, momentos o parámetros libres, se presentará antes un nuevo schema/versionado/migración para aprobación. Tampoco se añadirá una bandera de sección informativa individual sin esa revisión.

## Alcance propuesto de 01B.2 — presentar, no implementar

1. Usar configs, validación, cobertura y renderer de 01A en una ruta técnica separada; conservar sitio comercial fuera de la experiencia.
2. Adaptador de movimiento con handles y controller único con phase/pauseReasons/runGeneration, sin asumir nueve clases.
3. Apertura original sencilla omitible y tres escenas ficticias: bienvenida, información y formulario simulado; dos técnicas pequeñas como máximo para validar arquitectura antes de ampliar biblioteca.
4. Navegación manual, finalizar/repetir, directo en cualquier estado, auto solo por inicio explícito si se aprueba ese subalcance, y pausa por interacción/visibilidad/usuario sin cancelar otros motivos.
5. Reduced motion dinámico, foco/teclado, preservación de estado al cambiar apariencia y reconstrucción con escenas activadas/desactivadas; ningún envío real.
6. Audio opt-in con recurso sintético propio, silencio inicial y tratamiento de play bloqueado; assets aprobados, sin depender de codecs alfa para acceder al contenido.
7. Reconstrucción y 20 ciclos con contadores, cero handlers/RAF/timers/animaciones huérfanos. Medir costos y comparar opción nativa/GSAP solo si se autoriza la dependencia.
8. Viewports y dispositivos reales, captura en hitos deterministas, budgets y revisión de accesibilidad/lector. Sin copiar ERA ni integrar HTML artístico de Editorial.

Criterios de salida propuestos: información siempre accesible, ninguna escena/control huérfano, interacción nunca interrumpida por auto, cero callbacks de generaciones destruidas, fallback estático ante recurso/motion fallido, evidencia responsive y limpieza, unidad/build/comercial sin regresión no revisada. El residual pixel-perfect comercial del cierre 01A debe resolverse/revisarse antes de declarar regresión visual totalmente aprobada.

## Decisiones pendientes y límites

- Autorizar alcance de 01B.2 y, por separado, cualquier dependencia nueva; decidir si el mínimo incluye scroll o solo botones.
- Revisar licencia aplicable a servicio/editor antes de instalar GSAP; no se solicita aprobar una librería por su presencia en ERA.
- Aprobar assets sintéticos/medios y presupuesto de carga; decidir métricas/equipos de aceptación.
- Dirección artística conserva su proceso: investigar no aprueba Nocturna, Íntima, De autor, Portrait Reveal ni un prototipo.
- Faltan perfiles de CPU/GPU/memoria, throttle, lectores y móviles físicos; no hay promesa de rendimiento o accesibilidad del referente.
- No se verificó cancelación interna, calidad del código del autor ni todos los flujos de navegación. Los wrappers observados son evidencia, no una receta para duplicar su implementación.

Inventario de esta investigación: este reporte, registro JSON de propuesta, metadatos bajo evidencia y helpers de inspección locales en test-support. Sin npm install, nueva dependencia, código cinematográfico, deploy, staging o commit. Se detiene aquí para revisión y autorización de la siguiente subfase.
