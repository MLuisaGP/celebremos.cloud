import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {assetAllowed} from '../shared/experience/asset-policy.js';
import {validateConfig,createRegistry,assessReadiness} from '../shared/experience/validation.js';
test('local asset policy never promotes commercial rights and is ignored outside lab',()=>{
 const pending={rights:{status:'pending'},variants:[{integrity:'approved-hash'}]},snapshot=structuredClone(pending);
 const localAssetPolicy=a=>a.variants[0].integrity==='approved-hash';
 assert.equal(assetAllowed(pending),false);assert.equal(assetAllowed(pending,{localAssetPolicy}),true);
 assert.equal(assetAllowed(pending,{context:'production',localAssetPolicy}),false);assert.deepEqual(pending,snapshot);
 assert.equal(assetAllowed({...pending,variants:[{integrity:'unknown'}]},{localAssetPolicy}),false);
});
test('trusted lab authorization enables preview without satisfying publication rights',()=>{
 const c=JSON.parse(fs.readFileSync(new URL('../fixtures/experience/draft3-technical.json',import.meta.url),'utf8'));
 c.template.familyId='technical-motion';c.assets={manifestId:'technical-motion-assets',version:'0.1.0'};
 c.content.hero.cover={assetId:'lab-portrait',alt:'Test portrait'};
 const registry=createRegistry(c.schemaVersion);const manifest=registry.assetManifests.find(a=>a.manifestId===c.assets.manifestId);manifest.assets[0].rights.status='pending';
 const localAssetPolicy=asset=>asset.id==='lab-portrait';
 assert.equal(validateConfig(c,{registry}).ok,false);assert.equal(validateConfig(c,{registry,localAssetPolicy}).ok,true);
 assert.equal(validateConfig(c,{registry,localAssetPolicy,context:'production'}).ok,false);
 const result=assessReadiness(c,{registry,localAssetPolicy});assert.equal(result.publication.enabled,false);assert.ok(result.publication.diagnostics.some(d=>d.code==='PUBLICATION_ASSET_UNVERIFIED'));
});
