import * as THREE from 'three';
import { HOUSE } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../helpers.js';
import {
  createArtTexture,
  createBrickTexture,
  createDynamicTvScreen,
  createRugTexture,
} from '../textures.js';
import { sound } from '../audio.js';

export function buildLivingRoom(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE.FLOOR1_Y;
  scene.add(group);

  const walnut = mat(0x8c5c3c, { roughness: 0.62 });
  const warmOak = mat(0xc78f5c, { roughness: 0.65 });
  const brass = mat(0xdab059, { metalness: 0.6, roughness: 0.32 });
  const cream = mat(0xfff6e8, { roughness: 0.65 });

  // ------------------------------------------------------------------
  // 1. Woven Terracotta Rug & Oak Coffee Table with Afternoon Tea Set
  // ------------------------------------------------------------------
  const rugTex = createRugTexture('#E28B72', '#FCE9CC', '#7EA896');
  addMesh(
    group,
    box(2.35, 0.024, 1.55),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 }),
    [-2.75, Y + 0.014, -0.18],
    [0, 0, 0],
    { castShadow: false }
  );

  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(-2.75, Y, -0.18);
  addMesh(coffeeGroup, box(1.18, 0.06, 0.66), warmOak, [0, 0.4, 0]);
  [[-0.48, -0.24], [0.48, -0.24], [-0.48, 0.24], [0.48, 0.24]].forEach(([lx, lz]) => {
    addMesh(coffeeGroup, cyl(0.03, 0.022, 0.4, 8), warmOak, [lx, 0.2, lz]);
  });
  // Cute ceramic teapot & teacups + cookie plate
  addMesh(coffeeGroup, sph(0.11, 12, 10), mat(0xf6c1c8, { roughness: 0.35 }), [-0.22, 0.52, -0.02]);
  addMesh(coffeeGroup, cyl(0.06, 0.07, 0.04, 10), mat(0xf6c1c8, { roughness: 0.35 }), [-0.22, 0.62, -0.02]);
  addMesh(coffeeGroup, sph(0.03, 8, 6), mat(0xfff6e8), [-0.22, 0.66, -0.02]);
  addMesh(coffeeGroup, cyl(0.018, 0.026, 0.14, 8), mat(0xf6c1c8, { roughness: 0.35 }), [-0.1, 0.54, -0.02], [0, 0, -0.85]);
  // Two miniature teacups
  [0.06, 0.26].forEach((tx, idx) => {
    addMesh(coffeeGroup, cyl(0.055, 0.04, 0.07, 10), mat(idx === 0 ? 0xfff8ef : 0xcde9e2, { roughness: 0.35 }), [tx, 0.47, idx === 0 ? 0.1 : -0.08]);
  });
  // Cookie plate
  addMesh(coffeeGroup, cyl(0.13, 0.11, 0.02, 14), cream, [0.32, 0.44, 0.12]);
  [[-0.04, 0.02], [0.04, 0.03], [0, -0.04]].forEach(([cx, cz]) => {
    addMesh(coffeeGroup, cyl(0.036, 0.036, 0.018, 10), mat(0xcf8e52), [0.32 + cx, 0.46, 0.12 + cz]);
  });
  group.add(coffeeGroup);

  // ------------------------------------------------------------------
  // 2. Plush Sage-Mint Sofa & Bouncy Throw Pillows
  // ------------------------------------------------------------------
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-2.92, Y, -1.78);
  const sageMat = mat(0x88b39b, { roughness: 0.88 });
  const sageDark = mat(0x729d85, { roughness: 0.88 });

  // Wooden sofa legs
  [[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]].forEach(([lx, lz]) => {
    addMesh(sofaGroup, cyl(0.035, 0.025, 0.16, 8), walnut, [lx, 0.08, lz]);
  });
  // Base & backrest & armrests
  addMesh(sofaGroup, box(1.56, 0.24, 0.78), sageDark, [0, 0.28, 0]);
  addMesh(sofaGroup, box(1.56, 0.62, 0.2), sageDark, [0, 0.68, -0.29]);
  addMesh(sofaGroup, box(0.2, 0.46, 0.76), sageDark, [-0.68, 0.54, 0]);
  addMesh(sofaGroup, box(0.2, 0.46, 0.76), sageDark, [0.68, 0.54, 0]);
  // Plump seat cushions (2)
  addMesh(sofaGroup, box(0.58, 0.16, 0.56), sageMat, [-0.3, 0.46, 0.07]);
  addMesh(sofaGroup, box(0.58, 0.16, 0.56), sageMat, [0.3, 0.46, 0.07]);
  // Cute colorful pillows (animated bounce on click!)
  const pillows = [];
  const p1 = addMesh(sofaGroup, box(0.26, 0.24, 0.12), mat(0xf6c667, { roughness: 0.9 }), [-0.46, 0.65, -0.1], [0.15, 0.25, 0.12]);
  const p2 = addMesh(sofaGroup, box(0.24, 0.24, 0.12), mat(0xf4a4a8, { roughness: 0.9 }), [0.44, 0.65, -0.1], [0.15, -0.25, -0.14]);
  const p3 = addMesh(sofaGroup, sph(0.12, 12, 10), mat(0xfff1d6, { roughness: 0.9 }), [0.02, 0.62, -0.11]);
  pillows.push(p1, p2, p3);
  const sofaSeatMount = new THREE.Group();
  sofaSeatMount.position.set(-0.26, 0.56, 0.08);
  sofaGroup.add(sofaSeatMount);
  group.add(sofaGroup);

  let sofaBounce = 0;
  tagInteractive(registry, sofaGroup, {
    id: 'sofa',
    room: 'living',
    icon: '🛋️',
    name: '薄荷软绵绵沙发',
    getStatus: () => '舒适休息中',
    getDesc: () => '松软的三人小沙发配上彩色抱枕，点一下棠棠就会坐上来喝茶看动画片啦！',
    focusPos: [-2.8, 1.9, 1.4],
    focusTarget: [-2.85, 0.95, -1.5],
    onClick: () => {
      sofaBounce = 1.0;
      sound.playPop(460, 0.12);
      fx.spawnEmoji(new THREE.Vector3(-2.75, Y + 0.75, -0.18), '☕', { count: 2, speed: 0.5, scale: 0.34 });
      if (callbacks.sitDollOnSofa) callbacks.sitDollOnSofa(sofaSeatMount);
      callbacks.showSpeech('沙发软乎乎的，我坐在这里喝下午茶看动画片啦🛋️');
    },
  });

  // ------------------------------------------------------------------
  // 3. Retro Mint TV + Animated Multi-Channel Screen + Glow Light!
  // ------------------------------------------------------------------
  const tvUnit = new THREE.Group();
  tvUnit.position.set(-1.08, Y, -1.84);
  tvUnit.rotation.y = -0.16; // Slightly angled toward room & viewer!

  // Mid-century Walnut TV Stand
  addMesh(tvUnit, box(1.12, 0.44, 0.48), walnut, [0, 0.36, 0]);
  addMesh(tvUnit, box(0.98, 0.3, 0.42), mat(0x69422a), [0, 0.36, 0.04]); // cubby recess
  // Tiny stacked books inside cubby
  addMesh(tvUnit, box(0.28, 0.06, 0.24), mat(0xe67e73), [-0.26, 0.25, 0.08]);
  addMesh(tvUnit, box(0.25, 0.06, 0.22), mat(0xf2cf72), [-0.24, 0.31, 0.08]);
  // Splayed legs
  [[-0.45, -0.17], [0.45, -0.17], [-0.45, 0.17], [0.45, 0.17]].forEach(([lx, lz]) => {
    addMesh(tvUnit, cyl(0.025, 0.018, 0.18, 8), walnut, [lx, 0.09, lz]);
  });

  // Retro Mint TV Housing
  const tvMint = mat(0x88cfb9, { roughness: 0.42 });
  const tvY = 0.9;
  addMesh(tvUnit, box(0.84, 0.62, 0.42), tvMint, [-0.04, tvY, 0]);
  // Cream front bezel frame
  addMesh(tvUnit, box(0.76, 0.52, 0.04), cream, [-0.04, tvY, 0.205]);
  // Dynamic Animated TV Screen!
  const tvScreenHelper = createDynamicTvScreen();
  const tvScreenMat = new THREE.MeshStandardMaterial({
    map: tvScreenHelper.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: tvScreenHelper.texture,
    emissiveIntensity: 0.0,
    roughness: 0.18,
    metalness: 0.05,
  });
  addMesh(tvUnit, box(0.54, 0.4, 0.02), tvScreenMat, [-0.11, tvY, 0.228], [0, 0, 0], { castShadow: false });

  // Control panel knobs & speaker grille on right side of TV
  const tvKnob1 = addMesh(tvUnit, cyl(0.038, 0.038, 0.04, 12), brass, [0.24, tvY + 0.12, 0.23], [Math.PI / 2, 0, 0]);
  const tvKnob2 = addMesh(tvUnit, cyl(0.032, 0.032, 0.04, 12), brass, [0.24, tvY + 0.01, 0.23], [Math.PI / 2, 0, 0]);
  const tvPowerLedMat = new THREE.MeshStandardMaterial({
    color: 0x555555,
    emissive: 0x44ff77,
    emissiveIntensity: 0,
  });
  addMesh(tvUnit, sph(0.016, 8, 6), tvPowerLedMat, [0.24, tvY - 0.11, 0.23], [0, 0, 0], { castShadow: false });
  // Rabbit-ear Chrome Antennas on top!
  addMesh(tvUnit, sph(0.045, 10, 8), mat(0x556468), [-0.04, tvY + 0.32, -0.02]);
  addMesh(tvUnit, cyl(0.008, 0.01, 0.42, 6), mat(0xd8dfe3, { metalness: 0.8, roughness: 0.2 }), [-0.16, tvY + 0.49, -0.02], [0, 0, 0.55]);
  addMesh(tvUnit, cyl(0.008, 0.01, 0.42, 6), mat(0xd8dfe3, { metalness: 0.8, roughness: 0.2 }), [0.08, tvY + 0.49, -0.02], [0, 0, -0.55]);
  addMesh(tvUnit, sph(0.022, 8, 6), mat(0xe86b6b), [-0.27, tvY + 0.67, -0.02]);
  addMesh(tvUnit, sph(0.022, 8, 6), mat(0xe86b6b), [0.19, tvY + 0.67, -0.02]);

  // Tiny potted cactus beside TV
  addMesh(tvUnit, cyl(0.065, 0.05, 0.09, 10), mat(0xd87f5a), [0.46, 0.63, 0.06]);
  addMesh(tvUnit, sph(0.06, 10, 8), mat(0x66aa64), [0.46, 0.72, 0.06]);

  // Dynamic TV Screen Glow PointLight
  const tvGlowLight = new THREE.PointLight(0x8fd8ff, 0, 3.8, 1.8);
  tvGlowLight.position.set(-0.1, tvY, 0.75);
  tvUnit.add(tvGlowLight);
  group.add(tvUnit);

  let tvChannel = 0; // 0 = off, 1 = Bunny, 2 = Aquarium, 3 = Music
  let tvDrawAccum = 0;
  const tvChannelNames = ['已关闭', 'CH1 兔兔彩虹台 🐰', 'CH2 海洋水族馆 🐠', 'CH3 星空音乐台 🎵'];
  const tvLightColors = [0x000000, 0xb8e6ff, 0x55c4ff, 0xd896ff];

  function setTvChannel(ch) {
    tvChannel = ((ch % 4) + 4) % 4;
    tvKnob1.rotation.y += 0.9;
    tvScreenMat.emissiveIntensity = tvChannel > 0 ? 0.95 : 0.0;
    tvPowerLedMat.emissiveIntensity = tvChannel > 0 ? 2.2 : 0.0;
    tvPowerLedMat.color.setHex(tvChannel > 0 ? 0x6bff8f : 0x555555);
    tvGlowLight.color.setHex(tvLightColors[tvChannel]);
    tvGlowLight.intensity = tvChannel > 0 ? 1.4 : 0;
    tvScreenHelper.draw(tvChannel, performance.now() * 0.001);
    sound.playTvChannel(tvChannel);
    if (tvChannel > 0) {
      callbacks.discover('tv');
      fx.spawnEmoji(new THREE.Vector3(-1.08, Y + 1.45, -1.65), tvChannel === 1 ? '🐰' : tvChannel === 2 ? '🐠' : '🎵', { count: 2, speed: 0.55 });
      callbacks.onDollReact('living', `电视打开啦！正在放 ${tvChannelNames[tvChannel]}！`);
    } else {
      callbacks.onDollReact('living', '电视关掉休息一下眼睛～');
    }
  }

  tagInteractive(registry, tvUnit, {
    id: 'tv',
    room: 'living',
    icon: '📺',
    name: '复古薄荷小电视',
    getStatus: () => tvChannelNames[tvChannel],
    getDesc: () => (tvChannel === 0
      ? '一台可爱的小兔耳天线复古电视，点一下就能打开看动画片，还能换台哦！'
      : `正在播放 ${tvChannelNames[tvChannel]}，再点一下可以换频道或关闭。`),
    focusPos: [-1.25, 1.55, 0.55],
    focusTarget: [-1.1, 1.12, -1.84],
    onClick: () => setTvChannel(tvChannel + 1),
    actions: [
      { label: '📺 打开 / 换台', onClick: () => setTvChannel(tvChannel === 0 ? 1 : (tvChannel % 3) + 1) },
      { label: '⏹️ 关电视', onClick: () => setTvChannel(0) },
    ],
  });

  // ------------------------------------------------------------------
  // 4. Cozy Brick Fireplace with Animated Flames & Ember Glow!
  // ------------------------------------------------------------------
  const fpGroup = new THREE.Group();
  fpGroup.position.set(-4.72, Y, 0.12);
  fpGroup.rotation.y = Math.PI / 2;

  const brickTex = createBrickTexture();
  const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 });
  // Fireplace body, hearth surround, chimney breast up to ceiling
  addMesh(fpGroup, box(1.24, 0.1, 0.58), mat(0xdcd1c0), [0, 0.05, 0.04]); // hearth slab
  addMesh(fpGroup, box(0.26, 0.92, 0.48), brickMat, [-0.46, 0.52, 0]);
  addMesh(fpGroup, box(0.26, 0.92, 0.48), brickMat, [0.46, 0.52, 0]);
  addMesh(fpGroup, box(1.18, 0.34, 0.48), brickMat, [0, 1.05, 0]);
  addMesh(fpGroup, box(0.92, 1.52, 0.42), brickMat, [0, 1.98, -0.02]); // upper chimney flue
  addMesh(fpGroup, box(0.7, 0.8, 0.08), mat(0x2a2220, { roughness: 0.95 }), [0, 0.48, -0.18]); // dark firebox back
  // Cream wooden mantel shelf + mini decor
  addMesh(fpGroup, box(1.36, 0.1, 0.58), cream, [0, 1.24, 0.04]);
  addMesh(fpGroup, cyl(0.05, 0.065, 0.16, 10), mat(0x95c5cf, { roughness: 0.3 }), [-0.38, 1.37, 0.08]);
  addMesh(fpGroup, sph(0.06, 8, 6), mat(0xff9bb3), [-0.38, 1.49, 0.08]);
  addMesh(fpGroup, box(0.22, 0.26, 0.04), walnut, [0.32, 1.42, 0.05]);
  addMesh(fpGroup, box(0.16, 0.2, 0.05), mat(0xfff2d6), [0.32, 1.42, 0.06]);

  // Stacked firewood logs
  addMesh(fpGroup, cyl(0.055, 0.055, 0.44, 8), mat(0x6b442a), [0, 0.16, 0], [0, 0.25, Math.PI / 2]);
  addMesh(fpGroup, cyl(0.05, 0.05, 0.42, 8), mat(0x5a3721), [0, 0.22, 0.05], [0, -0.35, Math.PI / 2]);

  // Multi-layer animated flame cones
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 0.24, 0.02);
  const fOuter = addMesh(flameGroup, new THREE.ConeGeometry(0.18, 0.42, 8), new THREE.MeshBasicMaterial({ color: 0xff6b22, transparent: true, opacity: 0.9 }), [0, 0.18, 0], [0, 0, 0], { castShadow: false });
  const fMid = addMesh(flameGroup, new THREE.ConeGeometry(0.12, 0.34, 8), new THREE.MeshBasicMaterial({ color: 0xffb32b, transparent: true, opacity: 0.92 }), [0.05, 0.15, 0.03], [0, 0, -0.1], { castShadow: false });
  const fCore = addMesh(flameGroup, new THREE.ConeGeometry(0.08, 0.24, 8), new THREE.MeshBasicMaterial({ color: 0xfff08a }), [-0.03, 0.12, 0.04], [0, 0, 0.12], { castShadow: false });
  flameGroup.visible = false;
  fpGroup.add(flameGroup);

  const fireLight = new THREE.PointLight(0xff8a36, 0, 5.2, 1.7);
  fireLight.position.set(0, 0.52, 0.55);
  fpGroup.add(fireLight);
  group.add(fpGroup);

  let fireplaceLit = false;
  function setFireplace(lit) {
    fireplaceLit = lit;
    flameGroup.visible = lit;
    if (!lit) fireLight.intensity = 0;
    if (lit) {
      sound.playFireWhoosh();
      callbacks.discover('fireplace');
      fx.spawnEmoji(new THREE.Vector3(-4.35, Y + 0.75, 0.12), '🔥', { count: 2, speed: 0.5 });
      callbacks.onDollReact('living', '哇！壁炉点着啦，屋顶烟囱也开始冒白烟咯！');
    } else {
      sound.playPop(340, 0.09);
    }
  }

  tagInteractive(registry, fpGroup, {
    id: 'fireplace',
    room: 'living',
    icon: '🔥',
    name: '暖暖砖砌壁炉',
    getStatus: () => (fireplaceLit ? '柴火噼啪燃烧中 🔥' : '未点燃'),
    getDesc: () => '冬天最温暖的小壁炉！点燃后不仅有跳跃的火光，屋顶烟囱还会冒出白烟哦。',
    focusPos: [-2.1, 1.65, 2.25],
    focusTarget: [-4.6, 0.95, 0.12],
    onClick: () => setFireplace(!fireplaceLit),
    actions: [
      { label: '🔥 点燃 / 熄灭壁炉', onClick: () => setFireplace(!fireplaceLit) },
    ],
  });

  // ------------------------------------------------------------------
  // 5. Standing Floor Lamp (Warm Living Room Light!)
  // ------------------------------------------------------------------
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-4.52, Y, 1.48);
  addMesh(lampGroup, cyl(0.18, 0.21, 0.06, 16), brass, [0, 0.03, 0]);
  addMesh(lampGroup, cyl(0.025, 0.03, 1.48, 10), brass, [0, 0.77, 0]);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff1d2,
    emissive: 0xffc66e,
    emissiveIntensity: 0.08,
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  addMesh(lampGroup, cyl(0.17, 0.29, 0.36, 18, 1, true), shadeMat, [0, 1.56, 0]);
  addMesh(lampGroup, sph(0.075, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd27a, emissiveIntensity: 0.2 }), [0, 1.54, 0], [0, 0, 0], { castShadow: false });

  const floorLampLight = new THREE.PointLight(0xffcf86, 0, 6.2, 1.6);
  floorLampLight.position.set(0.15, 1.45, 0.15);
  lampGroup.add(floorLampLight);
  group.add(lampGroup);

  let lampOn = false;
  function setFloorLamp(on, silent = false) {
    lampOn = on;
    shadeMat.emissiveIntensity = on ? 1.15 : 0.04;
    floorLampLight.intensity = on ? 2.4 : 0;
    if (!silent) {
      sound.playSwitch(on);
      if (on) {
        callbacks.discover('floor_lamp');
        callbacks.onDollReact('living', '落地灯亮起来了，客厅变得好温馨！');
      }
    }
  }

  tagInteractive(registry, lampGroup, {
    id: 'floor_lamp',
    room: 'living',
    icon: '💡',
    name: '复古褶皱落地灯',
    getStatus: () => (lampOn ? '暖光点亮中 ✨' : '已关闭'),
    getDesc: () => '黄铜灯杆配上奶油色褶皱灯罩，夜晚点亮特别温柔！',
    focusPos: [-2.6, 1.9, 3.6],
    focusTarget: [-4.5, 1.45, 1.48],
    onClick: () => setFloorLamp(!lampOn),
  });

  // ------------------------------------------------------------------
  // 6. Wall Cuckoo Clock (Swinging Pendulum + Pop-out Cuckoo Bird!)
  // ------------------------------------------------------------------
  const clockGroup = new THREE.Group();
  clockGroup.position.set(-2.12, Y + 1.88, -2.38);
  addMesh(clockGroup, box(0.32, 0.38, 0.14), walnut, [0, 0, 0]);
  // Cute little pitched chalet roof
  addMesh(clockGroup, box(0.26, 0.04, 0.2), mat(0xc95d46), [-0.1, 0.24, 0.01], [0, 0, 0.62]);
  addMesh(clockGroup, box(0.26, 0.04, 0.2), mat(0xc95d46), [0.1, 0.24, 0.01], [0, 0, -0.62]);
  // Clock dial
  addMesh(clockGroup, cyl(0.105, 0.105, 0.02, 16), cream, [0, -0.04, 0.075], [Math.PI / 2, 0, 0]);
  addMesh(clockGroup, box(0.014, 0.07, 0.014), mat(0x2a2320), [0, -0.01, 0.09], [0, 0, -0.4]);
  addMesh(clockGroup, box(0.012, 0.055, 0.014), mat(0x2a2320), [0.025, -0.04, 0.09], [0, 0, 1.2]);
  // Little cuckoo door & pop-out yellow bird
  addMesh(clockGroup, box(0.09, 0.09, 0.02), mat(0x4b2f1d), [0, 0.12, 0.072]);
  const cuckooBird = new THREE.Group();
  cuckooBird.position.set(0, 0.12, 0.04);
  addMesh(cuckooBird, sph(0.042, 8, 6), mat(0xffd44d), [0, 0, 0]);
  addMesh(cuckooBird, new THREE.ConeGeometry(0.018, 0.05, 6), mat(0xff7b29), [0, 0, 0.05], [Math.PI / 2, 0, 0]);
  clockGroup.add(cuckooBird);
  // Swinging pendulum
  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(0, -0.18, 0.03);
  addMesh(pendulumPivot, cyl(0.008, 0.008, 0.26, 6), brass, [0, -0.13, 0]);
  addMesh(pendulumPivot, cyl(0.04, 0.04, 0.018, 12), brass, [0, -0.26, 0], [Math.PI / 2, 0, 0]);
  clockGroup.add(pendulumPivot);
  addHitBox(clockGroup, 0.45, 0.72, 0.3, [0, -0.05, 0.04]);
  group.add(clockGroup);

  let cuckooAnim = 0;
  tagInteractive(registry, clockGroup, {
    id: 'cuckoo_clock',
    room: 'living',
    icon: '🕰️',
    name: '木屋咕咕钟',
    getStatus: () => (cuckooAnim > 0 ? '咕咕～报时中！' : '滴答走动中'),
    getDesc: () => '传统欧式小木屋咕咕钟，点一下小黄鸟就会跳出来咕咕报时！',
    focusPos: [-2.12, 2.2, 0.2],
    focusTarget: [-2.12, 2.1, -2.35],
    onClick: () => {
      cuckooAnim = 1.6;
      sound.playCuckoo();
      callbacks.discover('cuckoo_clock');
      fx.spawnEmoji(new THREE.Vector3(-2.12, Y + 2.02, -2.18), '🐦', { count: 2, speed: 0.45 });
      callbacks.onDollReact('living', '咕咕～咕咕～小鸟出来报时啦！');
    },
  });

  // ------------------------------------------------------------------
  // 7. Framed Wall Art & Potted Monstera Plant
  // ------------------------------------------------------------------
  const addFrame = (x, y, z, w, h, kind) => {
    addMesh(group, box(w + 0.08, h + 0.08, 0.04), warmOak, [x, y, z]);
    addMesh(group, box(w, h, 0.045), new THREE.MeshStandardMaterial({ map: createArtTexture(kind), roughness: 0.55 }), [x, y, z + 0.005], [0, 0, 0], { castShadow: false });
  };
  addFrame(-3.55, Y + 1.82, -2.41, 0.56, 0.48, 'hills');
  addFrame(-2.85, Y + 1.82, -2.41, 0.44, 0.48, 'cat');

  // Cozy Potted Plant near front-right of Living Room
  const potGroup = new THREE.Group();
  potGroup.position.set(-0.52, Y, 1.55);
  addMesh(potGroup, cyl(0.18, 0.13, 0.28, 12), mat(0xd87a56), [0, 0.14, 0]);
  addMesh(potGroup, cyl(0.16, 0.16, 0.04, 12), mat(0x5c3e2a), [0, 0.27, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addMesh(potGroup, cyl(0.012, 0.016, 0.42, 6), mat(0x4b8749), [Math.cos(a) * 0.07, 0.42, Math.sin(a) * 0.07], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]);
    addMesh(potGroup, sph(0.11, 8, 6), mat(0x5ba358), [Math.cos(a) * 0.16, 0.58 + (i % 2) * 0.1, Math.sin(a) * 0.16], [0, 0, 0], { scale: [1.1, 0.55, 1.1] });
  }
  group.add(potGroup);

  // Subtle living room ceiling warm fill light (toggled by all-lights / night mode)
  const ceilLampShade = addMesh(
    group,
    cyl(0.22, 0.28, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff5dc, emissive: 0xffd284, emissiveIntensity: 0.1, roughness: 0.5 }),
    [-2.5, HOUSE.CEIL1_Y - 0.09, -0.3]
  );
  const ceilLight = new THREE.PointLight(0xffdca0, 0, 6.8, 1.6);
  ceilLight.position.set(-2.5, HOUSE.CEIL1_Y - 0.35, -0.3);
  group.add(ceilLight);

  function setRoomLights(on) {
    setFloorLamp(on, true);
    ceilLampShade.material.emissiveIntensity = on ? 1.0 : 0.08;
    ceilLight.intensity = on ? 1.4 : 0;
  }

  let emberAccum = 0;

  function update(dt, elapsed) {
    // Update animated TV screen at ~20 FPS when ON
    if (tvChannel > 0) {
      tvDrawAccum += dt;
      if (tvDrawAccum >= 0.05) {
        tvDrawAccum = 0;
        tvScreenHelper.draw(tvChannel, elapsed);
      }
      tvGlowLight.intensity = 1.3 + Math.sin(elapsed * 8) * 0.15;
    }

    // Animate fireplace flames & cozy light flicker
    if (fireplaceLit) {
      const f1 = 0.85 + Math.sin(elapsed * 14) * 0.18;
      const f2 = 0.85 + Math.cos(elapsed * 19 + 1) * 0.2;
      fOuter.scale.set(1, f1, 1);
      fMid.scale.set(1, f2, 1);
      fCore.scale.set(1, 0.9 + Math.sin(elapsed * 23) * 0.15, 1);
      fireLight.intensity = 2.6 + Math.sin(elapsed * 13) * 0.35 + Math.cos(elapsed * 21) * 0.2;
      emberAccum += dt;
      if (emberAccum > 0.35) {
        emberAccum = 0;
        fx.spawnPuff(new THREE.Vector3(-4.58, Y + 0.52, 0.12), { color: 0xffa63d, scale: 0.32, speed: 0.42, life: 0.75 });
      }
    }

    // Swinging cuckoo pendulum + pop-out bird
    pendulumPivot.rotation.z = Math.sin(elapsed * 3.2) * 0.28;
    if (cuckooAnim > 0) {
      cuckooAnim = Math.max(0, cuckooAnim - dt);
      const pop = Math.sin(Math.min(1, cuckooAnim / 0.35) * Math.PI * 0.5);
      cuckooBird.position.z = 0.04 + pop * 0.14;
      cuckooBird.rotation.x = Math.sin(elapsed * 18) * 0.25;
    } else {
      cuckooBird.position.z += (0.04 - cuckooBird.position.z) * Math.min(1, dt * 10);
      cuckooBird.rotation.x = 0;
    }

    // Sofa bouncy cushion delight
    if (sofaBounce > 0) {
      sofaBounce = Math.max(0, sofaBounce - dt * 2.5);
      const b = Math.sin(sofaBounce * Math.PI * 3) * sofaBounce * 0.07;
      pillows.forEach((p, idx) => {
        p.position.y = (idx === 2 ? 0.62 : 0.65) + Math.abs(b);
      });
    }
  }

  return {
    group,
    update,
    setRoomLights,
    isFireplaceLit: () => fireplaceLit,
    setTvChannel,
  };
}
