import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function wrapTex(c, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

// Santorini Coastal Blue Scalloped Roof Tiles
export function createBlueRoofTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4E8EC7';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 10, cols = 8, rh = 512 / rows, cw = 512 / cols;
  const shades = ['#5B9CD4', '#4B8CC4', '#69A8DF', '#5293CC'];
  for (let r = 0; r < rows + 1; r++) {
    const off = (r % 2) * (cw / 2);
    for (let col = -1; col <= cols; col++) {
      const cx = col * cw + off;
      const cy = r * rh;
      ctx.fillStyle = shades[(r * 3 + col + 8) % shades.length];
      ctx.beginPath();
      ctx.arc(cx + cw / 2, cy, cw * 0.52, 0, Math.PI);
      ctx.lineTo(cx, cy - rh);
      ctx.lineTo(cx + cw, cy - rh);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(26,56,92,0.32)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }
  return wrapTex(c, 4.5, 2.2);
}

// Light Nordic Whitewashed Plank Floor
export function createNordicWoodTexture(base = '#EFE4D2', seam = '#D8C7AE', rx = 3, ry = 3) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(130,105,80,0.06)';
    ctx.fillRect(0, y, 512, rh);
    ctx.strokeStyle = seam;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    const jx = ((r * 167 + 75) % 440) + 36;
    ctx.beginPath(); ctx.moveTo(jx, y); ctx.lineTo(jx, y + rh); ctx.stroke();
  }
  return wrapTex(c, rx, ry);
}

// Pastel Aqua Mosaic Bathroom Tile Texture
export function createBathTileTexture(rx = 4, ry = 4) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const s = 32;
  const cols = ['#E9FAFB', '#D5F3F5', '#F4FEFF', '#C7ECEF'];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = cols[(x * 3 + y * 5) % cols.length];
      ctx.fillRect(x * s, y * s, s, s);
      ctx.strokeStyle = 'rgba(155,205,212,0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2);
    }
  }
  return wrapTex(c, rx, ry);
}

// Bakery Cafe Checkered Floor (Strawberry-Cream!)
export function createCafeFloorTexture(rx = 3.5, ry = 3.5) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const s = 64;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#FFF9F5' : '#FCE0E6';
      ctx.fillRect(x * s, y * s, s, s);
    }
  }
  return wrapTex(c, rx, ry);
}

// Soft Starry Sky Wallpaper (3F Observatory!)
export function createStarryWallpaper() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#2C3E73');
  g.addColorStop(1, '#4C5F9E');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    const x = (i * 59 + 19) % 246 + 5;
    const y = (i * 83 + 11) % 246 + 5;
    ctx.fillStyle = i % 3 === 0 ? '#FFE885' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 3.2 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  return wrapTex(c, 3, 2);
}

// Rainbow Pastel Stripe Wallpaper (3F Rainbow Attic Bedroom!)
export function createRainbowWallpaper() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const bands = ['#FFF5F7', '#FFF8E8', '#F2FCF4', '#EEF8FF', '#F6F1FF'];
  const bw = 256 / bands.length;
  bands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(i * bw, 0, bw + 1, 256);
  });
  return wrapTex(c, 3, 1);
}

// Pastel Coastal Signboard ("★ 棠棠的娃娃屋 2代 ★")
export function createSignboard2Texture() {
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 128);
  g.addColorStop(0, '#EDF8FF');
  g.addColorStop(1, '#FFF1F6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#5B9CD4';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#F5B84B';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 44, 66);
  ctx.fillText('★', 468, 66);

  ctx.fillStyle = '#2F5C8F';
  ctx.font = '900 48px "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.fillText('棠棠的娃娃屋 · 2代', 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Lush Meadow Grass + Soft Playground Turf Texture
export function createMeadow2Texture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7AC66C';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(162,226,125,0.2)' : 'rgba(78,150,70,0.13)';
    ctx.beginPath(); ctx.arc(x, y, 4 + Math.random() * 14, 0, Math.PI * 2); ctx.fill();
  }
  return wrapTex(c, 4, 4);
}

// Dynamic 4-Painting Easel Canvas for 2F Art Studio!
export function createDynamicEaselCanvas() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw(idx) {
    ctx.clearRect(0, 0, 256, 256);
    if (idx === 0) {
      // Painting 0: 海边小螺号!
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#7FD4FF'); g.addColorStop(0.55, '#D8F4FF');
      g.addColorStop(0.55, '#3FA8E0'); g.addColorStop(0.8, '#FFE1A8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#FFE26A'; ctx.beginPath(); ctx.arc(200, 54, 28, 0, Math.PI * 2); ctx.fill();
      // Cute spiral seashell on the beach
      ctx.fillStyle = '#FF9BB8';
      ctx.beginPath(); ctx.arc(128, 192, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFF'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(128, 192, 20, 0, Math.PI * 1.5); ctx.stroke();
    } else if (idx === 1) {
      // Painting 1: 彩虹城堡!
      ctx.fillStyle = '#EAF7FF'; ctx.fillRect(0, 0, 256, 256);
      ['#FF7B89', '#FFB86C', '#FFE66D', '#8CE99A', '#74C0FC'].forEach((col, i) => {
        ctx.strokeStyle = col; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(128, 190, 110 - i * 10, Math.PI, 0); ctx.stroke();
      });
      ctx.fillStyle = '#FFF'; ctx.fillRect(92, 130, 72, 90);
      ctx.fillStyle = '#6FAEE6';
      ctx.beginPath(); ctx.moveTo(82, 130); ctx.lineTo(128, 82); ctx.lineTo(174, 130); ctx.fill();
    } else if (idx === 2) {
      // Painting 2: 向日葵花园!
      ctx.fillStyle = '#FFF5D6'; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#73BD68'; ctx.fillRect(0, 180, 256, 76);
      ctx.strokeStyle = '#4B9449'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(128, 220); ctx.lineTo(128, 105); ctx.stroke();
      ctx.fillStyle = '#FFD038';
      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(128 + Math.cos(a) * 34, 100 + Math.sin(a) * 34, 16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#7D4E2D'; ctx.beginPath(); ctx.arc(128, 100, 26, 0, Math.PI * 2); ctx.fill();
    } else {
      // Painting 3: 梦幻星空与月亮!
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#1B2559'); g.addColorStop(1, '#584B9E');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#FFE882'; ctx.beginPath(); ctx.arc(110, 96, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B316B'; ctx.beginPath(); ctx.arc(128, 86, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF6B8';
      for (let i = 0; i < 18; i++) {
        ctx.beginPath(); ctx.arc((i * 47 + 20) % 230 + 12, (i * 63 + 18) % 220 + 16, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
      }
    }
    tex.needsUpdate = true;
  }
  draw(0);
  return { texture: tex, draw };
}
