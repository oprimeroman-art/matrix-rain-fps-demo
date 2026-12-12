import { MAP, NOTES, FURNITURE, INTERACTABLES, GATES, EYE_HEIGHT, MARKS, PLAYER_COLLISIONS, isSolid, setTile, moveAda, hideAda, setMemoryVisible, locationAt } from "./world.js?v=jackedit1";
import { createPlayer, updatePlayer, hasClearedGate } from "./player.js?v=jackedit1";
import { MenuBackdrop } from "./menu-backdrop.js?v=jackedit1";
import { MatrixRenderer } from "./renderer.js?v=jackedit1";
import { NoteReader } from "./interaction.js?v=jackedit1";
import { ArcadePanel } from "./arcade.js?v=jackedit1";
import { Soundscape } from "./audio.js?v=jackedit1";

import { clearInteractionRay, adaMark } from "./spatial.js?v=jackedit1";
import { STORY_TEXT } from "./story-text.js?v=jackedit1";

import {EN} from './story-en.js?v=jackedit1';
import {getLanguage,setLanguage,onLanguageChange,t,story as translatedStory,ui} from './i18n.js?v=jackedit1';
const canvas=document.getElementById("world");
const player=createPlayer();
let renderer;
try{renderer=new MatrixRenderer(canvas,MAP);}
catch(error){const isWebGL=/webgl/i.test(error.message);const message=translatedStory(isWebGL?"error-02":"error-01")?.body||"Не удалось запустить 3D: [сообщение об ошибке]";document.body.textContent=message.replace("[сообщение об ошибке]",error.message);throw error;}

const reader=new NoteReader();
const arcade=new ArcadePanel();
const sound=new Soundscape();
sound.loadMedia("./media.json?v=jackedit1");
reader.onClose=()=>sound.stopVoice();
arcade.onTerminalPress=()=>sound.cue("terminal");
arcade.onCue=name=>sound.cue(name);
arcade.onGuidance=part=>sound.playVoice("ada-modem-intro-"+part);
arcade.onTetrisNudge=()=>sound.playVoice("ada-tetris-nudge");
arcade.onAssistance=mode=>{if(["dialup","lan","route","bbs","homepage"].includes(mode))stageModemHelp(mode);};
arcade.onClose=mode=>{if(["dialup","lan","route","bbs","homepage","tetris"].includes(mode))sound.stopVoice();};
const txt=(...lines)=>lines.join("\n");

const progress={
 metAda:false,adaAvailable:true,adaDialogue:null,
 note1Read:false,snakeDone:false,snakeLineRead:false,note2Read:false,
 terminal4Used:false,note3Read:false,vaseRead:false,note5Read:false,
 tetrisWon:false,tetrisDone:false,note6Read:false,note7Read:false,note8Read:false,note9Read:false,
 adaFebClosed:false,note10Read:false,adaDiagnosisClosed:false,
 terminal2LogRead:false,adaTerminalClosed:false,terminal2Used:false,note11Read:false,
 note12Read:false,echoSeen:false,noDoorEntered:false,noDoorResolved:false,noDoorAdaDone:false,
 optionalNoteRevealed:false,note14Read:false,note13Read:false,terminal3Read:false,note15Read:false,
 finalSpeechClosed:false,endingSpeechClosed:false,ending:null,repeatCount:0,lastRepeatIndex:-1,
 internetUnlocked:false,dialupDone:false,lanDone:false,routeDone:false,bbsDone:false,homepageDone:false
};

