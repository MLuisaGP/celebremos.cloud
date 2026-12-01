# Evaluación tecnológica — 00B

Consulta de fuentes primarias: 2026-11-30. Evaluación de diseño, sin instalaciones, benchmarks ni dependencias aprobadas. «Peso» indica tendencia/coste que debe medirse con la versión elegida; no se atribuyen cifras comprimidas a paquetes que no se han construido.

| Tecnología | Licencia / coste de dependencia | Peso y mantenimiento | Compatibilidad/rendimiento y accesibilidad | Propuesta |
| --- | --- | --- | --- | --- |
| CSS/transitions/CSS 3D | APIs del navegador, sin paquete de runtime | Bajo para efectos pequeños; secuencias largas con delays son difíciles de coordinar | Transform/opacity suelen ser adecuados; 3D/filtros grandes pueden consumir GPU. DOM conserva semántica; hay que controlar foco y reduced motion | Base para 01B, apertura simple y estilos; limitar 3D |
| SVG | Estándar, derechos del asset aparte | Vector ligero si es simple; filtros/path complejos aumentan coste | Escalable, texto/alternativa accesible; no confiar en SVG arbitrario del usuario | Ilustración y trazos controlados con fallback estático |
| Web Animations API | API nativa, sin licencia de librería adicional | Sin descarga de runtime; requiere adaptador para cancelación y coordinación | Control play/pause/cancel sobre DOM; probar versión mínima en matriz. Conserva controles HTML | Candidato base para el laboratorio junto a CSS |
| GSAP Timeline | Licencia Standard No Charge, no MIT | Añade core/plugins; medir solo imports necesarios. Buen control de secuencias y cleanup si se usa correctamente | DOM/SVG, composiciones complejas, matchMedia; no resuelve accesibilidad por sí solo | Candidato opcional sujeto a aprobación y revisión de uso en futuro editor |
| GSAP ScrollTrigger | Misma licencia de GSAP | Plugin adicional y coste de medición/refresh; interacción entre scroll y timeline requiere pruebas | Útil para avance ligado a scroll; pin/scrub pueden interferir teclado/scroll móvil | No necesario para primera prueba con escenas y controles; evaluar aparte |
| Canvas 2D | API nativa; licencia de bibliotecas extra si se añaden | Puede evitar mucho DOM para partículas; bucle, DPR y memoria deben controlarse | No aporta semántica a dibujos; datos/controles esenciales permanecen en DOM, decoraciones aria-hidden | Decoración opcional diferida, no baseline de acceso |
| Lottie (lottie-web) | Runtime MIT; licencia del diseño/animación es separada | Runtime + JSON + imágenes/fuentes; muchos shapes/filtros pueden ser pesados | SVG/canvas según renderer; requiere pausa, descripción y poster; evaluar exportación real | Solo si creatividad entrega composición que lo justifique |
| Rive | Runtime rive-wasm MIT; editor/servicios tienen condiciones independientes | WASM/runtime + .riv; state machines útiles pero agregan pipeline y mantenimiento | Recursos y estados deben versionarse; semántica/teclado requieren HTML complementario | Alternativa especial, no instalar para 01A |
| Video alfa | Sin librería JS obligatoria; derechos de contenido y codecs deben verificarse para distribución | Bytes/decodificación altos; dos codificaciones más fallback y QA | VP9 alfa/HEVC alfa no son intercambiables ni universales; no meter texto dinámico en frames | Mejora progresiva; poster y modo directo obligatorios |
| WebGL/Three.js | WebGL nativo; Three.js MIT | Motor/modelos/texturas/shaders, GPU y ciclo de vida más caros | Context loss, móviles y energía; canvas no sustituye DOM accesible | Solo casos especiales con justificación medible y aprobación |
| HTML Audio | API nativa; derechos de la pista aparte | Sencillo para una pista, carga diferida | Bloqueos de autoplay y controles de sistema; no todos admiten igual volumen programático | Base para pista opcional en 01B |
| Web Audio | API nativa; licencias de librerías/sonidos aparte | Más control, pero buffers/nodos y memoria requieren limpieza | Mixing/gain/sfx; AudioContext puede estar suspendido; no implica permiso para emitir sonido | Introducir solo si HTML Audio no cubre requisitos aprobados |

Referencias: [WAAPI](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API), [Canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API), [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API), [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API), [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [licencia Lottie](https://raw.githubusercontent.com/airbnb/lottie-web/master/LICENSE.md), [licencia runtime Rive](https://github.com/rive-app/rive-wasm/blob/master/LICENSE), [licencia Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE).

## GSAP: decisión deliberadamente pendiente

La licencia oficial permite usos comerciales sin cargo, pero contiene restricciones para herramientas visuales de animación que compitan con las capacidades de Webflow. Un futuro configurador debe evaluarse con su alcance concreto; no se concluye aquí si esa restricción aplica. Elegir presets registrados y construir un editor libre de timelines son productos distintos, pero esa distinción no sustituye revisar los términos. GSAP sigue siendo candidato, no dependencia aprobada. Fuente: [licencia oficial GSAP](https://gsap.com/community/standard-license/).

No copiar el bundle de referencia como sustituto de instalación/versionado/licencias. La presencia de GSAP en el proyecto anterior no obliga a usarlo en Celebremos.cloud. Tampoco se propone eliminarlo de aquel proyecto.

## Prueba comparativa futura, no ejecutada

01B debería empezar con CSS/WAAPI y tres escenas semánticas, midiendo cumplimiento de pausa, cancelación y presupuestos. Solo si falta una capacidad clara, proponer una variante de la misma prueba con GSAP Timeline, bajo autorización de dependencia, y comparar bytes gzip/brotli, trabajo por frame, claridad del código, cancelación, soporte móvil y accesibilidad. No comparar demos de complejidad distinta ni cargar dos motores simultáneamente en producción.

ScrollTrigger, Canvas, Lottie, Rive y WebGL quedan fuera del mínimo de 01B; su evaluación no autoriza incorporarlos. La selección final no se basa en un efecto aislado: debe pasar fallback, navegación, seguridad y limpieza de recursos.
