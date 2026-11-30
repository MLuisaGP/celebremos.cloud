import fs from 'node:fs';import assert from 'node:assert/strict';
import {browserPage} from './cdp-client.mjs';
const {page,browser,targetId,version}=await browserPage();
const results=[];
const verify=(name,value)=>{results.push({name,passed:!!value});assert.ok(value,name);};
try{
 await page.navigate('http://localhost:5173/lab/');
 for(const width of [360,390,768,1024,1440]){
  await page.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768});
  await page.evaluate('crypto.subtle.digest("SHA-256",new TextEncoder().encode("settle")).then(()=>true)');await new Promise(r=>setTimeout(r,180));
  const metrics=await page.evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,sections:document.querySelectorAll("#invitation section").length,forms:document.querySelectorAll("#invitation form").length})');
  verify(`viewport-${width}-sin-overflow`,metrics.scrollWidth<=metrics.width);
  verify(`viewport-${width}-secciones`,metrics.sections===3&&metrics.forms===1);
  const layout=await page.send('Page.getLayoutMetrics');const shot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(layout.cssContentSize.height),scale:1}});fs.writeFileSync(`docs/fase-01a/evidencia/cierre/lab-${width}.png`,Buffer.from(shot.data,'base64'));
 }
 await page.evaluate('document.activeElement?.blur();window.scrollTo(0,0)');
 await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 verify('teclado-tab-a-control',await page.evaluate('document.activeElement.id === "fixture"'));
 await page.evaluate('document.querySelector("input[name=demo-name]").focus()');await page.send('Input.insertText',{text:'Visitante ficticio'});
 await page.evaluate('document.getElementById("representation").value="technical-framed";document.getElementById("representation").dispatchEvent(new Event("change",{bubbles:true}))');
 verify('representacion-mantiene-formulario',await page.evaluate('document.querySelector("input[name=demo-name]").value === "Visitante ficticio" && document.querySelectorAll(".exp-framed").length===3'));
 await page.evaluate('const c=document.querySelector("input[data-module-id=rsvp]");c.focus();c.click()');
 verify('desactivar-quita-formulario-y-preserva-foco-control',await page.evaluate('document.querySelectorAll("#invitation form").length===0 && document.activeElement.dataset.moduleId==="rsvp"'));
 await page.evaluate('document.querySelector("input[data-module-id=rsvp]").click()');
 verify('reactivar-mantiene-datos',await page.evaluate('document.querySelector("input[name=demo-name]").value === "Visitante ficticio"'));
 // Exercise the actual renderer module with a separate DOM root, not a test double.
 const dom=await page.evaluate(`(async()=>{
  const {createRenderer}=await import('/src/experience/renderer.js');const {default:fixture}=await import('/fixtures/experience/immersive.json?import');
  const root=document.createElement('div');document.body.append(root);const c=structuredClone(fixture),r=createRenderer(root);r.mount(c);
  let input=root.querySelector('input');input.value='Estado retenido';input.dispatchEvent(new Event('input'));input.focus();
  c.template.familyId='technical-framed';for(const s of c.sections)s.variant='framed';r.update(c);
  const rebuilt=root.querySelector('input');const rebuiltFocus=document.activeElement===rebuilt&&rebuilt.value==='Estado retenido';
  c.sections.find(s=>s.type==='rsvp').enabled=false;c.modules.find(m=>m.id==='rsvp').enabled=false;r.update(c);
  const removalFocus=root.contains(document.activeElement)&&document.activeElement.matches('h1,h2');
  r.destroy();let submits=0;
  for(let i=0;i<20;i++){const next=createRenderer(root,{onSimulatedSubmit:()=>submits++});next.mount(fixture);next.update(fixture);root.querySelector('form').dispatchEvent(new Event('submit',{cancelable:true}));next.destroy();}
  const empty=root.children.length===0;root.remove();return {rebuiltFocus,removalFocus,empty,submits};
 })()`);
 verify('reconstruccion-restaura-foco-y-estado',dom.rebuiltFocus);verify('retirar-seccion-restaura-foco',dom.removalFocus);verify('20-ciclos-un-submit-sin-nodos-huerfanos',dom.empty&&dom.submits===20);
 await page.evaluate('document.querySelector("#invitation a[href=\\"#exp-program-main\\"]").click()');
 await page.evaluate('document.querySelector("#invitation a[href=\\"#exp-hero-main\\"]").click()');
 await page.evaluate('history.back()');await new Promise(r=>setTimeout(r,200));verify('history-back',await page.evaluate('location.hash==="#exp-program-main"'));
 await page.evaluate('history.forward()');await new Promise(r=>setTimeout(r,200));verify('history-forward',await page.evaluate('location.hash==="#exp-hero-main"'));
 // Persisted page lifecycle is simulated explicitly; native BFCache is reported separately below.
 await page.evaluate('window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true}));window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true}))');
 verify('persisted-pageshow-preserva-formulario',await page.evaluate('document.querySelector("input[name=demo-name]").value==="Visitante ficticio"'));
 const external=page.events.filter(e=>e.method==='Network.requestWillBeSent').map(e=>e.params.request.url).filter(u=>!u.startsWith('http://localhost:5173/')&&!u.startsWith('ws://localhost:5173/')&&!u.startsWith('data:'));
 const errors=page.events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Log.entryAdded'&&e.params.entry.level==='error');
 verify('sin-red-externa',external.length===0);verify('sin-errores-consola',errors.length===0);
 fs.writeFileSync('docs/fase-01a/evidencia/cierre/navegador.json',JSON.stringify({browser:version.Browser,results,external,errors,lifecycleNote:'pageshow/pagehide persisted simulados; falta confirmar BFCache nativo en navegacion a otra pagina.'},null,2)+'\n');
 console.log(JSON.stringify({browser:version.Browser,results},null,2));
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
