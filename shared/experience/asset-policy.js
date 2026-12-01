// Optional policy is supplied by trusted host code, never by ExperienceConfig.
export function assetAllowed(asset,{context='lab',localAssetPolicy}={}){
 if(!asset)return false;
 if(asset.rights?.status==='cleared'&&asset.rights.allowedUses?.includes('technical-lab'))return true;
 return context==='lab'&&typeof localAssetPolicy==='function'&&localAssetPolicy(asset)===true;
}
