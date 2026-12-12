// Authored floor plan. One record = one complete assembly; front is explicit.
// This data also generates docs/floor-plan.svg. Coordinates are metres.
export const PLAN=[
 {room:'wake',title:'01 · ПРОБУЖДЕНИЕ',intent:'Стол у северной стены. Полки вдоль боковых стен. Прямой выход к Аде и аркаде.',objects:[
 ['jack-desk','computer','Компьютер',3.3,1.55,'south',2.2,.9],
 ['jack-chair','chair','Кресло',3.3,2.65,'north',.65,.65],
 ['jack-pc-tower','tower','Системный блок',4.70,1.45,'south',.36,.52],
 ['jack-bookshelf','shelf','Книги',1.25,6.20,'east',1.7,.34],
 ['jack-storage','cabinet','Шкаф',8.55,6.6,'west',1.3,.65],
 ['snake-wall','arcadeWall','Змейка',6.9,1.08,'south',1.7,.08],
 ['snake-applet-banner','chapterHeader','JAVA APPLET',3.9,1.08,'south',1.45,.08],
 ['wake-clock','wallClock','Часы',1.12,3.0,'east',.46,.06]
 ]},
 {room:'terminal',title:'02 · УЗЕЛ 04',intent:'Консоль обращена к вошедшему. Боковые шкафы прижаты к стенам; сквозной проход свободен.',objects:[
 ['node04-console','computer','Терминал',15.3,1.55,'south',2.15,.9],
 ['node04-service-a','cabinet','Электрошкаф',11.38,6.6,'east',1.4,.65],
 ['node04-service-b','cabinet','Электрошкаф',19.62,6.6,'west',1.4,.65],
 ['node04-warning','frame','Панель',18.1,1.08,'south',.8,.07]
 ]},
 {room:'mother',title:'03 · КОМНАТА МАТЕРИ',intent:'Сервант и книги у стен. Ваза на обеденном столе; стулья обращены к столу, обход с двух сторон.',objects:[
 ['mother-buffet','cabinet','Сервант',24.6,1.36,'south',2.2,.65],
 ['mother-display-shelf','shelf','Книги',31.76,3.2,'west',1.9,.34],
 ['mother-table','vaseTable','Стол с вазой',27,4.85,'south',1.75,.95],
 ['mother-chair-a','chair','Стул',25.65,4.85,'east',.60,.60],
 ['mother-chair-b','chair','Стул',28.35,4.85,'west',.60,.60],
 ['mother-floor-lamp','lamp','Торшер',30.9,8.9,'north',.42,.42],
 ['mother-flowers','plant','Цветы',22.55,8.65,'south',.50,.50],
 ['mother-photo','frame','Фото',25.3,9.92,'north',.85,.07]
 ]},
 {room:'office',title:'04 · КАБИНЕТ ДЖЕКА',intent:'Рабочая стена на севере, архив на востоке, резервная копия и принтер на западном пристенном столе.',objects:[
 ['jack-office-desk','dualComputer','Два монитора',39.1,1.66,'south',3.0,1.1],
 ['office-chair','chair','Кресло',39.1,2.95,'north',.66,.66],
 ['office-tower','tower','Системный блок',41.0,1.5,'south',.40,.62],
 ['backup-side-table','backupTable','Резервная копия',34.48,3.6,'east',1.1,.78],
 ['office-printer-table','printerTable','Принтер',34.45,7.45,'east',1.1,.75],
 ['office-bookshelf','shelf','Книги',44.76,3.4,'west',2.2,.34],
 ['office-filing','cabinet','Документы',44.60,7.5,'west',1.6,.65],
 ['office-calendar','frame','Календарь',35.9,1.08,'south',.65,.07]
 ]},
 {room:'archive',title:'05 · АРХИВ',intent:'Параллельные ряды стеллажей, широкий центральный проход. Игровое место смотрит в комнату.',objects:[
 ['archive-rack-a','rack','Стойка',34.50,14.4,'east',.76,.76],
 ['archive-rack-b','rack','Стойка',34.50,19.5,'east',.76,.76],
 ['archive-shelf-a','shelf','Архив',37.0,12.25,'south',2.5,.34],
 ['archive-shelf-b','shelf','Архив',38.1,21.75,'north',2.5,.34],
 ['archive-storage','cabinet','Хранение',42.3,12.4,'south',1.6,.65],
 ['tetris-station','computer','Тетрис',46.45,19.1,'west',1.8,.9],
 ['tetris-flash-banner','webBanner','FLASH PLAYER 6',40.0,12.08,'south',1.8,.08],
 ['tetris-chair','chair','Кресло',45.3,19.1,'east',.60,.60],
 ['archive-crate','crate','Ящик',43.4,21.4,'north',.65,.65],
 ]},
 {room:'yard',title:'06 · ДВОР В ПУСТОТЕ',intent:'Качели и горка разделены открытой площадкой. Лавка смотрит на игровую зону. Никаких стен вокруг острова.',objects:[
 ['yard-swings','swings','Качели',51.6,15.4,'south',3.1,1.5],
 ['yard-slide','slide','Горка',60.0,15.8,'south',1.2,2.5],
 ['yard-climber','climber','Лесенка',61.3,20.6,'west',1.9,.35],
 ['yard-sandbox','sandbox','Песочница',59.9,23.5,'south',2.1,1.65],
 ['yard-bench','bench','Лавка',49.2,22.0,'east',1.7,.55],
 ['yard-chalk','chalk','Крестики-нолики',55.5,13.4,'south',2.1,.20],
 ['yard-lamp','streetLamp','Фонарь',62.8,24.8,'north',.4,.4],
 ['yard-ball','ball','Мяч',53.1,22.8,'south',.3,.3],
 ]},
 {room:'apartment',title:'07 · ВОСКРЕСЕНЬЯ / МАРТ',intent:'Два отдельных помещения: слева жилая комната с одним телефоном; справа пустая комната воспоминания. Проход открывается после звонка.',objects:[
 ['adult-sofa','sofa','Диван',50.4,28.5,'south',2.0,.76],
 ['adult-coffee-table','bookTable','Журнальный стол',50.4,30.05,'south',1.25,.65],
 ['adult-phone-table','phoneTable','Один телефон',53.8,37.5,'north',.95,.65],
 ['adult-bookcase','shelf','Книги',48.25,35.6,'east',2.0,.34],
 ['adult-lamp','lamp','Торшер',48.25,29.25,'south',.42,.42],
 ['adult-wall-photo','frame','Фото',50.4,28.08,'south',.85,.07],
 ['march-empty-wall','emptyWall','ПУСТАЯ СТЕНА',58.5,28.06,'south',4.8,.06]
 ]},
 {room:'kitchen',title:'08 · КУХНЯ АДЫ',intent:'Вся рабочая кухня вдоль северной стены. Холодильник в том же ряду. Стол смещён к окну; проходы на запад и восток свободны.',objects:[
 ['kitchen-run','kitchen','Мойка / плита',40.0,28.43,'south',7.0,.78],
 ['kitchen-fridge','fridge','Холодильник',36.05,28.45,'south',.78,.78],
 ['ada-kitchen-table','mugTable','Кружка Ады',42.5,34.8,'south',1.65,.90],
 ['kitchen-chair-a','chair','Стул',41.10,34.8,'east',.6,.6],
 ['kitchen-chair-b','chair','Стул',43.90,34.8,'west',.6,.6],
 ['kitchen-calendar','frame','Календарь',34.08,30.5,'east',.65,.07],
 ['kitchen-herbs','plant','Зелень',45.45,35.5,'north',.42,.42]
 ]},
 {room:'server',title:'09 · СЕРВЕРНАЯ',intent:'Стойки стоят рабочими сторонами к центральному проходу. Диагностика у северной стены, голос — из настенного динамика.',objects:[
 ['server-rack-a','rack','Стойка',20.5,30.0,'east',.76,.76],
 ['server-rack-b','rack','Стойка',20.5,35.0,'east',.76,.76],
 ['server-rack-c','rack','Стойка',30.5,30.0,'west',.76,.76],
 ['server-console','computer','Диагностика',26.3,28.55,'south',1.8,.9],
 ['server-spares','cabinet','Запчасти',30.6,35.2,'west',1.3,.65],
 ['server-speaker','speaker','Динамик',23.0,28.07,'south',.42,.12]
 ]},
 {room:'rain',title:'10 · ДОЖДЬ / ПЕРЕХОД',intent:'Переход поперёк улицы. Столбы и ограждения по краям, центральная полоса свободна.',objects:[
 ['rain-crosswalk','crosswalk','Переход',14.4,43.2,'south',4.6,2.2],
 ['road-lamp-a','streetLamp','Фонарь',4.0,41.45,'south',.40,.40],
 ['road-lamp-b','streetLamp','Фонарь',28.0,41.45,'south',.40,.40],
 ['road-bollard-a','bollard','Столбик',11.5,45.55,'north',.22,.22],
 ['road-bollard-b','bollard','Столбик',17.0,45.55,'north',.22,.22],
 ['road-sign','sign','Знак',25.5,45.55,'north',.50,.22]
 ]},
 {room:'doorless',title:'11 · КОМНАТА БЕЗ ДВЕРЕЙ',intent:'Пустой центр с напольным рисунком. Лавка у южной стены. Ничто не маскирует исчезнувший проход.',objects:[
 ['doorless-bench','memoryBench','Лавка / память',37.3,49.5,'north',1.7,.55],
 ['doorless-centre','inlay','Место ожидания',39.5,45.0,'south',.85,.85]
 ]},
 {room:'hospital',title:'12 · ПАЛАТА',intent:'Изголовье у западной стены. Монитор и капельница рядом с кроватью; тележка у восточной стены. Вход и выход свободны.',objects:[
 ['coma-bed','bed','Кровать',48.45,42.0,'south',2.25,1.15],
 ['coma-monitor-cart','medicalMonitor','Монитор',50.4,42.0,'south',.86,.62],
 ['coma-iv','iv','Капельница',49.5,43.1,'north',.40,.40],
 ['coma-oxygen','oxygen','Кислород',47.4,47.5,'east',.34,.34],
 ['integrity-trolley','integrity','Диагностика',55.5,47.5,'west',.90,.62],
 ['coma-clock','wallClock','Часы',47.08,41.4,'east',.46,.06]
 ]},
 {room:'final',title:'13 · ПОРОГ',intent:'Телефон на пристенном столике. Центр свободен для Ады. Обе двери видны из одной точки, мебель не перекрывает ни одну.',objects:[
 ['final-phone-table','phoneTable','Телефон',47.5,55.2,'east',.95,.65],
 ['final-chair','chair','Стул',48.6,55.2,'west',.65,.65],
 ['final-clock','wallClock','Часы',58.7,52.08,'south',.46,.06],
 ['door-return','lifePortal','Вернуться к жизни',50.5,61.86,'north',1.25,.16],
 ['door-stay','stayPortal','Остаться с Адой',58.2,61.86,'north',1.25,.16]
 ]},
 {room:'dialup',title:'14 · ДОЗВОН / 56K',intent:'Комната старого подключения. Рабочее место с ЭЛТ-монитором, внешним модемом и телефонной линией; свободный проход по центру.',objects:[
 ['dialup-station','modemComputer','Модем 56K',77.8,16.0,'west',2.35,1.0],
 ['dialup-chair','chair','Кресло',76.4,16.0,'east',.68,.66],
 ['dialup-tower','tower','Системный блок',77.8,13.0,'west',.42,.62],
 ['dialup-phone-table','phoneTable','Телефонная линия',69.5,19.5,'north',.95,.65],
 ['dialup-floppy-shelf','floppyShelf','Дискеты',68.3,22.0,'east',1.45,.34],
 ['dialup-banner','chapterHeader','56K DIAL-UP',78.82,16.0,'west',2.6,.08],
 ]},
 {room:'lan',title:'15 · ЛОКАЛЬНАЯ СЕТЬ',intent:'Небольшая мастерская локальной сети. Один компьютер, центральный хаб, патч-панель и серверная стойка; кабели не пересекают проход.',objects:[
 ['lan-workstation','computer','Рабочая станция',71.1,27.6,'south',2.1,.95],
 ['lan-chair','chair','Кресло',71.1,28.95,'north',.68,.66],
 ['lan-tower','tower','Системный блок',72.8,27.55,'south',.42,.62],
 ['lan-hub-table','hubTable','Сетевой хаб',77.8,31.0,'west',1.15,.75],
 ['lan-patch-panel','patchPanel','Патч-панель',78.82,31.0,'west',2.1,.10],
 ['lan-rack','rack','Серверная стойка',77.6,36.6,'west',.76,.76],
 ['lan-floppy-shelf','floppyShelf','Сетевые карты и дискеты',68.4,36.3,'east',1.45,.34],
 ['lan-banner','chapterHeader','LOCAL NETWORK',78.82,31.0,'west',2.6,.08]
 ]},
 {room:'routing',title:'16 · МАРШРУТИЗАЦИЯ',intent:'Стол настройки сети, отдельный маршрутизатор и терминал BBS/IRC у восточной стены. Центральный проход свободен.',objects:[
 ['route-workstation','computer','Администрирование',77.8,46.0,'west',2.15,.95],
 ['route-chair','chair','Кресло',76.4,46.0,'east',.68,.66],
 ['route-tower','tower','Системный блок',77.8,43.0,'west',.42,.62],
 ['route-router-table','routerTable','Маршрутизатор',69.4,49.3,'east',1.15,.75],
 ['route-bbs-panel','bbsComputer','BBS / IRC',77.8,50.2,'west',2.0,.95],
 ['route-bbs-header','bbsHeader','BBS / IRC',78.82,50.2,'west',2.1,.08],
 ['route-rack','rack','Узел сети',77.6,52.5,'west',.76,.76],
 ['route-floppy-shelf','floppyShelf','Архив узла',68.3,52.0,'east',1.45,.34],
 ['route-banner','chapterHeader','ROUTE TABLE',78.82,46.0,'west',2.6,.08]
 ]},
 {room:'homepage',title:'17 · ЛИЧНАЯ СТРАНИЦА',intent:'Старый домашний сайт Джека. ЭЛТ-компьютер, гостевая книга, принтер, дискеты и самодельные веб-кнопки.',objects:[
 ['web-workstation','computer','Домашний сайт',77.8,61.0,'west',2.15,.95],
 ['web-chair','chair','Кресло',76.4,61.0,'east',.68,.66],
 ['web-tower','tower','Системный блок',77.8,58.0,'west',.42,.62],
 ['web-guestbook-table','guestbookTable','Гостевая книга',69.4,63.5,'east',1.2,.78],
 ['web-printer-table','printerTable','Струйный принтер',77.8,65.5,'west',1.1,.75],
 ['web-floppy-shelf','floppyShelf','Архив страниц',68.3,66.5,'east',1.45,.34],
 ['web-home-header','chapterHeader','PERSONAL HOMEPAGE',78.82,61.0,'west',2.6,.08],
 ['web-badges','webBadges','WEBRING / LINKS',73.0,57.08,'south',2.25,.08]
 ]}

];

