import * as THREE from 'three';
import { HOUSE } from '../constants.js';
import { addHitBox, addMesh, box, cyl, mat, sph, tagInteractive } from '../helpers.js';
import { createGinghamTexture, createMicrowaveDisplay } from '../textures.js';
import { sound } from '../audio.js';

export function buildDiningKitchen(scene, registry, fx, callbacks) {
  const group = new THREE.Group();
  const Y = HOUSE.FLOOR1_Y;
  scene.add(group);

  const creamCab = mat(0xfff5e4, { roughness: 0.6 });
  const oakTop = mat(0xd49c68, { roughness: 0.55 });
  const chrome = mat(0xdce3e8, { metalness: 0.78, roughness: 0.22 });
  const brass = mat(0xdcb35c, { metalness: 0.62, roughness: 0.3 });
  const retroBlue = mat(0x93cddb, { roughness: 0.32, metalness: 0.08 });
  const whiteGloss = mat(0xfcfdff, { roughness: 0.25 });

  // ==================================================================
  // 1. RETRO 2-DOOR PASTEL BLUE FRIDGE (Upper Fridge + Lower Freezer!)
  // ==================================================================
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(0.82, Y, -1.94);

  const fW = 0.94;
  const fH = 1.88;
  const fD = 0.72;
  // Chrome feet
  [[-0.36, -0.25], [0.36, -0.25], [-0.36, 0.25], [0.36, 0.25]].forEach(([fxp, fzp]) => {
    addMesh(fridgeGroup, cyl(0.035, 0.025, 0.08, 10), chrome, [fxp, 0.04, fzp]);
  });

  // Hollow fridge cabinet carcass (starts at y=0.08 to y=1.96)
  // Back wall
  addMesh(fridgeGroup, box(fW, fH, 0.07), retroBlue, [0, 0.08 + fH / 2, -fD / 2 + 0.035]);
  addMesh(fridgeGroup, box(fW - 0.1, fH - 0.1, 0.02), whiteGloss, [0, 0.08 + fH / 2, -fD / 2 + 0.075], [0, 0, 0], { castShadow: false });
  // Left & Right side walls
  addMesh(fridgeGroup, box(0.07, fH, fD), retroBlue, [-fW / 2 + 0.035, 0.08 + fH / 2, 0]);
  addMesh(fridgeGroup, box(0.07, fH, fD), retroBlue, [fW / 2 - 0.035, 0.08 + fH / 2, 0]);
  // Top, Bottom, and Mid Divider between Fridge (top) and Freezer (bottom)
  addMesh(fridgeGroup, box(fW, 0.08, fD), retroBlue, [0, 0.08 + fH - 0.04, 0]);
  addMesh(fridgeGroup, box(fW, 0.08, fD), retroBlue, [0, 0.12, 0]);
  addMesh(fridgeGroup, box(fW - 0.08, 0.07, fD - 0.04), whiteGloss, [0, 0.72, 0]); // divider at y = 0.72

  // Interior glass shelves inside upper fridge (y = 0.76 .. 1.90)
  const glassShelfMat = new THREE.MeshStandardMaterial({ color: 0xdff5ff, transparent: true, opacity: 0.55, roughness: 0.15 });
  addMesh(fridgeGroup, box(fW - 0.15, 0.025, fD - 0.16), glassShelfMat, [0, 1.14, -0.02], [0, 0, 0], { castShadow: false });
  addMesh(fridgeGroup, box(fW - 0.15, 0.025, fD - 0.16), glassShelfMat, [0, 1.52, -0.02], [0, 0, 0], { castShadow: false });

  // --- Packed Miniature Foods inside Upper Fridge! ---
  // Top shelf (y = 1.54): Milk cartons + Strawberry cake slice + Cheese wedge
  const addMilkCarton = (x, y, z, stripeColor) => {
    addMesh(fridgeGroup, box(0.11, 0.21, 0.11), whiteGloss, [x, y + 0.105, z]);
    addMesh(fridgeGroup, box(0.114, 0.07, 0.114), mat(stripeColor), [x, y + 0.12, z]);
    addMesh(fridgeGroup, new THREE.ConeGeometry(0.078, 0.07, 4), whiteGloss, [x, y + 0.24, z], [0, Math.PI / 4, 0]);
  };
  addMilkCarton(-0.27, 1.54, -0.08, 0x6cb8f0);
  addMilkCarton(-0.13, 1.54, -0.08, 0xf59db4);
  // Mini Strawberry Cake on top shelf
  addMesh(fridgeGroup, cyl(0.12, 0.11, 0.02, 12), creamCab, [0.16, 1.55, -0.04]);
  addMesh(fridgeGroup, cyl(0.095, 0.095, 0.09, 12), mat(0xfff4e0), [0.16, 1.60, -0.04]);
  addMesh(fridgeGroup, cyl(0.098, 0.098, 0.025, 12), mat(0xff8fab), [0.16, 1.65, -0.04]);
  addMesh(fridgeGroup, sph(0.025, 8, 6), mat(0xe83b4a), [0.16, 1.68, -0.04]);

  // Mid shelf (y = 1.16): Watermelon slice, Cheese, Egg carton, Orange juice bottle
  // Watermelon slice
  addMesh(fridgeGroup, new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12, 1, false, 0, Math.PI), mat(0x47a657), [-0.22, 1.19, -0.02], [Math.PI / 2, 0, 0]);
  addMesh(fridgeGroup, new THREE.CylinderGeometry(0.1, 0.1, 0.065, 12, 1, false, 0, Math.PI), mat(0xf2556a), [-0.22, 1.19, -0.02], [Math.PI / 2, 0, 0]);
  // Egg tray with 4 tiny eggs
  addMesh(fridgeGroup, box(0.2, 0.04, 0.14), mat(0xeadcc4), [0.04, 1.18, -0.06]);
  [[-0.04, -0.03], [0.04, -0.03], [-0.04, 0.03], [0.04, 0.03]].forEach(([ex, ez]) => {
    addMesh(fridgeGroup, sph(0.028, 8, 6), mat(0xfffaf0), [0.04 + ex, 1.21, -0.06 + ez], [0, 0, 0], { scale: [0.9, 1.25, 0.9] });
  });
  // Orange juice pitcher
  addMesh(fridgeGroup, cyl(0.055, 0.065, 0.22, 10), mat(0xffa62b, { roughness: 0.25 }), [0.26, 1.27, -0.08]);
  addMesh(fridgeGroup, cyl(0.035, 0.035, 0.05, 8), whiteGloss, [0.26, 1.39, -0.08]);

  // Lower fridge shelf (y = 0.76): Crisper basket with colorful fruit (apples, lemon, pear)
  addMesh(fridgeGroup, box(0.72, 0.12, 0.44), new THREE.MeshStandardMaterial({ color: 0xdff5ff, transparent: true, opacity: 0.55 }), [0, 0.82, -0.02]);
  addMesh(fridgeGroup, sph(0.062, 10, 8), mat(0xe64545), [-0.2, 0.86, 0.02]);
  addMesh(fridgeGroup, sph(0.058, 10, 8), mat(0xe64545), [-0.08, 0.86, -0.05]);
  addMesh(fridgeGroup, sph(0.055, 10, 8), mat(0xfcd144), [0.08, 0.86, 0.03]);
  addMesh(fridgeGroup, sph(0.06, 10, 8), mat(0x88c959), [0.22, 0.86, -0.02]);

  // Interior warm-cool fridge light!
  const fridgeLight = new THREE.PointLight(0xfff6dc, 0, 2.8, 1.8);
  fridgeLight.position.set(0, 1.75, 0.18);
  fridgeGroup.add(fridgeLight);

  // --- Lower Freezer Contents (y = 0.16 .. 0.68): Ice Cream Cones & Popsicles! ---
  // Freezer drawer front tray
  addMesh(fridgeGroup, box(0.72, 0.16, 0.46), new THREE.MeshStandardMaterial({ color: 0xd8f1ff, transparent: true, opacity: 0.65 }), [0, 0.26, -0.02]);
  // Cute ice-cream cones!
  const addIceCream = (x, z, scoopColor) => {
    addMesh(fridgeGroup, new THREE.ConeGeometry(0.055, 0.16, 10), mat(0xdfa565), [x, 0.36, z], [Math.PI, 0, 0]);
    addMesh(fridgeGroup, sph(0.062, 10, 8), mat(scoopColor), [x, 0.47, z]);
  };
  addIceCream(-0.22, -0.02, 0xff9eb8); // Strawberry scoop
  addIceCream(-0.04, 0.04, 0x9ef0d0);  // Mint scoop
  addIceCream(0.14, -0.04, 0xfff0a8);  // Vanilla scoop
  // Two colorful popsicles
  addMesh(fridgeGroup, box(0.07, 0.16, 0.03), mat(0xff6b88), [0.28, 0.42, 0.02]);
  addMesh(fridgeGroup, box(0.018, 0.08, 0.014), oakTop, [0.28, 0.3, 0.02]);

  // --- Hinged Upper Fridge Door (pivots on LEFT edge X = -fW/2, Z = +fD/2) ---
  const upperDoorPivot = new THREE.Group();
  upperDoorPivot.position.set(-fW / 2, 1.35, fD / 2);
  addMesh(upperDoorPivot, box(fW, 1.18, 0.07), retroBlue, [fW / 2, 0, 0.035]);
  // Chrome curved retro door handle on right edge
  addMesh(upperDoorPivot, cyl(0.02, 0.02, 0.34, 8), chrome, [fW - 0.11, -0.1, 0.11]);
  addMesh(upperDoorPivot, box(0.03, 0.03, 0.07), chrome, [fW - 0.11, 0.06, 0.08]);
  addMesh(upperDoorPivot, box(0.03, 0.03, 0.07), chrome, [fW - 0.11, -0.26, 0.08]);
  // Cute fridge magnets & mini drawing on front of door!
  addMesh(upperDoorPivot, box(0.24, 0.28, 0.01), mat(0xfffdf2), [0.36, 0.22, 0.076], [0, 0, 0.08]);
  addMesh(upperDoorPivot, sph(0.03, 8, 6), mat(0xff6b82), [0.36, 0.34, 0.085]);
  addMesh(upperDoorPivot, sph(0.03, 8, 6), mat(0xffd54f), [0.56, 0.08, 0.082]);
  // Interior door rack with 3 mini soda cans! (swings outward with door!)
  addMesh(upperDoorPivot, box(fW - 0.16, 0.04, 0.12), whiteGloss, [fW / 2, -0.18, -0.06]);
  addMesh(upperDoorPivot, box(fW - 0.16, 0.07, 0.02), glassShelfMat, [fW / 2, -0.12, -0.12]);
  [[0.26, 0xf25c5c], [0.44, 0x62c370], [0.62, 0xffbe42]].forEach(([cx, cCol]) => {
    addMesh(upperDoorPivot, cyl(0.042, 0.042, 0.13, 10), mat(cCol, { metalness: 0.25, roughness: 0.3 }), [cx, -0.09, -0.06]);
  });
  fridgeGroup.add(upperDoorPivot);

  // --- Hinged Lower Freezer Door ---
  const lowerDoorPivot = new THREE.Group();
  lowerDoorPivot.position.set(-fW / 2, 0.41, fD / 2);
  addMesh(lowerDoorPivot, box(fW, 0.62, 0.07), retroBlue, [fW / 2, 0, 0.035]);
  addMesh(lowerDoorPivot, cyl(0.02, 0.02, 0.24, 8), chrome, [fW - 0.11, 0.08, 0.11]);
  fridgeGroup.add(lowerDoorPivot);

  group.add(fridgeGroup);

  let fridgeOpen = false;
  let freezerOpen = false;

  function setFridgeOpen(open) {
    fridgeOpen = open;
    fridgeLight.intensity = open ? 1.85 : 0;
    sound.playDoor(open);
    if (open) {
      callbacks.discover('fridge');
      fx.spawnEmoji(new THREE.Vector3(0.85, Y + 1.55, -1.55), '🍰', { count: 2, speed: 0.45 });
      callbacks.onDollReact('dining', '哇！冰箱里面有草莓蛋糕、鲜牛奶和冰西瓜呀！');
    }
  }

  function setFreezerOpen(open) {
    freezerOpen = open;
    sound.playDoor(open);
    if (open) {
      callbacks.discover('freezer');
      fx.spawnPuff(new THREE.Vector3(0.85, Y + 0.55, -1.48), { color: 0xdff6ff, count: 4, spread: 0.35, speed: 0.25, scale: 1.1, life: 1.2 });
      fx.spawnEmoji(new THREE.Vector3(0.85, Y + 0.7, -1.48), '🍦', { count: 2, speed: 0.5 });
      callbacks.onDollReact('dining', '好凉快呀！冷冻室藏着三支冰淇淋和冰棒！');
    }
  }

  // Register upper door + fridge body as 'fridge' and lower door specifically as 'freezer'
  tagInteractive(registry, fridgeGroup, {
    id: 'fridge',
    room: 'dining',
    icon: '🧊',
    name: '复古双门小冰箱',
    getStatus: () => (fridgeOpen ? '冷藏室已打开 ✨' : '已关闭'),
    getDesc: () => (fridgeOpen
      ? '打开啦！里面摆满了鲜牛奶、草莓小蛋糕、西瓜、鸡蛋、橙汁和苹果！'
      : '圆润可爱的薄荷蓝复古冰箱，点一下打开门看看里面藏了什么美食！'),
    focusPos: [1.35, 1.65, 1.35],
    focusTarget: [0.85, 1.35, -1.8],
    onClick: () => setFridgeOpen(!fridgeOpen),
    actions: [
      { label: '🧊 开/关冷藏室', onClick: () => setFridgeOpen(!fridgeOpen) },
      { label: '🍦 开/关冷冻室', onClick: () => setFreezerOpen(!freezerOpen) },
    ],
  });

  // Override lower freezer door meshes so clicking the bottom door directly opens the freezer!
  tagInteractive(registry, lowerDoorPivot, {
    id: 'freezer',
    room: 'dining',
    icon: '🍦',
    name: '小冰箱冷冻室',
    getStatus: () => (freezerOpen ? '冷气冒出中 ❄️' : '已关闭'),
    getDesc: () => '下层冷冻室里冻着草莓、薄荷、香草三支冰淇淋甜筒和小冰棒！',
    focusPos: [1.3, 1.05, 1.15],
    focusTarget: [0.85, 0.65, -1.75],
    onClick: () => setFreezerOpen(!freezerOpen),
    actions: [
      { label: '🍦 开/关冷冻室', onClick: () => setFreezerOpen(!freezerOpen) },
      { label: '🧊 开/关冷藏室', onClick: () => setFridgeOpen(!fridgeOpen) },
    ],
  });

  // ==================================================================
  // 2. KITCHEN COUNTERTOP CABINETS & UPPER WALL SHELVES
  // ==================================================================
  const counterH = 0.86;
  const counterTopY = Y + counterH; // 1.10
  // Left section of counter (under microwave): X = 1.40 .. 2.66
  addMesh(group, box(1.26, counterH - 0.05, 0.72), creamCab, [2.03, Y + (counterH - 0.05) / 2, -1.98]);
  addMesh(group, box(1.30, 0.06, 0.78), oakTop, [2.03, counterTopY - 0.03, -1.97]);
  // Center section (under farmhouse sink): X = 2.66 .. 3.54
  addMesh(group, box(0.88, 0.52, 0.72), creamCab, [3.10, Y + 0.26, -1.98]);
  // Right section (under toaster & stove): X = 3.54 .. 4.92
  addMesh(group, box(1.38, counterH - 0.05, 0.72), creamCab, [4.23, Y + (counterH - 0.05) / 2, -1.98]);
  addMesh(group, box(1.42, 0.06, 0.78), oakTop, [4.23, counterTopY - 0.03, -1.97]);

  // Decorative cabinet doors & brass knobs on front of counter
  [1.72, 2.34, 2.88, 3.32, 3.88, 4.54].forEach((cx) => {
    addMesh(group, box(0.46, 0.58, 0.03), mat(0xf6ead6), [cx, Y + 0.4, -1.61]);
    addMesh(group, sph(0.022, 8, 6), brass, [cx + 0.14, Y + 0.56, -1.58]);
  });

  // Upper Kitchen Wall Cabinet (left of kitchen window, above microwave)
  addMesh(group, box(1.16, 0.68, 0.36), creamCab, [1.98, Y + 2.15, -2.26]);
  addMesh(group, box(0.48, 0.54, 0.03), new THREE.MeshStandardMaterial({ color: 0xdff2fa, transparent: true, opacity: 0.48 }), [1.72, Y + 2.15, -2.07]);
  addMesh(group, box(0.48, 0.54, 0.03), new THREE.MeshStandardMaterial({ color: 0xdff2fa, transparent: true, opacity: 0.48 }), [2.24, Y + 2.15, -2.07]);
  // Right open spice & dish shelf above stove
  addMesh(group, box(1.06, 0.05, 0.26), oakTop, [4.32, Y + 1.98, -2.31]);
  [[3.98, 0xf28b82], [4.22, 0x8fd4c0], [4.46, 0xf7cf6b], [4.68, 0xb8a3e8]].forEach(([sx, sCol]) => {
    addMesh(group, cyl(0.055, 0.055, 0.13, 10), mat(sCol, { roughness: 0.35 }), [sx, Y + 2.07, -2.31]);
    addMesh(group, cyl(0.04, 0.04, 0.03, 10), oakTop, [sx, Y + 2.15, -2.31]);
  });

  // ==================================================================
  // 3. WORKING MICROWAVE (Spinning Food + LED Countdown + Steam + DING!)
  // ==================================================================
  const mwGroup = new THREE.Group();
  mwGroup.position.set(1.94, counterTopY, -1.96);

  const mwW = 0.82;
  const mwH = 0.48;
  const mwD = 0.48;
  const mwPink = mat(0xf6b9b3, { roughness: 0.38 });
  const mwInnerMat = mat(0xf7f5f0, { roughness: 0.5 });

  // Hollow microwave shell so you see clearly through the glass door!
  addMesh(mwGroup, box(mwW, 0.045, mwD), mwPink, [0, 0.022, 0]);       // bottom
  addMesh(mwGroup, box(mwW, 0.045, mwD), mwPink, [0, mwH - 0.022, 0]); // top
  addMesh(mwGroup, box(0.05, mwH, mwD), mwPink, [-mwW / 2 + 0.025, mwH / 2, 0]); // left wall
  addMesh(mwGroup, box(0.24, mwH, mwD), mwPink, [mwW / 2 - 0.12, mwH / 2, 0]);   // right control housing
  addMesh(mwGroup, box(mwW, mwH, 0.05), mwInnerMat, [0, mwH / 2, -mwD / 2 + 0.025]); // interior back

  // Right Control Panel: Digital LED Timer + Dial + Start Button
  const mwDisplay = createMicrowaveDisplay();
  const mwLedMat = new THREE.MeshStandardMaterial({
    map: mwDisplay.texture,
    emissive: 0xffffff,
    emissiveMap: mwDisplay.texture,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });
  addMesh(mwGroup, box(0.18, 0.09, 0.02), mwLedMat, [0.29, 0.36, mwD / 2 + 0.005], [0, 0, 0], { castShadow: false });
  const mwDial = addMesh(mwGroup, cyl(0.04, 0.04, 0.035, 12), chrome, [0.29, 0.21, mwD / 2 + 0.015], [Math.PI / 2, 0, 0]);
  addMesh(mwGroup, box(0.12, 0.055, 0.025), mat(0x74d68c), [0.29, 0.1, mwD / 2 + 0.01]);

  // Spinning Turntable + 3 Switchable Miniature Dishes inside Cavity!
  const mwTurntable = new THREE.Group();
  mwTurntable.position.set(-0.1, 0.055, 0.01);
  addMesh(mwTurntable, cyl(0.18, 0.17, 0.018, 18), new THREE.MeshStandardMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.75, roughness: 0.15 }), [0, 0.01, 0]);

  // Dish 0: Mini Cheese Pepperoni Pizza
  const dishPizza = new THREE.Group();
  addMesh(dishPizza, cyl(0.145, 0.13, 0.015, 16), whiteGloss, [0, 0.025, 0]);
  addMesh(dishPizza, cyl(0.125, 0.125, 0.025, 16), mat(0xe3a857), [0, 0.042, 0]);
  addMesh(dishPizza, cyl(0.105, 0.105, 0.028, 16), mat(0xfad564), [0, 0.045, 0]);
  [[-0.04, 0.03], [0.05, 0.02], [0, -0.05], [-0.04, -0.04], [0.04, -0.04]].forEach(([px, pz]) => {
    addMesh(dishPizza, cyl(0.02, 0.02, 0.012, 8), mat(0xd9483b), [px, 0.062, pz]);
  });
  mwTurntable.add(dishPizza);

  // Dish 1: Strawberry Frosted Cupcake
  const dishCupcake = new THREE.Group();
  addMesh(dishCupcake, cyl(0.11, 0.095, 0.015, 14), whiteGloss, [0, 0.025, 0]);
  addMesh(dishCupcake, cyl(0.075, 0.055, 0.085, 12), mat(0xf5d08a), [0, 0.072, 0]);
  addMesh(dishCupcake, sph(0.075, 12, 10), mat(0xff9bb5), [0, 0.125, 0], [0, 0, 0], { scale: [1, 0.78, 1] });
  addMesh(dishCupcake, sph(0.024, 8, 6), mat(0xe63547), [0, 0.185, 0]);
  dishCupcake.visible = false;
  mwTurntable.add(dishCupcake);

  // Dish 2: Creamy Mushroom Soup Bowl
  const dishSoup = new THREE.Group();
  addMesh(dishSoup, cyl(0.115, 0.075, 0.085, 14), mat(0x95d1c6, { roughness: 0.3 }), [0, 0.062, 0]);
  addMesh(dishSoup, cyl(0.10, 0.10, 0.015, 14), mat(0xfae5b4, { roughness: 0.25 }), [0, 0.10, 0]);
  addMesh(dishSoup, sph(0.02, 8, 6), mat(0x52a350), [0.02, 0.112, 0.01]);
  addMesh(dishSoup, sph(0.022, 8, 6), mat(0xc79c73), [-0.03, 0.11, -0.02]);
  dishSoup.visible = false;
  mwTurntable.add(dishSoup);

  mwGroup.add(mwTurntable);

  // Warm interior cooking light inside microwave cavity!
  const mwLight = new THREE.PointLight(0xffa944, 0, 2.2, 2);
  mwLight.position.set(-0.1, 0.34, 0.04);
  mwGroup.add(mwLight);
  // Subtle emissive ceiling lamp strip inside microwave
  const mwBulbMat = new THREE.MeshStandardMaterial({ color: 0xffe6b3, emissive: 0xffa638, emissiveIntensity: 0 });
  addMesh(mwGroup, box(0.28, 0.02, 0.16), mwBulbMat, [-0.1, mwH - 0.055, 0], [0, 0, 0], { castShadow: false });

  // Hinged See-Through Glass Door (pivots on left edge X = -mwW/2, Z = +mwD/2)
  const mwDoorPivot = new THREE.Group();
  mwDoorPivot.position.set(-mwW / 2 + 0.03, mwH / 2, mwD / 2);
  const doorW = 0.54;
  // Pink window frame bars
  addMesh(mwDoorPivot, box(doorW, 0.055, 0.035), mwPink, [doorW / 2, 0.18, 0.018]);
  addMesh(mwDoorPivot, box(doorW, 0.055, 0.035), mwPink, [doorW / 2, -0.18, 0.018]);
  addMesh(mwDoorPivot, box(0.055, 0.4, 0.035), mwPink, [0.028, 0, 0.018]);
  addMesh(mwDoorPivot, box(0.055, 0.4, 0.035), mwPink, [doorW - 0.028, 0, 0.018]);
  // Clear tinted viewing glass
  addMesh(mwDoorPivot, box(doorW - 0.1, 0.31, 0.014), new THREE.MeshStandardMaterial({
    color: 0x2a343b,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
  }), [doorW / 2, 0, 0.018], [0, 0, 0], { castShadow: false });
  // Chrome pull handle
  addMesh(mwDoorPivot, cyl(0.014, 0.014, 0.24, 8), chrome, [doorW - 0.025, 0, 0.055]);
  mwGroup.add(mwDoorPivot);
  addHitBox(mwGroup, 0.94, 0.6, 0.62, [0, 0.25, 0.04]);

  group.add(mwGroup);

  const mwDishes = [
    { name: '🍕 迷你芝士披萨', mesh: dishPizza, emoji: '🍕' },
    { name: '🧁 草莓纸杯蛋糕', mesh: dishCupcake, emoji: '🧁' },
    { name: '🍲 奶油蘑菇浓汤', mesh: dishSoup, emoji: '🍲' },
  ];
  let mwDishIdx = 0;
  let mwState = 'idle'; // 'idle' | 'cooking' | 'done'
  let mwTimer = 0;
  let mwSteamAccum = 0;
  let mwDoorOpen = false;
  let mwLastSec = -1;

  function selectDish(idx) {
    mwDishIdx = ((idx % mwDishes.length) + mwDishes.length) % mwDishes.length;
    mwDishes.forEach((d, i) => { d.mesh.visible = i === mwDishIdx; });
  }

  function startMicrowaveCooking() {
    mwState = 'cooking';
    mwTimer = 6.0;
    mwDoorOpen = false;
    mwLastSec = 6;
    mwLight.intensity = 2.0;
    mwBulbMat.emissiveIntensity = 2.2;
    mwDisplay.draw('00:06', '#FFBE4F');
    sound.playMicrowaveBeep();
    sound.startMicrowaveHum();
    callbacks.discover('microwave');
    callbacks.onDollReact('dining', `微波炉开始转圈啦！正在烤 ${mwDishes[mwDishIdx].name}～`);
  }

  function stopMicrowave() {
    mwState = 'idle';
    mwTimer = 0;
    mwDoorOpen = false;
    mwLight.intensity = 0;
    mwBulbMat.emissiveIntensity = 0;
    mwDisplay.draw('READY', '#76FF9A');
    sound.stopMicrowaveHum();
    sound.playMicrowaveBeep();
  }

  function toggleMicrowave() {
    if (mwState === 'cooking') {
      stopMicrowave();
    } else if (mwState === 'done') {
      // Switch to next dish and start a fresh cook!
      selectDish(mwDishIdx + 1);
      startMicrowaveCooking();
    } else {
      startMicrowaveCooking();
    }
  }

  tagInteractive(registry, mwGroup, {
    id: 'microwave',
    room: 'dining',
    icon: '♨️',
    name: '奶油粉小微波炉',
    getStatus: () => {
      if (mwState === 'cooking') return `加热中 00:0${Math.ceil(mwTimer)} (${mwDishes[mwDishIdx].name})`;
      if (mwState === 'done') return `叮！${mwDishes[mwDishIdx].name} 烤好啦 ✨`;
      return `待机中 · 内有 ${mwDishes[mwDishIdx].name}`;
    },
    getDesc: () => '点一下关门开始旋转加热，倒计时结束后会“叮！”一声弹出热腾腾的美味食物！',
    focusPos: [2.05, 1.55, 0.35],
    focusTarget: [1.94, 1.32, -1.94],
    onClick: () => toggleMicrowave(),
    actions: [
      { label: '♨️ 开始做饭', onClick: () => startMicrowaveCooking() },
      { label: '🍽️ 换一道菜', onClick: () => { selectDish(mwDishIdx + 1); sound.playPop(620); mwDoorOpen = true; } },
      { label: '🚪 开/关炉门', onClick: () => { if (mwState === 'cooking') stopMicrowave(); mwDoorOpen = !mwDoorOpen; sound.playDoor(mwDoorOpen); } },
    ],
  });

  // ==================================================================
  // 4. FARMHOUSE KITCHEN SINK & WORKING FLOWING FAUCET!
  // ==================================================================
  const sinkGroup = new THREE.Group();
  sinkGroup.position.set(3.10, counterTopY, -1.96);

  // Recessed porcelain farmhouse basin (hollow cavity so water fills visibly!)
  const sinkW = 0.86;
  const sinkD = 0.62;
  const basinDepth = 0.24;
  addMesh(sinkGroup, box(sinkW, 0.05, sinkD), whiteGloss, [0, -basinDepth, 0]); // basin floor
  addMesh(sinkGroup, box(sinkW, basinDepth + 0.03, 0.06), whiteGloss, [0, -basinDepth / 2, sinkD / 2 - 0.02]); // front apron
  addMesh(sinkGroup, box(sinkW, basinDepth + 0.03, 0.14), whiteGloss, [0, -basinDepth / 2, -sinkD / 2 + 0.07]); // back faucet ledge
  addMesh(sinkGroup, box(0.06, basinDepth + 0.03, sinkD), whiteGloss, [-sinkW / 2 + 0.03, -basinDepth / 2, 0]);
  addMesh(sinkGroup, box(0.06, basinDepth + 0.03, sinkD), whiteGloss, [sinkW / 2 - 0.03, -basinDepth / 2, 0]);
  // Metal drain plug at bottom of basin
  addMesh(sinkGroup, cyl(0.048, 0.048, 0.015, 12), chrome, [0, -basinDepth + 0.03, 0.02]);

  // Curved Brass Swan-Neck Faucet Spout (TubeGeometry!)
  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, -0.24),
    new THREE.Vector3(0, 0.26, -0.24),
    new THREE.Vector3(0, 0.38, -0.14),
    new THREE.Vector3(0, 0.35, -0.02),
    new THREE.Vector3(0, 0.26, 0.02),
  ]);
  addMesh(sinkGroup, new THREE.TubeGeometry(faucetCurve, 18, 0.022, 10, false), brass, [0, 0, 0]);
  addMesh(sinkGroup, cyl(0.042, 0.048, 0.04, 12), brass, [0, 0.02, -0.24]);
  // Nozzle aerator ring
  addMesh(sinkGroup, cyl(0.027, 0.024, 0.03, 10), chrome, [0, 0.25, 0.02]);

  // Twistable Faucet Handle (rotates smoothly when turned ON!)
  const tapHandlePivot = new THREE.Group();
  tapHandlePivot.position.set(0.14, 0.05, -0.24);
  addMesh(tapHandlePivot, cyl(0.022, 0.026, 0.08, 10), brass, [0, 0.02, 0]);
  addMesh(tapHandlePivot, box(0.11, 0.022, 0.022), brass, [0, 0.065, 0]);
  addMesh(tapHandlePivot, box(0.022, 0.022, 0.11), brass, [0, 0.065, 0]);
  addMesh(tapHandlePivot, sph(0.018, 8, 6), mat(0x55a8f0), [0, 0.08, 0]); // blue cold-water cap
  sinkGroup.add(tapHandlePivot);
  addHitBox(sinkGroup, 0.94, 0.64, 0.68, [0, 0.14, -0.02]);

  // Cute pastel dish soap pump & yellow sponge on sink ledge
  addMesh(sinkGroup, cyl(0.042, 0.046, 0.14, 10), mat(0x88d4b8, { roughness: 0.3 }), [-0.28, 0.07, -0.24]);
  addMesh(sinkGroup, cyl(0.012, 0.012, 0.05, 8), whiteGloss, [-0.28, 0.16, -0.24]);
  addMesh(sinkGroup, box(0.09, 0.035, 0.06), mat(0xffdf59, { roughness: 0.95 }), [0.3, 0.02, -0.23], [0, 0.3, 0]);

  // --- Animated Flowing Water Stream + Rising Basin Water + Bubbles! ---
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x8ce2ff,
    emissive: 0x35a8e0,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.78,
    roughness: 0.08,
    metalness: 0.1,
  });
  const waterStream = addMesh(
    sinkGroup,
    cyl(0.018, 0.026, 0.45, 12),
    waterMat,
    [0, 0.02, 0.02],
    [0, 0, 0],
    { castShadow: false }
  );
  waterStream.visible = false;

  // Inner shimmering core of water stream
  const waterCore = addMesh(
    sinkGroup,
    cyl(0.008, 0.012, 0.45, 8),
    new THREE.MeshBasicMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.85 }),
    [0, 0.02, 0.02],
    [0, 0, 0],
    { castShadow: false }
  );
  waterCore.visible = false;

  // Basin rising water surface
  const basinWater = addMesh(
    sinkGroup,
    box(sinkW - 0.13, 0.02, sinkD - 0.22),
    new THREE.MeshStandardMaterial({ color: 0x7fd8fa, transparent: true, opacity: 0.62, roughness: 0.08 }),
    [0, -basinDepth + 0.02, 0.03],
    [0, 0, 0],
    { castShadow: false }
  );
  basinWater.visible = false;

  // Splash foam bubbles at impact point
  const foamBubbles = [];
  for (let i = 0; i < 6; i++) {
    const fb = addMesh(
      sinkGroup,
      sph(0.026 + (i % 3) * 0.008, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xeafbff, transparent: true, opacity: 0.85 }),
      [Math.cos(i) * 0.06, -0.18, 0.02 + Math.sin(i) * 0.06],
      [0, 0, 0],
      { castShadow: false }
    );
    fb.visible = false;
    foamBubbles.push(fb);
  }
  group.add(sinkGroup);

  let faucetOn = false;
  let waterLevel = 0; // 0 .. 1
  let splashAccum = 0;

  function setFaucet(on) {
    faucetOn = on;
    waterStream.visible = on;
    waterCore.visible = on;
    foamBubbles.forEach((b) => { b.visible = on; });
    if (on) {
      sound.playSwitch(true);
      sound.startWater();
      callbacks.discover('faucet');
      fx.spawnEmoji(new THREE.Vector3(3.10, counterTopY + 0.35, -1.85), '💧', { count: 2, speed: 0.5 });
      callbacks.onDollReact('dining', '哗啦啦～水龙头拧开啦，清澈的小水流真好玩！');
    } else {
      sound.playSwitch(false);
      sound.stopWater();
      callbacks.onDollReact('dining', '节约用水，把水龙头关好啦！');
    }
  }

  tagInteractive(registry, sinkGroup, {
    id: 'faucet',
    room: 'dining',
    icon: '🚰',
    name: '复古水槽与小水龙头',
    getStatus: () => (faucetOn ? '清澈流水哗啦啦 💧' : '已关闭'),
    getDesc: () => (faucetOn
      ? '水龙头已拧开！清澈的水流正哗啦啦流进陶瓷水槽里，还冒着亮晶晶的小水泡！'
      : '点一下拧开黄铜水龙头开关，就能放出流动的清水洗水果和碗碟哦！'),
    focusPos: [3.10, 1.65, 0.25],
    focusTarget: [3.10, 1.15, -1.96],
    onClick: () => setFaucet(!faucetOn),
    actions: [
      { label: '🚰 拧开 / 关闭水龙头', onClick: () => setFaucet(!faucetOn) },
    ],
  });

  // ==================================================================
  // 5. POP-UP PASTEL MINT TOASTER & STOVE KETTLE
  // ==================================================================
  const toasterGroup = new THREE.Group();
  toasterGroup.position.set(3.92, counterTopY, -1.92);
  addMesh(toasterGroup, box(0.32, 0.22, 0.22), mat(0x98dec8, { roughness: 0.32 }), [0, 0.11, 0]);
  addMesh(toasterGroup, box(0.24, 0.02, 0.04), mat(0x2d2a29), [0, 0.22, -0.04]);
  addMesh(toasterGroup, box(0.24, 0.02, 0.04), mat(0x2d2a29), [0, 0.22, 0.04]);
  const toast1 = addMesh(toasterGroup, box(0.18, 0.16, 0.028), mat(0xd89b55), [0, 0.24, -0.04]);
  const toast2 = addMesh(toasterGroup, box(0.18, 0.16, 0.028), mat(0xd89b55), [0, 0.24, 0.04]);
  const toastLever = addMesh(toasterGroup, box(0.05, 0.028, 0.04), chrome, [0.18, 0.15, 0]);
  addHitBox(toasterGroup, 0.44, 0.38, 0.36, [0, 0.18, 0]);
  group.add(toasterGroup);

  let toastState = 'up'; // 'up' | 'toasting' | 'popped'
  let toastTimer = 0;

  tagInteractive(registry, toasterGroup, {
    id: 'toaster',
    room: 'dining',
    icon: '🍞',
    name: '薄荷弹跳吐司机',
    getStatus: () => (toastState === 'toasting' ? '正在烤吐司…' : '香脆吐司准备就绪！'),
    getDesc: () => '点一下按下开关，等两秒钟两片金黄吐司就会“啪！”地弹出来！',
    focusPos: [3.95, 1.55, 0.15],
    focusTarget: [3.92, 1.25, -1.92],
    onClick: () => {
      if (toastState === 'toasting') return;
      toastState = 'toasting';
      toastTimer = 2.0;
      sound.playSwitch(true);
      callbacks.discover('toaster');
    },
  });

  // Mini 2-burner Stove & Whistling Red Kettle
  const stoveGroup = new THREE.Group();
  stoveGroup.position.set(4.52, counterTopY, -1.96);
  addMesh(stoveGroup, box(0.56, 0.04, 0.5), mat(0x464a50, { roughness: 0.4 }), [0, 0.02, 0]);
  addMesh(stoveGroup, cyl(0.12, 0.12, 0.02, 16), mat(0x242629), [0, 0.045, 0]);
  // Cute red kettle
  addMesh(stoveGroup, sph(0.12, 14, 10), mat(0xe35f5b, { roughness: 0.28, metalness: 0.15 }), [0, 0.14, 0], [0, 0, 0], { scale: [1, 0.85, 1] });
  addMesh(stoveGroup, cyl(0.06, 0.06, 0.04, 12), chrome, [0, 0.23, 0]);
  addMesh(stoveGroup, new THREE.TorusGeometry(0.11, 0.015, 8, 16, Math.PI), mat(0x2e2e30), [0, 0.21, 0]);
  const stoveRingMat = new THREE.MeshBasicMaterial({ color: 0x3da8ff, transparent: true, opacity: 0 });
  addMesh(stoveGroup, new THREE.TorusGeometry(0.11, 0.012, 8, 18), stoveRingMat, [0, 0.055, 0], [Math.PI / 2, 0, 0], { castShadow: false });
  addHitBox(stoveGroup, 0.6, 0.36, 0.56, [0, 0.16, 0]);
  group.add(stoveGroup);

  let kettleBoiling = false;
  let kettleSteamAccum = 0;
  tagInteractive(registry, stoveGroup, {
    id: 'kettle',
    room: 'dining',
    icon: '🫖',
    name: '红彤彤小水壶',
    getStatus: () => (kettleBoiling ? '小火咕嘟烧水中 💨' : '已关火'),
    getDesc: () => '迷你燃气灶上的复古红水壶，点一下就能点火烧热茶水！',
    focusPos: [4.4, 1.55, 0.15],
    focusTarget: [4.52, 1.25, -1.96],
    onClick: () => {
      kettleBoiling = !kettleBoiling;
      stoveRingMat.opacity = kettleBoiling ? 0.9 : 0;
      sound.playSwitch(kettleBoiling);
    },
  });

  // ==================================================================
  // 6. DINING TABLE, 4 CHAIRS, STRAWBERRY BIRTHDAY CAKE & PENDANT LAMP
  // ==================================================================
  const diningGroup = new THREE.Group();
  diningGroup.position.set(2.75, Y, 0.62);

  // Dining Table with red-gingham runner
  addMesh(diningGroup, box(1.72, 0.07, 1.02), oakTop, [0, 0.72, 0]);
  addMesh(
    diningGroup,
    box(1.74, 0.014, 0.44),
    new THREE.MeshStandardMaterial({ map: createGinghamTexture(), roughness: 0.88 }),
    [0, 0.762, 0],
    [0, 0, 0],
    { castShadow: false }
  );
  [[-0.74, -0.4], [0.74, -0.4], [-0.74, 0.4], [0.74, 0.4]].forEach(([lx, lz]) => {
    addMesh(diningGroup, cyl(0.036, 0.028, 0.72, 8), oakTop, [lx, 0.36, lz]);
  });

  // 4 Wooden Dining Chairs with pastel cushions
  const chairSpecs = [
    [-0.42, -0.64, 0],
    [0.42, -0.64, 0],
    [-0.42, 0.64, Math.PI],
    [0.42, 0.64, Math.PI],
  ];
  const cushionColors = [0xf6b8b8, 0xa8d8c8, 0xf7d788, 0xc3b8eb];
  chairSpecs.forEach(([cx, cz, ry], idx) => {
    const ch = new THREE.Group();
    ch.position.set(cx, 0, cz);
    ch.rotation.y = ry;
    addMesh(ch, box(0.42, 0.05, 0.42), oakTop, [0, 0.44, 0]);
    addMesh(ch, box(0.36, 0.04, 0.36), mat(cushionColors[idx], { roughness: 0.9 }), [0, 0.48, 0]);
    [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]].forEach(([lx, lz]) => {
      addMesh(ch, cyl(0.02, 0.018, 0.44, 8), oakTop, [lx, 0.22, lz]);
    });
    // Backrest posts + curved rail
    addMesh(ch, cyl(0.02, 0.02, 0.46, 8), oakTop, [-0.16, 0.68, -0.17]);
    addMesh(ch, cyl(0.02, 0.02, 0.46, 8), oakTop, [0.16, 0.68, -0.17]);
    addMesh(ch, box(0.38, 0.13, 0.04), oakTop, [0, 0.84, -0.17]);
    addMesh(ch, box(0.36, 0.06, 0.03), oakTop, [0, 0.64, -0.17]);
    diningGroup.add(ch);
  });

  // Place settings (4 white plates + pastel cups)
  [[-0.44, -0.3], [0.44, -0.3], [-0.44, 0.3], [0.44, 0.3]].forEach(([px, pz]) => {
    addMesh(diningGroup, cyl(0.11, 0.09, 0.016, 14), whiteGloss, [px, 0.77, pz]);
  });

  // Centerpiece 2-Tier Strawberry Birthday Cake with Clickable Candles!
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(0, 0.77, 0);
  addMesh(cakeGroup, cyl(0.22, 0.2, 0.025, 18), whiteGloss, [0, 0.012, 0]);
  addMesh(cakeGroup, cyl(0.17, 0.17, 0.11, 18), mat(0xfff5e4), [0, 0.08, 0]);
  addMesh(cakeGroup, cyl(0.176, 0.176, 0.03, 18), mat(0xffa4bc), [0, 0.135, 0]);
  addMesh(cakeGroup, cyl(0.11, 0.11, 0.09, 16), mat(0xfff5e4), [0, 0.19, 0]);
  addMesh(cakeGroup, cyl(0.116, 0.116, 0.024, 16), mat(0xff8fab), [0, 0.235, 0]);
  // Strawberries around top rim
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addMesh(cakeGroup, sph(0.024, 8, 6), mat(0xe63547), [Math.cos(a) * 0.13, 0.155, Math.sin(a) * 0.13]);
  }
  // 3 Birthday Candles + Toggleable Flames
  const candleFlames = [];
  [[-0.045, 0], [0.045, 0], [0, 0.045]].forEach(([cx, cz], idx) => {
    addMesh(cakeGroup, cyl(0.012, 0.012, 0.1, 8), mat([0x8fd6ff, 0xffdf75, 0xff9ec4][idx]), [cx, 0.29, cz]);
    const fl = addMesh(
      cakeGroup,
      new THREE.ConeGeometry(0.018, 0.055, 8),
      new THREE.MeshBasicMaterial({ color: 0xffc63d }),
      [cx, 0.365, cz],
      [0, 0, 0],
      { castShadow: false }
    );
    fl.visible = false;
    candleFlames.push(fl);
  });
  const cakeLight = new THREE.PointLight(0xffb855, 0, 2.2, 2);
  cakeLight.position.set(0, 0.46, 0);
  cakeGroup.add(cakeLight);
  diningGroup.add(cakeGroup);
  group.add(diningGroup);

  let candlesLit = false;
  function setCandles(lit) {
    candlesLit = lit;
    candleFlames.forEach((f) => { f.visible = lit; });
    cakeLight.intensity = lit ? 1.2 : 0;
    if (lit) {
      sound.playChime([523.25, 523.25, 587.33, 523.25, 698.46, 659.25], 0.11, 0.11);
      callbacks.discover('cake');
      fx.spawnEmoji(new THREE.Vector3(2.75, Y + 1.25, 0.62), '✨', { count: 4, speed: 0.55 });
      callbacks.onDollReact('dining', '哇！草莓蛋糕蜡烛点亮啦，棠棠许个甜甜的愿望吧！');
    } else {
      sound.playPop(420, 0.1);
      fx.spawnPuff(new THREE.Vector3(2.75, Y + 1.15, 0.62), { color: 0xf0f0f0, count: 3, spread: 0.12, speed: 0.35, scale: 0.45, life: 0.9 });
    }
  }

  tagInteractive(registry, cakeGroup, {
    id: 'cake',
    room: 'dining',
    icon: '🎂',
    name: '双层草莓奶油蛋糕',
    getStatus: () => (candlesLit ? '蜡烛许愿点亮中 🕯️' : '准备切蛋糕啦'),
    getDesc: () => '摆在红白格纹餐桌上的双层草莓蛋糕，点一下就能点亮或吹灭生日小蜡烛！',
    focusPos: [2.75, 1.85, 2.5],
    focusTarget: [2.75, 1.12, 0.62],
    onClick: () => setCandles(!candlesLit),
  });

  // Overhead Scalloped Dining Pendant Lamp
  const pendantGroup = new THREE.Group();
  pendantGroup.position.set(2.75, HOUSE.CEIL1_Y, 0.62);
  addMesh(pendantGroup, cyl(0.015, 0.015, 0.54, 8), brass, [0, -0.27, 0]);
  const pShadeMat = new THREE.MeshStandardMaterial({
    color: 0xffe9c2,
    emissive: 0xffbe63,
    emissiveIntensity: 0.08,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  addMesh(pendantGroup, cyl(0.11, 0.32, 0.24, 18, 1, true), pShadeMat, [0, -0.58, 0]);
  addMesh(pendantGroup, sph(0.065, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd278, emissiveIntensity: 0.2 }), [0, -0.62, 0], [0, 0, 0], { castShadow: false });
  const diningLight = new THREE.PointLight(0xffd796, 0, 6.8, 1.55);
  diningLight.position.set(0, -0.78, 0);
  pendantGroup.add(diningLight);
  group.add(pendantGroup);

  let diningLampOn = false;
  function setDiningLamp(on, silent = false) {
    diningLampOn = on;
    pShadeMat.emissiveIntensity = on ? 1.2 : 0.06;
    diningLight.intensity = on ? 2.5 : 0;
    if (!silent) sound.playSwitch(on);
  }

  tagInteractive(registry, pendantGroup, {
    id: 'dining_lamp',
    room: 'dining',
    icon: '🏮',
    name: '餐厅暖光吊灯',
    getStatus: () => (diningLampOn ? '温暖照明中 ✨' : '已关闭'),
    getDesc: () => '挂在餐桌正上方的奶油色大吊灯，晚饭时间打开格外有氛围！',
    focusPos: [2.75, 2.35, 3.2],
    focusTarget: [2.75, 2.35, 0.62],
    onClick: () => setDiningLamp(!diningLampOn),
  });

  function setRoomLights(on) {
    setDiningLamp(on, true);
  }

  // ==================================================================
  // PER-FRAME ANIMATIONS
  // ==================================================================
  function update(dt, elapsed) {
    const k = Math.min(1, dt * 7);

    // Smooth Fridge & Freezer hinged doors
    const targetUpperRot = fridgeOpen ? -1.52 : 0;
    const targetLowerRot = freezerOpen ? -1.45 : 0;
    upperDoorPivot.rotation.y += (targetUpperRot - upperDoorPivot.rotation.y) * k;
    lowerDoorPivot.rotation.y += (targetLowerRot - lowerDoorPivot.rotation.y) * k;

    // Smooth Microwave door & cooking cycle
    const targetMwDoorRot = mwDoorOpen ? -1.38 : 0;
    mwDoorPivot.rotation.y += (targetMwDoorRot - mwDoorPivot.rotation.y) * k;

    if (mwState === 'cooking') {
      mwTurntable.rotation.y += dt * 2.2;
      mwDial.rotation.y += dt * 0.8;
      mwTimer -= dt;
      const sec = Math.max(0, Math.ceil(mwTimer));
      if (sec !== mwLastSec) {
        mwLastSec = sec;
        mwDisplay.draw(`00:0${sec}`, '#FFBE4F');
      }
      mwSteamAccum += dt;
      if (mwSteamAccum > 0.35) {
        mwSteamAccum = 0;
        fx.spawnPuff(new THREE.Vector3(1.86, counterTopY + 0.52, -1.94), { color: 0xfff8ee, scale: 0.45, speed: 0.38, life: 1.0 });
      }
      if (mwTimer <= 0) {
        mwState = 'done';
        mwDoorOpen = true;
        mwLight.intensity = 1.25;
        mwBulbMat.emissiveIntensity = 1.1;
        mwDisplay.draw('DONE!', '#76FF9A');
        sound.stopMicrowaveHum();
        sound.playMicrowaveDing();
        fx.spawnPuff(new THREE.Vector3(1.88, counterTopY + 0.32, -1.68), { color: 0xfff6e0, count: 5, spread: 0.22, speed: 0.45, scale: 0.65, life: 1.3 });
        fx.spawnEmoji(new THREE.Vector3(1.88, counterTopY + 0.56, -1.7), mwDishes[mwDishIdx].emoji, { count: 3, speed: 0.65 });
        callbacks.onDollReact('dining', `叮！${mwDishes[mwDishIdx].name} 烤好啦，热腾腾的超级香！`);
        callbacks.refreshInspectCard('microwave');
      }
    }

    // Faucet twisting handle, flowing water stream shimmer & rising basin water!
    const targetHandleRot = faucetOn ? Math.PI * 0.55 : 0;
    tapHandlePivot.rotation.y += (targetHandleRot - tapHandlePivot.rotation.y) * k;

    if (faucetOn) {
      waterLevel = Math.min(1, waterLevel + dt * 0.45);
      const pulse = 0.88 + Math.sin(elapsed * 28) * 0.14;
      waterStream.scale.set(pulse, 1, pulse);
      waterCore.scale.set(0.8 + Math.cos(elapsed * 32) * 0.25, 1, 0.8 + Math.cos(elapsed * 32) * 0.25);
      foamBubbles.forEach((b, i) => {
        const a = elapsed * 4.5 + i * 1.1;
        b.position.x = Math.cos(a) * (0.045 + (i % 2) * 0.035);
        b.position.z = 0.02 + Math.sin(a) * (0.045 + (i % 2) * 0.035);
        b.position.y = -basinDepth + 0.04 + waterLevel * 0.1 + Math.abs(Math.sin(elapsed * 9 + i)) * 0.04;
      });
      splashAccum += dt;
      if (splashAccum > 0.14) {
        splashAccum = 0;
        fx.spawnPuff(new THREE.Vector3(3.10, counterTopY - 0.12 + waterLevel * 0.1, -1.94), {
          color: 0xbff0ff,
          count: 1,
          spread: 0.12,
          speed: 0.42,
          scale: 0.26,
          life: 0.45,
          gravity: -1.6,
        });
      }
    } else {
      waterLevel = Math.max(0, waterLevel - dt * 0.35);
    }
    basinWater.visible = waterLevel > 0.02;
    basinWater.position.y = -basinDepth + 0.03 + waterLevel * 0.11 + Math.sin(elapsed * 5) * 0.004;

    // Toaster cycle
    if (toastState === 'toasting') {
      toastTimer -= dt;
      toast1.position.y += (0.14 - toast1.position.y) * Math.min(1, dt * 10);
      toast2.position.y += (0.14 - toast2.position.y) * Math.min(1, dt * 10);
      toastLever.position.y += (0.07 - toastLever.position.y) * Math.min(1, dt * 10);
      if (toastTimer <= 0) {
        toastState = 'popped';
        sound.playToasterPop();
        fx.spawnEmoji(new THREE.Vector3(3.92, counterTopY + 0.45, -1.92), '🍞', { count: 2, speed: 0.6 });
        callbacks.onDollReact('dining', '啪！两片金黄香脆的烤吐司弹出来啦！');
        callbacks.refreshInspectCard('toaster');
      }
    } else {
      const restY = toastState === 'popped' ? 0.31 : 0.24;
      toast1.position.y += (restY - toast1.position.y) * Math.min(1, dt * 14);
      toast2.position.y += (restY - toast2.position.y) * Math.min(1, dt * 14);
      toastLever.position.y += (0.15 - toastLever.position.y) * Math.min(1, dt * 14);
    }

    // Boiling kettle steam
    if (kettleBoiling) {
      kettleSteamAccum += dt;
      if (kettleSteamAccum > 0.25) {
        kettleSteamAccum = 0;
        fx.spawnPuff(new THREE.Vector3(4.52, counterTopY + 0.32, -1.96), { color: 0xffffff, scale: 0.38, speed: 0.48, life: 0.9 });
      }
    }

    // Flickering birthday cake candles
    if (candlesLit) {
      candleFlames.forEach((f, i) => {
        f.scale.set(1, 0.85 + Math.sin(elapsed * 16 + i * 2) * 0.22, 1);
      });
    }
  }

  return { group, update, setRoomLights };
}
