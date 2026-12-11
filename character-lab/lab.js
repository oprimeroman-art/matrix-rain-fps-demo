import {
  ECHO_VERTEX_COUNT, ECHO_INDEX_COUNT, ECHO_POSITION_SCALE,
  ECHO_UV_SCALE, ECHO_MESH_DATA
} from "../src/echo-human.js?v=standing2";

const canvas=document.getElementById("model");
const gl=canvas.getContext("webgl",{antialias:true,alpha:false,preserveDrawingBuffer:false});
const loading=document.getElementById("loading");
if(!gl){loading.textContent="WEBGL НЕ ДОСТУПЕН В ЭТОМ БРАУЗЕРЕ";throw new Error("WebGL unavailable");}

const VS=[
"attribute vec3 aPosition;","attribute vec3 aNormal;","attribute vec2 aUv;",
"uniform mat4 uMvp;",
"varying mediump vec3 vNormal;","varying mediump vec3 vPosition;","varying mediump vec2 vUv;",
"void main(){"," vec4 world=vec4(aPosition,1.0);",
" gl_Position=uMvp*world;"," vNormal=aNormal;",
" vPosition=aPosition;"," vUv=aUv;","}"
].join("\n");
const FS=[
"precision mediump float;","uniform vec3 uCamera;","uniform float uTime;",
"uniform float uMode;","uniform float uWire;","uniform sampler2D uRain;",
"varying mediump vec3 vNormal;","varying mediump vec3 vPosition;","varying mediump vec2 vUv;",
"void main(){"," vec3 N=normalize(vNormal);"," vec3 V=normalize(uCamera-vPosition);",
" vec3 L=normalize(vec3(-0.45,0.72,0.86));"," float diffuse=max(dot(N,L),0.0);",
" float fill=max(dot(N,normalize(vec3(0.65,-0.25,0.4))),0.0)*0.32;",
" float rim=pow(1.0-max(dot(N,V),0.0),2.4);",
" if(uWire>0.5){gl_FragColor=vec4(0.0,0.9,0.24,0.88);return;}",
" if(uMode<0.5){","  vec3 base=vec3(0.055,0.065,0.060);",
"  vec3 lit=vec3(0.32,0.36,0.34)*(diffuse+fill);",
"  vec3 edge=vec3(0.0,0.23,0.14)*rim;",
"  gl_FragColor=vec4(base+lit+edge,1.0);",
" }else{","  vec2 uv=vec2(mix(vPosition.y,vPosition.x,abs(N.y))*1.65,vUv.y*.80+uTime*.045);",
"  float code=texture2D(uRain,uv).g;",
"  float fine=texture2D(uRain,uv*vec2(1.7,1.1)+vec2(.13,-uTime*.025)).g;",
"  float glyph=smoothstep(.045,.38,code);",
"  float detail=smoothstep(.08,.5,fine);",
"  vec3 base=vec3(.001,.006,.002);",
"  vec3 data=vec3(0.0,.65,.42)*(glyph*.9+detail*.32);",
"  vec3 edge=vec3(0.0,.57,.38)*rim;",
"  gl_FragColor=vec4(base+data+edge,1.0);",
" }","}"
].join("\n");

function compile(type,source){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}
const program=gl.createProgram();
gl.attachShader(program,compile(gl.VERTEX_SHADER,VS));
gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FS));
gl.linkProgram(program);
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
const loc={
  position:gl.getAttribLocation(program,"aPosition"),normal:gl.getAttribLocation(program,"aNormal"),
  uv:gl.getAttribLocation(program,"aUv"),mvp:gl.getUniformLocation(program,"uMvp"),
  camera:gl.getUniformLocation(program,"uCamera"),
  time:gl.getUniformLocation(program,"uTime"),mode:gl.getUniformLocation(program,"uMode"),
  wire:gl.getUniformLocation(program,"uWire"),rain:gl.getUniformLocation(program,"uRain")
};

