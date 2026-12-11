import numpy as np
import base64, json
from pathlib import Path
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, label

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "echo-human.js"
STEP = 0.012

x=np.arange(-.39,.391,STEP,dtype=np.float32)
y=np.arange(-.27,.271,STEP,dtype=np.float32)
z=np.arange(-.075,1.831,STEP,dtype=np.float32)
Z,Y,X=np.meshgrid(z,y,x,indexing="ij")

def ell(cx,cy,cz,rx,ry,rz):
    px=(X-cx)/rx; py=(Y-cy)/ry; pz=(Z-cz)/rz
    k0=np.sqrt(px*px+py*py+pz*pz)
    k1=np.sqrt((px/rx)**2+(py/ry)**2+(pz/rz)**2)
    return k0*(k0-1)/np.maximum(k1,1e-6)

def cap(a,b,r0,r1=None):
    if r1 is None:r1=r0
    ax,ay,az=a; bx,by,bz=b
    vx=bx-ax; vy=by-ay; vz=bz-az
    den=vx*vx+vy*vy+vz*vz
    t=np.clip(((X-ax)*vx+(Y-ay)*vy+(Z-az)*vz)/max(den,1e-8),0,1)
    dx=X-(ax+t*vx); dy=Y-(ay+t*vy); dz=Z-(az+t*vz)
    return np.sqrt(dx*dx+dy*dy+dz*dz)-(r0+(r1-r0)*t)

def union(a,b,k=.021):
    h=np.maximum(k-np.abs(a-b),0)/k
    return np.minimum(a,b)-h*h*k*.25

# Cross-sections are intentionally restrained. +Y is the front, -Y is the back.
zk=np.array([.675,.715,.765,.815,.865,.915,.965,1.015,1.075,1.135,1.195,1.255,1.315,1.365,1.405,1.445],np.float32)
rxk=np.array([.105,.135,.164,.177,.169,.148,.129,.121,.126,.137,.151,.164,.177,.187,.167,.095],np.float32)
frontk=np.array([.071,.087,.103,.112,.105,.093,.081,.075,.078,.086,.098,.105,.101,.092,.075,.052],np.float32)
backk=np.array([.078,.098,.119,.128,.119,.104,.091,.083,.086,.092,.096,.095,.089,.080,.069,.050],np.float32)
cyk=np.array([-.004,-.004,-.006,-.007,-.006,-.003,0,0,.001,.002,.002,.001,0,0,0,0],np.float32)
rx=np.interp(z,zk,rxk)[:,None,None]
fd=np.interp(z,zk,frontk)[:,None,None]
bd=np.interp(z,zk,backk)[:,None,None]
cy=np.interp(z,zk,cyk)[:,None,None]
depth=np.where(Y>=cy,fd,bd)
q=np.sqrt((X/np.maximum(rx,1e-5))**2+((Y-cy)/np.maximum(depth,1e-5))**2)
radial=(q-1)*np.minimum(rx,depth)
vertical=np.maximum(zk[0]-Z,Z-zk[-1])
field=np.maximum(radial,vertical)

# Neck, head and profile features. The face points toward +Y.
head=[
 cap((0,0,1.405),(0,0,1.555),.040,.044),
 ell(0,-.002,1.665,.073,.078,.100),       # cranium
 ell(0,.018,1.602,.055,.061,.055),        # jaw and chin
 ell(0,.079,1.642,.011,.024,.016),        # nose
 ell(-.071,-.002,1.645,.011,.018,.024),   # ears
 ell(.071,-.002,1.645,.011,.018,.024),
]
for p in head: field=union(field,p,.019)

# Subtle chest volume: enough to read as a body, not exaggerated spheres.
for side in (-1,1):
    field=union(field,ell(side*.061,.094,1.222,.045,.024,.047),.012)

# Shoulders, arms, wrists and palms. Hands reach the upper thigh.
for side in (-1,1):
    parts=[
      ell(side*.158,0,1.365,.058,.057,.063),
      cap((side*.174,0,1.355),(side*.207,-.002,1.015),.037,.029),
      ell(side*.207,-.002,1.005,.030,.031,.034),
      cap((side*.207,-.002,1.005),(side*.229,.010,.705),.028,.020),
      cap((side*.229,.010,.705),(side*.232,.018,.670),.020,.018),
      ell(side*.232,.030,.626,.022,.028,.043),
    ]
    for p in parts: field=union(field,p,.018)
    lengths=(.073,.084,.081,.067)
    for j,length in enumerate(lengths):
        fx=side*(.216+j*.010)
        spread=side*(j-1.5)*.003
        field=union(field,cap((fx,.041,.606),(fx+spread,.045,.606-length),.0068,.0055),.008)
    field=union(field,cap((side*.215,.028,.642),(side*.194,.050,.594),.010,.0075),.009)

