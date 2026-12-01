// Compatibility is pinned to family release AND reference version, not ID alone.
export function resolveAppearance(config,registry,template,error) {
  const direction=config.template.direction;
  const specs=[['direction','directions','directionRefs'],['palettePreset','palettePresets','palettePresetRefs'],['typographyPreset','typographyPresets','typographyPresetRefs']];
  const resolved={};
  for(const [field,group,allowed]of specs){
    const ref=config.template[field],entry=registry[group]?.find(x=>x.id===ref.id&&x.version===ref.version);
    if(!entry||!entry.familyIds.includes(config.template.familyId)||!template?.[allowed]?.some(x=>x.id===ref.id&&x.version===ref.version)||(entry.directionIds&&!entry.directionIds.includes(direction.id)))error('INCOMPATIBLE_APPEARANCE','/template/'+field,'Referencia/version incompatible con familia y direccion.');
    else resolved[field]=entry;
  }
  return resolved;
}
