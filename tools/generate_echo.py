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

# The reference figure is 365 px tall in the supplied three-view sheet.
# All body measurements below are converted from that reference scale.
HEIGHT = 1.78
REFERENCE_HEIGHT_PX = 365.0
PX = HEIGHT / REFERENCE_HEIGHT_PX
STEP = 0.008

# Smooth anatomical loft, measured against the front and profile silhouettes.
# rx is the half-width in the front view; front/back are the profile half-depths.
ZK = np.array([
    .700, .740, .780, .820, .860, .900, .950, 1.000, 1.050,
    1.100, 1.150, 1.200, 1.250, 1.300, 1.350, 1.390, 1.430
], dtype=np.float32)

RX_PX = np.array([
    11.3, 22.6, 30.8, 35.9, 36.9, 32.8, 26.7, 23.6, 24.2,
    26.2, 28.7, 30.8, 31.8, 33.8, 35.9, 29.7, 9.2
], dtype=np.float32)

FRONT_DEPTH_PX = np.array([
    9.2, 12.3, 15.4, 16.4, 16.4, 16.0, 19.5, 21.5, 22.6,
    19.5, 18.5, 19.5, 19.5, 18.5, 18.5, 14.8, 7.2
], dtype=np.float32)

BACK_DEPTH_PX = np.array([
    9.2, 14.4, 19.5, 21.5, 21.5, 20.5, 20.5, 20.5, 21.5,
    17.4, 16.4, 15.4, 15.4, 16.4, 18.0, 14.8, 7.2
], dtype=np.float32)

PROFILE_CENTER_PX = np.array([
    -1.0, -0.8, -0.4, 0.0, 0.0, 0.0, 0.0, .4, .8,
    1.2, 1.6, 2.0, 2.4, 2.4, 2.0, 0.0, 0.0
], dtype=np.float32)

RX = RX_PX * PX
FRONT_DEPTH = FRONT_DEPTH_PX * PX
BACK_DEPTH = BACK_DEPTH_PX * PX
PROFILE_CENTER = PROFILE_CENTER_PX * PX

