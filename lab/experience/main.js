import {createObservationSet} from '../../src/experience/immersive/observation-set.js';
import '../immersive.css';
import '../../src/experience/runtime.css';
import fixture from '../../fixtures/experience/immersive-motion.json';
import {createRenderer} from '../../src/experience/renderer.js';
import {setModuleEnabled} from '../../shared/experience/operations.js';
import {ExperienceController} from '../../src/experience/immersive/controller.js';
import {createNativeMotion} from '../../src/experience/immersive/native-motion.js';
import {createAudioEngine} from '../../src/experience/immersive/audio.js';
import {createMetrics,listen} from '../../src/experience/immersive/metrics.js';
import {createComposition} from '../../src/experience/immersive/compositions.js';
if(!import.meta.env.DEV&&import.meta.env.MODE!=='technical-lab-local')throw new Error('Local labs only');
const get=id=>document.getElementById(id),root=get('invitation'),query=matchMedia('(prefers-reduced-motion: reduce)');
let config=structuredClone(fixture),controller,renderer,metrics,cleanups=[],decorations=new Map(),lastFocus=null,disposed=true,lastPhase='',lastScene=null,intersection;
const profileExperiences=Object.fromEntries(['immersive','subtle','essential'].map(id=>{
 const e=structuredClone(fixture.experience);e.profile.id=id;
 if(id!=='immersive'){e.opening={id:'none',version:e.opening.version,variantId:'none',assetIds:[]};e.navigation.mode='document';e.navigation.autoAdvance.enabled=false;e.scenes=[];e.audio.enabled=false;e.motionPreset.id=id==='subtle'?'gentle':'none';e.defaultTransition.id=id==='subtle'?'crossfade':'none';}
 return [id,e];
}));
let observationSet,visitorReduced=false;
function targets(sectionId){const section=renderer.getSectionRoot(sectionId);if(!section)throw new Error('Scene not mounted');let record=decorations.get(sectionId);if(record?.root!==section){const type=config.sections.find(s=>s.id===sectionId).type;if(type==='hero'||type==='program'){const art=createComposition(document,type==='hero'?'portrait':'depth');section.append(art.element);record={root:section,targets:art.targets,kind:type==='hero'?'portrait':'depth'};}else record={root:section,targets:{frame:section},kind:'subtle'};decorations.set(sectionId,record);}return record;}
function render(c){const result=renderer.update(c);if(!result.ok)throw new Error('Invalid renderer update');observationSet?.reconcile([root,get('opening'),...result.sections.map(s=>renderer.getSectionRoot(s.id))]);for(const [id,item]of decorations)if(renderer.getSectionRoot(id)!==item.root)decorations.delete(id);const notice=root.querySelector('.exp-notice');if(notice)notice.textContent='01B.2 experimental: mismo contenido y formulario, sin envíos ni funciones productivas.';}
function show(state,plan){
 const direct=state.phase==='direct'||state.phase==='completed';const opening=state.phase==='closed'||state.phase==='opening'||state.phase==='paused'&&state.resumePhase==='opening';get('opening').hidden=!opening;
 const active=plan.scenes.find(s=>s.id===state.activeSceneId);
 for(const section of plan.sections){const element=renderer.getSectionRoot(section.id);const hide=!direct&&(opening||active?.sectionId!==section.id);element.hidden=hide;element.inert=hide;}
 root.querySelector('nav').hidden=!direct;
 const statusKey=state.phase+'|'+state.pauseReasons.join(',')+'|'+state.errors.length;
 if(lastPhase!==statusKey){get('phase').textContent=`${state.phase} · ${state.profile} · pausas: ${state.pauseReasons.join(', ')||'ninguna'} · generación ${state.runGeneration}`;lastPhase=statusKey;}
 get('progress').value=state.progress;get('pause').textContent=state.phase==='paused'||state.phase==='interacting'?'Reanudar':'Pausar';get('sound').disabled=!config.experience.audio.enabled||state.preferences.reduced;
 get('open').hidden=!opening;get('skip').hidden=!opening;get('play').disabled=direct;get('previous').disabled=direct||state.sceneIndex<=0;get('next').disabled=direct||opening;
 const select=get('index');if(select.options.length!==plan.scenes.length||[...select.options].some((o,i)=>o.value!==plan.scenes[i].id)){select.replaceChildren();for(const scene of plan.scenes){const option=document.createElement('option');option.value=scene.id;option.textContent=config.content[plan.sections.find(s=>s.id===scene.sectionId).contentKey].title||scene.sectionId;select.append(option);}}select.value=state.activeSceneId||'';
 if(controller&&lastScene!==state.activeSceneId&&!direct&&!opening){const heading=active&&renderer.getSectionRoot(active.sectionId)?.querySelector('h1,h2');heading?.setAttribute('tabindex','-1');heading?.focus();}lastScene=state.activeSceneId;
}
function bind(target,type,fn,options){cleanups.push(listen(target,type,fn,metrics,options));}
function mount(){
 if(!disposed)destroy();disposed=false;metrics=createMetrics();decorations=new Map();lastFocus=null;renderer=createRenderer(root);lastPhase='';lastScene=null;
 const audio=createAudioEngine({src:'/lab/assets/tone-v1.wav',metrics,onChange:s=>{if(!disposed)get('audio-status').textContent=`Audio: ${s.status}; volumen ${s.volume}; ${s.muted?'silenciado':'audible'}`;}});
 controller=new ExperienceController({config,render,metrics,audio,onChange:show,makeMotion:({kind,target,...callbacks})=>{const data=kind==='opening'?{kind:'opening',targets:{flap:document.querySelector('.motion-flap'),card:document.querySelector('.motion-card')}}:targets(target);return createNativeMotion({kind:kind==='subtle'?'subtle':data.kind,targets:data.targets,metrics,limited:()=>matchMedia('(max-width:600px)').matches,reduced:controller?.state.preferences.reduced||query.matches,...callbacks});}});
 bind(get('open'),'click',()=>controller.open());bind(get('skip'),'click',()=>controller.skipOpening());bind(get('direct'),'click',()=>{controller.showInfo();const heading=root.querySelector('h1,h2');heading?.setAttribute('tabindex','-1');heading?.focus();});bind(get('play'),'click',()=>controller.play());bind(get('pause'),'click',()=>controller.state.pauseReasons.has('user')||controller.state.pauseReasons.has('manual-scroll')?controller.resume():controller.pause());bind(get('next'),'click',()=>controller.next());bind(get('previous'),'click',()=>controller.previous());bind(get('repeat'),'click',()=>controller.repeat());bind(get('index'),'change',event=>controller.navigate(controller.plan.scenes.findIndex(s=>s.id===event.target.value)));
 bind(get('sound'),'click',()=>{if(config.experience.audio.enabled&&!controller.state.preferences.reduced)void audio.enable();});bind(get('mute'),'click',()=>audio.mute(!audio.snapshot().muted));bind(get('audio-pause'),'click',()=>audio.pause());bind(get('audio-cancel'),'click',()=>controller.cancelChannel('audio'));bind(get('volume'),'input',event=>audio.volume(event.target.value));
 bind(get('profile'),'change',event=>{if(!Object.hasOwn(profileExperiences,event.target.value))return;config.experience=structuredClone(profileExperiences[event.target.value]);if(event.target.value==='immersive')config.experience.audio=structuredClone(fixture.experience.audio);controller.update(config);});
 bind(get('location'),'change',event=>{const result=setModuleEnabled(config,'event-location',event.target.checked);if(result.ok){config=result.config;controller.update(config);}else get('diagnostics').textContent=JSON.stringify(result.diagnostics);});
 bind(get('reduce'),'change',event=>{visitorReduced=event.target.checked;controller.setReduced(visitorReduced||query.matches);});bind(query,'change',()=>{get('reduce').checked=visitorReduced||query.matches;controller.setReduced(visitorReduced||query.matches);});
 bind(document,'visibilitychange',()=>document.hidden?controller.pause('hidden'):controller.clearPause('hidden'));
 bind(window,'pagehide',event=>event.persisted?controller.pause('page-cache'):destroy());bind(window,'pageshow',event=>{if(event.persisted)controller.clearPause('page-cache');});
 bind(root,'focusin',event=>{const section=event.target.closest('section');if(section?.querySelector('form')){lastFocus=section.dataset.sectionId;controller.beginInteraction(lastFocus);}});
 bind(root,'focusout',event=>{const section=event.target.closest('section');if(section&&lastFocus&&!section.contains(event.relatedTarget)){controller.endInteraction(lastFocus);lastFocus=null;}});
 // Classify human input intent, never prevent default or intercept wheel. Focus/anchor/programmatic scroll does not cancel guided playback.
 bind(window,'wheel',()=>controller.manualScroll(),{passive:true});bind(window,'touchmove',()=>controller.manualScroll(),{passive:true});bind(window,'keydown',event=>{if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(event.key)&&!event.target.matches('input,select,textarea,button'))controller.manualScroll();});
 bind(window,'pointerdown',event=>{if(event.clientX>=document.documentElement.clientWidth)controller.manualScroll();},{passive:true});
 intersection=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.target===root||entry.target===get('opening')){const s=controller.state;const opening=s.phase==='closed'||s.phase==='opening'||s.phase==='paused'&&s.resumePhase==='opening';if(entry.target===(opening?get('opening'):root))entry.isIntersecting?controller.clearPause('offscreen'):controller.pause('offscreen');}else if(entry.isIntersecting)controller.reveal(entry.target.dataset.sectionId);}},{threshold:.01});metrics.add('observers');observationSet=createObservationSet(intersection);observationSet.reconcile([root,get('opening'),...controller.plan.sections.map(s=>renderer.getSectionRoot(s.id))]);cleanups.push(()=>{observationSet.clear();observationSet=null;intersection.disconnect();metrics.add('observers',-1);});
 let width=root.clientWidth;const resize=new ResizeObserver(()=>{if(root.clientWidth!==width){width=root.clientWidth;controller.refresh();}});resize.observe(root);metrics.add('observers');cleanups.push(()=>{resize.disconnect();metrics.add('observers',-1);});
 bind(get('stats'),'click',()=>get('diagnostics').textContent=JSON.stringify({state:controller.snapshot(),metrics:metrics.snapshot()},null,2));
 get('reduce').checked=visitorReduced||query.matches;if(get('reduce').checked)controller.setReduced(true);controller.emit();
 window.__experienceLab={controller,metrics,renderer,get observedCount(){return observationSet?.size||0;},get config(){return structuredClone(config);},destroy,mount};
}
function destroy(){if(disposed)return;disposed=true;controller?.destroy();cleanups.splice(0).forEach(fn=>fn());decorations.clear();renderer?.destroy();get('opening').hidden=true;get('phase').textContent='destroyed';get('diagnostics').textContent=JSON.stringify(metrics.snapshot(),null,2);}
get('destroy').addEventListener('click',destroy);get('mount').addEventListener('click',mount);mount();
