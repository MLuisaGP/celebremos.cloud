import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateConfig,createRegistry} from '../shared/experience/validation.js';
import {migrateDraft2} from '../shared/experience/migration.js';
import {inspectEventDate} from '../shared/experience/event-date.js';
import {createRenderPlan} from '../shared/experience/plan.js';
import {ExperienceController} from '../src/experience/immersive/controller.js';
import {createMetrics} from '../src/experience/immersive/metrics.js';
const read=name=>JSON.parse(fs.readFileSync(new URL('../fixtures/experience/'+name+'.json',import.meta.url),'utf8'));
test('draft.3 migration preserves snapshots, identities, commerce and original input',()=>{
 const original=read('essential'),before=structuredClone(original),result=migrateDraft2(original);
 assert.equal(result.ok,true);assert.deepEqual(original,before);assert.deepEqual(result.original,before);
 assert.equal(result.config.configId,original.configId);assert.equal(result.config.event.startsAt,original.content.hero.startsAt);
 assert.ok(!('startsAt' in result.config.content.hero));assert.deepEqual(result.config.sections,original.sections);assert.deepEqual(result.config.modules,original.modules);assert.deepEqual(result.config.commercialSelection,original.commercialSelection);
 assert.equal(result.config.template.familyId,'technical-neutral');assert.equal(validateConfig(original).ok,true);assert.equal(validateConfig(result.config).ok,true);
 for(const value of ['bad','2027-02-30T17:00:00-06:00']){const invalid=read('essential');invalid.content.hero.startsAt=value;const snapshot=structuredClone(invalid);assert.equal(migrateDraft2(invalid).ok,false);assert.deepEqual(invalid,snapshot);}
});
test('draft.3 dates validate real calendars, offsets and seasonal ambiguity',()=>{
 for(const [value,zone]of [['2027-06-12T17:00:00-07:00','America/Hermosillo'],['2027-06-12T17:00:00-06:00','America/Mexico_City'],['2028-02-29T12:00:00-06:00','America/Mexico_City'],['2027-07-01T12:00:00-04:00','America/New_York']])assert.equal(inspectEventDate(value,zone).valid,true);
 for(const [value,zone]of [['2027-02-29T12:00:00-06:00','America/Mexico_City'],['2027-06-12T17:00:00-06:00','America/Hermosillo'],['2027-03-14T02:30:00-05:00','America/New_York'],['2027-07-01T12:00:00-05:00','America/New_York'],['2027-06-12T24:00:00-06:00','America/Mexico_City'],['2027-06-12T12:00:00Z','Not/AZone']])assert.equal(inspectEventDate(value,zone).valid,false);
 const first=inspectEventDate('2027-11-07T01:30:00-04:00','America/New_York'),second=inspectEventDate('2027-11-07T01:30:00-05:00','America/New_York');
 assert.equal(first.valid&&second.valid&&first.ambiguous&&second.ambiguous,true);assert.equal(second.epoch-first.epoch,3600000);
});
test('draft.3 preview keeps date diagnostics and rejects incompatible pinned presets',()=>{
 const c=read('draft3-technical');c.event.startsAt=null;assert.equal(createRenderPlan(c).ok,true);assert.equal(createRenderPlan(c).sections[0].dateLabel,'Fecha por definir');assert.equal(validateConfig(c,{purpose:'publish'}).ok,false);
 c.content.hero.startsAt='duplicate';assert.equal(validateConfig(c).ok,false);delete c.content.hero.startsAt;
 for(const mutate of [c=>c.template.direction.version='next',c=>c.template.palettePreset.id='unknown',c=>c.template.typographyPreset.id='unknown',c=>c.tokens.arbitrary='red']){const invalid=read('draft3-technical');mutate(invalid);assert.equal(validateConfig(invalid).ok,false);}
 const valid=read('draft3-technical'),registry=createRegistry(valid.schemaVersion);registry.palettePresets.push({...registry.palettePresets[0],version:'2'});assert.equal(validateConfig(valid,{registry}).ok,true);
});
test('draft.3 pending portrait is rejected and missing portrait has an explicit safe fallback',()=>{
 const c=read('draft3-technical');Object.assign(c.template,{familyId:'editorial',version:'0.2.0',direction:{id:'nocturna',version:'0.1.0'},palettePreset:{id:'nocturna-base-v24',version:'0.1.0'},typographyPreset:{id:'nocturna-system-v24',version:'0.1.0'}});
 c.assets={manifestId:'editorial-technical-assets',version:'0.1.0'};c.tokens={spacingScale:'comfortable'};c.sections=c.sections.filter(s=>['hero','rsvp'].includes(s.type));c.sections[0].variant='portrait-full';c.modules=c.modules.filter(m=>['invitation','rsvp'].includes(m.id));delete c.content.program;delete c.content.location;
 assert.equal(createRenderPlan(c).sections[0].variant,'type-only');assert.ok(createRenderPlan(c).diagnostics.some(d=>d.code==='PORTRAIT_FALLBACK'));
 c.content.hero.cover={assetId:'lab-portrait',alt:'Synthetic test portrait'};assert.equal(validateConfig(c).ok,true);
 const registry=createRegistry(c.schemaVersion);registry.assetManifests.find(m=>m.manifestId===c.assets.manifestId).assets[0].rights.status='pending';assert.equal(validateConfig(c,{registry}).ok,false);
 c.sections.push({id:'date-main',type:'date',variant:'editorial-date',enabled:true,contentKey:'date'});c.content.date={title:'Fecha',source:'event-start'};const instant=c.event.startsAt;c.sections.at(-1).enabled=false;assert.equal(createRenderPlan(c).sections.some(s=>s.type==='date'),false);assert.equal(c.event.startsAt,instant);
});
test('draft.3 documentary opening pauses, rebuilds, refreshes, skips and reaches document',()=>{
 const c=read('draft3-technical');c.template.familyId='editorial';c.template.version='0.2.0';c.template.direction={id:'nocturna',version:'0.1.0'};c.template.palettePreset={id:'nocturna-base-v24',version:'0.1.0'};c.template.typographyPreset={id:'nocturna-system-v24',version:'0.1.0'};c.assets={manifestId:'editorial-technical-assets',version:'0.1.0'};c.tokens={spacingScale:'comfortable'};
 c.sections=c.sections.filter(s=>['hero','rsvp'].includes(s.type));c.sections[0].variant='type-only';c.modules=c.modules.filter(m=>['invitation','rsvp'].includes(m.id));delete c.content.program;delete c.content.location;
 c.experience.profile.id='immersive';c.experience.motionPreset.id='cinematic-controlled';c.experience.opening={id:'editorial-two-piece',version:'0.1.0-proposal',variantId:'type-only',assetIds:[]};
 const handles=[],metrics=createMetrics();const controller=new ExperienceController({config:c,metrics,makeMotion:callbacks=>{const h={state:'idle',prepare(){this.state='prepared';},play(){this.state='playing';},pause(){this.state='paused';},resume(){this.state='playing';},dispose(){this.state='disposed';},refresh(){this.refreshed=true;},finish(){callbacks.onFinish();}};handles.push(h);return h;}});
 assert.equal(controller.state.phase,'closed');controller.open();controller.pause();assert.equal(controller.state.phase,'paused');controller.resume();controller.refresh();assert.equal(handles.at(-1).refreshed,true);
 const stale=handles.at(-1);controller.update(c);stale.finish();assert.equal(controller.state.phase,'opening');handles.at(-1).finish();assert.equal(controller.state.phase,'direct');assert.equal(controller.state.autoRequested,false);
 controller.repeat();controller.open();controller.skipOpening();assert.equal(controller.state.phase,'direct');
 const subtle=structuredClone(c);subtle.experience.profile.id='subtle';subtle.experience.motionPreset.id='gentle';controller.update(subtle);controller.repeat();assert.equal(controller.state.phase,'closed');controller.open();assert.equal(controller.state.phase,'opening');handles.at(-1).finish();assert.equal(controller.state.phase,'direct');
 controller.repeat();controller.open();controller.setReduced(true);assert.equal(controller.state.phase,'direct');controller.setReduced(false);assert.equal(controller.state.phase,'direct');
 for(let i=0;i<20;i++){controller.repeat();controller.open();controller.skipOpening();assert.equal(controller.state.autoRequested,false);}
 controller.destroy();assert.ok(handles.every(h=>h.state==='disposed'));assert.ok(Object.values(metrics.counters).every(n=>n===0));
});
