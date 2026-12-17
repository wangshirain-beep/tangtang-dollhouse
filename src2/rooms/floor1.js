import * as THREE from 'three';
import { HOUSE2 } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../../src/helpers.js';
import { sound2 } from '../audio.js';

export function buildFloor1Rooms(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE2.FLOOR1_Y;
  scene.add(group);

  const cream = mat(0xfffaf2, { roughness: 0.55 });
  const coastalBlue = mat(0x6faee0, { roughness: 0.45 });
  const pinkPastel = mat(0xf7a8bc, { roughness: 0.45 });
  const mintPastel = mat(0x98dec8, { roughness: 0.42 });
  const brass = mat(0xdeb660, { metalness: 0.6, roughness: 0.3 });

  // ==================================================================
  // 1F LEFT: 🐠 海底水族钢琴厅 (Aquarium, Mini Grand Piano, Candy Gumball)
  // ==================================================================

  // 1. Giant Glowing Marine Aquarium (`id: 'aquarium'`)
  const aqGroup = new THREE.Group();
  aqGroup.position.set(-4.58, Y, -1.72);
  addMesh(aqGroup, box(1.32, 0.72, 0.68), cream, [0, 0.36, 0]);
  addMesh(aqGroup, box(1.26, 0.96, 0.62), new THREE.MeshStandardMaterial({
    color: 0x3ec5e8,
    emissive: 0x1a78a8,
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.48,
    roughness: 0.08,
  }), [0, 1.2, 0], [0, 0, 0], { castShadow: false });
  addMesh(aqGroup, box(1.32, 0.08, 0.68), coastalBlue, [0, 1.72, 0]);
  // Sandy bottom, colorful corals & swaying kelp inside tank
  addMesh(aqGroup, box(1.18, 0.08, 0.52), mat(0xf3d79e), [0, 0.76, 0], [0, 0, 0], { castShadow: false });
  addMesh(aqGroup, sph(0.14, 10, 8), mat(0xff8498), [-0.36, 0.88, -0.08], [0, 0, 0], { scale: [1, 1.3, 0.8] });
  addMesh(aqGroup, sph(0.12, 10, 8), mat(0xc79af5), [0.35, 0.86, 0.05]);
  addMesh(aqGroup, cyl(0.025, 0.035, 0.48, 8), mat(0x4eb872), [-0.1, 1.0, -0.14]);
  addMesh(aqGroup, cyl(0.02, 0.03, 0.38, 8), mat(0x62cc82), [0.12, 0.96, -0.12]);

  // 4 Animated Tropical Fish!
  const fishList = [];
  const fishCols = [0xff7f36, 0x3fa8ff, 0xffe047, 0xff6fa8];
  fishCols.forEach((fc, idx) => {
    const fg = new THREE.Group();
    addMesh(fg, sph(0.052, 10, 8), mat(fc, { emissive: fc, emissiveIntensity: 0.25 }), [0, 0, 0], [0, 0, 0], { scale: [1.5, 0.9, 0.6], castShadow: false });
    addMesh(fg, new THREE.ConeGeometry(0.04, 0.075, 4), mat(fc), [-0.08, 0, 0], [0, 0, Math.PI / 2], { castShadow: false });
    aqGroup.add(fg);
    fishList.push({ mesh: fg, phase: idx * 1.55, baseY: 0.98 + idx * 0.14 });
  });
  const aqLight = new THREE.PointLight(0x5ed8ff, 1.35, 4.2, 1.7);
  aqLight.position.set(0, 1.35, 0.45);
  aqGroup.add(aqLight);
  addHitBox(aqGroup, 1.4, 1.8, 0.78, [0, 0.9, 0]);
  group.add(aqGroup);

  let fishFeedTimer = 0;
  let aqBubbleAccum = 0;

  tagInteractive(registry, aqGroup, {
    id: 'aquarium',
    room: 'f1_left',
    icon: '🐠',
    name: '海底气泡大鱼缸',
    getStatus: () => (fishFeedTimer > 0 ? '小鱼开心抢食中 🐠✨' : '4 条热带鱼悠闲游水中'),
    getDesc: () => '泛着蔚蓝海光的珊瑚大鱼缸，点一下给小丑鱼和蓝吊鱼洒鱼食，它们会欢快地游上来！',
    focusPos: [-4.1, 1.65, 1.5],
    focusTarget: [-4.58, 1.35, -1.72],
    onClick: () => {
      fishFeedTimer = 3.2;
      sound2.playChime([659.25, 783.99, 1046.5], 0.07, 0.1);
      callbacks.discover('aquarium');
      fx.spawnEmoji(new THREE.Vector3(-4.58, Y + 1.85, -1.65), '🐠', { count: 3, speed: 0.5 });
      callbacks.onDollReact('f1_left', '快看！小丑鱼和热带鱼都游上来吃鱼食啦🐠');
    },
  });

  // 2. Cream & Gold Mini Grand Piano (`id: 'piano'`) with Seat Mount for 棠棠!
  const pianoGroup = new THREE.Group();
  pianoGroup.position.set(-2.35, Y, -0.15);
  pianoGroup.rotation.y = 0.35;
  // Grand piano body + legs + open lid
  addMesh(pianoGroup, box(1.06, 0.24, 0.78), cream, [0, 0.72, 0]);
  addMesh(pianoGroup, cyl(0.42, 0.42, 0.24, 18), cream, [-0.1, 0.72, -0.35]);
  [[-0.44, 0.3], [0.44, 0.3], [-0.12, -0.62]].forEach(([lx, lz]) => {
    addMesh(pianoGroup, cyl(0.036, 0.025, 0.62, 10), cream, [lx, 0.31, lz]);
  });
  // Propped-up piano lid & brass prop stick
  addMesh(pianoGroup, box(1.04, 0.04, 0.78), cream, [0, 1.06, -0.15], [0, 0, 0.42]);
  addMesh(pianoGroup, cyl(0.012, 0.012, 0.46, 6), brass, [0.36, 0.98, -0.15], [0, 0, -0.2]);
  // Keyboard bed + animated white/black piano keys!
  addMesh(pianoGroup, box(0.92, 0.05, 0.22), mat(0xfffef8), [0, 0.66, 0.42]);
  const pianoKeys = [];
  for (let k = 0; k < 7; k++) {
    const keyMesh = addMesh(pianoGroup, box(0.06, 0.035, 0.13), mat(0x2a272a), [-0.34 + k * 0.11, 0.7, 0.39], [0, 0, 0], { castShadow: false });
    pianoKeys.push(keyMesh);
  }
  // Piano Bench + Seat Mount for 棠棠!
  addMesh(pianoGroup, box(0.68, 0.07, 0.34), cream, [0, 0.44, 0.84]);
  addMesh(pianoGroup, box(0.62, 0.05, 0.28), pinkPastel, [0, 0.49, 0.84]);
  [[-0.28, 0.72], [0.28, 0.72], [-0.28, 0.96], [0.28, 0.96]].forEach(([bx, bz]) => {
    addMesh(pianoGroup, cyl(0.022, 0.018, 0.44, 8), cream, [bx, 0.22, bz]);
  });
  const pianoSeatMount = new THREE.Group();
  pianoSeatMount.position.set(0, 0.52, 0.84);
  pianoSeatMount.rotation.y = Math.PI; // face the keyboard!
  pianoGroup.add(pianoSeatMount);
  addHitBox(pianoGroup, 1.3, 1.35, 1.45, [0, 0.65, 0.15]);
  group.add(pianoGroup);

  let pianoPlayTimer = 0;
  tagInteractive(registry, pianoGroup, {
    id: 'piano',
    room: 'f1_left',
    icon: '🎹',
    name: '奶油三角小钢琴',
    getStatus: () => (pianoPlayTimer > 0 ? '棠棠正弹出清脆乐曲 🎶' : '等待小小钢琴家'),
    getDesc: () => '优雅的白色小三角钢琴，点一下棠棠就会坐上琴凳弹出悦耳动听的钢琴曲！',
    focusPos: [-1.8, 1.85, 2.75],
    focusTarget: [-2.35, 0.95, 0.0],
    onClick: () => {
      pianoPlayTimer = 2.6;
      sound2.playPianoMelody();
      callbacks.discover('piano');
      fx.spawnEmoji(new THREE.Vector3(-2.35, Y + 1.35, -0.15), '🎵', { count: 4, spread: 0.6, speed: 0.6 });
      if (callbacks.sitDollAtMount) callbacks.sitDollAtMount('piano', pianoSeatMount);
      callbacks.showSpeech('叮咚叮咚～我坐上小三角钢琴弹一首欢快的曲子给你听🎹');
    },
  });

  // 3. Vintage Candy Gumball Machine (`id: 'gumball'`)
  const gumGroup = new THREE.Group();
  gumGroup.position.set(-1.38, Y, -1.78);
  addMesh(gumGroup, cyl(0.24, 0.28, 0.52, 16), mat(0xf26b7a, { roughness: 0.32 }), [0, 0.26, 0]);
  addMesh(gumGroup, sph(0.27, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, roughness: 0.1 }), [0, 0.74, 0], [0, 0, 0], { castShadow: false });
  addMesh(gumGroup, cyl(0.18, 0.22, 0.08, 14), mat(0xf26b7a), [0, 1.0, 0]);
  addMesh(gumGroup, sph(0.045, 8, 6), brass, [0, 1.07, 0]);
  // Colorful candy balls inside globe!
  const gumBalls = [];
  const candyCols = [0xff7fa8, 0xffe059, 0x7ce6b8, 0x7cc8ff, 0xc79ef5, 0xffa45b];
  for (let i = 0; i < 12; i++) {
    const a = i * 1.1;
    const r = (i % 3) * 0.065;
    const gb = addMesh(gumGroup, sph(0.052, 8, 6), mat(candyCols[i % candyCols.length], { roughness: 0.25 }), [Math.cos(a) * r, 0.62 + Math.floor(i / 4) * 0.085, Math.sin(a) * r]);
    gumBalls.push(gb);
  }
  const gumCrank = addMesh(gumGroup, box(0.14, 0.03, 0.04), brass, [0, 0.36, 0.27]);
  addHitBox(gumGroup, 0.68, 1.18, 0.68, [0, 0.58, 0]);
  group.add(gumGroup);

  let gumSpin = 0;
  tagInteractive(registry, gumGroup, {
    id: 'gumball',
    room: 'f1_left',
    icon: '🍬',
    name: '复古彩虹糖果扭蛋机',
    getStatus: () => (gumSpin > 0 ? '咕噜噜掉出一颗彩虹糖！' : '装满五彩泡泡糖'),
    getDesc: () => '草莓红复古糖果扭蛋机，点一下拧动铜旋钮就能扭出一颗甜蜜彩虹糖！',
    focusPos: [-1.38, 1.45, 0.5],
    focusTarget: [-1.38, 0.85, -1.78],
    onClick: () => {
      gumSpin = 1.2;
      sound2.playChime([587.33, 783.99, 1046.5, 1318.5], 0.055, 0.11);
      callbacks.discover('gumball');
      fx.spawnEmoji(new THREE.Vector3(-1.38, Y + 0.9, -1.55), '🍬', { count: 4, spread: 0.4, speed: 0.6 });
      callbacks.onDollReact('f1_left', '哇！扭蛋机咕噜噜扭出一颗草莓味彩虹糖球🍬');
    },
  });

  // ==================================================================
  // 1F RIGHT: 🍨 甜品烘培冰淇淋坊 (Soft-Serve, Rising Oven, Blender, Dessert Case)
  // ==================================================================
  const barTopY = Y + 0.86;
  addMesh(group, box(3.96, 0.82, 0.78), cream, [3.08, Y + 0.41, -1.92]);
  addMesh(group, box(4.04, 0.07, 0.84), pinkPastel, [3.08, barTopY - 0.02, -1.91]);
  // Pastel awning trim along top wall
  for (let i = 0; i < 8; i++) {
    addMesh(group, box(0.49, 0.28, 0.34), mat(i % 2 === 0 ? 0xf7a8bc : 0xffffff), [1.34 + i * 0.495, Y + 2.38, -2.26], [0.22, 0, 0]);
  }

  // 4. Soft-Serve Ice-Cream Machine (`id: 'icecream_machine'`)
  const icGroup = new THREE.Group();
  icGroup.position.set(1.62, barTopY, -1.92);
  addMesh(icGroup, box(0.68, 0.78, 0.52), mintPastel, [0, 0.39, 0]);
  addMesh(icGroup, box(0.54, 0.34, 0.12), cream, [0, 0.2, 0.24]);
  addMesh(icGroup, cyl(0.05, 0.035, 0.1, 10), brass, [0, 0.42, 0.27]); // nozzle
  const icLever = addMesh(icGroup, cyl(0.018, 0.018, 0.16, 8), mat(0xf26b7a), [0, 0.58, 0.3], [0.3, 0, 0]);
  // Growing Soft-Serve Swirl Cone!
  const icCone = new THREE.Group();
  icCone.position.set(0, 0.06, 0.28);
  addMesh(icCone, new THREE.ConeGeometry(0.07, 0.16, 10), mat(0xe3aa68), [0, 0.08, 0], [Math.PI, 0, 0]);
  const icSwirl = new THREE.Group();
  icSwirl.position.set(0, 0.16, 0);
  addMesh(icSwirl, sph(0.075, 10, 8), mat(0xffa4be), [0, 0.04, 0]);
  addMesh(icSwirl, sph(0.06, 10, 8), mat(0xfff5db), [0, 0.1, 0]);
  addMesh(icSwirl, new THREE.ConeGeometry(0.045, 0.09, 10), mat(0xffa4be), [0, 0.17, 0]);
  icSwirl.scale.setScalar(0.01);
  icCone.add(icSwirl);
  icGroup.add(icCone);
  addHitBox(icGroup, 0.8, 0.9, 0.72, [0, 0.45, 0.08]);
  group.add(icGroup);

  let icProgress = 0;
  let icDispensing = false;
  tagInteractive(registry, icGroup, {
    id: 'icecream_machine',
    room: 'f1_right',
    icon: '🍦',
    name: '薄荷甜筒冰淇淋机',
    getStatus: () => (icProgress > 0.8 ? '草莓香草双旋甜筒完成 🍦' : '随时可以打冰淇淋'),
    getDesc: () => '甜品店最受欢迎的软冰淇淋机！点一下拉下拉杆，就能挤出一支高高的草莓香草双旋甜筒！',
    focusPos: [1.62, 1.55, 0.35],
    focusTarget: [1.62, 1.35, -1.9],
    onClick: () => {
      icDispensing = true;
      icProgress = 0.05;
      sound2.playChime([523.25, 659.25, 783.99, 1046.5], 0.08, 0.1);
      callbacks.discover('icecream_machine');
      fx.spawnEmoji(new THREE.Vector3(1.62, barTopY + 0.5, -1.6), '🍦', { count: 3, speed: 0.55 });
      callbacks.onDollReact('f1_right', '哇！拉下拉杆挤出一支超高草莓香草冰淇淋甜筒啦🍦');
    },
  });

  // 5. Transparent Dome Bakery Oven with Rising Souffle (`id: 'bakery_oven'`)
  const ovenGroup = new THREE.Group();
  ovenGroup.position.set(2.92, barTopY, -1.92);
  addMesh(ovenGroup, box(0.84, 0.58, 0.52), mat(0xffe7b8, { roughness: 0.4 }), [0, 0.29, 0]);
  addMesh(ovenGroup, box(0.56, 0.38, 0.04), new THREE.MeshStandardMaterial({ color: 0x382820, transparent: true, opacity: 0.32 }), [-0.08, 0.3, 0.26], [0, 0, 0], { castShadow: false });
  // Rising Golden Strawberry Souffle inside oven!
  addMesh(ovenGroup, cyl(0.11, 0.095, 0.08, 12), cream, [-0.08, 0.14, 0.08]);
  const souffleTop = addMesh(ovenGroup, sph(0.11, 12, 10), mat(0xe8a855), [-0.08, 0.2, 0.08], [0, 0, 0], { scale: [1, 0.45, 1] });
  const ovenGlow = new THREE.PointLight(0xff9e3d, 0, 2.5, 2);
  ovenGlow.position.set(-0.08, 0.38, 0.22);
  ovenGroup.add(ovenGlow);
  addHitBox(ovenGroup, 0.94, 0.68, 0.65, [0, 0.32, 0.04]);
  group.add(ovenGroup);

  let ovenTimer = 0;
  let ovenBaking = false;
  tagInteractive(registry, ovenGroup, {
    id: 'bakery_oven',
    room: 'f1_right',
    icon: '🥐',
    name: '透明烘培大烤箱',
    getStatus: () => (ovenBaking ? '正在把舒芙蕾烤得胖嘟嘟…' : '香喷喷烘培待机中'),
    getDesc: () => '甜品坊的奶油黄透明烤箱，点一下亮起暖橙灯，看着里面的舒芙蕾慢慢膨胀变高再叮一声出炉！',
    focusPos: [2.92, 1.55, 0.35],
    focusTarget: [2.92, 1.32, -1.9],
    onClick: () => {
      ovenBaking = true;
      ovenTimer = 3.6;
      ovenGlow.intensity = 2.2;
      sound2.playSwitch(true);
      callbacks.discover('bakery_oven');
      callbacks.onDollReact('f1_right', '烤箱亮起暖光啦，舒芙蕾正在慢慢鼓成胖胖的小云朵🥐');
    },
  });

  // 6. Fruit Smoothie Blender (`id: 'blender'`)
  const blendGroup = new THREE.Group();
  blendGroup.position.set(4.18, barTopY, -1.9);
  addMesh(blendGroup, cyl(0.14, 0.17, 0.2, 14), pinkPastel, [0, 0.1, 0]);
  const jugGroup = new THREE.Group();
  jugGroup.position.set(0, 0.2, 0);
  addMesh(jugGroup, cyl(0.14, 0.11, 0.32, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, roughness: 0.1 }), [0, 0.16, 0], [0, 0, 0], { castShadow: false });
  const smoothieLiquid = addMesh(jugGroup, cyl(0.12, 0.1, 0.22, 14), mat(0xff84a2, { roughness: 0.25 }), [0, 0.12, 0]);
  addMesh(jugGroup, cyl(0.145, 0.145, 0.04, 14), pinkPastel, [0, 0.33, 0]);
  blendGroup.add(jugGroup);
  addHitBox(blendGroup, 0.46, 0.62, 0.46, [0, 0.3, 0]);
  group.add(blendGroup);

  let blendTimer = 0;
  tagInteractive(registry, blendGroup, {
    id: 'blender',
    room: 'f1_right',
    icon: '🍓',
    name: '草莓鲜果奶昔机',
    getStatus: () => (blendTimer > 0 ? '嗡嗡嗡高速打奶昔中 🍓' : '装满新鲜草莓'),
    getDesc: () => '透明果昔搅拌机，点一下高速旋转打出一杯冰甜香浓的草莓奶昔！',
    focusPos: [4.18, 1.55, 0.2],
    focusTarget: [4.18, 1.35, -1.9],
    onClick: () => {
      blendTimer = 2.4;
      sound2.playChime([523.25, 659.25, 783.99], 0.06, 0.1);
      callbacks.discover('blender');
      fx.spawnEmoji(new THREE.Vector3(4.18, barTopY + 0.6, -1.9), '🍓', { count: 3, speed: 0.55 });
      callbacks.onDollReact('f1_right', '嗡嗡嗡～新鲜草莓奶昔打好啦，甜甜的超好喝🍓');
    },
  });

  // 7. Spinning Glass Dessert Showcase & Cafe Stools (`id: 'dessert_case'`)
  const caseGroup = new THREE.Group();
  caseGroup.position.set(2.95, Y, 0.52);
  addMesh(caseGroup, cyl(0.62, 0.66, 0.68, 20), cream, [0, 0.34, 0]);
  addMesh(caseGroup, cyl(0.56, 0.56, 0.44, 20), new THREE.MeshStandardMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.34, roughness: 0.1 }), [0, 0.9, 0], [0, 0, 0], { castShadow: false });
  const cakeTray = new THREE.Group();
  cakeTray.position.set(0, 0.72, 0);
  // Colorful macarons & rainbow cake on spinning showcase!
  addMesh(cakeTray, cyl(0.24, 0.24, 0.16, 16), mat(0xffe082), [0, 0.09, 0]);
  addMesh(cakeTray, cyl(0.25, 0.25, 0.04, 16), mat(0xff9bb8), [0, 0.18, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addMesh(cakeTray, cyl(0.065, 0.065, 0.045, 12), mat([0xff9eb8, 0x98dec8, 0xffe075, 0xc3a8f5, 0x8fd4f5, 0xffb482][i]), [Math.cos(a) * 0.38, 0.03, Math.sin(a) * 0.38]);
  }
  caseGroup.add(cakeTray);
  // 2 Cute Pastel Cafe Stools
  [-1.02, 1.02].forEach((sx, idx) => {
    addMesh(caseGroup, cyl(0.2, 0.2, 0.06, 14), idx === 0 ? pinkPastel : mintPastel, [sx, 0.48, 0.2]);
    addMesh(caseGroup, cyl(0.035, 0.045, 0.46, 10), brass, [sx, 0.23, 0.2]);
    addMesh(caseGroup, cyl(0.16, 0.18, 0.03, 12), brass, [sx, 0.015, 0.2]);
  });
  group.add(caseGroup);

  // 1F Warm Ceiling Lights (Left & Right)
  const f1Lights = [];
  [[-3.05, 0xffdca8], [3.05, 0xffd5b0]].forEach(([lx, col]) => {
    const shade = addMesh(group, cyl(0.22, 0.32, 0.16, 16), new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: col, emissiveIntensity: 0.12 }), [lx, HOUSE2.CEIL1_Y - 0.1, -0.1]);
    const pl = new THREE.PointLight(col, 0, 6.8, 1.55);
    pl.position.set(lx, HOUSE2.CEIL1_Y - 0.38, -0.1);
    group.add(pl);
    f1Lights.push({ shade, pl });
  });

  function setRoomLights(on) {
    f1Lights.forEach(({ shade, pl }) => {
      shade.material.emissiveIntensity = on ? 1.25 : 0.1;
      pl.intensity = on ? 2.1 : 0;
    });
  }

  function update(dt, elapsed) {
    // Tropical aquarium fish swimming & rising bubbles!
    const feedBoost = fishFeedTimer > 0 ? 1 : 0;
    if (fishFeedTimer > 0) fishFeedTimer = Math.max(0, fishFeedTimer - dt);
    fishList.forEach((f, idx) => {
      const spd = (0.9 + idx * 0.22) * (feedBoost ? 2.1 : 1);
      const x = Math.sin(elapsed * spd + f.phase) * 0.42;
      const y = (feedBoost ? 1.48 : f.baseY) + Math.sin(elapsed * 2.5 + f.phase) * 0.06;
      const z = Math.cos(elapsed * spd * 0.7 + f.phase) * 0.16;
      const dx = Math.cos(elapsed * spd + f.phase);
      f.mesh.position.set(x, y, z);
      f.mesh.rotation.y = dx >= 0 ? 0 : Math.PI;
    });
    aqBubbleAccum += dt;
    if (aqBubbleAccum > 0.45) {
      aqBubbleAccum = 0;
      fx.spawnPuff(new THREE.Vector3(-4.58 + (Math.random() - 0.5) * 0.7, Y + 0.95, -1.72), { color: 0xdff8ff, scale: 0.24, speed: 0.5, life: 1.1 });
    }

    // Piano keys bobbing when playing
    if (pianoPlayTimer > 0) {
      pianoPlayTimer = Math.max(0, pianoPlayTimer - dt);
      pianoKeys.forEach((km, i) => {
        km.position.y = 0.7 - Math.max(0, Math.sin(elapsed * 16 + i * 1.3)) * 0.02;
      });
    } else {
      pianoKeys.forEach((km) => { km.position.y = 0.7; });
    }

    // Gumball crank spin
    if (gumSpin > 0) {
      gumSpin = Math.max(0, gumSpin - dt);
      gumCrank.rotation.z += dt * 9;
    }

    // Ice-cream swirl dispense animation
    if (icDispensing) {
      icProgress = Math.min(1, icProgress + dt * 0.75);
      icSwirl.scale.setScalar(icProgress);
      icLever.rotation.x = 0.3 + Math.sin(icProgress * Math.PI) * 0.75;
      if (icProgress >= 1) icDispensing = false;
    } else {
      icLever.rotation.x += (0.3 - icLever.rotation.x) * Math.min(1, dt * 6);
    }

    // Bakery oven souffle rising + DING!
    if (ovenBaking) {
      ovenTimer -= dt;
      const u = 1 - Math.max(0, ovenTimer / 3.6);
      souffleTop.scale.set(1 + u * 0.14, 0.45 + u * 0.95, 1 + u * 0.14);
      souffleTop.position.y = 0.2 + u * 0.08;
      if (ovenTimer <= 0) {
        ovenBaking = false;
        ovenGlow.intensity = 0.4;
        sound2.playDing();
        fx.spawnPuff(new THREE.Vector3(2.85, barTopY + 0.55, -1.72), { color: 0xfff5e0, count: 4, spread: 0.2, speed: 0.45, scale: 0.55, life: 1.1 });
        fx.spawnEmoji(new THREE.Vector3(2.85, barTopY + 0.65, -1.72), '🥐', { count: 3, speed: 0.6 });
        callbacks.showSpeech('叮！蓬松香甜的黄金舒芙蕾烤好出炉啦🥐✨');
        callbacks.refreshInspectCard('bakery_oven');
      }
    }

    // Fruit blender whirl!
    if (blendTimer > 0) {
      blendTimer = Math.max(0, blendTimer - dt);
      jugGroup.rotation.y += dt * 14;
      jugGroup.position.x = Math.sin(elapsed * 50) * 0.012;
      smoothieLiquid.scale.y = 1 + Math.sin(elapsed * 20) * 0.12;
    } else {
      jugGroup.position.x = 0;
      smoothieLiquid.scale.y = 1;
    }

    // Spinning dessert display case
    cakeTray.rotation.y += dt * 0.65;
  }

  return { group, update, setRoomLights };
}
