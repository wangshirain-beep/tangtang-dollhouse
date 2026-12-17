import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAMERA_PRESETS2 } from './constants.js';
import { FloatingEffectSystem } from '../src/helpers.js';
import { createEnvironment2 } from './environment.js';
import { buildHouse2Structure } from './houseStructure.js';
import { buildFloor1Rooms } from './rooms/floor1.js';
import { buildFloor2Rooms } from './rooms/floor2.js';
import { buildFloor3Rooms } from './rooms/floor3.js';
import { buildFrontGarden2 } from './rooms/frontGarden.js';
import { buildBackyardPlayground } from './rooms/playground.js';
import { buildCharacters2 } from './characters.js';
import { createUI2 } from './ui.js';
import { sound2 } from './audio.js';
import { createVoiceController } from '../src/voiceControl.js';

const container = document.getElementById('canvas-wrap');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.07;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(...CAMERA_PRESETS2.overview.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(...CAMERA_PRESETS2.overview.target);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.minDistance = 1.8;
controls.maxDistance = 38;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minPolarAngle = 0.08;
controls.update();

let camTween = null;
function flyCamera(posArr, targetArr, duration = 0.8) {
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...posArr),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...targetArr),
    t: 0,
    duration,
  };
}
controls.addEventListener('start', () => { camTween = null; });

const fx = new FloatingEffectSystem(scene);
const env = createEnvironment2(scene, renderer);
const registry = new Map();

let allLightsOn = false;
let inTitleMode = true;
let ui;
let characters;

const callbacks = {
  discover: (id) => ui && ui.markDiscovered(id),
  showSpeech: (text) => ui && ui.showSpeech(text),
  selectRoom: (k) => {
    const p = CAMERA_PRESETS2[k];
    if (p) { flyCamera(p.pos, p.target, 0.8); if (ui) ui.setActiveRoomBtn(k); }
  },
  onDollReact: (roomKey, text) => {
    if (characters) characters.moveToRoom(roomKey, true);
    if (ui && text) ui.showSpeech(text);
  },
  rideDollInElevator: (elevMount) => {
    if (characters) characters.enterActivity('elevator', { mount: elevMount, rotY: 0 });
  },
  standDollOnBalcony: (balMount, rotY) => {
    if (characters) characters.enterActivity('balcony', { mount: balMount, rotY });
  },
  sitDollAtMount: (type, mount, onLeave = null) => {
    if (characters) characters.enterActivity(type, { mount, rotY: 0, onLeave });
  },
  standDollAtMount: (type, mount, onLeave = null) => {
    if (characters) characters.enterActivity(type, { mount, rotY: 0, onLeave });
  },
  standDollAtEasel: (mount) => {
    if (characters) characters.enterActivity('easel', { mount, rotY: 0 });
  },
  twirlDollOnBoutique: (mount) => {
    if (!characters) return;
    characters.enterActivity('boutique', { mount, rotY: 0 });
    characters.cycleOutfit();
  },
  putDollInShower: (mount, onLeave) => {
    if (characters) characters.enterActivity('shower', { mount, rotY: 0, onLeave, cap: true });
  },
  putDollInBathtub: (mount, onLeave) => {
    if (characters) characters.enterActivity('bathtub', { mount, rotY: 0, onLeave, cap: true });
  },
  slideDollOnPath: (riderMount) => {
    if (characters) characters.enterActivity('slide', { mount: riderMount, rotY: 0 });
  },
  restDollOnBed: (bedMount, onLeave = null) => {
    if (characters) characters.enterActivity('bed', { mount: bedMount, rotY: 0, onLeave });
  },
  putDollOnTrampoline: (mount, onLeave) => {
    if (characters) characters.enterActivity('trampoline', { mount, rotY: 0, onLeave });
  },
  sitDollOnPgSwing: (mount, onLeave) => {
    if (characters) characters.enterActivity('swing', { mount, rotY: 0, onLeave });
  },
  startDollWatering: ({ pos, rotY, canBody, onLeave }) => {
    if (!characters) return;
    characters.enterActivity('watering', { pos, rotY, onLeave });
    characters.rightHandMount.add(canBody);
    canBody.scale.setScalar(0.84);
    canBody.position.set(0.0, -0.15, 0.14);
    canBody.rotation.set(1.42, Math.PI / 2, 0);
  },
  finishDollWatering: () => {
    if (characters && characters.getActivity() === 'watering') {
      characters.leaveActivity();
      if (ui) ui.refreshInspectCard('front_watering', registry);
    }
  },
  playSong: (idx) => {
    sound2.playSong(idx);
    if (ui) ui.openJukebox();
  },
  refreshInspectCard: (id) => ui && ui.refreshInspectCard(id, registry),
};

const house = buildHouse2Structure(scene, registry, fx, callbacks);
const f1 = buildFloor1Rooms(scene, registry, fx, callbacks);
const f2 = buildFloor2Rooms(scene, registry, fx, callbacks);
const f3 = buildFloor3Rooms(scene, registry, fx, callbacks);
const frontGarden = buildFrontGarden2(scene, registry, fx, callbacks);
const playground = buildBackyardPlayground(scene, registry, fx, callbacks);
characters = buildCharacters2(scene, registry, fx, callbacks);

