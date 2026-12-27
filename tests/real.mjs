import fs from 'node:fs';import assert from 'node:assert/strict';import{createRequire}from'node:module';
const B=createRequire(import.meta.url)('../api/buildings.js'),C=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync('src/core.js','utf8')));
assert.match(B.quadkey(40.4002,49.9448),/^[0-3]{9}$/);
const row=B.pick(JSON.stringify({properties:{height:-1},geometry:{coordinates:[[[49.944,40.4],[49.9442,40.4],[49.9442,40.4002],[49.944,40.4]]]}}));assert.equal(row.length,7);
const osm={elements:[{type:'way',tags:{building:'yes'},geometry:[{lat:40.4,lon:49.944},{lat:40.4002,lon:49.9442},{lat:40.4,lon:49.9442}]}]};
const far=[0,49.95,40.401,49.9502,40.401,49.9502,40.4012];assert.equal(C.addBuildings(osm,[row,far]).elements.length,2);
console.log('PASS building import skips duplicates of OSM buildings');
