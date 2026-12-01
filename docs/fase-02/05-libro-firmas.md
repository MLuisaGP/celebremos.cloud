# Libro de firmas: auditoría limitada de solo lectura

Referencia indicada por dirección: `https://boda-mr.zaahdev.com/firmas`. Se encontró código local en `C:/xampp/htdocs/boda_mr_qr`. No se consultaron firmas reales, endpoints productivos, credenciales, bases de datos ni archivos de invitados. No se copiaron recursos, textos personales o código de ese proyecto al motor. La revisión autorizada fue estática y de responsabilidades, sin ejecutar PHP ni pruebas que conecten a BD.

Se leyeron sus instrucciones AGENTS y plan aplicable, `app/Controllers/GuestbookController.php`, `app/Models/Guestbook.php`, estructura de `views/guestbook.php` y referencias relevantes de `public/assets/js/app.js` (bloque de libro desde ~4129). No se inspeccionó configuración de conexión ni se reprodujeron secretos mencionados por sus propias instrucciones.

| Responsabilidad | Observación | Reutilización conceptual |
| --- | --- | --- |
| Lectura/escritura | Controller normaliza nombre/mensaje, limita longitud y delega a modelo; borrado exige admin | Contrato de servicio independiente de vista, con estados loading/empty/error/success. Requiere seguridad específica antes de servicio real. |
| Persistencia | Modelo PDO con listado visible, creación y borrado; fuentes en allowlist | No trasladar backend PHP/MySQL al despliegue Vite/Vercel automáticamente. Adaptador futuro versionado y pruebas en almacenamiento aislado. |
| Presentación | Libro StPageFlip, tapas/hojas, firma y modal de lectura | Motor de representación sustituible; fallback lista accesible. Biblioteca/versión/licencia no aprobadas para este proyecto. |
| Formulario vivo | Parking oculto mueve el mismo formulario entre remounts; destroyBookPageFlip y snapshot de montaje | Conservar estado funcional fuera de la composición; no clonar controles ni borrar borrador al cambiar aspecto. |
| Mensajes | Escape HTML al construir hojas; fuente elegida de lista | Texto como datos, límites y validación en servidor y cliente; nunca interpretar HTML de invitados. |

Hallazgo importante: `ensureFontColumn` intenta `ALTER TABLE` desde el modelo incluso al consultar. No reutilizar ese patrón: una lectura de aplicación no debe migrar el esquema silenciosamente. No se ejecutó ese código. Controller revisado no demuestra por sí solo CSRF, control de abuso, moderación o aislamiento por evento; deben auditarse en el flujo completo antes de una integración productiva. No se afirma que falten en todo el sistema porque no se revisaron todas sus capas.

Propuesta futura: módulo funcional de firmas con interfaz propia (listar/crear/estado), permisos por proyecto desde servidor, moderación, límites, consentimiento/privacidad, idempotencia y almacenamiento aislado por evento. Vistas Nocturna/Íntima/De autor consumen el mismo servicio. Libro animado, lista y formulario son representaciones, no el servicio. Fixtures solo inventadas. El álbum colaborativo y las firmas son capacidades diferentes.

Fuera de 02A: servicio real, envío de mensajes, migraciones, importación de firmas, PageFlip y recursos del proyecto original. No se ha probado su funcionamiento ni seguridad productiva; esta auditoría solo identifica fronteras reutilizables.