const notes={
 "adaFirst": {
  "id": "ada-first-dialogue",
  "title": "АДА",
  "cue": "whisper",
  "body": "Не удивляйся. Не делай быстрых движений. Ты Джек. Ты дома.\n\nЕсли это можно назвать домом.\n\nЯ Ада. Ты меня знаешь. Много лет знаешь. Вспоминай, а потом спорь.\n\nЗдесь всё построено из частей тебя. Даже тишина."
 },
 "note1": {
  "id": "jack-note-1",
  "title": "ЗАПИСКА 01 // СПАВН",
  "style": "typed",
  "body": "Меня зовут Джек. Мне 41 год. Я работаю программистом. Что-то про базы данных.\n\nЗдесь тихо. Здесь нет окон, но есть свет. Свет без источника — это неправильно. Фиксирую, чтобы потом разобраться.\n\nЕсли я это записываю — значит, я считаю, что потом разберусь.\n\nХорошо. Но есть ощущение, что я тут уже не первый раз."
 },
 "adaLanSuccess": {
  "id": "ada-lan-success",
  "title": "АДА",
  "body": "Я тоже помню эти провода под ковром.. Как бы ты не старался их спрятать.\nЯ об них всё равно спотыкалась."
 },
 "adaFourGuidance": {
  "id": "ada-terminal-four-guidance",
  "title": "АДА",
  "body": "На этом терминале нет кнопки 4...\n\nНо у тебя она есть, Джек.\n\nПросто нажми."
 },
 "adaSnakeInvite": {
  "id": "ada-snake-invitation",
  "title": "АДА",
  "body": "Помнишь мы играли в змейку? В девяносто четвертом. На «Спектруме» у соседа.\n\nОна на стене. Поиграй."
 },
 "snakeAda": {
  "id": "ada-snake-dialogue",
  "title": "АДА // ПОСЛЕ СБОЯ",
  "cue": "whisper",
  "body": "— Ты играл по правилам. Тут правила существуют, чтобы их соблюдали.\n— А здесь — чтобы существовали. Чувствуешь разницу? Нет? Хорошо. Тогда пойдём, я покажу."
 },
 "note2": {
  "id": "jack-note-2",
  "title": "ЗАПИСКА 02 // ЗМЕЙКА",
  "style": "typed",
  "body": "Змейка на стене. Играл в девяносто четвёртом, на «Спектруме» у соседа. Пространство не может само изобрести моё детство.\n\nЗначит, это взято из меня.\n\nВсё это построено из моего. Какой-то склад чужих стен, набитый моими вещами."
 },
 "note3": {
  "id": "jack-note-3",
  "title": "ЗАПИСКА 03 // ТЕРМИНАЛ",
  "style": "typed",
  "body": "«Для продолжения нажмите 4». На клавиатуре нет цифры 4. Но я нажал ее. Или кто-то нажал ее. И получилось. Что получилось? Не знаю что.\n\nЗдесь всё общается со мной через то, чего нет. Как будто я — не клиент этой системы. Как будто я — её данные.\n\nЗабавно."
 },
 "note4": {
  "id": "jack-note-4",
  "title": "ЗАПИСКА 04 // ВАЗА",
  "style": "typed",
  "cue": "glass",
  "body": "Ваза на столе. Я ее помню. Она красная. Не как тут.\n\nМама держала в ней гвоздики до девяносто восьмого, потом перестала: за цветами стало некому ходить.\n\nЯ не помнил этого двадцать лет. Я не мог помнить этого двадцать лет.\n\nЗдесь в этом мире хранится всё, что я забыл. Или не хотел помнить.\n\nВопрос, который я не записал, опять появился. Обычно это называют Дежавю. Почему я не смог тогда?\n\nПотому что рука не тянулась? Или это всё — из меня?\n\nА где же я сам?"
 },
 "note5": {
  "id": "jack-note-5",
  "title": "ЗАПИСКА 05 // РЕЗЕРВНАЯ КОПИЯ",
  "style": "typed",
  "body": "Двадцать лет я писал системы резервного копирования. Маленькие, скучные, надёжные. Люди платили мне за то, чтобы у них ничего не терялось.\n\nЯ никому не говорил, почему выбрал эту специальность. Даже себе.\n\nНо Ада знала. Ада всегда знала.\n\nЯ боялся терять. С детства. И вот я стою внутри хранилища, где не теряется ничего.\n\nДаже то что я сам хотел потерять и забыть.\n\n1 - 0 в пользу Ады. Плохой аргумент."
 },
 "adaCheat": {
  "id": "ada-cheat-dialogue",
  "title": "АДА",
  "cue": "whisper",
  "body": "Ну вот. Крест за пределами поля. Одиннадцать лет было, а помнишь?\nНе смотри так. Это не трюк. Это единственное, чему я тебя научила.\n\nТы быстро учишься ломать. Это меня когда-то в тебе пугало.\nЯ сказала \"когда-то\". Чёрт. Забудь, что я это сказала."
 },
 "adaMiddle": {
  "id": "ada-middle-dialogue",
  "title": "АДА // ОГОВОРКА",
  "cue": "whisper",
  "body": "— Ты быстро учишься ломать. Это меня когда-то в тебе пугало.\n— Ясно. «Когда-то». Забудь, что я это сказала."
 },
 "note6": {
  "id": "jack-note-6",
  "title": "ЗАПИСКА 06 // ДВОР",
  "style": "typed",
  "body": "Мы познакомились в девяносто четвёртом. Ей было одиннадцать, мне тоже одиннадцать. Она обыграла меня в «крестики-нолики», поставив крест за пределами поля. Я сказал: так нельзя. Она сказала: где написано?\n\nЯ проверил. Нигде не было написано.\n\nТридцать лет она жила по этому принципу, а я — по правилам, которых никто не писал. Мы сходились, как плюс и минус.\n\nЭто место — наш двор. Ничего не совпадает, и всё совпадает. Удивительно."
 },
 "note7": {
  "id": "jack-note-7",
  "title": "ЗАПИСКА 07 // ВОСКРЕСЕНЬЯ",
  "style": "typed",
  "body": "Воскресенья... Тридцать лет — по звонку в воскресенье. Без повода, без напоминаний. Она звонила первой, всегда.\n\nЯ однажды посчитал: около полутора тысяч звонков. Два раза я жаловался, что она звонит слишком часто.\n\nДва раза. Я помню эти два раза."
 },
 "note8": {
  "id": "jack-note-8",
  "title": "ЗАПИСКА 08 // МАРТ",
  "style": "glitch",
  "body": "Ада. Аделаида. Мы дружили с девяносто четвёртого. Тридцать лет. Она знала меня до того, как я стал этим — взрослым, уставшим, с тремя брошенными проектами и привычкой молчать.\n\nОна умерла. В марте двадцать третьего. Быстро, будто выключили свет.\n\nЯ не пошёл на похороны. Сказал всем, что командировка. Сидел дома и смотрел в стену. Такую же черную. Три дня. Это я помню хорошо. Стена была пустая. Передо мной та же пустая черная стена.\n\nИ даже в воскресенье телефон не звонил."
 },
 "note9": {
  "id": "jack-note-9",
  "title": "ЗАПИСКА 09 // ФЕВРАЛЬСКИЙ ЗВОНОК",
  "style": "glitch",
  "body": "Последний раз она звонила в феврале. Поздно вечером. Я увидел звонок, отложил телефон: «Потом перезвоню, я в работе».\n\nПотом — это было март.\n\nЯ не взял трубку. У меня есть оправдание? У меня есть работа, дедлайн, четверг и целый список причин. Ни одна не стоит её голоса.\n\nЯ могу всё это стереть? Здесь можно стирать. Я пробовал. Это место можно взломать. Но это.... Это не стирается.\n\nПравильно. Не должно стираться."
 },
 "adaFebruary": {
  "id": "ada-february-dialogue",
  "title": "АДА // ФЕВРАЛЬ",
  "cue": "whisper",
  "body": "— Я знаю про февраль.\n— Джек, если бы ты взял трубку, ты бы услышал «всё хорошо» тем же голосом, каким я говорила это полгода. Ты бы ничего не изменил. Ты просто стал бы виноватым на день раньше.\n— Так что не надо эту боль таскать. Она тяжелее, чем я была."
 },
 "note10": {
  "id": "jack-note-10",
  "title": "ЗАПИСКА 10 // КУХНЯ АДЫ",
  "style": "typed",
  "body": "Её кухня. Кружка с отбитой ручкой, она держала её большим пальцем и говорила, что так даже удобнее.\n\nПотом я узнал остальное. Сестра Ады рассказала через полгода. Диагноз был известен с осени двадцать второго. Сердце. За полгода до.\n\nОна знала и молчала. Полгода воскресных звонков — «всё хорошо, у тебя как?» — и она знала.\n\nОна молчала, чтобы не грузить. Как учили. Как мы оба умели.\n\nЯ молчал три дня у стены. Она молчала полгода.\n\nМы, оказывается, всю жизнь молчали наперегонки."
 },
 "adaDiagnosis": {
  "id": "ada-diagnosis-dialogue",
  "title": "АДА // ЕЁ КУХНЯ",
  "cue": "whisper",
  "body": "— Да, я знала. С осени.\n— Полгода я звонила по воскресеньям и говорила «всё хорошо» — и это была не ложь. Это была последняя вещь, которую я тебе могла дать: спокойные воскресенья.\n— Ты бы стал грузиться. А ты грузишься красиво, но долго. У меня не было полгода на твой долгий груз.\n— Молчание — это не всегда стена, Джек. Иногда это крыша."
 },
 "terminal2Log": {
  "id": "terminal-ada-03-log",
  "title": "ВВЕДИТЕ ПАРОЛЬ // ACCESS DENIED",
  "style": "typed",
  "body": "SYSTEM LOG: USER JACK_D. ATTEMPTED ACCESS TO MEMORY SECTOR \"ADA_03\". DENIED.\nREASON: SECTOR MARKED AS \"EXTERNAL\". USER MARKED AS \"DATA\".\nSUGGESTION: RETURN TO LIMBO CORE."
 },
 "adaTerminal": {
  "id": "ada-terminal-dialogue",
  "title": "АДА // ГОЛОС ИЗ ДИНАМИКА",
  "cue": "whisper",
  "body": "— Видишь? Даже система знает, что я для тебя — снаружи.\n— Ты можешь переписать весь этот код, Джек, но ты не можешь сделать меня частью твоей памяти.\n— Потому что я была в твоей жизни, а не в твоей голове."
 },
 "note11": {
  "id": "jack-note-11",
  "title": "ЗАПИСКА 11 // USER: DATA",
  "style": "glitch",
  "body": "Лог называет меня данными. USER: DATA. SECTOR ADA_03: EXTERNAL.\n\nСистема права и не права одновременно. Она была внешней жизнью. Но теперь она внутри, и система это видит, и система злится.\n\nСистемы не умеют злиться. Значит, это не система.\n\nЗначит, кто-то из нас двоих врёт."
 },
 "adaEcho": {
  "id": "ada-corridor-echo",
  "title": "АДА // ЭХО В КОРИДОРЕ",
  "cue": "whisper",
  "body": "— Ты думаешь, ты ищешь выход.\n— А ты просто ищешь место, где можно снова стать тем, кто не подвёл.\n— Здесь нет таких мест, Джек. Но я могу постоять с тобой там, где ты сейчас."
 },
 "note12": {
  "id": "jack-note-12",
  "title": "ЗАПИСКА 12 // ОСЕНЬ",
  "style": "glitch",
  "body": "Осень двадцать третьего. Я наконец поехал на кладбище. Полгода не мог.Но потом сказал себе: «Ты взрослый человек, съезди».\n\nДождь. Переход. Гудок.\n\nВсё, что было дальше, я не помню."
 },
 "adaDoorless": {
  "id": "ada-doorless-dialogue",
  "title": "АДА // КОМНАТА БЕЗ ДВЕРЕЙ",
  "cue": "whisper",
  "body": "— Ты ищешь дверь, потому что так учили.\n— В жизни не всегда есть дверь. Иногда есть только решение остаться или уйти.\n— Ты стоишь здесь, потому что боишься, что если выйдешь, ты забудешь меня.\n— Джек, я не боюсь быть забытой. Я боюсь, что ты забудешь себя, пока будешь меня помнить."
 },
 "repeatAda": [
  {
   "id": "ada-repeat-1",
   "title": "АДА",
   "body": "— Иди уже. Я никуда не денусь. Это, так сказать, моя профессия."
  },
  {
   "id": "ada-repeat-3",
   "title": "АДА",
   "body": "— Тише. Слушай стены. Иногда они повторяют за нами. Иногда — вместо нас."
  }
 ],
 "note13": {
  "id": "jack-note-13",
  "title": "ЗАПИСКА 13 // ВЫХОД",
  "style": "fragment",
  "body": "Выход есть. дверь, которую можно открыть только изнутри.\n\nя помню теперь всё. я помню дорогу, дождь, гудок. я помню, что я там, не здесь.\n\n2024-й. я в коме. где-то есть система, которая дышит за меня, ко мне подключены трубки.\n\nЯ понял.\n\nэто лимб. мой лимб. и она здесь не потому, что я её вспомнил.\n\nона здесь, потому что её больше негде быть."
 },
 "terminal3": {
  "id": "terminal-final-integrity",
  "title": "INTEGRITY CHECK // HOST",
  "style": "typed",
  "body": "INTEGRITY CHECK: 84%… 61%… 47%…\nWARNING: HOST UNSTABLE. DECISION WINDOW: OPEN.\nDOOR OR STAY. THERE IS NO THIRD STATE. THERE NEVER WAS."
 },
 "note14": {
  "id": "jack-note-14",
  "title": "ЗАПИСКА 14 // МОЖНО ОСТАТЬСЯ",
  "style": "typed",
  "body": "Здесь можно не выходить. Здесь ничего не болит, ничего не кончается, воскресенье длится вечно.\n\nЯ знаю людей, которые хотели бы такое место. Я сам хотел.\n\nНо место, где ничего не кончается, — это место, где ничего не было. А у меня было. Тридцать лет воскресных звонков.\n\nЯ помню цену. Иду дальше. Или не иду?\n\nНужно постоять с Адой. Хотя бы тут."
 },
 "note15": {
  "id": "jack-note-15",
  "title": "ЗАПИСКА 15 // АДА",
  "style": "fragment",
  "body": "Ада.\n\nя молчал тридцать лет. не потому что не было слов — потому что думал, что мы оба поймём без слов. это была моя самая главная ошибка. и эту ошибку я повторял годами.\n\nвот слова, которые я должен был сказать тогда, в феврале, в трубку, пока ещё можно было:\n\nты была вся моя внешняя жизнь.\n\nя понял это слишком поздно."
 },
 "terminal4": {
  "id": "terminal-final-warning",
  "title": "SYSTEM // SEQUENCE REQUIRED",
  "style": "typed",
  "body": "СНАЧАЛА ОНА. ПОТОМ ДВЕРЬ.\nПОРЯДОК ВАЖЕН."
 },
 "adaFinal": {
  "id": "ada-final-dialogue",
  "title": "АДА // ПОСЛЕДНИЙ РАЗ",
  "cue": "whisper",
  "body": "— Я знаю, что ты нашёл записку. Про март. И про февраль.\n— Я не виню тебя. Хочешь, пообещаем друг другу: молчание — больше не наша валюта? Одно слово стоит звонка. Одно слово.\n— Ты всегда молчал в правильные моменты. Это твоё лучшее качество и единственное, которое я у тебя не оспаривала. Но выходить надо с открытым ртом, Джек. Хоть раз."
 },
 "adaEnding": {
  "id": "ada-ending-dialogue",
  "title": "АДА // У ПОРОГА",
  "cue": "whisper",
  "body": "— Дальше ты пойдёшь один. Не потому что я не могу. Потому что это не мой выход.\n— У тебя есть дверь и есть я. Не по злому умыслу — просто так устроено. Никто не виноват.\n— Я буду ждать тебя так же, как ты ждал меня три дня, глядя в стену. Это не упрёк. Это просто то, как мы оба умеем ждать."
 }
};

