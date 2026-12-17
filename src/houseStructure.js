import * as THREE from 'three';
import { HOUSE } from './constants.js';
import { addMesh, box, cyl, mat, sph } from './helpers.js';
import {
  createBacksplashTexture,
  createBedroomWallpaper,
  createBrickTexture,
  createKitchenTileTexture,
  createRoofShingleTexture,
  createSignboardTexture,
  createStripedWallpaper,
  createWoodFloorTexture,
} from './textures.js';

export function buildHouseStructure(scene, fx) {
  const houseGroup = new THREE.Group();
  scene.add(houseGroup);

  const creamStucco = mat(0xfff5e4, { roughness: 0.78 });
  const timberOak = mat(0xc78d58, { roughness: 0.65 });
  const darkOak = mat(0x9b683e, { roughness: 0.68 });
  const trimWhite = mat(0xfffaf0, { roughness: 0.62 });
  const sageShutter = mat(0x88b391, { roughness: 0.68 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xcbeeff,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.42,
  });

  // ------------------------------------------------------------------
  // 1. Foundation Plinth & Front Wooden Porch + Steps
  // ------------------------------------------------------------------
  // Main house stone foundation (Y: 0 -> 0.24)
  addMesh(houseGroup, box(10.56, HOUSE.FLOOR1_Y, 4.96), mat(0xebe0cf, { roughness: 0.85 }), [0, HOUSE.FLOOR1_Y / 2, -0.2]);

  // Front wooden veranda deck extending Z: 2.2 -> 3.25
  const porchTex = createWoodFloorTexture('#CFA06F', '#B68352', 4, 1);
  addMesh(
    houseGroup,
    box(10.6, HOUSE.FLOOR1_Y, 1.08),
    new THREE.MeshStandardMaterial({ map: porchTex, roughness: 0.72 }),
    [0, HOUSE.FLOOR1_Y / 2, 2.74]
  );

  // Two wide front steps centered at X = 0
  addMesh(houseGroup, box(2.5, 0.14, 0.42), timberOak, [0, 0.07, 3.48]);
  addMesh(houseGroup, box(2.2, 0.07, 0.34), timberOak, [0, 0.035, 3.82]);

  // Welcome doormat at porch center
  addMesh(houseGroup, box(1.25, 0.025, 0.62), mat(0xc98b5b, { roughness: 0.95 }), [0, HOUSE.FLOOR1_Y + 0.013, 2.78]);
  addMesh(houseGroup, box(1.08, 0.028, 0.46), mat(0xdf9e6b, { roughness: 0.95 }), [0, HOUSE.FLOOR1_Y + 0.014, 2.78]);

  // Cute front porch railings on left & right of steps (leaves rooms unobstructed!)
  const buildPorchRail = (xStart, xEnd) => {
    const len = xEnd - xStart;
    const cx = (xStart + xEnd) / 2;
    addMesh(houseGroup, box(len, 0.07, 0.07), trimWhite, [cx, HOUSE.FLOOR1_Y + 0.56, 3.22]);
    addMesh(houseGroup, box(len, 0.05, 0.05), trimWhite, [cx, HOUSE.FLOOR1_Y + 0.14, 3.22]);
    const posts = Math.max(3, Math.round(len / 0.42));
    for (let i = 0; i <= posts; i++) {
      const px = xStart + (i / posts) * len;
      const isCorner = i === 0 || i === posts;
      addMesh(
        houseGroup,
        box(isCorner ? 0.09 : 0.04, isCorner ? 0.64 : 0.46, isCorner ? 0.09 : 0.04),
        trimWhite,
        [px, HOUSE.FLOOR1_Y + (isCorner ? 0.32 : 0.35), 3.22]
      );
      if (isCorner) {
        addMesh(houseGroup, sph(0.065, 10, 8), trimWhite, [px, HOUSE.FLOOR1_Y + 0.67, 3.22]);
      }
    }
  };
  buildPorchRail(-5.15, -1.28);
  buildPorchRail(1.28, 5.15);

  // ------------------------------------------------------------------
  // 2. Room Floors (1F & 2F) + Inter-floor Structural Slab
  // ------------------------------------------------------------------
  const livingFloorTex = createWoodFloorTexture('#DDA972', '#C58D56', 2.5, 2.5);
  const kitchenFloorTex = createKitchenTileTexture('#FFF9EE', '#D2EBE3', 3.5, 3.5);
  const loungeFloorTex = createWoodFloorTexture('#E5BE8F', '#CE9F6E', 2.5, 2.5);
  const bedroomFloorTex = createWoodFloorTexture('#EED3B3', '#D9B691', 2.5, 2.5);

  // 1F Left (Living Room) & Right (Dining/Kitchen) top floor panels (thin overlay on foundation)
  addMesh(
    houseGroup,
    box(4.96, 0.02, 4.64),
    new THREE.MeshStandardMaterial({ map: livingFloorTex, roughness: 0.65 }),
    [-2.56, HOUSE.FLOOR1_Y + 0.002, -0.12],
    [0, 0, 0],
    { castShadow: false }
  );
  addMesh(
    houseGroup,
    box(4.96, 0.02, 4.64),
    new THREE.MeshStandardMaterial({ map: kitchenFloorTex, roughness: 0.45 }),
    [2.56, HOUSE.FLOOR1_Y + 0.002, -0.12],
    [0, 0, 0],
    { castShadow: false }
  );

  // 1F Ceiling / 2F Floor structural slab (Y: 3.00 -> 3.16)
  // Built in sections so the spiral staircase corner (-4.45, -1.85) has a crisp landing hole!
  addMesh(houseGroup, box(10.52, 0.16, 3.64), trimWhite, [0, 3.08, 0.42]);
  addMesh(houseGroup, box(9.1, 0.16, 1.24), trimWhite, [0.71, 3.08, -2.02]);
  // 2F Left (Lounge) floor top surface (matching cutout)
  const loungeFloorMat = new THREE.MeshStandardMaterial({ map: loungeFloorTex, roughness: 0.65 });
  addMesh(houseGroup, box(4.96, 0.02, 3.52), loungeFloorMat, [-2.56, HOUSE.FLOOR2_Y + 0.002, 0.44], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(3.75, 0.02, 1.12), loungeFloorMat, [-1.96, HOUSE.FLOOR2_Y + 0.002, -1.88], [0, 0, 0], { castShadow: false });

  // 2F Right (Bedroom) floor top surface
  addMesh(
    houseGroup,
    box(4.96, 0.02, 4.64),
    new THREE.MeshStandardMaterial({ map: bedroomFloorTex, roughness: 0.65 }),
    [2.56, HOUSE.FLOOR2_Y + 0.002, -0.12],
    [0, 0, 0],
    { castShadow: false }
  );

  // 2F Ceiling slab (Y: 5.88 -> 6.02)
  addMesh(houseGroup, box(10.52, 0.14, 4.86), trimWhite, [0, 5.95, -0.2]);

  // Decorative wooden facade beam between 1F & 2F + House Nameplate ("堂堂的娃娃屋")
  addMesh(houseGroup, box(10.68, 0.22, 0.18), timberOak, [0, 3.08, 2.26]);
  addMesh(houseGroup, box(10.68, 0.18, 0.18), timberOak, [0, 5.94, 2.26]);

  // Front thin framing posts at outer corners so it reads as an authentic miniature dollhouse
  [-5.14, 0, 5.14].forEach((px) => {
    addMesh(houseGroup, box(0.14, 5.76, 0.14), timberOak, [px, 3.1, 2.22]);
  });

  // Carved Nameplate Signboard ("堂堂的娃娃屋") neatly centered on the floor beam without peeking into 2F rooms
  const signTex = createSignboardTexture();
  addMesh(houseGroup, box(2.42, 0.54, 0.11), darkOak, [0, 3.03, 2.34]);
  addMesh(
    houseGroup,
    box(2.28, 0.44, 0.03),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.55 }),
    [0, 3.03, 2.405],
    [0, 0, 0],
    { castShadow: false }
  );

  // Warm Front Porch Welcome Lantern right beneath the nameplate so little Tangtang & steps glow warmly at night!
  const porchLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xffc663,
    emissiveIntensity: 0.15,
    roughness: 0.3,
  });
  addMesh(houseGroup, cyl(0.08, 0.12, 0.06, 10), mat(0x4a382c), [0, 2.66, 2.38]);
  addMesh(houseGroup, sph(0.095, 12, 10), porchLanternMat, [0, 2.58, 2.38], [0, 0, 0], { castShadow: false });
  const porchLight = new THREE.PointLight(0xffcf82, 0, 5.5, 1.6);
  porchLight.position.set(0, 2.45, 2.85);
  houseGroup.add(porchLight);

  // ------------------------------------------------------------------
  // 3. Exterior & Interior Walls (Back, Left, Right, Center Partition)
  // ------------------------------------------------------------------
  // Helper to build a framed cottage window (with exterior shutters & optional flowerbox)
  const addWindow = (parent, pos, rotY, w = 1.05, h = 1.05, { shutters = true, flowerbox = false, glass = true } = {}) => {
    const wg = new THREE.Group();
    wg.position.set(...pos);
    wg.rotation.y = rotY;
    // Outer frame
    const ft = 0.08;
    addMesh(wg, box(w + ft * 2, ft, 0.22), trimWhite, [0, h / 2 + ft / 2, 0]);
    addMesh(wg, box(w + ft * 2, ft, 0.22), trimWhite, [0, -h / 2 - ft / 2, 0]);
    addMesh(wg, box(ft, h, 0.22), trimWhite, [-w / 2 - ft / 2, 0, 0]);
    addMesh(wg, box(ft, h, 0.22), trimWhite, [w / 2 + ft / 2, 0, 0]);
    // Mullions (cross bars)
    addMesh(wg, box(0.04, h, 0.08), trimWhite, [0, 0, 0]);
    addMesh(wg, box(w, 0.04, 0.08), trimWhite, [0, 0, 0]);
    if (glass) {
      addMesh(wg, box(w, h, 0.02), glassMat, [0, 0, 0], [0, 0, 0], { castShadow: false, receiveShadow: false });
    }
    if (shutters) {
      addMesh(wg, box(0.32, h + 0.04, 0.05), sageShutter, [-w / 2 - 0.24, 0, -0.1]);
      addMesh(wg, box(0.32, h + 0.04, 0.05), sageShutter, [w / 2 + 0.24, 0, -0.1]);
    }
    if (flowerbox) {
      addMesh(wg, box(w + 0.16, 0.2, 0.26), timberOak, [0, -h / 2 - 0.16, -0.18]);
      const cols = [0xf27d8b, 0xffd166, 0xff9ec4, 0xfff3b0];
      for (let i = 0; i < 6; i++) {
        const fx = -w / 2 + 0.1 + (i / 5) * (w - 0.2);
        addMesh(wg, sph(0.085, 8, 6), mat(0x5fa85c), [fx, -h / 2 - 0.04, -0.2]);
        addMesh(wg, sph(0.065, 8, 6), mat(cols[i % cols.length]), [fx, -h / 2 + 0.03, -0.22]);
      }
    }
    parent.add(wg);
    return wg;
  };

  // --- Back Wall Exterior Shell (Z = -2.56, thickness 0.12) ---
  addMesh(houseGroup, box(10.56, 5.82, 0.12), creamStucco, [0, 3.12, -2.56]);
  // Timber corner trim & horizontal belly band on exterior back
  [-5.22, 0, 5.22].forEach((x) => addMesh(houseGroup, box(0.16, 5.84, 0.16), timberOak, [x, 3.12, -2.58]));
  addMesh(houseGroup, box(10.6, 0.18, 0.16), timberOak, [0, 3.08, -2.58]);

  // Decorative exterior back windows with shutters & flowerboxes (so rotating 360° behind the house is adorable!)
  addWindow(houseGroup, [-2.95, 1.75, -2.56], 0, 1.1, 1.05, { shutters: true, flowerbox: true });
  addWindow(houseGroup, [3.1, 1.85, -2.56], 0, 1.05, 0.9, { shutters: true, flowerbox: true });
  addWindow(houseGroup, [-3.1, 4.65, -2.56], 0, 1.05, 1.05, { shutters: true, flowerbox: true });
  addWindow(houseGroup, [2.85, 4.65, -2.56], 0, 1.1, 1.05, { shutters: true, flowerbox: true });

  // --- Interior Room Wallpapers (placed at Z = -2.47 facing +Z to eliminate any z-fighting!) ---
  const livingWallTex = createStripedWallpaper('#FDF4E3', '#F5E7CE', 4, 1);
  const backsplashTex = createBacksplashTexture();
  const loungeWallTex = createStripedWallpaper('#F6EDF2', '#EBDEE7', 4, 1);
  const bedroomWallTex = createBedroomWallpaper();

  // 1F Left Living Room back wall + white wainscoting
  addMesh(houseGroup, box(4.96, 2.74, 0.04), new THREE.MeshStandardMaterial({ map: livingWallTex, roughness: 0.8 }), [-2.56, 1.62, -2.47], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(4.96, 0.78, 0.06), trimWhite, [-2.56, 0.63, -2.46], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(4.96, 0.06, 0.08), trimWhite, [-2.56, 1.04, -2.45], [0, 0, 0], { castShadow: false });

  // 1F Right Kitchen/Dining back wall + tiled backsplash strip
  addMesh(houseGroup, box(4.96, 2.74, 0.04), mat(0xfff9f0, { roughness: 0.8 }), [2.56, 1.62, -2.47], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(3.62, 1.1, 0.05), new THREE.MeshStandardMaterial({ map: backsplashTex, roughness: 0.45 }), [3.14, 1.56, -2.46], [0, 0, 0], { castShadow: false });

  // 2F Left Lounge back wall + wainscoting
  addMesh(houseGroup, box(4.96, 2.7, 0.04), new THREE.MeshStandardMaterial({ map: loungeWallTex, roughness: 0.8 }), [-2.56, 4.52, -2.47], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(4.96, 0.72, 0.06), trimWhite, [-2.56, 3.52, -2.46], [0, 0, 0], { castShadow: false });

  // 2F Right Bedroom back wall + wainscoting
  addMesh(houseGroup, box(4.96, 2.7, 0.04), new THREE.MeshStandardMaterial({ map: bedroomWallTex, roughness: 0.8 }), [2.56, 4.52, -2.47], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(4.96, 0.72, 0.06), trimWhite, [2.56, 3.52, -2.46], [0, 0, 0], { castShadow: false });

  // Interior Window Framing on back wall (gives nice painted interior window recesses with curtains!)
  const addInteriorWindowWithCurtains = (x, y, w, h, curtainColor) => {
    const g = new THREE.Group();
    g.position.set(x, y, -2.42);
    // Sky-tinted glass pane
    addMesh(g, box(w, h, 0.03), mat(0xcceeff, { roughness: 0.2, emissive: 0x335577, emissiveIntensity: 0.15 }), [0, 0, 0], [0, 0, 0], { castShadow: false });
    addMesh(g, box(w + 0.12, 0.06, 0.08), trimWhite, [0, h / 2 + 0.02, 0.02]);
    addMesh(g, box(w + 0.16, 0.07, 0.12), trimWhite, [0, -h / 2 - 0.03, 0.03]);
    addMesh(g, box(0.04, h, 0.06), trimWhite, [0, 0, 0.02]);
    addMesh(g, box(w, 0.04, 0.06), trimWhite, [0, 0, 0.02]);
    if (curtainColor) {
      // Curtain rod + tied-back side drapes
      addMesh(g, cyl(0.02, 0.02, w + 0.45, 8), darkOak, [0, h / 2 + 0.12, 0.07], [0, 0, Math.PI / 2]);
      const cMat = mat(curtainColor, { roughness: 0.88 });
      [-1, 1].forEach((side) => {
        addMesh(g, box(0.26, h + 0.22, 0.07), cMat, [side * (w / 2 + 0.06), -0.02, 0.06], [0, 0, side * 0.06]);
      });
    }
    houseGroup.add(g);
  };
  addInteriorWindowWithCurtains(3.1, 1.9, 1.02, 0.86, 0xf8c8b8);
  addInteriorWindowWithCurtains(-3.42, 4.65, 0.96, 1.02, 0xf3d48c);
  addInteriorWindowWithCurtains(2.85, 4.68, 1.06, 1.02, 0xf6c2cc);

  // --- Left Outer Wall (X = -5.12) ---
  addMesh(houseGroup, box(0.16, 5.82, 4.86), creamStucco, [-5.12, 3.12, -0.2]);
  // Interior left faces
  addMesh(houseGroup, box(0.03, 2.74, 4.64), new THREE.MeshStandardMaterial({ map: livingWallTex, roughness: 0.8 }), [-5.03, 1.62, -0.12], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(0.03, 2.7, 4.64), new THREE.MeshStandardMaterial({ map: loungeWallTex, roughness: 0.8 }), [-5.03, 4.52, -0.12], [0, 0, 0], { castShadow: false });
  // Left exterior windows (rotated +/- PI/2)
  addWindow(houseGroup, [-5.18, 4.58, 0.2], Math.PI / 2, 1.05, 1.05, { shutters: true, flowerbox: true });
  addWindow(houseGroup, [-5.18, 1.75, 1.05], Math.PI / 2, 0.85, 0.9, { shutters: true, flowerbox: false });

  // --- Right Outer Wall (X = +5.12) with 1F Kitchen Window + 2F French Balcony Door ---
  // 1F Right Wall (below & around garden window)
  addMesh(houseGroup, box(0.16, 2.78, 4.86), creamStucco, [5.12, 1.63, -0.2]);
  addMesh(houseGroup, box(0.03, 2.74, 4.64), mat(0xfff9f0, { roughness: 0.8 }), [5.03, 1.62, -0.12], [0, 0, 0], { castShadow: false });
  addWindow(houseGroup, [5.18, 1.78, 0.35], -Math.PI / 2, 1.15, 1.0, { shutters: true, flowerbox: true });

  // 2F Right Wall with genuine open doorway to the Side Flower Balcony (Z: -0.35 .. +1.05)
  addMesh(houseGroup, box(0.16, 2.74, 2.25), creamStucco, [5.12, 4.52, -1.48]); // back half
  addMesh(houseGroup, box(0.16, 2.74, 1.18), creamStucco, [5.12, 4.52, 1.64]);  // front pier
  addMesh(houseGroup, box(0.16, 0.62, 1.42), creamStucco, [5.12, 5.58, 0.35]);  // lintel above French door
  // Bedroom interior right wallpaper pieces
  addMesh(houseGroup, box(0.03, 2.7, 2.15), new THREE.MeshStandardMaterial({ map: bedroomWallTex, roughness: 0.8 }), [5.03, 4.52, -1.44], [0, 0, 0], { castShadow: false });
  addMesh(houseGroup, box(0.03, 2.7, 1.12), new THREE.MeshStandardMaterial({ map: bedroomWallTex, roughness: 0.8 }), [5.03, 4.52, 1.62], [0, 0, 0], { castShadow: false });
  // French Door frames (open slightly outward toward balcony!)
  const addFrenchLeaf = (zHinge, swingSign) => {
    const piv = new THREE.Group();
    piv.position.set(5.16, 3.16, zHinge);
    piv.rotation.y = swingSign * 0.45;
    addMesh(piv, box(0.06, 2.08, 0.66), trimWhite, [0, 1.04, swingSign * 0.33]);
    addMesh(piv, box(0.08, 1.65, 0.48), glassMat, [0, 1.12, swingSign * 0.33], [0, 0, 0], { castShadow: false });
    houseGroup.add(piv);
  };
  addFrenchLeaf(-0.35, 1);
  addFrenchLeaf(1.05, -1);

  // --- Center Partition Wall (X = 0) with Arched Doorways on 1F & 2F ---
  const buildCenterPartition = (floorY) => {
    const h = 2.74;
    // Back segment (Z: -2.44 .. -0.35)
    addMesh(houseGroup, box(0.16, h, 2.12), trimWhite, [0, floorY + h / 2, -1.4]);
    // Front segment (Z: +0.95 .. +2.16)
    addMesh(houseGroup, box(0.16, h, 1.22), trimWhite, [0, floorY + h / 2, 1.56]);
    // Header above interior doorway (Z: -0.35 .. +0.95)
    addMesh(houseGroup, box(0.16, 0.68, 1.32), trimWhite, [0, floorY + h - 0.34, 0.3]);
    // Honey-oak doorway trim posts & arch lintel
    addMesh(houseGroup, box(0.2, 2.08, 0.08), timberOak, [0, floorY + 1.04, -0.34]);
    addMesh(houseGroup, box(0.2, 2.08, 0.08), timberOak, [0, floorY + 1.04, 0.94]);
    addMesh(houseGroup, box(0.2, 0.09, 1.38), timberOak, [0, floorY + 2.08, 0.3]);
  };
  buildCenterPartition(HOUSE.FLOOR1_Y);
  buildCenterPartition(HOUSE.FLOOR2_Y);

  // ------------------------------------------------------------------
  // 4. 2F Side Flower Balcony (X: 5.2 .. 6.65, Y = 3.16, Z: -1.1 .. 1.75)
  // ------------------------------------------------------------------
  const balGroup = new THREE.Group();
  addMesh(balGroup, box(1.52, 0.16, 2.86), timberOak, [5.92, 3.08, 0.32]);
  // Support corbel brackets underneath balcony
  [-0.85, 0.32, 1.48].forEach((bz) => {
    addMesh(balGroup, box(1.05, 0.16, 0.14), darkOak, [5.68, 2.82, bz], [0, 0, 0.38]);
  });
  // Balcony white railings (front, right, back)
  addMesh(balGroup, box(0.08, 0.08, 2.84), trimWhite, [6.62, 3.92, 0.32]);
  addMesh(balGroup, box(1.48, 0.08, 0.08), trimWhite, [5.92, 3.92, 1.71]);
  addMesh(balGroup, box(1.48, 0.08, 0.08), trimWhite, [5.92, 3.92, -1.07]);
  for (let i = 0; i <= 7; i++) {
    const bz = -1.07 + (i / 7) * 2.78;
    addMesh(balGroup, box(0.05, 0.78, 0.05), trimWhite, [6.62, 3.55, bz]);
  }
  for (let i = 0; i <= 3; i++) {
    const bx = 5.25 + (i / 3) * 1.35;
    addMesh(balGroup, box(0.05, 0.78, 0.05), trimWhite, [bx, 3.55, 1.71]);
    addMesh(balGroup, box(0.05, 0.78, 0.05), trimWhite, [bx, 3.55, -1.07]);
  }
  // Potted pink geraniums on balcony
  [[6.22, 3.16, 1.25], [6.22, 3.16, -0.58]].forEach(([px, py, pz]) => {
    addMesh(balGroup, cyl(0.17, 0.12, 0.24, 12), mat(0xd47452), [px, py + 0.12, pz]);
    addMesh(balGroup, sph(0.18, 10, 8), mat(0x5fa85a), [px, py + 0.32, pz]);
    addMesh(balGroup, sph(0.09, 8, 6), mat(0xff84a2), [px - 0.07, py + 0.44, pz + 0.05]);
    addMesh(balGroup, sph(0.08, 8, 6), mat(0xffb5c8), [px + 0.08, py + 0.42, pz - 0.04]);
  });
  // Fairy string bulbs along front & right balcony rails (bright twinkling warm glow at night!)
  const balconyBulbs = [];
  const balPositions = [
    [5.4, 3.84, 1.74], [5.8, 3.79, 1.74], [6.2, 3.81, 1.74], [6.62, 3.85, 1.72],
    [6.67, 3.81, 1.15], [6.67, 3.79, 0.55], [6.67, 3.81, -0.05], [6.67, 3.84, -0.65],
  ];
  balPositions.forEach(([bx, by, bz]) => {
    const bMat = new THREE.MeshStandardMaterial({
      color: 0xfff5c0,
      emissive: 0xffd05c,
      emissiveIntensity: 0.2,
      roughness: 0.25,
    });
    const bm = addMesh(balGroup, sph(0.068, 8, 6), bMat, [bx, by, bz], [0, 0, 0], { castShadow: false });
    balconyBulbs.push(bm.material);
  });
  const balconyLight = new THREE.PointLight(0xffcf73, 0, 4.5, 1.7);
  balconyLight.position.set(6.15, 4.15, 0.85);
  balGroup.add(balconyLight);
  houseGroup.add(balGroup);

  // ------------------------------------------------------------------
  // 5. Compact Indoor Spiral Staircase (Back-left corner: X=-4.45, Z=-1.85)
  // ------------------------------------------------------------------
  const stairGroup = new THREE.Group();
  stairGroup.position.set(-4.45, HOUSE.FLOOR1_Y, -1.85);
  const stairH = HOUSE.FLOOR2_Y - HOUSE.FLOOR1_Y; // 2.92
  // Central brass pole
  addMesh(stairGroup, cyl(0.045, 0.05, stairH + 0.72, 12), mat(0xd6aa55, { metalness: 0.55, roughness: 0.35 }), [0, (stairH + 0.72) / 2, 0]);
  addMesh(stairGroup, sph(0.075, 10, 8), mat(0xe8bf6a, { metalness: 0.6, roughness: 0.3 }), [0, stairH + 0.75, 0]);

  const stepCount = 13;
  for (let i = 0; i < stepCount; i++) {
    const ang = -0.3 + (i / (stepCount - 1)) * Math.PI * 1.45;
    const sy = ((i + 0.6) / stepCount) * stairH;
    const stepHolder = new THREE.Group();
    stepHolder.position.y = sy;
    stepHolder.rotation.y = ang;
    addMesh(stepHolder, box(0.48, 0.045, 0.22), timberOak, [0.24, 0, 0]);
    // Tiny vertical baluster rod on outer edge
    addMesh(stepHolder, cyl(0.014, 0.014, 0.42, 6), trimWhite, [0.45, 0.21, 0]);
    stairGroup.add(stepHolder);
  }
  // Protective safety rail around 2F stairwell opening
  addMesh(stairGroup, box(0.05, 0.52, 0.96), trimWhite, [0.56, stairH + 0.26, 0.02]);
  addMesh(stairGroup, box(1.06, 0.06, 0.06), trimWhite, [0.05, stairH + 0.52, 0.5]);
  addMesh(stairGroup, box(0.06, 0.06, 0.98), trimWhite, [0.56, stairH + 0.52, 0.02]);
  houseGroup.add(stairGroup);

  // ------------------------------------------------------------------
  // 6. Removable Terracotta Pitched Cottage Roof + Dormer + Chimney
  // ------------------------------------------------------------------
  const roofGroup = new THREE.Group();
  const roofTex = createRoofShingleTexture();
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.74 });

  const ridgeY = HOUSE.ROOF_PEAK_Y; // 8.35
  const eaveY = HOUSE.ROOF_BASE_Y;  // 5.96
  const roofRise = ridgeY - eaveY;  // 2.39
  const halfSpanZ = 2.86;           // Z from -3.06 to +2.66 around center Z = -0.2
  const slopeLen = Math.hypot(roofRise, halfSpanZ) + 0.28;
  const slopeAngle = Math.atan2(roofRise, halfSpanZ);
  const roofW = 11.45;

  // Front pitched roof slope
  const frontSlope = addMesh(
    roofGroup,
    box(roofW, 0.16, slopeLen),
    roofMat,
    [0, eaveY + roofRise / 2, -0.2 + halfSpanZ / 2],
    [slopeAngle, 0, 0]
  );
  // Back pitched roof slope
  addMesh(
    roofGroup,
    box(roofW, 0.16, slopeLen),
    roofMat,
    [0, eaveY + roofRise / 2, -0.2 - halfSpanZ / 2],
    [-slopeAngle, 0, 0]
  );
  // Ridge cap beam
  addMesh(roofGroup, cyl(0.14, 0.14, roofW + 0.12, 10), mat(0xb8523b, { roughness: 0.75 }), [0, ridgeY + 0.06, -0.2], [0, 0, Math.PI / 2]);

  // White scalloped gable triangles on Left & Right ends
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.5, 0);
  gableShape.lineTo(2.5, 0);
  gableShape.lineTo(0, roofRise);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.14, bevelEnabled: false });
  [-5.18, 5.04].forEach((gx) => {
    const gm = new THREE.Mesh(gableGeo, creamStucco);
    gm.rotation.y = Math.PI / 2;
    gm.position.set(gx, eaveY, -0.2);
    gm.castShadow = true;
    gm.receiveShadow = true;
    roofGroup.add(gm);
  });
  // Cute circular attic porthole windows on left & right gables
  [-5.21, 5.21].forEach((gx) => {
    addMesh(roofGroup, cyl(0.38, 0.38, 0.08, 18), trimWhite, [gx, eaveY + 0.95, -0.2], [0, 0, Math.PI / 2]);
    addMesh(roofGroup, cyl(0.3, 0.3, 0.1, 18), glassMat, [gx, eaveY + 0.95, -0.2], [0, 0, Math.PI / 2], { castShadow: false });
  });

  // Charming Front-Right Dormer Window sticking out of the roof!
  const dormer = new THREE.Group();
  dormer.position.set(2.55, 6.72, 1.38);
  addMesh(dormer, box(1.22, 0.95, 1.05), creamStucco, [0, 0, 0]);
  addMesh(dormer, box(0.95, 0.72, 0.08), trimWhite, [0, 0.04, 0.52]);
  addMesh(dormer, box(0.8, 0.58, 0.04), glassMat, [0, 0.04, 0.55], [0, 0, 0], { castShadow: false });
  addMesh(dormer, box(0.05, 0.58, 0.08), trimWhite, [0, 0.04, 0.56]);
  addMesh(dormer, box(0.8, 0.05, 0.08), trimWhite, [0, 0.04, 0.56]);
  // Dormer mini pitched cap
  addMesh(dormer, box(0.85, 0.1, 1.32), roofMat, [-0.34, 0.65, 0.05], [0, 0, 0.58]);
  addMesh(dormer, box(0.85, 0.1, 1.32), roofMat, [0.34, 0.65, 0.05], [0, 0, -0.58]);
  roofGroup.add(dormer);

  // Cute Skylight frame on front-left slope
  const skyFrame = new THREE.Group();
  skyFrame.position.set(-2.35, 7.22, 1.02);
  skyFrame.rotation.x = slopeAngle;
  addMesh(skyFrame, box(1.36, 0.1, 0.96), trimWhite, [0, 0.08, 0]);
  addMesh(skyFrame, box(1.16, 0.12, 0.76), glassMat, [0, 0.08, 0], [0, 0, 0], { castShadow: false });
  addMesh(skyFrame, box(0.05, 0.13, 0.76), trimWhite, [0, 0.08, 0]);
  roofGroup.add(skyFrame);

  // Cozy Brick Chimney on Left Roof (emits animated smoke puffs when fireplace is lit!)
  const brickTex = createBrickTexture();
  const chimneyPos = new THREE.Vector3(-4.45, 7.65, -0.35);
  addMesh(roofGroup, box(0.76, 1.65, 0.76), new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 }), [chimneyPos.x, chimneyPos.y, chimneyPos.z]);
  addMesh(roofGroup, box(0.92, 0.16, 0.92), mat(0xd8cfc2, { roughness: 0.82 }), [chimneyPos.x, chimneyPos.y + 0.86, chimneyPos.z]);
  addMesh(roofGroup, cyl(0.16, 0.18, 0.24, 10), mat(0x9b5a46), [chimneyPos.x, chimneyPos.y + 1.02, chimneyPos.z]);

  scene.add(roofGroup);

  let roofVisible = true;
  let roofLift = 0; // 0 = closed, 1 = lifted off
  let chimneySmokeTimer = 0;

  function setRoofVisible(vis) {
    roofVisible = vis;
  }

  function isRoofVisible() {
    return roofVisible;
  }

  function update(dt, elapsed, nightFactor, fireplaceLit) {
    // Smooth lift/fade animation for roof toggle
    const targetLift = roofVisible ? 0 : 1;
    roofLift += (targetLift - roofLift) * Math.min(1, dt * 6);
    roofGroup.position.y = roofLift * 4.2;
    roofGroup.visible = roofLift < 0.96;

    // Balcony fairy bulbs & front porch welcome lantern glow warmly at dusk/night
    const glow = 0.18 + nightFactor * 2.4 + Math.sin(elapsed * 3.2) * 0.15 * nightFactor;
    balconyBulbs.forEach((bm, idx) => {
      bm.emissiveIntensity = glow + Math.sin(elapsed * 4 + idx) * 0.25 * nightFactor;
    });
    balconyLight.intensity = nightFactor * 1.45;
    porchLanternMat.emissiveIntensity = 0.15 + nightFactor * 2.2;
    porchLight.intensity = nightFactor * 2.4;

    // Chimney cartoon smoke rings when fireplace is burning!
    if (fireplaceLit && roofGroup.visible) {
      chimneySmokeTimer += dt;
      if (chimneySmokeTimer > 0.42) {
        chimneySmokeTimer = 0;
        fx.spawnPuff(
          new THREE.Vector3(chimneyPos.x, chimneyPos.y + 1.2 + roofGroup.position.y, chimneyPos.z),
          { color: 0xf7f5f2, count: 1, spread: 0.14, speed: 0.55, scale: 1.4, life: 2.3 }
        );
      }
    }
  }

  return { houseGroup, roofGroup, setRoofVisible, isRoofVisible, update, frontSlope };
}
