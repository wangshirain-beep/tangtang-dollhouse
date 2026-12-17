import * as THREE from 'three';
import { HOUSE2 } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../../src/helpers.js';
import { sound2 } from '../audio.js';

export function buildFrontGarden2(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE2.GROUND_Y;
  scene.add(group);

  const whiteFence = mat(0xffffff, { roughness: 0.62 });
  const coastalBlue = mat(0x6faee0, { roughness: 0.5 });
  const stoneMat = mat(0xe6dfd3, { roughness: 0.8 });
  const pinkRose = mat(0xff84a4, { roughness: 0.72 });

  // ==================================================================
  // 1. WHITE COASTAL PERIMETER FENCE (Enclosing BOTH Front Garden & Backyard!)
  // ==================================================================
  const addFence = (x1, z1, x2, z2) => {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const fg = new THREE.Group();
    fg.position.set(x1, Y, z1);
    fg.rotation.y = ang;
    addMesh(fg, box(0.05, 0.06, len), whiteFence, [0, 0.25, len / 2]);
    addMesh(fg, box(0.05, 0.06, len), coastalBlue, [0, 0.58, len / 2]);
    const cnt = Math.max(2, Math.round(len / 0.42));
    for (let i = 0; i <= cnt; i++) {
      const pz = (i / cnt) * len;
      const post = i === 0 || i === cnt || i % 6 === 0;
      addMesh(fg, box(post ? 0.11 : 0.045, post ? 0.86 : 0.7, post ? 0.11 : 0.09), whiteFence, [0, post ? 0.43 : 0.35, pz]);
      if (post) addMesh(fg, sph(0.068, 8, 6), coastalBlue, [0, 0.89, pz]);
    }
    group.add(fg);
  };
  // Front fence with wide Rose Archway opening at X: -1.15 .. +1.15, Z = 10.35
  addFence(-9.7, 10.35, -1.15, 10.35);
  addFence(1.15, 10.35, 9.7, 10.35);
  // Left, Right & Back fences wrapping the whole 20x22 estate!
  addFence(-9.7, -11.1, -9.7, 10.35);
  addFence(9.7, -11.1, 9.7, 10.35);
  addFence(-9.7, -11.1, 9.7, -11.1);

  // ==================================================================
  // 2. BLOOMING ROSE ARCHWAY ENTRANCE (`X = 0, Z = 10.35`)
  // ==================================================================
  const archGroup = new THREE.Group();
  archGroup.position.set(0, Y, 10.35);
  [-1.12, 1.12].forEach((ax) => {
    addMesh(archGroup, cyl(0.06, 0.07, 2.2, 10), whiteFence, [ax, 1.1, 0]);
  });
  addMesh(archGroup, new THREE.TorusGeometry(1.12, 0.065, 8, 22, Math.PI), whiteFence, [0, 2.2, 0]);
  // Lush climbing greenery & pink/peach roses all over the arch!
  for (let i = 0; i < 15; i++) {
    const a = (i / 14) * Math.PI;
    const rx = Math.cos(a) * 1.16;
    const ry = 2.2 + Math.sin(a) * 1.16;
    addMesh(archGroup, sph(0.14, 8, 6), mat(0x5aa856), [rx, ry, (i % 2 ? 0.08 : -0.08)]);
    addMesh(archGroup, sph(0.095, 8, 6), mat(i % 2 === 0 ? 0xff7da2 : 0xffc288), [rx, ry + 0.06, (i % 2 ? 0.14 : -0.12)]);
  }
  group.add(archGroup);

  // Cobblestone Garden Walkways leading from Front Arch -> Fountain Plaza -> Porch Steps!
  [[0, 9.55], [0, 8.85], [0, 4.95], [0, 4.3], [-2.55, 6.75], [-3.3, 6.75], [2.55, 6.75], [3.35, 6.75]].forEach(([sx, sz], i) => {
    addMesh(group, cyl(0.56, 0.58, 0.045, 12), i % 2 === 0 ? stoneMat : mat(0xdcd3c6), [sx, Y + 0.022, sz], [0, i * 0.4, 0], { castShadow: false });
  });

  // ==================================================================
  // 3. CENTRAL CRYSTAL TIERED PLAZA FOUNTAIN (`id: 'front_fountain'`, X = 0, Z = 6.75)
  // ==================================================================
  const ftnGroup = new THREE.Group();
  ftnGroup.position.set(0, Y, 6.75);
  addMesh(ftnGroup, cyl(1.95, 2.02, 0.06, 28), stoneMat, [0, 0.03, 0], [0, 0, 0], { castShadow: false }); // plaza ring
  addMesh(ftnGroup, cyl(1.36, 1.44, 0.28, 24), whiteFence, [0, 0.16, 0]);
  addMesh(ftnGroup, cyl(1.22, 1.22, 0.08, 24), new THREE.MeshStandardMaterial({ color: 0x5cd8f0, emissive: 0x1e88b5, emissiveIntensity: 0.24, roughness: 0.08, transparent: true, opacity: 0.88 }), [0, 0.28, 0], [0, 0, 0], { castShadow: false });
  addMesh(ftnGroup, cyl(0.24, 0.34, 0.52, 14), whiteFence, [0, 0.46, 0]);
  addMesh(ftnGroup, cyl(0.58, 0.24, 0.16, 18), whiteFence, [0, 0.76, 0]);
  addMesh(ftnGroup, cyl(0.12, 0.16, 0.42, 12), whiteFence, [0, 1.0, 0]);
  addMesh(ftnGroup, sph(0.12, 12, 10), mat(0xa8ecff, { emissive: 0x55c8ff, emissiveIntensity: 0.45, roughness: 0.1 }), [0, 1.26, 0]);

  const ftnJets = new THREE.Group();
  const jetMat = new THREE.MeshBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: 0.82 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.28, 0),
      new THREE.Vector3(Math.cos(a) * 0.34, 1.78, Math.sin(a) * 0.34),
      new THREE.Vector3(Math.cos(a) * 0.72, 1.18, Math.sin(a) * 0.72),
      new THREE.Vector3(Math.cos(a) * 0.96, 0.3, Math.sin(a) * 0.96),
    ]);
    addMesh(ftnJets, new THREE.TubeGeometry(curve, 16, 0.025, 6, false), jetMat, [0, 0, 0], [0, 0, 0], { castShadow: false });
  }
  ftnJets.visible = true; // Sparkling on by default — clicking toggles & boosts!
  ftnGroup.add(ftnJets);
  const ftnLight = new THREE.PointLight(0x7ae2ff, 0, 5.2, 1.6);
  ftnLight.position.set(0, 1.25, 0);
  ftnGroup.add(ftnLight);
  addHitBox(ftnGroup, 2.8, 1.8, 2.8, [0, 0.9, 0]);
  group.add(ftnGroup);

  let fountainOn = true;
  let ftnMistAccum = 0;

  tagInteractive(registry, ftnGroup, {
    id: 'front_fountain',
    room: 'front_garden',
    icon: '⛲',
    name: '水晶花坛喷泉广场',
    getStatus: () => (fountainOn ? '六道水晶水柱欢快喷涌中 💦' : '静谧水镜模式'),
    getDesc: () => '前花园正中的水晶圆广场喷泉，夜晚还会泛出梦幻冰蓝微光！点一下开关喷泉水柱！',
    focusPos: [0, 3.2, 11.4],
    focusTarget: [0, 0.85, 6.75],
    onClick: () => {
      fountainOn = !fountainOn;
      ftnJets.visible = fountainOn;
      sound2.playChime(fountainOn ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 392], 0.06, 0.1);
      callbacks.discover('front_fountain');
      callbacks.onDollReact('front_garden', fountainOn ? '哇！水晶喷泉喷出六道亮晶晶的水弧啦⛲💦' : '喷泉停下来变成一面亮晶晶的镜子啦～');
    },
  });

  // ==================================================================
  // 4. RAINBOW BOTANICAL FLOWERBEDS + FLUTTERING 3D BUTTERFLIES + WATERING CAN (`id: 'front_watering'`)
  // ==================================================================
  const flowers = [];
  const flowerCols = [0xff7da2, 0xffd24c, 0xc39bf5, 0xff9f68, 0x7fd4ff, 0xffb3c8];
  const buildRainbowBed = (bx, bz, w, d) => {
    addMesh(group, box(w, 0.2, d), whiteFence, [bx, 0.1, bz]);
    addMesh(group, box(w - 0.16, 0.22, d - 0.16), mat(0x6d4a34), [bx, 0.11, bz], [0, 0, 0], { castShadow: false });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        const fx = bx - w / 2 + 0.34 + (c / 4) * (w - 0.68);
        const fz = bz - d / 2 + 0.32 + r * (d - 0.64);
        const fg = new THREE.Group();
        fg.position.set(fx, 0.22, fz);
        const h = 0.28 + ((c + r * 2) % 3) * 0.08;
        addMesh(fg, cyl(0.015, 0.018, h, 6), mat(0x4c9e49), [0, h / 2, 0]);
        const fc = flowerCols[(c + r * 3) % flowerCols.length];
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          addMesh(fg, sph(0.056, 8, 6), mat(fc), [Math.cos(pa) * 0.056, h + 0.02, Math.sin(pa) * 0.056]);
        }
        addMesh(fg, sph(0.044, 8, 6), mat(0xffe169), [0, h + 0.04, 0]);
        group.add(fg);
        flowers.push({ group: fg, phase: Math.random() * 6.28 });
      }
    }
  };
  buildRainbowBed(-5.6, 6.25, 2.8, 1.35);
  buildRainbowBed(-5.6, 8.2, 2.5, 1.15);

  // 6 Animated Fluttering 3D Pastel Butterflies dancing over the front garden!
  const butterflies = [];
  const bfCols = [0xff94b8, 0xffe066, 0x84d8ff, 0xd4a4ff, 0xffb36b, 0x98f0c8];
  for (let i = 0; i < 6; i++) {
    const bf = new THREE.Group();
    const wMat = mat(bfCols[i], { emissive: bfCols[i], emissiveIntensity: 0.2, side: THREE.DoubleSide });
    const wL = addMesh(bf, box(0.14, 0.01, 0.1), wMat, [-0.07, 0, 0], [0, 0, 0], { castShadow: false });
    const wR = addMesh(bf, box(0.14, 0.01, 0.1), wMat, [0.07, 0, 0], [0, 0, 0], { castShadow: false });
    group.add(bf);
    butterflies.push({
      group: bf,
      wL,
      wR,
      cx: i < 3 ? -5.4 : 4.2,
      cz: i < 3 ? 7.1 : 6.6,
      r: 1.2 + (i % 3) * 0.55,
      spd: 0.75 + (i % 3) * 0.25,
      phase: i * 1.1,
    });
  }

  // Clickable Pastel-Blue Watering Can held by 棠棠 (`id: 'front_watering'`)!
  const canGroup = new THREE.Group();
  canGroup.position.set(-3.5, Y, 6.25);
  const canMat = mat(0x7ac5eb, { roughness: 0.32, metalness: 0.14 });
  const canBody = new THREE.Group();
  addMesh(canBody, cyl(0.16, 0.19, 0.32, 14), canMat, [0, 0.16, 0]);
  addMesh(canBody, cyl(0.025, 0.036, 0.3, 8), canMat, [-0.21, 0.22, 0], [0, 0, 0.78]);
  const spoutTip = new THREE.Object3D();
  spoutTip.position.set(-0.36, 0.35, 0);
  canBody.add(spoutTip);
  addMesh(canBody, cyl(0.058, 0.03, 0.055, 10), mat(0xe6be5c, { metalness: 0.5 }), [-0.34, 0.33, 0], [0, 0, 0.78]);
  addMesh(canBody, new THREE.TorusGeometry(0.125, 0.02, 8, 16, Math.PI * 1.25), canMat, [0.16, 0.19, 0], [0, 0, -0.4]);
  canGroup.add(canBody);
  addHitBox(canGroup, 0.9, 0.8, 0.8, [-0.08, 0.32, 0]);
  group.add(canGroup);

  let waterAnim = 0;
  let bloomLevel = 1.0;
  let dropAccum = 0;
  let canHeld = false;

  function releaseCan() {
    if (!canHeld) return;
    canHeld = false;
    waterAnim = 0;
    canGroup.add(canBody);
    canBody.position.set(0, 0, 0);
    canBody.rotation.set(0, 0, 0);
    canBody.scale.setScalar(1);
  }

  function triggerWater() {
    waterAnim = 3.4;
    bloomLevel = Math.min(1.65, bloomLevel + 0.24);
    sound2.playChime([523.25, 587.33, 659.25, 783.99, 1046.5], 0.065, 0.1);
    callbacks.discover('front_watering');
    fx.spawnEmoji(new THREE.Vector3(-5.6, 0.95, 6.25), '🌸', { count: 5, spread: 1.8, speed: 0.6 });
    if (callbacks.startDollWatering) {
      canHeld = true;
      callbacks.startDollWatering({
        pos: new THREE.Vector3(-3.95, Y, 6.25),
        rotY: -Math.PI * 0.5,
        canBody,
        onLeave: () => releaseCan(),
      });
    }
    callbacks.showSpeech('我提着小水壶给前花园的彩虹花坛浇水啦，小蝴蝶都飞过来咯🦋🌷');
  }

  tagInteractive(registry, canGroup, {
    id: 'front_watering',
    room: 'front_garden',
    icon: '🌷',
    name: '前花园小洒水壶',
    getStatus: () => (waterAnim > 0 ? '棠棠正拎着水壶浇花 💧' : `花海盛开度 ${Math.round(bloomLevel * 100)}%`),
    getDesc: () => '点一下棠棠就会亲手提着洒水壶给郁金香和玫瑰浇水，花朵越开越大还会引来蝴蝶飞舞！',
    focusPos: [-3.2, 2.3, 9.6],
    focusTarget: [-4.6, 0.65, 6.25],
    onClick: () => triggerWater(),
    actions: [{ label: '💧 让棠棠再浇一次花', onClick: () => triggerWater() }],
  });

  // ==================================================================
  // 5. SWAN POND, WHITE FOOTBRIDGE & WEST GLASS FLOWER GAZEBO!
  // ==================================================================
  const swanGroup = new THREE.Group();
  swanGroup.position.set(5.95, Y, 7.1);
  addMesh(swanGroup, cyl(2.05, 2.1, 0.07, 26), new THREE.MeshStandardMaterial({ color: 0x4bc5e0, emissive: 0x166485, emissiveIntensity: 0.18, roughness: 0.1, transparent: true, opacity: 0.88 }), [0, 0.04, 0], [0, 0, 0], { castShadow: false });
  // Smooth white river stones around pond
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    addMesh(swanGroup, sph(0.22, 8, 6), stoneMat, [Math.cos(a) * 2.12, 0.08, Math.sin(a) * 2.12], [0, a, 0], { scale: [1.3, 0.55, 1] });
  }
  // Cute White Curved Wooden Footbridge across the edge of the pond!
  for (let b = 0; b < 9; b++) {
    const u = (b / 8) - 0.5;
    addMesh(swanGroup, box(0.24, 0.06, 0.88), whiteFence, [u * 2.35, 0.16 + Math.cos(u * Math.PI) * 0.34, -0.75], [0, 0, -u * 0.55]);
  }
  // Adorable Swimming White Swan!
  const swan = new THREE.Group();
  addMesh(swan, sph(0.18, 12, 10), whiteFence, [0, 0.14, 0], [0, 0, 0], { scale: [0.85, 0.7, 1.35] });
  addMesh(swan, cyl(0.036, 0.048, 0.32, 8), whiteFence, [0, 0.34, 0.16], [0.22, 0, 0]);
  addMesh(swan, sph(0.068, 10, 8), whiteFence, [0, 0.48, 0.22]);
  addMesh(swan, new THREE.ConeGeometry(0.025, 0.07, 6), mat(0xff8a30), [0, 0.47, 0.29], [Math.PI / 2, 0, 0]);
  swanGroup.add(swan);
  group.add(swanGroup);

  // West Meadow White Glass Flower Gazebo (`X = -7.8, Z = 1.6`, keeps house facade 100% unobstructed!)
  const gaz = new THREE.Group();
  gaz.position.set(-7.8, Y, 1.6);
  addMesh(gaz, cyl(1.38, 1.44, 0.16, 8), stoneMat, [0, 0.08, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addMesh(gaz, cyl(0.045, 0.05, 2.25, 8), whiteFence, [Math.cos(a) * 1.18, 1.25, Math.sin(a) * 1.18]);
  }
  addMesh(gaz, new THREE.ConeGeometry(1.52, 0.92, 6), mat(0x7ac5eb, { roughness: 0.45 }), [0, 2.82, 0]);
  const gazBulbMat = new THREE.MeshStandardMaterial({ color: 0xfff5c0, emissive: 0xffd05c, emissiveIntensity: 0.25 });
  addMesh(gaz, sph(0.14, 10, 8), gazBulbMat, [0, 2.15, 0], [0, 0, 0], { castShadow: false });
  const gazLight = new THREE.PointLight(0xffd07a, 0, 5.2, 1.6);
  gazLight.position.set(0, 2.1, 0);
  gaz.add(gazLight);
  group.add(gaz);

  // 4 Open-Glass Coastal Garden Streetlamps (Glow warmly at dusk/night!)
  const postBulbMats = [];
  const postLights = [];
  [[-5.95, 3.85], [5.95, 3.85], [-2.05, 9.75], [2.05, 9.75]].forEach(([lx, lz]) => {
    const pg = new THREE.Group();
    pg.position.set(lx, Y, lz);
    const poleMat = mat(0x3a4a5e, { metalness: 0.45, roughness: 0.45 });
    addMesh(pg, cyl(0.11, 0.15, 0.14, 10), poleMat, [0, 0.07, 0]);
    addMesh(pg, cyl(0.04, 0.052, 1.85, 10), poleMat, [0, 0.98, 0]);
    const bm = new THREE.MeshStandardMaterial({ color: 0xfff7d6, emissive: 0xffcb5c, emissiveIntensity: 0.22, roughness: 0.2 });
    postBulbMats.push(bm);
    addMesh(pg, cyl(0.14, 0.1, 0.26, 6), bm, [0, 2.04, 0], [0, 0, 0], { castShadow: false });
    addMesh(pg, new THREE.ConeGeometry(0.22, 0.16, 6), poleMat, [0, 2.24, 0]);
    const pl = new THREE.PointLight(0xffcc78, 0, 6.8, 1.55);
    pl.position.set(0, 2.08, 0);
    pg.add(pl);
    postLights.push(pl);
    group.add(pg);
  });

  // 2 Blooming Cherry Blossom Trees on far-right & far-left edges (totally clear of house & balconies!)
  const addBlossomTree = (tx, tz) => {
    const tg = new THREE.Group();
    tg.position.set(tx, Y, tz);
    addMesh(tg, cyl(0.24, 0.36, 2.5, 10), mat(0x8e5c3b), [0, 1.25, 0]);
    [[0, 3.1, 0, 1.15, 0xffb8cf], [-0.7, 2.75, 0.4, 0.82, 0xffd2e0], [0.7, 2.8, -0.3, 0.85, 0x74be66], [0.1, 3.65, 0.2, 0.72, 0xffdce8]].forEach(([x, y, z, r, c]) => {
      addMesh(tg, sph(r, 12, 10), mat(c, { roughness: 0.85 }), [x, y, z]);
    });
    group.add(tg);
  };
  addBlossomTree(8.35, 2.2);
  addBlossomTree(-8.35, 7.6);

  return {
    group,
    update(dt, elapsed, nightFactor) {
      // Crystal Fountain rotation + night blue glow!
      if (fountainOn) {
        ftnJets.rotation.y += dt * 1.15;
        ftnJets.scale.y = 0.94 + Math.sin(elapsed * 12) * 0.08;
        ftnMistAccum += dt;
        if (ftnMistAccum > 0.24) {
          ftnMistAccum = 0;
          fx.spawnPuff(new THREE.Vector3(0, 1.35, 6.75), { color: 0xe6faff, scale: 0.34, speed: 0.42, life: 0.65, gravity: -1.3 });
        }
      }
      ftnLight.intensity = fountainOn ? 0.5 + nightFactor * 2.2 : 0;

      // Flowers sway + smooth bloom growth
      flowers.forEach((f) => {
        f.group.rotation.z = Math.sin(elapsed * 2.2 + f.phase) * 0.06;
        const s = f.group.scale.x + (bloomLevel - f.group.scale.x) * Math.min(1, dt * 3);
        f.group.scale.setScalar(s);
      });

      // Fluttering 3D Butterflies!
      butterflies.forEach((b) => {
        const a = elapsed * b.spd + b.phase;
        b.group.position.set(
          b.cx + Math.cos(a) * b.r,
          0.95 + Math.sin(elapsed * 2.4 + b.phase) * 0.35,
          b.cz + Math.sin(a * 1.3) * b.r * 0.75
        );
        b.group.rotation.y = -a;
        const flap = Math.sin(elapsed * 18 + b.phase) * 0.65;
        b.wL.rotation.z = flap;
        b.wR.rotation.z = -flap;
      });

      // Gliding White Swan on Swan Pond!
      const sa = elapsed * 0.42;
      swan.position.set(Math.cos(sa) * 0.95, 0.02, 0.45 + Math.sin(sa) * 0.72);
      swan.rotation.y = -sa;

      // Watering droplets straight from watering can spout held by 棠棠!
      if (waterAnim > 0) {
        waterAnim = Math.max(0, waterAnim - dt);
        dropAccum += dt;
        if (dropAccum > 0.07) {
          dropAccum = 0;
          const sw = new THREE.Vector3();
          spoutTip.getWorldPosition(sw);
          fx.spawnPuff(sw, { color: 0x8be2ff, count: 2, spread: 0.15, speed: -0.25, scale: 0.35, life: 0.55, gravity: -2.4 });
        }
        if (waterAnim <= 0 && canHeld) {
          releaseCan();
          if (callbacks.finishDollWatering) callbacks.finishDollWatering();
        }
      }

      // Streetlamps & Gazebo night warm glow!
      postBulbMats.forEach((bm) => { bm.emissiveIntensity = 0.2 + nightFactor * 2.5; });
      postLights.forEach((pl) => { pl.intensity = nightFactor * 3.0; });
      gazBulbMat.emissiveIntensity = 0.22 + nightFactor * 2.4;
      gazLight.intensity = nightFactor * 2.2;
    },
  };
}
