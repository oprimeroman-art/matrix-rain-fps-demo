import base64
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "echo-human.js"
REFERENCE = ROOT / "character-lab" / "reference.jpg"
MASK_OUT = ROOT / "character-lab" / "reference-mask.png"


# Orthographic contour landmarks traced from the enlarged reference.
# Image-coordinate units: crown y=25, sole y=778, front-view centre x=130,
# profile centre x=345. Positive Y points toward the face.
HEIGHT=1.74
S=HEIGHT/753
STEP=.0075
x=np.arange(-.33,.331,STEP,dtype=np.float32)
y=np.arange(-.23,.241,STEP,dtype=np.float32)
z=np.arange(-.035,1.791,STEP,dtype=np.float32)
X=x[None,None,:];Y=y[None,:,None];Z=z[:,None,None]
R=778-Z/S

def loft(rows):
    # row: image height, lateral centre, lateral radius, profile back and front
    a=np.asarray(rows,float)
    def val(i):
        return PchipInterpolator(a[:,0],a[:,i],extrapolate=False)(np.clip(R,a[0,0],a[-1,0]))*S
    cx=val(1); rx=np.maximum(val(2),.001)
    lo=val(3)-345*S; hi=val(4)-345*S
    cy=(lo+hi)/2; ry=np.maximum((hi-lo)/2,.001)
    radial=(np.sqrt(((X-cx)/rx)**2+((Y-cy)/ry)**2)-1)*np.minimum(rx,ry)
    return np.maximum(radial,np.maximum((a[0,0]-R)*S,(R-a[-1,0])*S)).astype(np.float32)

def join(a,b,k=.012):
    h=np.maximum(k-np.abs(a-b),0)/k
    return np.minimum(a,b)-h*h*k*.25

# Actual reference: small head, short neck, broad but sloping shoulders,
# narrow natural waist, hip volume higher than in the previous mesh.
torso=[
 (125,0,9,326,350),(138,0,20,323,355),
 (151,0,46,313,365),(165,0,60,309,379),
 (180,0,56,310,391),(198,0,51,313,399),
 (216,0,47,318,391),(235,0,40,322,381),
 (255,0,35,325,380),(275,0,34,323,380),
 (295,0,40,314,381),(315,0,51,303,382),
 (335,0,61,296,381),(355,0,66,296,380),
 (373,0,64,302,379),(385,0,53,308,375),
 (397,0,29,318,365),(405,0,2,337,341)]
field=loft(torso)

head=[
 (25,0,2,342,350),(30,0,18,323,365),
 (42,0,28,310,378),(58,0,32,305,384),
 (72,0,31,307,389),(84,0,29,314,393),
 (96,0,24,321,387),(108,0,16,327,381),
 (119,0,11,330,359),(132,0,12,326,353),
 (145,0,18,321,354)]
field=join(field,loft(head),.013)

def mirrored(rows,side):
    return [(r,side*c,w,b,f) for r,c,w,b,f in rows]

# The side-profile arm follows the shoulder down past the waist.
# Hands sit outside the hip silhouette rather than fusing into it.
arms=[
 (148,52,5,320,333),(157,62,15,313,345),
 (171,64,17,309,350),(188,66,15,311,350),
 (215,67,13,316,348),(240,69,11,322,350),
 (263,75,12,329,353),(285,80,11,334,355),
 (310,86,10,342,362),(335,91,9,348,369),
 (360,96,8,355,374),(382,101,7,360,378),
 (395,103,7,363,379),(406,105,9,364,381),
 (420,106,9,365,380),(433,104,6,365,378),
 (442,101,2,369,374)]
# Thighs and calves are continuous tapered cross sections, not round joints.
legs=[
 (337,34,27,304,378),(355,34,31,299,381),
 (377,35,32,306,380),(399,36,29,312,379),
 (425,37,25,313,375),(453,35,22,316,369),
 (483,32,19,322,363),(513,28,17,323,360),
 (542,24,16,316,355),(566,25,19,306,353),
 (590,24,20,303,351),(615,23,19,305,348),
 (644,21,15,312,345),(675,19,11,317,341),
 (705,16,9,318,341),(731,14,9,316,344),
 (748,13,12,313,355),(759,14,13,312,377),
 (770,14,13,311,399),(777,14,10,314,398),
 (778,14,2,335,385)]
