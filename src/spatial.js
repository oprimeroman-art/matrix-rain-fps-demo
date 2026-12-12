// Shared geometry for interaction rays and safe character placement.
import { MAP, FURNITURE, isSolid } from './world.js?v=continuouswalls1';
export function clearWallRay(a,b){
 const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/.06));
 for(let i=1;i<n;i++){
  const cell=MAP[Math.floor(a.y+(b.y-a.y)*i/n)]?.[Math.floor(a.x+(b.x-a.x)*i/n)];
  if(cell!=='.'&&cell!=='o')return false;
 }
 return true;
}
export function clearInteractionRay(a,b){
 if(!clearWallRay(a,b))return false;
 const dx=b.x-a.x,dy=b.y-a.y,dz=(b.z??1.3)-(a.z??1.68);
 // Slab intersection with actual vertical extents; tables below the sightline
 // never hide their own controls. Stop short of the target's visible surface.
 for(const o of FURNITURE){
  if(o.visible===false||o.shape||o.z1-o.z0<.04)continue;
  let lo=0,hi=1;
  for(const [p,v,min,max] of [[a.x,dx,o.minX,o.maxX],[a.y,dy,o.minY,o.maxY],[a.z??1.68,dz,o.z0,o.z1]]){
   if(Math.abs(v)<.00001){if(p<min||p>max){hi=-1;break;}}
   else{const t1=(min-p)/v,t2=(max-p)/v;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));}
  }
  if(lo<=hi&&hi>0&&lo>0&&lo<1-.20/Math.max(.2,Math.hypot(dx,dy)))return false;
 }
 return true;
}
export function canStand(x,y,r=.34){
 for(const [dx,dy] of [[0,0],[-r,-r],[r,-r],[-r,r],[r,r],[0,r],[0,-r],[r,0],[-r,0]])if(isSolid(x+dx,y+dy))return false;
 return true;
}
export function adaMark(player,distance=1.85){
 for(const d of [distance,2.25,1.5,2.65])for(const offset of [0,.45,-.45,.9,-.9,1.4,-1.4,Math.PI]){
  const a=player.angle+offset,x=player.x+Math.cos(a)*d,y=player.y+Math.sin(a)*d;
  if(canStand(x,y)&&clearInteractionRay(player,{x,y,z:1.3}))return {x,y};
 }
 // Search the connected visible floor rather than placing her inside a wall.
 for(let d=1.1;d<6;d+=.35)for(let a=0;a<Math.PI*2;a+=.20){
  const x=player.x+Math.cos(a)*d,y=player.y+Math.sin(a)*d;
  if(canStand(x,y)&&clearInteractionRay(player,{x,y,z:1.3}))return {x,y};
 }
 return null;
}
