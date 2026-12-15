// 存量食谱归拢白名单（五期）
// 唯一判据：recipe.allergens 含「小麦」；不含小麦的一律不收
// 逐条显式列出，禁止在运行时用正则/关键词扫描全库
// 归拢是视图层归属：条目仍保留原 r* id，不改 mock.js 任何字段
module.exports = {
  NOODLE_LEGACY: [
    { id: 'r24',  noodleType: 'mantou' },  // 奶香小馒头（馒头）
    { id: 'r22',  noodleType: 'bing'   },  // 菠菜鸡蛋软饼
    { id: 'r56',  noodleType: 'bing'   },  // 香蕉松饼
    { id: 'r68',  noodleType: 'bing'   },  // 鸡蛋饼
    { id: 'r70',  noodleType: 'bing'   },  // 山药小饼
    { id: 'r76',  noodleType: 'bing'   },  // 红薯燕麦饼
    { id: 'r84',  noodleType: 'bing'   },  // 鸡肉蔬菜饼
    { id: 'r101', noodleType: 'bing'   },  // 鸡蛋灌饼
    { id: 'r117', noodleType: 'bing'   },  // 三文鱼西兰花小饼
    { id: 'r133', noodleType: 'bing'   }   // 蔬菜鸡蛋软饼
  ]
};
