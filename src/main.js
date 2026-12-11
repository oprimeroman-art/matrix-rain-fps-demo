import { MAP, NOTES, FURNITURE, INTERACTABLES, EYE_HEIGHT, isSolid, setTile, moveAda, hideAda } from "./world.js?v=story5";
import { createPlayer, updatePlayer } from "./player.js";
import { MatrixRenderer } from "./renderer.js?v=story5";
import { NoteReader } from "./interaction.js?v=story5";
import { ArcadePanel } from "./arcade.js?v=story5";
import { Soundscape } from "./audio.js?v=story5";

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
const txt=(...lines)=>lines.join("\n");

const progress={
 metAda:false,note1Read:false,snakeDone:false,snakeLineRead:false,note2Read:false,
 terminal4Used:false,note3Read:false,vaseRead:false,note5Read:false,tetrisWon:false,
 tetrisDone:false,note6Read:false,note7Read:false,note8Read:false,note9Read:false,
 adaFebClosed:false,note10Read:false,adaDiagnosisClosed:false,terminal2LogRead:false,
 adaTerminalClosed:false,terminal2Used:false,note11Read:false,echoStarted:false,
 echoSeen:false,note12Read:false,noDoorEntered:false,noDoorResolved:false,
 noDoorAdaDone:false,optionalNoteRevealed:false,note14Read:false,note13Read:false,
 terminal3Read:false,note15Read:false,finalSpeechPlayed:false,finalSpeechClosed:false,
 ending:null,repeatCount:0,lastRepeatIndex:-1,endingSpeechClosed:false
};

