import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAMERA_PRESETS } from './constants.js';
import { FloatingEffectSystem } from './helpers.js';
import { createEnvironment } from './environment.js';
import { buildHouseStructure } from './houseStructure.js';
import { buildLivingRoom } from './rooms/livingRoom.js';
import { buildDiningKitchen } from './rooms/diningKitchen.js';
import { buildLoungeRoom } from './rooms/loungeRoom.js';
import { buildBedroom } from './rooms/bedroom.js';
import { buildGarden } from './rooms/garden.js';
import { buildCharacters } from './characters.js';
import { createUI } from './ui.js';
import { sound } from './audio.js';
import { createVoiceController } from './voiceControl.js';

// ====================================================================
// 1. RENDERER, SCENE, CAMERA & ORBIT CONTROLS
// ====================================================================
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

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(...CAMERA_PRESETS.overview.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(...CAMERA_PRESETS.overview.target);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.minDistance = 1.65;
controls.maxDistance = 32;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minPolarAngle = 0.08;
controls.update();

// Smooth Camera Fly-To Tween (cancels automatically if user grabs controls!)
let camTween = null;
function flyCamera(posArr, targetArr, duration = 0.78) {
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...posArr),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...targetArr),
    t: 0,
    duration,
  };
}
controls.addEventListener('start', () => {
  camTween = null;
});

// ====================================================================
// 2. WORLD, ARCHITECTURE, ROOMS, GARDEN & CHARACTERS
// ====================================================================
const fx = new FloatingEffectSystem(scene);
const env = createEnvironment(scene, renderer);
const house = buildHouseStructure(scene, fx);
const registry = new Map();

let allLightsOn = false;
let inTitleMode = true;

// Late-bound callbacks passed into rooms & characters
let ui;
let characters;

const callbacks = {
  discover: (id) => ui && ui.markDiscovered(id),
  showSpeech: (text) => ui && ui.showSpeech(text),
  onDollReact: (roomKey, text) => {
    if (characters) characters.moveToRoom(roomKey, true);
    if (ui && text) ui.showSpeech(text);
  },
  sitDollOnSwing: (seatMount, onLeave) => {
    if (characters) characters.enterActivity('swing', { mount: seatMount, rotY: 0, onLeave });
  },
  startDollWatering: ({ pos, rotY, canBody, onLeave }) => {
    if (!characters) return;
    characters.enterActivity('watering', { pos, rotY, onLeave });
    // Place the 3D pastel-blue watering can right into 棠棠's extended right hand tilted toward the flowerbed!
    characters.rightHandMount.add(canBody);
    canBody.scale.setScalar(0.84);
    canBody.position.set(0.0, -0.15, 0.14);
    canBody.rotation.set(1.42, Math.PI / 2, 0);
  },
  finishDollWatering: () => {
    if (characters && characters.getActivity() === 'watering') {
      characters.leaveActivity();
      if (ui) ui.refreshInspectCard('watering_can', registry);
    }
  },
  sitDollOnHorse: (seatMount) => {
    if (characters) characters.enterActivity('horse', { mount: seatMount, rotY: 0 });
  },
  sitDollOnSofa: (seatMount) => {
    if (characters) characters.enterActivity('sofa', { mount: seatMount, rotY: 0 });
  },
  restDollOnBed: (bedMount) => {
    if (characters) characters.enterActivity('bed', { mount: bedMount, rotY: 0.15 });
  },
  playSong: (idx) => {
    sound.playSong(idx);
    if (ui) {
      ui.markDiscovered('record_player');
      ui.openJukebox();
    }
  },
  openPostcard: () => ui && ui.openPostcard(),
  refreshInspectCard: (id) => ui && ui.refreshInspectCard(id, registry),
};

const living = buildLivingRoom(scene, registry, fx, callbacks);
const dining = buildDiningKitchen(scene, registry, fx, callbacks);
const lounge = buildLoungeRoom(scene, registry, fx, callbacks);
const bedroom = buildBedroom(scene, registry, fx, callbacks);
const garden = buildGarden(scene, registry, fx, callbacks);
characters = buildCharacters(scene, registry, fx, callbacks);

function setAllHouseLights(on) {
  allLightsOn = on;
  living.setRoomLights(on);
  dining.setRoomLights(on);
  lounge.setRoomLights(on);
  bedroom.setRoomLights(on);
  garden.setGardenLamps(on ? true : null);
  if (ui) ui.syncLightsButton(on);
}

