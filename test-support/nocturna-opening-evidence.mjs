import fs from 'node:fs';import {browserPage} from './cdp-client.mjs';
const directory='docs/fase-02/evidencia/apertura-m05-local';const {page,browser,targetId}=await browserPage();const recordings=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function load(url){await page.navigate(url);for(let i=0;i<80;i++){if(await page.evaluate('!!window.__nocturnaPilot'))return;await wait(60);}throw new Error('Pilot not ready');}
async function shot(name){const r=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(directory+'/'+name+'.png',Buffer.from(r.data,'base64'));}
try{for(const [width,height]of [[390,844],[1440,900]]){
 await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<641});
 await page.navigate('file:///C:/xampp/htdocs/celebremos.cloud/'+directory+'/reference-review.local.html');
 await page.evaluate('window.__seekM05ForReview(0)');await shot(width+'-reference-closed');
 for(const [label,t]of [['flap',750],['extraction',1300],['settle',2100],['handoff',2550]]){await page.evaluate(`window.__seekM05ForReview(${t})`);await shot(`${width}-reference-${label}`);}
 await load('http://localhost:5173/lab/editorial/nocturna/');await shot(width+'-pilot-closed');await page.evaluate('__nocturnaPilot.open();');
 for(let i=0;i<80;i++){if(await page.evaluate('__nocturnaPilot.controller.state.phase==="opening"'))break;await wait(40);}
 await page.evaluate('__nocturnaPilot.controller.pause()');
 for(const [label,t]of [['flap',750],['extraction',1300],['settle',2100],['handoff',2550]]){await page.evaluate(`__nocturnaPilot.openingMotion.seek(${t}/2600)`);await shot(`${width}-pilot-${label}`);}
 await page.evaluate('__nocturnaPilot.controller.skipOpening()');await shot(width+'-pilot-final');
 const supported=await page.evaluate('typeof MediaRecorder!=="undefined"&&MediaRecorder.isTypeSupported("video/webm;codecs=vp8")');
 if(!supported){recordings.push({width,supported:false});continue;}
 await page.evaluate(`(()=>{const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;const stream=canvas.captureStream(12),chunks=[];const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2500000});const done=new Promise(resolve=>{recorder.onstop=resolve;});recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.start();window.__recording={canvas,stream,chunks,recorder,done};document.getElementById('replay').click();})()`);
 const started=Date.now();
 for(let i=0;i<36;i++){const frame=await page.send('Page.captureScreenshot',{format:'jpeg',quality:85});await page.evaluate(`(async()=>{const bytes=Uint8Array.from(atob('${frame.data}'),c=>c.charCodeAt(0));const image=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));__recording.canvas.getContext('2d').drawImage(image,0,0);image.close();})()`);await wait(80);}
 const result=await page.evaluate(`(async()=>{const r=__recording;r.recorder.stop();await r.done;r.stream.getTracks().forEach(t=>t.stop());const blob=new Blob(r.chunks,{type:'video/webm'});const base64=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(blob);});delete window.__recording;return {base64,phase:__nocturnaPilot.controller.state.phase};})()`);
 fs.writeFileSync(directory+'/'+width+'-opening.webm',Buffer.from(result.base64,'base64'));recordings.push({width,height,supported:true,phaseAtEnd:result.phase,capturedFrames:36,elapsedMs:Date.now()-started,method:'real WAAPI playback + CDP frames encoded by browser MediaRecorder VP8; capture overhead; not FPS benchmark'});
}fs.writeFileSync(directory+'/recordings.json',JSON.stringify(recordings,null,2)+'\n');console.log(recordings);
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