const notes={
 adaFirst:{id:"ada-first-dialogue",title:"АДА",cue:"whisper",body:txt(
 "— Ты долго спал. Не вставай резко — тут пол не всегда под ногами, где ты его оставил.",
 "— Я Ада. Ты меня знаешь. Просто сначала вспомни, а потом спорь.",
 "— Здесь всё построено из твоего. Даже тишина.")},
 note1:{id:"jack-note-1",title:"ЗАПИСКА 01 // СПАВН",style:"typed",body:txt(
 "Меня зовут Джек. Мне 41 год. Я программист.",
 "Здесь тихо. Здесь нет окон, но есть свет. Свет без источника — это неправильно. Фиксирую, чтобы потом разобраться.",
 "Если я это записываю — значит, я считаю, что потом разберусь.",
 "Хорошо.")},
 snakeAda:{id:"ada-snake-dialogue",title:"АДА // ПОСЛЕ СБОЯ",cue:"whisper",body:txt(
 "— Ты играл по правилам. Тут правила существуют, чтобы их соблюдали.",
 "— А здесь — чтобы существовали. Чувствуешь разницу? Нет? Хорошо. Тогда пойдём, я покажу.")},
 note2:{id:"jack-note-2",title:"ЗАПИСКА 02 // ЗМЕЙКА",style:"typed",body:txt(
 "Змейка на стене. Играл в девяносто четвёртом, на «Спектруме» у соседа. Пространство не может само изобрести моё детство.",
 "Значит, это взято из меня.",
 "Всё это построено из моего. Какой-то склад чужих стен, набитый моими вещами.")},
 note3:{id:"jack-note-3",title:"ЗАПИСКА 03 // ТЕРМИНАЛ",style:"typed",body:txt(
 "Терминал. «Для продолжения нажмите 4». На клавиатуре нет цифры 4. Я нажал. Что-то ушло. Не знаю что.",
 "Здесь всё общается со мной через то, чего нет. Как будто я — не клиент этой системы. Как будто я — её данные.",
 "Смешно. Продолжаю записывать.")},
 note4:{id:"jack-note-4",title:"ЗАПИСКА 04 // ВАЗА",style:"typed",cue:"glass",body:txt(
 "Ваза на столе. Красная. Мама держала в ней гвоздики до девяносто восьмого, потом перестала: за цветами стало некому ходить.",
 "Я не помнил этого двадцать лет. Я не мог помнить этого двадцать лет.",
 "Здесь хранится всё, что я забыл. Вопрос, который я не записал вслух, потому что рука не тянулась: если это всё — из меня, то где здесь я сам?")},
 note5:{id:"jack-note-5",title:"ЗАПИСКА 05 // РЕЗЕРВНАЯ КОПИЯ",style:"typed",body:txt(
 "Двадцать лет я писал системы резервного копирования. Маленькие, скучные, надёжные. Люди платили мне за то, чтобы их не терялось.",
 "Я никому не говорил, почему выбрал эту специальность. Ада знала. Ада всегда знала.",
 "Я боялся терять. С детства. И вот я стою внутри хранилища, где не теряется ничего.",
 "Уговорили. Плохой аргумент.")},
 adaCheat:{id:"ada-cheat-dialogue",title:"АДА // ВНЕ ПОЛЯ",cue:"whisper",body:txt(
 "— Ну вот. Крест за пределами поля. Одиннадцать лет было, а помнишь?",
 "— Не смотри так. Это не трюк. Это единственное, чему я тебя научила.")},
 adaMiddle:{id:"ada-middle-dialogue",title:"АДА // ОГОВОРКА",cue:"whisper",body:txt(
 "— Ты быстро учишься ломать. Это меня когда-то в тебе пугало.",
 "— Ясно. «Когда-то». Забудь, что я это сказала.")},
 note6:{id:"jack-note-6",title:"ЗАПИСКА 06 // ДВОР",style:"typed",body:txt(
 "Мы познакомились в девяносто четвёртом. Ей было одиннадцать, мне одиннадцать. Она обыграла меня в «крестики-нолики», поставив крест за пределами поля. Я сказал: так нельзя. Она сказала: где написано?",
 "Я проверил. Нигде не было написано.",
 "Тридцать лет она жила по этому принципу, а я — по правилам, которых никто не писал. Мы сходились, как плюс и минус.",
 "Эта комната — наш двор. Ничего не совпадает, и всё совпадает.")},
 note7:{id:"jack-note-7",title:"ЗАПИСКА 07 // ВОСКРЕСЕНЬЯ",style:"typed",body:txt(
 "Воскресенья. Тридцать лет — по звонку в воскресенье. Без повода, без напоминаний. Она звонила первой, всегда.",
 "Я однажды посчитал: около полутора тысяч звонков. Полтора раза я жаловался, что она звонит слишком часто.",
 "Полтора раза. Я даже помню какие.")},
 note8:{id:"jack-note-8",title:"ЗАПИСКА 08 // МАРТ",style:"glitch",body:txt(
 "Ада. Ада Л. Дружили с девяносто четвёртого. Тридцать лет. Она знала меня до того, как я стал этим — взрослым, уставшим, с тремя брошенными проектами и привычкой молчать.",
 "Она умерла. В марте двадцать третьего. Быстро, как выключили свет.",
 "Я не пошёл на похороны. Сказал всем, что командировка. Сидел дома и смотрел в стену. Три дня. Это я помню хорошо. Стена была пустая. Эта стена — не пустая.",
 "Зачем я это записываю.")},
 note9:{id:"jack-note-9",title:"ЗАПИСКА 09 // ФЕВРАЛЬСКИЙ ЗВОНОК",style:"glitch",body:txt(
 "Последний раз она звонила в феврале. Поздно вечером. Я увидел звонок, отложил телефон: «Потом перезвоню, я в работе».",
 "Потом — это было март.",
 "Я не взял трубку. У меня есть оправдание? У меня есть работа, дедлайн, четверг и целый список причин. Ни одна не стоит её голоса.",
 "Я могу всё это стереть? Здесь можно стирать. Я пробовал. Не стирается.",
 "Правильно. Не должно стираться.")},
 adaFebruary:{id:"ada-february-dialogue",title:"АДА // ФЕВРАЛЬ",cue:"whisper",body:txt(
 "— Я знаю про февраль.",
 "— Джек, если бы ты взял трубку, ты бы услышал «всё хорошо» тем же голосом, каким я говорила это полгода. Ты бы ничего не изменил. Ты просто стал бы виноватым на день раньше.",
 "— Так что не надо эту боль таскать. Она тяжелее, чем я была.")},
 note10:{id:"jack-note-10",title:"ЗАПИСКА 10 // КУХНЯ АДЫ",style:"typed",body:txt(
 "Её кухня. Кружка с отбитой ручкой, она держала её большим пальцем и говорила, что так даже удобнее.",
 "Потом я узнал остальное. Сестра Ады рассказала через полгода, на кухне, тихо. Диагноз был известен с осени двадцать второго. Сердце. За полгода до.",
 "Она знала и молчала. Полгода воскресных звонков — «всё хорошо, у тебя как?» — и она знала.",
 "Она молчала, чтобы не грузить. Как учили. Как мы оба умели.",
 "Я молчал три дня у стены. Она молчала полгода. Мы, оказывается, всю жизнь молчали наперегонки.")},
 adaDiagnosis:{id:"ada-diagnosis-dialogue",title:"АДА // ЕЁ КУХНЯ",cue:"whisper",body:txt(
 "— Да, я знала. С осени.",
 "— Полгода я звонила по воскресеньям и говорила «всё хорошо» — и это была не ложь. Это была последняя вещь, которую я тебе могла дать: спокойные воскресенья.",
 "— Ты бы стал грузиться. А ты грузишься красиво, но долго. У меня не было полгода на твой долгий груз.",
 "— Молчание — это не всегда стена, Джек. Иногда это крыша.")},
 terminal2Log:{id:"terminal-ada-03-log",title:"ВВЕДИТЕ ПАРОЛЬ // ACCESS DENIED",style:"typed",body:txt(
 'SYSTEM LOG: USER JACK_D. ATTEMPTED ACCESS TO MEMORY SECTOR "ADA_03". DENIED.',
 'REASON: SECTOR MARKED AS "EXTERNAL". USER MARKED AS "DATA".',
 "SUGGESTION: RETURN TO LIMBO CORE.")},
 adaTerminal:{id:"ada-terminal-dialogue",title:"АДА // ГОЛОС ИЗ ДИНАМИКА",cue:"whisper",body:txt(
 "— Видишь? Даже система знает, что я для тебя — снаружи.",
 "— Ты можешь переписать весь этот код, Джек, но ты не можешь сделать меня частью твоей памяти.",
 "— Потому что я была в твоей жизни, а не в твоей голове.")},
 note11:{id:"jack-note-11",title:"ЗАПИСКА 11 // USER: DATA",style:"glitch",body:txt(
 "Лог называют меня данными. USER: DATA. SECTOR ADA_03: EXTERNAL.",
 "Система права и не права одновременно. Она была внешней жизнью. Но теперь она внутри, и система это видит, и система злится.",
 "Системы не умеют злиться. Значит, это не система.",
 "Значит, кто-то из нас двоих врёт.")},
 adaEcho:{id:"ada-corridor-echo",title:"АДА // ЭХО В КОРИДОРЕ",cue:"whisper",body:txt(
 "— Ты думаешь, ты ищешь выход.",
 "— А ты просто ищешь место, где можно снова стать тем, кто не подвёл.",
 "— Здесь нет таких мест, Джек. Но я могу постоять с тобой там, где ты сейчас.")},
 note12:{id:"jack-note-12",title:"ЗАПИСКА 12 // ОСЕНЬ",style:"glitch",body:txt(
 "Осень двадцать третьего. Я наконец поехал на кладбище. Полгода не мог. Сказал себе: «Взрослый человек, съезди».",
 "Дождь. Переход. Гудок.",
 "Всё, что было дальше, я не помню, потому что всё, что было дальше — это здесь.",
 "Дверь, которую можно открыть только изнутри. Я начинаю понимать, изнутри чего.")},
 adaDoorless:{id:"ada-doorless-dialogue",title:"АДА // КОМНАТА БЕЗ ДВЕРЕЙ",cue:"whisper",body:txt(
 "— Ты ищешь дверь, потому что так учили.",
 "— В жизни не всегда есть дверь. Иногда есть только решение остаться или уйти.",
 "— Ты стоишь здесь, потому что боишься, что если выйдешь, ты забудешь меня.",
 "— Джек, я не боюсь быть забытой. Я боюсь, что ты забудешь себя, пока будешь меня помнить.")},
 repeatAda:[
  {id:"ada-repeat-1",title:"АДА",body:"— Иди уже. Я никуда не денусь. Это, так сказать, моя профессия."},
  {id:"ada-repeat-2",title:"АДА",body:"— Спроси что-нибудь настоящее. У нас с тобой было тридцать лет, а ты со мной здороваешься."},
  {id:"ada-repeat-3",title:"АДА",body:"— Тише. Слушай стены. Иногда они повторяют за нами. Иногда — вместо нас."}
 ],
 note13:{id:"jack-note-13",title:"ЗАПИСКА 13 // ВЫХОД",style:"fragment",body:txt(
 "выход есть. дверь, которую можно открыть только изнутри.",
 "я помню теперь всё. я помню дорогу, дождь, гудок. я помню, что я там, не здесь.",
 "2024-й. я в коме. где-то есть машина, которая дышит за меня, и она дышит.",
 "это лимб. мой лимб. и она здесь не потому, что я её вспомнил.",
 "она здесь, потому что её больше негде быть.")},
 terminal3:{id:"terminal-final-integrity",title:"INTEGRITY CHECK // HOST",style:"typed",body:txt(
 "INTEGRITY CHECK: 84%… 61%… 47%…",
 "WARNING: HOST UNSTABLE. DECISION WINDOW: OPEN.",
 "DOOR OR STAY. THERE IS NO THIRD STATE. THERE NEVER WAS.")},
 note14:{id:"jack-note-14",title:"ЗАПИСКА 14 // МОЖНО ОСТАТЬСЯ",style:"typed",body:txt(
 "Здесь можно не выходить. Здесь ничего не болит, ничего не кончается, воскресенье длится вечно.",
 "Я знаю людей, которые хотели бы такое место. Я сам хотел.",
 "Но место, где ничего не кончается, — это место, где ничего не было. А у меня было. Тридцать лет воскресных звонков.",
 "Я помню цену. Иду дальше.")},
 note15:{id:"jack-note-15",title:"ЗАПИСКА 15 // АДА",style:"fragment",body:txt(
 "ада.",
 "я молчал тридцать лет. не потому что не было слов — потому что думал, мы оба поймём без слов. это была моя самая старая ошибка. я повторял её годами.",
 "вот слова, которые я должен был сказать тогда, в феврале, в трубку, пока ещё можно было:",
 "ты была вся моя внешняя жизнь. всё, что во мне не про код — это ты.")},
 terminal4:{id:"terminal-final-warning",title:"SYSTEM // SEQUENCE REQUIRED",style:"typed",body:txt(
 "СНАЧАЛА ОНА. ПОТОМ ДВЕРЬ.",
 "ПОРЯДОК ВАЖЕН.")},
 adaFinal:{id:"ada-final-dialogue",title:"АДА // ПОСЛЕДНИЙ РАЗ",cue:"whisper",body:txt(
 "— Я знаю, что ты нашёл записку. Про март. И про февраль.",
 "— Я не виню тебя. Хочешь, пообещаем друг другу: молчание — больше не наша валюта? Одно слово стоит звонка. Одно слово.",
 "— Ты всегда молчал в правильные моменты. Это твоё лучшее качество и единственное, которое я у тебя не оспаривала. Но выходить надо с открытым ртом, Джек. Хоть раз.")},
 adaEnding:{id:"ada-ending-dialogue",title:"АДА // У ПОРОГА",cue:"whisper",body:txt(
 "— Дальше ты пойдёшь один. Не потому что я не могу. Потому что это не мой выход.",
 "— У тебя есть дверь и есть я. Не по злому умыслу — просто так устроено. Никто не виноват.",
 "— Я буду ждать тебя так же, как ты ждал меня три дня, глядя в стену. Это не упрёк. Это просто то, как мы оба умеем ждать.")}
};

