# Referencia funcional: alcance de la observación — 00B

Referencia indicada por el usuario como proyecto propio: https://template-invitacion-boda.zaahdev.com/. Inspección 2026-11-30. No se copiaron implementación, datos del evento, nombres, fotos, música ni binarios al repositorio.

## Métodos y límites

El acceso con herramienta web devolvió error para la URL inicial. La petición HTTP directa en PowerShell sí devolvió 200: HTML de aproximadamente 45 kB y bundle público `/assets/js/app.js` de aproximadamente 322 kB, sin asumir que esos números sean transferencia comprimida o payload total. Se inspeccionaron etiquetas, controles y fragmentos del controlador público sin ejecutar el bundle.

Dos intentos de abrir navegador automatizado fallaron al iniciar su kernel/sandbox (`helper_unknown_error: setup refresh had errors`). Por tanto **no se verificaron visualmente transiciones, audio, interacción efectiva, responsive, accesibilidad ni rendimiento**. No se enviaron formularios, no se leyó libro de firmas y no se llamaron APIs de invitados. El código fuente de desarrollo/source maps de esta referencia no fue proporcionado; el bundle minificado no permite certificar la arquitectura completa.

Se encontró un proyecto local vecino con propósito distinto (experiencia de recuerdos durante el evento); no se identificó como fuente de esta referencia y no se utilizó su contenido de clientes ni configuración privada. No se hace inventario de sistemas externos por inferencia de nombres de carpetas.

## Observaciones verificadas en fuente pública

| Evidencia estática | Lo que permite afirmar | Lo que no acredita |
| --- | --- | --- |
| 14 `<section class="scene ...">` | Hay estructura por secciones: apertura, contenido y cierre; algunas tienen `data-hold`, otras `data-wait` | Que todas se rendericen o sean navegables correctamente en cada dispositivo |
| Controles prev/next/toggle/menu/music y restart | El HTML declara navegación anterior/siguiente, pausa, índice, música y repetición con etiquetas ARIA | Que estados accesibles/foco funcionen en ejecución |
| Controlador consulta `.scene`, `.player`, `.index`, `.portal` | Está acoplado a una estructura y clases concretas del documento | Que su contrato sea portable a otras plantillas sin adaptadores |
| Métodos open/go/enter/startHold/stopHold/setPlaying/restart | El bundle contiene coordinación de apertura, escena activa, tiempos y repetición | Corrección ante carreras, cambios de configuración o múltiples instancias |
| `focusin` en inputs/textarea/select llama toma de control; data-wait en módulos | Existe código orientado a suspender avance al interactuar | Que todas las galerías, firmas y controles actuales/futuros queden cubiertos |
| `visibilitychange` pausa/reanuda hold y música | Hay lógica de suspensión de pestaña | Que preserve motivos simultáneos como pausa manual y formulario |
| Consulta prefers-reduced-motion y ruta `calm`/showAll | Existe alternativa de presentación reducida inicial | Reacción dinámica a cambios de preferencia o accesibilidad validada |
| Avisos de licencia dentro del bundle | Se identifica GSAP 3.15.1 y plugins CSS/DrawSVG/ScrollTo/SplitText; también código de mapa y firma | Dependencias de desarrollo completas, licencia de recursos audiovisuales o autorización para reutilizar datos |
| Controlador de recorrido de unas 9.8k posiciones de texto minificado | Una misma unidad coordina varias responsabilidades narrativas | Métrica de calidad o tamaño real de módulos originales |

## Inferencias de diseño, explícitamente no comprobadas

El proyecto parece combinar una secuencia de escenas con scroll interno y un reproductor de recorrido, usando timelines y estados locales. Es razonable tomar como requisitos la apertura omitible, navegación manual, pausa por interacción y presentación directa; no es razonable copiar su clase principal como motor reusable sin separar contratos y ciclo de vida.

La consulta de reduced motion encontrada parece hacerse al arranque: no se comprobó un listener dinámico para esa preferencia en toda la aplicación. No se encontró contrato versionado equivalente al propuesto en el tramo inspeccionado; esto no demuestra que no exista en el backend/fuente original.

## Traducción a arquitectura propuesta

Conservar las capacidades del referente como objetivos, cambiando acoplamientos: escena refiere a sección por ID; módulos independientes notifican begin/end interaction; controller único posee reloj y razones de pausa; diseño aporta presets y adaptadores, no servicios; assets y derechos se registran por versión; información directa es una salida permanente. Estos son diseños nuevos, no una afirmación de cómo está implementada la referencia.

Pendiente para una revisión posterior autorizada: navegador disponible y matriz móvil real, trazas de red sin datos privados, fuente de desarrollo si el usuario decide facilitarla y pruebas de ciclo de vida. La limitación de navegador no bloquea la entrega documental, pero impide afirmar equivalencia funcional o visual.
