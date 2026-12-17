import * as THREE from 'three';
import { addMesh, box, mat, sph } from '../src/helpers.js';
import { createMeadow2Texture } from './textures.js';

const TIME_MODES = {
  day: {
    topColor: new THREE.Color('#47A2E8'),
    midColor: new THREE.Color('#9CDDFC'),
    bottomColor: new THREE.Color('#FFF5E2'),
    fogColor: new THREE.Color('#DCF2FF'),
    sunPos: new THREE.Vector3(14, 19, 13),
    sunColor: new THREE.Color('#FFF8EA'),
    sunIntensity: 2.15,
    hemiSky: new THREE.Color('#D8F2FF'),
    hemiGround: new THREE.Color('#82B36B'),
    hemiIntensity: 1.18,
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
    topColor: new THREE.Color('#393E78'),
    midColor: new THREE.Color('#EA866E'),
    bottomColor: new THREE.Color('#FFD498'),
    fogColor: new THREE.Color('#F2B58F'),
    sunPos: new THREE.Vector3(-15, 8.2, 11),
    sunColor: new THREE.Color('#FFAF70'),
    sunIntensity: 1.7,
    hemiSky: new THREE.Color('#FFC0A0'),
    hemiGround: new THREE.Color('#755B56'),
    hemiIntensity: 0.85,
    starOpacity: 0.38,
    cloudColor: new THREE.Color('#FFD2B8'),
    cloudOpacity: 0.88,
    moonOpacity: 0.28,
    sunDiscOpacity: 0.9,
    fireflyScale: 0.55,
    exposure: 1.03,
    nightFactor: 0.55,
  },
  night: {
    topColor: new THREE.Color('#050A1F'),
    midColor: new THREE.Color('#0E1B42'),
    bottomColor: new THREE.Color('#1E3263'),
    fogColor: new THREE.Color('#101F47'),
    sunPos: new THREE.Vector3(-10, 17, -6),
    sunColor: new THREE.Color('#90B5FF'),
    sunIntensity: 0.65,
    hemiSky: new THREE.Color('#3D5890'),
    hemiGround: new THREE.Color('#202738'),
    hemiIntensity: 0.48,
    starOpacity: 1.0,
    cloudColor: new THREE.Color('#475B8A'),
    cloudOpacity: 0.4,
    moonOpacity: 1.0,
    sunDiscOpacity: 0.0,
    fireflyScale: 1.0,
    exposure: 1.04,
    nightFactor: 1.0,
  },
};