const lastWords=txt(
 "ада.",
 "я молчал тридцать лет. не потому что не было слов — потому что думал, мы оба поймём без слов. это была моя самая старая ошибка. я повторял её годами.",
 "вот слова, которые я должен был сказать тогда, в феврале, в трубку, пока ещё можно было:",
 "ты была вся моя внешняя жизнь. всё, что во мне не про код — это ты.");
const endingWords={
 life:txt(
  "Машина дышит за меня. Я помню, как это называется: я ещё не всё отработал.",
  "Ада останется здесь. Здесь тихо, и здесь всё из меня — значит, она не одна.",
  "Я выхожу. Это не победа и не проигрыш. Это просто воскресенье, которое когда-нибудь кончится."),
 stay:txt(
  "Дверь закрывается так тихо, что я слышу, как она закрывается.",
  "Это мой код. Я его написал сам — всю жизнь, каждым днём. Теперь он досчитывает до конца, и это правильно: программу дописывает её автор.",
  "Здесь тихо. Но впервые за тридцать лет мне есть кого позвать, и я зову.")
};

function showNote(note){sound.cue(note.cue||"paper");reader.open(note);}
function rebuild(){renderer.rebuildScene();}
function worldShift(cue="shift"){sound.cue(cue);flicker();rebuild();}
function reveal(id){const n=NOTES.find(n=>n.id===id);if(n)n.visible=true;}
function hideNote(id){const n=NOTES.find(n=>n.id===id);if(n)n.visible=false;}
function revealOptionalNote(){
 const note=NOTES.find(n=>n.id==="jack-note-14");
 const target=INTERACTABLES.find(t=>t.type==="note14");
 const places=[
  {x:2.04,y:27.2,wall:"west",tx:2.58,ty:27.2},
  {x:2.04,y:33.45,wall:"west",tx:2.58,ty:33.45}
 ];
 const place=places[Math.floor(Math.random()*places.length)];
 if(note){note.x=place.x;note.y=place.y;note.wall=place.wall;note.visible=true;}
 if(target){target.x=place.tx;target.y=place.ty;}
}
function setDoor(cells,open){for(const [x,y] of cells)setTile(x,y,open);worldShift(open?"door-open":"door-close");}
function placeAda(x,y,fx,fy){
 moveAda(x,y);
 const ada=NOTES.find(n=>n.id==="ada-echo");
 if(ada)ada.facing=[fx,fy];
 for(const target of INTERACTABLES){
  if(target.type==="ada-repeat"||target.type==="ada-final"){target.x=x;target.y=y;}
 }
}
function hideAdaNow(){hideAda();sound.cue("ada-disappear");}
function flicker(){
 document.body.classList.remove("system-flicker");
 void document.body.offsetWidth;
 document.body.classList.add("system-flicker");
}
function placeAdaNearPlayer(){
 const side=player.angle+Math.PI/2;
 const x=player.x+Math.cos(side)*1.45,y=player.y+Math.sin(side)*1.45;
 placeAda(x,y,player.x-x,player.y-y);
}
function openTerminal4Route(){setDoor([[10,6],[11,6]],true);}
function unlockTerminal4(){
 reveal("jack-note-3");
 for(const [x,y] of [[14,3],[17,6],[18,6]])setTile(x,y,true);
 worldShift();
}
function openApartment(){setDoor([[6,10],[7,10]],true);}
function openArchive(){for(const [x,y] of [[12,12],[13,12],[20,13],[21,13]])setTile(x,y,true);worldShift();}
function openChildhood(){reveal("jack-note-6");setDoor([[29,13],[30,13]],true);}
function openAdult(){reveal("jack-note-7");for(const [x,y] of [[34,16],[35,16],[34,17],[35,17]])setTile(x,y,true);worldShift();}
function openKitchen(){setDoor([[29,20],[30,20]],true);}
function openServer(){setDoor([[20,20],[21,20]],true);}
function openRain(){setDoor([[12,20],[13,20]],true);}
function openDoorless(){for(const [x,y] of [[8,23],[9,23],[8,24],[9,24]])setTile(x,y,true);worldShift();}

