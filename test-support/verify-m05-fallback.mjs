import fs from 'node:fs';import assert from 'node:assert/strict';import {createServer} from 'vite';import {browserPage} from './cdp-client.mjs';
// Isolated dev server removes the local manifest bindings in memory only.
const server=await createServer({configFile:false,publicDir:false,server:{host:'localhost',port:5177,strictPort:true},plugins:[{name:'missing-local-media-test',enforce:'pre',transform(code,id){if(id.replaceAll('\\','/').endsWith('/lab/editorial/nocturna/main.js'))return code.replace("const local=import.meta.glob('./*.local.json',{eager:true,import:'default'});",'const local={};');}}]});
await server.listen();const {page,browser,targetId}=await browserPage();
try{await page.navigate('http://localhost:5177/lab/editorial/nocturna/');for(let i=0;i<80;i++){if(await page.evaluate('!!window.__nocturnaFallback'))break;await new Promise(r=>setTimeout(r,50));}
const result=await page.evaluate(`({fallback:!!window.__nocturnaFallback,message:window.__nocturnaFallback?.message,forms:document.querySelectorAll('#invitation form').length,images:document.images.length})`);assert.equal(result.fallback,true);assert.equal(result.forms,1);assert.equal(result.images,0);assert.equal(page.events.some(e=>e.method==='Runtime.exceptionThrown'),false);
fs.writeFileSync('docs/fase-02/evidencia/apertura-m05-local/fallback.json',JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();await server.close();}
