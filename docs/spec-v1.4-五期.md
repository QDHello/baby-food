# 蹦Food · 五期功能规格（面点 tab + 面食数据集）

> 本文档是**五期功能**的单一事实来源（source of truth），一期见 `spec.md`、二期见 `spec-v1.1-二期.md`、三期见 `spec-v1.2-三期.md`、四期见 `spec-v1.3-四期.md`（各期独立，不混装）。版本：v1.4（2026-12-11 立项）。
> 详细需求、决策项 D50~D65、13 条 GWT 验收用例以 `docs/蹦Food-需求文档-v1.4-五期（面食菜谱）.md` 为准；本文件只记范围、实现约定与进度追踪，不重复 PRD 正文。

---

## 0. 术语约定（开发前必读）

| 词 | 指代 |
| --- | --- |
| 「面点」 | 第 2 个 tab 的**界面文案**，即 `tabBar.list[1].text` |
| 「面食」 | **内容品类与数据集合**（面食菜谱 / 面食数据 / 面食 ⊂ 食谱） |
| 「面点 tab / 面点页」 | 页面本身，即 `pages/noodle/noodle` |
| 「其他面点」 | `NOODLE_TYPES` 的一个品类 chip（`key: 'other'`），与 tab 名无关，不要改 |

代码标识统一沿用 `noodle` 词根：`pages/noodle/noodle`、`data/noodles.js`、`data/noodle-legacy.js`、`images/tabbar/noodle*.png`。tab 文案改名**不触发**路径与常量改名。

**信息架构**：面食 ⊂ 食谱。面点 tab 是专题子集视图，「食谱大全」是全集视图，共用同一套食谱对象与 id。独立数据文件只是内容来源划分，不是两套体系。

---

## 1. 范围概述

| 模块 | 需求编号 | 优先级 | 说明 |
| --- | --- | --- | --- |
| tabBar 改造 | FR-50 | P0 | 第 2 项由「百科」改为「面点」 |
| 面点专题页 | FR-51 / FR-58 | P0 | 品类 / 搜索 / 列表 / 三态（不设月龄 chip） |
| 数据与内容 | FR-52 / FR-55 / FR-62 | P0 | 自建数据集 + 首批编撰（统一馒头优先）+ 存量归拢 |
| 聚合层 | FR-53 / FR-60 / FR-63 | P0 | `services/recipes.js` 统一供数，7 处消费点改造 |
| 百科迁移 | FR-54 | P0 | 降级普通页 + 首页月龄卡片入口（唯一）+ 首页跳转修复；「我的」页零改动 |
| 过敏提示 | FR-56 | P1 | 含小麦标识 + 提示条 + 只看无小麦 |
| 分享 | FR-57 | P1 | 面点页好友 / 朋友圈，统一封面 |
| 空态与常量 | FR-58 / FR-59 / FR-64 | P0 | 三态、`NOODLE_TYPES`、饼类 `core:true` |
| 食谱列表纳入 | FR-61 | P0 | 数据源改 `listAll()`，混排 |
| 全集入口 | FR-65 | P0 | 面点页「查看全部食谱 →」 |

**背景**：第 2 个 tab 当前是「食物百科」（`pages/wiki/wiki`，53 条食材百科）。本期把它改建为面点主场，以馒头·花卷 / 包子 / 饼类为三大首发核心品类（即 chip 顺序）。现有 139 道食谱里包子 0 道、馒头 1 道；饼类 9 道 + 馒头 1 道可归拢复用，馒头·花卷与包子仍高度依赖新编，编撰顺序统一馒头优先。

**硬约束**：阶段 1 纯本地版——不接云、不新增云函数、不新增 storage 键；`data/mock.js` 零改动（不删、不改字段、不打标签、不做全库关键词扫描）。

**本期不做**：首页 / 记录 / 我的三个 tab 改造（「我的」页也不新增百科入口）、面食专属打卡与统计、自定义面食食谱、营养结构化分析、食谱图片、云服务 / 登录改造 / 正式埋点、四期 FR-41 购物清单（顺延）。

---

## 2. 功能规格

### 2.1 tabBar 改造（FR-50 / D52）

- `app.json`：注册 `pages/noodle/noodle`；`tabBar.list[1]` → `{ pagePath: "pages/noodle/noodle", text: "面点", iconPath / selectedIconPath }`
- `pages/wiki/wiki` 保留在 `pages` 数组（转普通页），仅从 tabBar 移除
- 新增 `noodle.png` / `noodle-active.png`；旧 `wiki.png` / `wiki-active.png` 本期不删

