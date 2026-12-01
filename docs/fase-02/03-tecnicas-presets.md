# Técnicas y presets propuestos

Estado: diseño para aprobación. CSS/WAAPI sigue siendo baseline; GSAP no se instaló ni se aprobó. El registro narrativo de draft.2 y los adaptadores experimentales son capas diferentes: tener un ID previsto no acredita una implementación artística equivalente.

| Técnica | Registro/implementación actual | Diferencia de Nocturna / adaptación | Recursos y fallback | Aceptación propuesta |
| --- | --- | --- | --- | --- |
| Directa | opening none, documento esencial | Conservar composición final; entrada editorial opcional | Sin recurso obligatorio; texto completo | Contenido accesible inmediatamente y sin gate. |
| Sobre dos piezas | envelope-simple; demo técnica de apertura | No implementa jerarquía de dos piezas del arte | Papel/sello autorizados; none | Un DOM semántico, skip/cancel final completo. |
| Animated Mailing | Sin implementación artística equivalente | Timeline y geometría adaptativa por roles flap/pocket/card/seal; no solo renombrar envelope-simple | Manifest de familia; directa | Interrupción, resize, repeat, reducido, entrega sin duplicar interacción. |
| Portrait Reveal | Adaptador nativo portrait de laboratorio | SVG sintético, no recorte/revelado de protagonistas ni tipografía del arte | Retrato autorizado y alt semántico; composición type | Foto ausente/fallida no deja marco vacío; identidad legible en todo fallback. |
| Depth of Field | Adaptador depth con gradientes | Faltan planos artísticos y ajuste por dirección | Planos opcionales, back/mid/front; sin blur | Reduced elimina movimiento/filtro; medir móvil físico antes de aceptar coste. |
| Cinematic Passage | Controller por escenas, transiciones registradas y handles | No hay morph continuo artístico hero→date→RSVP del prototipo | Roles de escenas vecinas; transición none | Desactivar capítulo reconcilia destino; un solo estado del formulario y foco. |
| Fotos expandir/retornar | No hay adaptador de lightbox artístico | Servicio local y geometría de origen/destino, generaciones y diálogo accesible | Lista de medios autorizados; diálogo estático | Escape, foco, resize/cancel, cierre si desaparece origen; nunca carga de usuarios. |
| Vestuario/color | Ningún recolor productivo | Catálogo de imágenes precompuestas del original | Manifest de variantes permitido; imagen neutra/texto | Selección válida conserva recomendación semántica; fallo de asset no rompe sección. |

## Registro confiable propuesto

La siguiente estructura es un **manifest de diseño**, no se importa desde el runtime y no es un ejemplo ExperienceConfig:

```json
{
  "proposalVersion": "02.0",
  "familyId": "editorial",
  "creativeFamilyCode": "CC-F01",
  "directionId": "nocturna",
  "status": "proposal",
  "implementationId": null,
  "techniques": [
    {
      "id": "editorial-nocturna-mailing",
      "version": "0.1.0-proposal",
      "status": "planned",
      "implementationId": null,
      "requiredRoles": ["flap", "pocket", "card", "seal"],
      "requiredCapabilities": ["css-transforms"],
      "compatibleProfiles": ["immersive", "subtle"],
      "assetManifestId": "editorial-nocturna-reference-v24",
      "assetStatus": "pending-rights",
      "fallbackId": "none"
    }
  ]
}
```

Cada técnica futura declara roles, versiones de vistas compatibles, recursos opcionales/obligatorios, dependencias, perfiles y fallback. El resolver solo acepta IDs presentes en código confiable, verifica familia/dirección/versiones, medios cleared para el uso requerido y soporte real; diagnóstico si falta algo. No importa scripts desde JSON. Funciones create/prepare/play/pause/resume/cancel/dispose y ownership de handles pertenecen al código; el controller conserva generación y preferencias. Assets se resuelven por manifest, nunca por ruta arbitraria que envíe el cliente. Una técnica no autoriza una capacidad comercial.

## Presets cromáticos y tipográficos

Fuentes de propuesta: [sistemas visuales](referencia/documentacion/02-sistemas-visuales-propuestas.md) y [paletas originales](referencia/documentacion/paletas-propuestas.json). No se aprobaron colores, fuentes ni nombres comerciales como definitivos.

Paletas propuestas: Champagne, Plata, Esmeralda, Borgoña, Zafiro, Amatista, Cobre. Selección futura por IDs estables y versión del manifest, no por un único accent. Cubrir roles de fondo/superficie/papel, tinta/tinta secundaria, acento/contraste, bordes, sello y planos; el manifest entregado es referencia para completar la tabla exacta. Contraste de texto/controles y estados de foco requiere medición independiente, también con imagen de fondo.

| Grupo propuesto | Display / cuerpo | Estado |
| --- | --- | --- |
| Alta moda | Bodoni Moda / Jost | Propuesta; archivos/licencias no incluidos |
| Romántica | Cormorant Garamond / DM Sans | Igual |
| Revista | Newsreader / Manrope | Igual |
| Monumental | Prata / Inter | Igual |
| Clásica | Playfair Display / Lato | Igual |
| Tradicional | Libre Baskerville / Plus Jakarta Sans | Igual |

Usar stacks de sistema en pruebas del núcleo. Autorizar familias, pesos, archivos/licencias y estrategia local antes de descargar o integrar fuentes. El token agrupa todo el sistema; cambiar fontPreset no cambia contenido ni módulos. No convertir propuestas artísticas en enums del registro hasta revisión. Los IDs experimentales de laboratorio no se publican como presets Editorial aprobados.
