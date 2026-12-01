# Decisiones y alternativas técnicas

Todos los ADR siguientes son propuestas pendientes de aprobación; no se instalaron herramientas ni infraestructura para materializarlos.

| ADR | Recomendación | Alternativas y motivo |
| --- | --- | --- |
| 001 Stack | Mantener ES modules + Vite y APIs Node | React/Vue/Next no resuelven por sí solos permisos/versiones; migrar agregaría superficie de regresión. Reevaluar solo con necesidades medibles del editor |
| 002 Contrato | Config versionada más manifest y registro, validación compartida | HTML libre o copiar sitios por evento impide migraciones seguras y reutilización |
| 003 Render | Entrada independiente y plan de render que omite nodos | CSS display:none conserva medios/estado y no sirve como aislamiento de datos |
| 004 Estado | Config es única fuente editable; snapshots inmutables al cotizar/publicar | Guardar HTML y config editables en paralelo produce divergencia |
| 005 Funcionalidad | Módulos por capacidades y adaptadores visuales | Función incluida dentro de cada familia duplica RSVP y seguridad |
| 006 Precios | Bridge al catálogo y calculateQuote actuales | Tarifas por sección o nuevos precios no están autorizados |
| 007 Autorización | Grants del servidor independientes de configuración | Flags del navegador o URL de éxito pueden manipularse |
| 008 Persistencia inicial | Fixtures JSON y repositorio en memoria para el núcleo técnico de fase 01 | No son almacenamiento de producción ni solución de recuperación entre dispositivos |
| 009 Persistencia futura | Evaluar SQL gestionado + almacenamiento de objetos mediante puertos | Proveedor aún sin decidir; requiere presupuesto, identidad y política de datos |
| 010 Preview | Página separada primero | iframe después exige CSP de ancestros/mensajería y revisión específica |
| 011 Validación | Proponer JSON Schema 2020-12 y un validador compatible | Tipos JS solos no validan JSON hostil en runtime. Librería y dependencia se eligen al implementar, sin instalar ahora |
| 012 Creatividad | Manifest delimita tokens/variantes y assets versionados | CSS/JS libre del usuario aumenta riesgos e impide garantías de accesibilidad |

## Persistencia: evaluación compatible con Vercel y Node

