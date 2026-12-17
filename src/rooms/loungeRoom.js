import * as THREE from 'three';
import { HOUSE } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../helpers.js';
import { createRugTexture } from '../textures.js';
import { KIDS_SONGS, sound } from '../audio.js';

export function buildLoungeRoom(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE.FLOOR2_Y;
  scene.add(group);

  const birch = mat(0xe3be8f, { roughness: 0.62 });
  const warmOak = mat(0xc78f5c, { roughness: 0.65 });
  const brass = mat(0xdab059, { metalness: 0.58, roughness: 0.32 });
  const cream = mat(0xfff7ea, { roughness: 0.65 });

  // ------------------------------------------------------------------
  // 1. Cozy Pastel Rug & Wall Pennant Bunting
  // ------------------------------------------------------------------
  const rugTex = createRugTexture('#C3B4E2', '#FFF5E6', '#F4B8A8');
  addMesh(
    group,
    cyl(1.18, 1.18, 0.022, 28),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 }),
    [-2.25, Y + 0.012, 0.72],
    [0, 0, 0],
    { castShadow: false, scale: [1.18, 1, 0.85] }
  );

  // Cute Pastel Bunting Banner across upper back wall
  const buntingCols = [0xf7a4a8, 0xf9db7e, 0x9cdbc6, 0xbcb0eb, 0xf8be8d, 0x9ad2f0];
  for (let i = 0; i < 6; i++) {
    const bx = -3.65 + i * 0.56;
    const by = Y + 2.32 - Math.sin((i / 5) * Math.PI) * 0.14;
    addMesh(group, new THREE.ConeGeometry(0.12, 0.22, 3), mat(buntingCols[i]), [bx, by, -2.41], [Math.PI, 0, 0], { castShadow: false });
  }

  // ------------------------------------------------------------------
  // 2. Birch Bookshelf Packed with Colorful Books & Teddy Bear
  // ------------------------------------------------------------------
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-2.18, Y, -2.14);
  const sW = 0.98;
  const sH = 1.66;
  const sD = 0.34;
  addMesh(shelfGroup, box(0.06, sH, sD), birch, [-sW / 2 + 0.03, sH / 2, 0]);
  addMesh(shelfGroup, box(0.06, sH, sD), birch, [sW / 2 - 0.03, sH / 2, 0]);
  addMesh(shelfGroup, box(sW, sH, 0.04), mat(0xf6e6ce), [0, sH / 2, -sD / 2 + 0.02]);
  [0.05, 0.44, 0.84, 1.24, sH - 0.03].forEach((sy) => {
    addMesh(shelfGroup, box(sW, 0.05, sD), birch, [0, sy, 0]);
  });
  // Colorful miniature books across rows
  const bookCols = [0xe87b7b, 0x7cb8e8, 0xf4cc68, 0x84c99b, 0xc39ae8, 0xf29f6d, 0xeb92b5];
  [0.47, 0.87, 1.27].forEach((rowY, rIdx) => {
    for (let b = 0; b < 7; b++) {
      if (rIdx === 2 && b >= 5) continue; // leave spot for teddy bear!
      const bh = 0.22 + ((b * 7 + rIdx * 3) % 4) * 0.025;
      const bw = 0.085;
      addMesh(shelfGroup, box(bw, bh, 0.2), mat(bookCols[(b + rIdx * 2) % bookCols.length]), [-0.36 + b * 0.115, rowY + bh / 2, 0.02]);
    }
  });
  // Adorable mini Teddy Bear on top-right shelf!
  const bearX = 0.3;
  const bearY = 1.38;
  addMesh(shelfGroup, sph(0.08, 10, 8), mat(0xb87e52), [bearX, bearY, 0.04]);
  addMesh(shelfGroup, sph(0.068, 10, 8), mat(0xb87e52), [bearX, bearY + 0.11, 0.04]);
  addMesh(shelfGroup, sph(0.024, 8, 6), mat(0xb87e52), [bearX - 0.052, bearY + 0.165, 0.04]);
  addMesh(shelfGroup, sph(0.024, 8, 6), mat(0xb87e52), [bearX + 0.052, bearY + 0.165, 0.04]);
  addMesh(shelfGroup, sph(0.025, 8, 6), mat(0xebd2b0), [bearX, bearY + 0.1, 0.095]);
  // Trailing mini ivy pot on top of bookshelf
  addMesh(shelfGroup, cyl(0.09, 0.07, 0.14, 10), cream, [-0.32, sH + 0.07, 0.02]);
  addMesh(shelfGroup, sph(0.11, 8, 6), mat(0x63ad5d), [-0.32, sH + 0.18, 0.02]);
  group.add(shelfGroup);

  // ------------------------------------------------------------------
  // 3. Study Desk, Stool, Clickable Desk Lamp & Spinning Mini Globe!
  // ------------------------------------------------------------------
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-0.84, Y, -1.86);
  addMesh(deskGroup, box(1.16, 0.06, 0.56), birch, [0, 0.72, 0]);
  [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]].forEach(([lx, lz]) => {
    addMesh(deskGroup, cyl(0.028, 0.022, 0.72, 8), birch, [lx, 0.36, lz]);
  });
  // Drawer under right half
  addMesh(deskGroup, box(0.46, 0.14, 0.48), cream, [0.24, 0.62, 0]);
  addMesh(deskGroup, sph(0.02, 8, 6), brass, [0.24, 0.62, 0.26]);
  // Cute round wooden desk stool tucked slightly out
  addMesh(deskGroup, cyl(0.18, 0.18, 0.05, 14), mat(0xf6b8b0), [-0.08, 0.44, 0.44]);
  [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]].forEach(([sx, sz]) => {
    addMesh(deskGroup, cyl(0.018, 0.014, 0.43, 8), birch, [-0.08 + sx, 0.215, 0.44 + sz]);
  });
  // Open Storybook & Pencil Cup
  addMesh(deskGroup, box(0.28, 0.022, 0.2), mat(0xfffdf5), [-0.06, 0.76, 0.06], [0, 0.08, 0]);
  addMesh(deskGroup, box(0.015, 0.026, 0.2), mat(0xebd8be), [-0.06, 0.762, 0.06], [0, 0.08, 0]);
  addMesh(deskGroup, cyl(0.04, 0.036, 0.1, 10), mat(0x9bd6c2), [0.18, 0.8, -0.1]);
  addMesh(deskGroup, cyl(0.008, 0.008, 0.14, 6), mat(0xf4c44e), [0.17, 0.85, -0.1], [0.15, 0, 0.2]);
  addMesh(deskGroup, cyl(0.008, 0.008, 0.14, 6), mat(0xf0788c), [0.19, 0.85, -0.09], [-0.1, 0, -0.22]);
  group.add(deskGroup);

  // Clickable Mint Study Desk Lamp!
  const deskLampGroup = new THREE.Group();
  deskLampGroup.position.set(-1.24, Y + 0.75, -1.96);
  addMesh(deskLampGroup, cyl(0.085, 0.095, 0.03, 12), mat(0x88cfb8), [0, 0.015, 0]);
  addMesh(deskLampGroup, cyl(0.014, 0.014, 0.3, 8), brass, [0, 0.16, -0.02], [0.18, 0, 0]);
  const dShadeMat = new THREE.MeshStandardMaterial({
    color: 0x88cfb8,
    emissive: 0xffe099,
    emissiveIntensity: 0.08,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  addMesh(deskLampGroup, new THREE.ConeGeometry(0.11, 0.15, 14, 1, true), dShadeMat, [0.04, 0.32, 0.04], [0.35, 0, -0.2]);
  const deskLampLight = new THREE.PointLight(0xffdca0, 0, 5.2, 1.6);
  deskLampLight.position.set(0.05, 0.24, 0.12);
  deskLampGroup.add(deskLampLight);
  addHitBox(deskLampGroup, 0.34, 0.46, 0.34, [0, 0.22, 0]);
  group.add(deskLampGroup);

  let deskLampOn = false;
  function setDeskLamp(on, silent = false) {
    deskLampOn = on;
    dShadeMat.emissiveIntensity = on ? 1.15 : 0.05;
    deskLampLight.intensity = on ? 2.1 : 0;
    if (!silent) sound.playSwitch(on);
  }

  tagInteractive(registry, deskLampGroup, {
    id: 'desk_lamp',
    room: 'lounge',
    icon: '🛋️',
    name: '薄荷绿护眼台灯',
    getStatus: () => (deskLampOn ? '温暖看书灯光 ✨' : '已关闭'),
    getDesc: () => '摆在书桌上的薄荷绿小台灯，晚上画画看故事书时打开刚刚好！',
    focusPos: [-1.15, 4.45, 0.1],
    focusTarget: [-1.25, 4.05, -1.95],
    onClick: () => setDeskLamp(!deskLampOn),
  });

  // Clickable Spinning Mini Globe on Desk!
  const globeGroup = new THREE.Group();
  globeGroup.position.set(-0.46, Y + 0.75, -1.94);
  addMesh(globeGroup, cyl(0.065, 0.075, 0.03, 12), warmOak, [0, 0.015, 0]);
  addMesh(globeGroup, new THREE.TorusGeometry(0.135, 0.01, 8, 20, Math.PI), brass, [0, 0.18, 0], [0, 0, -Math.PI / 2]);
  const globeSphere = new THREE.Group();
  globeSphere.position.set(0, 0.18, 0);
  globeSphere.rotation.z = 0.32;
  addMesh(globeSphere, sph(0.11, 16, 12), mat(0x7cc8eb, { roughness: 0.45 }), [0, 0, 0]);
  // Cute green continent blobs
  addMesh(globeSphere, sph(0.052, 8, 6), mat(0x76bf6c), [0.075, 0.03, 0.04], [0, 0, 0], { scale: [0.8, 1.1, 0.8] });
  addMesh(globeSphere, sph(0.048, 8, 6), mat(0x88c97a), [-0.07, -0.02, 0.05], [0, 0, 0], { scale: [1, 0.8, 0.7] });
  addMesh(globeSphere, sph(0.045, 8, 6), mat(0x76bf6c), [0.02, 0.04, -0.085]);
  globeGroup.add(globeSphere);
  addHitBox(globeGroup, 0.32, 0.38, 0.32, [0, 0.18, 0]);
  group.add(globeGroup);

  let globeSpinVel = 0.25;
  tagInteractive(registry, globeGroup, {
    id: 'globe',
    room: 'lounge',
    icon: '🌍',
    name: '会转圈的小地球仪',
    getStatus: () => (globeSpinVel > 1.2 ? '飞快环游世界中 ✈️' : '轻轻转动中'),
    getDesc: () => '轻轻一拨就会滴溜溜转圈的小地球仪，看看下次棠棠要去哪里旅行！',
    focusPos: [-0.55, 4.45, -0.1],
    focusTarget: [-0.52, 4.08, -1.94],
    onClick: () => {
      globeSpinVel = 10.5;
      sound.playPop(680, 0.1);
      fx.spawnEmoji(new THREE.Vector3(-0.52, Y + 1.12, -1.94), '✈️', { count: 2, speed: 0.55 });
    },
  });

  // ------------------------------------------------------------------
  // 4. Plush Mustard Reading Armchair + Working Vinyl Music Box!
  // ------------------------------------------------------------------
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-4.26, Y, 0.62);
  chairGroup.rotation.y = 0.65;
  const mustard = mat(0xe8b95b, { roughness: 0.88 });
  const mustardDark = mat(0xd19f45, { roughness: 0.88 });
  [[-0.28, -0.26], [0.28, -0.26], [-0.28, 0.26], [0.28, 0.26]].forEach(([lx, lz]) => {
    addMesh(chairGroup, cyl(0.03, 0.022, 0.18, 8), warmOak, [lx, 0.09, lz]);
  });
  addMesh(chairGroup, box(0.76, 0.24, 0.72), mustardDark, [0, 0.28, 0]);
  addMesh(chairGroup, box(0.76, 0.65, 0.18), mustardDark, [0, 0.7, -0.27]);
  addMesh(chairGroup, box(0.16, 0.42, 0.7), mustardDark, [-0.34, 0.5, 0]);
  addMesh(chairGroup, box(0.16, 0.42, 0.7), mustardDark, [0.34, 0.5, 0]);
  addMesh(chairGroup, box(0.54, 0.15, 0.54), mustard, [0, 0.45, 0.06]);
  // Cute round footstool
  addMesh(chairGroup, cyl(0.22, 0.22, 0.22, 16), mat(0xf6c1b8, { roughness: 0.9 }), [0, 0.18, 0.65]);
  group.add(chairGroup);

  // Side Table + 🐚 棠棠的贝壳儿歌点唱机 (`id: 'record_player'`)
  const musicGroup = new THREE.Group();
  musicGroup.position.set(-3.45, Y, -0.22);
  // Round wooden side table
  addMesh(musicGroup, cyl(0.32, 0.32, 0.05, 18), warmOak, [0, 0.54, 0]);
  addMesh(musicGroup, cyl(0.04, 0.05, 0.52, 10), warmOak, [0, 0.26, 0]);
  addMesh(musicGroup, cyl(0.18, 0.21, 0.04, 16), warmOak, [0, 0.02, 0]);

  // Turntable wooden box + glowing rainbow beat LEDs on the front!
  addMesh(musicGroup, box(0.48, 0.14, 0.38), mat(0x7cc8e6, { roughness: 0.45 }), [0, 0.63, 0]);
  addMesh(musicGroup, box(0.44, 0.04, 0.36), cream, [0, 0.71, 0]);
  const eqBars = [];
  [0xff7b9c, 0xffd166, 0x7ae582, 0x72d5ff, 0xc9a0ff].forEach((c, i) => {
    const bm = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.2 });
    const bar = addMesh(musicGroup, box(0.045, 0.05, 0.02), bm, [-0.12 + i * 0.06, 0.62, 0.195], [0, 0, 0], { castShadow: false });
    eqBars.push(bar);
  });

  // Spinning Vinyl Disc with seashell-blue label!
  const vinylDisc = new THREE.Group();
  vinylDisc.position.set(-0.04, 0.74, 0);
  addMesh(vinylDisc, cyl(0.155, 0.155, 0.012, 22), mat(0x23252a, { roughness: 0.25, metalness: 0.2 }), [0, 0, 0]);
  addMesh(vinylDisc, cyl(0.055, 0.055, 0.015, 14), mat(0xffa4be), [0, 0.002, 0]);
  addMesh(vinylDisc, box(0.025, 0.017, 0.01), cream, [0.02, 0.003, 0]);
  musicGroup.add(vinylDisc);

  // Pivoting Brass Tonearm
  const tonearmPivot = new THREE.Group();
  tonearmPivot.position.set(0.16, 0.76, -0.11);
  addMesh(tonearmPivot, cyl(0.026, 0.03, 0.05, 10), brass, [0, 0, 0]);
  addMesh(tonearmPivot, cyl(0.008, 0.008, 0.22, 8), brass, [-0.04, 0.02, 0.1], [Math.PI / 2, 0, 0.35]);
  musicGroup.add(tonearmPivot);

  // Charming Golden Conch-Shell / Gramophone Horn in back-left corner!
  addMesh(musicGroup, new THREE.ConeGeometry(0.12, 0.24, 14, 1, true), mat(0xffd478, { metalness: 0.45, roughness: 0.3 }), [-0.15, 0.89, -0.13], [0.65, 0.3, -0.35]);
  addHitBox(musicGroup, 0.72, 1.05, 0.72, [0, 0.5, 0]);
  group.add(musicGroup);

  let noteAccum = 0;

  function toggleJukebox(songIdx = null) {
    if (songIdx !== null) {
      sound.playSong(songIdx);
      callbacks.discover('record_player');
      const s = KIDS_SONGS[songIdx];
      callbacks.onDollReact('lounge', `儿歌点唱机响起啦！正在播放${s.icon}《${s.title}》，一起来唱吧！`);
      return;
    }
    if (sound.musicPlaying) {
      sound.stopMusicBox();
      sound.playSwitch(false);
    } else {
      sound.playSong(sound.currentSongIdx);
      callbacks.discover('record_player');
      const s = KIDS_SONGS[sound.currentSongIdx];
      callbacks.onDollReact('lounge', `儿歌点唱机响起啦！正在播放${s.icon}《${s.title}》～`);
    }
  }

  tagInteractive(registry, musicGroup, {
    id: 'record_player',
    room: 'lounge',
    icon: '🐚',
    name: '棠棠的贝壳儿歌点唱机',
    getStatus: () => {
      const st = sound.getSongState();
      return st.playing ? `正在播放 ${st.song.icon} 《${st.song.title}》` : `已暂停 · 待播 《${st.song.title}》`;
    },
    getDesc: () => '海螺造型复古儿歌点唱机！收录《小螺号》《小星星》《两只老虎》《数鸭子》，放歌时棠棠还会跟着跳舞哦！',
    focusPos: [-3.1, 4.6, 1.9],
    focusTarget: [-3.45, 3.88, -0.22],
    onClick: () => toggleJukebox(),
    actions: [
      { label: '🐚 播放《小螺号》', onClick: () => toggleJukebox(0) },
      { label: '⭐ 《小星星》', onClick: () => toggleJukebox(1) },
      { label: '🐯 《两只老虎》', onClick: () => toggleJukebox(2) },
      { label: '🦆 《数鸭子》', onClick: () => toggleJukebox(3) },
      { label: '⏹️ 暂停音乐', onClick: () => sound.stopMusicBox() },
    ],
  });

  // ------------------------------------------------------------------
  // 5. Interactive Wooden Toy Train on Oval Track (`id: 'toy_train'`)!
  // ------------------------------------------------------------------
  const trainTrackGroup = new THREE.Group();
  trainTrackGroup.position.set(-2.25, Y + 0.035, 0.72);
  const trackRx = 0.82;
  const trackRz = 0.54;

  // Wooden track rails & sleepers
  const trackPts = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    trackPts.push(new THREE.Vector3(Math.cos(a) * trackRx, 0.015, Math.sin(a) * trackRz));
  }
  const trackCurve = new THREE.CatmullRomCurve3(trackPts, true);
  addMesh(trainTrackGroup, new THREE.TubeGeometry(trackCurve, 48, 0.028, 6, true), birch, [0, 0, 0], [0, 0, 0], { castShadow: false });
  // Tiny wooden ties along loop
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const x = Math.cos(a) * trackRx;
    const z = Math.sin(a) * trackRz;
    addMesh(trainTrackGroup, box(0.11, 0.012, 0.03), warmOak, [x, 0.006, z], [0, -a, 0], { castShadow: false });
  }

  // Cute 3-car Wooden Toy Train (Locomotive + Yellow Car + Mint Caboose)
  const buildCar = (color, isEngine) => {
    const cg = new THREE.Group();
    addMesh(cg, box(0.14, 0.11, 0.24), mat(color), [0, 0.08, 0]);
    if (isEngine) {
      addMesh(cg, cyl(0.052, 0.052, 0.14, 10), mat(0x3f6ea6), [0, 0.11, 0.05], [Math.PI / 2, 0, 0]);
      addMesh(cg, box(0.14, 0.13, 0.11), mat(color), [0, 0.16, -0.06]);
      addMesh(cg, cyl(0.025, 0.018, 0.09, 8), mat(0x3a3b40), [0, 0.19, 0.08]); // smokestack
    } else {
      addMesh(cg, box(0.11, 0.07, 0.18), cream, [0, 0.16, 0]);
    }
    [[-0.075, -0.07], [0.075, -0.07], [-0.075, 0.07], [0.075, 0.07]].forEach(([wx, wz]) => {
      addMesh(cg, cyl(0.032, 0.032, 0.02, 10), mat(0x45454a), [wx, 0.032, wz], [0, 0, Math.PI / 2]);
    });
    return cg;
  };
  const trainEngine = buildCar(0xe35f5b, true);
  const trainCar1 = buildCar(0xf7cb59, false);
  const trainCar2 = buildCar(0x7ac9a6, false);
  trainTrackGroup.add(trainEngine, trainCar1, trainCar2);
  addHitBox(trainTrackGroup, 1.85, 0.38, 1.32, [0, 0.16, 0]);
  group.add(trainTrackGroup);

  let trainRunning = false;
  let trainT = 0;
  let trainSteamAccum = 0;

  function placeTrainOnCurve(t) {
    const cars = [
      { obj: trainEngine, off: 0 },
      { obj: trainCar1, off: -0.09 },
      { obj: trainCar2, off: -0.18 },
    ];
    cars.forEach(({ obj, off }) => {
      const u = ((t + off) % 1 + 1) % 1;
      const p = trackCurve.getPointAt(u);
      const next = trackCurve.getPointAt((u + 0.01) % 1);
      obj.position.set(p.x, 0.02, p.z);
      obj.lookAt(
        trainTrackGroup.position.x + next.x,
        trainTrackGroup.position.y + 0.02,
        trainTrackGroup.position.z + next.z
      );
    });
  }
  placeTrainOnCurve(0);

  tagInteractive(registry, trainTrackGroup, {
    id: 'toy_train',
    room: 'lounge',
    icon: '🚂',
    name: '木质轨道小火车',
    getStatus: () => (trainRunning ? '呜呜～绕圈行驶中 💨' : '停靠小站中'),
    getDesc: () => '彩色木头小火车和椭圆轨道，点一下就会呜呜拉响汽笛、冒着白烟绕圈跑！',
    focusPos: [-2.25, 4.65, 3.0],
    focusTarget: [-2.25, 3.35, 0.72],
    onClick: () => {
      trainRunning = !trainRunning;
      if (trainRunning) {
        sound.playTrainWhistle();
        callbacks.discover('toy_train');
        callbacks.onDollReact('lounge', '呜——呜——！迷你小火车出发咯！');
      } else {
        sound.playPop(380, 0.09);
      }
    },
    actions: [
      { label: '🚂 开动 / 停靠火车', onClick: () => { trainRunning = !trainRunning; if (trainRunning) sound.playTrainWhistle(); } },
    ],
  });

  // ------------------------------------------------------------------
  // 6. Clickable Wooden Rocking Horse (`id: 'rocking_horse'`)!
  // ------------------------------------------------------------------
  const horsePivot = new THREE.Group();
  horsePivot.position.set(-0.78, Y, 0.88);
  horsePivot.rotation.y = -0.45;
  const horseBody = new THREE.Group();
  // Curved wooden rockers
  [-0.12, 0.12].forEach((rz) => {
    addMesh(horseBody, new THREE.TorusGeometry(0.45, 0.022, 8, 18, Math.PI * 0.55), warmOak, [0, 0.46, rz], [0, 0, Math.PI * 1.225]);
  });
  // Body, legs, neck, head, red saddle, mane
  addMesh(horseBody, box(0.46, 0.2, 0.2), cream, [0, 0.42, 0]);
  addMesh(horseBody, box(0.22, 0.05, 0.22), mat(0xe36666), [0, 0.53, 0]); // red saddle
  [[-0.16, -0.08], [0.16, -0.08], [-0.16, 0.08], [0.16, 0.08]].forEach(([lx, lz]) => {
    addMesh(horseBody, box(0.06, 0.34, 0.05), cream, [lx, 0.22, lz], [0, 0, lx > 0 ? -0.18 : 0.18]);
  });
  addMesh(horseBody, box(0.14, 0.28, 0.14), cream, [0.22, 0.6, 0], [0, 0, -0.35]); // neck
  addMesh(horseBody, box(0.22, 0.14, 0.14), cream, [0.32, 0.72, 0], [0, 0, -0.2]); // head
  addMesh(horseBody, box(0.08, 0.18, 0.06), mat(0xc7814e), [0.14, 0.64, 0], [0, 0, -0.35]); // mane
  addMesh(horseBody, box(0.06, 0.18, 0.06), mat(0xc7814e), [-0.26, 0.4, 0], [0, 0, 0.45]); // tail
  // Saddle seat mount so 棠棠 can actually ride the rocking horse!
  const horseSeatMount = new THREE.Group();
  horseSeatMount.position.set(0.02, 0.56, 0);
  horseSeatMount.rotation.y = Math.PI / 2;
  horseBody.add(horseSeatMount);

  horsePivot.add(horseBody);
  addHitBox(horsePivot, 0.82, 0.92, 0.48, [0, 0.45, 0]);
  group.add(horsePivot);

  let horseRockAmp = 0;
  let horseRockPhase = 0;
  tagInteractive(registry, horsePivot, {
    id: 'rocking_horse',
    room: 'lounge',
    icon: '🎠',
    name: '奶油小木马',
    getStatus: () => (horseRockAmp > 0.05 ? '棠棠正骑着摇呀摇～' : '安静等待玩耍'),
    getDesc: () => '刷着奶油白漆的小木马，点一下棠棠就会骑上去摇摇晃晃！',
    focusPos: [-0.75, 4.45, 2.95],
    focusTarget: [-0.78, 3.65, 0.88],
    onClick: () => {
      horseRockAmp = 0.42;
      sound.playChime([587.33, 739.99, 880], 0.06, 0.09);
      callbacks.discover('rocking_horse');
      fx.spawnEmoji(new THREE.Vector3(-0.78, Y + 0.95, 0.88), '⭐', { count: 2, speed: 0.5 });
      if (callbacks.sitDollOnHorse) callbacks.sitDollOnHorse(horseSeatMount);
      callbacks.showSpeech('摇呀摇，摇到外婆桥！我骑上小木马啦🎠');
    },
  });

  // Lounge ceiling warm lamp
  const loungeCeilShade = addMesh(
    group,
    cyl(0.22, 0.28, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff5dc, emissive: 0xffd284, emissiveIntensity: 0.1, roughness: 0.5 }),
    [-2.45, HOUSE.CEIL2_Y - 0.09, -0.2]
  );
  const loungeCeilLight = new THREE.PointLight(0xffe0aa, 0, 6.5, 1.6);
  loungeCeilLight.position.set(-2.45, HOUSE.CEIL2_Y - 0.35, -0.2);
  group.add(loungeCeilLight);

  function setRoomLights(on) {
    setDeskLamp(on, true);
    loungeCeilShade.material.emissiveIntensity = on ? 1.05 : 0.08;
    loungeCeilLight.intensity = on ? 1.45 : 0;
  }

  function update(dt, elapsed) {
    // Spinning mini globe
    globeSphere.rotation.y += globeSpinVel * dt;
    globeSpinVel += (0.22 - globeSpinVel) * Math.min(1, dt * 1.4);

    // Record player spinning vinyl + bouncing rainbow EQ bars + floating music notes
    const musicOn = sound.musicPlaying;
    const targetArm = musicOn ? 0.34 : 0.0;
    tonearmPivot.rotation.y += (targetArm - tonearmPivot.rotation.y) * Math.min(1, dt * 6);
    eqBars.forEach((bar, idx) => {
      const h = musicOn ? 0.4 + Math.abs(Math.sin(elapsed * 7.5 + idx * 1.1)) * 1.5 : 0.35;
      bar.scale.y = h;
      bar.material.emissiveIntensity = musicOn ? 1.5 : 0.15;
    });
    if (musicOn) {
      vinylDisc.rotation.y -= dt * 2.6;
      noteAccum += dt;
      if (noteAccum > 0.72) {
        noteAccum = 0;
        const sym = sound.currentSongIdx === 0 && Math.random() > 0.55 ? '🐚' : (Math.random() > 0.5 ? '🎵' : '🎶');
        fx.spawnEmoji(new THREE.Vector3(-3.45, Y + 0.96, -0.22), sym, {
          count: 1,
          speed: 0.52,
          scale: 0.34,
          life: 1.5,
        });
      }
    }

    // Toy train oval chugging + tiny steam puffs
    if (trainRunning) {
      trainT = (trainT + dt * 0.22) % 1;
      placeTrainOnCurve(trainT);
      trainSteamAccum += dt;
      if (trainSteamAccum > 0.24) {
        trainSteamAccum = 0;
        const wp = new THREE.Vector3();
        trainEngine.getWorldPosition(wp);
        wp.y += 0.22;
        fx.spawnPuff(wp, { color: 0xffffff, scale: 0.32, speed: 0.36, life: 0.85 });
      }
    }

    // Rocking horse damped swing
    if (horseRockAmp > 0.003) {
      horseRockPhase += dt * 6.4;
      horseBody.rotation.z = Math.sin(horseRockPhase) * horseRockAmp;
      horseRockAmp *= Math.pow(0.55, dt);
    } else {
      horseBody.rotation.z *= 0.9;
    }
  }

  return { group, update, setRoomLights };
}
