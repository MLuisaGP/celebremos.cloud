import '../lab.css';
import '../../src/experience/runtime.css';
import fixture from '../../fixtures/experience/subtle.json';
import {createRenderer} from '../../src/experience/renderer.js';
import {ExperienceController} from '../../src/experience/immersive/controller.js';
import {createNativeMotion} from '../../src/experience/immersive/native-motion.js';
import {createMetrics} from '../../src/experience/immersive/metrics.js';
import {mountDecorativeLayers} from '../../src/experience/integration/decorative-layers.js';
import {createIntegrationRegistry} from '../../src/experience/integration/registry.js';
import {measureRelativeRoles} from '../../src/experience/integration/geometry.js';
import {createScrollPassage} from '../../src/experience/integration/scroll-passage.js';
if(!import.meta.env.DEV)throw new Error('Local technical preparation only');
const get=id=>document.getElementById(id),media=matchMedia('(prefers-reduced-motion: reduce)');
let config=structuredClone(fixture),renderer,controller,passage,metrics,mounted=false;
const registry=createIntegrationRegistry({motions:[{id:'technical-depth',version:'1',requiredRoles:['back','middle','front'],create:({roles,metrics})=>createNativeMotion({kind:'depth',targets:roles,metrics})}],geometries:[{id:'live-roles',version:'1',measure:({root,roles})=>measureRelativeRoles(root,roles)}]});
function decorate({element,section,scope}){
 const decoration=scope.own(mountDecorativeLayers(element,{layers:[{role:'back'},{role:'middle'},{role:'front'}],registry}));
 for(const role of Object.values(decoration.roles)){role.style.setProperty('height','12px');role.style.setProperty('background','#536b80');role.style.setProperty('margin','4px 0');}
 // A synthetic ornament, no artwork or copies of semantic elements.
 return {dispose(){if(section.type==='hero'){passage?.dispose();passage=null;}decoration.dispose();},roles:decoration.roles};
}
let heroLayers;
function render(c){
 const result=renderer.update(c);if(!result.ok)throw new Error('Invalid technical config');
 passage?.dispose();passage=null;
 const source=renderer.getSectionRoot('hero-main'),destination=renderer.getSectionRoot('program-main');
 if(source&&destination&&heroLayers){
  const handle=registry.motion({id:'technical-depth',version:'1'},{roles:heroLayers,metrics});
  passage=createScrollPassage({source,destination,handle,reduced:get('reduced').checked||media.matches});
 }
}
function mount(){
 destroy();metrics=createMetrics();
 renderer=createRenderer(get('invitation'),{mountDecoration:context=>{const decoration=decorate(context);if(context.section.type==='hero')heroLayers=decoration.roles;return decoration;}});
 controller=new ExperienceController({config,render,metrics,onChange:()=>{get('status').textContent='Material técnico: scroll natural reversible, RSVP solo en memoria.';}});
 mounted=true;controller.setReduced(get('reduced').checked||media.matches);
 window.__integrationLab={renderer,controller,metrics,registry,destroy,get geometry(){const root=renderer.getSectionRoot('hero-main');return root?registry.measure({id:'live-roles',version:'1'},{root,roles:renderer.getSectionRoles('hero-main')}):null;}};
}
function destroy(){passage?.dispose();passage=null;if(!mounted)return;controller.destroy();renderer.destroy();heroLayers=null;mounted=false;get('status').textContent='Destruido';}
get('representation').addEventListener('change',event=>{
 if(!mounted)return;config.template.familyId=event.target.value;const variants={hero:'centered',program:'timeline',location:'address',rsvp:'inline-form'};
 for(const section of config.sections)section.variant=event.target.value==='technical-framed'?'framed':variants[section.type];
 controller.update(config);
});
function preferences(){if(!mounted)return;const reduced=get('reduced').checked||media.matches;controller.setReduced(reduced);passage?.setReduced(reduced);}
get('reduced').addEventListener('change',preferences);media.addEventListener('change',preferences);
document.addEventListener('visibilitychange',()=>passage?.setSuspended(document.hidden));
window.addEventListener('pagehide',event=>{if(event.persisted)passage?.setSuspended(true);else destroy();});
window.addEventListener('pageshow',event=>{if(event.persisted)passage?.setSuspended(false);});
get('destroy').addEventListener('click',destroy);get('mount').addEventListener('click',mount);mount();
