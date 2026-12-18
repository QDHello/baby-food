// 食谱聚合层（五期）：全部食谱消费点的唯一数据出口
// 信息架构：面食 ⊂ 食谱。独立数据文件只是内容来源划分，不是两套体系。
// ALL 只在模块加载时 concat 一次；归拢白名单是视图层归属，r* 投影副本不写回、不落库。
const { RECIPES } = require('../data/mock');
const { NOODLE_RECIPES, PLAIN_RECIPES } = require('../data/noodles');
const { NOODLE_LEGACY } = require('../data/noodle-legacy');

// PLAIN_RECIPES：不属面点专题的普通食谱（原「面条·面片」品类降级），只进全集、不进面点页
const ALL = RECIPES.concat(NOODLE_RECIPES).concat(PLAIN_RECIPES);

// 显式白名单 → 品类映射（不用 Object.fromEntries，兼容较低版本 JSCore）
const LEGACY_MAP = NOODLE_LEGACY.reduce((map, x) => {
  map[x.id] = x.noodleType;
  return map;
}, {});

// 归拢条目投影：只在面点页展示用，补 category / noodleType，不修改 RECIPES 原对象
const LEGACY_NOODLES = RECIPES
  .filter((r) => LEGACY_MAP[r.id])
  .map((r) => Object.assign({}, r, { category: 'noodle', noodleType: LEGACY_MAP[r.id] }));

// 面点专题子集视图也在模块加载时拼一次，避免每次 apply() 重复 concat
const NOODLE_VIEW = NOODLE_RECIPES.concat(LEGACY_NOODLES);

// 面食归属以面点视图的 id 集合为准：PLAIN_RECIPES 同样带 n- 前缀，不宜再用前缀推断
const NOODLE_IDS = NOODLE_VIEW.reduce((set, r) => {
  set[r.id] = true;
  return set;
}, {});

// 按 id 查单个食谱（详情页 / 收藏页 / 菜单页 / 打卡编辑回填）
function findRecipe(id) {
  return ALL.find((r) => r.id === id) || null;
}

// 全集视图（食谱大全 / 首页推荐池 / 一周菜单菜池 / 打卡选谱池）
function listAll() {
  return ALL;
}

// 面点专题子集视图（新建面食 + 归拢白名单内条目）
function listNoodles() {
  return NOODLE_VIEW;
}

// 是否属于面食集合（NOODLE_RECIPES + 白名单内 r*，不含 PLAIN_RECIPES）
function isNoodle(id) {
  return !!NOODLE_IDS[id];
}

module.exports = { findRecipe, listAll, listNoodles, isNoodle };
