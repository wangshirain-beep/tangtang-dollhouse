// Core spatial coordinates, 3-story layout, camera presets & 26 discoveries for 棠棠的娃娃屋 2代

export const HOUSE2 = {
  GROUND_Y: 0,
  FLOOR1_Y: 0.24,
  CEIL1_Y: 2.86,
  FLOOR2_Y: 3.02,
  CEIL2_Y: 5.64,
  FLOOR3_Y: 5.80,
  CEIL3_Y: 8.42,
  ROOF_BASE_Y: 8.50,
  ROOF_PEAK_Y: 10.75,

  // Footprint (slightly wider to house center Glass Elevator cleanly!)
  MIN_X: -5.6,
  MAX_X: 5.6,
  WALL_T: 0.16,
  INNER_LEFT_X: -5.44,
  INNER_RIGHT_X: 5.44,
  ELEV_MIN_X: -0.68,
  ELEV_MAX_X: 0.68,

  BACK_Z: -2.6,
  INNER_BACK_Z: -2.44,
  FRONT_Z: 2.2,
  PORCH_Z: 3.25,
};

export const CAMERA_PRESETS2 = {
  overview: {
    label: '前全景',
    icon: '🏰',
    pos: [0.4, 9.0, 23.6],
    target: [0.0, 4.3, 0.2],
  },
  f1_left: {
    label: '1F 钢琴水族',
    icon: '🐠',
    pos: [-3.15, 2.05, 5.45],
    target: [-3.15, 1.38, -0.75],
  },
  f1_right: {
    label: '1F 甜品坊',
    icon: '🍨',
    pos: [3.15, 2.05, 5.45],
    target: [3.15, 1.38, -0.75],
  },
  f2_left: {
    label: '2F 浴室卫浴',
    icon: '🛁',
    pos: [-3.15, 4.88, 5.45],
    target: [-3.15, 4.22, -0.75],
  },
  f2_right: {
    label: '2F 画家换装',
    icon: '🎨',
    pos: [3.15, 4.88, 5.45],
    target: [3.15, 4.22, -0.75],
  },
  f3_left: {
    label: '3F 星空阁',
    icon: '🚀',
    pos: [-3.15, 7.65, 5.45],
    target: [-3.15, 6.95, -0.75],
  },
  f3_right: {
    label: '3F 彩虹卧室',
    icon: '🌈',
    pos: [3.15, 7.65, 5.45],
    target: [3.15, 6.95, -0.75],
  },
  front_garden: {
    label: '前花园',
    icon: '🌷',
    pos: [0.5, 6.4, 17.8],
    target: [0.0, 1.1, 5.8],
  },
  playground: {
    label: '后院游乐场',
    icon: '🎡',
    pos: [0.6, 8.8, -22.2],
    target: [0.0, 2.8, -6.4],
  },
};

