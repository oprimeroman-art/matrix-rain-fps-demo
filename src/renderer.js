import {ui,onLanguageChange} from './i18n.js?v=continuouswalls1';
import { ROOM_HEIGHT, EYE_HEIGHT } from "./world.js?v=continuouswalls1";
import { ECHO_VERTEX_COUNT, ECHO_INDEX_COUNT, ECHO_POSITION_SCALE, ECHO_UV_SCALE, ECHO_MESH_DATA } from "./echo-human.js";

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
"attribute vec3 aNormal;",
"uniform vec3 uEye;",
"uniform vec2 uDir;",
"uniform float uPitch;",
"uniform vec2 uProjection;",
"uniform mediump float uTime;",
"uniform vec3 uEchoOrigin;",
"uniform float uHeadTurn;",
"varying mediump vec2 vUV;",
"varying mediump vec2 vLocal;",
"varying mediump vec2 vSize;",
"varying mediump float vKind;",
"varying mediump float vDepth;",
"varying mediump vec3 vNormal;",
"varying mediump vec3 vViewDir;",
"void main(){",
" vec3 worldPos=aPos;",
" if(aKind>=4.5 && aKind<5.5){",
"   float upper=smoothstep(0.9,1.65,aPos.z);",
"   float turn=uHeadTurn*smoothstep(1.38,1.65,aPos.z);",
"   vec2 local=worldPos.xy-uEchoOrigin.xy;",
"   worldPos.xy=uEchoOrigin.xy+vec2(local.x*cos(turn)-local.y*sin(turn),local.x*sin(turn)+local.y*cos(turn));",
"   worldPos.z+=sin(uTime*1.15)*0.006*smoothstep(0.1,1.2,aPos.z);",
"   worldPos.x+=sin(uTime*0.73)*0.008*upper;",

