import fs from 'node:fs';import {browserPage} from './cdp-client.mjs';
const {page,browser,targetId}=await browserPage();const directory='docs/fase-02/evidencia/m05-local';
async function shot(selector,name){await page.evaluate(`document.querySelector('${selector}').scrollIntoView({block:'start'})`);await new Promise(r=>setTimeout(r,150));const clip=await page.evaluate(`(()=>{const r=document.querySelector('${selector}').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()`);const result=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});fs.writeFileSync(directory+'/'+name+'.png',Buffer.from(result.data,'base64'));}
try{for(const [width,height]of [[390,844],[768,1024],[1440,900]]){
 await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<641});
 await page.navigate('file:///C:/xampp/htdocs/celebremos.cloud/docs/fase-02/referencia-m05-local/referencia/Nocturna_Champagne_Referencia_Artistica_M05.html');
 await page.evaluate(`(()=>{for(const [id,value]of [['entry','direct'],['profile','essential']]){const e=document.getElementById(id);e.value=value;e.dispatchEvent(new Event('change'));}document.querySelector('#date .details strong').textContent='Una noche especial';document.querySelector('#date .details small').textContent='12 de junio de 2027 a las 7:00 p.m.';document.getElementById('return').hidden=true;document.getElementById('m04Recover').hidden=true;})()`);
 await shot('#date',width+'-reference-date');await shot('#rsvp',width+'-reference-rsvp');
 await page.navigate('http://localhost:5173/lab/editorial/nocturna/');await new Promise(r=>setTimeout(r,300));await shot('#exp-date-main',width+'-pilot-date');await shot('#exp-rsvp-main',width+'-pilot-rsvp');
}console.log('Date/RSVP comparisons refreshed');}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
