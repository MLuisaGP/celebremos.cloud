// Construct only from trusted code imports, never from visitor JSON.
export function createIntegrationRegistry({assets=[],motions=[],geometries=[]}={}) {
  const index=entries=>{
    const result=new Map();
    for(const entry of entries){
      const key=entry.id+'@'+entry.version;
      if(!entry.id||!entry.version||result.has(key))throw new Error('Invalid or duplicate integration reference');
      result.set(key,Object.freeze({...entry,requiredRoles:Object.freeze([...(entry.requiredRoles||[])])}));
    }
    return result;
  };
  const media=index(assets),presets=index(motions),geometry=index(geometries);
  const resolve=(map,ref)=>{const entry=map.get(ref?.id+'@'+ref?.version);if(!entry)throw new Error('Unknown integration reference');return entry;};
  return Object.freeze({
    asset(ref){const entry=resolve(media,ref);if(entry.rights!=='cleared')throw new Error('Asset rights not cleared');return entry;},
    motion(ref,context){const entry=resolve(presets,ref);for(const role of entry.requiredRoles)if(!Object.hasOwn(context.roles,role)||!context.roles[role])throw new Error('Missing motion role: '+role);return entry.create(context);},
    measure(ref,context){return resolve(geometry,ref).measure(context);}
  });
}
