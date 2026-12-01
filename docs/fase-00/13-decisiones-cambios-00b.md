# Decisiones, cambios y entrega — fase 00B

Fecha: 2026-11-30, America/Mexico_City. Estado: propuesta para revisión. Fase 00B finaliza con documentación; ni 01A ni 01B se implementaron.

## Resumen ejecutivo

Se amplía el motor modular para admitir experiencias inmersivas y convencionales con una sola configuración. Se separan perfil versionado, navegación y preferencias temporales. La información queda accesible sin terminar una introducción. Se proponen controller/reducer y motivos de pausa, registros narrativos, audio opt-in, manifiestos audiovisuales y degradación progresiva. No cambian selección comercial ni autoridad de grants/precios.

CSS/WAAPI son baseline candidato del laboratorio; GSAP conserva condición de alternativa pendiente. No hay nuevas dependencias, assets binarios, servicios, plantillas definitivas, editor público ni despliegue. Los ejemplos y manifests planned son diseños documentales, no implementaciones cargadas por Vite.

## Cambios respecto al contrato original

| Aspecto | Fase 00 / draft.1 | 00B / draft.2 |
| --- | --- | --- |
| Configuración raíz | event/template/tokens/sections/modules/content/commercialSelection | Se conservan y se añaden assets y experience |
| Perfil/navegación | No formalizados | Perfiles versionados immersive/subtle/essential; navigation scenes/document separada |
| Apertura/escenas | Render de secciones | Registros de apertura/escena, refs por sectionId, presets/transition exactos |
| Preferencias | Contexto general de demo/producción | SessionState/EffectiveExperience fuera de configuración; reduced motion y directo prevalecen |
| Audio | No especificado | Consentimiento separado, muted inicial, volumen, SFX y fallo tolerable |
| Multimedia | assetId controlado | Manifest por versión, variantes/codecs, peso/dimensiones, derechos, preload y fallback |
| Compatibilidad | Manifest de plantilla genérico | Perfil/presets/dispositivo, matriz untested, reglas de degradación |
| Lifecycle | mount/update/dispose | Máquina de estados, motivos de pausa, tokens de interacción, generación y reconstrucción |
| Fase 01 | Núcleo técnico único | 01A modular + 01B laboratorio, autorizaciones independientes |

No es una migración silenciosa de un contrato estable: ambos son borradores aún sin runtime. El ejemplo draft.1 se archiva en evidencia; ejemplos activos usan draft.2. Migración futura propuesta a essential/document/silencio, preservando datos y sin inventar derechos. Los esquemas de módulos siguen con versión de implementación `0.1.0-proposal`; sus registros de propuesta y lista de contrato soportado se actualizan a draft.2. No se versiona un recurso real inexistente como si estuviera aprobado.

## Registro de aprobaciones pendientes

| ID | Decisión | Responsable sugerido / puerta |
| --- | --- | --- |
| D01 | Aprobar draft.2, semántica de escenas y migración conservadora | Desarrollo + producto antes de 01A |
| D02 | Aprobar matriz de perfiles/navigation y acceso directo permanente | Producto + creatividad + accesibilidad antes de 01B |
| D03 | Aprobar tokens/variantes/aperturas y compatibilidad de primera familia | Dirección creativa + desarrollo antes de integrar plantilla definitiva |
| D04 | Aprobar 01A y 01B como alcances separados | Usuario/dirección; no autorización inferida por esta entrega |
| D05 | Elegir CSS/WAAPI o justificar GSAP, licencia y presupuesto del bundle | Dirección técnica antes de instalar nueva dependencia |
| D06 | Aprobar budgets y equipos/medios de prueba | QA + desarrollo antes de aceptar 01B |
| D07 | Derechos/formatos/fallbacks y pipeline de recursos sintéticos | Creatividad + operación antes de servir assets |
| D08 | Confirmar tabla comercial de capacidades y fuentes de grants | Negocio antes de integrar contratación; precios conservados |
| D09 | Identidad, persistencia, retención y publicación | Operación/responsable de datos; fases posteriores |
| D10 | Commit de documentación | Solo si el usuario lo autoriza explícitamente; no se hizo commit/stage/push |

No hay aprobaciones implícitas de instalación, gasto, producción o cambios de pasarelas. La evaluación de licencia GSAP remite a sus términos; no determina por sí sola que un futuro editor tenga uso permitido.

