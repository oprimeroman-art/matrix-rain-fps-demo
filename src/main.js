import { MAP, NOTES, FURNITURE, INTERACTABLES, EYE_HEIGHT, isSolid, setTile } from "./world.js";
import { createPlayer, updatePlayer } from "./player.js";
import { MatrixRenderer } from "./renderer.js";
import { NoteReader } from "./interaction.js";
import { ArcadePanel } from "./arcade.js";

const canvas=document.getElementById("world");
const player=createPlayer();
let renderer;
try{renderer=new MatrixRenderer(canvas,MAP);}
catch(error){document.body.textContent="Не удалось запустить 3D: "+error.message;throw error;}
const reader=new NoteReader();
const arcade=new ArcadePanel();
const progress={
  snakeDone:false,metAda:false,tetrisDone:false,doorOpened:false,
  archiveRead:false,shifted:false,revealed:false,finalTalked:false,ending:null
};
const startNote={
  title:"ЛИЧНОЕ ДЕЛО // ДЖЕК",
  body:
    "ДЖЕК. 34 ГОДА.\n"+
    "Профессия: программист. Разработка программных инструментов и игровых систем.\n\n"+
    "Близкий контакт: Аделаида (Ада).\n"+
    "Знакомы с четырёх лет. Дружат около тридцати лет.\n\n"+
    "Последняя запись в личном журнале: «Надо бы позвонить Аде. Давно не виделись».\n\n"+
    "УПРАВЛЕНИЕ: WASD — движение · мышь — обзор · E — взаимодействие. Кликни по миру, чтобы захватить мышь."
};
reader.open(startNote);

const adaDialogues={
  first:{
    title:"АДА // НАШЛИСЬ",
    body:
      "Джек?\n\n"+
      "Ну наконец-то. Я уже начала думать, что ты опять будешь ходить кругами и делать вид, что всё под контролем.\n\n"+
      "Не смотри так. Да, это я. Ну… насколько здесь вообще можно быть собой.\n\n"+
      "Ты только что проиграл в змейку, хотя всё делал правильно. Запомни это ощущение. Здесь правила иногда просто врут.\n\n"+
      "В соседнем кабинете есть тетрис. Попробуй не играть в него честно."
  },
  tetris:{
    title:"АДА // НЕ ОБЯЗАТЕЛЬНО ПО ПРАВИЛАМ",
    body:
      "В тетрисе нажми G. Просто один раз.\n\n"+
      "Фигура выйдет за край поля. И ничего страшного не случится.\n\n"+
      "А потом посмотри на стену между кабинетами. Если прохода нет — это ещё не значит, что его нельзя сделать.\n\n"+
      "Я серьёзно, Джек. Попробуй попросить стену."
  },
  archive:{
    title:"АДА // СТАРЫЕ ВЕЩИ",
    body:
      "Проход появился? Я знала, что получится.\n\n"+
      "За ним архив. Там лежит письмо, которое ты когда-то сохранил. Прочитай его.\n\n"+
      "А потом загляни в серверную. У этого места есть привычка менять маршрут, когда ты думаешь, что уже всё понял."
  },
  shifted:{
    title:"АДА // КОМНАТА СТАЛА ДРУГОЙ",
    body:
      "Ты тоже это заметил?\n\n"+
      "Я не открывала эту дверь. И не знаю, что за ней. Но, кажется, там лежит последняя вещь, которую ты не хотел вспоминать.\n\n"+
      "Сходи. Я буду здесь."
  },
  final:{
    title:"АДА // ДЖЕК",
    body:
      "Теперь ты знаешь. Ты не внутри программы. Ты в коме. Твоё тело там, снаружи. А это место… я не знаю, как его правильно назвать. Между.\n\n"+
      "Я умерла раньше тебя. И не знаю, почему мы встретились здесь. Может, ты меня помнишь так сильно. Может, я действительно смогла тебя найти.\n\n"+
      "Там есть свет. Он ведёт обратно. Ты можешь проснуться, Джек. Я не пойду с тобой.\n\n"+
      "А можешь остаться. Тогда мы больше не будем пытаться вернуться туда, где нас уже нет.\n\n"+
      "Я не стану выбирать за тебя."
  }
};

