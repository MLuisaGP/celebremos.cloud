# Estado técnico actual

## Corte reproducible

- Repositorio solicitado: https://github.com/MLuisaGP/celebremos.cloud.git.
- Ruta local: `C:/xampp/htdocs/celebremos.cloud`; rama activa: `yesi`.
- HEAD: `e58a45cec0271610ffcdb0ed38d7f094c511bffb`; asunto: `Se tiene modificaciones`.
- Fecha del commit: 2026-11-30 10:07:56 -0700 (metadato Git, no hora local de este informe).
- Node `v20.20.0`, npm `10.8.2`; Vite resuelto por lockfile `6.4.6`.
- No se hizo fetch ni se comprobó si el remoto avanzó. El objeto auditado es este HEAD más el working tree local.
- No se cambiaron ramas, no se creó commit, no se hizo push ni despliegue.

Working tree al inicio:

```text
## yesi
 M .gitignore
 M package.json
 M vite.config.js
?? .htaccess
?? README.md
?? scripts/
```

Estos cambios corresponden al arranque local anterior: prueba compatible con Windows, adaptador de API en Vite, puerto fijo y variables locales, redirección de XAMPP y documentación. `.env.local`, `node_modules/`, `dist/`, logs y respaldo del .htaccess superior están ignorados. El .htaccess superior de XAMPP está fuera del repositorio y ya se había ajustado; no se toca en esta auditoría. El diff de archivos rastreados anterior a la fase está en [cambios-previos.patch](evidencia/cambios-previos.patch); los archivos no rastreados se describen aquí, ese patch no los contiene.

## Estructura

El inventario completo de archivos versionados del commit está en [inventario-head.txt](evidencia/inventario-head.txt), incluidos `.vite/deps/_metadata.json` y `.vite/deps/package.json`, que son caché versionada preexistente.

```text
/
  .git/                           metadatos locales, no parte del contenido del commit
  .vite/deps/                      dos archivos de caché versionados
  .env.example .gitignore
  package.json package-lock.json vite.config.js vercel.json
  index.html gracias.html celebremos-propuesta-editorial.html
  api/
    quote.js checkout.js webhook.js
    _lib/payments.js pricing.js rateLimit.js validation.js
  shared/catalog.js
  src/js/
    main.js configurator.js portfolio.js gracias.js
    navigation.js motion.js sectionSnap.js storyMorph.js
  src/styles/tokens.css base.css layout.css components.css
  public/assets/
    logo.svg isotipo.svg
    memories/                     tres imágenes; nombres en inventario
    portfolio/                    tres imágenes; nombres en inventario
  tests/
    security-and-pricing.test.js section-snap.test.js story-morph.test.js
  scripts/local-api.js             local, previo, sin commit
  .htaccess README.md              locales, previos, sin commit
  docs/fase-00/                    documentación nueva de esta fase
```

Directorios generados/privados excluidos del inventario de fuente: `.git/`, `node_modules/`, `dist/`; `.env.local`, `.dev-server.*.log` y `.htaccess-parent.backup` no se copian a la documentación. No se imprime ningún secreto ni contenido de archivos de entorno locales.

## Archivos revisados y hallazgos

