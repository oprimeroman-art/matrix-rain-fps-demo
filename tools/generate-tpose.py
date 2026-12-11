
from pathlib import Path
import numpy as np, base64, json
from scipy.interpolate import PchipInterpolator
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
from PIL import Image,ImageDraw
root=Path(__file__).parent
# Reference sheet normalized to 1000x750. Front center 230.5, profile axis 500, crown 66, sole 629.
S=1.74/563
step=.008
x=np.arange(-.72,.721,step,dtype=np.float32)
y=np.arange(-.145,.211,step,dtype=np.float32)
z=np.arange(-.025,1.79,step,dtype=np.float32)
X=x[None,None,:];Y=y[None,:,None];Z=z[:,None,None]
R=629-Z/S
def interp(rows,t,i):
 a=np.array(rows,float)
 return PchipInterpolator(a[:,0],a[:,i])(np.clip(t,a[0,0],a[-1,0])).astype(np.float32)
def body(rows,side=0):
 # row, x center offset, x halfwidth, side-view back, side-view front
 t=R
 cx=interp(rows,t,1)*S*side
 rx=np.maximum(interp(rows,t,2)*S,.0005)
 lo=(interp(rows,t,3)-500)*S; hi=(interp(rows,t,4)-500)*S
 cy=(lo+hi)*.5;ry=np.maximum((hi-lo)*.5,.0005)
 q=np.sqrt(((X-cx)/rx)**2+((Y-cy)/ry)**2)
 return np.maximum((q-1)*np.minimum(rx,ry),np.maximum((rows[0][0]-R)*S,(R-rows[-1][0])*S)).astype(np.float32)
def join(a,b,k=.012):
 h=np.maximum(k-np.abs(a-b),0)/k
 return np.minimum(a,b)-h*h*k*.25
# Continuous cranium, jaw, neck, shoulder girdle, chest, waist and pelvis.
# Front and profile widths are measured from the reference contour, not guessed generic proportions.
trunk=[
 (66,0,.5,506,507),(70,0,13,487,524),(80,0,20.5,479,533),
 (90,0,22.5,476,535),(100,0,22.5,477,535),(110,0,21,482,538),
 (120,0,15.5,489,534),(126,0,12,491,530),(132,0,11.8,490,514),
 (140,0,13,488,512),(148,0,18,484,512),(155,0,40,482,517),
 (163,0,42,480,522),(175,0,43,478,533),(185,0,40,480,543),
 (195,0,36,482,546),(210,0,32,488,539),(225,0,28,491,539),
 (240,0,25.5,493,537),(250,0,27,493,535),(265,0,34,489,535),
 (280,0,43.5,479,534),(295,0,49,469,532),(310,0,52,465,530),
 (320,0,49,466,531),(325,0,33,468,532),(330,0,10,470,533),(332,0,1,472,532)]
field=body(trunk)
# Each leg uses its own silhouette, centerline and the profile depth.
# The inner seam opens at the crotch; no skirt-like closed pelvis.
leg=[
 (299,25,20,469,533),(310,26,25,465,530),(320,27.5,26,466,531),
 (330,28,24.5,470,533),(340,29,24,477,533),(350,29,22,479,533),
 (360,28,21,478,532),(380,25,19,479,529),(400,22,16,483,525),
 (420,20,13,485,520),(440,16.5,13,484,518),(450,16,13.5,482,515),
 (460,17,14.5,479,511),(480,19,16,472,508),(490,19,16,471,507),
 (500,18.5,15.5,472,507),(520,16,13,475,505),(540,14,10,480,504),
 (560,12,8.5,483,504),(580,11,7,485,506),(590,11,8,485,509),
 (600,11,7.5,483,515),(610,11.5,9,480,528),(620,12,11,479,549),
 (625,12,12,480,558),(628,12,11,482,557),(629,12,1,486,552)]
for side in [-1,1]:
 field=join(field,body(leg,side),.008)
# Arms use horizontal lofts. Vertical contours were sampled at each x in the T-pose.
arms=[
 (29,157,184,15),(35,155,190,17),(45,155,181,15),(55,157,179,13),
 (65,161,179,10),(80,164,179,8),(95,164,179,8),(110,163,181,9),
 (125,164,180,8),(140,166,178,7),(155,167,177,6),(170,168,177,5),
 (180,169,180,8),(190,170,181,8),(200,172,177,5),(210,174,179,3),
 (217,176,179,2),(220,177,178,.4)]