progress.adaDialogue=notes.adaFirst;

let worldEpoch=0;
const SAVE_KEY="dead-node-progress-release1";
let savedProgress=null,initialState=null,saveTimer=0,lastSave=0;
try{const data=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");if(data?.format===1&&data.map?.length===MAP.length&&data.map[0]?.length===MAP[0].length&&Number.isFinite(data.player?.x)&&Number.isFinite(data.player?.y))savedProgress=data;}catch{}
function captureState(){return {
 format:1,player:{...player},progress:{...progress,adaDialogue:progress.adaDialogue?.id||null},map:[...MAP],
 hidden:FURNITURE.filter(o=>o.visible===false).map(o=>o.id),ada:{...NOTES[0],facing:[...(NOTES[0].facing||[1,0])]},
 reader:reader.isOpen?reader.activeNote.id:null,
 arcade:arcade.state?{mode:arcade.mode,state:JSON.parse(JSON.stringify(arcade.state)),open:arcade.isOpen,status:arcade.status.textContent,attempts:[...arcade.attempts]}:null,
 help:{...modemHelp},echo:{phase:echoPhase,elapsed:echoElapsed,visibleTime:echoVisibleTime},
 doorless:{enteredElapsed:performance.now()-noDoorEnteredAt,wait:noDoorWait,lastX:lastNoDoorX,lastY:lastNoDoorY},
 pendingAda:pendingAda?.id||null
};}
function saveGame(){
 if(!gameStarted||progress.ending||performance.now()<shiftingUntil)return;
 try{savedProgress=captureState();localStorage.setItem(SAVE_KEY,JSON.stringify(savedProgress));}catch{}
}
function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(saveGame,650);}
function clearSavedProgress(){savedProgress=null;clearTimeout(saveTimer);try{localStorage.removeItem(SAVE_KEY);}catch{}}
function restoreState(data){
 worldEpoch++;clearTimeout(saveTimer);clearTimeout(changeSpace.timer);shiftingUntil=0;document.body.classList.remove("space-change");
 arcade.callback=null;arcade.close(false);arcade.state=null;arcade.mode=null;arcade.attempts=new Map(data.arcade?.attempts||[]);
 cancelAnimationFrame(reader.raf);reader.isOpen=false;reader.activeNote=null;reader.overlay.hidden=true;
 sound.stopVoice();sound.ended=false;sound.setVolumes(sound.getVolumes(),{persist:false});
 const all=[...Object.values(notes),...Object.values(webNotes)].flat();const find=id=>all.find(n=>n?.id===id);
 Object.assign(progress,data.progress);progress.adaDialogue=find(data.progress.adaDialogue)||notes.adaFirst;
 for(let y=0;y<MAP.length;y++)for(let x=0;x<MAP[y].length;x++)if(MAP[y][x]!==data.map[y][x])setTile(x,y,data.map[y][x]!=="#");
 const hidden=new Set(data.hidden);for(const object of FURNITURE)object.visible=!hidden.has(object.id);
 for(const c of PLAYER_COLLISIONS)c.visible=!FURNITURE.some(o=>o.owner===c.owner&&hidden.has(o.id));
 Object.assign(player,data.player);Object.assign(NOTES[0],data.ada);
 if(data.ada.visible===false)hideAda();else{moveAda(data.ada.x,data.ada.y);const a=INTERACTABLES.find(t=>t.type==="ada");a.x=data.ada.x;a.y=data.ada.y;}
 Object.assign(modemHelp,data.help,{active:false});worldSpeech.hidden=true;
 echoPhase=data.echo?.phase||0;echoElapsed=data.echo?.elapsed||0;echoVisibleTime=data.echo?.visibleTime||0;
 noDoorEnteredAt=performance.now()-(data.doorless?.enteredElapsed||0);noDoorWait=data.doorless?.wait||0;lastNoDoorX=data.doorless?.lastX??null;lastNoDoorY=data.doorless?.lastY??null;
 pendingAda=find(data.pendingAda)||null;document.getElementById("endingOverlay").hidden=true;
 gameStarted=true;menuOpen=false;menuOverlay.hidden=true;pressed.clear();mouseDelta=0;mouseDeltaY=0;
 if(data.arcade){const target=INTERACTABLES.find(t=>t.type===(data.arcade.mode==="terminal"?"terminal4":data.arcade.mode));if(target){arcade.restoring=true;openInteraction(target);arcade.restoring=false;arcade.state=JSON.parse(JSON.stringify(data.arcade.state));arcade.status.textContent=data.arcade.status||"";if(data.arcade.mode==="terminal"&&arcade.state.fired){arcade.drawTerminalResult();arcade.pendingTimeout=setTimeout(()=>arcade.close(true),1000);}else if(arcade.state.over){clearInterval(arcade.timer);arcade.drawEnd((data.arcade.status||"").replace(/ · ENTER$/,"")||ui("ui-024"));}else{const draw={dialup:"drawDialup",lan:"drawLan",route:"drawRoute",bbs:"drawBbs",homepage:"drawHomepage",snake:"drawSnake",tetris:"drawTetris",terminal:"drawTerminal"}[data.arcade.mode];if(draw)arcade[draw]();}arcade.restoreAssistance();if(!data.arcade.open)arcade.suspend();}}
 if(progress.dialupDone&&!progress.terminal4Used&&locationAt(player.x,player.y)==="terminal")stageTerminal4Ada();
 if(data.reader){const note=find(data.reader);if(note)showNote(note);}
 if(data.help.active)speakModemHelp();
 rebuild();
}
const menuOverlay=document.getElementById("menuOverlay");
const menuMainScreen=document.getElementById("menuMainScreen");
const menuSettingsScreen=document.getElementById("menuSettingsScreen");
const menuStartButton=document.getElementById("menuStart");
const menuSettingsButton=document.getElementById("menuSettings");
const menuSettingsBack=document.getElementById("menuSettingsBack");
const volumeControls={music:document.getElementById("musicVolume"),ambience:document.getElementById("ambienceVolume"),voice:document.getElementById("voiceVolume")};
const volumeOutputs={music:document.getElementById("musicVolumeValue"),ambience:document.getElementById("ambienceVolumeValue"),voice:document.getElementById("voiceVolumeValue")};
let gameStarted=false,menuOpen=true;
const menuBackdrop=new MenuBackdrop(document.getElementById("menuRain"),document.getElementById("menuAda"));
function requestMenuMusic(){
 if(menuOpen&&!document.hidden&&(!sound.music||sound.music.paused))sound.startMusic();
}
// Autoplay when permitted; otherwise the first menu gesture unlocks the theme.
menuOverlay.addEventListener("pointerdown",requestMenuMusic,{capture:true});
function paintVolumeControls(){
 const values=sound.getVolumes();
 for(const key of Object.keys(volumeControls)){
  volumeControls[key].value=String(Math.round(values[key]*100));
  volumeOutputs[key].textContent=Math.round(values[key]*100)+"%";
 }
}
function showMenu(){
 if(gameStarted&&!progress.ending)saveGame();
 menuOpen=true;menuOverlay.hidden=false;menuMainScreen.hidden=false;menuSettingsScreen.hidden=true;
 sound.focus(false,{keepMusic:true});
 sound.ended=false;requestMenuMusic();
 if(progress.ending)gameStarted=false;
 menuStartButton.hidden=!gameStarted&&!savedProgress;
 menuStartButton.textContent=t("ПРОДОЛЖИТЬ");
 document.body.classList.add("menu-open");
 pressed.clear();mouseDelta=0;mouseDeltaY=0;
 if(document.pointerLockElement===canvas)document.exitPointerLock();
 paintVolumeControls();
}
function resumeGame(playAudio=true){
 if(!gameStarted)return;
 menuOpen=false;menuOverlay.hidden=true;document.body.classList.remove("menu-open");
 if(playAudio){sound.startAmbient();sound.focus(true);sound.startMusic();}
 canvas.requestPointerLock?.();
}
function beginGame(playAudio=true){gameStarted=true;resumeGame(playAudio);}
menuStartButton.addEventListener("click",()=>{
 if(!gameStarted&&savedProgress)restoreState(savedProgress);
 beginGame(true);
});
document.getElementById("menuNew").addEventListener("click",()=>{
 clearSavedProgress();restoreState(initialState);beginGame(true);queueSave();
});
document.getElementById("endingMenu").addEventListener("click",()=>{document.getElementById("endingOverlay").hidden=true;showMenu();});
menuSettingsButton.addEventListener("click",()=>{menuMainScreen.hidden=true;menuSettingsScreen.hidden=false;paintVolumeControls();});
menuSettingsBack.addEventListener("click",()=>{menuSettingsScreen.hidden=true;menuMainScreen.hidden=false;});
for(const key of Object.keys(volumeControls)){
 volumeControls[key].addEventListener("input",()=>{
  const values=sound.getVolumes();values[key]=Number(volumeControls[key].value)/100;
  sound.setVolumes(values);volumeOutputs[key].textContent=volumeControls[key].value+"%";
 });
}
paintVolumeControls();