| Archivo o conjunto | Responsabilidad observada | Implicación |
| --- | --- | --- |
| `shared/catalog.js` | Tipos de evento como etiquetas en español, paquetes, addon, casos y formato MXN | Hay IDs comerciales estables; etiquetas de evento y nombres descriptivos de módulos no constituyen un registro funcional |
| `src/js/configurator.js` | Wizard de cuatro pasos, DOM, estado, validación, totales de vista previa, presets y POST de cotización | Acoplamiento alto a IDs del HTML; no reutilizar como editor del motor. Cálculo cliente duplicado respecto al servidor |
| `src/js/portfolio.js` | Construye tarjetas con DOM y `textContent`, precarga paquete/addons y abre demos por variables VITE | Valida protocolo http/https, no acredita datos ficticios ni dominio autorizado |
| `src/js/main.js` | Importa estilos globales e inicializa navegación, cotizador, portafolio y animaciones | No importar este entry point desde invitaciones |
| `tokens.css` | Variables sobre `:root` | Tokens comerciales globales; mantener separados de tokens de invitación |
| `base.css` | Reset, body/html, elementos, foco y `[hidden]` | Colisiones si se monta una invitación dentro del mismo documento sin aislamiento |
| `layout.css` | Navegación, capítulos, grids, footer y breakpoints 1000/700 px | Maquetación comercial; no es un layout de plantillas |
| `components.css` | Botones, ilustraciones, movimiento, wizard, tarjetas y responsive/reduced motion | Archivo amplio; reutilizar nombres genéricos expondría a colisiones y regresiones |
| `api/quote.js` | Valida, calcula, envía correo condicionalmente y devuelve resultado | Sin Resend configurado devuelve éxito sin enviar correo; no guarda solicitud ni entrega ID recuperable |
| `api/checkout.js` | Recalcula en servidor, rechaza custom, elige proveedor y crea sesión | No enlaza una sesión con un borrador, proyecto o autorización persistentes |
| `api/webhook.js` | Consume cuerpo crudo y verifica firma; responde recepción | No verifica estado comercial completo ni persiste eventos/proyectos; no concede permisos |
| `api/_lib/pricing.js` | Precios autoritativos desde catálogo; deduplicación de addons, IVA y anticipo | Mantener como autoridad comercial; no aceptar importes del JSON de experiencia |
| `api/_lib/validation.js` | Límites de texto, email/teléfono/fecha, paquete/addon, honeypot | No valida configuraciones de plantillas; normaliza pago desconocido a deposit; `Otro` no exige detalle en servidor aunque cliente sí |
| `api/_lib/payments.js` | HTTP a proveedores, metadatos y firmas HMAC | No hay almacenamiento ni idempotencia; firma de MP no comprueba antigüedad del timestamp |
| `api/_lib/rateLimit.js` | Map en memoria por IP y ventana deslizante | Protección por instancia, no compartida; depende de cabeceras de proxy confiables |
| `tests/` | 19 casos unitarios: 9 seguridad/precios, 6 scroll, 4 morph | Sin integración de handlers, DOM, pagos reales, permisos o persistencia |
| `vite.config.js` | Dos entradas de build, dist, adaptador local previo | El HTML editorial no es entrada del build. APIs se ejecutan en dev por adaptador y en producción por Vercel |
| `vercel.json` | Build estático, headers, CSP, caché `/assets/*` | No hay reglas de invitaciones/drafts. Frames denegados; cámara denegada; estilos inline necesitan revisión frente a CSP |
| `scripts/local-api.js` | Adaptación local de handlers, query, JSON hasta 64 KiB, stream de webhook | No equivale a emulación completa de Vercel; no tiene HMR específico de handlers ni límite propio del stream de webhook |
| `index.html`, `gracias.html`, `src/js/gracias.js` | Landing y pantalla de retorno | Gracias muestra confirmación por texto/URL; esa pantalla no es evidencia de pago |
| `navigation.js`, `motion.js`, `sectionSnap.js`, `storyMorph.js` | Navegación y efectos asociados al DOM comercial | Tienen listeners globales; no llevarlos al runtime de invitaciones |
| `.env.example`, `package*.json`, `.gitignore`, `.htaccess`, `README.md` | Dependencias y configuración local | Variables de WhatsApp/contacto declaradas no tienen consumo encontrado en el frontend actual |
| `public/assets/`, HTML editorial | Recursos de marketing y propuesta estática | Se inventariaron; no se certifica contenido, licencia ni anonimización visual de las imágenes |

No hay implementación de RSVP, importación de invitados, QR, escáner, panel anfitrión, libro de firmas persistente o subida colaborativa en el código revisado. Que aparezcan en el catálogo comercial no demuestra que estén implementados aquí ni descarta sistemas externos no auditados.

El wizard actual solo llama a `/api/quote`: no se encontró llamada a `/api/checkout` en el frontend revisado. El mensaje de éxito se arma desde la vista previa cliente, aunque la API devuelve la cotización autoritativa. Es deuda de integración, no se cambia en fase 00.

