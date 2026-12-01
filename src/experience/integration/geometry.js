// Layout is measured from live owned roles, never from coordinates in client JSON.
export function measureRelativeRoles(root,roles) {
  const origin=root.getBoundingClientRect();
  if(origin.width<=0||origin.height<=0)throw new Error('Geometry root has no layout');
  const result=Object.create(null);
  for(const [name,element]of Object.entries(roles)){
    if(!root.contains(element))throw new Error('Geometry role is outside its root');
    const rect=element.getBoundingClientRect();
    result[name]=Object.freeze({x:rect.left-origin.left,y:rect.top-origin.top,width:rect.width,height:rect.height});
  }
  return Object.freeze(result);
}
