// 面点专题页（五期 S2 骨架）
// 数据源统一走 services/recipes.js 的 listNoodles()，不直接 require data/mock.js
// 品类 chip 顺序由 NOODLE_TYPES 固定；搜索防抖 / 字段投影 / 定时器清理沿用食谱列表页口径
const { listNoodles } = require('../../services/recipes');
const { NOODLE_TYPES, STAGES } = require('../../utils/constants');
const { canAddSolidFood } = require('../../utils/util');
const favorites = require('../../services/favorites');

const SEARCH_DELAY = 300;
const TYPE_LABELS = NOODLE_TYPES.reduce((map, t) => {
  map[t.key] = t.label;
  return map;
}, {});

Page({
  data: {
    types: [],        // 有数据的品类 chip（空类目自动隐藏），顺序同 NOODLE_TYPES
    stages: STAGES,
    activeType: '',   // '' 表示全部
    activeStage: '',  // '' 表示全部
    keyword: '',
    list: [],
    total: 0,
    state: 'ready',   // noBaby / under6 / empty / ready
    typeScrollInto: '',
    stageScrollInto: ''
  },

  onLoad() {
    // 空类目自动隐藏：只展示 listNoodles() 中确有数据的品类
    const counts = {};
    listNoodles().forEach((r) => {
      counts[r.noodleType] = (counts[r.noodleType] || 0) + 1;
    });
    const types = NOODLE_TYPES
      .filter((t) => counts[t.key])
      .map((t) => ({ key: t.key, label: t.label, count: counts[t.key] }));
    this.setData({ types });
    this.apply();
  },

  // 返回本页时只刷新列表（收藏角标可能变化），品类 / 月龄 / 关键词筛选条件保持
  onShow() {
    if (this.data.state === 'ready' || this.data.state === 'empty') this.apply();
  },

  onHide() {
    // 离开前把未执行的搜索落一次，避免返回后列表与输入框不一致
    this.flushPendingApply();
  },

  onUnload() {
    this.clearPendingApply();
  },

  clearPendingApply() {
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
      this._searchTimer = null;
    }
  },

  flushPendingApply() {
    if (!this._searchTimer) return;
    this.clearPendingApply();
    this.apply();
  },

  debouncedApply() {
    this.clearPendingApply();
    this._searchTimer = setTimeout(() => {
      this._searchTimer = null;
      this.apply();
    }, SEARCH_DELAY);
  },

  onType(e) {
    const key = e.currentTarget.dataset.type;
    if (this.data.activeType === key) {
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
      return;
    }
    this.clearPendingApply(); // 切 chip 取消未执行的搜索
    this.setData({ activeType: key });
    this.apply();
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },

  onStage(e) {
    const stage = e.currentTarget.dataset.stage;
    if (this.data.activeStage === stage) {
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
      return;
    }
    this.clearPendingApply();
    this.setData({ activeStage: stage });
    this.apply();
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value.trim() });
    this.debouncedApply();
  },

  clearFilter() {
    this.clearPendingApply();
    this.setData({ activeType: '', activeStage: '', keyword: '' });
    this.apply();
  },

  apply() {
    const baby = getApp().globalData.currentBaby;
    if (!baby) {
      this.setData({ state: 'noBaby', list: [], total: 0 });
      return;
    }
    // <6 月龄只做引导态，与 canAddSolidFood 同口径，不写月龄医学结论
    if (!canAddSolidFood(baby.birthday)) {
      this.setData({ state: 'under6', list: [], total: 0 });
      return;
    }

    const { activeType, activeStage, keyword } = this.data;
    let list = listNoodles();

    if (activeType) list = list.filter((r) => r.noodleType === activeType);
    if (activeStage) {
      const s = STAGES.find((item) => item.key === activeStage);
      // 起始月定归属，与食谱列表页阶段 tab 同口径
      if (s) list = list.filter((r) => r.minMonths >= s.min && r.minMonths < s.max);
    }
    if (keyword) {
      list = list.filter(
        (r) =>
          r.title.includes(keyword) ||
          (r.ingredients || []).some((i) => i.includes(keyword)) ||
          (r.tags || []).some((t) => t.includes(keyword))
      );
    }

    // 只投影列表实际用到的字段：steps / tips / ingredients 等大字段不进 setData
    const favSet = new Set(favorites.getFavorites(baby.id).map((f) => f.id));
    const rows = list.map((r) => ({
      id: r.id,
      title: r.title,
      emoji: r.emoji,
      desc: r.desc,
      minMonths: r.minMonths,
      maxMonths: r.maxMonths,
      noodleType: r.noodleType,
      typeLabel: TYPE_LABELS[r.noodleType] || '',
      hasWheat: (r.allergens || []).includes('小麦'),
      isFav: favSet.has(r.id)
    }));
    this.setData({
      list: rows,
      total: rows.length,
      state: rows.length ? 'ready' : 'empty'
    });
  },

  // FR-65：食谱大全是普通页，必须 navigateTo（switchTab 会静默失败）
  goAllRecipes() {
    wx.navigateTo({ url: '/pages/recipe-list/recipe-list' });
  },

  goBaby() {
    wx.navigateTo({ url: '/pages/baby-list/baby-list' });
  },

  goRecipe(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/recipe-detail/recipe-detail?id=${id}` });
  }
});
