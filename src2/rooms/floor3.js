import * as THREE from 'three';
import { HOUSE2 } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../../src/helpers.js';
import { sound2 } from '../audio.js';

export function buildFloor3Rooms(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE2.FLOOR3_Y;
  scene.add(group);

  const cream = mat(0xfffaf2, { roughness: 0.55 });
  const brass = mat(0xe3bd62, { metalness: 0.68, roughness: 0.25 });
  const lavPastel = mat(0xc8b5f5, { roughness: 0.72 });
  const pinkPastel = mat(0xf7acc2, { roughness: 0.72 });
  const skyPastel = mat(0x8fd2f7, { roughness: 0.65 });

  // ==================================================================
  // 3F LEFT: 🚀 星空天文树屋阁 (Telescope, Orbiting Solar System, Fairy-Light Teepee)
  // ==================================================================

  // 1. Brass Astronomical Telescope (`id: 'telescope'`) aimed right out the 3F Left Sky Window!
  const teleGroup = new THREE.Group();
  teleGroup.position.set(-4.35, Y, 0.38);
  teleGroup.rotation.y = Math.PI / 2; // points out left side window (-X)!
  // Tripod wooden legs
  [[0, 0.28], [-0.24, -0.18], [0.24, -0.18]].forEach(([tx, tz]) => {
    addMesh(teleGroup, cyl(0.022, 0.018, 0.96, 8), mat(0x9b6b42), [tx * 0.55, 0.45, tz * 0.55], [tz * 0.75, 0, -tx * 0.75]);
  });
  const teleTube = new THREE.Group();
  teleTube.position.set(0, 0.92, 0);
  addMesh(teleTube, cyl(0.075, 0.042, 0.88, 14), brass, [0, 0.08, -0.05], [Math.PI / 2 - 0.38, 0, 0]);
  addMesh(teleTube, cyl(0.085, 0.085, 0.08, 14), mat(0x5288c9), [0, 0.24, -0.44], [Math.PI / 2 - 0.38, 0, 0]); // lens hood
  teleGroup.add(teleTube);
  const telescopeMount = new THREE.Group();
  telescopeMount.position.set(0, 0, 0.56);
  telescopeMount.rotation.y = Math.PI; // face into eyepiece!
  teleGroup.add(telescopeMount);
  addHitBox(teleGroup, 0.9, 1.35, 1.15, [0, 0.68, 0]);
  group.add(teleGroup);

  let teleActive = false;
  let teleStarAccum = 0;
  tagInteractive(registry, teleGroup, {
    id: 'telescope',
    room: 'f3_left',
    icon: '🔭',
    name: '黄铜天文望远镜',
    getStatus: () => (teleActive ? '棠棠正在观测星座与流星 ✨' : '瞄准蓝天与银河'),
    getDesc: () => '正对三楼左侧观景窗的黄铜望远镜！点一下棠棠就会凑到目镜前看星星，还能召唤流星雨！',
    focusPos: [-3.1, 7.25, 2.85],
    focusTarget: [-4.35, 6.65, 0.38],
    onClick: () => {
      teleActive = !teleActive;
      sound2.playChime([783.99, 987.77, 1174.66, 1567.98], 0.07, 0.1);
      callbacks.discover('telescope');
      if (teleActive) {
        if (callbacks.standDollAtMount) callbacks.standDollAtMount('telescope', telescopeMount);
        fx.spawnEmoji(new THREE.Vector3(-4.85, Y + 1.35, 0.38), '🌠', { count: 4, spread: 0.6, speed: 0.55 });
        callbacks.showSpeech('哇！我从望远镜里看到土星环和闪亮的小流星啦🔭🌠');
      } else {
        callbacks.onDollReact('f3_left', '宇宙真神奇呀！');
      }
    },
  });

  // 2. Orbiting Solar System Orrery hanging from 3F Left Ceiling (`id: 'planets'`)
  const solarGroup = new THREE.Group();
  solarGroup.position.set(-3.05, HOUSE2.CEIL3_Y, -0.35);
  addMesh(solarGroup, cyl(0.012, 0.012, 0.36, 6), brass, [0, -0.18, 0], [0, 0, 0], { castShadow: false });
  const solarSpinner = new THREE.Group();
  solarSpinner.position.set(0, -0.42, 0);
  // Glowing Golden Sun
  const sunMat = new THREE.MeshStandardMaterial({ color: 0xffe469, emissive: 0xffb833, emissiveIntensity: 0.9 });
  addMesh(solarSpinner, sph(0.15, 14, 12), sunMat, [0, 0, 0], [0, 0, 0], { castShadow: false });
  // Orbit rings + Blue Earth, Red Mars, Ringed Saturn!
  const planetSpecs = [
    { r: 0.38, size: 0.07, col: 0x4caef0, ring: false, y: -0.05 },
    { r: 0.62, size: 0.06, col: 0xf0785a, ring: false, y: 0.04 },
    { r: 0.88, size: 0.095, col: 0xf6cf7c, ring: true, y: -0.08 },
  ];
  const planetPivots = [];
  planetSpecs.forEach((p, idx) => {
    addMesh(solarSpinner, new THREE.TorusGeometry(p.r, 0.008, 6, 28), brass, [0, 0, 0], [Math.PI / 2, 0, 0], { castShadow: false });
    const pp = new THREE.Group();
    pp.rotation.y = idx * 2.1;
    const pm = new THREE.MeshStandardMaterial({ color: p.col, emissive: p.col, emissiveIntensity: 0.35 });
    addMesh(pp, sph(p.size, 12, 10), pm, [p.r, p.y, 0], [0, 0, 0], { castShadow: false });
    if (p.ring) {
      addMesh(pp, new THREE.TorusGeometry(p.size * 1.65, 0.018, 6, 20), mat(0xffe6a8), [p.r, p.y, 0], [1.25, 0.2, 0], { castShadow: false });
    }
    solarSpinner.add(pp);
    planetPivots.push({ piv: pp, spd: 0.85 - idx * 0.22 });
  });
  solarGroup.add(solarSpinner);
  addHitBox(solarGroup, 1.8, 0.72, 1.8, [0, -0.4, 0]);
  group.add(solarGroup);

  let solarBoost = 1.0;
  tagInteractive(registry, solarGroup, {
    id: 'planets',
    room: 'f3_left',
    icon: '🪐',
    name: '旋转太阳系星球吊饰',
    getStatus: () => (solarBoost > 2 ? '星球高速公转发光中 🪐' : '地球与土星优雅旋转中'),
    getDesc: () => '挂在三楼星空阁天花板上的发光太阳系模型，点一下让地球、火星和土星飞快旋转！',
    focusPos: [-3.05, 7.65, 2.35],
    focusTarget: [-3.05, 7.85, -0.35],
    onClick: () => {
      solarBoost = 7.5;
      sound2.playChime([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.06, 0.09);
      callbacks.discover('planets');
      fx.spawnEmoji(new THREE.Vector3(-3.05, HOUSE2.CEIL3_Y - 0.5, -0.35), '🪐', { count: 3, speed: 0.45 });
    },
  });

  // 3. Fairy-Light Reading Teepee Tent (`id: 'teepee'`) at X = -1.95, Z = -1.25
  const teepeeGroup = new THREE.Group();
  teepeeGroup.position.set(-1.95, Y, -1.25);
  // 5 Wooden tent poles & pastel striped canvas cone with open front flap
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    addMesh(teepeeGroup, cyl(0.022, 0.026, 1.82, 8), mat(0xd8b282), [Math.cos(a) * 0.34, 0.86, Math.sin(a) * 0.34], [Math.sin(a) * 0.36, 0, -Math.cos(a) * 0.36]);
  }
  addMesh(
    teepeeGroup,
    new THREE.ConeGeometry(0.76, 1.56, 10, 1, true, 0.52, Math.PI * 1.66),
    mat(0xfff5ec, { roughness: 0.9, side: THREE.DoubleSide }),
    [0, 0.78, 0]
  );
  // Soft round floor mattress & pillows inside tent
  addMesh(teepeeGroup, cyl(0.68, 0.7, 0.08, 18), lavPastel, [0, 0.04, 0]);
  addMesh(teepeeGroup, sph(0.14, 10, 8), pinkPastel, [-0.24, 0.16, -0.22]);
  const tentLight = new THREE.PointLight(0xffd480, 0, 3.6, 1.7);
  tentLight.position.set(0, 0.95, 0.15);
  teepeeGroup.add(tentLight);
  const teepeeBulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3b8, emissive: 0xffcf5c, emissiveIntensity: 0.25 });
  for (let i = 0; i < 6; i++) {
    const a = -0.9 + (i / 5) * 1.8;
    addMesh(teepeeGroup, sph(0.036, 8, 6), teepeeBulbMat, [Math.sin(a) * 0.45, 0.95 + Math.cos(a) * 0.12, Math.cos(a) * 0.42], [0, 0, 0], { castShadow: false });
  }
  const teepeeMount = new THREE.Group();
  teepeeMount.position.set(0.05, 0.12, 0.08);
  teepeeGroup.add(teepeeMount);
  addHitBox(teepeeGroup, 1.45, 1.65, 1.45, [0, 0.8, 0]);
  group.add(teepeeGroup);

  let teepeeLit = false;
  tagInteractive(registry, teepeeGroup, {
    id: 'teepee',
    room: 'f3_left',
    icon: '⛺',
    name: '星星灯阅读小帐篷',
    getStatus: () => (teepeeLit ? '棠棠正躲在暖灯帐篷看绘本 📖' : '软乎乎的秘密基地'),
    getDesc: () => '挂满暖黄星星灯的秘密阅读小帐篷，点一下点亮帐篷灯，棠棠就钻进去看童话绘本啦！',
    focusPos: [-1.85, 7.05, 1.55],
    focusTarget: [-1.95, 6.45, -1.25],
    onClick: () => {
      teepeeLit = !teepeeLit;
      tentLight.intensity = teepeeLit ? 1.85 : 0;
      teepeeBulbMat.emissiveIntensity = teepeeLit ? 2.2 : 0.25;
      sound2.playSwitch(teepeeLit);
      callbacks.discover('teepee');
      if (teepeeLit) {
        if (callbacks.sitDollAtMount) callbacks.sitDollAtMount('teepee', teepeeMount);
        fx.spawnEmoji(new THREE.Vector3(-1.95, Y + 1.45, -1.05), '📖', { count: 3, speed: 0.45 });
        callbacks.showSpeech('钻进暖呼呼的星星灯小帐篷看绘本，这是我的秘密基地⛺✨');
      } else {
        callbacks.onDollReact('f3_left', '故事书看完啦，出来透透气～');
      }
    },
  });

  // ==================================================================
  // 3F RIGHT: 🌈 彩虹滑梯阁楼房 (Loft Bunk Bed + Indoor Slide, Hanging Egg Chair, Star Projector)
  // ==================================================================

  // 4. Double-Decker Rainbow Loft Bed with MINI INDOOR BED SLIDE (`id: 'loft_bed'`)!
  const loftGroup = new THREE.Group();
  loftGroup.position.set(3.45, Y, -1.05);
  const lbW = 1.86, lbL = 1.24, lbH = 1.18;
  // 4 Sturdy Cream Bunk Posts + Elevated Deck + Play Nook Underneath
  [[-lbW / 2 + 0.06, -lbL / 2 + 0.06], [lbW / 2 - 0.06, -lbL / 2 + 0.06], [-lbW / 2 + 0.06, lbL / 2 - 0.06], [lbW / 2 - 0.06, lbL / 2 - 0.06]].forEach(([px, pz]) => {
    addMesh(loftGroup, box(0.09, 1.85, 0.09), cream, [px, 0.925, pz]);
  });
  addMesh(loftGroup, box(lbW, 0.1, lbL), cream, [0, lbH, 0]);
  // Safety rails on top bunk (leaving opening for indoor slide on front-left!)
  addMesh(loftGroup, box(lbW, 0.34, 0.06), cream, [0, lbH + 0.22, -lbL / 2 + 0.05]);
  addMesh(loftGroup, box(0.95, 0.32, 0.06), cream, [0.42, lbH + 0.2, lbL / 2 - 0.05]);
  // Cute Rainbow Arch Headboard!
  [0xff8498, 0xffd25a, 0x8be2b4, 0x84ccfa].forEach((rc, i) => {
    addMesh(loftGroup, new THREE.TorusGeometry(0.56 - i * 0.07, 0.036, 8, 20, Math.PI), mat(rc), [0, lbH + 0.36, -lbL / 2 + 0.06]);
  });
  // Fluffy Pastel Mattress, Quilted Blanket & Cloud Pillow on top bunk!
  addMesh(loftGroup, box(lbW - 0.18, 0.14, lbL - 0.16), mat(0xfffdf9), [0, lbH + 0.12, 0]);
  addMesh(loftGroup, box(1.06, 0.16, lbL - 0.14), pinkPastel, [0.28, lbH + 0.15, 0.02]);
  addMesh(loftGroup, sph(0.18, 12, 10), mat(0xffffff), [-0.55, lbH + 0.22, -0.15], [0, 0, 0], { scale: [1.1, 0.65, 1.4] });
  // Wooden Climbing Ladder on right front
  [0.58, 0.82].forEach((lx) => addMesh(loftGroup, cyl(0.022, 0.022, lbH + 0.1, 8), mat(0xdfba8c), [lx, lbH / 2, lbL / 2 + 0.06]));
  for (let r = 0; r < 4; r++) addMesh(loftGroup, cyl(0.016, 0.016, 0.24, 8), mat(0xdfba8c), [0.7, 0.24 + r * 0.28, lbL / 2 + 0.06], [0, 0, Math.PI / 2]);

  // Curved Pastel Mint INDOOR BED SLIDE swooping from top bunk to front floor!
  const bedSlideCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.45, lbH + 0.1, lbL / 2),
    new THREE.Vector3(-0.45, lbH * 0.62, lbL / 2 + 0.62),
    new THREE.Vector3(-0.45, 0.24, lbL / 2 + 1.25),
    new THREE.Vector3(-0.45, 0.06, lbL / 2 + 1.52),
  ]);
  const slideChute = new THREE.Group();
  for (let s = 0; s < 14; s++) {
    const u = s / 13;
    const p = bedSlideCurve.getPointAt(u);
    const pNext = bedSlideCurve.getPointAt(Math.min(1, u + 0.05));
    const angX = Math.atan2(p.y - pNext.y, pNext.z - p.z);
    addMesh(slideChute, box(0.42, 0.04, 0.16), mat(s % 2 === 0 ? 0x93e2cf : 0xffd778), [p.x, p.y, p.z], [angX, 0, 0]);
    addMesh(slideChute, box(0.04, 0.1, 0.16), cream, [p.x - 0.21, p.y + 0.05, p.z], [angX, 0, 0]);
    addMesh(slideChute, box(0.04, 0.1, 0.16), cream, [p.x + 0.21, p.y + 0.05, p.z], [angX, 0, 0]);
  }
  loftGroup.add(slideChute);

  const bedSlideRider = new THREE.Group();
  loftGroup.add(bedSlideRider);
  const bedSleepMount = new THREE.Group();
  bedSleepMount.position.set(0.14, lbH + 0.22, -0.08);
  bedSleepMount.rotation.y = Math.PI / 2;
  loftGroup.add(bedSleepMount);
  addHitBox(loftGroup, lbW + 0.2, 2.0, lbL + 1.65, [0, 0.95, 0.65]);
  group.add(loftGroup);

  let bedSliding = false;
  let bedSlideT = 0;
  let bedSleeping = false;

  function triggerBedSlide() {
    bedSleeping = false;
    bedSliding = true;
    bedSlideT = 0;
    sound2.playSlideWhee();
    callbacks.discover('loft_bed');
    if (callbacks.slideDollOnPath) callbacks.slideDollOnPath(bedSlideRider);
    fx.spawnEmoji(new THREE.Vector3(3.0, Y + 1.3, 0.1), '🌈', { count: 4, speed: 0.6 });
    callbacks.showSpeech('呜呼——每天早上滑着室内彩虹滑梯下床也太幸福啦🌈');
  }

  function triggerBedSleep() {
    bedSliding = false;
    bedSleeping = true;
    sound2.playChime([523.25, 440, 392], 0.1, 0.08);
    callbacks.discover('loft_bed');
    if (callbacks.restDollOnBed) {
      callbacks.restDollOnBed(bedSleepMount, () => { bedSleeping = false; });
    }
    fx.spawnEmoji(new THREE.Vector3(3.2, Y + 1.65, -1.05), '💤', { count: 3, speed: 0.4 });
    callbacks.showSpeech('盖好粉色小被子，枕着云朵枕头在三楼彩虹床甜甜睡一觉💤');
  }

  tagInteractive(registry, loftGroup, {
    id: 'loft_bed',
    room: 'f3_right',
    icon: '🌈',
    name: '彩虹滑梯双层公主床',
    getStatus: () => (bedSliding ? '棠棠正从床上滑梯嗖地滑下来！' : bedSleeping ? '棠棠正在彩虹床上甜甜睡觉 💤' : '带室内滑梯的梦幻双层床'),
    getDesc: () => '超级酷的双层彩虹小床，可以躺上云朵枕头睡觉，还能从薄荷色室内滑梯嗖——地滑到地上！',
    focusPos: [3.3, 7.45, 3.0],
    focusTarget: [3.45, 6.75, -0.45],
    onClick: triggerBedSlide,
    actions: [
      { label: '🌈 滑下室内滑梯', onClick: triggerBedSlide },
      { label: '😴 上床睡午觉', onClick: triggerBedSleep },
    ],
  });

  // 5. Hanging Macrame Egg Swing Chair (`id: 'egg_chair'`) at X = +1.52, Z = +0.58
  const eggGroup = new THREE.Group();
  eggGroup.position.set(1.52, Y, 0.58);
  addMesh(eggGroup, cyl(0.36, 0.4, 0.05, 16), brass, [0, 0.025, 0]);
  addMesh(eggGroup, cyl(0.026, 0.032, 1.56, 10), brass, [-0.26, 0.78, -0.22], [0.15, 0, -0.18]);
  addMesh(eggGroup, cyl(0.022, 0.022, 0.45, 8), brass, [-0.04, 1.56, -0.06], [0, 0, Math.PI / 2]);
  const eggBasketPivot = new THREE.Group();
  eggBasketPivot.position.set(0.08, 1.54, 0.02);
  addMesh(eggBasketPivot, cyl(0.01, 0.01, 0.24, 6), brass, [0, -0.12, 0]);
  // Cozy round egg basket shell (open front!)
  addMesh(
    eggBasketPivot,
    new THREE.SphereGeometry(0.42, 16, 12, Math.PI * 0.28, Math.PI * 1.44),
    mat(0xfff5e8, { roughness: 0.8, side: THREE.DoubleSide }),
    [0, -0.62, 0],
    [0, Math.PI / 2, 0]
  );
  addMesh(eggBasketPivot, cyl(0.32, 0.3, 0.09, 14), skyPastel, [0, -0.94, 0.02]);
  const eggChairMount = new THREE.Group();
  eggChairMount.position.set(0, -0.88, 0.06);
  eggBasketPivot.add(eggChairMount);
  eggGroup.add(eggBasketPivot);
  addHitBox(eggGroup, 0.92, 1.65, 0.92, [0, 0.82, 0]);
  group.add(eggGroup);

  let eggSwayAmp = 0.06;
  tagInteractive(registry, eggGroup, {
    id: 'egg_chair',
    room: 'f3_right',
    icon: '🥚',
    name: '波西米亚鸟巢吊椅',
    getStatus: () => '轻轻晃呀晃真惬意',
    getDesc: () => '悬空的藤编鸟巢吊椅配上天蓝色软垫，点一下棠棠就会窝进去轻轻摇晃发呆！',
    focusPos: [1.55, 7.05, 2.95],
    focusTarget: [1.52, 6.55, 0.58],
    onClick: () => {
      eggSwayAmp = 0.34;
      sound2.playChime([523.25, 659.25, 783.99], 0.07, 0.09);
      if (callbacks.sitDollAtMount) callbacks.sitDollAtMount('egg_chair', eggChairMount);
      callbacks.showSpeech('窝在软软的鸟巢吊椅里荡来荡去，好舒服呀✨');
    },
  });

  // 6. Starry Ceiling Projector Lamp (`id: 'star_projector'`) at X = +1.48, Z = -1.85
  const projGroup = new THREE.Group();
  projGroup.position.set(1.48, Y, -1.85);
  addMesh(projGroup, box(0.62, 0.56, 0.46), cream, [0, 0.28, 0]);
  const projDomeMat = new THREE.MeshStandardMaterial({ color: 0xbcb0ff, emissive: 0x8e72ff, emissiveIntensity: 0.25 });
  addMesh(projGroup, cyl(0.12, 0.15, 0.08, 14), cream, [0, 0.6, 0]);
  addMesh(projGroup, sph(0.11, 14, 10), projDomeMat, [0, 0.66, 0]);
  // Projected glowing rotating star constellation canopy near 3F ceiling!
  const starCanopy = new THREE.Group();
  starCanopy.position.set(1.4, 2.35, 1.35);
  const projColors = [0xffe56b, 0xff9ec4, 0x7ce2ff, 0xc8a4ff, 0x98f0c8];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = 0.45 + (i % 3) * 0.52;
    addMesh(starCanopy, new THREE.OctahedronGeometry(0.055, 0), new THREE.MeshBasicMaterial({ color: projColors[i % projColors.length] }), [Math.cos(a) * r, (i % 2) * 0.08, Math.sin(a) * r], [0, a, 0], { castShadow: false });
  }
  starCanopy.visible = false;
  projGroup.add(starCanopy);
  const projLight = new THREE.PointLight(0xb298ff, 0, 5.5, 1.6);
  projLight.position.set(0.8, 1.85, 0.8);
  projGroup.add(projLight);
  addHitBox(projGroup, 0.72, 0.9, 0.58, [0, 0.45, 0]);
  group.add(projGroup);

  let projOn = false;
  tagInteractive(registry, projGroup, {
    id: 'star_projector',
    room: 'f3_right',
    icon: '🌌',
    name: '彩虹星空投影仪',
    getStatus: () => (projOn ? '满屋彩色星星旋转投影中 🌌' : '已关闭'),
    getDesc: () => '超级梦幻的床头星空投影仪！点一下就能把满天旋转的彩色小星星投满三楼屋顶，夜晚打开美极了！',
    focusPos: [2.25, 7.25, 2.2],
    focusTarget: [2.2, 7.1, -0.8],
    onClick: () => {
      projOn = !projOn;
      starCanopy.visible = projOn;
      projLight.intensity = projOn ? 2.1 : 0;
      projDomeMat.emissiveIntensity = projOn ? 2.2 : 0.25;
      sound2.playChime(projOn ? [659.25, 783.99, 1046.5, 1318.5] : [523.25, 392], 0.07, 0.1);
      if (projOn) {
        callbacks.discover('star_projector');
        callbacks.onDollReact('f3_right', '哇！屋顶全变成旋转的彩虹星空啦，好像睡在银河里🌌');
      }
    },
  });

  // 3F Ceiling Warm Lights (Left & Right)
  const f3Lights = [];
  [[-3.05, 0xd8e2ff], [3.05, 0xffd9be]].forEach(([lx, col]) => {
    const pl = new THREE.PointLight(col, 0, 6.8, 1.55);
    pl.position.set(lx, HOUSE2.CEIL3_Y - 0.35, -0.1);
    group.add(pl);
    f3Lights.push(pl);
  });

  function setRoomLights(on) {
    f3Lights.forEach((pl) => { pl.intensity = on ? 1.85 : 0; });
    if (on) {
      tentLight.intensity = 1.65;
      teepeeBulbMat.emissiveIntensity = 2.0;
    }
  }

  function update(dt, elapsed, nightFactor) {
    // Solar system orbits
    planetPivots.forEach((p) => { p.piv.rotation.y += p.spd * solarBoost * dt; });
    solarBoost += (1.0 - solarBoost) * Math.min(1, dt * 1.6);
    sunMat.emissiveIntensity = 0.8 + nightFactor * 1.2;

    // Telescope periodic shooting stars when active
    if (teleActive) {
      teleStarAccum += dt;
      if (teleStarAccum > 1.2) {
        teleStarAccum = 0;
        fx.spawnEmoji(new THREE.Vector3(-5.1, Y + 1.55, 0.38), '✨', { count: 2, speed: 0.48 });
      }
    }

    // Indoor Loft Bed Slide ride animation!
    if (bedSliding) {
      bedSlideT = Math.min(1, bedSlideT + dt * 0.92);
      const p = bedSlideCurve.getPointAt(bedSlideT);
      bedSlideRider.position.set(p.x, p.y + 0.06, p.z);
      if (bedSlideT >= 1) {
        bedSliding = false;
        callbacks.onDollReact('f3_right', '落地成功！这个室内小滑梯太好玩啦🌈');
        callbacks.refreshInspectCard('loft_bed');
      }
    }

    // Hanging egg chair gentle sway
    eggBasketPivot.rotation.z = Math.sin(elapsed * 2.4) * eggSwayAmp;
    eggSwayAmp = Math.max(0.05, eggSwayAmp * Math.pow(0.7, dt));

    // Rotating Star Projector Canopy!
    if (projOn) {
      starCanopy.rotation.y += dt * 0.75;
    }
  }

  return { group, update, setRoomLights };
}
