# 蹦Food · 五期需求文档（面食菜谱 / 第二个 tabBar 改造）

| 项 | 内容 |
| --- | --- |
| 产品名称 | **蹦Food** |
| 文档版本 | v1.4-五期 |
| 日期 | 2026-12-11 |
| 状态 | 需求定稿，待开发 |
| 开发基座 | `feature/1.4.0`（基于已推送的 `feature/1.2.0`）；对应 `docs/spec/spec-v1.4-五期.md` |
| 阶段口径 | **阶段 1 纯本地版**：不接云、不新增云函数、不新增 storage 键 |
| 关联文档 | `docs/spec/spec.md` 及各期 spec；`docs/spec/spec-v1.3-四期.md`（FR-41 购物清单未开发）；《蹦Food-需求文档-v1.2-三期（一周菜单）.md》 |
| 数据口径 | 文中现状数据均为 2026-12-10 对项目代码的实测核查；内容数量规划为建议值，标注「估算」 |

---

> **术语约定**：第 2 个 tab 的界面文案为「**面点**」；文中「面点 tab / 面点页」指该页面本身，「面食」指内容品类与数据集合（面食菜谱 / 面食数据 / 面食 ⊂ 食谱）。品类 chip 的名称与顺序以 `NOODLE_TYPES` 为准，与 tab 名无关。

## 1. 背景与目标

### 1.1 产品定位

**面食是食谱体系的一部分**。面点 tab 是食谱全集的**专题子集视图**，「食谱大全」是**全集视图**，两者共用同一套食谱对象、id 与能力（详情 / 收藏 / 一周菜单 / 打卡）。「面食为主营赛道」指内容建设与运营重心，不改变这个从属关系。

内容上以 **馒头 / 包子 / 饼类** 为三大核心品类，该顺序同时是**品类 chip 顺序与内容编撰优先级**（统一馒头优先），饺子·馄饨作补充。2026-12-18 品类收敛见 7.3 注记。本期只把第 2 个 tab 建成面食主场，首页 / 记录 / 我的三个 tab 的名称与结构不动。

### 1.2 本期目标

1. 第 2 个 tab 由「百科」改为「面点」，新建面点专题页。
2. 面食与现有食谱体系完全打通：能进详情、出现在食谱列表、可收藏、可排进一周菜单、可打卡、可进首页推荐。
3. 面点 tab 内提供通往「食谱大全」的入口，让用户能从子集回到全集。
4. 原「食物百科」保留功能、降级为普通页，不丢 53 条数据与已有分享链接；入口只保留首页宝宝月龄卡片里的「📖 食物百科」按钮，「我的」页不加入口。

### 1.3 现状核查（2026-12-10 实测）

| 项 | 现状 |
| --- | --- |
| tabBar | 4 项：`首页` → `百科` → `记录` → `我的`；第 2 项指向 `pages/wiki/wiki` |
| 百科页 | `INGREDIENTS` 53 条食材百科，按月龄排序 + 搜索 + 弹窗详情；有独立分享文案 |
| 百科入口 | ① tabBar 第 2 项 ② 首页宝宝月龄卡片「📖 食物百科」按钮（`index.wxml:16` → `index.js:234`，走 `wx.switchTab`）③ 百科页分享 path；「我的」页无入口 |
| 食谱库 | `data/mock.js` 导出 `RECIPES` 139 道 + `INGREDIENTS` 53 条；已移除封面图，统一 emoji |
| 面食存量 | 用户点名的三类共 **13 道：包子 0 / 馒头 1 / 饼类 12**；连同 tags 与标题命中，全库候选 23 道；**归拢白名单 10 道**（馒头 1 + 饼类 9，仅收 `allergens` 含小麦者，剔除 3 道不含小麦的饼，见 7.2） |
| 食谱大全页 | `pages/recipe-list/recipe-list`，标题「食谱大全」，**普通页、不在 tabBar 内**；现有 4 处入口全部用 `wx.navigateTo` |
| RECIPES 消费点 | **7 处** JS 文件直接 require：`pages/favorites`、`pages/index`、`pages/menu`、`pages/recipe-detail`、`pages/recipe-list`、`pages/record-add`、`services/menu` |
| 既有常量 | `STAGES`、`ALLERGENS`、`expandAllergens`、`ALLERGEN_EXPANSION`、`SHARE_IMAGE` |
| 遗留 | 四期 FR-41 购物清单未开发，本期顺延 |

### 1.4 关键约束

- **存量薄弱，按馒头优先补**：现有包子 0 道、馒头 1 道；归拢白名单 10 道（饼类 9 + 馒头 1）可撑起饼类与馒头，馒头与包子仍高度依赖新编，编撰顺序统一为馒头 → 包子 → 饼类。
- **7 处消费点必须全改**：遗漏任一处会出现「收藏页空白」「菜单页菜名缺失」「打卡编辑回填失败」「食谱不存在」。
- **两处跳转必须用 `navigateTo`**：百科移出 tabBar 后首页 `goWiki()` 的 `switchTab` 会失效；食谱大全是普通页，面点 tab 内入口误用 `switchTab` 会静默失败。
- **同一条目双入口**：归拢条目既在面点 tab 又在食谱列表出现，需保证 id 唯一、收藏状态一致、不重复计数。
- **健康类表述边界**：面食含小麦（8 大过敏原之一），面向婴幼儿，文案不得写医疗功效或绝对化月龄结论。

---

## 2. 信息架构与数据流

### 2.1 导航结构

```
tabBar 1 首页 ──┬── 食谱大全（普通页, navigateTo）
               └── 食物百科（普通页, navigateTo，入口＝首页宝宝月龄卡片）
tabBar 2 面点 ────── 食谱大全（单向入口 FR-65）
tabBar 3 记录 / tabBar 4 我的：本期不新增任何入口
```

- 面点 tab 头部提供「查看全部食谱 →」单向入口，跳 `pages/recipe-list/recipe-list`，不带参数。
- 食谱大全不做反向「回面点」专属入口（tabBar 已可直达面点 tab）。
- 百科降级后**唯一入口**为首页宝宝月龄卡片内的「📖 食物百科」按钮（`index.wxml:16`，已存在，UI 不动）；「我的」页不加入口；首页 `goWiki()` 改 `navigateTo`。