// Interleaved Old Internet episodes. These are Jack's silent memories, separate
// from Alice's approved main-story fixture and never sent to the voice player.
const webNotes={
 "modemManual": {
  "id": "modem-manual",
  "title": "ISP // QUICK START",
  "style": "typed",
  "body": "COM PORT: COM1\nMODEM RESET: ATZ\nDIAL PROVIDER: ATDT0199\nWAIT FOR: CONNECT 57600\nIF THE LINE FAILS: HANG UP AND TRY AGAIN."
 },
 "note16": {
  "id": "jack-note-16",
  "title": "ДЖЕК",
  "style": "typed",
  "body": "1999. Шестнадцать лет.\nПервый модем я подключал к телефонной линии сам. Ночью, чтобы никому не мешать.\n\nОн сначала молчал, потом начинал шуметь и издавать противный писк. Я закрывал его подушкой.\n\nА потом сидел и ждал слова CONNECT.\n\nВ тот момент мне казалось, что за этим звуком находится весь мир."
 },
 "note17": {
  "id": "jack-note-17",
  "title": "ДЖЕК // ЛОКАЛЬНАЯ СЕТЬ",
  "style": "typed",
  "body": "2001. Три компьютера, один хаб и кабель вдоль плинтуса.\nСеть работала, пока каждый контакт был на месте. Один плохой обжим — и все переставали видеть друг друга.\n\nМне нравилось, что у поломки было место. Провод, порт, конкретная причина.\n\nС людьми так не получалось."
 },
 "note18": {
  "id": "jack-note-18",
  "title": "ДЖЕК // МАРШРУТ",
  "style": "typed",
  "body": "2002. IP, маска, шлюз, DNS.\nЯ мог объяснить машине, куда идти, четырьмя числами. Если она не доходила — проверял маршрут.\n\nТогда мне казалось, что у любой проблемы есть адрес. Нужно только правильно его прописать."
 },
 "note19": {
  "id": "jack-note-19",
  "title": "ДЖЕК // AFTERHOURS",
  "style": "typed",
  "body": "Я помню, как ждал знакомые имена в списке канала.\n\nОткрывал соединение, проверял статус, обновлял список. Делал вид, что просто проверяю связь.\n\nВ раннем интернете мы приходили в конкретное место, потому что рассчитывали встретить там конкретных людей."
 },
 "note20": {
  "id": "jack-note-20",
  "title": "ДЖЕК // ГОСТЕВАЯ КНИГА",
  "style": "typed",
  "body": "Я сверстал страницу из таблиц, ссылок и счётчика. Хотел, чтобы то, что я сделал, существовало не только на моём компьютере.\n\nАда нашла её в тот же вечер. Оставила запись:\n\n«Кнопку «назад» опять забыл. Я уже третий раз сюда возвращаюсь. Сайт нормальный. Не зазнавайся.»\n\nЯ не удалял эту страницу несколько лет. Не потому, что она была хорошей.\n\nПросто там было её сообщение."
 }
};

