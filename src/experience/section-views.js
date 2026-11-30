// Trusted presentation registry. JSON can select IDs, never supply render functions.
const neutral={className:'exp-neutral',overline:false};
const framed={className:'exp-framed',overline:true};
const own=(object,key)=>Object.hasOwn(object,key)?object[key]:undefined;
const presentations={
 'technical-neutral':{hero:{centered:neutral},program:{timeline:neutral},location:{address:neutral},rsvp:{'inline-form':neutral}},
 'technical-framed':{hero:{framed},program:{framed},location:{framed},rsvp:{framed}}
};
export function resolvePresentation(family,type,variant){const types=own(presentations,family);const variants=types&&own(types,type);return variants&&own(variants,variant);}
const headings={hero:'Celebración ficticia',program:'Programa ficticio',location:'Lugar ficticio',rsvp:'Confirmación simulada'};
const renderContent={
 hero(element,content,{node}){element.append(node('p',content.hosts.join(' · ')),node('p',content.startsAt||'Fecha por definir'),node('p',content.description));},
 program(element,content,{node}){const list=node('ol');for(const item of content.items)list.append(node('li',`${item.startsAt} — ${item.title}`));element.append(list);},
 location(element,content,{node}){element.append(node('p',content.name),node('p',content.address));},
 rsvp(element,content,{node,state,onSubmit,disposers}){
  element.append(node('p',content.description));
  const form=node('form'),label=node('label','Nombre ficticio '),input=node('input');input.name='demo-name';input.value=state.name;input.required=true;input.maxLength=80;label.append(input);
  const choiceLabel=node('label','Asistencia simulada '),select=node('select');select.name='demo-attending';for(const [value,text]of [['yes','Sí'],['no','No']]){const option=node('option',text);option.value=value;select.append(option);}select.value=state.attending;choiceLabel.append(select);
  const submit=node('button','Confirmar solo en memoria');submit.type='submit';const status=node('p',state.submitted?'Simulación registrada en memoria; ningún dato fue enviado.':'');status.setAttribute('role','status');
  const change=()=>{state.name=input.value;state.attending=select.value;};
  const send=event=>{event.preventDefault();change();state.submitted=true;status.textContent='Simulación registrada en memoria; ningún dato fue enviado.';onSubmit?.({...state});};
  input.addEventListener('input',change);select.addEventListener('change',change);form.addEventListener('submit',send);
  disposers.push(()=>input.removeEventListener('input',change),()=>select.removeEventListener('change',change),()=>form.removeEventListener('submit',send));
  form.append(label,choiceLabel,submit,status);element.append(form);
 }
};
export function mountSectionView(section,presentationId,{node,states,onSubmit}){
 const presentation=resolvePresentation(presentationId,section.type,section.variant);
 const render=own(renderContent,section.type);
 if(!presentation||!render)throw new Error('Unregistered owned section view');
 const element=node('section');element.id='exp-'+section.id;element.className='exp-section '+presentation.className;element.dataset.sectionId=section.id;
 if(presentation.overline)element.append(node('p','Representación técnica en panel'));
 element.append(node(section.type==='hero'?'h1':'h2',section.content.title||own(headings,section.type)));
 const disposers=[];
 const state=states.get(section.id)||{name:'',attending:'yes',submitted:false};if(section.type==='rsvp')states.set(section.id,state);
 render(element,section.content,{node,state,onSubmit,disposers});
 if(section.content.cover)element.append(node('p',`Recurso técnico omitido: ${section.content.cover.alt}. 01A no descarga medios.`));
 return {element,fingerprint:presentationId+JSON.stringify(section),dispose:()=>{disposers.forEach(fn=>fn());element.remove();}};
}