### 2.2 数据流（唯一数据出口）

```
data/noodles.js        (新建面食 27 道 + 普通食谱 1 道, n- 前缀)
data/mock.js           (现有 139 道, 保持原样)
data/noodle-legacy.js  (归拢 id 白名单 10 条)
        │
        ▼
services/recipes.js    ← 唯一数据出口
  ├─ findRecipe(id)   → 详情页 / 收藏页 / 菜单页 / 打卡编辑
  ├─ listAll()        → 食谱大全 / 首页推荐池 / 一周菜单菜池
  └─ listNoodles()    → 面点 tab（新建 + 归拢存量, 补 noodleType）
        │
        ▼
   按 id 收藏 · 打卡 · 排菜单（storage 只存 id）
```

`listAll()` 是全集出口，`listNoodles()` 是它的子集视图，共用同一套食谱对象。数据文件独立（`noodles.js`）是**内容来源**的划分，不是产品归属上的两套体系。

2026-12-18 品类收敛后，`data/noodles.js` 另导出 `PLAIN_RECIPES`（1 道普通食谱，原「面条·面片」品类降级）：只并入 `listAll()`，不进 `listNoodles()`；`isNoodle(id)` 改以面点视图的 id 集合为判据，不再用 `n-` 前缀推断。

### 2.3 演进路径

| 版本 | 内容 | 触发条件 |
| --- | --- | --- |
| 本期（v1.4 五期） | 第 2 tab 改「面点」+ 自建数据集 + 存量归拢 + 7 处聚合层 + 全集入口 | 已立项 |
| 后续 v1.5 | 首页推荐向面食倾斜、一周菜单支持「面食周」、其它 tab 文案评估 | 面食菜谱 ≥30 道（估算阈值）且真机稳定 |
| 阶段 2 上云 | 面食数据上云、内容可运营、面食打卡与统计、正式埋点 | 云开发环境与集合设计就绪 |

---

## 3. 决策项

| 编号 | 决策项 | 结论 |
| --- | --- | --- |
| D50 | 面食数据来源 | 新建 `data/noodles.js` 承载自建内容 + 显式清单归拢现有条目；禁止全库宽口径自动统计 |
| D51 | 原「食物百科」 | 保留功能，降级为普通页；唯一入口＝首页宝宝月龄卡片「📖 食物百科」按钮；「我的」页不加 |
| D52 | tab 名称与图标 | 名称「面点」；新增 `noodle.png` / `noodle-active.png` |
| D53 | 内容组织 | 品类 chip 顺序固定为 **馒头 → 包子 → 饼类 → 饺子·馄饨**（前三者 `core:true`）+ 搜索；**不设月龄 chip 筛选项**，月龄仅作卡片信息标识；**内容编撰优先级与 chip 同序，统一馒头优先** |
| D54 | 小麦过敏 | 「含小麦」标识 + 提示条 +「只看无小麦」，不强制隐藏，共用 `expandAllergens` |
| D55 | 低月龄空白 | 只做引导态，不写月龄医学结论 |
| D56 | 联动范围 | 详情 / 食谱列表 / 收藏 / 一周菜单 / 打卡 / 推荐全部打通 |
| D57 | 封面图 | 不重新引入图片，全部 emoji；分享用统一 `SHARE_IMAGE` |
| D58 | 主营赛道 | 面食；馒头 / 包子 / 饼类为三大核心品类（chip 顺序同 D53）；本期只改第 2 tab；仅为运营重心，不改变「面食 ⊂ 食谱」 |
| D59 | 现有食谱库 | 保持现状：不删除、不改字段、不打面食标签 |
| D60 | 归拢机制 | 独立显式 id 清单白名单 `data/noodle-legacy.js`，运行时不改 `RECIPES` 任何条目；**归拢门槛＝`allergens` 含「小麦」**，不含小麦的一律不收；白名单 10 道：馒头 `r24` + 饼类 9 道（见 7.2） |
| D61 | 食谱列表页 | 纳入面食：数据源改 `listAll()`，与现有 139 道同列表混排展示 |
| D62 | 饼类品类 | 核心 `core:true`；chip 位列第三（馒头第一、包子第二）；存量饼类只归拢 `allergens` 含小麦的 9 道，不含小麦的 3 道一律不收 |
| D63 | 耦合点范围 | 7 处全部接入聚合层（含收藏页 / 菜单页 / 打卡页） |
| D64 | 信息架构定位 | 面食 ⊂ 食谱：面点 tab 为专题子集视图、食谱大全为全集视图 |
| D65 | 全集入口 | 面点页内「查看全部食谱 →」，`wx.navigateTo` 至食谱大全；不带参数；本期不做反向专属入口 |

---

## 4. 用户故事与场景

| 编号 | 用户故事 | 验收标准（Given / When / Then） |
| --- | --- | --- |
| US-01 | 作为家长，我想打开第 2 个 tab 就看到面食菜谱 | Given 已安装新版；When 点击第 2 个 tab；Then 标题显示「面点」、进入面点页、列表由「新建面食 + 归拢清单内条目」组成，不含清单外的 `r*` 与全部 `custom_` |
| US-02 | 作为家长，我想优先找馒头、包子和饼 | Given 面点页已加载；When 依次点「馒头」/「包子」/「饼类」chip；Then 只显示对应品类，且 chip 顺序为 全部 → 馒头 → 包子 → 饼类 → 饺子·馄饨 |
| US-03 | 作为家长，我想收藏面食并在收藏页看到 | Given 聚合层已落地；When 在面食详情点收藏并返回收藏页；Then 正常显示标题与 emoji，取消后同步消失 |
| US-04 | 作为小麦过敏宝宝的家长，我想知道哪些面食含小麦 | Given 宝宝档案勾选小麦；When 进入面点页；Then 顶部中性提示条、含小麦卡片带标识、「只看无小麦」可筛选且不强拦截 |
| US-05 | 作为老用户，我想继续用食物百科 | Given 百科已移出 tabBar；When 点首页宝宝月龄卡片里的「📖 食物百科」按钮或百科分享链接；Then 正常打开，无 `switchTab` 报错；「我的」页无该入口 |
| US-06 | 作为家长，我想在食谱列表里也能刷到面食 | Given 聚合层已落地；When 打开食谱列表页并滚动/搜索；Then 面食条目与现有 139 道同列表混排展示，点进可打开详情 |
| US-07 | 作为老用户，我不想因为转型丢掉已有收藏 | Given 改版前收藏过 `r24 奶香小馒头`；When 升级后打开收藏页 / 面点页；Then 仍可正常打开，且在面点页归到「馒头」品类 |
| US-08 | 作为家长，我想从面点 tab 直接去逛全部食谱 | Given 面点页已加载；When 点「查看全部食谱 →」；Then 打开标题为「食谱大全」的全量列表（面食与现有 139 道同列展示），点任一卡片可进详情；When 从食谱大全返回，Then 面点页保持原品类 / 关键词筛选条件 |

