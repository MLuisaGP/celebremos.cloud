# Manifiesto audiovisual y selección de recursos — 00B

Contrato del manifiesto propuesto: `1.0.0-draft.2`. Ver [asset-manifest-demo.propuesta.json](asset-manifest-demo.propuesta.json). Contiene metadatos objetivo y rutas reservadas; **no hay binarios nuevos, archivos disponibles ni derechos ya aprobados**. No se descargan medios al validar documentación.

## Estructura

| Campo | Regla |
| --- | --- |
| `manifestId`, `version` | Referencia exacta desde ExperienceConfig; manifiesto inmutable por versión |
| `assets[].id`, `version`, `kind` | ID estable, revisión y tipo image/vector/video/audio; nuevo contenido implica nueva versión |
| `role`, `alt`, `decorative` | Función informativa/decorativa y alternativa textual; decorativo alt vacío, informativo alt significativo |
| `metadataStatus` | planned o measured; tamaños/compatibilidad de planned son objetivos, no pruebas |
| `variants[]` | ID, URL de origen autorizado, MIME/codecs, ancho/alto (null en audio), byteSize, durationMs, alpha y compatibilidad registrada |
| `integrity` | SHA-256 medido del archivo aprobado; null solo en propuesta; variante publicable exige hash válido |
| `preload` | critical, next-scene, on-demand, after-audio-consent o none; reducciones por presupuesto/preferencia tienen prioridad |
| `rights` | status pending/cleared/rejected, ownerRef, licenseRef, usos permitidos y expiración opcional; referencias privadas resueltas servidor |
| `fallbackAssetId` | Otro asset sin ciclos; si no existe alternativa reproducible, usar contenido semántico sin decoración |
| `compatibilityRuleId` | Regla registrada basada en capacidades; no ejecuta código del manifiesto ni promete soporte probado |

El estado derechos pending impide servir/publicar el recurso; en laboratorio usar assets propios sintéticos con estado cleared solo cuando se aporten evidencias. Licencias del runtime y derechos de imagen/música/fuentes son controles distintos. No poner documentos privados de licencias ni personas del cliente en este ejemplo.

## Transparencia y formatos

Un asset transparente puede ofrecer WebM/VP9 alfa y HEVC alfa para contextos Apple probados, más poster WebP/SVG saneado. MP4 H.264 convencional es alternativa **opaca**, no conserva transparencia por cambiar extensión; si se usa requiere composición visual deliberada con fondo compatible. La variante de HEVC debe estar codificada realmente con alfa, no cualquier archivo hvc1. Apple documenta su formato y soporte en Safari ([HEVC con alfa](https://developer.apple.com/videos/play/wwdc2019/506/)); esto no certifica los archivos concretos ni todos los dispositivos actuales.

No existe un codec universal garantizado. canPlayType y MediaCapabilities permiten orientación sobre decodificación, pero no prueban que el canal alfa se componga correctamente; una base de pruebas de composición con fondo de contraste en equipos reales debe confirmar las combinaciones. Si no hay soporte alfa comprobado, usar poster/vector/static o MP4 opaco preparado; no mostrar una caja negra ni detener el recorrido. Mantener matriz de compatibilidad como tested/failed/untested por versión del navegador y asset.

Seleccionar: derechos y versión → policy/presupuesto → capacidades → variante probada → intento de decode con timeout → fallback. No descargar todas las codificaciones para averiguar cuál funciona. `<source>` con MIME/codecs ayuda a elegir, pero un error de decode debe tener tratamiento y no asumir que el navegador siempre cambiará automáticamente a la siguiente fuente. Referencia técnica: [MediaCapabilities.decodingInfo](https://developer.mozilla.org/en-US/docs/Web/API/MediaCapabilities/decodingInfo).

SVG y WebP resuelven ilustraciones/estáticos sin runtime adicional; SVG solo de pipeline controlado, sin scripts, handlers, enlaces externos o foreignObject del usuario. Lottie/Rive también requieren assets saneados/controlados y compatibilidad del runtime, no solo parseo de JSON. Para información audible esencial se exige texto equivalente/transcripción y, en video con diálogo, subtítulos; no comunicar una fecha únicamente por sonido.

## Contenido dinámico y publicación

Nombres, textos, fecha y fotos del evento se conservan en `content`/asset references y se componen en DOM; no quemarlos en videos pre-renderizados por defecto. El video decorativo puede ser reusable entre eventos. Una excepción de personalización audiovisual requiere nuevo asset versionado y alcance revisado, sin introducir tarifa implícita.

Cada referencia de asset en content, apertura, escena o audio debe resolver en el manifiesto fijado. La publicación verifica propiedad y visibilidad; la proyección pública no expone rutas privadas o URLs firmadas duraderas. URL versionada/hash para caché; alt puede particularizarse desde content y validarse como texto. Los fallbacks no reintroducen una sección desactivada ni un módulo no autorizado.

## Audio

HTML Audio es base propuesta para una pista opcional; Web Audio solo si se justifica mezcla/fades/efectos. Silencio inicial, botón musical explícito con estado accesible, volumen inicial objetivo 0.25 limitado a [0,1] y mute siempre disponible. El volumen es preferencia de sesión fuera de config; algunos dispositivos limitan control programático, por lo que debe funcionar al menos mute/stop y el control del sistema.

La apertura de un sobre no significa aceptar música. Usar la acción «Activar música» para intentar play/resume, manejar promesa rechazada y estado locked. Si falla continuar en silencio con control de reintento; no bloquear navegación, reintentar automáticamente ni reproducir múltiples pistas superpuestas. SFX también requieren consentimiento explícito y obedecen mute, reduced motion y suspensión. En 01B se prueban con sonido sintético propio, no música comercial.

Los navegadores imponen restricciones de autoplay también a Web Audio; un gesto no garantiza reproducción futura ([guía de autoplay](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)). Audio no es reloj del recorrido: si falla, las escenas siguen disponibles. Pausa del recorrido suspende música/efectos por política propuesta; reanudar requiere consentimiento vigente y ausencia de otros motivos. Ir a directo detiene audio; el visitante puede activarlo después manualmente. Preferencias no se envían a cotización ni alteran permisos comerciales.
