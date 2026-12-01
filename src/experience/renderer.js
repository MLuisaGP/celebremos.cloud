import { createRenderPlan } from '../../shared/experience/plan.js';
import { mountSectionView, resolvePresentation } from './section-views.js';
import {createMountScope} from './integration/mount-scope.js';
export function createRenderer(root,options={}) {
  if(!root?.ownerDocument)throw new TypeError('Se requiere una raíz DOM.');
  const doc=root.ownerDocument;
  let current=null, records=new Map(), destroyed=false;
  const states=new Map();
  const node=(tag,text)=>{const element=doc.createElement(tag);if(text!==undefined)element.textContent=text;return element;};
  const nav=node('nav');nav.setAttribute('aria-label','Información del evento de prueba');
  const body=node('div');body.className='exp-sections';
  const notice=node('p','Material técnico ficticio. Los perfiles narrativos se validan, pero 01A solo muestra información directa.');notice.className='exp-notice';
  function mountRecord(section,plan) {
    const view=mountSectionView(section,plan.presentationId,{node,states,onSubmit:options.onSimulatedSubmit,presentations:options.presentations});
    const scope=createMountScope(),originalChildren=new Set(view.element.children);
    let disposed=false;
    try { scope.own(options.mountDecoration?.({section,element:view.element,roles:{...view.roles},scope})); }
    catch(error) {
      const cleanupErrors=scope.dispose();
      for(const child of [...view.element.children])if(!originalChildren.has(child))child.remove();
      plan.diagnostics.push({code:'DECORATION_FAILED',path:'/sections/'+section.id,message:String(error),severity:'warning'});
      for(const failure of cleanupErrors)plan.diagnostics.push({code:'DECORATION_CLEANUP_FAILED',path:'/sections/'+section.id,message:String(failure),severity:'warning'});
      options.onDecorationError?.(error);
    }
    return {...view,dispose(){
      if(disposed)return;
      disposed=true;
      const errors=scope.dispose();view.dispose();
      errors.forEach(error=>options.onDecorationError?.(error));
    }};
  }
  function update(config) {
    if(destroyed)return {ok:false,diagnostics:[{code:'RENDERER_DESTROYED',path:'',message:'Crea una instancia nueva.',severity:'error'}]};
    const plan=createRenderPlan(config,options);if(!plan.ok)return plan;
    if(plan.sections.some(s=>!resolvePresentation(plan.presentationId,s.type,s.variant,options.presentations)))return {ok:false,diagnostics:[{code:'UNREGISTERED_VIEW',path:'/template',message:'Representaci?n no registrada en el build.',severity:'error'}]};
    const active=doc.activeElement,activeSection=active?.closest?.('[data-section-id]')?.dataset.sectionId;
    const activeName=active?.name,activeHref=active?.tagName==='A'?active.getAttribute('href'):null;
    for(const [id,record]of records)if(!plan.sections.some(s=>s.id===id)){record.dispose();records.delete(id);}
    for(const section of plan.sections){let record=records.get(section.id);if(record&&record.fingerprint!==plan.presentationId+JSON.stringify(section)){record.dispose();records.delete(section.id);record=null;}if(!record){record=mountRecord(section,plan);records.set(section.id,record);}const index=plan.sections.indexOf(section);if(body.children[index]!==record.element)body.insertBefore(record.element,body.children[index]||null);}
    nav.replaceChildren();for(const link of plan.navigation){const a=node('a',link.label);a.href='#exp-'+link.id;nav.append(a);}
    const colors={accent:'--exp-accent',background:'--exp-background',text:'--exp-text'};
    for(const [key,variable]of Object.entries(colors))root.style.setProperty(variable,plan.tokens[key]);
    root.dataset.spacing=plan.tokens.spacingScale;
    root.classList.add('exp-root');
    if(plan.appearance?.typographyPreset)root.style.setProperty('--exp-font',plan.appearance.typographyPreset.fontStack);
    if(!current)root.replaceChildren(notice,nav,body);
    current=structuredClone(config);
    if(activeSection&&!root.contains(active)){
      const sectionRoot=records.get(activeSection)?.element;
      const sameField=activeName&&[...(sectionRoot?.querySelectorAll('input,select,button')||[])].find(el=>el.name===activeName);
      const target=sameField||sectionRoot?.querySelector('h1,h2')||body.querySelector('h1,h2');
      if(target&&!sameField)target.setAttribute('tabindex','-1');target?.focus();
    }else if(activeHref&&!root.contains(active)){
      const link=[...nav.querySelectorAll('a')].find(a=>a.getAttribute('href')===activeHref);
      const target=link||body.querySelector('h1,h2');if(target&&!link)target.setAttribute('tabindex','-1');target?.focus();
    }
    return plan;
  }
  return {mount:update,update,destroy(){if(destroyed)return;for(const record of records.values())record.dispose();records.clear();states.clear();root.replaceChildren();root.classList.remove('exp-root');for(const p of ['--exp-accent','--exp-background','--exp-text','--exp-font'])root.style.removeProperty(p);delete root.dataset.spacing;current=null;destroyed=true;},getSectionRoot:sectionId=>records.get(sectionId)?.element||null,getSectionRoles:sectionId=>{const roles=records.get(sectionId)?.roles;return roles?{...roles}:null;},getSnapshot:()=>current?structuredClone(current):null};
}
