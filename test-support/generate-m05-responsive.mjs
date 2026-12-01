// Explicit responsive derivatives only. Originals stay untouched and hash checked.
import fs from 'node:fs';import crypto from 'node:crypto';import {browserPage} from './cdp-client.mjs';
const source=JSON.parse(fs.readFileSync('lab/editorial/nocturna/assets.local.json','utf8'));
const {page,browser,targetId}=await browserPage();const variants={};
try{
 await page.navigate('http://localhost:5173/');
 for(const [name,widths]of [['01-escenario-arquitectonico.webp',[960,1440]],['02-retrato-valentina.webp',[720,900]]]){
  const original=source[name];const raw=fs.readFileSync('.'+original.url);if(crypto.createHash('sha256').update(raw).digest('hex')!==original.sha256)throw new Error('Original changed');
  variants[name]=[];
  for(const width of widths){
   const result=await page.evaluate(`(async()=>{const image=new Image();image.src=${JSON.stringify(original.url)};await image.decode();const canvas=document.createElement('canvas');canvas.width=${width};canvas.height=Math.round(image.naturalHeight*canvas.width/image.naturalWidth);const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,canvas.width,canvas.height);return {base64:canvas.toDataURL('image/webp',.92).split(',')[1],width:canvas.width,height:canvas.height};})()`);
   const bytes=Buffer.from(result.base64,'base64'),sha256=crypto.createHash('sha256').update(bytes).digest('hex'),url='/lab/editorial/nocturna/media-local/'+sha256+'.webp';fs.writeFileSync('.'+url,bytes);
   variants[name].push({...original,url,sha256,bytes:bytes.length,width:result.width,height:result.height,sourceSHA256:original.sha256,derivation:{tool:'Edge canvas WebP',quality:.92,operation:'resize down only',originalPreserved:true}});
  }
 }
 fs.writeFileSync('lab/editorial/nocturna/responsive.local.json',JSON.stringify(variants,null,2)+'\n');console.log(Object.fromEntries(Object.entries(variants).map(([k,v])=>[k,v.map(a=>({width:a.width,bytes:a.bytes}))])));
}finally{await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