**场景层次**：主流程 = 进 tab → 选品类 → 看列表 → 进详情；分支 = 搜索/过敏筛选、从食谱列表进入、从面点页跳食谱大全、收藏、打卡、排菜单；异常 = 无宝宝、<6 月龄、筛选无结果、7 处链路任一处 id 查不到（回归重点）。

---

## 5. 功能需求清单

| 编号 | 模块 | 功能 | MoSCoW | 优先级 | 验收 |
| --- | --- | --- | --- | --- | --- |
| FR-50 | tabBar | 第 2 项改为「面点 / pages/noodle/noodle」，含文案与图标 | Must | P0 | 6.1 / US-01 |
| FR-51 | 面点页 | 品类 chip（馒头 → 包子 → 饼类 依次优先）+ 搜索 + 卡片列表 + 三态；**不设月龄 chip 筛选项** | Must | P0 | 6.2 |
| FR-52 | 数据 | 新建 `data/noodles.js`；现有 RECIPES 不做运行时关键词统计 | Must | P0 | 7.1 |
| FR-53 | 联动 | 7 处 `RECIPES` 消费点统一接入聚合层 | Must | P0 | 6.4 |
| FR-54 | 百科迁移 | 百科降级普通页；保留首页月龄卡片入口（唯一）；「我的」页零改动；首页 `goWiki` 改 `navigateTo` | Must | P0 | 6.5 / US-05 |
| FR-55 | 内容 | 首批面食菜谱编撰（统一馒头优先：馒头 → 包子 → 饼类 → 饺子·馄饨，与 chip 同序；数量见 11 章） | Must | P0 | 7.1 |
| FR-56 | 过敏提示 | 「含小麦」标识 + 提示条 +「只看无小麦」 | Should | P1 | 6.6 / US-04 |
| FR-57 | 分享 | 面点页转发好友 / 朋友圈，统一封面 | Should | P1 | 6.7 |
| FR-58 | 空态 | 无宝宝 / <6 月龄 / 筛选无结果三态 | Must | P0 | 6.2 |
| FR-59 | 常量 | 新增 `NOODLE_TYPES`，顺序 馒头 → 包子 → 饼类 且三者 `core:true` | Must | P0 | 7.3 |
| FR-60 | 回归 | 现有食谱库、首页推荐、食谱列表、收藏、一周菜单、打卡编辑回归 | Must | P0 | 6.4 |
| FR-61 | 食谱列表页 | 数据源改 `listAll()`，面食与现有食谱同列表混排；阶段/搜索/字段投影兼容 `noodleType` | Must | P0 | 6.4 / US-06 |
| FR-62 | 归拢 | 新建 `data/noodle-legacy.js` 显式 id 白名单 + 品类映射；`listNoodles()` 合并输出 | Must | P0 | 6.3 / 7.2 / US-07 |
| FR-63 | 聚合层 | `services/recipes.js` 提供 `findRecipe` / `listAll` / `listNoodles` / `isNoodle`，覆盖 7 处消费点 | Must | P0 | 6.4 |
| FR-64 | 品类 | chip 顺序 馒头 → 包子 → 饼类；存量饼类仅 9 道含小麦的正确归入饼类，3 道不含小麦的不收 | Must | P0 | 7.2 / 7.3 / US-02 |
| FR-65 | 导航入口 | 面点页提供「查看全部食谱 →」入口，`wx.navigateTo` 至食谱大全；不带参数；返回保持面点页筛选态 | Must | P0 | 6.8 / US-08 |

---

## 6. 详细需求

### 6.1 FR-50 tabBar 改造

- `app.json`：注册 `pages/noodle/noodle`；`tabBar.list[1]` → `{ pagePath: "pages/noodle/noodle", text: "面点", iconPath / selectedIconPath }`
- `pages/wiki/wiki` 保留在 `pages` 数组（转普通页），仅从 tabBar 移除
- 新增 `noodle.png` / `noodle-active.png` 两张图标，风格对齐现有 tabbar；旧 `wiki.png` / `wiki-active.png` 本期不删

### 6.2 FR-51 / FR-58 面点专题页

自上而下：固定头部（搜索框 `placeholder="搜面食名称/食材"`）→ **全集引导条（FR-65）** → 品类 chip 横排（全部 / **馒头** / **包子** / **饼类** / 饺子·馄饨）→ 小麦提示条（条件展示）→ 卡片列表（emoji + 标题 + desc + 月龄标 + 品类名 + 含小麦标 + 收藏角标）→「共 N 道面食 · 按品类顺序排列」。

- 数据源：`services/recipes.js` 的 **`listNoodles()`**（= 新建面食 + 归拢清单内条目），不直接 require `data/mock.js`
- 归拢条目由聚合层补 `noodleType` / `category:'noodle'` 投影后再进 chip 过滤，保证品类筛选对 `r*` 与 `n-*` 一视同仁
- 品类 chip 排序按 `NOODLE_TYPES` 固定顺序：**全部 → 馒头 → 包子 → 饼类 → 饺子·馄饨**，三个 `core:true` 排最前（D53 / FR-64）；**内容编撰同序，统一馒头优先**
- 搜索 300ms 防抖 + 字段投影（`steps`/`tips`/`ingredients` 不进 setData）；切 chip 取消未执行搜索；`onHide` 冲刷、`onUnload` 清定时器
- 切换 chip 立即生效并回顶；品类与搜索可叠加；空类目自动隐藏；**面点页不设月龄 chip 筛选项**（D53），月龄只作卡片上的信息标识，<6 月龄引导态仍保留
- 食谱列表页的面食与现有食谱**混排**，沿用现有列表顺序与阶段筛选，不单独置顶
- 三态：无宝宝 → 引导创建档案；<6 月龄 → 与 `canAddSolidFood` 同口径提示（只做引导态，不写月龄医学结论）；筛选无结果 →「换个品类或关键词看看」+ 一键清空
- 不设排序说明独立行（原「按品类顺序排列 · 馒头优先」并入列表结尾文案）；固定头部实高 284rpx，`.header-placeholder` 与其成对同步

