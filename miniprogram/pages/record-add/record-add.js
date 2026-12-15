const { listAll } = require('../../services/recipes');
const feeding = require('../../services/feeding');
const customRecipe = require('../../services/custom-recipe');
const { genId, formatDate, canAddSolidFood, calcMonthAge } = require('../../utils/util');
const { REACTIONS, MEALS, MEAL_LABEL } = require('../../utils/constants');
const imageStore = require('../../utils/image-store');

const MAX_IMAGES = 3;

// 按当前时间推断默认餐次（>=6月龄用）；小月龄用 guessFeedTime 记录喂奶时间
function guessMeal() {
  const h = new Date().getHours();
  if (h >= 5 && h < 10) return 'breakfast';
  if (h >= 10 && h < 14) return 'lunch';
  if (h >= 17 && h < 21) return 'dinner';
  return 'snack';
}

// 当前时间 HH:mm（小月龄喂奶时间默认值）
function guessFeedTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

Page({
  data: {
    recipes: listAll(),
    recipeIndex: -1,
    recipe: null,
    date: '',
    today: '',
    reactions: REACTIONS,
    reaction: 'none',
    meals: MEALS,
    mealIndex: 1,
    note: '',
    baby: null,
    recipeKeyword: '',   // 弹窗内搜索关键词
    recipeOptions: [],   // 搜索结果（最多展示 50 条）
    recipeMatchCount: 0, // 命中总数（超出展示数时提示）
    showRecipePicker: false,
    images: [],      // 已选图片（本地持久化路径）
    saving: false,
    solidBlocked: false, // 未满 6 月龄：记录仅限奶类，餐次隐藏改记喂奶时间
    feedTime: '',    // 喂奶时间 HH:mm（仅小月龄使用）
    isEdit: false,   // 编辑模式
    logId: '',
    pendingRemove: [] // 编辑模式下待删除的旧图片
  },

  onLoad(options) {
    const today = formatDate(new Date());

    // 编辑模式：按 logId 回填
    if (options.logId) {
      const log = feeding.getLog(options.logId);
      if (log) {
        const recipeIndex = listAll().findIndex((r) => r.id === log.recipeId);
        const mealIndex = MEALS.findIndex((m) => m.key === (log.meal || 'lunch'));
        // 自定义食谱不在聚合层全集内，必须合并本地自定义列表一起查，
        // 否则编辑时 recipe 为 null，保存会被「请选择食谱」拦截
        const source = listAll().concat(customRecipe.list());
        let editRecipe = source.find((r) => r.id === log.recipeId) || null;
        // 自定义食谱已被删除时，用记录里存下来的标题兜底，保证旧记录仍可编辑
        if (!editRecipe && log.recipeId) {
          editRecipe = {
            id: log.recipeId,
            title: log.recipeTitle || '自定义食谱',
            emoji: log.emoji || '🍽️',
            cover: '',
            minMonths: 0,
            maxMonths: 36,
            desc: '',
            ingredients: [],
            tags: [],
            custom: true
          };
        }
        this.setData({
          isEdit: true,
          logId: log.id,
          recipeIndex,
          recipe: editRecipe,
          recipeKeyword: editRecipe ? editRecipe.title : '',
          date: log.date,
          today,
          mealIndex: mealIndex >= 0 ? mealIndex : 1,
          // 小月龄奶类记录回填喂奶时间（旧记录无该字段则取餐次推断或当前时间兜底）
          feedTime: log.feedTime || guessFeedTime(),
          reaction: log.reaction || 'none',
          note: log.note || '',
          images: Array.isArray(log.images) ? log.images : []
        });
        wx.setNavigationBarTitle({ title: '编辑记录' });
        return;
      }
    }

    let recipeIndex = -1;
    if (options.recipeId) {
      recipeIndex = listAll().findIndex((r) => r.id === options.recipeId);
    }
    this.setData({
      recipeIndex,
      recipe: recipeIndex >= 0 ? listAll()[recipeIndex] : null,
      recipeKeyword: recipeIndex >= 0 ? listAll()[recipeIndex].title : '',
      date: today,
      today,
      mealIndex: MEALS.findIndex((m) => m.key === guessMeal()),
      feedTime: guessFeedTime()
    });
  },

  onShow() {
    const baby = getApp().globalData.currentBaby;
    this.setData({
      baby,
      // 未满 6 月龄：可记一笔但食谱仅限奶类（母乳/配方奶），辅食仍不可选
      solidBlocked: !!baby && !canAddSolidFood(baby.birthday)
    });
  },

  // 奶类食谱（0-6 月龄小月龄记录用）：统一走聚合层数据流，统计/列表天然兼容
  milkRecipes() {
    return listAll().filter((r) => (r.tags || []).includes('奶类'));
  },

  // 食谱搜索：内置 + 自定义，按名称/食材/标签过滤
  allRecipes() {
    return listAll().concat(customRecipe.list());
  },
  filterRecipes(keyword) {
    const kw = (keyword || '').trim();
    // 小月龄只允许奶类（母乳/配方奶），自定义食谱也排除
    if (this.data.solidBlocked) {
      return this.milkRecipes().filter((r) => !kw || r.title.includes(kw));
    }
    const all = this.allRecipes();
    if (!kw) return all;
    return all.filter(
      (r) =>
        r.title.includes(kw) ||
        r.ingredients.some((i) => i.includes(kw)) ||
        (r.tags || []).some((t) => t.includes(kw))
    );
  },
  applyRecipeOptions(keyword) {
    const matched = this.filterRecipes(keyword);
    // 有宝宝档案时，按宝宝实际月龄与食谱适用区间的距离升序（区间内为 0，越接近越靠前）
    const baby = getApp().globalData.currentBaby;
    const age = baby && baby.birthday ? calcMonthAge(baby.birthday).months : null;
    const sorted = matched
      .map((r) => {
        let dist = 0;
        if (age !== null) {
          if (age < r.minMonths) dist = r.minMonths - age;
          else if (age > r.maxMonths) dist = age - r.maxMonths;
        }
        return { r, dist };
      })
      .sort((a, b) => a.dist - b.dist)
      .map((x) => x.r);
    this.setData({
      recipeOptions: sorted.slice(0, 50),
      recipeMatchCount: sorted.length
    });
  },
  // 拉起半屏弹窗（重置关键词，展示全部食谱）
  onOpenRecipePicker() {
    this.setData({ showRecipePicker: true, recipeKeyword: '' });
    this.applyRecipeOptions('');
  },
  onCloseRecipePicker() {
    this.setData({ showRecipePicker: false });
  },
  noop() {},

  // 弹窗内搜索输入
  onRecipeInput(e) {
    const kw = e.detail.value;
    this.setData({ recipeKeyword: kw });
    this.applyRecipeOptions(kw);
  },
  // 选中即确认并关闭弹窗
  onPickRecipe(e) {
    const id = e.currentTarget.dataset.id;
    const recipe = this.allRecipes().find((r) => r.id === id);
    if (!recipe) return;
    this.setData({
      recipe,
      recipeIndex: listAll().indexOf(recipe),
      recipeKeyword: recipe.title,
      showRecipePicker: false
    });
  },
  // 搜索无结果时，把关键词添加为自定义食谱并选中（小月龄仅奶类，不开放自定义）
  onAddCustomRecipe() {
    if (this.data.solidBlocked) {
      wx.showToast({ title: '未满6月龄仅记录母乳/配方奶', icon: 'none' });
      return;
    }
    const name = (this.data.recipeKeyword || '').trim();
    if (!name) return;
    const recipe = customRecipe.add(name);
    if (!recipe) return;
    this.setData({
      recipe,
      recipeIndex: -1,
      recipeKeyword: recipe.title,
      showRecipePicker: false
    });
    wx.showToast({ title: '已添加自定义食谱', icon: 'success' });
  },
  onClearRecipe() {
    this.setData({
      recipe: null,
      recipeIndex: -1,
      recipeKeyword: ''
    });
  },

  onDate(e) {
    this.setData({ date: e.detail.value });
  },
  // 喂奶时间（仅小月龄显示，picker mode=time）
  onFeedTime(e) {
    this.setData({ feedTime: e.detail.value });
  },
  onReaction(e) {
    this.setData({ reaction: e.currentTarget.dataset.reaction });
  },
  onMeal(e) {
    this.setData({ mealIndex: Number(e.detail.value) });
  },
  onNote(e) {
    this.setData({ note: e.detail.value });
  },

  // 选择图片（相册/拍照，最多 3 张，压缩后持久化到本地）
  onAddImage() {
    const remain = MAX_IMAGES - this.data.images.length;
    if (remain <= 0) {
      wx.showToast({ title: '最多 3 张', icon: 'none' });
      return;
    }
    // 先查权限：相册/相机都被明确拒绝时，引导去设置开启
    wx.getSetting({
      success: (res) => {
        const auth = res.authSetting || {};
        const albumDenied = auth['scope.album'] === false;
        const cameraDenied = auth['scope.camera'] === false;
        if (albumDenied && cameraDenied) {
          wx.showToast({
            title: '相册权限未开启，请到小程序设置中开启后重试',
            icon: 'none',
            duration: 2500
          });
          return;
        }
        this.chooseImages(remain);
      },
      fail: () => this.chooseImages(remain) // 查不到权限就不拦截，交给系统询问
    });
  },

  // 拉起选图（相册/拍照）
  // 网络状态检测：offline=true 表示无网络连接
  getNetworkType(cb) {
    wx.getNetworkType({
      success: (res) => cb(res.networkType === 'none'),
      fail: () => cb(false)
    });
  },

  chooseImages(remain) {
    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const tempPaths = (res.tempFiles || []).map((f) => f.tempFilePath);
        const saved = imageStore.saveImages(tempPaths);
        if (saved.length < tempPaths.length) {
          wx.showToast({ title: '部分图片保存失败', icon: 'none' });
        }
        this.setData({ images: this.data.images.concat(saved).slice(0, MAX_IMAGES) });
      },
      // 静默失败时给出提示（区分无网络 / 权限等其他原因）
      fail: (err) => {
        if (err && /cancel/i.test(err.errMsg || '')) return; // 用户主动取消不算错
        console.error('chooseMedia fail:', err);
        this.getNetworkType((offline) => {
          wx.showToast({
            title: offline ? '当前无网络，无法选择图片' : '无法打开相册，请稍后重试',
            icon: 'none'
          });
        });
      }
    });
  },

  // 删除图片：编辑模式下先记录待删除，保存时才真正删文件（避免取消编辑导致记录丢图）
  onRemoveImage(e) {
    const idx = Number(e.currentTarget.dataset.index);
    const images = this.data.images.slice();
    const [removed] = images.splice(idx, 1);
    if (removed && !this.data.isEdit) imageStore.removeImage(removed);
    const pendingRemove = this.data.pendingRemove.slice();
    if (removed && this.data.isEdit) pendingRemove.push(removed);
    this.setData({ images, pendingRemove });
  },

  // 点击预览
  onPreviewImage(e) {
    const current = e.currentTarget.dataset.src;
    wx.previewImage({ current, urls: this.data.images });
  },

  save() {
    if (this.data.saving) return;
    const baby = this.data.baby;
    if (!this.data.isEdit && !baby) {
      wx.showToast({ title: '请先添加宝宝档案', icon: 'none' });
      return;
    }
    if (!this.data.recipe) {
      wx.showToast({ title: '请选择食谱', icon: 'none' });
      return;
    }
    // 小月龄守卫：只拦辅食不拦记录——选了非奶类食谱时给出明确提示
    if (this.data.solidBlocked && !(this.data.recipe.tags || []).includes('奶类')) {
      wx.showToast({ title: '未满6月龄仅支持记录母乳/配方奶', icon: 'none' });
      return;
    }
    const { recipe, date, reaction, note, images } = this.data;
    // 小月龄奶类记录：无餐次概念，meal 存 null（下游 mealLabel 空值已兼容），改记喂奶时间
    const mealField = this.data.solidBlocked
      ? { meal: null, feedTime: this.data.feedTime || guessFeedTime() }
      : { meal: MEALS[this.data.mealIndex].key };
    this.setData({ saving: true });
    try {
      if (this.data.isEdit) {
        // 清理被移除的旧图片文件
        const keep = {};
        images.forEach((p) => { keep[p] = true; });
        this.data.pendingRemove.forEach((p) => {
          if (!keep[p]) imageStore.removeImage(p);
        });
        feeding.updateLog(this.data.logId, {
          date,
          ...mealField,
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          emoji: recipe.emoji,
          reaction,
          note: note.trim(),
          images: images.slice(0, MAX_IMAGES)
        });
        wx.showToast({ title: '已保存', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 600);
      } else {
        feeding.addLog({
          id: genId('log'),
          babyId: baby.id,
          date,
          ...mealField,
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          emoji: recipe.emoji,
          reaction,
          note: note.trim(),
          images: images.slice(0, MAX_IMAGES)
        });
        wx.showToast({ title: '打卡成功', icon: 'success' });
        setTimeout(() => wx.switchTab({ url: '/pages/record/record' }), 600);
      }
    } catch (e) {
      console.error('save fail:', e);
      // 失败不跳转、不清空表单，已填内容保留在页面中可重试
      this.getNetworkType((offline) => {
        wx.showToast({
          title: offline ? '当前无网络，内容已保留，请联网后重试' : '保存失败，请重试',
          icon: 'none'
        });
      });
      this.setData({ saving: false });
    }
  }
});