// One continuous authored route. Internet episodes are rooms in the story,
// never teleport destinations or hidden return interactions.
export const ROUTE=['wake','dialup','terminal','mother','office','lan','archive','yard','routing','homepage','apartment','kitchen','server','rain','doorless','hospital','final'];
export const ORIGINAL_BOUNDS={
 wake:[1,1,9,8],terminal:[11,1,20,9],mother:[22,1,32,10],office:[34,1,45,10],
 archive:[34,12,47,22],yard:[48,12,64,26],apartment:[48,28,61,38],kitchen:[34,28,46,37],
 server:[20,28,31,37],rain:[1,41,31,46],doorless:[34,40,45,50],hospital:[47,40,56,50],final:[47,52,62,62],
 dialup:[67,12,79,24],lan:[67,27,79,39],routing:[67,42,79,54],homepage:[67,57,79,69]
};
let nextX=2;
export const ROOM_FRAMES={};
for(const [i,id] of ROUTE.entries()){
 const scene=PLAN.find(s=>s.room===id),[x,y,X,Y]=ORIGINAL_BOUNDS[id];
 const width=X-x,height=Y-y,left=nextX,top=10-Math.floor(height/2);
 ROOM_FRAMES[id]={bounds:[left,top,left+width,top+height],dx:left-x,dy:top-y};
 for(const object of scene.objects){object[3]+=left-x;object[4]+=top-y;}
 scene.title=String(i+1).padStart(2,'0')+' · '+scene.title.split(' · ')[1];
 nextX+=width+3;
}
PLAN.sort((a,b)=>ROUTE.indexOf(a.room)-ROUTE.indexOf(b.room));
export function roomPoint(room,x,y){const f=ROOM_FRAMES[room];return {x:x+f.dx,y:y+f.dy};}
