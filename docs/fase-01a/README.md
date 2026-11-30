# Fase 01A — Núcleo modular técnico

> Actualizacion posterior: ver [cierre tecnico y revision](04-cierre-revision.md) para las correcciones, 56 pruebas y evidencia de navegador real. Este README conserva el resultado historico de la entrega cf55c18.

Estado: implementación del núcleo entregada; revisión visual/responsive pendiente por indisponibilidad de navegador automatizado. Editorial sigue en exploración. No se inició 01B.

## Ejecutar localmente

Requisitos existentes: Node 20.20 y dependencias del lockfile. No se añadieron dependencias. En esta computadora el servidor ya responde en:

**http://localhost:5173/lab/**

Para arrancarlo de nuevo desde la raíz:

```sh
npm run dev -- --host localhost --port 5173 --strictPort
```

El laboratorio permite seleccionar el perfil estructural, activar/desactivar módulos, cambiar acento/espaciado, probar el rechazo de permisos falsos y destruir/montar el renderer. El formulario registra una simulación en memoria; no envía datos. Recargar o destruir la instancia elimina su estado efímero, pero el documento de configuración se conserva durante las operaciones editoriales y sus cambios de apariencia.

El laboratorio carece de autenticación: ruta no enlazada, noindex y guard DEV **no son controles de acceso**. No contiene secretos o datos reales. No es una entrada de compilación, no se enlaza desde la landing y no se incorpora a dist. No desplegarlo mediante un servidor de fuentes ni convertirlo en entrada de producción. GitHub comparte código, no un laboratorio productivo.

## Contrato y registros efectivos

- [config.schema.json](../../shared/experience/config.schema.json): ExperienceConfig `1.0.0-draft.2`, sin promoción a estable.
- [registries.json](../../shared/experience/registries.json): familia technical-neutral `0.1.0`, Editorial declarativa `0.1.0-exploration`, módulos planned y vocabularios narrativos.
- [validation.js](../../shared/experience/validation.js): referencias, opciones, dependencias/ciclos, compatibilidad, fechas y límites.
- [schema-validator.js](../../shared/experience/schema-validator.js): ejecuta directamente los keywords utilizados por los schemas propios. No es un validador universal de JSON Schema 2020-12: rechaza keywords no soportados. Así no hay segunda copia manual de la forma de ExperienceConfig.
- [fixtures](../../fixtures/experience/): essential/subtle/immersive con igual contenido ficticio/comercio y manifest de assets vacío.

Los campos raíz son schemaVersion/configId/revision/event/template/tokens/sections/modules/content/commercialSelection/assets/experience. Se rechazan claves de control ajenas, permisos/paid/grants suministrados, objetos no JSON, getters, claves peligrosas, ciclos, arrays dispersos, profundidad >12 y tamaño >64 KiB. Los tokens se validan por manifest. Las opciones y el contenido se tipan por módulo/sección; cada referencia debe resolver.

Precisión P02 efectiva: musicAssetId y sfx.assetId pueden ser null con audio deshabilitado; cover es opcional. Así se conserva la forma narrativa sin inventar medios. La referencia de manifest usa manifestId+version; los manifests de plantilla efectivos usan también manifestId. Los ejemplos documentales históricos no son fixtures ejecutables. No se sirven recursos pending; el renderer 01A no descarga imágenes, audio o video, incluso si una referencia controlada se admite como autoría.

El registro contiene 13 módulos declarativos; los únicos adaptadores de laboratorio implementados son invitation/event-program/event-location/rsvp. Todos los productionAdapterId son null y cualquier contexto distinto de lab es rechazado, aunque el llamador intente aportar grants. Esto es un bloqueo preventivo del núcleo, **no implementación de autenticación o autorización de servidor**.

## Operaciones y renderer

[operations.js](../../shared/experience/operations.js) expone normalización, canonicalización/digest, migración explícita y setModuleEnabled. La transacción valida primero, clona, cambia módulo/secciones vinculadas, incrementa revisión y valida de nuevo. Al fallar devuelve el documento original sin mutación. Bloquea dependientes activos, no activa dependencias silenciosamente y conserva content/commercialSelection. Reactivar restaura las secciones vinculadas mediante la operación explícita del laboratorio; los toggles solo se usan con sus fixtures técnicas.

[plan.js](../../shared/experience/plan.js) deriva secciones, escenas y navegación. Desactivadas no generan nodos ni referencias efectivas ni recursos exclusivos. Las escenas de autoría referidas a secciones disabled se conservan en config para reactivación.

[renderer.js](../../src/experience/renderer.js) expone createRenderer(root), mount(config), update(config), destroy(), getSnapshot() y getSectionRoot(sectionId). Solo DOM semántico y texto plano, sin innerHTML. Conserva estado simulado en cambios de tokens/perfiles y toggle, limpia listeners al retirar secciones y al destruir, y rechaza updates inválidos conservando DOM/snapshot. CSS propio con prefijo exp y variables por raíz; ninguna importación de main o CSS comercial.

La salida es static-direct-lab para los tres perfiles: no hay apertura, reloj narrativo, audio, scroll cinematográfico ni timelines. El perfil guardado no se reescribe para simular una ejecución que todavía no existe.

