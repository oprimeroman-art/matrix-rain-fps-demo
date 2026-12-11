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
"attribute vec3 aNormal;",
"uniform vec3 uEye;",
"uniform vec2 uDir;",
"uniform float uPitch;",
"uniform vec2 uProjection;",
"uniform mediump float uTime;",
"varying mediump vec2 vUV;",
"varying mediump vec2 vLocal;",
"varying mediump vec2 vSize;",
"varying mediump float vKind;",
"varying mediump float vDepth;",
"varying mediump vec3 vNormal;",
"varying mediump vec3 vViewDir;",
"void main(){",
" vec3 worldPos=aPos;",
" if(aKind>=5.0){",
"   worldPos.z+=sin(uTime*1.15)*0.016;",
"   worldPos.x+=sin(uTime*0.73)*0.005;",
" }",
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
"uniform mediump float uTime;",
"uniform float uEchoActive;",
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
" }else if(vKind<5.5){",
"   vec3 N=normalize(vNormal);",
"   vec3 V=normalize(vViewDir);",
"   float diffuse=0.20+0.55*max(dot(N,normalize(vec3(-0.35,-0.5,0.78))),0.0);",
"   float rim=pow(1.0-max(dot(N,V),0.0),2.15);",
"   float rain=texture2D(uRain,vUV*vec2(1.35,1.65)+vec2(0.0,uTime*0.018)).g;",
"   float glyph=smoothstep(0.24,0.78,rain);",
"   float gridU=1.0-smoothstep(0.0,0.035,abs(fract(vUV.x*18.0)-0.5));",
"   float gridV=1.0-smoothstep(0.0,0.035,abs(fract(vUV.y*24.0)-0.5));",
"   float grid=max(gridU,gridV);",
"   vec3 base=vec3(0.0,0.012,0.002)*(0.65+diffuse);",
"   vec3 glow=vec3(0.0,0.145,0.016)*(rim*1.25+glyph*0.52+grid*0.12);",
"   float scan=step(0.94,fract(vUV.y*31.0-uTime*0.52));",
"   glow+=vec3(0.0,0.055,0.006)*scan;",
"   float alpha=clamp(0.56+rim*0.22+glyph*0.10,0.56,0.86);",
"   gl_FragColor=vec4((base+glow)*light,alpha);",
"   return;",
" }else{",
"   float pulse=0.78+0.15*sin(uTime*2.7)+0.07*sin(uTime*8.1+vUV.y*12.0);",
"   float active=0.82+uEchoActive*0.28;",
"   float flicker=0.93+0.07*sin(uTime*13.0+vUV.y*19.0);",
"   float energy=pulse*active*flicker;",
"   gl_FragColor=vec4(0.0,0.42*energy,0.025*energy,0.98);",
"   return;",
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
    out.push(...v,origin[0]+q[0]*w/2.5,origin[1]+q[1]*h/2.5,...q,w,h,kind,...normal);
  }
}
function meshVertex(out,p,uv,normal,kind){
  out.push(p[0],p[1],p[2],uv[0],uv[1],uv[0],uv[1],1,1,kind,normal[0],normal[1],normal[2]);
}
function meshTriangle(out,a,b,c,na,nb,nc,ua,ub,uc,kind){
  meshVertex(out,a,ua,na,kind);meshVertex(out,b,ub,nb,kind);meshVertex(out,c,uc,nc,kind);
}
function echoPoint(note,right,forward,p){
  return [note.x+right[0]*p[0]+forward[0]*p[1],note.y+right[1]*p[0]+forward[1]*p[1],p[2]];
}
function echoNormal(right,forward,n){
  return normalize3([right[0]*n[0]+forward[0]*n[1],right[1]*n[0]+forward[1]*n[1],n[2]]);
}
function addEchoSphere(out,note,right,forward,center,radii,kind=5,segments=16,rings=10){
  const point=(v,u)=>{
    const theta=v*Math.PI,phi=u*Math.PI*2;
    const sn=Math.sin(theta);
    const local=[radii[0]*sn*Math.cos(phi),radii[1]*sn*Math.sin(phi),radii[2]*Math.cos(theta)];
    const normal=normalize3([sn*Math.cos(phi)/radii[0],sn*Math.sin(phi)/radii[1],Math.cos(theta)/radii[2]]);
    return {p:echoPoint(note,right,forward,[center[0]+local[0],center[1]+local[1],center[2]+local[2]]),n:echoNormal(right,forward,normal),uv:[u,1-v]};
  };
  for(let y=0;y<rings;y++)for(let x=0;x<segments;x++){
    const u0=x/segments,u1=(x+1)/segments,v0=y/rings,v1=(y+1)/rings;
    const a=point(v0,u0),b=point(v0,u1),c=point(v1,u1),d=point(v1,u0);
    meshTriangle(out,a.p,b.p,c.p,a.n,b.n,c.n,a.uv,b.uv,c.uv,kind);
    meshTriangle(out,a.p,c.p,d.p,a.n,c.n,d.n,a.uv,c.uv,d.uv,kind);
  }
}
function addEchoTube(out,note,right,forward,start,end,r0,r1,kind=5,sides=9){
  const A=echoPoint(note,right,forward,start),B=echoPoint(note,right,forward,end);
  const axis=normalize3(sub3(B,A));
  const reference=Math.abs(axis[2])<0.92?[0,0,1]:[0,1,0];
  const u=normalize3(cross3(axis,reference)),v=normalize3(cross3(axis,u));
  const rings=[];
  for(let j=0;j<=sides;j++){
    const angle=j/sides*Math.PI*2, radial=normalize3([u[0]*Math.cos(angle)+v[0]*Math.sin(angle),u[1]*Math.cos(angle)+v[1]*Math.sin(angle),u[2]*Math.cos(angle)+v[2]*Math.sin(angle)]);
    const row=[];
    for(let i=0;i<=1;i++){
      const t=i, radius=r0+(r1-r0)*t;
      row.push({p:[A[0]+(B[0]-A[0])*t+radial[0]*radius,A[1]+(B[1]-A[1])*t+radial[1]*radius,A[2]+(B[2]-A[2])*t+radial[2]*radius],n:radial,uv:[j/sides,t]});
    }
    rings.push(row);
  }
  for(let j=0;j<sides;j++){
    const a=rings[j][0],b=rings[j+1][0],c=rings[j+1][1],d=rings[j][1];
    const A1=rings[j][1],B1=rings[j+1][1];
    meshTriangle(out,a.p,b.p,B1.p,a.n,b.n,B1.n,a.uv,b.uv,B1.uv,kind);
    meshTriangle(out,a.p,B1.p,A1.p,a.n,B1.n,A1.n,a.uv,B1.uv,A1.uv,kind);
  }
}
function buildEchoMesh(note,player){
  const out=[];
  const forward=normalize3([player.x-note.x,player.y-note.y,0]);
  const right=[-forward[1],forward[0],0];
  const shell=(c,r)=>addEchoSphere(out,note,right,forward,c,r,5,18,12);
  const limb=(a,b,r0,r1)=>addEchoTube(out,note,right,forward,a,b,r0,r1,5,10);
  const line=(a,b,r=0.008)=>addEchoTube(out,note,right,forward,a,b,r,r,6,7);

  // A dark glass-like body assembled from real intersecting volumes.
  shell([0,0,1.665],[0.12,0.115,0.145]);
  limb([0,0,1.48],[0,0,1.535],0.067,0.07);
  shell([0,0,1.17],[0.215,0.14,0.255]);
  shell([0,-0.005,0.965],[0.158,0.12,0.17]);
  shell([0,0,0.785],[0.195,0.14,0.135]);

  for(const side of [-1,1]){
    shell([side*0.215,0,1.345],[0.095,0.105,0.105]);
    limb([side*0.22,0,1.34],[side*0.315,-0.015,1.085],0.074,0.054);
    shell([side*0.315,-0.015,1.085],[0.06,0.065,0.065]);
    limb([side*0.315,-0.015,1.085],[side*0.275,0.035,0.835],0.054,0.036);
    shell([side*0.275,0.045,0.785],[0.052,0.06,0.075]);

    limb([side*0.105,0,0.735],[side*0.125,0,0.425],0.086,0.065);
    shell([side*0.125,0,0.425],[0.068,0.075,0.075]);
    limb([side*0.125,0,0.425],[side*0.13,-0.005,0.135],0.061,0.041);
    shell([side*0.13,0.065,0.075],[0.068,0.145,0.058]);

    // Bright conduits run through the limbs, not around a flat silhouette.
    line([side*0.245,0.075,1.28],[side*0.305,0.055,1.095],0.007);
    line([side*0.30,0.075,1.03],[side*0.275,0.082,0.85],0.006);
    line([side*0.115,0.082,0.68],[side*0.125,0.078,0.45],0.007);
    line([side*0.125,0.078,0.39],[side*0.13,0.058,0.16],0.006);
  }

  // The face remains deliberately blank; only a thin signal slit is visible.
  line([-0.072,0.104,1.68],[0.072,0.104,1.68],0.0065);
  line([-0.19,0.095,1.36],[0.19,0.095,1.36],0.008);
  line([-0.135,0.132,1.205],[0.135,0.132,1.205],0.008);
  line([0,0.138,1.32],[0,0.132,0.86],0.006);
  line([-0.12,0.115,0.985],[0.12,0.115,0.985],0.007);
  line([-0.15,0.115,0.81],[0.15,0.115,0.81],0.007);

  for(let i=0;i<5;i++){
    const z=1.27-i*0.055;
    const x=(i%2===0?-1:1)*(0.055+(i%3)*0.018);
    line([x,0.137,z],[x+0.028,0.137,z],0.0038);
  }
  return new Float32Array(out);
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
    this.attributes=["aPos","aUV","aLocal","aSize","aKind","aNormal"].map(n=>gl.getAttribLocation(this.p,n));
    this.uniforms=Object.fromEntries(["uEye","uDir","uPitch","uProjection","uRain","uTime","uEchoActive"].map(n=>[n,gl.getUniformLocation(this.p,n)]));
    this.sceneBuffer=gl.createBuffer(); this.noteBuffer=gl.createBuffer(); this.echoBuffer=gl.createBuffer(); this.sceneCount=0; this.echoCount=0; this.echoId=null;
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
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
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
    const sizes=[3,2,2,2,1,3], offsets=[0,3,5,7,9,10];
    this.attributes.forEach((loc,i)=>{
      if(loc<0)return;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,sizes[i],gl.FLOAT,false,52,offsets[i]*4);
    });
  }
  render(player,notes,furniture,time,nearbyNote){
    const gl=this.gl;
    this.rain(time);
    if(!this.sceneCount){
      const scene=buildScene(this.map,furniture);
      gl.bindBuffer(gl.ARRAY_BUFFER,this.sceneBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,scene,gl.STATIC_DRAW);
      this.sceneCount=scene.length/13;
    }
    if(!this.echoCount){
      const echo=notes.find(n=>n.visual==="echo"||n.id==="node-log-01");
      if(echo){
        const model=buildEchoMesh(echo,player);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.echoBuffer);
        gl.bufferData(gl.ARRAY_BUFFER,model,gl.STATIC_DRAW);
        this.echoCount=model.length/13;
        this.echoId=echo.id;
      }
    }
    const dx=Math.cos(player.angle),dy=Math.sin(player.angle);
    const aspect=this.canvas.width/this.canvas.height;
    const fy=1/Math.tan(65*Math.PI/360);
    gl.uniform3f(this.uniforms.uEye,player.x,player.y,EYE_HEIGHT);
    gl.uniform2f(this.uniforms.uDir,dx,dy);
    gl.uniform1f(this.uniforms.uPitch,player.pitch||0);
    gl.uniform1f(this.uniforms.uTime,time);
    gl.uniform1f(this.uniforms.uEchoActive,nearbyNote?.id===this.echoId?1:0);
    gl.uniform2f(this.uniforms.uProjection,fy/aspect,fy);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    this.bind(this.sceneBuffer);
    gl.drawArrays(gl.TRIANGLES,0,this.sceneCount);

    const out=[];
    for(const n of notes){
      if(n.visual==="echo"||n.id==="node-log-01")continue;
      const w=nearbyNote?.id===n.id?0.21:0.18, h=w*1.35, z=1.23;
      const sx=-dy*w/2, sy=dx*w/2;
      face(out,[n.x-sx,n.y-sy,z],[n.x+sx,n.y+sy,z],[n.x+sx,n.y+sy,z+h],[n.x-sx,n.y-sy,z+h],4);
    }
    if(out.length){
      this.bind(this.noteBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,out.length/13);
    }
    if(this.echoCount){
      this.bind(this.echoBuffer);
      gl.drawArrays(gl.TRIANGLES,0,this.echoCount);
    }
  }}
