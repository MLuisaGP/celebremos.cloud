import {resolveSceneCoverage} from './scene-coverage.js';
import {validateConfig,createRegistry} from './validation.js';
import {formatEventDate} from './event-date.js';
import {assetAllowed} from './asset-policy.js';
// One internal model serves both contracts. Authored configs are never changed.
export function createRenderPlan(config,options={}) {
  const validation=validateConfig(config,options);
  if(!validation.ok)return {ok:false,diagnostics:validation.diagnostics};
  const registry=options.registry||createRegistry(config.schemaVersion),v3=config.schemaVersion==='1.0.0-draft.3';
  const manifest=registry.assetManifests.find(m=>m.manifestId===config.assets.manifestId&&m.version===config.assets.version);
  const resources=[],diagnostics=[...validation.diagnostics];
  const serve=id=>manifest?.assets.find(a=>a.id===id&&(config.schemaVersion==='1.0.0-draft.2'?a.rights?.status==='cleared':assetAllowed(a,options))&&a.metadataStatus==='measured'&&a.variants?.length&&a.variants.every(v=>typeof v.integrity==='string'&&/^[a-f0-9]{64}$/i.test(v.integrity)));
  const sections=config.sections.filter(s=>s.enabled).map(s=>{
    const section={...structuredClone(s),content:structuredClone(config.content[s.contentKey])};
    if(v3&&['hero','date'].includes(s.type)){
      section.content.startsAt=validation.eventDate?.valid?config.event.startsAt:null;
      section.dateLabel=formatEventDate(section.content.startsAt,config.event.timezone,config.event.locale);
      section.timezone=config.event.timezone;
    }
    if(validation.fallbacks?.[s.id])section.variant=validation.fallbacks[s.id];
    if(section.content.cover){const asset=serve(section.content.cover.assetId);if(asset)section.media=structuredClone(asset.variants[0]);}
    return section;
  });
  const scan=value=>{if(!value||typeof value!=='object')return;for(const [key,item]of Object.entries(value)){if(key==='assetId'&&item){if(serve(item))resources.push(item);else diagnostics.push({code:'RESOURCE_NOT_SERVABLE',path:'/content',message:item+': pending resource.',severity:'warning'});}else if(typeof item==='object')scan(item);}};
  sections.forEach(s=>scan(s.content));
  if(config.template.familyId==='editorial')sections.forEach((section,index)=>{section.nextSectionId=sections[index+1]?.id||null;});
  const coverage=resolveSceneCoverage(config,sections);
  const tokens=v3?{...validation.appearance.palettePreset?.tokens,...config.tokens}:structuredClone(config.tokens);
  return {ok:true,diagnostics,sections,...coverage,navigation:sections.map(s=>({id:s.id,label:s.content.title||s.content.name||s.type})),resources:[...new Set(resources)],presentationId:validation.template.implementationId,tokens,appearance:validation.appearance,profile:structuredClone(config.experience.profile),executionMode:'static-direct-lab',context:'lab'};
}
