import fs from 'node:fs';import {browserPage} from './cdp-client.mjs';const {page,browser,targetId}=await browserPage();const observations=[];
try{
 for(const width of [447,768,1440]){await page.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768});await page.navigate('file:///C:/xampp/htdocs/celebremos.cloud/docs/fase-02/referencia/referencia/Editorial_Nocturna_Entradas_v24.html');await new Promise(r=>setTimeout(r,250));
 await page.evaluate('document.getElementById("entry").value="direct";document.getElementById("entry").dispatchEvent(new Event("change"));document.getElementById("profile").value="essential";document.getElementById("profile").dispatchEvent(new Event("change"))');
 const state=await page.evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,profile:document.getElementById('profile').value,entry:document.getElementById('entry').value,heroRect:(()=>{const r=document.getElementById('hero').getBoundingClientRect();return {width:r.width,height:r.height};})(),focusables:document.querySelectorAll('button,a,input,select').length})`);observations.push(state);
 const shot=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('docs/fase-02/evidencia/referencia-essential-'+width+'.png',Buffer.from(shot.data,'base64'));
 }
 observations.push({errors:page.events.filter(e=>e.method==='Runtime.exceptionThrown').map(e=>e.params.exceptionDetails.text),formsSubmitted:false});fs.writeFileSync('docs/fase-02/evidencia/observacion-responsive.json',JSON.stringify(observations,null,2)+'\n');console.log(observations);
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
