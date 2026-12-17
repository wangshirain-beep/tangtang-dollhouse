import * as THREE from 'three';
import { HOUSE2 } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../../src/helpers.js';
import { createDynamicEaselCanvas } from '../textures.js';
import { sound2 } from '../audio.js';

export function buildFloor2Rooms(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE2.FLOOR2_Y;
  scene.add(group);

  const whitePorcelain = mat(0xffffff, { roughness: 0.2, metalness: 0.06 });
  const aquaPastel = mat(0x93dce0, { roughness: 0.35 });
  const pinkPastel = mat(0xf6b5c4, { roughness: 0.55 });
  const cream = mat(0xfff9f0, { roughness: 0.55 });
  const chrome = mat(0xdce4ea, { metalness: 0.82, roughness: 0.18 });
  const brass = mat(0xdfb860, { metalness: 0.62, roughness: 0.28 });

  // ==================================================================
  // 2F LEFT: 🛁 泡泡童话卫浴室 (USABLE SHOWER + USABLE FLUSHING TOILET + BUBBLE BATHTUB + SINK!)
  // ==================================================================

  // 1. WALK-IN GLASS RAINFALL SHOWER (`id: 'shower'`) at Back-Left Corner X = -4.62, Z = -1.66
  const showerGroup = new THREE.Group();
  showerGroup.position.set(-4.62, Y, -1.66);
  const shW = 1.28, shD = 1.28, shH = 2.18;

  // Raised tiled shower pan & metallic drain
  addMesh(showerGroup, box(shW, 0.1, shD), whitePorcelain, [0, 0.05, 0]);
  addMesh(showerGroup, cyl(0.065, 0.065, 0.02, 12), chrome, [0, 0.105, 0]);

  // Fixed right glass wall & chrome frame posts
  const showerGlassMat = new THREE.MeshStandardMaterial({
    color: 0xdff8ff,
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.12,
  });
  addMesh(showerGroup, box(0.04, shH, shD), showerGlassMat, [shW / 2, shH / 2 + 0.05, 0], [0, 0, 0], { castShadow: false });
  addMesh(showerGroup, box(0.05, shH + 0.06, 0.05), chrome, [shW / 2, shH / 2 + 0.05, shD / 2]);
  addMesh(showerGroup, box(0.05, shH + 0.06, 0.05), chrome, [-shW / 2 + 0.04, shH / 2 + 0.05, shD / 2]);
  addMesh(showerGroup, box(shW, 0.05, 0.05), chrome, [0, shH + 0.06, shD / 2]);

  // Hinged Front Glass Shower Door (pivots cleanly on left frame edge!)
  const showerDoorPivot = new THREE.Group();
  showerDoorPivot.position.set(-shW / 2 + 0.05, shH / 2 + 0.05, shD / 2);
  addMesh(showerDoorPivot, box(shW - 0.1, shH - 0.06, 0.035), showerGlassMat, [(shW - 0.1) / 2, 0, 0], [0, 0, 0], { castShadow: false });
  addMesh(showerDoorPivot, cyl(0.015, 0.015, 0.32, 8), chrome, [shW - 0.22, 0, 0.05]);
  showerGroup.add(showerDoorPivot);

  // Overhead Chrome Rainfall Showerhead + Mixer Valve + Shampoo Bottles!
  addMesh(showerGroup, cyl(0.022, 0.022, 1.9, 10), chrome, [0, 1.05, -shD / 2 + 0.06]);
  addMesh(showerGroup, cyl(0.02, 0.02, 0.42, 8), chrome, [0, 1.98, -shD / 2 + 0.26], [Math.PI / 2, 0, 0]);
  addMesh(showerGroup, cyl(0.18, 0.16, 0.04, 16), chrome, [0, 1.94, -0.14]); // rainfall disc!
  addMesh(showerGroup, box(0.24, 0.09, 0.08), chrome, [0, 1.05, -shD / 2 + 0.08]); // temperature mixer
  // Tiny pastel shampoo & body wash shelf
  addMesh(showerGroup, box(0.42, 0.03, 0.16), whitePorcelain, [-0.34, 1.12, -shD / 2 + 0.12]);
  addMesh(showerGroup, cyl(0.035, 0.035, 0.14, 10), mat(0xffa4be), [-0.42, 1.2, -shD / 2 + 0.12]);
  addMesh(showerGroup, cyl(0.035, 0.035, 0.13, 10), mat(0xffe075), [-0.28, 1.2, -shD / 2 + 0.12]);

  // Animated Cascading Rainfall Water Streams inside Shower!
  const showerWaterGroup = new THREE.Group();
  const rainMat = new THREE.MeshBasicMaterial({ color: 0xa8ecff, transparent: true, opacity: 0.72 });
  const rainStreams = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.11;
    const st = addMesh(showerWaterGroup, cyl(0.011, 0.014, 1.76, 6), rainMat, [Math.cos(a) * r, 1.02, -0.14 + Math.sin(a) * r], [0, 0, 0], { castShadow: false });
    rainStreams.push(st);
  }
  showerWaterGroup.visible = false;
  showerGroup.add(showerWaterGroup);

  // Doll mount right under the rainfall showerhead!
  const showerMount = new THREE.Group();
  showerMount.position.set(0, 0.1, -0.05);
  showerGroup.add(showerMount);
  addHitBox(showerGroup, shW + 0.15, shH + 0.1, shD + 0.15, [0, shH / 2, 0]);
  group.add(showerGroup);

  let showerOn = false;
  let showerDoorOpen = false;
  let showerSteamAccum = 0;

  function setShower(on) {
    showerOn = on;
    showerWaterGroup.visible = on;
    if (on) {
      showerDoorOpen = false;
      sound2.playSwitch(true);
      sound2.startShower();
      callbacks.discover('shower');
      if (callbacks.putDollInShower) {
        callbacks.putDollInShower(showerMount, () => {
          showerOn = false;
          showerWaterGroup.visible = false;
          sound2.stopShower();
        });
      }
      callbacks.showSpeech('哗啦啦～戴上小黄鸭浴帽在花洒淋浴房洗个暖暖的热水澡真舒服🚿');
    } else {
      showerDoorOpen = true;
      sound2.playSwitch(false);
      sound2.stopShower();
      callbacks.onDollReact('f2_left', '洗完澡香喷喷的，把花洒关好咯✨');
    }
  }

  tagInteractive(registry, showerGroup, {
    id: 'shower',
    room: 'f2_left',
    icon: '🚿',
    name: '透明玻璃花洒淋浴房',
    getStatus: () => (showerOn ? '棠棠正戴浴帽畅快淋浴中 🚿' : '随时可以洗澡'),
    getDesc: () => '干湿分离的玻璃花洒淋浴房！点一下棠棠就会戴上小黄鸭浴帽走进去打开顶喷花洒洗热水澡，还会冒暖暖蒸汽哦！',
    focusPos: [-3.9, 4.4, 1.55],
    focusTarget: [-4.62, 4.0, -1.66],
    onClick: () => setShower(!showerOn),
    actions: [
      { label: '🚿 开关花洒洗澡', onClick: () => setShower(!showerOn) },
      { label: '🚪 开/关玻璃门', onClick: () => { showerDoorOpen = !showerDoorOpen; sound2.playWindowOpen(showerDoorOpen); } },
    ],
  });

  // 2. USABLE SMART TOILET WITH LIFTING LID & SWIRLING WATER FLUSH (`id: 'toilet'`) at X = -1.42, Z = -1.86
  const toiletGroup = new THREE.Group();
  toiletGroup.position.set(-1.42, Y, -1.86);

  // Pedestal base + Hollow porcelain bowl built with thick torus rim so interior water is clearly visible!
  addMesh(toiletGroup, cyl(0.19, 0.23, 0.34, 16), whitePorcelain, [0, 0.17, 0.04]);
  addMesh(toiletGroup, new THREE.TorusGeometry(0.18, 0.058, 10, 20), whitePorcelain, [0, 0.38, 0.06], [Math.PI / 2, 0, 0], { scale: [0.95, 1.15, 1] });
  addMesh(toiletGroup, cyl(0.16, 0.13, 0.08, 16), mat(0xe8f6fc), [0, 0.31, 0.06], [0, 0, 0], { castShadow: false }); // inner bowl floor

  // Swirling blue water inside bowl (visible when lid is lifted & spins fast when flushed!)
  const toiletWaterGroup = new THREE.Group();
  toiletWaterGroup.position.set(0, 0.345, 0.06);
  addMesh(toiletWaterGroup, cyl(0.145, 0.145, 0.016, 16), new THREE.MeshStandardMaterial({ color: 0x6cd8ff, transparent: true, opacity: 0.82, roughness: 0.08 }), [0, 0, 0], [0, 0, 0], { castShadow: false });
  // Swirl foam streak so vortex rotation is super obvious!
  addMesh(toiletWaterGroup, new THREE.TorusGeometry(0.085, 0.016, 6, 14, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), [0, 0.012, 0], [Math.PI / 2, 0, 0], { castShadow: false });
  toiletGroup.add(toiletWaterGroup);

  // Toilet Tank + Gleaming Silver Flush Button on top
  addMesh(toiletGroup, box(0.46, 0.56, 0.24), whitePorcelain, [0, 0.64, -0.2]);
  addMesh(toiletGroup, box(0.5, 0.05, 0.28), aquaPastel, [0, 0.93, -0.2]);
  const flushBtn = addMesh(toiletGroup, cyl(0.045, 0.045, 0.03, 12), chrome, [0, 0.97, -0.2]);

  // Hinged Pastel-Aqua Toilet Lid (pivots cleanly at back of bowl!)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.435, -0.09);
  addMesh(lidPivot, cyl(0.21, 0.21, 0.032, 18), aquaPastel, [0, 0.016, 0.15], [0, 0, 0], { scale: [0.95, 1, 1.15] });
  toiletGroup.add(lidPivot);

  // Cute Wall-Mounted Toilet Paper Roll Holder next to toilet!
  addMesh(toiletGroup, cyl(0.055, 0.055, 0.12, 12), mat(0xffffff), [0.36, 0.56, -0.1], [0, 0, Math.PI / 2]);
  addMesh(toiletGroup, box(0.11, 0.14, 0.012), mat(0xffffff), [0.36, 0.48, -0.05]);

  // Seat mount for 棠棠 sitting on the toilet!
  const toiletSeatMount = new THREE.Group();
  toiletSeatMount.position.set(0, 0.43, 0.08);
  toiletGroup.add(toiletSeatMount);
  addHitBox(toiletGroup, 0.78, 1.05, 0.78, [0.06, 0.52, -0.04]);
  group.add(toiletGroup);

  let toiletState = 'closed'; // 'closed' | 'sitting' | 'flushing'
  let flushTimer = 0;

  function triggerToiletUse() {
    toiletState = 'sitting';
    sound2.playPop(560, 0.09);
    callbacks.discover('toilet');
    if (callbacks.sitDollAtMount) {
      callbacks.sitDollAtMount('toilet', toiletSeatMount, () => {
        if (toiletState === 'sitting') toiletState = 'closed';
      });
    }
    callbacks.showSpeech('掀开马桶盖坐好啦～再点一下就能冲水洗手哦🚽');
  }

  function triggerToiletFlush() {
    toiletState = 'flushing';
    flushTimer = 1.85;
    sound2.playToiletFlush();
    callbacks.discover('toilet');
    callbacks.onDollReact('f2_left', '哗啦啦——冲水漩涡把马桶冲得亮晶晶！好宝宝记得去洗手哦💧');
    fx.spawnEmoji(new THREE.Vector3(-1.42, Y + 0.78, -1.78), '💧', { count: 4, spread: 0.25, speed: 0.55 });
  }

  tagInteractive(registry, toiletGroup, {
    id: 'toilet',
    room: 'f2_left',
    icon: '🚽',
    name: '智能可冲水小马桶',
    getStatus: () => (toiletState === 'sitting' ? '棠棠正在上厕所 🚽' : toiletState === 'flushing' ? '哗啦啦漩涡冲水中 💧' : '盖子已合上 · 干净卫生'),
    getDesc: () => '圆润可爱的白瓷小马桶！点一下掀开盖子让棠棠坐上去，再点一下按下银色冲水键就能看见清澈蓝色漩涡冲水！',
    focusPos: [-1.42, 4.25, 0.55],
    focusTarget: [-1.42, 3.62, -1.86],
    onClick: () => {
      if (toiletState === 'sitting') triggerToiletFlush();
      else triggerToiletUse();
    },
    actions: [
      { label: '🚽 掀盖坐一坐', onClick: () => triggerToiletUse() },
      { label: '💧 按键冲水', onClick: () => triggerToiletFlush() },
    ],
  });

  // 3. CLOUD BUBBLE BATHTUB + SQUEAKING RUBBER DUCKY (`id: 'bathtub'`) at X = -3.05, Z = +0.62
  const tubGroup = new THREE.Group();
  tubGroup.position.set(-3.05, Y, 0.62);
  // Sculpted clawfoot tub shell (outer wall + hollow interior water + golden claw feet)
  addMesh(tubGroup, box(1.56, 0.1, 0.76), whitePorcelain, [0, 0.14, 0]);
  addMesh(tubGroup, box(1.62, 0.44, 0.08), whitePorcelain, [0, 0.36, 0.38]);
  addMesh(tubGroup, box(1.62, 0.44, 0.08), whitePorcelain, [0, 0.36, -0.38]);
  addMesh(tubGroup, box(0.08, 0.44, 0.82), whitePorcelain, [-0.78, 0.36, 0]);
  addMesh(tubGroup, box(0.08, 0.44, 0.82), whitePorcelain, [0.78, 0.36, 0]);
  [[-0.64, -0.28], [0.64, -0.28], [-0.64, 0.28], [0.64, 0.28]].forEach(([fxp, fzp]) => {
    addMesh(tubGroup, sph(0.065, 8, 6), brass, [fxp, 0.065, fzp]);
  });
  // Warm aqua bathwater surface + fluffy white bubble foam clouds!
  addMesh(tubGroup, box(1.48, 0.04, 0.68), new THREE.MeshStandardMaterial({ color: 0x8be4f5, transparent: true, opacity: 0.78, roughness: 0.1 }), [0, 0.44, 0], [0, 0, 0], { castShadow: false });
  const foamGroup = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const fx2 = -0.58 + (i / 13) * 1.16;
    const fz2 = (i % 3 - 1) * 0.18;
    addMesh(foamGroup, sph(0.11 + (i % 3) * 0.025, 10, 8), mat(0xffffff, { roughness: 0.35 }), [fx2, 0.48, fz2], [0, 0, 0], { castShadow: false });
  }
  tubGroup.add(foamGroup);

  // Adorable Floating Yellow Rubber Ducky!
  const ducky = new THREE.Group();
  ducky.position.set(0.42, 0.52, 0.04);
  addMesh(ducky, sph(0.085, 10, 8), mat(0xffe042), [0, 0, 0], [0, 0, 0], { scale: [1.2, 0.85, 0.9] });
  addMesh(ducky, sph(0.062, 10, 8), mat(0xffe042), [-0.07, 0.085, 0]);
  addMesh(ducky, new THREE.ConeGeometry(0.025, 0.055, 6), mat(0xff7e2e), [-0.13, 0.085, 0], [0, 0, Math.PI / 2]);
  tubGroup.add(ducky);

  // Brass standing tub faucet on left end
  addMesh(tubGroup, cyl(0.022, 0.024, 0.72, 8), brass, [-0.88, 0.36, -0.12]);
  addMesh(tubGroup, cyl(0.02, 0.02, 0.24, 8), brass, [-0.78, 0.72, -0.12], [0, 0, Math.PI / 2]);

  const bathtubMount = new THREE.Group();
  bathtubMount.position.set(-0.14, 0.42, 0);
  bathtubMount.rotation.y = Math.PI / 2;
  tubGroup.add(bathtubMount);
  addHitBox(tubGroup, 1.72, 0.76, 0.92, [0, 0.38, 0]);
  group.add(tubGroup);

  let bathActive = false;
  let bathBubbleAccum = 0;

  tagInteractive(registry, tubGroup, {
    id: 'bathtub',
    room: 'f2_left',
    icon: '🛁',
    name: '小黄鸭云朵泡泡浴缸',
    getStatus: () => (bathActive ? '棠棠正和小黄鸭泡泡泡浴 🫧' : '放满暖暖泡泡水'),
    getDesc: () => '复古金脚白瓷大浴缸，装满软绵绵的云朵泡泡和小黄鸭！点一下棠棠就会躺进去泡泡泡浴，小鸭还会嘎嘎叫！',
    focusPos: [-2.85, 4.45, 3.05],
    focusTarget: [-3.05, 3.55, 0.62],
    onClick: () => {
      bathActive = !bathActive;
      sound2.playDuckSqueak();
      callbacks.discover('bathtub');
      if (bathActive) {
        if (callbacks.putDollInBathtub) {
          callbacks.putDollInBathtub(bathtubMount, () => { bathActive = false; });
        }
        fx.spawnEmoji(new THREE.Vector3(-3.05, Y + 0.85, 0.62), '🫧', { count: 5, spread: 0.7, speed: 0.55 });
        callbacks.showSpeech('嘎嘎～和小黄鸭一起泡暖呼呼的云朵泡泡浴太开心啦🛁🫧');
      } else {
        callbacks.onDollReact('f2_left', '泡泡浴泡好啦，擦干身体穿上香香衣服✨');
      }
    },
  });

  // 4. Bathroom Vanity Sink & Glowing Round LED Mirror (`id: 'bath_sink'`) at X = -2.85, Z = -2.02
  const bSinkGroup = new THREE.Group();
  bSinkGroup.position.set(-2.85, Y, -2.02);
  addMesh(bSinkGroup, box(0.92, 0.76, 0.48), aquaPastel, [0, 0.38, 0]);
  addMesh(bSinkGroup, box(0.96, 0.06, 0.52), whitePorcelain, [0, 0.78, 0]);
  addMesh(bSinkGroup, cyl(0.22, 0.16, 0.12, 16), whitePorcelain, [0, 0.84, 0.03]);
  addMesh(bSinkGroup, cyl(0.016, 0.018, 0.2, 8), chrome, [0, 0.9, -0.15]);
  const sinkWaterMesh = addMesh(bSinkGroup, cyl(0.014, 0.018, 0.16, 8), new THREE.MeshBasicMaterial({ color: 0x8ce6ff, transparent: true, opacity: 0.85 }), [0, 0.9, -0.05], [0, 0, 0], { castShadow: false });
  sinkWaterMesh.visible = false;
  // Fluffy pink towel hung on side
  addMesh(bSinkGroup, box(0.04, 0.34, 0.24), pinkPastel, [0.49, 0.56, 0.04]);
  addHitBox(bSinkGroup, 1.0, 1.15, 0.58, [0, 0.55, 0]);
  group.add(bSinkGroup);

  let bathSinkOn = false;
  tagInteractive(registry, bSinkGroup, {
    id: 'bath_sink',
    room: 'f2_left',
    icon: '🧼',
    name: '泡泡洗手台',
    getStatus: () => (bathSinkOn ? '清水流淌洗手手 💧' : '已关闭'),
    getDesc: () => '上完小马桶记得点这里放水认真洗洗手哦！',
    focusPos: [-2.85, 4.25, 0.3],
    focusTarget: [-2.85, 3.85, -2.02],
    onClick: () => {
      bathSinkOn = !bathSinkOn;
      sinkWaterMesh.visible = bathSinkOn;
      sound2.playSwitch(bathSinkOn);
      if (bathSinkOn) {
        fx.spawnEmoji(new THREE.Vector3(-2.85, Y + 1.05, -1.95), '🫧', { count: 3, speed: 0.45 });
        callbacks.onDollReact('f2_left', '搓搓香皂泡泡，把小手洗得干干净净🧼');
      }
    },
  });

  // ==================================================================
  // 2F RIGHT: 🎨 小小画家手工与旋转换装坊 (4-Canvas Easel, 6-Outfit Boutique, Craft Windmill)
  // ==================================================================

  // 5. Wooden Art Easel with 4 Switchable Live Paintings (`id: 'easel'`)
  const easelGroup = new THREE.Group();
  easelGroup.position.set(1.78, Y, -0.35);
  easelGroup.rotation.y = -0.35;
  const birch = mat(0xdfba8c, { roughness: 0.6 });
  addMesh(easelGroup, cyl(0.022, 0.026, 1.48, 8), birch, [-0.26, 0.72, 0.08], [-0.14, 0, -0.14]);
  addMesh(easelGroup, cyl(0.022, 0.026, 1.48, 8), birch, [0.26, 0.72, 0.08], [-0.14, 0, 0.14]);
  addMesh(easelGroup, cyl(0.022, 0.026, 1.46, 8), birch, [0, 0.7, -0.26], [0.26, 0, 0]);
  addMesh(easelGroup, box(0.76, 0.05, 0.12), birch, [0, 0.74, 0.14]);
  const easelHelper = createDynamicEaselCanvas();
  addMesh(easelGroup, box(0.72, 0.68, 0.04), mat(0xffffff), [0, 1.1, 0.08], [-0.14, 0, 0]);
  addMesh(easelGroup, box(0.66, 0.62, 0.045), new THREE.MeshStandardMaterial({ map: easelHelper.texture, roughness: 0.55 }), [0, 1.1, 0.09], [-0.14, 0, 0], { castShadow: false });
  const easelMount = new THREE.Group();
  easelMount.position.set(-0.22, 0, 0.65);
  easelMount.rotation.y = Math.PI - 0.15;
  easelGroup.add(easelMount);
  addHitBox(easelGroup, 0.95, 1.55, 0.85, [0, 0.78, 0.05]);
  group.add(easelGroup);

  const paintingNames = ['🐚 海边小螺号', '🌈 彩虹小城堡', '🌻 向日葵花园', '🌙 梦幻月亮星空'];
  let paintIdx = 0;

  function paintNext() {
    paintIdx = (paintIdx + 1) % paintingNames.length;
    easelHelper.draw(paintIdx);
    sound2.playChime([523.25, 659.25, 880], 0.07, 0.1);
    callbacks.discover('easel');
    if (callbacks.standDollAtEasel) callbacks.standDollAtEasel(easelMount);
    fx.spawnEmoji(new THREE.Vector3(1.78, Y + 1.45, -0.25), '🎨', { count: 3, speed: 0.55 });
    callbacks.showSpeech(`小画家棠棠画了一幅新作品：《${paintingNames[paintIdx]}》🎨`);
  }

  tagInteractive(registry, easelGroup, {
    id: 'easel',
    room: 'f2_right',
    icon: '🎨',
    name: '小小画家木画架',
    getStatus: () => `当前画作：${paintingNames[paintIdx]}`,
    getDesc: () => '木质三角画架，点一下棠棠就会走过来拿起画笔创作 4 幅不同的童话画作！',
    focusPos: [2.25, 4.45, 2.0],
    focusTarget: [1.78, 4.05, -0.35],
    onClick: () => paintNext(),
    actions: [{ label: '🎨 画下一幅作品', onClick: () => paintNext() }],
  });

  // 6. Glowing Rotating Boutique Dress-Up Stage (`id: 'boutique'`) at X = +3.95, Z = +0.52
  const boutGroup = new THREE.Group();
  boutGroup.position.set(3.95, Y, 0.52);
  const stageRing = addMesh(boutGroup, cyl(0.68, 0.74, 0.14, 24), pinkPastel, [0, 0.07, 0]);
  const stageGlowMat = new THREE.MeshStandardMaterial({ color: 0xfff5d6, emissive: 0xffd078, emissiveIntensity: 0.5 });
  addMesh(boutGroup, new THREE.TorusGeometry(0.66, 0.025, 8, 28), stageGlowMat, [0, 0.145, 0], [Math.PI / 2, 0, 0], { castShadow: false });
  // Tall arched Boutique Dressing Mirror behind stage
  addMesh(boutGroup, box(0.76, 1.58, 0.06), cream, [0, 0.88, -0.56]);
  addMesh(boutGroup, box(0.62, 1.42, 0.07), mat(0xdff4ff, { metalness: 0.74, roughness: 0.08 }), [0, 0.88, -0.555], [0, 0, 0], { castShadow: false });
  const boutiqueMount = new THREE.Group();
  boutiqueMount.position.set(0, 0.15, 0.04);
  boutGroup.add(boutiqueMount);
  addHitBox(boutGroup, 1.45, 1.72, 1.45, [0, 0.85, -0.05]);
  group.add(boutGroup);

  let stageSpin = 0;
  tagInteractive(registry, boutGroup, {
    id: 'boutique',
    room: 'f2_right',
    icon: '👗',
    name: '发光旋转换装舞台',
    getStatus: () => '6 套海滨新款童话服装随时换 ✨',
    getDesc: () => '闪闪发亮的圆形换装 T 台！点一下棠棠就会走上舞台转圈换上全新的水手裙、恐龙睡衣、彩虹裙等 6 套漂亮衣服！',
    focusPos: [3.65, 4.4, 3.15],
    focusTarget: [3.95, 3.85, 0.52],
    onClick: () => {
      stageSpin = 1.4;
      callbacks.discover('boutique');
      if (callbacks.twirlDollOnBoutique) callbacks.twirlDollOnBoutique(boutiqueMount);
    },
    actions: [
      { label: '👗 再换一套新衣服', onClick: () => { stageSpin = 1.4; if (callbacks.twirlDollOnBoutique) callbacks.twirlDollOnBoutique(boutiqueMount); } },
    ],
  });

  // 7. Craft Desk with Spinning Rainbow Pinwheel (`id: 'craft_table'`) at X = +3.65, Z = -1.85
  const craftGroup = new THREE.Group();
  craftGroup.position.set(3.65, Y, -1.85);
  addMesh(craftGroup, box(1.22, 0.06, 0.54), cream, [0, 0.7, 0]);
  [[-0.52, -0.2], [0.52, -0.2], [-0.52, 0.2], [0.52, 0.2]].forEach(([lx, lz]) => {
    addMesh(craftGroup, cyl(0.025, 0.02, 0.7, 8), birch, [lx, 0.35, lz]);
  });
  // Spinning Rainbow Windmill Pinwheel!
  addMesh(craftGroup, cyl(0.015, 0.015, 0.42, 6), birch, [-0.25, 0.92, 0]);
  const pinwheel = new THREE.Group();
  pinwheel.position.set(-0.25, 1.12, 0.04);
  [0xff7f9e, 0xffd659, 0x7ae2b8, 0x7ac5f5].forEach((col, i) => {
    const a = (i / 4) * Math.PI * 2;
    addMesh(pinwheel, box(0.16, 0.075, 0.012), mat(col), [Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0], [0, 0, a + 0.35]);
  });
  addMesh(pinwheel, sph(0.032, 8, 6), mat(0xffffff), [0, 0, 0.01]);
  craftGroup.add(pinwheel);
  // Glowing Star Jar beside pinwheel
  addMesh(craftGroup, cyl(0.08, 0.08, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0xfff3a8, emissive: 0xffd252, emissiveIntensity: 0.75, transparent: true, opacity: 0.75 }), [0.28, 0.82, 0.02]);
  addHitBox(craftGroup, 1.28, 1.3, 0.64, [0, 0.65, 0]);
  group.add(craftGroup);

  let pinSpeed = 0.6;
  tagInteractive(registry, craftGroup, {
    id: 'craft_table',
    room: 'f2_right',
    icon: '🪁',
    name: '手工彩虹风车桌',
    getStatus: () => (pinSpeed > 3 ? '呼呼飞转中 🌀' : '轻轻转动中'),
    getDesc: () => '手工桌上有棠棠折的彩虹小风车和发光星星瓶，点一下吹起一阵风让风车呼呼转起来！',
    focusPos: [3.65, 4.35, 0.35],
    focusTarget: [3.65, 3.95, -1.85],
    onClick: () => {
      pinSpeed = 14.0;
      sound2.playChime([659.25, 880, 1174.66], 0.06, 0.09);
      fx.spawnEmoji(new THREE.Vector3(3.4, Y + 1.25, -1.8), '✨', { count: 3, speed: 0.55 });
    },
  });

  // 2F Ceiling Warm Lights (Left Bathroom + Right Studio)
  const f2Lights = [];
  [[-3.05, 0xe8faff], [3.05, 0xffdfb0]].forEach(([lx, col]) => {
    const shade = addMesh(group, cyl(0.22, 0.3, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0xfff8ea, emissive: col, emissiveIntensity: 0.12 }), [lx, HOUSE2.CEIL2_Y - 0.1, -0.1]);
    const pl = new THREE.PointLight(col, 0, 6.8, 1.55);
    pl.position.set(lx, HOUSE2.CEIL2_Y - 0.38, -0.1);
    group.add(pl);
    f2Lights.push({ shade, pl });
  });

  function setRoomLights(on) {
    f2Lights.forEach(({ shade, pl }) => {
      shade.material.emissiveIntensity = on ? 1.3 : 0.1;
      pl.intensity = on ? 2.15 : 0;
    });
  }

  function update(dt, elapsed) {
    const k = Math.min(1, dt * 7);

    // Shower hinged glass door + rainfall shimmer + warm steam!
    showerDoorPivot.rotation.y += ((showerDoorOpen ? -1.48 : 0) - showerDoorPivot.rotation.y) * k;
    if (showerOn) {
      rainStreams.forEach((st, i) => {
        st.scale.set(0.85 + Math.sin(elapsed * 30 + i) * 0.25, 1, 0.85 + Math.cos(elapsed * 28 + i) * 0.25);
      });
      showerSteamAccum += dt;
      if (showerSteamAccum > 0.22) {
        showerSteamAccum = 0;
        fx.spawnPuff(new THREE.Vector3(-4.62 + (Math.random() - 0.5) * 0.45, Y + 1.35, -1.66), { color: 0xffffff, scale: 0.48, speed: 0.42, life: 1.0 });
      }
    }

    // Toilet hinged lid & swirling vortex flush!
    const targetLid = toiletState === 'closed' ? 0 : -1.52;
    lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * k;
    if (toiletState === 'flushing') {
      flushTimer -= dt;
      toiletWaterGroup.rotation.y += dt * 16;
      toiletWaterGroup.position.y = 0.345 + Math.sin(elapsed * 24) * 0.015;
      flushBtn.position.y = 0.945;
      if (flushTimer <= 0) {
        toiletState = 'closed';
        flushBtn.position.y = 0.97;
        callbacks.refreshInspectCard('toilet');
      }
    } else {
      flushBtn.position.y = 0.97;
      toiletWaterGroup.position.y = 0.345;
    }

    // Bubble bath rubber ducky bobbing + floating soap bubbles!
    ducky.position.y = 0.52 + Math.sin(elapsed * 3.4) * 0.025;
    ducky.rotation.z = Math.sin(elapsed * 2.6) * 0.1;
    foamGroup.scale.y = bathActive ? 1.25 + Math.sin(elapsed * 4) * 0.08 : 1.0;
    if (bathActive) {
      bathBubbleAccum += dt;
      if (bathBubbleAccum > 0.52) {
        bathBubbleAccum = 0;
        fx.spawnEmoji(new THREE.Vector3(-3.05 + (Math.random() - 0.5) * 0.8, Y + 0.65, 0.62), '🫧', { count: 1, speed: 0.48, scale: 0.32, life: 1.5 });
      }
    }

    // Boutique stage spin & Craft pinwheel spin
    if (stageSpin > 0) {
      stageSpin = Math.max(0, stageSpin - dt);
      stageRing.rotation.y += dt * 4.5;
      stageGlowMat.emissiveIntensity = 1.6;
    } else {
      stageGlowMat.emissiveIntensity = 0.5;
    }
    pinwheel.rotation.z -= pinSpeed * dt;
    pinSpeed += (0.6 - pinSpeed) * Math.min(1, dt * 1.6);
  }

  return { group, update, setRoomLights };
}
