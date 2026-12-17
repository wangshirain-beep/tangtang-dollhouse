import * as THREE from 'three';
import { HOUSE2 } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../../src/helpers.js';
import { sound2 } from '../audio.js';

// ====================================================================
// BACKYARD THEME PLAYGROUND (Z: -10.8 .. -3.6, X: -9.0 .. +9.0)
// 8 Distinct Interactive Playground Rides — 棠棠 physically plays on EVERY SINGLE ONE!
// 1. Rainbow Big Slide       2. Bear Buddy Seesaw       3. Merry-Go-Round Carousel
// 4. Glowing Ferris Wheel    5. Safety-Net Trampoline   6. Rainbow Spinner
// 7. Growing Sandcastle Pit  8. Backyard Swing Set
// ====================================================================
export function buildBackyardPlayground(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE2.GROUND_Y;
  scene.add(group);

  const cream = mat(0xfffaf0, { roughness: 0.6 });
  const warmWood = mat(0xd49c64, { roughness: 0.65 });
  const brass = mat(0xe3bd62, { metalness: 0.62, roughness: 0.28 });

  // Soft pastel playground courtyard rubberized pad + welcome path from back steps
  addMesh(group, cyl(4.8, 4.9, 0.03, 32), mat(0xfce9d8, { roughness: 0.92 }), [0, Y + 0.015, -7.2], [0, 0, 0], { castShadow: false, scale: [1.65, 1, 0.85] });

  // ==================================================================
  // RIDE 1: 🎢 彩虹大滑梯 (`id: 'pg_slide'`, X = -6.75, Z = -5.6)
  // ==================================================================
  const slideGroup = new THREE.Group();
  slideGroup.position.set(-6.75, Y, -5.6);
  slideGroup.rotation.y = 0.45;
  // Wooden Tower + Striped Rainbow Canopy + Climbing Ladder
  const tH = 1.95;
  [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach(([px, pz]) => {
    addMesh(slideGroup, box(0.11, tH + 1.15, 0.11), warmWood, [px, (tH + 1.15) / 2, pz]);
  });
  addMesh(slideGroup, box(1.22, 0.12, 1.22), warmWood, [0, tH, 0]);
  addMesh(slideGroup, new THREE.ConeGeometry(1.08, 0.82, 4), mat(0xff859d), [0, tH + 1.48, 0], [0, Math.PI / 4, 0]);
  // Safety rails on top platform
  addMesh(slideGroup, box(1.2, 0.45, 0.07), cream, [0, tH + 0.3, -0.55]);
  addMesh(slideGroup, box(0.07, 0.45, 1.2), cream, [-0.55, tH + 0.3, 0]);
  // Climbing Ladder on back-right (+X)
  [0.24, -0.24].forEach((lz) => addMesh(slideGroup, cyl(0.028, 0.028, tH + 0.1, 8), mat(0x7ac5eb), [0.68, tH / 2, lz], [0, 0, 0.18]));
  for (let r = 0; r < 6; r++) addMesh(slideGroup, cyl(0.02, 0.02, 0.52, 8), mat(0xffe066), [0.85 - r * 0.055, 0.28 + r * 0.3, 0], [Math.PI / 2, 0, 0]);

  // Rainbow Sweeping Slide Chute extending toward +Z (toward playground center!)
  const bigSlideCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, tH + 0.08, 0.52),
    new THREE.Vector3(0, tH * 0.64, 1.38),
    new THREE.Vector3(0, 0.45, 2.32),
    new THREE.Vector3(0, 0.14, 2.95),
  ]);
  const rbCols = [0xff7b89, 0xffad66, 0xffe469, 0x86e09e, 0x76ccff, 0xc39bf5];
  for (let i = 0; i < 18; i++) {
    const u = i / 17;
    const p = bigSlideCurve.getPointAt(u);
    const p2 = bigSlideCurve.getPointAt(Math.min(1, u + 0.05));
    const ax = Math.atan2(p.y - p2.y, p2.z - p.z);
    addMesh(slideGroup, box(0.66, 0.05, 0.22), mat(rbCols[i % rbCols.length]), [p.x, p.y, p.z], [ax, 0, 0]);
    addMesh(slideGroup, box(0.06, 0.16, 0.22), cream, [p.x - 0.33, p.y + 0.08, p.z], [ax, 0, 0]);
    addMesh(slideGroup, box(0.06, 0.16, 0.22), cream, [p.x + 0.33, p.y + 0.08, p.z], [ax, 0, 0]);
  }
  const slideRider = new THREE.Group();
  slideGroup.add(slideRider);
  addHitBox(slideGroup, 1.7, 3.2, 3.8, [0, 1.5, 1.1]);
  group.add(slideGroup);

  let bigSliding = false;
  let bigSlideT = 0;

  tagInteractive(registry, slideGroup, {
    id: 'pg_slide',
    room: 'playground',
    icon: '🎢',
    name: '彩虹大滑梯',
    getStatus: () => (bigSliding ? '棠棠正嗖——地滑下彩虹滑梯！' : '等待棠棠爬上去滑滑梯'),
    getDesc: () => '高高的彩顶木屋大滑梯！点一下棠棠就会爬到顶台，然后从彩虹滑道嗖地滑下来！',
    focusPos: [-4.5, 3.2, -11.5],
    focusTarget: [-6.4, 1.2, -5.2],
    onClick: () => {
      bigSliding = true;
      bigSlideT = 0;
      sound2.playSlideWhee();
      callbacks.discover('pg_slide');
      if (callbacks.slideDollOnPath) callbacks.slideDollOnPath(slideRider);
      fx.spawnEmoji(new THREE.Vector3(-6.2, 2.3, -5.0), '🌈', { count: 4, speed: 0.65 });
      callbacks.showSpeech('呜呼——彩虹大滑梯滑下来风呼呼的，超级刺激好玩🎢');
    },
  });

  // ==================================================================
  // RIDE 2: ⚖️ 双人跷跷板 + 小熊伙伴 (`id: 'pg_seesaw'`, X = -2.35, Z = -5.55)
  // ==================================================================
  const seesawGroup = new THREE.Group();
  seesawGroup.position.set(-2.35, Y, -5.55);
  // Central A-frame fulcrum
  addMesh(seesawGroup, cyl(0.06, 0.08, 0.72, 10), mat(0x7ac5eb), [0, 0.36, -0.22], [0.25, 0, 0]);
  addMesh(seesawGroup, cyl(0.06, 0.08, 0.72, 10), mat(0x7ac5eb), [0, 0.36, 0.22], [-0.25, 0, 0]);
  addMesh(seesawGroup, cyl(0.05, 0.05, 0.56, 10), brass, [0, 0.65, 0], [Math.PI / 2, 0, 0]);

  const seesawBeam = new THREE.Group();
  seesawBeam.position.set(0, 0.68, 0);
  addMesh(seesawBeam, box(2.85, 0.1, 0.36), mat(0xff96a4), [0, 0, 0]);
  addMesh(seesawBeam, box(0.46, 0.06, 0.42), mat(0xffe066), [-1.18, 0.07, 0]);
  addMesh(seesawBeam, box(0.46, 0.06, 0.42), mat(0x93e2cf), [1.18, 0.07, 0]);
  // Grab handles
  [-0.86, 0.86].forEach((hx) => {
    addMesh(seesawBeam, cyl(0.02, 0.02, 0.28, 8), cream, [hx, 0.18, 0]);
    addMesh(seesawBeam, cyl(0.02, 0.02, 0.3, 8), cream, [hx, 0.31, 0], [Math.PI / 2, 0, 0]);
  });
  // Adorable Brown Plush Bear Buddy ("小熊波波") sitting on the Left Seat!
  const bear = new THREE.Group();
  bear.position.set(-1.18, 0.12, 0);
  const bearBrown = mat(0xb87a4b, { roughness: 0.88 });
  addMesh(bear, sph(0.18, 12, 10), bearBrown, [0, 0.18, 0]);
  addMesh(bear, sph(0.15, 12, 10), bearBrown, [0, 0.42, 0]);
  addMesh(bear, sph(0.05, 8, 6), bearBrown, [-0.04, 0.56, -0.11]);
  addMesh(bear, sph(0.05, 8, 6), bearBrown, [-0.04, 0.56, 0.11]);
  addMesh(bear, sph(0.055, 8, 6), mat(0xf5dcb8), [0.12, 0.4, 0]);
  addMesh(bear, sph(0.02, 8, 6), mat(0x281e1a), [0.16, 0.42, 0]);
  seesawBeam.add(bear);

  // Seat mount for 棠棠 on Right Seat facing 小熊波波!
  const seesawMount = new THREE.Group();
  seesawMount.position.set(1.18, 0.12, 0);
  seesawMount.rotation.y = -Math.PI / 2;
  seesawBeam.add(seesawMount);
  seesawGroup.add(seesawBeam);
  addHitBox(seesawGroup, 3.1, 1.35, 0.9, [0, 0.65, 0]);
  group.add(seesawGroup);

  let seesawActive = false;
  let seesawAmp = 0.06;
  tagInteractive(registry, seesawGroup, {
    id: 'pg_seesaw',
    room: 'playground',
    icon: '⚖️',
    name: '小熊双人跷跷板',
    getStatus: () => (seesawActive ? '棠棠和小熊波波一上一下跷高高！' : '小熊波波正等你一起玩'),
    getDesc: () => '可爱的粉绿双人跷跷板，对面坐着小熊波波！点一下棠棠就会坐上跷跷板和小熊一上一下跷高高！',
    focusPos: [-2.35, 2.35, -10.5],
    focusTarget: [-2.35, 0.78, -5.55],
    onClick: () => {
      seesawActive = true;
      seesawAmp = 0.34;
      sound2.playBoing();
      callbacks.discover('pg_seesaw');
      if (callbacks.sitDollAtMount) {
        callbacks.sitDollAtMount('seesaw', seesawMount, () => { seesawActive = false; });
      }
      fx.spawnEmoji(new THREE.Vector3(-2.35, 1.35, -5.55), '🐻', { count: 3, speed: 0.5 });
      callbacks.showSpeech('一上一下真好玩！小熊波波，我把你跷到天上去啦⚖️🐻');
    },
  });

  // ==================================================================
  // RIDE 3: 🎠 梦幻旋转木马 (`id: 'pg_carousel'`, X = +5.65, Z = -6.0)
  // ==================================================================
  const carGroup = new THREE.Group();
  carGroup.position.set(5.65, Y, -6.0);
  addMesh(carGroup, cyl(1.78, 1.88, 0.24, 24), mat(0xffa4be), [0, 0.12, 0]);
  const carSpin = new THREE.Group();
  carSpin.position.set(0, 0.24, 0);
  // Center ornate pillar + Pastel Striped Carnival Tent Roof!
  addMesh(carSpin, cyl(0.32, 0.38, 2.35, 16), cream, [0, 1.18, 0]);
  for (let s = 0; s < 12; s++) {
    const sa = (s / 12) * Math.PI * 2;
    addMesh(carSpin, new THREE.ConeGeometry(1.92, 0.96, 12, 1, true, sa, Math.PI / 6 + 0.02), mat(s % 2 === 0 ? 0x7ac5eb : 0xfff8ee, { side: THREE.DoubleSide }), [0, 2.82, 0]);
  }
  addMesh(carSpin, sph(0.14, 10, 8), brass, [0, 3.36, 0]);

  // 12 Bright Carnival Rim Bulbs around Carousel Canopy (clearly luminous at night!)
  const carBulbMats = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const bm = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe878 : 0xff9ec8 });
    carBulbMats.push(bm);
    addMesh(carSpin, sph(0.092, 8, 6), bm, [Math.cos(a) * 1.88, 2.32, Math.sin(a) * 1.88], [0, 0, 0], { castShadow: false });
  }

  // 4 Painted Wooden Carousel Ponies bobbing up and down!
  const ponies = [];
  const ponyCols = [0xffffff, 0xffc2d4, 0xb8e6ff, 0xffe699];
  let carouselMount = null;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const px = Math.cos(a) * 1.24;
    const pz = Math.sin(a) * 1.24;
    addMesh(carSpin, cyl(0.028, 0.028, 2.3, 8), brass, [px, 1.15, pz]);
    const pony = new THREE.Group();
    pony.position.set(px, 0.85, pz);
    pony.rotation.y = -a; // tangent to carousel circle!
    addMesh(pony, box(0.24, 0.24, 0.56), mat(ponyCols[i]), [0, 0, 0]);
    addMesh(pony, box(0.26, 0.06, 0.24), mat(0xf26b7a), [0, 0.14, 0]); // red saddle
    addMesh(pony, box(0.14, 0.28, 0.16), mat(ponyCols[i]), [0, 0.22, 0.24], [0.35, 0, 0]); // neck
    addMesh(pony, box(0.14, 0.14, 0.22), mat(ponyCols[i]), [0, 0.34, 0.34]); // head
    if (i === 0) {
      carouselMount = new THREE.Group();
      carouselMount.position.set(0, 0.16, 0);
      pony.add(carouselMount);
    }
    carSpin.add(pony);
    ponies.push({ obj: pony, phase: i * 1.57 });
  }
  carGroup.add(carSpin);
  const carLight = new THREE.PointLight(0xffcf78, 0, 6.2, 1.6);
  carLight.position.set(0, 2.2, 0);
  carGroup.add(carLight);
  addHitBox(carGroup, 3.8, 3.4, 3.8, [0, 1.7, 0]);
  group.add(carGroup);

  let carouselRunning = false;
  tagInteractive(registry, carGroup, {
    id: 'pg_carousel',
    room: 'playground',
    icon: '🎠',
    name: '梦幻彩顶旋转木马',
    getStatus: () => (carouselRunning ? '棠棠骑着小白马快乐旋转中 ✨' : '静候小小公主上马'),
    getDesc: () => '镶着 12 颗发光彩灯的童话旋转木马！点一下棠棠就会骑上小白马上下起伏、迎着灯光旋转！',
    focusPos: [3.2, 3.4, -12.6],
    focusTarget: [5.65, 1.55, -6.0],
    onClick: () => {
      carouselRunning = !carouselRunning;
      sound2.playChime([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.07, 0.11);
      callbacks.discover('pg_carousel');
      if (carouselRunning) {
        if (callbacks.sitDollAtMount) callbacks.sitDollAtMount('horse', carouselMount, () => { carouselRunning = false; });
        fx.spawnEmoji(new THREE.Vector3(5.65, 3.2, -6.0), '🎠', { count: 4, speed: 0.55 });
        callbacks.showSpeech('旋转木马开动啦！骑着小白马转圈圈，灯都亮得好美呀🎠✨');
      } else {
        callbacks.onDollReact('playground', '旋转木马停稳啦，去玩下一个项目吧！');
      }
    },
  });

  // ==================================================================
  // RIDE 4: 🎡 发光梦幻小摩天轮 (`id: 'pg_ferris'`, X = -6.5, Z = -9.2)
  // ==================================================================
  const ferrisGroup = new THREE.Group();
  ferrisGroup.position.set(-6.5, Y, -9.2);
  ferrisGroup.rotation.y = 0.25;
  const hubY = 2.85;
  const wheelR = 2.05;
  // Sturdy A-frame support legs
  [-0.36, 0.36].forEach((fz) => {
    addMesh(ferrisGroup, cyl(0.06, 0.08, 3.1, 10), cream, [-0.85, 1.45, fz], [0, 0, -0.28]);
    addMesh(ferrisGroup, cyl(0.06, 0.08, 3.1, 10), cream, [0.85, 1.45, fz], [0, 0, 0.28]);
  });
  addMesh(ferrisGroup, cyl(0.1, 0.1, 0.95, 12), brass, [0, hubY, 0], [Math.PI / 2, 0, 0]);

  const wheelSpin = new THREE.Group();
  wheelSpin.position.set(0, hubY, 0);
  // Twin glowing mint-and-gold rims + 6 spokes
  [-0.22, 0.22].forEach((wz) => {
    addMesh(wheelSpin, new THREE.TorusGeometry(wheelR, 0.055, 8, 30), mat(0x7ac5eb), [0, 0, wz]);
    addMesh(wheelSpin, new THREE.TorusGeometry(wheelR * 0.55, 0.035, 6, 24), brass, [0, 0, wz]);
  });
  const ferrisBulbMats = [];
  const gondolas = [];
  let ferrisMount = null;
  const gondCols = [0xff84a2, 0xffd25a, 0x86e0b8, 0x7ac5eb, 0xc39bf5, 0xffab6e];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2; // Gondola 0 starts right at the BOTTOM!
    addMesh(wheelSpin, cyl(0.024, 0.024, wheelR * 2, 6), cream, [0, 0, 0], [0, 0, a]);
    // Bright Carnival LED bulbs on BOTH front & back rims of the Ferris Wheel!
    const fbm = new THREE.MeshBasicMaterial({ color: gondCols[i] });
    ferrisBulbMats.push(fbm);
    addMesh(wheelSpin, sph(0.098, 8, 6), fbm, [Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0.28], [0, 0, 0], { castShadow: false });
    addMesh(wheelSpin, sph(0.098, 8, 6), fbm, [Math.cos(a) * wheelR, Math.sin(a) * wheelR, -0.28], [0, 0, 0], { castShadow: false });

    // Self-Leveling Swinging Gondola Basket!
    const gPivot = new THREE.Group();
    gPivot.position.set(Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0);
    addMesh(gPivot, cyl(0.02, 0.02, 0.24, 6), brass, [0, -0.12, 0]);
    addMesh(gPivot, box(0.56, 0.32, 0.48), mat(gondCols[i]), [0, -0.46, 0]);
    addMesh(gPivot, box(0.6, 0.06, 0.52), cream, [0, -0.02, 0]);
    if (i === 0) {
      ferrisMount = new THREE.Group();
      ferrisMount.position.set(0, -0.32, 0);
      ferrisMount.rotation.y = Math.PI;
      gPivot.add(ferrisMount);
    }
    wheelSpin.add(gPivot);
    gondolas.push(gPivot);
  }
  ferrisGroup.add(wheelSpin);
  const ferrisLight = new THREE.PointLight(0xffb8d0, 0, 7.5, 1.5);
  ferrisLight.position.set(0, hubY, 0.6);
  ferrisGroup.add(ferrisLight);
  addHitBox(ferrisGroup, 4.4, 5.2, 1.4, [0, 2.6, 0]);
  group.add(ferrisGroup);

  let ferrisRunning = false;
  tagInteractive(registry, ferrisGroup, {
    id: 'pg_ferris',
    room: 'playground',
    icon: '🎡',
    name: '发光梦幻小摩天轮',
    getStatus: () => (ferrisRunning ? '棠棠正坐彩虹轿厢升上天空 🎡' : '6 座彩色轿厢缓缓待命'),
    getDesc: () => '后院最梦幻的发光大摩天轮！点一下棠棠就会坐进粉色轿厢，缓缓升到最高处俯瞰整座三层娃娃屋！',
    focusPos: [-4.8, 4.2, -16.8],
    focusTarget: [-6.5, 2.75, -9.2],
    onClick: () => {
      ferrisRunning = !ferrisRunning;
      sound2.playChime([523.25, 659.25, 783.99, 1046.5], 0.09, 0.11);
      callbacks.discover('pg_ferris');
      if (ferrisRunning) {
        if (callbacks.sitDollAtMount) callbacks.sitDollAtMount('ferris', ferrisMount, () => { ferrisRunning = false; });
        fx.spawnEmoji(new THREE.Vector3(-6.5, 4.8, -9.2), '🎡', { count: 4, speed: 0.5 });
        callbacks.showSpeech('哇！！坐上彩虹摩天轮越升越高，整座三层娃娃屋和花园都看清啦🎡✨');
      } else {
        callbacks.onDollReact('playground', '摩天轮转完一圈安全落地啦！');
      }
    },
  });

  // ==================================================================
  // RIDE 5: 🤸 安全网弹跳蹦蹦床 (`id: 'pg_trampoline'`, X = +1.35, Z = -5.8)
  // ==================================================================
  const trampGroup = new THREE.Group();
  trampGroup.position.set(1.35, Y, -5.8);
  const trR = 1.15;
  addMesh(trampGroup, new THREE.TorusGeometry(trR, 0.13, 10, 24), mat(0x5eb8eb), [0, 0.44, 0], [Math.PI / 2, 0, 0]);
  const bounceMat = addMesh(trampGroup, cyl(trR - 0.1, trR - 0.1, 0.05, 22), mat(0x3a4354, { roughness: 0.9 }), [0, 0.44, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addMesh(trampGroup, cyl(0.032, 0.032, 1.75, 8), mat(0x5eb8eb), [Math.cos(a) * (trR + 0.05), 0.88, Math.sin(a) * (trR + 0.05)]);
  }
  addMesh(trampGroup, cyl(trR + 0.04, trR + 0.04, 1.25, 22, 1, true), new THREE.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.25, side: THREE.DoubleSide }), [0, 1.12, 0], [0, 0, 0], { castShadow: false });
  const trampMount = new THREE.Group();
  trampMount.position.set(0, 0.48, 0);
  trampGroup.add(trampMount);
  addHitBox(trampGroup, 2.5, 1.85, 2.5, [0, 0.9, 0]);
  group.add(trampGroup);

  let trampActive = false;
  let boingAccum = 0;
  tagInteractive(registry, trampGroup, {
    id: 'pg_trampoline',
    room: 'playground',
    icon: '🤸',
    name: '安全网弹跳蹦蹦床',
    getStatus: () => (trampActive ? '棠棠正在高高弹跳翻跟头 🤸' : '弹性十足的蹦蹦床'),
    getDesc: () => '带天蓝色保护网的大蹦蹦床！点一下棠棠就会跳进去“嘣——嘣——”地蹦得老高！',
    focusPos: [1.35, 2.8, -11.2],
    focusTarget: [1.35, 1.1, -5.8],
    onClick: () => {
      trampActive = !trampActive;
      sound2.playBoing();
      callbacks.discover('pg_trampoline');
      if (trampActive) {
        if (callbacks.putDollOnTrampoline) callbacks.putDollOnTrampoline(trampMount, () => { trampActive = false; });
        fx.spawnEmoji(new THREE.Vector3(1.35, 1.9, -5.8), '⭐', { count: 4, speed: 0.65 });
        callbacks.showSpeech('嘣——嘣——！我在蹦蹦床上跳得比屋檐还要高啦🤸✨');
      } else {
        callbacks.onDollReact('playground', '蹦得好过瘾呀！');
      }
    },
  });

  // ==================================================================
  // RIDE 6: 🌀 彩虹旋转转盘 (`id: 'pg_spinner'`, X = +5.75, Z = -9.45)
  // ==================================================================
  const spinGroup = new THREE.Group();
  spinGroup.position.set(5.75, Y, -9.45);
  addMesh(spinGroup, cyl(0.28, 0.34, 0.14, 14), brass, [0, 0.07, 0]);
  const spinDeck = new THREE.Group();
  spinDeck.position.set(0, 0.16, 0);
  addMesh(spinDeck, cyl(1.02, 1.02, 0.09, 22), mat(0xffe066), [0, 0, 0]);
  addMesh(spinDeck, cyl(0.055, 0.055, 0.72, 10), mat(0xff84a2), [0, 0.38, 0]);
  addMesh(spinDeck, new THREE.TorusGeometry(0.32, 0.036, 8, 18), mat(0xff84a2), [0, 0.74, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    addMesh(spinDeck, new THREE.TorusGeometry(0.42, 0.025, 8, 14, Math.PI), mat(0x7ac5eb), [Math.cos(a) * 0.62, 0.04, Math.sin(a) * 0.62], [0, -a + Math.PI / 2, 0]);
  }
  const spinnerMount = new THREE.Group();
  spinnerMount.position.set(0.56, 0.08, 0);
  spinnerMount.rotation.y = -Math.PI / 2;
  spinDeck.add(spinnerMount);
  spinGroup.add(spinDeck);
  addHitBox(spinGroup, 2.2, 1.1, 2.2, [0, 0.52, 0]);
  group.add(spinGroup);

  let spinnerVel = 0.2;
  tagInteractive(registry, spinGroup, {
    id: 'pg_spinner',
    room: 'playground',
    icon: '🌀',
    name: '彩虹旋转转盘',
    getStatus: () => (spinnerVel > 1.5 ? '棠棠抓稳方向盘飞快转圈圈 🌀' : '慢慢滑行中'),
    getDesc: () => '游乐场超受欢迎的柠檬黄旋转转盘！点一下棠棠就会坐上来握紧中间转盘飞速转圈圈！',
    focusPos: [4.8, 2.5, -14.2],
    focusTarget: [5.75, 0.55, -9.45],
    onClick: () => {
      spinnerVel = 7.2;
      sound2.playChime([523.25, 659.25, 783.99, 1046.5], 0.05, 0.1);
      callbacks.discover('pg_trampoline');
      if (callbacks.sitDollAtMount) callbacks.sitDollAtMount('spinner', spinnerMount);
      fx.spawnEmoji(new THREE.Vector3(5.75, 1.35, -9.45), '🌀', { count: 3, speed: 0.55 });
      callbacks.showSpeech('抓稳啦——彩虹转盘转得好快好开心，哈哈哈🌀');
    },
  });

  // ==================================================================
  // RIDE 7: 🏖️ 会长高的城堡沙坑 (`id: 'pg_sandbox'`, X = -2.15, Z = -9.35)
  // ==================================================================
  const sandGroup = new THREE.Group();
  sandGroup.position.set(-2.15, Y, -9.35);
  addMesh(sandGroup, box(2.45, 0.28, 2.15), warmWood, [0, 0.14, 0]);
  addMesh(sandGroup, box(2.18, 0.22, 1.88), mat(0xf6d998, { roughness: 0.95 }), [0, 0.18, 0], [0, 0, 0], { castShadow: false });
  // Cute red bucket & blue shovel
  addMesh(sandGroup, cyl(0.14, 0.11, 0.22, 12), mat(0xf26b7a), [0.72, 0.36, 0.46]);
  addMesh(sandGroup, cyl(0.018, 0.018, 0.36, 6), mat(0x5eb8eb), [0.55, 0.38, 0.62], [0.5, 0, -0.4]);

  // Growing 3-Tier Golden Sandcastle with Little Flags!
  const castle = new THREE.Group();
  castle.position.set(-0.22, 0.28, -0.1);
  const sandMat = mat(0xebc678, { roughness: 0.95 });
  const tier1 = new THREE.Group();
  addMesh(tier1, box(0.76, 0.26, 0.76), sandMat, [0, 0.13, 0]);
  [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]].forEach(([tx, tz]) => {
    addMesh(tier1, cyl(0.11, 0.12, 0.38, 10), sandMat, [tx, 0.19, tz]);
  });
  const tier2 = new THREE.Group();
  addMesh(tier2, box(0.46, 0.3, 0.46), sandMat, [0, 0.4, 0]);
  tier2.visible = false;
  const tier3 = new THREE.Group();
  addMesh(tier3, cyl(0.16, 0.18, 0.34, 12), sandMat, [0, 0.68, 0]);
  addMesh(tier3, new THREE.ConeGeometry(0.18, 0.24, 12), mat(0xff84a2), [0, 0.94, 0]);
  addMesh(tier3, cyl(0.01, 0.01, 0.24, 6), cream, [0, 1.12, 0]);
  addMesh(tier3, box(0.14, 0.09, 0.012), mat(0x7ac5eb), [0.07, 1.18, 0]);
  tier3.visible = false;
  castle.add(tier1, tier2, tier3);
  sandGroup.add(castle);

  const sandboxMount = new THREE.Group();
  sandboxMount.position.set(0.56, 0.3, -0.15);
  sandboxMount.rotation.y = -Math.PI / 2;
  sandGroup.add(sandboxMount);
  addHitBox(sandGroup, 2.4, 0.62, 2.05, [0, 0.32, 0]);
  group.add(sandGroup);

  let castleLevel = 1; // 1 -> 2 -> 3
  tagInteractive(registry, sandGroup, {
    id: 'pg_sandbox',
    room: 'playground',
    icon: '🏖️',
    name: '魔法城堡沙坑',
    getStatus: () => `沙堡等级：${castleLevel} / 3 层 🏰`,
    getDesc: () => '装满金黄细沙的大沙坑！点一下棠棠就会坐进沙坑拿起小桶堆沙堡，每点一次沙堡就长高一层！',
    focusPos: [-2.15, 2.5, -14.2],
    focusTarget: [-2.15, 0.55, -9.35],
    onClick: () => {
      castleLevel = (castleLevel % 3) + 1;
      tier2.visible = castleLevel >= 2;
      tier3.visible = castleLevel >= 3;
      sound2.playChime([523.25, 659.25, 783.99], 0.07, 0.1);
      callbacks.discover('pg_trampoline');
      if (callbacks.sitDollAtMount) callbacks.sitDollAtMount('sandbox', sandboxMount);
      fx.spawnEmoji(new THREE.Vector3(-2.35, 1.1, -9.35), '🏰', { count: 3, speed: 0.55 });
      callbacks.showSpeech(castleLevel === 3 ? '耶！我堆出插着小旗子的三层超级大沙堡啦🏰✨' : `沙堡堆到第 ${castleLevel} 层啦，再点一下继续加高！`);
    },
  });

  // ==================================================================
  // RIDE 8: 🌸 后院彩带双人秋千架 (`id: 'pg_swing'`, X = +1.95, Z = -9.35)
  // ==================================================================
  const swFrame = new THREE.Group();
  swFrame.position.set(1.95, Y, -9.35);
  const swPink = mat(0xf696a8, { roughness: 0.45 });
  // A-frame legs & top bar
  [-1.25, 1.25].forEach((sx) => {
    addMesh(swFrame, cyl(0.05, 0.06, 2.7, 10), swPink, [sx, 1.28, -0.58], [0.42, 0, 0]);
    addMesh(swFrame, cyl(0.05, 0.06, 2.7, 10), swPink, [sx, 1.28, 0.58], [-0.42, 0, 0]);
  });
  addMesh(swFrame, cyl(0.06, 0.06, 2.72, 10), mat(0x7ac5eb), [0, 2.5, 0], [0, 0, Math.PI / 2]);

  // Hero Swing Seat Pivot (Left) for 棠棠!
  const pgSwingPivot = new THREE.Group();
  pgSwingPivot.position.set(-0.46, 2.5, 0);
  addMesh(pgSwingPivot, cyl(0.014, 0.014, 1.9, 6), cream, [-0.28, -0.95, 0]);
  addMesh(pgSwingPivot, cyl(0.014, 0.014, 1.9, 6), cream, [0.28, -0.95, 0]);
  addMesh(pgSwingPivot, box(0.66, 0.06, 0.3), mat(0xffe066), [0, -1.9, 0]);
  const pgSwingMount = new THREE.Group();
  pgSwingMount.position.set(0, -1.85, 0);
  pgSwingMount.rotation.y = Math.PI; // face backward out into playground!
  pgSwingPivot.add(pgSwingMount);
  swFrame.add(pgSwingPivot);

  // Second Companion Swing (Right) with a little plush bunny swinging alongside!
  const sideSwingPivot = new THREE.Group();
  sideSwingPivot.position.set(0.56, 2.5, 0);
  addMesh(sideSwingPivot, cyl(0.014, 0.014, 1.9, 6), cream, [-0.24, -0.95, 0]);
  addMesh(sideSwingPivot, cyl(0.014, 0.014, 1.9, 6), cream, [0.24, -0.95, 0]);
  addMesh(sideSwingPivot, box(0.58, 0.06, 0.28), mat(0x93e2cf), [0, -1.9, 0]);
  addMesh(sideSwingPivot, sph(0.14, 10, 8), mat(0xffffff), [0, -1.72, 0]);
  addMesh(sideSwingPivot, sph(0.04, 8, 6), mat(0xffffff), [-0.05, -1.55, 0], [0, 0, 0.2], { scale: [0.8, 2.1, 0.7] });
  addMesh(sideSwingPivot, sph(0.04, 8, 6), mat(0xffffff), [0.05, -1.55, 0], [0, 0, -0.2], { scale: [0.8, 2.1, 0.7] });
  swFrame.add(sideSwingPivot);

  addHitBox(swFrame, 2.8, 2.7, 1.6, [0, 1.35, 0]);
  group.add(swFrame);

  let pgSwingOn = false;
  let pgSwingAmp = 0.08;
  tagInteractive(registry, swFrame, {
    id: 'pg_swing',
    room: 'playground',
    icon: '🌸',
    name: '后院双人秋千架',
    getStatus: () => (pgSwingOn ? '棠棠正和小白兔一起荡高高 🌸' : '双人秋千微微轻晃'),
    getDesc: () => '游乐场的粉色双人秋千架，旁边坐着小白兔陪你！点一下棠棠就坐上去一起迎风荡高高！',
    focusPos: [1.95, 2.6, -14.5],
    focusTarget: [1.95, 1.35, -9.35],
    onClick: () => {
      pgSwingAmp = 0.65;
      sound2.playChime([523.25, 659.25, 783.99], 0.07, 0.1);
      callbacks.discover('pg_trampoline');
      if (!pgSwingOn) {
        pgSwingOn = true;
        if (callbacks.sitDollOnPgSwing) callbacks.sitDollOnPgSwing(pgSwingMount, () => { pgSwingOn = false; });
        callbacks.showSpeech('和小白兔并排荡秋千啦，看谁荡得更高呀🌸');
      } else {
        callbacks.showSpeech('再推高一点——呜呼！');
      }
    },
  });

  // Two Glowing Backyard Park Streetlamps so the Playground sparkles at Night!
  const pgBulbMats = [];
  const pgLights = [];
  [[-3.9, -4.1], [3.9, -4.1]].forEach(([lx, lz]) => {
    const p = new THREE.Group();
    p.position.set(lx, Y, lz);
    const iron = mat(0x3a4a5e, { metalness: 0.45, roughness: 0.45 });
    addMesh(p, cyl(0.04, 0.055, 2.1, 8), iron, [0, 1.05, 0]);
    const bm = new THREE.MeshStandardMaterial({ color: 0xfff8d6, emissive: 0xffcc5c, emissiveIntensity: 0.22 });
    pgBulbMats.push(bm);
    addMesh(p, cyl(0.14, 0.1, 0.28, 6), bm, [0, 2.2, 0], [0, 0, 0], { castShadow: false });
    addMesh(p, new THREE.ConeGeometry(0.22, 0.16, 6), iron, [0, 2.4, 0]);
    const pl = new THREE.PointLight(0xffcf7a, 0, 8.5, 1.5);
    pl.position.set(0, 2.25, 0);
    p.add(pl);
    pgLights.push(pl);
    group.add(p);
  });

  return {
    group,
    update(dt, elapsed, nightFactor) {
      // 1. Rainbow Big Slide animation
      if (bigSliding) {
        bigSlideT = Math.min(1, bigSlideT + dt * 0.72);
        const p = bigSlideCurve.getPointAt(bigSlideT);
        slideRider.position.set(p.x, p.y + 0.08, p.z);
        if (bigSlideT >= 1) {
          bigSliding = false;
          callbacks.onDollReact('playground', '落地稳稳哒！再滑一次还是去坐摩天轮？');
          callbacks.refreshInspectCard('pg_slide');
        }
      }

      // 2. Seesaw rocking physics
      seesawBeam.rotation.z = Math.sin(elapsed * 2.8) * seesawAmp;
      seesawAmp = Math.max(seesawActive ? 0.24 : 0.05, seesawAmp * Math.pow(0.84, dt));

      // 3. Merry-Go-Round Carousel spin + bobbing ponies + glowing carnival bulbs!
      if (carouselRunning) {
        carSpin.rotation.y += dt * 0.95;
        ponies.forEach((p) => { p.obj.position.y = 0.85 + Math.sin(elapsed * 3.8 + p.phase) * 0.16; });
      }
      carLight.intensity = (carouselRunning ? 1.8 : 0) + nightFactor * 2.8;

      // 4. Ferris Wheel smooth rotation + upright counter-rotating gondolas + night jewel lights!
      const fSpd = ferrisRunning ? 0.52 : 0.1;
      wheelSpin.rotation.z += fSpd * dt;
      gondolas.forEach((gp) => { gp.rotation.z = -wheelSpin.rotation.z; });
      ferrisLight.intensity = (ferrisRunning ? 1.5 : 0) + nightFactor * 2.8;

      // 5. Trampoline bouncy mat + periodic Boing!
      if (trampActive) {
        bounceMat.position.y = 0.44 - Math.max(0, -Math.sin(elapsed * 6.5)) * 0.08;
        boingAccum += dt;
        if (boingAccum > 0.96) {
          boingAccum = 0;
          sound2.playBoing();
        }
      } else {
        bounceMat.position.y = 0.44;
      }

      // 6. Rainbow Spinner rotation
      spinDeck.rotation.y += spinnerVel * dt;
      spinnerVel += (0.18 - spinnerVel) * Math.min(1, dt * 0.7);

      // 8. Backyard Swing pendulum
      pgSwingPivot.rotation.x = Math.sin(elapsed * 2.65) * pgSwingAmp;
      sideSwingPivot.rotation.x = Math.sin(elapsed * 2.65 + 1.1) * Math.max(0.14, pgSwingAmp * 0.7);
      pgSwingAmp = Math.max(pgSwingOn ? 0.38 : 0.08, pgSwingAmp * Math.pow(0.84, dt));

      // Backyard lamp posts at night!
      pgBulbMats.forEach((bm) => { bm.emissiveIntensity = 0.22 + nightFactor * 2.5; });
      pgLights.forEach((pl) => { pl.intensity = nightFactor * 3.4; });
    },
  };
}
