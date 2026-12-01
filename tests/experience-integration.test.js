import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {documentDouble} from '../test-support/experience-dom.js';
import {createRenderer} from '../src/experience/renderer.js';
import {setModuleEnabled} from '../shared/experience/operations.js';
import {createIntegrationRegistry} from '../src/experience/integration/registry.js';
import {mountDecorativeLayers} from '../src/experience/integration/decorative-layers.js';
import {createScrollPassage,passageProgress} from '../src/experience/integration/scroll-passage.js';
import {measureRelativeRoles} from '../src/experience/integration/geometry.js';
const fixture=()=>JSON.parse(fs.readFileSync(new URL('../fixtures/experience/essential.json',import.meta.url),'utf8'));

test('02A infrastructure: independent HTML shares RSVP state and submits once',()=>{
 const doc=documentDouble(),root=doc.createElement('div'),c=fixture();let sent=0;
 const renderer=createRenderer(root,{onSimulatedSubmit:()=>sent++});renderer.mount(c);
 const before=renderer.getSectionRoot('hero-main');assert.equal(before.children[0].tagName,'H1');
 root.querySelector('input').value='Technical Guest';root.querySelector('input').dispatch('input');root.querySelector('input').focus();
 c.template.familyId='technical-framed';for(const section of c.sections)section.variant='framed';
 assert.equal(renderer.update(c).ok,true);
 const after=renderer.getSectionRoot('hero-main');assert.equal(after.children[0].tagName,'HEADER');assert.equal(after.children[1].tagName,'DIV');
 assert.equal(renderer.getSectionRoles('hero-main').heading.tagName,'H1');
 assert.equal(root.querySelector('input').value,'Technical Guest');assert.equal(doc.activeElement,root.querySelector('input'));
 assert.equal(root.querySelectorAll('form').length,1);root.querySelector('form').dispatch('submit');assert.equal(sent,1);
 assert.deepEqual(renderer.getSnapshot().content,c.content);renderer.destroy();assert.equal(doc.handlers.size,0);
});

test('02A infrastructure: decorative ownership follows removal, reconstruction and destruction',()=>{
 const doc=documentDouble(),root=doc.createElement('div'),c=fixture();let mounts=0,disposals=0;
 const renderer=createRenderer(root,{mountDecoration:({element})=>{mounts++;const layer=mountDecorativeLayers(element,{layers:[{role:'back'}]});assert.equal(layer.element.getAttribute('aria-hidden'),'true');assert.equal(layer.element.getAttribute('inert'),'');assert.equal(layer.element.querySelectorAll('form,input,button').length,0);return {dispose(){disposals++;layer.dispose();}};}});
 renderer.mount(c);assert.equal(mounts,3);renderer.update(c);assert.equal(mounts,3);
 const off=setModuleEnabled(c,'rsvp',false);renderer.update(off.config);assert.equal(disposals,1);
 c.content.hero.title='New fictional title';renderer.update(c);assert.equal(disposals,2);assert.equal(mounts,5);
 renderer.destroy();renderer.destroy();assert.equal(disposals,mounts);assert.equal(renderer.getSectionRoles('hero-main'),null);
 const safe=createRenderer(root,{mountDecoration:()=>{throw new Error('Synthetic decorative failure');}});
 const fallback=safe.mount(c);assert.equal(fallback.ok,true);assert.ok(fallback.diagnostics.some(d=>d.code==='DECORATION_FAILED'));assert.equal(root.querySelectorAll('form').length,1);safe.destroy();
});

