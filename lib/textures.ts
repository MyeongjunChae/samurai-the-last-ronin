import * as THREE from "three";

const textureCache = new Map<string, THREE.Texture>();

function canvasTexture(
  key: string,
  size: number,
  paint: (ctx: CanvasRenderingContext2D, size: number) => void,
): THREE.Texture {
  if (typeof document === "undefined") {
    return new THREE.Texture();
  }
  const cached = textureCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Texture();
  paint(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  textureCache.set(key, texture);
  return texture;
}

/** Soft radial sprite used for lanterns, moons, light shafts and mist. */
export function getGlowTexture(): THREE.Texture {
  return canvasTexture("glow", 128, (ctx, size) => {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.22, "rgba(255,255,255,.7)");
    g.addColorStop(0.55, "rgba(255,255,255,.2)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  });
}

export function getPetalTexture(): THREE.Texture {
  const texture = canvasTexture("petal", 64, (ctx, size) => {
    ctx.clearRect(0, 0, size, size);
    ctx.translate(size / 2, size / 2);
    ctx.rotate(-0.35);
    const gradient = ctx.createLinearGradient(-10, -24, 12, 24);
    gradient.addColorStop(0, "#f8d8e1");
    gradient.addColorStop(0.6, "#e8a0b2");
    gradient.addColorStop(1, "#b8566d");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.bezierCurveTo(20, -18, 22, 10, 0, 26);
    ctx.bezierCurveTo(-22, 10, -20, -18, 0, -25);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 18);
    ctx.stroke();
  });
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function getStoneTexture(): THREE.Texture {
  return canvasTexture("stone", 256, (ctx, size) => {
    ctx.fillStyle = "#3b3c3d";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i += 1) {
      const v = 42 + Math.random() * 48;
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 2},${0.1 + Math.random() * 0.22})`;
      const r = Math.random() * 5 + 0.5;
      ctx.beginPath();
      ctx.arc(Math.random() * size, Math.random() * size, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(18,18,19,.35)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i += 1) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * size, 0);
      ctx.lineTo(Math.random() * size, size);
      ctx.stroke();
    }
  });
}

export function getWoodTexture(): THREE.Texture {
  return canvasTexture("wood", 256, (ctx, size) => {
    ctx.fillStyle = "#33231b";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      ctx.strokeStyle = `rgba(${20 + Math.random() * 18},${13 + Math.random() * 10},${10 + Math.random() * 8},.5)`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 16) {
        ctx.lineTo(x, y + Math.sin((x + y) * 0.08) * 1.2);
      }
      ctx.stroke();
    }
  });
}

export function getRoofTexture(): THREE.Texture {
  const texture = canvasTexture("roof", 128, (ctx, size) => {
    ctx.fillStyle = "#1b2226";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 12) {
      ctx.strokeStyle = "rgba(7,10,12,.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
      for (let x = (y / 12) % 2 === 0 ? 0 : 8; x < size; x += 16) {
        ctx.strokeStyle = "rgba(72,82,86,.35)";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 12);
        ctx.stroke();
      }
    }
  });
  texture.repeat.set(2, 2);
  return texture;
}

export function getPaperTexture(): THREE.Texture {
  return canvasTexture("paper", 128, (ctx, size) => {
    ctx.fillStyle = "#d8b47e";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 240; i += 1) {
      ctx.fillStyle = `rgba(80,45,20,${Math.random() * 0.08})`;
      ctx.fillRect(Math.random() * size, Math.random() * size, 1, 1);
    }
    ctx.strokeStyle = "rgba(70,35,18,.4)";
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, size - 12, size - 12);
  });
}
