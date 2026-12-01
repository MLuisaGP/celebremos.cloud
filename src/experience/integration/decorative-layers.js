// Fresh decorative nodes only: no semantic text, IDs, forms or focusables cloned.
export function mountDecorativeLayers(root,{layers,registry}) {
  const doc=root.ownerDocument,container=doc.createElement('div'),roles=Object.create(null);
  container.setAttribute('aria-hidden','true');container.setAttribute('inert','');
  container.style.setProperty('pointer-events','none');
  const names=new Set(),images=[];
  // Resolve all references before assigning any image src (which can start a request).
  const specifications=layers.map(layer=>{
    if(names.has(layer.role)||!layer.role)throw new Error('Duplicate or missing decorative role');
    names.add(layer.role);return {...layer,media:layer.asset?registry.asset(layer.asset):null};
  });
  for(const layer of specifications){
    const asset=layer.media;
    const element=doc.createElement(asset?'img':'div');
    if(asset){element.src=asset.url;element.alt='';element.width=asset.width;element.height=asset.height;images.push(element);}
    element.dataset.decorativeRole=layer.role;roles[layer.role]=element;container.append(element);
  }
  root.append(container);let disposed=false;
  return {element:container,roles:Object.freeze(roles),dispose(){if(disposed)return;disposed=true;images.forEach(image=>image.removeAttribute?.('src'));container.remove();}};
}
