import fs from 'node:fs';import assert from 'node:assert/strict';
import {browserPage} from './cdp-client.mjs';
const {page,browser,targetId,version}=await browserPage();const checks=[];
const check=(name,value)=>{checks.push({name,passed:!!value});assert.ok(value,name);};
try{
 await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await page.navigate('http://localhost:5173/lab/integration/');
 check('mounted',await page.evaluate('!!window.__integrationLab'));
 const before=await page.evaluate(`(()=>{const input=document.querySelector('#invitation input');input.value='Persona tecnica ficticia';input.dispatchEvent(new Event('input'));input.focus();return {formCount:document.querySelectorAll('#invitation form').length,headingTag:__integrationLab.renderer.getSectionRoot('hero-main').firstElementChild.tagName,content:__integrationLab.renderer.getSnapshot().content};})()`);
 check('one-form',before.formCount===1);check('neutral-tree',before.headingTag==='H1');
 const changed=await page.evaluate(`(()=>{const select=document.getElementById('representation');select.value='technical-framed';select.dispatchEvent(new Event('change'));return {tag:__integrationLab.renderer.getSectionRoot('hero-main').firstElementChild.tagName,input:document.querySelector('#invitation input').value,focus:document.activeElement===document.querySelector('#invitation input'),forms:document.querySelectorAll('#invitation form').length,content:__integrationLab.renderer.getSnapshot().content,geometry:__integrationLab.geometry};})()`);
 check('independent-tree',changed.tag==='HEADER');check('state-and-focus',changed.input==='Persona tecnica ficticia'&&changed.focus);check('same-content',JSON.stringify(before.content)===JSON.stringify(changed.content));check('single-form-after-switch',changed.forms===1);check('live-geometry',changed.geometry.heading.width>0);
 // Controlled browser scroll through the native API, never wheel interception.
 await page.evaluate('document.activeElement.blur();window.scrollTo(0,0)');await new Promise(r=>setTimeout(r,100));
 const start=await page.evaluate(`getComputedStyle(document.querySelector('[data-decorative-role="back"]')).transform`);
 await page.evaluate(`(()=>{const a=__integrationLab.renderer.getSectionRoot('hero-main').getBoundingClientRect(),b=__integrationLab.renderer.getSectionRoot('program-main').getBoundingClientRect();window.scrollTo(0,scrollY+a.top+(b.top-a.top)/2);})()`);await new Promise(r=>setTimeout(r,100));
 const middle=await page.evaluate(`getComputedStyle(document.querySelector('[data-decorative-role="back"]')).transform`);
 await page.evaluate('window.scrollTo(0,0)');await new Promise(r=>setTimeout(r,100));
 const back=await page.evaluate(`getComputedStyle(document.querySelector('[data-decorative-role="back"]')).transform`);
 check('scroll-reversible',start!==middle&&start===back);
 await page.evaluate('document.getElementById("reduced").click()');
 check('reduced-cleans-motion',await page.evaluate('Object.values(__integrationLab.metrics.counters).every(n=>n===0)'));
 const cycles=await page.evaluate(`(()=>{for(let i=0;i<20;i++){document.getElementById('destroy').click();document.getElementById('mount').click();}document.getElementById('destroy').click();return {zero:Object.values(__integrationLab.metrics.counters).every(n=>n===0),sections:document.querySelectorAll('#invitation section').length};})()`);
 check('twenty-cycles-clean',cycles.zero&&cycles.sections===0);
 check('no-uncaught-errors',!page.events.some(e=>e.method==='Runtime.exceptionThrown'));
 check('no-external-network',!page.events.some(e=>e.method==='Network.requestWillBeSent'&&/^https?:/.test(e.params.request.url)&&new URL(e.params.request.url).hostname!=='localhost'));
}finally{
 fs.mkdirSync('docs/fase-02/evidencia/ejecutiva',{recursive:true});fs.writeFileSync('docs/fase-02/evidencia/ejecutiva/browser.json',JSON.stringify({browser:version.Browser,checks},null,2)+'\n');
 await browser.send('Target.closeTarget',{targetId});page.close();browser.close();
}
console.log(checks);