## Inventario de cambios documentales

Modificados durante 00B:

- `README.md`: índice, resumen y puertas 01A/01B.
- `01-estado-tecnico.md`: corte/resultado 00B y preservación de cambios.
- `02-arquitectura.md`: nuevos dominios y vínculo con controller/motion/recursos.
- `03-contrato-configuracion.md`: draft.2, campos, límites, validación y migración.
- `04-registro-modulos.md`: separación de registros y política de interacción.
- `05-integracion.md`: perfiles sin impacto de precios y laboratorio aislado.
- `06-decisiones-alternativas.md`: ADR 013–020.
- `07-pruebas.md`: matriz de estados/audio/assets y pruebas de dispositivo.
- `08-roadmap-aceptacion.md`: división y criterios A01–A12 y B01–B16.
- `09-riesgos.md`: R23–R34.
- `configuracion-demo.propuesta.json`: ejemplo immersive draft.2.
- `modulo-registro.propuesta.json`: versión de registro y política de interacción.

Nuevos en 00B:

- `10-experiencias-inmersivas.md`: perfiles, responsabilidades, estado, preferencias, performance.
- `11-recursos-audiovisuales.md`: manifiesto, transparencia, fallback y audio.
- `12-evaluacion-tecnologica.md`: comparación y fuentes oficiales.
- `13-decisiones-cambios-00b.md`: este registro/entrega.
- `14-referencia-funcional.md`: evidencia estática, inferencias y limitaciones.
- `configuracion-subtle.propuesta.json`, `configuracion-essential.propuesta.json`.
- `experience-registry.propuesta.json`, `template-manifest.propuesta.json`, `asset-manifest-demo.propuesta.json`.
- `evidencia/00b/`: baseline Git, diff y hash del logo, ejemplo draft.1, salidas de test/build, resultados y verificación documental.

Todos los paths de esta lista son relativos a docs/fase-00/. El inventario original de HEAD y evidencia de fase 00 permanecen. Fuera de docs/ no se editó código/fuente de proyecto en 00B; ejecutar build regenera dist ignorado.

## Pruebas y limitaciones de la entrega

`npm test`: exit 0, 19 aprobadas, 0 fallidas, 0 omitidas. `npm run build`: exit 0, Vite 6.4.6, 17 módulos transformados. Entorno Node 20.20.0/npm 10.8.2. Evidencia nueva en [evidencia/00b/](evidencia/00b/). Se preserva el fallo histórico del glob de HEAD de fase 00; no se reescribe ni se presenta como nueva regresión.

Los JSON activos se comprueban por sintaxis, referencias, compatibilidades centrales y consistencia de ejemplos. No equivale a implementar el validador de 01A ni ejecutar el motor de 01B. Dimensiones/bytes de medios son objetivos planned; no hay mediciones ni codecs aprobados. Los presupuestos son criterios propuestos y no métricas alcanzadas.

La referencia se pudo inspeccionar por HTTP/fuente pública; el navegador automatizado falló al iniciar. No se probaron visualmente audio/animación ni dispositivos reales. No se copiaron recursos/datos de aquella invitación. Ver [14-referencia-funcional.md](14-referencia-funcional.md).

## Estado de Git y cierre

Rama yesi, HEAD `e58a45cec0271610ffcdb0ed38d7f094c511bffb`, sin commit nuevo. Al inicio había cambios en .gitignore, package.json, vite.config.js y public/assets/logo.svg, además de .htaccess, README.md, scripts/ y docs/ sin rastrear. Se conserva esa situación; docs/ contiene la ampliación. Evidencia de estado inicial/final y hash en evidencia/00b. No se restauró, sobrescribió ni aprobó el diseño del logo.

Pendiente: revisión de D01–D10 y autorización expresa de la subfase elegida. El trabajo se detiene al concluir 00B; ninguna prueba de concepto, dependencia, plantilla o publicación se inicia por esta propuesta.

Verificación documental final de 00B: 7 JSON activos parseados, 59 enlaces Markdown locales válidos y 247 aserciones documentales/referenciales aprobadas. Los tres perfiles mantienen contenido y selección comercial idénticos. El diff rastreado previo y SHA-256 del logo coinciden exactamente con el baseline de inicio; resultado y hash en evidencia/00b/verificacion-documental.txt. Estas comprobaciones no sustituyen schema completo ni pruebas de runtime/codec/dispositivo.
