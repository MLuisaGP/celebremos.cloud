# Comparación del paquete artístico r1

Revisión local del 1 de diciembre de 2026, solicitada para comprobar si la primera entrega estaba incompleta. Se compararon los bytes descomprimidos de todos los archivos de ambos ZIP, no solo sus nombres o tamaños. La prueba CRC del ZIP r1 no encontró errores.

**Resultado: el original no estaba incompleto respecto a HTML, imágenes o capturas de r1.** No es una nueva versión visual de Nocturna. La auditoría anterior sigue siendo aplicable.

| Comprobación | Resultado |
| --- | --- |
| Archivos del paquete original | 146 |
| Archivos de r1 | 147 |
| Archivos idénticos | 143 |
| Archivos modificados | 3, exclusivamente documentación |
| Archivos nuevos | 1 nota de revisión |
| Archivos eliminados | 0 |
| Capturas | 111, todas idénticas |
| Imágenes extraídas | 22, todas idénticas: 21 WebP y 1 JPEG |
| HTML | 1,953,192 bytes, idéntico entre paquetes y a la copia local auditada |

SHA-256 ZIP r1: `ff92022554beaa382c6a661416c98b9edfb64799746d123de43aa5952997d2e7`.

SHA-256 HTML, sin cambios: `43938d1a4606586d529e2cc10aad81177d17b2d9688470565f4e2d3134024e53`.

## Diferencias exactas

- `README.md`: corrige «22 WebP» por «22 imágenes (21 WebP y 1 JPEG)».
- `documentacion/01-especificacion-artistica.md`: misma corrección en la descripción del inventario.
- `recursos/README.md`: misma corrección de formatos.
- Nuevo `documentacion/04-revision-entrega-r1.md`: registra la revisión documental, conservación del HTML y recursos, y ausencia de nuevas aprobaciones o pruebas de navegador.

Se conservaron copias exactas de esos cuatro documentos bajo [referencia-r1](referencia-r1/). Los otros 143 archivos no se duplicaron en el repositorio; siguen en el ZIP r1 de Descargas. El original de referencia no se sobrescribió. La [evidencia completa de comparación](evidencia/comparacion-r1.json) contiene inventario, tamaños y SHA-256 de todos los archivos.

La nota del equipo declara comprobaciones de contraste y hashes de medios embebidos. Esta revisión propia comprueba igualdad binaria entre paquetes y CRC; no convierte esas declaraciones en pruebas nuevas de contraste sobre fotografías ni en autorización de derechos. La auditoría previa ya identificaba el JPEG de textura y el carácter provisional de los recursos.

No se modificó el runtime, el contrato, la planificación de 02A ni el sitio comercial. No se repitieron tests de aplicación o navegador porque no cambió código ejecutable. Paletas, fuentes, recursos y aperturas conservan su estado pendiente; no se realizó commit, push o despliegue.
