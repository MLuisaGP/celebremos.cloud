# Punto de control ejecutivo previo a 02A

Fecha: 2026-12-01. Rama yesi. Revisión ejecutiva recibida: preparación de infraestructura autorizada, publicación selectiva de cierre/documentación autorizada, **aplicar contrato e integración artística completa todavía no autorizados**.

## Consolidación y publicación

Baseline remoto conocido/verificado: `43131cb7be800b221b22b20c581b6d3b9c6a1a16`.

Primer commit publicado: **`a843cb623eb1b49fe1a51551f1adc13f23cfcf22`** — cierre de ciclo de vida 01B.2 y auditoría/documentación 02.0. Push realizado a origin/yesi y verificado con ls-remote. El índice se revisó: 38 archivos de esa fase, sin cambios concurrentes ni binarios artísticos. Las capturas incluidas bajo fase-01b2/evidencia/cierre son del laboratorio técnico propio, no del HTML artístico.

Segundo commit publicado: **`b8ce8a223cbf8e78bf3115d9c8db6e15f6c18bfe`** — propuesta documental draft.3, alcance ejecutivo, inventario y evidencia de pruebas. Ambos pushes se verificaron contra origin/yesi. [Registro de publicación y hashes de capturas técnicas](evidencia/ejecutiva/publicacion.json). El código de infraestructura nueva queda local para revisión y no se incluye en los commits de cierre/documentación.

Una actualización documental posterior registra estos hashes y normaliza codificación/espacios de las salidas de terminal sin alterar sus resultados. El hash de esa actualización se entrega al finalizar; un documento no puede contener su propio hash definitivo sin cambiarlo.

Referencias creativas protegidas por `docs/fase-02/.gitignore`: referencia/, referencia-r1/ e imágenes de evidencia artística. ZIP y HTML exactos permanecen localmente. No se subieron capturas del prototipo ni imágenes con derechos pendientes. No se desplegó ni se modificó main.

## Decisiones ejecutivas incorporadas

- Apertura objetivo: **sobre de dos piezas**, entrada directa, hero con full/close/type-only, date independiente, passage hero→date, llegada RSVP simulada y perfiles. Animated Mailing se difiere.
- Dirección explícita y registrada, no inferida: la recomendación anterior de inferirla en 02-arquitectura queda reemplazada por [propuesta mínima draft.3](08-contrato-minimo-draft3.md).
- Fecha semántica única en event.startsAt propuesta; date es una vista opcional. Contrato actual sigue en draft.2.
- [Infraestructura, estrategia de apertura y recursos bloqueados](09-infraestructura-hito.md).
- La selección técnica no aprueba paletas, fuentes, recursos o plantilla comercial. No se implementan los capítulos excluidos ni servicios reales.

## Pruebas y alcance real

**82 tests de aplicación pasan**, 0 fallidos/omitidos: 77 previos y cinco nuevos de infraestructura (árboles independientes/RSVP/foco, ownership decorativo, registro confiable, geometrías y scroll reversible/cancelación). [Salida](evidencia/ejecutiva/pruebas.txt). **Compilación comercial correcta**: [salida](evidencia/ejecutiva/compilacion-comercial.txt), sin cambiar entradas comerciales. Las nuevas rutas de preparación siguen fuera del build comercial.

Revisión estructural de propuesta ejecutada separadamente: schema/ejemplo consistentes, referencias obligatorias, rechazo de fecha duplicada, fecha retenida al ocultar sección y separación de draft.2. No se implementó validador semántico draft.3 ni migración. Comandos: `node test-support/prepare-draft3-proposal.mjs` genera solo documentación; `node test-support/review-draft3-proposal.mjs` revisa esa documentación. El diff es deliberadamente propuesto y no se aplicó a shared/experience.

Navegador real Edge headless, viewport 390×844: **13 comprobaciones funcionales pasan** en `/lab/integration/`, incluyendo árboles distintos, mismo contenido/respuesta/foco, un formulario, geometría viva, scroll reversible, reduced y 20 ciclos. [Resultado](evidencia/ejecutiva/browser.json). No hubo requests externos ni excepciones no capturadas en esa muestra.

Se repitieron además las **26 comprobaciones de regresión 01B.2**, todas correctas: [resultado](evidencia/ejecutiva/regresion-01b2/browser.json). Se conservaron intactas las evidencias históricas y se guardó la nueva salida por separado. [Aislamiento](evidencia/ejecutiva/aislamiento.json): schema/registro vigentes y archivos comerciales sin diff, referencias artísticas fuera de Git, laboratorios fuera de dist y logo con hash conservado.

En el primer harness de scroll se probaron 250 px cuando el inicio de hero estaba más abajo, por lo que el progreso permanecía correctamente en cero y el test falló. Se corrigió el escenario para medir un punto intermedio entre los rectángulos reales; no se cambió el driver para aprobarlo. No se oculta ese fallo de preparación.

El control inicial del índice documental también rechazó por extensión las capturas PNG propias de la regresión técnica. La revisión por procedencia y hashes confirmó que son del laboratorio sintético, no del ZIP artístico; se registraron por separado en publicacion.json. Ningún HTML, imagen o captura del paquete creativo fue publicado.

No son pruebas visuales del piloto ni aprobación artística. Pendientes: lector de pantalla, Safari/móviles físicos, matriz responsive completa, contraste artístico y presupuestos con recursos aprobados. Los contadores de métricas del laboratorio cubren motion; las pruebas del driver verifican además cancelación de RAF/listeners/observer, sin afirmar una auditoría completa de memoria del navegador. La medición anterior de transferencia es histórica y no se reusa como benchmark de este laboratorio nuevo.

P01–P12 se mantienen para la aceptación de 02A; no se declaran satisfechos por preparar extensiones. El sitio comercial, precios, pagos, portafolio, dependencias y schema vigente no se editaron. Logo preservado con SHA-256 `6A1B17B94ED979226125276D0A5CE8F4047018186F4FEBE69103D0275D9CFCA5`. Cambios concurrentes de .gitignore raíz, vite.config.js, logo, README raíz, scripts, .htaccess y docs/fase-00 permanecen fuera de staging/commits.

## Punto de detención

Revisar y aprobar explícitamente **draft.3 propuesto**, sus registros y política de migración antes de aplicarlos. La apertura elegida ya está definida; no se solicita volver a elegirla. Recursos/capas y sistema visual base necesitan autorización para el ensayo artístico correspondiente. Hasta entonces quedan listos los puntos técnicos con material propio, sin iniciar la integración artística completa.
