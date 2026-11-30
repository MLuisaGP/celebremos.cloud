import schema from './config.schema.json' with { type: 'json' };
import catalog from './registries.json' with { type: 'json' };
import { checkSchema, inspectJson } from './schema-validator.js';
export { schema };
export const createRegistry = () => structuredClone(catalog);
const contentSchemas = Object.fromEntries(['hero','program','location','rsvp'].map(id=>[id,schema.$defs[id+'Content']]));
// Drafts still require the safe identity/control scaffold; only event content may be incomplete.
const relaxContent=(value)=>{
  if(Array.isArray(value))return value.map(relaxContent);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([key])=>key!=='required'&&key!=='minLength').map(([key,item])=>[key,relaxContent(item)]));
  return value;
};
const draftSchema=structuredClone(schema);
for(const type of ['hero','program','location','rsvp'])draftSchema.$defs[type+'Content']=relaxContent(schema.$defs[type+'Content']);
const draftContentSchemas=Object.fromEntries(['hero','program','location','rsvp'].map(id=>[id,draftSchema.$defs[id+'Content']]));
function validDate(value, timezone) {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return false;
  const date = new Date(value); if (!Number.isFinite(date.getTime())) return false;
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date).map(x=>[x.type,x.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`===value.slice(0,19);
}
export function validateConfig(config, {registry=catalog, context='lab', purpose='preview'}={}) {
  const diagnostics=inspectJson(config);
  if(diagnostics.length) return {ok:false,diagnostics};
  const draft=purpose==='draft';
  const activeSchema=draft?draftSchema:schema;
  diagnostics.push(...checkSchema(config,activeSchema));
  if(diagnostics.length) return {ok:false,diagnostics};
  const error=(code,path,message)=>diagnostics.push({code,path,message,severity:'error'});
  if(context!=='lab') error('PRODUCTION_UNAVAILABLE','', '01A solo admite el laboratorio local; no hay adaptadores productivos.');
  const template=registry.templates.find(t=>t.familyId===config.template.familyId&&t.version===config.template.version);
  if(!template) error('UNKNOWN_TEMPLATE_VERSION','/template','Familia o versión desconocida.');
  else if(!template.implementationId||!template.supportedConfigVersions?.includes(config.schemaVersion)) error('TEMPLATE_NOT_IMPLEMENTED','/template','Familia declarativa sin renderer técnico compatible.');
  const sectionMap=new Map(), moduleMap=new Map();
  config.sections.forEach((s,i)=>{if(sectionMap.has(s.id))error('DUPLICATE_SECTION',`/sections/${i}/id`,'ID repetido.');sectionMap.set(s.id,s);});
  config.modules.forEach((m,i)=>{if(moduleMap.has(m.id))error('DUPLICATE_MODULE',`/modules/${i}/id`,'ID repetido.');moduleMap.set(m.id,m);});
  if(!registry.narrative.profiles.some(p=>p.id===config.experience.profile.id&&p.version===config.experience.profile.version))error('UNKNOWN_PROFILE','/experience/profile','Perfil no registrado.');
  if(config.experience.registry.id!==registry.narrative.registryId||config.experience.registry.version!==registry.narrative.version||config.template.registryVersion!==registry.version)error('UNKNOWN_REGISTRY','/experience/registry','Versión de registro no compatible.');
  let timezoneValid=true;
  try{new Intl.DateTimeFormat('es-MX',{timeZone:config.event.timezone}).format();}catch{timezoneValid=false;error('INVALID_TIMEZONE','/event/timezone','Zona IANA inválida.');}
  if(!['wedding','quinceanera','birthday-family','shower','corporate','other'].includes(config.event.typeId))error('UNKNOWN_EVENT_TYPE','/event/typeId','Tipo no registrado.');
  if(config.event.typeId==='other'&&!config.event.typeLabel)error('MISSING_TYPE_LABEL','/event/typeLabel','Otro requiere etiqueta.');
  if(template?.supportedEventTypeIds&&!template.supportedEventTypeIds.includes(config.event.typeId))error('INCOMPATIBLE_EVENT','/event/typeId','Plantilla incompatible con este evento.');
  if(template?.tokens){
    for(const [key,value] of Object.entries(config.tokens)){const rule=Object.hasOwn(template.tokens,key)?template.tokens[key]:undefined;if(!rule||(rule.type==='hex-color'&&!/^#[0-9a-f]{6}$/i.test(value))||(rule.enum&&!rule.enum.includes(value)))error('INVALID_TOKEN',`/tokens/${key}`,'Token no admitido por el manifest.');}
    for(const key of Object.keys(template.tokens))if(!Object.hasOwn(config.tokens,key))error('MISSING_TOKEN',`/tokens/${key}`,'Falta token del manifest.');
  }
  config.modules.forEach((m,i)=>{
    const entry=registry.modules.find(x=>x.id===m.id&&x.version===m.version);
    if(!entry){error('UNKNOWN_MODULE',`/modules/${i}`,'Módulo o versión no registrados.');return;}
    diagnostics.push(...checkSchema(m.options,entry.optionsSchema,`/modules/${i}/options`));
    if(!entry.eventTypeIds.includes(config.event.typeId)||!entry.configVersions.includes(config.schemaVersion))error('INCOMPATIBLE_MODULE',`/modules/${i}`,'Módulo incompatible.');
    if(!m.enabled)return;
    if(!template?.moduleVersions?.some(x=>x.id===m.id&&x.version===m.version))error('TEMPLATE_MODULE_UNSUPPORTED',`/modules/${i}`,'Módulo no soportado por esta plantilla.');
    if(!entry.implementations.labAdapterId)error('MODULE_NOT_IMPLEMENTED',`/modules/${i}`,'Sin adaptador de laboratorio.');
    for(const dep of entry.dependencies){const selected=moduleMap.get(dep.id);if(!selected?.enabled||selected.version!==dep.version)error('MISSING_DEPENDENCY',`/modules/${i}`,`Requiere ${dep.id}@${dep.version}.`);}
    for(const conflict of entry.conflicts)if(moduleMap.get(conflict)?.enabled)error('MODULE_CONFLICT',`/modules/${i}`,`Incompatible con ${conflict}.`);
  });
  // Inspect the registered graph, including disabled nodes: cycles cannot hide in a catalog.
  const visiting=new Set(),visited=new Set();
  const visit=(entry)=>{const key=entry.id+'@'+entry.version;if(visiting.has(key)){error('CYCLIC_DEPENDENCY','/modules',`Ciclo en ${key}.`);return;}if(visited.has(key))return;visiting.add(key);for(const dep of entry.dependencies){const target=registry.modules.find(m=>m.id===dep.id&&m.version===dep.version);if(!target)error('UNKNOWN_DEPENDENCY','/modules',`Dependencia no registrada: ${dep.id}.`);else visit(target);}visiting.delete(key);visited.add(key);};
  registry.modules.forEach(visit);
  const usedContent=new Set();
  config.sections.forEach((s,i)=>{
    usedContent.add(s.contentKey);
    if(!Object.hasOwn(config.content,s.contentKey)){if(!draft)error('MISSING_CONTENT',`/sections/${i}/contentKey`,'Contenido ausente.');return;}
    const shapes=draft?draftContentSchemas:contentSchemas;
    const cs=Object.hasOwn(shapes,s.type)?shapes[s.type]:undefined;if(!cs)error('UNKNOWN_SECTION_TYPE',`/sections/${i}/type`,'Tipo no registrado.');else diagnostics.push(...checkSchema(config.content[s.contentKey],cs,`/content/${s.contentKey}`));
    const manifest=template?.sections?.find(x=>x.type===s.type);
    if(!manifest?.variantIds.includes(s.variant))error('INCOMPATIBLE_VARIANT',`/sections/${i}/variant`,'Variante no admitida.');
    if(s.moduleId&&(!moduleMap.has(s.moduleId)||(s.enabled&&!moduleMap.get(s.moduleId).enabled)))error('INACTIVE_SECTION_MODULE',`/sections/${i}/moduleId`,'Sección activa sin módulo habilitado.');
    if(['program','location','rsvp'].includes(s.type)&&s.moduleId!=={'program':'event-program','location':'event-location',rsvp:'rsvp'}[s.type])error('SECTION_MODULE_MISMATCH',`/sections/${i}/moduleId`,'El tipo exige su módulo funcional.');
    const content=config.content[s.contentKey];
    if(timezoneValid){for(const date of [content.startsAt,...(Array.isArray(content.items)?content.items.map(x=>x?.startsAt):[])])if(date!==undefined&&date!==null&&!validDate(date,config.event.timezone))error('INVALID_EVENT_DATE',`/content/${s.contentKey}`,'Fecha inexistente u offset incompatible con la zona.');}
  });
  for(const key of Object.keys(config.content))if(!usedContent.has(key))error('UNREFERENCED_CONTENT',`/content/${key}`,'Bloque sin sección declarada.');
  if(template?.sections)for(const rule of template.sections){const count=config.sections.filter(s=>s.enabled&&s.type===rule.type).length;if(count>rule.max)error('SECTION_CARDINALITY','/sections','Demasiadas secciones del mismo tipo.');if(!draft&&count<rule.min)error('SECTION_MINIMUM','/sections',`Se requiere ${rule.min} secci?n ${rule.type}.`);}
  if(!draft){
    const requiredViews={invitation:'hero','event-program':'program','event-location':'location',rsvp:'rsvp'};
    for(const module of config.modules.filter(m=>m.enabled))if(Object.hasOwn(requiredViews,module.id)&&!config.sections.some(s=>s.enabled&&s.type===requiredViews[module.id]))error('MODULE_SECTION_REQUIRED','/sections',module.id+' requiere una superficie directa habilitada.');
  }
  if(!moduleMap.get('invitation')?.enabled)error('MISSING_INVITATION','/modules','La experiencia técnica requiere invitation.');
  const narrativeRef=(group,ref,path)=>{const entry=registry.narrative[group].find(x=>x.id===ref.id&&x.version===ref.version);if(!entry)error('UNKNOWN_EXPERIENCE_REF',path,'Referencia narrativa desconocida.');return entry;};
  const e=config.experience;
  const profile=narrativeRef('profiles',e.profile,'/experience/profile');
  const opening=narrativeRef('openings',e.opening,'/experience/opening');
  narrativeRef('motionPresets',e.motionPreset,'/experience/motionPreset');narrativeRef('transitions',e.defaultTransition,'/experience/defaultTransition');narrativeRef('dwellPresets',e.navigation.autoAdvance.dwellPreset,'/experience/navigation/autoAdvance/dwellPreset');narrativeRef('controlsPresets',e.accessibility.controlsPreset,'/experience/accessibility/controlsPreset');narrativeRef('announcerPresets',e.accessibility.announcerPreset,'/experience/accessibility/announcerPreset');narrativeRef('compatibilityPolicies',e.compatibility.policy,'/experience/compatibility/policy');narrativeRef('sfxPresets',e.audio.sfx.eventPreset,'/experience/audio/sfx/eventPreset');
  if(profile&&(!profile.navigationModes.includes(e.navigation.mode)||!profile.openingIds.includes(e.opening.id)||!profile.motionPresetIds.includes(e.motionPreset.id)))error('INCOMPATIBLE_PROFILE','/experience','Combinación no admitida por el perfil.');
  if(opening&&!opening.variantIds.includes(e.opening.variantId))error('INCOMPATIBLE_OPENING','/experience/opening','Variante de apertura no admitida.');
  if(e.opening.id==='none'&&e.opening.assetIds.length)error('INVALID_NONE_OPENING','/experience/opening','none no admite recursos.');
  const tp=template?.profiles?.find(p=>p.id===e.profile.id&&p.version===e.profile.version);
  if(!tp?.navigationModes.includes(e.navigation.mode)||!tp?.openingIds.includes(e.opening.id)||!template?.motionPresetIds?.includes(e.motionPreset.id)||!template?.transitionIds?.includes(e.defaultTransition.id))error('TEMPLATE_EXPERIENCE_UNSUPPORTED','/experience','La plantilla no admite esta experiencia.');
  if((e.navigation.mode==='document'||e.profile.id==='essential')&&e.navigation.autoAdvance.enabled)error('AUTO_ADVANCE_FORBIDDEN','/experience/navigation','No se permite auto en documento/essential.');
  const reduced=e.accessibility.reducedMotion;
  for(const [group,value] of [['profiles',reduced.profile],['openings',reduced.opening],['motionPresets',reduced.motionPreset],['transitions',reduced.transition]])narrativeRef(group,value,'/experience/accessibility/reducedMotion');
  if(reduced.profile.id!=='essential'||[reduced.opening.id,reduced.motionPreset.id,reduced.transition.id].some(id=>id!=='none'))error('INVALID_REDUCED_FALLBACK','/experience/accessibility/reducedMotion','Fallback obligatorio: essential/document/none.');
  const sceneIds=new Set(),targets=new Set();
  e.scenes.forEach((s,i)=>{if(sceneIds.has(s.id)||targets.has(s.sectionId))error('DUPLICATE_SCENE',`/experience/scenes/${i}`,'ID o sectionId duplicado.');sceneIds.add(s.id);targets.add(s.sectionId);const section=sectionMap.get(s.sectionId);if(!section)error('MISSING_SCENE_SECTION',`/experience/scenes/${i}`,'La sección no existe.');const kind=narrativeRef('sceneTypes',{id:s.typeId,version:s.version},`/experience/scenes/${i}`);if(kind&&(!kind.allowedAdvance.includes(s.advance)||(kind.requiresModule&&!section?.moduleId)))error('INVALID_SCENE_KIND',`/experience/scenes/${i}`,'Escena interactiva requiere módulo y avance manual.');narrativeRef('transitions',s.transition,`/experience/scenes/${i}/transition`);if(!template?.transitionIds?.includes(s.transition.id))error('INCOMPATIBLE_TRANSITION',`/experience/scenes/${i}/transition`,'Transición incompatible.');if(section?.moduleId==='rsvp'&&s.advance!=='manual')error('INTERACTION_AUTO_ADVANCE',`/experience/scenes/${i}`,'El formulario no puede autoavanzar.');});
  const assets=registry.assetManifests.find(a=>a.manifestId===config.assets.manifestId&&a.version===config.assets.version);
  if(!assets)error('UNKNOWN_ASSET_MANIFEST','/assets','Manifiesto no registrado.');
  if(template?.assetManifest&&(template.assetManifest.manifestId!==config.assets.manifestId||template.assetManifest.version!==config.assets.version))error('ASSET_MANIFEST_MISMATCH','/assets','Manifiesto incompatible con esta plantilla.');
  if(assets){
    if(assets.assets.length>100||new TextEncoder().encode(JSON.stringify(assets)).length>262144)error('ASSET_MANIFEST_LIMIT','/assets','L?mite de manifiesto excedido.');
    const ids=new Set();for(const asset of assets.assets){if(ids.has(asset.id))error('DUPLICATE_ASSET','/assets','ID de recurso duplicado.');ids.add(asset.id);const seen=new Set([asset.id]);let target=asset.fallbackAssetId;while(target){const next=assets.assets.find(a=>a.id===target);if(!next||seen.has(target)){error('INVALID_ASSET_FALLBACK','/assets','Fallback c?clico o inexistente.');break;}seen.add(target);target=next.fallbackAssetId;}}
  }
  const references=[];
  const collect=(value,path)=>{if(!value||typeof value!=='object')return;for(const [key,item]of Object.entries(value)){if(key==='assetId'&&item!==null)references.push({id:item,path:path+'/'+key});else if(key==='assetIds'&&Array.isArray(item))item.forEach((id,i)=>references.push({id,path:path+'/assetIds/'+i}));else collect(item,path+'/'+key);}};
  collect(config.content,'/content');collect(e.opening,'/experience/opening');e.scenes.forEach((s,i)=>collect(s,`/experience/scenes/${i}`));collect(e.audio.sfx,'/experience/audio/sfx');if(e.audio.musicAssetId)references.push({id:e.audio.musicAssetId,path:'/experience/audio/musicAssetId'});
  if(references.length>100)error('ASSET_REFERENCE_LIMIT','/assets','Máximo 100 referencias.');
  for(const ref of references)if(!assets?.assets.some(a=>a.id===ref.id))error('UNKNOWN_ASSET',ref.path,'Recurso no registrado; no se inventan derechos.');
  if(e.audio.enabled&&!e.audio.musicAssetId)error('MISSING_AUDIO','/experience/audio','Audio habilitado sin recurso.');
  if(e.audio.sfx.enabled&&!e.audio.sfx.assetId)error('MISSING_SFX','/experience/audio/sfx','Efecto sin recurso.');
  return {ok:diagnostics.length===0,diagnostics,template};
}
export function assessReadiness(config,options={}) {
  const draft=validateConfig(config,{...options,purpose:'draft'});
  const preview=validateConfig(config,{...options,purpose:'preview'});
  const registry=options.registry||catalog;
  const diagnostics=[...preview.diagnostics];
  if(preview.ok){
    const template=preview.template;
    if(template.status!=='verified')diagnostics.push({code:'PUBLICATION_TEMPLATE_UNVERIFIED',path:'/template',message:'La familia aún no está verificada para publicación.',severity:'error'});
    for(const section of config.sections.filter(s=>s.enabled))if(section.type==='hero'&&!config.content[section.contentKey]?.startsAt)diagnostics.push({code:'PUBLICATION_DATE_REQUIRED',path:'/content/'+section.contentKey+'/startsAt',message:'Se requiere fecha para publicación.',severity:'error'});
    for(const module of config.modules.filter(m=>m.enabled)){const entry=registry.modules.find(m=>m.id===module.id&&m.version===module.version);if(entry.status!=='verified'||!entry.implementations.productionAdapterId)diagnostics.push({code:'PUBLICATION_MODULE_UNVERIFIED',path:'/modules',message:`${module.id} no es productivo.`,severity:'error'});}
    const assets=registry.assetManifests.find(m=>m.manifestId===config.assets.manifestId&&m.version===config.assets.version);
    for(const asset of assets.assets)if(asset.rights?.status!=='cleared'||asset.metadataStatus!=='measured'||!asset.variants?.length||asset.variants.some(v=>!v.integrity))diagnostics.push({code:'PUBLICATION_ASSET_UNVERIFIED',path:'/assets',message:'Recursos sin derechos/integridad medidos.',severity:'error'});
  }
  return {draft:{accepted:draft.ok,complete:preview.ok,diagnostics:draft.diagnostics},preview:{ok:preview.ok,diagnostics:preview.diagnostics},publication:{requirementsMet:diagnostics.length===0,enabled:false,diagnostics},productionEnabled:false};
}
