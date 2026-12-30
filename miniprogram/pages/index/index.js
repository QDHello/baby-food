const { listAll } = require('../../services/recipes');
const feeding = require('../../services/feeding');
const { calcMonthAge, getStage, formatAge, canAddSolidFood, MIN_SOLID_MONTHS, formatDate } = require('../../utils/util');
const { REACTIONS, MEAL_LABEL, MEAL_ORDER, SHARE_IMAGE, AD_BANNER_INDEX, AD_REWARD_INDEX } = require('../../utils/constants');
const { createRewardAd } = require('../../utils/reward-ad');

const REACTION_LABEL = {};
REACTIONS.forEach((r) => { REACTION_LABEL[r.key] = r.label; });

const WEEK_DAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const RECOMMEND_COUNT = 6;
// onShow 节流窗口：30 秒内且数据无变更时不重复刷新
const RELOAD_INTERVAL = 30 * 1000;

function mealOrder(meal) {
  return MEAL_ORDER[meal] === undefined ? 9 : MEAL_ORDER[meal];
}

// "2026-11-03" → "11月3日 · 周二"
function dateLabel(dateStr) {
  const d = new Date(String(dateStr).replace(/-/g, '/'));
  if (isNaN(d.getTime())) return dateStr;
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + WEEK_DAYS[d.getDay()];
}

