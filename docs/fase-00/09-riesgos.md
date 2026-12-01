# Registro de riesgos

Prioridad expresa impacto en la evolución; no todos son fallos explotados ni impiden el trabajo comercial actual. No se cambian comportamientos en fase 00.

| ID / prioridad | Evidencia y riesgo | Tratamiento propuesto / momento |
| --- | --- | --- |
| R01 Alta | No hay registro persistente de solicitudes/proyectos/grants; imposible recuperación fiable o autorización comercial | Repositorios, identidad y snapshots antes de funciones reales |
| R02 Alta | Webhook actual solo verifica firma; no registra pago ni verifica alcance/importe con proyecto | Flujo idempotente y verificación de proveedor en fase posterior aprobada; no conceder permisos ahora |
| R03 Alta | `gracias.html` anuncia confirmación sin consulta autoritativa y query puede manipularse | No usar retorno como pago; revisar UX en fase específica de integración |
| R04 Alta | Texto comercial promete módulos no implementados en este repo | Confirmar sistemas externos/alcance con negocio; registro planned hasta evidencia de funcionamiento |
| R05 Alta | Estilos globales y listeners de main pueden contaminar runtime y viceversa | Entrada separada, raíz y prefijos, módulos sin dependencia de diseño |
| R06 Alta | Datos de invitados/clientes en demos o bundles públicos | Fixtures ficticias independientes; proyección pública mínima, revisión de assets y permisos antes de demos |
| R07 Alta | Catálogo y preview duplican cálculo; éxito muestra preview local en vez de resultado servidor | Congelar regresiones de importes; bridge autoritativo, futura revisión específica del resumen |
| R08 Media | ETAG/revisión, estado y selección comercial pueden divergir entre edición/cotización | Snapshot inmutable, digest y concurrencia optimista |
| R09 Media | Planned frente a comprado puede confundirse con permiso | Grants separados y verificación en API; bloquear publicación de módulos no verified |
| R10 Media | Map de rate limit es por instancia y IP depende de cabeceras | Evaluar limitador compartido y proxy confiable al ampliar APIs |
| R11 Media | CSP de producción no equivale a Vite; estilos dinámicos y frames requieren validar comportamiento | Navegador con headers equivalentes; política por ruta después de revisión, sin relajar globalmente |
| R12 Media | camera=() impide escáner futuro; offline QR introduce doble check-in/sincronización | Diseño por superficie y permisos; offline fuera de núcleo inicial |
| R13 Media | Modal tiene Escape/foco inicial, no control completo de Tab comprobado; accesibilidad solo parcial | Auditoría manual/automatizada, baseline; no declarar AA todavía |
| R14 Media | Firma MP no comprueba frescura; no hay registro de eventos duplicados | Revisión de seguridad del flujo de pagos futuro; test de replay e idempotencia |
| R15 Media | Validación legacy coerciona paymentMode y no exige detalle de Otro en servidor | Casos negativos y propuesta de contrato estricto sin alterar legacy en esta fase |
| R16 Media | En servidor la fecha depende del timezone del proceso; contrato no expresa zona | Zona explícita en experiencia y conversión controlada al puente legacy |
| R17 Media | Public assets no hashados con cache immutable anual | URLs versionadas/hashed para nuevos assets; revisar invalidación al publicar |
| R18 Media | Pruebas actuales no ejercitan handlers, UI, responsive, CSP ni grants | Matriz del documento 07 y evidencia por fase; no confundir build con E2E |
| R19 Media | Cargar versiones de plantilla latest rompe eventos existentes | Pin exacto, retención de assets y migraciones con revisión |
| R20 Baja | Caché .vite versionada y HTML editorial fuera de entradas build | Documentar; limpiar solo en cambio autorizado posterior, no borrar ahora |
| R21 Media | Working tree previo sin commit mezcla arranque local y nueva documentación | Inventario y patch previos; revisión de diff, commit separado cuando se autorice; no reset/stash automático |
| R22 Media | Adaptador local no emula todos los límites/cabeceras ni ciclo de Vercel | Tests de handlers y preview de despliegue autorizado antes de certificar producción |

