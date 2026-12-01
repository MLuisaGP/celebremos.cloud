// Deterministic new-version snapshot. Never overwrites draft.2.
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const registry=JSON.parse(JSON.stringify(read('shared/experience/registries.json')).replaceAll('1.0.0-draft.2','1.0.0-draft.3'));
const reference=(id,version='0.1.0')=>({id,version});
const system={id:'technical-system',version:'0.1.0',familyIds:['technical-neutral','technical-framed','technical-motion'],directionIds:['technical-base'],fontStack:'system-ui, sans-serif',status:'technical'};
registry.directions=[{...reference('technical-base'),familyIds:system.familyIds,status:'technical'},{...reference('nocturna'),familyIds:['editorial'],status:'experimental'},{...reference('intima'),familyIds:['editorial'],status:'exploration'},{...reference('de-autor'),familyIds:['editorial'],status:'exploration'}];
registry.palettePresets=[{...reference('technical-base'),familyIds:system.familyIds,directionIds:['technical-base'],tokens:{accent:'#704050',background:'#FFFAF7',text:'#382B35'},status:'technical'},
 {...reference('nocturna-base-v24'),familyIds:['editorial'],directionIds:['nocturna'],tokens:{accent:'#C8AA79',background:'#15151A',text:'#F2E9D8'},status:'reference-experimental',approval:'technical-reference-only'}];
registry.typographyPresets=[system,{...reference('nocturna-system-v24'),familyIds:['editorial'],directionIds:['nocturna'],fontStack:'Baskerville, "Times New Roman", serif',bodyStack:'Arial, sans-serif',status:'reference-experimental'}];
for(const template of registry.templates.filter(t=>t.familyId.startsWith('technical-'))){
 template.directionRefs=[reference('technical-base')];template.palettePresetRefs=[reference('technical-base')];template.typographyPresetRefs=[reference('technical-system')];
 delete template.tokens.fontPreset;
 template.sections.push({type:'date',variantIds:[template.familyId==='technical-framed'?'framed':'calendar'],min:0,max:1});
}
const base=structuredClone(registry.templates.find(t=>t.familyId==='technical-neutral'));
Object.assign(base,{familyId:'editorial',version:'0.2.0',creativeCode:'CC-F01',status:'experimental',implementationId:'editorial-nocturna-static',directionRefs:[reference('nocturna')],palettePresetRefs:[reference('nocturna-base-v24')],typographyPresetRefs:[reference('nocturna-system-v24')],assetManifest:{manifestId:'editorial-technical-assets',version:'0.1.0'},tokens:{spacingScale:{enum:['comfortable','compact']}},sections:[{type:'hero',variantIds:['portrait-full','portrait-close','type-only'],fallbackVariantId:'type-only',min:1,max:1},{type:'date',variantIds:['editorial-date'],min:0,max:1},{type:'rsvp',variantIds:['inline-form'],min:0,max:1}],moduleVersions:base.moduleVersions.filter(m=>['invitation','rsvp'].includes(m.id))});
base.profiles.forEach(p=>{if(p.id!=='essential')p.openingIds.push('editorial-two-piece');});
base.motionPresetIds.push('editorial-native-pilot');
registry.templates=registry.templates.filter(t=>t.familyId!=='editorial');registry.templates.push(base);
registry.assetManifests.push({manifestId:'editorial-technical-assets',version:'0.1.0',familyIds:['editorial'],directionIds:['nocturna'],assets:[structuredClone(registry.assetManifests.find(m=>m.manifestId==='technical-motion-assets').assets.find(a=>a.id==='lab-portrait'))]});
registry.narrative.openings.push({id:'editorial-two-piece',version:'0.1.0-proposal',status:'technical-contract-only',variantIds:['portrait-full','portrait-close','type-only'],motionRequired:true,fallbackId:'none',familyIds:['editorial'],directionIds:['nocturna']});
registry.narrative.motionPresets.push({id:'editorial-native-pilot',version:'0.1.0-proposal',status:'technical-contract-only',familyIds:['editorial'],directionIds:['nocturna']});
registry.narrative.profiles.forEach(p=>{if(p.id!=='essential'){p.openingIds.push('editorial-two-piece');p.motionPresetIds.push('editorial-native-pilot');}});
fs.writeFileSync('shared/experience/registries.draft3.json',JSON.stringify(registry,null,2)+'\n');
const schema=read('docs/fase-02/propuesta-draft3/config.schema.proposed.json');schema.title='ExperienceConfig 1.0.0-draft.3 - experimental core';
fs.writeFileSync('shared/experience/config.draft3.schema.json',JSON.stringify(schema,null,2)+'\n');