### 6.3 FR-52 / FR-55 / FR-62 数据集与归拢

**归拢规则**：现有 139 道食谱不删、不改、不打标签。面食集合**不做全库关键词自动扫描**，只允许一份人工确认的**显式 id 白名单**；归拢是视图层归属，不是数据迁移，白名单条目仍是原来的 `r*` id，用户已有收藏 / 打卡 / 菜单记录不受影响。

- 新文件 `miniprogram/data/noodles.js`，导出 `NOODLE_RECIPES`（面点专题，额外带 `category:'noodle'` 与 `noodleType`）与 `PLAIN_RECIPES`（普通食谱，字段与 RECIPES 完全同构）；均无 `cover` 字段
- id 统一 `n-` 前缀（如 `n-baozi-01`），与现有 `r*` / `custom_` 不冲突
- 新文件 `miniprogram/data/noodle-legacy.js`，导出 `NOODLE_LEGACY`：显式 id 白名单 + 品类映射，禁止运行时关键词 filter。**白名单共 10 条**：`r24`(mantou) + 饼类 9 道（`r22 / r56 / r68 / r70 / r76 / r84 / r101 / r117 / r133`，均 `bing`）；**门槛＝`allergens` 含「小麦」，不含小麦的一律不收**，据此剔除 `r71 / r116 / r127` 3 道（详见 7.2）
- 首批内容**统一馒头优先**：编撰顺序与 chip 顺序一致（馒头 → 包子 → 饼类 → 饺子·馄饨），不单独把包子提前；包子现有库存 0 道，是紧随馒头之后的重点；每道含 `minMonths`/`maxMonths`/`allergens`/`ingredients`/`steps`/`tips`/`nutrition`/`tags`/`desc`，**无 cover 字段**
- 「饼类」作为品类是核心品类，新建内容不受存量收拢范围限制
- 文案约束：不写功效性、绝对化或医疗建议；涉及引入月龄的结论需先按权威喂养指南核实并注明来源

### 6.4 FR-53 / FR-60 / FR-61 / FR-63 聚合层与 7 处链路改造（核心）

新增 `services/recipes.js`：

```js
const { RECIPES } = require('../data/mock');
const { NOODLE_RECIPES } = require('../data/noodles');
const { NOODLE_LEGACY } = require('../data/noodle-legacy');

const ALL = RECIPES.concat(NOODLE_RECIPES);
const LEGACY_MAP = Object.fromEntries(NOODLE_LEGACY.map((x) => [x.id, x.noodleType]));
const LEGACY_NOODLES = RECIPES
  .filter((r) => LEGACY_MAP[r.id])
  .map((r) => ({ ...r, category: 'noodle', noodleType: LEGACY_MAP[r.id] }));

function findRecipe(id) { return ALL.find((r) => r.id === id) || null; }
function listAll() { return ALL; }
function listNoodles() { return NOODLE_RECIPES.concat(LEGACY_NOODLES); }
function isNoodle(id) { return id.startsWith('n-') || !!LEGACY_MAP[id]; }
module.exports = { findRecipe, listAll, listNoodles, isNoodle };
```

**7 处消费点逐项改造清单**（2026-12-10 全量 grep 实测）：

| # | 位置 | 现状 | 改造后 | 不改的后果 |
| --- | --- | --- | --- | --- |
| 1 | `pages/recipe-detail/recipe-detail.js:16` | `RECIPES.find(r => r.id === options.id)` | `findRecipe(id)` | 面食详情报「食谱不存在」 |
| 2 | `pages/recipe-list/recipe-list.js:122` | `let list = RECIPES` | `listAll()` | 食谱列表看不到面食 |
| 3 | `pages/favorites/favorites.js:52` | `.map(f => RECIPES.find(...))` | `findRecipe(f.id)` | 收藏页面食显示空白 |
| 4 | `pages/index/index.js:114/124` | `RECIPES.filter/slice` 推荐池 | `listAll().filter/slice` | 首页推荐不出现面食 |
| 5 | `services/menu.js:107/119` | `RECIPES.filter` 菜池 + `RECIPES.find` 反查 | `listAll()` / `findRecipe` | 面食排不进一周菜单 |
| 6 | `pages/menu/menu.js:83` | `RECIPES.find(rid)` | `findRecipe(rid)` | 菜单页面食名缺失 |
| 7 | `pages/record-add/record-add.js:27/58/62/101` | `RECIPES` 作选谱池 / 编辑回填 | `listAll().concat(customRecipe.list())` | 打卡选不到面食、编辑回填失败 |

- `services/favorites.js`（服务层）只存 id、不查食谱对象 → 无需改动
- `custom_` 自定义食谱仍由 `record-add` 自行拼接，不进聚合层
- `pages/wiki/wiki.js` 只用 `INGREDIENTS` → 无需改动
- 归拢条目仍在 `RECIPES` 内，`ALL` 不会重复；`listNoodles()` 里的 `r*` 是**投影副本**，只用于面点页展示，不写回、不落库
- **回归验收**：改造前后，现有 139 道食谱的详情 / 列表 / 收藏 / 菜单 / 打卡行为与结果完全一致；已有收藏的 `r*` id 全部仍可打开

### 6.5 FR-54 百科迁移

- 百科入口**只有两处**：① 首页宝宝月龄卡片 `hero-actions` 内的「📖 食物百科」按钮（`pages/index/index.wxml:16`，**已存在，本期不动 UI**）② 百科页自身分享 path
- `pages/mine/mine.{js,wxml}` **本期零改动**：菜单区不新增「食物百科」行，也不改「我的」页任何结构
- `pages/index/index.js:234` `goWiki()`：`wx.switchTab` → `wx.navigateTo`（tab 移除后必改，否则静默失败）
- `pages/wiki/wiki.js` 分享 path 不变；`wiki.json` 标题不变；`INGREDIENTS` 数据与百科页代码保留

