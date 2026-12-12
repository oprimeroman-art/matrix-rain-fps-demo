import { spawnSync } from 'node:child_process';
const suites=['layout.mjs','workstations.mjs','render-data.mjs','story.mjs','audio.mjs','signs.mjs'];
for(const suite of suites){
  console.log('\\n=== '+suite+' ===');
  const result=spawnSync(process.execPath,['tests/'+suite],{stdio:'inherit'});
  if(result.status!==0)process.exit(result.status??1);
}
const mainOnly=spawnSync(process.execPath,['tests/story.mjs','--main-only'],{stdio:'inherit'});
if(mainOnly.status!==0)process.exit(mainOnly.status??1);
console.log('\\nALL REGRESSION SUITES PASSED');
