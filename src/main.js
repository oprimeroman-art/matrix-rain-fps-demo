import { MAP, NOTES, FURNITURE, INTERACTABLES, EYE_HEIGHT, isSolid, setTile, moveAda, hideAda } from "./world.js?v=story4";
import { createPlayer, updatePlayer } from "./player.js";
import { MatrixRenderer } from "./renderer.js?v=story4";
import { NoteReader } from "./interaction.js?v=story4";
import { ArcadePanel } from "./arcade.js?v=story4";
import { Soundscape } from "./audio.js?v=story4";

const canvas=document.getElementById("world");
const player=createPlayer();
let renderer;
try{renderer=new MatrixRenderer(canvas,MAP);}
catch(error){document.body.textContent="Не удалось запустить 3D: "+error.message;throw error;}

const reader=new NoteReader();
const arcade=new ArcadePanel();
const sound=new Soundscape();
arcade.onTerminalPress=()=>sound.cue("terminal");
arcade.onCue=name=>sound.cue(name);
const progress={
  metAda:false,
  note1Read:false,
  snakeDone:false,
  snakeLineRead:false,
  terminalUsed:false,
  note2Read:false,
  midLineRead:false,
  vaseRead:false,
  note4Read:false,
  adaCorridorTalked:false,
  note5Read:false,
  finalSpeechPlayed:false,
  finalSpeechClosed:false,
  ending:null
};

const notes={
  adaFirst:{
    id:"ada-first-dialogue",title:"АДА",cue:"whisper",
    body:
      "— Ты долго спал. Не вставай резко — тут пол не всегда под ногами, где ты его оставил.\n"+
      "— Я Ада. Ты меня знаешь. Просто сначала вспомни, а потом спорь.\n"+
      "— Здесь всё построено из твоего. Даже тишина."
  },
  jack1:{
    id:"jack-note-1",title:"ЛИЧНАЯ ЗАПИСКА",
    style:"typed",
    body:
      "Меня зовут Джек. Мне 41 год. Я программист.\n"+
      "Здесь тихо. Здесь нет окон, но есть свет. Свет без источника — это неправильно, я это фиксирую, чтобы потом разобраться.\n"+
      "Если я это записываю — значит, я считаю, что потом разберусь.\n"+
      "Хорошо."
  },
  snakeAda:{
    id:"ada-snake-dialogue",title:"АДА // ГОЛОС ИЗ НИОТКУДА",cue:"whisper",
    body:
      "— Ты играл по правилам. Тут правила существуют, чтобы их соблюдали.\n"+
      "— А здесь — чтобы существовали. Чувствуешь разницу? Нет? Хорошо. Тогда пойдём, я покажу."
  },
  jack2:{
    id:"jack-note-2",title:"ЗАПИСЬ // ТЕРМИНАЛ",
    style:"typed",
    body:
      "Терминал. «Для продолжения нажмите 4». На клавиатуре нет цифры 4. Я нажал. Что-то ушло. Не знаю что.\n"+
      "Здесь всё общается со мной через то, чего нет. Как будто я — не клиент этой системы. Как будто я — её данные.\n"+
      "Смешно. Продолжаю записывать."
  },
  adaMiddle:{
    id:"ada-middle-dialogue",title:"АДА // ПО ДОРОГЕ",
    body:
      "— Ты быстро учишься ломать. Это меня когда-то в тебе пугало.\n"+
      "— Ясно. То есть «когда-то» я сказала вслух. Забудь, что я это сказала."
  },
  jack3:{
    id:"jack-note-3",title:"ЗАПИСКА // ВАЗА",
    style:"typed",
    cue:"glass",
    body:
      "Ваза на столе. Красная. Мама держала в ней гвоздики до девяносто восьмого, потом перестала: за цветами стало некому ходить.\n"+
      "Я не помнил этого двадцать лет. Я не мог помнить этого двадцать лет.\n"+
      "Здесь хранится всё, что я забыл. Вопрос, который я не записал вслух, потому что рука не тянулась: если это всё — из меня, то где здесь я сам?"
  },
  jack4:{
    id:"jack-note-4",title:"ЗАПИСКА // АДА",
    style:"glitch",
    body:
      "Ада. Ада З. Дружили с восемнадцатого года. Тридцать лет. Она знала меня до того, как я стал этим вот — взрослым, уставшим, с просроченной ипотекой и тремя брошенными проектами.\n"+
      "Она умерла. В марте. Быстро, как выключили свет.\n"+
      "Я не пошёл на похороны. Я сказал всем, что был в командировке. Я сидел дома и смотрел в стену. Три дня. Это я помню хорошо. Стена была пустая. Вот эта стена — не пустая.\n"+
      "Зачем я это записываю."
  },
  adaMarch:{
    id:"ada-corridor-dialogue",title:"АДА // ПРО МАРТ",cue:"whisper",
    body:
      "— Я знаю, что ты нашёл записку. Про март.\n"+
      "— Я тебя не виню. Там не было тебя, там была стена. Я видела эту стену через открытую дверь — нет, не так. Я не видела. Я просто знаю, что она была пустая.\n"+
      "— Джек. Ты всегда молчал в правильные моменты. Это твоё лучшее качество, и единственное, которое я у тебя не оспаривала."
  },
  jack5:{
    id:"jack-note-5",title:"ПОСЛЕДНЯЯ ЗАПИСКА",
    style:"fragment",
    cue:"whisper",
    body:
      "выход есть. дверь, которую можно открыть только изнутри.\n"+
      "я помню теперь всё. я помню дорогу, дождь, гудок. я помню, что я там, не здесь.\n"+
      "я лежу. это не метафора, я действительно лежу, где-то есть машина, которая дышит за меня, и она дышит.\n"+
      "это лимб. это мой лимб. и она здесь не потому, что я её вспомнил.\n"+
      "она здесь, потому что её больше негде быть."
  },
  adaFinal:{
    id:"ada-final-dialogue",title:"АДА // ПОСЛЕДНИЙ РАЗ",cue:"whisper",
    body:
      "— Дальше ты пойдёшь один. Не потому что я не могу. Потому что это не мой выход.\n"+
      "— У тебя есть дверь и есть я. Не по злому умыслу — просто так это устроено. Никто не виноват.\n"+
      "— Я буду ждать тебя так же, как ты ждал меня три дня, глядя в стену. Это не упрёк. Это просто то, как мы оба умеем ждать."
  }
};