// ====================================================================
// 3. STORYBOOK GAME UI WIRING
// ====================================================================
ui = createUI({
  onEnter: () => {
    inTitleMode = false;
    flyCamera(CAMERA_PRESETS.overview.pos, CAMERA_PRESETS.overview.target, 0.9);
  },
  onSelectRoom: (roomKey) => {
    const preset = CAMERA_PRESETS[roomKey] || CAMERA_PRESETS.overview;
    flyCamera(preset.pos, preset.target, 0.78);
    if (roomKey !== 'overview') {
      characters.moveToRoom(roomKey, false);
    }
  },
  onSetTime: (mode) => {
    env.setTimeMode(mode);
    if (mode === 'night') {
      setAllHouseLights(true);
      ui.showSpeech('天黑啦！全屋暖黄灯光、大树星星灯和花园萤火虫都亮起来咯✨');
    } else if (mode === 'sunset') {
      setAllHouseLights(true);
      ui.showSpeech('夕阳把娃娃屋照得金灿灿的，好温柔呀🌇');
    } else {
      setAllHouseLights(false);
      ui.showSpeech('天亮啦！蓝天白云配花园，新的一天开始咯☀️');
    }
  },
  onToggleRoof: () => {
    const next = !house.isRoofVisible();
    house.setRoofVisible(next);
    return next;
  },
  onToggleLights: () => {
    setAllHouseLights(!allLightsOn);
    return allLightsOn;
  },
  onFocusItem: (entry) => {
    if (entry.getFocus) {
      const f = entry.getFocus();
      flyCamera(f.pos, f.target, 0.7);
    } else if (entry.focusPos && entry.focusTarget) {
      flyCamera(entry.focusPos, entry.focusTarget, 0.7);
    }
  },
  onTakePhoto: () => {
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = '棠棠的娃娃屋.png';
    a.click();
  },
  onAllDiscovered: () => {
    fx.spawnFireworks(new THREE.Vector3(0, 3.5, 2.5));
    setTimeout(() => fx.spawnFireworks(new THREE.Vector3(3, 4.0, 2.0)), 650);
    setTimeout(() => fx.spawnFireworks(new THREE.Vector3(-3, 4.0, 2.0)), 1250);
  },
});

// ====================================================================
// 3.5 VOICE CONTROL & HIERARCHICAL COMMAND DISPATCH (Left Ctrl)
// ====================================================================
function focusItem(entry) {
  if (!entry) return;
  if (entry.room && CAMERA_PRESETS[entry.room]) {
    ui.setActiveRoomBtn(entry.room);
  }
  if (entry.getFocus) {
    const f = entry.getFocus();
    flyCamera(f.pos, f.target, 0.72);
  } else if (entry.focusPos && entry.focusTarget) {
    flyCamera(entry.focusPos, entry.focusTarget, 0.72);
  }
}

function runToggleItem(id, { wantOff = false, openMarker = '', actionIndex = null } = {}) {
  const entry = registry.get(id);
  if (!entry) return '';
  focusItem(entry);
  if (actionIndex !== null && entry.actions && entry.actions[actionIndex]) {
    entry.actions[actionIndex].onClick();
  } else if (openMarker) {
    const isCurrentlyOpen = entry.getStatus().includes(openMarker);
    if (wantOff) {
      if (isCurrentlyOpen) entry.onClick();
      else ui.showSpeech(`${entry.name}本来就是关着的哦～`);
    } else {
      if (!isCurrentlyOpen) entry.onClick();
      else {
        if (entry.room && CAMERA_PRESETS[entry.room]) characters.moveToRoom(entry.room, true);
        ui.showSpeech(`${entry.name}已经打开啦！`);
      }
    }
  } else {
    entry.onClick();
  }
  ui.showInspectCard(entry);
  return entry.name;
}

function goRoom1(roomKey, label) {
  const preset = CAMERA_PRESETS[roomKey] || CAMERA_PRESETS.overview;
  flyCamera(preset.pos, preset.target, 0.78);
  ui.setActiveRoomBtn(roomKey);
  ui.closeInspectCard();
  if (roomKey !== 'overview') {
    characters.moveToRoom(roomKey, true);
    ui.showSpeech(`好呀，棠棠这就去${label}玩咯！`);
  } else {
    ui.showSpeech('切换到娃娃屋全景视角啦🏡');
  }
  return `前往${label}`;
}