## Supuestos y asuntos abiertos

- El destino previsto sigue siendo Vercel, según vercel.json; no se inspeccionó cuenta ni despliegue real.
- No hay backend de invitados en esta fuente auditada; podría existir fuera del repositorio y requiere inventario aparte.
- El equipo creativo entregará assets con derechos de uso y compatibilidad con el contrato; no se eligió familia visual definitiva.
- Identidad, roles, privacidad pública/por invitación, retención, almacenamiento y fuente final de grants necesitan decisión antes de producción.
- No se evaluó tráfico, coste mensual, backups existentes ni disponibilidad de proveedores. Las recomendaciones de persistencia son arquitectónicas y no un dimensionamiento.
- El reporte no garantiza ausencia de secretos en todo el historial Git; no se ejecutó escáner de historial. No se copiaron secretos ni datos de entorno local.

## Límites de cierre

La entrega permite revisar arquitectura y autorizar una fase técnica acotada. No autoriza contratar servicios, migrar framework, cambiar tarifas, publicar demos, desplegar o activar módulos de clientes. No hay requisitos pendientes de ejecución dentro de fase 00 distintos de la revisión humana de las propuestas; la fase 01 queda detenida hasta autorización expresa.

## Ampliación 00B: riesgos narrativos y audiovisuales

| ID / prioridad | Riesgo | Mitigación propuesta |
| --- | --- | --- |
| R23 Alta | Apertura o descarga decorativa bloquea información | Acceso directo desde primer render y contenido DOM independiente |
| R24 Alta | Reanudación de auto tras formulario/pestaña ignora pausa manual | pauseReasons/tokens y reanudar explícito; fake clock y trazas de estados |
| R25 Alta | JSON introduce timelines, selectores o código ejecutable | Solo IDs registrados, schemas/allowlists y presets del build revisado |
| R26 Alta | Codec alfa funciona sin transparencia o no decodifica en móvil | Variantes VP9/HEVC, prueba de composición real y poster/vector/MP4 opaco preparado |
| R27 Alta | Música sin derechos o reproducción involuntaria | Manifest de derechos, opt-in separado, silencio inicial y mute; sin cargar audio antes de consentimiento |
| R28 Media | GPU/decoders/partículas agotan batería/memoria o hacen lenta apertura | Budgets, carga progresiva, un video activo, reduced motion y degradación |
| R29 Alta | Desactivar escena/módulo durante transición deja callback, índice o foco inválido | Plan derivado por IDs, generaciones, cancelación y dispose |
| R30 Media | Futuro editor visual cae en restricciones de licencia GSAP | Revisar alcance y términos oficiales antes de elegir; CSS/WAAPI baseline |
| R31 Media | Repetir/reconstruir borra datos de formulario o duplica envíos | Estado de módulo separado de narrativa; sin envío implícito ni timers reutilizados |
| R32 Media | Se confunde inspección de bundle con verificación funcional de referencia | Informe 14 distingue fuente/observación/inferencia; navegador falló, no se certifica experiencia |
| R33 Alta | Presupuestos o datos de manifest propuestos se presentan como mediciones reales | metadataStatus planned, rights pending, hash null y matriz untested; bloquear publicación hasta evidencia |
| R34 Media | Preferencias/directo crean segunda copia de contenido o cambian alcance/precio | Config única, plan efectivo efímero, grants/selección comercial separados |

La ampliación 00B no resuelve ni oculta los riesgos R01–R22. Las decisiones pendientes y sus puertas están en [13-decisiones-cambios-00b.md](13-decisiones-cambios-00b.md). No se ha iniciado 01A/01B, no hay codecs certificados ni dependencia aprobada.