export function createEnvironment2(scene, renderer) {
  const skyUniforms = {
    topColor: { value: TIME_MODES.day.topColor.clone() },
    midColor: { value: TIME_MODES.day.midColor.clone() },
    bottomColor: { value: TIME_MODES.day.bottomColor.clone() },
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(90, 32, 20),
    new THREE.ShaderMaterial({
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
    })
  );
  scene.add(skyDome);
  scene.fog = new THREE.FogExp2(TIME_MODES.day.fogColor.getHex(), 0.0062);

  // Main Sun/Moon shadow-casting light covering BOTH Front Garden and Backyard Playground
  const dirLight = new THREE.DirectionalLight(0xfff8ea, 2.15);
  dirLight.position.copy(TIME_MODES.day.sunPos);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 55;
  const d = 15.5;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0005;
  dirLight.shadow.normalBias = 0.025;
  scene.add(dirLight);

  const hemiLight = new THREE.HemisphereLight(0xd8f2ff, 0x82b36b, 1.18);
  scene.add(hemiLight);

  // Balanced front + back fill lights so BOTH 3-story interior AND backyard playground shine crisply!
  const frontFill = new THREE.DirectionalLight(0xfff4e6, 0.44);
  frontFill.position.set(1, 7, 16);
  scene.add(frontFill);
  const backFill = new THREE.DirectionalLight(0xeef6ff, 0.34);
  backFill.position.set(-2, 7, -16);
  scene.add(backFill);

  // Visible Sun & Moon
  const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.95 });
  const sunDisc = new THREE.Mesh(sph(1.6, 18, 14), sunDiscMat);
  sunDisc.position.set(14, 14.5, -20);
  scene.add(sunDisc);

  const moonGroup = new THREE.Group();
  moonGroup.position.set(-12, 13.5, -18);
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xfff7cf, transparent: true, opacity: 0 });
  moonGroup.add(new THREE.Mesh(sph(1.35, 18, 14), moonMat));
  const moonHaloMat = new THREE.MeshBasicMaterial({ color: 0xb7d4ff, transparent: true, opacity: 0, depthWrite: false });
  moonGroup.add(new THREE.Mesh(sph(2.2, 14, 12), moonHaloMat));
  scene.add(moonGroup);

  // Starfield (bright, clear stars visible in both front & backyard night vistas!)
  const starCount = 480;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.02 + Math.random() * 0.94);
    const r = 52 + Math.random() * 8;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xfff8d6, size: 0.88, transparent: true, opacity: 0, depthWrite: false, fog: false });
  scene.add(new THREE.Points(starGeo, starMat));

  // Fluffy Clouds
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, transparent: true, opacity: 0.92 });
  [[-19, 16, -18, 1.3], [-5, 18, -22, 1.5], [12, 16.8, -19, 1.2], [22, 15.5, 12, 1.15], [-21, 15.8, 14, 1.1]].forEach(([x, y, z, s], idx) => {
    const cg = new THREE.Group();
    [[0, 0, 0, 1.15], [-1.05, -0.18, 0.1, 0.82], [1.05, -0.15, -0.05, 0.88], [0.35, 0.48, 0.12, 0.78]].forEach(([px, py, pz, pr]) => {
      const m = new THREE.Mesh(sph(pr, 10, 8), cloudMat);
      m.position.set(px, py, pz);
      cg.add(m);
    });
    cg.position.set(x, y, z);
    cg.scale.setScalar(s);
    scene.add(cg);
    clouds.push({ group: cg, speed: 0.18 + (idx % 3) * 0.08, baseY: y, phase: idx * 1.4 });
  });

  // Nighttime Fireflies across Front Garden & Backyard Playground!
  const fireflies = [];
  const ffGeo = sph(0.06, 8, 8);
  const ffMat = new THREE.MeshBasicMaterial({ color: 0xfff078, transparent: true, opacity: 0.95 });
  for (let i = 0; i < 34; i++) {
    const fm = new THREE.Mesh(ffGeo, ffMat);
    const isBack = i >= 17;
    const fx = -8.5 + Math.random() * 17.0;
    const fy = 0.65 + Math.random() * 2.5;
    const fz = isBack ? (-3.8 - Math.random() * 6.5) : (3.6 + Math.random() * 6.0);
    fm.position.set(fx, fy, fz);
    fm.scale.setScalar(0.001);
    scene.add(fm);
    fireflies.push({ mesh: fm, hx: fx, hy: fy, hz: fz, phase: Math.random() * 6.28, spd: 0.8 + Math.random() * 1.1 });
  }

  // Grand Tabletop Diorama Base: 20.6 wide × 22.8 deep (Front Botanical Garden + 3F Villa + Backyard Playground!)
  const baseGroup = new THREE.Group();
  const grassTex = createMeadow2Texture();
  const lawnW = 20.4;
  const lawnD = 22.4;
  const lawnCZ = -0.3; // Z: -11.5 .. +10.9

  addMesh(
    baseGroup,
    box(lawnW, 0.24, lawnD),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 }),
    [0, -0.12, lawnCZ],
    [0, 0, 0],
    { castShadow: false, receiveShadow: true }
  );
  // Crisp coastal white-and-blue tabletop pedestal plinth
  addMesh(baseGroup, box(lawnW + 0.44, 0.52, lawnD + 0.44), mat(0xeaf2f8, { roughness: 0.65 }), [0, -0.48, lawnCZ], [0, 0, 0], { castShadow: false });
  addMesh(baseGroup, box(lawnW + 0.72, 0.18, lawnD + 0.72), mat(0x6fa8d8, { roughness: 0.6 }), [0, -0.82, lawnCZ], [0, 0, 0], { castShadow: false });
  scene.add(baseGroup);

  let currentMode = 'day';
  let nightFactor = 0.0;
  let fireflyScale = 0.0;

  return {
    setTimeMode: (m) => { if (TIME_MODES[m]) currentMode = m; },
    getTimeMode: () => currentMode,
    getNightFactor: () => nightFactor,
    update(dt, elapsed) {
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
      frontFill.intensity += ((currentMode === 'night' ? 0.2 : 0.44) - frontFill.intensity) * k;
      backFill.intensity += ((currentMode === 'night' ? 0.18 : 0.34) - backFill.intensity) * k;
      renderer.toneMappingExposure += (target.exposure - renderer.toneMappingExposure) * k;

      starMat.opacity += (target.starOpacity - starMat.opacity) * k;
      cloudMat.color.lerp(target.cloudColor, k);
      cloudMat.opacity += (target.cloudOpacity - cloudMat.opacity) * k;

      sunDiscMat.opacity += (target.sunDiscOpacity - sunDiscMat.opacity) * k;
      sunDisc.visible = sunDiscMat.opacity > 0.02;
      sunDisc.position.set(currentMode === 'sunset' ? -14 : 14, currentMode === 'sunset' ? 10 : 14.5, -20);

      moonMat.opacity += (target.moonOpacity - moonMat.opacity) * k;
      moonHaloMat.opacity = moonMat.opacity * 0.24;
      moonGroup.visible = moonMat.opacity > 0.02;

      nightFactor += (target.nightFactor - nightFactor) * k;
      fireflyScale += (target.fireflyScale - fireflyScale) * k;

      clouds.forEach((c) => {
        c.group.position.x += c.speed * dt;
        if (c.group.position.x > 30) c.group.position.x = -30;
        c.group.position.y = c.baseY + Math.sin(elapsed * 0.5 + c.phase) * 0.22;
      });
      fireflies.forEach((f) => {
        if (fireflyScale < 0.02) { f.mesh.visible = false; return; }
        f.mesh.visible = true;
        const p = 0.5 + 0.5 * Math.sin(elapsed * 3.8 * f.spd + f.phase);
        f.mesh.scale.setScalar(fireflyScale * (0.45 + p * 0.85));
        f.mesh.position.set(
          f.hx + Math.sin(elapsed * 0.8 * f.spd + f.phase) * 0.55,
          f.hy + Math.sin(elapsed * 1.3 * f.spd + f.phase) * 0.28,
          f.hz + Math.cos(elapsed * 0.7 * f.spd + f.phase) * 0.45
        );
      });
    },
  };
}