### 6.6 FR-56 小麦过敏提示（P1）

- 判定：`recipe.allergens` 含「小麦」，`expandAllergens(baby.allergens)` 后命中则展示提示条
- 「只看无小麦」为纯前端筛选；列表小标为信息标识，**不强制隐藏**（不替家长做喂养决策）
- 归拢条目沿用原有 `allergens` 字段；本期归拢门槛已统一为「`allergens` 含小麦」，白名单 10 道全部为 Y，不存在漏标或误标，无需覆盖字段或聚合层修正
- ⚠️ 边界：归拢条目全部含小麦，若新编 `data/noodles.js` 也不含「无小麦」条目，「只看无小麦」筛选会恒为空；该控件本期保留，空结果走 6.2 的筛选无结果引导态，见 11 章 Q2
- 文案保持中性，不写医学建议

### 6.7 FR-57 分享与验收清单

- `onShareAppMessage` / `onShareTimeline`：标题「蹦Food·宝宝面食菜谱」，path `/pages/noodle/noodle`，封面统一 `SHARE_IMAGE`
- 食谱列表页分享标题不变（`蹦Food·宝宝辅食食谱库`），无需改造

**验收标准（GWT，可被测试用例直接引用）**

- [ ] Given 新版已安装，When 点击第 2 个 tab，Then 显示「面点」及新图标、进入面点页，其余 3 个 tab 顺序功能不变；品类 chip 顺序为 全部 → 馒头 → 包子 → 饼类 → 饺子·馄饨
- [ ] Given 面点页已加载，When 遍历列表，Then 仅含 `n-*` 与白名单 10 道 `r*`，不含 3 道无小麦饼 `r71` / `r116` / `r127`、不含白名单外 `r*`、不含任何 `custom_`；且所有 `r*` 归拢条目的 `allergens` 均含「小麦」
- [ ] Given 品类/搜索两者叠加，When 连续输入 5 个字符，Then 仅触发 1 次筛选；切 chip 立即生效并回顶
- [ ] Given 聚合层已落地，When 点面食卡片，Then 正常打开详情、可收藏、可排进一周菜单、可打卡
- [ ] Given 聚合层已落地，When 打开**食谱列表页**，Then 面食与现有食谱同列表混排展示，点进可打开详情（US-06）
- [ ] Given 改版前收藏过 `r24`，When 升级后打开收藏页 / 面点页，Then 正常显示且在面点页归到「馒头」（US-07）
- [ ] Given 聚合层已落地，When 打开任一现有 `r*` 食谱，Then 详情/列表/收藏/菜单/打卡行为与改造前一致（7 处回归）
- [ ] Given 宝宝档案勾选小麦，When 进入面点页，Then 提示条与「只看无小麦」生效；未勾选时不展示
- [ ] Given 百科已移出 tabBar，When 点首页月龄卡片「📖 食物百科」按钮 / 百科分享链接，Then 均正常打开，无 `switchTab` 报错；「我的」页无百科入口
- [ ] Given 无宝宝 / <6 月龄 / 筛选无结果，When 进入面点页，Then 分别展示对应引导态且不报错
- [ ] Given 任一卡片，When 查看渲染，Then 为 emoji 封面、无 `cover` 字段、无图片请求
- [ ] Given 面点页已加载，When 点「查看全部食谱 →」，Then 以 `navigateTo` 打开「食谱大全」全量列表，返回至面点页时筛选条件保持（FR-65 / US-08）
- [ ] Given 品类 chip 有激活项，When 以灰度/去色方式查看，Then 激活项仍可通过下划线与加粗辨识

### 6.8 FR-65 面点页 → 食谱大全入口

`pages/recipe-list/recipe-list` 是**普通页**（`navigationBarTitleText: "食谱大全"`），不在 tabBar 内；项目现有 4 处入口（首页 `goRecipeList` / 收藏页空态 / 菜单页 / 分享 path）均用 `wx.navigateTo`。因此面点 tab 内入口必须用 `navigateTo`，**禁止 `switchTab`**。

| 项 | 设计 |
| --- | --- |
| 位置（默认） | 固定头部与品类 chip 之间，一条单行引导条：左文「面食是食谱的一部分」，右链「查看全部食谱 →」；不挤压搜索框、不随列表滚动消失 |
| 备选位置 | 列表底部「共 N 道面食」下方；二选一即可，不同时放 |
| 跳转 | `wx.navigateTo({ url: '/pages/recipe-list/recipe-list' })`；不带参数（默认进全集，不预置面食筛选） |
| 返回 | 左上角返回触发面点页 `onShow`；`navigateTo` 不销毁 tab 页，原品类 / 关键词与滚动位置保持，不重置 |
| 文案约束 | 不写死「139 道」等静态总数（会随新编内容变化）；不写诱导分享或绝对化用语 |
| 本期不做 | 食谱大全页反向「回面点」专属入口；带 `?from=noodle` 等埋点参数（阶段 1 无埋点，见 9.4） |

**验收（GWT）**：Given 面点页已加载，When 点「查看全部食谱 →」，Then 以 `navigateTo` 打开标题为「食谱大全」的全量列表（面食与现有食谱同列）；Given 从食谱大全返回，When 回到面点页，Then 原筛选条件仍在、无重复刷新报错。

---

## 7. 数据结构

### 7.1 新建数据集（结构示例，内容为占位）

```js
// miniprogram/data/noodles.js
module.exports = {
  NOODLE_RECIPES: [
    {
      id: 'n-baozi-01',
      title: '（待编撰）',
      emoji: '🥟',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 10,
      maxMonths: 24,
      difficulty: 'easy',
      allergens: ['小麦'],
      ingredients: [], steps: [], tips: [],
      nutrition: '', tags: [], desc: ''
      // 无 cover 字段
    }
  ]
};
```

### 7.2 归拢清单 `data/noodle-legacy.js`