**验收**：PRD 6.7 第 1 条（显示「面点」及新图标，其余 3 个 tab 顺序功能不变）。

### 2.2 数据层（FR-52 / FR-55 / FR-62 / FR-63）

| 文件 | 作用 |
| --- | --- |
| `data/noodles.js` | 新建面食数据集，导出 `NOODLE_RECIPES`；字段与 RECIPES 同构，额外 `category:'noodle'` 与 `noodleType`；id 用 `n-` 前缀；**无 cover 字段** |
| `data/noodle-legacy.js` | 显式 id 白名单 + 品类映射，导出 `NOODLE_LEGACY`；禁止运行时关键词 filter |
| `services/recipes.js` | 唯一数据出口：`findRecipe(id)` / `listAll()` / `listNoodles()` / `isNoodle(id)` |

**归拢白名单（10 道）**：馒头 1 道 `r24`；饼类 9 道 `r22 / r56 / r68 / r70 / r76 / r84 / r101 / r117 / r133`。**唯一判据＝`recipe.allergens` 含「小麦」**，不含小麦的一律不收：`r71` 豆腐鸡蛋饼（配料有面粉但 `allergens` 只标鸡蛋/大豆）、`r116` 山药蔬菜蒸肉饼、`r127` 牛肉洋葱土豆饼共 3 道剔除；另 10 道其它面点本期不收。判据只看 `allergens` 字段，不查配料、不按「肉饼/面粉基底」主观分类；`mock.js` 零改动，无需为 `r71` 补字段或做聚合层修正。逐条清单见 PRD 7.2。

归拢是**视图层归属**，不是数据迁移：白名单条目仍是原 `r*` id，老用户收藏 / 打卡 / 菜单记录零迁移；`listNoodles()` 里的 `r*` 是投影副本，不写回、不落库。

**首批内容**：统一馒头优先，编撰顺序与 chip 顺序一致（馒头·花卷 → 包子 → 饼类 → 其它），不单独把包子提前；包子现有库存 0 道，是紧随馒头之后的重点；数量配比见 PRD 11 章 Q1（估算 20~30 道）。涉及引入月龄的表述需先按权威喂养指南核实并注明来源，不写功效性或绝对化结论。

**馒头批次收拢（2026-12-15）**：以家长已做的 7 款馒头为基线收拢——苹果山药馒头、紫薯馒头、南瓜馒头、白面馒头、山药馒头、红薯馒头、红糖馒头，按此顺序排在 `NOODLE_RECIPES` 最前；同批次保留 2 道花卷（迷你葱香花卷、芝麻酱小花卷）覆盖「馒头·花卷」品类。原编撰的近似条目（迷你奶香馒头 / 南瓜小馒头 / 山药软馒头 / 紫薯双色馒头）按实际名称对齐，其余编造馒头（菠菜汁、胡萝卜奶香、全麦、红枣）移除，避免同名异物与重复；id 连续为 `n-mantou-01`~`09`，字段仍与 RECIPES 同构、`category:'noodle'`、`noodleType:'mantou'`、无 `cover`。新建总数 29 → 28 道，面点页合计 39 → 38 道。

**包子批次对齐（2026-12-15）**：家长已做的豆沙包（红豆沙馅）与编撰条目 `n-baozi-06 豆沙小包` 为同一款，按实际名称对齐为「豆沙包」，`desc` 补「红豆」字样便于搜索命中；配料本就是无糖红豆沙、月龄 12~24 月，其余字段与 id 不动，不新增重复条目，包子仍 8 道。

### 2.3 7 处消费点改造（FR-53 / FR-60 / FR-63）

| # | 位置 | 改造 |
| --- | --- | --- |
| 1 | `pages/recipe-detail/recipe-detail.js:16` | `findRecipe(id)` |
| 2 | `pages/recipe-list/recipe-list.js:122` | `listAll()` |
| 3 | `pages/favorites/favorites.js:52` | `findRecipe(f.id)` |
| 4 | `pages/index/index.js:114/124` | `listAll().filter/slice` |
| 5 | `services/menu.js:107/119` | `listAll()` / `findRecipe` |
| 6 | `pages/menu/menu.js:83` | `findRecipe(rid)` |
| 7 | `pages/record-add/record-add.js:27/58/62/101` | `listAll().concat(customRecipe.list())` |

