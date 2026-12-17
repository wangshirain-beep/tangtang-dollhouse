import * as THREE from 'three';
import { HOUSE2 } from './constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../src/helpers.js';
import {
  createBathTileTexture,
  createBlueRoofTexture,
  createCafeFloorTexture,
  createNordicWoodTexture,
  createRainbowWallpaper,
  createSignboard2Texture,
  createStarryWallpaper,
} from './textures.js';
import { sound2 } from './audio.js';

export function buildHouse2Structure(scene, registry, fx, callbacks) {
  const houseGroup = new THREE.Group();
  scene.add(houseGroup);

  const whiteStucco = mat(0xfcfdff, { roughness: 0.72 });
  const coastalBlue = mat(0x69a8de, { roughness: 0.52 });
  const mintTrim = mat(0x9be0d0, { roughness: 0.55 });
  const trimWhite = mat(0xffffff, { roughness: 0.55 });
  const brass = mat(0xe0b95f, { metalness: 0.62, roughness: 0.28 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xcbeeff,
    roughness: 0.1,
    metalness: 0.12,
    transparent: true,
    opacity: 0.36,
  });

  // ==================================================================
  // 1. FOUNDATION, FRONT MARBLE VERANDA & BACK PLAYGROUND STEPS
  // ==================================================================
  addMesh(houseGroup, box(11.4, HOUSE2.FLOOR1_Y, 4.96), mat(0xeef3f8, { roughness: 0.78 }), [0, HOUSE2.FLOOR1_Y / 2, -0.2]);
  // Front veranda + steps
  addMesh(houseGroup, box(11.4, HOUSE2.FLOOR1_Y, 1.15), mat(0xf5efe6, { roughness: 0.65 }), [0, HOUSE2.FLOOR1_Y / 2, 2.75]);
  addMesh(houseGroup, box(2.6, 0.14, 0.44), coastalBlue, [0, 0.07, 3.5]);
  addMesh(houseGroup, box(2.3, 0.07, 0.36), mat(0xd8ecfa), [0, 0.035, 3.85]);

  // Back garden porch steps leading straight out into Backyard Playground!
  addMesh(houseGroup, box(2.8, HOUSE2.FLOOR1_Y, 0.75), mat(0xf5efe6), [0, HOUSE2.FLOOR1_Y / 2, -2.96]);
  addMesh(houseGroup, box(2.4, 0.12, 0.4), coastalBlue, [0, 0.06, -3.45]);

  // Front porch low coastal railings flanking the steps
  const buildPorchRail = (x1, x2) => {
    const len = x2 - x1;
    const cx = (x1 + x2) / 2;
    addMesh(houseGroup, box(len, 0.07, 0.07), trimWhite, [cx, HOUSE2.FLOOR1_Y + 0.54, 3.26]);
    addMesh(houseGroup, box(len, 0.05, 0.05), coastalBlue, [cx, HOUSE2.FLOOR1_Y + 0.14, 3.26]);
    const n = Math.max(3, Math.round(len / 0.44));
    for (let i = 0; i <= n; i++) {
      const px = x1 + (i / n) * len;
      const c = i === 0 || i === n;
      addMesh(houseGroup, box(c ? 0.09 : 0.04, c ? 0.62 : 0.44, c ? 0.09 : 0.04), trimWhite, [px, HOUSE2.FLOOR1_Y + 0.32, 3.26]);
      if (c) addMesh(houseGroup, sph(0.065, 8, 6), coastalBlue, [px, HOUSE2.FLOOR1_Y + 0.65, 3.26]);
    }
  };
  buildPorchRail(-5.5, -1.35);
  buildPorchRail(1.35, 5.5);

  // ==================================================================
  // 2. THREE FLOOR SLABS + ROOM FLOORS (With Center Elevator Shaft Cutout!)
  // ==================================================================
  const f1LeftFloor = new THREE.MeshStandardMaterial({ map: createNordicWoodTexture('#F3EAD8', '#DCD0BA', 3, 3), roughness: 0.58 });
  const f1RightFloor = new THREE.MeshStandardMaterial({ map: createCafeFloorTexture(3.5, 3.5), roughness: 0.42 });
  const f2LeftFloor = new THREE.MeshStandardMaterial({ map: createBathTileTexture(4, 4), roughness: 0.32 });
  const f2RightFloor = new THREE.MeshStandardMaterial({ map: createNordicWoodTexture('#F6E8D8', '#E2CEB8', 3, 3), roughness: 0.58 });
  const f3LeftFloor = new THREE.MeshStandardMaterial({ map: createNordicWoodTexture('#DCE6F5', '#BACAE4', 3, 3), roughness: 0.6 });
  const f3RightFloor = new THREE.MeshStandardMaterial({ map: createNordicWoodTexture('#FBF0E6', '#E8D5C5', 3, 3), roughness: 0.58 });

  // 1F Room Floor Overlays
  addMesh(houseGroup, box(4.72, 0.02, 4.64), f1LeftFloor, [-3.08, HOUSE2.FLOOR1_Y + 0.002, -0.12], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(4.72, 0.02, 4.64), f1RightFloor, [3.08, HOUSE2.FLOOR1_Y + 0.002, -0.12], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(1.36, 0.02, 4.64), mat(0xeef6fc), [0, HOUSE2.FLOOR1_Y + 0.002, -0.12], [0, 0, 0], { castShadow: false });

  // Helper to build inter-floor structural slab (leaving clean open elevator shaft at X ∈ [-0.66, 0.66], Z ∈ [-2.35, -0.82])
  const buildFloorSlab = (yTop, leftMat, rightMat) => {
    const slabY = yTop - 0.08;
    // Left half slab (X: -5.6 .. -0.66)
    addMesh(houseGroup, box(4.94, 0.16, 4.84), trimWhite, [-3.13, slabY, -0.2]);
    // Right half slab (X: +0.66 .. +5.6)
    addMesh(houseGroup, box(4.94, 0.16, 4.84), trimWhite, [3.13, slabY, -0.2]);
    // Front bridge in front of elevator shaft (X: -0.66 .. +0.66, Z: -0.82 .. +2.22)
    addMesh(houseGroup, box(1.34, 0.16, 3.04), trimWhite, [0, slabY, 0.7]);
    // Room finish floors
    addMesh(houseGroup, box(4.72, 0.02, 4.64), leftMat, [-3.08, yTop + 0.002, -0.12], [0, 0, 0], { castShadow: false });
    addMesh(houseGroup, box(4.72, 0.02, 4.64), rightMat, [3.08, yTop + 0.002, -0.12], [0, 0, 0], { castShadow: false });
    // Exterior sky-blue decorative floor trim band
    addMesh(houseGroup, box(11.42, 0.18, 0.14), coastalBlue, [0, slabY, 2.25]);
    addMesh(houseGroup, box(11.42, 0.18, 0.14), coastalBlue, [0, slabY, -2.62]);
  };
  buildFloorSlab(HOUSE2.FLOOR2_Y, f2LeftFloor, f2RightFloor);
  buildFloorSlab(HOUSE2.FLOOR3_Y, f3LeftFloor, f3RightFloor);

  // 3F Ceiling Slab (Y: 8.42 -> 8.54)
  addMesh(houseGroup, box(11.4, 0.14, 4.86), trimWhite, [0, 8.48, -0.2]);
  addMesh(houseGroup, box(11.44, 0.16, 0.14), coastalBlue, [0, 8.48, 2.25]);

  // Crisp White Corner Columns on Front Cutaway
  [-5.52, -0.72, 0.72, 5.52].forEach((px) => {
    addMesh(houseGroup, box(0.14, 8.24, 0.14), trimWhite, [px, 4.34, 2.22]);
  });

  // House 2 Carved Coastal Signboard ("★ 棠棠的娃娃屋 · 2代 ★") + Glowing Porch Lanterns
  addMesh(houseGroup, box(2.84, 0.56, 0.12), coastalBlue, [0, 2.94, 2.34]);
  addMesh(
    houseGroup,
    box(2.7, 0.46, 0.03),
    new THREE.MeshStandardMaterial({ map: createSignboard2Texture(), roughness: 0.45 }),
    [0, 2.94, 2.41],
    [0, 0, 0],
    { castShadow: false }
  );

  // Glowing Front & Back Welcome Lanterns!
  const porchLanternMats = [];
  const porchLights = [];
  [[0, 2.54, 2.42, 0, 2.4, 3.0], [0, 2.54, -2.72, 0, 2.4, -3.4]].forEach(([x, y, z, lx, ly, lz]) => {
    const pm = new THREE.MeshStandardMaterial({ color: 0xfff7dc, emissive: 0xffcb66, emissiveIntensity: 0.2, roughness: 0.25 });
    porchLanternMats.push(pm);
    addMesh(houseGroup, sph(0.1, 10, 8), pm, [x, y, z], [0, 0, 0], { castShadow: false });
    const pl = new THREE.PointLight(0xffd284, 0, 6.2, 1.6);
    pl.position.set(lx, ly, lz);
    houseGroup.add(pl);
    porchLights.push(pl);
  });

  // ==================================================================
  // 3. REAL PUSH-OPEN DOUBLE CASEMENT WINDOWS (Cut-out wall openings!)
  // Clicking any window pushes both hinged panes wide open outward to see the scenery!
  // ==================================================================
  const pushWindows = [];

  function buildPushOpenWindow(id, name, pos, rotY, w = 1.24, h = 1.08, shutterColor = 0x7cb9e8, focusOffset = [0, 0.2, 3.2]) {
    const wg = new THREE.Group();
    wg.position.set(...pos);
    wg.rotation.y = rotY;

    const ft = 0.08;
    // White outer casing frame around real cut-out aperture
    addMesh(wg, box(w + ft * 2, ft, 0.22), trimWhite, [0, h / 2 + ft / 2, 0]);
    addMesh(wg, box(w + ft * 2, ft, 0.26), trimWhite, [0, -h / 2 - ft / 2, 0]); // deeper sill
    addMesh(wg, box(ft, h, 0.22), trimWhite, [-w / 2 - ft / 2, 0, 0]);
    addMesh(wg, box(ft, h, 0.22), trimWhite, [w / 2 + ft / 2, 0, 0]);

    // Decorative coastal flowerbox beneath sill on exterior (-Z side of local frame!)
    addMesh(wg, box(w + 0.12, 0.18, 0.24), trimWhite, [0, -h / 2 - 0.16, -0.18]);
    const fCols = [0xff8fab, 0xffe066, 0xc39bf5, 0xffa8c5, 0x99e2d0];
    for (let i = 0; i < 5; i++) {
      const fx = -w / 2 + 0.14 + (i / 4) * (w - 0.28);
      addMesh(wg, sph(0.08, 8, 6), mat(0x5fa85a), [fx, -h / 2 - 0.05, -0.2]);
      addMesh(wg, sph(0.06, 8, 6), mat(fCols[i % fCols.length]), [fx, -h / 2 + 0.02, -0.22]);
    }

    // Left & Right Hinged Outward-Pushing Glass Casement Sashes (hinged on exterior edges!)
    const leafW = w / 2 - 0.01;
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-w / 2, 0, -0.06);
    addMesh(leftPivot, box(leafW, 0.055, 0.045), mat(shutterColor), [leafW / 2, h / 2 - 0.03, 0]);
    addMesh(leftPivot, box(leafW, 0.055, 0.045), mat(shutterColor), [leafW / 2, -h / 2 + 0.03, 0]);
    addMesh(leftPivot, box(0.055, h, 0.045), mat(shutterColor), [0.03, 0, 0]);
    addMesh(leftPivot, box(0.055, h, 0.045), mat(shutterColor), [leafW - 0.03, 0, 0]);
    addMesh(leftPivot, box(leafW, 0.03, 0.04), trimWhite, [leafW / 2, 0, 0]);
    addMesh(leftPivot, box(leafW - 0.08, h - 0.08, 0.016), glassMat, [leafW / 2, 0, 0], [0, 0, 0], { castShadow: false });
    addMesh(leftPivot, sph(0.022, 8, 6), brass, [leafW - 0.06, 0, 0.035]);
    wg.add(leftPivot);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(w / 2, 0, -0.06);
    addMesh(rightPivot, box(leafW, 0.055, 0.045), mat(shutterColor), [-leafW / 2, h / 2 - 0.03, 0]);
    addMesh(rightPivot, box(leafW, 0.055, 0.045), mat(shutterColor), [-leafW / 2, -h / 2 + 0.03, 0]);
    addMesh(rightPivot, box(0.055, h, 0.045), mat(shutterColor), [-0.03, 0, 0]);
    addMesh(rightPivot, box(0.055, h, 0.045), mat(shutterColor), [-leafW + 0.03, 0, 0]);
    addMesh(rightPivot, box(leafW, 0.03, 0.04), trimWhite, [-leafW / 2, 0, 0]);
    addMesh(rightPivot, box(leafW - 0.08, h - 0.08, 0.016), glassMat, [-leafW / 2, 0, 0], [0, 0, 0], { castShadow: false });
    addMesh(rightPivot, sph(0.022, 8, 6), brass, [-leafW + 0.06, 0, 0.035]);
    wg.add(rightPivot);

    addHitBox(wg, w + 0.2, h + 0.2, 0.45, [0, 0, 0]);
    houseGroup.add(wg);

    const state = { id, open: false, leftPivot, rightPivot };
    pushWindows.push(state);

    const toggle = () => {
      state.open = !state.open;
      sound2.playWindowOpen(state.open);
      if (state.open) {
        callbacks.discover('window_open');
        const wp = new THREE.Vector3();
        wg.getWorldPosition(wp);
        fx.spawnEmoji(wp, '🍃', { count: 3, spread: 0.6, speed: 0.45 });
        callbacks.showSpeech(`${name}向外推开啦！窗外的风景和海风真舒服～🪟`);
      }
    };

    const wpVec = new THREE.Vector3(...pos);
    const foVec = new THREE.Vector3(...focusOffset).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    tagInteractive(registry, wg, {
      id,
      room: 'house',
      icon: '🪟',
      name,
      getStatus: () => (state.open ? '双扇窗已推开看风景 🍃' : '窗户已关上'),
      getDesc: () => '欧式双扇可推开观景窗！点一下就能把两扇窗向外推开，透进微风并欣赏屋外的花园和游乐场风景！',
      focusPos: [wpVec.x + foVec.x, wpVec.y + foVec.y, wpVec.z + foVec.z],
      focusTarget: pos,
      onClick: toggle,
      actions: [{ label: '🪟 推开 / 关上窗户', onClick: toggle }],
    });
  }

  // Helper to build a room wall panel with a genuine centered rectangular window cutout!
  function buildWallWithHole(xStart, xEnd, yBot, yTop, zCenter, holeX, holeY, holeW, holeH, extMat, intMat, faceBack = true) {
    const t = 0.14;
    const h = yTop - yBot;
    const wLeft = (holeX - holeW / 2) - xStart;
    const wRight = xEnd - (holeX + holeW / 2);
    const hBot = (holeY - holeH / 2) - yBot;
    const hTop = yTop - (holeY + holeH / 2);
    const addSeg = (cx, cy, sw, sh) => {
      if (sw <= 0.02 || sh <= 0.02) return;
      addMesh(houseGroup, box(sw, sh, t), extMat, [cx, cy, zCenter]);
      if (intMat) {
        addMesh(houseGroup, box(sw, sh, 0.025), intMat, [cx, cy, zCenter + (faceBack ? 0.078 : -0.078)], [0, 0, 0], { castShadow: false });
      }
    };
    addSeg(xStart + wLeft / 2, yBot + h / 2, wLeft, h);
    addSeg(xEnd - wRight / 2, yBot + h / 2, wRight, h);
    addSeg(holeX, yBot + hBot / 2, holeW, hBot);
    addSeg(holeX, yTop - hTop / 2, holeW, hTop);
  }

  // ==================================================================
  // 4. BACK WALL (With Genuine Window Openings on 1F/2F + Back Balcony French Door on 3F!)
  // ==================================================================
  const f1LeftWall = mat(0xeef8fd, { roughness: 0.8 });
  const f1RightWall = mat(0xfff5f7, { roughness: 0.8 });
  const f2LeftWall = new THREE.MeshStandardMaterial({ map: createBathTileTexture(3, 2), roughness: 0.35 });
  const f2RightWall = mat(0xfff8ec, { roughness: 0.8 });
  const f3LeftWall = new THREE.MeshStandardMaterial({ map: createStarryWallpaper(), roughness: 0.78 });
  const f3RightWall = new THREE.MeshStandardMaterial({ map: createRainbowWallpaper(), roughness: 0.82 });

  // 1F Back Wall (Left Aquarium Room + Center Back Door to Playground + Right Bakery Cafe)
  buildWallWithHole(-5.56, -0.72, HOUSE2.FLOOR1_Y, HOUSE2.CEIL1_Y, -2.54, -3.15, HOUSE2.FLOOR1_Y + 1.55, 1.24, 1.06, whiteStucco, f1LeftWall);
  buildWallWithHole(0.72, 5.56, HOUSE2.FLOOR1_Y, HOUSE2.CEIL1_Y, -2.54, 3.15, HOUSE2.FLOOR1_Y + 1.55, 1.24, 1.06, whiteStucco, f1RightWall);
  // Center 1F Back wall behind elevator shaft (glass panoramic panel so you see backyard from elevator!)
  addMesh(houseGroup, box(1.44, 2.62, 0.06), glassMat, [0, HOUSE2.FLOOR1_Y + 1.31, -2.54], [0, 0, 0], { castShadow: false });
  buildPushOpenWindow('win_1f_l', '1F 钢琴厅后窗', [-3.15, HOUSE2.FLOOR1_Y + 1.55, -2.54], 0, 1.24, 1.06, 0x7cb9e8);
  buildPushOpenWindow('win_1f_r', '1F 甜品坊后窗', [3.15, HOUSE2.FLOOR1_Y + 1.55, -2.54], 0, 1.24, 1.06, 0xf6a6b8);

  // 2F Back Wall (Left Bathroom + Center Glass Shaft + Right Art Studio)
  buildWallWithHole(-5.56, -0.72, HOUSE2.FLOOR2_Y, HOUSE2.CEIL2_Y, -2.54, -3.15, HOUSE2.FLOOR2_Y + 1.55, 1.18, 1.02, whiteStucco, f2LeftWall);
  buildWallWithHole(0.72, 5.56, HOUSE2.FLOOR2_Y, HOUSE2.CEIL2_Y, -2.54, 3.15, HOUSE2.FLOOR2_Y + 1.55, 1.24, 1.06, whiteStucco, f2RightWall);
  addMesh(houseGroup, box(1.44, 2.62, 0.06), glassMat, [0, HOUSE2.FLOOR2_Y + 1.31, -2.54], [0, 0, 0], { castShadow: false });
  buildPushOpenWindow('win_2f_l', '2F 浴室观景窗', [-3.15, HOUSE2.FLOOR2_Y + 1.55, -2.54], 0, 1.18, 1.02, 0x8ad8d0);
  buildPushOpenWindow('win_2f_r', '2F 画室观景窗', [3.15, HOUSE2.FLOOR2_Y + 1.55, -2.54], 0, 1.24, 1.06, 0xf7cf74);

  // 3F Back Wall (with Wide Open French Doorways out to the 3F Back Playground Balcony!)
  buildWallWithHole(-5.56, -0.72, HOUSE2.FLOOR3_Y, HOUSE2.CEIL3_Y, -2.54, -2.2, HOUSE2.FLOOR3_Y + 1.06, 1.26, 2.08, whiteStucco, f3LeftWall);
  buildWallWithHole(0.72, 5.56, HOUSE2.FLOOR3_Y, HOUSE2.CEIL3_Y, -2.54, 2.2, HOUSE2.FLOOR3_Y + 1.06, 1.26, 2.08, whiteStucco, f3RightWall);
  addMesh(houseGroup, box(1.44, 2.62, 0.06), glassMat, [0, HOUSE2.FLOOR3_Y + 1.31, -2.54], [0, 0, 0], { castShadow: false });
  // Open French door sashes leading to 3F Back Balcony
  [-2.2, 2.2].forEach((dx) => {
    addMesh(houseGroup, box(0.56, 2.04, 0.05), trimWhite, [dx - 0.62, HOUSE2.FLOOR3_Y + 1.02, -2.76], [0, 0.65, 0]);
    addMesh(houseGroup, box(0.56, 2.04, 0.05), trimWhite, [dx + 0.62, HOUSE2.FLOOR3_Y + 1.02, -2.76], [0, -0.65, 0]);
  });

  // ==================================================================
  // 5. LEFT & RIGHT OUTER WALLS (With 2F Balcony French Doors + 3F Push-Open Side Windows!)
  // ==================================================================
  const buildSideWallWithHole = (xPos, yBot, yTop, holeZ, holeY, holeW, holeH, extM, intM, isLeft) => {
    const t = 0.14;
    const zStart = -2.56, zEnd = 2.22;
    const h = yTop - yBot;
    const wBack = (holeZ - holeW / 2) - zStart;
    const wFront = zEnd - (holeZ + holeW / 2);
    const hBot = (holeY - holeH / 2) - yBot;
    const hTop = yTop - (holeY + holeH / 2);
    const addSeg = (cz, cy, sw, sh) => {
      if (sw <= 0.02 || sh <= 0.02) return;
      addMesh(houseGroup, box(t, sh, sw), extM, [xPos, cy, cz]);
      addMesh(houseGroup, box(0.025, sh, sw), intM, [xPos + (isLeft ? 0.078 : -0.078), cy, cz], [0, 0, 0], { castShadow: false });
    };
    addSeg(zStart + wBack / 2, yBot + h / 2, wBack, h);
    addSeg(zEnd - wFront / 2, yBot + h / 2, wFront, h);
    addSeg(holeZ, yBot + hBot / 2, holeW, hBot);
    addSeg(holeZ, yTop - hTop / 2, holeW, hTop);
  };

  // 1F Left & Right solid side walls with cute push-open windows!
  buildSideWallWithHole(-5.52, HOUSE2.FLOOR1_Y, HOUSE2.CEIL1_Y, 0.25, HOUSE2.FLOOR1_Y + 1.55, 1.15, 1.02, whiteStucco, f1LeftWall, true);
  buildPushOpenWindow('win_1f_side_l', '1F 左侧风景窗', [-5.52, HOUSE2.FLOOR1_Y + 1.55, 0.25], Math.PI / 2, 1.15, 1.02, 0x7cb9e8);
  buildSideWallWithHole(5.52, HOUSE2.FLOOR1_Y, HOUSE2.CEIL1_Y, 0.25, HOUSE2.FLOOR1_Y + 1.55, 1.15, 1.02, whiteStucco, f1RightWall, false);
  buildPushOpenWindow('win_1f_side_r', '1F 右侧甜品窗', [5.52, HOUSE2.FLOOR1_Y + 1.55, 0.25], -Math.PI / 2, 1.15, 1.02, 0xf6a6b8);

  // 2F Left & Right walls with Open French Balcony Doors out to Left & Right 2F Balconies!
  buildSideWallWithHole(-5.52, HOUSE2.FLOOR2_Y, HOUSE2.CEIL2_Y, 0.2, HOUSE2.FLOOR2_Y + 1.04, 1.25, 2.06, whiteStucco, f2LeftWall, true);
  buildSideWallWithHole(5.52, HOUSE2.FLOOR2_Y, HOUSE2.CEIL2_Y, 0.2, HOUSE2.FLOOR2_Y + 1.04, 1.25, 2.06, whiteStucco, f2RightWall, false);

  // 3F Left & Right walls with Push-Open Sky Windows!
  buildSideWallWithHole(-5.52, HOUSE2.FLOOR3_Y, HOUSE2.CEIL3_Y, 0.25, HOUSE2.FLOOR3_Y + 1.48, 1.18, 1.04, whiteStucco, f3LeftWall, true);
  buildPushOpenWindow('win_3f_side_l', '3F 星空左侧窗', [-5.52, HOUSE2.FLOOR3_Y + 1.48, 0.25], Math.PI / 2, 1.18, 1.04, 0x90a8f0);
  buildSideWallWithHole(5.52, HOUSE2.FLOOR3_Y, HOUSE2.CEIL3_Y, 0.25, HOUSE2.FLOOR3_Y + 1.48, 1.18, 1.04, whiteStucco, f3RightWall, false);
  buildPushOpenWindow('win_3f_side_r', '3F 彩虹右侧窗', [5.52, HOUSE2.FLOOR3_Y + 1.48, 0.25], -Math.PI / 2, 1.18, 1.04, 0xffa8c5);

  // ==================================================================
  // 6. CENTER GLASS ELEVATOR SHAFT + WORKING 3-STORY PANORAMIC CABIN!
  // ==================================================================
  // Slender white divider rails separating Left/Right rooms from Center Elevator Shaft
  [-0.72, 0.72].forEach((sx) => {
    [HOUSE2.FLOOR1_Y, HOUSE2.FLOOR2_Y, HOUSE2.FLOOR3_Y].forEach((fy) => {
      addMesh(houseGroup, box(0.1, 2.6, 1.56), trimWhite, [sx, fy + 1.3, -1.62]); // back shaft wall
      addMesh(houseGroup, box(0.1, 0.56, 1.52), trimWhite, [sx, fy + 2.32, 0.45]); // arch header
      addMesh(houseGroup, box(0.1, 2.6, 0.92), trimWhite, [sx, fy + 1.3, 1.68]); // front pier
    });
  });

  // Brass elevator guide rails
  [-0.56, 0.56].forEach((rx) => {
    addMesh(houseGroup, cyl(0.024, 0.024, 8.2, 8), brass, [rx, 4.32, -2.28]);
  });

  // Moving Panoramic Glass Elevator Cabin (`id: 'elevator'`)
  const elevCabin = new THREE.Group();
  elevCabin.position.set(0, HOUSE2.FLOOR1_Y + 0.04, -1.58);
  addMesh(elevCabin, box(1.16, 0.08, 1.32), mat(0xffe8c2), [0, 0.04, 0]);
  addMesh(elevCabin, box(1.16, 0.1, 1.32), coastalBlue, [0, 2.26, 0]);
  [[-0.54, -0.6], [0.54, -0.6], [-0.54, 0.6], [0.54, 0.6]].forEach(([cx, cz]) => {
    addMesh(elevCabin, cyl(0.025, 0.025, 2.2, 8), brass, [cx, 1.15, cz]);
  });
  addMesh(elevCabin, box(1.08, 1.9, 0.04), glassMat, [0, 1.15, -0.6], [0, 0, 0], { castShadow: false });
  addMesh(elevCabin, box(0.04, 1.9, 1.18), glassMat, [-0.54, 1.15, 0], [0, 0, 0], { castShadow: false });
  addMesh(elevCabin, box(0.04, 1.9, 1.18), glassMat, [0.54, 1.15, 0], [0, 0, 0], { castShadow: false });
  // Cabin warm ceiling glow
  const elevLightMat = new THREE.MeshStandardMaterial({ color: 0xfff5d6, emissive: 0xffd278, emissiveIntensity: 0.9 });
  addMesh(elevCabin, cyl(0.24, 0.24, 0.04, 14), elevLightMat, [0, 2.2, 0], [0, 0, 0], { castShadow: false });
  const elevDollMount = new THREE.Group();
  elevDollMount.position.set(0, 0.08, 0.08);
  elevCabin.add(elevDollMount);
  addHitBox(elevCabin, 1.24, 2.34, 1.4, [0, 1.16, 0]);
  houseGroup.add(elevCabin);

  const floorYs = [HOUSE2.FLOOR1_Y + 0.04, HOUSE2.FLOOR2_Y + 0.04, HOUSE2.FLOOR3_Y + 0.04];
  const floorNames = ['一楼（钢琴厅 / 甜品坊）', '二楼（浴室 / 画家换装）', '三楼（星空阁 / 彩虹房）'];
  let elevFloor = 0; // 0, 1, 2

  function rideElevatorTo(floorIdx) {
    elevFloor = ((floorIdx % 3) + 3) % 3;
    sound2.playElevatorDing();
    callbacks.discover('elevator');
    if (callbacks.rideDollInElevator) {
      callbacks.rideDollInElevator(elevDollMount, floorNames[elevFloor]);
    }
    callbacks.showSpeech(`叮咚！透明观光电梯出发去 ${floorNames[elevFloor]} 咯🛗`);
  }

  tagInteractive(registry, elevCabin, {
    id: 'elevator',
    room: 'house',
    icon: '🛗',
    name: '中庭透明观光电梯',
    getStatus: () => `当前停靠：${floorNames[elevFloor]}`,
    getDesc: () => '贯穿三层的梦幻透明观光电梯！点一下棠棠就会走进电梯叮咚一声直达一、二、三楼！',
    focusPos: [0, 4.4, 8.2],
    focusTarget: [0, 3.8, -1.5],
    onClick: () => rideElevatorTo((elevFloor + 1) % 3),
    actions: [
      { label: '1️⃣ 去一楼', onClick: () => rideElevatorTo(0) },
      { label: '2️⃣ 去二楼', onClick: () => rideElevatorTo(1) },
      { label: '3️⃣ 去三楼', onClick: () => rideElevatorTo(2) },
    ],
  });

  // ==================================================================
  // 7. FOUR SCENIC BALCONIES (Left 2F, Right 2F, Front 3F, Back 3F — ALL Walkable by 棠棠!)
  // ==================================================================
  const fairyBulbMats = [];

  function buildScenicBalcony({ id, name, desc, pos, size, dollLocalPos, dollRotY, openSides, focusPos, focusTarget, speech }) {
    const bg = new THREE.Group();
    bg.position.set(...pos);
    const [bw, bd] = size;

    // Deck & underside brackets
    addMesh(bg, box(bw, 0.16, bd), trimWhite, [0, -0.08, 0]);
    addMesh(bg, box(bw + 0.06, 0.05, bd + 0.06), coastalBlue, [0, -0.17, 0]);

    // Railings on exterior edges
    const addRail = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const ang = Math.atan2(x2 - x1, z2 - z1);
      const rg = new THREE.Group();
      rg.position.set(x1, 0, z1);
      rg.rotation.y = ang;
      addMesh(rg, box(0.07, 0.07, len), trimWhite, [0, 0.78, len / 2]);
      addMesh(rg, box(0.05, 0.05, len), coastalBlue, [0, 0.12, len / 2]);
      const cnt = Math.max(3, Math.round(len / 0.36));
      for (let i = 0; i <= cnt; i++) {
        addMesh(rg, box(0.04, 0.72, 0.04), trimWhite, [0, 0.42, (i / cnt) * len]);
      }
      // Twinkling warm fairy bulbs strung along balcony rail!
      for (let i = 1; i < cnt; i += 2) {
        const bm = new THREE.MeshStandardMaterial({ color: 0xfff8cc, emissive: 0xffd05c, emissiveIntensity: 0.25, roughness: 0.2 });
        fairyBulbMats.push(bm);
        addMesh(rg, sph(0.065, 8, 6), bm, [0.05, 0.72, (i / cnt) * len], [0, 0, 0], { castShadow: false });
      }
      bg.add(rg);
    };
    if (openSides.front) addRail(-bw / 2, bd / 2, bw / 2, bd / 2);
    if (openSides.back) addRail(-bw / 2, -bd / 2, bw / 2, -bd / 2);
    if (openSides.left) addRail(-bw / 2, -bd / 2, -bw / 2, bd / 2);
    if (openSides.right) addRail(bw / 2, -bd / 2, bw / 2, bd / 2);

    // Cute potted flowers on balcony corners
    [[-bw / 2 + 0.24, bd / 2 - 0.24], [bw / 2 - 0.24, -bd / 2 + 0.24]].forEach(([px, pz], idx) => {
      addMesh(bg, cyl(0.15, 0.11, 0.22, 10), mat(idx === 0 ? 0xf6a8b8 : 0x8ad8d0), [px, 0.11, pz]);
      addMesh(bg, sph(0.15, 8, 6), mat(0x5fa85a), [px, 0.28, pz]);
      addMesh(bg, sph(0.08, 8, 6), mat(idx === 0 ? 0xff8fab : 0xc39bf5), [px, 0.39, pz]);
    });

    const balconyMount = new THREE.Group();
    balconyMount.position.set(...dollLocalPos);
    bg.add(balconyMount);
    addHitBox(bg, bw + 0.2, 1.1, bd + 0.2, [0, 0.45, 0]);
    houseGroup.add(bg);

    const visit = () => {
      sound2.playChime([523.25, 659.25, 783.99], 0.07, 0.1);
      callbacks.discover('balcony_view');
      if (callbacks.standDollOnBalcony) {
        callbacks.standDollOnBalcony(balconyMount, dollRotY);
      }
      callbacks.showSpeech(speech);
    };

    tagInteractive(registry, bg, {
      id,
      room: 'balcony',
      icon: '🌅',
      name,
      getStatus: () => '海风拂面 · 欢迎棠棠来看风景',
      getDesc: () => desc,
      focusPos,
      focusTarget,
      onClick: visit,
      actions: [
        { label: '👧 让棠棠走上阳台看风景', onClick: visit },
      ],
    });
    return { visit };
  }

  // Left 2F Balcony
  buildScenicBalcony({
    id: 'balcony_left',
    name: '2F 左侧花香阳台',
    desc: '二楼左侧延伸出来的浪漫花香阳台，点一下棠棠就会走过来扶着栏杆吹微风看花海！',
    pos: [-6.38, HOUSE2.FLOOR2_Y, 0.2],
    size: [1.56, 2.75],
    dollLocalPos: [-0.28, 0, 0.15],
    dollRotY: -Math.PI / 2,
    openSides: { front: true, back: true, left: true, right: false },
    focusPos: [-11.5, 4.9, 3.6],
    focusTarget: [-6.2, 3.6, 0.2],
    speech: '左侧阳台的薰衣草微风吹得好舒服呀🌸',
  });

  // Right 2F Balcony
  buildScenicBalcony({
    id: 'balcony_right',
    name: '2F 右侧观海阳台',
    desc: '二楼右侧宽敞的蓝白栏杆观景阳台，点一下棠棠就会走出来远眺蓝天白云！',
    pos: [6.38, HOUSE2.FLOOR2_Y, 0.2],
    size: [1.56, 2.75],
    dollLocalPos: [0.28, 0, 0.15],
    dollRotY: Math.PI / 2,
    openSides: { front: true, back: true, left: false, right: true },
    focusPos: [11.5, 4.9, 3.6],
    focusTarget: [6.2, 3.6, 0.2],
    speech: '我在右侧阳台吹海风啦，天空好蓝好漂亮呀🌊',
  });

  // Front 3F Sky Terrace (center-front overlooking entire Front Botanical Garden!)
  buildScenicBalcony({
    id: 'balcony_front',
    name: '3F 正面空中前露台',
    desc: '三楼正前方眺望整座锦绣前花园的空中露台，点一下棠棠就会走出来向花园挥手！',
    pos: [0, HOUSE2.FLOOR3_Y, 2.92],
    size: [3.2, 1.38],
    dollLocalPos: [0, 0, 0.18],
    dollRotY: 0,
    openSides: { front: true, back: false, left: true, right: true },
    focusPos: [0, 7.6, 9.2],
    focusTarget: [0, 6.2, 2.8],
    speech: '从三楼前阳台看下去，玫瑰拱门和水晶喷泉全在眼底啦🌷',
  });

  // Back 3F Panoramic Playground Balcony (overlooking the entire 8-ride Backyard Playground!)
  buildScenicBalcony({
    id: 'balcony_back',
    name: '3F 后院游乐场大阳台',
    desc: '三楼后方超宽全景大阳台，正对整座 8 大游乐设施后院游乐场！点一下棠棠就走出来看摩天轮和旋转木马！',
    pos: [0, HOUSE2.FLOOR3_Y, -3.38],
    size: [6.2, 1.56],
    dollLocalPos: [0, 0, -0.22],
    dollRotY: Math.PI,
    openSides: { front: false, back: true, left: true, right: true },
    focusPos: [0, 7.8, -10.8],
    focusTarget: [0, 6.2, -3.4],
    speech: '哇！！从三楼后阳台看下去，整个游乐场的摩天轮和滑梯都好壮观呀🎡',
  });

  // ==================================================================
  // 8. REMOVABLE SANTORINI BLUE SCALLOPED ROOF + SKY CUPOLA LANTERN
  // ==================================================================
  const roofGroup = new THREE.Group();
  const blueRoofMat = new THREE.MeshStandardMaterial({ map: createBlueRoofTexture(), roughness: 0.68 });
  const ridgeY = HOUSE2.ROOF_PEAK_Y;
  const eaveY = HOUSE2.ROOF_BASE_Y;
  const rise = ridgeY - eaveY;
  const halfZ = 2.95;
  const slopeLen = Math.hypot(rise, halfZ) + 0.3;
  const slopeAng = Math.atan2(rise, halfZ);
  const roofW = 12.2;

  addMesh(roofGroup, box(roofW, 0.16, slopeLen), blueRoofMat, [0, eaveY + rise / 2, -0.2 + halfZ / 2], [slopeAng, 0, 0]);
  addMesh(roofGroup, box(roofW, 0.16, slopeLen), blueRoofMat, [0, eaveY + rise / 2, -0.2 - halfZ / 2], [-slopeAng, 0, 0]);
  addMesh(roofGroup, cyl(0.14, 0.14, roofW + 0.1, 10), trimWhite, [0, ridgeY + 0.06, -0.2], [0, 0, Math.PI / 2]);

  // White triangular gables on Left & Right ends + round seaside porthole windows
  const gShape = new THREE.Shape();
  gShape.moveTo(-2.55, 0);
  gShape.lineTo(2.55, 0);
  gShape.lineTo(0, rise);
  gShape.closePath();
  const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.14, bevelEnabled: false });
  [-5.58, 5.44].forEach((gx) => {
    const gm = new THREE.Mesh(gGeo, whiteStucco);
    gm.rotation.y = Math.PI / 2;
    gm.position.set(gx, eaveY, -0.2);
    gm.castShadow = true;
    roofGroup.add(gm);
  });
  [-5.61, 5.61].forEach((gx) => {
    addMesh(roofGroup, cyl(0.38, 0.38, 0.08, 16), coastalBlue, [gx, eaveY + 0.92, -0.2], [0, 0, Math.PI / 2]);
    addMesh(roofGroup, cyl(0.28, 0.28, 0.1, 16), glassMat, [gx, eaveY + 0.92, -0.2], [0, 0, Math.PI / 2], { castShadow: false });
  });

  // Charming Coastal Glass Cupola Observatory Dome crowning the center ridge!
  const cupola = new THREE.Group();
  cupola.position.set(0, ridgeY + 0.15, -0.2);
  addMesh(cupola, cyl(0.92, 0.98, 0.24, 8), trimWhite, [0, 0.12, 0]);
  addMesh(cupola, cyl(0.82, 0.82, 0.72, 8), glassMat, [0, 0.56, 0], [0, 0, 0], { castShadow: false });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addMesh(cupola, cyl(0.03, 0.03, 0.74, 6), trimWhite, [Math.cos(a) * 0.84, 0.56, Math.sin(a) * 0.84]);
  }
  addMesh(cupola, new THREE.ConeGeometry(1.06, 0.72, 8), blueRoofMat, [0, 1.24, 0]);
  addMesh(cupola, sph(0.11, 10, 8), brass, [0, 1.66, 0]);
  const cupolaGlowMat = new THREE.MeshStandardMaterial({ color: 0xfff5c0, emissive: 0xffd05c, emissiveIntensity: 0.25 });
  addMesh(cupola, sph(0.22, 10, 8), cupolaGlowMat, [0, 0.58, 0], [0, 0, 0], { castShadow: false });
  roofGroup.add(cupola);
  scene.add(roofGroup);

  let roofVisible = true;
  let roofLift = 0;

  return {
    houseGroup,
    roofGroup,
    setRoofVisible: (v) => { roofVisible = v; },
    isRoofVisible: () => roofVisible,
    openAllWindows: (open) => {
      pushWindows.forEach((w) => { w.open = open; });
      sound2.playWindowOpen(open);
    },
    update(dt, elapsed, nightFactor) {
      const k = Math.min(1, dt * 6.5);
      // Smooth roof lift
      roofLift += ((roofVisible ? 0 : 1) - roofLift) * k;
      roofGroup.position.y = roofLift * 4.5;
      roofGroup.visible = roofLift < 0.96;

      // Smooth elevator travel between 1F <-> 2F <-> 3F
      const targetElevY = floorYs[elevFloor];
      elevCabin.position.y += (targetElevY - elevCabin.position.y) * Math.min(1, dt * 3.8);

      // Smooth push-open outward hinged casement windows!
      pushWindows.forEach((w) => {
        const tgt = w.open ? 1.55 : 0;
        // Left sash swings outward (-Z) around its left edge -> +tgt; Right sash -> -tgt
        w.leftPivot.rotation.y += (tgt - w.leftPivot.rotation.y) * k;
        w.rightPivot.rotation.y += (-tgt - w.rightPivot.rotation.y) * k;
      });

      // Nighttime balcony fairy bulbs, cupola lantern & porch lanterns glow warmly!
      fairyBulbMats.forEach((bm, idx) => {
        bm.emissiveIntensity = 0.2 + nightFactor * (2.4 + Math.sin(elapsed * 4.2 + idx) * 0.35);
      });
      cupolaGlowMat.emissiveIntensity = 0.2 + nightFactor * 2.2;
      porchLanternMats.forEach((pm) => { pm.emissiveIntensity = 0.2 + nightFactor * 2.3; });
      porchLights.forEach((pl) => { pl.intensity = nightFactor * 2.6; });
    },
  };
}