const lastWords=
  "ада.\n"+
  "я молчал тридцать лет. не потому что не было слов — потому что я думал, что мы оба поймём без слов. это была моя самая старая ошибка. я повторял её годами.\n"+
  "вот слова, которые я должен был сказать тогда, в марте, в чужом дворе, пока ещё можно было:\n"+
  "ты была вся моя внешняя жизнь. всё, что во мне не про код — это ты.";

const endingWords={
  life:
    "Машина дышит за меня. Я помню, как это называется: я ещё не всё отработал.\n"+
    "Ада останется здесь. Здесь тихо, и здесь всё из меня — значит, она не одна.\n"+
    "Я выхожу. Это не победа и не проигрыш. Это просто воскресенье, которое когда-нибудь кончится.",
  stay:
    "Дверь закрывается так тихо, что я слышу, как она закрывается.\n"+
    "Это мой код. Я его написал сам — всю жизнь, каждым днём. Теперь он досчитывает до конца, и это правильно: программу дописывает её автор.\n"+
    "Здесь тихо. Но впервые за тридцать лет мне есть кого позвать, и я зову."
};

function showNote(note){
  sound.cue(note.cue||"paper");
  reader.open(note);
}
function rebuild(){renderer.rebuildScene();}
function hideNote(id){const n=NOTES.find(n=>n.id===id);if(n)n.visible=false;}
function worldShift(){sound.cue("shift");rebuild();}
function flicker(){
  sound.cue("flicker");
  document.body.classList.remove("system-flicker");
  void document.body.offsetWidth;
  document.body.classList.add("system-flicker");
}


function unlockTerminal(){
  const terminalNote=NOTES.find(n=>n.id==="jack-note-2");
  if(terminalNote)terminalNote.visible=true;
  // The door Jack came through disappears. The wall to the living zone opens instead.
  setTile(10,6,false);setTile(11,6,false);
  setTile(14,3,true);
  setTile(17,6,true);setTile(18,6,true);
  worldShift();
}
function moveAdaToQuietCorridor(){
  moveAda(16.5,12.4);
  const model=NOTES.find(n=>n.id==="ada-echo");
  if(model)model.facing=[0,-1];
  const target=INTERACTABLES.find(n=>n.type==="ada-corridor");
  if(target){target.x=16.5;target.y=12.4;}
  sound.cue("ada-appear");rebuild();
}
function openApartment(){
  setTile(6,10,true);setTile(7,10,true);worldShift();
}
function openQuietCorridor(){
  setTile(16,10,true);setTile(17,10,true);
  moveAdaToQuietCorridor();
}
function openFinalRoom(){
  setTile(7,15,true);setTile(8,15,true);worldShift();
}

