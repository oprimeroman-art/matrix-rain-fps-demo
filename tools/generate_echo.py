import numpy as np
import base64, json
from pathlib import Path
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, label

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "echo-human.js"
STEP = 0.010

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
rxk=np.array([.095,.125,.158,.176,.168,.145,.122,.113,.117,.129,.145,.160,.172,.177,.151,.083],np.float32)
frontk=np.array([.060,.073,.085,.092,.088,.078,.068,.064,.067,.074,.084,.098,.106,.096,.075,.052],np.float32)
backk=np.array([.068,.082,.096,.103,.098,.087,.077,.071,.073,.078,.082,.090,.112,.120,.086,.052],np.float32)
cyk=np.array([-.004,-.004,-.006,-.007,-.006,-.003,0,0,.001,.002,.002,.001,0,0,0,0],np.float32)
rx=np.interp(z,zk,rxk)[:,None,None]
fd=np.interp(z,zk,frontk)[:,None,None]
bd=np.interp(z,zk,backk)[:,None,None]
cy=np.interp(z,zk,cyk)[:,None,None]
depth=np.where(Y>=cy,fd,bd)
q=np.sqrt((X/np.maximum(rx,1e-5))**2+((Y-cy)/np.maximum(depth,1e-5))**2)
radial=(q-1)*np.minimum(rx,depth)
lower=.675+.105*np.power(np.clip(np.abs(X)/np.maximum(rx,1e-5),0,1),1.55)
upper=1.445-.045*np.clip(np.abs(X)/np.maximum(rx,1e-5),0,1)
vertical=np.maximum(lower-Z,Z-upper)
field=np.maximum(radial,vertical)

# Neck, head and profile features. The face points toward +Y.
head=[
 cap((0,0,1.405),(0,0,1.555),.032,.035),
 ell(0,-.002,1.665,.066,.070,.091),       # cranium
 ell(0,.018,1.606,.050,.055,.047),        # jaw and chin
 ell(0,.075,1.644,.010,.020,.014),        # nose
 ell(-.064,-.002,1.646,.009,.015,.020),   # ears
 ell(.064,-.002,1.646,.009,.015,.020),
 ell(0,.055,1.682,.038,.018,.014),        # brow plane
]
for p in head: field=union(field,p,.019)

# Subtle chest volume: enough to read as a body, not exaggerated spheres.
for side in (-1,1):
    field=union(field,ell(side*.055,.101,1.222,.036,.015,.038),.012)

# Shoulders, arms, wrists and palms. Hands reach the upper thigh.
for side in (-1,1):
    parts=[
      ell(side*.150,0,1.365,.049,.048,.052),
      cap((side*.168,0,1.355),(side*.255,-.002,1.075),.032,.025),
      ell(side*.255,-.002,1.065,.026,.027,.030),
      cap((side*.255,-.002,1.065),(side*.345,.010,.735),.024,.016),
      cap((side*.345,.010,.735),(side*.355,.018,.690),.016,.014),
      ell(side*.355,.030,.658,.019,.022,.034),
    ]
    for p in parts: field=union(field,p,.018)
    lengths=(.073,.084,.081,.067)
    for j,length in enumerate(lengths):
        fx=side*(.342+j*.008)
        spread=side*(j-1.5)*.003
        field=union(field,cap((fx,.041,.642),(fx+spread,.045,.642-length*.78),.0058,.0048),.008)
    field=union(field,cap((side*.352,.028,.670),(side*.318,.050,.615),.011,.008),.013)

# Long, slim legs with shaped knees and calves, narrow ankles and small feet.
for side in (-1,1):
    parts=[
      cap((side*.080,-.004,.755),(side*.068,-.004,.455),.050,.036),
      ell(side*.068,-.004,.445,.037,.039,.041),
      cap((side*.068,-.004,.445),(side*.050,.002,.285),.036,.030),
      cap((side*.050,.002,.285),(side*.046,.006,.105),.030,.018),
      ell(side*.046,.010,.096,.018,.021,.028),
      ell(side*.046,.052,.050,.029,.070,.025),
      cap((side*.046,.100,.042),(side*.046,.126,.039),.019,.014),
    ]
    for p in parts: field=union(field,p,.018)

components,count=label(field<0)
if count!=1:
    import numpy as np
    for k in range(1,count+1):
        q=np.argwhere(components==k)
        lo=q.min(axis=0);hi=q.max(axis=0)
        print("COMP",k,"voxels",len(q),"z",float(z[lo[0]]),float(z[hi[0]]),"y",float(y[lo[1]]),float(y[hi[1]]),"x",float(x[lo[2]]),float(x[hi[2]]))
    raise RuntimeError(f"Expected one connected human surface, got {count}")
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
