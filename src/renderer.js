const TEX_W = 256;
const TEX_H = 256;
const GLYPHS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=<>[]{}";
const mod = (value, size) => ((value % size) + size) % size;

export class MatrixRenderer {
  constructor(canvas, map) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.map = map;
    this.width = canvas.width;
    this.height = canvas.height;
    this.texture = document.createElement("canvas");
    this.texture.width = TEX_W;
    this.texture.height = TEX_H;
    this.textureCtx = this.texture.getContext("2d", { willReadFrequently: true });
    this.frame = this.ctx.createImageData(this.width, this.height);
    this.zBuffer = new Float32Array(this.width);
    this.rays = new Array(this.width);
    this.ctx.imageSmoothingEnabled = false;
  }

  updateMatrixTexture(time) {
    const ctx = this.textureCtx;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, TEX_W, TEX_H);
    ctx.font = "11px monospace";
    ctx.textBaseline = "top";

    for (let x = 1; x < TEX_W; x += 10) {
      const seed = (x * 73) % 251;
      const speed = 0.55 + (x % 7) * 0.12;
      const head = mod(time * 31 * speed + seed * 2.7, TEX_H + 150) - 65;
      const length = 11 + (x % 6) * 2;
      for (let i = 0; i < length; i++) {
        const y = head - i * 12;
        if (y < -12 || y > TEX_H + 2) continue;
        const glyphIndex = (x * 13 + i * 17 + Math.floor(time * 2 + x)) % GLYPHS.length;
        const green = i === 0 ? 245 : Math.max(20, 175 - i * 11);
        ctx.fillStyle = "rgb(0," + green + "," + Math.floor(green * 0.22) + ")";
        ctx.fillText(GLYPHS[glyphIndex], x, y);
      }
    }

    for (let i = 0; i < 7; i++) {
      const y = mod(i * 43 + Math.floor(time * (5 + i)), TEX_H);
      ctx.fillStyle = "rgba(0,180,48,0.22)";
      ctx.fillRect(0, y, TEX_W, 1);
    }
  }

  castRays(player) {
    const w = this.width;
    const h = this.height;
    const dirX = Math.cos(player.angle);
    const dirY = Math.sin(player.angle);
    const planeX = -dirY * 0.66;
    const planeY = dirX * 0.66;

    for (let x = 0; x < w; x++) {
      const cameraX = (2 * x) / w - 1;
      const rayDirX = dirX + planeX * cameraX;
      const rayDirY = dirY + planeY * cameraX;
      let mapX = Math.floor(player.x);
      let mapY = Math.floor(player.y);
      const deltaDistX = Math.abs(1 / (rayDirX || 0.000001));
      const deltaDistY = Math.abs(1 / (rayDirY || 0.000001));
      let stepX, stepY, sideDistX, sideDistY;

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
      while (!hit && steps++ < 64) {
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
      this.rays[x] = { distance, side, wallX, textureX, drawStart, drawEnd };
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
          const tx = mod(Math.floor(worldX * 20), TEX_W);
          let ty = mod(Math.floor(worldY * 20), TEX_H);
          if (isCeiling) ty = TEX_H - ty - 1;
          const textureIndex = (ty * TEX_W + tx) * 4;
          let green = texturePixels[textureIndex + 1];
          const gridDistance = Math.min(
            Math.abs(worldX - Math.round(worldX)),
            Math.abs(worldY - Math.round(worldY))
          );
          const depthLight = 0.76 / (1 + rowDistance * 0.17);
          if (gridDistance < 0.025 && rowDistance < 13) green = Math.max(green, 72);
          green = Math.floor(green * depthLight * (isCeiling ? 0.7 : 0.82));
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

      const depthShade = Math.min(0.84, ray.distance * 0.105) + (ray.side ? 0.18 : 0);
      ctx.fillStyle = "rgba(0,0,0," + depthShade + ")";
      ctx.fillRect(x, ray.drawStart, 1, ray.drawEnd - ray.drawStart + 1);

      const edge = ray.wallX < 0.035 || ray.wallX > 0.965;
      if (edge || ray.side === 1) {
        const alpha = edge ? 0.72 : 0.24;
        ctx.fillStyle = "rgba(0,255,76," + (alpha / (1 + ray.distance * 0.12)) + ")";
        ctx.fillRect(x, ray.drawStart, 1, ray.drawEnd - ray.drawStart + 1);
      }
      if (x % 2 === 0) {
        const lineAlpha = 0.24 / (1 + ray.distance * 0.1);
        ctx.fillStyle = "rgba(0,255,76," + lineAlpha + ")";
        ctx.fillRect(x, ray.drawStart, 1, 1);
        ctx.fillRect(x, ray.drawEnd, 1, 1);
      }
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

      const height = Math.max(7, Math.min(34, Math.floor(this.height / transformY * 0.22)));
      const width = Math.max(5, Math.floor(height * 0.68));
      const top = Math.floor(this.height / 2 - height * 0.62);
      const left = screenX - Math.floor(width / 2);
      const active = nearbyNote?.id === note.id;

      ctx.save();
      ctx.shadowColor = "#00ff55";
      ctx.shadowBlur = active ? 9 : 4;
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
    gradient.addColorStop(1, "rgba(0,0,0,0.72)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  render(player, notes, time, nearbyNote) {
    this.updateMatrixTexture(time);
    const texturePixels = this.textureCtx.getImageData(0, 0, TEX_W, TEX_H).data;
    const camera = this.castRays(player);
    this.drawPlanes(player, camera, texturePixels);
    this.drawWalls();
    this.drawNotes(player, notes, camera, nearbyNote);
    this.drawVignette();
  }
}