function setAllLights(on) {
  allLightsOn = on;
  f1.setRoomLights(on);
  f2.setRoomLights(on);
  f3.setRoomLights(on);
  if (ui) ui.syncLightsButton(on);
}

ui = createUI2({
  onEnter: () => {
    inTitleMode = false;
    flyCamera(CAMERA_PRESETS2.overview.pos, CAMERA_PRESETS2.overview.target, 0.9);
  },
  onSelectRoom: (rk) => {
    const p = CAMERA_PRESETS2[rk] || CAMERA_PRESETS2.overview;
    flyCamera(p.pos, p.target, 0.85);
    if (rk !== 'overview' && characters.getActivity() === 'idle') {
      characters.moveToRoom(rk, false);
    }
  },
  onSetTime: (m) => {
    env.setTimeMode(m);
    if (m === 'night') {
      setAllLights(true);
      ui.showSpeech('夜幕降临啦！三层海滨洋房、摩天轮彩灯、旋转木马和满院萤火虫全亮起来咯✨');
    } else if (m === 'sunset') {
      setAllLights(true);
      ui.showSpeech('晚霞把海滨洋房和游乐场染得金灿灿的🌇');
    } else {
      setAllLights(false);
      ui.showSpeech('天亮啦！蓝天白云，推开窗户吹吹海风去玩游乐场吧☀️');
    }
  },
  onToggleAllWindows: (open) => house.openAllWindows(open),
  onToggleRoof: () => {
    const next = !house.isRoofVisible();
    house.setRoofVisible(next);
    return next;
  },
  onToggleLights: () => {
    setAllLights(!allLightsOn);
    return allLightsOn;
  },
  onFocusItem: (entry) => {
    if (entry.getFocus) {
      const f = entry.getFocus();
      flyCamera(f.pos, f.target, 0.72);
    } else if (entry.focusPos && entry.focusTarget) {
      flyCamera(entry.focusPos, entry.focusTarget, 0.72);
    }
  },
  onTakePhoto: () => {
    renderer.render(scene, camera);
    const a = document.createElement('a');
    a.href = renderer.domElement.toDataURL('image/png');
    a.download = '棠棠的娃娃屋2代.png';
    a.click();
  },
  onAllDiscovered: () => {
    fx.spawnFireworks(new THREE.Vector3(0, 5.5, 2.5));
    setTimeout(() => fx.spawnFireworks(new THREE.Vector3(0, 4.5, -7.0)), 650);
  },
});

// ====================================================================
// VOICE CONTROL & HIERARCHICAL COMMAND DISPATCH (Left Ctrl)
// ====================================================================
function focusItem2(entry) {
  if (!entry) return;
  if (entry.room && CAMERA_PRESETS2[entry.room]) {
    ui.setActiveRoomBtn(entry.room);
  }
  if (entry.getFocus) {
    const f = entry.getFocus();
    flyCamera(f.pos, f.target, 0.78);
  } else if (entry.focusPos && entry.focusTarget) {
    flyCamera(entry.focusPos, entry.focusTarget, 0.78);
  }
}

function runItem2(id, { wantOff = false, openMarker = '', actionIndex = null } = {}) {
  const entry = registry.get(id);
  if (!entry) return '';
  focusItem2(entry);
  if (actionIndex !== null && entry.actions && entry.actions[actionIndex]) {
    entry.actions[actionIndex].onClick();
  } else if (openMarker) {
    const isCurrentlyOn = entry.getStatus().includes(openMarker);
    if (wantOff) {
      if (isCurrentlyOn) entry.onClick();
      else ui.showSpeech(`${entry.name}已经停下来/关好啦～`);
    } else {
      if (!isCurrentlyOn) entry.onClick();
      else ui.showSpeech(`棠棠已经在玩${entry.name}啦！`);
    }
  } else {
    entry.onClick();
  }
  ui.showInspectCard(entry);
  return entry.name;
}

function goRoom2(roomKey, label) {
  const p = CAMERA_PRESETS2[roomKey] || CAMERA_PRESETS2.overview;
  flyCamera(p.pos, p.target, 0.85);
  ui.setActiveRoomBtn(roomKey);
  ui.closeInspectCard();
  if (roomKey !== 'overview') {
    characters.moveToRoom(roomKey, true);
    ui.showSpeech(`好呀，棠棠这就去${label}咯！`);
  } else {
    ui.showSpeech('切换到三层海滨洋房全景啦🏰');
  }
  return `前往${label}`;
}

function setTime2(m) {
  env.setTimeMode(m);
  ui.syncTimeButton(m);
  if (m === 'night') {
    setAllLights(true);
    ui.showSpeech('夜幕降临啦！三层海滨洋房、摩天轮彩灯、旋转木马和满院萤火虫全亮起来咯✨');
    return '切换夜晚灯光模式';
  }
  if (m === 'sunset') {
    setAllLights(true);
    ui.showSpeech('晚霞把海滨洋房和游乐场染得金灿灿的🌇');
    return '切换黄昏模式';
  }
  setAllLights(false);
  ui.showSpeech('天亮啦！蓝天白云，推开窗户吹吹海风去玩游乐场吧☀️');
  return '切换白天模式';
}

