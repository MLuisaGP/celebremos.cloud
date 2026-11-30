import './lab.css';
import '../src/experience/runtime.css';
import essential from '../fixtures/experience/essential.json';
import subtle from '../fixtures/experience/subtle.json';
import immersive from '../fixtures/experience/immersive.json';
import { createRenderer } from '../src/experience/renderer.js';
import { setModuleEnabled, configDigest } from '../shared/experience/operations.js';
import { validateConfig } from '../shared/experience/validation.js';
// Vite serves this entry during local development only. It is not a production build input.
if(!import.meta.env.DEV)throw new Error('El laboratorio no se ejecuta en producción.');
const fixtures={essential,subtle,immersive};
const get=id=>document.getElementById(id);
let config=structuredClone(essential),renderer=createRenderer(get('invitation')),generation=0;
function controls(){
  get('modules').replaceChildren();
  for(const module of config.modules){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=module.enabled;input.dataset.moduleId=module.id;label.append(input,document.createTextNode(module.id));get('modules').append(label);}
  get('accent').value=config.tokens.accent;get('spacing').value=config.tokens.spacingScale;
}
async function show(result){
  const current=++generation;
  get('status').textContent=result.ok?'Configuración válida. Render técnico directo; sin audio ni movimiento.':'Operación rechazada. Se conserva la última configuración válida.';
  get('diagnostics').textContent=JSON.stringify({ok:result.ok,diagnostics:result.diagnostics,sections:result.sections?.map(s=>s.id),scenes:result.scenes?.map(s=>s.id),resources:result.resources},null,2);
  get('config').textContent=JSON.stringify(config,null,2);
  const digest=await configDigest(config);if(current===generation)get('status').textContent+=` SHA-256: ${digest}`;
}
function apply(next){const result=renderer.update(next);if(result.ok)config=structuredClone(next);controls();void show(result);return result;}
get('modules').addEventListener('change',event=>{const input=event.target;if(!input.dataset.moduleId)return;const result=setModuleEnabled(config,input.dataset.moduleId,input.checked);if(result.ok)apply(result.config);else {controls();void show(result);}});
get('fixture').addEventListener('change',event=>{
  // Profiles share content; changing the structural profile preserves module content and current tokens.
  const next=structuredClone(config);next.experience=structuredClone(fixtures[event.target.value].experience);next.revision++;apply(next);
});
get('accent').addEventListener('input',event=>{const next=structuredClone(config);next.tokens.accent=event.target.value;next.revision++;apply(next);});
get('spacing').addEventListener('change',event=>{const next=structuredClone(config);next.tokens.spacingScale=event.target.value;next.revision++;apply(next);});
get('invalid').addEventListener('click',()=>{const invalid=structuredClone(config);invalid.grants=['access.scan'];void show(validateConfig(invalid));});
get('destroy').addEventListener('click',()=>{renderer.destroy();get('status').textContent='Renderer destruido; configuración conservada en memoria.';generation++;});
get('mount').addEventListener('click',()=>{renderer.destroy();renderer=createRenderer(get('invitation'));apply(config);});
window.addEventListener('pagehide',()=>renderer.destroy(),{once:true});
controls();apply(config);