Page({
  data: {
    baby: null,
    stage: null,
    ageText: '',
    // 今日概览：最近一天的记录
    overview: {
      dateLabel: '',
      items: [],
      state: 'empty' // empty(从未记录) / noBaby / ready
    },
    // 推荐辅食
    recommendTitle: '本月精选辅食',
    recommendHint: '设置宝宝月龄，推荐更精准',
    recommendRecipes: [],
    canShuffle: false,
    // 流量主原生模板广告（ID 为空则不渲染）
    hasBannerAd: !!AD_BANNER_INDEX,
    bannerAdId: AD_BANNER_INDEX
  },

  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] });
    this._rewardAd = createRewardAd(AD_REWARD_INDEX, {
      onReward: () => this.doShuffle(),
      onFallback: () => this.doShuffle(),
      onSkip: () => wx.showToast({ title: '看完视频才能换一批哦', icon: 'none' })
    });
  },

  // 转发给好友：分享首页入口
  onShareAppMessage() {
    return {
      title: '蹦Food·记录宝宝每一口辅食',
      path: '/pages/index/index',
      imageUrl: SHARE_IMAGE
    };
  },

  // 分享到朋友圈：单页模式打开首页
  onShareTimeline() {
    return {
      title: '蹦Food·记录宝宝每一口辅食',
      imageUrl: SHARE_IMAGE
    };
  },

  onShow() {
    const app = getApp();
    const version = app.globalData.dataVersion || 0;
    const babyId = (app.globalData.currentBaby && app.globalData.currentBaby.id) || null;
    const now = Date.now();
    const unchanged = this._lastVersion === version && this._babyId === babyId;

    // 数据有变更（新增/编辑/删除记录、宝宝档案变动）或切换宝宝 → 立即刷新；
    // 否则 30 秒内不重复刷新，避免 tab 来回切换时反复读缓存 + 重洗推荐
    if (unchanged && this._lastLoadAt && now - this._lastLoadAt < RELOAD_INTERVAL) {
      return;
    }

    this.load();
    this._lastVersion = version;
    this._babyId = babyId;
    this._lastLoadAt = now;
  },

  load() {
    const app = getApp();
    const baby = app.globalData.currentBaby;
    this.loadOverview(baby);

    let poolKey;
    if (baby) {
      const { months } = calcMonthAge(baby.birthday);
      const stage = getStage(months);
      if (months < MIN_SOLID_MONTHS) {
        // 未满 6 月龄：不推荐辅食（奶类记录走记一笔），引导信息由下方空态卡承载
        this.setData({
          baby,
          stage,
          ageText: formatAge(baby.birthday),
          recommendTitle: '推荐辅食',
          recommendHint: '',
          recommendRecipes: [],
          canShuffle: false
        });
        this.recommendPool = [];
        this._poolKey = 'under6:' + baby.id;
        return;
      }
      this.setData({
        baby,
        stage,
        ageText: formatAge(baby.birthday),
        recommendTitle: '适合 ' + baby.name + '（' + months + '月龄）',
        recommendHint: ''
      });
      this.recommendPool = listAll().filter((r) => months >= r.minMonths && months <= r.maxMonths);
      poolKey = baby.id + ':' + months + ':' + this.recommendPool.map((r) => r.id).join(',');
    } else {
      this.setData({
        baby: null,
        stage: null,
        ageText: '',
        recommendTitle: '本月精选辅食',
        recommendHint: '设置宝宝月龄，推荐更精准'
      });
      this.recommendPool = listAll().slice();
      poolKey = 'no-baby';
    }

    // 会话内推荐缓存：宝宝/月龄/食谱池未变时沿用上一批，
    // 切 tab 回来不会再随机换一批；「换一换」仍由用户主动触发
    if (this._poolKey === poolKey && this.data.recommendRecipes.length) {
      this.setData({ canShuffle: this.recommendPool.length > RECOMMEND_COUNT });
      return;
    }
    this._poolKey = poolKey;
    this.shuffleRecommend(true);
  },

  // 今日概览：只展示今天（date === 当天）的记录，最多 3 条
  loadOverview(baby) {
    if (!baby) {
      this.setData({ overview: { dateLabel: '', items: [], state: 'noBaby' } });
      return;
    }
    const logs = feeding.getLogs(baby.id);
    if (!logs.length) {
      this.setData({ overview: { dateLabel: '', items: [], state: 'empty' } });
      return;
    }
    // 只匹配今天的记录（date 与记录添加页同源，均由 formatDate 产出 YYYY-MM-DD）
    const todayStr = formatDate(new Date());
    const todayLogs = logs.filter((l) => l.date === todayStr);
    if (!todayLogs.length) {
      // 历史有记录但今天还没有 → 提示今天可记录
      this.setData({ overview: { dateLabel: '', items: [], state: 'noToday' } });
      return;
    }
    const OVERVIEW_MAX = 3;
    const items = todayLogs.slice(0, OVERVIEW_MAX).map((l) => ({
      id: l.id,
      recipeTitle: l.recipeTitle,
      mealLabel: MEAL_LABEL[l.meal] || '',
      reactionLabel: REACTION_LABEL[l.reaction] || '',
      reaction: l.reaction || 'none',
      note: l.note || '',
      images: Array.isArray(l.images) ? l.images : []
    }));
    // 日期与主标题同行展示（中括号在 wxml 中拼接），去掉「今天」前缀
    // （修复：原先取 items[0].date 但 map 未映射 date，标题一直为空）
    this.setData({ overview: { dateLabel: dateLabel(todayStr), items, state: 'ready' } });
  },

  // 推荐辅食：随机取一批，换一换时避开上一批
  // 注意：WXML 直接 bindtap 本方法，此时入参是事件对象；只有 load() 显式传 true 才是首屏（不过广告门）
  shuffleRecommend(e) {
    if (e === true || !AD_REWARD_INDEX) {
      this.doShuffle();
      return;
    }
    this._rewardAd.show();
  },

  doShuffle() {
    const pool = this.recommendPool || [];
    const prev = this._lastRecommendIds || [];
    let candidates = pool.filter((r) => prev.indexOf(r.id) === -1);
    if (candidates.length < RECOMMEND_COUNT) candidates = pool.slice();
    const shuffled = candidates.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }
    const picked = shuffled.slice(0, RECOMMEND_COUNT).map((r) => ({
      id: r.id,
      title: r.title,
      emoji: r.emoji,
      cover: r.cover || '',
      showCover: !!r.cover,
      desc: r.desc,
      minMonths: r.minMonths,
      maxMonths: r.maxMonths
    }));
    this._lastRecommendIds = picked.map((r) => r.id);
    this.setData({
      recommendRecipes: picked,
      canShuffle: pool.length > RECOMMEND_COUNT
    });
  },

  // 封面图加载失败 → 回退 emoji
  onCoverError(e) {
    const id = e.currentTarget.dataset.id;
    const list = this.data.recommendRecipes;
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id && list[i].showCover) {
        this.setData({ ['recommendRecipes[' + i + '].showCover']: false });
        break;
      }
    }
  },

  goBaby() {
    wx.navigateTo({ url: '/pages/baby-list/baby-list' });
  },
  goMenu() {
    wx.navigateTo({ url: '/pages/menu/menu' });
  },
  goRecipeList() {
    wx.navigateTo({ url: '/pages/recipe-list/recipe-list' });
  },
  goRecipe(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/recipe-detail/recipe-detail?id=${id}` });
  },
  goAddRecord() {
    // 小月龄也可记一笔（仅奶类），拦截口径与 record-add 一致：不整页拦，由记录页内提示
    wx.navigateTo({ url: '/pages/record-add/record-add' });
  },

  // 原生模板广告拉取失败（1004 无填充 / 1005 审核中均走此处，页面静默不留错误 UI）
  onAdError(e) {
    console.warn('[index] ad error:', e.detail);
  },
  goWiki() {
    // 五期：百科已移出 tabBar 降级为普通页，必须 navigateTo（switchTab 会静默失败）
    wx.navigateTo({ url: '/pages/wiki/wiki' });
  }
});
