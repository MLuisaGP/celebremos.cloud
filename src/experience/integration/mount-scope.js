// Factories register ownership immediately, before the next fallible operation.
export function createMountScope() {
  const resources=new Set();let disposed=false;
  const scope={
    own(resource){if(disposed)throw new Error('Mount scope disposed');if(resource)resources.add(resource);return resource;},
    listen(target,type,callback,options){target.addEventListener(type,callback,options);return scope.own({dispose:()=>target.removeEventListener(type,callback,options)});},
    dispose(){if(disposed)return [];disposed=true;const errors=[];for(const resource of [...resources].reverse())try{resource.dispose();}catch(error){errors.push(error);}resources.clear();return errors;}
  };
  return scope;
}