const HOUSE2_VOICE_RULES = [
  // ---------- LEVEL 1: 8 BACKYARD PLAYGROUND RIDES (Direct Action!) ----------
  {
    id: 'pg_ferris', level: 1, icon: '🎡', label: '坐发光梦幻小摩天轮',
    keywords: ['摩天轮', '坐摩天轮', '观览车'],
    boostIf: ['游乐场', '后院'],
    run: ({ wantOff }) => runItem2('pg_ferris', { wantOff, openMarker: '升上天空' }),
  },
  {
    id: 'pg_carousel', level: 1, icon: '🎠', label: '骑梦幻彩顶旋转木马',
    keywords: ['旋转木马', '木马', '骑木马', '小白马'],
    boostIf: ['游乐场', '后院'],
    run: ({ wantOff }) => runItem2('pg_carousel', { wantOff, openMarker: '快乐旋转中' }),
  },
  {
    id: 'pg_slide', level: 1, icon: '🎢', label: '玩后院彩虹大滑梯',
    keywords: ['彩虹大滑梯', '大滑梯', '滑梯', '玩滑梯'],
    exclude: ['滑梯房'],
    boostIf: ['游乐场', '后院', '外面', '大'],
    penalizeIf: ['室内', '床上', '床', '三楼', '卧室', '房间'],
    run: () => runItem2('pg_slide'),
  },
  {
    id: 'pg_seesaw', level: 1, icon: '🐻', label: '玩小熊双人跷跷板',
    keywords: ['跷跷板', '小熊跷跷板', '波波'],
    boostIf: ['游乐场', '后院'],
    run: ({ wantOff }) => runItem2('pg_seesaw', { wantOff, openMarker: '跷高高' }),
  },
  {
    id: 'pg_trampoline', level: 1, icon: '🤸', label: '跳安全网蹦蹦床',
    keywords: ['蹦蹦床', '跳蹦床', '翻跟头', '弹跳'],
    boostIf: ['游乐场', '后院'],
    run: ({ wantOff }) => runItem2('pg_trampoline', { wantOff, openMarker: '弹跳' }),
  },
  {
    id: 'pg_spinner', level: 1, icon: '🌀', label: '玩彩虹旋转转盘',
    keywords: ['旋转转盘', '转盘', '咖啡杯', '转圈圈'],
    boostIf: ['游乐场', '后院'],
    run: () => runItem2('pg_spinner'),
  },
  {
    id: 'pg_sandbox', level: 1, icon: '🏖️', label: '在魔法沙坑堆沙堡',
    keywords: ['沙坑', '玩沙子', '玩沙', '堆沙堡', '沙堡', '挖沙'],
    boostIf: ['游乐场', '后院'],
    run: () => runItem2('pg_sandbox'),
  },
  {
    id: 'pg_swing', level: 1, icon: '🌸', label: '荡后院双人秋千',
    keywords: ['秋千', '荡秋千', '坐秋千', '双人秋千'],
    boostIf: ['游乐场', '后院'],
    run: ({ wantOff }) => runItem2('pg_swing', { wantOff, openMarker: '荡高高' }),
  },

  // ---------- LEVEL 1: 2F BATHROOM (Toilet / Flush / Shower / Bathtub / Sink) ----------
  {
    id: 'toilet_flush', level: 1, icon: '💧', label: '按下马桶键漩涡冲水',
    keywords: ['冲水', '冲马桶', '冲厕所', '按冲水', '冲一下'],
    priority: 15,
    run: () => {
      runItem2('toilet', { actionIndex: 1 });
      return '马桶漩涡冲水';
    },
  },
  {
    id: 'toilet_use', level: 1, icon: '🚽', label: '去2F浴室上洗手间',
    keywords: ['上洗手间', '上厕所', '坐马桶', '马桶', '洗手间', '厕所', '卫生间', '尿尿', '嘘嘘', '便便', '拉臭臭', '拉粑粑', '如厕'],
    run: () => {
      runItem2('toilet', { actionIndex: 0 });
      return '掀盖坐上小马桶';
    },
  },
  {
    id: 'shower', level: 1, icon: '🚿', label: '去玻璃花洒淋浴房洗澡',
    keywords: ['淋浴', '洗澡', '洗热水澡', '淋浴房', '花洒', '冲澡'],
    run: ({ wantOff }) => runItem2('shower', { wantOff, openMarker: '淋浴中' }),
  },
  {
    id: 'bathtub', level: 1, icon: '🛁', label: '在小黄鸭浴缸泡泡泡浴',
    keywords: ['泡澡', '浴缸', '泡泡浴', '小黄鸭'],
    run: ({ wantOff }) => runItem2('bathtub', { wantOff, openMarker: '泡泡浴' }),
  },
  {
    id: 'bath_sink', level: 1, icon: '🧼', label: '去泡泡洗手台洗手',
    keywords: ['洗手', '洗手台', '洗脸', '刷牙', '香皂'],
    exclude: ['洗手间'],
    run: ({ wantOff }) => runItem2('bath_sink', { wantOff, openMarker: '流淌' }),
  },

  // ---------- LEVEL 1: 1F BAKERY CAFE & PIANO AQUARIUM ----------
  {
    id: 'bakery_oven', level: 1, icon: '🥐', label: '1F甜品坊烘烤蛋糕舒芙蕾',
    keywords: ['烘烤蛋糕', '烤蛋糕', '烘焙蛋糕', '烤舒芙蕾', '舒芙蕾', '烤箱', '烤面包', '烤甜点', '做蛋糕', '烘烤', '烤东西', { t: '烤', w: -4 }],
    boostIf: ['烘焙店', '甜品坊', '甜品店', '蛋糕店', '一楼'],
    run: () => runItem2('bakery_oven'),
  },
  {
    id: 'icecream_machine', level: 1, icon: '🍦', label: '挤草莓香草甜筒冰淇淋',
    keywords: ['冰淇淋', '甜筒', '打冰淇淋', '挤冰淇淋', '吃冰淇淋', '雪糕'],
    boostIf: ['甜品坊', '烘焙店', '一楼'],
    run: () => runItem2('icecream_machine'),
  },
  {
    id: 'blender', level: 1, icon: '🍓', label: '打新鲜草莓奶昔',
    keywords: ['奶昔', '草莓奶昔', '果汁', '搅拌机', '榨汁'],
    boostIf: ['甜品坊', '烘焙店', '一楼'],
    run: () => runItem2('blender'),
  },
  {
    id: 'piano', level: 1, icon: '🎹', label: '弹奶油三角小钢琴',
    keywords: ['弹钢琴', '弹琴', '钢琴'],
    boostIf: ['钢琴厅', '一楼'],
    run: () => runItem2('piano'),
  },
  {
    id: 'aquarium', level: 1, icon: '🐠', label: '给海底大鱼缸喂鱼',
    keywords: ['鱼缸', '喂鱼', '看鱼', '热带鱼', '小鱼', '水族箱'],
    boostIf: ['钢琴厅', '水族厅', '一楼'],
    run: () => runItem2('aquarium'),
  },
  {
    id: 'gumball', level: 1, icon: '🍬', label: '扭彩虹糖果扭蛋机',
    keywords: ['扭蛋', '糖果机', '彩虹糖', '泡泡糖', '扭糖', '吃糖'],
    run: () => runItem2('gumball'),
  },

  // ---------- LEVEL 1: 2F ART STUDIO & 6-OUTFIT BOUTIQUE ----------
  {
    id: 'boutique', level: 1, icon: '👗', label: '上2F旋转换装台换新衣服',
    keywords: ['换衣服', '换装', '换新衣', '换裙子', '试衣服', '换套衣服', '穿新衣', '换装台', '换件衣'],
    boostIf: ['画室', '换装室', '二楼', '服装'],
    run: () => runItem2('boutique'),
  },
  {
    id: 'easel', level: 1, icon: '🎨', label: '在木画架画一幅画',
    keywords: ['画画', '画架', '绘画', '作画', '换一幅画'],
    boostIf: ['画室', '画家坊', '二楼'],
    run: () => runItem2('easel'),
  },
  {
    id: 'craft_table', level: 1, icon: '🌀', label: '玩手工彩虹风车桌',
    keywords: ['风车', '手工桌', '做手工', '折纸'],
    run: () => runItem2('craft_table'),
  },

  // ---------- LEVEL 1: 3F STARRY OBSERVATORY & RAINBOW LOFT BED ----------
  {
    id: 'loft_sleep', level: 1, icon: '😴', label: '去3F彩虹公主床睡觉',
    keywords: ['睡觉', '睡午觉', '上床睡觉', '躺床', '上床', '困了', '晚安', '休息'],
    boostIf: ['三楼', '床', '卧室', '彩虹房'],
    run: ({ wantOff }) => {
      if (wantOff) {
        characters.moveToRoom('f3_right', true);
        ui.showSpeech('棠棠睡醒起床啦，伸个大懒腰准备去玩咯☀️');
        return '起床下床';
      }
      runItem2('loft_bed', { actionIndex: 1 });
      return '在3F彩虹公主床睡觉';
    },
  },
  {
    id: 'loft_slide', level: 1, icon: '🌈', label: '滑下3F室内床上滑梯',
    keywords: ['床上滑梯', '室内滑梯', '滑下床', '公主床', '双层床', '彩虹床'],
    boostIf: ['室内', '床上', '床', '三楼', '卧室', '彩虹房', '滑梯'],
    run: () => {
      runItem2('loft_bed', { actionIndex: 0 });
      return '滑下3F室内彩虹床滑梯';
    },
  },
  {
    id: 'telescope', level: 1, icon: '🔭', label: '用天文望远镜看星星',
    keywords: ['望远镜', '看星星', '观星', '看月亮', '天文'],
    boostIf: ['星空阁', '三楼'],
    run: ({ wantOff }) => runItem2('telescope', { wantOff, openMarker: '观测' }),
  },
  {
    id: 'planets', level: 1, icon: '🪐', label: '转动太阳系星球吊饰',
    keywords: ['太阳系', '星球', '行星', '土星', '地球'],
    run: () => runItem2('planets'),
  },
  {
    id: 'teepee', level: 1, icon: '⛺', label: '钻进星星灯小帐篷看绘本',
    keywords: ['帐篷', '看绘本', '读绘本', '看书', '讲故事', '秘密基地'],
    run: ({ wantOff }) => runItem2('teepee', { wantOff, openMarker: '看绘本' }),
  },
  {
    id: 'egg_chair', level: 1, icon: '🥚', label: '窝进鸟巢吊椅摇晃',
    keywords: ['吊椅', '鸟巢吊椅', '摇椅', '蛋椅'],
    run: () => runItem2('egg_chair'),
  },
  {
    id: 'star_projector', level: 1, icon: '🌌', label: '打开彩虹星空投影仪',
    keywords: ['投影仪', '星空投影', '银河', '投影'],
    run: ({ wantOff }) => runItem2('star_projector', { wantOff, openMarker: '投影中' }),
  },

  // ---------- LEVEL 1: 4 WALKABLE SCENIC BALCONIES ----------
  {
    id: 'balcony_back', level: 1, icon: '🌅', label: '去3F后阳台看游乐场风景',
    keywords: ['后阳台', '后面阳台', '后院阳台', '游乐场阳台'],
    run: () => runItem2('balcony_back'),
  },
  {
    id: 'balcony_front', level: 1, icon: '🌷', label: '去3F前阳台看前花园风景',
    keywords: ['前阳台', '前面阳台', '正面阳台', '空中露台', '前露台'],
    run: () => runItem2('balcony_front'),
  },
  {
    id: 'balcony_left', level: 1, icon: '🌸', label: '去2F左侧花香阳台看风景',
    keywords: ['左阳台', '左侧阳台', '左边阳台', '花香阳台'],
    run: () => runItem2('balcony_left'),
  },
  {
    id: 'balcony_right', level: 1, icon: '🌊', label: '去2F右侧观海阳台吹海风',
    keywords: ['右阳台', '右侧阳台', '右边阳台', '观海阳台'],
    run: () => runItem2('balcony_right'),
  },
  {
    id: 'balcony_any', level: 1, icon: '🌅', label: '走上阳台看风景',
    keywords: ['阳台', '露台', '看风景', '吹海风', '吹风'],
    priority: -8,
    run: ({ norm }) => {
      if (norm.includes('后') || norm.includes('游乐场')) return runItem2('balcony_back');
      if (norm.includes('左')) return runItem2('balcony_left');
      if (norm.includes('右')) return runItem2('balcony_right');
      return runItem2('balcony_front');
    },
  },

  // ---------- LEVEL 1: FRONT GARDEN & CHARACTERS ----------
  {
    id: 'front_watering', level: 1, icon: '💧', label: '拿水壶给前花园浇水',
    keywords: ['浇花', '浇水', '洒水壶', '给花浇水'],
    run: () => runItem2('front_watering'),
  },
  {
    id: 'front_fountain', level: 1, icon: '⛲', label: '开关水晶花坛喷泉',
    keywords: ['喷泉', '水晶喷泉', '花坛喷泉'],
    run: ({ wantOff }) => runItem2('front_fountain', { wantOff, openMarker: '喷涌中' }),
  },
  {
    id: 'dog_cotton', level: 1, icon: '🐶', label: '摸摸小比熊棉花糖',
    keywords: ['棉花糖', '小狗', '狗狗', '比熊', '摸狗', '撸狗'],
    run: () => runItem2('dog_cotton'),
  },
  {
    id: 'doll_tangtang', level: 1, icon: '👧', label: '看看小主人棠棠',
    keywords: ['找棠棠', '看棠棠', '棠棠在哪'],
    run: () => runItem2('doll_tangtang'),
  },

  // ---------- LEVEL 1: 5 KIDS SONGS ----------
  {
    id: 'song_xiaoluohao', level: 1, icon: '🐚', label: '播放《小螺号》',
    keywords: ['小螺号', '螺号', '嘀嘀嘀吹'],
    run: () => { callbacks.playSong(0); ui.showSpeech('正在唱棠棠最喜欢的《小螺号》哦🐚'); },
  },
  {
    id: 'song_xiaomaolv', level: 1, icon: '🐴', label: '播放《小毛驴》',
    keywords: ['小毛驴', '毛驴'],
    run: () => { callbacks.playSong(1); ui.showSpeech('我有一只小毛驴，唱起《小毛驴》啦🐴'); },
  },
  {
    id: 'song_twinkle', level: 1, icon: '⭐', label: '播放《小星星》',
    keywords: ['小星星', '亮晶晶'],
    run: () => { callbacks.playSong(2); ui.showSpeech('一闪一闪亮晶晶，唱起《小星星》啦⭐'); },
  },
  {
    id: 'song_tiger', level: 1, icon: '🐯', label: '播放《两只老虎》',
    keywords: ['两只老虎', '老虎'],
    run: () => { callbacks.playSong(3); ui.showSpeech('两只老虎跑得快，一起拍手唱吧🐯'); },
  },
  {
    id: 'song_ducks', level: 1, icon: '🦆', label: '播放《数鸭子》',
    keywords: ['数鸭子', '鸭子'],
    run: () => { callbacks.playSong(4); ui.showSpeech('门前大桥下游过一群鸭，唱《数鸭子》咯🦆'); },
  },
  {
    id: 'song_next', level: 1, icon: '⏭️', label: '切换下一首儿歌',
    keywords: ['下一首', '换首歌', '换一首', '切歌'],
    run: () => { sound2.nextSong(); ui.openJukebox(); ui.showSpeech('换一首好听的儿歌来听吧🎵'); },
  },
  {
    id: 'song_music', level: 1, icon: '🎵', label: '儿歌点唱机',
    keywords: ['儿歌', '唱歌', '点唱机', '放音乐', '听歌', '听音乐', '关音乐', '停音乐', '暂停音乐', '别唱'],
    run: ({ wantOff }) => {
      if (wantOff) {
        sound2.stopMusicBox();
        ui.showSpeech('儿歌先暂停一会儿哦🎵');
        return '暂停儿歌';
      }
      callbacks.playSong(sound2.currentSongIdx || 0);
      ui.showSpeech('儿歌点唱机响起来啦，一起唱吧🐚');
      return '播放儿歌点唱机';
    },
  },

  // ---------- LEVEL 3: GLOBAL CONTROLS (Elevator / Windows / Time / Lights / Roof / Photo) ----------
  {
    id: 'elevator_1f', level: 3, icon: '🛗', label: '坐观光电梯去一楼',
    keywords: ['去一楼', '到一楼', '一楼电梯', '电梯一楼'],
    exclude: ['钢琴厅', '水族厅', '甜品坊', '烘焙店', '甜品店'],
    run: () => { runItem2('elevator', { actionIndex: 0 }); return '乘电梯直达一楼'; },
  },
  {
    id: 'elevator_2f', level: 3, icon: '🛗', label: '坐观光电梯去二楼',
    keywords: ['去二楼', '到二楼', '二楼电梯', '电梯二楼'],
    exclude: ['浴室', '卫浴', '画室', '画家坊', '阳台'],
    run: () => { runItem2('elevator', { actionIndex: 1 }); return '乘电梯直达二楼'; },
  },
  {
    id: 'elevator_3f', level: 3, icon: '🛗', label: '坐观光电梯去三楼',
    keywords: ['去三楼', '到三楼', '三楼电梯', '电梯三楼'],
    exclude: ['星空', '彩虹', '滑梯房', '卧室', '阳台'],
    run: () => { runItem2('elevator', { actionIndex: 2 }); return '乘电梯直达三楼'; },
  },
  {
    id: 'elevator_any', level: 3, icon: '🛗', label: '乘坐透明观光电梯',
    keywords: ['电梯', '坐电梯', '观光电梯'],
    priority: -5,
    run: ({ norm }) => {
      if (norm.includes('一楼')) return runItem2('elevator', { actionIndex: 0 });
      if (norm.includes('二楼')) return runItem2('elevator', { actionIndex: 1 });
      if (norm.includes('三楼')) return runItem2('elevator', { actionIndex: 2 });
      return runItem2('elevator');
    },
  },
  {
    id: 'windows_all', level: 3, icon: '🪟', label: '推开/关上全屋观景窗',
    keywords: ['推开窗户', '推窗', '开窗', '打开窗户', '关窗', '关上窗户', '全屋窗', '窗户'],
    run: ({ wantOff }) => {
      const open = !wantOff;
      house.openAllWindows(open);
      ui.syncWindowsButton(open);
      if (open) {
        ui.markDiscovered('window_open');
        ui.showSpeech('全屋六扇欧式双扇窗都向外推开啦，微风吹进每个房间咯🪟🍃');
        return '推开全屋六扇观景窗';
      }
      ui.showSpeech('全屋观景窗都轻轻关好啦🪟');
      return '关上全屋窗户';
    },
  },
  {
    id: 'time_day', level: 3, icon: '☀️', label: '切换白天',
    keywords: ['白天', '天亮', '早上', '清晨', '出太阳'],
    run: () => setTime2('day'),
  },
  {
    id: 'time_sunset', level: 3, icon: '🌇', label: '切换黄昏',
    keywords: ['黄昏', '傍晚', '夕阳', '日落', '晚霞'],
    run: () => setTime2('sunset'),
  },
  {
    id: 'time_night', level: 3, icon: '🌙', label: '切换夜晚',
    keywords: ['夜晚', '晚上', '天黑', '黑夜', '夜里'],
    run: () => setTime2('night'),
  },
  {
    id: 'all_lights', level: 3, icon: '💡', label: '全屋灯光控制',
    keywords: ['全屋开灯', '全屋关灯', '全屋灯', '开灯', '关灯', '把灯打开', '把灯关掉', '所有灯'],
    run: ({ wantOff }) => {
      setAllLights(!wantOff);
      sound2.playSwitch(!wantOff);
      ui.showSpeech(wantOff ? '三层洋房的灯都关好啦🌙' : '三层洋房暖暖的灯光都打开啦💡');
      return wantOff ? '关闭全屋灯光' : '打开全屋灯光';
    },
  },
  {
    id: 'roof', level: 3, icon: '🏠', label: '屋顶开关',
    keywords: ['掀开屋顶', '掀屋顶', '打开屋顶', '盖上屋顶', '盖屋顶', '关屋顶', '屋顶'],
    run: ({ wantOff, norm }) => {
      const wantCover = wantOff || norm.includes('盖');
      const nextVisible = wantCover ? true : norm.includes('掀') || norm.includes('开') ? false : !house.isRoofVisible();
      house.setRoofVisible(nextVisible);
      ui.syncRoofButton(nextVisible);
      sound2.playWindowOpen(!nextVisible);
      return nextVisible ? '盖上屋顶' : '掀开屋顶';
    },
  },
  {
    id: 'photo', level: 3, icon: '📸', label: '拍照留念',
    keywords: ['拍照', '照相', '合影', '留念', '截图'],
    run: () => {
      renderer.render(scene, camera);
      const a = document.createElement('a');
      a.href = renderer.domElement.toDataURL('image/png');
      a.download = '棠棠的娃娃屋2代.png';
      a.click();
      return '已拍下2代纪念照';
    },
  },
  {
    id: 'mute', level: 3, icon: '🔊', label: '静音控制',
    keywords: ['静音', '关声音', '关音效', '开声音', '开音效', '取消静音'],
    run: ({ norm }) => {
      const mute = norm.includes('静音') && !norm.includes('取消') || norm.includes('关声') || norm.includes('关音');
      ui.syncMuteButton(mute);
      return mute ? '已静音' : '已开启音效';
    },
  },

  // ---------- LEVEL 2: ROOM & OUTDOOR AREA NAVIGATION ----------
  {
    id: 'room_playground', level: 2, icon: '🎡', label: '后院游乐场',
    keywords: ['游乐场', '后院', '游乐园', '游乐设施'],
    run: () => goRoom2('playground', '后院游乐场'),
  },
  {
    id: 'room_front_garden', level: 2, icon: '🌷', label: '前花园',
    keywords: ['前花园', '花园', '前院', '玫瑰园', '院子'],
    run: () => goRoom2('front_garden', '前花园'),
  },
  {
    id: 'room_f1_left', level: 2, icon: '🐠', label: '1F 钢琴水族厅',
    keywords: ['钢琴厅', '水族厅', '水族馆', '音乐厅', '客厅'],
    run: () => goRoom2('f1_left', '一楼钢琴水族厅'),
  },
  {
    id: 'room_f1_right', level: 2, icon: '🍨', label: '1F 甜品烘焙坊',
    keywords: ['甜品坊', '烘焙店', '甜品店', '冰淇淋店', '蛋糕店', '餐厅', '厨房', '烘焙坊'],
    run: () => goRoom2('f1_right', '一楼甜品烘焙坊'),
  },
  {
    id: 'room_f2_left', level: 2, icon: '🛁', label: '2F 泡泡卫浴室',
    keywords: ['浴室', '卫浴室', '洗澡间', '浴房'],
    run: () => goRoom2('f2_left', '二楼泡泡卫浴室'),
  },
  {
    id: 'room_f2_right', level: 2, icon: '🎨', label: '2F 画家换装坊',
    keywords: ['画室', '画家坊', '换装室', '服装店', '试衣间', '衣帽间'],
    run: () => goRoom2('f2_right', '二楼画家换装坊'),
  },
  {
    id: 'room_f3_left', level: 2, icon: '🚀', label: '3F 星空天文阁',
    keywords: ['星空阁', '天文台', '星空房', '书房'],
    run: () => goRoom2('f3_left', '三楼星空天文阁'),
  },
  {
    id: 'room_f3_right', level: 2, icon: '🌈', label: '3F 彩虹滑梯房',
    keywords: ['彩虹房', '滑梯房', '阁楼房', '卧室', '睡房', '房间'],
    run: () => goRoom2('f3_right', '三楼彩虹滑梯房'),
  },
  {
    id: 'room_overview', level: 2, icon: '🏰', label: '全景视角',
    keywords: ['全景', '整体', '全屋', '退后', '回来'],
    run: () => goRoom2('overview', '全景视角'),
  },
];

