import {ui,t,onLanguageChange,localizedElement,localizedCanvas} from './i18n.js?v=repeatcleanup1';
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
    this.ctx=localizedCanvas(this.canvas.getContext("2d"));
    this.title=localizedElement(document.getElementById("arcadeTitle"));
    this.status=localizedElement(document.getElementById("arcadeStatus"));
    this.help=localizedElement(document.getElementById("arcadeHelp"));
    this.aside=document.getElementById("arcadeAside");
    this.asideText=document.getElementById("arcadeAsideText");
    this.attempts=new Map();
    this.keypad=document.getElementById("terminalKeypad");
    this.tetrisBreak=document.getElementById("tetrisBreakButton");
    this.tetrisBreak.addEventListener("click",()=>{if(this.isOpen&&this.mode==="tetris")this.glitchTetris();});
    this.keypad.addEventListener("click",event=>{
      const button=event.target.closest("button[data-digit]");
      if(button)this.pressTerminalDigit(button.dataset.digit);
    });
    this.isOpen=false;this.mode=null;this.timer=0;this.pendingTimeout=0;this.callback=null;this.state=null;this.onTerminalPress=null;this.onCue=null;this.onAssistance=null;this.onClose=null;
    onLanguageChange(()=>{if(!this.state)return;this.restoreAssistance();const draw={dialup:"drawDialup",lan:"drawLan",route:"drawRoute",bbs:"drawBbs",homepage:"drawHomepage",snake:"drawSnake",tetris:"drawTetris",terminal:"drawTerminal"}[this.mode];if(this.state.over)this.drawEnd(t(this.status.textContent));else if(draw)this[draw]();});
  }
  open(mode,callback){
    this.close(false);
    this.aside.hidden=true;
    this.isOpen=true;this.mode=mode;this.callback=callback;this.overlay.hidden=false;this.keypad.hidden=mode!=="terminal";this.tetrisBreak.hidden=mode!=="tetris";
    this.onCue?.("screen-on");
    this.canvas.width=480;this.canvas.height=mode==="snake"?360:480;
    if(mode==="snake"){
      this.title.textContent=ui("ui-001");
      this.help.textContent=ui("ui-002");
      this.state={snake:[{x:7,y:7},{x:6,y:7},{x:5,y:7}],dir:{x:0,y:0},next:{x:0,y:0},food:{x:13,y:7},score:0,over:false,forced:false,message:"",ticks:0};
      this.status.textContent=ui("ui-003");
      this.drawSnake();this.timer=setInterval(()=>this.tickSnake(),145);
    }else if(mode==="tetris"){
      this.title.textContent=ui("ui-004");
      this.help.textContent=ui("ui-005");
      this.state={board:Array.from({length:16},()=>Array(10).fill(0)),piece:null,over:false,glitched:false,lines:0,last:performance.now(),drop:560};
      this.spawnPiece();this.status.textContent=ui("ui-006");
      this.drawTetris();this.timer=setInterval(()=>this.tickTetris(),90);
    }else if(mode==="dialup"){
      this.title.textContent="MODEM // COM1 // 56K";
      this.help.textContent="ENTER — ОТПРАВИТЬ";
      this.state={step:0,input:"",history:[],over:false,completed:false,guidanceStep:(this.attempts.get(mode)||0)>0?1:0,guidanceSecondShown:(this.attempts.get(mode)||0)>0};
      this.status.textContent="NO CARRIER";
      this.drawDialup();
    }else if(mode==="lan"){
      this.title.textContent="PATCH PANEL // LOCAL NETWORK";
      this.help.textContent="СТРЕЛКИ — ВЫБОР · SPACE — ПОВЕРНУТЬ · ENTER — ПРОВЕРИТЬ";
      this.state={board:this.makeLanBoard(),cursor:{x:1,y:1},over:false,completed:false};
      this.status.textContent="СОЕДИНИТЕ PC → HUB → SERVER";
      this.drawLan();
    }else if(mode==="route"){
      this.title.textContent="TCP/IP // ROUTE TABLE";
      this.help.textContent="↑ ↓ — СТРОКА · ← → — ЧИСЛО · ENTER — ПРОВЕРИТЬ";
      this.state={selected:0,network:[0,0,0],over:false,completed:false};
      this.status.textContent="DESTINATION UNREACHABLE";
      this.drawRoute();
    }else if(mode==="bbs"){
      this.title.textContent="BBS // AFTERHOURS";
      this.help.textContent="1, 2, 3 — ОТКРЫТЬ КАНАЛ · ИЛИ ↑ ↓ И ENTER";
      this.state={selected:0,opened:false,over:false,completed:false};
      this.status.textContent="REMOTE BOARD SYSTEM // 3 CHANNELS";
      this.drawBbs();
    }else if(mode==="webback"){
      this.title.textContent="WWW // NAVIGATION";
      this.help.textContent="ENTER — FOLLOW LINK";
      this.state={over:false,completed:false};
      this.status.textContent="LINK READY // BACK";
      this.drawWebBack();
    }else if(mode==="homepage"){
      this.title.textContent="WWW // JACK'S HOMEPAGE";
      this.help.textContent="1, 2, 3, 4 — ОТКРЫТЬ ССЫЛКУ · ИЛИ ↑ ↓ И ENTER";
      this.state={selected:0,page:"home",over:false,completed:false};
      this.status.textContent="WELCOME // VISITOR 000042";
      this.drawHomepage();
    }else{
      this.title.textContent=ui("ui-007");
      this.help.textContent=ui("ui-008");
      this.state={fired:false};
      this.status.textContent=ui("ui-009");
      this.drawTerminal();
    }
    this.restoreAssistance();
    if(mode==="dialup"&&!this.assistanceReady()&&!this.restoring)this.onGuidance?.((this.state.guidanceStep||0)+1);
  }
  handleKey(e){
    if(!this.isOpen)return false;
    if(this.mode==="terminal"&&(e.code==="Tab"||(["Enter","Space"].includes(e.code)&&e.target?.closest?.("button[data-digit]"))))return true;
    if(this.mode==="tetris"&&e.code==="Tab")return true;
    e.preventDefault();
    if(this.mode==="tetris"&&e.target?.id==="tetrisBreakButton"&&["Enter","Space"].includes(e.code)){this.glitchTetris();return true;}
    if(e.code==="Escape")return true;
    if(this.mode==="terminal"){
      const digit=/^(?:Digit|Numpad)([0-9])$/.exec(e.code)?.[1]||(/^[0-9]$/.test(e.key)?e.key:null);
      if(digit!==null)this.pressTerminalDigit(digit);
      return true;
    }
    if(["dialup","lan","route","bbs","homepage","webback"].includes(this.mode))return this.handleInternetKey(e);
    if(this.state.over){
      if(e.code==="Enter"){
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
      this.onCue?.("key");
     const promptId=({"1":"ui-027","2":"ui-028","3":"ui-029","5":"ui-030","6":"ui-031","7":"ui-032","8":"ui-033","9":"ui-034","0":"ui-035"})[digit];
     this.status.textContent=ui(promptId);return;
    }
    this.state.fired=true;this.keypad.hidden=true;
    if(this.onTerminalPress)this.onTerminalPress();
    this.status.textContent=ui("ui-010");this.drawTerminalResult();
    this.pendingTimeout=setTimeout(()=>this.close(true),3800);
  }
  suspend(){
    this.isOpen=false;this.overlay.hidden=true;this.keypad.hidden=true;this.tetrisBreak.hidden=true;this.aside.hidden=true;
  }
  resume(){
    if(!this.state||!this.callback)return false;
    this.isOpen=true;this.overlay.hidden=false;this.keypad.hidden=this.mode!=="terminal";
    this.restoreAssistance();return true;
  }
  close(success=false){
    clearInterval(this.timer);this.timer=0;
    if(this.pendingTimeout){clearTimeout(this.pendingTimeout);this.pendingTimeout=0;}
    if(!this.isOpen)return;
    this.isOpen=false;this.aside.hidden=true;this.overlay.hidden=true;this.keypad.hidden=true;this.tetrisBreak.hidden=true;this.onCue?.("screen-off");
    const cb=this.callback,closedMode=this.mode;this.callback=null;this.mode=null;this.state=null;
    this.onClose?.(closedMode);
    if(cb)cb(!!success);
  }
  finish(message,success=false){
    if(this.state.over)return;
    this.state.over=true;this.state.completed=success;this.aside.hidden=true;
    clearInterval(this.timer);this.timer=0;
    this.status.textContent=message===ui("ui-013")?ui("ui-036"):message+" · ENTER";
    this.onCue?.("glitch");this.drawEnd(message);
  }
  drawEnd(message){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);
    c.strokeStyle="rgba(0,255,0,0.3608)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.textAlign="center";c.fillStyle="rgba(0,255,0,0.9294)";c.font="bold 21px monospace";
    message=t(message);
    const lines=[];let line="";
    for(const word of message.split(/\s+/)){
      const candidate=line?line+" "+word:word;
      if(line&&c.measureText(candidate).width>w-70){lines.push(line);line=word;}else line=candidate;
    }
    if(line)lines.push(line);
    lines.forEach((text,i)=>c.fillText(text,w/2,h/2-18+(i-(lines.length-1)/2)*27,w-70));
    c.fillStyle="#00ff00";c.font="13px monospace";c.fillText(ui("ui-011"),w/2,h/2+34);
  }
  drawGrid(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);
    c.strokeStyle="rgba(0,255,0,0.1129)";c.lineWidth=1;
    for(let x=0;x<=w;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
    for(let y=0;y<=h;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
  }
  drawSnake(){
    const s=this.state,c=this.ctx;this.drawGrid();
    const cell=24,ox=0,oy=0;
    c.fillStyle="rgba(0,255,0,0.9098)";
    s.snake.forEach((p,i)=>{c.fillStyle=i===0?"#00ff00":"rgba(0,255,0,0.7216)";c.fillRect(ox+p.x*cell+2,oy+p.y*cell+2,cell-4,cell-4);});
    c.fillStyle="#00ff00";c.fillRect(ox+s.food.x*cell+6,oy+s.food.y*cell+6,cell-12,cell-12);
    c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.textAlign="left";c.fillText(ui("ui-012").replace("[число очков]",String(s.score)),18,350);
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
      this.finish(ui("ui-013"),true);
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
    if(this.collides(shape,3,0)){s.over=true;s.completed=false;this.status.textContent=ui("ui-014");}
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
    if(cleared>0&&!s.nudgePlayed){s.nudgePlayed=true;this.restoreAssistance();this.onTetrisNudge?.();}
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
    s.glitched=true;s.over=true;s.completed=true;this.tetrisBreak.hidden=true;this.aside.hidden=true;this.onCue?.("glitch");
    clearInterval(this.timer);this.timer=0;
    s.piece.x=-1;
    this.status.textContent=ui("ui-015");
    this.drawTetris();
    this.pendingTimeout=setTimeout(()=>{this.pendingTimeout=0;if(this.isOpen)this.drawEnd("ГРАНИЦЫ ОТКЛЮЧЕНЫ");},650);
  }
  drawTetris(){
    this.tetrisBreak.hidden=!this.isOpen||this.state.glitched;
    const s=this.state,c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);
    const cell=24,ox=120,oy=40;
    c.strokeStyle="rgba(0,255,0,0.1129)";
    for(let x=0;x<=10;x++){c.beginPath();c.moveTo(ox+x*cell,oy);c.lineTo(ox+x*cell,oy+16*cell);c.stroke();}
    for(let y=0;y<=16;y++){c.beginPath();c.moveTo(ox,oy+y*cell);c.lineTo(ox+10*cell,oy+y*cell);c.stroke();}
    c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(ox,oy,10*cell,16*cell);
    const block=(x,y,color="rgba(0,255,0,0.9098)")=>{c.fillStyle=color;c.fillRect(ox+x*cell+2,oy+y*cell+2,cell-4,cell-4);};
    s.board.forEach((row,y)=>row.forEach((v,x)=>{if(v)block(x,y,"rgba(0,255,0,0.4784)");}));
    if(s.piece)s.piece.matrix.forEach((row,y)=>row.forEach((v,x)=>{if(v&&s.piece.x+x>=0&&s.piece.x+x<10)block(s.piece.x+x,s.piece.y+y,"#00ff00");}));
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="14px monospace";c.textAlign="left";c.fillText(ui("ui-017").replace("[число линий]",String(s.lines)),18,52);
    c.fillStyle="rgba(0,255,0,0.4784)";c.fillText(ui("ui-018"),18,78);
    if(s.glitched){c.strokeStyle="#00ff00";c.lineWidth=3;c.strokeRect(ox-12,oy-12,10*cell+24,16*cell+24);}
  }
  handleInternetKey(e){
    const s=this.state;
    if(s.over){
      if(e.code==="Enter")this.close(s.completed!==false);
      return true;
    }
    if(this.mode==="dialup"){
      if(e.code==="Enter"){
        const entered=s.input.trim(),value=entered.toUpperCase().replace(/\s+/g,"");
        if(!value){this.status.textContent="СНАЧАЛА ВВЕДИТЕ ЧТО-НИБУДЬ";return true;}
        s.history.push("> "+entered);s.input="";
        if(this.assistanceReady()||value==="ATDT0199"){
          s.step=2;s.history.push("CONNECT 57600");this.finish("CONNECT 57600 // СВЯЗЬ УСТАНОВЛЕНА",true);
        }else if(value==="ATZ"){
          s.step=1;s.history.push("OK // МОДЕМ ГОТОВ");
          this.status.textContent="OK // MODEM READY";this.drawDialup();
        }else{
          s.history.push("ERROR // NO CARRIER");
          this.status.textContent="КОМАНДА НЕ ПРИНЯТА";this.failedAttempt();this.drawDialup();
        }
        if(!s.over&&!this.assistanceReady()&&!s.guidanceSecondShown){
          s.guidanceStep=1;s.guidanceSecondShown=true;this.restoreAssistance();this.onGuidance?.(2);
        }
      }else if(e.code==="Backspace"){s.input=s.input.slice(0,-1);this.drawDialup();}
      else if(typeof e.key==="string"&&e.key.length===1&&!/[\r\n\t]/.test(e.key)&&s.input.length<24){s.input+=e.key;this.drawDialup();}
      return true;
    }
    if(this.mode==="lan"){
      if(this.assistanceReady()&&["Digit1","Numpad1"].includes(e.code)){
        for(const [x,y,rot] of [[1,1,3],[1,3,1],[2,3,1],[3,3,0]])s.board[y][x].rot=rot;
        if(this.lanConnected())this.finish("LINK ESTABLISHED // СОЕДИНЕНИЕ ЕСТЬ",true);
        return true;
      }
      if(e.code==="ArrowUp")s.cursor.y=Math.max(0,s.cursor.y-1);
      if(e.code==="ArrowDown")s.cursor.y=Math.min(3,s.cursor.y+1);
      if(e.code==="ArrowLeft")s.cursor.x=Math.max(0,s.cursor.x-1);
      if(e.code==="ArrowRight")s.cursor.x=Math.min(3,s.cursor.x+1);
      if(e.code==="Space"){
        const tile=s.board[s.cursor.y][s.cursor.x];
        if(tile&&tile.type!=="start"&&tile.type!=="end"){tile.rot=(tile.rot+1)%4;this.onCue?.("arcade-move");}
      }
      if(e.code==="KeyR"){s.board=this.makeLanBoard();this.status.textContent="PATCH PANEL RESET";this.drawLan();return true;}
      if(e.code==="Enter"){
        if(this.lanConnected()){this.finish("LINK ESTABLISHED // PC → HUB → SERVER",true);}
        else{this.status.textContent="КОНТАКТА НЕТ · ПОПРОБУЙТЕ ПОВЕРНУТЬ СОЕДИНЕНИЯ";this.failedAttempt();this.onCue?.("key");}
      }
      this.drawLan();return true;
    }
    if(this.mode==="route"){
      if(this.assistanceReady()&&["Digit1","Numpad1"].includes(e.code)){
        s.network=[1,1,1];this.finish("ROUTE OK // АДРЕС НАЙДЕН",true);return true;
      }
      if(e.code==="ArrowUp")s.selected=(s.selected+2)%3;
      if(e.code==="ArrowDown")s.selected=(s.selected+1)%3;
      if(e.code==="ArrowLeft")s.network[s.selected]=Math.max(0,s.network[s.selected]-1);
      if(e.code==="ArrowRight")s.network[s.selected]=Math.min(1,s.network[s.selected]+1);
      if(e.code==="Enter"){
        if(s.network.every(v=>v===1))this.finish("ROUTE OK // NETWORK REACHABLE",true);
        else{this.status.textContent="АДРЕС НЕ НАЙДЕН";this.failedAttempt();this.onCue?.("key");}
      }
      this.drawRoute();return true;
    }
    if(this.mode==="bbs"){
      if(!s.opened){
        const digit=/^(?:Digit|Numpad)([123])$/.exec(e.code)?.[1];
        if(digit){s.selected=Number(digit)-1;e={...e,code:"Enter"};}
        if(e.code==="ArrowUp")s.selected=(s.selected+2)%3;
        if(e.code==="ArrowDown")s.selected=(s.selected+1)%3;
        if(e.code==="Enter"){
          if(s.selected===2){s.opened=true;this.status.textContent="CHANNEL OPEN // 4 MESSAGES";this.drawBbs();}
          else{this.status.textContent="ЗДЕСЬ НИКОГО НЕТ";this.failedAttempt();this.onCue?.("key");}
        }
      }else if(e.code==="Enter")this.finish("SESSION ARCHIVED // DISCONNECT",true);
      this.drawBbs();return true;
    }
    if(this.mode==="webback"){
      if(e.code==="Enter")this.finish("BACK TO THE YARD",true);
      return true;
    }
    if(this.mode==="homepage"){
      const digit=/^(?:Digit|Numpad)([1234])$/.exec(e.code)?.[1];
      if(digit){s.page="home";s.selected=Number(digit)-1;e={...e,code:"Enter"};}
      if(s.page==="home"){
        if(e.code==="ArrowUp")s.selected=(s.selected+3)%4;
        if(e.code==="ArrowDown")s.selected=(s.selected+1)%4;
        if(e.code==="Enter"){
          if(s.selected===2){s.page="guestbook";this.status.textContent="GUESTBOOK // 1 ENTRY · ENTER — CLOSE";}
          else if(s.selected===3){s.page="404";this.status.textContent="404 // HOST NOT FOUND";}
          else if(s.selected===1){s.page="about";this.status.textContent="PAGE UNDER CONSTRUCTION";}
          else{this.status.textContent="WELCOME // VISITOR 000042";}
          if(s.selected!==2)this.failedAttempt();
        }
      }else if(e.code==="Enter"){
        if(s.page==="guestbook")this.finish("GUESTBOOK SAVED // 17.05.2002",true);
        else{s.page="home";this.status.textContent="WELCOME // VISITOR 000042";}
      }
      this.drawHomepage();return true;
    }
    return true;
  }
  assistanceReady(){return (this.attempts.get(this.mode)||0)>=2;}
  failedAttempt(){
    const previous=this.attempts.get(this.mode)||0;
    this.attempts.set(this.mode,previous+1);
    this.restoreAssistance();
    if(previous===1)this.onAssistance?.(this.mode);
  }
  restoreAssistance(){
    if(this.mode==="tetris")this.tetrisBreak.hidden=!this.isOpen||!!this.state?.glitched;
    if(this.mode==="tetris"&&this.state?.nudgePlayed&&!this.state.glitched){
      this.aside.hidden=false;this.asideText.textContent=t("Джек, ты можешь играть в тетрис долго, я знаю. Но тебе нужно идти дальше");return;
    }
    // New short modem prompts are separate from the unchanged physical rescue scene.
    const show=this.mode==="dialup"&&this.state&&!this.state.over&&!this.assistanceReady();
    this.aside.hidden=!show;
    if(show)this.asideText.textContent=t(this.state.guidanceStep===1?
      "Теперь ATDT0199. Без пробелов. И ещё раз Enter.":"Сначала набери ATZ. Потом Enter.");
  }
  makeLanBoard(){
    const blank=()=>({type:"empty",rot:0});
    const b=Array.from({length:4},()=>Array.from({length:4},blank));
    b[1][0]={type:"start",rot:0};
    b[1][1]={type:"corner",rot:0};
    b[2][1]={type:"hub",rot:0};
    b[3][1]={type:"corner",rot:0};
    b[3][2]={type:"straight",rot:0};
    b[3][3]={type:"corner",rot:2};
    b[2][3]={type:"end",rot:0};
    return b;
  }
  lanPorts(tile){
    if(!tile||tile.type==="empty")return [];
    const base=tile.type==="start"?[1]:tile.type==="end"?[2]:tile.type==="corner"?[0,3]:[0,2];
    return base.map(v=>(v+tile.rot)%4);
  }
  lanConnected(){
    const b=this.state.board,queue=[[0,1]],seen=new Set(["0,1"]),dirs=[[0,-1],[1,0],[0,1],[-1,0]];
    while(queue.length){
      const [x,y]=queue.shift(),tile=b[y][x];
      if(tile.type==="end")return true;
      for(const dir of this.lanPorts(tile)){
        const [dx,dy]=dirs[dir],nx=x+dx,ny=y+dy;
        if(nx<0||nx>3||ny<0||ny>3)continue;
        const next=b[ny][nx],key=nx+","+ny,opposite=(dir+2)%4;
        if(next.type!=="empty"&&this.lanPorts(next).includes(opposite)&&!seen.has(key)){seen.add(key);queue.push([nx,ny]);}
      }
    }
    return false;
  }
  drawDialup(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height,s=this.state;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 17px monospace";c.textAlign="left";c.fillText("HAYES COMPATIBLE // COM1",38,56);
    c.fillStyle="rgba(0,255,0,0.4784)";c.font="13px monospace";c.fillText("ТЕЛЕФОННАЯ ЛИНИЯ",38,88);
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="15px monospace";
    s.history.slice(-5).forEach((line,i)=>c.fillText(line,42,130+i*28,390));
    c.fillStyle="#00ff00";c.font="bold 18px monospace";c.fillText("AT> "+s.input+"_",42,300);
    c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.fillText(s.step===0?"NO CARRIER":"MODEM READY",42,340);
    c.fillText("COM1 // 57600 // 8-N-1",42,380);
  }
  drawLan(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height,s=this.state,cell=66,ox=108,oy=94;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 17px monospace";c.textAlign="center";c.fillText("PATCH PANEL // 4×4",w/2,55);
    c.font="12px monospace";c.fillStyle="rgba(0,255,0,0.4784)";c.fillText("PC",65,oy+cell*1.5+4);c.fillText("SERVER",w-60,oy+cell*2.5+4);
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){
      const tile=s.board[y][x],cx=ox+x*cell+cell/2,cy=oy+y*cell+cell/2;
      c.strokeStyle="rgba(0,255,0,0.3608)";c.lineWidth=1;c.strokeRect(ox+x*cell,oy+y*cell,cell,cell);
      if(tile.type!=="empty"){
        const dirs=this.lanPorts(tile);c.strokeStyle="rgba(0,255,0,0.9098)";c.lineWidth=7;c.lineCap="square";
        const ends=[[cx,cy-cell*.43],[cx+cell*.43,cy],[cx,cy+cell*.43],[cx-cell*.43,cy]];
        for(const d of dirs){c.beginPath();c.moveTo(cx,cy);c.lineTo(...ends[d]);c.stroke();}
        c.fillStyle="#00ff00";c.beginPath();c.arc(cx,cy,5,0,Math.PI*2);c.fill();
        if(tile.type==="start"||tile.type==="hub"||tile.type==="end"){c.fillStyle="rgba(0,255,0,0.9098)";c.font="10px monospace";c.fillText(tile.type==="start"?"PC":tile.type==="hub"?"HUB":"SRV",cx,cy+cell*.30);}
      }else{c.fillStyle="rgba(0,255,0,0.3608)";c.fillRect(cx-2,cy-2,4,4);}
    }
    c.strokeStyle="#00ff00";c.lineWidth=3;c.strokeRect(ox+s.cursor.x*cell+2,oy+s.cursor.y*cell+2,cell-4,cell-4);
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="12px monospace";c.fillText("ПОВЕРНИТЕ ДЕТАЛИ: PC — HUB — SERVER",w/2,oy+4*cell+38);
    c.textAlign="left";
  }
  drawRoute(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height,s=this.state;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.textAlign="left";c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 17px monospace";c.fillText("TCP/IP CONFIGURATION",38,55);
    c.fillStyle="rgba(0,255,0,0.4784)";c.font="13px monospace";
    c.fillText("ROUTER / GW    192.168.1.1",38,88);
    c.fillText("TARGET SERVER  192.168.1.10",38,112);
    c.fillText("SUBNET MASK    255.255.255.0",38,136);
    const rows=[["HOST",42],["GATEWAY",1],["DNS",1]];
    rows.forEach(([label,last],i)=>{
      const y=190+i*64;c.strokeStyle=s.selected===i?"#00ff00":"rgba(0,255,0,0.3608)";c.strokeRect(36,y-25,408,48);
      c.fillStyle=s.selected===i?"#00ff00":"rgba(0,255,0,0.9098)";c.font="bold 15px monospace";
      c.fillText(label,52,y+4);c.font="15px monospace";c.fillText("192.168."+s.network[i]+"."+last,190,y+4);
    });
    c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.fillText("СРАВНИТЕ ЧИСЛА С АДРЕСОМ СЕРВЕРА ВВЕРХУ",38,420);
  }
  drawBbs(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height,s=this.state;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.textAlign="left";c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 17px monospace";c.fillText("BULLETIN BOARD SYSTEM",38,56);
    if(!s.opened){
      const channels=["#general","#help","#afterhours"];
      channels.forEach((name,i)=>{c.fillStyle=s.selected===i?"#00ff00":"rgba(0,255,0,0.9098)";c.font="16px monospace";c.fillText((s.selected===i?"> ":"  ")+(i+1)+" "+name,64,160+i*56);});
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.fillText("REMOTE NODE // 1999-2003",38,410);
    }else{
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="13px monospace";c.fillText("#afterhours // 17.05.2002",38,95);
      const lines=["23:14 JACK_D: кто ещё не спит?","23:17 ADA_L: ты. очевидно.","23:18 JACK_D: я работаю.","23:18 ADA_L: конечно. а я тут просто мимо проходила."];
      c.fillStyle="rgba(0,255,0,0.9098)";c.font="13px monospace";lines.forEach((line,i)=>c.fillText(line,38,155+i*44,400));
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.fillText("4 MESSAGES // PRESS ENTER TO DISCONNECT",38,410);
    }
  }
  drawWebBack(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 15px monospace";c.textAlign="left";
    c.fillText("JACK'S HOMEPAGE",34,48);c.strokeRect(32,60,w-64,28);
    c.fillStyle="#00ff00";c.font="12px monospace";c.fillText("http://jack-home.narod.ru/",44,79);
    c.strokeStyle="rgba(0,255,0,0.9098)";c.strokeRect(72,174,w-144,86);
    c.fillStyle="#00ff00";c.font="bold 18px monospace";c.textAlign="center";
    c.fillText("< BACK TO THE YARD >",w/2,224);
    c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.fillText("FOLLOW LINK // RETURN TO PREVIOUS PAGE",w/2,310);
    c.textAlign="left";
  }
  drawHomepage(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height,s=this.state;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 15px monospace";c.textAlign="left";
    c.fillText("JACK'S HOMEPAGE",34,48);c.strokeRect(32,60,w-64,28);
    c.fillStyle="#00ff00";c.font="12px monospace";c.fillText("http://jack-home.narod.ru/",44,79);
    if(s.page==="home"){
      c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 18px monospace";c.fillText("WELCOME TO MY PAGE",42,124);
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.fillText("LAST UPDATED: 17.05.2002",42,148);
      c.fillStyle="rgba(0,255,0,0.9098)";c.font="13px monospace";c.fillText("UNDER CONSTRUCTION",42,184);
      const links=["HOME","ABOUT","GUESTBOOK","LINKS"];
      links.forEach((name,i)=>{c.fillStyle=s.selected===i?"#00ff00":"rgba(0,255,0,0.9098)";c.font="bold 14px monospace";c.fillText((s.selected===i?"> ":"  ")+(i+1)+" "+name,48,236+i*34);});
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="11px monospace";c.fillText("VISITORS: 000042",300,400);
      c.strokeStyle="rgba(0,255,0,0.9098)";c.strokeRect(300,170,112,38);c.strokeRect(300,218,112,38);
      c.strokeRect(300,266,112,38);c.fillStyle="rgba(0,255,0,0.9098)";c.font="10px monospace";c.fillText("HTML 4.0",310,194);c.fillText("WEBRING",310,242);c.fillText("800x600",310,290);
    }else if(s.page==="guestbook"){
      c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 16px monospace";c.fillText("GUESTBOOK // 1 ENTRY",42,132);
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.fillText("ADA_L / 17.05.2002 23:41",42,174);
      c.fillStyle="#00ff00";c.font="14px monospace";
      c.fillText("Кнопку «назад» опять забыл.",42,222);
      c.fillText("Я уже третий раз сюда возвращаюсь.",42,250);
      c.fillText("Сайт нормальный. Не зазнавайся.",42,306);
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="11px monospace";c.fillText("ENTER — CLOSE GUESTBOOK",42,410);
    }else if(s.page==="404"){
      c.fillStyle="#00ff00";c.font="bold 30px monospace";c.fillText("404",42,190);
      c.fillStyle="rgba(0,255,0,0.9098)";c.font="16px monospace";c.fillText("HOST NOT FOUND",42,232);
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="12px monospace";c.fillText("THE LINK IS NO LONGER AVAILABLE",42,278);
    }else{
      c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 18px monospace";c.fillText("ABOUT THIS PAGE",42,150);
      c.fillStyle="rgba(0,255,0,0.4784)";c.font="13px monospace";c.fillText("A SMALL CORNER OF THE WORLD WIDE WEB.",42,190);
      c.fillText("MORE CONTENT COMING SOON.",42,224);
      c.fillText("LAST UPDATED: 17.05.2002",42,258);
    }
  }
  drawTerminal(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);
    c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.fillStyle="rgba(0,255,0,0.4784)";c.font="14px monospace";c.textAlign="left";c.fillText(ui("ui-019"),36,58);
    c.fillStyle="#00ff00";c.font="bold 48px monospace";c.textAlign="center";c.fillText(ui("ui-020"),w/2,h*.29);
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="13px monospace";c.fillText(ui("ui-021"),w/2,h*.38);
  }
  drawTerminalResult(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;
    c.fillStyle="#000000";c.fillRect(0,0,w,h);
    c.strokeStyle="rgba(0,255,0,0.4784)";c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
    c.fillStyle="rgba(0,255,0,0.4784)";c.font="13px monospace";c.textAlign="left";c.fillText(ui("ui-022"),36,58);
    c.fillStyle="#00ff00";c.textAlign="center";c.font="bold 24px monospace";c.fillText(ui("ui-023"),w/2,h/2-62);
    c.fillStyle="rgba(0,255,0,0.9098)";c.font="bold 20px monospace";c.fillText(ui("ui-024"),w/2,h/2-20);
    c.font="15px monospace";c.fillText(ui("ui-025"),w/2,h/2+28);
    c.fillText(ui("ui-026"),w/2,h/2+58);
  }
}