const storyTextById=new Map(STORY_TEXT.map(block=>[block.id,block]));
function applyStoryText(value){
 if(!value||typeof value!=="object")return;
 if(typeof value.id==="string"){
  const source=storyTextById.get(value.id);
  if(source){value.title=source.title;value.body=source.body;}
 }
 if(Array.isArray(value)){for(const item of value)applyStoryText(item);}
 else for(const child of Object.values(value))if(child&&typeof child==="object")applyStoryText(child);
}
applyStoryText(notes);
applyStoryText(webNotes);

const lastWords=notes.note15.body;
const endingWords={
 "life": "Машина дышит за меня. Я помню, как это называется: я ещё не всё отработал.\n\nАда останется здесь. Здесь тихо, и здесь всё из меня — значит, она не одна.\n\nЯ выхожу. Это не победа и не проигрыш. Это просто путь, которой когда-нибудь кончится.",
 "stay": "Дверь закрывается так тихо, что я слышу, как она закрывается.\n\nЭто мой лимб. Я его написал сам — всю жизнь, каждым днём. Теперь он досчитал до конца, и это правильно: программу дописывает её автор.\n\nЗдесь тихо. Но впервые за столько лет я не один."
};

const modemHelp={active:false,present:false,elapsed:0,mode:"dialup"};
const worldSpeech=document.getElementById("worldSpeech");
const worldSpeechText=document.getElementById("worldSpeechText");
const modemHelpText="Забыл?\nБывает. Тем более для тебя сейчас...\nУдивительно что ты помнишь как ходить...\nВведи что угодно — я помогу.";
const englishHelp=Object.fromEntries(["dialup","lan","route","bbs","homepage"].map(mode=>[mode,EN["ada-old-internet-"+mode+"-help"]]));
const internetHelpVoices={dialup:"ada-old-internet-dialup-help",lan:"ada-old-internet-lan-help",route:"ada-old-internet-route-help",bbs:"ada-old-internet-bbs-help",homepage:"ada-old-internet-homepage-help"};
function translatedHelp(mode){return englishHelp[mode]||"";}
const russianHelp={dialup:modemHelpText,lan:"Дай сюда. Ты сейчас эти провода в узел завяжешь.\nНажми один — я соединю.\nПомню ещё, куда какой.",route:"Раньше ты эти цифры наизусть помнил.\nЯ ещё злилась: их помнишь, а мой день рождения — нет.\nЛадно. Нажми один, я поправлю.",bbs:"Здесь уже никого нет, Джек.\nПопробуй afterhours. Третий в списке, нажми три.\nМы там ночами сидели. Ты всё говорил, что работаешь.",homepage:"Сайт свой узнаёшь?\nЯ тебе говорила: сделай нормальные ссылки. Сам теперь найти ничего не можешь.\nНажми три. Это гостевая книга.\nЯ тебе там кое-что оставила."};
function speakModemHelp(){
 modemHelp.active=true;modemHelp.elapsed=0;
 const lines={dialup:modemHelpText,lan:"Дай сюда. Ты сейчас эти провода в узел завяжешь.\nНажми один — я соединю.\nПомню ещё, куда какой.",route:"Раньше ты эти цифры наизусть помнил.\nЯ ещё злилась: их помнишь, а мой день рождения — нет.\nЛадно. Нажми один, я поправлю.",bbs:"Здесь уже никого нет, Джек.\nПопробуй afterhours. Третий в списке, нажми три.\nМы там ночами сидели. Ты всё говорил, что работаешь.",homepage:"Сайт свой узнаёшь?\nЯ тебе говорила: сделай нормальные ссылки. Сам теперь найти ничего не можешь.\nНажми три. Это гостевая книга.\nЯ тебе там кое-что оставила."};
 worldSpeechText.textContent=getLanguage()==="en"?translatedHelp(modemHelp.mode):lines[modemHelp.mode];worldSpeech.hidden=false;
 sound.playVoice(internetHelpVoices[modemHelp.mode]);
}
function stageModemHelp(mode){
 modemHelp.mode=mode;
 arcade.suspend();pressed.clear();mouseDelta=0;mouseDeltaY=0;
 const lock=canvas.requestPointerLock?.();lock?.catch?.(()=>{});
 changeSpace(()=>{
  const {x,y}=MARKS.internetAda[mode];
  placeAda(x,y,player.x-x,player.y-y);
  modemHelp.present=true;progress.adaAvailable=false;
  player.angle=Math.atan2(y-player.y,x-player.x);player.pitch=0;
  speakModemHelp();
 },"ada-appear");
}
let shiftingUntil=0;
function showNote(note){
 pressed.clear();mouseDelta=0;mouseDeltaY=0;
 sound.playVoice(note.id);
 // Reading and Ada's presence are silent; the physical object supplies its own foley.
 reader.open(note);
 if(document.pointerLockElement===canvas)document.exitPointerLock();
}
function showThought(note){showNote(note);}
function rebuild(){renderer.rebuildScene();}
function worldShift(cue="shift"){
 sound.cue(cue);flicker();rebuild();
}
function changeSpace(action,cue="shift"){
 // A black frame masks the actual mutation; no object pops in front of the eye.
 shiftingUntil=performance.now()+480;
 document.body.classList.add("space-change");
 const epoch=worldEpoch;
 setTimeout(()=>{if(epoch!==worldEpoch)return;action();worldShift(cue);queueSave();},120);
 clearTimeout(changeSpace.timer);
 changeSpace.timer=setTimeout(()=>document.body.classList.remove("space-change"),260);
}
function setDoor(cells,open){
 changeSpace(()=>{for(const [x,y] of cells)setTile(x,y,open);},open?"door-open":"door-close");
}
function openGate(name){setDoor(GATES[name],true);}
function placeAda(x,y,fx,fy){
 moveAda(x,y);
 const ada=NOTES.find(n=>n.id==="ada-echo");
 if(ada)ada.facing=[fx,fy];
 const target=INTERACTABLES.find(t=>t.type==="ada");
 if(target){target.x=x;target.y=y;}
}
function stageTerminal4Ada(){
 const {x,y}=MARKS.terminal4Ada;
 placeAda(x,y,-1,.35);
 modemHelp.present=false;modemHelp.active=false;worldSpeech.hidden=true;
 progress.adaDialogue=notes.adaFourGuidance;progress.adaAvailable=true;
}
function setAdaScene(dialogue,x,y,fx,fy){
 changeSpace(()=>{
  placeAda(x,y,fx,fy);
  progress.adaDialogue=dialogue;
  progress.adaAvailable=true;
 },"ada-appear");
}
function setAdaNearPlayer(dialogue,distance=1.85){
 const mark=adaMark(player,distance);
 if(mark)setAdaScene(dialogue,mark.x,mark.y,player.x-mark.x,player.y-mark.y);
 else pendingAda=dialogue;
}
let pendingAda=null;
function hideAdaNow(){
 progress.adaAvailable=false;
 changeSpace(()=>hideAda(),"ada-disappear");
}
function flicker(){
 document.body.classList.remove("system-flicker");
 void document.body.offsetWidth;
 document.body.classList.add("system-flicker");
}
function openTerminal4Route(){progress.internetUnlocked=true;openGate("wakeDialup");}
function unlockTerminal4(){openGate("terminalMother");}
function openMotherOffice(){openGate("motherOffice");}
function openArchive(){openGate("officeLan");}
function openChildhood(){openGate("archiveYard");}
function openAdult(){openGate("yardRouting");}
function openKitchen(){openGate("apartmentKitchen");}
function openServer(){openGate("kitchenServer");}
function openRain(){openGate("serverRain");}
function openDoorless(){openGate("rainDoorless");}
function openHospital(){openGate("doorlessHospital");}
function openFinal(){openGate("hospitalFinal");}

