import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {validateConfig,createRegistry,schema} from '../shared/experience/validation.js';
import {checkSchema} from '../shared/experience/schema-validator.js';
import {setModuleEnabled,normalizeConfig,canonicalConfig,configDigest,migrateDraft1} from '../shared/experience/operations.js';
import {createRenderPlan} from '../shared/experience/plan.js';
const fixture=(id='essential')=>JSON.parse(fs.readFileSync(new URL(`../fixtures/experience/${id}.json`,import.meta.url),'utf8'));
const codes=result=>result.diagnostics.map(d=>d.code);
for(const profile of ['essential','subtle','immersive'])test(`01A: acepta ${profile} sin ejecutar narrativa`,()=>{const c=fixture(profile);assert.equal(validateConfig(c).ok,true);const plan=createRenderPlan(c);assert.equal(plan.executionMode,'static-direct-lab');assert.deepEqual(plan.resources,[]);assert.deepEqual(plan.sections.map(s=>s.id),['hero-main','program-main','rsvp-main']);});
test('01A: schema compartido y validador JS rechazan la misma matriz estructural',()=>{
 const cases=[c=>c.revision=0,c=>c.revision=1.5,c=>c.schemaVersion='1.0.0',c=>c.grants=['invitation.read'],c=>c.experience.audio.initialMuted=false,c=>c.experience.navigation.directAccess='never',c=>c.modules[0].enabled='yes',c=>delete c.assets,c=>c.commercialSelection.addonIds=['addon_fotos_video','addon_fotos_video'],c=>c.experience.audio.initialVolume=2,c=>c.event.locale='xx',c=>c.sections[0].extra='bad',c=>c.content.hero.rawHtml='<script>1</script>',c=>c.content.program.items=[null]];
 for(const mutate of cases){const c=fixture();mutate(c);assert.ok(checkSchema(c,schema).length);assert.ok(codes(validateConfig(c)).includes('INVALID_SHAPE'));}
});
test('01A: enum, const, anyOf, Unicode, límites, required y additionalProperties del intérprete',()=>{
 assert.equal(checkSchema('😀',{type:'string',maxLength:1}).length,0);
 assert.ok(checkSchema(2,{anyOf:[{type:'null'},{type:'string'}]}).length);
 assert.ok(checkSchema({a:1},{type:'object',required:['b'],properties:{},additionalProperties:false}).length===2);
 assert.ok(checkSchema([1,1],{type:'array',uniqueItems:true,maxItems:1,items:{type:'number',maximum:0}}).length);
 assert.throws(()=>checkSchema('x',{format:'uri'}),/Unsupported/);
});
test('01A: rechaza claves peligrosas, funciones, ciclos, tamaños y profundidad',()=>{
 const c=fixture();c.content.hero.description='x'.repeat(66000);assert.ok(codes(validateConfig(c)).includes('SIZE_LIMIT'));
 const polluted=fixture();polluted.content.hero=JSON.parse('{"__proto__":{"paid":true}}');assert.ok(codes(validateConfig(polluted)).includes('UNSAFE_KEY'));
 const cycle=fixture();cycle.content.hero.extra=cycle;assert.equal(validateConfig(cycle).ok,false);
 const fun=fixture();fun.content.hero.callback=()=>true;assert.equal(validateConfig(fun).ok,false);
 const deep=fixture();let at=deep.content;for(let i=0;i<15;i++){at.next={};at=at.next;}assert.ok(codes(validateConfig(deep)).includes('DEPTH_LIMIT'));
});
test('01A: rechaza permisos falsos incluso anidados y producción con grants del cliente',()=>{
 for(const mutate of [c=>c.paid=true,c=>c.experience.grants=['access.scan'],c=>c.modules[0].options.grants=['invitation.read']]){const c=fixture();mutate(c);assert.equal(validateConfig(c).ok,false);}
 assert.ok(codes(validateConfig(fixture(),{context:'production',grants:['*']})).includes('PRODUCTION_UNAVAILABLE'));
});
test('01A: detecta dependencias faltantes y ciclo aunque esté en un nodo inactivo',()=>{
 const invalid=fixture();invalid.modules[0].enabled=false;assert.ok(codes(validateConfig(invalid)).includes('MISSING_DEPENDENCY'));
 const registry=createRegistry();registry.modules.find(m=>m.id==='invitation').dependencies=[{id:'rsvp',version:'0.1.0-proposal'}];assert.ok(codes(validateConfig(fixture(),{registry})).includes('CYCLIC_DEPENDENCY'));
 const unknown=createRegistry();unknown.modules[0].dependencies=[{id:'does-not-exist',version:'x'}];assert.ok(codes(validateConfig(fixture(),{registry:unknown})).includes('UNKNOWN_DEPENDENCY'));
});
test('01A: bloquea operaciones dependientes sin cambios parciales',()=>{
 const original=fixture(),before=JSON.stringify(original);const result=setModuleEnabled(original,'invitation',false);assert.equal(result.ok,false);assert.equal(result.config,original);assert.ok(codes(result).includes('ACTIVE_DEPENDENTS'));assert.equal(JSON.stringify(original),before);
});
test('01A: desactivar/reactivar conserva contenido, comercio y referencias autorales',()=>{
 const c=fixture('immersive'),before=structuredClone(c);const off=setModuleEnabled(c,'rsvp',false);assert.equal(off.ok,true);assert.equal(off.config.sections.find(s=>s.id==='rsvp-main').enabled,false);assert.deepEqual(off.config.content,before.content);assert.deepEqual(off.config.commercialSelection,before.commercialSelection);assert.deepEqual(c,before);
 const plan=createRenderPlan(off.config);assert.ok(!plan.sections.some(s=>s.id==='rsvp-main'));assert.ok(!plan.scenes.some(s=>s.sectionId==='rsvp-main'));assert.ok(!plan.navigation.some(s=>s.id==='rsvp-main'));
 const on=setModuleEnabled(off.config,'rsvp',true);assert.equal(on.ok,true);assert.deepEqual(on.config.content,before.content);assert.ok(createRenderPlan(on.config).sections.some(s=>s.id==='rsvp-main'));
});
test('01A: rechaza payload externo con módulo off y sección on',()=>{const c=fixture();c.modules.find(m=>m.id==='rsvp').enabled=false;assert.ok(codes(validateConfig(c)).includes('INACTIVE_SECTION_MODULE'));});
test('01A: activar sin dependencia no cambia entrada ni activa funciones silenciosamente',()=>{
 const registry=createRegistry();registry.modules.find(m=>m.id==='event-location').dependencies.push({id:'guestbook',version:'0.1.0-proposal'});
 const c=fixture(),before=structuredClone(c);const result=setModuleEnabled(c,'event-location',true,{registry});assert.equal(result.ok,false);assert.deepEqual(c,before);assert.equal(result.config,c);
});
test('01A: IDs, versiones, tipos, opciones y compatibilidades se validan',()=>{
 const cases=[['UNKNOWN_TEMPLATE_VERSION',c=>c.template.version='latest'],['INVALID_TOKEN',c=>c.tokens.accent='url(javascript:1)'],['INCOMPATIBLE_VARIANT',c=>c.sections[0].variant='nocturna'],['UNKNOWN_MODULE',c=>c.modules[0].version='latest'],['DUPLICATE_SECTION',c=>c.sections.push({...c.sections[0]})],['INCOMPATIBLE_PROFILE',c=>c.experience.navigation.mode='scenes'],['UNKNOWN_EXPERIENCE_REF',c=>c.experience.motionPreset.id='execute-script'],['INVALID_SHAPE',c=>c.content.hero.rawHtml='<script>1</script>'],['INVALID_SHAPE',c=>c.modules.find(m=>m.id==='rsvp').options.mode='anonymous-admin']];
 for(const [code,mutate]of cases){const c=fixture();mutate(c);assert.ok(codes(validateConfig(c)).includes(code),code);}
});
test('01A: referencias, fechas reales y offsets coherentes',()=>{
 for(const value of ['2027-02-30T17:00:00-06:00','2027-06-12T17:00:00+00:00','not-a-date']){const c=fixture();c.content.hero.startsAt=value;assert.ok(codes(validateConfig(c)).includes('INVALID_EVENT_DATE'));}
 const c=fixture();c.sections[0].contentKey='missing';assert.ok(codes(validateConfig(c)).includes('MISSING_CONTENT'));
});
test('01A: escenas inexistentes, duplicadas o interactivas con auto se rechazan',()=>{
 for(const mutate of [c=>c.experience.scenes[0].sectionId='missing',c=>c.experience.scenes.push({...c.experience.scenes[0]}),c=>c.experience.scenes[2].advance='timed']){const c=fixture('immersive');mutate(c);assert.equal(validateConfig(c).ok,false);}
});
test('01A: normalización/digest deterministas, sin mutación ni datos de sesión',async()=>{
 const c=fixture(),before=structuredClone(c);const n=normalizeConfig(c);assert.deepEqual(normalizeConfig(n),n);assert.deepEqual(c,before);assert.equal(canonicalConfig(c),canonicalConfig(JSON.parse(JSON.stringify(n))));
 const digest=await configDigest(c);const reordered=Object.fromEntries(Object.entries(c).reverse());reordered.revision=99;reordered.configId='another';assert.equal(await configDigest(reordered),digest);
 const changed=structuredClone(c);changed.tokens.accent='#000000';assert.notEqual(await configDigest(changed),digest);assert.match(digest,/^[a-f0-9]{64}$/);
});
test('01A: migración explícita conserva datos y original, usa essential sin audio',async()=>{
 const old=fixture('immersive');old.schemaVersion='1.0.0-draft.1';delete old.experience;delete old.assets;const before=structuredClone(old);const result=migrateDraft1(old,{assetManifestRef:{manifestId:'technical-empty',version:'0.1.0'}});assert.equal(result.ok,true,JSON.stringify(result.diagnostics));assert.deepEqual(old,before);assert.deepEqual(result.config.content,old.content);assert.equal(result.config.experience.profile.id,'essential');assert.equal(result.config.experience.audio.enabled,false);assert.equal(result.config.revision,old.revision+1);assert.equal(validateConfig(result.config).ok,true);assert.equal(await configDigest(result.config),await configDigest(normalizeConfig(result.config)));
 assert.equal(migrateDraft1(old).ok,false);const broken=structuredClone(old);broken.content.hero.cover={assetId:'missing',alt:'No existe'};assert.equal(migrateDraft1(broken,{assetManifestRef:{manifestId:'technical-empty',version:'0.1.0'}}).ok,false);
});
test('01A: recursos de sección deshabilitada no pertenecen al plan efectivo',()=>{
 const registry=createRegistry(),c=fixture();c.content.hero.cover={assetId:'only-hero',alt:'Ilustración sintética de prueba'};
 registry.assetManifests.find(m=>m.manifestId==='technical-empty').assets.push({id:'only-hero',rights:{status:'cleared'},metadataStatus:'measured',variants:[{integrity:'a'.repeat(64)}]});
 assert.deepEqual(createRenderPlan(c,{registry}).resources,['only-hero']);c.sections[0].enabled=false;const alternate=structuredClone(c.sections[0]);alternate.id='alternate-hero';alternate.enabled=true;alternate.contentKey='alternate';c.sections.push(alternate);c.content.alternate=structuredClone(c.content.hero);delete c.content.alternate.cover;assert.equal(validateConfig(c,{registry}).ok,true);assert.deepEqual(createRenderPlan(c,{registry}).resources,[]);
});
test('01A: Editorial y direcciones artísticas no se confunden con implementación',()=>{const registry=createRegistry(),editorial=registry.templates.find(t=>t.familyId==='editorial');assert.equal(editorial.status,'planned');assert.equal(editorial.implementationId,null);assert.ok(editorial.visualDirections.every(d=>d.status==='exploration'));const c=fixture();c.template.familyId=editorial.familyId;c.template.version=editorial.version;assert.ok(codes(validateConfig(c)).includes('TEMPLATE_NOT_IMPLEMENTED'));});
test('01A: manifiestos incompatibles y fallbacks cíclicos se rechazan',()=>{
 const c=fixture();c.assets={manifestId:'demo-av',version:'0.1.0-proposal'};assert.ok(codes(validateConfig(c)).includes('ASSET_MANIFEST_MISMATCH'));
 const registry=createRegistry();registry.assetManifests.find(a=>a.manifestId==='technical-empty').assets=[{id:'a',fallbackAssetId:'b'},{id:'b',fallbackAssetId:'a'}];assert.ok(codes(validateConfig(fixture(),{registry})).includes('INVALID_ASSET_FALLBACK'));
 const sparse=fixture();sparse.sections.length+=1;assert.equal(validateConfig(sparse).ok,false);
});
test('01A: contenido inválido profundamente no hace lanzar al validador',()=>{
 for(const bad of [null,1,'text',[],{items:[null]},{items:[{startsAt:null}]},{items:{}}]){const c=fixture();c.content.program=bad;assert.doesNotThrow(()=>validateConfig(c));assert.equal(validateConfig(c).ok,false);}
});
test('01A: JSON con getters, valores ocultos y propiedades extra de array se rechaza',()=>{
 const accessor=fixture();Object.defineProperty(accessor.content.hero,'danger',{get(){throw new Error('No ejecutar getter');},enumerable:true});assert.doesNotThrow(()=>validateConfig(accessor));assert.equal(validateConfig(accessor).ok,false);
 const hidden=fixture();Object.defineProperty(hidden,'grants',{value:['*'],enumerable:false});assert.equal(validateConfig(hidden).ok,false);
 const extra=fixture();extra.sections.extra='not-JSON';assert.equal(validateConfig(extra).ok,false);
});
import { assessReadiness } from '../shared/experience/validation.js';
import { resolvePresentation } from '../src/experience/section-views.js';
test('cierre 01A: schemas cerrados no aceptan propiedades heredadas',()=>{
 for(const key of ['toString','valueOf','hasOwnProperty','isPrototypeOf','propertyIsEnumerable','toLocaleString']){
  const value={[key]:'intruso'};assert.ok(checkSchema(value,{type:'object',properties:{allowed:{type:'string'}},additionalProperties:false}).length,key);
  const properties=Object.create({[key]:{type:'string'}});assert.ok(checkSchema(value,{type:'object',properties,additionalProperties:false}).length,key);
  const c=fixture();c.tokens[key]='#000000';assert.ok(codes(validateConfig(c)).includes('INVALID_TOKEN'),key);
 }
 assert.throws(()=>checkSchema('x',{$ref:'#/$defs/toString'},'',{$defs:{}}),/Missing schema/);
 const c=fixture();c.sections[0].type='constructor';assert.ok(codes(validateConfig(c)).includes('UNKNOWN_SECTION_TYPE'));
 assert.equal(resolvePresentation('toString','hero','centered'),undefined);assert.equal(resolvePresentation('technical-neutral','hero','valueOf'),undefined);
});
test('cierre 01A: activar location completa cobertura sin modificar escenas autorales',()=>{
 const c=fixture('immersive'),before=structuredClone(c.experience.scenes);const result=setModuleEnabled(c,'event-location',true);assert.equal(result.ok,true);
 const plan=createRenderPlan(result.config);assert.deepEqual(plan.scenes.map(s=>s.sectionId),['hero-main','program-main','location-main','rsvp-main']);const location=plan.scenes.find(s=>s.sectionId==='location-main');assert.equal(location.source,'derived');assert.equal(location.advance,'manual');assert.deepEqual(location.transition,c.experience.defaultTransition);assert.deepEqual(result.config.experience.scenes,before);
 const off=setModuleEnabled(result.config,'event-location',false);assert.ok(!createRenderPlan(off.config).scenes.some(s=>s.sectionId==='location-main'));
});
test('cierre 01A: documento informativo y secciones sin escena siguen accesibles',()=>{
 const c=fixture();const on=setModuleEnabled(c,'event-location',true);const plan=createRenderPlan(on.config);assert.ok(plan.informationalSections.includes('location-main'));assert.ok(plan.navigation.some(s=>s.id==='location-main'));
 const cinematic=fixture('immersive');cinematic.experience.scenes=[];assert.equal(createRenderPlan(cinematic).scenes.length,3);assert.ok(createRenderPlan(cinematic).scenes.every(s=>s.source==='derived'));
});
test('cierre 01A: borrador incompleto difiere de preview y publicación',()=>{
 const c=fixture();delete c.content.hero.title;const readiness=assessReadiness(c);assert.equal(readiness.draft.accepted,true);assert.equal(readiness.draft.complete,false);assert.equal(readiness.preview.ok,false);assert.equal(readiness.publication.enabled,false);assert.equal(createRenderPlan(c).ok,false);
 const unsafe=fixture();unsafe.content.hero.toString='intruso';assert.equal(assessReadiness(unsafe).draft.accepted,false);
 const noHero=fixture();noHero.sections[0].enabled=false;assert.equal(assessReadiness(noHero).draft.accepted,true);assert.ok(codes(validateConfig(noHero)).includes('SECTION_MINIMUM'));
 const duplicate=fixture();duplicate.sections.push({...duplicate.sections[0],id:'second-hero'});assert.ok(codes(validateConfig(duplicate)).includes('SECTION_CARDINALITY'));
});
test('cierre 01A: preview técnico no implica publicación ni permisos',()=>{
 const c=fixture();let readiness=assessReadiness(c);assert.equal(readiness.preview.ok,true);assert.equal(readiness.publication.requirementsMet,false);assert.equal(readiness.productionEnabled,false);
 const registry=createRegistry();registry.templates.find(t=>t.familyId==='technical-neutral').status='verified';for(const m of registry.modules){m.status='verified';m.implementations.productionAdapterId='trusted-test-double';}readiness=assessReadiness(c,{registry});assert.equal(readiness.publication.requirementsMet,true);assert.equal(readiness.publication.enabled,false);assert.equal(validateConfig(c,{registry,context:'production'}).ok,false);
 c.content.hero.startsAt=null;assert.equal(assessReadiness(c,{registry}).publication.requirementsMet,false);
});
test('cierre 01A: módulos con vista seleccionada no quedan inaccesibles en preview',()=>{
 const c=fixture();c.sections.find(s=>s.type==='rsvp').enabled=false;assert.ok(codes(validateConfig(c)).includes('MODULE_SECTION_REQUIRED'));assert.equal(createRenderPlan(c).ok,false);
});
