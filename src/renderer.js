const TEX_W = 512;
const TEX_H = 512;
const GLYPHS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=<>[]{}";
const EYE_HEIGHT = 0.54;
const FOV_PLANE = 0.66;
const mod = (value, size) => ((value % size) + size) % size;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function intersectBox2D(px, py, dx, dy, box) {
  const invX = 1 / (dx || 0.000001);
  const invY = 1 / (dy || 0.000001);
  const tx1 = (box.minX - px) * invX;
  const tx2 = (box.maxX - px) * invX;
  const ty1 = (box.minY - py) * invY;
  const ty2 = (box.maxY - py) * invY;
  const nearX = Math.min(tx1, tx2);
  const farX = Math.max(tx1, tx2);
  const nearY = Math.min(ty1, ty2);
  const farY = Math.max(ty1, ty2);
  const near = Math.max(nearX, nearY);
  const far = Math.min(farX, farY);
  if (far < Math.max(near, 0.05)) return null;

  const distance = near > 0.05 ? near : far;
  const side = nearX > nearY ? 0 : 1;
  const hitX = px + distance * dx;
  const hitY = py + distance * dy;
  const u = side === 0
    ? (hitY - box.minY) / box.depth
    : (hitX - box.minX) / box.width;

  return { distance, side, u: clamp(u, 0, 0.9999) };
}