function endGame(choice){
 if(progress.ending)return;
 progress.ending=choice;
 const overlay=document.getElementById("endingOverlay");
 document.getElementById("endingMark").textContent="DEAD NODE";
 document.getElementById("endingTitle").textContent="DEAD NODE";
 document.getElementById("endingText").textContent=lastWords+"\n\n"+endingWords[choice];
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
  case "note2":return progress.snakeLineRead&&!progress.note2Read;
  case "terminal4":return progress.note2Read&&!progress.terminal4Used;
  case "note3":return progress.terminal4Used&&!progress.note3Read;
  case "vase":return progress.note3Read&&!progress.vaseRead;
  case "note5":return progress.vaseRead&&!progress.note5Read;
  case "tetris":return progress.note5Read&&!progress.tetrisDone;
  case "note6":return progress.tetrisDone&&!progress.note6Read;
  case "note7":return progress.note6Read&&!progress.note7Read;
  case "note8":return progress.note7Read&&!progress.note8Read;
  case "note9":return progress.note8Read&&!progress.note9Read;
  case "note10":return progress.adaFebClosed&&!progress.note10Read;
  case "terminal2":return progress.adaDiagnosisClosed&&!progress.terminal2Used;
  case "note11":return progress.terminal2Used&&!progress.note11Read;
  case "note12":return progress.echoSeen&&!progress.note12Read;
  case "ada-repeat":return progress.noDoorAdaDone;
  case "note14":return progress.optionalNoteRevealed&&!progress.note14Read;
  case "note13":return progress.noDoorResolved&&!progress.note13Read;
  case "terminal3":return progress.note13Read&&!progress.terminal3Read;
  case "note15":return progress.terminal3Read&&!progress.note15Read;
  case "ada-final":return progress.note15Read&&!progress.finalSpeechPlayed;
  case "endingdoor":return progress.note15Read;
  default:return false;
 }
}

