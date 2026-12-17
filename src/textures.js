import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function wrapTex(canvas, rx = 1, ry = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.needsUpdate = true;
  return tex;
}

// Warm honey-oak wood plank floor
export function createWoodFloorTexture(baseHex = '#D9A773', plankHex = '#C6905A', rx = 3, ry = 3) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    // Slight plank tone variation
    ctx.fillStyle = r % 2 === 0 ? 'rgba(255,245,230,0.08)' : 'rgba(110,65,30,0.07)';
    ctx.fillRect(0, y, 512, rh);

    // Subtle wood grain strokes
    ctx.strokeStyle = 'rgba(120,70,30,0.12)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 6; g++) {
      ctx.beginPath();
      const gy = y + (g + 0.5) * (rh / 6);
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + ((r + g) % 2 ? 3 : -3), 340, gy - ((r + g) % 2 ? 2 : -2), 512, gy);
      ctx.stroke();
    }

    // Plank horizontal seam
    ctx.strokeStyle = plankHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    // Vertical staggered joint
    const jx = ((r * 173 + 90) % 440) + 36;
    ctx.beginPath();
    ctx.moveTo(jx, y);
    ctx.lineTo(jx, y + rh);
    ctx.stroke();
  }
  return wrapTex(c, rx, ry);
}

// Cozy kitchen pastel checkered tiles
export function createKitchenTileTexture(c1 = '#FFF9EE', c2 = '#D7EDE6', rx = 4, ry = 4) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const s = 64;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
      ctx.fillRect(x * s, y * s, s, s);
      ctx.strokeStyle = 'rgba(180,175,165,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2);
    }
  }
  return wrapTex(c, rx, ry);
}

// Subtle kitchen subway backsplash
export function createBacksplashTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#E8F4F0';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#C9DDD6';
  ctx.lineWidth = 2;
  const bh = 32;
  const bw = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * bh;
    const offset = (row % 2) * (bw / 2);
    for (let x = -bw; x < 256 + bw; x += bw) {
      ctx.fillStyle = (row + Math.floor(x / bw)) % 3 === 0 ? '#EFF8F5' : '#E3F2EC';
      ctx.fillRect(x + offset + 1, y + 1, bw - 2, bh - 2);
      ctx.strokeRect(x + offset, y, bw, bh);
    }
  }
  return wrapTex(c, 3, 1.5);
}

// Soft striped wallpaper (Lounge / Living)
export function createStripedWallpaper(c1 = '#FAF0E6', c2 = '#F1E2D3', rx = 4, ry = 1) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = c2;
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 14, 256);
  }
  return wrapTex(c, rx, ry);
}

// Dreamy bedroom pastel dot & tiny blossom wallpaper
export function createBedroomWallpaper() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FCEEEB';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 32; y < 256; y += 64) {
    for (let x = 32; x < 256; x += 64) {
      const ox = (Math.floor(y / 64) % 2) * 32;
      const px = (x + ox) % 256;
      // Tiny soft blossom
      ctx.fillStyle = '#F7C6CA';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(px + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FBE29D';
      ctx.beginPath();
      ctx.arc(px, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return wrapTex(c, 3, 2);
}

// Terracotta scalloped roof shingles
export function createRoofShingleTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#C85E45';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 10;
  const cols = 8;
  const rh = 512 / rows;
  const cw = 512 / cols;
  const shades = ['#D96E53', '#CF6349', '#E0795E', '#C55A42'];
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
      ctx.strokeStyle = 'rgba(95,35,22,0.35)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }
  return wrapTex(c, 4, 2.2);
}

// Cozy red-terracotta brick fireplace texture
export function createBrickTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#DDD2C2';
  ctx.fillRect(0, 0, 256, 256);
  const bh = 28;
  const bw = 60;
  const colors = ['#B9654E', '#C97258', '#A85843', '#C06B52'];
  for (let r = 0; r < 10; r++) {
    const off = (r % 2) * 30;
    for (let x = -bw; x < 280; x += bw + 4) {
      ctx.fillStyle = colors[(r * 5 + Math.abs(x)) % colors.length];
      ctx.fillRect(x + off, r * (bh + 4), bw, bh);
    }
  }
  return wrapTex(c, 1.5, 1.5);
}

// Meadow grass subtle dappled texture
export function createGrassTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7DC268';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 3 + Math.random() * 14;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(154,218,116,0.18)' : 'rgba(84,148,68,0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tiny subtle clover dots
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = 'rgba(255,250,210,0.35)';
    ctx.fillRect(x, y, 2, 2);
  }
  return wrapTex(c, 3, 3);
}

