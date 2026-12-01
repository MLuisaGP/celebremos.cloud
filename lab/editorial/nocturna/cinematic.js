import {createScrollPassage} from '../../../src/experience/integration/scroll-passage.js';
import {createIntegrationRegistry} from '../../../src/experience/integration/registry.js';
const clamp=v=>Math.max(0,Math.min(1,v)),part=(a,b,p)=>clamp((p-a)/(b-a)),smooth=v=>v*v*(3-2*v),out=v=>1-(1-v)**3,mix=(a,b,p)=>a+(b-a)*p;
// M05 render(v), expressed as a pure, pinned motion adapter. No visitor code.
export function passageFrame(progress,{width,profile='immersive',variant='portrait-full'}){
 const p=clamp(progress),m=profile==='subtle'?.38:1,small=width<=640,has=variant!=='type-only',close=variant==='portrait-close',c=smooth(p),f=part(.25,.73,p),d=part(.34,.85,p);
 return {ha:1-smooth(f),da:out(d),heroY:-44*m*f,dateY:30*m*(1-out(d)),camera:1+(small?.13:.24)*m*c,cx:-32*m*c,cy:-18*m*c,bgBlur:has?mix(1.8,0,part(.25,.9,p))*m:0,faceX:small?0:!close?-width*.76*m*smooth(part(.38,.91,p)):-120*m*smooth(part(.36,1,p)),faceS:small?1:1-.04*m*c,faceA:!small&&!close?1:1-smooth(part(.38,.88,p)),focus:6*m*part(.4,.83,p),frontX:-40*m*c,frontY:-36*m*c,frontBlur:mix(8,13,c*m),frontA:mix(.72,.38,c),veil:mix(.06,.31,c),light:mix(.16,.07,c)};
}
function createMotion({roles,profile,variant}){
 const {stage,hero,date}=roles;let width=registry.measure({id:'nocturna-m05-stage-bounds',version:'0.1.0'},{roles}).width,disposed=false,progress=0;
 const pixels=new Set(['heroY','dateY','cx','cy','bgBlur','faceX','focus','frontX','frontY','frontBlur']);
 function seek(p){if(disposed)return;progress=p;const frame=passageFrame(p,{width,profile,variant});for(const [key,value]of Object.entries(frame))stage.style.setProperty('--'+key,String(value)+(pixels.has(key)?'px':''));hero.inert=p>=.58;date.inert=p<.52;hero.setAttribute('aria-hidden',String(p>=.58));date.setAttribute('aria-hidden',String(p<.52));stage.dataset.progress=String(p);}
 return {seek,refresh(){width=registry.measure({id:'nocturna-m05-stage-bounds',version:'0.1.0'},{roles}).width;},cancel(){},dispose(){if(disposed)return;disposed=true;for(const section of [hero,date]){section.inert=false;section.removeAttribute('aria-hidden');}},get progress(){return progress;}};
}
const registry=createIntegrationRegistry({motions:[{id:'nocturna-m05-passage',version:'0.1.0',requiredRoles:['stage','hero','date'],create:createMotion}],geometries:[{id:'nocturna-m05-stage-bounds',version:'0.1.0',measure:({roles})=>({width:roles.stage.clientWidth})}]});
export function mountPassage({hero,date,profile,variant,onError=()=>{}}){
 const doc=hero.ownerDocument,parent=hero.parentNode,track=doc.createElement('div'),stage=doc.createElement('div'),sentinel=doc.createElement('span');
 track.className='nocturna-track';stage.className='nocturna-stage';sentinel.className='passage-destination';sentinel.setAttribute('aria-hidden','true');
 parent.insertBefore(track,hero);track.append(stage,sentinel);stage.append(hero,date);
 const world=hero.querySelector('.world');if(world)stage.prepend(world);
 const motion=registry.motion({id:'nocturna-m05-passage',version:'0.1.0'},{roles:{stage,hero,date},profile,variant});
 const driver=createScrollPassage({source:track,destination:sentinel,handle:motion,onError});
 // A real end marker makes native hash navigation and keyboard activation land at the date.
 const dateMarker=doc.createElement('span');dateMarker.id='nocturna-date-arrival';sentinel.append(dateMarker);const link=hero.querySelector('.jump'),href=link?.getAttribute('href');if(link)link.href='#'+dateMarker.id;
 let disposed=false;
 return {track,stage,motion,refresh:()=>driver.refresh(),setSuspended:active=>driver.setSuspended(active),dispose(){if(disposed)return;disposed=true;driver.dispose();if(link&&href)link.setAttribute('href',href);if(world)hero.prepend(world);parent.insertBefore(hero,track);parent.insertBefore(date,track);track.remove();}};
}
export function revealPortrait({hero,profile,metrics,onDone=()=>{}}){
 const easing='cubic-bezier(.22,1,.36,1)',subtle=profile==='subtle',animations=[];let disposed=false;
 const animate=(element,frames,duration,delay=0)=>{if(!element||typeof element.animate!=='function')return;const animation=element.animate(frames,{duration,delay,easing,fill:'both'});animations.push(animation);metrics.add('animations');};
 animate(hero.closest('.nocturna-stage')?.querySelector('.back')||hero.querySelector('.back'),[{transform:'scale(1.06)',filter:'brightness(.72)'},{transform:'none',filter:'blur(1.8px)'}],subtle?350:850);
 animate(hero.querySelector('.portrait-clip'),[{clipPath:'inset(0 100% 0 0)',opacity:.1,filter:'blur(8px)'},{clipPath:'inset(0)',opacity:1,filter:'blur(0)'}],subtle?320:650,55);
 animate(hero.querySelector('.copy'),[{opacity:0,transform:'translateY(17px)',clipPath:'inset(0 0 100% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],subtle?300:520,subtle?40:130);
 const dispose=()=>{if(disposed)return;disposed=true;globalThis.removeEventListener?.('scroll',dispose);for(const animation of animations){animation.cancel();metrics.add('animations',-1);}onDone();};
 globalThis.addEventListener?.('scroll',dispose,{once:true,passive:true});
 Promise.all(animations.map(a=>a.finished.catch(()=>{}))).then(dispose);
 return {dispose};
}
