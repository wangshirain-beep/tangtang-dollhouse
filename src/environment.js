import * as THREE from 'three';
import { createGrassTexture } from './textures.js';
import { addMesh, box, mat, sph } from './helpers.js';

const TIME_MODES = {
  day: {
    topColor: new THREE.Color('#4EA5E6'),
    midColor: new THREE.Color('#A3DCFA'),
    bottomColor: new THREE.Color('#FFF2DC'),
    fogColor: new THREE.Color('#DDF1FF'),
    sunPos: new THREE.Vector3(11, 16, 12),
    sunColor: new THREE.Color('#FFF7E6'),
    sunIntensity: 2.15,
    hemiSky: new THREE.Color('#D6F0FF'),
    hemiGround: new THREE.Color('#86B06C'),
    hemiIntensity: 1.15,
    starOpacity: 0.0,
    cloudColor: new THREE.Color('#FFFFFF'),
    cloudOpacity: 0.92,
    moonOpacity: 0.0,
    sunDiscOpacity: 0.95,
    fireflyScale: 0.0,
    exposure: 1.07,
    nightFactor: 0.0,
  },
  sunset: {
    topColor: new THREE.Color('#3A3F7A'),
    midColor: new THREE.Color('#E8856B'),
    bottomColor: new THREE.Color('#FFD296'),
    fogColor: new THREE.Color('#F2B28B'),
    sunPos: new THREE.Vector3(-13, 6.8, 10),
    sunColor: new THREE.Color('#FFAA6B'),
    sunIntensity: 1.65,
    hemiSky: new THREE.Color('#FFBA99'),
    hemiGround: new THREE.Color('#735A56'),
    hemiIntensity: 0.82,
    starOpacity: 0.35,
    cloudColor: new THREE.Color('#FFD1B8'),
    cloudOpacity: 0.88,
    moonOpacity: 0.25,
    sunDiscOpacity: 0.9,
    fireflyScale: 0.55,
    exposure: 1.02,
    nightFactor: 0.55,
  },
  night: {
    topColor: new THREE.Color('#09102A'),
    midColor: new THREE.Color('#162652'),
    bottomColor: new THREE.Color('#273B6E'),
    fogColor: new THREE.Color('#182852'),
    sunPos: new THREE.Vector3(-9, 14.5, -5),
    sunColor: new THREE.Color('#8EB4FF'),
    sunIntensity: 0.62,
    hemiSky: new THREE.Color('#3B558A'),
    hemiGround: new THREE.Color('#202636'),
    hemiIntensity: 0.45,
    starOpacity: 1.0,
    cloudColor: new THREE.Color('#475B8A'),
    cloudOpacity: 0.45,
    moonOpacity: 1.0,
    sunDiscOpacity: 0.0,
    fireflyScale: 1.0,
    exposure: 1.0,
    nightFactor: 1.0,
  },
};

