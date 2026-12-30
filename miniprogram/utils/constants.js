// 常量定义：年龄阶段、过敏原、难度等

// 年龄阶段（单位：月龄，覆盖 0-3 岁）
const STAGES = [
  { key: '0-6', min: 0, max: 6, name: '0-6月', label: '0-6月', desc: '纯母乳/配方奶', tip: '此阶段以奶为主，满6月龄前不添加辅食' },
  { key: '6-8', min: 6, max: 8, name: '6-8月', label: '6-8月', desc: '辅食初期·泥糊', tip: '从强化铁米粉、蔬果泥开始，逐样尝试' },
  { key: '8-10', min: 8, max: 10, name: '8-10月', label: '8-10月', desc: '末状食物', tip: '可添加蛋黄、肉泥、肝泥' },
  { key: '10-12', min: 10, max: 12, name: '10-12月', label: '10-12月', desc: '碎末状·手指食物', tip: '引入手指食物、软烂小块' },
  { key: '12-24', min: 12, max: 24, name: '12-24月', label: '12-24月', desc: '软饭/固体', tip: '逐步过渡到一日三餐' },
  { key: '24-36', min: 24, max: 36, name: '24-36月', label: '24-36月', desc: '接近成人', tip: '均衡营养，养成良好进食习惯' }
];

// 常见过敏原（含 8 大类 + 婴幼儿高发食材）
const ALLERGENS = [
  '牛奶', '鸡蛋', '花生', '大豆', '小麦', '坚果', '海鲜', '芝麻',
  '芒果', '菠萝', '猕猴桃', '虾', '蟹', '鱼', '蜂蜜'
];

// 8 大常见过敏原（重点标注）
const MAJOR_ALLERGENS = ['牛奶', '鸡蛋', '花生', '大豆', '小麦', '坚果', '海鲜', '芝麻'];

// 过敏原冲突扩展（2026-11-25）：宝宝档案勾选的是大类（如「海鲜」），食谱 allergens 记录的是
// 具体过敏原（如「鱼」「虾」「蟹」），直接求交集会漏拦。冲突判断前先把宝宝勾选的大类扩展为
// 等价的具体过敏原集合（菜单生成/换一换、详情页冲突横幅共用此口径）。
const ALLERGEN_EXPANSION = {
  '海鲜': ['鱼', '虾', '蟹', '贝类'],
  '坚果': ['花生', '核桃', '腰果', '开心果', '杏仁']
};

// 扩展宝宝过敏原列表：原样保留 + 大类展开
function expandAllergens(list) {
  const out = new Set();
  (list || []).forEach((a) => {
    out.add(a);
    (ALLERGEN_EXPANSION[a] || []).forEach((x) => out.add(x));
  });
  return Array.from(out);
}

// 食谱难度
const DIFFICULTY = {
  easy: { key: 'easy', label: '简单', color: 'tag-green' },
  normal: { key: 'normal', label: '中等', color: 'tag' },
  hard: { key: 'hard', label: '较难', color: 'tag-red' }
};

// 面食品类（五期）：chip 顺序固定，前三者为核心品类；内容编撰同序，统一馒头优先
// 2026-12-18 收敛为 4 类：花卷归包子、大米发糕/玉米面小窝头归馒头、馒头 chip 文案抹平；
// 「面条·面片」降为普通食谱、「其他面点」清空，二者不再设 chip。空类目由面点页自动隐藏。
// 注意：品类 key 与条目上的 category:'noodle' 作用域不同，二者不冲突
const NOODLE_TYPES = [
  { key: 'mantou',  label: '馒头',      core: true  },
  { key: 'baozi',   label: '包子',      core: true  },
  { key: 'bing',    label: '饼类',      core: true  },
  { key: 'jiaozi',  label: '饺子·馄饨', core: false }
];

// 喂养反应（key 用于样式类名，label 用于展示）
const REACTIONS = [
  { key: 'none', label: '无' },
  { key: 'allergy', label: '过敏' },
  { key: 'discomfort', label: '不适' }
];

// 餐次
const MEALS = [
  { key: 'breakfast', label: '早餐' },
  { key: 'lunch', label: '午餐' },
  { key: 'dinner', label: '晚餐' },
  { key: 'snack', label: '加餐' }
];
const MEAL_LABEL = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '加餐' };
// 餐次排序权重（早→午→晚→加餐）
const MEAL_ORDER = { breakfast: 0, lunch: 1, dinner: 2, snack: 3 };

// 过敏风险等级 → 样式 key
const RISK_LEVELS = { '低': 'low', '中': 'mid', '高': 'high' };

// 分享卡片统一封面图（5:4）
const SHARE_IMAGE = '/images/share/share-cover.jpg';

// 流量主广告位（2026-12-28 已开通流量主）
// adUnitId 为空串时页面不渲染 <ad>（WXML 以 hasBannerAd 判空兜底），不影响审核；
// 后台「流量主 → 广告位管理」创建 banner 广告位后，把 adunit-xxx 填到这里即可
const AD_BANNER_NOODLE = 'adunit-d3f491f7383492a9'; // 面点列表底部（原生模板·横幅）
const AD_BANNER_STATS = 'adunit-4bdc6f68eb4e238d';  // 喂养统计底部（原生模板）
const AD_BANNER_INDEX = 'adunit-f1ced1e3dd6215ef'; // 首页今日概览下方（原生模板）
const AD_BANNER_MINE = 'adunit-57bfa41ce0cb361b';  // 我的 tab（原生模板）
const AD_BANNER_DETAIL = 'adunit-e04c8d058a942816'; // 食谱详情底部（原生模板）
const AD_REWARD_INDEX = 'adunit-9cdcf9aaeaa11e01'; // 首页「换一换」（激励视频；空串时跳过广告直接换）
const AD_REWARD_MENU = 'adunit-c4b214748b32626e'; // 一周菜单「重新生成」（激励视频；首次一键生成免费）
const AD_INTERSTITIAL_STATS = 'adunit-19dc3c72649ca823'; // 喂养统计页（插屏，进入页面时展示）

module.exports = { STAGES, ALLERGENS, MAJOR_ALLERGENS, ALLERGEN_EXPANSION, expandAllergens, DIFFICULTY, NOODLE_TYPES, REACTIONS, MEALS, MEAL_LABEL, MEAL_ORDER, RISK_LEVELS, SHARE_IMAGE, AD_BANNER_NOODLE, AD_BANNER_STATS, AD_BANNER_INDEX, AD_BANNER_MINE, AD_BANNER_DETAIL, AD_REWARD_INDEX, AD_REWARD_MENU, AD_INTERSTITIAL_STATS };