A=np.abs(X)/S
top=interp(arms,A,1);bot=interp(arms,A,2)
rz=np.maximum((bot-top)*.5*S,.0005)
zc=(629-(top+bot)*.5)*S
ry=np.maximum(interp(arms,A,3)*S,.0005)
arm=(np.sqrt(((Z-zc)/rz)**2+((Y-.008)/ry)**2)-1)*np.minimum(rz,ry)
arm=np.maximum(arm,np.maximum((arms[0][0]-A)*S,(A-arms[-1][0])*S))
field=join(field,arm,.012)
# Subtle anatomical sculpting, localized to the front and back; preserve outer contours.
# Small eye sockets, cheek planes, nose and lips distinguish front from back.
def ell(cx,cy,cz,rx,ry,rz):
 return (np.sqrt(((X-cx)/rx)**2+((Y-cy)/ry)**2+((Z-cz)/rz)**2)-1)*min(rx,ry,rz)
def cut(a,b,k=.004):return -join(-a,b,k)
for side in [-1,1]:
 field=cut(field,ell(side*.032,.100,1.632,.023,.022,.011),.004)
# Soft nose projects forward at the actual profile nose height.
field=join(field,ell(0,.103,1.607,.010,.020,.023),.006)
# Create an understated rear spinal groove and chest separation (surface detail, not sticks).
field=cut(field,ell(0,-.071,1.31,.008,.015,.11),.004)
field=cut(field,ell(0,.132,1.34,.009,.009,.040),.004)
# Smooth voxelization without destroying the traced shape.
field=ndi.gaussian_filter(field,.63)
labels,count=ndi.label(field<0)
sizes=np.bincount(labels.ravel());sizes[0]=0
if count!=1:
 main=labels==sizes.argmax()
 field[(field<0)&~main]=step
 print("small isolated voxel components removed",count-1)
raw,faces,_,_=marching_cubes(field,0,allow_degenerate=False)
coords=raw.T
gz,gy,gx=np.gradient(field,step,step,step)
norm=np.stack([ndi.map_coordinates(g,coords,order=1,mode='nearest') for g in [gx,gy,gz]],axis=1)
norm/=np.maximum(np.linalg.norm(norm,axis=1,keepdims=True),1e-8)
v=np.column_stack([raw[:,2]*step+x[0],raw[:,1]*step+y[0],raw[:,0]*step+z[0]])
# Planar x/z coordinates for straight vertical Matrix code across the arms and body.
uv=np.column_stack([v[:,0]/1.5+.5,v[:,2]/1.74])
packed=np.empty((len(v),8),dtype='<i2')
packed[:,:3]=np.round(v*16000).astype('<i2')
packed[:,3:6]=np.round(norm*32767).astype('<i2')
packed[:,6:]=np.round(uv*20000).astype('<i2')
assert len(v)<65536
ix=faces.astype('<u2')
b64=base64.b64encode(packed.tobytes()+ix.tobytes()).decode()
out=chr(10).join([f'export const ECHO_VERTEX_COUNT = {len(v)};',f'export const ECHO_INDEX_COUNT = {ix.size};','export const ECHO_POSITION_SCALE = 16000;','export const ECHO_UV_SCALE = 20000;','export const ECHO_MESH_DATA = [',*[json.dumps(b64[i:i+120])+',' for i in range(0,len(b64),120)],'].join("");'])
(root/'tpose-mesh.js').write_text(out)
# Offline rasterization of the actual triangle mesh: three views, no generated illustration.
im=Image.new('RGB',(1400,800),(2,8,7));d=ImageDraw.Draw(im)
scale=370
for center,axis,sign,name in [(290,1,1,'FRONT'),(700,0,1,'PROFILE'),(1110,1,-1,'BACK')]:
 h=1-axis
 pts=np.column_stack([center+v[:,h]*scale*(1 if axis==0 else sign),744-v[:,2]*scale])
 depth=v[:,axis]*sign; order=np.argsort(depth[ix].mean(axis=1))
 nn=norm[ix].mean(axis=1)
 lighting=np.clip(nn[:,axis]*sign*.65+nn[:,2]*.28+nn[:,h]*.18,0,1)
 for j in order:
  val=int(35+150*lighting[j]);d.polygon([tuple(pt) for pt in pts[ix[j]]],fill=(int(val*.18),val,int(val*.78)))
 d.text((center-20,770),name,fill=(130,210,190))
im.save(root/'tpose-preview.png')
print(json.dumps({'vertices':len(v),'triangles':len(ix),'bounds':[v.min(axis=0).tolist(),v.max(axis=0).tolist()],'asset_bytes':len(out)}))
