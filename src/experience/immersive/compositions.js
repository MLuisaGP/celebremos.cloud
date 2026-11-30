// Original synthetic compositions. Only these code-owned roles enter native presets.
export function createComposition(doc,kind){
 const node=(tag,className)=>{const el=doc.createElement(tag);el.className=className;return el;};
 const frame=node('div','motion-art '+(kind==='portrait'?'motion-portrait':'motion-depth'));frame.setAttribute('aria-hidden','true');
 if(kind==='portrait'){const image=node('img','motion-portrait-image');image.src='/lab/assets/portrait-v1.svg';image.alt='';image.width=800;image.height=900;frame.append(image);return {element:frame,targets:{frame,image}};}
 const back=node('div','motion-plane motion-back'),middle=node('div','motion-plane motion-middle'),front=node('div','motion-plane motion-front');frame.append(back,middle,front);return {element:frame,targets:{frame,back,middle,front}};
}
