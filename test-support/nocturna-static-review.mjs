import fs from 'node:fs';import assert from 'node:assert/strict';import {browserPage} from './cdp-client.mjs';
const directory='docs/fase-02/evidencia/hito-estatico-local';fs.mkdirSync(directory,{recursive:true});
const {page,browser,targetId,version}=await browserPage();const results=[],layouts=[];
const check=(name,value)=>{results.push({name,passed:!!value});assert.ok(value,name);};
try{
 await page.navigate('http://localhost:5173/lab/editorial/nocturna/');check('mounted',await page.evaluate('!!window.__nocturnaPilot'));
 for(const width of [320,390,430,768,1024,1440]){
  await page.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768});
  for(const variant of ['portrait-full','portrait-close','type-only']){
   await page.evaluate(`(()=>{const s=document.getElementById('variant');s.value=${JSON.stringify(variant)};s.dispatchEvent(new Event('change'));})()`);
   await new Promise(r=>setTimeout(r,80));
   const layout=await page.evaluate(`({width:innerWidth,scroll:document.documentElement.scrollWidth,sections:document.querySelectorAll('#invitation section').length,forms:document.querySelectorAll('#invitation form').length,broken:[...document.images].some(i=>!i.complete||i.naturalWidth===0)})`);
   check(width+'-'+variant,layout.scroll<=layout.width&&layout.sections===3&&layout.forms===1&&!layout.broken);layouts.push({variant,...layout});
   if([390,1440].includes(width)){const shot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(directory+'/'+width+'-'+variant+'.png',Buffer.from(shot.data,'base64'));}
  }
 }
 const changes=await page.evaluate(`(()=>{const p=__nocturnaPilot,input=document.querySelector('#invitation input');input.value='Invitado ficticio';input.dispatchEvent(new Event('input'));input.focus();const variant=document.getElementById('variant');variant.value='portrait-close';variant.dispatchEvent(new Event('change'));const focus=document.activeElement===document.querySelector('#invitation input');const value=document.querySelector('#invitation input').value;const date=p.config.event.startsAt;document.getElementById('date').click();const retained=p.config.event.startsAt===date&&!p.renderer.getSectionRoot('date-main');document.getElementById('rsvp').click();const removed=!document.querySelector('#invitation form');document.getElementById('rsvp').click();return {focus,value,retained,removed,restored:document.querySelector('#invitation input').value};})()`);
 check('focus-content-and-module-state',changes.focus&&changes.value==='Invitado ficticio'&&changes.retained&&changes.removed&&changes.restored==='Invitado ficticio');
 await page.evaluate(`(()=>{const n=document.getElementById('hosts');n.value='Alejandra del Mar y Francisco de los Horizontes Compartidos';n.dispatchEvent(new Event('input'));})()`);
 await page.send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:true});check('long-name-no-overflow',await page.evaluate('document.documentElement.scrollWidth<=innerWidth'));
 await page.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});check('static-reduced-no-animations',await page.evaluate('document.getAnimations().length===0'));
 check('twenty-cycles',await page.evaluate(`(()=>{for(let i=0;i<20;i++){__nocturnaPilot.destroy();if(document.querySelector('#invitation form'))return false;__nocturnaPilot.mount();}return document.querySelectorAll('#invitation form').length===1;})()`));
 check('no-errors',!page.events.some(e=>e.method==='Runtime.exceptionThrown'));
 const timing=await page.evaluate(`({navigation:performance.getEntriesByType('navigation').map(e=>({duration:e.duration,transfer:e.transferSize})),resources:performance.getEntriesByType('resource').map(e=>({path:new URL(e.name).pathname,transfer:e.transferSize,decoded:e.decodedBodySize}))})`);
 fs.writeFileSync(directory+'/result.json',JSON.stringify({browser:version.Browser,results,layouts,changes,timing},null,2)+'\n');
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
console.log(results);
