// 面点专题页（五期 S2 骨架）
// 数据源统一走 services/recipes.js 的 listNoodles()，不直接 require data/mock.js
// 品类 chip 顺序由 NOODLE_TYPES 固定；搜索防抖 / 字段投影 / 定时器清理沿用食谱列表页口径
const { listNoodles } = require('../../services/recipes');
const { NOODLE_TYPES } = require('../../utils/constants');
const { canAddSolidFood } = require('../../utils/util');
const favorites = require('../../services/favorites');
const { SHARE_IMAGE } = require('../../utils/constants');

const SEARCH_DELAY = 300;
const TYPE_LABELS = NOODLE_TYPES.reduce((map, t) => {
  map[t.key] = t.label;
  return map;
}, {});

Page({
  data: {
    types: [],        // 有数据的品类 chip（空类目自动隐藏），顺序同 NOODLE_TYPES
    activeType: '',   // '' 表示全部
    wheatFree: false, // true 表示只看无小麦（FR 过敏筛选，hasWheat 投影判据）
    keyword: '',
    list: [],
    total: 0,
    state: 'ready',   // noBaby / under6 / empty / ready
    typeScrollInto: ''
  },

  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] });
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

  // 返回本页时只刷新列表（收藏角标可能变化），品类 / 关键词筛选条件保持
  onShow() {
    if (this.data.state === 'ready' || this.data.state === 'empty') this.apply();
  },

  // 开启右上角菜单的「转发给好友」与「分享到朋友圈」
  onShareAppMessage() {
    return {
      title: '蹦Food·馒头包子辅食做法，按月龄挑面点',
      path: '/pages/noodle/noodle',
      imageUrl: SHARE_IMAGE
    };
  },

  // 分享到朋友圈：单页模式打开面点页
  onShareTimeline() {
    return {
      title: '蹦Food·馒头包子辅食做法，按月龄挑面点',
      imageUrl: SHARE_IMAGE
    };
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
    if (this.data.activeType === key && !this.data.wheatFree) {
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
      return;
    }
    this.clearPendingApply(); // 切 chip 取消未执行的搜索
    // chip 互斥：选品类（含「全部」）即取消「无小麦」，一行永远只有一个激活态
    this.setData({ activeType: key, wheatFree: false });
    this.apply();
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value.trim() });
    this.debouncedApply();
  },

  // 「只看无小麦」开关：与品类 chip 互斥（选中即取消品类），切换立即生效、回顶
  onWheatFree() {
    if (this.data.wheatFree) {
      // 再点一次取消该筛选
      this.clearPendingApply();
      this.setData({ wheatFree: false });
      this.apply();
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
      return;
    }
    this.clearPendingApply();
    this.setData({ activeType: '', wheatFree: true });
    this.apply();
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },

  clearFilter() {
    this.clearPendingApply();
    this.setData({ activeType: '', wheatFree: false, keyword: '' });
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

    const { activeType, wheatFree, keyword } = this.data;
    let list = listNoodles();

    // chip 互斥（onType/onWheatFree 已保证），此处防御性兜底：两者并存时以品类为准
    if (activeType && wheatFree) list = list.filter((r) => r.noodleType === activeType);
    else if (activeType) list = list.filter((r) => r.noodleType === activeType);
    else if (wheatFree) list = list.filter((r) => !(r.allergens || []).includes('小麦'));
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