reader.onClose=note=>{
 switch(note.id){
  case "ada-first-dialogue":
   progress.metAda=true;sound.startAmbient();break;
  case "jack-note-1":
   progress.note1Read=true;hideNote(note.id);break;
  case "ada-snake-dialogue":
   progress.snakeLineRead=true;hideAdaNow();reveal("jack-note-2");openTerminal4Route();break;
  case "jack-note-2":
   progress.note2Read=true;hideNote(note.id);break;
  case "jack-note-3":
   progress.note3Read=true;hideNote(note.id);reveal("jack-note-4");break;
  case "jack-note-4":
   progress.vaseRead=true;reveal("jack-note-5");openApartment();break;
  case "jack-note-5":
   progress.note5Read=true;hideNote(note.id);openArchive();break;
  case "ada-cheat-dialogue":
   showNote(notes.adaMiddle);break;
  case "ada-middle-dialogue":
   progress.tetrisDone=true;hideAdaNow();openChildhood();break;
  case "jack-note-6":
   progress.note6Read=true;hideNote(note.id);reveal("jack-note-7");openAdult();break;
  case "jack-note-7":
   progress.note7Read=true;hideNote(note.id);reveal("jack-note-8");break;
  case "jack-note-8":
   progress.note8Read=true;hideNote(note.id);reveal("jack-note-9");break;
  case "jack-note-9":
   progress.note9Read=true;hideNote(note.id);placeAdaNearPlayer();showNote(notes.adaFebruary);break;
  case "ada-february-dialogue":
   progress.adaFebClosed=true;hideAdaNow();reveal("jack-note-10");openKitchen();break;
  case "jack-note-10":
   progress.note10Read=true;hideNote(note.id);placeAdaNearPlayer();showNote(notes.adaDiagnosis);break;
  case "ada-diagnosis-dialogue":
   progress.adaDiagnosisClosed=true;hideAdaNow();openServer();sound.setMood("sad");break;
  case "terminal-ada-03-log":
   progress.terminal2LogRead=true;showNote(notes.adaTerminal);break;
  case "ada-terminal-dialogue":
   progress.adaTerminalClosed=true;progress.terminal2Used=true;hideAdaNow();reveal("jack-note-11");break;
  case "jack-note-11":
   progress.note11Read=true;hideNote(note.id);openRain();break;
  case "ada-corridor-echo":
   progress.echoSeen=true;hideAdaNow();reveal("jack-note-12");break;
  case "jack-note-12":
   progress.note12Read=true;hideNote(note.id);openDoorless();break;
  case "ada-doorless-dialogue":
   progress.noDoorAdaDone=true;sound.setMood("sad");break;
  case "jack-note-14":
   progress.note14Read=true;hideNote(note.id);break;
  case "jack-note-13":
   progress.note13Read=true;hideNote(note.id);reveal("terminal-final-integrity");break;
  case "terminal-final-integrity":
   progress.terminal3Read=true;reveal("jack-note-15");break;
  case "jack-note-15":
   progress.note15Read=true;hideNote(note.id);placeAda(10.5,34.45,player.x-10.5,player.y-34.45);sound.cue("ada-appear");break;
  case "terminal-final-warning":
   showNote(notes.adaFinal);break;
  case "ada-final-dialogue":
   progress.finalSpeechClosed=true;hideAdaNow();sound.setMood("final");showNote(notes.adaEnding);break;
  case "ada-ending-dialogue":
   progress.endingSpeechClosed=true;break;
 }
};