function endGame(choice){
 if(progress.ending)return;
 clearSavedProgress();
 progress.ending=choice;
 const overlay=document.getElementById("endingOverlay");
 document.getElementById("endingMark").textContent=ui("ui-044");
 document.getElementById("endingTitle").textContent=ui("ui-044");
 const endingBlock=translatedStory(choice==="life"?"ending-life":"ending-stay");
  document.getElementById("endingText").textContent=endingBlock?.body||lastWords+"\n\n"+endingWords[choice];
 document.getElementById("endingFooter").hidden=true;
 overlay.hidden=false;
 if(choice==="life")sound.cue("exit");
 else{sound.silence(1250);sound.cue("stay");}
 if(document.pointerLockElement===canvas)document.exitPointerLock();
}

function available(target){
 if(!gameStarted||menuOpen||progress.ending||performance.now()<shiftingUntil||modemHelp.active)return false;
 switch(target.type){
  case "ada":if(progress.dialupDone&&locationAt(NOTES[0].x,NOTES[0].y)==="terminal")return NOTES[0].visible!==false&&!progress.terminal4Used;if(modemHelp.present&&!progress[modemHelp.mode+"Done"])return !modemHelp.active;return NOTES[0].visible!==false&&!echoPhase&&(progress.adaAvailable||progress.metAda);
  case "thought1":return progress.metAda&&!progress.note1Read;
  case "snake":return progress.note1Read&&!progress.snakeDone;
  case "terminal4":return progress.dialupDone&&progress.snakeLineRead&&!progress.terminal4Used;
  case "vase":return progress.note3Read&&!progress.vaseRead;
  case "backup":return progress.vaseRead&&!progress.note5Read;
  case "tetris":return progress.lanDone&&progress.note5Read&&!progress.tetrisDone;
  case "yard":return progress.tetrisDone&&!progress.note6Read;
  case "phone1":return progress.homepageDone&&progress.note6Read&&!progress.note7Read;
  case "chair":return progress.note7Read&&!progress.note8Read;
  case "phone2":return progress.note8Read&&!progress.note9Read;
  case "mug":return progress.adaFebClosed&&!progress.note10Read;
  case "speaker":return false;
  case "serverlog":return progress.adaDiagnosisClosed&&!progress.note11Read;
  case "crosswalk":return progress.note11Read&&!progress.note12Read;
  case "note14":return progress.optionalNoteRevealed&&!progress.note14Read;
  case "monitor":return progress.noDoorAdaDone&&!progress.note13Read;
  case "integrity":return progress.note13Read&&!progress.terminal3Read;
  case "finalphone":return progress.terminal3Read&&!progress.note15Read;
  case "endingdoor":return progress.note15Read;
  case "modemManual":return false;
  case "dialup":return !modemHelp.active&&progress.snakeLineRead&&!progress.dialupDone;
  case "lan":return progress.note5Read&&!progress.lanDone;
  case "route":return progress.note6Read&&!progress.routeDone;
  case "bbs":return progress.routeDone&&!progress.bbsDone;
  case "homepage":return progress.bbsDone&&!progress.homepageDone;
  default:return false;
 }
}

reader.onClose=note=>{
 sound.stopVoice();
 pressed.clear();mouseDelta=0;mouseDeltaY=0;
 switch(note.id){
  case "ada-first-dialogue":
   progress.metAda=true;progress.adaAvailable=false;sound.startAmbient();break;
  case "jack-note-1":
   progress.note1Read=true;progress.adaDialogue=notes.adaSnakeInvite;progress.adaAvailable=true;break;
  case "jack-note-2":
   progress.note2Read=true;hideAda();progress.adaAvailable=false;showNote(notes.snakeAda);break;
  case "ada-snake-dialogue":
   progress.snakeLineRead=true;hideAdaNow();openTerminal4Route();break;
  case "jack-note-3":
   progress.note3Read=true;break;
  case "jack-note-4":
   progress.vaseRead=true;openMotherOffice();
   setMemoryVisible("mother-chair-b",false);break;
  case "jack-note-5":
   progress.note5Read=true;openArchive();break;
  case "ada-cheat-dialogue":
  case "ada-middle-dialogue":
   progress.tetrisDone=true;hideAdaNow();openChildhood();break;
  case "jack-note-6":
   progress.note6Read=true;openAdult();break;
  case "jack-note-7":
   progress.note7Read=true;openGate("apartmentMemory");break;
  case "jack-note-8":
   progress.note8Read=true;sound.quietFor(60);sound.recallPhone(2);changeSpace(()=>{});break;
  case "jack-note-9":
   progress.note9Read=true;setAdaNearPlayer(notes.adaFebruary);break;
  case "ada-february-dialogue":
   progress.adaFebClosed=true;progress.adaAvailable=false;openKitchen();break;
  case "jack-note-10":
   progress.note10Read=true;setAdaNearPlayer(notes.adaDiagnosis);break;
  case "ada-diagnosis-dialogue":
   progress.adaDiagnosisClosed=true;progress.adaAvailable=false;openServer();sound.setMood("sad");break;
  case "terminal-ada-03-log":
   progress.terminal2LogRead=true;showNote(notes.adaTerminal);break;
  case "ada-terminal-dialogue":
   progress.adaTerminalClosed=true;progress.terminal2Used=true;progress.adaAvailable=false;break;
  case "jack-note-11":
   progress.note11Read=true;openRain();break;
  case "jack-note-12":
   progress.note12Read=true;startCorridorEcho();break;
  case "ada-corridor-echo":
   progress.echoSeen=true;echoPhase=0;progress.adaAvailable=false;openDoorless();break;
  case "ada-doorless-dialogue":
   progress.noDoorAdaDone=true;progress.adaAvailable=false;noDoorWait=0;sound.setMood("sad");break;
  case "jack-note-14":
   progress.note14Read=true;break;
  case "jack-note-13":
   progress.note13Read=true;break;
  case "terminal-final-integrity":
   progress.terminal3Read=true;openFinal();break;
  case "jack-note-16":setMemoryVisible("internet-live-dialupDone",true);openGate("dialupTerminal");stageTerminal4Ada();break;
  case "jack-note-17":setMemoryVisible("internet-live-lanDone",true);openGate("lanArchive");modemHelp.present=false;worldSpeech.hidden=true;setAdaNearPlayer(notes.adaLanSuccess);break;
  case "jack-note-19":setMemoryVisible("internet-live-bbsDone",true);openGate("routingHomepage");break;
  case "jack-note-20":setMemoryVisible("internet-live-homepageDone",true);openGate("homepageApartment");break;
  case "jack-note-15":
   progress.note15Read=true;setAdaNearPlayer(notes.adaFinal);break;
  case "ada-final-dialogue":
   progress.finalSpeechClosed=true;progress.adaDialogue=notes.adaEnding;progress.adaAvailable=true;sound.setMood("final");break;
  case "ada-ending-dialogue":
   progress.endingSpeechClosed=true;progress.adaAvailable=false;break;
 }
 queueSave();
};

