// Trusted presentation registry. JSON can select IDs, never supply render functions.
import {connectSimulatedRsvp} from './rsvp-service.js';
const neutral={className:'exp-neutral',mount:mountNeutral};
const framed={className:'exp-framed',mount:mountFramed};
const own=(object,key)=>Object.hasOwn(object,key)?object[key]:undefined;
const presentations={
 'technical-neutral':{hero:{centered:neutral},date:{calendar:neutral},program:{timeline:neutral},location:{address:neutral},rsvp:{'inline-form':neutral}},
 'technical-framed':{hero:{framed},date:{framed},program:{framed},location:{framed},rsvp:{framed}}
};
export function resolvePresentation(family,type,variant,extensions={}){const types=own(extensions,family)||own(presentations,family);const variants=types&&own(types,type);return variants&&own(variants,variant);}
const headings={hero:'Celebración ficticia',program:'Programa ficticio',location:'Lugar ficticio',rsvp:'Confirmación simulada'};
const renderContent={
 date(element,content,{node,dateLabel}){element.append(node('p',dateLabel||'Fecha por definir'));},
 hero(element,content,{node}){element.append(node('p',content.hosts.join(' · ')),node('p',content.startsAt||'Fecha por definir'),node('p',content.description));},
 program(element,content,{node}){const list=node('ol');for(const item of content.items)list.append(node('li',`${item.startsAt} — ${item.title}`));element.append(list);},
 location(element,content,{node}){element.append(node('p',content.name),node('p',content.address));},
 rsvp(element,content,{node,state,onSubmit,disposers}){
  element.append(node('p',content.description));
  const form=node('form'),label=node('label','Nombre ficticio '),input=node('input');input.name='demo-name';input.value=state.name;input.required=true;input.maxLength=80;label.append(input);
  const choiceLabel=node('label','Asistencia simulada '),select=node('select');select.name='demo-attending';for(const [value,text]of [['yes','Sí'],['no','No']]){const option=node('option',text);option.value=value;select.append(option);}select.value=state.attending;choiceLabel.append(select);
  const submit=node('button','Confirmar solo en memoria');submit.type='submit';const status=node('p',state.submitted?'Simulación registrada en memoria; ningún dato fue enviado.':'');status.setAttribute('role','status');
  disposers.push(connectSimulatedRsvp({form,input,select,status,state,onSubmit}));
  form.append(label,choiceLabel,submit,status);element.append(form);
 }
};
function mountNeutral({element,section,node,context}) {
 const heading=node(section.type==='hero'?'h1':'h2',section.content.title||own(headings,section.type));
 element.append(heading);renderContent[section.type](element,section.content,{...context,dateLabel:section.dateLabel});
 return {heading,content:element};
}
// A separate HTML tree, still consuming the same content and RSVP service.
function mountFramed({element,section,node,context}) {
 const header=node('header'),content=node('div');
 const heading=node(section.type==='hero'?'h1':'h2',section.content.title||own(headings,section.type));
 header.append(node('p','Representación técnica en panel'),heading);
 content.className='exp-panel-content';renderContent[section.type](content,section.content,{...context,dateLabel:section.dateLabel});
 element.append(header,content);return {heading,content};
}
export function mountSectionView(section,presentationId,{node,states,onSubmit,presentations:extensions}){
 const presentation=resolvePresentation(presentationId,section.type,section.variant,extensions);
 const render=own(renderContent,section.type);
 if(!presentation||!render)throw new Error('Unregistered owned section view');
 const element=node('section');element.id='exp-'+section.id;element.className='exp-section '+presentation.className;element.dataset.sectionId=section.id;
 const disposers=[];
 const state=states.get(section.id)||{name:'',attending:'yes',submitted:false};if(section.type==='rsvp')states.set(section.id,state);
 const roles=presentation.mount({element,section,node,context:{node,state,onSubmit,disposers}});
 if(section.content.cover&&!presentation.rendersMedia)element.append(node('p',`Recurso técnico omitido: ${section.content.cover.alt}. 01A no descarga medios.`));
 let disposed=false;
 return {element,roles,fingerprint:presentationId+JSON.stringify(section),dispose:()=>{if(disposed)return;disposed=true;disposers.forEach(fn=>fn());element.remove();}};
}