export const DISCOVERIES2 = [
  { id: 'elevator', room: '中庭', icon: '🛗', name: '乘透明观光电梯', hint: '点中庭电梯带棠棠直达一二三楼' },
  { id: 'aquarium', room: '1F 钢琴厅', icon: '🐠', name: '给热带鱼喂食', hint: '点一楼左房间的发光海底鱼缸' },
  { id: 'piano', room: '1F 钢琴厅', icon: '🎹', name: '棠棠弹迷你钢琴', hint: '点一楼左房间的奶油三角小钢琴' },
  { id: 'gumball', room: '1F 钢琴厅', icon: '🍬', name: '扭出彩虹糖果球', hint: '点一楼左房间的复古糖果扭蛋机' },
  { id: 'icecream_machine', room: '1F 甜品坊', icon: '🍦', name: '打一杯旋转甜筒', hint: '点一楼右房间的甜筒冰淇淋机' },
  { id: 'bakery_oven', room: '1F 甜品坊', icon: '🥐', name: '烤出蓬松舒芙蕾', hint: '点甜品坊的透明圆顶烘培烤箱' },
  { id: 'blender', room: '1F 甜品坊', icon: '🍓', name: '鲜榨草莓奶昔', hint: '点吧台上的水果奶昔搅拌机' },
  { id: 'toilet', room: '2F 卫浴室', icon: '🚽', name: '使用小马桶并冲水', hint: '点二楼左房间的智能马桶坐一坐再冲水' },
  { id: 'shower', room: '2F 卫浴室', icon: '🚿', name: '在淋浴房畅快洗澡', hint: '点玻璃花洒淋浴房让棠棠进去淋浴' },
  { id: 'bathtub', room: '2F 卫浴室', icon: '🛁', name: '泡小黄鸭泡泡浴', hint: '点云朵浴缸让棠棠和小黄鸭泡泡泡浴' },
  { id: 'easel', room: '2F 画家坊', icon: '🎨', name: '棠棠画四幅童话画', hint: '点二楼右房间的木质小画架' },
  { id: 'boutique', room: '2F 画家坊', icon: '👗', name: '旋转舞台换新衣', hint: '点二楼右房间的发光换装舞台' },
  { id: 'telescope', room: '3F 星空阁', icon: '🔭', name: '用望远镜看星星', hint: '点三楼左房间的黄铜天文望远镜' },
  { id: 'planets', room: '3F 星空阁', icon: '🪐', name: '转动太阳系星轨', hint: '点天花板上悬吊的彩色星球模型' },
  { id: 'teepee', room: '3F 星空阁', icon: '⛺', name: '钻进星星帐篷看书', hint: '点三楼左房间的星星灯阅读帐篷' },
  { id: 'loft_bed', room: '3F 彩虹房', icon: '🌈', name: '滑下卧室床边滑梯', hint: '点三楼右房间的双层彩虹滑梯床' },
  { id: 'star_projector', room: '3F 彩虹房', icon: '🌌', name: '点亮星空投影灯', hint: '点三楼床头柜的彩虹星空投影仪' },
  { id: 'window_open', room: '推窗观景', icon: '🪟', name: '推开欧式观景窗', hint: '点屋子墙上的任意一扇推开窗看风景' },
  { id: 'balcony_view', room: '四面阳台', icon: '🌅', name: '走上阳台吹海风', hint: '点前/后/左/右任意一座阳台让棠棠看风景' },
  { id: 'front_fountain', room: '前花园', icon: '⛲', name: '开启水晶花坛喷泉', hint: '点前花园正中的水晶喷泉广场' },
  { id: 'front_watering', room: '前花园', icon: '🌷', name: '棠棠提水壶浇花', hint: '点前花园花坛旁的浇水壶让鲜花盛开' },
  { id: 'pg_slide', room: '后院游乐场', icon: '🎢', name: '滑下彩虹大滑梯', hint: '转到后院游乐场点彩虹大滑梯' },
  { id: 'pg_seesaw', room: '后院游乐场', icon: '⚖️', name: '和小熊玩跷跷板', hint: '点后院游乐场的双人跷跷板' },
  { id: 'pg_carousel', room: '后院游乐场', icon: '🎠', name: '坐梦幻旋转木马', hint: '点后院游乐场的彩顶旋转木马' },
  { id: 'pg_ferris', room: '后院游乐场', icon: '🎡', name: '坐摩天轮看全景', hint: '点后院游乐场的发光小摩天轮' },
  { id: 'pg_trampoline', room: '后院游乐场', icon: '🤸', name: '蹦蹦床飞高高', hint: '点后院安全网蹦蹦床、沙坑、转盘或秋千' },
];

export const DOLL_SPOTS2 = {
  f1_left: { x: -2.4, y: HOUSE2.FLOOR1_Y, z: 1.15, rotY: 0.15 },
  f1_right: { x: 2.35, y: HOUSE2.FLOOR1_Y, z: 1.15, rotY: -0.15 },
  f2_left: { x: -1.48, y: HOUSE2.FLOOR2_Y, z: 0.95, rotY: 0.15 },
  f2_right: { x: 2.45, y: HOUSE2.FLOOR2_Y, z: 1.15, rotY: -0.15 },
  f3_left: { x: -2.5, y: HOUSE2.FLOOR3_Y, z: 1.15, rotY: 0.15 },
  f3_right: { x: 2.45, y: HOUSE2.FLOOR3_Y, z: 1.15, rotY: -0.15 },
  front_garden: { x: 0.9, y: HOUSE2.GROUND_Y, z: 4.9, rotY: -0.1 },
  playground: { x: 0.0, y: HOUSE2.GROUND_Y, z: -5.2, rotY: Math.PI },
};
