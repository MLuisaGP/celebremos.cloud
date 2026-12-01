import { inspectJson } from './schema-validator.js';
import { validateConfig, createRegistry } from './validation.js';
export function normalizeConfig(config) {
  const unsafe=inspectJson(config);if(unsafe.length)throw new TypeError(unsafe[0].message);
  const sort=(value)=>Array.isArray(value)?value.map(sort):value!==null&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,sort(value[k])])):value;
  return sort(config);
}
export function canonicalConfig(config) {
  const normalized=normalizeConfig(config);delete normalized.configId;delete normalized.revision;
  return JSON.stringify(normalized);
}
export async function configDigest(config) {
  const bytes=new TextEncoder().encode(canonicalConfig(config));
  const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export function setModuleEnabled(config,id,enabled,options={}) {
  const before=validateConfig(config,options);if(!before.ok)return {ok:false,diagnostics:before.diagnostics,config};
  const registry=options.registry||createRegistry(config.schemaVersion);
  const module=config.modules.find(m=>m.id===id);
  const fail=(code,message)=>({ok:false,config,diagnostics:[{code,path:'/modules',message,severity:'error'}]});
  if(!module||typeof enabled!=='boolean')return fail('INVALID_MODULE_OPERATION','Módulo o estado no válido.');
  if(module.enabled===enabled)return {ok:true,config,diagnostics:[]};
  if(!enabled){
    const blockers=config.modules.filter(m=>m.enabled&&m.id!==id&&registry.modules.find(entry=>entry.id===m.id&&entry.version===m.version)?.dependencies.some(dep=>dep.id===id));
    if(blockers.length)return fail('ACTIVE_DEPENDENTS',`Desactiva primero: ${blockers.map(m=>m.id).join(', ')}. No se aplicó ningún cambio.`);
  }
  const next=structuredClone(config);next.modules.find(m=>m.id===id).enabled=enabled;
  // This explicit editor transaction changes flags together; externally invalid payloads remain invalid.
  for(const section of next.sections)if(section.moduleId===id)section.enabled=enabled;
  next.revision++;
  const result=validateConfig(next,{...options,registry});
  return result.ok?{ok:true,config:next,diagnostics:[]}:{ok:false,config,diagnostics:result.diagnostics};
}
export function migrateDraft1(original,{registry=createRegistry(),assetManifestRef}={}) {
  const fail=(message)=>({ok:false,original,diagnostics:[{code:'MIGRATION_BLOCKED',path:'',message,severity:'error'}]});
  if(inspectJson(original).length)return fail('Entrada no segura.');
  if(original.schemaVersion!=='1.0.0-draft.1')return fail('No existe ruta de migración para esta versión.');
  if(!assetManifestRef)return fail('Se requiere un manifiesto registrado; no se inventan recursos ni derechos.');
  const next=structuredClone(original),version='0.1.0-proposal',ref=id=>({id,version});
  next.schemaVersion='1.0.0-draft.2';next.revision++;next.template.registryVersion='1.0.0-draft.2';next.assets=structuredClone(assetManifestRef);
  next.experience={registry:{id:'experience-core',version:'1.0.0-draft.2'},profile:ref('essential'),opening:{...ref('none'),variantId:'none',assetIds:[]},motionPreset:ref('none'),defaultTransition:ref('none'),navigation:{mode:'document',directAccess:'always',autoAdvance:{enabled:false,start:'explicit',dwellPreset:ref('reading-standard'),resumeAfterInteraction:'explicit'}},scenes:[],audio:{enabled:false,musicAssetId:null,initialVolume:0.25,initialMuted:true,sfx:{enabled:false,eventPreset:ref('ui-soft'),assetId:null}},accessibility:{respectReducedMotion:true,controlsPreset:ref('accessible-standard'),announcerPreset:ref('polite-scene-changes'),reducedMotion:{profile:ref('essential'),navigationMode:'document',opening:ref('none'),motionPreset:ref('none'),transition:ref('none'),autoAdvance:false,audio:false}},compatibility:{policy:ref('progressive-safe')}};
  const result=validateConfig(next,{registry});
  return result.ok?{ok:true,original,config:normalizeConfig(next),diagnostics:[]}:{ok:false,original,diagnostics:result.diagnostics};
}
