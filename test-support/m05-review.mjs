import fs from 'node:fs';import assert from 'node:assert/strict';import {browserPage} from './cdp-client.mjs';
const directory='docs/fase-02/evidencia/m05-local';fs.mkdirSync(directory,{recursive:true});
const {page,browser,targetId,version}=await browserPage();const results=[],comparisons=[],timings=[];
const check=(name,value)=>{results.push({name,passed:!!value});assert.ok(value,name);};
const settle=()=>new Promise(r=>setTimeout(r,150));
async function shot(selector,name){
 await page.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start'});document.activeElement?.blur();`);await settle();
 const rect=await page.evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()`);
 const result=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:rect});fs.writeFileSync(directory+'/'+name+'.png',Buffer.from(result.data,'base64'));return rect;
}
try{
 for(const [width,height]of [[390,844],[768,1024],[1440,900]]){
  await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<641});
  for(const variant of ['portrait-full','portrait-close','type-only']){
   await page.navigate('file:///C:/xampp/htdocs/celebremos.cloud/docs/fase-02/referencia-m05-local/referencia/Nocturna_Champagne_Referencia_Artistica_M05.html');
   await page.evaluate(`(()=>{const change=(id,value)=>{const e=document.getElementById(id);e.value=value;e.dispatchEvent(new Event('change'));};change('entry','direct');change('profile','essential');change('variant',${JSON.stringify(variant==='type-only'?'type':'portrait')});change('portraitStyle',${JSON.stringify(variant==='portrait-close'?'close':'full')});document.getElementById('lab').hidden=true;document.getElementById('return').hidden=true;document.getElementById('m04Recover').hidden=true;})()`);
   await settle();await page.evaluate('document.fonts.ready');
   const reference=await shot('#hero',`${width}-${variant}-reference-hero`);
   await page.navigate('http://localhost:5173/lab/editorial/nocturna/');
   for(let i=0;i<50;i++){if(await page.evaluate('location.protocol==="http:"&&!!window.__nocturnaPilot&&!!document.querySelector("#invitation h1")'))break;await settle();}
   await page.evaluate(`(()=>{const s=document.getElementById('variant');s.value=${JSON.stringify(variant)};s.dispatchEvent(new Event('change'));})()`);
   await page.evaluate('Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))');await settle();
   const metrics=await page.evaluate(`({overflow:document.documentElement.scrollWidth>innerWidth,forms:document.querySelectorAll('#invitation form').length,images:[...document.images].every(i=>i.complete&&i.naturalWidth>0),title:document.querySelector('#invitation h1').textContent,hidden:document.getElementById('inspector').hidden})`);
   check(width+'-'+variant,!metrics.overflow&&metrics.forms===1&&metrics.images&&metrics.title==='Valentina'&&metrics.hidden);
   check(width+'-'+variant+'-unicode',await page.evaluate('document.querySelector(".nocturna-date-section h2").textContent==="El gran día."&&document.querySelector(".rsvp-copy h2").textContent==="¿Meacompañas?"'));
   const pilot=await shot('#exp-hero-main',`${width}-${variant}-pilot-hero`);comparisons.push({width,height,variant,reference,pilot});
   if(variant==='portrait-full'){await shot('#exp-date-main',`${width}-pilot-date`);await shot('#exp-rsvp-main',`${width}-pilot-rsvp`);}
  }
 }
 await page.evaluate('scrollTo(0,0)');
 const panel=await page.evaluate(`(()=>{const before=document.querySelector('#exp-hero-main').clientWidth;document.getElementById('recover').click();const after=document.querySelector('#exp-hero-main').clientWidth;return {before,after,focus:document.activeElement.id};})()`);console.log('inspector',panel);check('inspector-no-width-change',panel.before===panel.after&&panel.focus==='minimize');
 await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});check('inspector-keyboard-return',await page.evaluate('document.getElementById("inspector").hidden&&document.activeElement.id==="recover"'));
 await page.evaluate(`(()=>{const input=document.querySelector('#invitation input');input.value='Invitada ficticia';input.dispatchEvent(new Event('input'));input.focus();const s=document.getElementById('variant');s.value='portrait-close';s.dispatchEvent(new Event('change'));})()`);
 check('state-and-focus',await page.evaluate('document.querySelector("#invitation input").value==="Invitada ficticia"&&document.activeElement===document.querySelector("#invitation input")'));
 const semantic=await page.evaluate(`(()=>{const time=__nocturnaPilot.config.event.startsAt;document.getElementById('date').click();const noDate=!document.getElementById('exp-date-main');document.getElementById('rsvp').click();const noForm=!document.querySelector('#invitation form');document.getElementById('rsvp').click();return noDate&&noForm&&__nocturnaPilot.config.event.startsAt===time&&document.querySelector('#invitation input').value==='Invitada ficticia';})()`);check('module-and-date-retention',semantic);
 check('twenty-cycles',await page.evaluate(`(()=>{for(let i=0;i<20;i++){__nocturnaPilot.destroy();__nocturnaPilot.mount();}return document.querySelectorAll('#invitation form').length===1;})()`));
 for(const port of [5173,5176]){
  await page.navigate(`http://localhost:${port}/lab/editorial/nocturna/`);await settle();
  const initial=await page.evaluate(`({ready:!!window.__nocturnaPilot,rows:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(e=>({path:new URL(e.name).pathname,transfer:e.transferSize,decoded:e.decodedBodySize}))})`);
  if(!initial.ready){timings.push({port,unavailable:true});continue;}
  await page.evaluate(`document.getElementById('recover').click();document.getElementById('materials').open=true`);await new Promise(r=>setTimeout(r,350));
  const complete=await page.evaluate(`performance.getEntriesByType('resource').map(e=>({path:new URL(e.name).pathname,transfer:e.transferSize,decoded:e.decodedBodySize}))`);
  timings.push({port,initial,afterDefaultMaterials:complete});
 }
 const errors=page.events.filter(e=>e.method==='Runtime.exceptionThrown');console.log('runtime-errors',JSON.stringify(errors));check('no-uncaught-errors',!errors.length);
}finally{fs.writeFileSync(directory+'/result.json',JSON.stringify({browser:version.Browser,results,comparisons,timings},null,2)+'\n');await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
console.log(results);