const archiveNote={
  title:"ЛИЧНЫЙ АРХИВ // АДЕЛАИДА",
  body:
    "АДЕЛАИДА «АДА». 34 ГОДА.\n"+
    "Статус: умерла.\n"+
    "Связь с Джеком: близкая подруга с детства.\n\n"+
    "«Тридцать лет, Джек. Тридцать. Мы столько раз обещали, что когда-нибудь съездим к морю, и каждый раз находили причину отложить.\n\n"+
    "Ты помнишь, как в детстве мы пытались починить старый компьютер? Ты сказал, что если понять правила, можно заставить его делать что угодно. Я тогда ответила, что иногда проще просто выключить его.\n\n"+
    "Ты до сих пор пытаешься всё исправить. Даже то, что уже случилось.\n\n"+
    "Не превращай меня в последнюю страницу своей жизни. Ты обещал, что будешь жить дальше.\n"+
    "Ада»\n\n"+
    "Файл сохранён Джеком спустя 2 года после смерти автора.\n\n"+
    "ЛИЧНАЯ ЗАМЕТКА ДЖЕКА:\n"+
    "«После её смерти я почти перестал выходить из дома. Работал до утра, чтобы не оставаться в тишине. Не помогло»."
};
const finalRecord={
  title:"ПОСЛЕДНЯЯ ЗАПИСЬ // ВНЕШНИЙ КОНТУР",
  body:
    "МЕДИЦИНСКАЯ КАРТА // ПАЦИЕНТ: ДЖЕК\n"+
    "Возраст: 34 года.\n"+
    "Профессия: программист.\n"+
    "Состояние: длительная кома.\n"+
    "Сознание: нестабильная активность.\n\n"+
    "ПАМЯТЬ ПАЦИЕНТА: фрагментарная.\n"+
    "Устойчивый образ: Аделаида, близкая подруга, умерла ранее.\n"+
    "Повторяющийся сценарий: совместное пространство, попытка найти выход.\n\n"+
    "ЗАКЛЮЧЕНИЕ: наблюдаемое пространство не является запущенной программой. Это пограничное состояние сознания пациента.\n"+
    "НЕОФИЦИАЛЬНОЕ ОБОЗНАЧЕНИЕ: ЛИМБ.\n\n"+
    "Джек, если ты читаешь это, значит, ты наконец вспомнил. Ты не обязан оставаться здесь. Но решение придётся принять самому."
};

