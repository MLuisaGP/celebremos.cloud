import { createRenderPlan } from '../../shared/experience/plan.js';
const headings={hero:'Celebración ficticia',program:'Programa ficticio',location:'Lugar ficticio',rsvp:'Confirmación simulada'};
export function createRenderer(root,options={}) {
  if(!root?.ownerDocument)throw new TypeError('Se requiere una raíz DOM.');
  const doc=root.ownerDocument;
  let current=null, records=new Map(), destroyed=false;
  const states=new Map();
  const node=(tag,text)=>{const element=doc.createElement(tag);if(text!==undefined)element.textContent=text;return element;};
  const nav=node('nav');nav.setAttribute('aria-label','Información del evento de prueba');
  const body=node('div');body.className='exp-sections';
  const notice=node('p','Material técnico ficticio. Los perfiles narrativos se validan, pero 01A solo muestra información directa.');notice.className='exp-notice';
  function mountSection(section) {
    const element=node('section');element.id='exp-'+section.id;element.className='exp-section';element.dataset.sectionId=section.id;
    element.append(node(section.type==='hero'?'h1':'h2',section.content.title||headings[section.type]));
    const content=section.content;
    if(section.type==='hero'){element.append(node('p',content.hosts.join(' · ')),node('p',content.startsAt||'Fecha por definir'),node('p',content.description));}
    if(section.type==='program'){const list=node('ol');for(const item of content.items)list.append(node('li',`${item.startsAt} — ${item.title}`));element.append(list);}
    if(section.type==='location')element.append(node('p',content.name),node('p',content.address));
    const disposers=[];
    if(content.cover)element.append(node('p',`Recurso técnico omitido: ${content.cover.alt}. 01A no descarga medios.`));
    if(section.type==='rsvp'){
      const state=states.get(section.id)||{name:'',attending:'yes',submitted:false};states.set(section.id,state);
      element.append(node('p',content.description));
      const form=node('form'),label=node('label','Nombre ficticio '),input=node('input');input.name='demo-name';input.value=state.name;input.required=true;input.maxLength=80;label.append(input);
      const choiceLabel=node('label','Asistencia simulada '),select=node('select');select.name='demo-attending';for(const [value,text]of [['yes','Sí'],['no','No']]){const option=node('option',text);option.value=value;select.append(option);}select.value=state.attending;choiceLabel.append(select);
      const submit=node('button','Confirmar solo en memoria');submit.type='submit';const status=node('p',state.submitted?'Simulación registrada en memoria; ningún dato fue enviado.':'');status.setAttribute('role','status');
      const change=()=>{state.name=input.value;state.attending=select.value;};
      const send=event=>{event.preventDefault();change();state.submitted=true;status.textContent='Simulación registrada en memoria; ningún dato fue enviado.';options.onSimulatedSubmit?.({...state});};
      input.addEventListener('input',change);select.addEventListener('change',change);form.addEventListener('submit',send);
      disposers.push(()=>input.removeEventListener('input',change),()=>select.removeEventListener('change',change),()=>form.removeEventListener('submit',send));
      form.append(label,choiceLabel,submit,status);element.append(form);
    }
    return {element,section,fingerprint:JSON.stringify(section),dispose:()=>{disposers.forEach(fn=>fn());element.remove();}};
  }
  function update(config) {
    if(destroyed)return {ok:false,diagnostics:[{code:'RENDERER_DESTROYED',path:'',message:'Crea una instancia nueva.',severity:'error'}]};
    const plan=createRenderPlan(config,options);if(!plan.ok)return plan;
    const active=doc.activeElement,activeSection=active?.closest?.('[data-section-id]')?.dataset.sectionId;
    for(const [id,record]of records)if(!plan.sections.some(s=>s.id===id)){record.dispose();records.delete(id);}
    for(const section of plan.sections){let record=records.get(section.id);if(record&&record.fingerprint!==JSON.stringify(section)){record.dispose();records.delete(section.id);record=null;}if(!record){record=mountSection(section);records.set(section.id,record);}const index=plan.sections.indexOf(section);if(body.children[index]!==record.element)body.insertBefore(record.element,body.children[index]||null);}
    nav.replaceChildren();for(const link of plan.navigation){const a=node('a',link.label);a.href='#exp-'+link.id;nav.append(a);}
    const colors={accent:'--exp-accent',background:'--exp-background',text:'--exp-text'};
    for(const [key,variable]of Object.entries(colors))root.style.setProperty(variable,plan.tokens[key]);
    root.dataset.spacing=plan.tokens.spacingScale;
    root.classList.add('exp-root');
    if(!current)root.replaceChildren(notice,nav,body);
    current=structuredClone(config);
    if(activeSection&&!records.has(activeSection)){const heading=body.querySelector('h1,h2');heading?.setAttribute('tabindex','-1');heading?.focus();}
    return plan;
  }
  return {mount:update,update,destroy(){if(destroyed)return;for(const record of records.values())record.dispose();records.clear();states.clear();root.replaceChildren();root.classList.remove('exp-root');for(const p of ['--exp-accent','--exp-background','--exp-text'])root.style.removeProperty(p);delete root.dataset.spacing;current=null;destroyed=true;},getSectionRoot:sectionId=>records.get(sectionId)?.element||null,getSnapshot:()=>current?structuredClone(current):null};
}