function endGame(choice){
  if(progress.ending)return;
  progress.ending=choice;
  const overlay=document.getElementById("endingOverlay");
  document.getElementById("endingMark").textContent="DEAD NODE";
  document.getElementById("endingTitle").textContent="DEAD NODE";
  document.getElementById("endingText").textContent=
    lastWords+"\n\n"+endingWords[choice];
  document.getElementById("endingFooter").hidden=true;
  overlay.hidden=false;
  if(choice==="life")sound.cue("exit");
  else{sound.silence(1250);sound.cue("stay");}
  if(document.pointerLockElement===canvas)document.exitPointerLock();
}

function available(target){
  if(progress.ending)return false;
  switch(target.type){
    case "ada-first":return !progress.metAda;
    case "note1":return progress.metAda&&!progress.note1Read;
    case "snake":return progress.note1Read&&!progress.snakeDone;
    case "terminal4":return progress.snakeLineRead&&!progress.terminalUsed;
    case "note2":return progress.terminalUsed&&!progress.note2Read;
    case "vase":return progress.midLineRead&&!progress.vaseRead;
    case "note4":return progress.vaseRead&&!progress.note4Read;
    case "ada-corridor":return progress.note4Read&&!progress.adaCorridorTalked;
    case "note5":return progress.adaCorridorTalked&&!progress.note5Read;
    case "endingdoor":return progress.note5Read;
    default:return false;
  }
}

reader.onClose=(note)=>{
  switch(note.id){
    case "ada-first-dialogue":
      progress.metAda=true;sound.startAmbient();
      break;
    case "jack-note-1":
      progress.note1Read=true;hideNote(note.id);
      break;
    case "ada-snake-dialogue":
      progress.snakeLineRead=true;
      hideAda();sound.cue("ada-disappear");
      setTile(10,6,true);setTile(11,6,true);worldShift();
      break;
    case "jack-note-2":
      progress.note2Read=true;hideNote(note.id);
      showNote(notes.adaMiddle);
      break;
    case "ada-middle-dialogue":
      progress.midLineRead=true;
      break;
    case "jack-note-3":
      progress.vaseRead=true;
      openApartment();
      break;
    case "jack-note-4":
      progress.note4Read=true;hideNote(note.id);
      openQuietCorridor();
      sound.silence(2000);
      setTimeout(()=>sound.setMood("sad"),2000);
      break;
    case "ada-corridor-dialogue":
      progress.adaCorridorTalked=true;
      const lastNote=NOTES.find(n=>n.id==="jack-note-5");
      if(lastNote)lastNote.visible=true;
      sound.setMood("final");
      break;
    case "jack-note-5":
      progress.note5Read=true;hideNote(note.id);
      openFinalRoom();
      break;
    case "ada-final-dialogue":
      progress.finalSpeechClosed=true;
      break;
  }
};

function openInteraction(target){
  switch(target.type){
    case "ada-first":
      showNote(notes.adaFirst);
      break;
    case "note1":
      showNote(notes.jack1);
      break;
    case "snake":
      arcade.open("snake",completed=>{
        if(completed&&!progress.snakeDone){
          progress.snakeDone=true;
          flicker();
          showNote(notes.snakeAda);
        }
      });
      if(document.pointerLockElement===canvas)document.exitPointerLock();
      break;
    case "terminal4":
      arcade.open("terminal",success=>{
        if(success&&!progress.terminalUsed){
          progress.terminalUsed=true;
          unlockTerminal();flicker();
          showNote(notes.jack2);
        }
      });
      if(document.pointerLockElement===canvas)document.exitPointerLock();
      break;
    case "note2":
      showNote(notes.jack2);
      break;
    case "vase":
      showNote(notes.jack3);
      break;
    case "note4":
      showNote(notes.jack4);
      break;
    case "ada-corridor":
      showNote(notes.adaMarch);
      break;
    case "note5":
      showNote(notes.jack5);
      break;
    case "endingdoor":
      if(!progress.finalSpeechPlayed){
        progress.finalSpeechPlayed=true;
        showNote(notes.adaFinal);
      }else if(progress.finalSpeechClosed){
        endGame(target.choice);
      }
      break;
  }
  if(document.pointerLockElement===canvas)document.exitPointerLock();
}

