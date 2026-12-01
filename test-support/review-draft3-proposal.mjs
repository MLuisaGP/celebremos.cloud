// Structural review of documentation, NOT a runtime draft.3 validator or migration.
import fs from 'node:fs';import assert from 'node:assert/strict';
import {checkSchema} from '../shared/experience/schema-validator.js';
const read=path=>JSON.parse(fs.readFileSync(path,'utf8').replace(/^\uFEFF/,''));
const directory='docs/fase-02/propuesta-draft3/';
const schema=read(directory+'config.schema.proposed.json'),example=read(directory+'config-example.proposed.json'),current=read('shared/experience/config.schema.json');
assert.equal(checkSchema(example,schema).length,0);
for(const key of ['direction','palettePreset','typographyPreset']){const bad=structuredClone(example);delete bad.template[key];assert.ok(checkSchema(bad,schema).length);}
const duplicate=structuredClone(example);duplicate.content.hero.startsAt=example.event.startsAt;assert.ok(checkSchema(duplicate,schema).length);
const date=structuredClone(example);date.content.date.startsAt=example.event.startsAt;assert.ok(checkSchema(date,schema).length);
const withoutDate=structuredClone(example);withoutDate.sections.find(section=>section.type==='date').enabled=false;assert.equal(checkSchema(withoutDate,schema).length,0);assert.equal(withoutDate.event.startsAt,example.event.startsAt);
assert.ok(checkSchema(example,current).length);
assert.equal(checkSchema(read('fixtures/experience/essential.json'),current).length,0);
console.log('Proposal structural review passed: shape, required refs, single date source, optional view and draft.2 separation. Semantic registry/migration tests pending approval.');
