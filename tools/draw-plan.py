import json,html,math
from pathlib import Path
D=json.load(open('docs/level-plan-data.json'));out=Path('docs')
bounds=[D['ROOM_FRAMES'][scene['room']]['bounds'] for scene in D['PLAN']]
gates={tuple(p) for v in D['GATES'].values() for p in v}
def esc(x):return html.escape(str(x),quote=True)
def diagram(scene,box,idx):
 x0,y0,x1,y1=box;S=min(36,620/(x1-x0),390/(y1-y0));X=35;Y=35
 w=round((x1-x0)*S+70);h=round((y1-y0)*S+70)
 def point(x,y):return X+(x-x0)*S,Y+(y-y0)*S
 v=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(scene["title"])}"><defs><marker id="arr{idx}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#74f79a"/></marker></defs><rect width="100%" height="100%" fill="#07110c"/>']
 def free(x,y):return 0<=y<len(D['MAP']) and 0<=x<len(D['MAP'][0]) and (D['MAP'][y][x]in'.o' or(x,y)in gates)
 for y in range(y0,y1):
  for x in range(x0,x1):
   if not free(x,y):continue
   a,b=point(x,y);v.append(f'<rect x="{a}" y="{b}" width="{S}" height="{S}" fill="#0e1e15" stroke="#183124" stroke-width=".45"/>')
   for dx,dy,A,B in [(0,-1,(a,b),(a+S,b)),(1,0,(a+S,b),(a+S,b+S)),(0,1,(a,b+S),(a+S,b+S)),(-1,0,(a,b),(a,b+S))]:
    if not free(x+dx,y+dy):v.append(f'<path d="M{A[0]} {A[1]}L{B[0]} {B[1]}" stroke="#c6ead1" stroke-width="3"/>')
 for gx,gy in gates:
  if x0-1<=gx<=x1 and y0-1<=gy<=y1:
   a,b=point(gx,gy);v.append(f'<rect x="{a+1}" y="{b+1}" width="{S-2}" height="{S-2}" fill="none" stroke="#74f79a" stroke-dasharray="3 3"/>')
 ps=[p for p in D['PLACEMENTS']if p['room']==scene['room']]
 for n,p in enumerate(ps,1):
  a,b=point(p['minX'],p['minY']);pw=(p['maxX']-p['minX'])*S;ph=(p['maxY']-p['minY'])*S
  wall=p['type']in['frame','wallClock','speaker','emptyWall','arcadeWall']
  v.append(f'<rect x="{a}" y="{b}" width="{max(2,pw)}" height="{max(2,ph)}" fill="{("#173d26" if not wall else "#538866")}" stroke="#74f79a" stroke-width="1.3"/>')
  cx,cy=point(p['x'],p['y']);dx,dy={'north':(0,-1),'south':(0,1),'east':(1,0),'west':(-1,0)}[p['facing']]
  if p['type']not in['plant','lamp','ball','crosswalk','inlay','emptyWall','streetLamp','oxygen','iv','bollard']:
   v.append(f'<path d="M{cx} {cy}l{dx*18} {dy*18}" fill="none" stroke="#74f79a" marker-end="url(#arr{idx})"/>')
  # Number badges sit at the rear corner, clear of the front-direction arrow.
  tx=a+min(pw,10);ty=b+min(ph,10)
  v.append(f'<circle cx="{tx}" cy="{ty}" r="8" fill="#c6ead1"/><text x="{tx}" y="{ty+3.1}" text-anchor="middle" fill="#07110c" font-family="sans-serif" font-size="9" font-weight="700">{n}</text>')
 if scene['room']=='wake':
  a,b=point(6.15+D['ROOM_FRAMES']['wake']['dx'],4.35+D['ROOM_FRAMES']['wake']['dy']);v.append(f'<circle cx="{a}" cy="{b}" r="10" fill="none" stroke="#74f79a"/><text x="{a}" y="{b+4}" text-anchor="middle" fill="#74f79a" font-family="sans-serif" font-size="11">А</text>')
 if scene['room']=='apartment':
  a,b=point(58.5+D['ROOM_FRAMES']['apartment']['dx'],31.0+D['ROOM_FRAMES']['apartment']['dy']);v.append(f'<text x="{a}" y="{b}" text-anchor="middle" fill="#c6ead1" font-family="sans-serif" font-size="11">МАРТ</text>')
 v.append(f'<text x="{w-35}" y="18" fill="#c6ead1" font-family="sans-serif" text-anchor="end" font-size="11">СЕВЕР ↑ · {x1-x0} × {y1-y0} м</text></svg>')
 return ''.join(v),ps
cards=[];svgs=[]
for i,(scene,box)in enumerate(zip(D['PLAN'],bounds),1):
 svg,ps=diagram(scene,box,i);svgs.append(svg)
 (out/f'room-{i:02}.svg').write_text(svg)
 legend=''.join(f'<li><b>{n}</b> {esc(p["label"])} <small>({{"north":"на север","south":"на юг","east":"на восток","west":"на запад"}})</small></li>'for n,p in enumerate(ps,1))
 # Directions are shown visually; avoid repetitive prose in the legend.
 legend=''.join(f'<li><b>{n}</b> {esc(p["label"])}</li>'for n,p in enumerate(ps,1))
 cards.append(f'<section id="room-{i:02}"><h2>{esc(scene["title"])}</h2><p>{esc(scene["intent"])}</p>{svg}<ol>{legend}</ol><a href="room-{i:02}.svg" download>Скачать план помещения</a></section>')
