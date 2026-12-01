# Nocturna Champagne M05 — primer control de fidelidad visual

Estado: **ensayo local para revisión visual**, sin commit, push, despliegue ni aprobación comercial. Se detiene antes de ampliar la coreografía, conforme a la autorización M05. Rama yesi; baseline técnico `170cb3d17d9c2b1e817bccfc33f87723ef0e8425`.

Actualización de publicación: la usuaria autorizó subir el avance técnico a yesi. Se consolidan código, pruebas y documentación; siguen excluidos ZIP, HTML congelado, imágenes, texturas, SVG de grabado y capturas. El estado «sin commit/push» que se describe abajo corresponde al cierre original del ensayo. Ver [instrucciones del clon interno](../../lab/editorial/nocturna/README.md) y [resumen de evidencia publicable](evidencia/m05-resumen-publicable.json). Las imágenes enlazadas en este reporte permanecen solo locales y no pueden inspeccionarse desde GitHub.

## Abrir y comparar

- Piloto integrado: **http://localhost:5173/lab/editorial/nocturna/**.
- [Comparación lado a lado, solo local](evidencia/m05-local/comparacion.html): referencia congelada y renderer modular, en 390×844, 768×1024 y 1440×900; full, close y sin retrato; fecha y RSVP.
- [Móvil: piloto](evidencia/m05-local/390-portrait-close-pilot-hero.png) / [referencia](evidencia/m05-local/390-portrait-close-reference-hero.png).
- [Escritorio: piloto](evidencia/m05-local/1440-portrait-full-pilot-hero.png) / [referencia](evidencia/m05-local/1440-portrait-full-reference-hero.png).
- [Fecha monumental](evidencia/m05-local/1440-pilot-date.png), [RSVP móvil](evidencia/m05-local/390-pilot-rsvp.png), [material Dorado y lacre](evidencia/m05-local/material-dorado.png).

Inspector fijo a la derecha, minimizado inicialmente; botón recuperable, foco de teclado, Escape para minimizar, scroll interno. Abrirlo no cambia el ancho del escenario. Es herramienta de desarrollo, no UI pública. El tratamiento de scrollbar del documento reproduce el ancho estable de la referencia; no captura wheel/touch ni modifica el desplazamiento nativo.

## Fuente y autorización

Autorización expresa de la usuaria: adjunto `1995ab7c-57c3-40e6-9f8f-7de41bbf4344`, limitada a desarrollo y revisión interna. Permite extraer e integrar estos recursos en ensayo local, no publicación en GitHub, producción, clientes o aprobación de derechos comerciales. No se volvió a solicitar permiso.

ZIP M05 SHA-256: `9821062eddf3e20a483e0b532b6d02667022916dbd1020db3799d5ed3d7c40e4`.

HTML congelado SHA-256: `69baacbc9104665c0a89c35223463f745202f33384d19afeaf470d78308c0120`.

Se comprobaron **226 archivos** contra `documentacion/integridad-sha256.txt`, CRC correcto y 31 imágenes raster únicas contra su inventario. Se leyeron README, delta M05, instrucciones, inventarios de materiales/embebidos y validación M05. El encargo del documento se trató como referencia; prevalece la instrucción de la usuaria de detenerse en este primer control.

Paquete extraído exacto en `docs/fase-02/referencia-m05-local/`, excluido de Git. Medios servidos al piloto desde `lab/editorial/nocturna/media-local/`, con nombres SHA-256; los alias comparten URL/bytes y no se duplican en ese directorio. Originales, transparencias, proporciones y resolución conservados. No se hizo recompression, upscale ni se presentó arquitectura 1672×941 como 4K.

## Integración efectiva

Se sustituyeron geometrías provisionales por arquitectura, retrato de Valentina y planos superior/inferior originales. Se adaptaron las reglas M05/v2.4 de iluminación, gradación, sombra del retrato y geometría responsive, incluyendo los overrides finales de la referencia. Escritorio: retrato izquierdo, copia derecha; móvil: retrato centrado con máscara inferior y texto superpuesto. Full conserva la silueta completa sin máscara en escritorio; close usa la escena como recorte. Type-only elimina el retrato sin reservar tarjeta vacía.

