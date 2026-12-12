import {writeFileSync,mkdirSync} from 'node:fs';
import {PLAN,MAP,GATES,PLACEMENTS,PLAYER_START,ROOM_FRAMES,ROUTE} from '../src/world.js?v=stagehelp1';
mkdirSync('docs',{recursive:true});
writeFileSync('docs/level-plan-data.json',JSON.stringify({PLAN,MAP,GATES,PLACEMENTS,PLAYER_START,ROOM_FRAMES,ROUTE},null,2));
