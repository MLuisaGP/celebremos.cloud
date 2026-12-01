import {createRenderPlan} from '../../../shared/experience/plan.js';
const systemClock={now:()=>performance.now(),set:(fn,ms)=>setTimeout(fn,ms),clear:id=>clearTimeout(id)};
export class ExperienceController {
 constructor({planOptions={},config,render=()=>{},makeMotion,audio,metrics,onChange=()=>{},clock=systemClock,dwellMs=8000}){
  this.planOptions=planOptions;this.render=render;this.makeMotion=makeMotion;this.audio=audio;this.metrics=metrics;this.onChange=onChange;this.clock=clock;this.dwellMs=dwellMs;this.handles=new Map();this.revealed=new Set();this.interactions=new Set();this.timer=null;this.remaining=dwellMs;
  this.state={phase:'closed',resumePhase:'closed',pauseReasons:new Set(),runGeneration:0,activeSceneId:null,progress:0,autoRequested:false,preferences:{direct:false,reduced:false},errors:[]};
  const result=this.update(config);if(!result.ok)throw new Error('Invalid experience config');
 }
 snapshot(){const s=this.state;return {...s,pauseReasons:[...s.pauseReasons],preferences:{...s.preferences},errors:[...s.errors],profile:this.config.experience.profile.id,sceneIndex:this.index(),sceneCount:this.plan.scenes.length,audio:this.audio?.snapshot?.()};}
 emit(){if(this.state.phase!=='destroyed')this.onChange(this.snapshot(),this.plan);}
 index(){return this.plan?.scenes.findIndex(s=>s.id===this.state.activeSceneId)??-1;}
 isDocument(){return this.state.preferences.direct||this.state.preferences.reduced||this.config.experience.profile.id!=='immersive'||this.config.experience.navigation.mode!=='scenes';}
 hasOpening(){return !this.state.preferences.direct&&!this.state.preferences.reduced&&this.config.experience.profile.id!=='essential'&&this.config.experience.opening.id!=='none';}
 enterContent(){if(this.isDocument()){this.state.phase='direct';this.state.resumePhase='direct';this.state.progress=1;this.emit();}else this.enterScene();}
 stopHold(preserve=true){if(this.timer!==null){if(preserve)this.remaining=Math.max(0,this.deadline-this.clock.now());this.clock.clear(this.timer);this.timer=null;this.metrics.add('timers',-1);}}
 stop(scope){const handle=this.handles.get(scope);this.handles.delete(scope);handle?.dispose();}
 stopAll(){this.stopHold(false);for(const key of [...this.handles.keys()])this.stop(key);}
 run(scope,kind,target,done=()=>{}){
  this.stop(scope);const token=this.state.runGeneration;let handle;
  const current=()=>this.state.phase!=='destroyed'&&this.state.runGeneration===token&&this.handles.get(scope)===handle;
  const finish=()=>{if(!current())return;this.stop(scope);done();this.emit();};
  try{handle=this.makeMotion({kind,target,onProgress:p=>{if(current()){this.state.progress=p;this.emit();}},onFinish:finish,onError:error=>{if(current()){this.state.errors.push(String(error));finish();}}});this.handles.set(scope,handle);handle.prepare();if(current()&&!this.state.pauseReasons.size)handle.play();}
  catch(error){this.stop(scope);this.state.errors.push(String(error));done();this.emit();}
 }
 enterScene(){
  if(this.isDocument())return;const scene=this.plan.scenes[this.index()];if(!scene){this.showInfo();return;}
  this.remaining=this.dwellMs;this.state.progress=0;this.state.resumePhase='touring';this.state.phase=this.state.pauseReasons.size?'paused':'touring';
  if(this.revealed.has(scene.sectionId))this.armHold();else{this.revealed.add(scene.sectionId);this.run('scene','scene',scene.sectionId,()=>this.armHold());}this.emit();
 }
 armHold(){
  if(!this.config.experience.navigation.autoAdvance.enabled||this.timer!==null||!this.state.autoRequested||this.state.phase!=='touring'||this.state.pauseReasons.size||this.interactions.size||this.handles.has('scene'))return;
  const scene=this.plan.scenes[this.index()];if(!scene||scene.typeId==='module-scene'||scene.advance==='manual')return;
  const token=this.state.runGeneration,id=scene.id;this.deadline=this.clock.now()+this.remaining;this.metrics.add('timers');
  this.timer=this.clock.set(()=>{this.timer=null;this.metrics.add('timers',-1);if(token===this.state.runGeneration&&id===this.state.activeSceneId&&!this.state.pauseReasons.size)this.next(true);},this.remaining);
 }
 open(){if(this.state.phase!=='closed')return;if(!this.hasOpening()){this.enterContent();return;}this.state.resumePhase='opening';this.state.phase=this.state.pauseReasons.size?'paused':'opening';this.run('opening','opening',null,()=>{if(this.state.phase==='opening')this.enterContent();});this.emit();}
 skipOpening(){if(this.state.phase==='destroyed')return;this.state.runGeneration++;this.audio?.cancel();this.stopAll();this.state.autoRequested=false;this.enterContent();}
 play(){if(this.isDocument()||this.state.phase==='destroyed'||this.state.phase==='completed')return;if(!this.config.experience.navigation.autoAdvance.enabled)return;this.state.autoRequested=true;this.resume();if(this.state.phase==='closed')this.open();else if(this.state.phase==='touring')this.armHold();this.emit();}
 pause(reason='user'){
  if(this.state.phase==='destroyed')return;const s=this.state;if(s.pauseReasons.has(reason))return;
  if(!['paused','interacting'].includes(s.phase))s.resumePhase=s.phase;
  s.pauseReasons.add(reason);this.stopHold();for(const handle of this.handles.values())handle.pause();this.audio?.suspend(reason);
  if(!['closed','direct','completed'].includes(s.phase))s.phase=this.interactions.size?'interacting':'paused';this.emit();
 }
 clearPause(reason){
  if(this.state.phase==='destroyed')return;if(!this.state.pauseReasons.has(reason))return;this.state.pauseReasons.delete(reason);this.audio?.resume(reason);
  if(!this.state.pauseReasons.size)for(const handle of this.handles.values())handle.state==='prepared'?handle.play():handle.resume();
  if(!this.state.pauseReasons.size&&['paused','interacting'].includes(this.state.phase)){
   this.state.phase=this.state.resumePhase;
   if(this.state.phase==='opening'&&!this.handles.has('opening'))this.run('opening','opening',null,()=>this.enterContent());
   else if(this.state.phase==='touring'&&!this.handles.has('scene'))this.armHold();
  }
  this.emit();
 }
 resume(){this.clearPause('user');this.clearPause('manual-scroll');}
 beginInteraction(token){if(this.state.phase==='destroyed')return;this.interactions.add(token);this.pause('interaction');if(!this.isDocument())this.state.phase='interacting';this.emit();}
 endInteraction(token){if(!this.interactions.delete(token)||this.interactions.size)return;this.pause('user');this.state.phase=this.isDocument()?'direct':'paused';this.clearPause('interaction');}
 navigate(index,{automatic=false}={}){
  if(this.state.phase==='destroyed'||this.isDocument()||this.interactions.size)return false;
  if(index<0)return false;if(index>=this.plan.scenes.length){this.complete();return true;}
  this.state.runGeneration++;this.stopAll();this.audio?.cancel();if(!automatic)this.state.autoRequested=false;
  this.state.activeSceneId=this.plan.scenes[index].id;this.enterScene();return true;
 }
 next(automatic=false){return this.navigate(this.index()+1,{automatic});}
 previous(){return this.navigate(this.index()-1);}
 complete(){this.state.runGeneration++;this.stopAll();this.state.autoRequested=false;this.state.phase='completed';this.audio?.pause();this.emit();}
 showInfo(){if(this.state.phase==='destroyed')return;this.state.preferences.direct=true;this.state.runGeneration++;this.stopAll();this.state.autoRequested=false;this.state.phase='direct';this.audio?.cancel();this.emit();}
 manualScroll(){if(this.state.autoRequested){this.state.autoRequested=false;this.pause('manual-scroll');}}
 setReduced(value){this.state.preferences.reduced=!!value;if(value)this.showInfo();else this.emit();}
 reveal(sectionId){if(!this.plan.sections.some(s=>s.id===sectionId))return;if(this.config.experience.profile.id!=='subtle'||this.state.preferences.direct||this.state.preferences.reduced||this.state.pauseReasons.size||this.handles.has('effect:'+sectionId)||this.revealed.has(sectionId))return;this.revealed.add(sectionId);this.run('effect:'+sectionId,'subtle',sectionId);}
 refresh(){for(const handle of this.handles.values())handle.refresh?.();}
 cancelChannel(channel){
  if(channel==='audio'){this.audio?.cancel();this.emit();return;}
  if(channel==='effects'){for(const key of [...this.handles.keys()])if(key.startsWith('effect:'))this.stop(key);return;}
  this.stop(channel);if(channel==='opening')this.skipOpening();else if(channel==='scene'){this.stopHold();this.state.autoRequested=false;this.state.progress=1;this.emit();}
 }
 repeat(){if(this.state.phase==='destroyed')return;this.revealed.clear();this.state.preferences.direct=false;this.state.runGeneration++;this.stopAll();this.state.autoRequested=false;this.audio?.cancel();this.interactions.clear();for(const reason of ['user','manual-scroll','interaction']){this.state.pauseReasons.delete(reason);this.audio?.resume(reason);}this.state.activeSceneId=this.plan.scenes[0]?.id||null;this.state.progress=0;
  this.state.phase=this.hasOpening()?'closed':this.isDocument()?'direct':'touring';this.state.resumePhase=this.state.phase;this.emit();if(this.state.phase==='touring')this.enterScene();}
 update(config){
  if(this.state.phase==='destroyed')return {ok:false,diagnostics:[{code:'DESTROYED'}]};const plan=createRenderPlan(config,this.planOptions);if(!plan.ok)return plan;
  const oldIndex=Math.max(0,this.index()),oldPhase=this.state.phase,oldResume=this.state.resumePhase,openingProgress=this.handles.get('opening')?.progress;this.state.runGeneration++;this.stopAll();
  this.audio?.cancel();const survivors=new Set(config.sections.map(s=>s.id));for(const id of this.revealed)if(!survivors.has(id))this.revealed.delete(id);this.config=structuredClone(config);this.plan=plan;this.render(config);if(!plan.scenes.some(s=>s.id===this.state.activeSceneId))this.state.activeSceneId=plan.scenes[Math.min(oldIndex,plan.scenes.length-1)]?.id||null;
  if(this.interactions.size){this.state.pauseReasons.add('user');this.audio?.suspend('user');this.interactions.clear();this.state.pauseReasons.delete('interaction');this.audio?.resume('interaction');}
  if(!config.experience.audio.enabled)this.audio?.cancel();
  this.state.progress=0;this.state.autoRequested=false;
  if(this.state.preferences.direct||this.state.preferences.reduced||config.experience.profile.id==='essential')this.state.phase='direct';
  else if(oldPhase==='closed')this.state.phase=this.hasOpening()?'closed':this.isDocument()?'direct':'touring';
  else if(oldPhase==='opening'||oldPhase==='paused'&&oldResume==='opening'){
    if(!this.hasOpening())this.enterContent();
    else{this.state.phase='opening';this.state.resumePhase='opening';if(this.state.pauseReasons.size)this.state.phase='paused';this.run('opening','opening',null,()=>this.enterContent());const opening=this.handles.get('opening');if(openingProgress!==undefined){opening?.seek?.(openingProgress);if(!this.state.pauseReasons.size)opening?.play();}}
  }else{this.state.phase=this.isDocument()?'direct':this.state.pauseReasons.size?'paused':'touring';this.state.resumePhase=this.isDocument()?'direct':'touring';}
  if(this.state.phase==='touring')this.enterScene();else this.emit();return plan;
 }
 destroy(){if(this.state.phase==='destroyed')return;this.state.runGeneration++;this.stopAll();this.audio?.destroy();this.interactions.clear();this.state.pauseReasons.clear();this.state.phase='destroyed';}
}
