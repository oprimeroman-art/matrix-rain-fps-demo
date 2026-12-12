import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GATES, ROOM_FRAMES } from '../src/world.js?v=enteronly1';
import { PLAYER_RADIUS, GATE_CLEARANCE, hasClearedGate } from '../src/player.js?v=enteronly1';

const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
assert.match(main,/locationAt\(player\.x,player\.y\)===\"doorless\"&&hasClearedGate\(player,GATES\.rainDoorless\)/,'The doorless story trigger must wait for safe gate clearance');

const gate=GATES.rainDoorless;
const doorlessStart=ROOM_FRAMES.doorless.bounds[0];
const playerAtThreshold={x:doorlessStart+0.01,y:9.5};
assert.equal(PLAYER_RADIUS,0.19);
assert.equal(hasClearedGate(playerAtThreshold,gate),false,'The doorway must remain open while the player collision box overlaps its closing wall');
assert.equal(hasClearedGate({x:doorlessStart+PLAYER_RADIUS+GATE_CLEARANCE-0.001,y:9.5},gate),false,'The safety margin must be respected');
assert.equal(hasClearedGate({x:doorlessStart+PLAYER_RADIUS+GATE_CLEARANCE+0.001,y:9.5},gate),true,'The wall may close after the full player footprint clears the doorway');
assert.equal(hasClearedGate({x:doorlessStart+0.01,y:11.5},gate),true,'A player outside the doorway lane is already clear of the gate');
assert.equal(hasClearedGate({x:doorlessStart+0.01,y:10.99},gate),false,'The lower edge of the doorway still overlaps the player footprint');
console.log('PASS rain exit gate: wall closes only after player collision footprint clears with margin');
