import * as THREE from 'three';
import { DOLL_SPOTS, HOUSE } from './constants.js';
import { addMesh, cyl, mat, sph, tagInteractive } from './helpers.js';
import { sound } from './audio.js';

export function buildCharacters(scene, registry, fx, callbacks) {
  // ==================================================================
  // 1. ADORABLE CHIBI 3D DOLL: 小棠棠 (`id: 'doll_tangtang'`)
  // Supports standing, hopping, sitting on swing/sofa/bed, riding rocking horse,
  // holding the watering can in her hand, and dancing to 《小螺号》!
  // ==================================================================
  const dollRoot = new THREE.Group();
  const startSpot = DOLL_SPOTS.living;
  dollRoot.position.set(startSpot.x, startSpot.y, startSpot.z);
  dollRoot.rotation.y = startSpot.rotY;

  const dollBody = new THREE.Group();
  const skinMat = mat(0xffe0c8, { roughness: 0.55 });
  const hairMat = mat(0x523426, { roughness: 0.72 });
  const dressPalette = [
    { name: '草莓粉小裙子', color: 0xf78da7, bow: 0xff6b8b },
    { name: '天空蓝水手裙', color: 0x7ac7f2, bow: 0x5baee6 },
    { name: '柠檬黄蓬蓬裙', color: 0xfbd46d, bow: 0xf4a83b },
    { name: '薰衣草公主裙', color: 0xc2a4f5, bow: 0x9f7ce6 },
  ];
  let dressIdx = 0;
  const dressMat = new THREE.MeshStandardMaterial({ color: dressPalette[0].color, roughness: 0.65 });
  const bowMat = new THREE.MeshStandardMaterial({ color: dressPalette[0].bow, roughness: 0.55 });

  // Articulated Left & Right Leg Pivots (hip at Y = 0.22 so legs bend smoothly when sitting!)
  const makeLeg = (lx) => {
    const piv = new THREE.Group();
    piv.position.set(lx, 0.22, 0);
    addMesh(piv, cyl(0.032, 0.028, 0.18, 10), mat(0xffffff), [0, -0.1, 0]); // white socks
    addMesh(piv, sph(0.042, 10, 8), mat(0xd95b6c), [0, -0.185, 0.015], [0, 0, 0], { scale: [0.9, 0.7, 1.3] }); // shoes
    dollBody.add(piv);
    return piv;
  };
  const leftLegPivot = makeLeg(-0.068);
  const rightLegPivot = makeLeg(0.068);

  // Flared Pinafore Dress & Peter-Pan white collar
  addMesh(dollBody, new THREE.ConeGeometry(0.185, 0.36, 16), dressMat, [0, 0.36, 0]);
  addMesh(dollBody, cyl(0.095, 0.115, 0.12, 14), dressMat, [0, 0.52, 0]);
  addMesh(dollBody, cyl(0.098, 0.11, 0.035, 14), mat(0xfffaf5), [0, 0.57, 0]);

  // Animated Left & Right Arms (+ Right Hand Mount for holding the Watering Can!)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.125, 0.53, 0);
  addMesh(leftArmPivot, cyl(0.028, 0.024, 0.18, 10), dressMat, [0, -0.07, 0], [0, 0, 0.28]);
  addMesh(leftArmPivot, sph(0.034, 10, 8), skinMat, [-0.03, -0.16, 0]);
  dollBody.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.125, 0.53, 0);
  addMesh(rightArmPivot, cyl(0.028, 0.024, 0.18, 10), dressMat, [0, -0.07, 0], [0, 0, -0.28]);
  addMesh(rightArmPivot, sph(0.034, 10, 8), skinMat, [0.03, -0.16, 0]);
  const rightHandMount = new THREE.Group();
  rightHandMount.position.set(0.04, -0.17, 0.05);
  rightArmPivot.add(rightHandMount);
  dollBody.add(rightArmPivot);

  // Cute Chibi Head with shiny eyes, rosy cheeks & twin hair buns + bows!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0);
  addMesh(headGroup, sph(0.165, 18, 14), skinMat, [0, 0, 0]);
  addMesh(headGroup, new THREE.SphereGeometry(0.175, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat, [0, 0.02, -0.015]);
  addMesh(headGroup, sph(0.168, 16, 10), hairMat, [0, 0.01, -0.04]);
  [-0.165, 0.165].forEach((bx) => {
    addMesh(headGroup, sph(0.072, 12, 10), hairMat, [bx, 0.12, -0.02]);
    addMesh(headGroup, sph(0.036, 8, 6), bowMat, [bx * 0.92, 0.165, 0.04], [0, 0, 0], { scale: [1.3, 0.85, 0.8] });
  });
  const eyeL = addMesh(headGroup, sph(0.024, 10, 8), mat(0x281f1e, { roughness: 0.2 }), [-0.056, -0.01, 0.148], [0, 0, 0], { castShadow: false });
  const eyeR = addMesh(headGroup, sph(0.024, 10, 8), mat(0x281f1e, { roughness: 0.2 }), [0.056, -0.01, 0.148], [0, 0, 0], { castShadow: false });
  addMesh(headGroup, sph(0.009, 6, 6), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.5 }), [-0.048, 0.0, 0.167], [0, 0, 0], { castShadow: false });
  addMesh(headGroup, sph(0.009, 6, 6), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.5 }), [0.064, 0.0, 0.167], [0, 0, 0], { castShadow: false });
  addMesh(headGroup, sph(0.026, 8, 6), mat(0xff99aa), [-0.095, -0.045, 0.132], [0, 0, 0], { scale: [1.1, 0.65, 0.4], castShadow: false });
  addMesh(headGroup, sph(0.026, 8, 6), mat(0xff99aa), [0.095, -0.045, 0.132], [0, 0, 0], { scale: [1.1, 0.65, 0.4], castShadow: false });
  addMesh(headGroup, new THREE.TorusGeometry(0.024, 0.006, 6, 10, Math.PI), mat(0xd9666e), [0, -0.052, 0.155], [0, 0, Math.PI], { castShadow: false });

  dollBody.add(headGroup);
  dollRoot.add(dollBody);
  scene.add(dollRoot);

  // ==================================================================
  // ACTIVITY & ANIMATION STATE MACHINE
  // activity: 'idle' | 'swing' | 'watering' | 'sofa' | 'horse' | 'bed'
  // ==================================================================
  const targetPos = new THREE.Vector3(startSpot.x, startSpot.y, startSpot.z);
  let targetRotY = startSpot.rotY;
  let cheerTimer = 0;
  let spinTimer = 0;
  let activity = 'idle';
  let onLeaveCleanup = null;

  const greetings = [
    '欢迎来到棠棠的娃娃屋！每个房间都有好多可以点的小秘密哦～',
    '点花园的木秋千我就能坐上去荡高高，点洒水壶我还会提着去浇花哦！',
    '我最喜欢听《小螺号》啦，快点右上角或二楼的儿歌点唱机放给我听吧🐚',
    '晚上记得切换到“夜晚”模式，星星灯和萤火虫超级梦幻！',
  ];
  let greetIdx = 0;

  function leaveActivity() {
    if (onLeaveCleanup) {
      const fn = onLeaveCleanup;
      onLeaveCleanup = null;
      fn();
    }
    if (dollRoot.parent !== scene) {
      const wp = new THREE.Vector3();
      dollRoot.getWorldPosition(wp);
      scene.add(dollRoot);
      dollRoot.position.copy(wp);
      dollRoot.rotation.set(0, targetRotY, 0);
    }
    activity = 'idle';
    dollBody.position.set(0, 0, 0);
    dollBody.rotation.set(0, 0, 0);
  }

  function enterActivity(type, { mount = null, pos = null, rotY = 0, onLeave = null } = {}) {
    leaveActivity();
    activity = type;
    onLeaveCleanup = onLeave;

    if (mount) {
      mount.add(dollRoot);
      dollRoot.position.set(0, 0, 0);
      dollRoot.rotation.set(0, rotY, 0);
      targetRotY = rotY;
      const wp = new THREE.Vector3();
      dollRoot.getWorldPosition(wp);
      fx.spawnEmoji(wp.clone().add(new THREE.Vector3(0, 0.85, 0)), '✨', { count: 3, speed: 0.55 });
    } else if (pos) {
      scene.add(dollRoot);
      dollRoot.position.copy(pos);
      targetPos.copy(pos);
      dollRoot.rotation.set(0, rotY, 0);
      targetRotY = rotY;
    }
  }

  function moveToRoom(roomKey, cheer = true) {
    const sp = DOLL_SPOTS[roomKey];
    if (!sp) return;
    leaveActivity();
    targetPos.set(sp.x, sp.y, sp.z);
    targetRotY = sp.rotY;
    if (cheer) cheerTimer = 1.4;
  }

  function cycleDress() {
    dressIdx = (dressIdx + 1) % dressPalette.length;
    const p = dressPalette[dressIdx];
    dressMat.color.setHex(p.color);
    bowMat.color.setHex(p.bow);
    spinTimer = 0.85;
    sound.playChime([659.25, 783.99, 1046.5], 0.06, 0.1);
    const wp = new THREE.Vector3();
    dollRoot.getWorldPosition(wp);
    wp.y += 0.85;
    fx.spawnEmoji(wp, '👗', { count: 3, speed: 0.6 });
    callbacks.showSpeech(`换上 ${p.name} 啦，好不好看呀？`);
  }

  const activityLabels = {
    idle: () => `穿着 ${dressPalette[dressIdx].name}`,
    swing: () => '正坐在大树秋千上荡高高 🌳',
    watering: () => '正拎着小水壶给花朵浇水 🌷',
    sofa: () => '正窝在薄荷沙发上休息 🛋️',
    horse: () => '正骑在奶油小木马上摇呀摇 🎠',
    bed: () => '正抱着小白兔在床上打盹 💤',
  };

  tagInteractive(registry, dollRoot, {
    id: 'doll_tangtang',
    room: 'living',
    icon: '👧',
    name: '小主人 · 棠棠',
    getStatus: () => (activityLabels[activity] ? activityLabels[activity]() : activityLabels.idle()),
    getDesc: () => '娃娃屋的可爱小主人棠棠！她会自己坐秋千、提水壶浇花、骑小木马、听《小螺号》跳舞，还能帮她换漂亮小裙子！',
    focusPos: null,
    getFocus: () => {
      const wp = new THREE.Vector3();
      dollRoot.getWorldPosition(wp);
      return {
        pos: [wp.x, wp.y + 1.15, wp.z + 2.55],
        target: [wp.x, wp.y + 0.55, wp.z],
      };
    },
    onClick: () => {
      cheerTimer = 1.4;
      if (activity === 'idle') spinTimer = 0.7;
      sound.playChime([523.25, 659.25, 783.99, 1046.5], 0.055, 0.1);
      const wp = new THREE.Vector3();
      dollRoot.getWorldPosition(wp);
      fx.spawnEmoji(wp.clone().add(new THREE.Vector3(0, 0.95, 0)), '💖', { count: 3, speed: 0.55 });
      callbacks.showSpeech(greetings[greetIdx % greetings.length]);
      greetIdx++;
    },
    actions: [
      { label: '👗 换件小裙子', onClick: () => cycleDress() },
      { label: '🐚 听《小螺号》', onClick: () => callbacks.playSong(0) },
      { label: '🛋️ 去客厅', onClick: () => { moveToRoom('living'); callbacks.showSpeech('来客厅看动画片咯！'); } },
      { label: '🌸 去花园', onClick: () => { moveToRoom('garden'); callbacks.showSpeech('花园空气好新鲜呀！'); } },
    ],
  });

  // ==================================================================
  // 2. CHUBBY MARMALADE KITTEN: 小橘猫「团子」 (`id: 'cat_tuanzi'`)
  // ==================================================================
  const catRoot = new THREE.Group();
  catRoot.position.set(-1.32, HOUSE.FLOOR1_Y, 0.82);
  catRoot.rotation.y = -0.45;

  addMesh(catRoot, cyl(0.32, 0.35, 0.09, 18), mat(0xf6b8b0, { roughness: 0.92 }), [0, 0.045, 0]);
  addMesh(catRoot, cyl(0.25, 0.25, 0.04, 16), mat(0xfff1dc, { roughness: 0.95 }), [0, 0.09, 0]);

  const catBody = new THREE.Group();
  catBody.position.set(0, 0.12, 0);
  const orangeFur = mat(0xf29f4b, { roughness: 0.85 });
  const creamFur = mat(0xfff3de, { roughness: 0.85 });
  addMesh(catBody, sph(0.145, 14, 12), orangeFur, [0, 0.11, 0], [0, 0, 0], { scale: [1.05, 0.88, 1.32] });
  addMesh(catBody, sph(0.095, 10, 8), creamFur, [0, 0.09, 0.12]);
  addMesh(catBody, sph(0.115, 14, 12), orangeFur, [0, 0.23, 0.14]);
  addMesh(catBody, new THREE.ConeGeometry(0.042, 0.085, 4), orangeFur, [-0.068, 0.33, 0.13], [0, 0, 0.28]);
  addMesh(catBody, new THREE.ConeGeometry(0.042, 0.085, 4), orangeFur, [0.068, 0.33, 0.13], [0, 0, -0.28]);
  addMesh(catBody, sph(0.016, 8, 6), mat(0x28211f), [-0.04, 0.245, 0.24], [0, 0, 0], { castShadow: false });
  addMesh(catBody, sph(0.016, 8, 6), mat(0x28211f), [0.04, 0.245, 0.24], [0, 0, 0], { castShadow: false });
  addMesh(catBody, sph(0.015, 8, 6), mat(0xff8e9e), [0, 0.215, 0.252], [0, 0, 0], { castShadow: false });
  addMesh(catBody, new THREE.TorusGeometry(0.088, 0.012, 6, 16), mat(0xe35f62), [0, 0.17, 0.12], [Math.PI / 2, 0, 0]);
  addMesh(catBody, sph(0.022, 8, 6), mat(0xffd75e, { metalness: 0.5 }), [0, 0.15, 0.21]);
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.12, -0.17);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.1, -0.09),
    new THREE.Vector3(0, 0.22, -0.06),
    new THREE.Vector3(0, 0.27, 0.01),
  ]);
  addMesh(tailPivot, new THREE.TubeGeometry(tailCurve, 12, 0.024, 8, false), orangeFur, [0, 0, 0]);
  catBody.add(tailPivot);
  catRoot.add(catBody);
  scene.add(catRoot);

  let catJump = 0;
  tagInteractive(registry, catRoot, {
    id: 'cat_tuanzi',
    room: 'living',
    icon: '🐱',
    name: '胖橘猫 · 团子',
    getStatus: () => '在客厅垫子上打呼噜 🐾',
    getDesc: () => '圆滚滚的大橘猫团子，最喜欢窝在客厅晒太阳！点它摸摸头会“喵～”地撒娇哦！',
    focusPos: [-1.1, 1.25, 2.8],
    focusTarget: [-1.32, 0.5, 0.82],
    onClick: () => {
      catJump = 1.0;
      sound.playMeow();
      fx.spawnEmoji(new THREE.Vector3(-1.32, HOUSE.FLOOR1_Y + 0.65, 0.82), '🐾', { count: 3, speed: 0.55 });
      callbacks.showSpeech('团子喵喵叫啦，它最喜欢被棠棠摸摸头！');
    },
  });

  // ==================================================================
  // PER-FRAME CHARACTER & ACTIVITY ANIMATIONS
  // ==================================================================
  function update(dt, elapsed) {
    const k = Math.min(1, dt * 8);
    const musicPlaying = sound.musicPlaying;

    // Blinking
    const blink = (elapsed % 3.8) > 3.68 ? 0.15 : 1.0;
    eyeL.scale.y = activity === 'bed' ? 0.2 : blink;
    eyeR.scale.y = activity === 'bed' ? 0.2 : blink;

    if (activity === 'swing') {
      // Sitting happily on the wooden swing, holding the ropes and kicking feet!
      dollBody.position.y += (-0.15 - dollBody.position.y) * k;
      const kick = Math.sin(elapsed * 2.55) * 0.28;
      leftLegPivot.rotation.set(-1.32 + kick, 0, 0);
      rightLegPivot.rotation.set(-1.32 + kick * 0.9, 0, 0);
      leftArmPivot.rotation.set(-0.45, 0, -1.25);
      rightArmPivot.rotation.set(-0.45, 0, 1.25);
      headGroup.rotation.z = Math.sin(elapsed * 2.55) * 0.08;
    } else if (activity === 'watering') {
      // Standing beside flowerbed holding the pastel-blue watering can & tipping it!
      dollBody.position.y += (0 - dollBody.position.y) * k;
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      // Right arm reaches forward & tilts watering can gently over flowers!
      rightArmPivot.rotation.set(-1.05 + Math.sin(elapsed * 4.2) * 0.14, 0, -0.18);
      leftArmPivot.rotation.set(-0.2, 0, 0.25 + Math.sin(elapsed * 3.5) * 0.12);
      headGroup.rotation.z = Math.sin(elapsed * 3.2) * 0.08;
    } else if (activity === 'sofa') {
      dollBody.position.y += (-0.15 - dollBody.position.y) * k;
      leftLegPivot.rotation.set(-1.35 + Math.sin(elapsed * 3.0) * 0.08, 0, 0);
      rightLegPivot.rotation.set(-1.35 - Math.sin(elapsed * 3.0) * 0.08, 0, 0);
      leftArmPivot.rotation.set(-0.25, 0, 0.25);
      rightArmPivot.rotation.set(-0.25, 0, -0.25);
      headGroup.rotation.z = Math.sin(elapsed * (musicPlaying ? 5.2 : 2.1)) * 0.08;
    } else if (activity === 'horse') {
      dollBody.position.y += (-0.12 - dollBody.position.y) * k;
      leftLegPivot.rotation.set(-0.45, 0, -0.42);
      rightLegPivot.rotation.set(-0.45, 0, 0.42);
      leftArmPivot.rotation.set(-0.85, 0, -0.15);
      rightArmPivot.rotation.set(-0.85, 0, 0.15);
      headGroup.rotation.z = Math.sin(elapsed * 5.2) * 0.08;
    } else if (activity === 'bed') {
      dollBody.position.y += (-0.16 - dollBody.position.y) * k;
      leftLegPivot.rotation.set(-1.4, 0, 0);
      rightLegPivot.rotation.set(-1.4, 0, 0);
      leftArmPivot.rotation.set(-0.45, 0, -0.2);
      rightArmPivot.rotation.set(-0.45, 0, 0.2);
      headGroup.rotation.z = 0.14 + Math.sin(elapsed * 1.4) * 0.03;
    } else {
      // Standing / hopping between rooms / dancing to 《小螺号》!
      leftLegPivot.rotation.x += (0 - leftLegPivot.rotation.x) * k;
      rightLegPivot.rotation.x += (0 - rightLegPivot.rotation.x) * k;
      leftLegPivot.rotation.z += (0 - leftLegPivot.rotation.z) * k;
      rightLegPivot.rotation.z += (0 - rightLegPivot.rotation.z) * k;

      const dist = dollRoot.position.distanceTo(targetPos);
      if (dist > 0.04) {
        if (Math.abs(dollRoot.position.y - targetPos.y) > 0.8) {
          fx.spawnEmoji(new THREE.Vector3(dollRoot.position.x, dollRoot.position.y + 0.6, dollRoot.position.z), '✨', { count: 2, speed: 0.5 });
          dollRoot.position.copy(targetPos);
          fx.spawnEmoji(new THREE.Vector3(targetPos.x, targetPos.y + 0.6, targetPos.z), '✨', { count: 3, speed: 0.55 });
        } else {
          dollRoot.position.lerp(targetPos, Math.min(1, dt * 4.5));
          dollBody.position.y = Math.abs(Math.sin(elapsed * 12)) * 0.11;
        }
      } else if (musicPlaying) {
        // Cute happy dance bounce while 《小螺号》 or any kids song plays!
        dollBody.position.y = Math.abs(Math.sin(elapsed * 7.2)) * 0.065;
      } else {
        dollBody.position.y += (0 - dollBody.position.y) * k;
      }

      if (spinTimer > 0) {
        spinTimer = Math.max(0, spinTimer - dt);
        dollBody.rotation.y += dt * 10.5;
        dollBody.position.y = Math.sin((spinTimer / 0.85) * Math.PI) * 0.22;
      } else {
        dollBody.rotation.y *= 0.85;
        dollRoot.rotation.y += (targetRotY - dollRoot.rotation.y) * Math.min(1, dt * 5);
      }

      headGroup.rotation.z = Math.sin(elapsed * (musicPlaying ? 6.0 : 2.1)) * (musicPlaying ? 0.11 : 0.05);

      if (cheerTimer > 0) {
        cheerTimer = Math.max(0, cheerTimer - dt);
        leftArmPivot.rotation.set(0, 0, -2.2 + Math.sin(elapsed * 16) * 0.35);
        rightArmPivot.rotation.set(0, 0, 2.2 - Math.sin(elapsed * 16) * 0.35);
      } else if (musicPlaying) {
        leftArmPivot.rotation.set(0, 0, -0.55 + Math.sin(elapsed * 7.2) * 0.45);
        rightArmPivot.rotation.set(0, 0, 0.55 + Math.sin(elapsed * 7.2) * 0.45);
      } else {
        leftArmPivot.rotation.x += (0 - leftArmPivot.rotation.x) * k;
        rightArmPivot.rotation.x += (0 - rightArmPivot.rotation.x) * k;
        leftArmPivot.rotation.z += (Math.sin(elapsed * 2.4) * 0.08 - leftArmPivot.rotation.z) * k;
        rightArmPivot.rotation.z += (-Math.sin(elapsed * 2.4) * 0.08 - rightArmPivot.rotation.z) * k;
      }
    }

    // Cat tail wagging & happy meow bounce!
    tailPivot.rotation.z = Math.sin(elapsed * (musicPlaying ? 5.5 : 3.4)) * 0.34;
    if (catJump > 0) {
      catJump = Math.max(0, catJump - dt * 2.4);
      catBody.position.y = 0.12 + Math.abs(Math.sin(catJump * Math.PI * 2)) * 0.24;
      catBody.rotation.x = -Math.sin(catJump * Math.PI) * 0.2;
    } else {
      catBody.position.y = 0.12 + Math.sin(elapsed * 2.6) * 0.008;
      catBody.rotation.x = 0;
    }
  }

  return {
    dollRoot,
    catRoot,
    rightHandMount,
    getActivity: () => activity,
    enterActivity,
    leaveActivity,
    moveToRoom,
    cycleDress,
    update,
  };
}