let mouseDelta=0,mouseDeltaY=0,nearbyTarget=null,previousTime=performance.now();
const pressed=new Set();
const movementKeys=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);
window.addEventListener("resize",()=>renderer.resize());
window.addEventListener("keydown",event=>{
  if(!progress.ending)sound.startAmbient();
  if(arcade.handleKey(event))return;
  if(movementKeys.has(event.code))event.preventDefault();
  if(reader.isOpen){
    if(event.code==="Escape"){reader.close();return;}
    if(event.code==="Enter"||event.code==="Space"){
      if(!reader.complete)reader.revealAll();else reader.close();
      return;
    }
    return;
  }
  if(event.code==="KeyE"&&nearbyTarget){
    pressed.clear();openInteraction(nearbyTarget);return;
  }
  pressed.add(event.code);
});
window.addEventListener("keyup",event=>pressed.delete(event.code));
window.addEventListener("blur",()=>pressed.clear());
canvas.addEventListener("click",()=>{
  if(!progress.ending)sound.startAmbient();
  if(!reader.isOpen&&!arcade.isOpen&&!progress.ending&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.();
});
document.addEventListener("mousemove",event=>{
  if(document.pointerLockElement===canvas&&!reader.isOpen&&!arcade.isOpen){
    mouseDelta+=event.movementX;mouseDeltaY+=event.movementY;
  }
});
function getInput(){
  const forward=Number(pressed.has("KeyW")||pressed.has("ArrowUp"))-Number(pressed.has("KeyS")||pressed.has("ArrowDown"));
  const strafe=Number(pressed.has("KeyD"))-Number(pressed.has("KeyA"));
  const turn=Number(pressed.has("ArrowRight"))-Number(pressed.has("ArrowLeft"));
  return {forward,strafe,turn,mouseDelta,mouseDeltaY};
}
function angleDifference(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b));}
function hasWallLineOfSight(target){
  const dx=target.x-player.x,dy=target.y-player.y,distance=Math.hypot(dx,dy),steps=Math.ceil(distance/.12);
  for(let i=1;i<steps;i++){
    const x=player.x+dx*i/steps,y=player.y+dy*i/steps;
    if(MAP[Math.floor(y)]?.[Math.floor(x)]!==".")return false;
  }
  return true;
}
function findNearbyTarget(){
  let best=null,bestScore=Infinity;
  for(const target of INTERACTABLES){
    if(!available(target))continue;
    const dx=target.x-player.x,dy=target.y-player.y,distance=Math.hypot(dx,dy);
    if(distance>2.8||distance<.25)continue;
    const targetAngle=Math.atan2(dy,dx);
    const horizontalError=Math.abs(angleDifference(targetAngle,player.angle));
    if(horizontalError>.52)continue;
    const targetPitch=Math.atan2((target.z??1.25)-EYE_HEIGHT,distance);
    const verticalError=Math.abs(targetPitch-(player.pitch||0));
    if(verticalError>.58||!hasWallLineOfSight(target))continue;
    const score=distance+horizontalError*2+verticalError;
    if(score<bestScore){best=target;bestScore=score;}
  }
  return best;
}
function frame(now){
  const deltaTime=Math.min((now-previousTime)/1000,.05);previousTime=now;
  if(!reader.isOpen&&!arcade.isOpen&&!progress.ending){
    updatePlayer(player,getInput(),deltaTime,isSolid);
    nearbyTarget=findNearbyTarget();
    if(nearbyTarget?.type==="endingdoor"&&progress.finalSpeechClosed){
      nearbyTarget={...nearbyTarget,prompt:nearbyTarget.choice==="life"?"E — ВЕРНУТЬСЯ":"E — ОСТАТЬСЯ"};
    }
    reader.setHint(nearbyTarget);
  }else{
    nearbyTarget=null;reader.setHint(null);
  }
  mouseDelta=0;mouseDeltaY=0;
  const echoProgress=(Number(progress.metAda)+Number(progress.note4Read)+Number(progress.adaCorridorTalked)+Number(progress.note5Read))/4;
  renderer.render(player,NOTES,FURNITURE,now/1000,nearbyTarget,echoProgress);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
