import fs from 'node:fs';import {browserPage} from './cdp-client.mjs';
const {page,browser,targetId,version}=await browserPage();const rows=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(expression){for(let i=0;i<120;i++){try{if(await page.evaluate(expression))return;}catch{}await wait(50);}throw new Error('Performance scenario not ready');}
const sample=async label=>{const value=await page.evaluate(`({resources:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(r=>({path:new URL(r.name).pathname,transfer:r.transferSize,decoded:r.decodedBodySize,duration:r.duration})),loaded:__nocturnaPilot.media.loadedNames,phase:__nocturnaPilot.controller.state.phase})`);return {label,...value,total:value.resources.reduce((n,r)=>n+r.transfer,0)};};
try{for(const width of [390,1440]){
 await page.send('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,deviceScaleFactor:1,mobile:width<641});
 for(const port of [5173,5176])for(const entry of ['pieces','direct']){
  await page.navigate(`http://localhost:${port}/lab/editorial/nocturna/?entry=${entry}`);await ready('!!window.__nocturnaPilot&&!!document.querySelector("#exp-hero-main")');
  const samples=[await sample(entry==='pieces'?'closed':'direct')];let preloadMs=null;
  if(entry==='pieces'){const start=Date.now();await page.evaluate('__nocturnaPilot.open()');preloadMs=Date.now()-start;await page.evaluate('__nocturnaPilot.controller.pause()');samples.push(await sample('opening-preloaded'));await page.evaluate('__nocturnaPilot.controller.resume()');await ready('__nocturnaPilot.controller.state.phase==="direct"');samples.push(await sample('final'));}
  await page.evaluate(`document.getElementById('exp-rsvp-main').scrollIntoView()`);samples.push(await sample('route-complete'));
  await page.evaluate(`document.getElementById('recover').click();document.getElementById('materials').open=true`);await ready('document.querySelectorAll("#material-host select").length===4');await wait(300);samples.push(await sample('inspector-default'));
  rows.push({width,port,entry,preloadMs,samples});
 }
}fs.writeFileSync('docs/fase-02/evidencia/apertura-m05-local/performance.json',JSON.stringify({browser:version.Browser,cacheDisabled:true,samplesPerScenario:1,budgetBytes:358400,rows},null,2)+'\n');console.log(rows.map(r=>({width:r.width,port:r.port,entry:r.entry,preloadMs:r.preloadMs,bytes:r.samples.map(s=>({stage:s.label,total:s.total}))})));
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
