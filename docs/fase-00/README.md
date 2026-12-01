# Fase 00 + 00B: arquitectura modular y experiencias

Fecha de corte: 2026-11-30, America/Mexico_City. **Propuesta para revisión; 01A y 01B no autorizadas ni iniciadas.**

La ampliación 00B permite diseñar experiencias immersive, subtle y essential desde un contrato común, separando perfil, navegación y preferencias del invitado. Información directa siempre accesible; configuración visual, selección comercial y capacidades autorizadas permanecen independientes.

**Reporte de entrega e inventario:** [13-decisiones-cambios-00b.md](13-decisiones-cambios-00b.md). **Arquitectura narrativa:** [10-experiencias-inmersivas.md](10-experiencias-inmersivas.md).

## Documentación

| Documento | Contenido |
| --- | --- |
| [01-estado-tecnico.md](01-estado-tecnico.md) | Auditoría original, Git, pruebas y corte 00B |
| [02-arquitectura.md](02-arquitectura.md) | Dominios y aislamiento respecto al sitio comercial |
| [03-contrato-configuracion.md](03-contrato-configuracion.md) | ExperienceConfig draft.2 y migración propuesta |
| [04-registro-modulos.md](04-registro-modulos.md) | Módulos, capacidades y notificaciones de interacción |
| [05-integracion.md](05-integracion.md) | Integración comercial futura, precios y APIs actuales |
| [06-decisiones-alternativas.md](06-decisiones-alternativas.md) | ADR y opciones de persistencia |
| [07-pruebas.md](07-pruebas.md) | Estrategia de pruebas modular/narrativa |
| [08-roadmap-aceptacion.md](08-roadmap-aceptacion.md) | Criterios 01A y 01B y puertas de autorización |
| [09-riesgos.md](09-riesgos.md) | Riesgos preexistentes y nuevos R23–R34 |
| [10-experiencias-inmersivas.md](10-experiencias-inmersivas.md) | Perfiles, componentes, estados, pausas y presupuestos |
| [11-recursos-audiovisuales.md](11-recursos-audiovisuales.md) | Manifest, variantes alfa, derechos, carga y audio |
| [12-evaluacion-tecnologica.md](12-evaluacion-tecnologica.md) | CSS/WAAPI, GSAP, SVG, Canvas, Lottie/Rive, video, WebGL y audio |
| [13-decisiones-cambios-00b.md](13-decisiones-cambios-00b.md) | Cambios de contrato, inventario y aprobaciones pendientes |
| [14-referencia-funcional.md](14-referencia-funcional.md) | Análisis estático del referente y límites de observación |

## Ejemplos de contrato y registros

| JSON de propuesta | Uso |
| --- | --- |
| [configuracion-demo.propuesta.json](configuracion-demo.propuesta.json) | Immersive: apertura, tres escenas y formulario simulado |
| [configuracion-subtle.propuesta.json](configuracion-subtle.propuesta.json) | Mismo contenido y selección comercial, navegación convencional |
| [configuracion-essential.propuesta.json](configuracion-essential.propuesta.json) | Acceso directo y movimiento mínimo |
| [modulo-registro.propuesta.json](modulo-registro.propuesta.json) | Entrada funcional y política de interacción |
| [experience-registry.propuesta.json](experience-registry.propuesta.json) | Perfiles, aperturas, escenas, presets, transiciones y reglas |
| [template-manifest.propuesta.json](template-manifest.propuesta.json) | Compatibilidad de una familia provisional |
| [asset-manifest-demo.propuesta.json](asset-manifest-demo.propuesta.json) | Metadatos audiovisuales objetivo, sin binarios disponibles |

Todos son ficticios/planned; JSON válido no implica motor implementado, derechos concedidos ni publicación autorizada. Referencia anterior conservada en [configuración draft.1](evidencia/00b/configuracion-original-draft1.json).

## Resultado y límites

Rama `yesi`, HEAD `e58a45cec0271610ffcdb0ed38d7f094c511bffb`, sin commit nuevo. Cambios locales previos preservados, incluido logo. En 00B solo se escribe bajo docs/; no se modifica landing, precios, pagos, main, dependencias o infraestructura.

**19 pruebas aprobadas, 0 fallidas; compilación aprobada**, con evidencia separada [00B](evidencia/00b/). El fallo original del patrón de tests en Windows sigue documentado en la [auditoría original](01-estado-tecnico.md). Ejemplos/referencias documentales verificados; no son pruebas del futuro runtime.

La referencia propia respondió por HTTP y se inspeccionó su fuente pública. No fue posible iniciar el navegador automatizado; no se certifica comportamiento visual, audio o dispositivos. No se copiaron datos ni recursos del evento. No se ejecutaron pruebas de responsive/a11y/performance del futuro motor, ni llamadas a pagos/correo.

Pendiente aprobar contrato, perfiles/controles, alcance 01A/01B, presupuestos, recursos y eventual dependencia. GSAP es candidato. Commit de documentación solo con autorización específica. **Detener aquí y esperar revisión antes de implementar.**