遗漏任一处的后果：面食详情报「食谱不存在」、收藏页空白、菜单页菜名缺失、打卡编辑回填失败（逐项见 PRD 6.4）。`services/favorites.js` 只存 id、`pages/wiki/wiki.js` 只用 `INGREDIENTS`，两者无需改动。

**回归**：改造前后现有 139 道食谱的行为与结果完全一致，已有 `r*` 收藏全部仍可打开。

### 2.4 面点专题页（FR-51 / FR-58 / FR-56 / FR-59 / FR-64）

- 自上而下：固定头部（搜索框）→ 全集引导条（FR-65）→ 品类 chip → 小麦提示条 → 卡片列表 →「共 N 道面食 · 按品类顺序排列」
- 数据源 `listNoodles()`，不直接 require `data/mock.js`；归拢条目由聚合层补 `noodleType` / `category` 后再进 chip 过滤
- 品类按 `NOODLE_TYPES` 固定顺序：**全部 → 馒头·花卷 → 包子 → 饼类 → 饺子·馄饨 → 面条·面片 → 其他面点**，三个 `core:true` 排最前；内容编撰同序，统一馒头优先
- 搜索 300ms 防抖 + 字段投影；切 chip 取消未执行搜索；`onHide` 冲刷、`onUnload` 清定时器
- **不设月龄 chip 筛选项**，月龄仅作卡片信息标识；<6 月龄引导态保留
- 三态：无宝宝 / <6 月龄 / 筛选无结果；<6 月龄只做引导态，与 `canAddSolidFood` 同口径
- 小麦提示为**信息标识**，不强制隐藏、不替家长做喂养决策

**S2 骨架实现注记（2026-12-15）**：`pages/noodle/noodle.{js,json,wxml,wxss}` 已建，固定头部含搜索框、FR-65 引导条、品类 chip（排序说明独立行已移除，原「按品类顺序排列 · 馒头优先」并入列表结尾「共 N 道面食 · 按品类顺序排列」），`header-placeholder` 284rpx；品类 chip 由 `listNoodles()` 统计生成，空类目自动隐藏、顺序同 `NOODLE_TYPES`；搜索 300ms 防抖 + 字段投影（`hasWheat` / `noodleType` / `typeLabel` 已投影，含小麦标识与「只看无小麦」留 S4）；切 chip 取消未执行搜索并回顶，`onHide` 冲刷、`onUnload` 清定时器；三态为无宝宝 / <6 月龄（`canAddSolidFood` 同口径）/ 筛选无结果（一键清空）。`onShow` 只重跑 `apply()`，从食谱大全返回后筛选条件保持。

**月龄 chip 移除（2026-12-15）**：面点页取消月龄 tab 筛选项，移除 `STAGES` 引入、`stages` / `activeStage` / `stageScrollInto` 数据项、`onStage` 事件与 `apply()` 中按 `minMonths` 的阶段过滤，删除第二行 chip 与 `.chip-stage` 样式；排序说明独立行亦已移除、并入列表结尾，固定头部收至 284rpx，`header-placeholder` 284rpx；空态文案改「换个品类或关键词看看」，`clearFilter()` 只重置品类与关键词。食谱列表页自身的阶段筛选、`<6` 月龄引导态与卡片月龄标签均不变。

**视觉优化（2026-12-15）**：奶油纸感 × 克制的波普糖点——暖白 `#F7F8F4` 纸面 + 中性 hairline，主绿收敛到深绿实底 `#2E7D0C` 与激活 chip/跨页链；5 张浮卡合为 1 个白容器 + 2rpx 分隔线 + `hover-class`；emoji 按 `noodleType` 轮转 6 色糖霜底；双标签语义分流（琥珀=月龄 / 中性=品类）；激活 chip 加下划线满足非颜色区分；固定头部 284rpx。仅 `noodle.wxml` / `noodle.wxss` 与本 spec / PRD 的口径回写改动，JS / 全局样式 / 图片资源零改动。该范式于全局令牌层回填，品牌绿 #52C41A / #95DE64 降级为图标资产色，仅存于 tabBar selectedColor 与 8 张 *-active.png。

### 2.5 食谱列表纳入（FR-61 / D61）