const voice2 = createVoiceController({
  theme: 'coastal',
  rules: HOUSE2_VOICE_RULES,
  quickChips: [
    { label: '🥐 烘焙店烤蛋糕', cmd: '去烘焙店烤蛋糕' },
    { label: '🎡 坐摩天轮', cmd: '坐摩天轮' },
    { label: '🎢 去游乐场', cmd: '去游乐场' },
    { label: '🚽 上洗手间', cmd: '上洗手间' },
    { label: '💧 冲水', cmd: '冲水' },
    { label: '🚿 去洗澡', cmd: '去洗澡' },
    { label: '👗 换衣服', cmd: '换衣服' },
    { label: '😴 去睡觉', cmd: '让棠棠睡觉' },
    { label: '🌅 后阳台看风景', cmd: '去后阳台看风景' },
    { label: '🐚 放小螺号', cmd: '放小螺号' },
  ],
  onBeforeExecute: () => {
    if (inTitleMode) ui.enterGame();
    sound2.ensure();
  },
  onPlayCue: () => sound2.playPop(740, 0.05),
  onShowSpeech: (t) => ui.showSpeech(t),
  onShowToast: (t) => ui.showToast(t),
});

window.__DOLLHOUSE2__ = {
  selectRoom: (k) => goRoom2(k, k),
  listItems: () => Array.from(registry.keys()),
  voiceExec: (txt) => voice2.executeText(txt),
  openVoice: () => voice2.open({ autoListen: false }),
};
window.__VOICE_EXEC__ = (txt) => voice2.executeText(txt);