test('02A infrastructure: trusted registry rejects unknown versions, pending rights and missing roles',()=>{
 const registry=createIntegrationRegistry({assets:[{id:'own',version:'1',rights:'cleared',url:'/lab/assets/portrait-v1.svg'},{id:'pending',version:'1',rights:'pending'}],motions:[{id:'own',version:'1',requiredRoles:['frame'],create:context=>context.roles.frame}],geometries:[{id:'own',version:'1',measure:({width})=>width/2}]});
 assert.equal(registry.asset({id:'own',version:'1'}).url,'/lab/assets/portrait-v1.svg');
 assert.throws(()=>registry.asset({id:'own',version:'2'}));assert.throws(()=>registry.asset({id:'pending',version:'1'}));
 assert.throws(()=>registry.motion({id:'own',version:'1'},{roles:{}}));assert.equal(registry.motion({id:'own',version:'1'},{roles:{frame:42}}),42);
 assert.equal(registry.measure({id:'own',version:'1'},{width:600}),300);
 assert.throws(()=>createIntegrationRegistry({assets:[{id:'x',version:'1'},{id:'x',version:'1'}]}));
 const doc=documentDouble(),root=doc.createElement('div');assert.throws(()=>mountDecorativeLayers(root,{layers:[{role:'image',asset:{id:'pending',version:'1'}}],registry}));assert.equal(root.children.length,0);
});
test('02A infrastructure: partial mount rolls back registered listeners and layers',()=>{
 const doc=documentDouble(),root=doc.createElement('div');let disposed=0;
 const renderer=createRenderer(root,{mountDecoration:({element,scope})=>{
  const layer=scope.own(mountDecorativeLayers(element,{layers:[{role:'back'}]}));
  scope.listen(layer.element,'click',()=>{});
  scope.own({dispose(){disposed++;throw new Error('Cleanup failure must not stop other cleanup');}});
  throw new Error('Partial mount failure');
 }});
 const plan=renderer.mount(fixture());assert.equal(plan.ok,true);assert.equal(disposed,3);
 assert.ok(plan.diagnostics.some(d=>d.code==='DECORATION_CLEANUP_FAILED'));
 assert.equal(doc.handlers.size,3);assert.equal(root.querySelectorAll('form').length,1);
 for(const id of ['hero-main','program-main','rsvp-main'])assert.ok(!renderer.getSectionRoot(id).children.some(c=>c.getAttribute('aria-hidden')==='true'));
 renderer.destroy();assert.equal(doc.handlers.size,0);
});

function environmentDouble(){
 const events=new Map(),frames=new Map();let serial=0,disconnected=false;
 const env={addEventListener:(type,fn)=>events.set(type,fn),removeEventListener:type=>events.delete(type),requestAnimationFrame:fn=>{frames.set(++serial,fn);return serial;},cancelAnimationFrame:id=>frames.delete(id),ResizeObserver:class{observe(){}disconnect(){disconnected=true;}}};
 return {env,events,frames,flush(){const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn());},get disconnected(){return disconnected;}};
}
test('02A infrastructure: landing geometry follows live layout and rejects detached roles',()=>{
 const doc=documentDouble(),root=doc.createElement('div'),title=doc.createElement('h1');root.append(title);
 root.getBoundingClientRect=()=>({top:100,left:20,width:600,height:800});let height=90;
 title.getBoundingClientRect=()=>({top:150,left:40,width:400,height});
 assert.deepEqual({...measureRelativeRoles(root,{title}).title},{x:20,y:50,width:400,height:90});
 height=180;assert.equal(measureRelativeRoles(root,{title}).title.height,180);
 title.remove();assert.throws(()=>measureRelativeRoles(root,{title}));
});
test('02A infrastructure: native scroll reverses, coalesces and falls back without capturing input',()=>{
 const e=environmentDouble(),values=[];let top=0,cancelled=0,disposed=0,refreshes=0;
 const source={getBoundingClientRect:()=>({top})},destination={getBoundingClientRect:()=>({top:top+1000})};
 const passage=createScrollPassage({source,destination,environment:e.env,handle:{seek:p=>values.push(p),cancel:()=>cancelled++,dispose:()=>disposed++,refresh:()=>refreshes++}});
 assert.equal(values.at(-1),0);top=-700;e.events.get('scroll')();e.events.get('scroll')();assert.equal(e.frames.size,1);e.flush();assert.equal(values.at(-1),.7);
 top=-200;e.events.get('scroll')();e.flush();assert.equal(values.at(-1),.2);
 e.events.get('resize')();e.flush();assert.equal(refreshes,1);
 passage.setReduced(true);e.events.get('scroll')();assert.equal(e.frames.size,0);assert.equal(cancelled,1);
 passage.setReduced(false);assert.equal(values.at(-1),.2);passage.setSuspended(true);e.events.get('scroll')();assert.equal(e.frames.size,0);passage.setSuspended(false);
 e.events.get('scroll')();const late=[...e.frames.values()][0];passage.dispose();late();passage.dispose();assert.equal(disposed,1);assert.equal(e.events.size,0);assert.equal(e.frames.size,0);assert.equal(e.disconnected,true);
 assert.equal(passageProgress({top:40},{top:40}),1);assert.equal(passageProgress({top:-1500},{top:-500}),1);
});
