const mediaPath=/^\/lab\/editorial\/nocturna\/media-local\/([a-f0-9]{64})\.(webp|jpeg|svg)$/;
export function createLocalMediaStore(assets,{fetcher=globalThis.fetch,crypto=globalThis.crypto,urlAPI=globalThis.URL}={}){
 const entries=structuredClone(assets),allowed=new Map(),loaded=new Map(),pending=new Map(),usedNames=new Set(),controller=new AbortController();let disposed=false;
 for(const [name,a]of Object.entries(entries)){
  const path=mediaPath.exec(a.url||'');
  if(!path||path[1]!==a.sha256||a.localAuthorization!=='user-M05-internal-lab-only'||a.commercialRights!=='pending')throw new Error('Untrusted local asset metadata: '+name);
  allowed.set(a.url,a.sha256);Object.freeze(a);
 }
 function authorize(asset){return asset?.rights?.status==='pending'&&asset.authorization==='user-M05-internal-lab-only'&&asset.variants?.length>0&&asset.variants.every(v=>allowed.get(v.url)===v.integrity);}
 async function load(name){
  if(disposed)throw new Error('Media store disposed');if(!Object.hasOwn(entries,name))throw new Error('Unknown local asset');
  const path=entries[name].url;if(loaded.has(path)){usedNames.add(name);return loaded.get(path);}if(pending.has(path)){const url=await pending.get(path);usedNames.add(name);return url;}
  const job=(async()=>{const a=entries[name],response=await fetcher(a.url,{signal:controller.signal});if(!response.ok)throw new Error('Missing local asset: '+name);const buffer=await response.arrayBuffer();const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))].map(n=>n.toString(16).padStart(2,'0')).join('');if(digest!==a.sha256)throw new Error('Local asset integrity mismatch: '+name);if(disposed)throw new Error('Media generation cancelled');const url=urlAPI.createObjectURL(new Blob([buffer],{type:a.url.endsWith('.svg')?'image/svg+xml':a.url.endsWith('.jpeg')?'image/jpeg':'image/webp'}));loaded.set(a.url,url);return url;})();
  pending.set(path,job);try{const url=await job;usedNames.add(name);return url;}finally{pending.delete(path);}
 }
 return {metadata:name=>entries[name],authorize,load,ready:names=>Promise.all([...new Set(names)].map(load)),url:name=>loaded.get(entries[name]?.url)||null,async decode(names){await Promise.all([...new Set(names)].map(async name=>{const src=await load(name);if(entries[name].url.endsWith('.svg'))return;const img=new Image();img.src=src;await img.decode();}));},dispose(){if(disposed)return;disposed=true;controller.abort();for(const url of loaded.values())urlAPI.revokeObjectURL(url);loaded.clear();},get loadedNames(){return [...usedNames];}};
}