// Raycasting (Deduplicated, Throttled, and Blocked by Solid Non-Interactive Walls so clicks never pass through!)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clickableSet = new Set();
registry.forEach((e) => {
  e.object.traverse((c) => {
    if (c.isMesh && c.userData.interactiveId) clickableSet.add(c);
  });
});
const clickableMeshes = Array.from(clickableSet);

const solidWallOccluders = [];
house.houseGroup.traverse((c) => {
  if (c.isMesh && !c.userData.interactiveId && c.material && !c.material.transparent) {
    solidWallOccluders.push(c);
  }
});

let downPos = null;
let lastHoverTs = 0;

function pickInteractive(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  // Measure nearest opaque structural wall distance so clicks never pass through solid walls!
  let maxDist = Infinity;
  const wallHits = raycaster.intersectObjects(solidWallOccluders, false);
  for (const wh of wallHits) {
    let vis = true, cur = wh.object;
    while (cur) { if (!cur.visible) { vis = false; break; } cur = cur.parent; }
    if (vis) { maxDist = wh.distance + 0.06; break; }
  }

  const hits = raycaster.intersectObjects(clickableMeshes, false);
  for (const h of hits) {
    if (h.distance > maxDist) break;
    let vis = true, cur = h.object;
    while (cur) { if (!cur.visible) { vis = false; break; } cur = cur.parent; }
    if (!vis) continue;
    const id = h.object.userData.interactiveId;
    if (id && registry.has(id)) return registry.get(id);
  }
  return null;
}