const binary=atob(ECHO_MESH_DATA),bytes=new Uint8Array(binary.length);
for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
const packed=new Int16Array(bytes.buffer,0,ECHO_VERTEX_COUNT*8);
const indices=new Uint16Array(bytes.buffer,ECHO_VERTEX_COUNT*16,ECHO_INDEX_COUNT);
const vertices=new Float32Array(ECHO_VERTEX_COUNT*8);
const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
for(let i=0;i<ECHO_VERTEX_COUNT;i++){
  const a=i*8,o=i*8;
  vertices[o]=packed[a]/ECHO_POSITION_SCALE;
  vertices[o+1]=packed[a+1]/ECHO_POSITION_SCALE;
  vertices[o+2]=packed[a+2]/ECHO_POSITION_SCALE;
  vertices[o+3]=packed[a+3]/32767;
  vertices[o+4]=packed[a+4]/32767;
  vertices[o+5]=packed[a+5]/32767;
  vertices[o+6]=packed[a+6]/ECHO_UV_SCALE;
  vertices[o+7]=packed[a+7]/ECHO_UV_SCALE;
  for(let k=0;k<3;k++){min[k]=Math.min(min[k],vertices[o+k]);max[k]=Math.max(max[k],vertices[o+k]);}
}
const vertexBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
const indexBuffer=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);

const edgeSet=new Set(),edgeList=[];
for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2];
  for(const pair of [[a,b],[b,c],[c,a]]){
    const lo=Math.min(pair[0],pair[1]),hi=Math.max(pair[0],pair[1]),key=lo*65536+hi;
    if(!edgeSet.has(key)){edgeSet.add(key);edgeList.push(lo,hi);}
  }
}
const edges=new Uint16Array(edgeList),edgeBuffer=gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,edgeBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,edges,gl.STATIC_DRAW);

const textureCanvas=document.createElement("canvas");textureCanvas.width=512;textureCanvas.height=512;
const tx=textureCanvas.getContext("2d");
const rainTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rainTexture);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,textureCanvas);
gl.uniform1i(loc.rain,0);
function paintRain(t){
  tx.fillStyle="#000";tx.fillRect(0,0,512,512);tx.font="12px monospace";tx.textBaseline="top";
  const chars="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=<>[]{}";
  for(let col=0;col<64;col++){
    const x=col*8,speed=22+(col*17%58),head=512-((t*speed+col*83)%610);
    for(let j=0;j<24;j++){
      const y=head-j*12;if(y<-12||y>512)continue;
      const green=j===0?245:Math.max(28,185-j*6);
      tx.fillStyle="rgba(0,"+green+","+Math.floor(green*.06)+","+Math.max(.15,1-j/26)+")";
      tx.fillText(chars[(col*13+j*7+Math.floor(t*2))%chars.length],x,y);
    }
  }
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rainTexture);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,textureCanvas);
}
function normalize(v){const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function lookAt(eye,center,up){
  const z=normalize([eye[0]-center[0],eye[1]-center[1],eye[2]-center[2]]);
  const x=normalize(cross(up,z)),y=cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
}
function ortho(l,r,b,t,n,f){
  return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);
}
function multiply(a,b){
  const o=new Float32Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++)
    o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
  return o;
}
const views=[{yaw:0,pitch:0},{yaw:Math.PI/2,pitch:0},{yaw:Math.PI,pitch:0}];
let zoom=1,mode=1,wire=false,activePointer=null,lastX=0,lastY=0,activeView=0;
function resize(){
  const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);
  const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  gl.viewport(0,0,w,h);
}
function bindAttributes(){
  gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
  gl.enableVertexAttribArray(loc.position);gl.vertexAttribPointer(loc.position,3,gl.FLOAT,false,32,0);
  gl.enableVertexAttribArray(loc.normal);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,32,12);
  gl.enableVertexAttribArray(loc.uv);gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,32,24);
}
function render(now){
  const time=now*.001;resize();paintRain(time);
  const W=canvas.width,H=canvas.height,cell=W/3;
  gl.enable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
  gl.useProgram(program);bindAttributes();gl.uniform1f(loc.time,time);gl.uniform1f(loc.mode,mode);gl.uniform1f(loc.wire,0);
  for(let i=0;i<3;i++){
    const x=Math.floor(i*cell),right=Math.floor((i+1)*cell),width=right-x;
    gl.viewport(x,0,width,H);gl.scissor(x,0,width,H);
    gl.clearColor(.006,.018,.010,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const v=views[i],distance=3.4,cp=Math.cos(v.pitch),sp=Math.sin(v.pitch);
    const eye=[Math.sin(v.yaw)*cp*distance,Math.cos(v.yaw)*cp*distance,.88+sp*distance],center=[0,0,.88];
    const view=lookAt(eye,center,[0,0,1]),aspect=width/H,halfH=Math.max(1.02,.76/aspect)/zoom;
    const proj=ortho(-halfH*aspect,halfH*aspect,-halfH,halfH,.1,10),mvp=multiply(proj,view);
    gl.uniformMatrix4fv(loc.mvp,false,mvp);
    gl.uniform3f(loc.camera,eye[0],eye[1],eye[2]);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);gl.drawElements(gl.TRIANGLES,ECHO_INDEX_COUNT,gl.UNSIGNED_SHORT,0);
    if(wire){gl.uniform1f(loc.wire,1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,edgeBuffer);gl.drawElements(gl.LINES,edges.length,gl.UNSIGNED_SHORT,0);gl.uniform1f(loc.wire,0);}
  }
  gl.disable(gl.SCISSOR_TEST);requestAnimationFrame(render);
}
requestAnimationFrame(render);