# Long, slim legs with shaped knees and calves, narrow ankles and small feet.
for side in (-1,1):
    parts=[
      cap((side*.087,-.004,.755),(side*.078,-.004,.455),.050,.037),
      ell(side*.078,-.004,.445,.038,.040,.043),
      cap((side*.078,-.004,.445),(side*.058,.002,.275),.036,.029),
      cap((side*.058,.002,.275),(side*.052,.006,.105),.029,.019),
      ell(side*.052,.010,.096,.020,.024,.031),
      ell(side*.052,.055,.052,.032,.078,.029),
      cap((side*.052,.105,.043),(side*.052,.132,.040),.022,.016),
    ]
    for p in parts: field=union(field,p,.018)

components,count=label(field<0)
if count!=1: raise RuntimeError(f"Expected one connected human surface, got {count}")
raw,faces,_,_=marching_cubes(field,0,spacing=(STEP,STEP,STEP),allow_degenerate=False)
coords=raw.T/STEP
gz,gy,gx=np.gradient(field,STEP,STEP,STEP)
nx=map_coordinates(gx,coords,order=1,mode="nearest")
ny=map_coordinates(gy,coords,order=1,mode="nearest")
nz=map_coordinates(gz,coords,order=1,mode="nearest")
norm=np.stack([nx,ny,nz],axis=1)
norm/=np.maximum(np.linalg.norm(norm,axis=1,keepdims=True),1e-8)
verts=np.column_stack([raw[:,2]+x[0],raw[:,1]+y[0],raw[:,0]+z[0]])
u=np.arctan2(verts[:,1],verts[:,0])/(2*np.pi)+.5
v=verts[:,2]/1.78
rows=[[verts[i,0],verts[i,1],verts[i,2],norm[i,0],norm[i,1],norm[i,2],u[i],v[i]] for i in range(len(verts))]
indices=[];dups={}
for tri in faces:
    seam=(u[tri].max()-u[tri].min())>.5
    for vi in tri:
        shift=1 if seam and u[vi]<.5 else 0
        key=(int(vi),shift)
        if key not in dups:
            if shift:
                row=rows[int(vi)].copy();row[6]+=1
                dups[key]=len(rows);rows.append(row)
            else: dups[key]=int(vi)
        indices.append(dups[key])
vertices=np.asarray(rows,dtype=np.float32)
indices=np.asarray(indices,dtype="<u2")
if len(vertices)>=65536 or indices.max()>=len(vertices): raise RuntimeError("16-bit index limit exceeded")
packed=np.empty((len(vertices),8),dtype="<i2")
packed[:,:3]=np.clip(np.round(vertices[:,:3]*16000),-32767,32767).astype(np.int16)
packed[:,3:6]=np.clip(np.round(vertices[:,3:6]*32767),-32767,32767).astype(np.int16)
packed[:,6:8]=np.clip(np.round(vertices[:,6:8]*20000),-32767,32767).astype(np.int16)
data=base64.b64encode(packed.tobytes()+indices.tobytes()).decode("ascii")
chunks=[data[i:i+120] for i in range(0,len(data),120)]
out = chr(10).join([
    "// One connected static human echo mesh; generated from a smooth anatomical volume.",
    f"export const ECHO_VERTEX_COUNT = {len(vertices)};",
    f"export const ECHO_INDEX_COUNT = {len(indices)};",
    "export const ECHO_POSITION_SCALE = 16000;",
    "export const ECHO_UV_SCALE = 20000;",
    "export const ECHO_MESH_DATA = [",
    *["  "+json.dumps(chunk)+"," for chunk in chunks],
    '].join("");'
]) + chr(10)
OUT.write_text(out)
print(json.dumps({"components":int(count),"vertices":len(vertices),"triangles":len(indices)//3,"asset_bytes":len(out.encode()),"bounds_min":verts.min(axis=0).tolist(),"bounds_max":verts.max(axis=0).tolist()},ensure_ascii=False))