" }",
" if(aKind>8.5 && aKind<9.5){worldPos.z=mod(worldPos.z-uTime*2.7+1000.0,2.8);}",
" vec3 p=worldPos-uEye;",
" float horizontal=dot(p.xy,uDir);",
" float cp=cos(uPitch);",
" float sp=sin(uPitch);",
" float d=horizontal*cp+p.z*sp;",
" float side=dot(p.xy,vec2(-uDir.y,uDir.x));",
" float up=-horizontal*sp+p.z*cp;",
" gl_Position=vec4(side*uProjection.x,up*uProjection.y,1.001*d-0.10005,d);",
" vUV=aUV; vLocal=aLocal; vSize=aSize; vKind=aKind; vDepth=d;",
" vNormal=aNormal; vViewDir=uEye-worldPos;",
"}"
].join("\n");
const FS = [
"precision mediump float;",
"uniform sampler2D uRain;",
"uniform sampler2D uLabels;",
"uniform mediump float uTime;",
"uniform float uEchoActive;",
"uniform float uEchoProgress;",
"varying mediump vec2 vUV;",
"varying mediump vec2 vLocal;",
"varying mediump vec2 vSize;",
"varying mediump float vKind;",
"varying mediump float vDepth;",
"varying mediump vec3 vNormal;",
"varying mediump vec3 vViewDir;",
"void main(){",
" float code=texture2D(uRain,vUV).g;",
" float edge=min(min(vLocal.x,1.0-vLocal.x)*vSize.x,min(vLocal.y,1.0-vLocal.y)*vSize.y);",
" float line=1.0-smoothstep(0.003,0.014,edge);",
" float light=1.0/(1.0+max(vDepth,0.0)*0.065);",
" float brightness=0.0;",
" if(vKind<0.5){",
"   brightness=vKind<0.2?max(code*0.18,line*0.17):code*0.14;",
" }else if(vKind<1.5){",
"   brightness=max(code*0.48,line*0.50);",
" }else if(vKind<2.5){",
"   brightness=max(code*0.16,line*0.86);",
" }else if(vKind<3.5){",
"   float rows=step(0.83,fract(vLocal.y*7.0))*step(0.08,vLocal.x)*step(vLocal.x,0.92);",
"   brightness=max(max(code*0.86,line*0.96),rows*0.55);",
" }else if(vKind<4.5){",
"   float rows=step(0.78,fract(vLocal.y*4.0))*step(0.2,vLocal.x)*step(vLocal.x,0.8);",
"   brightness=max(line*0.95,rows*0.85);",
"   light=1.0;",
" }else if(vKind<5.5){",
"   vec3 N=normalize(vNormal);",
"   vec3 V=normalize(vViewDir);",
"   float facing=max(dot(N,V),0.0);",
"   float rim=pow(1.0-facing,2.15);",
"   vec2 flowUV=vec2(vUV.x*2.45,vUV.y*1.45+uTime*0.045);",
"   float rain=texture2D(uRain,flowUV).g;",
"   float rainFine=texture2D(uRain,flowUV*vec2(1.65,1.12)+vec2(0.17,uTime*0.021)).g;",
"   float glyph=smoothstep(0.025,0.34,rain);",
"   float glyphFine=smoothstep(0.055,0.48,rainFine);",
"   float scan=step(0.965,fract(vUV.y*46.0-uTime*0.34));",
"   float front=exp(-pow((vUV.x-0.75)/0.105,2.0));",
"   float back=exp(-pow((vUV.x-0.25)/0.065,2.0));",
"   float faceCode=front*smoothstep(0.89,0.97,vUV.y)*(1.0-smoothstep(0.97,1.0,vUV.y));",
"   float spineCode=back*smoothstep(0.38,0.86,vUV.y)*(1.0-smoothstep(0.86,1.0,vUV.y));",
"   float pulse=0.90+0.10*sin(uTime*2.2+vUV.y*8.0);",
"   float active=0.86+uEchoActive*0.24;",
"   float restored=0.58+uEchoProgress*0.22;",
"   vec3 body=vec3(0.0,0.035,0.0);",
"   vec3 data=vec3(0.0,0.64,0.0)*(glyph*0.94+glyphFine*0.32+scan*0.16+faceCode*0.22+spineCode*0.25)*restored;",
"   vec3 edge=vec3(0.0,0.60,0.0)*rim*(0.78+uEchoProgress*0.22);",
"   vec3 color=(body+data+edge)*pulse*active*light;",
"   float alpha=clamp(0.88+rim*0.08+glyph*0.03,0.88,0.98);",
"   gl_FragColor=vec4(0.0,1.0,0.0,clamp(color.g,0.0,1.0)*alpha);",
"   return;",
" }else if(vKind<6.5){",
"   float pulse=0.78+0.15*sin(uTime*2.7)+0.07*sin(uTime*8.1+vUV.y*12.0);",
"   float active=0.82+uEchoActive*0.28;",
"   float flicker=0.93+0.07*sin(uTime*13.0+vUV.y*19.0);",
"   float energy=pulse*active*flicker*max(line,code*.62);",
"   gl_FragColor=vec4(0.0,1.0,0.0,clamp(0.42*energy,0.0,1.0));",
"   return;",
" }else if(vKind<7.5){",
"   float pulse=0.88+0.12*sin(uTime*1.6+vUV.y*5.0);",
"   float edgeGlow=0.82+0.18*step(0.82,fract(vUV.y*9.0));",
"   float energy=pulse*edgeGlow;",
"   gl_FragColor=vec4(0.0,1.0,0.0,clamp(0.76*energy,0.0,1.0));",
"   return;",
" }else if(vKind<8.5){",
"   float scan=step(0.82,fract(vLocal.y*46.0));",
"   float rows=step(0.78,fract(vLocal.y*8.0))*step(0.08,vLocal.x)*step(vLocal.x,0.92);",
"   float cursor=step(0.94,fract(uTime*0.42+vLocal.y*0.03))*step(0.68,vLocal.x);",
"   float phosphor=0.12+0.035*sin(uTime*2.7+vLocal.y*17.0);",
"   float edge=1.0-smoothstep(0.015,0.08,min(min(vLocal.x,1.0-vLocal.x),min(vLocal.y,1.0-vLocal.y)));",
"   float energy=max(line*0.16,phosphor+rows*0.43+scan*0.08+cursor*0.22+edge*0.15);",
"   gl_FragColor=vec4(0.0,1.0,0.0,clamp(energy,0.0,1.0));return;",
" }else if(vKind>10.5){",
"   float slot=floor(vKind-11.0+0.5);",
"   float ink=texture2D(uLabels,vec2(vLocal.x,(1.0-vLocal.y)/16.0+slot/16.0)).g;",
"   gl_FragColor=vec4(0.0,1.0,0.0,clamp(ink,0.0,1.0));return;",
" }else if(vKind>9.5){",
"   gl_FragColor=vec4(0.0,1.0,0.0,clamp(line*0.18,0.0,1.0));return;",
" }else{",
"   float pulse=0.90+0.10*sin(uTime*2.0+vUV.y*7.0);",
"   float edgeGlow=0.75+0.25*step(0.88,fract(vUV.y*6.0));",
"   float energy=pulse*edgeGlow;",
"   gl_FragColor=vec4(0.0,1.0,0.0,clamp(0.52*energy,0.0,1.0));",
"   return;",
" }",
" gl_FragColor=vec4(0.0,1.0,0.0,clamp(brightness*light,0.0,1.0));",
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
function sub3(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function cross3(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function normalize3(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
function face(out,a,b,c,d,kind,uvOrigin=null){
  const w=distance(a,b), h=distance(a,d);
  if(w<0.0001||h<0.0001)return;
  const normal=normalize3(cross3(sub3(b,a),sub3(d,a)));
  const corners=[a,b,c,d], coords=[[0,0],[1,0],[1,1],[0,1]];
  const origin=uvOrigin||[0,0];
  for(const i of [0,1,2,0,2,3]){
    const q=coords[i], v=corners[i];
    out.push(...v,origin[0]+q[0]*w/2.5,origin[1]+q[1]*(kind===1?1:h/2.5),...q,w,h,kind,...normal);
  }
}
let echoSource=null;
function decodeEchoSource(){
  if(echoSource)return echoSource;
  const binary=atob(ECHO_MESH_DATA);
  const bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const packed=new Int16Array(bytes.buffer,0,ECHO_VERTEX_COUNT*8);
  const indices=new Uint16Array(bytes.buffer,ECHO_VERTEX_COUNT*16,ECHO_INDEX_COUNT);
  echoSource={packed,indices};
  return echoSource;
}
function buildEchoMesh(note,player){
  const source=decodeEchoSource(), src=source.packed;
  const out=new Float32Array(ECHO_VERTEX_COUNT*13);
  const facing=note.facing ? [note.facing[0],note.facing[1],0] : [player.x-note.x,player.y-note.y,0];
  if(Math.hypot(facing[0],facing[1])<0.001)facing[0]=1;
  const forward=normalize3(facing);
  const right=[-forward[1],forward[0],0];
  for(let i=0;i<ECHO_VERTEX_COUNT;i++){
    const a=i*8,o=i*13;
    const x=src[a]/ECHO_POSITION_SCALE;
    const y=src[a+1]/ECHO_POSITION_SCALE;
    const z=src[a+2]/ECHO_POSITION_SCALE;
    const nx=src[a+3]/32767,ny=src[a+4]/32767,nz=src[a+5]/32767;
    out[o]=note.x+right[0]*x+forward[0]*y;
    out[o+1]=note.y+right[1]*x+forward[1]*y;
    out[o+2]=z;
    const u=src[a+6]/ECHO_UV_SCALE,v=src[a+7]/ECHO_UV_SCALE;
    out[o+3]=u;out[o+4]=v;
    out[o+5]=u;out[o+6]=v;
    out[o+7]=1;out[o+8]=1;out[o+9]=5;
    out[o+10]=right[0]*nx+forward[0]*ny;
    out[o+11]=right[1]*nx+forward[1]*ny;
    out[o+12]=nz;
  }
  return {vertices:out,indices:source.indices};
}
function boxFaces(out,b){
  if(b.visible===false)return;
  const k=b.kind==="screen"?3:b.kind==="crt-screen"?8:2;
  if(b.shape==="cylinder"){
    const n=b.sides||12,r=b.width/2;
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2;
      const p=[b.x+Math.cos(a)*r,b.y+Math.sin(a)*r,b.z0],q=[b.x+Math.cos(c)*r,b.y+Math.sin(c)*r,b.z0];
      face(out,p,q,[q[0],q[1],b.z1],[p[0],p[1],b.z1],k);
      face(out,[b.x,b.y,b.z1],[p[0],p[1],b.z1],[q[0],q[1],b.z1],[b.x,b.y,b.z1],k);
    }return;
  }
  if(b.shape==="beam"){
    const [a,c]=b.ends,d=normalize3(sub3(c,a));
    const u=normalize3(cross3(d,Math.abs(d[2])>.9?[1,0,0]:[0,0,1]));
    const v=cross3(d,u),r=b.radius;
    const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>p.map((t,i)=>t+(u[i]*x+v[i]*y)*r));
    const A=ring(a),B=ring(c);
    for(let i=0;i<4;i++){const j=(i+1)%4;face(out,A[i],A[j],B[j],B[i],k);}
    face(out,...A,k);face(out,...B,k);return;
  }
  const x=b.minX,X=b.maxX,y=b.minY,Y=b.maxY,z=b.z0,Z=b.z1;
  const labelKinds={"label-life":11,"label-stay":12,"label-construction":13,"label-dialup":14,"label-lan":15,"label-route":16,"label-web":17,"label-guestbook":18,"label-404":19,"label-bbs":20,"label-back":21,"label-java":22,"label-flash":23,"label-internet":24,"label-1999":25,"label-connect":26};
  if(labelKinds[b.kind]){
    // A label is a plane oriented with its parent assembly, not an axis-aligned
    // north face of a rotated bounding box (which collapses west/east signs).
    const facing=b.facing||"north";
    if(facing==="west")face(out,[x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z],labelKinds[b.kind]);
    else if(facing==="east")face(out,[X,Y,z],[X,y,z],[X,y,Z],[X,Y,Z],labelKinds[b.kind]);
    else if(facing==="south")face(out,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z],labelKinds[b.kind]);
    else face(out,[X,y,z],[x,y,z],[x,y,Z],[X,y,Z],labelKinds[b.kind]);return;
  }
  const a=[x,y,z],c=[X,Y,z],bb=[X,y,z],d=[x,Y,z];
  const A=[x,y,Z],B=[X,y,Z],C=[X,Y,Z],D=[x,Y,Z];
  const kind=b.kind==="screen"?3:
    b.kind==="crt-screen"?8:
    b.kind==="portal-green"?6:
    b.kind==="portal-white"?7:
    b.kind==="weather"?9:
    b.kind==="blank-wall"?10:
    2;
  face(out,a,bb,B,A,kind); face(out,bb,c,C,B,kind);
  face(out,c,d,D,C,kind); face(out,d,a,A,D,kind);
  face(out,A,B,C,D,kind); face(out,a,d,c,bb,kind);
}
export function buildScene(map,furniture){
  const out=[], H=ROOM_HEIGHT;
  const tile=(x,y)=>map[y]?.[x]||"#";
  const free=(x,y)=>tile(x,y)==="."||tile(x,y)==="o";
  for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
    const cell=tile(x,y);
    if(cell!=="."&&cell!=="o")continue;
    const a=[x,y,0],b=[x+1,y,0],c=[x+1,y+1,0],d=[x,y+1,0];
    const A=[x,y,H],B=[x+1,y,H],C=[x+1,y+1,H],D=[x,y+1,H];
    face(out,a,b,c,d,0,[x/2.5,y/2.5]);
    // The childhood yard is an exposed slab: black void above and around it.
    if(cell==="o")continue;
    face(out,A,B,C,D,.25,[x/2.5,y/2.5]);
  }
  // Walls are continuous full-height surfaces. Tile boundaries belong to the
  // collision grid, not to the visible architecture. Only real corners are edged.
  const width=map.reduce((n,row)=>Math.max(n,row.length),0);
  for(let y=0;y<map.length;y++)for(const north of [true,false]){
    const boundary=x=>tile(x,y)==="."&&!free(x,y+(north?-1:1));
    for(let x=0;x<width;){
      if(!boundary(x)){x++;continue;}
      const start=x;while(x<width&&boundary(x))x++;
      const Y=y+(north?0:1);
      if(north)face(out,[start,Y,0],[x,Y,0],[x,Y,H],[start,Y,H],1,[start/2.5,0]);
      else face(out,[x,Y,0],[start,Y,0],[start,Y,H],[x,Y,H],1,[-x/2.5,0]);
    }
  }
  for(let x=0;x<width;x++)for(const east of [true,false]){
    const boundary=y=>tile(x,y)==="."&&!free(x+(east?1:-1),y);
    for(let y=0;y<map.length;){
      if(!boundary(y)){y++;continue;}
      const start=y;while(y<map.length&&boundary(y))y++;
      const X=x+(east?1:0);
      if(east)face(out,[X,start,0],[X,y,0],[X,y,H],[X,start,H],1,[start/2.5,0]);
      else face(out,[X,y,0],[X,start,0],[X,start,H],[X,y,H],1,[-y/2.5,0]);
    }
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
    this.attributes=["aPos","aUV","aLocal","aSize","aKind","aNormal"].map(n=>gl.getAttribLocation(this.p,n));
    this.uniforms=Object.fromEntries(["uEye","uDir","uPitch","uProjection","uRain","uTime","uEchoActive","uEchoProgress","uEchoOrigin","uHeadTurn"].map(n=>[n,gl.getUniformLocation(this.p,n)]));
    this.sceneBuffer=gl.createBuffer(); this.noteBuffer=gl.createBuffer(); this.echoBuffer=gl.createBuffer(); this.echoIndexBuffer=gl.createBuffer(); this.sceneCount=0; this.echoCount=0; this.echoIndexCount=0; this.echoId=null; this.echoPoseKey=null;
    this.texture=document.createElement("canvas"); this.texture.width=T; this.texture.height=T;
    this.texCtx=this.texture.getContext("2d"); this.tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.texture);
    gl.uniform1i(this.uniforms.uRain,0);
    this.refreshLabels();onLanguageChange(()=>this.refreshLabels());
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,1); this.lastTick=-1;
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();this.lost=true;});
    canvas.addEventListener("webglcontextrestored",()=>window.location.reload());
    this.resize();
  }
  refreshLabels(){
    const gl=this.gl;
    this.labels=document.createElement("canvas");this.labels.width=1024;this.labels.height=1024;
    const labels=this.labels.getContext("2d");labels.fillStyle="#000000";labels.fillRect(0,0,1024,1024);
    labels.font="bold 42px monospace";labels.textAlign="center";labels.textBaseline="middle";labels.fillStyle="rgba(0,255,0,0.9098)";
    const atlas=[ui("ui-040"),ui("ui-041"),"UNDER CONSTRUCTION","56K DIAL-UP","LOCAL NETWORK","ROUTE TABLE","PERSONAL HOME","GUESTBOOK","404 NOT FOUND","BBS / IRC","BACK","JAVA APPLET","FLASH PLAYER 6","OLD INTERNET","1999 // CONNECT","CONNECT"];
    atlas.forEach((label,i)=>{
      // Short names must fill their physical signs instead of becoming tiny,
      // squeezed words in the middle of a 1024-pixel atlas row.
      labels.save();labels.translate(512,i*64+32);
      labels.scale(Math.min(3.2,940/Math.max(1,labels.measureText(label).width)),1);
      labels.fillText(label,0,0);labels.restore();
    });
    this.labelTex=this.labelTex||gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.labelTex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.labels);
    gl.uniform1i(gl.getUniformLocation(this.p,"uLabels"),1);gl.activeTexture(gl.TEXTURE0);
  }
  rebuildScene(){
    this.sceneCount=0;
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
    ctx.fillStyle="#000000"; ctx.fillRect(0,0,T,T);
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
        ctx.fillStyle="rgba(0,255,0,"+(g/255)+")";ctx.fillText(glyph,x,y);
      }
    }
    const gl=this.gl;
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,this.texture);
  }
  bind(buffer){
    const gl=this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const sizes=[3,2,2,2,1,3], offsets=[0,3,5,7,9,10];
    this.attributes.forEach((loc,i)=>{
      if(loc<0)return;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,sizes[i],gl.FLOAT,false,52,offsets[i]*4);
    });
  }
  render(player,notes,furniture,time,nearbyNote,echoProgress=0){
    if(this.lost)return;
    const gl=this.gl;
    this.rain(time);
    if(!this.sceneCount){
      const scene=buildScene(this.map,furniture);
      gl.bindBuffer(gl.ARRAY_BUFFER,this.sceneBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,scene,gl.STATIC_DRAW);
      this.sceneCount=scene.length/13;
    }
    const echo=notes.find(n=>n.visible!==false&&(n.visual==="echo"||n.id==="node-log-01"));
    const echoPoseKey=echo?[echo.id,echo.x,echo.y,(echo.facing||[]).join(",")].join(":"):"";
    if(echoPoseKey!==this.echoPoseKey){this.echoCount=0;this.echoIndexCount=0;this.echoId=null;this.echoPoseKey=echoPoseKey;}
    if(!this.echoCount){
      if(echo){
        const model=buildEchoMesh(echo,player);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.echoBuffer);
        gl.bufferData(gl.ARRAY_BUFFER,model.vertices,gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.echoIndexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,model.indices,gl.STATIC_DRAW);
        this.echoCount=ECHO_VERTEX_COUNT;
        this.echoIndexCount=model.indices.length;
        this.echoId=echo.id;
      }
    }
    if(echo){
      const desired=Math.atan2(player.y-echo.y,player.x-echo.x),f=echo.facing||[1,0];
      const delta=Math.atan2(Math.sin(desired-Math.atan2(f[1],f[0])),Math.cos(desired-Math.atan2(f[1],f[0])));
      gl.uniform3f(this.uniforms.uEchoOrigin,echo.x,echo.y,0);
      gl.uniform1f(this.uniforms.uHeadTurn,Math.max(-.32,Math.min(.32,delta)));
    }
    const dx=Math.cos(player.angle),dy=Math.sin(player.angle);
    const aspect=this.canvas.width/this.canvas.height;
    const fy=1/Math.tan(65*Math.PI/360);
    gl.uniform3f(this.uniforms.uEye,player.x,player.y,EYE_HEIGHT);
    gl.uniform2f(this.uniforms.uDir,dx,dy);
    gl.uniform1f(this.uniforms.uPitch,player.pitch||0);
    gl.uniform1f(this.uniforms.uTime,time);
    gl.uniform1f(this.uniforms.uEchoActive,nearbyNote?.id===this.echoId?1:0);
    gl.uniform1f(this.uniforms.uEchoProgress,Math.max(0,Math.min(1,echoProgress)));
    gl.uniform2f(this.uniforms.uProjection,fy/aspect,fy);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    // Solid surfaces replace what is behind them: their green opacity is laid over black.
    // This keeps a single green pigment without making walls or furniture see-through.
    gl.blendFunc(gl.SRC_ALPHA,gl.ZERO);
    this.bind(this.sceneBuffer);
    gl.drawArrays(gl.TRIANGLES,0,this.sceneCount);

    const out=[];
    for(const n of notes){
      if(n.visual!=="wall-note"||n.visible===false)continue;
      const w=.26,h=.34,z=(n.z||1.48)-h/2;
      const sx=n.wall==="east"?0:w/2,sy=n.wall==="east"?w/2:0;
      face(out,[n.x-sx,n.y-sy,z],[n.x+sx,n.y+sy,z],[n.x+sx,n.y+sy,z+h],[n.x-sx,n.y-sy,z+h],4);
    }
    if(out.length){
      this.bind(this.noteBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,out.length/13);
    }
    if(this.echoCount){
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      this.bind(this.echoBuffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.echoIndexBuffer);
      gl.drawElements(gl.TRIANGLES,this.echoIndexCount,gl.UNSIGNED_SHORT,0);
    }
  }}

export { VS, FS, buildEchoMesh };