for side in (-1,1):
    field=join(field,loft(mirrored(arms,side)),.010)
    field=join(field,loft(mirrored(legs,side)),.012)
# Preserve separation and soften joints without swelling the outline.
field=ndi.gaussian_filter(field,sigma=.60)

components, count = ndi.label(field < 0)
if count != 1:
    sizes = np.bincount(components.ravel())
    sizes[0] = 0
    raise RuntimeError(f"Expected one connected woman mesh, got {count} components; sizes={sorted(sizes[1:], reverse=True)[:8]}")

raw, faces, _, _ = marching_cubes(field, 0, allow_degenerate=False)
coords = raw.T
gz, gy, gx = np.gradient(field, STEP, STEP, STEP)
nx = ndi.map_coordinates(gx, coords, order=1, mode="nearest")
ny = ndi.map_coordinates(gy, coords, order=1, mode="nearest")
nz = ndi.map_coordinates(gz, coords, order=1, mode="nearest")
normals = np.stack([nx, ny, nz], axis=1)
normals /= np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-8)

vertices_xyz = np.column_stack([
    raw[:, 2] * STEP + x[0],
    raw[:, 1] * STEP + y[0],
    raw[:, 0] * STEP + z[0]
]).astype(np.float32)

u = np.arctan2(vertices_xyz[:, 1], vertices_xyz[:, 0]) / (2 * np.pi) + .5
v = vertices_xyz[:, 2] / HEIGHT
rows = [
    [vertices_xyz[i, 0], vertices_xyz[i, 1], vertices_xyz[i, 2],
     normals[i, 0], normals[i, 1], normals[i, 2], u[i], v[i]]
    for i in range(len(vertices_xyz))
]

indices = []
duplicates = {}
for tri in faces:
    seam = (u[tri].max() - u[tri].min()) > .5
    for vertex_index in tri:
        shift = 1 if seam and u[vertex_index] < .5 else 0
        key = (int(vertex_index), shift)
        if key not in duplicates:
            if shift:
                row = rows[int(vertex_index)].copy()
                row[6] += 1
                duplicates[key] = len(rows)
                rows.append(row)
            else:
                duplicates[key] = int(vertex_index)
        indices.append(duplicates[key])

vertices = np.asarray(rows, dtype=np.float32)
indices = np.asarray(indices, dtype="<u2")
if len(vertices) >= 65536 or indices.max() >= len(vertices):
    raise RuntimeError(f"16-bit mesh limit exceeded: {len(vertices)} vertices")

packed = np.empty((len(vertices), 8), dtype="<i2")
packed[:, :3] = np.clip(np.round(vertices[:, :3] * 16000), -32767, 32767).astype(np.int16)
packed[:, 3:6] = np.clip(np.round(vertices[:, 3:6] * 32767), -32767, 32767).astype(np.int16)
packed[:, 6:8] = np.clip(np.round(vertices[:, 6:8] * 20000), -32767, 32767).astype(np.int16)
data = base64.b64encode(packed.tobytes() + indices.tobytes()).decode("ascii")
chunks = [data[i:i + 120] for i in range(0, len(data), 120)]

out = chr(10).join([
    "// One connected, reference-fitted female human mesh. Generated by tools/generate_echo.py.",
    f"export const ECHO_VERTEX_COUNT = {len(vertices)};",
    f"export const ECHO_INDEX_COUNT = {len(indices)};",
    "export const ECHO_POSITION_SCALE = 16000;",
    "export const ECHO_UV_SCALE = 20000;",
    "export const ECHO_MESH_DATA = [",
    *["  " + json.dumps(chunk) + "," for chunk in chunks],
    '].join("");'
]) + chr(10)
OUT.write_text(out, encoding="utf-8")

print(json.dumps({
    "components": int(count),
    "vertices": int(len(vertices)),
    "triangles": int(len(indices) // 3),
    "asset_bytes": len(out.encode("utf-8")),
    "bounds_min": vertices_xyz.min(axis=0).round(4).tolist(),
    "bounds_max": vertices_xyz.max(axis=0).round(4).tolist(),
    "reference_mask": str(MASK_OUT.relative_to(ROOT))
}, ensure_ascii=False))
