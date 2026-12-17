import * as THREE from 'three';
import { DOLL_SPOTS2, HOUSE2 } from './constants.js';
import { addMesh, cyl, mat, sph, tagInteractive } from '../src/helpers.js';
import { sound2 } from './audio.js';

export function buildCharacters2(scene, registry, fx, callbacks) {
  // ==================================================================
  // 1. 小棠棠 (HOUSE 2 EDITION — 6 Brand-New Outfits + Shower Cap + 15+ Activity Poses!)
  // ==================================================================
  const dollRoot = new THREE.Group();
  const startSpot = DOLL_SPOTS2.front_garden;
  dollRoot.position.set(startSpot.x, startSpot.y, startSpot.z);
  dollRoot.rotation.y = startSpot.rotY;

  const dollBody = new THREE.Group();
  const skinMat = mat(0xffe0c8, { roughness: 0.55 });
  const hairMat = mat(0x523426, { roughness: 0.72 });

  const outfits = [
    { name: '海滨蓝白水手裙 🌊', color: 0x62b4eb, bow: 0xf26b7a },
    { name: '彩虹糖果蓬蓬裙 🌈', color: 0xff9ec4, bow: 0xffe066 },
    { name: '薄荷恐龙小卫衣 🦕', color: 0x7fdcc0, bow: 0x55b89a },
    { name: '草莓甜品师围裙 🍓', color: 0xff8498, bow: 0xffffff },
    { name: '梦幻星空小礼服 🌌', color: 0x9b8cf5, bow: 0xffe066 },
    { name: '向日葵阳光背带裙 🌻', color: 0xffcf54, bow: 0xf28b50 },
  ];
  let outfitIdx = 0;
  const dressMat = new THREE.MeshStandardMaterial({ color: outfits[0].color, roughness: 0.62 });
  const bowMat = new THREE.MeshStandardMaterial({ color: outfits[0].bow, roughness: 0.52 });

  const makeLeg = (lx) => {
    const piv = new THREE.Group();
    piv.position.set(lx, 0.22, 0);
    addMesh(piv, cyl(0.032, 0.028, 0.18, 10), mat(0xffffff), [0, -0.1, 0]);
    addMesh(piv, sph(0.042, 10, 8), mat(0x4e8ec7), [0, -0.185, 0.015], [0, 0, 0], { scale: [0.9, 0.7, 1.3] });
    dollBody.add(piv);
    return piv;
  };
  const leftLegPivot = makeLeg(-0.068);
  const rightLegPivot = makeLeg(0.068);

  addMesh(dollBody, new THREE.ConeGeometry(0.185, 0.36, 16), dressMat, [0, 0.36, 0]);
  addMesh(dollBody, cyl(0.095, 0.115, 0.12, 14), dressMat, [0, 0.52, 0]);
  addMesh(dollBody, cyl(0.098, 0.11, 0.035, 14), mat(0xffffff), [0, 0.57, 0]);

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

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0);
  addMesh(headGroup, sph(0.165, 18, 14), skinMat, [0, 0, 0]);
  addMesh(headGroup, new THREE.SphereGeometry(0.175, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat, [0, 0.02, -0.015]);
  addMesh(headGroup, sph(0.168, 16, 10), hairMat, [0, 0.01, -0.04]);
  const hairBuns = [];
  [-0.165, 0.165].forEach((bx) => {
    const b1 = addMesh(headGroup, sph(0.072, 12, 10), hairMat, [bx, 0.12, -0.02]);
    const b2 = addMesh(headGroup, sph(0.036, 8, 6), bowMat, [bx * 0.92, 0.165, 0.04], [0, 0, 0], { scale: [1.3, 0.85, 0.8] });
    hairBuns.push(b1, b2);
  });

  // Adorable Yellow Ducky Shower Cap (automatically pops on when showering or taking bubble bath!)
  const showerCap = new THREE.Group();
  addMesh(showerCap, new THREE.SphereGeometry(0.195, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(0xffe054, { roughness: 0.4 }), [0, 0.02, -0.01]);
  addMesh(showerCap, new THREE.TorusGeometry(0.185, 0.022, 8, 18), mat(0xffffff), [0, 0.03, -0.01], [Math.PI / 2, 0, 0]);
  showerCap.visible = false;
  headGroup.add(showerCap);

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

  // Activity State Machine
  const targetPos = new THREE.Vector3(startSpot.x, startSpot.y, startSpot.z);
  let targetRotY = startSpot.rotY;
  let activity = 'idle';
  let onLeaveCleanup = null;
  let cheerTimer = 0;
  let spinTimer = 0;

  function setShowerCap(on) {
    showerCap.visible = on;
    hairBuns.forEach((b) => { b.visible = !on; });
  }

  function leaveActivity() {
    setShowerCap(false);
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

  function enterActivity(type, { mount = null, pos = null, rotY = 0, onLeave = null, cap = false } = {}) {
    leaveActivity();
    activity = type;
    onLeaveCleanup = onLeave;
    setShowerCap(cap);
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
    const sp = DOLL_SPOTS2[roomKey];
    if (!sp) return;
    leaveActivity();
    targetPos.set(sp.x, sp.y, sp.z);
    targetRotY = sp.rotY;
    if (cheer) cheerTimer = 1.3;
  }

  function cycleOutfit() {
    outfitIdx = (outfitIdx + 1) % outfits.length;
    const o = outfits[outfitIdx];
    dressMat.color.setHex(o.color);
    bowMat.color.setHex(o.bow);
    spinTimer = 0.9;
    sound2.playChime([587.33, 739.99, 880, 1174.66], 0.06, 0.11);
    const wp = new THREE.Vector3();
    dollRoot.getWorldPosition(wp);
    fx.spawnEmoji(wp.clone().add(new THREE.Vector3(0, 0.9, 0)), '👗', { count: 4, speed: 0.6 });
    callbacks.showSpeech(`换上新款 ${o.name} 啦，好漂亮呀！`);
  }

  tagInteractive(registry, dollRoot, {
    id: 'doll_tangtang',
    room: 'front_garden',
    icon: '👧',
    name: '小主人 · 棠棠（2代）',
    getStatus: () => `穿着 ${outfits[outfitIdx].name}`,
    getDesc: () => '住在三层海滨娃娃屋的小棠棠！会坐电梯、上厕所冲水、淋浴泡澡、走上四面阳台看风景，还能玩后院全部 8 大游乐设施！',
    getFocus: () => {
      const wp = new THREE.Vector3();
      dollRoot.getWorldPosition(wp);
      return { pos: [wp.x, wp.y + 1.2, wp.z + 2.65], target: [wp.x, wp.y + 0.55, wp.z] };
    },
    onClick: () => {
      cheerTimer = 1.3;
      if (activity === 'idle' || activity === 'boutique') spinTimer = 0.75;
      sound2.playChime([523.25, 659.25, 783.99, 1046.5], 0.055, 0.1);
      const wp = new THREE.Vector3();
      dollRoot.getWorldPosition(wp);
      fx.spawnEmoji(wp.clone().add(new THREE.Vector3(0, 0.95, 0)), '💖', { count: 3, speed: 0.55 });
      callbacks.showSpeech('欢迎来到我的三层海滨大洋房！后院游乐场有摩天轮和滑梯，二楼还有泡泡浴室哦！');
    },
    actions: [
      { label: '👗 换一套新衣服', onClick: () => cycleOutfit() },
      { label: '🐚 听《小螺号》', onClick: () => callbacks.playSong(0) },
      { label: '🎡 去后院游乐场', onClick: () => { moveToRoom('playground'); callbacks.selectRoom('playground'); } },
    ],
  });

  // ==================================================================
  // 2. FLUFFY WHITE BICHON PUPPY: 小比熊「棉花糖」 (`id: 'dog_cotton'`)
  // ==================================================================
  const dogRoot = new THREE.Group();
  dogRoot.position.set(-1.35, HOUSE2.GROUND_Y, 4.75);
  dogRoot.rotation.y = 0.45;
  const dogBody = new THREE.Group();
  const whiteFluff = mat(0xfffdf9, { roughness: 0.95 });
  addMesh(dogBody, sph(0.15, 14, 12), whiteFluff, [0, 0.18, 0], [0, 0, 0], { scale: [0.95, 0.9, 1.25] });
  addMesh(dogBody, sph(0.14, 14, 12), whiteFluff, [0, 0.31, 0.15]); // super fluffy round Bichon head!
  addMesh(dogBody, sph(0.055, 10, 8), whiteFluff, [-0.11, 0.28, 0.14]);
  addMesh(dogBody, sph(0.055, 10, 8), whiteFluff, [0.11, 0.28, 0.14]);
  addMesh(dogBody, sph(0.018, 8, 6), mat(0x221d1c), [-0.045, 0.33, 0.27], [0, 0, 0], { castShadow: false });
  addMesh(dogBody, sph(0.018, 8, 6), mat(0x221d1c), [0.045, 0.33, 0.27], [0, 0, 0], { castShadow: false });
  addMesh(dogBody, sph(0.02, 8, 6), mat(0x221d1c), [0, 0.30, 0.285], [0, 0, 0], { castShadow: false });
  addMesh(dogBody, new THREE.TorusGeometry(0.095, 0.016, 6, 14), mat(0x62b4eb), [0, 0.24, 0.11], [Math.PI / 2, 0, 0]); // coastal blue collar!
  [[-0.07, -0.09], [0.07, -0.09], [-0.07, 0.09], [0.07, 0.09]].forEach(([lx, lz]) => {
    addMesh(dogBody, cyl(0.032, 0.03, 0.12, 8), whiteFluff, [lx, 0.06, lz]);
  });
  const dogTail = addMesh(dogBody, sph(0.055, 8, 6), whiteFluff, [0, 0.26, -0.18]);
  dogRoot.add(dogBody);
  scene.add(dogRoot);

  let dogJump = 0;
  tagInteractive(registry, dogRoot, {
    id: 'dog_cotton',
    room: 'front_garden',
    icon: '🐶',
    name: '小比熊犬 · 棉花糖',
    getStatus: () => '在前花园摇尾巴迎接客人 🐾',
    getDesc: () => '二代娃娃屋的新小伙伴！毛茸茸的白色小比熊棉花糖，点它会汪汪叫着蹦起来！',
    focusPos: [-1.1, 1.25, 7.2],
    focusTarget: [-1.35, 0.35, 4.75],
    onClick: () => {
      dogJump = 1.0;
      sound2.playBark();
      fx.spawnEmoji(new THREE.Vector3(-1.35, 0.72, 4.75), '🐾', { count: 3, speed: 0.55 });
      callbacks.showSpeech('汪汪！棉花糖摇着小尾巴欢迎你来棠棠的新家玩🐶');
    },
  });

  // ==================================================================
  // PER-FRAME POSES & ANIMATIONS
  // ==================================================================
  const sitTypes = new Set(['toilet', 'bathtub', 'piano', 'teepee', 'egg_chair', 'ferris', 'seesaw', 'spinner', 'sandbox', 'slide', 'swing']);

  function update(dt, elapsed) {
    const k = Math.min(1, dt * 8);
    const musicOn = sound2.musicPlaying;
    const blink = (elapsed % 3.8) > 3.68 ? 0.15 : 1.0;
    eyeL.scale.y = blink;
    eyeR.scale.y = blink;

    if (activity === 'bed') {
      dollBody.position.y += (0.14 - dollBody.position.y) * k;
      dollBody.rotation.x += (-Math.PI / 2 - dollBody.rotation.x) * k;
      dollBody.rotation.y *= 0.85;
      leftLegPivot.rotation.set(0.08, 0, 0);
      rightLegPivot.rotation.set(-0.08, 0, 0);
      leftArmPivot.rotation.set(-0.35, 0, 0.25);
      rightArmPivot.rotation.set(-0.35, 0, -0.25);
      headGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.05;
    } else if (activity === 'trampoline') {
      dollBody.rotation.x += (0 - dollBody.rotation.x) * k;
      // High joyful trampoline jumping + mid-air spin!
      const wave = Math.abs(Math.sin(elapsed * 3.25));
      dollBody.position.y = wave * 0.95;
      dollBody.rotation.y = elapsed * 2.4;
      leftLegPivot.rotation.set(wave > 0.5 ? -0.5 : 0, 0, -0.22 * wave);
      rightLegPivot.rotation.set(wave > 0.5 ? -0.5 : 0, 0, 0.22 * wave);
      leftArmPivot.rotation.set(0, 0, -2.4);
      rightArmPivot.rotation.set(0, 0, 2.4);
    } else if (activity === 'slide') {
      dollBody.position.y = -0.14;
      leftLegPivot.rotation.set(-1.35, 0, 0);
      rightLegPivot.rotation.set(-1.35, 0, 0);
      leftArmPivot.rotation.set(0, 0, -2.2);
      rightArmPivot.rotation.set(0, 0, 2.2);
    } else if (activity === 'horse') {
      dollBody.position.y = -0.12;
      leftLegPivot.rotation.set(-0.45, 0, -0.42);
      rightLegPivot.rotation.set(-0.45, 0, 0.42);
      leftArmPivot.rotation.set(-0.85, 0, -0.15);
      rightArmPivot.rotation.set(-0.85, 0, 0.15);
    } else if (sitTypes.has(activity)) {
      dollBody.position.y += (-0.15 - dollBody.position.y) * k;
      const kick = activity === 'swing' ? Math.sin(elapsed * 2.65) * 0.3 : Math.sin(elapsed * 3) * 0.08;
      leftLegPivot.rotation.set(-1.32 + kick, 0, 0);
      rightLegPivot.rotation.set(-1.32 + (activity === 'swing' ? kick * 0.9 : -kick), 0, 0);
      if (activity === 'swing') {
        leftArmPivot.rotation.set(-0.45, 0, -1.25);
        rightArmPivot.rotation.set(-0.45, 0, 1.25);
      } else if (activity === 'piano') {
        leftArmPivot.rotation.set(-1.1 + Math.sin(elapsed * 14) * 0.18, 0, 0.15);
        rightArmPivot.rotation.set(-1.1 + Math.cos(elapsed * 14) * 0.18, 0, -0.15);
      } else if (activity === 'bathtub') {
        leftArmPivot.rotation.set(-0.5, 0, -0.6 + Math.sin(elapsed * 6) * 0.3);
        rightArmPivot.rotation.set(-0.5, 0, 0.6 - Math.sin(elapsed * 6) * 0.3);
      } else {
        leftArmPivot.rotation.set(-0.35, 0, 0.2);
        rightArmPivot.rotation.set(-0.35, 0, -0.2);
      }
      headGroup.rotation.z = Math.sin(elapsed * 2.5) * 0.08;
    } else if (activity === 'watering') {
      dollBody.position.y += (0 - dollBody.position.y) * k;
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      rightArmPivot.rotation.set(-1.05 + Math.sin(elapsed * 4.2) * 0.14, 0, -0.18);
      leftArmPivot.rotation.set(-0.2, 0, 0.25);
    } else if (activity === 'shower') {
      dollBody.position.y = Math.abs(Math.sin(elapsed * 5)) * 0.04;
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      leftArmPivot.rotation.set(-0.3, 0, -1.6 + Math.sin(elapsed * 7) * 0.35);
      rightArmPivot.rotation.set(-0.3, 0, 1.6 - Math.sin(elapsed * 7) * 0.35);
    } else if (activity === 'easel') {
      dollBody.position.y = 0;
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      rightArmPivot.rotation.set(-1.1 + Math.sin(elapsed * 8) * 0.3, 0, -0.25);
      leftArmPivot.rotation.set(-0.2, 0, 0.2);
    } else if (activity === 'balcony' || activity === 'elevator' || activity === 'telescope' || activity === 'boutique') {
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      if (spinTimer > 0) {
        spinTimer = Math.max(0, spinTimer - dt);
        dollBody.rotation.y += dt * 10;
        dollBody.position.y = Math.sin((spinTimer / 0.9) * Math.PI) * 0.2;
      } else {
        dollBody.rotation.y *= 0.85;
        dollBody.position.y = musicOn ? Math.abs(Math.sin(elapsed * 7)) * 0.05 : 0;
      }
      if (activity === 'balcony') {
        rightArmPivot.rotation.set(0, 0, 2.25 + Math.sin(elapsed * 8) * 0.35);
        leftArmPivot.rotation.set(-0.35, 0, 0.2);
      } else {
        leftArmPivot.rotation.set(0, 0, Math.sin(elapsed * 2.5) * 0.12);
        rightArmPivot.rotation.set(0, 0, -Math.sin(elapsed * 2.5) * 0.12);
      }
    } else {
      // Standing / hopping / dancing!
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      const dist = dollRoot.position.distanceTo(targetPos);
      if (dist > 0.04) {
        if (Math.abs(dollRoot.position.y - targetPos.y) > 0.8) {
          dollRoot.position.copy(targetPos);
        } else {
          dollRoot.position.lerp(targetPos, Math.min(1, dt * 4.8));
          dollBody.position.y = Math.abs(Math.sin(elapsed * 12)) * 0.11;
        }
      } else if (musicOn) {
        dollBody.position.y = Math.abs(Math.sin(elapsed * 7.2)) * 0.065;
      } else {
        dollBody.position.y += (0 - dollBody.position.y) * k;
      }

      if (spinTimer > 0) {
        spinTimer = Math.max(0, spinTimer - dt);
        dollBody.rotation.y += dt * 10.5;
      } else {
        dollBody.rotation.y *= 0.85;
        dollRoot.rotation.y += (targetRotY - dollRoot.rotation.y) * Math.min(1, dt * 5);
      }
      headGroup.rotation.z = Math.sin(elapsed * (musicOn ? 6.0 : 2.1)) * (musicOn ? 0.11 : 0.05);
      if (cheerTimer > 0) {
        cheerTimer = Math.max(0, cheerTimer - dt);
        leftArmPivot.rotation.set(0, 0, -2.2 + Math.sin(elapsed * 16) * 0.35);
        rightArmPivot.rotation.set(0, 0, 2.2 - Math.sin(elapsed * 16) * 0.35);
      } else if (musicOn) {
        leftArmPivot.rotation.set(0, 0, -0.55 + Math.sin(elapsed * 7.2) * 0.45);
        rightArmPivot.rotation.set(0, 0, 0.55 + Math.sin(elapsed * 7.2) * 0.45);
      } else {
        leftArmPivot.rotation.set(0, 0, Math.sin(elapsed * 2.4) * 0.08);
        rightArmPivot.rotation.set(0, 0, -Math.sin(elapsed * 2.4) * 0.08);
      }
    }

    // Bichon puppy tail wag & bounce!
    dogTail.position.x = Math.sin(elapsed * 10) * 0.04;
    if (dogJump > 0) {
      dogJump = Math.max(0, dogJump - dt * 2.4);
      dogBody.position.y = Math.abs(Math.sin(dogJump * Math.PI * 2)) * 0.28;
    } else {
      dogBody.position.y = Math.sin(elapsed * 3) * 0.01;
    }
  }

  return {
    dollRoot,
    dogRoot,
    rightHandMount,
    getActivity: () => activity,
    enterActivity,
    leaveActivity,
    moveToRoom,
    cycleOutfit,
    update,
  };
}
