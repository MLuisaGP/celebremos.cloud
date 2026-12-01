import fs from 'node:fs';import assert from 'node:assert/strict';import {browserPage} from './cdp-client.mjs';
const directory=process.env.M05_REVIEW_DIRECTORY||'docs/fase-02/evidencia/apertura-m05-local';fs.mkdirSync(directory,{recursive:true});
const {page,browser,targetId,version}=await browserPage();const checks=[],variants=[],timing=[];
const check=(name,value)=>{checks.push({name,passed:!!value});assert.ok(value,name);};
async function waitFor(expression){for(let i=0;i<100;i++){try{if(await page.evaluate(expression))return;}catch{}await new Promise(r=>setTimeout(r,60));}throw new Error('Timed out: '+expression);}
async function load(url){await page.navigate(url);await waitFor('!!window.__nocturnaPilot&&!!document.querySelector("#exp-hero-main")');}
async function shot(name){const r=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(directory+'/'+name+'.png',Buffer.from(r.data,'base64'));}
try{
 for(const [width,height]of [[390,844],[768,1024],[1440,900]]){
  await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<641});
  await load('http://localhost:5173/lab/editorial/nocturna/');await shot(width+'-closed');
  for(const variant of ['portrait-full','portrait-close','type-only'])for(const material of ['champagne','cafe-leche','dorado']){
   await page.evaluate(`(async()=>{const p=__nocturnaPilot;await p.direct();const v=document.getElementById('variant');v.value='${variant}';v.dispatchEvent(new Event('change'));const m=document.getElementById('opening-material');m.value='${material}';m.dispatchEvent(new Event('change'));const seal=document.getElementById('opening-seal');seal.value=('${material}'==='champagne'?'laurel':'${material}'==='dorado'?'plain':'dark');seal.dispatchEvent(new Event('change'));const letter=document.getElementById('opening-letter');letter.value='${material}'==='cafe-leche'?'dark':'ivory';letter.dispatchEvent(new Event('change'));const name=document.getElementById('hosts');name.value='${material}'==='dorado'?'Valentina Alejandra del Mar de los Horizontes Compartidos':'Valentina';name.dispatchEvent(new Event('input'));})()`);
   await new Promise(r=>setTimeout(r,80));
   await page.evaluate(`document.getElementById('replay').click()`);await waitFor('__nocturnaPilot.controller.state.phase==="opening"');
   await page.evaluate('__nocturnaPilot.controller.pause();__nocturnaPilot.openingMotion.seek(.5)');
   const middle=await page.evaluate(`(()=>{const p=__nocturnaPilot,v=p.openingView;const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return {opaque:v.geometry.envelope.opacity,flapAttached:!!v.element.querySelector('.wax-flap .wax-seal'),photoCount:v.element.querySelectorAll('.photo-piece').length,forms:v.element.querySelectorAll('form,input,select,textarea,a').length,duplicateIDs:ids.length-new Set(ids).size,overflow:document.documentElement.scrollWidth>innerWidth};})()`);
   check(`${width}-${variant}-${material}`,middle.opaque===1&&middle.flapAttached&&middle.photoCount===(variant==='type-only'?0:1)&&middle.forms===0&&middle.duplicateIDs===0&&!middle.overflow);
   variants.push({width,variant,material,...middle});if(material==='champagne')await shot(`${width}-${variant}-middle`);
   const progress=await page.evaluate(`(()=>{const p=__nocturnaPilot,before=p.openingMotion.progress;document.getElementById('description').value='Una noche para recordar.';document.getElementById('description').dispatchEvent(new Event('input'));return {before,after:p.openingMotion.progress,phase:p.controller.state.phase};})()`);
   check(`${width}-${variant}-${material}-update-progress`,progress.before===progress.after&&progress.phase==='paused');
   await page.evaluate('__nocturnaPilot.openingMotion.seek(1)');
   const landing=await page.evaluate(`(()=>{const p=__nocturnaPilot,hero=p.renderer.getSectionRoot('hero-main'),root=hero.getBoundingClientRect(),r=hero.querySelector('.copy').getBoundingClientRect(),g=p.openingView.geometry;return Math.abs(g.text.x-(r.x-root.x))<.01&&Math.abs(g.text.y-(r.y-root.y))<.01&&Math.abs(g.text.width-r.width)<.01&&g.materialOpacity===0&&g.envelope.y>hero.clientHeight;})()`);check(`${width}-${variant}-${material}-landing`,landing);
   await page.evaluate('__nocturnaPilot.controller.skipOpening()');check(`${width}-${variant}-${material}-clean`,await page.evaluate('document.querySelectorAll(".two-piece-opening").length===0&&Object.values(__nocturnaPilot.metrics.counters).every(n=>n===0)'));
   if(material==='champagne')await shot(`${width}-${variant}-final`);
  }
 }
 await page.evaluate(`document.getElementById('replay').click()`);await waitFor('__nocturnaPilot.controller.state.phase==="opening"');await page.evaluate('__nocturnaPilot.controller.pause();__nocturnaPilot.openingMotion.seek(.4)');
 await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await page.evaluate('__nocturnaPilot.controller.refresh()');check('resize-preserves-progress',await page.evaluate('__nocturnaPilot.openingMotion.progress===.4'));
 await page.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await waitFor('__nocturnaPilot.controller.state.phase==="direct"');check('reduced-cancels-overlay',await page.evaluate('!document.querySelector(".two-piece-opening")'));await page.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});check('restoring-motion-does-not-replay',await page.evaluate('__nocturnaPilot.controller.state.phase==="direct"'));
 check('twenty-cycles',await page.evaluate(`(()=>{for(let i=0;i<20;i++){__nocturnaPilot.destroy();__nocturnaPilot.mount();}__nocturnaPilot.destroy();return !document.querySelector('.two-piece-opening')&&Object.values(__nocturnaPilot.metrics.counters).every(n=>n===0);})()`));
 for(const port of [5173,5176])for(const entry of ['pieces','direct']){
  await load(`http://localhost:${port}/lab/editorial/nocturna/?entry=${entry}`);
  const sample=async label=>{const rows=await page.evaluate(`([...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(r=>({path:new URL(r.name).pathname,transfer:r.transferSize,decoded:r.decodedBodySize})))`);return {label,total:rows.reduce((n,r)=>n+r.transfer,0),rows};};
  const samples=[await sample(entry==='pieces'?'closed':'direct')];
  if(entry==='pieces'){await page.evaluate('__nocturnaPilot.open()');await waitFor('__nocturnaPilot.controller.state.phase==="direct"');samples.push(await sample('final'));}
  await page.evaluate(`document.getElementById('recover').click();document.getElementById('materials').open=true`);await new Promise(r=>setTimeout(r,400));samples.push(await sample('inspector-default'));timing.push({port,entry,samples});
 }
 const errors=page.events.filter(e=>e.method==='Runtime.exceptionThrown');check('no-uncaught-errors',errors.length===0);
}finally{fs.writeFileSync(directory+'/review.json',JSON.stringify({browser:version.Browser,checks,variants,timing},null,2)+'\n');await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
console.log({checks:checks.length,failed:checks.filter(c=>!c.passed)});
