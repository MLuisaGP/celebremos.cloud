import {twoPieceGeometry,segment} from './two-piece-geometry.js';
let serial=0;
export function createTwoPieceView({hero,art,assets,material,engraving,onOpen,onSkip,onPause,readName,urlForPath}){
 const doc=hero.ownerDocument,node=(tag,cls)=>{const e=doc.createElement(tag);if(cls)e.className=cls;return e;};
 const prefix='m05-opening-'+(++serial)+'-';const overlay=node('div','two-piece-opening');overlay.dataset.material=material.exterior;overlay.dataset.letter=material.letter;overlay.dataset.ornament=material.ornament;
 const surface=node('div','opening-surface');overlay.append(surface);
 const parse=html=>{const template=node('template');template.innerHTML=html;for(const e of template.content.querySelectorAll('[id]'))e.id=prefix+e.id;for(const e of template.content.querySelectorAll('*'))for(const a of [...e.attributes]){if(a.value.includes('url(#'))e.setAttribute(a.name,a.value.replaceAll('url(#','url(#'+prefix));if(a.name.startsWith('on'))e.removeAttribute(a.name);}for(const image of template.content.querySelectorAll('image')){const source=image.getAttribute('href')||image.getAttribute('xlink:href');const url=urlForPath(source);if(url){image.setAttribute('href',url);image.removeAttribute('xlink:href');}else image.closest('pattern')?.remove();}return template.content.firstElementChild;};
 const camera=part=>{const c=node('div','wax-camera '+part),shell=node('div','wax-env');c.append(shell);overlay.append(c);return {camera:c,shell};};
 const back=camera('back-layer'),flap=camera('flap-layer'),pocket=camera('pocket-layer');
 const backArt=parse(art['wax-back']),frontArt=parse(art['wax-front']),flapArt=parse(art['wax-flap']);
 const permittedPatterns=new Set(['grain','mat-'+material.exterior,'m04-liner-'+material.exterior]);
 for(const pattern of frontArt.querySelectorAll('pattern'))if(!permittedPatterns.has(pattern.id.replace(prefix,'')))pattern.remove();
 back.shell.append(backArt);flap.shell.append(flapArt);pocket.shell.append(frontArt);
 const wax=flapArt.querySelector('.wax-seal');wax.replaceChildren();const waxBody=node('div','wax-body');waxBody.style.backgroundImage=`url("${assets['lacre-'+material.seal+'.webp'].url}")`;
 const svg=new DOMParser().parseFromString(engraving.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').documentElement;svg.setAttribute('aria-hidden','true');waxBody.append(doc.importNode(svg,true));wax.append(waxBody);
 wax.querySelector('.m04-laurel').style.display=material.seal==='laurel'?'block':'none';
 const initials=readName().split(/\s+|&/).filter(Boolean).map(w=>[...w][0]).slice(0,3).join('').toUpperCase()||'V';for(const t of wax.querySelectorAll('text')){t.textContent=initials;t.setAttribute('font-size',initials.length>1?'24':'32');}
 overlay.style.setProperty('--material-tile',`url("${assets[material.exterior+'.webp'].url}")`);
 overlay.style.setProperty('--liner-tile',`url("${assets['forro-'+material.exterior+'.webp'].url}")`);
 overlay.style.setProperty('--letter-tile',`url("${assets[material.letter==='ivory'?'ivory.webp':'card.webp'].url}")`);
 if(hero.querySelector('.portrait-plane'))overlay.style.setProperty('--photo-tile',`url("${assets['card.webp'].url}")`);
 overlay.style.setProperty('--ornament-tile',material.ornament==='none'?'none':`url("${assets['ornamento-botanico.svg'].url}")`);
 overlay.style.setProperty('--paper','url(#'+prefix+'mat-'+material.exterior+')');
 for(const name of ['mat-side','mat-bottom','mat-flap'])overlay.style.setProperty('--'+name,'url(#'+prefix+name+')');
 overlay.style.setProperty('--liner-pattern','url(#'+prefix+'m04-liner-'+material.exterior+')');
 overlay.style.setProperty('--light-side','url(#'+prefix+'m04-light-side)');overlay.style.setProperty('--light-bottom','url(#'+prefix+'m04-light-bottom)');overlay.style.setProperty('--light-flap','url(#'+prefix+'m04-light-flap)');
 const textTarget=hero.querySelector('.copy'),photoTarget=hero.querySelector('.portrait-plane');
 const pieces=[];
 function piece(target,type){
  const e=node('div','piece '+type),paper=node('div','piece-paper'),copy=target.cloneNode(true);copy.style.margin='0';
  for(const el of [copy,...copy.querySelectorAll('*')]){el.removeAttribute('id');el.removeAttribute('name');if(el.tagName==='IMG')el.alt='';}
  for(const control of copy.querySelectorAll('a,button,input,select,textarea,form')){const spacer=node('span',control.className);spacer.textContent=control.textContent;spacer.style.display='inline-block';control.replaceWith(spacer);}
  // Controls from the live copy are never cloned into the decorative presentation.
  const liveControls=target.querySelectorAll('a,button,input,select,textarea,form');
  if(type==='text-piece'&&liveControls.length){const spacer=copy.lastElementChild;spacer.style.height=liveControls[liveControls.length-1].getBoundingClientRect().height+'px';}
  e.setAttribute('aria-hidden','true');e.setAttribute('inert','');e.append(paper,copy);overlay.append(e);pieces.push(e);return {element:e,paper,copy};
 }
 const textPiece=piece(textTarget,'text-piece'),photoPiece=photoTarget?piece(photoTarget,'photo-piece'):null;
 for(const c of [back.camera,flap.camera,pocket.camera]){c.setAttribute('aria-hidden','true');c.setAttribute('inert','');}
 const controls=node('div','opening-controls'),open=node('button'),skip=node('button'),pause=node('button');open.textContent='Abrir invitación';skip.textContent='Omitir apertura';pause.textContent='Pausar / continuar';open.addEventListener('click',onOpen);skip.addEventListener('click',onSkip);pause.addEventListener('click',onPause);controls.append(open,skip,pause);overlay.append(controls);
 const caption=node('div','opening-caption'),captionEyebrow=node('div','eyebrow'),captionTitle=node('p');captionEyebrow.textContent='CORRESPONDENCIA / I';captionTitle.textContent='Una carta para ti.';caption.append(captionEyebrow,captionTitle);overlay.append(caption);
 hero.append(overlay);hero.closest('#invitation').dataset.opening='true';
 const saved=[textTarget,photoTarget].filter(Boolean).map(e=>({e,visibility:e.style.visibility,inert:e.inert,hidden:e.getAttribute('aria-hidden')}));
 for(const {e}of saved){e.style.visibility='hidden';e.inert=true;e.setAttribute('aria-hidden','true');}
 let disposed=false,lastTime=0,lastGeometry,layout;
 function measure(){const root=hero.getBoundingClientRect();const read=target=>{const r=target.getBoundingClientRect();return {x:r.left-root.left,y:r.top-root.top,width:r.width,height:r.height};};layout={width:hero.clientWidth,height:hero.clientHeight,text:read(textTarget),photo:photoTarget?read(photoTarget):null};}
 measure();
 const observer=new ResizeObserver(()=>{if(!disposed){measure();draw(lastTime);}});observer.observe(hero);observer.observe(textTarget);if(photoTarget)observer.observe(photoTarget);
 const refresh=()=>{if(!disposed){measure();draw(lastTime);}};doc.fonts?.addEventListener('loadingdone',refresh);globalThis.addEventListener('orientationchange',refresh);globalThis.addEventListener('resize',refresh);
 function draw(time){
  if(disposed)return;lastTime=time;
  const {text,photo,width,height}=layout,g=twoPieceGeometry({width,height,text,photo,hasPortrait:!!photoTarget,time});lastGeometry=g;
  for(const shell of [back.shell,flap.shell,pocket.shell])Object.assign(shell.style,{left:'0px',top:'0px',width:g.envelope.width+'px',height:g.envelope.height+'px',transform:`translate3d(${g.envelope.x}px,${g.envelope.y}px,0) scale(${g.envelope.scale})`,opacity:'1'});
  flapArt.style.transform=`rotateX(${g.flapAngle}deg)`;flap.camera.classList.toggle('is-open',g.flapBehind);wax.style.transform=`translateZ(${g.release*1.7}px) rotate(${g.release*1.2}deg)`;
  const place=(p,final,current,padding)=>{const sx=current.width/final.width,sy=current.height/final.height;Object.assign(p.element.style,{left:'0px',top:'0px',width:final.width+'px',height:final.height+'px',transform:`translate3d(${current.x}px,${current.y}px,0) scale(${sx},${sy})`,opacity:String(1-g.handoff)});p.paper.style.opacity=String(g.materialOpacity);if(p===photoPiece)p.paper.style.maskImage=`radial-gradient(ellipse at center,#000 ${Math.round(100*g.materialOpacity)}%,transparent 100%)`;p.paper.style.transform=`scale(${1+2*padding/Math.max(.001,current.width)},${1+2*padding/Math.max(.001,current.height)})`;};
  place(textPiece,text,g.text,g.pad);if(photoPiece){place(photoPiece,photo,g.photo,g.photoPad);if(width<=640||hero.dataset.variant!=='portrait-full'){const t=1-g.materialOpacity,end=Math.max(1,Math.min(photo.height,height-photo.y));const start=photo.height+(end*.5-photo.height)*t,finish=photo.height+1+(end-photo.height-1)*t;photoPiece.copy.querySelector('.portrait-clip').style.maskImage=`linear-gradient(to bottom,#000 0px,#000 ${start}px,transparent ${finish}px)`;}}
  // Material dissolves, then decorative content hands off to the exact live DOM.
  overlay.style.setProperty('--piece-ink',`rgb(${Math.round(73+(246-73)*(segment(time,1800,2280)))} ${Math.round(51+(233-51)*(segment(time,1800,2280)))} ${Math.round(37+(216-37)*(segment(time,1800,2280)))})`);
  surface.style.opacity=String(1-segment(time,1960,2520));overlay.style.setProperty('--flap-shadow',String((1-segment(time,190,750))*.55+.12));
  textTarget.style.visibility=g.handoff>0?'visible':'hidden';textTarget.style.opacity='1';if(photoTarget){photoTarget.style.visibility=g.handoff>0?'visible':'hidden';photoTarget.style.opacity='1';}
  open.hidden=time>0;caption.hidden=time>0;pause.hidden=time===0;
 }
 function dispose(){if(disposed)return;disposed=true;observer.disconnect();doc.fonts?.removeEventListener('loadingdone',refresh);globalThis.removeEventListener('orientationchange',refresh);globalThis.removeEventListener('resize',refresh);overlay.remove();hero.closest('#invitation')?.removeAttribute('data-opening');for(const item of saved){item.e.style.visibility=item.visibility;item.e.style.removeProperty('opacity');item.e.inert=item.inert;if(item.hidden===null)item.e.removeAttribute('aria-hidden');else item.e.setAttribute('aria-hidden',item.hidden);}}
 return {element:overlay,draw,refresh,dispose,get geometry(){return lastGeometry;}};
}
export function createTwoPieceMotion({view,profile,metrics,onProgress=()=>{},onFinish=()=>{},environment=globalThis}){
 const duration=profile==='subtle'?1100:2600;let state='idle',animation=null,raf=null,disposed=false,generation=0,progress=0;
 const stopRAF=()=>{if(raf!==null){environment.cancelAnimationFrame(raf);raf=null;metrics.add('raf',-1);}};
 const clearAnimation=()=>{if(animation){animation.onfinish=null;animation.cancel();animation=null;metrics.add('animations',-1);}};
 function frame(token){if(disposed||state!=='playing'||token!==generation)return;const scheduled=environment.requestAnimationFrame(()=>{if(raf!==scheduled)return;raf=null;metrics.add('raf',-1);if(disposed||token!==generation||state!=='playing')return;progress=Math.max(0,Math.min(1,(Number(animation.currentTime)||0)/duration));view.draw(progress*2600);onProgress(progress);frame(token);});raf=scheduled;metrics.add('raf');}
 const api={prepare(){if(disposed)return;state='prepared';view.draw(0);},play(){if(disposed||state==='playing')return;if(!animation){animation=view.element.animate([{outlineOffset:'0px'},{outlineOffset:'0px'}],{duration,fill:'both'});animation.pause();animation.currentTime=progress*duration;metrics.add('animations');const token=++generation;animation.onfinish=()=>{if(disposed||token!==generation)return;progress=1;state='finished';stopRAF();view.draw(2600);onProgress(1);onFinish();};}state='playing';animation.play();frame(generation);},pause(){if(disposed)return;animation?.pause();stopRAF();state='paused';},resume(){if(state==='paused')api.play();},seek(value){if(disposed)return;progress=Math.max(0,Math.min(1,value));if(animation)animation.currentTime=progress*duration;view.draw(progress*2600);onProgress(progress);},refresh(){if(!disposed){view.refresh?.();view.draw(progress*2600);}},cancel(){if(disposed||state==='cancelled')return;generation++;stopRAF();clearAnimation();progress=1;state='cancelled';view.dispose();},dispose(){if(disposed)return;api.cancel();disposed=true;state='disposed';},get progress(){return progress;},get state(){return state;}};return api;
}
