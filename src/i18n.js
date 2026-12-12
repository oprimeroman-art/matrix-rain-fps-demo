import {STORY_TEXT} from './story-text.js?v=repeatcleanup1';
import {EN} from './story-en.js?v=repeatcleanup1';
let language='en';try{if(localStorage.getItem('dead-node-language')==='ru')language='ru';}catch{}
const source=new Map(STORY_TEXT.map(x=>[x.id,x]));
const listeners=new Set();
export const getLanguage=()=>language;
export function setLanguage(value){language=value==='ru'?'ru':'en';try{localStorage.setItem('dead-node-language',language);}catch{};document.documentElement?.setAttribute('lang',language);for(const fn of listeners)fn(language);}
export const onLanguageChange=fn=>listeners.add(fn);
export function story(id){const x=source.get(id);if(!x)return null;if(language==='ru')return x;return {...x,title:x.role==='Ада'?'ADA':x.role==='Джек'?'JACK':t(x.title),body:EN[id]??t(x.body)};}
export function localizeNote(note){return story(note.id)||{...note,title:language==="en"&&note.id?.startsWith("jack-note-")?"JACK":t(note.title),body:language==="en"?(EN[note.id]??t(note.body)):note.body};}
export const ui=id=>story(id)?.body||'';
export const TEXT={
"Джек, ты можешь играть в тетрис долго, я знаю. Но тебе нужно идти дальше":"Jack, you could play Tetris for hours. I know. But you need to move on.",
'G — СЛОМАТЬ':'G — BREAK THE RULES',
'Сначала набери ATZ. Потом Enter.':'First type ATZ. Then press Enter.',
'Теперь ATDT0199. Без пробелов. И ещё раз Enter.':'Now ATDT0199. No spaces. Then press Enter again.',
'В МЕНЮ':'MAIN MENU','АДА':'ADA','ДЖЕК':'JACK','ДЖЕК И АДА':'JACK AND ADA','НАЧАТЬ ИГРУ':'NEW GAME','НОВАЯ ИГРА':'NEW GAME','ПРОДОЛЖИТЬ':'CONTINUE','НАСТРОЙКИ':'OPTIONS','НАЗАД':'BACK','НАСТРОЙКИ ЗВУКА':'AUDIO','МУЗЫКА':'MUSIC','ОКРУЖЕНИЕ':'ENVIRONMENT','ГОЛОС АДЫ':'ADA’S VOICE','НАСТРОЙКИ СОХРАНЯЮТСЯ АВТОМАТИЧЕСКИ':'SETTINGS ARE SAVED AUTOMATICALLY','WASD — ДВИЖЕНИЕ · E — ДЕЙСТВИЕ · ESC — ПАУЗА':'WASD — MOVE · E — INTERACT · ESC — PAUSE','РУССКАЯ ОЗВУЧКА · АНГЛИЙСКИЕ СУБТИТРЫ':'RUSSIAN VOICES · ENGLISH SUBTITLES','ЯЗЫК':'LANGUAGE','СНАЧАЛА ОНА. ПОТОМ ДВЕРЬ.':'HER FIRST. THEN THE DOOR.','ВВЕДИТЕ ПАРОЛЬ // ACCESS DENIED':'ENTER PASSWORD // ACCESS DENIED','КОНЕЦ':'THE END','АРКАДА':'ARCADE',
'ENTER — ОТПРАВИТЬ':'ENTER — SEND','СТРЕЛКИ — ВЫБОР · SPACE — ПОВЕРНУТЬ · ENTER — ПРОВЕРИТЬ':'ARROWS — SELECT · SPACE — ROTATE · ENTER — CHECK','СОЕДИНИТЕ PC → HUB → SERVER':'CONNECT PC → HUB → SERVER','↑ ↓ — СТРОКА · ← → — ЧИСЛО · ENTER — ПРОВЕРИТЬ':'↑ ↓ ROW · ← → NUMBER · ENTER — CHECK','1, 2, 3 — ОТКРЫТЬ КАНАЛ · ИЛИ ↑ ↓ И ENTER':'1, 2, 3 — OPEN CHANNEL · OR ↑ ↓ AND ENTER','1, 2, 3, 4 — ОТКРЫТЬ ССЫЛКУ · ИЛИ ↑ ↓ И ENTER':'1, 2, 3, 4 — OPEN LINK · OR ↑ ↓ AND ENTER','СНАЧАЛА ВВЕДИТЕ ЧТО-НИБУДЬ':'TYPE SOMETHING FIRST','CONNECT 57600 // СВЯЗЬ УСТАНОВЛЕНА':'CONNECT 57600 // CONNECTED','OK // МОДЕМ ГОТОВ':'OK // MODEM READY','КОМАНДА НЕ ПРИНЯТА':'COMMAND NOT RECOGNISED','LINK ESTABLISHED // СОЕДИНЕНИЕ ЕСТЬ':'LINK ESTABLISHED // CONNECTED','КОНТАКТА НЕТ · ПОПРОБУЙТЕ ПОВЕРНУТЬ СОЕДИНЕНИЯ':'NO CONNECTION · TRY ROTATING THE CONNECTORS','ROUTE OK // АДРЕС НАЙДЕН':'ROUTE OK // ADDRESS FOUND','АДРЕС НЕ НАЙДЕН':'ADDRESS NOT FOUND','ЗДЕСЬ НИКОГО НЕТ':'NO ONE HERE','ТЕЛЕФОННАЯ ЛИНИЯ':'TELEPHONE LINE','ПОВЕРНИТЕ ДЕТАЛИ: PC — HUB — SERVER':'ROTATE THE CONNECTORS: PC — HUB — SERVER','СРАВНИТЕ ЧИСЛА С АДРЕСОМ СЕРВЕРА ВВЕРХУ':'COMPARE THE NUMBERS WITH THE SERVER ADDRESS ABOVE','ГРАНИЦЫ ОТКЛЮЧЕНЫ':'BOUNDARIES DISABLED',
'23:14 JACK_D: кто ещё не спит?':'23:14 JACK_D: anyone else still up?','23:17 ADA_L: ты. очевидно.':'23:17 ADA_L: you. obviously.','23:18 JACK_D: я работаю.':"23:18 JACK_D: i'm working.",'23:18 ADA_L: конечно. а я тут просто мимо проходила.':'23:18 ADA_L: of course. and i was just passing by.',
'Кнопку «назад» опять забыл.':'Forgot the back button again.','Я уже третий раз сюда возвращаюсь.':"Third time I've found my way back here.",'Сайт нормальный. Не зазнавайся.':"Nice site. Don't let it go to your head."
};
Object.assign(TEXT,{
 'АДА // ПОСЛЕ СБОЯ':'ADA // AFTER THE FAULT','АДА // ВНЕ ПОЛЯ':'ADA // OUTSIDE THE GRID','АДА // ОГОВОРКА':'ADA // A SLIP OF THE TONGUE','АДА // ФЕВРАЛЬ':'ADA // FEBRUARY','АДА // ЕЁ КУХНЯ':'ADA // HER KITCHEN','АДА // ГОЛОС ИЗ ДИНАМИКА':'ADA // OVER THE SPEAKER','АДА // ЭХО В КОРИДОРЕ':'ADA // AN ECHO IN THE CORRIDOR','АДА // КОМНАТА БЕЗ ДВЕРЕЙ':'ADA // THE DOORLESS ROOM','АДА // ПОСЛЕДНИЙ РАЗ':'ADA // ONE LAST TIME','АДА // У ПОРОГА':'ADA // AT THE THRESHOLD'
});
const reverse=new Map(Object.entries(TEXT).map(([ru,en])=>[en,ru]));
for(const [id,en] of Object.entries(EN)){const ru=source.get(id)?.body;if(ru)reverse.set(en,ru);}
export function t(text){
 if(typeof text!=="string")return text;
 const direct=language==='ru'?reverse.get(text):TEXT[text];
 if(direct!==undefined)return direct;
 if(text.includes(' · '))return text.split(' · ').map(t).join(' · ');
 return text;
}
export function localizedElement(el){
 let raw=el.textContent;onLanguageChange(()=>{el.textContent=t(raw);});
 return new Proxy(el,{get:(o,k)=>{const v=o[k];return typeof v==='function'?v.bind(o):v;},set:(o,k,v)=>{if(k==='textContent'){raw=v;o[k]=t(v);}else o[k]=v;return true;}});
}
export function localizedCanvas(ctx){return new Proxy(ctx,{get:(o,k)=>{const fn=o[k];if(k==='fillText'||k==='strokeText'||k==='measureText')return (text,...args)=>fn.call(o,t(text),...args);return typeof fn==='function'?fn.bind(o):fn;},set:(o,k,v)=>{o[k]=v;return true;}});}
