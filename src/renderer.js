import { ROOM_HEIGHT, EYE_HEIGHT } from "./world.js";

// One metric coordinate system, one perspective projection, real depth testing.
const T = 512;
const GLYPHS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=<>[]{}";
const VS = [
"precision highp float;",
"attribute vec3 aPos;",
"attribute vec2 aUV;",
"attribute vec2 aLocal;",
"attribute vec2 aSize;",
"attribute float aKind;",
"uniform vec3 uEye;",
"uniform vec2 uDir;",
"uniform float uPitch;",
"uniform vec2 uProjection;",
"varying mediump vec2 vUV;",
"varying mediump vec2 vLocal;",
"varying mediump vec2 vSize;",
"varying mediump float vKind;",
"varying mediump float vDepth;",
"void main(){",
" vec3 p=aPos-uEye;",
" float horizontal=dot(p.xy,uDir);",
" float cp=cos(uPitch);",
" float sp=sin(uPitch);",
" float d=horizontal*cp+p.z*sp;",
" float side=dot(p.xy,vec2(-uDir.y,uDir.x));",
" float up=-horizontal*sp+p.z*cp;",
" gl_Position=vec4(side*uProjection.x,up*uProjection.y,1.001*d-0.10005,d);",
" vUV=aUV; vLocal=aLocal; vSize=aSize; vKind=aKind; vDepth=d;",
"}"
].join("\n");
const FS = [
"precision mediump float;",
"uniform sampler2D uRain;",
"uniform float uTime;",
"varying mediump vec2 vUV;",
"varying mediump vec2 vLocal;",
"varying mediump vec2 vSize;",
"varying mediump float vKind;",
"varying mediump float vDepth;",
"float segmentDistance(vec2 p, vec2 a, vec2 b){",
" vec2 pa=p-a; vec2 ba=b-a;",
" float h=clamp(dot(pa,ba)/max(dot(ba,ba),0.0001),0.0,1.0);",
" return length(pa-ba*h);",
"}",
"float circleOutline(vec2 p, vec2 c, float r){",
" return abs(length(p-c)-r);",
"}",
"float humanContour(vec2 p){",
" float d=10.0;",
" // Head and neck",
" d=min(d,circleOutline(p,vec2(0.0,1.60),0.105));",
" d=min(d,segmentDistance(p,vec2(-0.045,1.49),vec2(-0.055,1.40)));",
" d=min(d,segmentDistance(p,vec2(0.045,1.49),vec2(0.055,1.40)));",
" // Shoulders and torso outline",
" d=min(d,segmentDistance(p,vec2(-0.055,1.40),vec2(-0.205,1.35)));",
" d=min(d,segmentDistance(p,vec2(-0.205,1.35),vec2(-0.145,1.13)));",
" d=min(d,segmentDistance(p,vec2(-0.145,1.13),vec2(-0.135,0.86)));",
" d=min(d,segmentDistance(p,vec2(-0.135,0.86),vec2(-0.155,0.72)));",
" d=min(d,segmentDistance(p,vec2(0.055,1.40),vec2(0.205,1.35)));",
" d=min(d,segmentDistance(p,vec2(0.205,1.35),vec2(0.145,1.13)));",
" d=min(d,segmentDistance(p,vec2(0.145,1.13),vec2(0.135,0.86)));",
" d=min(d,segmentDistance(p,vec2(0.135,0.86),vec2(0.155,0.72)));",
" // Arms, elbows and hands",
" d=min(d,segmentDistance(p,vec2(-0.205,1.35),vec2(-0.285,1.12)));",
" d=min(d,segmentDistance(p,vec2(-0.285,1.12),vec2(-0.255,0.91)));",
" d=min(d,segmentDistance(p,vec2(-0.255,0.91),vec2(-0.205,0.82)));",
" d=min(d,segmentDistance(p,vec2(-0.125,1.31),vec2(-0.195,1.10)));",
" d=min(d,segmentDistance(p,vec2(-0.195,1.10),vec2(-0.165,0.88)));",
" d=min(d,segmentDistance(p,vec2(0.205,1.35),vec2(0.285,1.12)));",
" d=min(d,segmentDistance(p,vec2(0.285,1.12),vec2(0.255,0.91)));",
" d=min(d,segmentDistance(p,vec2(0.255,0.91),vec2(0.205,0.82)));",
" d=min(d,segmentDistance(p,vec2(0.125,1.31),vec2(0.195,1.10)));",
" d=min(d,segmentDistance(p,vec2(0.195,1.10),vec2(0.165,0.88)));",
" // Waist and hips",
" d=min(d,segmentDistance(p,vec2(-0.135,0.86),vec2(0.135,0.86)));",
" d=min(d,segmentDistance(p,vec2(-0.155,0.72),vec2(0.155,0.72)));",
" // Legs and feet",
" d=min(d,segmentDistance(p,vec2(-0.155,0.72),vec2(-0.175,0.12)));",
" d=min(d,segmentDistance(p,vec2(-0.175,0.12),vec2(-0.045,0.12)));",
" d=min(d,segmentDistance(p,vec2(-0.045,0.12),vec2(-0.005,0.69)));",
" d=min(d,segmentDistance(p,vec2(0.155,0.72),vec2(0.175,0.12)));",
" d=min(d,segmentDistance(p,vec2(0.175,0.12),vec2(0.045,0.12)));",
" d=min(d,segmentDistance(p,vec2(0.045,0.12),vec2(0.005,0.69)));",
" // A few internal traces: collar, chest and knee marks",
" d=min(d,segmentDistance(p,vec2(-0.075,1.29),vec2(0.075,1.29)));",
" d=min(d,segmentDistance(p,vec2(-0.105,1.02),vec2(0.105,1.02)));",
" d=min(d,segmentDistance(p,vec2(-0.11,0.43),vec2(-0.055,0.43)));",
" d=min(d,segmentDistance(p,vec2(0.055,0.43),vec2(0.11,0.43)));",
" return d;",
"}",
"void main(){",
" float code=texture2D(uRain,vUV).g;",
" float edge=min(min(vLocal.x,1.0-vLocal.x)*vSize.x,min(vLocal.y,1.0-vLocal.y)*vSize.y);",
" float line=1.0-smoothstep(0.003,0.014,edge);",
" float light=1.0/(1.0+max(vDepth,0.0)*0.065);",
" float brightness=0.0;",
" if(vKind<0.5){",
"   brightness=max(code*0.68,line*0.25);",
" }else if(vKind<1.5){",
"   brightness=max(code*0.93,line*0.67);",
" }else if(vKind<2.5){",
"   brightness=max(code*0.86,line*0.92);",
" }else if(vKind<3.5){",
"   float rows=step(0.83,fract(vLocal.y*7.0))*step(0.08,vLocal.x)*step(vLocal.x,0.92);",
"   brightness=max(max(code*0.86,line*0.96),rows*0.55);",
" }else if(vKind<4.5){",
"   float rows=step(0.78,fract(vLocal.y*4.0))*step(0.2,vLocal.x)*step(vLocal.x,0.8);",
"   brightness=max(line*0.95,rows*0.85);",
"   light=1.0;",
" }else{",
"   vec2 p=vec2((vLocal.x-0.5)*vSize.x,vLocal.y*vSize.y);",
"   float d=humanContour(p);",
"   if(d>0.035) discard;",
"   float core=1.0-smoothstep(0.0035,0.009,d);",
"   float aura=1.0-smoothstep(0.009,0.032,d);",
"   float pulse=0.84+0.10*sin(uTime*3.1)+0.06*sin(uTime*11.7);",
"   float scan=step(0.94,fract(vLocal.y*34.0-uTime*0.72));",
"   brightness=max(core*0.98,aura*0.24);",
"   brightness=max(brightness,scan*aura*0.32);",
"   brightness*=pulse;",
"   light=1.0;",
" }",
" gl_FragColor=vec4(0.0,brightness*light,brightness*light*0.18,1.0);",
"}"
].join("\n");


