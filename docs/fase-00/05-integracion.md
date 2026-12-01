# Estrategia de integración sin regresiones

Estado: propuesta; no se cambia ninguna API, precio o flujo en fase 00.

## Invariantes comerciales

`shared/catalog.js` sigue siendo la fuente actual de paquetes/addons y `api/_lib/pricing.js` la autoridad de importes. Mantener IDs, MXN, IVA 16% incluido y anticipo 50%.

| Selección vigente | Total MXN | Anticipo MXN |
| --- | ---: | ---: |
| pkg_esencial | 1200 | 600 |
| pkg_qr | 2500 | 1250 |
| pkg_esencial + addon_fotos_video | 4700 | 2350 |
| pkg_qr + addon_fotos_video | 6000 | 3000 |
| custom_project, con o sin addon | A cotizar (resultado actual numérico 0) | Sin checkout online |

Los ceros de custom no significan producto gratis. Mantener el desglose de líneas y el comportamiento actual hasta aprobación específica. Pago full cobra el total; addons duplicados se deduplican. Fijar estas combinaciones como regresión antes de integrar el motor.

## Correspondencia propuesta de paquetes y módulos

Esta tabla traduce texto comercial en capacidades técnicas; requiere confirmación de negocio. No acredita implementación ni crea permisos ahora.

| Producto | Alcance propuesto |
| --- | --- |
| pkg_esencial | invitation, rsvp con modo open, guestbook, host-dashboard; programa/ubicación como contenido base opcional sin precio adicional propuesto |
| pkg_qr | Alcance base, opción rsvp invite_only, guest-import, family-passes, access-qr, qr-scanner, guestbook-pdf |
| addon_fotos_video | media-upload y collaborative-gallery; requiere invitation del paquete y política de almacenamiento futura |
| custom_project | Alcance explícito revisado y cotización manual; no hereda todos los grants |

La opción invite_only debe validarse por grants del paquete QR; conceder base no obliga a exponer registro open si el cliente elige invitaciones privadas. Un producto puede incluir funcionalidades contratadas no activadas visualmente. Una función seleccionada que no esté incluida requiere resolver la selección comercial, no concederla ni inferir un precio nuevo.

## Evolución por adaptadores

1. Conservar intactos landing, `main.js`, wizard y portafolio. Añadir posteriormente runtime en entrada separada; ninguna importación del motor en el bundle comercial hasta aprobar su integración.
2. Adaptador puro de tipo estable a etiqueta legacy y selección `{packageId, addonIds, paymentMode}`; nunca convertir estilo/variante en un incremento de precio implícito.
3. Para cotizar una experiencia, normalizar su snapshot y pasarlo por el bridge, luego por `calculateQuote`. Adjuntar en una futura capa de solicitud las referencias/digest y contacto privado. El endpoint legacy sigue aceptando su payload actual sin exigir config.
4. Antes de aceptar una contratación, guardar snapshot inmutable de alcance, catálogo y cotización, con vigencia y revisión esperada. No recalcular silenciosamente una propuesta aceptada con un catálogo nuevo.
5. Al introducir persistencia, crear IDs autoritativos y controles de propietario para solicitud/proyecto. La creación repetida debe usar clave de idempotencia y transacción. No simular esta garantía con un Map global de una función serverless.
6. Integración de pagos y concesión de grants será una fase posterior aprobada. Deberá verificar pago en proveedor, importe, moneda, estado, relación con cotización/proyecto e idempotencia. Anticipo no equivale a liquidación; política de activación por anticipo es decisión de negocio. El retorno a gracias nunca concede permisos.

No proponer que `req.body.config.grants`, `paid`, `ownerId` o un total recibido autoricen algo. El servidor obtiene identidad, configuración guardada, catálogo y grants de sus fuentes confiables. Una firma válida de webhook tampoco prueba por sí sola que ese evento corresponda a este alcance comprado.

## Portafolio y demos

Los casos actuales son presets comerciales; `modules` en PORTFOLIO_CASES contiene etiquetas descriptivas. No reutilizar esas cadenas como IDs del registro. Mantener el comportamiento de `applyPreset` y los casos existentes.

Las demos futuras tendrán IDs independientes y fixture íntegramente ficticia. No copiar fotos, nombres, enlaces privados ni respuestas de clientes. Publicar la primera demo solo después de revisión creativa y técnica; comprobar hosts permitidos, HTTPS de producción y que los enlaces no lleven tokens. Mantener variables de demo vacías mientras no haya una demo autorizada. No abrir ni indexar demos reales en la auditoría.

## Despliegue y publicación futura

La configuración actual compila index/gracias a dist; `/api` es atendida por funciones Vercel fuera del build estático. Un evento público futuro necesita resolver publicación/slug y obtener solo una proyección pública de su revisión, mediante función o generación estática. Elegirlo después de evaluar volumen, SEO, privacidad e invalidación, no asumir que un path nuevo funcionará por fallback de Vite.

Propuesta: preview/demo técnica separada en fase 01, publicación real diferida. Slugs únicos y no enumerables como autorización; un slug público no protege eventos privados. Proyectos privados deben comprobar acceso antes de responder contenido y aplicar no-store; publicaciones públicas con revisión inmutable pueden usar caché versionada. Paneles y respuestas RSVP nunca se incluyen en dist ni public.

Assets futuros con hash o versión en URL; no reutilizar una URL con caché immutable tras cambiar la imagen. Retener referencias del snapshot para poder reproducir la plantilla anterior. No cambiar cabeceras globales ahora. El escáner requiere HTTPS, cámara por ruta y política explícita; PWA/offline implica control de duplicados/sincronización que queda fuera de fase 01.

## Activación y reversión

Integrar futuras capacidades por rutas/entradas independientes y flags del servidor desactivados inicialmente. Mantener contrato legacy y baseline de pruebas/visuales. Verificar dev, build y headers en ambiente de preview aprobado antes de promoción. Ante regresión, desactivar ruta/flag del motor sin tocar la landing ni mutar snapshots. Las migraciones de datos posteriores deben ser reversibles o conservar originales con recuperación documentada.

## Ampliación 00B: integración de perfiles sin impacto comercial

El nuevo bloque experience y las preferencias de sesión no agregan precios, productos ni descuentos. Inmersión, apertura y presets son presentación técnica propuesta; cualquier futura política comercial sobre ellos requerirá aprobación separada, no se infiere del contrato. El bridge seguirá extrayendo únicamente selección de paquete/addons/pago y datos de solicitud permitidos; el resto se vincula por snapshot/revisión/digest.

Audio, escena actual, silencio y pausas no modifican grants ni importes. Cambiar contenido/perfil/asset de autoría crea revisión de configuración; el registro histórico de cotización permanece inmutable. El laboratorio 01B será una entrada técnica separada, sin importar main ni CSS comercial y sin enlaces nuevos desde la landing hasta autorización. No se incorporará GSAP/ScrollTrigger ni ningún otro paquete por esta propuesta.
