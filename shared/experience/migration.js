import {validateConfig,createRegistry} from './validation.js';
// Explicit opt-in transaction. Return independent original and target snapshots.
export function migrateDraft2(original,{selection,registry=createRegistry('1.0.0-draft.3')}={}) {
  const fail=message=>({ok:false,original:structuredClone(original),diagnostics:[{code:'MIGRATION_BLOCKED',path:'',message,severity:'error'}]});
  const before=validateConfig(original);if(!before.ok||original.schemaVersion!=='1.0.0-draft.2')return fail('Valid draft.2 source required.');
  const next=structuredClone(original),heroes=next.sections.filter(s=>s.type==='hero');
  if(heroes.length!==1)return fail('Exactly one declared source hero required.');
  const source=next.content[heroes[0].contentKey];
  const technical=['technical-neutral','technical-framed','technical-motion'].includes(next.template.familyId);
  const refs=technical?{direction:{id:'technical-base',version:'0.1.0'},palettePreset:{id:'technical-base',version:'0.1.0'},typographyPreset:{id:'technical-system',version:'0.1.0'}}:selection;
  if(!refs)return fail('Explicit registered appearance selection required.');
  next.schemaVersion='1.0.0-draft.3';next.revision++;
  next.event.startsAt=source.startsAt;delete source.startsAt;
  Object.assign(next.template,structuredClone(refs),{registryVersion:'1.0.0-draft.3'});
  next.experience.registry.version='1.0.0-draft.3';
  if(technical&&next.tokens.fontPreset!=='system')return fail('Unmapped legacy typography preset.');
  delete next.tokens.fontPreset;
  const result=validateConfig(next,{registry});
  if(!result.ok)return {ok:false,original:structuredClone(original),diagnostics:result.diagnostics};
  return {ok:true,original:structuredClone(original),config:next,diagnostics:result.diagnostics};
}
