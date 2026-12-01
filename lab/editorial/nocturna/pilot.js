import {createRenderer} from '../../../src/experience/renderer.js';
import {ExperienceController} from '../../../src/experience/immersive/controller.js';
import {createMetrics} from '../../../src/experience/immersive/metrics.js';
import {setModuleEnabled} from '../../../shared/experience/operations.js';
import {createRegistry} from '../../../shared/experience/validation.js';
import fixture from '../../../fixtures/experience/draft3-technical.json';
import {presentations} from './views.js';
import {portraitGeometry} from './portrait-geometry.js';
import {createLocalMediaStore} from './local-media.js';
import {createTwoPieceView,createTwoPieceMotion} from './two-piece.js';
import './two-piece.css';
import './cinematic.css';
import {mountPassage,revealPortrait} from './cinematic.js';
const engravingModules=import.meta.glob('./engraving.local.js',{eager:true,import:'engraving'});
if(!import.meta.env.DEV&&import.meta.env.MODE!=='m05-local-review')throw new Error('Local M05 pilot only');
export async function startPilot({assets:originals,openingArt,responsive}){
const assets=structuredClone(originals),params=new URLSearchParams(location.search);
if(responsive&&!params.has('originals'))for(const [name,variants]of Object.entries(responsive)){const wanted=innerWidth<=640?(name.startsWith('01-')?960:720):(name.startsWith('01-')?1440:900);const variant=variants.find(a=>a.width===wanted);if(variant&&variant.sourceSHA256===originals[name].sha256)assets[name]=variant;}
const media=createLocalMediaStore(assets);const material={exterior:'champagne',letter:'ivory',seal:'laurel',ornament:'botanical'};
let preview=null,openingMotion=null,disposed=false,loadGeneration=0,lastPhase='closed',passage=null,reveal=null,revealed=false,arrivingFromEnvelope=false,keyboard=false;
document.addEventListener('keydown',()=>{keyboard=true;document.querySelector('.arrival-focus')?.classList.add('keyboard-arrival');},{capture:true});
document.addEventListener('pointerdown',()=>{keyboard=false;},{capture:true});
const engraving=engravingModules['./engraving.local.js'];
const materialNames=()=>[material.exterior+'.webp','lacre-'+material.seal+'.webp'];
const finalNames=()=>['01-escenario-arquitectonico.webp','03-primer-plano-superior.webp','04-primer-plano-inferior.webp',...(get('variant').value==='type-only'?[]:['02-retrato-valentina.webp'])];
const openingNames=()=>[...materialNames(),'forro-'+material.exterior+'.webp',material.letter==='ivory'?'ivory.webp':'card.webp',...(get('variant').value==='type-only'?[]:['card.webp']),...(material.ornament==='none'?[]:['ornamento-botanico.svg'])];

const get=id=>document.getElementById(id),registry=createRegistry('1.0.0-draft.3');
const localAssetPolicy=media.authorize;
const selected=['01-escenario-arquitectonico.webp','02-retrato-valentina.webp','03-primer-plano-superior.webp','04-primer-plano-inferior.webp'];
const manifest={manifestId:'nocturna-m05-internal',version:'0.1.0',familyIds:['editorial'],directionIds:['nocturna'],assets:selected.map((name,index)=>{const a=assets[name];return {id:['m05-scenario','m05-portrait','m05-front','m05-urn'][index],version:'0.1.0',kind:'image',metadataStatus:'measured',authorization:a.localAuthorization,rights:{status:'pending',allowedUses:[],commercialStatus:'pending'},fallbackAssetId:null,variants:[{id:'native',url:a.url,mime:'image/webp',width:a.width,height:a.height,byteSize:a.bytes,integrity:a.sha256,defer:true}]};})};
registry.assetManifests.push(manifest);
const template=registry.templates.find(t=>t.familyId==='editorial');template.assetManifest={manifestId:manifest.manifestId,version:manifest.version};
const palette={id:'nocturna-champagne-m05',version:'0.1.0',familyIds:['editorial'],directionIds:['nocturna'],tokens:{accent:'#dec09a',background:'#171310',text:'#f6e9d8'},status:'local-experiment'};
registry.palettePresets.push(palette);template.palettePresetRefs.push({id:palette.id,version:palette.version});
const planOptions={registry,context:'lab',localAssetPolicy};
let config=structuredClone(fixture),renderer,controller,metrics;
Object.assign(config.template,{familyId:'editorial',version:'0.2.0',direction:{id:'nocturna',version:'0.1.0'},palettePreset:{id:palette.id,version:palette.version},typographyPreset:{id:'nocturna-system-v24',version:'0.1.0'}});
config.event.typeId='quinceanera';config.event.startsAt='2027-06-12T19:00:00-06:00';
config.assets={manifestId:manifest.manifestId,version:manifest.version};config.tokens={spacingScale:'comfortable'};
config.sections=[{id:'hero-main',type:'hero',variant:get('variant').value,enabled:true,contentKey:'hero'},{id:'date-main',type:'date',variant:'editorial-date',enabled:true,contentKey:'date'},{id:'rsvp-main',type:'rsvp',variant:'inline-form',enabled:true,contentKey:'rsvp',moduleId:'rsvp'}];
config.modules=config.modules.filter(m=>['invitation','rsvp'].includes(m.id));
config.content={hero:{title:'Valentina',hosts:['Valentina'],description:'Una noche para recordar.',cover:{assetId:'m05-portrait',alt:'Retrato de Valentina, recurso artístico M05 autorizado solo para ensayo local.'}},date:{title:'El gran día.',source:'event-start'},rsvp:{title:'¿Me acompañas?',description:'Me encantaría compartir contigo una noche que llevaré siempre en el corazón.'}};
function decorate({element,section,scope}){
 if(section.type!=='hero')return;
 const world=document.createElement('div');world.className='world';world.setAttribute('aria-hidden','true');world.setAttribute('inert','');
 for(const className of ['back','glow']){const layer=document.createElement('div');layer.className=className;world.append(layer);}
 for(const [name,className]of [['03-primer-plano-superior.webp','front'],['04-primer-plano-inferior.webp','front urn']]){const image=document.createElement('img');if(media.url(name))image.src=media.url(name);image.dataset.localMedia=name;image.alt='';image.className=className;world.append(image);}
 for(const className of ['grade','veil']){const layer=document.createElement('div');layer.className=className;world.append(layer);}
 element.prepend(world);scope.own({dispose:()=>world.remove()});
 const measure=()=>{const g=portraitGeometry(element.clientWidth,element.clientHeight,section.variant);for(const [key,value]of Object.entries({'portrait-x':g.x,'portrait-y':g.y,'portrait-w':g.width,'portrait-h':g.height,'portrait-fade-start':g.fadeStart,'portrait-fade-end':g.fadeEnd}))element.style.setProperty('--'+key,value+'px');};
 const observer=new ResizeObserver(measure);observer.observe(element);scope.own({dispose:()=>observer.disconnect()});scope.listen(document.fonts,'loadingdone',measure);queueMicrotask(()=>{if(element.isConnected)measure();});
}
function syncMedia(){
 get('invitation').style.setProperty('--scenario',`url("${media.url('01-escenario-arquitectonico.webp')}")`);
 const portrait=get('invitation').querySelector('.portrait');if(portrait){const url=media.url('02-retrato-valentina.webp');if(url)portrait.src=url;}
 for(const image of get('invitation').querySelectorAll('[data-local-media]')){const url=media.url(image.dataset.localMedia);if(url)image.src=url;}
}
function render(next){reveal?.dispose();reveal=null;passage?.dispose();passage=null;preview?.dispose();preview=null;const plan=renderer.update(next);syncMedia();get('diagnostics').textContent=plan.ok?plan.diagnostics.map(d=>d.code).join(' · ')||'M05 · ensayo local autorizado · derechos comerciales pendientes':JSON.stringify(plan.diagnostics);if(!plan.ok)throw new Error('Pilot configuration invalid');const hero=renderer.getSectionRoot('hero-main'),date=renderer.getSectionRoot('date-main');if(hero&&date&&CSS.supports('position','sticky')&&next.experience.profile.id!=='essential'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){passage=mountPassage({hero,date,profile:next.experience.profile.id,variant:next.sections[0].variant,onError:error=>{get('diagnostics').textContent='Passage: '+error.message;}});passage.setSuspended(true);}}
function ensureView(){
 if(preview)return preview;
 const resolved=Object.fromEntries(Object.keys(assets).map(name=>[name,{...assets[name],url:media.url(name)}]));
 preview=createTwoPieceView({hero:renderer.getSectionRoot('hero-main'),art:openingArt,assets:resolved,material:{...material},engraving,readName:()=>config.content.hero.hosts.join(' '),onOpen:open,onSkip:()=>void direct(),onPause:()=>controller.state.pauseReasons.has('user')?controller.resume():controller.pause(),urlForPath:path=>{const name=Object.keys(assets).find(n=>originals[n]?.url===path||assets[n].url===path);return name?media.url(name):null;}});
 preview.draw(0);return preview;
}
function show(state){
 const landed=['direct','completed'].includes(state.phase);if(!landed){reveal?.dispose();reveal=null;}passage?.setSuspended(!landed);
 if(landed&&!revealed){revealed=true;if(!arrivingFromEnvelope&&config.experience.profile.id!=='essential'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){passage?.setSuspended(true);reveal=revealPortrait({hero:renderer.getSectionRoot('hero-main'),profile:config.experience.profile.id,metrics,onDone:()=>{if(['direct','completed'].includes(controller?.state.phase))passage?.setSuspended(false);}});}}
 if(state.phase==='closed'&&openingArt&&engraving)ensureView();
 if(['direct','completed'].includes(state.phase)){preview?.dispose();preview=null;syncMedia();if(['closed','opening','paused'].includes(lastPhase)){const heading=renderer.getSectionRoles('hero-main')?.heading;heading?.setAttribute('tabindex','-1');heading?.classList.add('arrival-focus');heading?.classList.toggle('keyboard-arrival',keyboard);heading?.focus({preventScroll:true});}}
 lastPhase=state.phase;
 get('opening-phase').textContent=state.phase;
}
async function open(){
 if(!openingArt||!engraving){await direct();get('diagnostics').textContent='Geometría artística local de apertura ausente; se utiliza entrada directa. Ejecuta el preparador M05.';return;}
 const token=++loadGeneration;get('diagnostics').textContent='Preparando y verificando imágenes para una extracción continua…';
 const caption=preview?.element.querySelector('.opening-caption');if(caption)caption.textContent='Preparando invitación…';
 try{await media.decode([...openingNames(),...finalNames()]);if(disposed||token!==loadGeneration)return;preview?.dispose();preview=null;syncMedia();arrivingFromEnvelope=true;revealed=false;controller.open();}
 catch(error){get('diagnostics').textContent='No se pudo preparar la apertura: '+error.message;await direct();}
}
async function direct(){const token=++loadGeneration;try{await media.decode(finalNames());if(disposed||token!==loadGeneration)return;preview?.dispose();preview=null;syncMedia();controller.showInfo();}catch(error){if(disposed||token!==loadGeneration)return;config.sections[0].variant='type-only';delete config.content.hero.cover;get('variant').value='type-only';config.experience.opening={id:'none',version:'0.1.0-proposal',variantId:'none',assetIds:[]};controller.update(config);controller.showInfo();get('diagnostics').textContent='Recurso no disponible: composición sin retrato y sin apertura. '+error.message;}}
function destroy(){loadGeneration++;reveal?.dispose();reveal=null;passage?.dispose();passage=null;preview?.dispose();preview=null;controller?.destroy();renderer?.destroy();openingMotion=null;}
function mount(){
 destroy();revealed=false;arrivingFromEnvelope=false;metrics=createMetrics();renderer=createRenderer(get('invitation'),{...planOptions,presentations,mountDecoration:decorate});
 controller=new ExperienceController({config,render,metrics,planOptions,onChange:show,makeMotion:({kind,...callbacks})=>{if(kind!=='opening')throw new Error('Only the reviewed opening is implemented');const view=ensureView();openingMotion=createTwoPieceMotion({view,profile:config.experience.profile.id,metrics,...callbacks});return openingMotion;}});
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){controller.setReduced(true);void direct();}
 window.__nocturnaPilot={renderer,controller,metrics,planOptions,media,get passage(){return passage;},get reveal(){return reveal;},get openingMotion(){return openingMotion;},get openingView(){return preview;},get config(){return structuredClone(config);},destroy,mount,open,direct};
}
function update(){if(controller?.state.phase!=='destroyed'){if(config.experience.opening.id!=='none')config.experience.opening.variantId=config.sections[0].variant;const result=controller.update(config);if(result.ok)show(controller.state);if(!result.ok)get('diagnostics').textContent=JSON.stringify(result.diagnostics);}}
const entry=get('entry');if(params.has('profile'))get('profile').value=params.get('profile');if(params.get('entry')==='direct')entry.value='direct';
config.experience.profile.id=get('profile').value;config.experience.motionPreset.id=get('profile').value==='essential'?'none':get('profile').value==='subtle'?'gentle':'cinematic-controlled';
const useOpening=entry.value==='pieces'&&get('profile').value!=='essential'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&openingArt&&engraving;
config.experience.opening={id:useOpening?'editorial-two-piece':'none',version:'0.1.0-proposal',variantId:useOpening?config.sections[0].variant:'none',assetIds:[]};
await media.decode(['01-escenario-arquitectonico.webp',...(useOpening?materialNames():finalNames())]);
get('variant').addEventListener('change',async event=>{config.sections[0].variant=event.target.value;if(['direct','completed'].includes(controller.state.phase))await media.decode(finalNames());update();});
get('hosts').addEventListener('input',event=>{config.content.hero.hosts=[event.target.value||'Protagonista por definir'];config.content.hero.title=config.content.hero.hosts[0];update();});
get('description').addEventListener('input',event=>{config.content.hero.description=event.target.value;update();});
get('date').addEventListener('change',event=>{config.sections.find(s=>s.type==='date').enabled=event.target.checked;update();});
get('rsvp').addEventListener('change',event=>{const result=setModuleEnabled(config,'rsvp',event.target.checked,planOptions);if(result.ok){config=result.config;update();}});
get('profile').addEventListener('change',async event=>{config.experience.profile.id=event.target.value;config.experience.motionPreset.id=event.target.value==='essential'?'none':event.target.value==='subtle'?'gentle':'cinematic-controlled';if(event.target.value==='essential'){config.experience.opening={id:'none',version:'0.1.0-proposal',variantId:'none',assetIds:[]};await media.decode(finalNames());}update();});
function inspector(open){get('inspector').hidden=!open;get('recover').hidden=open;get('recover').setAttribute('aria-expanded',String(open));(open?get('minimize'):get('recover')).focus({preventScroll:true});}
get('recover').addEventListener('click',()=>inspector(true));get('minimize').addEventListener('click',()=>inspector(false));document.addEventListener('keydown',event=>{if(event.key==='Escape')inspector(false);});
get('materials').addEventListener('toggle',async()=>{if(get('materials').open&&!get('material-host').children.length){const {mountMaterialInspector}=await import('./materials.js');mountMaterialInspector(get('material-host'),assets,()=>config.content.hero.hosts.join(' '),{ready:media.decode,resolveURL:media.url});}});
get('destroy').addEventListener('click',destroy);get('mount').addEventListener('click',mount);
get('open').addEventListener('click',open);get('direct').addEventListener('click',()=>void direct());
get('replay').addEventListener('click',async()=>{if(get('profile').value==='essential'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;scrollTo(0,0);config.experience.opening={id:'editorial-two-piece',version:'0.1.0-proposal',variantId:config.sections[0].variant,assetIds:[]};update();controller.repeat();await open();});
entry.addEventListener('change',()=>{if(entry.value==='direct')void direct();else if(config.experience.profile.id!=='essential'){scrollTo(0,0);config.experience.opening={id:'editorial-two-piece',version:'0.1.0-proposal',variantId:config.sections[0].variant,assetIds:[]};update();controller.repeat();}});
for(const [id,key]of [['opening-material','exterior'],['opening-letter','letter'],['opening-seal','seal'],['opening-ornament','ornament']])get(id).addEventListener('change',async event=>{material[key]=event.target.value;await media.decode(controller.state.phase==='closed'?materialNames():openingNames());update();});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');reduced.addEventListener('change',event=>{controller.setReduced(event.matches);update();if(event.matches)void direct();});
document.addEventListener('visibilitychange',()=>document.hidden?controller?.pause('hidden'):controller?.clearPause('hidden'));
window.addEventListener('pagehide',event=>{if(event.persisted)controller?.pause('page-cache');else{disposed=true;destroy();media.dispose();}});window.addEventListener('pageshow',event=>{if(event.persisted)controller?.clearPause('page-cache');});
mount();


}
