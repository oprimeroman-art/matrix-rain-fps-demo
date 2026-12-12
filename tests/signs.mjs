import assert from 'node:assert/strict';
import {FURNITURE} from '../src/world.js?v=stagehelp1';
import {buildScene} from '../src/renderer.js?v=stagehelp1';
let count=0;
for(const box of FURNITURE.filter(b=>b.kind?.startsWith('label-'))){
 const mesh=buildScene([], [{...box,visible:true}]);
 assert.equal(mesh.length,6*13,'One complete label face: '+box.id);
 const points=Array.from({length:6},(_,i)=>Array.from(mesh.slice(i*13,i*13+3)));
 const span=axis=>Math.max(...points.map(p=>p[axis]))-Math.min(...points.map(p=>p[axis]));
 assert(span(2)>.1,'Label has vertical extent: '+box.id);
 const side=['east','west'].includes(box.facing);
 assert(span(side?1:0)>.1,'Label has full horizontal extent after rotation: '+box.id);
 assert(span(side?0:1)<.001,'Label is on the usable face: '+box.id);
 count++;
}
console.log('PASS '+count+' world labels: proper facing, full width, no collapsed side signs');
