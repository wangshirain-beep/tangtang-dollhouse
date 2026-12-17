import * as THREE from 'three';
import { HOUSE } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../helpers.js';
import { sound } from '../audio.js';

export function buildBedroom(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE.FLOOR2_Y;
  scene.add(group);

  const creamWood = mat(0xfff7ec, { roughness: 0.55 });
  const blushPink = mat(0xf6b9c5, { roughness: 0.75 });
  const softLav = mat(0xd3c4ee, { roughness: 0.82 });
  const brass = mat(0xdeb662, { metalness: 0.6, roughness: 0.3 });

  // ------------------------------------------------------------------
  // 1. Cloud-Shaped Soft Pink Plush Rug
  // ------------------------------------------------------------------
  const rugGroup = new THREE.Group();
  rugGroup.position.set(2.8, Y + 0.015, 0.82);
  const rugMat = mat(0xfad4dc, { roughness: 0.95 });
  [[0, 0, 0.72], [-0.55, 0.08, 0.48], [0.55, 0.06, 0.5], [-0.25, -0.35, 0.44], [0.28, -0.34, 0.46]].forEach(([rx, rz, rr]) => {
    addMesh(rugGroup, cyl(rr, rr, 0.024, 18), rugMat, [rx, 0, rz], [0, 0, 0], { castShadow: false });
  });
  group.add(rugGroup);

  // ------------------------------------------------------------------
  // 2. Scalloped White Canopy Bed + Fluffy Bunny Plush (`id: 'bed'`)!
  // ------------------------------------------------------------------
  const bedGroup = new THREE.Group();
  bedGroup.position.set(2.85, Y, -1.32);

  const bW = 1.62;
  const bL = 1.9;
  // Bed frame + 4 canopy posts
  addMesh(bedGroup, box(bW, 0.24, bL), creamWood, [0, 0.28, 0]);
  [[-bW / 2 + 0.06, -bL / 2 + 0.06], [bW / 2 - 0.06, -bL / 2 + 0.06], [-bW / 2 + 0.06, bL / 2 - 0.06], [bW / 2 - 0.06, bL / 2 - 0.06]].forEach(([px, pz]) => {
    addMesh(bedGroup, cyl(0.036, 0.04, 1.98, 10), creamWood, [px, 0.99, pz]);
    addMesh(bedGroup, sph(0.055, 10, 8), mat(0xf6c57b), [px, 2.0, pz]);
  });
  // Canopy top rails & sheer dreamy pastel drapes
  addMesh(bedGroup, box(bW, 0.05, 0.05), creamWood, [0, 1.96, -bL / 2 + 0.06]);
  addMesh(bedGroup, box(bW, 0.05, 0.05), creamWood, [0, 1.96, bL / 2 - 0.06]);
  addMesh(bedGroup, box(0.05, 0.05, bL), creamWood, [-bW / 2 + 0.06, 1.96, 0]);
  addMesh(bedGroup, box(0.05, 0.05, bL), creamWood, [bW / 2 - 0.06, 1.96, 0]);
  const sheerMat = new THREE.MeshStandardMaterial({
    color: 0xffedf2,
    transparent: true,
    opacity: 0.72,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  addMesh(bedGroup, box(bW - 0.06, 0.03, bL - 0.06), sheerMat, [0, 1.97, 0], [0, 0, 0], { castShadow: false });
  addMesh(bedGroup, box(bW, 0.22, 0.03), sheerMat, [0, 1.85, bL / 2 - 0.04], [0, 0, 0], { castShadow: false });

  // Headboard with cute heart medallion
  addMesh(bedGroup, box(bW - 0.1, 0.88, 0.08), creamWood, [0, 0.68, -bL / 2 + 0.06]);
  addMesh(bedGroup, sph(0.11, 10, 8), blushPink, [0, 0.92, -bL / 2 + 0.11], [0, 0, 0], { scale: [1, 1, 0.35] });

  // Plump Mattress + Quilted Lavender/Pink Duvet + 2 Fluffy Pillows
  addMesh(bedGroup, box(bW - 0.14, 0.18, bL - 0.14), mat(0xfffaf5, { roughness: 0.9 }), [0, 0.46, 0]);
  addMesh(bedGroup, box(bW - 0.08, 0.16, bL * 0.64), softLav, [0, 0.56, 0.24]);
  addMesh(bedGroup, box(bW - 0.06, 0.17, 0.22), blushPink, [0, 0.565, -0.34]); // folded duvet cuff
  addMesh(bedGroup, box(0.56, 0.14, 0.34), mat(0xfff9f2, { roughness: 0.92 }), [-0.36, 0.62, -0.62], [0.16, 0.08, 0]);
  addMesh(bedGroup, box(0.56, 0.14, 0.34), mat(0xffeef2, { roughness: 0.92 }), [0.36, 0.62, -0.62], [0.16, -0.08, 0]);

  // Adorable White Bunny Plushie sitting on the bed!
  const bunnyGroup = new THREE.Group();
  bunnyGroup.position.set(0.02, 0.72, -0.45);
  const bunnyWhite = mat(0xfffdfa, { roughness: 0.92 });
  addMesh(bunnyGroup, sph(0.11, 12, 10), bunnyWhite, [0, 0.08, 0], [0, 0, 0], { scale: [1, 1.15, 0.95] });
  addMesh(bunnyGroup, sph(0.095, 12, 10), bunnyWhite, [0, 0.23, 0.02]);
  addMesh(bunnyGroup, sph(0.032, 8, 6), bunnyWhite, [-0.045, 0.36, 0.01], [0, 0, 0.16], { scale: [0.85, 2.2, 0.65] });
  addMesh(bunnyGroup, sph(0.032, 8, 6), bunnyWhite, [0.045, 0.36, 0.01], [0, 0, -0.16], { scale: [0.85, 2.2, 0.65] });
  addMesh(bunnyGroup, sph(0.014, 8, 6), mat(0x2b2424), [-0.035, 0.24, 0.105]);
  addMesh(bunnyGroup, sph(0.014, 8, 6), mat(0x2b2424), [0.035, 0.24, 0.105]);
  addMesh(bunnyGroup, sph(0.018, 8, 6), mat(0xff9eb0), [0, 0.215, 0.112]);
  bedGroup.add(bunnyGroup);
  const bedRestMount = new THREE.Group();
  bedRestMount.position.set(-0.34, 0.68, -0.22);
  bedGroup.add(bedRestMount);
  group.add(bedGroup);

  let bunnyHop = 0;
  let sleepyMode = false;
  let zzzAccum = 0;

  tagInteractive(registry, bedGroup, {
    id: 'bed',
    room: 'bedroom',
    icon: '🛏️',
    name: '蕾丝帷幔公主床与小兔抱枕',
    getStatus: () => (sleepyMode ? '棠棠正抱着小兔甜甜打盹 💤' : '软绵绵的小床'),
    getDesc: () => '白色的童话四柱帷幔床，床上坐着棠棠的小白兔抱枕！点一下棠棠就会上床抱着小兔休息～',
    focusPos: [2.85, 4.85, 1.7],
    focusTarget: [2.85, 3.85, -1.25],
    onClick: () => {
      bunnyHop = 1.0;
      sleepyMode = !sleepyMode;
      sound.playChime(sleepyMode ? [659.25, 587.33, 523.25] : [523.25, 659.25, 783.99], 0.09, 0.09);
      callbacks.discover('bed');
      fx.spawnEmoji(new THREE.Vector3(2.85, Y + 1.15, -1.55), sleepyMode ? '💤' : '🐰', { count: 3, speed: 0.45 });
      if (sleepyMode && callbacks.restDollOnBed) {
        callbacks.restDollOnBed(bedRestMount);
        callbacks.showSpeech('晚安啦小白兔，我抱着你做个香甜的美梦～💤');
      } else {
        callbacks.onDollReact('bedroom', '早安呀小白兔，睡得好香，起床继续玩咯！');
      }
    },
  });

  // ------------------------------------------------------------------
  // 3. Opening Double-Door Wardrobe with Hanging Miniature Dresses!
  // ------------------------------------------------------------------
  const wardGroup = new THREE.Group();
  wardGroup.position.set(0.88, Y, -1.98);
  const wW = 1.18;
  const wH = 1.88;
  const wD = 0.58;

  // Hollow wardrobe cabinet
  addMesh(wardGroup, box(wW, 0.08, wD), creamWood, [0, 0.04, 0]);
  addMesh(wardGroup, box(wW + 0.06, 0.1, wD + 0.04), creamWood, [0, wH - 0.05, 0]); // crown top
  addMesh(wardGroup, box(0.06, wH, wD), creamWood, [-wW / 2 + 0.03, wH / 2, 0]);
  addMesh(wardGroup, box(0.06, wH, wD), creamWood, [wW / 2 - 0.03, wH / 2, 0]);
  addMesh(wardGroup, box(wW, wH, 0.05), mat(0xfaefe2), [0, wH / 2, -wD / 2 + 0.025]);
  // Bottom storage shelf
  addMesh(wardGroup, box(wW - 0.12, 0.04, wD - 0.1), creamWood, [0, 0.44, -0.02]);

  // Brass clothes hanging rod + 4 cute colorful pastel dresses!
  addMesh(wardGroup, cyl(0.015, 0.015, wW - 0.14, 8), brass, [0, 1.56, -0.02], [0, 0, Math.PI / 2]);
  const dressCols = [0xff9db5, 0x8fd4f2, 0xffe07d, 0xc9a8f0];
  dressCols.forEach((col, i) => {
    const dx = -0.34 + i * 0.225;
    // Hanger hook + shoulder bar
    addMesh(wardGroup, cyl(0.008, 0.008, 0.08, 6), brass, [dx, 1.51, -0.02]);
    // Dress bodice + flared skirt cone
    addMesh(wardGroup, box(0.11, 0.18, 0.08), mat(col), [dx, 1.38, -0.02]);
    addMesh(wardGroup, new THREE.ConeGeometry(0.11, 0.42, 10), mat(col), [dx, 1.12, -0.02]);
  });
  // Folded pastel sweaters & tiny red shoes on bottom shelf!
  addMesh(wardGroup, box(0.28, 0.08, 0.24), mat(0xf6b5c4), [-0.26, 0.5, 0]);
  addMesh(wardGroup, box(0.26, 0.07, 0.22), mat(0xa8dfcc), [-0.26, 0.58, 0]);
  addMesh(wardGroup, box(0.11, 0.06, 0.18), mat(0xe65c6b), [0.22, 0.12, 0.05]);
  addMesh(wardGroup, box(0.11, 0.06, 0.18), mat(0xe65c6b), [0.36, 0.12, 0.05]);

  // Left & Right Hinged Wardrobe Doors
  const leftWardPivot = new THREE.Group();
  leftWardPivot.position.set(-wW / 2 + 0.03, wH / 2, wD / 2);
  addMesh(leftWardPivot, box(wW / 2 - 0.04, wH - 0.16, 0.05), creamWood, [(wW / 2 - 0.04) / 2, 0, 0.02]);
  addMesh(leftWardPivot, box(wW / 2 - 0.16, wH - 0.38, 0.02), mat(0xfde8ee), [(wW / 2 - 0.04) / 2, 0, 0.048]);
  addMesh(leftWardPivot, sph(0.03, 8, 6), brass, [wW / 2 - 0.11, 0, 0.07]);
  wardGroup.add(leftWardPivot);

  const rightWardPivot = new THREE.Group();
  rightWardPivot.position.set(wW / 2 - 0.03, wH / 2, wD / 2);
  addMesh(rightWardPivot, box(wW / 2 - 0.04, wH - 0.16, 0.05), creamWood, [-(wW / 2 - 0.04) / 2, 0, 0.02]);
  addMesh(rightWardPivot, box(wW / 2 - 0.16, wH - 0.38, 0.02), mat(0xfde8ee), [-(wW / 2 - 0.04) / 2, 0, 0.048]);
  addMesh(rightWardPivot, sph(0.03, 8, 6), brass, [-(wW / 2 - 0.11), 0, 0.07]);
  wardGroup.add(rightWardPivot);
  group.add(wardGroup);

  let wardrobeOpen = false;
  function setWardrobeOpen(open) {
    wardrobeOpen = open;
    sound.playDoor(open);
    if (open) {
      callbacks.discover('wardrobe');
      fx.spawnEmoji(new THREE.Vector3(0.88, Y + 1.35, -1.6), '👗', { count: 2, speed: 0.48 });
      callbacks.onDollReact('bedroom', '衣橱打开啦！里面挂着四条漂亮的小裙子，今天穿哪一条呢？');
    }
  }

  tagInteractive(registry, wardGroup, {
    id: 'wardrobe',
    room: 'bedroom',
    icon: '👗',
    name: '童话双门大衣橱',
    getStatus: () => (wardrobeOpen ? '衣橱已打开 ✨' : '已关闭'),
    getDesc: () => '奶油色双开门衣橱，点开就能看到挂得整整齐齐的粉色、天蓝、鹅黄和薰衣草小裙子！',
    focusPos: [1.15, 4.45, 0.9],
    focusTarget: [0.88, 4.1, -1.85],
    onClick: () => setWardrobeOpen(!wardrobeOpen),
    actions: [
      { label: '👗 开/关衣橱门', onClick: () => setWardrobeOpen(!wardrobeOpen) },
    ],
  });

  // ------------------------------------------------------------------
  // 4. Bedside Nightstand + Glowing Mushroom Lamp + Ringing Alarm Clock
  // ------------------------------------------------------------------
  const standGroup = new THREE.Group();
  standGroup.position.set(4.24, Y, -1.96);
  addMesh(standGroup, box(0.62, 0.58, 0.48), creamWood, [0, 0.29, 0]);
  addMesh(standGroup, box(0.5, 0.2, 0.03), mat(0xfce6ec), [0, 0.42, 0.25]);
  addMesh(standGroup, box(0.5, 0.2, 0.03), mat(0xfce6ec), [0, 0.18, 0.25]);
  addMesh(standGroup, sph(0.022, 8, 6), brass, [0, 0.42, 0.28]);
  addMesh(standGroup, sph(0.022, 8, 6), brass, [0, 0.18, 0.28]);
  group.add(standGroup);

  // Adorable Spotted Mushroom Night Lamp (`id: 'bedroom_lamp'`)
  const mushGroup = new THREE.Group();
  mushGroup.position.set(4.1, Y + 0.58, -2.02);
  const mushStemMat = new THREE.MeshStandardMaterial({ color: 0xfff5e0, emissive: 0xffd088, emissiveIntensity: 0.12, roughness: 0.5 });
  const mushCapMat = new THREE.MeshStandardMaterial({ color: 0xf48b99, emissive: 0xff8060, emissiveIntensity: 0.08, roughness: 0.48 });
  addMesh(mushGroup, cyl(0.055, 0.075, 0.19, 12), mushStemMat, [0, 0.095, 0]);
  addMesh(mushGroup, new THREE.SphereGeometry(0.165, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), mushCapMat, [0, 0.16, 0]);
  // Cute white polka spots on mushroom cap
  [[0.09, 0.25, 0.08], [-0.09, 0.24, 0.09], [0, 0.31, 0.03], [-0.05, 0.26, -0.09], [0.09, 0.24, -0.07]].forEach(([sx, sy, sz]) => {
    addMesh(mushGroup, sph(0.026, 8, 6), creamWood, [sx, sy, sz], [0, 0, 0], { castShadow: false });
  });
  const bedroomLight = new THREE.PointLight(0xffcb94, 0, 6.2, 1.6);
  bedroomLight.position.set(-0.2, 0.42, 0.35);
  mushGroup.add(bedroomLight);
  group.add(mushGroup);

  let mushOn = false;
  function setMushroomLamp(on, silent = false) {
    mushOn = on;
    mushStemMat.emissiveIntensity = on ? 1.5 : 0.08;
    mushCapMat.emissiveIntensity = on ? 0.85 : 0.04;
    bedroomLight.intensity = on ? 2.2 : 0;
    if (!silent) sound.playSwitch(on);
  }

  tagInteractive(registry, mushGroup, {
    id: 'bedroom_lamp',
    room: 'bedroom',
    icon: '🍄',
    name: '波点小蘑菇夜灯',
    getStatus: () => (mushOn ? '温柔暖粉夜光中 ✨' : '已关闭'),
    getDesc: () => '床头柜上的小蘑菇夜灯，晚上打开会散发出超级治愈的柔光！',
    focusPos: [3.95, 4.35, -0.1],
    focusTarget: [4.1, 3.95, -2.0],
    onClick: () => setMushroomLamp(!mushOn),
  });

  // Twin-Bell Mint Alarm Clock (`id: 'alarm_clock'`)
  const alarmGroup = new THREE.Group();
  alarmGroup.position.set(4.42, Y + 0.58, -1.86);
  const alarmBody = new THREE.Group();
  addMesh(alarmBody, cyl(0.085, 0.085, 0.06, 16), mat(0x88d4c0, { roughness: 0.32 }), [0, 0.1, 0], [Math.PI / 2, 0, 0]);
  addMesh(alarmBody, cyl(0.07, 0.07, 0.065, 16), mat(0xffffff), [0, 0.1, 0.004], [Math.PI / 2, 0, 0]);
  addMesh(alarmBody, box(0.01, 0.045, 0.01), mat(0x2a2626), [0, 0.115, 0.04]);
  addMesh(alarmBody, box(0.035, 0.01, 0.01), mat(0xe35f5b), [0.015, 0.1, 0.04]);
  // Twin brass bells on top + little legs
  addMesh(alarmBody, sph(0.035, 10, 8), brass, [-0.058, 0.18, 0]);
  addMesh(alarmBody, sph(0.035, 10, 8), brass, [0.058, 0.18, 0]);
  addMesh(alarmBody, cyl(0.012, 0.012, 0.035, 8), brass, [-0.04, 0.02, 0], [0, 0, 0.3]);
  addMesh(alarmBody, cyl(0.012, 0.012, 0.035, 8), brass, [0.04, 0.02, 0], [0, 0, -0.3]);
  alarmGroup.add(alarmBody);
  addHitBox(alarmGroup, 0.3, 0.32, 0.28, [0, 0.14, 0]);
  group.add(alarmGroup);

  let alarmRingTimer = 0;
  tagInteractive(registry, alarmGroup, {
    id: 'alarm_clock',
    room: 'bedroom',
    icon: '⏰',
    name: '双铃小闹钟',
    getStatus: () => (alarmRingTimer > 0 ? '叮铃铃铃！起床啦！' : '安静走时中'),
    getDesc: () => '薄荷色复古双铃小闹钟，点一下就会叮铃铃跳起来叫醒小懒虫！',
    focusPos: [4.3, 4.25, -0.2],
    focusTarget: [4.42, 3.88, -1.86],
    onClick: () => {
      alarmRingTimer = 1.25;
      sound.playAlarmRing();
      callbacks.discover('alarm_clock');
      fx.spawnEmoji(new THREE.Vector3(4.42, Y + 0.92, -1.86), '⏰', { count: 2, speed: 0.55 });
      callbacks.onDollReact('bedroom', '叮铃铃铃！太阳晒屁股啦，快起床玩吧！');
    },
  });

  // ------------------------------------------------------------------
  // 5. Cute Pastel Vanity Table, Mirror & Velvet Stool
  // ------------------------------------------------------------------
  const vanityGroup = new THREE.Group();
  vanityGroup.position.set(0.95, Y, 0.92);
  vanityGroup.rotation.y = 0.55;
  addMesh(vanityGroup, box(0.84, 0.06, 0.44), creamWood, [0, 0.68, 0]);
  addMesh(vanityGroup, box(0.76, 0.14, 0.38), mat(0xfde8ee), [0, 0.59, 0]);
  addMesh(vanityGroup, sph(0.02, 8, 6), brass, [0, 0.59, 0.21]);
  [[-0.36, -0.17], [0.36, -0.17], [-0.36, 0.17], [0.36, 0.17]].forEach(([lx, lz]) => {
    addMesh(vanityGroup, cyl(0.022, 0.016, 0.68, 8), creamWood, [lx, 0.34, lz]);
  });
  // Oval mirror frame + gleaming reflective mirror glass
  addMesh(vanityGroup, cyl(0.28, 0.28, 0.04, 20), creamWood, [0, 1.04, -0.16], [Math.PI / 2, 0, 0], { scale: [0.85, 1, 1.15] });
  addMesh(vanityGroup, cyl(0.23, 0.23, 0.045, 20), mat(0xdff4ff, { metalness: 0.72, roughness: 0.08 }), [0, 1.04, -0.155], [Math.PI / 2, 0, 0], { scale: [0.85, 1, 1.15], castShadow: false });
  // Tiny perfume bottles on vanity
  addMesh(vanityGroup, sph(0.042, 10, 8), mat(0xffa6c2, { roughness: 0.2 }), [-0.22, 0.75, 0.02]);
  addMesh(vanityGroup, cyl(0.016, 0.016, 0.035, 8), brass, [-0.22, 0.80, 0.02]);
  addMesh(vanityGroup, box(0.06, 0.08, 0.06), mat(0xa8e0f5, { roughness: 0.2 }), [0.24, 0.75, 0.02]);
  // Cushioned pink round stool
  addMesh(vanityGroup, cyl(0.18, 0.18, 0.07, 14), blushPink, [0, 0.41, 0.36]);
  [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]].forEach(([sx, sz]) => {
    addMesh(vanityGroup, cyl(0.016, 0.014, 0.39, 8), creamWood, [sx, 0.195, 0.36 + sz]);
  });
  group.add(vanityGroup);

  // ------------------------------------------------------------------
  // 6. Rotating Moon & Stars Ceiling Mobile (`id: 'star_mobile'`)!
  // ------------------------------------------------------------------
  const mobileGroup = new THREE.Group();
  mobileGroup.position.set(2.85, HOUSE.CEIL2_Y, -0.4);
  addMesh(mobileGroup, cyl(0.012, 0.012, 0.32, 6), brass, [0, -0.16, 0], [0, 0, 0], { castShadow: false });
  const mobileSpinner = new THREE.Group();
  mobileSpinner.position.set(0, -0.34, 0);
  addMesh(mobileSpinner, new THREE.TorusGeometry(0.32, 0.012, 8, 20), brass, [0, 0, 0], [Math.PI / 2, 0, 0], { castShadow: false });

  const starMats = [];
  const starCols = [0xffe478, 0xffacc5, 0x9ce2ff, 0xd4b8ff];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const sx = Math.cos(a) * 0.32;
    const sz = Math.sin(a) * 0.32;
    addMesh(mobileSpinner, cyl(0.005, 0.005, 0.28, 6), creamWood, [sx, -0.14, sz], [0, 0, 0], { castShadow: false });
    const sm = new THREE.MeshStandardMaterial({
      color: starCols[i],
      emissive: starCols[i],
      emissiveIntensity: 0.25,
      roughness: 0.4,
    });
    starMats.push(sm);
    addMesh(mobileSpinner, new THREE.OctahedronGeometry(0.072, 0), sm, [sx, -0.3, sz], [0, a, 0], { castShadow: false });
  }
  // Center golden moon pendant
  const moonMat = new THREE.MeshStandardMaterial({ color: 0xffe478, emissive: 0xffd24d, emissiveIntensity: 0.3, roughness: 0.35 });
  starMats.push(moonMat);
  addMesh(mobileSpinner, sph(0.085, 12, 10), moonMat, [0, -0.22, 0], [0, 0, 0], { scale: [0.7, 1.15, 0.45], castShadow: false });
  mobileGroup.add(mobileSpinner);
  group.add(mobileGroup);

  let mobileSpinSpeed = 0.55;
  tagInteractive(registry, mobileGroup, {
    id: 'star_mobile',
    room: 'bedroom',
    icon: '🌟',
    name: '星空月亮旋转挂饰',
    getStatus: () => '轻轻旋转发亮中 ✨',
    getDesc: () => '挂在卧室天花板上的星星月亮挂饰，夜晚还会发着温柔的微光！',
    focusPos: [2.85, 5.15, 2.0],
    focusTarget: [2.85, 5.25, -0.4],
    onClick: () => {
      mobileSpinSpeed = 6.5;
      sound.playChime([784, 987.77, 1174.66, 1567.98], 0.06, 0.08);
      fx.spawnEmoji(new THREE.Vector3(2.85, HOUSE.CEIL2_Y - 0.55, -0.4), '🌟', { count: 3, speed: 0.4 });
    },
  });

  // Subtle bedroom ceiling ambient light for all-lights toggle
  const bedCeilLight = new THREE.PointLight(0xffd7b0, 0, 6.2, 1.6);
  bedCeilLight.position.set(2.6, HOUSE.CEIL2_Y - 0.4, 0.1);
  group.add(bedCeilLight);

  function setRoomLights(on) {
    setMushroomLamp(on, true);
    bedCeilLight.intensity = on ? 1.25 : 0;
  }

  function update(dt, elapsed, nightFactor) {
    const k = Math.min(1, dt * 7);
    // Hinged wardrobe doors
    const targetL = wardrobeOpen ? -1.45 : 0;
    const targetR = wardrobeOpen ? 1.45 : 0;
    leftWardPivot.rotation.y += (targetL - leftWardPivot.rotation.y) * k;
    rightWardPivot.rotation.y += (targetR - rightWardPivot.rotation.y) * k;

    // Rotating ceiling star mobile + nighttime glow
    mobileSpinner.rotation.y += mobileSpinSpeed * dt;
    mobileSpinSpeed += (0.55 - mobileSpinSpeed) * Math.min(1, dt * 1.6);
    const starGlow = 0.25 + nightFactor * 1.15;
    starMats.forEach((m) => { m.emissiveIntensity = starGlow; });

    // Bunny hop animation + sleepy floating Zzz
    if (bunnyHop > 0) {
      bunnyHop = Math.max(0, bunnyHop - dt * 2.2);
      bunnyGroup.position.y = 0.72 + Math.abs(Math.sin(bunnyHop * Math.PI * 2)) * 0.22;
    } else {
      bunnyGroup.position.y = 0.72;
    }
    if (sleepyMode) {
      zzzAccum += dt;
      if (zzzAccum > 1.35) {
        zzzAccum = 0;
        fx.spawnEmoji(new THREE.Vector3(2.85, Y + 1.05, -1.55), '💤', { count: 1, speed: 0.35, scale: 0.32, life: 1.5 });
      }
    }

    // Ringing alarm clock jiggle!
    if (alarmRingTimer > 0) {
      alarmRingTimer = Math.max(0, alarmRingTimer - dt);
      alarmBody.rotation.z = Math.sin(elapsed * 55) * 0.24;
      alarmBody.position.y = Math.abs(Math.sin(elapsed * 32)) * 0.035;
    } else {
      alarmBody.rotation.z = 0;
      alarmBody.position.y = 0;
    }
  }

  return { group, update, setRoomLights };
}