function shader(gl,type,src){
  const sh=gl.createShader(type);
  gl.shaderSource(sh,src); gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
  return sh;
}
function program(gl){
  const p=gl.createProgram();
  gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,VS));
  gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,FS));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  return p;
}
function distance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
function face(out,a,b,c,d,kind,uvOrigin=null){
  const w=distance(a,b), h=distance(a,d);
  if(w<0.0001||h<0.0001)return;
  const corners=[a,b,c,d], coords=[[0,0],[1,0],[1,1],[0,1]];
  const origin=uvOrigin||[0,0];
  for(const i of [0,1,2,0,2,3]){
    const q=coords[i], v=corners[i];
    out.push(...v,origin[0]+q[0]*w/2.5,origin[1]+q[1]*h/2.5,...q,w,h,kind);
  }
}
function boxFaces(out,b){
  const x=b.minX,X=b.maxX,y=b.minY,Y=b.maxY,z=b.z0,Z=b.z1;
  const a=[x,y,z],c=[X,Y,z],bb=[X,y,z],d=[x,Y,z];
  const A=[x,y,Z],B=[X,y,Z],C=[X,Y,Z],D=[x,Y,Z];
  face(out,a,bb,B,A,2); face(out,bb,c,C,B,2);
  face(out,c,d,D,C,2); face(out,d,a,A,D,b.kind==="screen"?3:2);
  face(out,A,B,C,D,2); face(out,a,d,c,bb,2);
}
export function buildScene(map,furniture){
  const out=[], H=ROOM_HEIGHT;
  const free=(x,y)=>map[y]?.[x]===".";
  for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
    if(!free(x,y))continue;
    const a=[x,y,0],b=[x+1,y,0],c=[x+1,y+1,0],d=[x,y+1,0];
    const A=[x,y,H],B=[x+1,y,H],C=[x+1,y+1,H],D=[x,y+1,H];
    face(out,a,b,c,d,0,[x/2.5,y/2.5]);
    face(out,A,B,C,D,0,[x/2.5,y/2.5]);
    if(!free(x,y-1))face(out,a,b,B,A,1,[x/2.5,0]);
    if(!free(x+1,y))face(out,b,c,C,B,1,[y/2.5,0]);
    if(!free(x,y+1))face(out,c,d,D,C,1,[x/2.5,0]);
    if(!free(x-1,y))face(out,d,a,A,D,1,[y/2.5,0]);
  }
  furniture.forEach(b=>boxFaces(out,b));
  return new Float32Array(out);
}

