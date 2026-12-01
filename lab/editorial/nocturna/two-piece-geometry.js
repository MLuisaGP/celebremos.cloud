const clamp=value=>Math.max(0,Math.min(1,value));
export const segment=(time,start,end)=>{const p=clamp((time-start)/(end-start));return p*p*(3-2*p);};
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>Object.fromEntries(['x','y','width','height'].map(k=>[k,mix(a[k],b[k],t)]));
// Native v2.4 two-piece choreography, expressed independently of global DOM/state.
export function twoPieceGeometry({width:W,height:H,text,photo,hasPortrait,time}){
 if(!(W>0&&H>0&&text.width>0&&text.height>0))throw new Error('Opening destinations need live layout');
 const compact=W<=640,ew=Math.min(W*(compact?.86:.65),H*.95,680),eh=ew*.615,ex=(W-ew)/2,eyBase=H*.47-eh/2,ey0=eyBase+Math.max(0,eh*.64+12-eyBase)*segment(time,190,750);
 const pull=segment(time,650,1370),down=segment(time,1020,2460),pad=Math.max(7,Math.min(17,ew*.033));
 const scale=Math.max(.02,Math.min((ew*(hasPortrait?.49:.76)-2*pad)/text.width,(eh*.77-2*pad)/text.height));
 const tw=text.width*scale,th=text.height*scale;
 const textStart={x:hasPortrait?ex+ew*.53+(ew*.42-tw)/2:W/2-tw/2,y:ey0+(eh-th)/2-pull*Math.min(eh*.83,Math.max(0,ey0+(eh-th)/2-pad-12)),width:tw,height:th};
 const textMove=segment(time,1160,2500),photoMove=segment(time,1120,2470);
 let portrait=null;
 if(hasPortrait){
  const ps=Math.max(.02,Math.min((ew*.39-2*pad)/photo.width,(eh*.78-2*pad)/photo.height)),pw=photo.width*ps,ph=photo.height*ps;
  portrait=blend({x:ex+ew*.05+(ew*.39-pw)/2,y:ey0+(eh-ph)/2-pull*Math.min(eh*.90,Math.max(0,ey0+(eh-ph)/2-pad-12)),width:pw,height:ph},photo,photoMove);
 }
 return {envelope:{x:ex,y:ey0+(H+eh*.66+36-ey0)*down,width:ew,height:eh,scale:1+.025*segment(time,0,170)*(1-down),opacity:1},flapAngle:174*segment(time,190,750),flapBehind:segment(time,190,750)>=.56,release:segment(time,65,240),text:blend(textStart,text,textMove),photo:portrait,pad:pad*(1-textMove),photoPad:pad*.65*(1-photoMove),materialOpacity:1-segment(time,1540,2420),handoff:segment(time,2500,2600)};
}
