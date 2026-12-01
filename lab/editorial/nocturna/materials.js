const localModules=import.meta.glob('./engraving.local.js',{eager:true,import:'engraving'});
const engraving=localModules['./engraving.local.js'];
// Static material inspection only. The flap animation is a later review milestone.
export function mountMaterialInspector(root,assets,readName,{ready=async()=>{},resolveURL=name=>assets[name].url}={}){
 const node=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
 function select(label,options){const l=node('label',label),s=node('select');for(const [value,text]of options){const o=node('option',text);o.value=value;s.append(o);}l.append(s);root.append(l);return s;}
 const material=select('Exterior',[['champagne','Champagne'],['cafe-leche','Café con leche'],['dorado','Dorado']]);
 const letter=select('Carta',[['ivory','Marfil'],['dark','Oscura']]);
 const seal=select('Lacre',[['laurel','Bronce · laurel'],['plain','Bronce · clásico'],['dark','Bronce oscuro']]);
 const ornament=select('Ornamento',[['botanical','Botánico'],['dry','Grabado en seco'],['foil','Foil suave'],['none','Ninguno']]);
 const sample=node('div');sample.className='material-sample';const exterior=node('div','Exterior'),liner=node('div','Forro asociado'),paper=node('div','Carta');for(const e of [exterior,liner,paper]){e.className='material-tile';sample.append(e);}root.append(sample);
 const wax=node('div');wax.className='wax-sample';const svg=new DOMParser().parseFromString(engraving.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').documentElement;svg.setAttribute('aria-hidden','true');wax.append(document.importNode(svg,true));root.append(wax);
 const hint=node('p','Lacre: cuerpo alfa y grabado SVG dinámico. Iniciales derivadas del contenido de protagonistas. Solo inspección estática; aún no representa la solapa animada.');root.append(hint);
 const url=name=>`url("${resolveURL(name)}")`;let generation=0;
 async function refresh(){
  const token=++generation;
  try{await ready([material.value+'.webp','forro-'+material.value+'.webp',letter.value==='ivory'?'ivory.webp':'card.webp','lacre-'+seal.value+'.webp',...(ornament.value==='none'?[]:['ornamento-botanico.svg'])]);}catch(error){hint.textContent='No se pudieron verificar los materiales: '+error.message;return;}
  if(token!==generation)return;
  exterior.style.backgroundImage=url(material.value+'.webp');liner.style.backgroundImage=url('forro-'+material.value+'.webp');paper.style.backgroundImage=url(letter.value==='ivory'?'ivory.webp':'card.webp');paper.style.color=letter.value==='ivory'?'#493325':'#f6e9d8';
  wax.style.backgroundImage=url('lacre-'+seal.value+'.webp');wax.querySelector('.m04-laurel').style.display=seal.value==='laurel'?'block':'none';
  const initials=readName().split(/\s+|&/).filter(Boolean).map(word=>[...word][0]).slice(0,3).join('').toUpperCase()||'V';for(const text of wax.querySelectorAll('text')){text.textContent=initials;text.setAttribute('font-size',initials.length>1?'24':'32');}
  paper.style.setProperty('--ornament',ornament.value==='none'?'none':url('ornamento-botanico.svg'));paper.dataset.ornament=ornament.value;
  exterior.style.boxShadow=material.value==='dorado'?'0 12px 26px #08050366,inset 0 0 8px #4229110c':'0 24px 42px #080503c9,inset 0 0 24px #0b070780';
 }
 for(const s of [material,letter,seal,ornament])s.addEventListener('change',refresh);
 document.getElementById('hosts').addEventListener('input',refresh);refresh();
}
