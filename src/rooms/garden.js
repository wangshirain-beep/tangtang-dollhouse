import * as THREE from 'three';
import { HOUSE } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../helpers.js';
import { sound } from '../audio.js';

export function buildGarden(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE.GROUND_Y; // 0
  scene.add(group);

  const whiteFence = mat(0xfffaf2, { roughness: 0.65 });
  const stoneMat = mat(0xd8cfc2, { roughness: 0.85 });
  const oakMat = mat(0xb87e4e, { roughness: 0.7 });
  const leafGreen = mat(0x69b55c, { roughness: 0.8 });

  // ==================================================================
  // 1. COBBLESTONE STEPPING PATHS
  // ==================================================================
  const stones = [
    [0, 4.25, 0.56, 0.34], [0.05, 4.78, 0.6, 0.36], [-0.06, 5.32, 0.56, 0.34],
    [0.04, 5.88, 0.6, 0.36], [0, 6.45, 0.58, 0.36], [0, 7.0, 0.64, 0.38],
    // Side fork toward patio & pond
    [0.85, 4.95, 0.44, 0.3], [1.55, 5.05, 0.46, 0.32], [2.2, 5.1, 0.44, 0.3],
    [3.85, 5.0, 0.44, 0.3], [4.65, 4.82, 0.46, 0.32], [5.32, 4.65, 0.42, 0.3],
  ];
  stones.forEach(([sx, sz, rx, rz], idx) => {
    addMesh(
      group,
      cyl(rx, rx * 1.04, 0.045, 12),
      idx % 2 === 0 ? stoneMat : mat(0xccc2b2, { roughness: 0.88 }),
      [sx, Y + 0.022, sz],
      [0, idx * 0.5, 0],
      { scale: [1, 1, rz / rx], castShadow: false }
    );
  });

  // ==================================================================
  // 2. WHITE PICKET FENCE & SWINGING FRONT GARDEN GATE (`id: 'garden_gate'`)
  // ==================================================================
  const buildFenceSegment = (x1, z1, x2, z2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const fg = new THREE.Group();
    fg.position.set(x1, Y, z1);
    fg.rotation.y = angle;
    // Horizontal rails
    addMesh(fg, box(0.05, 0.06, len), whiteFence, [0, 0.25, len / 2]);
    addMesh(fg, box(0.05, 0.06, len), whiteFence, [0, 0.58, len / 2]);
    // Pickets
    const count = Math.max(2, Math.round(len / 0.34));
    for (let i = 0; i <= count; i++) {
      const pz = (i / count) * len;
      const isPost = i === 0 || i === count;
      addMesh(fg, box(isPost ? 0.1 : 0.045, isPost ? 0.84 : 0.72, isPost ? 0.1 : 0.09), whiteFence, [0, isPost ? 0.42 : 0.36, pz]);
      if (isPost) addMesh(fg, sph(0.068, 8, 6), whiteFence, [0, 0.87, pz]);
    }
    group.add(fg);
  };

  // Front fence left & right of central gate opening (X: -0.78 .. +0.78 at Z = 7.22)
  buildFenceSegment(-7.55, 7.22, -0.78, 7.22);
  buildFenceSegment(0.78, 7.22, 8.75, 7.22);
  // Left & Right side fences
  buildFenceSegment(-7.55, -3.2, -7.55, 7.22);
  buildFenceSegment(8.75, -3.2, 8.75, 7.22);

  // Swinging Double Garden Gate (`id: 'garden_gate'`)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, Y, 7.22);
  const leftGatePivot = new THREE.Group();
  leftGatePivot.position.set(-0.74, 0, 0);
  const rightGatePivot = new THREE.Group();
  rightGatePivot.position.set(0.74, 0, 0);

  const buildGateLeaf = (piv, dir) => {
    addMesh(piv, box(0.7, 0.06, 0.05), whiteFence, [dir * 0.35, 0.25, 0]);
    addMesh(piv, box(0.7, 0.06, 0.05), whiteFence, [dir * 0.35, 0.58, 0]);
    for (let i = 0; i < 4; i++) {
      addMesh(piv, box(0.08, 0.72 + (i === 3 ? 0.08 : 0), 0.045), whiteFence, [dir * (0.1 + i * 0.18), 0.38, 0]);
    }
  };
  buildGateLeaf(leftGatePivot, 1);
  buildGateLeaf(rightGatePivot, -1);
  gateGroup.add(leftGatePivot, rightGatePivot);
  addHitBox(gateGroup, 1.65, 0.92, 0.48, [0, 0.45, 0]);
  group.add(gateGroup);

  let gateOpen = false;
  tagInteractive(registry, gateGroup, {
    id: 'garden_gate',
    room: 'garden',
    icon: '🚪',
    name: '白色童话小栅栏门',
    getStatus: () => (gateOpen ? '欢迎光临 · 已敞开' : '已关上'),
    getDesc: () => '花坛前的白色双开小木门，点一下就能打开欢迎小伙伴来棠棠家做客！',
    focusPos: [0, 2.2, 11.2],
    focusTarget: [0, 0.55, 7.22],
    onClick: () => {
      gateOpen = !gateOpen;
      sound.playDoor(gateOpen);
      if (gateOpen) callbacks.onDollReact('garden', '小栅栏门打开啦，欢迎来到棠棠的花园！');
    },
  });

  // ==================================================================
  // 3. BLOOMING FLOWERBEDS & CLICKABLE WATERING CAN (`id: 'watering_can'`)!
  // ==================================================================
  const flowerBedGroup = new THREE.Group();
  // Two charming wooden raised flowerbeds on the front-left meadow
  const flowers = [];
  const flowerPalette = [0xff7a9a, 0xffd15c, 0xff9ec4, 0xc39bf5, 0xff9c6b, 0xfff5a8];

  const buildFlowerBed = (bx, bz, w, d) => {
    addMesh(flowerBedGroup, box(w, 0.22, d), oakMat, [bx, 0.11, bz]);
    addMesh(flowerBedGroup, box(w - 0.14, 0.24, d - 0.14), mat(0x6e4b34, { roughness: 0.95 }), [bx, 0.12, bz], [0, 0, 0], { castShadow: false });
    const cols = 4;
    const rows = 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const fx = bx - w / 2 + 0.34 + (c / (cols - 1)) * (w - 0.68) + (Math.random() - 0.5) * 0.12;
        const fz = bz - d / 2 + 0.28 + r * (d - 0.56) + (Math.random() - 0.5) * 0.1;
        const fg = new THREE.Group();
        fg.position.set(fx, 0.23, fz);
        const h = 0.26 + Math.random() * 0.18;
        addMesh(fg, cyl(0.015, 0.018, h, 6), mat(0x4c9a49), [0, h / 2, 0]);
        addMesh(fg, sph(0.06, 8, 6), leafGreen, [0.04, h * 0.45, 0], [0, 0, 0], { scale: [1.3, 0.45, 0.8] });
        const fCol = flowerPalette[(c + r * 3 + Math.floor(bx)) % flowerPalette.length];
        // Multi-petal blossom head
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          addMesh(fg, sph(0.055, 8, 6), mat(fCol), [Math.cos(pa) * 0.055, h + 0.02, Math.sin(pa) * 0.055]);
        }
        addMesh(fg, sph(0.045, 8, 6), mat(0xffe169), [0, h + 0.04, 0]);
        flowerBedGroup.add(fg);
        flowers.push({ group: fg, phase: Math.random() * 6.28 });
      }
    }
  };
  buildFlowerBed(-4.2, 4.95, 2.25, 1.08);
  buildFlowerBed(-4.35, 6.22, 1.95, 0.88);
  buildFlowerBed(2.55, 5.45, 2.1, 1.05);
  group.add(flowerBedGroup);

  // Cute Pastel-Blue Watering Can sitting prominently beside the front-left flowerbed!
  const canGroup = new THREE.Group();
  canGroup.position.set(-2.45, Y, 5.25);
  const canMat = mat(0x7ac5eb, { roughness: 0.35, metalness: 0.15 });
  const canBody = new THREE.Group();
  addMesh(canBody, cyl(0.16, 0.19, 0.32, 14), canMat, [0, 0.16, 0]);
  addMesh(canBody, cyl(0.025, 0.036, 0.3, 8), canMat, [-0.21, 0.22, 0], [0, 0, 0.78]); // spout
  const spoutTip = new THREE.Object3D();
  spoutTip.position.set(-0.36, 0.35, 0);
  canBody.add(spoutTip);
  addMesh(canBody, cyl(0.058, 0.03, 0.055, 10), mat(0xe6be5c, { metalness: 0.5 }), [-0.34, 0.33, 0], [0, 0, 0.78]); // rose head
  addMesh(canBody, new THREE.TorusGeometry(0.125, 0.02, 8, 16, Math.PI * 1.25), canMat, [0.16, 0.19, 0], [0, 0, -0.4]); // handle
  canGroup.add(canBody);
  addHitBox(canGroup, 0.88, 0.75, 0.75, [-0.08, 0.32, 0]);
  group.add(canGroup);

  let waterAnim = 0;
  let flowerBloomLevel = 1.0; // grows up to 1.6 when watered!
  let dropAccum = 0;
  let canHeldByDoll = false;

  function releaseWateringCan() {
    if (!canHeldByDoll) return;
    canHeldByDoll = false;
    waterAnim = 0;
    canGroup.add(canBody);
    canBody.position.set(0, 0, 0);
    canBody.rotation.set(0, 0, 0);
    canBody.scale.setScalar(1);
  }

  function triggerWaterFlowers() {
    waterAnim = 3.4;
    flowerBloomLevel = Math.min(1.65, flowerBloomLevel + 0.24);
    sound.playWaterSparkle();
    callbacks.discover('watering_can');
    fx.spawnEmoji(new THREE.Vector3(-4.2, 0.95, 4.95), '🌸', { count: 4, spread: 1.5, speed: 0.65 });

    // Have little 棠棠 walk right up to the flowerbed and hold the watering can in her hand!
    if (callbacks.startDollWatering) {
      canHeldByDoll = true;
      callbacks.startDollWatering({
        pos: new THREE.Vector3(-2.78, Y, 5.02),
        rotY: -Math.PI * 0.52,
        canBody,
        onLeave: () => releaseWateringCan(),
      });
    }
    callbacks.showSpeech('我提着蓝色小水壶给花朵浇水啦，快看花儿越开越漂亮咯🌷');
  }

  tagInteractive(registry, canGroup, {
    id: 'watering_can',
    room: 'garden',
    icon: '🌷',
    name: '天蓝色小洒水壶',
    getStatus: () => (waterAnim > 0 ? '棠棠正提着水壶浇花 💧' : `花朵盛开度 ${Math.round(flowerBloomLevel * 100)}%`),
    getDesc: () => '点一下棠棠就会亲手拎起小洒水壶给花坛浇水，郁金香和小雏菊都会欢快地长大盛开！',
    focusPos: [-2.2, 2.0, 8.2],
    focusTarget: [-3.4, 0.6, 5.05],
    onClick: () => triggerWaterFlowers(),
    actions: [
      { label: '💧 让棠棠再浇一次花', onClick: () => triggerWaterFlowers() },
    ],
  });

  // ==================================================================
  // 4. CUTE RED MAILBOX (`id: 'mailbox'`, Opens Illustrated Postcard!)
  // ==================================================================
  const mailGroup = new THREE.Group();
  mailGroup.position.set(-1.52, Y, 6.58);
  addMesh(mailGroup, box(0.1, 0.98, 0.1), whiteFence, [0, 0.49, 0]);
  addMesh(mailGroup, box(0.32, 0.26, 0.48), mat(0xe35f5b, { roughness: 0.42 }), [0, 1.08, 0]);
  addMesh(mailGroup, cyl(0.16, 0.16, 0.48, 12), mat(0xe35f5b, { roughness: 0.42 }), [0, 1.21, 0], [Math.PI / 2, 0, 0]);
  // Pivoting yellow mail flag
  const mailFlagPivot = new THREE.Group();
  mailFlagPivot.position.set(0.18, 1.12, 0.05);
  addMesh(mailFlagPivot, box(0.025, 0.24, 0.03), mat(0xffd452), [0, 0.1, 0]);
  addMesh(mailFlagPivot, box(0.025, 0.08, 0.11), mat(0xffd452), [0, 0.2, 0.05]);
  mailGroup.add(mailFlagPivot);
  // Peeking white love-letter envelope inside front flap!
  const mailEnvelope = addMesh(mailGroup, box(0.2, 0.02, 0.24), mat(0xfffdf5), [0, 1.05, 0.26]);
  addMesh(mailEnvelope, sph(0.028, 8, 6), mat(0xf25c78), [0, 0.015, 0.04], [0, 0, 0], { scale: [1, 0.4, 1] });
  mailEnvelope.visible = false;
  addHitBox(mailGroup, 0.62, 1.45, 0.72, [0, 0.72, 0]);
  group.add(mailGroup);

  let mailboxOpened = false;
  tagInteractive(registry, mailGroup, {
    id: 'mailbox',
    room: 'garden',
    icon: '💌',
    name: '红色童话小信箱',
    getStatus: () => (mailboxOpened ? '已查收给棠棠的明信片 ✉️' : '有一封新信件哦！'),
    getDesc: () => '院子门口的小红信箱里躺着一封写给棠棠的神秘信件，快点开读一读！',
    focusPos: [-1.45, 2.0, 9.5],
    focusTarget: [-1.52, 1.05, 6.58],
    onClick: () => {
      mailboxOpened = true;
      mailEnvelope.visible = true;
      sound.playChime([523.25, 659.25, 783.99, 1046.5], 0.07, 0.11);
      callbacks.discover('mailbox');
      fx.spawnEmoji(new THREE.Vector3(-1.52, 1.5, 6.58), '💌', { count: 3, speed: 0.55 });
      callbacks.openPostcard();
    },
    actions: [
      { label: '💌 打开信件阅读', onClick: () => callbacks.openPostcard() },
    ],
  });

  // ==================================================================
  // 5. BIG STORYBOOK BLOSSOM TREE + FAIRY LIGHTS + SWING (`id: 'swing'`)!
  // ==================================================================
  const treeGroup = new THREE.Group();
  treeGroup.position.set(7.82, Y, 0.05);
  const barkMat = mat(0x8e5c3b, { roughness: 0.88 });
  // Sturdy trunk & front overhanging branch for the rope swing
  addMesh(treeGroup, cyl(0.32, 0.48, 3.2, 12), barkMat, [0, 1.55, 0]);
  addMesh(treeGroup, cyl(0.14, 0.22, 1.85, 10), barkMat, [-0.62, 2.75, 0.65], [0.55, 0.35, 0.72]); // sturdy swing branch!
  addMesh(treeGroup, cyl(0.12, 0.18, 1.4, 8), barkMat, [0.55, 2.85, -0.35], [-0.3, 0, -0.6]);

  // Multi-layered lush canopy puffs (spring greens + soft cherry-blossom pink — clear of 2F balcony!)
  const foliageSpecs = [
    [0.05, 3.95, 0, 1.36, 0x62ae59],
    [-0.78, 3.5, 0.52, 0.92, 0x74be66],
    [0.92, 3.55, 0.2, 0.98, 0x5aa352],
    [0.2, 3.65, -0.88, 1.0, 0x6ab35e],
    [-0.38, 4.5, -0.25, 0.92, 0x82c972],
    [0.58, 4.4, 0.45, 0.82, 0xf7b2c4],   // blossom accent!
    [-0.68, 4.02, 0.88, 0.68, 0xffc8d8], // blossom accent!
    [0.15, 4.82, 0.1, 0.74, 0xffd6e2],   // blossom crown!
  ];
  foliageSpecs.forEach(([fxp, fyp, fzp, fr, fcol]) => {
    addMesh(treeGroup, sph(fr, 14, 10), mat(fcol, { roughness: 0.85 }), [fxp, fyp, fzp]);
  });

  // Draped Fairy Lights around the FRONT & Perimeter of Tree Canopy (bright magical glow at night!)
  const treeFairyMats = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 1.38 + (i % 2) * 0.18;
    const bm = new THREE.MeshStandardMaterial({
      color: 0xfff8cc,
      emissive: i % 2 === 0 ? 0xffd252 : 0xff9ec8,
      emissiveIntensity: 0.22,
      roughness: 0.2,
    });
    treeFairyMats.push(bm);
    addMesh(treeGroup, sph(0.082, 8, 6), bm, [Math.cos(a) * r, 3.45 + Math.sin(i * 1.9) * 0.62, Math.sin(a) * r], [0, 0, 0], { castShadow: false });
  }
  const treeFairyLight = new THREE.PointLight(0xffcf7a, 0, 5.5, 1.7);
  treeFairyLight.position.set(-0.6, 3.1, 1.35);
  treeGroup.add(treeFairyLight);
  group.add(treeGroup);

  // Hanging Wooden Rope Swing (`id: 'swing'`) right beneath the front branch!
  const swingPivot = new THREE.Group();
  swingPivot.position.set(6.98, 3.15, 0.96);
  const ropeMat = mat(0xd8bd92, { roughness: 0.9 });
  addMesh(swingPivot, cyl(0.014, 0.014, 2.38, 6), ropeMat, [-0.32, -1.19, 0]);
  addMesh(swingPivot, cyl(0.014, 0.014, 2.38, 6), ropeMat, [0.32, -1.19, 0]);
  addMesh(swingPivot, box(0.76, 0.07, 0.32), oakMat, [0, -2.38, 0]);
  // Cute flower garland accents on swing ropes
  addMesh(swingPivot, sph(0.045, 8, 6), mat(0xff9bb8), [-0.32, -1.9, 0]);
  addMesh(swingPivot, sph(0.045, 8, 6), mat(0xffe075), [0.32, -1.9, 0]);
  // Seat mount for little 棠棠 to actually sit on the swing!
  const swingSeatMount = new THREE.Group();
  swingSeatMount.position.set(0, -2.32, 0.02);
  swingPivot.add(swingSeatMount);

  addHitBox(swingPivot, 0.98, 2.45, 0.72, [0, -1.22, 0]);
  group.add(swingPivot);

  let swingAmp = 0.08;
  let swingPhase = 0;
  let dollOnSwing = false;

  function seatDollOnSwing() {
    swingAmp = 0.62;
    sound.playChime([523.25, 659.25, 783.99], 0.07, 0.09);
    callbacks.discover('swing');
    fx.spawnEmoji(new THREE.Vector3(6.98, 2.4, 0.96), '🌸', { count: 4, spread: 0.9, speed: 0.35 });
    if (!dollOnSwing && callbacks.sitDollOnSwing) {
      dollOnSwing = true;
      callbacks.sitDollOnSwing(swingSeatMount, () => { dollOnSwing = false; });
      callbacks.showSpeech('嘻嘻！我坐上樱花大树下的秋千啦，迎着风荡得好高好开心🌳');
    } else {
      callbacks.showSpeech('哇——再推高一点，花瓣都飘下来啦🌸');
    }
  }

  tagInteractive(registry, swingPivot, {
    id: 'swing',
    room: 'garden',
    icon: '🌳',
    name: '樱花大树下的木秋千',
    getStatus: () => (dollOnSwing ? '棠棠正坐着迎风高高荡起 🌸' : '空着等待棠棠来坐'),
    getDesc: () => '挂在樱花大树枝丫上的木秋千！点一下棠棠就会亲自坐上去抓紧绳子荡高高！',
    focusPos: [5.4, 2.35, 4.9],
    focusTarget: [6.98, 1.35, 0.96],
    onClick: () => seatDollOnSwing(),
    actions: [
      { label: '🌳 用力再推高一点', onClick: () => seatDollOnSwing() },
      { label: '🚶 让棠棠下来玩', onClick: () => { if (dollOnSwing) callbacks.onDollReact('garden', '秋千荡完啦，去花园里逛逛吧！'); } },
    ],
  });

  // ==================================================================
  // 6. SHIMMERING KOI POND + SWIMMING KOI FISH + FOUNTAIN (`id: 'fountain'`)!
  // ==================================================================
  const pondGroup = new THREE.Group();
  pondGroup.position.set(6.72, Y, 4.42);
  const pondR = 1.48;

  // Pond turquoise water surface
  const pondWater = addMesh(
    pondGroup,
    cyl(pondR, pondR, 0.07, 28),
    new THREE.MeshStandardMaterial({
      color: 0x4fc3dc,
      emissive: 0x166485,
      emissiveIntensity: 0.16,
      roughness: 0.12,
      metalness: 0.18,
      transparent: true,
      opacity: 0.88,
    }),
    [0, 0.04, 0],
    [0, 0, 0],
    { castShadow: false }
  );

  // Natural ring of smooth river pebbles surrounding the pond
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const pr = pondR + 0.06 + (i % 3) * 0.04;
    const sc = 0.18 + (i % 4) * 0.04;
    addMesh(
      pondGroup,
      sph(sc, 10, 8),
      mat(i % 2 === 0 ? 0xc8bfb0 : 0xaea598, { roughness: 0.88 }),
      [Math.cos(a) * pr, 0.08, Math.sin(a) * pr],
      [0, a, 0],
      { scale: [1.3, 0.62, 1.0] }
    );
  }

  // Green Lily Pads & Pink Blooming Lotus Flower
  [[-0.78, 0.52, 0.24], [0.82, -0.45, 0.28], [-0.45, -0.78, 0.2]].forEach(([lx, lz, lr]) => {
    addMesh(pondGroup, new THREE.CylinderGeometry(lr, lr, 0.015, 16, 1, false, 0.35, Math.PI * 1.85), mat(0x52a854), [lx, 0.085, lz], [0, lx * 2, 0], { castShadow: false });
  });
  // Pink Lotus Flower on largest lily pad
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    addMesh(pondGroup, sph(0.06, 8, 6), mat(0xffa4c2), [0.82 + Math.cos(a) * 0.07, 0.14, -0.45 + Math.sin(a) * 0.07], [0, 0, 0], { scale: [1, 0.6, 1] });
  }
  addMesh(pondGroup, sph(0.05, 8, 6), mat(0xffe169), [0.82, 0.16, -0.45]);

  // 2 Animated Swimming Koi Fish!
  const makeKoi = (col1, col2) => {
    const fg = new THREE.Group();
    addMesh(fg, sph(0.065, 10, 8), mat(col1), [0, 0, 0], [0, 0, 0], { scale: [0.75, 0.65, 1.9], castShadow: false });
    addMesh(fg, sph(0.045, 8, 6), mat(col2), [0, 0.015, 0.03], [0, 0, 0], { scale: [0.7, 0.6, 1.0], castShadow: false });
    addMesh(fg, new THREE.ConeGeometry(0.055, 0.11, 4), mat(col1), [0, 0, -0.14], [Math.PI / 2, 0, 0], { castShadow: false });
    return fg;
  };
  const koi1 = makeKoi(0xff7d3b, 0xffffff);
  const koi2 = makeKoi(0xffc947, 0xff5a42);
  pondGroup.add(koi1, koi2);

  // Center 2-Tier Stone Fountain + Sparkling Animated Water Arcs!
  addMesh(pondGroup, cyl(0.28, 0.34, 0.36, 14), stoneMat, [0, 0.18, 0]);
  addMesh(pondGroup, cyl(0.46, 0.22, 0.14, 16), stoneMat, [0, 0.42, 0]);
  addMesh(pondGroup, cyl(0.11, 0.14, 0.34, 12), stoneMat, [0, 0.62, 0]);
  addMesh(pondGroup, cyl(0.24, 0.1, 0.1, 14), stoneMat, [0, 0.82, 0]);
  addMesh(pondGroup, sph(0.075, 10, 8), stoneMat, [0, 0.92, 0]);

  const fountainJetGroup = new THREE.Group();
  const jetMat = new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.78 });
  // 4 curving water spray arcs from top tier!
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.95, 0),
      new THREE.Vector3(Math.cos(a) * 0.22, 1.32, Math.sin(a) * 0.22),
      new THREE.Vector3(Math.cos(a) * 0.46, 0.95, Math.sin(a) * 0.46),
      new THREE.Vector3(Math.cos(a) * 0.62, 0.12, Math.sin(a) * 0.62),
    ]);
    addMesh(fountainJetGroup, new THREE.TubeGeometry(c, 16, 0.022, 6, false), jetMat, [0, 0, 0], [0, 0, 0], { castShadow: false });
  }
  fountainJetGroup.visible = false;
  pondGroup.add(fountainJetGroup);
  group.add(pondGroup);

  let fountainOn = false;
  let fountainMistAccum = 0;

  tagInteractive(registry, pondGroup, {
    id: 'fountain',
    room: 'garden',
    icon: '⛲',
    name: '锦鲤池与小喷泉',
    getStatus: () => (fountainOn ? '水花四溅喷涌中 💦' : '两条小锦鲤悠闲游水中 🐟'),
    getDesc: () => '清澈见底的小锦鲤池里有睡莲和两条游来游去的小锦鲤，点一下还能开启漂亮的小喷泉！',
    focusPos: [4.2, 2.5, 8.2],
    focusTarget: [6.72, 0.55, 4.42],
    onClick: () => {
      fountainOn = !fountainOn;
      fountainJetGroup.visible = fountainOn;
      if (fountainOn) {
        sound.playWaterSparkle();
        callbacks.discover('fountain');
        callbacks.onDollReact('garden', '哇！锦鲤池的小喷泉喷出亮晶晶的水花啦，小鱼好开心！');
      } else {
        sound.playPop(380, 0.09);
      }
    },
    actions: [
      { label: '⛲ 开/关小喷泉', onClick: () => { fountainOn = !fountainOn; fountainJetGroup.visible = fountainOn; sound.playSwitch(fountainOn); } },
    ],
  });

  // ==================================================================
  // 7. OUTDOOR PATIO TEA TABLE (West Meadow Nook — zero occlusion of Dining Room!) & GLOWING LAMP POSTS
  // ==================================================================
  const patioGroup = new THREE.Group();
  patioGroup.position.set(-6.35, Y, 2.15);
  // White outdoor round table + striped parasol
  addMesh(patioGroup, cyl(0.52, 0.52, 0.05, 18), whiteFence, [0, 0.68, 0]);
  addMesh(patioGroup, cyl(0.04, 0.06, 0.68, 10), whiteFence, [0, 0.34, 0]);
  addMesh(patioGroup, cyl(0.24, 0.28, 0.04, 14), whiteFence, [0, 0.02, 0]);
  // Striped sun parasol overhead!
  addMesh(patioGroup, cyl(0.025, 0.025, 1.95, 8), oakMat, [0, 1.15, 0]);
  for (let s = 0; s < 8; s++) {
    const sa = (s / 8) * Math.PI * 2;
    addMesh(
      patioGroup,
      new THREE.ConeGeometry(1.08, 0.42, 8, 1, true, sa, Math.PI / 4 + 0.02),
      mat(s % 2 === 0 ? 0xf698a8 : 0xfff8eb, { side: THREE.DoubleSide }),
      [0, 2.02, 0]
    );
  }
  addMesh(patioGroup, sph(0.05, 8, 6), oakMat, [0, 2.25, 0]);
  // Lemonade pitcher + 2 cups
  addMesh(patioGroup, cyl(0.07, 0.08, 0.18, 10), mat(0xffe670, { roughness: 0.25 }), [0.16, 0.8, 0.06]);
  addMesh(patioGroup, cyl(0.045, 0.036, 0.09, 10), mat(0xfff5b0, { roughness: 0.25 }), [-0.2, 0.75, 0.14]);
  addMesh(patioGroup, cyl(0.045, 0.036, 0.09, 10), mat(0xfff5b0, { roughness: 0.25 }), [0.02, 0.75, -0.22]);
  // 2 Outdoor garden chairs
  [-0.78, 0.78].forEach((cx) => {
    const ch = new THREE.Group();
    ch.position.set(cx, 0, 0.15);
    ch.rotation.y = cx < 0 ? Math.PI / 2 : -Math.PI / 2;
    addMesh(ch, cyl(0.22, 0.22, 0.04, 14), whiteFence, [0, 0.44, 0]);
    addMesh(ch, cyl(0.18, 0.18, 0.03, 14), mat(0xa8dec8), [0, 0.47, 0]);
    addMesh(ch, box(0.36, 0.42, 0.04), whiteFence, [0, 0.68, -0.18]);
    [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]].forEach(([lx, lz]) => {
      addMesh(ch, cyl(0.018, 0.015, 0.44, 6), whiteFence, [lx, 0.22, lz]);
    });
    patioGroup.add(ch);
  });
  group.add(patioGroup);

  // Two Vintage Garden Lamp Posts flanking the front porch corners (open glowing glass lanterns!)
  const gardenLampGroup = new THREE.Group();
  const postBulbMats = [];
  const postLights = [];
  [[-5.45, 3.55], [5.45, 3.55]].forEach(([lx, lz]) => {
    const pg = new THREE.Group();
    pg.position.set(lx, Y, lz);
    const iron = mat(0x3a424a, { metalness: 0.5, roughness: 0.45 });
    addMesh(pg, cyl(0.12, 0.16, 0.14, 10), iron, [0, 0.07, 0]);
    addMesh(pg, cyl(0.04, 0.055, 1.82, 10), iron, [0, 0.98, 0]);
    addMesh(pg, cyl(0.14, 0.1, 0.05, 6), iron, [0, 1.88, 0]); // lantern base rim
    // Glowing frosted-glass hexagonal lantern core (unobstructed!)
    const bm = new THREE.MeshStandardMaterial({
      color: 0xfff7d6,
      emissive: 0xffcb5c,
      emissiveIntensity: 0.22,
      roughness: 0.2,
    });
    postBulbMats.push(bm);
    addMesh(pg, cyl(0.145, 0.105, 0.26, 6), bm, [0, 2.02, 0], [0, 0, 0], { castShadow: false });
    // 4 delicate iron corner struts framing the glowing glass lantern
    for (let s = 0; s < 4; s++) {
      const sa = (s / 4) * Math.PI * 2 + Math.PI / 4;
      addMesh(pg, cyl(0.01, 0.01, 0.28, 6), iron, [Math.cos(sa) * 0.135, 2.02, Math.sin(sa) * 0.135]);
    }
    addMesh(pg, new THREE.ConeGeometry(0.22, 0.16, 6), iron, [0, 2.22, 0]);
    const pl = new THREE.PointLight(0xffcb78, 0, 6.8, 1.55);
    pl.position.set(0, 2.05, 0.15);
    pg.add(pl);
    postLights.push(pl);
    addHitBox(pg, 0.52, 2.35, 0.52, [0, 1.15, 0]);
    gardenLampGroup.add(pg);
  });
  group.add(gardenLampGroup);

  let gardenLampsForced = null; // null = auto with night, true/false = manual override
  function setGardenLamps(on) {
    gardenLampsForced = on;
  }

  tagInteractive(registry, gardenLampGroup, {
    id: 'garden_lamps',
    room: 'garden',
    icon: '🏮',
    name: '花园复古路灯',
    getStatus: () => (postLights[0].intensity > 0.3 ? '暖黄夜灯点亮中 ✨' : '白天熄灭中'),
    getDesc: () => '黄昏和夜晚会自动亮起的复古小路灯，点一下也可以手动开关！',
    focusPos: [-1.5, 2.5, 8.2],
    focusTarget: [-1.68, 1.6, 4.32],
    onClick: () => {
      const currentlyOn = postLights[0].intensity > 0.3;
      gardenLampsForced = !currentlyOn;
      sound.playSwitch(!currentlyOn);
    },
  });

  // ==================================================================
  // PER-FRAME GARDEN ANIMATIONS
  // ==================================================================
  function update(dt, elapsed, nightFactor) {
    const k = Math.min(1, dt * 6);

    // Swinging garden gate
    const targetGate = gateOpen ? 1.38 : 0;
    leftGatePivot.rotation.y += (targetGate - leftGatePivot.rotation.y) * k;
    rightGatePivot.rotation.y += (-targetGate - rightGatePivot.rotation.y) * k;

    // Mailbox flag lifts when opened
    mailFlagPivot.rotation.x += ((mailboxOpened ? 0 : -1.35) - mailFlagPivot.rotation.x) * k;

    // Gentle flower sway + smooth bloom growth from watering!
    flowers.forEach((f) => {
      f.group.rotation.z = Math.sin(elapsed * 2.2 + f.phase) * 0.06;
      const s = f.group.scale.x + (flowerBloomLevel - f.group.scale.x) * Math.min(1, dt * 3);
      f.group.scale.setScalar(s);
    });

    // Watering can held by 棠棠 pouring real droplets straight out of its spout!
    if (waterAnim > 0) {
      waterAnim = Math.max(0, waterAnim - dt);
      dropAccum += dt;
      if (dropAccum > 0.07) {
        dropAccum = 0;
        const spoutWorld = new THREE.Vector3();
        spoutTip.getWorldPosition(spoutWorld);
        fx.spawnPuff(spoutWorld, {
          color: 0x8be2ff,
          count: 2,
          spread: 0.14,
          speed: -0.25,
          scale: 0.34,
          life: 0.55,
          gravity: -2.4,
        });
      }
      if (waterAnim <= 0 && canHeldByDoll) {
        releaseWateringCan();
        if (callbacks.finishDollWatering) callbacks.finishDollWatering();
      }
    }

    // Tree Rope Swing gentle pendulum physics! Keep joyfully swinging while 棠棠 sits on it!
    swingPhase += dt * 2.55;
    swingPivot.rotation.x = Math.sin(swingPhase) * swingAmp;
    const minSwing = dollOnSwing ? 0.36 : 0.06;
    swingAmp = Math.max(minSwing, swingAmp * Math.pow(0.82, dt));

    // Swimming Koi Fish smooth orbital paths!
    const a1 = elapsed * 0.58;
    koi1.position.set(Math.cos(a1) * 0.88, 0.075, Math.sin(a1) * 0.72);
    koi1.rotation.y = -a1;
    const a2 = -elapsed * 0.46 + 2.2;
    koi2.position.set(Math.cos(a2) * 0.62, 0.075, Math.sin(a2) * 0.96);
    koi2.rotation.y = -a2 + Math.PI;
    pondWater.position.y = 0.04 + Math.sin(elapsed * 2.2) * 0.005;

    // Fountain shimmering spray animation
    if (fountainOn) {
      fountainJetGroup.rotation.y += dt * 1.4;
      fountainJetGroup.scale.y = 0.92 + Math.sin(elapsed * 14) * 0.1;
      fountainMistAccum += dt;
      if (fountainMistAccum > 0.16) {
        fountainMistAccum = 0;
        fx.spawnPuff(new THREE.Vector3(6.72, 1.05, 4.42), {
          color: 0xdff8ff,
          count: 1,
          spread: 0.35,
          speed: 0.45,
          scale: 0.36,
          life: 0.65,
          gravity: -1.4,
        });
      }
    }

    // Garden lamp posts & tree fairy lights glow at dusk/night!
    const lampStrength = gardenLampsForced === null ? nightFactor : (gardenLampsForced ? 1 : 0);
    postBulbMats.forEach((bm) => { bm.emissiveIntensity = 0.2 + lampStrength * 2.5; });
    postLights.forEach((pl) => { pl.intensity = lampStrength * 3.2; });
    treeFairyMats.forEach((bm, idx) => {
      bm.emissiveIntensity = 0.18 + nightFactor * (2.35 + Math.sin(elapsed * 3.8 + idx) * 0.45);
    });
    treeFairyLight.intensity = nightFactor * 1.95;
  }

  return { group, update, setGardenLamps };
}