page='''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEAD NODE — план помещений</title><style>
*{box-sizing:border-box}body{margin:0;padding:40px 5vw;background:#07110c;color:#c6ead1;font:16px/1.6 system-ui,sans-serif}main{max-width:1450px;margin:auto}h1{font-size:clamp(28px,5vw,56px);line-height:1.1}h2{font-size:22px;letter-spacing:.04em}p{max-width:900px}a{color:#74f79a}nav{display:flex;flex-wrap:wrap;gap:12px;margin:32px 0}nav a{border:1px solid #315d40;padding:8px 14px;text-decoration:none}.rooms{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:36px}section{border-top:1px solid #315d40;padding:16px 0;scroll-margin-top:15px}section p{min-height:80px;color:#99baa3}svg{width:100%;height:auto;max-height:490px}ol{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;font-size:14px}li b{display:inline-block;width:25px;color:#74f79a}small{opacity:.6}@media(max-width:850px){.rooms{grid-template-columns:1fr}body{padding:24px 5vw}section p{min-height:0}}.legend{padding:20px;border:1px solid #315d40}
</style><main><h1>DEAD NODE<br>План всех помещений</h1><p>Рабочий план, из которого собрана геометрия игры. Мебель, направление лицевой стороны, проходы и отдельная комната марта. Рисунок генерируется по реальным координатам уровня.</p><p class="legend">Контуры — стены. Пунктир — сюжетные проходы. Стрелка от предмета — его лицевая сторона. Цифры соответствуют списку под планом. Напольная мебель имеет коллизию по фактическому габариту; кабели, рисунки на полу и настенные предметы проход не перекрывают. Круг «А» — первая позиция Ады.</p><p><a href="route-plan.svg">Единый маршрут всех 17 помещений</a></p><nav>'''+''.join(f'<a href="#room-{i:02}">{i:02}</a>'for i in range(1,18))+'''</nav><div class="rooms">'''+''.join(cards)+'''</div><p><a href="../">Открыть игру</a> · <a href="floor-plan.svg" download>Все планы одним рисунком</a></p></main></html>'''
(out/'level-plan.html').write_text(page)
# One exact, downloadable poster, no invented image-generation geometry.
PW,PH=1600,2250;parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{PW}" height="{PH}" viewBox="0 0 {PW} {PH}"><rect width="100%" height="100%" fill="#07110c"/><text x="35" y="50" fill="#c6ead1" font-family="sans-serif" font-size="32">DEAD NODE — ПЛАН ПОМЕЩЕНИЙ</text>']
for i,(scene,svg)in enumerate(zip(D['PLAN'],svgs)):
 x=25+(i%3)*525;y=90+(i//3)*350
 parts.append(f'<text x="{x}" y="{y}" fill="#c6ead1" font-family="sans-serif" font-size="17">{esc(scene["title"])}</text>')
 svg=svg.replace('<svg xmlns="http://www.w3.org/2000/svg"',f'<svg x="{x}" y="{y+15}" width="495" height="315"')
 parts.append(svg)
parts.append('</svg>');(out/'floor-plan.svg').write_text(''.join(parts))
print('17 exact room plans, combined SVG and interactive HTML written')

# Exact global route: same coordinates, rooms, furniture and door cells as the game.
W=len(D['MAP'][0]);H=len(D['MAP']);S=24
svg=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*S}" height="{(H+5)*S}" viewBox="0 0 {W*S} {(H+5)*S}"><rect width="100%" height="100%" fill="#000"/><g transform="translate(0 72)">']
for scene in D['PLAN']:
 x,y,X,Y=D['ROOM_FRAMES'][scene['room']]['bounds']
 svg.append(f'<rect x="{x*S}" y="{y*S}" width="{(X-x)*S}" height="{(Y-y)*S}" fill="#061b0e" stroke="#00e84a" stroke-width="2"/>')
 svg.append(f'<text x="{(x+X)/2*S}" y="{(y-.7)*S}" text-anchor="middle" fill="#00e84a" font-family="monospace" font-size="14">{esc(scene["title"])}</text>')
for cells in D['GATES'].values():
 for x,y in cells:svg.append(f'<rect x="{x*S}" y="{y*S}" width="{S}" height="{S}" fill="#00e84a" opacity=".35"/>')
for p in D['PLACEMENTS']:
 svg.append(f'<rect x="{p["minX"]*S}" y="{p["minY"]*S}" width="{max(1,(p["maxX"]-p["minX"])*S)}" height="{max(1,(p["maxY"]-p["minY"])*S)}" fill="none" stroke="#00e84a"/>')
svg.append('</g></svg>');(out/'route-plan.svg').write_text(''.join(svg))
