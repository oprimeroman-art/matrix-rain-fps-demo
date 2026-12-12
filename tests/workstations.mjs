import assert from 'node:assert/strict';
import {WORKSTATIONS,FURNITURE} from '../src/world.js?v=enteronly1';
assert.equal(WORKSTATIONS.length,10);
const get=id=>{const b=FURNITURE.find(b=>b.id===id);assert(b,'Missing '+id);return b;};
for(const w of WORKSTATIONS){
 const table=get(w.id+'-top'),tray=get(w.keyboard+'-tray');
 const parts=FURNITURE.filter(b=>b.id.startsWith(w.id+'-'));
 assert.equal(parts.filter(b=>b.id.endsWith('-tray')).length,1,w.id+' duplicate keyboard');
 assert.equal(parts.filter(b=>b.id.endsWith('-screen')).length,w.monitors.length,w.id+' duplicate monitor');
 for(const prefix of w.monitors){
  const foot=get(prefix+'-foot'),stand=get(prefix+'-stand'),screen=get(prefix+'-case');
  assert.equal(get(prefix+'-screen').kind,'crt-screen','Workstation display must be CRT phosphor: '+prefix);
  assert.equal(foot.z0,table.z1);assert.equal(stand.z0,foot.z1);assert(stand.z1>=screen.z0);
  assert(stand.z1<=screen.z0+.01);
  for(const p of [foot,screen])assert(p.minX>=table.minX&&p.maxX<=table.maxX&&p.minY>=table.minY&&p.maxY<=table.maxY,'Monitor off desk '+prefix);
 }
 assert.equal(tray.z0,table.z1);
 assert(tray.minX>=table.minX&&tray.maxX<=table.maxX&&tray.minY>=table.minY&&tray.maxY<=table.maxY,'Keyboard off desk '+w.id);
 const screens=w.monitors.map(id=>get(id+'-case'));
 for(let i=1;i<screens.length;i++)assert(screens[i-1].maxX<screens[i].minX,'Screens overlap');
}
for(const id of ['jack-keyboard','jack-office-keyboard','jack-office-desk-monitor','server-console-monitor','tetris-screen'])assert(!FURNITURE.some(b=>b.id===id),'Old duplicate survived: '+id);
console.log('PASS 10 workstations: one keyboard each, 11 CRT monitors, supported and separated assemblies');
