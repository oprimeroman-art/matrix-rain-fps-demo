import {MatrixRenderer} from './renderer.js?v=continuouswalls1';

// A separate portrait stage: the real approved Ada mesh, never a story actor.
// Opening the menu cannot move Ada, open gates, or change a saved game.
const GLYPHS='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=<>[]{}';
export class MenuBackdrop{
 constructor(rainCanvas,adaCanvas){
  this.rainCanvas=rainCanvas;this.adaCanvas=adaCanvas;
  this.ctx=rainCanvas.getContext('2d');this.lastFrame=-1;this.width=0;this.height=0;
  this.ada={id:'menu-ada',visual:'echo',visible:true,x:2.3,y:0,facing:[-1,0]};
  this.viewer={x:0,y:0,angle:-.43,pitch:-.22};
  try{this.renderer=new MatrixRenderer(adaCanvas,[]);}catch(error){console.warn('Menu portrait:',error.message);}
  this.resize();window.addEventListener('resize',()=>this.resize());
 }
 resize(){
  this.width=Math.max(1,window.innerWidth);this.height=Math.max(1,window.innerHeight);
  const scale=Math.min(1,1280/this.width,800/this.height);
  for(const canvas of [this.rainCanvas,this.adaCanvas]){canvas.width=Math.round(this.width*scale);canvas.height=Math.round(this.height*scale);}
  this.ctx.font='13px Consolas, monospace';this.ctx.textBaseline='top';
  if(this.renderer)this.renderer.gl.viewport(0,0,this.adaCanvas.width,this.adaCanvas.height);
  this.lastFrame=-1;
 }
 render(now){
  if(document.hidden)return;
  const frame=Math.floor(now/40);if(frame===this.lastFrame)return;this.lastFrame=frame;
  const c=this.ctx,w=this.rainCanvas.width,h=this.rainCanvas.height,time=now/1000;
  c.clearRect(0,0,w,h);c.fillStyle='#000000';c.fillRect(0,0,w,h);
  for(let col=0;col<Math.ceil(w/20);col++){
   const x=col*20,speed=23+(col*19%47),head=h+180-((time*speed+col*173)%(h+350));
   const density=x>w*.43?.29:.10;
   for(let j=0;j<20;j++){
    const y=head-j*17;if(y< -17||y>h)continue;
    c.fillStyle=`rgba(0,255,0,${density*(1-j/23)*(j===0?1.5:1)})`;
    c.fillText(GLYPHS[(col*17+j*11+Math.floor(time*2))%GLYPHS.length],x,y);
   }
  }
  // Match the authored frame: head at roughly one third of the picture,
  // Ada on the right, with the waist continuing beyond the lower edge.
  const narrow=this.width<700,aspect=this.adaCanvas.width/this.adaCanvas.height;
  const projectionY=1/Math.tan(65*Math.PI/360);
  this.viewer.angle=-Math.atan((narrow?.36:.58)*aspect/projectionY);
  this.viewer.pitch=narrow?-.16:-.10;
  this.ada.x=(narrow?1.35:.90)/Math.cos(this.viewer.angle);
  if(this.renderer)this.renderer.render(this.viewer,[this.ada],[],time,null,.8);
 }
}
