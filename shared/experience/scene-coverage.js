// Add derived scenes only in the effective plan: draft.2 stays unchanged.
export function resolveSceneCoverage(config,sections) {
  const enabled=new Set(sections.map(s=>s.id));
  const authored=config.experience.scenes.filter(s=>enabled.has(s.sectionId)).map(s=>({...structuredClone(s),source:'authored'}));
  if(config.experience.navigation.mode!=='scenes')return {scenes:authored,informationalSections:sections.map(s=>s.id)};
  const scenes=[...authored];
  for(const [index,section]of sections.entries()){
    if(scenes.some(s=>s.sectionId===section.id))continue;
    const previous=sections.slice(0,index).reverse().find(s=>scenes.some(scene=>scene.sectionId===s.id));
    const at=previous?scenes.findIndex(s=>s.sectionId===previous.id)+1:0;
    const transition=structuredClone(config.experience.defaultTransition);
    scenes.splice(at,0,{id:'derived:'+section.id,typeId:section.type==='rsvp'?'module-scene':'section-scene',version:'0.1.0-proposal',sectionId:section.id,advance:'manual',transition,assetIds:[],source:'derived'});
  }
  return {scenes,informationalSections:[]};
}