function setTime1(mode) {
  env.setTimeMode(mode);
  ui.syncTimeButton(mode);
  if (mode === 'night') {
    setAllHouseLights(true);
    ui.showSpeech('天黑啦！全屋暖黄灯光、大树星星灯和花园萤火虫都亮起来咯✨');
    return '切换夜晚灯光模式';
  }
  if (mode === 'sunset') {
    setAllHouseLights(true);
    ui.showSpeech('夕阳把娃娃屋照得金灿灿的，好温柔呀🌇');
    return '切换黄昏模式';
  }
  setAllHouseLights(false);
  ui.showSpeech('天亮啦！蓝天白云配花园，新的一天开始咯☀️');
  return '切换白天模式';
}

const HOUSE1_VOICE_RULES = [
  // ---------- LEVEL 1: SPECIFIC ACTIONS, APPLIANCES, TOYS & SONGS ----------
  {
    id: 'song_xiaoluohao', level: 1, icon: '🐚', label: '播放《小螺号》',
    keywords: ['小螺号', '螺号', '嘀嘀嘀吹'],
    run: () => { callbacks.playSong(0); focusItem(registry.get('record_player')); ui.showSpeech('正在唱棠棠最喜欢的《小螺号》哦🐚'); },
  },
  {
    id: 'song_twinkle', level: 1, icon: '⭐', label: '播放《小星星》',
    keywords: ['小星星', '亮晶晶'],
    run: () => { callbacks.playSong(1); focusItem(registry.get('record_player')); ui.showSpeech('一闪一闪亮晶晶，唱起《小星星》啦⭐'); },
  },
  {
    id: 'song_tiger', level: 1, icon: '🐯', label: '播放《两只老虎》',
    keywords: ['两只老虎', '老虎'],
    run: () => { callbacks.playSong(2); focusItem(registry.get('record_player')); ui.showSpeech('两只老虎跑得快，一起拍手唱吧🐯'); },
  },
  {
    id: 'song_ducks', level: 1, icon: '🦆', label: '播放《数鸭子》',
    keywords: ['数鸭子', '鸭子'],
    run: () => { callbacks.playSong(3); focusItem(registry.get('record_player')); ui.showSpeech('门前大桥下游过一群鸭，唱《数鸭子》咯🦆'); },
  },
  {
    id: 'song_next', level: 1, icon: '⏭️', label: '切换下一首儿歌',
    keywords: ['下一首', '换首歌', '换一首', '切歌'],
    run: () => { sound.nextSong(); ui.openJukebox(); ui.markDiscovered('record_player'); ui.showSpeech('换一首好听的儿歌来听吧🎵'); },
  },
  {
    id: 'song_music', level: 1, icon: '🎵', label: '儿歌点唱机',
    keywords: ['儿歌', '唱歌', '点唱机', '唱片机', '放音乐', '听歌', '听音乐', '关音乐', '停音乐', '暂停音乐', '别唱'],
    run: ({ wantOff }) => {
      if (wantOff) {
        sound.stopMusicBox();
        ui.showSpeech('儿歌先暂停一会儿哦🎵');
        return '暂停儿歌';
      }
      callbacks.playSong(sound.currentSongIdx || 0);
      focusItem(registry.get('record_player'));
      ui.showSpeech('点唱机转起来啦，一起听儿歌吧🐚');
      return '播放儿歌点唱机';
    },
  },
  {
    id: 'change_dress', level: 1, icon: '👗', label: '到衣橱换小裙子',
    keywords: ['换衣服', '换裙子', '换装', '穿新衣', '换件衣', '换套衣', '新裙子'],
    run: () => {
      const ward = registry.get('wardrobe');
      if (ward) {
        focusItem(ward);
        if (!ward.getStatus().includes('已打开')) ward.onClick();
        ui.showInspectCard(ward);
      }
      characters.moveToRoom('bedroom', true);
      characters.cycleDress();
      return '衣橱前换上新裙子';
    },
  },
  {
    id: 'wardrobe', level: 1, icon: '🚪', label: '童话双门大衣橱',
    keywords: ['衣橱', '大衣橱', '看衣服'],
    run: ({ wantOff }) => runToggleItem('wardrobe', { wantOff, openMarker: '已打开' }),
  },
  {
    id: 'bed', level: 1, icon: '🛏️', label: '公主床睡觉',
    keywords: ['睡觉', '睡午觉', '上床', '躺床', '公主床', '抱小兔', '小兔抱枕', '打盹', '休息'],
    boostIf: ['卧室', '床'],
    run: ({ wantOff }) => {
      if (wantOff) {
        characters.moveToRoom('bedroom', true);
        ui.showSpeech('棠棠睡醒起床啦，伸个大懒腰☀️');
        return '起床下床';
      }
      return runToggleItem('bed', { wantOff: false, openMarker: '打盹' });
    },
  },
  {
    id: 'alarm_clock', level: 1, icon: '⏰', label: '响闹钟起床',
    keywords: ['闹钟', '起床', '叫醒', '响铃'],
    run: () => runToggleItem('alarm_clock'),
  },
  {
    id: 'tv', level: 1, icon: '📺', label: '复古薄荷小电视',
    keywords: ['电视', '动画片', '换台', '看电视', '关电视'],
    run: ({ wantOff, norm }) => {
      const entry = registry.get('tv');
      if (!entry) return '';
      focusItem(entry);
      if (wantOff) {
        living.setTvChannel(0);
        ui.showSpeech('把小电视关掉啦，保护眼睛哦📺');
        ui.showInspectCard(entry);
        return '关闭小电视';
      }
      if (norm.includes('换台')) {
        entry.actions[0].onClick();
      } else if (entry.getStatus().includes('已关闭')) {
        entry.actions[0].onClick();
      } else {
        entry.actions[0].onClick();
      }
      ui.showInspectCard(entry);
      return '打开/切换小电视';
    },
  },
  {
    id: 'sofa', level: 1, icon: '🛋️', label: '坐薄荷沙发',
    keywords: ['沙发', '坐沙发', '坐下'],
    run: () => runToggleItem('sofa'),
  },
  {
    id: 'fireplace', level: 1, icon: '🔥', label: '暖暖砖砌壁炉',
    keywords: ['壁炉', '生火', '烤火', '点壁炉', '烧火'],
    run: ({ wantOff }) => runToggleItem('fireplace', { wantOff, openMarker: '燃烧中' }),
  },
  {
    id: 'cuckoo_clock', level: 1, icon: '🕰️', label: '木屋咕咕钟报时',
    keywords: ['咕咕钟', '报时', '挂钟', '时钟'],
    run: () => runToggleItem('cuckoo_clock'),
  },
  {
    id: 'floor_lamp', level: 1, icon: '💡', label: '客厅落地灯',
    keywords: ['落地灯', '客厅灯'],
    run: ({ wantOff }) => runToggleItem('floor_lamp', { wantOff, openMarker: '点亮中' }),
  },
  {
    id: 'freezer', level: 1, icon: '🍦', label: '打开冰箱冷冻室拿冰淇淋',
    keywords: ['冷冻室', '冰柜', '冰淇淋', '雪糕', '冰棒', '冻室'],
    run: ({ wantOff }) => runToggleItem('freezer', { wantOff, openMarker: '冷气' }),
  },
  {
    id: 'fridge', level: 1, icon: '🧊', label: '复古双门小冰箱',
    keywords: ['冰箱', '冷藏室', '拿吃的', '找吃的'],
    run: ({ wantOff }) => runToggleItem('fridge', { wantOff, openMarker: '已打开' }),
  },
  {
    id: 'microwave', level: 1, icon: '♨️', label: '微波炉做饭',
    keywords: ['微波炉', '做饭', '热菜', '热饭', '披萨', '加热', '纸杯蛋糕', '蘑菇汤', '烤披萨'],
    run: ({ norm }) => {
      const entry = registry.get('microwave');
      if (!entry) return '';
      focusItem(entry);
      if (norm.includes('换') && entry.actions && entry.actions[1]) {
        entry.actions[1].onClick();
      } else if (entry.actions && entry.actions[0]) {
        entry.actions[0].onClick();
      } else {
        entry.onClick();
      }
      ui.showInspectCard(entry);
      return '启动微波炉做饭';
    },
  },
  {
    id: 'faucet', level: 1, icon: '🚰', label: '厨房水龙头流水',
    keywords: ['水龙头', '放水', '洗手', '拧开水', '流水', '水槽'],
    run: ({ wantOff }) => runToggleItem('faucet', { wantOff, openMarker: '流水' }),
  },
  {
    id: 'toaster', level: 1, icon: '🍞', label: '吐司机烤面包',
    keywords: ['吐司', '烤面包', '面包机'],
    run: () => runToggleItem('toaster'),
  },
  {
    id: 'kettle', level: 1, icon: '🫖', label: '小水壶烧水',
    keywords: ['烧水', '水壶', '开水', '茶壶', '泡茶'],
    exclude: ['洒水壶', '浇花', '浇水'],
    run: ({ wantOff }) => runToggleItem('kettle', { wantOff, openMarker: '烧水中' }),
  },
  {
    id: 'cake', level: 1, icon: '🎂', label: '草莓奶油蛋糕许愿',
    keywords: ['蛋糕', '蜡烛', '许愿', '生日', '切蛋糕', '吹蜡烛'],
    run: () => runToggleItem('cake'),
  },
  {
    id: 'dining_lamp', level: 1, icon: '💡', label: '餐厅暖光吊灯',
    keywords: ['餐厅灯', '吊灯', '厨房灯'],
    run: ({ wantOff }) => runToggleItem('dining_lamp', { wantOff, openMarker: '照明中' }),
  },
  {
    id: 'desk_lamp', level: 1, icon: '💡', label: '起居室护眼台灯',
    keywords: ['台灯', '护眼灯', '书桌灯', '看书灯'],
    run: ({ wantOff }) => runToggleItem('desk_lamp', { wantOff, openMarker: '灯光' }),
  },
  {
    id: 'globe', level: 1, icon: '🌍', label: '转动小地球仪',
    keywords: ['地球仪', '地球'],
    run: () => runToggleItem('globe'),
  },
  {
    id: 'toy_train', level: 1, icon: '🚂', label: '木质轨道小火车',
    keywords: ['小火车', '火车', '轨道'],
    run: ({ wantOff }) => runToggleItem('toy_train', { wantOff, openMarker: '行驶中' }),
  },
  {
    id: 'rocking_horse', level: 1, icon: '🐴', label: '骑奶油小木马',
    keywords: ['小木马', '木马', '摇摇马'],
    run: () => runToggleItem('rocking_horse'),
  },
  {
    id: 'bedroom_lamp', level: 1, icon: '🍄', label: '波点小蘑菇夜灯',
    keywords: ['蘑菇灯', '夜灯', '小夜灯', '卧室灯'],
    run: ({ wantOff }) => runToggleItem('bedroom_lamp', { wantOff, openMarker: '夜光中' }),
  },
  {
    id: 'star_mobile', level: 1, icon: '🌙', label: '星空月亮旋转挂饰',
    keywords: ['挂饰', '床铃', '星空月亮'],
    run: () => runToggleItem('star_mobile'),
  },
  {
    id: 'swing', level: 1, icon: '🌸', label: '坐樱花树下秋千',
    keywords: ['秋千', '荡秋千', '坐秋千'],
    run: ({ wantOff }) => {
      const entry = registry.get('swing');
      if (!entry) return '';
      focusItem(entry);
      if (wantOff && entry.actions && entry.actions[1]) {
        entry.actions[1].onClick();
        ui.showInspectCard(entry);
        return '让棠棠下秋千';
      }
      entry.onClick();
      ui.showInspectCard(entry);
      return '让棠棠荡秋千';
    },
  },
  {
    id: 'watering_can', level: 1, icon: '💧', label: '拿水壶给花园浇水',
    keywords: ['浇花', '浇水', '洒水壶', '浇郁金香', '给花浇水'],
    run: () => runToggleItem('watering_can'),
  },
  {
    id: 'mailbox', level: 1, icon: '💌', label: '打开红信箱看明信片',
    keywords: ['信箱', '邮筒', '明信片', '看信', '拆信'],
    run: () => runToggleItem('mailbox'),
  },
  {
    id: 'garden_gate', level: 1, icon: '🚪', label: '白色小栅栏门',
    keywords: ['栅栏门', '院门', '大门', '花园门'],
    run: ({ wantOff }) => runToggleItem('garden_gate', { wantOff, openMarker: '敞开' }),
  },
  {
    id: 'fountain', level: 1, icon: '⛲', label: '锦鲤池与小喷泉',
    keywords: ['喷泉', '锦鲤', '鱼池', '水池', '看鱼'],
    run: ({ wantOff }) => runToggleItem('fountain', { wantOff, openMarker: '喷涌中' }),
  },
  {
    id: 'garden_lamps', level: 1, icon: '🏮', label: '花园复古路灯',
    keywords: ['路灯', '花园灯'],
    run: ({ wantOff }) => runToggleItem('garden_lamps', { wantOff, openMarker: '点亮中' }),
  },
  {
    id: 'cat_tuanzi', level: 1, icon: '🐱', label: '摸摸胖橘猫团子',
    keywords: ['团子', '小猫', '猫咪', '橘猫', '摸猫', '撸猫'],
    run: () => runToggleItem('cat_tuanzi'),
  },
  {
    id: 'doll_tangtang', level: 1, icon: '👧', label: '看看小主人棠棠',
    keywords: ['找棠棠', '看棠棠', '棠棠在哪'],
    run: () => runToggleItem('doll_tangtang'),
  },
  {
    id: 'v2_redirect_hint', level: 1, icon: '🏰', label: '提示前往 2号海滨洋房',
    keywords: ['洗手间', '厕所', '马桶', '淋浴', '洗澡', '泡澡', '游乐场', '摩天轮', '跷跷板', '蹦蹦床', '滑梯', '电梯', '烘焙店'],
    priority: -20,
    run: ({ matchedKw }) => {
      ui.showSpeech(`「${matchedKw}」在全新的 2代三层海滨洋房里哦！点左上角「换2号屋」就可以去玩啦🏰`);
      return `「${matchedKw}」在2号娃娃屋哦`;
    },
  },

  // ---------- LEVEL 3: GLOBAL ENVIRONMENT & UTILITIES ----------
  {
    id: 'time_day', level: 3, icon: '☀️', label: '切换白天',
    keywords: ['白天', '天亮', '早上', '清晨', '出太阳'],
    run: () => setTime1('day'),
  },
  {
    id: 'time_sunset', level: 3, icon: '🌇', label: '切换黄昏',
    keywords: ['黄昏', '傍晚', '夕阳', '日落', '晚霞'],
    run: () => setTime1('sunset'),
  },
  {
    id: 'time_night', level: 3, icon: '🌙', label: '切换夜晚',
    keywords: ['夜晚', '晚上', '天黑', '黑夜', '夜里'],
    run: () => setTime1('night'),
  },
  {
    id: 'all_lights', level: 3, icon: '💡', label: '全屋灯光控制',
    keywords: ['全屋开灯', '全屋关灯', '全屋灯', '开灯', '关灯', '把灯打开', '把灯关掉', '所有灯'],
    run: ({ wantOff }) => {
      setAllHouseLights(!wantOff);
      sound.playSwitch(!wantOff);
      ui.showSpeech(wantOff ? '全屋灯光都关好啦🌙' : '全屋暖暖的灯光都打开啦💡');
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
      sound.playDoor(!nextVisible);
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
      a.download = '棠棠的娃娃屋.png';
      a.click();
      return '已拍下纪念照';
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

  // ---------- LEVEL 2: ROOM / AREA NAVIGATION ----------
  {
    id: 'room_living', level: 2, icon: '🛋️', label: '客厅',
    keywords: ['客厅', '一楼左边'],
    run: () => goRoom1('living', '客厅'),
  },
  {
    id: 'room_dining', level: 2, icon: '🍽️', label: '餐厅厨房',
    keywords: ['餐厅', '厨房', '饭厅', '一楼右边'],
    run: () => goRoom1('dining', '餐厅厨房'),
  },
  {
    id: 'room_lounge', level: 2, icon: '🎵', label: '起居室',
    keywords: ['起居室', '书房', '音乐房', '二楼左边'],
    run: () => goRoom1('lounge', '起居室'),
  },
  {
    id: 'room_bedroom', level: 2, icon: '🛏️', label: '梦幻卧室',
    keywords: ['卧室', '睡房', '房间', '二楼右边'],
    run: () => goRoom1('bedroom', '卧室'),
  },
  {
    id: 'room_garden', level: 2, icon: '🌸', label: '樱花花园',
    keywords: ['花园', '院子', '外面', '前院'],
    run: () => goRoom1('garden', '樱花花园'),
  },
  {
    id: 'room_overview', level: 2, icon: '🏡', label: '全景视角',
    keywords: ['全景', '整体', '全屋', '退后', '回来'],
    run: () => goRoom1('overview', '全景视角'),
  },
];

const voice = createVoiceController({
  theme: 'warm',
  rules: HOUSE1_VOICE_RULES,
  quickChips: [
    { label: '🐚 放小螺号', cmd: '放小螺号' },
    { label: '🧊 打开冰箱', cmd: '打开冰箱' },
    { label: '♨️ 微波炉做饭', cmd: '微波炉做饭' },
    { label: '🚰 开水龙头', cmd: '拧开水龙头' },
    { label: '🌸 荡秋千', cmd: '去荡秋千' },
    { label: '💧 去浇花', cmd: '去浇花' },
    { label: '👗 换衣服', cmd: '换衣服' },
    { label: '🛏️ 去睡觉', cmd: '让棠棠睡觉' },
    { label: '🌙 夜晚灯光', cmd: '天黑开灯' },
  ],
  onBeforeExecute: () => {
    if (inTitleMode) ui.enterGame();
    sound.ensure();
  },
  onPlayCue: () => sound.playPop(720, 0.05),
  onShowSpeech: (t) => ui.showSpeech(t),
  onShowToast: (t) => ui.showToast(t),
});

// ====================================================================
// 4. RAYCASTING: HOVER HIGHLIGHT + CLICK INTERACTION (Click vs Drag Safe)
// ====================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clickableSet = new Set();
registry.forEach((entry) => {
  entry.object.traverse((c) => {
    if (c.isMesh && c.userData.interactiveId) {
      clickableSet.add(c);
    }
  });
});
const clickableMeshes = Array.from(clickableSet);

let hoveredId = null;
let downPos = null;
let lastHoverTs = 0;

function pickInteractive(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(clickableMeshes, false);
  for (const h of hits) {
    // Skip hidden meshes
    let vis = true;
    let cur = h.object;
    while (cur) {
      if (!cur.visible) { vis = false; break; }
      cur = cur.parent;
    }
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
    hoveredId = hit.id;
    renderer.domElement.style.cursor = 'pointer';
    ui.showTooltip(e.clientX, e.clientY, `${hit.icon} ${hit.name} · 点击互动`);
  } else {
    hoveredId = null;
    renderer.domElement.style.cursor = 'grab';
    ui.hideTooltip();
  }
});

renderer.domElement.addEventListener('pointerleave', () => {
  hoveredId = null;
  ui.hideTooltip();
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  ui.hideTooltip();
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (inTitleMode || !downPos || e.button !== 0) return;
  const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  downPos = null;
  if (moved > 6) return; // Was orbiting/dragging camera, not clicking!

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
    if (hit.getFocus) {
      const f = hit.getFocus();
      flyCamera(f.pos, f.target, 0.7);
    } else if (hit.focusPos && hit.focusTarget) {
      flyCamera(hit.focusPos, hit.focusTarget, 0.7);
    }
  }
});

