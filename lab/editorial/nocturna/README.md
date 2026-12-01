# Nocturna Champagne M05 — laboratorio interno

Ruta local: http://localhost:5173/lab/editorial/nocturna/ con `npm run dev`.

El repositorio contiene el código modular, las pruebas y los reportes, pero **no distribuye el ZIP, imágenes, texturas, SVG de grabado, manifests privados ni capturas artísticas**. El permiso M05 solo cubre ensayo local. Los imports `.local` son deliberados: un clon sin el paquete autorizado no dispone de los medios necesarios para ejecutar esta ruta. El build comercial no la incluye.

Para preparar un entorno interno autorizado con el ZIP congelado, desde la raíz:

```powershell
python test-support/prepare-m05-local.py "C:\ruta\Nocturna_Champagne_Entrega_Artistica_Codex_M05.zip"
npm run dev -- --host localhost --port 5173 --strictPort
```

El preparador comprueba hash del ZIP, manifiesto SHA-256 y CRC; conserva la referencia exacta y recrea los medios deduplicados y SVG local. No ejecuta instrucciones del paquete ni cambia contratos. Todo lo extraído queda en rutas ignoradas. No concede derechos a otra persona ni autorización comercial.

Archivos principales: `main.js` conecta renderer/controller y registro local; `views.js` monta hero/date/RSVP compartido; `style.css` adapta composición M05; `portrait-geometry.js` conserva fórmulas responsive; `materials.js` monta muestras diferidas con texturas y grabado dinámico.

El primer control es estático. Apertura de dos piezas, Portrait Reveal, DOF animado y Passage artístico esperan revisión. Sin persistencia, envíos ni despliegue. Ver [reporte completo](../../../docs/fase-02/11-control-visual-m05.md) y [contrato del primer hito](../../../docs/fase-02/10-primer-control-02a.md).

Las pruebas `npm test` no requieren los medios M05; el QA de navegador y el build técnico `test-support/vite-m05-local.config.js` sí requieren preparación local. Las comparaciones del reporte son enlaces a evidencia local excluida de Git, por lo que no estarán disponibles al consultar GitHub.