```js
// 人工确认的白名单，逐条列出，禁止用正则/关键词在运行时扫描全库
// 唯一判据：recipe.allergens 含「小麦」；不含小麦的一律不收
// 只看 allergens 字段，不查配料、不看标题、不按「肉饼/面粉基底」主观分类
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
```

**归拢白名单（10 道，`allergens` 全部含「小麦」）**

| id | 标题 | 归类 | 月龄 | 含小麦 |
| --- | --- | --- | --- | --- |
| `r24` | 奶香小馒头 | `mantou` | 10-12月 | Y |
| `r22` | 菠菜鸡蛋软饼 | `bing` | 10-12月 | Y |
| `r56` | 香蕉松饼 | `bing` | 8-10月 | Y |
| `r68` | 鸡蛋饼 | `bing` | 10-12月 | Y |
| `r70` | 山药小饼 | `bing` | 10-12月 | Y |
| `r76` | 红薯燕麦饼 | `bing` | 10-12月 | Y |
| `r84` | 鸡肉蔬菜饼 | `bing` | 12-24月 | Y |
| `r101` | 鸡蛋灌饼 | `bing` | 24-36月 | Y |
| `r117` | 三文鱼西兰花小饼 | `bing` | 9-11月 | Y |
| `r133` | 蔬菜鸡蛋软饼 | `bing` | 12-24月 | Y |

**不收拢清单（13 道，2026-12-11 复核）**

| 组别 | 数量 | id 与标题 | 排除原因 |
| --- | --- | --- | --- |
| 不含小麦的饼 | 3 | `r71` 豆腐鸡蛋饼、`r116` 山药蔬菜蒸肉饼、`r127` 牛肉洋葱土豆饼 | `allergens` 未含「小麦」，按统一门槛不收。其中 `r116` / `r127` 为肉薯主料、无面粉；`r71` 配料含「面粉 20g」但源数据只标鸡蛋/大豆 —— 本期不为单条补字段或做聚合层修正，直接剔除 |
| 其它面点 | 10 | `r10` 三色鸡肉小馄饨、`r23` 番茄蛋花面片汤、`r25` 番茄牛肉意面、`r29` 鸡肉蔬菜饺子、`r118` 香菇鸡肉小馄饨、`r123` 迷你饺子、`r115` 鲜虾蔬菜面、`r126` 番茄鸡肉面、`r131` 虾仁西兰花软面、`r135` 番茄猪肝软面 | 在指定品类之外，本期不收 |
| 包子 | 0 | — | 现有库存为 0，完全依赖新编 |

**统计**：全库候选 23 道 = 白名单 10 道 + 不收拢 13 道。指定三类共 13 道（包子 0 / 馒头 1 / 饼类 12），饼类收 9 道、不收 3 道。

> **归拢判据（唯一）**：`recipe.allergens` 是否含「小麦」。
> - `r84` 鸡肉蔬菜饼、`r117` 三文鱼西兰花小饼虽带肉/鱼，但 `allergens` 含小麦 → **收**；不再按「是否肉饼」讨论，原 Q2 争议关闭。
> - `r71` 豆腐鸡蛋饼配料含面粉 20g，但 `allergens` 只标鸡蛋/大豆 → **不收**。`mock.js` 保持零改动；如以后要收，须先在源数据补标小麦。
> - 该判据本期只对**存量归拢白名单**生效；新编 `data/noodles.js` 不受此限，见 11 章 Q2。

### 7.3 `NOODLE_TYPES`（`utils/constants.js`）

```js
const NOODLE_TYPES = [
  { key: 'mantou',  label: '馒头',      core: true  },
  { key: 'baozi',   label: '包子',      core: true  },
  { key: 'bing',    label: '饼类',      core: true  },
  { key: 'jiaozi',  label: '饺子·馄饨', core: false }
];
```

> 品类 key 与条目上的 `category:'noodle'` 作用域不同，二者不冲突；空类目由面点页自动隐藏。
>
> **品类收敛（2026-12-18）**：`NOODLE_TYPES` 由 6 类收为 4 类——馒头 chip 文案由「馒头·花卷」抹平为「馒头」；2 道花卷（迷你葱香花卷、芝麻酱小花卷）改归 `baozi`；大米发糕、玉米面小窝头由 `other` 改归 `mantou`；「面条·面片」不设 chip，`n-noodle-01 番茄鸡蛋碎面` 降为 `PLAIN_RECIPES` 普通食谱（仍在食谱大全，不进面点页）；`other` 清空后一并移除。`NOODLE_RECIPES` 按新 chip 顺序重排（馒头 9 / 包子 10 / 饼类 6 / 饺子·馄饨 2），共 27 道，面点页合计 37 道，`listAll()` 仍 167 道；条目 id 一律不重命名，品类归属以 `noodleType` 为唯一判据。

### 7.4 存储与迁移

- **本期不新增 storage 键、不新增云表**；收藏 / 菜单 / 打卡仍按 recipe id 存本地
- 归拢条目沿用原 `r*` id → **老用户数据零迁移**
- 阶段 2 上云映射：`noodle_recipes` 表（或食谱主表加 `category` / `noodle_type`），归拢关系可落为 `is_noodle` 布尔字段或白名单表，口径与本期一致

---

## 8. 页面与文件清单