def make_reference_masks():
    """Create the black/white silhouette breakdown used to measure the model."""
    image = np.asarray(Image.open(REFERENCE).convert("RGB"), dtype=np.float32)
    h, w, _ = image.shape
    # The source sheet is laid out front / profile / rear.
    rois = {"front": (0, 116), "profile": (116, 207), "rear": (207, w)}
    masks = {}
    for name, (x0, x1) in rois.items():
        crop = image[:, x0:x1]
        red, green, blue = crop[..., 0], crop[..., 1], crop[..., 2]
        mask = (green > 30) & (blue > green * .22) & (green > red * 1.35)
        mask = ndi.binary_closing(mask, structure=np.ones((5, 3), dtype=bool), iterations=2)
        labels, count = ndi.label(mask)
        if count:
            sizes = np.bincount(labels.ravel())
            sizes[0] = 0
            mask = labels == int(sizes.argmax())
            mask = ndi.binary_fill_holes(mask)
        # Exclude the floor reflection beneath the feet.
        mask[374:] = False
        masks[name] = mask

    panel_w = max(m.shape[1] for m in masks.values())
    canvas = Image.new("RGB", (panel_w * 3 + 32, h), (0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    for i, name in enumerate(("front", "profile", "rear")):
        m = masks[name]
        panel = Image.new("RGB", m.shape[::-1], (0, 0, 0))
        pixels = np.zeros((m.shape[0], m.shape[1], 3), dtype=np.uint8)
        pixels[m] = (235, 235, 235)
        panel = Image.fromarray(pixels)
        canvas.paste(panel, (i * (panel_w + 16), 0))
    canvas.save(MASK_OUT)
    return masks

# Keep the extracted black/white reference breakdown alongside the generator.
REFERENCE_MASKS = make_reference_masks()

# Metric grid. +Y is the front of the woman; the face and toes point toward +Y.
x = np.arange(-.34, .341, STEP, dtype=np.float32)
y = np.arange(-.24, .241, STEP, dtype=np.float32)
z = np.arange(-.03, 1.821, STEP, dtype=np.float32)
Z = z[:, None, None]
Y = y[None, :, None]
X = x[None, None, :]

def ell(cx, cy, cz, rx, ry, rz):
    px = (X - cx) / rx
    py = (Y - cy) / ry
    pz = (Z - cz) / rz
    radius = np.sqrt(px * px + py * py + pz * pz)
    return (radius - 1.0) * min(rx, ry, rz)

def cap(a, b, r0, r1=None):
    if r1 is None:
        r1 = r0
    ax, ay, az = a
    bx, by, bz = b
    vx, vy, vz = bx - ax, by - ay, bz - az
    den = vx * vx + vy * vy + vz * vz
    t = np.clip(
        ((X - ax) * vx + (Y - ay) * vy + (Z - az) * vz) / max(den, 1e-8),
        0, 1
    )
    dx = X - (ax + t * vx)
    dy = Y - (ay + t * vy)
    dz = Z - (az + t * vz)
    return np.sqrt(dx * dx + dy * dy + dz * dz) - (r0 + (r1 - r0) * t)

def union(a, b, k=.03):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25

def profile(values):
    return PchipInterpolator(ZK, values, extrapolate=True)(z).astype(np.float32)[:, None, None]

# Torso as a smooth loft rather than stacked primitive spheres.
rx = np.maximum(profile(RX), .004)
front = np.maximum(profile(FRONT_DEPTH), .004)
back = np.maximum(profile(BACK_DEPTH), .004)
center = profile(PROFILE_CENTER)
depth = np.where(Y >= center, front, back)
radial = np.sqrt((X / rx) ** 2 + ((Y - center) / depth) ** 2)
torso = (radial - 1.0) * np.minimum(rx, depth)
torso = np.maximum(torso, np.maximum(ZK[0] - Z, Z - ZK[-1]))
field = torso.astype(np.float32)

parts = []
for side in (-1, 1):
    # Shoulder, upper arm, elbow, forearm and palm.
    parts.extend([
        ell(side * .148, 0.000, 1.365, .041, .043, .046),
        cap((side * .160, 0.000, 1.360), (side * .205, -.002, 1.110), .032, .025),
        ell(side * .205, -.002, 1.105, .026, .028, .030),
        cap((side * .205, -.002, 1.105), (side * .225, .006, .870), .024, .018),
        ell(side * .226, .012, .835, .022, .022, .041),
        cap((side * .226, .020, .830), (side * .230, .026, .785), .012, .008),
    ])

    # Four small fingers and a thumb. They remain part of the same connected surface.
    for j, length in enumerate((.047, .055, .052, .044)):
        offset = (-.012, -.004, .004, .012)[j]
        fx = side * (.226 + offset)
        spread = side * (j - 1.5) * .003
        parts.append(cap(
            (fx, .027, .814),
            (fx + spread, .036, .814 - length),
            .0065, .0045
        ))
    parts.append(cap(
        (side * .211, .008, .842),
        (side * .194, .040, .806),
        .009, .006
    ))

    # Long legs: fuller upper thighs, defined knees, slim calves and ankles.
    parts.extend([
        cap((side * .080, -.004, .800), (side * .066, -.012, .490), .054, .039),
        ell(side * .066, -.012, .475, .039, .044, .045),
        cap((side * .066, -.012, .470), (side * .045, -.022, .270), .036, .029),
        cap((side * .045, -.022, .270), (side * .040, -.020, .105), .029, .018),
        ell(side * .040, -.014, .095, .018, .024, .028),
        # Feet point forward; toes are small rather than oversized blocks.
        ell(side * .040, .045, .050, .028, .108, .027),
        cap((side * .040, .130, .038), (side * .040, .170, .035), .014, .009),
        cap((side * .040, .115, .044), (side * .058, .152, .036), .008, .005),
    ])

# Neck, skull, jaw and a restrained nose. No mannequin eyes or decorative facial parts.
parts.extend([
    cap((0, 0, 1.405), (0, 0, 1.570), .035, .037),
    ell(0, -.002, 1.665, .064, .067, .088),
    ell(0, .018, 1.610, .048, .052, .045),
    ell(0, .066, 1.645, .006, .012, .009),
])

for part in parts:
    field = union(field, part, .030)

# A light field smooth removes voxel stair-stepping without changing the silhouette.
field = ndi.gaussian_filter(field, sigma=.95)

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
