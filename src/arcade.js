const GLYPHS="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=<>[]{}";
const SHAPES=[
  [[1,1,1,1]],
  [[1,1],[1,1]],
  [[0,1,0],[1,1,1]],
  [[1,0,0],[1,1,1]],
  [[0,0,1],[1,1,1]],
  [[1,1,0],[0,1,1]],
  [[0,1,1],[1,1,0]]
];
export class ArcadePanel{
  constructor(){
    this.overlay=document.getElementById("arcadeOverlay");
    this.canvas=document.getElementById("arcadeCanvas");
    this.ctx=this.canvas.getContext("2d");
    this.title=document.getElementById("arcadeTitle");
    this.status=document.getElementById("arcadeStatus");
    this.help=document.getElementById("arcadeHelp");
    this.keypad=document.getElementById("terminalKeypad");
    this.keypad.addEventListener("click",event=>{
      const button=event.target.closest("button[data-digit]");
      if(button)this.pressTerminalDigit(button.dataset.digit);
    });
    this.isOpen=false;this.mode=null;this.timer=0;this.pendingTimeout=0;this.callback=null;this.state=null;this.onTerminalPress=null;this.onCue=null;
  }
  open(mode,callback){
    this.close(false);
    this.isOpen=true;this.mode=mode;this.callback=callback;this.overlay.hidden=false;this.keypad.hidden=mode!=="terminal";
    this.onCue?.("screen-on");
    this.canvas.width=480;this.canvas.height=mode==="snake"?360:480;
    if(mode==="snake"){
      this.title.textContent="АРКАДА // SNAKE.EXE";
      this.help.textContent="СТРЕЛКИ — ДВИЖЕНИЕ · ESC — ВЫХОД";
      this.state={snake:[{x:7,y:7},{x:6,y:7},{x:5,y:7}],dir:{x:0,y:0},next:{x:0,y:0},food:{x:13,y:7},score:0,over:false,forced:false,message:"",ticks:0};
      this.status.textContent="НАЖМИ СТРЕЛКУ, ЧТОБЫ НАЧАТЬ";
      this.drawSnake();this.timer=setInterval(()=>this.tickSnake(),145);
    }else if(mode==="tetris"){
      this.title.textContent="АРКАДА // TETRIS.EXE";
      this.help.textContent="← → — ДВИЖЕНИЕ · ↑ — ПОВОРОТ · SPACE — СБРОСИТЬ · G — ВНЕ ПРАВИЛ";
      this.state={board:Array.from({length:16},()=>Array(10).fill(0)),piece:null,over:false,glitched:false,lines:0,last:performance.now(),drop:560};
      this.spawnPiece();this.status.textContent="СИСТЕМА СЧИТАЕТ ПОЛЕ ЗАМКНУТЫМ";
      this.drawTetris();this.timer=setInterval(()=>this.tickTetris(),90);
    }else{
      this.title.textContent="СИСТЕМНЫЙ ТЕРМИНАЛ // 04";
      this.help.textContent="ВВЕДИТЕ УКАЗАННУЮ КОМАНДУ · ESC — ВЫХОД";
      this.state={fired:false};
      this.status.textContent="ВВЕДИТЕ: 4";
      this.drawTerminal();
    }
  }
  handleKey(e){
    if(!this.isOpen)return false;
    if(this.mode==="terminal"&&(e.code==="Tab"||(["Enter","Space"].includes(e.code)&&e.target?.closest?.("button[data-digit]"))))return true;
    e.preventDefault();
    if(e.code==="Escape"){this.close(false);return true;}
    if(this.mode==="terminal"){
      const digit=/^(?:Digit|Numpad)([0-9])$/.exec(e.code)?.[1]||(/^[0-9]$/.test(e.key)?e.key:null);
      if(digit!==null)this.pressTerminalDigit(digit);
      return true;
    }
    if(this.state.over){
      if(e.code==="Enter"||e.code==="Space"){
        this.close(this.state.completed!==false);
      }else if(this.mode==="tetris"&&e.code==="KeyG"){
        this.glitchTetris();
      }
      return true;
    }
    if(this.mode==="snake"){
      const d=this.state.dir;
      if(e.code==="ArrowUp"&&d.y!==1)this.state.next={x:0,y:-1};
      if(e.code==="ArrowDown"&&d.y!==-1)this.state.next={x:0,y:1};
      if(e.code==="ArrowLeft"&&d.x!==1)this.state.next={x:-1,y:0};
      if(e.code==="ArrowRight"&&d.x!==-1)this.state.next={x:1,y:0};
      return true;
    }
    if(this.mode==="tetris"){
      if(e.code==="KeyG"){this.glitchTetris();return true;}
      const p=this.state.piece;
      if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.code))this.onCue?.("arcade-move");
      if(e.code==="ArrowLeft"&&!this.collides(p.matrix,p.x-1,p.y))p.x--;
      if(e.code==="ArrowRight"&&!this.collides(p.matrix,p.x+1,p.y))p.x++;
      if(e.code==="ArrowDown"){if(!this.collides(p.matrix,p.x,p.y+1))p.y++;else this.lockPiece();}
      if(e.code==="ArrowUp")this.rotatePiece();
      if(e.code==="Space"){while(!this.collides(p.matrix,p.x,p.y+1))p.y++;this.lockPiece();}
      this.drawTetris();return true;
    }
    return true;
  }
  pressTerminalDigit(digit){
    if(!this.isOpen||this.mode!=="terminal"||this.state.fired||!/^[0-9]$/.test(digit))return;
    if(digit!=="4"){
      this.onCue?.("key");this.status.textContent="ВВЕДЕНО: "+digit+" · ОЖИДАЕТСЯ: 4";return;
    }
    this.state.fired=true;this.keypad.hidden=true;
    if(this.onTerminalPress)this.onTerminalPress();
    this.status.textContent="ГОТОВО · ПОТЕРЯНО: 1 ЗАПИСЬ";this.drawTerminalResult();
    this.pendingTimeout=setTimeout(()=>this.close(true),3800);
  }
  close(success=false){
    clearInterval(this.timer);this.timer=0;
    if(this.pendingTimeout){clearTimeout(this.pendingTimeout);this.pendingTimeout=0;}
    if(!this.isOpen)return;
    this.isOpen=false;this.overlay.hidden=true;this.keypad.hidden=true;this.onCue?.("screen-off");
    const cb=this.callback;this.callback=null;this.mode=null;this.state=null;
    if(cb)cb(!!success);
  }
  finish(message,success=false){
    if(this.state.over)return;
    this.state.over=true;this.state.completed=success;
    clearInterval(this.timer);this.timer=0;
    this.status.textContent=message+" · ENTER";
    this.onCue?.("glitch");this.drawEnd(message);
  }
  drawEnd(message){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000";c.fillRect(0,0,w,h);
    c.strokeStyle="#075c27";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.textAlign="center";c.fillStyle="#00ed58";c.font="bold 21px monospace";
    const lines=[];let line="";
    for(const word of message.split(/\s+/)){
      const candidate=line?line+" "+word:word;
      if(line&&c.measureText(candidate).width>w-70){lines.push(line);line=word;}else line=candidate;
    }
    if(line)lines.push(line);
    lines.forEach((text,i)=>c.fillText(text,w/2,h/2-18+(i-(lines.length-1)/2)*27,w-70));
    c.fillStyle="#54ff91";c.font="13px monospace";c.fillText("ENTER — ПРОДОЛЖИТЬ",w/2,h/2+34);
  }
  drawGrid(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000";c.fillRect(0,0,w,h);
    c.strokeStyle="rgba(0,120,45,.24)";c.lineWidth=1;
    for(let x=0;x<=w;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
    for(let y=0;y<=h;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
  }
  drawSnake(){
    const s=this.state,c=this.ctx;this.drawGrid();
    const cell=24,ox=0,oy=0;
    c.fillStyle="#00e84a";
    s.snake.forEach((p,i)=>{c.fillStyle=i===0?"#b5ffc9":"#00b84a";c.fillRect(ox+p.x*cell+2,oy+p.y*cell+2,cell-4,cell-4);});
    c.fillStyle="#72ff9a";c.fillRect(ox+s.food.x*cell+6,oy+s.food.y*cell+6,cell-12,cell-12);
    c.fillStyle="#087a2b";c.font="12px monospace";c.textAlign="left";c.fillText("ЗНАКИ: "+s.score,18,350);
  }
  tickSnake(){
    const s=this.state;if(!s||s.over)return;
    if(!s.dir.x&&!s.dir.y){
      if(!s.next.x&&!s.next.y){this.drawSnake();return;}
      s.dir=s.next;s.started=true;
    }else{
      s.dir=s.next;
    }
    s.ticks++;
    if(s.ticks>=82){
      this.finish("СБОЙ // ЗМЕЙКА ПРОВАЛИЛАСЬ СКВОЗЬ СТЕНУ",true);
      return;
    }
    const head={x:s.snake[0].x+s.dir.x,y:s.snake[0].y+s.dir.y};
    // The boundary behaves normally until the exact moment the system lets the snake pass through it.
    if(head.x<0)head.x=19;
    if(head.x>=20)head.x=0;
    if(head.y<0)head.y=14;
    if(head.y>=15)head.y=0;
    s.snake.unshift(head);
    if(head.x===s.food.x&&head.y===s.food.y){
      s.score++;this.onCue?.("pickup");
      let f;
      do{f={x:Math.floor(Math.random()*18)+1,y:Math.floor(Math.random()*13)+1};}
      while(s.snake.some(p=>p.x===f.x&&p.y===f.y));
      s.food=f;
    }else s.snake.pop();
    this.drawSnake();
  }
  spawnPiece(){
    const s=this.state;
    const shape=SHAPES[Math.floor(Math.random()*SHAPES.length)].map(r=>r.slice());
    s.piece={matrix:shape,x:3,y:0};
    if(this.collides(shape,3,0)){s.over=true;s.completed=false;this.status.textContent="ПОЛЕ ЗАКРЫТО · G — ВНЕ ПРАВИЛ";}
  }
  collides(matrix,px,py){
    const b=this.state.board;
    for(let y=0;y<matrix.length;y++)for(let x=0;x<matrix[y].length;x++)if(matrix[y][x]){
      const xx=px+x,yy=py+y;
      if(xx<0||xx>=10||yy>=16||(yy>=0&&b[yy][xx]))return true;
    }
    return false;
  }
  rotatePiece(){
    const p=this.state.piece,m=p.matrix;
    const r=m[0].map((_,i)=>m.map(row=>row[i]).reverse());
    if(!this.collides(r,p.x,p.y))p.matrix=r;
  }
  lockPiece(){
    const s=this.state,p=s.piece;
    p.matrix.forEach((row,y)=>row.forEach((v,x)=>{if(v&&p.y+y>=0)s.board[p.y+y][p.x+x]=1;}));
    const before=s.board.length;
    s.board=s.board.filter(row=>row.some(v=>!v));
    const cleared=before-s.board.length;
    s.lines+=cleared;
    while(s.board.length<16)s.board.unshift(Array(10).fill(0));
    this.onCue?.(cleared?"arcade-line":"arcade-lock");
    this.spawnPiece();
  }
  tickTetris(){
    const s=this.state;if(!s||s.over||s.glitched)return;
    const now=performance.now();
    if(now-s.last>s.drop){
      s.last=now;
      if(!this.collides(s.piece.matrix,s.piece.x,s.piece.y+1))s.piece.y++;
      else this.lockPiece();
      this.drawTetris();
    }
  }
  glitchTetris(){
    const s=this.state;if(!s||s.glitched)return;
    s.glitched=true;s.over=true;s.completed=true;this.onCue?.("glitch");
    clearInterval(this.timer);this.timer=0;
    s.piece.x=-1;
    this.status.textContent="ГРАНИЦЫ ПОЛЯ БОЛЬШЕ НЕ СУЩЕСТВУЮТ";
    this.drawTetris();
    this.pendingTimeout=setTimeout(()=>{this.pendingTimeout=0;if(this.isOpen)this.drawEnd("ГРАНИЦЫ ОТКЛЮЧЕНЫ");},650);
  }
  drawTetris(){
    const s=this.state,c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000";c.fillRect(0,0,w,h);
    const cell=24,ox=120,oy=40;
    c.strokeStyle="rgba(0,120,45,.24)";
    for(let x=0;x<=10;x++){c.beginPath();c.moveTo(ox+x*cell,oy);c.lineTo(ox+x*cell,oy+16*cell);c.stroke();}
    for(let y=0;y<=16;y++){c.beginPath();c.moveTo(ox,oy+y*cell);c.lineTo(ox+10*cell,oy+y*cell);c.stroke();}
    c.strokeStyle="#087a2b";c.lineWidth=2;c.strokeRect(ox,oy,10*cell,16*cell);
    const block=(x,y,color="#00e84a")=>{c.fillStyle=color;c.fillRect(ox+x*cell+2,oy+y*cell+2,cell-4,cell-4);};
    s.board.forEach((row,y)=>row.forEach((v,x)=>{if(v)block(x,y,"#087a2b");}));
    if(s.piece)s.piece.matrix.forEach((row,y)=>row.forEach((v,x)=>{if(v&&s.piece.x+x>=0&&s.piece.x+x<10)block(s.piece.x+x,s.piece.y+y,"#72ff9a");}));
    c.fillStyle="#00e84a";c.font="14px monospace";c.textAlign="left";c.fillText("LINES "+s.lines,18,52);
    c.fillStyle="#087a2b";c.fillText("G = GLITCH",18,78);
    if(s.glitched){c.strokeStyle="#72ff9a";c.lineWidth=3;c.strokeRect(ox-12,oy-12,10*cell+24,16*cell+24);}
  }
  drawTerminal(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000";c.fillRect(0,0,w,h);
    c.strokeStyle="#087a2b";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.fillStyle="#087a2b";c.font="14px monospace";c.textAlign="left";c.fillText("SYSTEM INPUT // NODE 04",36,58);
    c.fillStyle="#72ff9a";c.font="bold 48px monospace";c.textAlign="center";c.fillText("4",w/2,h*.29);
    c.fillStyle="#00e84a";c.font="13px monospace";c.fillText("ВВЕДИТЕ КОМАНДУ",w/2,h*.38);
  }
  drawTerminalResult(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000";c.fillRect(0,0,w,h);
    c.strokeStyle="#087a2b";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.fillStyle="#087a2b";c.font="13px monospace";c.textAlign="left";c.fillText("SYSTEM PROCESS // NODE 04",36,58);
    c.fillStyle="#72ff9a";c.textAlign="center";c.font="bold 24px monospace";c.fillText("ОБРАБОТКА…",w/2,h/2-62);
    c.fillStyle="#00e84a";c.font="bold 20px monospace";c.fillText("ГОТОВО.",w/2,h/2-20);
    c.font="15px monospace";c.fillText("ПОТЕРЯНО: 1 ЗАПИСЬ.",w/2,h/2+28);
    c.fillText("КАКАЯ — НЕ УКАЗАНО.",w/2,h/2+58);
  }
}