## Pruebas

```sh
npm test
npm run build
```

En esta computadora npm test ya usa el ajuste local previo node --test. Ese cambio de package.json no forma parte del commit de 01A. Para una copia de GitHub en Windows que conserve el comando histórico con glob, usar este comando explícito, sin modificar archivos:

```sh
node --test tests/experience-core.test.js tests/experience-renderer.test.js tests/security-and-pricing.test.js tests/section-snap.test.js tests/story-morph.test.js
```

Resultado final: **49 pruebas aprobadas, 0 fallidas, 0 omitidas**: 19 previas y 30 de 01A. Build comercial exit 0. [Pruebas](evidencia/pruebas.txt), [compilación](evidencia/compilacion.txt), [HTTP y preservación](evidencia/verificacion-local.txt).

Los tests DOM usan [un doble explícito](../../test-support/experience-dom.js) e instrumentan registros de listeners y 20 ciclos; no son navegador, accesibilidad certificada ni comparación visual. El navegador automatizado falló al iniciar su kernel, por lo que no se produjeron capturas.

Fallos intermedios: la primera ejecución de 26 pruebas nuevas tuvo 3 fallos causados por dos errores del doble DOM (textContent y conteo por registro de listener); se corrigieron y las 26 pasaron. Al ampliar validación de assets, una ejecución de 47 casos tuvo 13 fallos por desacuerdo id/manifestId en el registro efectivo; se conserva [esa salida](evidencia/fallos-intermedios.txt). Se corrigió el manifest efectivo, se repitió con 47/47 y, tras dos pruebas adicionales de seguridad/extensión, el resultado final es 49/49. No se ocultaron ni marcaron como skipped.

## Criterios A01–A12

| Criterio | Resultado y evidencia |
| --- | --- |
| A01 | Cumplido: yesi; diff previo conservado, logo con mismo SHA-256; commit solo de paths 01A |
| A02 | Cumplido en alcance técnico: schema y JS comparten forma; matrices de entrada inválida/seguridad y refs |
| A03 | Cumplido: normalización/digest deterministas; migración conserva original y bloquea recursos no resolubles |
| A04 | Cumplido: dependencias faltantes/ciclos/conflictos/versiones/compatibilidad y bloqueo de producción |
| A05 | Cumplido: tres fixtures con mismo contenido y renderer; cambios de perfil/tokens conservan contenido y estado local |
| A06 | Cumplido con DOM de prueba: transacción retira secciones/anchors/escenas/recursos; falla sin mutación |
| A07 | Cumplido en núcleo técnico: 20 ciclos sin acumulación, un submit por evento, producción siempre denegada |
| A08 | Cumplido por estructura/imports: entrada/CSS separados, sin main/CSS comercial y sin lab en dist |
| A09 | Cumplido: datos ficticios, manifest vacío, servicios solo en memoria, planned no se convierte en verified |
| A10 | Cumplido automatizado: 19 heredadas +30 nuevas y build correctos; sin cambios de precios/pagos/comercio |
| A11 | **Pendiente de navegador**: HTTP correcto y estilos responsive preparados; tamaños/teclado/capturas/regresión visual no verificados |
| A12 | Entrega técnica cumplida con guía/manifest; **conformidad artística pendiente** de dirección creativa para Editorial |

El conjunto no se declara totalmente aceptado visualmente: A11 y la parte artística de A12 requieren revisión correspondiente.

## Inventario 01A

Nuevos: shared/experience/{config.schema.json,registries.json,schema-validator.js,validation.js,operations.js,plan.js}; src/experience/{renderer.js,runtime.css}; fixtures/experience/{essential.json,subtle.json,immersive.json}; lab/{index.html,main.js,lab.css}; test-support/experience-dom.js; tests/{experience-core.test.js,experience-renderer.test.js}; docs/fase-01a/ con revisión previa, este reporte, guías y evidencia.

No se modificaron fuentes comerciales ni dependencias. El .gitignore, package.json, vite.config.js y logo previamente modificados se dejan fuera del staging/commit de 01A. Tampoco se incluyen .htaccess, README raíz, scripts locales o documentación histórica de fase 00 sin rastrear. Se publica el contrato efectivo y este reporte autosuficiente para que el chat pueda consultar avances en yesi; los archivos históricos de fase 00/00B siguen en esta copia local.

## Git y límites

La autorización adjunta aprobó P01/P02 y alcance técnico; el mensaje posterior del usuario pidió subir yesi al repositorio. Se aplica esa autorización de commit/push sobre la prohibición previa del adjunto, manteniendo la prohibición de despliegue. No se modifica main ni se ejecuta comando de despliegue.

SHA-256 preservado de public/assets/logo.svg: `6A1B17B94ED979226125276D0A5CE8F4047018186F4FEBE69103D0275D9CFCA5`. El detalle del commit y publicación se entrega al cerrar, después de verificar remoto. No incluir secretos/.env ni recursos del cliente.

Pendiente: revisión visual de A11, aprobación creativa de Editorial y futura autorización de [01B](03-propuesta-01b.md). El renderer no tiene almacenamiento remoto ni seguridad de servidor y no debe presentarse como plataforma productiva.