export function createEnvironment(scene, renderer) {
  // Gradient Sky Dome
  const skyUniforms = {
    topColor: { value: TIME_MODES.day.topColor.clone() },
    midColor: { value: TIME_MODES.day.midColor.clone() },
    bottomColor: { value: TIME_MODES.day.bottomColor.clone() },
  };
  const skyGeo = new THREE.SphereGeometry(72, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, -0.15, 1.0);
        vec3 col = h < 0.25
          ? mix(bottomColor, midColor, smoothstep(-0.15, 0.25, h))
          : mix(midColor, topColor, smoothstep(0.25, 0.85, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Subtle distance fog
  scene.fog = new THREE.FogExp2(TIME_MODES.day.fogColor.getHex(), 0.0085);

  // Main Sun/Moon shadow-casting directional light
  const dirLight = new THREE.DirectionalLight(0xfff7e6, 2.15);
  dirLight.position.copy(TIME_MODES.day.sunPos);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 42;
  const d = 12.0;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0005;
  dirLight.shadow.normalBias = 0.024;
  scene.add(dirLight);

  // Hemisphere fill light
  const hemiLight = new THREE.HemisphereLight(0xd6f0ff, 0x86b06c, 1.15);
  scene.add(hemiLight);

  // Gentle front fill so the open dollhouse rooms always show rich pastel textures cleanly
  const frontFill = new THREE.DirectionalLight(0xfff2e0, 0.42);
  frontFill.position.set(1, 5, 14);
  scene.add(frontFill);

  // Visible Sun orb & Crescent Moon orb positioned so they shine cleanly above the roof in Overview!
  const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.95 });
  const sunDisc = new THREE.Mesh(sph(1.45, 20, 16), sunDiscMat);
  sunDisc.position.set(12.5, 11.2, -16);
  scene.add(sunDisc);

  const moonGroup = new THREE.Group();
  moonGroup.position.set(-10.5, 10.6, -15);
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xfff7cf, transparent: true, opacity: 0 });
  const moonMesh = new THREE.Mesh(sph(1.25, 20, 16), moonMat);
  moonGroup.add(moonMesh);
  // Halo glow behind moon
  const moonHaloMat = new THREE.MeshBasicMaterial({ color: 0xb7d4ff, transparent: true, opacity: 0, depthWrite: false });
  const moonHalo = new THREE.Mesh(sph(2.05, 16, 12), moonHaloMat);
  moonGroup.add(moonHalo);
  scene.add(moonGroup);

  // Twinkling 3D Starfield (placed on sky sphere including mid-low elevations so visible behind the house!)
  const starCount = 340;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.03 + Math.random() * 0.92);
    const r = 46 + Math.random() * 8;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi);
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfff8d6,
    size: 0.48,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Drifting stylized puffy cotton clouds
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.92,
  });
  const cloudConfigs = [
    [-16, 13.5, -14, 1.2],
    [-4, 15.2, -18, 1.45],
    [10, 14.0, -15, 1.1],
    [19, 12.8, -10, 0.95],
    [-20, 12.2, -4, 0.9],
    [15, 15.6, -22, 1.3],
  ];
  cloudConfigs.forEach(([x, y, z, s], idx) => {
    const cg = new THREE.Group();
    const puffs = [
      [0, 0, 0, 1.15],
      [-1.05, -0.18, 0.1, 0.82],
      [1.05, -0.15, -0.05, 0.88],
      [0.35, 0.48, 0.12, 0.78],
      [-0.45, 0.35, -0.1, 0.7],
    ];
    puffs.forEach(([px, py, pz, pr]) => {
      const m = new THREE.Mesh(sph(pr, 12, 10), cloudMat);
      m.position.set(px, py, pz);
      cg.add(m);
    });
    cg.position.set(x, y, z);
    cg.scale.setScalar(s);
    scene.add(cg);
    clouds.push({ group: cg, speed: 0.18 + (idx % 3) * 0.08, baseY: y, phase: idx * 1.3 });
  });

  // Nighttime glowing fireflies over the garden!
  const fireflies = [];
  const ffGeo = sph(0.055, 8, 8);
  const ffMat = new THREE.MeshBasicMaterial({ color: 0xfff078, transparent: true, opacity: 0.95 });
  for (let i = 0; i < 28; i++) {
    const fm = new THREE.Mesh(ffGeo, ffMat);
    const homeX = -6.5 + Math.random() * 15.0;
    const homeY = 0.55 + Math.random() * 2.2;
    const homeZ = i < 16 ? 3.2 + Math.random() * 4.0 : -1.8 + Math.random() * 6.5;
    // Keep fireflies in garden zone (front or right side)
    const fx = i >= 16 ? 5.6 + Math.random() * 3.0 : homeX;
    fm.position.set(fx, homeY, homeZ);
    fm.scale.setScalar(0.001);
    scene.add(fm);
    fireflies.push({
      mesh: fm,
      hx: fx,
      hy: homeY,
      hz: homeZ,
      phase: Math.random() * 6.28,
      spd: 0.8 + Math.random() * 1.1,
    });
  }

  // Tabletop Miniature Diorama Base (grass top + warm wooden display plinth)
  const baseGroup = new THREE.Group();
  const grassTex = createGrassTexture();
  const lawnW = 17.6;
  const lawnD = 12.2;
  const lawnCX = 0.65;
  const lawnCZ = 1.65;

  // Main meadow lawn top slab (top surface strictly at Y = 0.0)
  addMesh(
    baseGroup,
    box(lawnW, 0.22, lawnD),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0 }),
    [lawnCX, -0.11, lawnCZ],
    [0, 0, 0],
    { castShadow: false, receiveShadow: true }
  );

  // Warm carved wooden diorama plinth border underneath
  addMesh(
    baseGroup,
    box(lawnW + 0.36, 0.48, lawnD + 0.36),
    mat(0xb87e51, { roughness: 0.72 }),
    [lawnCX, -0.45, lawnCZ],
    [0, 0, 0],
    { castShadow: true, receiveShadow: true }
  );
  // Subtle lower darker wooden pedestal lip
  addMesh(
    baseGroup,
    box(lawnW + 0.62, 0.16, lawnD + 0.62),
    mat(0x8e5d38, { roughness: 0.75 }),
    [lawnCX, -0.75, lawnCZ],
    [0, 0, 0],
    { castShadow: false, receiveShadow: true }
  );
  scene.add(baseGroup);

  // Smooth Time-of-Day transition state
  let currentMode = 'day';
  let nightFactor = 0.0;
  let fireflyScale = 0.0;

  function setTimeMode(mode) {
    if (TIME_MODES[mode]) currentMode = mode;
  }

  function getTimeMode() {
    return currentMode;
  }

  function getNightFactor() {
    return nightFactor;
  }

  function update(dt, elapsed) {
    const target = TIME_MODES[currentMode];
    const k = Math.min(1, dt * 2.6);

    skyUniforms.topColor.value.lerp(target.topColor, k);
    skyUniforms.midColor.value.lerp(target.midColor, k);
    skyUniforms.bottomColor.value.lerp(target.bottomColor, k);
    scene.fog.color.lerp(target.fogColor, k);

    dirLight.position.lerp(target.sunPos, k);
    dirLight.color.lerp(target.sunColor, k);
    dirLight.intensity += (target.sunIntensity - dirLight.intensity) * k;

    hemiLight.color.lerp(target.hemiSky, k);
    hemiLight.groundColor.lerp(target.hemiGround, k);
    hemiLight.intensity += (target.hemiIntensity - hemiLight.intensity) * k;

    frontFill.intensity += ((currentMode === 'night' ? 0.18 : 0.42) - frontFill.intensity) * k;
    renderer.toneMappingExposure += (target.exposure - renderer.toneMappingExposure) * k;

    starMat.opacity += (target.starOpacity - starMat.opacity) * k;
    starMat.size = 0.38 + Math.sin(elapsed * 2.4) * 0.07;

    cloudMat.color.lerp(target.cloudColor, k);
    cloudMat.opacity += (target.cloudOpacity - cloudMat.opacity) * k;

    sunDiscMat.opacity += (target.sunDiscOpacity - sunDiscMat.opacity) * k;
    sunDisc.visible = sunDiscMat.opacity > 0.02;
    sunDisc.position.set(
      currentMode === 'sunset' ? -12.5 : 12.5,
      currentMode === 'sunset' ? 8.2 : 11.2,
      -16
    );

    moonMat.opacity += (target.moonOpacity - moonMat.opacity) * k;
    moonHaloMat.opacity = moonMat.opacity * 0.22;
    moonGroup.visible = moonMat.opacity > 0.02;

    nightFactor += (target.nightFactor - nightFactor) * k;
    fireflyScale += (target.fireflyScale - fireflyScale) * k;

    // Drift clouds gently
    clouds.forEach((c) => {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 28) c.group.position.x = -28;
      c.group.position.y = c.baseY + Math.sin(elapsed * 0.5 + c.phase) * 0.22;
    });

    // Drift fireflies at dusk/night
    fireflies.forEach((f) => {
      if (fireflyScale < 0.02) {
        f.mesh.visible = false;
        return;
      }
      f.mesh.visible = true;
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.8 * f.spd + f.phase);
      f.mesh.scale.setScalar(fireflyScale * (0.45 + pulse * 0.85));
      f.mesh.position.set(
        f.hx + Math.sin(elapsed * 0.8 * f.spd + f.phase) * 0.55,
        f.hy + Math.sin(elapsed * 1.3 * f.spd + f.phase * 1.4) * 0.28,
        f.hz + Math.cos(elapsed * 0.7 * f.spd + f.phase) * 0.45
      );
    });
  }

  return { setTimeMode, getTimeMode, getNightFactor, update };
}
