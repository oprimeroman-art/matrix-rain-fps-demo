import {writeFileSync,mkdirSync} from 'node:fs';
import {MAP,FURNITURE,NOTES,GATES,setTile} from '../src/world.js?v=enteronly1';
import {VS,FS,buildScene,buildEchoMesh} from '../src/renderer.js?v=enteronly1';
mkdirSync('/tmp/dead-node-render',{recursive:true});
for(const cells of Object.values(GATES))for(const [x,y] of cells)setTile(x,y,true);
const scene=buildScene(MAP,FURNITURE),echo=buildEchoMesh(NOTES[0],{x:2.55,y:4.35});
for(const [name,data] of Object.entries({scene,echo:echo.vertices,indices:echo.indices}))writeFileSync('/tmp/dead-node-render/'+name+'.bin',Buffer.from(data.buffer,data.byteOffset,data.byteLength));
writeFileSync('/tmp/dead-node-render/shaders.json',JSON.stringify({VS,FS,count:scene.length/13,echoCount:echo.indices.length}));
console.log({vertices:scene.length/13,bytes:scene.byteLength});