| 项 | 路径 | 说明 |
| --- | --- | --- |
| 新增页面 | `miniprogram/pages/noodle/noodle.{js,wxml,wxss,json}` | 面点专题页（tab 2），含「查看全部食谱」入口 |
| 新增数据 | `miniprogram/data/noodles.js` | 新建面食数据集 |
| 新增数据 | `miniprogram/data/noodle-legacy.js` | 归拢 id 白名单 + 品类映射 |
| 新增服务 | `miniprogram/services/recipes.js` | 聚合层（唯一数据出口） |
| 新增图标 | `miniprogram/images/tabbar/noodle.png` / `noodle-active.png` | tabBar 第 2 项 |
| 修改 | `miniprogram/app.json` | 注册新页 + 替换 tabBar 第 2 项 |
| 修改 | `miniprogram/utils/constants.js` | 新增 `NOODLE_TYPES`，顺序 馒头 → 包子 → 饼类 |
| 修改 | `miniprogram/pages/index/index.js` | `goWiki()` 改 `navigateTo`；推荐池 → `listAll()` |
| **不动** | `miniprogram/pages/mine/mine.{js,wxml}` | 百科入口不放「我的」页，菜单区零改动 |
| 修改 | `miniprogram/pages/recipe-detail/recipe-detail.js` | `findRecipe(id)` |
| 修改 | `miniprogram/pages/recipe-list/recipe-list.js` | `listAll()`，兼容 `noodleType` 投影 |
| 修改 | `miniprogram/pages/favorites/favorites.js` | `findRecipe(f.id)` |
| 修改 | `miniprogram/pages/menu/menu.js` | `findRecipe(rid)` |
| 修改 | `miniprogram/pages/record-add/record-add.js` | 选谱池 / 编辑回填 → `listAll()` + custom |
| 修改 | `miniprogram/services/menu.js` | 菜池 / 反查 → `listAll()` / `findRecipe` |
| **不动** | `miniprogram/data/mock.js`（RECIPES / INGREDIENTS） | 现有食谱保持原样，零改动 |
| 不动 | `miniprogram/services/favorites.js` | 只存 id，不查食谱对象 |
| 保留 | `miniprogram/pages/wiki/wiki.*` | 转普通页，功能不动 |
| 文档 | `docs/PRD/蹦Food-需求文档-v1.4-五期（面食菜谱）.md` + `docs/spec/spec-v1.4-五期.md` | 文档随代码走 |

---

## 9. 非功能需求、依赖与风险

### 9.1 非功能需求

| 项 | 要求 |
| --- | --- |
| 性能 | 搜索防抖 300ms；列表字段投影（大字段不进 setData）；`noodles.js` 目标 ≤50KB（估算：约 30 道 × ~1KB）；归拢清单 ≤1KB，聚合层 `ALL` 只在模块加载时 concat 一次 |
| 兼容 | 现有 libVersion 3.17.1；隐私接口基础库 ≥2.32.3；本期无新增接口依赖 |
| 网络 | 全程无网络请求（纯本地读取），弱网/断网不影响面食浏览 |
| 可访问性 | 触控热区 ≥88rpx；小字绿 #389e0d（四期已定；实测白底 3.46:1 未达 4.5:1，作为已知项保留，品牌主题色不改）；chip 激活态有非颜色区分（underline + 字重 + 描边） |
| 安全合规 | 不写医疗功效 / 绝对化月龄结论；面食文案中性；不涉及新增个人信息收集 |
| 数据一致性 | 同一 id 只有一个数据对象；归拢条目在面点页为投影副本，不写回、不落库；7 处消费点统一走聚合层 |

### 9.2 依赖就绪度评估

| 依赖项 | 分级 | 最晚就绪时限 | 影响与替代方案 |
| --- | --- | --- | --- |
| 首批面食菜谱内容 | **阻塞** | S1 结束前 | 包子 0 道 / 馒头 1 道，未就绪则 tab 上线即空；无替代，必须先编撰，顺序统一馒头优先 |
| 归拢白名单确认 | 并行 | S1 结束前 | 10 道已定（`allergens` 含小麦硬门槛）；增删清单不改代码，只改 `NOODLE_LEGACY` |
| tabBar 图标 2 张 | 并行 | S3 开始 | 可绕过：临时复用现有图标资源，视觉待补 |
| 聚合层 7 处改造 | **阻塞** | S2 结束 | 无替代，遗漏任一处都会出现空白或「食谱不存在」 |
| 权威喂养指南口径 | 可绕过 | — | 本期不写月龄结论，仅做引导态 |
| 真机 / 开发者工具 | 并行 | S4 | 无替代，验收必需 |

### 9.3 风险登记册

| 编号 | 风险描述 | 类别 | 概率 | 影响 | 等级 | 应对措施 |
| --- | --- | --- | --- | --- | --- | --- |
| RK-01 | 存量薄弱需从零建设：现有包子 0 道；饼类 9 道 + 馒头 1 道可复用，缓冲较足 | 运营/需求 | 4 | 4 | **16 高** | 三大核心品类配比 + 最低道数；统一馒头优先编撰；低于 20 道不切 tab |
| RK-02 | 7 处消费点改造遗漏导致收藏/菜单/打卡显示空白 | 技术/体验 | 3 | 4 | 12 中 | 6.4 逐项清单 + FR-60 回归 + 6.7 GWT |
| RK-03 | 百科移出 tab 后首页 `switchTab` 失效 | 技术 | 5 | 3 | 15 高 | 6.5 列为必改项 + US-05 验收用例 |
| RK-04 | 婴幼儿喂养文案踩健康/广告红线 | 合规 | 3 | 5 | 15 高 | 不写功效与月龄结论；需引用指南则注明来源；出稿前文案自查 |
| RK-05 | 小麦提示被误读为医学建议 | 合规 | 2 | 4 | 8 中 | 只做中性信息标识，不强拦截 |
| RK-06 | 战略转型引发全站重构的范围蔓延 | 需求 | 4 | 3 | 12 中 | 本期范围锁定第 2 tab；新增诉求入后续版本池 |
| RK-07 | 四期 FR-41 遗留与本期并行挤占排期 | 进度 | 2 | 3 | 6 低 | 默认顺延，不并行 |
| RK-08 | 「不自动统计」与「显式归拢」被误读为数据迁移 | 需求 | 2 | 4 | 8 中 | 6.3 写死归拢规则 + `mock.js` 零改动保底 + 7.2 逐条清单 |
| RK-09 | 归拢条目双入口出现，收藏状态 / 计数 / 品类筛选不一致 | 技术 | 3 | 3 | 9 中 | 同一 id 单对象；归拢为投影副本；US-07 + 6.7 一致性用例 |
| RK-10 | 归拢口径被误读为「按配料 / 按是否肉饼」判断，导致 `r71` / `r84` / `r117` 收录范围争议 | 内容 | 2 | 2 | 4 低 | 7.2 写死唯一判据 `allergens` 含「小麦」+ 逐条清单；一句话可改白名单，不改代码 |
| RK-11 | 面点 tab 内入口误用 `wx.switchTab` 导致跳转失败 | 技术 | 2 | 2 | 4 低 | 6.8 写死 `navigateTo` + 6.7 增加 GWT 用例 |

### 9.4 最小数据能力（受阶段 1 约束）

