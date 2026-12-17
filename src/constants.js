// Core spatial coordinates, room presets, and discovery catalog for 棠棠的娃娃屋

export const HOUSE = {
  // Ground & vertical levels
  GROUND_Y: 0,
  FLOOR1_Y: 0.24,
  CEIL1_Y: 3.0,
  FLOOR2_Y: 3.16,
  CEIL2_Y: 5.88,
  ROOF_BASE_Y: 5.96,
  ROOF_PEAK_Y: 8.35,

  // Footprint
  MIN_X: -5.2,
  MAX_X: 5.2,
  WALL_T: 0.16,
  INNER_LEFT_X: -5.04,
  INNER_MID_L_X: -0.08,
  INNER_MID_R_X: 0.08,
  INNER_RIGHT_X: 5.04,

  BACK_Z: -2.6,
  INNER_BACK_Z: -2.44,
  FRONT_Z: 2.2,
  PORCH_Z: 3.25,
};

export const CAMERA_PRESETS = {
  overview: {
    label: '全景',
    icon: '🏡',
    pos: [0.6, 7.2, 20.6],
    target: [0.5, 3.1, 0.7],
  },
  living: {
    label: '客厅',
    icon: '🛋️',
    pos: [-2.55, 2.05, 5.15],
    target: [-2.55, 1.32, -0.75],
  },
  dining: {
    label: '餐厅',
    icon: '🍽️',
    pos: [2.62, 2.05, 5.15],
    target: [2.62, 1.32, -0.85],
  },
  lounge: {
    label: '起居室',
    icon: '🎵',
    pos: [-2.55, 5.05, 5.15],
    target: [-2.55, 4.32, -0.65],
  },
  bedroom: {
    label: '卧室',
    icon: '🛏️',
    pos: [2.62, 5.05, 5.15],
    target: [2.62, 4.32, -0.65],
  },
  garden: {
    label: '花园',
    icon: '🌸',
    pos: [0.8, 6.2, 16.2],
    target: [0.6, 1.15, 4.3],
  },
};

export const DISCOVERIES = [
  { id: 'tv', room: '客厅', icon: '📺', name: '打开复古小电视', hint: '点客厅的小电视换台看动画' },
  { id: 'fireplace', room: '客厅', icon: '🔥', name: '点亮暖暖壁炉', hint: '点客厅壁炉升起跳跃小火苗' },
  { id: 'floor_lamp', room: '客厅', icon: '💡', name: '开关客厅落地灯', hint: '点客厅角落的落地灯' },
  { id: 'cuckoo_clock', room: '客厅', icon: '🕰️', name: '听咕咕钟报时', hint: '点客厅墙上的咕咕钟' },
  { id: 'fridge', room: '餐厅', icon: '🧊', name: '打开复古小冰箱', hint: '点开餐厅冰箱看看藏了什么好吃的' },
  { id: 'freezer', room: '餐厅', icon: '🍦', name: '发现冷冻室冰淇淋', hint: '点开小冰箱下层的冷冻室' },
  { id: 'faucet', room: '餐厅', icon: '🚰', name: '拧开水龙头放水', hint: '点厨房水龙头看看清澈水流' },
  { id: 'microwave', room: '餐厅', icon: '♨️', name: '用微波炉叮美食', hint: '点微波炉开始转圈烤美食' },
  { id: 'toaster', room: '餐厅', icon: '🍞', name: '弹出香脆烤吐司', hint: '点厨房台面上的小吐司机' },
  { id: 'cake', room: '餐厅', icon: '🎂', name: '点亮草莓蛋糕蜡烛', hint: '点餐桌上的草莓奶油蛋糕' },
  { id: 'record_player', room: '起居室', icon: '🐚', name: '播放《小螺号》儿歌', hint: '点起居室的贝壳儿歌点唱机听《小螺号》' },
  { id: 'toy_train', room: '起居室', icon: '🚂', name: '开动迷你小火车', hint: '点二楼起居室轨道上的小火车' },
  { id: 'rocking_horse', room: '起居室', icon: '🎠', name: '摇摇小木马', hint: '点二楼起居室的可爱小木马' },
  { id: 'bed', room: '卧室', icon: '🛏️', name: '拍拍小兔抱枕', hint: '点二楼卧室的小床哄小兔睡觉' },
  { id: 'wardrobe', room: '卧室', icon: '👗', name: '打开童话衣橱', hint: '点开卧室衣柜看漂亮小裙子' },
  { id: 'alarm_clock', room: '卧室', icon: '⏰', name: '按响床头小闹钟', hint: '点卧室床头柜上的小闹钟' },
  { id: 'watering_can', room: '花园', icon: '🌷', name: '棠棠提水壶浇花', hint: '点花园洒水壶看棠棠亲手给鲜花浇水' },
  { id: 'swing', room: '花园', icon: '🌳', name: '棠棠坐上大树秋千', hint: '点花园木秋千让棠棠坐上去荡高高' },
  { id: 'fountain', room: '花园', icon: '⛲', name: '开启锦鲤池喷泉', hint: '点花园锦鲤池里的小喷泉' },
  { id: 'mailbox', room: '花园', icon: '💌', name: '查收给棠棠的信', hint: '点花园门口的红色小信箱' },
];

export const DOLL_SPOTS = {
  living: { x: -2.45, y: HOUSE.FLOOR1_Y, z: 1.05, rotY: 0.12 },
  dining: { x: 1.55, y: HOUSE.FLOOR1_Y, z: 1.38, rotY: -0.2 },
  lounge: { x: -3.25, y: HOUSE.FLOOR2_Y, z: 1.38, rotY: 0.25 },
  bedroom: { x: 2.35, y: HOUSE.FLOOR2_Y, z: 1.28, rotY: -0.2 },
  garden: { x: 0.9, y: HOUSE.GROUND_Y, z: 4.5, rotY: -0.1 },
};