function openInteraction(target){
 if(!available(target))return;
 sound.interact(target.type,target);
 switch(target.type){
  case "ada":
   if(progress.dialupDone&&locationAt(NOTES[0].x,NOTES[0].y)==="terminal"){showNote(notes.adaFourGuidance);break;}
   if(modemHelp.present&&!progress[modemHelp.mode+"Done"]){speakModemHelp();break;}
   if(progress.note1Read&&!progress.snakeDone){showNote(notes.adaSnakeInvite);break;}
   if(progress.adaAvailable&&progress.adaDialogue)showNote(progress.adaDialogue);
   else{
    const variants=notes.repeatAda.map((n,i)=>i).filter(i=>i!==progress.lastRepeatIndex);
    const i=variants[Math.floor(Math.random()*variants.length)];progress.lastRepeatIndex=i;
    showNote(notes.repeatAda[i]);
   }
   break;
  case "thought1":showThought(notes.note1);break;
  case "snake":
   arcade.open("snake",completed=>{
    if(completed&&!progress.snakeDone){
     progress.snakeDone=true;flicker();showThought(notes.note2);
    }
   });
   break;
  case "terminal4":
   arcade.open("terminal",success=>{
    if(success&&!progress.terminal4Used){
     progress.terminal4Used=true;setMemoryVisible("jack-storage",false);unlockTerminal4();showThought(notes.note3);
    }
   });
   break;
  case "vase":showThought(notes.note4);break;
  case "backup":showThought(notes.note5);break;
  case "tetris":
   arcade.open("tetris",completed=>{
    if(completed&&!progress.tetrisWon){
     progress.tetrisWon=true;setAdaNearPlayer(notes.adaCheat);
    }
   });
   break;
  case "yard":showThought(notes.note6);break;
  case "phone1":showThought(notes.note7);break;
  case "chair":showThought(notes.note8);break;
  case "phone2":showThought(notes.note9);break;
  case "mug":showThought(notes.note10);break;
  case "speaker":showNote(notes.terminal2Log);break;
  case "serverlog":if(!progress.terminal2Used)showNote(notes.terminal2Log);else showThought(notes.note11);break;
  case "crosswalk":showThought(notes.note12);break;
  case "note14":showThought(notes.note14);break;
  case "monitor":showThought(notes.note13);break;
  case "integrity":showNote(notes.terminal3);break;
  case "finalphone":showThought(notes.note15);break;
  case "modemManual":showNote(webNotes.modemManual);break;
  case "dialup":
   if(arcade.mode==="dialup"&&arcade.state&&!arcade.isOpen){arcade.resume();break;}
   arcade.open("dialup",completed=>{
    if(completed&&!progress.dialupDone){progress.dialupDone=true;modemHelp.present=false;worldSpeech.hidden=true;showThought(webNotes.note16);}
   });
   break;
  case "lan":
   if(arcade.mode==="lan"&&arcade.state&&!arcade.isOpen){arcade.resume();break;}
   arcade.open("lan",completed=>{
    if(completed&&!progress.lanDone){progress.lanDone=true;showThought(webNotes.note17);}
   });
   break;
  case "route":
   if(arcade.mode==="route"&&arcade.state&&!arcade.isOpen){arcade.resume();break;}
   arcade.open("route",completed=>{
    if(completed&&!progress.routeDone){progress.routeDone=true;showThought(webNotes.note18);}
   });
   break;
  case "bbs":
   if(arcade.mode==="bbs"&&arcade.state&&!arcade.isOpen){arcade.resume();break;}
   arcade.open("bbs",completed=>{
    if(completed&&!progress.bbsDone){progress.bbsDone=true;showThought(webNotes.note19);}
   });
   break;
  case "homepage":
   if(arcade.mode==="homepage"&&arcade.state&&!arcade.isOpen){arcade.resume();break;}
   arcade.open("homepage",completed=>{
    if(completed&&!progress.homepageDone){progress.homepageDone=true;showThought(webNotes.note20);}
   });
   break;
  case "endingdoor":
   if(!progress.endingSpeechClosed)showNote(notes.terminal4);
   else endGame(target.choice);
   break;
 }
 if(document.pointerLockElement===canvas)document.exitPointerLock();
}

let echoPhase=0,echoElapsed=0,echoVisibleTime=0;
function startCorridorEcho(){
 echoPhase=1;echoElapsed=0;echoVisibleTime=0;
 const mark=player.x<(MARKS.rainWest.x+MARKS.rainEast.x)/2?MARKS.rainEast:MARKS.rainWest;
 const {x,y}=mark;
 placeAda(x,y,x-player.x,y-player.y); // Her back is toward Jack.
 progress.adaAvailable=false;flicker();
}
function updateCorridorEcho(dt){
 if(!echoPhase)return;
 echoElapsed+=dt;
 if(echoPhase===1){
  const ada=NOTES[0],angle=Math.atan2(ada.y-player.y,ada.x-player.x);
  if(Math.abs(angleDifference(angle,player.angle))<.65&&Math.abs(player.pitch)<.55)echoVisibleTime+=dt;
  if(echoVisibleTime>.45||echoElapsed>2.5){hideAda();echoPhase=2;echoElapsed=0;flicker();}
 }else if(echoPhase===2&&echoElapsed>=3){
  setAdaNearPlayer(notes.adaEcho);echoPhase=3;echoElapsed=0;
 }else if(echoPhase===3&&progress.adaDialogue===notes.adaEcho&&NOTES[0].visible!==false){
  echoPhase=4;progress.adaAvailable=false;
  showNote(notes.adaEcho); // The log explicitly stages this echo without E or a sound cue.
 }
}

let noDoorEnteredAt=0,noDoorWait=0,lastNoDoorX=null,lastNoDoorY=null;
function updateStoryTriggers(dt,now){
 if(!gameStarted||menuOpen||reader.isOpen||arcade.isOpen||progress.ending||now<shiftingUntil)return;
 if(modemHelp.active){
  modemHelp.elapsed+=dt;
  const voiceId=internetHelpVoices[modemHelp.mode];
  const duration=Number.isFinite(sound.voice?.duration)?sound.voice.duration:(sound.media.voiceDurations?.[voiceId]||15);
  if(sound.voice?.ended||modemHelp.elapsed>=duration+.25){modemHelp.active=false;worldSpeech.hidden=true;}
 }
 if(pendingAda){const next=pendingAda;pendingAda=null;setAdaNearPlayer(next);}
 updateCorridorEcho(dt);
 if(reader.isOpen||now<shiftingUntil)return;
 if(progress.echoSeen&&!progress.noDoorEntered&&locationAt(player.x,player.y)==="doorless"&&hasClearedGate(player,GATES.rainDoorless)){
  progress.noDoorEntered=true;noDoorEnteredAt=now;noDoorWait=0;
  lastNoDoorX=player.x;lastNoDoorY=player.y;
  setDoor(GATES.rainDoorless,false);
  setAdaScene(notes.adaDoorless,MARKS.doorlessAda.x,MARKS.doorlessAda.y,player.x-MARKS.doorlessAda.x,player.y-MARKS.doorlessAda.y);
 }
 if(progress.noDoorEntered&&progress.noDoorAdaDone&&!progress.noDoorResolved){
  const centred=Math.hypot(player.x-MARKS.centre.x,player.y-MARKS.centre.y)<.90;
  const still=lastNoDoorX!==null&&Math.hypot(player.x-lastNoDoorX,player.y-lastNoDoorY)<.012;
  noDoorWait=centred&&still?noDoorWait+dt:0;
  lastNoDoorX=player.x;lastNoDoorY=player.y;
  if(noDoorWait>=5){
   progress.noDoorResolved=true;
   openHospital();setDoor(GATES.rainDoorless,true);
  }
 }
 if(progress.noDoorEntered&&!progress.optionalNoteRevealed&&now-noDoorEnteredAt>18000&&locationAt(player.x,player.y)==="doorless"){
  progress.optionalNoteRevealed=true;sound.cue("screen-on");
 }
}