export class MatrixRenderer{
  constructor(canvas,map){
    this.canvas=canvas; this.map=map;
    const gl=canvas.getContext("webgl",{alpha:false,antialias:false,preserveDrawingBuffer:false});
    if(!gl)throw Error("Для игры требуется WebGL.");
    this.gl=gl; this.p=program(gl); gl.useProgram(this.p);
    this.attributes=["aPos","aUV","aLocal","aSize","aKind"].map(n=>gl.getAttribLocation(this.p,n));
    this.uniforms=Object.fromEntries(["uEye","uDir","uPitch","uProjection","uRain","uTime"].map(n=>[n,gl.getUniformLocation(this.p,n)]));
    this.sceneBuffer=gl.createBuffer(); this.noteBuffer=gl.createBuffer(); this.sceneCount=0;
    this.texture=document.createElement("canvas"); this.texture.width=T; this.texture.height=T;
    this.texCtx=this.texture.getContext("2d"); this.tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.texture);
    gl.uniform1i(this.uniforms.uRain,0);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
    gl.clearColor(0,0,0,1); this.lastTick=-1;
    this.resize();
  }
  resize(){
    const w=Math.max(1,window.innerWidth), h=Math.max(1,window.innerHeight);
    const scale=Math.min(window.devicePixelRatio||1,1.25,1920/w,1080/h);
    this.canvas.width=Math.round(w*scale); this.canvas.height=Math.round(h*scale);
    this.gl.viewport(0,0,this.canvas.width,this.canvas.height);
  }
  rain(time){
    const tick=Math.floor(time*24);
    if(tick===this.lastTick)return;
    this.lastTick=tick;
    const ctx=this.texCtx;
    ctx.fillStyle="#000"; ctx.fillRect(0,0,T,T);
    ctx.font="11px monospace"; ctx.textBaseline="top";
    for(let i=0;i<64;i++){
      const x=i*8, speed=24+(i*19%65);
      const head=T+90-((time*speed+i*113)%(T+180));
      const len=18+i%12;
      for(let j=0;j<len;j++){
        const y=head-j*11;
        if(y< -11||y>T)continue;
        const g= j===0?255:Math.max(34,213-j*7);
        const glyph=GLYPHS[(i*17+j*13+Math.floor(time*3))%GLYPHS.length];
        ctx.fillStyle="rgb(0,"+g+",0)";ctx.fillText(glyph,x,y);
      }
    }
    const gl=this.gl;
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,this.texture);
  }
  bind(buffer){
    const gl=this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const sizes=[3,2,2,2,1], offsets=[0,3,5,7,9];
    this.attributes.forEach((loc,i)=>{
      if(loc<0)return;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,sizes[i],gl.FLOAT,false,40,offsets[i]*4);
    });
  }
  render(player,notes,furniture,time,nearbyNote){
    const gl=this.gl;
    this.rain(time);
    if(!this.sceneCount){
      const scene=buildScene(this.map,furniture);
      gl.bindBuffer(gl.ARRAY_BUFFER,this.sceneBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,scene,gl.STATIC_DRAW);
      this.sceneCount=scene.length/10;
    }
    const dx=Math.cos(player.angle),dy=Math.sin(player.angle);
    const aspect=this.canvas.width/this.canvas.height;
    const fy=1/Math.tan(65*Math.PI/360);
    gl.uniform3f(this.uniforms.uEye,player.x,player.y,EYE_HEIGHT);
    gl.uniform2f(this.uniforms.uDir,dx,dy);
    gl.uniform1f(this.uniforms.uPitch,player.pitch||0);
    gl.uniform1f(this.uniforms.uTime,time);
    gl.uniform2f(this.uniforms.uProjection,fy/aspect,fy);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    this.bind(this.sceneBuffer);
    gl.drawArrays(gl.TRIANGLES,0,this.sceneCount);
    const out=[];
    for(const n of notes){
      if(n.visual==="echo" || n.id==="node-log-01"){
        const w=nearbyNote?.id===n.id?0.78:0.72;
        const h=1.84;
        const z=0.12+Math.sin(time*1.35)*0.022;
        const sx=-dy*w/2, sy=dx*w/2;
        face(out,[n.x-sx,n.y-sy,z],[n.x+sx,n.y+sy,z],[n.x+sx,n.y+sy,z+h],[n.x-sx,n.y-sy,z+h],5);
      }else{
        const w=nearbyNote?.id===n.id?0.21:0.18, h=w*1.35, z=1.23;
        const sx=-dy*w/2, sy=dx*w/2;
        face(out,[n.x-sx,n.y-sy,z],[n.x+sx,n.y+sy,z],[n.x+sx,n.y+sy,z+h],[n.x-sx,n.y-sy,z+h],4);
      }
    }
    if(out.length){
      this.bind(this.noteBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,out.length/10);
    }
  }
}