La documentación de Vercel describe filesystem de funciones de solo lectura con espacio temporal `/tmp`; por ello se descarta persistir borradores/proyectos de producción escribiendo JSON en el repositorio o en disco de la función ([runtimes de Vercel](https://vercel.com/docs/functions/runtimes)). La capacidad temporal no es base de durabilidad.

| Opción | Ventajas | Límites y decisión propuesta |
| --- | --- | --- |
| JSON de fixtures en Git | Reproducible y versionado | Solo demos ficticias y pruebas; no contactos, invitados o borradores privados |
| Memoria/localStorage/IndexedDB | Iteración local sin servicio | Se pierde o queda solo en un dispositivo; manipulable. Solo prototipo explícito, nunca grants ni recuperación comercial fiable |
| Archivo/SQLite en XAMPP local | Útil para un backend local propio | No comparte arquitectura de funciones desplegadas; no elegir como fuente de producción en Vercel |
| PostgreSQL gestionado (proveedor por seleccionar) | Relaciones, snapshots JSONB, transacciones, unicidad e idempotencia | Requiere conexión compatible con serverless/pooling, auth, migraciones, backups y costos; candidato preferido para evaluar, no contratado |
| BaaS con base SQL, auth y almacenamiento | Puede reunir identidad, datos y archivos | Acoplamiento de permisos/SDK; evaluar exportabilidad, región y pruebas de aislamiento antes de escoger |
| Base documental gestionada | Documento config natural y consultas simples | Garantías de transacción, concurrencia y relaciones dependen del proveedor; evaluar costo de integridad proyecto/cotización/grants |
| KV/Redis | TTL, caché y rate limit compartido | Complemento; no elegir como única fuente de contratos, snapshots y alcance sin garantías demostradas |
| Almacenamiento de objetos | Fotos/videos, assets y exportaciones | No sustituye BD de permisos; necesita metadatos, control de acceso, límites y ciclo de vida |

La recomendación SQL es una inferencia de los requisitos relacionales y transaccionales, no una evaluación de un servicio contratado. PostgreSQL ofrece políticas por fila, que pueden complementar controles de aplicación; propietarios y ciertos roles pueden eludirlas, por lo que deben configurarse/probarse correctamente ([documentación de seguridad por fila](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)). No basta con activar RLS para afirmar aislamiento multicliente.

## Puertos propuestos para no acoplar dominio al proveedor

```text
DraftRepository: getOwned, saveIfRevision
RequestRepository: createFromSnapshot, getOwned
QuoteRepository: createImmutable, getValid
ProjectRepository: getAuthorized, transitionIfVersion
GrantRepository: listEffective, issueFromApprovedSource, revoke
PublicationRepository: publishRevision, resolvePublicProjection, withdraw
AssetRepository: resolveOwnedMetadata, issueScopedUpload
```

Son interfaces conceptuales. En fase 01 solo fixtures y memoria donde haga falta probar el núcleo. El servidor futuro autoriza cada operación antes de acceder al repositorio. Guardar contrato/proyecto/grants debe tener transacciones o protocolo explícito de compensación; no inferir atomicidad de varios HTTP.

Entidades a evaluar después: owner/miembros, borradores/revisiones, solicitudes/contactos privados, cotizaciones/snapshots, proyectos, grants, publicaciones, assets y eventos de pago. Invitados, respuestas, dedicatorias y check-ins son dominios separados de los documentos de configuración. Definir índices por proyecto/owner, control optimista por revisión, auditoría con mínimos datos y restricciones de unicidad antes de producción.

## Requisitos previos a elegir proveedor

Decidir volumen esperado de eventos/medios, región y privacidad, roles/invitaciones, cuotas, backups/restauración, borrado/retención, costos y exportación. Diseñar prueba de dos tenants que no puedan cruzar datos, y recuperación tras escrituras concurrentes. Ninguna cuenta, conexión, gasto ni secreto debe crearse en fase 00.

## Aprobaciones pendientes

Desarrollo y dirección creativa: contrato, semántica de tokens/variantes, manifest, matriz responsive y renderer técnico. Negocio: tabla de módulos por paquete, quién puede publicar, activación por anticipo y proceso manual custom. Responsable de datos/operación: identidad, visibilidad, retención, recuperación de solicitudes y proveedor. Cambios de headers, dominios, deploy y pasarelas se presentan como solicitudes futuras independientes.

## Ampliación 00B: ADR transversales

| ADR | Propuesta | Aprobación pendiente |
| --- | --- | --- |
| 013 | Separar perfil/navigation y preferencias de sesión; información directa siempre | Producto, desarrollo y accesibilidad |
| 014 | Reducer/controller único, pauseReasons por motivo y reloj de avance independiente de audio | Desarrollo; alcance de 01B |
| 015 | Entrada separada con CSS/WAAPI como baseline de laboratorio | Dirección técnica, sin instalar paquetes ahora |
| 016 | GSAP candidato, ScrollTrigger no requerido en laboratorio mínimo | Revisar necesidad, bytes, términos de licencia y autorización específica de dependencia |
| 017 | Asset manifest versionado con alternativas alfa/estáticas y derechos por recurso | Dirección creativa y operación antes de servir medios |
| 018 | Perfiles/registros/manifests en contrato draft.2; migración conservadora a essential | Aprobación de contrato antes de 01A |
| 019 | Presupuestos medibles y compatibilidad progresiva en lugar de garantizar por user-agent | Desarrollo/QA; medición real en 01B |
| 020 | Dividir núcleo 01A y laboratorio 01B con puertas independientes | Autorización expresa de cada subfase |

La comparación de CSS 3D, SVG, WAAPI, GSAP, Canvas, Lottie/Rive, video alfa, WebGL/Three y audio está en [12-evaluacion-tecnologica.md](12-evaluacion-tecnologica.md). La decisión de persistencia anterior se mantiene diferida: sesión narrativa/preferencias no justifican contratar una base de datos. El registro consolidado de aprobaciones/cambios está en [13-decisiones-cambios-00b.md](13-decisiones-cambios-00b.md).
