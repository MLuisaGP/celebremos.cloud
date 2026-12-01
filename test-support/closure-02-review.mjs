import fs from 'node:fs';import {browserPage} from './cdp-client.mjs';
const {page,browser,targetId,version}=await browserPage();const costs=[];
try{
 for(const port of [5173,5175]){
  page.events.length=0;await page.navigate(`http://localhost:${port}/lab/experience/`);
  for(let i=0;i<100;i++){if(await page.evaluate('!!window.__experienceLab'))break;await new Promise(r=>setTimeout(r,100));}
  const result=await page.evaluate(`({ready:!!window.__experienceLab,rows:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(r=>({url:new URL(r.name).pathname,transfer:r.transferSize,encoded:r.encodedBodySize,decoded:r.decodedBodySize,type:r.initiatorType})),state:window.__experienceLab?.controller.snapshot()})`);
  costs.push({port,...result});
 }
 fs.writeFileSync('docs/fase-01b2/evidencia/cierre/transferencia-por-archivo.json',JSON.stringify({browser:version.Browser,costs},null,2)+'\n');console.log(costs.map(c=>({port:c.port,ready:c.ready,total:c.rows.reduce((n,r)=>n+r.transfer,0),largest:c.rows.sort((a,b)=>b.transfer-a.transfer).slice(0,7)})));
 await page.navigate('http://localhost:5173/lab/experience/');
 const checks=await page.evaluate(`(()=>{const lab=__experienceLab;const before=lab.observedCount;document.getElementById('location').click();const on=lab.observedCount;document.getElementById('location').click();const off=lab.observedCount;const cloned=lab.config;cloned.tokens.accent='#123456';lab.controller.update(cloned);const after=lab.observedCount;const gen=lab.controller.state.runGeneration;lab.controller.pause('test');lab.controller.clearPause('test');lab.destroy();return {before,on,off,after,gen,zero:lab.metrics.counters};})()`);
 fs.writeFileSync('docs/fase-01b2/evidencia/cierre/lifecycle-browser.json',JSON.stringify(checks,null,2)+'\n');console.log(checks);
 await page.navigate('file:///C:/xampp/htdocs/celebremos.cloud/docs/fase-02/referencia/referencia/Editorial_Nocturna_Entradas_v24.html');
 const audit=await page.evaluate(`({title:document.title,sections:[...document.querySelectorAll('section')].map(e=>({id:e.id,classes:e.className,role:e.getAttribute('role')})),controls:[...document.querySelectorAll('select')].map(e=>({id:e.id,values:[...e.options].map(o=>o.value)})),scripts:[...document.scripts].map(s=>({external:!!s.src,chars:s.textContent.length})),images:document.images.length,embeddedImages:[...document.images].filter(e=>e.src.startsWith('data:')).length,externalRequests:performance.getEntriesByType('resource').filter(r=>/^https?:/.test(r.name)).map(r=>r.name),media:{audio:document.querySelectorAll('audio').length,video:document.querySelectorAll('video').length,canvas:document.querySelectorAll('canvas').length},dialogs:[...document.querySelectorAll('dialog')].map(d=>d.id),form:document.querySelectorAll('form').length,buttons:document.querySelectorAll('button').length,overflow:document.documentElement.scrollWidth>innerWidth})`);
 const errors=page.events.filter(e=>e.method==='Runtime.exceptionThrown').map(e=>e.params.exceptionDetails.text);
 fs.writeFileSync('docs/fase-02/evidencia/prototipo-dom.json',JSON.stringify({browser:version.Browser,...audit,errors},null,2)+'\n');console.log(audit);
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