La fecha utiliza día monumental y mes/año, derivados de **event.startsAt** y zona IANA. No hay nueva copia temporal en hero/date. RSVP comparte servicio simulado, validación y estado con el núcleo; la vista es propia de Nocturna. Se conservan nombre/descripción dinámicos, módulos opcionales, navegación hacia secciones supervivientes, respuesta y foco. El renderer y ExperienceController siguen siendo los compartidos: no se incorporó el monolito como otro runtime.

Champagne, Café con leche y Dorado están preparados en **inspección estática diferida**, con forros asociados, cartas marfil/oscura, ornamento botánico/seco/foil/ninguno y lacres alfa + SVG de grabado dinámico. Las iniciales derivan del contenido de protagonistas editable. Se conserva la textura original y se diferencia la sombra suave de Dorado. Esta muestra no representa todavía un sobre articulado: continuidad física de forro, lacre unido a solapa, extracción/oclusión/handoff pertenecen al hito siguiente. No se implementó Animated Mailing.

## Política de confianza local, sin cambio de contrato

Draft.3 y ambos registros compartidos permanecen sin cambios. El host del laboratorio construye un registro propio para `nocturna-champagne-m05` y manifest `nocturna-m05-internal`; no cambia silenciosamente el preset ya usado por otras configuraciones. Mantiene `rights.status: pending` y autorización local separada.

`asset-policy.js` permite al host confiable proporcionar una política por hash, URL local y autorización del paquete, solo con `context:lab`. No se recibe desde ExperienceConfig ni se serializa con él. El resolver normal sigue rechazando estos medios sin esa política. Fuera del laboratorio se ignora la excepción; publicación continúa deshabilitada y `assessReadiness` mantiene los diagnósticos de derechos pendientes. Pruebas verifican que no muta ni promueve derechos comerciales.

La opción `planOptions` del controller y la del renderer reciben el mismo registro/política; no hay dos fuentes de selección. Las decoraciones y el layout tienen scope/cleanup, ResizeObserver y actualización al terminar carga de fuentes. Plata lunar podrá aportar otro preset/manifest de host sin duplicar servicio; Íntima podrá registrar otra función de composición. No se implementó ninguna de ambas ni se cargan sus recursos.

## Pruebas y evidencia

- **92 pruebas unitarias pasan**, cero fallidas/omitidas: 88 previas, dos de geometría v2.4 y dos de política local/producción. [Salida local](evidencia/m05-local/pruebas.txt).
- **24 comprobaciones funcionales/comparativas** M05: nueve combinaciones de portada, nueve de texto Unicode, inspector/ancho/teclado, foco/estado, retirada de módulos/fecha, 20 ciclos y ausencia de errores. [Resultado](evidencia/m05-local/result.json).
- **12 casos responsive adicionales**: 320/430/447/1024, tres variantes; tres materiales y grabado actualizado desde protagonistas. [Evidencia](evidencia/m05-local/additional.json).
- **26 regresiones de Experience/Motion Lab pasan**, con evidencias históricas restauradas intactas. [Salida local](evidencia/m05-local/regresion-01b2.txt).
- Build comercial correcto, mismos nombres de bundles comerciales y sin medios M05 en dist. Logo conserva SHA-256 `6A1B17B94ED979226125276D0A5CE8F4047018186F4FEBE69103D0275D9CFCA5`. [Aislamiento](evidencia/m05-local/isolation.json).

Se inspeccionaron visualmente pares móvil/escritorio, fecha, RSVP y materiales. No se declara igualdad pixel-perfect, aceptación artística humana, contraste certificado, lector de pantalla ni Safari/iOS físico. Las capturas corresponden al perfil essential/direct en estado final estático. Los selectores de perfil mantienen la configuración, pero no se presentan como animaciones completadas.

Fallos encontrados y corregidos: inspector restaba 15 px al aparecer scrollbar; SVG de grabado sin namespace no exponía style al importar; conversión de texto del harness produjo mojibake en datos de prueba; comparación durante HMR leyó una vista a medio reconstruir. Se corrigieron implementación/escenario y se repitieron pruebas. Se añadió aserción Unicode. Ninguno de esos fallos se presenta como aprobado en la evidencia final.