本期**无云端埋点能力**，不设计上报字段，也不编造可观测数据。可落地的最小能力为本地可观测：品类 chip 点击、搜索关键词、面食详情打开可在开发调试期用本地计数验证，不落库、不上报。正式指标（如面点 tab 打开率 = 面点 tab 点击次数 ÷ 全部 tab 点击次数）与埋点方案在阶段 2 上云后补，口径届时定义。

---

## 10. 边界与本期不做

| 项 | 说明 |
| --- | --- |
| 现有 139 道食谱 | 不删、不改字段、不打标签、不做全库关键词自动统计；仅按显式白名单 10 道归拢进面食视图（仅 `allergens` 含小麦者） |
| 物理迁移数据 | 不做；归拢是视图层归属，白名单条目保留原 `r*` id |
| 数据层合并 | 不把面食数据物理合并进 `mock.js`（见 11 章 Q3） |
| 首页 / 记录 / 我的三个 tab | 名称与结构本期不动；「我的」页不新增百科入口。**例外（2026-12-16 补，同日调整为吸顶条内方案）**：记录页仅在吸顶 `baby-bar` 内调整——名字旁 `⇄` 双箭头 + 右侧「喂养统计」入口，见 `spec-v1.4-五期.md` §2.9；吸顶条高度与 padding 占位不变，不改列表 / fab / 分页任何既有结构 |
| 面食专属打卡 / 统计 | 不做；喂养记录仍是统一入口，但面食可被选为打卡食谱 |
| 自定义面食食谱 | 不做；`custom_` 不进面点页，也不进归拢清单 |
| 营养结构化分析 | 不做（`nutrition` 为文本） |
| 食谱图片 | 不做；承接 emoji 封面决策 |
| 云服务 / 登录改造 / 正式埋点 | 不做；阶段 1 纯本地 |
| 四期 FR-41 购物清单 | 顺延，不并行 |
| 医疗 / 月龄功效性表述 | 禁止写死结论；需引用权威指南并注明来源 |
| 信息架构 | 面食始终作为食谱体系的子集；只做面点页 → 食谱大全的单向入口，不做反向专属入口、不做带埋点参数的跳转 |

---

## 11. 待确认

| 编号 | 问题 | 默认假设（不回复即按此执行） |
| --- | --- | --- |
| Q1 | 首批面食菜谱数量与品类配比 | 建议约 20~30 道（**估算**）：馒头/花卷 9（以家长已做的 7 款馒头为收拢基线：苹果山药 / 紫薯 / 南瓜 / 白面 / 山药 / 红薯 / 红糖，另补 2 道花卷）、包子 8、饼类 6（新建，不受存量收拢范围影响）、其它 4~6；低于 20 道不切 tab。编撰顺序与 chip 顺序一致，统一馒头优先 |
| Q2 | 归拢条目全部含小麦，面点页「只看无小麦」筛选可能恒空，是否保留该控件 | **默认保留** —— 归拢判据只对存量白名单生效，新编 `data/noodles.js` 允许少量无小麦面点；若仍恒空，走 6.2 筛选无结果引导态，不删控件（避免 P1 范围变动） |
| Q3 | 「面食是食谱的一部分」是否指数据层也要合并进 `mock.js` | **默认否** —— 按产品 / 信息架构从属理解，数据仍独立；若确认要合并，需重做数据方案与存量迁移评估 |

---

## 12. 里程碑

| 阶段 | 内容 | 交付 |
| --- | --- | --- |
| S0 | 需求落入 `docs/` + 新建 `spec-v1.4-五期.md` + 开 `feature/1.4.0` | 需求定稿、分支就绪 |
| S1 | `data/noodles.js` 内容编撰（统一馒头优先）+ `data/noodle-legacy.js` 10 条白名单 + `NOODLE_TYPES`（馒头首位） | 面食数据可查 |
| S2 | `services/recipes.js` 聚合层 + 7 处消费点改造 + 面点页骨架（品类/搜索/列表/三态 + 全集入口 FR-65） | 面点页可预览、全链路可点通 |
| S3 | tabBar 改造 + 图标 + 百科迁移 + 首页跳转修复 + 食谱列表纳入面食 + FR-65 联调 | 四 tab 闭环、双入口可用 |
| S4 | 过敏提示 + 分享 + 7 处回归 + 一致性用例（US-07）+ 真机验收 + spec 同步 | 五期完整 |

---

## 附录 A 需求追踪矩阵（RTM）

| 需求编号 | 来源 | 文档章节 | 验收用例 | 状态 |
| --- | --- | --- | --- | --- |
| FR-50 | 第二个 tab 改面点 | 6.1 | US-01 / 6.7-1 | 待开发 |
| FR-51 / FR-58 | 面点专题页 | 6.2 | 6.7-2/3/10 | 待开发 |
| FR-52 / FR-55 | 独立数据集与内容编撰（统一馒头优先） | 6.3 / 7.1 | 6.7-2 | 待开发 |
| FR-53 / FR-60 | 能力全打通与回归 | 6.4 | 6.7-4/7 | 待开发 |
| FR-54 | tab 迁移连锁影响（百科入口仅首页卡片） | 6.5 | 6.7-9 | 待开发 |
| FR-56 | 小麦过敏信息标识 | 6.6 | US-04 | 待开发 |
| FR-57 | 项目既有分享约定 | 6.7 | 6.7 分享段落 | 待开发 |
| FR-59 / FR-64 | 三大核心品类与 chip 顺序 | 7.3 | US-02 / 6.7-1 | 待开发 |
| FR-61 | 面食进入食谱列表 | 6.4 | US-06 / 6.7-5 | 待开发 |
| FR-62 | 存量显式归拢（10 道，仅含小麦） | 6.3 / 7.2 | US-07 / 6.7-2/6 | 待开发 |
| FR-63 | 7 处消费点聚合层 | 6.4 | 6.7-4/5/6/7 | 待开发 |
| FR-65 | 面点页跳食谱大全 | 6.8 | US-08 / 6.7-12 | 待开发 |

## 附录 B 合规声明

本方案为产品设计参考，具体实施请结合合规与法务要求确认；涉及婴幼儿喂养的文案需以权威指南核实并注明来源，不承诺医疗功效。
