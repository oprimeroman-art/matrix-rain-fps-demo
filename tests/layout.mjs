import assert from 'node:assert/strict';
import {PLAN,MAP,GATES,PLACEMENTS,PLAYER_COLLISIONS,INTERACTABLES} from '../src/world.js?v=polish7';
const nonSolid=new Set(['frame','wallClock','arcadeWall','emptyWall','speaker','lifePortal','stayPortal','inlay','crosswalk']);
const gated=new Set(Object.values(GATES).flat().map(([x,y])=>x+','+y));
for(const p of PLACEMENTS){
 if(nonSolid.has(p.type))continue;
 assert(PLAYER_COLLISIONS.some(c=>c.owner===p.id),'Missing collision: '+p.id);
 for(let x=p.minX+.015;x<=p.maxX;x+=.10)for(let y=p.minY+.015;y<=p.maxY;y+=.10){
  const cell=MAP[Math.floor(y)]?.[Math.floor(x)];assert(cell==='.'||cell==='o','Furniture in wall: '+p.id+' '+x+','+y);
  assert(!gated.has(Math.floor(x)+','+Math.floor(y)),'Furniture blocks gate: '+p.id);
 }
}
const phone1=INTERACTABLES.find(t=>t.type==='phone1'),phone2=INTERACTABLES.find(t=>t.type==='phone2');
assert.deepEqual([phone1.x,phone1.y],[phone2.x,phone2.y]);
assert.equal(PLAN.find(p=>p.room==='apartment').objects.filter(p=>p[1]==='phoneTable').length,1);
assert(PLACEMENTS.filter(p=>p.room==='apartment'&&p.x>56).every(p=>p.type==='emptyWall'),'March room must stay empty');
console.log('PASS authored floor plan: 13 locations, one apartment phone, empty March room, solid props clear of walls and gates');

const floor=PLACEMENTS.filter(p=>!nonSolid.has(p.type));
for(let i=0;i<floor.length;i++)for(let j=i+1;j<floor.length;j++){
 const a=floor[i],b=floor[j];if(a.room!==b.room)continue;
 const overlapX=Math.min(a.maxX,b.maxX)-Math.max(a.minX,b.minX),overlapY=Math.min(a.maxY,b.maxY)-Math.max(a.minY,b.minY);
 assert(overlapX<=.02||overlapY<=.02,'Independent assemblies overlap: '+a.id+' / '+b.id);
}
const pairs={'jack-chair':'jack-desk','office-chair':'jack-office-desk','mother-chair-a':'mother-table','mother-chair-b':'mother-table','tetris-chair':'tetris-station','kitchen-chair-a':'ada-kitchen-table','kitchen-chair-b':'ada-kitchen-table','final-chair':'final-phone-table'};
for(const [id,target] of Object.entries(pairs)){
 const a=PLACEMENTS.find(p=>p.id===id),b=PLACEMENTS.find(p=>p.id===target);
 const v={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]}[a.facing];
 assert((b.x-a.x)*v[0]+(b.y-a.y)*v[1]>0,'Chair faces away: '+id);
}
console.log('PASS room assemblies: no independent furniture overlaps, chairs face their tables');

const entrance=PLACEMENTS.find(p=>p.id==='archive-shelf-a');
assert(entrance.maxX<=38.5,'Archive shelf intrudes on entrance approach');