let mouseDelta=0,mouseDeltaY=0,nearbyTarget=null,previousTime=performance.now();
const pressed=new Set();
const movementKeys=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);
window.addEventListener("resize",()=>renderer.resize());
window.addEventListener("keydown",event=>{
 if(event.repeat&&(event.code==="KeyE"||event.code==="Enter"||event.code==="Space"||event.code==="Escape"))return;
 if(menuOpen){
  requestMenuMusic();
  if(event.code==="Escape"&&gameStarted){
   if(!menuSettingsScreen.hidden){menuSettingsScreen.hidden=true;menuMainScreen.hidden=false;}
   else resumeGame();
  }
  return;
 }
 if(reader.isOpen){
  if(event.code==="Escape"){event.preventDefault();return;}
  if(event.code==="Enter"){
   event.preventDefault();
   if(!reader.complete)reader.revealAll();else reader.close();
   return;
  }
  return;
 }
 if(arcade.handleKey(event))return;
 if(event.code==="Escape"&&gameStarted&&!progress.ending){event.preventDefault();showMenu();return;}
 if(!progress.ending&&gameStarted){sound.startAmbient();if(!sound.musicStarted)sound.startMusic();}
 if(performance.now()<shiftingUntil&&!reader.isOpen&&!arcade.isOpen){event.preventDefault();return;}
 if(movementKeys.has(event.code))event.preventDefault();
 if(event.code==="KeyE"){
  const target=findNearbyTarget();
  if(target){pressed.clear();openInteraction(target);}
  return;
 }
 pressed.add(event.code);
});
window.addEventListener("keyup",event=>pressed.delete(event.code));
window.addEventListener("blur",()=>{pressed.clear();mouseDelta=0;mouseDeltaY=0;});
window.addEventListener("pagehide",saveGame);
document.addEventListener("visibilitychange",()=>{if(document.hidden)saveGame();pressed.clear();mouseDelta=0;mouseDeltaY=0;if(!document.hidden&&menuOpen){sound.focus(false,{keepMusic:true});requestMenuMusic();}else sound.focus(!document.hidden);});
document.addEventListener("pointerlockchange",()=>{pressed.clear();mouseDelta=0;mouseDeltaY=0;});
canvas.addEventListener("click",()=>{
 if(gameStarted&&!menuOpen&&!progress.ending){sound.startAmbient();if(!sound.musicStarted)sound.startMusic();}
 if(gameStarted&&!menuOpen&&!reader.isOpen&&!arcade.isOpen&&!progress.ending&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.();
});
document.addEventListener("mousemove",event=>{
 if(gameStarted&&!menuOpen&&document.pointerLockElement===canvas&&!reader.isOpen&&!arcade.isOpen){mouseDelta+=event.movementX;mouseDeltaY+=event.movementY;}
});
function getInput(){
 const forward=Number(pressed.has("KeyW")||pressed.has("ArrowUp"))-Number(pressed.has("KeyS")||pressed.has("ArrowDown"));
 const strafe=Number(pressed.has("KeyD"))-Number(pressed.has("KeyA"));
 const turn=Number(pressed.has("ArrowRight"))-Number(pressed.has("ArrowLeft"));
 return {forward,strafe,turn,mouseDelta,mouseDeltaY};
}
function angleDifference(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b));}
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
  // A whole workstation is usable while looking at its equipment or title,
  // not just at an exact low screen pixel. Walls still use the real control point.
  const verticalLimit=["dialup","lan","route","bbs","homepage"].includes(target.type)?1.2:.64;
  if(verticalError>verticalLimit||!clearInteractionRay(player,target))continue;
  const score=distance+horizontalError*2+verticalError+(target.type==="ada"&&!progress.adaAvailable?3:0);
  if(score<bestScore){best=target;bestScore=score;}
 }
 return best;
}
function frame(now){
 const deltaTime=Math.min((now-previousTime)/1000,.05);previousTime=now;
 const before={x:player.x,y:player.y};
 const inWorld=gameStarted&&!menuOpen&&!reader.isOpen&&!arcade.isOpen&&!progress.ending&&now>=shiftingUntil;
 if(gameStarted&&!progress.ending&&now-lastSave>3000){saveGame();lastSave=now;}
 if(inWorld)updatePlayer(player,getInput(),deltaTime,isSolid);
 sound.update(player,Math.hypot(player.x-before.x,player.y-before.y),deltaTime,inWorld,progress,locationAt(player.x,player.y));
 updateStoryTriggers(deltaTime,now);
 if(gameStarted&&!menuOpen&&!reader.isOpen&&!arcade.isOpen&&!progress.ending){
  nearbyTarget=findNearbyTarget();reader.setHint(nearbyTarget);
 }else{nearbyTarget=null;reader.setHint(null);}
 mouseDelta=0;mouseDeltaY=0;
 const echoProgress=(Number(progress.metAda)+Number(progress.note6Read)+Number(progress.note9Read)+Number(progress.adaFebClosed)+Number(progress.note13Read))/5;
 if(menuOpen)menuBackdrop.render(now);
 else renderer.render(player,NOTES,FURNITURE,now/1000,nearbyTarget,echoProgress);
 requestAnimationFrame(frame);
}
function refreshLanguage(){
 document.documentElement.lang=getLanguage();document.title=getLanguage()==="en"?"Ada Limb":"Ада Лимб";
 document.getElementById("gameTitle").textContent=ui("ui-044");
 document.querySelectorAll("[data-ru]").forEach(el=>{el.textContent=t(el.dataset.ru);});
 document.getElementById("noteFooter").textContent=ui("ui-042");
 document.getElementById("world").setAttribute("aria-label",getLanguage()==="en"?"Game world":"Игровой мир");
 document.getElementById("menuOverlay").setAttribute("aria-label",getLanguage()==="en"?"Ada Limb main menu":"Главное меню Ада Лимб");
 document.querySelectorAll("button[data-digit]").forEach(el=>el.setAttribute("aria-label",(getLanguage()==="en"?"Digit ":"Цифра ")+el.dataset.digit));
 if(modemHelp.active)worldSpeechText.textContent=getLanguage()==="en"?translatedHelp(modemHelp.mode):russianHelp[modemHelp.mode];
 menuStartButton.textContent=t("ПРОДОЛЖИТЬ");menuStartButton.hidden=!gameStarted&&!savedProgress;
 document.getElementById("languageEn").setAttribute("aria-pressed",String(getLanguage()==="en"));
 document.getElementById("languageRu").setAttribute("aria-pressed",String(getLanguage()==="ru"));
 const voiceNote=document.querySelector(".menuVoiceNote");voiceNote.textContent=getLanguage()==="en"?"RUSSIAN VOICES · ENGLISH SUBTITLES":"РУССКАЯ ОЗВУЧКА И СУБТИТРЫ";
}
document.getElementById("languageEn").addEventListener("click",()=>setLanguage("en"));
document.getElementById("languageRu").addEventListener("click",()=>setLanguage("ru"));
onLanguageChange(refreshLanguage);refreshLanguage();
initialState=captureState();
requestMenuMusic();
requestAnimationFrame(frame);

// Module exports for the offline traversal regression; no browser debug globals.
export { player, progress, notes, webNotes, reader, arcade, available, openInteraction, updateStoryTriggers, findNearbyTarget, sound, beginGame, showMenu, modemHelp, captureState, restoreState, saveGame };