function showMetrics(){
  const band=(a,b)=>{let lo=Infinity,hi=-Infinity;for(let i=0;i<ECHO_VERTEX_COUNT;i++){const z=vertices[i*8+2];if(z>=a&&z<=b&&Math.abs(vertices[i*8])<.21){lo=Math.min(lo,vertices[i*8]);hi=Math.max(hi,vertices[i*8]);}}return hi-lo;};
  const items=[["HEIGHT",max[2]-min[2]],["SHOULDERS",band(1.32,1.42)],["WAIST",band(.96,1.06)],["HIPS",band(.76,.88)]];
  document.getElementById("metrics").innerHTML=items.map(([k,v])=>"<div><span>"+k+"</span><b>"+v.toFixed(3)+" m</b></div>").join("");
}
showMetrics();loading.classList.add("hidden");
canvas.addEventListener("pointerdown",e=>{
  const rect=canvas.getBoundingClientRect();
  activeView=Math.max(0,Math.min(2,Math.floor((e.clientX-rect.left)/rect.width*3)));
  activePointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove",e=>{
  if(activePointer!==e.pointerId)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;
  views[activeView].yaw+=dx*.009;
  views[activeView].pitch=Math.max(-.85,Math.min(.85,views[activeView].pitch+dy*.008));
});
function endDrag(e){if(activePointer===e.pointerId)activePointer=null;}
canvas.addEventListener("pointerup",endDrag);canvas.addEventListener("pointercancel",endDrag);
canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.65,Math.min(1.8,zoom*(e.deltaY>0?.94:1.06)));},{passive:false});
document.querySelectorAll("[data-mode]").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll("[data-mode]").forEach(b=>b.classList.remove("active"));
  button.classList.add("active");mode=button.dataset.mode==="matrix"?1:0;
}));
document.getElementById("wire").addEventListener("click",e=>{wire=!wire;e.currentTarget.classList.toggle("active",wire);});
document.getElementById("reset").addEventListener("click",()=>{
  views[0].yaw=0;views[0].pitch=0;views[1].yaw=Math.PI/2;views[1].pitch=0;views[2].yaw=Math.PI;views[2].pitch=0;zoom=1;
});