// Woven patterned rug texture
export function createRugTexture(bg = '#E58F73', accent = '#F9E5C9', accent2 = '#7AA794') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 220, 220);

  ctx.strokeStyle = accent2;
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, 184, 184);

  // Cute geometric diamond motif
  ctx.fillStyle = accent;
  for (let y = 76; y <= 180; y += 52) {
    for (let x = 76; x <= 180; x += 52) {
      ctx.beginPath();
      ctx.moveTo(x, y - 16);
      ctx.lineTo(x + 16, y);
      ctx.lineTo(x, y + 16);
      ctx.lineTo(x - 16, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  return wrapTex(c, 1, 1);
}

// Red gingham dining table runner texture
export function createGinghamTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF9F4';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(235, 118, 114, 0.45)';
  for (let i = 0; i < 128; i += 32) {
    ctx.fillRect(i, 0, 16, 128);
    ctx.fillRect(0, i, 128, 16);
  }
  return wrapTex(c, 3, 2);
}

// Carved wooden house nameplate ("棠棠的娃娃屋")
export function createSignboardTexture() {
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');
  // Warm cream wood plaque
  ctx.fillStyle = '#FFF3DC';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#C98A54';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 112);

  // Little gold stars on sides
  ctx.fillStyle = '#F2B149';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 48, 66);
  ctx.fillText('★', 464, 66);

  // Chinese title
  ctx.fillStyle = '#7A4326';
  ctx.font = '900 54px "Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", sans-serif';
  ctx.fillText('棠棠的娃娃屋', 256, 68);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Cute wall framed paintings
export function createArtTexture(kind = 'hills') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  if (kind === 'hills') {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#9AD4F5');
    g.addColorStop(1, '#FCE7C8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#FFE38E';
    ctx.beginPath(); ctx.arc(190, 62, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8BC48A';
    ctx.beginPath(); ctx.arc(80, 240, 125, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#6BAE75';
    ctx.beginPath(); ctx.arc(195, 250, 115, Math.PI, 0); ctx.fill();
  } else if (kind === 'cat') {
    ctx.fillStyle = '#FCE6D4';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#F1A65A';
    ctx.beginPath(); ctx.arc(128, 145, 58, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(82, 112); ctx.lineTo(76, 66); ctx.lineTo(114, 96); ctx.fill();
    ctx.beginPath(); ctx.moveTo(174, 112); ctx.lineTo(180, 66); ctx.lineTo(142, 96); ctx.fill();
    ctx.fillStyle = '#3B2C26';
    ctx.beginPath(); ctx.arc(108, 138, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(148, 138, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F28A8A';
    ctx.beginPath(); ctx.arc(128, 152, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#EDF5EB';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#5E936C';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(128, 220); ctx.quadraticCurveTo(122, 140, 128, 70); ctx.stroke();
    ctx.fillStyle = '#E8838B';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(128 + Math.cos(a) * 24, 72 + Math.sin(a) * 24, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FFD966';
    ctx.beginPath(); ctx.arc(128, 72, 15, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Dynamic Animated TV Screen Texture (supports Off + 3 lively cartoon channels!)
export function createDynamicTvScreen() {
  const c = makeCanvas(320, 220);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw(channel, t) {
    if (channel === 0) {
      // Turned off dark glass with soft reflection
      const g = ctx.createLinearGradient(0, 0, 320, 220);
      g.addColorStop(0, '#2B3540');
      g.addColorStop(1, '#1A2129');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 320, 220);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(24, 18); ctx.lineTo(130, 18); ctx.lineTo(70, 180); ctx.lineTo(16, 180);
      ctx.closePath();
      ctx.fill();
    } else if (channel === 1) {
      // Channel 1: Bouncing Bunny & Rainbow Cartoon!
      const g = ctx.createLinearGradient(0, 0, 0, 220);
      g.addColorStop(0, '#72D5FF');
      g.addColorStop(0.68, '#C8F1FF');
      g.addColorStop(0.68, '#87D674');
      g.addColorStop(1, '#68B85B');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 320, 220);

      // Rainbow arc
      const rb = ['#FF7B7B', '#FFB86C', '#FFE66D', '#8CE99A', '#74C0FC'];
      rb.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(160, 155, 118 - i * 8, Math.PI, 0);
        ctx.stroke();
      });

      // Floating clouds
      ctx.fillStyle = '#FFFFFF';
      const cx = ((t * 28) % 380) - 30;
      ctx.beginPath();
      ctx.arc(cx, 44, 16, 0, Math.PI * 2);
      ctx.arc(cx + 18, 40, 20, 0, Math.PI * 2);
      ctx.arc(cx + 36, 44, 15, 0, Math.PI * 2);
      ctx.fill();

      // Happy bouncing bunny!
      const bx = 160 + Math.sin(t * 2.2) * 65;
      const jump = Math.abs(Math.sin(t * 5.2)) * 38;
      const by = 148 - jump;
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.ellipse(bx, 168, 22 - jump * 0.2, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Ears
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath(); ctx.ellipse(bx - 10, by - 28, 7, 18, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(bx + 10, by - 28, 7, 18, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFB6C1';
      ctx.beginPath(); ctx.ellipse(bx - 10, by - 28, 3.5, 11, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(bx + 10, by - 28, 3.5, 11, 0.15, 0, Math.PI * 2); ctx.fill();
      // Head/body
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath(); ctx.arc(bx, by, 22, 0, Math.PI * 2); ctx.fill();
      // Eyes & cheeks
      ctx.fillStyle = '#332A2A';
      ctx.beginPath(); ctx.arc(bx - 8, by - 3, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx + 8, by - 3, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF9AA2';
      ctx.beginPath(); ctx.arc(bx - 14, by + 4, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx + 14, by + 4, 4, 0, Math.PI * 2); ctx.fill();

      // Channel badge
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(14, 12, 86, 26);
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('CH1 兔兔台', 22, 30);
    } else if (channel === 2) {
      // Channel 2: Underwater Aquarium!
      const g = ctx.createLinearGradient(0, 0, 0, 220);
      g.addColorStop(0, '#2299CC');
      g.addColorStop(1, '#0F4D7A');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 320, 220);

      // Swaying seaweed
      ctx.strokeStyle = '#3BD17F';
      ctx.lineWidth = 7;
      for (let i = 0; i < 4; i++) {
        const sx = 45 + i * 78;
        ctx.beginPath();
        ctx.moveTo(sx, 220);
        ctx.quadraticCurveTo(sx + Math.sin(t * 2 + i) * 16, 170, sx + Math.cos(t * 2 + i) * 12, 130);
        ctx.stroke();
      }
      // Bubbles
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      for (let b = 0; b < 8; b++) {
        const bx = 35 + ((b * 43) % 260) + Math.sin(t * 3 + b) * 6;
        const by = 220 - ((t * 42 + b * 35) % 230);
        ctx.beginPath(); ctx.arc(bx, by, 4 + (b % 3) * 2, 0, Math.PI * 2); ctx.stroke();
      }
      // Swimming colorful fish
      const fishColors = ['#FF8C42', '#FFD166', '#FF6B9D'];
      fishColors.forEach((fc, idx) => {
        const fx = ((t * (42 + idx * 14) + idx * 110) % 380) - 30;
        const fy = 62 + idx * 44 + Math.sin(t * 3 + idx) * 10;
        ctx.fillStyle = fc;
        ctx.beginPath(); ctx.ellipse(fx, fy, 18, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(fx - 14, fy); ctx.lineTo(fx - 28, fy - 10); ctx.lineTo(fx - 28, fy + 10); ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath(); ctx.arc(fx + 9, fy - 2, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111';
        ctx.beginPath(); ctx.arc(fx + 10, fy - 2, 1.8, 0, Math.PI * 2); ctx.fill();
      });

      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(14, 12, 86, 26);
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('CH2 海洋台', 22, 30);
    } else {
      // Channel 3: Starry Cooking / Music Show!
      const g = ctx.createLinearGradient(0, 0, 320, 220);
      g.addColorStop(0, '#3C2A6E');
      g.addColorStop(1, '#7A3E8F');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 320, 220);
      // Twinkling stars
      for (let i = 0; i < 16; i++) {
        const sx = (i * 67 + 20) % 300;
        const sy = (i * 43 + 15) % 130;
        const sc = 0.5 + 0.5 * Math.sin(t * 5 + i);
        ctx.fillStyle = `rgba(255, 240, 150, ${0.4 + sc * 0.6})`;
        ctx.beginPath(); ctx.arc(sx, sy, 2 + sc * 3, 0, Math.PI * 2); ctx.fill();
      }
      // Dancing equalizer bars
      const bars = 9;
      for (let i = 0; i < bars; i++) {
        const h = 25 + Math.abs(Math.sin(t * 5 + i * 0.8)) * 75;
        ctx.fillStyle = `hsl(${(i * 35 + t * 50) % 360}, 85%, 68%)`;
        ctx.fillRect(38 + i * 28, 200 - h, 20, h);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(14, 12, 86, 26);
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('CH3 音乐台', 22, 30);
    }
    tex.needsUpdate = true;
  }

  draw(0, 0);
  return { texture: tex, draw };
}

// Microwave tiny digital LED display texture
export function createMicrowaveDisplay() {
  const c = makeCanvas(128, 64);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw(text = 'READY', color = '#76FF9A') {
    ctx.fillStyle = '#182420';
    ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = '#354A42';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 60);
    ctx.fillStyle = color;
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 34);
    tex.needsUpdate = true;
  }

  draw('READY', '#76FF9A');
  return { texture: tex, draw };
}
