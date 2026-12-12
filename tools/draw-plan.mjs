import {writeFileSync,mkdirSync} from 'node:fs';
import {PLAN,MAP,GATES,PLACEMENTS,PLAYER_START} from '../src/world.js?v=polish5';
mkdirSync('docs',{recursive:true});
writeFileSync('docs/level-plan-data.json',JSON.stringify({PLAN,MAP,GATES,PLACEMENTS,PLAYER_START},null,2));