## Verificaciones ejecutadas

| Verificación | Resultado | Evidencia |
| --- | --- | --- |
| `npm test` con working tree actual | Exit 0, 19 aprobadas, 0 fallidas, 0 omitidas | [pruebas](evidencia/pruebas-working-tree.txt) |
| `npm run build` | Exit 0; 17 módulos; entradas index/gracias | [compilación](evidencia/compilacion-working-tree.txt) |
| Comando de HEAD `node --test tests/*.test.js` | Exit 1, no encuentra el patrón en Windows/Node 20 | [fallo original](evidencia/comando-original-windows.txt) |
| Lectura Git e inventario | Rama y HEAD identificados; working tree con cambios previos | [inventario](evidencia/inventario-head.txt), patch |

La reproducción del comando original utiliza los mismos archivos de tests, sin restaurar HEAD ni modificar el working tree. No se ejecutó un checkout limpio del commit original: el éxito de build/pruebas corresponde al estado local actual. Durante el arranque anterior se comprobó HTTP 200 y cotización local; no se presenta esa comprobación previa como una prueba nueva de esta fase.

El build produce CSS compartido de 140.25 kB (34.42 gzip) y JS principal de 44.27 kB (14.72 gzip); es una referencia local de bundle, no un benchmark de carga o Lighthouse. No aparecieron errores de compilación. Git puede advertir conversión LF→CRLF en los ajustes previos; no se normalizaron archivos en esta fase.

## Fallos y límites preexistentes que se conservan

- Fallo de glob de tests en Windows: ya corregido localmente antes de fase 00; sigue en HEAD.
- Falta de persistencia y de autorización de capacidades: bloquea producción modular, no bloquea diseñar un renderer ficticio.
- Diferencia de validación `Otro`, coerción de modalidad de pago y selección de proveedor no reconocido que cae a Stripe: ampliar pruebas antes de futura integración, sin tocar pasarelas ahora.
- Modal con foco inicial/restauración y Escape, pero no se encontró control completo de Tab ni `inert` del fondo. Requiere prueba accesible, no se afirma conformidad.
- `style-src 'self'` frente a variables/estilos aplicados dinámicamente; `frame-ancestors 'none'` frente a preview embebido; `camera=()` frente a un futuro escáner. Son incompatibilidades a validar en navegador con headers de producción, no fallos demostrados en esta sesión.
- Caché larga sobre assets con nombres no versionados en public puede servir imágenes antiguas tras reemplazos. No cambiar cabeceras sin plan de publicación.

## Cambio concurrente detectado al cierre

En la verificación final apareció ` M public/assets/logo.svg`, ausente del estado inicial. No fue editado por esta auditoría y su origen no se determinó. Se preservó sin restaurar ni incluir su contenido en el informe. Las salidas de pruebas/build preceden a su detección y no certifican la apariencia de ese cambio. La comparación global del diff dio false por esta diferencia; al comparar únicamente `.gitignore`, `package.json` y `vite.config.js`, los cambios iniciales permanecen intactos. El estado final agrega `?? docs/` y ese cambio concurrente al estado inicial; no se hicieron commits.

## Corte adicional de fase 00B

Se continúa en yesi y el mismo HEAD, preservando ajustes locales y logo concurrente. Pruebas existentes reejecutadas: 19/19, exit 0. Build existente reejecutado: exit 0, 17 módulos, sin error de compilación. Nuevas salidas en [evidencia/00b/](evidencia/00b/), sin sobrescribir evidencia de fase 00. No hay instalación de dependencias ni cambios de código comercial. Solo se amplía documentación y ejemplos de propuesta en docs/fase-00/.

El estado actual se interpreta junto con [13-decisiones-cambios-00b.md](13-decisiones-cambios-00b.md). Referencia externa inspeccionada en fuente HTTP, sin ejecución de navegador disponible; esta revisión no modifica las observaciones de auditoría del repositorio ni valida funcionalmente el proyecto anterior. La versión activa propuesta del contrato es draft.2; las salidas y textos originales de fase 00 se conservan como evidencia histórica.