export class MatrixRenderer {
  constructor(canvas, map) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.map = map;
    this.texture = document.createElement("canvas");
    this.texture.width = TEX_W;
    this.texture.height = TEX_H;
    this.textureCtx = this.texture.getContext("2d", { willReadFrequently: true });
    this.texturePattern = this.ctx.createPattern(this.texture, "repeat");
    this.width = 0;
    this.height = 0;
    this.frame = null;
    this.zBuffer = null;
    this.objectZBuffer = null;
    this.rays = [];
    this.resize();
  }

  resize() {
    const cssWidth = Math.max(320, window.innerWidth || 1280);
    const cssHeight = Math.max(240, window.innerHeight || 720);
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      1.25,
      1920 / cssWidth,
      1080 / cssHeight
    );

    this.width = Math.max(320, Math.round(cssWidth * ratio));
    this.height = Math.max(240, Math.round(cssHeight * ratio));
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.canvas.style.width = "100vw";
    this.canvas.style.height = "100vh";
    this.frame = this.ctx.createImageData(this.width, this.height);
    this.zBuffer = new Float32Array(this.width);
    this.objectZBuffer = new Float32Array(this.width);
    this.rays = new Array(this.width);
    this.ctx.imageSmoothingEnabled = false;
  }

  updateMatrixTexture(time) {
    const ctx = this.textureCtx;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, TEX_W, TEX_H);
    ctx.font = "10px monospace";
    ctx.textBaseline = "top";

    for (let x = 1; x < TEX_W; x += 8) {
      const seed = (x * 73) % 509;
      const speed = 0.62 + (x % 9) * 0.095;
      const head = mod(time * (24 + (x % 5) * 3) * speed + seed * 1.7, TEX_H + 190) - 85;
      const length = 13 + (x % 7) * 2;

      for (let i = 0; i < length; i++) {
        const y = head - i * 10;
        if (y < -12 || y > TEX_H + 2) continue;
        const glyphIndex = (x * 13 + i * 17 + Math.floor(time * 3 + x)) % GLYPHS.length;
        const green = i === 0 ? 255 : Math.max(12, 185 - i * 9);
        ctx.fillStyle = "rgb(0," + green + "," + Math.floor(green * 0.2) + ")";
        ctx.fillText(GLYPHS[glyphIndex], x, y);
      }
    }

    for (let i = 0; i < 18; i++) {
      const y = mod(i * 29 + Math.floor(time * (7 + i % 5)), TEX_H);
      ctx.fillStyle = "rgba(0,190,52,0.18)";
      ctx.fillRect(0, y, TEX_W, 1);
    }
  }

  castRays(player) {
    const w = this.width;
    const h = this.height;
    const dirX = Math.cos(player.angle);
    const dirY = Math.sin(player.angle);
    const planeX = -dirY * FOV_PLANE;
    const planeY = dirX * FOV_PLANE;

    for (let x = 0; x < w; x++) {
      const cameraX = (2 * x) / w - 1;
      const rayDirX = dirX + planeX * cameraX;
      const rayDirY = dirY + planeY * cameraX;
      let mapX = Math.floor(player.x);
      let mapY = Math.floor(player.y);
      const deltaDistX = Math.abs(1 / (rayDirX || 0.000001));
      const deltaDistY = Math.abs(1 / (rayDirY || 0.000001));
      let stepX;
      let stepY;
      let sideDistX;
      let sideDistY;

      if (rayDirX < 0) {
        stepX = -1;
        sideDistX = (player.x - mapX) * deltaDistX;
      } else {
        stepX = 1;
        sideDistX = (mapX + 1 - player.x) * deltaDistX;
      }
      if (rayDirY < 0) {
        stepY = -1;
        sideDistY = (player.y - mapY) * deltaDistY;
      } else {
        stepY = 1;
        sideDistY = (mapY + 1 - player.y) * deltaDistY;
      }

      let side = 0;
      let hit = false;
      let steps = 0;
      while (!hit && steps++ < 80) {
        if (sideDistX < sideDistY) {
          sideDistX += deltaDistX;
          mapX += stepX;
          side = 0;
        } else {
          sideDistY += deltaDistY;
          mapY += stepY;
          side = 1;
        }
        hit = this.map[mapY]?.[mapX] !== ".";
      }

      let distance = side === 0
        ? (mapX - player.x + (1 - stepX) / 2) / (rayDirX || 0.000001)
        : (mapY - player.y + (1 - stepY) / 2) / (rayDirY || 0.000001);
      distance = Math.max(0.0001, distance);

      let wallX = side === 0
        ? player.y + distance * rayDirY
        : player.x + distance * rayDirX;
      wallX -= Math.floor(wallX);
      let textureX = Math.floor(wallX * TEX_W);
      if ((side === 0 && rayDirX > 0) || (side === 1 && rayDirY < 0)) {
        textureX = TEX_W - textureX - 1;
      }

      const lineHeight = Math.floor(h / distance);
      const drawStart = Math.max(0, Math.floor(-lineHeight / 2 + h / 2));
      const drawEnd = Math.min(h - 1, Math.floor(lineHeight / 2 + h / 2));
      this.zBuffer[x] = distance;
      this.rays[x] = {
        distance, side, wallX, textureX, drawStart, drawEnd, rayDirX, rayDirY
      };
    }

    return { dirX, dirY, planeX, planeY };
  }

  drawPlanes(player, camera, texturePixels) {
    const w = this.width;
    const h = this.height;
    const pixels = this.frame.data;
    const dirX0 = camera.dirX - camera.planeX;
    const dirY0 = camera.dirY - camera.planeY;
    const dirX1 = camera.dirX + camera.planeX;
    const dirY1 = camera.dirY + camera.planeY;

    for (let y = 0; y < h; y++) {
      const isCeiling = y < h / 2;
      const rowPosition = isCeiling ? h / 2 - y : y - h / 2;
      if (rowPosition < 1) continue;
      const rowDistance = (0.5 * h) / rowPosition;
      const stepX = rowDistance * (dirX1 - dirX0) / w;
      const stepY = rowDistance * (dirY1 - dirY0) / w;
      let worldX = player.x + rowDistance * dirX0;
      let worldY = player.y + rowDistance * dirY0;

      for (let x = 0; x < w; x++) {
        const pixelIndex = (y * w + x) * 4;
        if (rowDistance < this.zBuffer[x]) {
          const tx = mod(Math.floor(worldX * 32), TEX_W);
          let ty = mod(Math.floor(worldY * 32), TEX_H);
          if (isCeiling) ty = TEX_H - ty - 1;
          const textureIndex = (ty * TEX_W + tx) * 4;
          let green = texturePixels[textureIndex + 1];
          const gridDistance = Math.min(
            Math.abs(worldX - Math.round(worldX)),
            Math.abs(worldY - Math.round(worldY))
          );
          const depthLight = 0.8 / (1 + rowDistance * 0.16);
          if (gridDistance < 0.022 && rowDistance < 15) green = Math.max(green, 78);
          green = Math.floor(green * depthLight * (isCeiling ? 0.74 : 0.9));
          pixels[pixelIndex] = 0;
          pixels[pixelIndex + 1] = green;
          pixels[pixelIndex + 2] = Math.floor(green * 0.12);
          pixels[pixelIndex + 3] = 255;
        } else {
          pixels[pixelIndex] = 0;
          pixels[pixelIndex + 1] = 0;
          pixels[pixelIndex + 2] = 0;
          pixels[pixelIndex + 3] = 255;
        }
        worldX += stepX;
        worldY += stepY;
      }
    }
    this.ctx.putImageData(this.frame, 0, 0);
  }

  drawWalls() {
    const ctx = this.ctx;
    for (let x = 0; x < this.width; x++) {
      const ray = this.rays[x];
      if (!ray || ray.drawEnd <= ray.drawStart) continue;
      ctx.drawImage(
        this.texture,
        ray.textureX, 0, 1, TEX_H,
        x, ray.drawStart, 1, ray.drawEnd - ray.drawStart + 1
      );

      const depthShade = Math.min(0.82, ray.distance * 0.09) + (ray.side ? 0.15 : 0);
      ctx.fillStyle = "rgba(0,0,0," + depthShade + ")";
      ctx.fillRect(x, ray.drawStart, 1, ray.drawEnd - ray.drawStart + 1);

      const edge = ray.wallX < 0.025 || ray.wallX > 0.975;
      if (edge || ray.side === 1) {
        const alpha = edge ? 0.68 : 0.2;
        ctx.fillStyle = "rgba(0,255,76," + (alpha / (1 + ray.distance * 0.12)) + ")";
        ctx.fillRect(x, ray.drawStart, 1, ray.drawEnd - ray.drawStart + 1);
      }
    }
  }

  projectVertex(player, camera, vertex) {
    const relX = vertex.x - player.x;
    const relY = vertex.y - player.y;
    const depth = relX * camera.dirX + relY * camera.dirY;
    if (depth <= 0.12) return null;
    const side = relX * -camera.dirY + relY * camera.dirX;
    return {
      x: this.width / 2 + (side / (depth * FOV_PLANE)) * (this.width / 2),
      y: this.height / 2 - ((vertex.z - EYE_HEIGHT) * this.height) / depth,
      depth
    };
  }

  drawFurniture(player, furniture, camera) {
    const ctx = this.ctx;
    this.objectZBuffer.fill(Infinity);

    for (let x = 0; x < this.width; x++) {
      const ray = this.rays[x];
      if (!ray) continue;
      const hits = [];

      for (const box of furniture) {
        const hit = intersectBox2D(player.x, player.y, ray.rayDirX, ray.rayDirY, box);
        if (hit && hit.distance < ray.distance && hit.distance > 0.08) {
          hits.push({ ...hit, box });
        }
      }

      if (!hits.length) continue;
      hits.sort((a, b) => b.distance - a.distance);
      this.objectZBuffer[x] = hits[hits.length - 1].distance;

      for (const hit of hits) {
        const box = hit.box;
        const distance = hit.distance;
        const top = Math.floor(this.height / 2 - ((box.z1 - EYE_HEIGHT) * this.height) / distance);
        const bottom = Math.ceil(this.height / 2 - ((box.z0 - EYE_HEIGHT) * this.height) / distance);
        if (bottom < 0 || top >= this.height || bottom <= top) continue;

        const drawTop = clamp(top, 0, this.height - 1);
        const drawBottom = clamp(bottom, 0, this.height - 1);
        const textureX = clamp(Math.floor(hit.u * TEX_W), 0, TEX_W - 1);
        const drawHeight = drawBottom - drawTop + 1;
        ctx.drawImage(this.texture, textureX, 0, 1, TEX_H, x, drawTop, 1, drawHeight);

        const shade = Math.min(0.72, distance * 0.055) + (hit.side ? 0.2 : 0.08);
        ctx.fillStyle = "rgba(0,0,0," + shade + ")";
        ctx.fillRect(x, drawTop, 1, drawHeight);

        if (box.kind === "screen" && hit.side === 0 && ray.rayDirX > 0) {
          ctx.fillStyle = "rgba(0,255,78,0.8)";
          for (let line = 1; line <= 5; line++) {
            const lineY = drawTop + Math.floor(drawHeight * (0.16 + line * 0.12));
            if (lineY < drawBottom) ctx.fillRect(x, lineY, 1, 1);
          }
        }

        if (hit.u < 0.022 || hit.u > 0.978) {
          ctx.fillStyle = "rgba(75,255,125," + (0.62 / (1 + distance * 0.08)) + ")";
          ctx.fillRect(x, drawTop, 1, drawHeight);
        }
      }
    }

    this.drawFurnitureTops(player, furniture, camera);
  }

  drawFurnitureTops(player, furniture, camera) {
    const ctx = this.ctx;
    const sorted = furniture
      .map((box) => ({
        box,
        depth: (box.x - player.x) * camera.dirX + (box.y - player.y) * camera.dirY
      }))
      .filter((item) => item.depth > 0.2)
      .sort((a, b) => b.depth - a.depth);

    for (const item of sorted) {
      const box = item.box;
      const vertices = [
        { x: box.minX, y: box.minY, z: box.z1 },
        { x: box.maxX, y: box.minY, z: box.z1 },
        { x: box.maxX, y: box.maxY, z: box.z1 },
        { x: box.minX, y: box.maxY, z: box.z1 }
      ];
      const projected = vertices.map((vertex) => this.projectVertex(player, camera, vertex));
      if (projected.some((point) => point === null)) continue;

      const minX = Math.max(0, Math.floor(Math.min(...projected.map((p) => p.x))));
      const maxX = Math.min(this.width - 1, Math.ceil(Math.max(...projected.map((p) => p.x))));
      if (maxX <= minX) continue;

      ctx.save();
      ctx.beginPath();
      for (let x = minX; x <= maxX; x++) {
        if (item.depth < this.zBuffer[x] && item.depth <= this.objectZBuffer[x] + 0.9) {
          ctx.rect(x, 0, 1, this.height);
        }
      }
      ctx.clip();

      ctx.beginPath();
      ctx.moveTo(projected[0].x, projected[0].y);
      for (let i = 1; i < projected.length; i++) {
        ctx.lineTo(projected[i].x, projected[i].y);
      }
      ctx.closePath();
      ctx.fillStyle = "#000";
      ctx.fill();
      ctx.globalAlpha = 0.52;
      ctx.fillStyle = this.texturePattern;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(0,255,82,0.82)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawNotes(player, notes, camera, nearbyNote) {
    const ctx = this.ctx;
    const determinant = camera.planeX * camera.dirY - camera.dirX * camera.planeY;
    const inverseDeterminant = 1 / determinant;

    for (const note of notes) {
      const relativeX = note.x - player.x;
      const relativeY = note.y - player.y;
      const transformX = inverseDeterminant * (camera.dirY * relativeX - camera.dirX * relativeY);
      const transformY = inverseDeterminant * (-camera.planeY * relativeX + camera.planeX * relativeY);
      if (transformY <= 0.15) continue;

      const screenX = Math.floor((this.width / 2) * (1 + transformX / transformY));
      if (screenX < 0 || screenX >= this.width) continue;
      if (transformY > this.zBuffer[screenX]) continue;
      if (transformY > this.objectZBuffer[screenX]) continue;

      const height = Math.max(9, Math.min(44, Math.floor(this.height / transformY * 0.22)));
      const width = Math.max(6, Math.floor(height * 0.68));
      const top = Math.floor(this.height / 2 - height * 0.62);
      const left = screenX - Math.floor(width / 2);
      const active = nearbyNote?.id === note.id;

      ctx.save();
      ctx.shadowColor = "#00ff55";
      ctx.shadowBlur = active ? 10 : 4;
      ctx.fillStyle = "#000";
      ctx.fillRect(left, top, width, height);
      ctx.strokeStyle = active ? "#72ff9a" : "#00a936";
      ctx.lineWidth = 1;
      ctx.strokeRect(left + 0.5, top + 0.5, width - 1, height - 1);
      ctx.fillStyle = "#00e84a";
      const inset = Math.max(2, Math.floor(width * 0.2));
      ctx.fillRect(left + inset, top + inset, width - inset * 2, 1);
      ctx.fillRect(left + inset, top + Math.floor(height * 0.42), width - inset * 2, 1);
      ctx.fillRect(left + inset, top + Math.floor(height * 0.58), width - inset * 2, 1);
      ctx.fillRect(screenX - 1, top + height - 3, 2, 2);
      ctx.restore();
    }
  }

  drawVignette() {
    const ctx = this.ctx;
    const gradient = ctx.createRadialGradient(
      this.width / 2, this.height / 2, this.height * 0.12,
      this.width / 2, this.height / 2, this.width * 0.72
    );
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.68)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  render(player, notes, furniture, time, nearbyNote) {
    this.updateMatrixTexture(time);
    const texturePixels = this.textureCtx.getImageData(0, 0, TEX_W, TEX_H).data;
    const camera = this.castRays(player);
    this.drawPlanes(player, camera, texturePixels);
    this.drawWalls();
    this.drawFurniture(player, furniture, camera);
    this.drawNotes(player, notes, camera, nearbyNote);
    this.drawVignette();
  }
}
