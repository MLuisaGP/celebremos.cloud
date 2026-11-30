# Presupuestos del laboratorio 01B.2 (definidos antes de medir)

Ruta local, caché fría y recursos sintéticos; no objetivos certificados de producción. 1440x900 y 390x844 CSS px en Edge; caso limitado: CPU x4, 1.6 Mbps bajada, 750 Kbps subida y 150 ms RTT. Registrar resultados normales y limitados por separado.

- Transferencia inicial propia: <=350 KiB, sin audio antes de consentimiento.
- Inicialización JS tras imports: <=200 ms normal; <=800 ms con CPU x4. No confundir con carga total de red.
- Frame intervals en secuencias: p95 <=34 ms normal y <=67 ms limitado, objetivo 60 Hz; RAF no es una medición GPU directa.
- Long tasks >50 ms: registrar número/duración; objetivo <=2 durante una secuencia normal, no garantía en CPU limitada.
- RAF/timers de avance/effects activos con documento oculto: 0; no reanudar si queda otro motivo de pausa.
- Tras 20 ciclos: contadores propios de listeners/observers/timers/RAF/animaciones/audio vuelven a 0 y ninguna animación DOM propia sobrevive.
- Cero peticiones de pago/correo/productivas, cero error no manejado en consola y acceso directo siempre disponible.

Se probarán datos ficticios. Estos presupuestos se contrastarán con evidencia sin cambiar umbrales para ocultar fallos. No certifican Safari iOS o dispositivos físicos. Audio corto PCM generado matemáticamente; SVG propio y sin recursos externos. El build comercial debe continuar excluyendo ambos laboratorios.
