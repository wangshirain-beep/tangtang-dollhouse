import * as THREE from 'three';

const matCache = new Map();

export function mat(color, opts = {}) {
  const key = JSON.stringify([color, opts]);
  if (!opts.unique && matCache.has(key)) return matCache.get(key);
  const { unique, ...rest } = opts;
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: rest.roughness ?? 0.68,
    metalness: rest.metalness ?? 0.04,
    ...rest,
  });
  if (!unique) matCache.set(key, m);
  return m;
}

export function addMesh(parent, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], opts = {}) {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.receiveShadow ?? true;
  if (opts.scale) {
    if (Array.isArray(opts.scale)) mesh.scale.set(...opts.scale);
    else mesh.scale.setScalar(opts.scale);
  }
  if (opts.name) mesh.name = opts.name;
  parent.add(mesh);
  return mesh;
}

export function box(w, h, d) {
  return new THREE.BoxGeometry(w, h, d);
}

export function cyl(rt, rb, h, seg = 16) {
  return new THREE.CylinderGeometry(rt, rb, h, seg);
}

export function sph(r, wSeg = 16, hSeg = 12) {
  return new THREE.SphereGeometry(r, wSeg, hSeg);
}

const hitBoxMat = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
  colorWrite: false,
});

export function addHitBox(parent, w, h, d, pos = [0, 0, 0]) {
  const m = new THREE.Mesh(box(w, h, d), hitBoxMat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.castShadow = false;
  m.receiveShadow = false;
  parent.add(m);
  return m;
}

export function tagInteractive(registry, rootObj, entry) {
  rootObj.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactiveId = entry.id;
    }
  });
  registry.set(entry.id, { ...entry, object: rootObj });
}

// Lightweight 3D floating particle / emoji-sprite pool for steam, hearts, notes, Zzz, sparkles
const spriteTexCache = new Map();
function getEmojiSpriteTexture(char, color = '#FFFFFF') {
  const key = `${char}|${color}`;
  if (spriteTexCache.has(key)) return spriteTexCache.get(key);
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.font = 'bold 42px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(char, 32, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  spriteTexCache.set(key, tex);
  return tex;
}

export class FloatingEffectSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.puffGeo = new THREE.SphereGeometry(0.08, 8, 8);
  }

  spawnEmoji(pos, char, { count = 1, color = '#FFFFFF', spread = 0.25, speed = 0.55, scale = 0.36, life = 1.4 } = {}) {
    for (let i = 0; i < count; i++) {
      const matS = new THREE.SpriteMaterial({
        map: getEmojiSpriteTexture(char, color),
        transparent: true,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(matS);
      sp.position.set(
        pos.x + (Math.random() - 0.5) * spread,
        pos.y + Math.random() * 0.15,
        pos.z + (Math.random() - 0.5) * spread
      );
      sp.scale.setScalar(scale * (0.8 + Math.random() * 0.4));
      this.scene.add(sp);
      this.particles.push({
        mesh: sp,
        vx: (Math.random() - 0.5) * 0.25,
        vy: speed * (0.8 + Math.random() * 0.4),
        vz: (Math.random() - 0.5) * 0.25,
        age: 0,
        life: life * (0.85 + Math.random() * 0.3),
        grow: 0.25,
        wobble: Math.random() * 6.28,
      });
    }
  }

  spawnPuff(pos, { color = 0xffffff, count = 1, spread = 0.12, speed = 0.45, scale = 0.7, life = 1.3, gravity = 0 } = {}) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity: 0.72,
        roughness: 0.9,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.puffGeo, m);
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * spread,
        pos.y + (Math.random() - 0.5) * spread * 0.5,
        pos.z + (Math.random() - 0.5) * spread
      );
      mesh.scale.setScalar(scale * (0.7 + Math.random() * 0.5));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 0.22,
        vy: speed * (0.75 + Math.random() * 0.45),
        vz: (Math.random() - 0.5) * 0.22,
        gravity,
        age: 0,
        life: life * (0.85 + Math.random() * 0.3),
        grow: gravity < 0 ? -0.2 : 0.75,
        wobble: Math.random() * 6.28,
        initialOpacity: 0.72,
      });
    }
  }

  spawnFireworks(center) {
    const emojis = ['✨', '⭐', '🌸', '💖', '🎉', '🌟'];
    for (let i = 0; i < 28; i++) {
      const ch = emojis[i % emojis.length];
      this.spawnEmoji(
        new THREE.Vector3(
          center.x + (Math.random() - 0.5) * 8,
          center.y + Math.random() * 3.5,
          center.z + (Math.random() - 0.5) * 5
        ),
        ch,
        { count: 1, speed: 0.8 + Math.random() * 0.9, scale: 0.55, life: 2.4 }
      );
    }
  }

  update(dt, elapsed) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.scene.remove(p.mesh);
        if (p.mesh.material && !p.mesh.isSprite) p.mesh.material.dispose();
        else if (p.mesh.isSprite) p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const k = p.age / p.life;
      if (p.gravity) p.vy += p.gravity * dt;
      p.mesh.position.x += (p.vx + Math.sin(elapsed * 3.5 + p.wobble) * 0.06) * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const sc = 1 + p.grow * dt;
      p.mesh.scale.multiplyScalar(Math.max(0.2, sc));
      const fade = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8;
      p.mesh.material.opacity = fade * (p.initialOpacity ?? 1);
    }
  }
}
