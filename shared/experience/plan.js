import { resolveSceneCoverage } from './scene-coverage.js';
﻿import { validateConfig, createRegistry } from './validation.js';
// Semantic scene targets are stable. Future moments/layers/timelines belong to a
// registered scene adapter's private state, not duplicated sections or DOM copies.
export function createRenderPlan(config,{registry=createRegistry(),context='lab'}={}) {
  const validation=validateConfig(config,{registry,context});
  if(!validation.ok)return {ok:false,diagnostics:validation.diagnostics};
  const sections=config.sections.filter(s=>s.enabled).map(s=>({...structuredClone(s),content:structuredClone(config.content[s.contentKey])}));
  const {scenes,informationalSections}=resolveSceneCoverage(config,sections);
  const manifest=registry.assetManifests.find(m=>m.manifestId===config.assets.manifestId&&m.version===config.assets.version);
  const resources=[],diagnostics=[];
  const scan=(value)=>{if(!value||typeof value!=='object')return;for(const [key,item]of Object.entries(value)){if(key==='assetId'&&item){const asset=manifest.assets.find(a=>a.id===item);if(asset?.rights?.status==='cleared'&&asset.metadataStatus==='measured'&&asset.variants.every(v=>typeof v.integrity==='string'&&/^[a-f0-9]{64}$/i.test(v.integrity)))resources.push(item);else diagnostics.push({code:'RESOURCE_NOT_SERVABLE',path:'/content',message:`${item}: no se carga un recurso pendiente.`,severity:'warning'});}else if(typeof item==='object')scan(item);}};
  sections.forEach(s=>scan(s.content));
  return {ok:true,diagnostics,sections,scenes,informationalSections,navigation:sections.map(s=>({id:s.id,label:s.content.title||s.content.name||s.type})),resources:[...new Set(resources)],presentationId:validation.template.implementationId,tokens:structuredClone(config.tokens),profile:structuredClone(config.experience.profile),executionMode:'static-direct-lab',context:'lab'};
}