// Expose lightweight debug handle on window for effortless automated QA testing
window.__DOLLHOUSE__ = {
  selectRoom: (k) => {
    const p = CAMERA_PRESETS[k];
    if (p) {
      flyCamera(p.pos, p.target, 0.35);
      ui.setActiveRoomBtn(k);
    }
  },
  setTime: (m) => {
    env.setTimeMode(m);
    if (m === 'night' || m === 'sunset') setAllHouseLights(true);
    else setAllHouseLights(false);
  },
  triggerItem: (id) => {
    const e = registry.get(id);
    if (e) {
      e.onClick();
      ui.showInspectCard(e);
    }
  },
  listItems: () => Array.from(registry.keys()),
  setRoof: (v) => house.setRoofVisible(v),
  voiceExec: (txt) => voice.executeText(txt),
  openVoice: () => voice.open({ autoListen: false }),
};
window.__VOICE_EXEC__ = (txt) => voice.executeText(txt);

// ====================================================================
// 5. RESPONSIVE RESIZE & 60 FPS ANIMATION LOOP
// ====================================================================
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

  // Gentle live turntable orbit during Welcome Title Screen!
  if (inTitleMode) {
    const a = elapsed * 0.14;
    camera.position.set(Math.sin(a) * 18.8 + 0.5, 7.2 + Math.sin(elapsed * 0.4) * 0.35, Math.cos(a) * 18.8 + 1.2);
    controls.target.set(0.5, 3.0, 0.6);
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

  house.update(dt, elapsed, nf, living.isFireplaceLit());
  living.update(dt, elapsed);
  dining.update(dt, elapsed);
  lounge.update(dt, elapsed);
  bedroom.update(dt, elapsed, nf);
  garden.update(dt, elapsed, nf);
  characters.update(dt, elapsed);
  fx.update(dt, elapsed);

  renderer.render(scene, camera);
}

animate();
