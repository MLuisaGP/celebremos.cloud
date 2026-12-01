import test from 'node:test';import assert from 'node:assert/strict';import {webcrypto} from 'node:crypto';
import {twoPieceGeometry} from '../lab/editorial/nocturna/two-piece-geometry.js';
import {createTwoPieceMotion} from '../lab/editorial/nocturna/two-piece.js';
import {createMetrics} from '../src/experience/immersive/metrics.js';
import {createLocalMediaStore} from '../lab/editorial/nocturna/local-media.js';
const rect={x:760,y:250,width:400,height:350},photo={x:80,y:30,width:600,height:800};
test('M05 two-piece geometry delivers both live destinations and retains opaque envelope',()=>{
 for(const [width,height]of [[320,700],[390,844],[768,1024],[1440,900]])for(const hasPortrait of [false,true]){
  for(const time of [0,240,750,1300,1800,2420,2500,2600]){
   const g=twoPieceGeometry({width,height,text:rect,photo,hasPortrait,time});assert.equal(g.envelope.opacity,1);assert.ok(Object.values(g.text).every(Number.isFinite));
   if(time===0)assert.equal(g.flapBehind,false);
   if(time===2600){assert.deepEqual(g.text,rect);assert.deepEqual(g.photo,hasPortrait?photo:null);assert.equal(g.materialOpacity,0);assert.equal(g.handoff,1);assert.ok(g.envelope.y>height);}
  }
 }
});
test('M05 two-piece geometry adapts long content and orientation without stale coordinates',()=>{
 const a=twoPieceGeometry({width:390,height:844,text:rect,photo,hasPortrait:true,time:1250});
 const b=twoPieceGeometry({width:844,height:390,text:{...rect,height:700},photo,hasPortrait:true,time:1250});
 assert.notDeepEqual(a.text,b.text);assert.notDeepEqual(a.envelope,b.envelope);assert.throws(()=>twoPieceGeometry({width:0,height:900,text:rect,photo,hasPortrait:true,time:0}));
});
function motionSetup(profile='immersive'){
 const frames=new Map();let id=0,disposed=0,animation;
 const metrics=createMetrics(),draws=[];
 const view={element:{animate(_frames,options){animation={duration:options.duration,currentTime:0,pause(){},play(){},cancel(){},onfinish:null};return animation;}},draw:t=>draws.push(t),dispose:()=>disposed++};
 const environment={requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id)};
 let finished=0;const handle=createTwoPieceMotion({view,profile,metrics,environment,onFinish:()=>finished++});
 return {handle,metrics,frames,draws,get animation(){return animation;},get disposed(){return disposed;},get finished(){return finished;}};
}
test('M05 motion owns WAAPI/RAF, pauses, seeks, refreshes and cancels stale callbacks',()=>{
 for(const profile of ['immersive','subtle']){
  const e=motionSetup(profile);e.handle.prepare();e.handle.play();assert.equal(e.animation.duration,profile==='subtle'?1100:2600);assert.equal(e.frames.size,1);
  e.handle.seek(.5);assert.equal(e.draws.at(-1),1300);e.handle.pause();assert.equal(e.frames.size,0);e.handle.refresh();assert.equal(e.draws.at(-1),1300);e.handle.resume();const stale=[...e.frames.values()][0],finish=e.animation.onfinish;
  e.handle.cancel();stale();finish();assert.equal(e.finished,0);e.handle.dispose();e.handle.dispose();assert.equal(e.disposed,1);assert.ok(Object.values(e.metrics.counters).every(v=>v===0));
 }
});
test('M05 twenty motion cycles dispose all handles and deliver once at completion',()=>{
 for(let i=0;i<20;i++){const e=motionSetup();e.handle.prepare();e.handle.play();e.animation.onfinish();assert.equal(e.finished,1);assert.equal(e.handle.progress,1);e.handle.dispose();assert.ok(Object.values(e.metrics.counters).every(v=>v===0));assert.equal(e.frames.size,0);}
});
test('M05 media loader checks bytes, authorization and exact paths before creating image URLs',async()=>{
 const bytes=new TextEncoder().encode('controlled-fixture'),digest=[...new Uint8Array(await webcrypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
 const asset={url:'/lab/editorial/nocturna/media-local/'+digest+'.webp',sha256:digest,commercialRights:'pending',localAuthorization:'user-M05-internal-lab-only'};
 let created=0,revoked=0;const store=createLocalMediaStore({fixture:asset,alias:{...asset}},{crypto:webcrypto,fetcher:async()=>({ok:true,arrayBuffer:async()=>bytes.buffer}),urlAPI:{createObjectURL:()=>{created++;return 'blob:verified';},revokeObjectURL:()=>revoked++}});
 assert.equal(await store.load('fixture'),'blob:verified');assert.equal(await store.load('fixture'),'blob:verified');assert.equal(created,1);
 assert.equal(await store.load('alias'),'blob:verified');assert.equal(created,1);
 assert.equal(store.authorize({authorization:asset.localAuthorization,rights:{status:'pending'},variants:[{url:asset.url,integrity:digest}]}),true);
 assert.equal(store.authorize({authorization:asset.localAuthorization,rights:{status:'pending'},variants:[{url:asset.url.replace('media-local/','media-local/../'),integrity:digest}]}),false);
 store.dispose();assert.equal(revoked,1);await assert.rejects(store.load('fixture'));
 assert.throws(()=>createLocalMediaStore({fixture:{...asset,url:'/elsewhere/'+digest+'.webp'}}));
 const bad=createLocalMediaStore({fixture:asset},{crypto:webcrypto,fetcher:async()=>({ok:true,arrayBuffer:async()=>new Uint8Array([0]).buffer}),urlAPI:{createObjectURL:()=>{throw new Error('must not create image');}}});await assert.rejects(bad.load('fixture'),/integrity mismatch/);bad.dispose();
});
