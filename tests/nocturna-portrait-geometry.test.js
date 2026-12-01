import test from 'node:test';import assert from 'node:assert/strict';
import {portraitGeometry} from '../lab/editorial/nocturna/portrait-geometry.js';
test('Nocturna v2.4 geometry keeps desktop full portrait intact and close distinct',()=>{
 for(const [w,h]of [[768,900],[1440,900],[1024,768]]){
  const full=portraitGeometry(w,h,'portrait-full'),close=portraitGeometry(w,h,'portrait-close');
  assert.equal(full.mask,false);assert.ok(full.y>=0&&full.y+full.height<=h);assert.ok(close.width>full.width);assert.equal(close.mask,true);
  assert.ok(Math.abs(full.width/full.height-1038/1355)<1e-10);
 }
});
test('Nocturna v2.4 geometry centers mobile portrait and recalculates for orientation',()=>{
 for(const w of [320,390,430])for(const variant of ['portrait-full','portrait-close']){
  const r=portraitGeometry(w,800,variant);assert.ok(Math.abs(r.x+r.width/2-w/2)<1e-10);assert.ok(r.mask);assert.ok(r.fadeEnd>r.fadeStart);
 }
 assert.notDeepEqual(portraitGeometry(390,800,'portrait-full'),portraitGeometry(800,390,'portrait-full'));
 assert.throws(()=>portraitGeometry(0,800,'portrait-full'));
});