function openInteraction(target){
 switch(target.type){
  case "ada-first":showNote(notes.adaFirst);break;
  case "note1":showNote(notes.note1);break;
  case "snake":
   arcade.open("snake",completed=>{
    if(completed&&!progress.snakeDone){progress.snakeDone=true;flicker();showNote(notes.snakeAda);}
   });
   break;
  case "note2":showNote(notes.note2);break;
  case "terminal4":
   arcade.open("terminal",success=>{
    if(success&&!progress.terminal4Used){progress.terminal4Used=true;unlockTerminal4();showNote(notes.note3);}
   });
   break;
  case "note3":showNote(notes.note3);break;
  case "vase":showNote(notes.note4);break;
  case "note5":showNote(notes.note5);break;
  case "tetris":
   arcade.open("tetris",completed=>{
    if(completed&&!progress.tetrisWon){
     progress.tetrisWon=true;
     placeAda(25.35,13.2,1,0);
     sound.cue("ada-appear");
     showNote(notes.adaCheat);
    }
   });
   break;
  case "note6":showNote(notes.note6);break;
  case "note7":showNote(notes.note7);break;
  case "note8":showNote(notes.note8);break;
  case "note9":showNote(notes.note9);break;
  case "note10":showNote(notes.note10);break;
  case "terminal2":showNote(notes.terminal2Log);break;
  case "note11":showNote(notes.note11);break;
  case "note12":showNote(notes.note12);break;
  case "ada-repeat":{
   const choices=notes.repeatAda;
   let index=Math.floor(Math.random()*choices.length);
   if(index===progress.lastRepeatIndex)index=(index+1+Math.floor(Math.random()*(choices.length-1)))%choices.length;
   progress.lastRepeatIndex=index;progress.repeatCount++;
   showNote(choices[index]);break;
  }
  case "note14":showNote(notes.note14);break;
  case "note13":showNote(notes.note13);break;
  case "terminal3":showNote(notes.terminal3);break;
  case "note15":showNote(notes.note15);break;
  case "ada-final":
   progress.finalSpeechPlayed=true;showNote(notes.adaFinal);break;
  case "endingdoor":
   if(!progress.finalSpeechPlayed){progress.finalSpeechPlayed=true;showNote(notes.terminal4);}
   else if(progress.finalSpeechClosed&&progress.endingSpeechClosed)endGame(target.choice);
   break;
 }
 if(document.pointerLockElement===canvas)document.exitPointerLock();
}

