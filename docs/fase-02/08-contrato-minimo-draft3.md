# Revisión mínima propuesta: ExperienceConfig 1.0.0-draft.3

**Pendiente de aprobación explícita. No aplicada al runtime.** La decisión ejecutiva reemplaza la opción anterior de inferir dirección: será explícita y registrada. CC-F01 es la referencia creativa del registro, no otra familia. Familia técnica: `editorial`.

## Diff y ejemplo concretos

- [Diff del schema](propuesta-draft3/schema.diff).
- [Schema completo propuesto](propuesta-draft3/config.schema.proposed.json).
- [Configuración completa de ejemplo](propuesta-draft3/config-example.proposed.json).
- [Delta de registros propuesto](propuesta-draft3/registries.delta.proposed.json), no es un reemplazo completo del registro actual.

| Ruta | Cambio propuesto | Regla |
| --- | --- | --- |
| schemaVersion, $id y referencias de registryVersion | `1.0.0-draft.3` | Validador/registro por versión; draft.2 no se reinterpreta. |
| event.startsAt | Fecha semántica única, requerida como propiedad, string ISO con offset o null | Null solo en borrador incompleto. Publicación exige fecha válida y zona coherente. No se borra al retirar una sección visual. |
| content.hero.startsAt | Retirar | Hero consume event.startsAt, igual que la sección date. Rechazar copias divergentes. Las fechas de ítems de itinerario siguen siendo horarios propios. |
| template.direction | `{id,version}` | Referencia obligatoria registrada, compatible con familia/version. Nunca inferida del color. |
| template.palettePreset | `{id,version}` | Sistema cromático completo, compatible con dirección; no aprobación de hex de arte. |
| template.typographyPreset | `{id,version}` | Sistema completo versionado, no solo font-family. |
| content.* → dateContent | `{title,source:"event-start"}` | No acepta fecha propia ni expresión a evaluar. El resolver conoce event-start en código. |
| sections[].type | Registrar `date` | `enabled:false` elimina la vista, no el dato event.startsAt. Sin módulo funcional/comercial nuevo. |

Ejemplo abreviado de las nuevas referencias (el archivo enlazado contiene toda la configuración):

```json
{
  "schemaVersion": "1.0.0-draft.3",
  "event": {
    "typeId": "wedding",
    "locale": "es-MX",
    "timezone": "America/Mexico_City",
    "startsAt": "2027-06-12T17:00:00-06:00"
  },
  "template": {
    "familyId": "editorial",
    "version": "0.2.0-proposal",
    "registryVersion": "1.0.0-draft.3",
    "direction": {"id":"nocturna","version":"0.1.0-proposal"},
    "palettePreset": {"id":"nocturna-base-v24","version":"0.1.0-proposal"},
    "typographyPreset": {"id":"nocturna-system-v24","version":"0.1.0-proposal"}
  }
}
```

Ese fragmento no es una configuración completa. Los presets base-v24/system-v24 son referencias propuestas pendientes, no recursos autorizados ni implementaciones. El ejemplo completo usa manifest vacío, sin foto ni audio; describe la estructura objetivo, **no se puede renderizar con el validador actual**. Para ensayar con retrato se necesita un manifest autorizado y cover por assetId. Variantes propuestas: portrait-full, portrait-close y type-only; la apertura se alinea con la composición mediante su variantId registrado.

La forma genérica actual de tokens se conserva; validación semántica de familia rechazará tokens desconocidos, fontPreset duplicado y overrides cromáticos no permitidos. Editorial toma su sistema de referencias de template; el ejemplo solo conserva spacingScale. No introducir 15 colores libres para representar una paleta completa. Las referencias versionadas se resolverán contra imports propios, nunca contra CSS, HTML, scripts o URLs enviadas por el visitante.

## Registros y adaptación afectados

Registro de familias: editorial/CC-F01 y versiones de dirección. Registros de presets cromáticos/tipográficos: versión, compatibilidad, roles y estado de aprobación. Presentaciones: clave familia/version/dirección/tipo/variante → función propia y roles. Contenido: dateContent y nueva fuente temporal. Aperturas: editorial-two-piece, perfiles immersive/subtle, variantes alineadas con hero y fallback none. Movimiento: editorial-native-pilot y enlace natural hero→date por roles; si fecha se retira, omitir passage. No se concede permiso productivo por tener un ID registrado.

No hace falta añadir un campo JSON para curvas/keyframes/rectángulos: el preset confiable contiene bindings de tipos hero/date, ambos únicos en este corte. Si se requirieran múltiples fechas o endpoints arbitrarios después, se propondría otra revisión, no selectores libres ahora. La llegada date→RSVP será discreta/estática hasta recibir nueva especificación; el ejemplo usa defaultTransition none y no afirma un morph continuo.

El ejemplo selecciona navegación document y autoavance false para scroll natural. El controller actual vincula apertura inmersiva a navegación scenes: la integración futura deberá desacoplar apertura temporal de navegación documental, preservando skip/reduced/pausas y tests. Esta adaptación no se ejecuta en la preparación actual y no se oculta como capacidad ya disponible.

## Compatibilidad y migración propuestas

1. Despachar por schemaVersion: draft.2 conserva schema, registro, fixtures y comportamiento originales; draft.3 se añade tras aprobación. No aceptar draft.3 usando el runtime actual.
2. Migración pura y optativa, con copia del original: mover hero.startsAt a event.startsAt, retirarlo del hero; preservar contentKey/section.id/configId, contenido, comercio y módulos. Si hay múltiples heroes o fecha inválida/conflictiva, diagnóstico y sin migración parcial. Null permanece incompleto; no inventar fecha.
3. Familias técnicas: mapa explícito hacia dirección técnica y presets legacy versionados. Conservar accent/background/text como overrides legacy permitidos; traducir tokens.fontPreset a typographyPreset y retirarlo. No migrar una familia técnica a Editorial automáticamente. Una referencia desconocida requiere decisión, no heurística.
4. Editorial draft.2 planned, sin implementación: solicitar selección explícita de dirección/presets si no hay mapa confiable. La activación de date es optativa; preservar fecha semántica incluso con vista apagada.
5. Mantener snapshot original para rollback. No prometer conversión inversa sin pérdida de prestaciones nuevas. No migrar al cargar ni subir datos a servicios remotos.

## Validación pendiente y revisión ya ejecutada

Se ejecutó `node test-support/review-draft3-proposal.mjs`: el ejemplo cumple el schema propuesto, faltas de referencias fallan, fechas duplicadas en hero/date fallan, retirar date conserva event.startsAt, draft.2 rechaza el ejemplo y su fixture existente sigue válida. **Solo revisión estructural de documentos**, no implementación del contrato ni aceptación de presets. El schema mantiene la separación actual entre estructura y semántica: string de fecha se valida además como calendario ISO real, offset y zona en el validador futuro.

Después de aprobar: tests de referencias desconocidas/versiones, dirección mezclada, recursos pending, presets incompatibles, fechas imposibles/null/publicación y timezone/DST; validación de cada contenido contra su tipo; migración sin efectos/parcialidad, conservación de comercio/IDs/estado y compatibilidad de fixtures draft.2. Mantener P01–P12 y pruebas negativas de permisos. No ampliar tipos historia/galería/etc. en esta revisión mínima.