## Comparación y desviaciones pendientes

Portada: las capturas muestran la misma ambientación, retrato, planos, distribución y jerarquía tipográfica de M05 con datos Valentina / 12 junio 2027 / «Una noche para recordar». El botón recuperador del inspector del piloto aparece arriba a la derecha; en capturas de referencia se ocultó. Botones/enlaces conservan diferencias menores de borde/radio por semántica accesible del renderer.

Fecha: composición monumental integrada. Se omiten historia y demás capítulos fuera del corte, y solo queda el enlace al RSVP activo. Para comparar datos comunes se normalizaron **solo en el DOM de captura** el nombre de detalle y el texto de fecha de M05 a los del piloto; el archivo congelado permanece exacto. No se añadió campo venue ni se inventó un schema para eludir draft.3. El título de detalle es texto editorial provisional, no un recinto contratado.

RSVP: presentación en dos columnas y fondo de M05, título partido y panel propio. El servicio compartido conserva nombre y selector de asistencia; la fuente artística usa un grupo radio sin campo de nombre. Esa diferencia es explícita, no fidelidad total del formulario. La sección se mantiene estable y accesible; no se inventó morph date→RSVP.

Materiales: muestras con originales; **no hay todavía apertura ni coreografía**. Por eso no se entregan grabaciones de animaciones como si estuvieran implementadas. Retrato/planos están estáticos en este control, no se anuncia Portrait Reveal, DOF animado ni Passage como aprobados. La próxima revisión deberá decidir si esta composición permite iniciar el sobre de dos piezas, seguido de las técnicas cinematográficas.

## Rendimiento medido

Presupuesto conservado: **350 KiB = 358,400 bytes**. Una muestra por entorno en Edge headless, caché desactivada; bytes `transferSize` con headers. [Desglose por archivo](evidencia/m05-local/performance.json).

| Recorrido medido | Vite dev | Build técnico optimizado local |
| --- | ---: | ---: |
| Composición inicial con retrato/planos | 1,103,274 B | 477,950 B |
| Más inspector con muestras predeterminadas | 1,404,225 B | 758,587 B |
| Más todas las selecciones de materiales/cartas/lacres | 1,711,981 B | 1,066,343 B |

**Incumple presupuesto inicial incluso optimizado.** Los cuatro medios iniciales suman ~444.4 kB de cuerpos, antes de JS/CSS: retrato 261,682 B, escenario 146,998 B y planos 35,760 B. No se disimula con el peso gzip de JS (~27.6 kB) ni con un aumento del umbral. Los materiales se cargan solo al abrir sus muestras y seleccionar combinaciones; no se traen familias, galería o vestuario al arranque.

El coste completo aquí es el recorrido **estático + inspector** implementado, no una experiencia animada futura. Caché desactivada puede contabilizar solicitudes repetidas al volver a seleccionar. Próxima optimización concreta: derivados responsive de retrato/escenario para móvil, medidos contra esta referencia exacta antes de sustituirlos; no se aplicó reducción indiscriminada. No son mediciones de campo, GPU o múltiples dispositivos.

Build técnico separado: `test-support/vite-m05-local.config.js`, modo `m05-local-review`, salida `%TEMP%/celebremos-m05-local`, preview loopback puerto 5176. Solo copia whitelist de medios de este ensayo, nunca public/ ni HTML congelado; no modifica el build comercial ni autoriza publicación. No desplegar esa carpeta.

## Estado y siguiente control

Código y medios del ensayo permanecen locales. No hay staging, commit ni push de esta entrega. Las carpetas de recursos/referencia/capturas y manifests locales están excluidas mediante .gitignore. Ajustes concurrentes de logo, Vite y demás archivos previos preservados; no se tocaron precios, cotizador, portafolio, pagos ni servicios. No se instalaron dependencias ni GSAP.

**Detención en el primer control de fidelidad visual.** Revisar las comparaciones, especialmente móvil close/full, sin retrato y diferencia del RSVP, antes de ampliar las coreografías. Los recursos M05 ya están autorizados para este ensayo y no necesitan otro permiso general. Derechos comerciales, nuevos medios ajenos al paquete y publicación siguen fuera de esta autorización.
