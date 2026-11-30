import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import path from 'node:path';import os from 'node:os';import {browserPage} from './cdp-client.mjs';
const {page,browser,targetId,version}=await browserPage();const comparisons=[];
try{
 await page.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 for(const width of [360,390,768,1024,1440]){
  await page.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768});
  const shots=[];
  for(const port of [5174,5173]){
   await page.navigate('http://localhost:'+port+'/');await page.evaluate('document.fonts.ready.then(()=>true)');
   await page.evaluate('document.documentElement.style.scrollbarWidth="none"; new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))).then(()=>document.fonts.ready)');await new Promise(r=>setTimeout(r,250));
   const screenshot=await page.send('Page.captureScreenshot',{format:'png'});const bytes=Buffer.from(screenshot.data,'base64');
   const file=`docs/fase-01a/evidencia/cierre/comercial-${width}-${port===5174?'baseline':'actual'}.png`;fs.writeFileSync(file,bytes);shots.push(crypto.createHash('sha256').update(bytes).digest('hex'));
  }
  comparisons.push({width,equalPixels:shots[0]===shots[1]});
 }
 const wizard=[];
 for(const port of [5174,5173]){
  await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await page.navigate('http://localhost:'+port+'/');await page.evaluate('document.fonts.ready.then(()=>true)');
  await page.evaluate('document.getElementById("btn-open-quote-modal").click();document.getElementById("eventName").value="Evento tecnico ficticio";document.getElementById("eventName").dispatchEvent(new Event("input",{bubbles:true}));document.getElementById("btn-wizard-next").click();document.getElementById("btn-wizard-next").click();document.getElementById("btn-wizard-next").click()');
  const summary=await page.evaluate('({badge:document.getElementById("wizard-step-badge").textContent,amount:document.getElementById("summary-due-amount").textContent,lines:document.getElementById("summary-lines").textContent})');
  const screenshot=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`docs/fase-01a/evidencia/cierre/cotizador-${port===5174?'baseline':'actual'}.png`,Buffer.from(screenshot.data,'base64'));wizard.push(summary);
 }
 const output={browser:version.Browser,comparisons,wizardEqual:JSON.stringify(wizard[0])===JSON.stringify(wizard[1]),wizard,baselineNote:'cf55c18; logo concurrente y solo variables publicas VITE alineados en copia temporal. Reduce motion, fuentes cargadas y scrollbarWidth none en ambos documentos para capturas deterministas. Sin envios de formularios.'};
 fs.writeFileSync('docs/fase-01a/evidencia/cierre/regresion-comercial.json',JSON.stringify(output,null,2)+'\n');console.log(output);
 assert.ok(comparisons.every(c=>c.equalPixels),'Diferencia visual de landing');assert.ok(output.wizardEqual,'Diferencia de resumen comercial');
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