let corridorEchoTimers=[];
function startCorridorEcho(){
 if(progress.echoStarted)return;
 progress.echoStarted=true;
 placeAda(7.35,20.45,-1,0);
 sound.cue("rain");sound.cue("flicker");flicker();
 corridorEchoTimers.push(setTimeout(()=>{hideAdaNow();},850));
 corridorEchoTimers.push(setTimeout(()=>{
  if(progress.ending||reader.isOpen)return;
  let spot=null;
  for(const distance of [1.45,1.15,.85]){
   const x=player.x+Math.cos(player.angle)*distance;
   const y=player.y+Math.sin(player.angle)*distance;
   if(!isSolid(x,y)){spot={x,y};break;}
  }
  if(!spot)spot={x:player.x-Math.cos(player.angle)*1.0,y:player.y-Math.sin(player.angle)*1.0};
  placeAda(spot.x,spot.y,player.x-spot.x,player.y-spot.y);
  sound.cue("ada-appear");showNote(notes.adaEcho);
 },3850));
}
let noDoorEnteredAt=0,noDoorWait=0,lastNoDoorX=null,lastNoDoorY=null;
function updateStoryTriggers(dt,now){
 if(progress.note11Read&&!progress.echoStarted&&player.x<13.8&&player.x>6.1&&player.y>18&&player.y<23)startCorridorEcho();
 if(progress.note12Read&&!progress.noDoorEntered&&player.x>2&&player.x<12&&player.y>25.55&&player.y<30){
  progress.noDoorEntered=true;noDoorEnteredAt=now;noDoorWait=0;lastNoDoorX=player.x;lastNoDoorY=player.y;
  for(const [x,y] of [[8,23],[9,23],[8,24],[9,24]])setTile(x,y,false);
  worldShift("door-close");
 }
 if(progress.noDoorEntered&&!progress.noDoorResolved){
  const centred=Math.hypot(player.x-6.7,player.y-27.1)<.82;
  const still=lastNoDoorX!==null&&Math.hypot(player.x-lastNoDoorX,player.y-lastNoDoorY)<.012;
  noDoorWait=centred&&still?noDoorWait+dt:0;
  lastNoDoorX=player.x;lastNoDoorY=player.y;
  if(noDoorWait>=5){
   progress.noDoorResolved=true;reveal("jack-note-13");
   for(const [x,y] of [[6,30],[7,30],[6,31],[7,31]])setTile(x,y,true);
   worldShift("door-open");
   placeAda(7.8,27.15,-1,0);sound.cue("ada-appear");
   showNote(notes.adaDoorless);
  }
 }
 if(progress.noDoorEntered&&!progress.optionalNoteRevealed&&now-noDoorEnteredAt>18000&&player.y>=25&&player.y<30){
  progress.optionalNoteRevealed=true;revealOptionalNote();sound.cue("screen-on");
 }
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
 if(event.code==="KeyE"&&nearbyTarget){pressed.clear();openInteraction(nearbyTarget);return;}
 pressed.add(event.code);
});
window.addEventListener("keyup",event=>pressed.delete(event.code));
window.addEventListener("blur",()=>pressed.clear());
canvas.addEventListener("click",()=>{
 if(!progress.ending)sound.startAmbient();
 if(!reader.isOpen&&!arcade.isOpen&&!progress.ending&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.();
});
document.addEventListener("mousemove",event=>{
 if(document.pointerLockElement===canvas&&!reader.isOpen&&!arcade.isOpen){mouseDelta+=event.movementX;mouseDeltaY+=event.movementY;}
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
  const targetAngle=Math.atan2(dy,dx),horizontalError=Math.abs(angleDifference(targetAngle,player.angle));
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
 if(!reader.isOpen&&!arcade.isOpen&&!progress.ending)updatePlayer(player,getInput(),deltaTime,isSolid);
 updateStoryTriggers(deltaTime,now);
 if(!reader.isOpen&&!arcade.isOpen&&!progress.ending){
  nearbyTarget=findNearbyTarget();reader.setHint(nearbyTarget);
 }else{nearbyTarget=null;reader.setHint(null);}
 mouseDelta=0;mouseDeltaY=0;
 const echoProgress=(Number(progress.metAda)+Number(progress.note6Read)+Number(progress.note9Read)+Number(progress.adaFebClosed)+Number(progress.note13Read))/5;
 renderer.render(player,NOTES,FURNITURE,now/1000,nearbyTarget,echoProgress);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
