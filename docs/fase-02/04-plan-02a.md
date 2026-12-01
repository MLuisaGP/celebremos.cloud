# Propuesta de corte vertical 02A y aceptación

Actualización ejecutiva: se seleccionaron sobre de dos piezas y entrada directa; fecha será sección independiente. Animated Mailing se difiere. Las decisiones abiertas anteriores se conservan abajo como historial, pero prevalece [el control ejecutivo](07-control-ejecutivo.md) y la [revisión mínima propuesta](08-contrato-minimo-draft3.md). P01–P12 permanecen vigentes. Se autorizaron extensiones técnicas sin arte, no la aplicación del contrato ni la integración artística completa.

**Detenerse para revisión. Nada de este corte está implementado.** Ruta propuesta local aislada: `/lab/editorial/nocturna/`, sin entrada comercial, links públicos ni despliegue. Stack JavaScript/Vite, renderer, servicios simulados compartidos y ExperienceController existentes.

## Alcance propuesto

Una apertura artística **seleccionada y aprobada por dirección** (Animated Mailing o sobre de dos piezas; no dar ambas por aprobadas), opción directa, protagonistas, fecha, una transición continua y RSVP simulado. Composición con retrato autorizado y alternativa tipográfica sin foto. Contenido enteramente ficticio. La apertura se podrá omitir; reduced y essential permiten acceder al contenido sin recorrido cinematográfico. Listón, pop-up, galería interactiva, vestuario, regalos, firmas y demás capítulos quedan fuera del primer corte.

Implementar primero representaciones registradas con funciones independientes, roles y servicios; después apertura y transición. No copiar monolito ni sustituir contenido por capturas. Fecha destacada necesita aprobar schema date o mantenerla dentro de hero en el primer corte; esta decisión cambia el alcance de la transición entre secciones y debe resolverse explícitamente. No simular un tipo date válido sin registro.

Comprobar independencia con dos representaciones técnicas mínimas y contenido idéntico, sin diseñar Íntima/De autor definitivas. No extrapolar aprobación de Nocturna a las otras direcciones. Recursos y fuentes sin autorización se reemplazan por material técnico propio al comprobar infraestructura, no se publican ni se presentan como piloto artístico aprobado.

## Criterios verificables de 02A

| ID | Condición de aceptación y evidencia requerida |
| --- | --- |
| P01 | Config válida, versión fijada y variantes compatibles; negativas para ID desconocido, mezcla de direcciones y contenido inválido. |
| P02 | Cambio de dirección/apariencia conserva IDs, contenido, respuesta y foco. Dos funciones de montaje producen composiciones distintas con mismo servicio. |
| P03 | Desactivar RSVP/fecha permitida retira DOM, navegación y observers; sin secciones vacías ni dependencias narrativas rotas. |
| P04 | Apertura aprobada, directa y sin retrato; skip/cancel siempre deja texto completo. Un solo formulario vivo, clones decorativos aria-hidden/inert y sin IDs duplicados. |
| P05 | Transición continua entre capítulos acordados, sin scroll hijack. El gesto manual suspende guía; movimiento programático no se confunde con ese gesto. |
| P06 | immersive/subtle/essential y prefers-reduced-motion inicial/dinámico; preferencia del visitante sobrevive cambios de sistema y apariencia, no se reinicia auto al restaurar. |
| P07 | Montar/update/repeat/destroy, resize, navegación y fallo de assets; generaciones obsoletas no escriben DOM ni reanudan audio; 20 ciclos sin handles propios retenidos. |
| P08 | Teclado, foco/restauración, zoom 200%, nombres accesibles, orden semántico, contraste medido y lectura con lector de pantalla. No bastan capturas. |
| P09 | 320/360/390/430/768/1024/1440 px, orientación y texto largo; Safari iOS/Android físico pendientes hasta ejecutarlos. Sin overflow ni controles tapados. |
| P10 | Build comercial excluye piloto; pruebas existentes pasan; regresión comercial comparada con baseline de entorno alineado. Sin cambios a logo, cotizador, precios o pagos. |
| P11 | Transferencia inicial <=350 KiB en build técnico optimizado con escenario definido, coste completo tras interacción informado; medir CPU/red limitadas y varias corridas. Dev se informa aparte, sin subir presupuesto. |
| P12 | Ningún request de envío, upload o dependencia externa no autorizada; assets/fonts con derechos y manifest, ningún dato de clientes. |

Estos criterios complementan A01–A12 de fases previas; no se reemplazan ni se declaran aprobados ahora. La aceptación artística requiere revisión humana contra la referencia y no puede deducirse de tests unitarios.

## Decisiones necesarias antes de implementar

1. Elegir apertura de 02A y confirmar qué fidelidad/ritmo del v2.4 se aprueba como objetivo; ninguna variante es definitiva todavía.
2. Aprobar representaciones independientes por familia/tipo/variante y la estrategia de dirección inferida; si se exige directionId explícito, aprobar nueva revisión de schema.
3. Aprobar fecha como sección tipada y revisión/migración, o acotar el primer corte a fecha dentro de hero. Resto de schemas editoriales se difiere.
4. Elegir paleta/sistema tipográfico de prueba y aportar autorización de medios y fuentes para el piloto artístico. No asumir derechos comerciales por ser una entrega creativa.
5. Confirmar matriz de dispositivos para aceptación y quién realiza QA físico/lector de pantalla y aprobación artística.

Riesgos: copiar estado global del monolito, duplicar semántica en apertura, mezclar dirección con familia o perfil, resolver tokens como CSS libre, confundir galería con álbum, activar servicio real desde una demo, aceptar presupuesto solo por gzip local y difundir referencias con derechos pendientes. Mitigaciones y pruebas están en los documentos anteriores. No hay impedimento para revisar esta propuesta; las decisiones bloquean **implementación artística**, no el cierre técnico ya realizado.

## Entrega y estado Git

Modificaciones de código solo de cierre 01B.2: controller/observation-set, entradas de laboratorios y pruebas. Soporte QA nuevo: `test-support/vite-lab.config.js`, `closure-02-review.mjs`, `artistic-audit.mjs`. Documentación nueva: este directorio y `docs/fase-01b2/01-cierre-tecnico.md`, evidencia bajo `evidencia/cierre/`. Referencia exacta separada del runtime. El resto de cambios locales preexistentes sigue fuera de esta fase. Sin staging, commit, push, merge, instalación o despliegue.

Pruebas de cierre: 77 unitarias, compilación comercial y técnica aislada correctas, 26 comprobaciones Edge más observers/preferencias y carga responsive básica de referencia. Ver [reporte técnico](../fase-01b2/01-cierre-tecnico.md). **No hay resultados de implementación 02A porque no se inició.**
