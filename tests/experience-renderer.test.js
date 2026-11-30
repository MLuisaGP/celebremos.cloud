import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {documentDouble} from '../test-support/experience-dom.js';
import {createRenderer} from '../src/experience/renderer.js';
import {setModuleEnabled} from '../shared/experience/operations.js';
const fixture=()=>JSON.parse(fs.readFileSync(new URL('../fixtures/experience/immersive.json',import.meta.url),'utf8'));
function setup(){const doc=documentDouble(),root=doc.createElement('div'),c=fixture();const renderer=createRenderer(root);assert.equal(renderer.mount(c).ok,true);return {doc,root,c,renderer};}
test('01A DOM double: monta solo habilitadas; contenido malicioso siempre es texto',()=>{const {root,c,renderer}=setup();assert.equal(root.querySelectorAll('section').length,3);assert.ok(!root.textContent.includes('Jardín Imaginario'));c.content.hero.title='<img src=x onerror=alert(1)>';assert.equal(renderer.update(c).ok,true);assert.ok(root.textContent.includes(c.content.hero.title));assert.equal(root.querySelectorAll('img').length,0);renderer.destroy();});
test('01A DOM double: 20 ciclos update/toggle/destroy sin listeners acumulados',()=>{
 const doc=documentDouble(),root=doc.createElement('div');
 for(let i=0;i<20;i++){let c=fixture();const renderer=createRenderer(root);renderer.mount(c);assert.equal(doc.handlers.size,3);for(let j=0;j<4;j++){c.tokens.accent=j%2?'#111111':'#222222';renderer.update(c);assert.equal(doc.handlers.size,3);}c=setModuleEnabled(c,'rsvp',false).config;renderer.update(c);assert.equal(doc.handlers.size,0);assert.equal(root.querySelectorAll('form').length,0);c=setModuleEnabled(c,'rsvp',true).config;renderer.update(c);assert.equal(doc.handlers.size,3);renderer.destroy();renderer.destroy();assert.equal(doc.handlers.size,0);assert.equal(root.children.length,0);assert.equal(renderer.update(c).ok,false);}
});
test('01A DOM double: mantiene inputs y contenido al cambiar tokens/perfiles',()=>{
 const {root,renderer,c,doc}=setup();const input=root.querySelector('input');input.value='Persona Ficticia';input.dispatch('input');input.focus();
 c.tokens.accent='#123456';renderer.update(c);assert.equal(root.querySelector('input'),input);assert.equal(doc.activeElement,input);assert.equal(input.value,'Persona Ficticia');
 const essential=JSON.parse(fs.readFileSync(new URL('../fixtures/experience/essential.json',import.meta.url),'utf8'));c.experience=essential.experience;renderer.update(c);assert.equal(root.querySelector('input').value,'Persona Ficticia');assert.deepEqual(renderer.getSnapshot().content,c.content);renderer.destroy();
});
test('01A DOM double: desactivar/reactivar conserva datos simulados y retira navegación',()=>{
 const {root,renderer,c,doc}=setup();const input=root.querySelector('input');input.value='Solo Demo';input.dispatch('input');input.focus();const off=setModuleEnabled(c,'rsvp',false);renderer.update(off.config);assert.equal(root.querySelectorAll('form').length,0);assert.ok(!root.querySelectorAll('a').some(a=>a.href==='#exp-rsvp-main'));assert.ok(doc.activeElement.tagName==='H1');const on=setModuleEnabled(off.config,'rsvp',true);renderer.update(on.config);assert.equal(root.querySelector('input').value,'Solo Demo');renderer.destroy();
});
test('01A DOM double: update inválido conserva snapshot y DOM; no hay efectos parciales',()=>{
 const {root,c,renderer}=setup();const form=root.querySelector('form'),before=renderer.getSnapshot();c.grants=['*'];assert.equal(renderer.update(c).ok,false);assert.deepEqual(renderer.getSnapshot(),before);assert.equal(root.querySelector('form'),form);renderer.destroy();
});
test('01A DOM double: un submit por evento después de updates repetidos',()=>{
 const doc=documentDouble(),root=doc.createElement('div');let calls=0;const c=fixture(),renderer=createRenderer(root,{onSimulatedSubmit:()=>calls++});renderer.mount(c);for(let i=0;i<20;i++)renderer.update(c);root.querySelector('form').dispatch('submit');assert.equal(calls,1);assert.equal(doc.handlers.size,3);renderer.destroy();assert.equal(doc.handlers.size,0);
});
test('01A: runtime y laboratorio no importan main, CSS comercial, APIs ni librerías de movimiento',()=>{
 const files=['src/experience/renderer.js','src/experience/runtime.css','lab/main.js','lab/lab.css'];for(const f of files){const source=fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');assert.doesNotMatch(source,/styles\/(?:base|components|layout|tokens)|src\/js\/main|gsap|fetch\(|new Audio|requestAnimationFrame|setInterval|setTimeout/);}
 const main=fs.readFileSync(new URL('../src/js/main.js',import.meta.url),'utf8');assert.doesNotMatch(main,/experience|\/lab\//);
 const lab=fs.readFileSync(new URL('../lab/main.js',import.meta.url),'utf8');assert.match(lab,/import\.meta\.env\.DEV/);
 const config=fs.readFileSync(new URL('../vite.config.js',import.meta.url),'utf8');assert.doesNotMatch(config,/lab\/index\.html/);
});
test('01A DOM double: raíz estable por sectionId prepara adaptadores de momentos sin clonación',()=>{
 const {renderer,c}=setup();const root=renderer.getSectionRoot('hero-main');c.tokens.accent='#123456';renderer.update(c);assert.equal(renderer.getSectionRoot('hero-main'),root);assert.equal(renderer.getSectionRoot('unknown'),null);renderer.destroy();assert.equal(renderer.getSectionRoot('hero-main'),null);
});
test('cierre 01A DOM: dos representaciones comparten datos, servicio y estado, con foco restituido',()=>{
 const doc=documentDouble(),root=doc.createElement('div'),c=fixture();let submits=0;const renderer=createRenderer(root,{onSimulatedSubmit:()=>submits++});renderer.mount(c);
 const input=root.querySelector('input');input.value='Estado ficticio';input.dispatch('input');input.focus();
 c.template.familyId='technical-framed';for(const s of c.sections)s.variant='framed';assert.equal(renderer.update(c).ok,true);
 assert.equal(root.querySelector('input').value,'Estado ficticio');assert.equal(doc.activeElement,root.querySelector('input'));assert.equal(doc.handlers.size,3);root.querySelector('form').dispatch('submit');assert.equal(submits,1);
 assert.deepEqual(renderer.getSnapshot().content,c.content);renderer.destroy();assert.equal(doc.handlers.size,0);
});
