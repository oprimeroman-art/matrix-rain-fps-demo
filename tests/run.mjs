import { spawnSync } from 'node:child_process';
const suites=['layout.mjs','workstations.mjs','render-data.mjs','story.mjs','audio.mjs','signs.mjs','assistance.mjs'];
for(const suite of suites){
  console.log('\\n=== '+suite+' ===');
  const result=spawnSync(process.execPath,['tests/'+suite],{stdio:'inherit'});
  if(result.status!==0)process.exit(result.status??1);
}
const assisted=spawnSync(process.execPath,['tests/story.mjs','--assisted'],{stdio:'inherit'});
if(assisted.status!==0)process.exit(assisted.status??1);
const direct=spawnSync(process.execPath,['tests/story.mjs','--modem-start'],{stdio:'inherit'});
if(direct.status!==0)process.exit(direct.status??1);
console.log('\\nALL REGRESSION SUITES PASSED');
