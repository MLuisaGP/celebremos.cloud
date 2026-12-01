import './style.css';
if(!import.meta.env.DEV&&import.meta.env.MODE!=='m05-local-review')throw new Error('Local M05 pilot only');
async function boot(){
const local=import.meta.glob('./*.local.json',{eager:true,import:'default'});
const assets=local['./assets.local.json'],openingArt=local['./opening-art.local.json'],responsive=local['./responsive.local.json'];
const showFallback=async message=>{
 const {createRenderer}=await import('../../../src/experience/renderer.js');
 const {default:fixture}=await import('../../../fixtures/experience/essential.json');
 const root=document.getElementById('invitation');root.style.fontFamily='system-ui';
 const renderer=createRenderer(root);renderer.mount(fixture);
 document.getElementById('diagnostics').textContent=message;
 document.getElementById('inspector').hidden=false;
 document.getElementById('recover').hidden=true;
 document.querySelector('.exp-notice').textContent=message;
 // Do not apply the M05 styling that hides the technical notice.
 document.querySelector('.exp-notice').style.display='block';
 window.__nocturnaFallback={renderer,message};
};
if(!assets)await showFallback('Medios M05 ausentes. Ejecuta python test-support/prepare-m05-local.py con el ZIP autorizado. Fallback técnico ficticio; no es Nocturna artística.');
else try{const {startPilot}=await import('./pilot.js');await startPilot({assets,openingArt,responsive});}
catch(error){console.error(error);await showFallback('No fue posible verificar o cargar los medios locales. Se conserva acceso técnico sin imágenes rotas. '+error.message);}

}
void boot();
