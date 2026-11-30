import fs from 'node:fs';import {browserPage} from './cdp-client.mjs';const{page,browser,targetId}=await browserPage();
try{
 await page.navigate('http://localhost:5173/lab/');
 await page.evaluate('window.__bfMarker="technical-session";window.__shows=[];addEventListener("pageshow",e=>window.__shows.push(e.persisted));const input=document.querySelector("input[name=demo-name]");input.value="Dato ficticio";input.dispatchEvent(new Event("input"))');
 const history=await page.send('Page.getNavigationHistory');const entryId=history.entries[history.currentIndex].id;
 await page.navigate('http://localhost:5173/gracias.html');await page.send('Page.navigateToHistoryEntry',{entryId});
 await new Promise(r=>setTimeout(r,1000));
 const state=await page.evaluate('({url:location.pathname,marker:window.__bfMarker||null,shows:window.__shows||[],value:document.querySelector("input[name=demo-name]")?.value||""})');
 const failures=page.events.filter(e=>e.method==='Page.backForwardCacheNotUsed').map(e=>e.params.notRestoredExplanations);
 const result={...state,nativeBfCache:state.shows.includes(true),failures};fs.writeFileSync('docs/fase-01a/evidencia/cierre/bfcache-nativo.json',JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