- `pages/recipe-list/recipe-list.js` 数据源改 `listAll()`，面食与现有 139 道**混排**，沿用现有顺序与阶段筛选，不单独置顶
- 阶段 / 搜索 / 字段投影兼容 `noodleType`

### 2.6 面点页 → 食谱大全入口（FR-65 / D65）

`pages/recipe-list/recipe-list` 是**普通页**、不在 tabBar 内，项目现有 4 处入口全用 `wx.navigateTo`。因此本入口**必须 `navigateTo`，禁止 `switchTab`**（误用会静默失败）。

- 位置：固定头部与品类 chip 之间，单行引导条；左「面食是食谱的一部分」，右「查看全部食谱 →」
- 跳转：`wx.navigateTo({ url: '/pages/recipe-list/recipe-list' })`，不带参数、不预置筛选、不写死静态总数
- 返回：`navigateTo` 不销毁 tab 页，原品类 / 关键词与滚动位置保持
- 本期不做反向专属入口、不做 `?from=noodle` 埋点参数

### 2.7 百科迁移（FR-54）

- 百科**唯一入口**＝首页宝宝月龄卡片「📖 食物百科」按钮（`pages/index/index.wxml:16`，已存在，UI 不动）；`pages/mine/mine.*` **零改动**，不加入口
- `pages/index/index.js:234` `goWiki()`：`wx.switchTab` → `wx.navigateTo`（tab 移除后必改）
- `pages/wiki/wiki.js` 分享 path、`wiki.json` 标题、`INGREDIENTS` 数据均不动

### 2.8 分享（FR-57）

`onShareAppMessage` / `onShareTimeline`：标题「蹦Food·宝宝面食菜谱」，path `/pages/noodle/noodle`，封面统一 `SHARE_IMAGE`。食谱列表页分享标题不变。

---

## 3. 实施计划

| 阶段 | 内容 | 状态 |
| --- | --- | --- |
| S0 | 需求落入 `docs/` + 新建本 spec + 开 `feature/1.4.0`（基于已推送的 `feature/1.2.0`） | 已完成 2026-12-11 |
| S1 | `data/noodles.js` 编撰（统一馒头优先）+ `data/noodle-legacy.js` 10 条白名单 + `NOODLE_TYPES`（馒头首位） | 已完成 2026-12-15：新建 28 道（馒头·花卷 9 / 包子 8 / 饼类 6 / 饺子·馄饨 2 / 面条·面片 1 / 其他面点 2），面点页数据合计 38 道；同日按家长已做清单收拢馒头批次 |
| S2 | `services/recipes.js` 聚合层 + 7 处消费点 + 面点页骨架（含 FR-65 入口） | 已完成 2026-12-15：聚合层 4 个出口（`listAll` 167 / `listNoodles` 38）、7 处消费点全接、`pages/noodle` 四件套骨架（chip / 搜索 / 三态 / FR-65 `navigateTo`），并在 `app.json` 的 `pages` 注册；tabBar 改造与百科迁移留 S3 |
| S3 | tabBar 改造 + 图标 + 百科迁移 + 首页跳转修复 + 食谱列表纳入 + FR-65 联调 | 已完成 2026-12-15：`tabBar[1]` 改「面点」并新增 `noodle.png` / `noodle-active.png`（243×243 RGBA，纯色剪影 + 负形褶皱，配色对齐现有）；首页 `goWiki` 改 `navigateTo`，百科分享 path / 标题 / 「我的」页均不动；食谱列表 `listAll()` 混排与 FR-65 `navigateTo` 静态联调 0 错误 |
| S4 | 过敏提示 + 分享 + 7 处回归 + 一致性用例 + 真机验收 + 本 spec 同步 | 待开发 |

---

## 4. 验收与待确认

- **13 条 GWT 验收用例**：PRD 6.7，可直接当测试步骤勾选；本 spec 每次实现后回填对应状态
- **待确认（PRD 11 章，均有默认假设，不阻塞开工）**：Q1 首批数量配比（统一馒头优先）、Q2 归拢后「只看无小麦」是否恒空及控件保留、Q3 数据层是否合并进 `mock.js`
- **风险登记册**：PRD 9.3（RK-01 存量薄弱从零建设为 16 高，饼类/馒头可复用缓冲较足；RK-02 7 处改造遗漏；RK-03 百科 `switchTab` 失效）
