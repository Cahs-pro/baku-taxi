import fs from 'node:fs';import assert from 'node:assert/strict';
const C=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync('src/city.js','utf8')));
for(let t=0;t<48;t+=.5)assert(!(C.phase(t,0)!=='r'&&C.phase(t,1)!=='r'),'conflicting green');console.log('PASS crossing lights never both open');
const n=(x,z)=>({x,z,e:[]}),c=n(0,0),arms=[n(100,0),n(-100,0),n(0,100),n(0,-100)];for(const a of arms){c.e.push([a,100,'',10]);a.e.push([c,100,'',10])}
const j=C.junctions([c,...arms]);assert.equal(j.length,1);assert.equal(j[0].approaches.map(a=>a.group).sort().join(''),'0011');console.log('PASS junction with two light groups');
const P=(x,z)=>({x,z}),park=[P(30,30),P(130,30),P(130,130),P(30,130)],input={roads:[[P(-600,0),P(600,0),10]],blockers:[park]};
const a=C.fill(input);assert(a.length>100);assert.deepEqual(a,C.fill(input));
for(const b of a){const r=Math.hypot(b.w,b.d)/2;assert(Math.abs(b.z)-5>=r+3,'on road');assert(!(b.x>30-r&&b.x<130+r&&b.z>30-r&&b.z<130+r&&b.x>30&&b.x<130&&b.z>30&&b.z<130),'in park')}
console.log('PASS fill avoids road and park, deterministic:',a.length,'buildings');
