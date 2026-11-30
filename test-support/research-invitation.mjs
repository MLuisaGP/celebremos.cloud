import fs from 'node:fs';import {browserPage} from './cdp-client.mjs';const{page,browser,targetId}=await browserPage();try{
 await page.navigate('https://template-invitacion-boda.zaahdev.com/');await new Promise(r=>setTimeout(r,2800));
 const before=await page.evaluate(`({scenes:document.querySelectorAll('.scene').length,controls:[...document.querySelectorAll('[data-action]')].map(e=>({action:e.getAttribute('data-action'),label:e.getAttribute('aria-label')})),openingButtons:[...document.querySelectorAll('.scene--envelope button')].map(e=>({class:e.className,label:e.getAttribute('aria-label'),visible:e.getBoundingClientRect().width>0})),motionReduced:matchMedia('(prefers-reduced-motion: reduce)').matches,controller:typeof window.invitacion})`);
 const canOpen=before.openingButtons.filter(e=>e.visible&&e.class==='seal').length===1;
 if(canOpen){await page.evaluate('document.querySelector(".scene--envelope .seal").click()');await new Promise(r=>setTimeout(r,3500));}
 const after=await page.evaluate(`({playerVisible:!document.querySelector('.player')?.hidden,activeScenes:[...document.querySelectorAll('.scene')].filter(e=>e.classList.contains('is-active')).map(e=>e.id),toggleLabel:document.querySelector('[data-action="toggle"]')?.getAttribute('aria-label')})`);
 if(after.playerVisible){await page.evaluate('document.querySelector("[data-action=toggle]").click()');after.afterPauseLabel=await page.evaluate('document.querySelector("[data-action=toggle]").getAttribute("aria-label")');}
 fs.writeFileSync('docs/fase-01b/evidencia/referencia-invitacion.json',JSON.stringify({before,openingClicked:canOpen,after,formsSubmitted:false},null,2)+'\n');console.log({before,canOpen,after});
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
