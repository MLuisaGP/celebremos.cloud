import './style.css';
import {createRenderer} from '../../../src/experience/renderer.js';
import {ExperienceController} from '../../../src/experience/immersive/controller.js';
import {createMetrics} from '../../../src/experience/immersive/metrics.js';
import {setModuleEnabled} from '../../../shared/experience/operations.js';
import {createRegistry} from '../../../shared/experience/validation.js';
import fixture from '../../../fixtures/experience/draft3-technical.json';
import assets from './assets.local.json';
import {presentations} from './views.js';
import {portraitGeometry} from './portrait-geometry.js';
if(!import.meta.env.DEV&&import.meta.env.MODE!=='m05-local-review')throw new Error('Local M05 pilot only');
const get=id=>document.getElementById(id),registry=createRegistry('1.0.0-draft.3');
const allowHashes=new Set(Object.values(assets).map(asset=>asset.sha256));
const localAssetPolicy=asset=>asset.rights?.status==='pending'&&asset.authorization==='user-M05-internal-lab-only'&&asset.variants.every(v=>allowHashes.has(v.integrity)&&v.url.startsWith('/lab/editorial/nocturna/media-local/'));
const selected=['01-escenario-arquitectonico.webp','02-retrato-valentina.webp','03-primer-plano-superior.webp','04-primer-plano-inferior.webp'];
const manifest={manifestId:'nocturna-m05-internal',version:'0.1.0',familyIds:['editorial'],directionIds:['nocturna'],assets:selected.map((name,index)=>{const a=assets[name];return {id:['m05-scenario','m05-portrait','m05-front','m05-urn'][index],version:'0.1.0',kind:'image',metadataStatus:'measured',authorization:a.localAuthorization,rights:{status:'pending',allowedUses:[],commercialStatus:'pending'},fallbackAssetId:null,variants:[{id:'native',url:a.url,mime:'image/webp',width:a.width,height:a.height,byteSize:a.bytes,integrity:a.sha256}]};})};
registry.assetManifests.push(manifest);
const template=registry.templates.find(t=>t.familyId==='editorial');template.assetManifest={manifestId:manifest.manifestId,version:manifest.version};
const palette={id:'nocturna-champagne-m05',version:'0.1.0',familyIds:['editorial'],directionIds:['nocturna'],tokens:{accent:'#dec09a',background:'#171310',text:'#f6e9d8'},status:'local-experiment'};
registry.palettePresets.push(palette);template.palettePresetRefs.push({id:palette.id,version:palette.version});
const planOptions={registry,context:'lab',localAssetPolicy};
let config=structuredClone(fixture),renderer,controller,metrics;
Object.assign(config.template,{familyId:'editorial',version:'0.2.0',direction:{id:'nocturna',version:'0.1.0'},palettePreset:{id:palette.id,version:palette.version},typographyPreset:{id:'nocturna-system-v24',version:'0.1.0'}});
config.event.typeId='quinceanera';config.event.startsAt='2027-06-12T19:00:00-06:00';
config.assets={manifestId:manifest.manifestId,version:manifest.version};config.tokens={spacingScale:'comfortable'};
config.sections=[{id:'hero-main',type:'hero',variant:'portrait-close',enabled:true,contentKey:'hero'},{id:'date-main',type:'date',variant:'editorial-date',enabled:true,contentKey:'date'},{id:'rsvp-main',type:'rsvp',variant:'inline-form',enabled:true,contentKey:'rsvp',moduleId:'rsvp'}];
config.modules=config.modules.filter(m=>['invitation','rsvp'].includes(m.id));
config.content={hero:{title:'Valentina',hosts:['Valentina'],description:'Una noche para recordar.',cover:{assetId:'m05-portrait',alt:'Retrato de Valentina, recurso artístico M05 autorizado solo para ensayo local.'}},date:{title:'El gran día.',source:'event-start'},rsvp:{title:'¿Me acompañas?',description:'Me encantaría compartir contigo una noche que llevaré siempre en el corazón.'}};
function decorate({element,section,scope}){
 if(section.type!=='hero')return;
 const world=document.createElement('div');world.className='world';world.setAttribute('aria-hidden','true');world.setAttribute('inert','');
 for(const className of ['back','glow']){const layer=document.createElement('div');layer.className=className;world.append(layer);}
 for(const [name,className]of [['03-primer-plano-superior.webp','front'],['04-primer-plano-inferior.webp','front urn']]){const image=document.createElement('img');image.src=assets[name].url;image.alt='';image.className=className;world.append(image);}
 for(const className of ['grade','veil']){const layer=document.createElement('div');layer.className=className;world.append(layer);}
 element.prepend(world);scope.own({dispose:()=>world.remove()});
 const measure=()=>{const g=portraitGeometry(element.clientWidth,element.clientHeight,section.variant);for(const [key,value]of Object.entries({'portrait-x':g.x,'portrait-y':g.y,'portrait-w':g.width,'portrait-h':g.height,'portrait-fade-start':g.fadeStart,'portrait-fade-end':g.fadeEnd}))element.style.setProperty('--'+key,value+'px');};
 const observer=new ResizeObserver(measure);observer.observe(element);scope.own({dispose:()=>observer.disconnect()});scope.listen(document.fonts,'loadingdone',measure);queueMicrotask(()=>{if(element.isConnected)measure();});
}
function render(next){const plan=renderer.update(next);get('diagnostics').textContent=plan.ok?plan.diagnostics.map(d=>d.code).join(' \u00b7 ')||'M05 \u00b7 ensayo local autorizado \u00b7 derechos comerciales pendientes':JSON.stringify(plan.diagnostics);if(!plan.ok)throw new Error('Pilot configuration invalid');}
function destroy(){controller?.destroy();renderer?.destroy();}
function mount(){destroy();metrics=createMetrics();get('invitation').style.setProperty('--scenario',`url("${assets['01-escenario-arquitectonico.webp'].url}")`);renderer=createRenderer(get('invitation'),{...planOptions,presentations,mountDecoration:decorate});controller=new ExperienceController({config,render,metrics,planOptions});window.__nocturnaPilot={renderer,controller,metrics,planOptions,get config(){return structuredClone(config);},destroy,mount};}
function update(){if(controller?.state.phase!=='destroyed')controller.update(config);}
get('variant').addEventListener('change',event=>{config.sections[0].variant=event.target.value;update();});
get('hosts').addEventListener('input',event=>{config.content.hero.hosts=[event.target.value||'Protagonista por definir'];config.content.hero.title=config.content.hero.hosts[0];update();});
get('description').addEventListener('input',event=>{config.content.hero.description=event.target.value;update();});
get('date').addEventListener('change',event=>{config.sections.find(s=>s.type==='date').enabled=event.target.checked;update();});
get('rsvp').addEventListener('change',event=>{const result=setModuleEnabled(config,'rsvp',event.target.checked,planOptions);if(result.ok){config=result.config;update();}});
get('profile').addEventListener('change',event=>{config.experience.profile.id=event.target.value;config.experience.motionPreset.id=event.target.value==='essential'?'none':event.target.value==='subtle'?'gentle':'cinematic-controlled';update();});
function inspector(open){get('inspector').hidden=!open;get('recover').hidden=open;get('recover').setAttribute('aria-expanded',String(open));(open?get('minimize'):get('recover')).focus({preventScroll:true});}
get('recover').addEventListener('click',()=>inspector(true));get('minimize').addEventListener('click',()=>inspector(false));document.addEventListener('keydown',event=>{if(event.key==='Escape')inspector(false);});
get('materials').addEventListener('toggle',async()=>{if(get('materials').open&&!get('material-host').children.length){const {mountMaterialInspector}=await import('./materials.js');mountMaterialInspector(get('material-host'),assets,()=>config.content.hero.hosts.join(' '));}});
get('destroy').addEventListener('click',destroy);get('mount').addEventListener('click',mount);window.addEventListener('pagehide',event=>{if(!event.persisted)destroy();});mount();