function showNote(note){reader.open(note);}
function rebuild(){renderer.rebuildScene();}
function openAdaRoute(){
  setTile(6,10,true);setTile(7,10,true);rebuild();
}
function createHiddenDoor(){
  if(progress.doorOpened)return;
  progress.doorOpened=true;setTile(14,3,true);rebuild();
  showNote({
    title:"ОШИБКА ГЕОМЕТРИИ // ПРОХОД СОЗДАН",
    body:"Ты нажал не на дверь. Ты попросил стену перестать быть стеной.\n\nСтена согласилась."
  });
}
function shiftWorld(){
  if(progress.shifted)return;
  progress.shifted=true;
  // The route behind closes; two new openings appear in places that were solid.
  setTile(6,10,false);setTile(7,10,false);
  setTile(16,10,false);setTile(17,10,false);
  setTile(12,12,true);setTile(13,12,true);
  setTile(7,15,true);
  rebuild();
}
function endGame(kind){
  progress.ending=kind;
  const overlay=document.getElementById("endingOverlay");
  const title=document.getElementById("endingTitle");
  const text=document.getElementById("endingText");
  if(kind==="life"){
    title.textContent="СИГНАЛ ВОССТАНОВЛЕН";
    text.textContent=
      "Джек открыл глаза.\n\n"+
      "Сначала был свет. Потом голоса. Потом чья-то рука на его плече.\n\n"+
      "Ады рядом не было. Но впервые за долгое время он не попытался закрыть глаза снова.\n\n"+
      "КОНЕЦ // ВОЗВРАЩЕНИЕ";
  }else{
    title.textContent="GAME OVER";
    text.textContent=
      "Джек остался.\n\n"+
      "Ада протянула ему руку. На этот раз он не стал искать подвоха и не спросил, что будет дальше.\n\n"+
      "За пределами этого места его история закончилась. Здесь — началась другая.\n\n"+
      "СЕАНС ЗАВЕРШЁН // ОНИ УШЛИ ВМЕСТЕ";
  }
  overlay.hidden=false;
  if(document.pointerLockElement===canvas)document.exitPointerLock();
}
function openInteraction(target){
  if(target.type==="snake"){
    arcade.open("snake",success=>{
      if(success&&!progress.snakeDone){progress.snakeDone=true;openAdaRoute();}
    });
  }else if(target.type==="tetris"){
    arcade.open("tetris",success=>{
      if(success&&!progress.tetrisDone)progress.tetrisDone=true;
    });
  }else if(target.type==="archive"){
    progress.archiveRead=true;
    setTile(16,10,true);setTile(17,10,true);rebuild();
    showNote(archiveNote);
  }else if(target.type==="terminal4"){
    arcade.open("terminal",success=>{if(success)shiftWorld();});
  }else if(target.type==="finalrecord"){
    progress.revealed=true;
    showNote(finalRecord);
  }else if(target.type==="lifeexit"){
    if(progress.finalTalked)endGame("life");
  }else if(target.type==="ada"){
    if(!progress.metAda){
      progress.metAda=true;
      setTile(10,6,true);setTile(11,6,true);rebuild();
      showNote(adaDialogues.first);
    }else if(!progress.tetrisDone){
      showNote(adaDialogues.tetris);
    }else if(!progress.doorOpened){
      showNote({title:"АДА // СТЕНА",body:"Теперь подойди к восточной стене кабинета. Между кабинетами нет двери.\n\nНажми G, когда увидишь подсказку. Не ищи ручку — её не будет."});
    }else if(!progress.archiveRead){
      showNote(adaDialogues.archive);
    }else if(!progress.shifted){
      showNote({title:"АДА // ТЕРМИНАЛ",body:"Теперь иди в серверную. Там есть терминал с цифрой 4.\n\nНажми её. Не жди, что он объяснит, что сделал."});
    }else if(!progress.revealed){
      showNote(adaDialogues.shifted);
    }else if(!progress.finalTalked){
      progress.finalTalked=true;showNote(adaDialogues.final);
    }else{
      endGame("ada");
    }
  }
  if(document.pointerLockElement===canvas)document.exitPointerLock();
}

function available(target){
  switch(target.type){
    case "snake":return !progress.snakeDone;
    case "ada":return progress.snakeDone;
    case "tetris":return progress.metAda&&!progress.tetrisDone;
    case "glitchwall":return progress.tetrisDone&&!progress.doorOpened;
    case "archive":return progress.doorOpened&&!progress.archiveRead;
    case "terminal4":return progress.archiveRead&&!progress.shifted;
    case "finalrecord":return progress.shifted&&!progress.revealed;
    case "lifeexit":return progress.finalTalked;
    default:return true;
  }
}
let mouseDelta=0,mouseDeltaY=0,nearbyTarget=null,previousTime=performance.now();
const pressed=new Set();
const movementKeys=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);
window.addEventListener("resize",()=>renderer.resize());
window.addEventListener("keydown",event=>{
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
  if(event.code==="KeyG"&&nearbyTarget?.type==="glitchwall"){
    createHiddenDoor();return;
  }
  if(event.code==="KeyE"&&nearbyTarget){
    pressed.clear();openInteraction(nearbyTarget);return;
  }
  pressed.add(event.code);
});
window.addEventListener("keyup",event=>pressed.delete(event.code));
window.addEventListener("blur",()=>pressed.clear());
canvas.addEventListener("click",()=>{
  if(!reader.isOpen&&!arcade.isOpen&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.();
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
    if(nearbyTarget?.type==="ada"&&progress.finalTalked){
      nearbyTarget={...nearbyTarget,prompt:"E — ОСТАТЬСЯ С АДОЙ"};
    }
    reader.setHint(nearbyTarget);
  }else{
    nearbyTarget=null;reader.setHint(null);
  }
  mouseDelta=0;mouseDeltaY=0;
  const echoProgress=(Number(progress.metAda)+Number(progress.tetrisDone)+Number(progress.archiveRead)+Number(progress.revealed))/4;
  renderer.render(player,NOTES,FURNITURE,now/1000,nearbyTarget?.type==="ada"?nearbyTarget:null,echoProgress);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