renderer.domElement.addEventListener('pointermove', (e) => {
  if (inTitleMode) return;
  const now = performance.now();
  if (now - lastHoverTs < 35) return;
  lastHoverTs = now;
  const hit = pickInteractive(e.clientX, e.clientY);
  if (hit) {
    renderer.domElement.style.cursor = 'pointer';
    ui.showTooltip(e.clientX, e.clientY, `${hit.icon} ${hit.name} · 点击互动`);
  } else {
    renderer.domElement.style.cursor = 'grab';
    ui.hideTooltip();
  }
});
renderer.domElement.addEventListener('pointerleave', () => ui.hideTooltip());
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  ui.hideTooltip();
  downPos = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('pointerup', (e) => {
  if (inTitleMode || !downPos || e.button !== 0) return;
  const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  downPos = null;
  if (moved > 6) return;
  const hit = pickInteractive(e.clientX, e.clientY);
  if (hit) {
    hit.onClick();
    ui.showInspectCard(hit);
  }
});
renderer.domElement.addEventListener('dblclick', (e) => {
  if (inTitleMode) return;
  const hit = pickInteractive(e.clientX, e.clientY);
  if (hit) {
    if (hit.getFocus) { const f = hit.getFocus(); flyCamera(f.pos, f.target, 0.72); }
    else if (hit.focusPos && hit.focusTarget) flyCamera(hit.focusPos, hit.focusTarget, 0.72);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  if (inTitleMode) {
    const a = elapsed * 0.14;
    camera.position.set(Math.sin(a) * 23.5, 9.2 + Math.sin(elapsed * 0.4) * 0.4, Math.cos(a) * 23.5);
    controls.target.set(0, 3.8, -0.5);
    camera.lookAt(controls.target);
  } else if (camTween) {
    camTween.t += dt / camTween.duration;
    const u = Math.min(1, camTween.t);
    const ease = 1 - Math.pow(1 - u, 3);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
    controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, ease);
    if (u >= 1) camTween = null;
  }

  controls.update();
  env.update(dt, elapsed);
  const nf = env.getNightFactor();

  house.update(dt, elapsed, nf);
  f1.update(dt, elapsed);
  f2.update(dt, elapsed);
  f3.update(dt, elapsed, nf);
  frontGarden.update(dt, elapsed, nf);
  playground.update(dt, elapsed, nf);
  characters.update(dt, elapsed);
  fx.update(dt, elapsed);

  renderer.render(scene, camera);
}

animate();
