// 五期新建面食数据集（阶段 1 纯本地版）
// 字段与 data/mock.js 的 RECIPES 同构，额外带 category:'noodle' 与 noodleType；无 cover 字段，统一 emoji 封面。
// 编撰顺序与 NOODLE_TYPES 的 chip 顺序一致（统一馒头优先）：馒头·花卷 → 包子 → 饼类 → 饺子·馄饨 → 面条·面片 → 其他面点。
// minMonths / maxMonths 为产品建议值，沿用现有 RECIPES 与 STAGES 的口径，不是月龄医学结论；
// 文案只写做法与口感，不写功效性、绝对化或医疗建议；需要引用权威喂养指南时另行核实并注明来源。
module.exports = {
  NOODLE_RECIPES: [
    // ── 馒头·花卷（10 道）─────────────────────────────────────────────
    {
      id: 'n-mantou-01',
      title: '迷你奶香馒头',
      emoji: '🥛',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 8,
      maxMonths: 10,
      desc: '一口一个的软馒头，方便抓握',
      difficulty: 'normal',
      allergens: ['小麦', '牛奶'],
      ingredients: ['面粉 60g', '配方奶 40ml', '酵母 0.5g'],
      steps: [
        '酵母倒入温配方奶中化开，静置 5 分钟',
        '分次加面粉，揉成光滑面团',
        '盖保鲜膜发酵至两倍大，揉面排气',
        '搓成小剂子，二次醒发 15 分钟，上锅蒸 12 分钟'
      ],
      tips: [
        '温奶不烫手即可，太热会影响发酵',
        '蒸好焖 3 分钟再开盖，表面更平整'
      ],
      nutrition: '碳水、钙、蛋白质',
      tags: ['手指食物', '主食', '蒸制']
    },
    {
      id: 'n-mantou-02',
      title: '南瓜小馒头',
      emoji: '🎃',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 10,
      maxMonths: 12,
      desc: '带淡淡南瓜甜味的小馒头',
      difficulty: 'normal',
      allergens: ['小麦'],
      ingredients: ['面粉 80g', '南瓜泥 40g', '酵母 1g'],
      steps: [
        '南瓜去皮切块蒸熟，压成细泥放温',
        '酵母溶于少量温水，与南瓜泥一起倒入面粉',
        '揉匀发酵至两倍大，排气后搓成小剂子',
        '醒发 15 分钟，上锅蒸 12 分钟'
      ],
      tips: [
        '南瓜泥含水量不同，面粉可少量增减',
        '蒸熟后放温再给宝宝，避免烫口'
      ],
      nutrition: '碳水、胡萝卜素',
      tags: ['手指食物', '主食', '蒸制']
    },
    {
      id: 'n-mantou-03',
      title: '山药软馒头',
      emoji: '🍠',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 10,
      maxMonths: 12,
      desc: '山药泥和面，口感偏软',
      difficulty: 'normal',
      allergens: ['小麦', '牛奶'],
      ingredients: ['面粉 70g', '铁棍山药泥 40g', '配方奶 20ml', '酵母 1g'],
      steps: [
        '山药去皮蒸熟压泥，与配方奶拌匀',
        '加入酵母和面粉，揉成柔软面团',
        '发酵至两倍大后排气，分成小剂子',
        '二次醒发后蒸 12 分钟，焖 3 分钟出锅'
      ],
      tips: [
        '处理山药时戴手套，避免手痒',
        '面团偏软时可少量补面粉，别一次加太多'
      ],
      nutrition: '碳水、膳食纤维',
      tags: ['手指食物', '主食', '蒸制']
    },
    {
      id: 'n-mantou-04',
      title: '菠菜汁小馒头',
      emoji: '🥬',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 10,
      maxMonths: 12,
      desc: '菠菜汁调色，颜色清爽',
      difficulty: 'normal',
      allergens: ['小麦'],
      ingredients: ['面粉 80g', '菠菜汁 45ml', '酵母 1g'],
      steps: [
        '菠菜焯水 30 秒，加少量温水打成汁并过滤',
        '菠菜汁放温后化开酵母，倒入面粉揉匀',
        '发酵至两倍大，排气后搓成小馒头',
        '醒发 15 分钟，上锅蒸 12 分钟'
      ],
      tips: [
        '菠菜汁要放温再放酵母',
        '汁水颜色深浅不影响成型，别为调色加太多'
      ],
      nutrition: '碳水、叶酸',
      tags: ['手指食物', '主食', '蒸制']
    },
    {
      id: 'n-mantou-05',
      title: '胡萝卜奶香馒头',
      emoji: '🥕',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 10,
      maxMonths: 12,
      desc: '胡萝卜泥和面，带奶香',
      difficulty: 'normal',
      allergens: ['小麦', '牛奶'],
      ingredients: ['面粉 80g', '胡萝卜泥 30g', '配方奶 30ml', '酵母 1g'],
      steps: [
        '胡萝卜蒸熟压成细泥，与配方奶混匀',
        '加酵母与面粉揉成光滑面团',
        '发酵至两倍大，排气后分成小剂子',
        '二次醒发 15 分钟，蒸 12 分钟'
      ],
      tips: [
        '胡萝卜泥尽量压细，面团更均匀',
        '一次可多做几个，冷冻保存后彻底复热'
      ],
      nutrition: '碳水、胡萝卜素、钙',
      tags: ['手指食物', '主食', '蒸制']
    },
    {
      id: 'n-mantou-06',
      title: '紫薯双色馒头',
      emoji: '🍥',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 12,
      maxMonths: 24,
      desc: '原味与紫薯两色相间的馒头',
      difficulty: 'hard',
      allergens: ['小麦'],
      ingredients: ['面粉 100g', '紫薯泥 40g', '温水 50ml', '酵母 1.5g'],
      steps: [
        '面粉与酵母分两份，一份加温水、一份加紫薯泥和少量温水',
        '分别揉成光滑面团，各自发酵至两倍大',
        '两份面团分别擀薄，叠在一起卷起切段',
        '醒发 15 分钟，上锅蒸 15 分钟'
      ],
      tips: [
        '两块面团软硬尽量一致，卷的时候不易裂',
        '切面朝上摆，双色纹路更明显'
      ],
      nutrition: '碳水、膳食纤维',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-mantou-07',
      title: '迷你葱香花卷',
      emoji: '🌿',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 12,
      maxMonths: 24,
      desc: '层层卷起的小花卷，带葱香',
      difficulty: 'hard',
      allergens: ['小麦'],
      ingredients: ['面粉 100g', '温水 55ml', '葱花 少许', '植物油 少许', '酵母 1.5g'],
      steps: [
        '酵母化入温水，加面粉揉成面团发酵至两倍大',
        '排气后擀成薄片，刷薄油撒葱花',
        '对折卷成长条，切成小段',
        '醒发 15 分钟，上锅蒸 12 分钟'
      ],
      tips: [
        '葱花切细、撒匀，卷起来不容易破皮',
        '刷油只需薄薄一层'
      ],
      nutrition: '碳水',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-mantou-08',
      title: '芝麻酱小花卷',
      emoji: '🍘',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 12,
      maxMonths: 24,
      desc: '芝麻酱抹层，香气更足',
      difficulty: 'hard',
      allergens: ['小麦', '芝麻'],
      ingredients: ['面粉 100g', '温水 55ml', '无盐芝麻酱 10g', '酵母 1.5g'],
      steps: [
        '酵母化入温水，加面粉揉匀发酵至两倍大',
        '排气擀薄，均匀抹一层芝麻酱',
        '卷成长条切小段，两段叠起用筷子压一下',
        '醒发 15 分钟，蒸 12 分钟'
      ],
      tips: [
        '芝麻酱选无盐无糖的，抹薄一点更好卷',
        '首次尝试注意观察宝宝对芝麻的接受情况'
      ],
      nutrition: '碳水、钙、脂肪',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-mantou-09',
      title: '全麦小馒头',
      emoji: '🌾',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 12,
      maxMonths: 24,
      desc: '掺入全麦粉，口感更扎实',
      difficulty: 'normal',
      allergens: ['小麦'],
      ingredients: ['全麦粉 30g', '面粉 70g', '温水 55ml', '酵母 1.5g'],
      steps: [
        '两种粉混匀，酵母化入温水后倒入',
        '揉成光滑面团，发酵至两倍大',
        '排气后分成小剂子，揉圆',
        '醒发 15 分钟，蒸 15 分钟'
      ],
      tips: [
        '全麦粉比例别太高，否则口感偏硬',
        '发酵时间比纯面粉略长一点'
      ],
      nutrition: '碳水、膳食纤维',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-mantou-10',
      title: '红枣小馒头',
      emoji: '🍡',
      category: 'noodle',
      noodleType: 'mantou',
      minMonths: 12,
      maxMonths: 24,
      desc: '红枣泥和面，带自然甜味',
      difficulty: 'normal',
      allergens: ['小麦'],
      ingredients: ['面粉 90g', '红枣泥 30g', '温水 45ml', '酵母 1.5g'],
      steps: [
        '红枣蒸软后去皮去核，压成细泥',
        '酵母化入温水，与红枣泥一起加入面粉',
        '揉匀发酵至两倍大，排气分成小剂子',
        '醒发 15 分钟，蒸 12 分钟'
      ],
      tips: [
        '枣皮和枣核务必去干净',
        '红枣本身有甜味，不用另外加糖'
      ],
      nutrition: '碳水、铁、膳食纤维',
      tags: ['手指食物', '主食', '蒸制']
    },

    // ── 包子（8 道）───────────────────────────────────────────────────
    {
      id: 'n-baozi-01',
      title: '南瓜素包',
      emoji: '🎃',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 10,
      maxMonths: 12,
      desc: '南瓜泥做馅，口味清淡',
      difficulty: 'normal',
      allergens: ['小麦'],
      ingredients: ['面粉 100g', '温水 55ml', '南瓜泥 60g', '酵母 1.5g'],
      steps: [
        '酵母化入温水加面粉，揉匀发酵至两倍大',
        '南瓜蒸熟压泥，放凉作馅',
        '面团排气分小剂，擀成中间厚边缘薄的皮',
        '包入南瓜泥收口，醒发 15 分钟后蒸 12 分钟'
      ],
      tips: [
        '馅料放凉再包，热馅会把面皮烫软',
        '收口捏紧，蒸时不易漏馅'
      ],
      nutrition: '碳水、胡萝卜素',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-baozi-02',
      title: '白菜猪肉小包',
      emoji: '🥟',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 12,
      maxMonths: 24,
      desc: '白菜与猪肉末调馅的小包子',
      difficulty: 'hard',
      allergens: ['小麦'],
      ingredients: ['面粉 100g', '温水 55ml', '猪肉末 50g', '白菜 40g', '酵母 1.5g'],
      steps: [
        '酵母化入温水加面粉，揉匀发酵至两倍大',
        '白菜焯水切碎挤干，与猪肉末拌匀',
        '面团分小剂擀皮，包馅收口',
        '醒发 15 分钟，上锅蒸 15 分钟至馅熟透'
      ],
      tips: [
        '白菜要挤干水分，馅料才不出水',
        '肉馅务必蒸透，出锅后可切开确认'
      ],
      nutrition: '碳水、蛋白质、铁',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-baozi-03',
      title: '鸡肉香菇小包',
      emoji: '🍄',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 12,
      maxMonths: 24,
      desc: '鸡肉末配香菇，馅料细碎',
      difficulty: 'hard',
      allergens: ['小麦'],
      ingredients: ['面粉 100g', '温水 55ml', '鸡肉末 50g', '香菇 20g', '酵母 1.5g'],
      steps: [
        '面团揉好发酵至两倍大',
        '香菇焯水切细末，与鸡肉末拌匀',
        '分剂擀皮包馅，收口朝下摆好',
        '醒发 15 分钟，蒸 15 分钟'
      ],
      tips: [
        '香菇切得越细，宝宝越容易接受',
        '一次多做可冷冻，吃前彻底复热'
      ],
      nutrition: '碳水、蛋白质',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-baozi-04',
      title: '鸡蛋韭菜小包',
      emoji: '🥚',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 12,
      maxMonths: 24,
      desc: '鸡蛋碎拌韭菜的素馅包',
      difficulty: 'hard',
      allergens: ['小麦', '鸡蛋'],
      ingredients: ['面粉 100g', '温水 55ml', '鸡蛋 1个', '韭菜 30g', '酵母 1.5g'],
      steps: [
        '面团揉好发酵至两倍大',
        '鸡蛋炒熟铲碎，韭菜切细末后拌匀',
        '分剂擀皮包馅收口',
        '醒发 15 分钟，蒸 12 分钟'
      ],
      tips: [
        '鸡蛋和韭菜都放凉再拌，避免出水',
        '韭菜切细，口感更好'
      ],
      nutrition: '碳水、蛋白质',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-baozi-05',
      title: '牛肉胡萝卜小包',
      emoji: '🥕',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 12,
      maxMonths: 24,
      desc: '牛肉末与胡萝卜碎调馅',
      difficulty: 'hard',
      allergens: ['小麦'],
      ingredients: ['面粉 100g', '温水 55ml', '牛肉末 50g', '胡萝卜碎 30g', '酵母 1.5g'],
      steps: [
        '面团揉好发酵至两倍大',
        '胡萝卜擦细碎，与牛肉末拌匀',
        '分剂擀皮包馅，收口捏紧',
        '醒发 15 分钟，蒸 15 分钟至熟透'
      ],
      tips: [
        '牛肉末剁细一点，蒸后不柴',
        '包好可切开确认馅心熟透再给宝宝'
      ],
      nutrition: '碳水、蛋白质、铁',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-baozi-06',
      title: '豆沙小包',
      emoji: '🫘',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 12,
      maxMonths: 24,
      desc: '细腻豆沙作馅，口感绵软',
      difficulty: 'normal',
      allergens: ['小麦'],
      ingredients: ['面粉 100g', '温水 55ml', '无糖红豆沙 50g', '酵母 1.5g'],
      steps: [
        '酵母化入温水加面粉，揉匀发酵至两倍大',
        '豆沙分成小份搓圆备用',
        '面团分剂擀皮，包入豆沙收口',
        '醒发 15 分钟，蒸 12 分钟'
      ],
      tips: [
        '选无糖豆沙，避免额外加糖',
        '豆沙别放太多，收口容易破'
      ],
      nutrition: '碳水、蛋白质、膳食纤维',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-baozi-07',
      title: '奶黄小包',
      emoji: '🍮',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 12,
      maxMonths: 24,
      desc: '奶香蛋馅，口感绵密',
      difficulty: 'hard',
      allergens: ['小麦', '鸡蛋', '牛奶'],
      ingredients: ['面粉 100g', '温水 55ml', '鸡蛋 1个', '配方奶 30ml', '酵母 1.5g'],
      steps: [
        '面团揉好发酵至两倍大',
        '鸡蛋打散加配方奶，小火边搅边煮成凝固的奶黄馅，放凉',
        '面团分剂擀皮，包入奶黄馅收口',
        '醒发 15 分钟，蒸 12 分钟'
      ],
      tips: [
        '奶黄馅要小火慢搅，避免结块',
        '馅料彻底放凉再包'
      ],
      nutrition: '碳水、蛋白质、钙',
      tags: ['主食', '蒸制', '发酵']
    },
    {
      id: 'n-baozi-08',
      title: '虾仁三鲜小包',
      emoji: '🦐',
      category: 'noodle',
      noodleType: 'baozi',
      minMonths: 24,
      maxMonths: 36,
      desc: '虾仁配白菜猪肉的小包',
      difficulty: 'hard',
      allergens: ['小麦', '虾'],
      ingredients: ['面粉 100g', '温水 55ml', '虾仁 30g', '猪肉末 30g', '白菜 30g', '酵母 1.5g'],
      steps: [
        '面团揉好发酵至两倍大',
        '虾仁去虾线剁碎，白菜焯水切碎挤干，与猪肉末拌匀',
        '分剂擀皮包馅收口',
        '醒发 15 分钟，蒸 15 分钟至馅熟透'
      ],
      tips: [
        '虾线务必去干净，虾仁剁细',
        '首次尝试虾类时注意观察宝宝反应'
      ],
      nutrition: '碳水、蛋白质',
      tags: ['主食', '蒸制', '发酵']
    },

    // ── 饼类（6 道，新建内容不受存量归拢范围影响）─────────────────────
    {
      id: 'n-bing-01',
      title: '小米面软饼',
      emoji: '🌾',
      category: 'noodle',
      noodleType: 'bing',
      minMonths: 10,
      maxMonths: 12,
      desc: '小米粉调面糊，煎成软饼',
      difficulty: 'easy',
      allergens: ['小麦'],
      ingredients: ['小米粉 20g', '面粉 20g', '温水 60ml'],
      steps: [
        '两种粉混匀，分次加温水搅成无颗粒面糊',
        '平底锅刷薄油，小火倒入一勺面糊摊圆',
        '两面煎至熟透、边缘微黄',
        '放温后切成便于抓握的小块'
      ],
      tips: [
        '面糊稀一点，饼更软',
        '全程小火，确保中心熟透'
      ],
      nutrition: '碳水、膳食纤维',
      tags: ['手指食物', '主食', '煎制']
    },
    {
      id: 'n-bing-02',
      title: '香蕉燕麦小饼',
      emoji: '🍌',
      category: 'noodle',
      noodleType: 'bing',
      minMonths: 8,
      maxMonths: 10,
      desc: '香蕉压泥拌燕麦，软糯小饼',
      difficulty: 'easy',
      allergens: ['小麦'],
      ingredients: ['香蕉 半根', '即食燕麦 15g', '面粉 15g'],
      steps: [
        '香蕉压成细泥，加入燕麦拌匀静置 5 分钟',
        '拌入面粉成浓稠糊状',
        '平底锅刷薄油，小火摊成小饼',
        '两面煎熟，放温后切成小块'
      ],
      tips: [
        '香蕉本身有甜味，不用加糖',
        '燕麦提前泡软，口感更细腻'
      ],
      nutrition: '碳水、膳食纤维、钾',
      tags: ['手指食物', '早餐', '煎制']
    },
    {
      id: 'n-bing-03',
      title: '玉米面鸡蛋软饼',
      emoji: '🌽',
      category: 'noodle',
      noodleType: 'bing',
      minMonths: 10,
      maxMonths: 12,
      desc: '玉米面加蛋液，摊成软饼',
      difficulty: 'easy',
      allergens: ['小麦', '鸡蛋', '牛奶'],
      ingredients: ['玉米面 20g', '面粉 20g', '鸡蛋 1个', '配方奶 40ml'],
      steps: [
        '两种粉混匀，加鸡蛋和配方奶搅成细滑面糊',
        '平底锅刷薄油，小火倒入面糊摊圆',
        '两面煎至熟透',
        '放温后切条或切块'
      ],
      tips: [
        '面糊过筛一遍更细，饼不易结块',
        '全程小火，别煎硬'
      ],
      nutrition: '碳水、蛋白质、钙',
      tags: ['手指食物', '早餐', '煎制']
    },
    {
      id: 'n-bing-04',
      title: '土豆泥小饼',
      emoji: '🥔',
      category: 'noodle',
      noodleType: 'bing',
      minMonths: 10,
      maxMonths: 12,
      desc: '土豆泥和面，煎出软糯口感',
      difficulty: 'easy',
      allergens: ['小麦', '牛奶'],
      ingredients: ['土豆 80g', '面粉 20g', '配方奶 20ml'],
      steps: [
        '土豆蒸熟压成细泥，加配方奶拌匀',
        '拌入面粉揉成柔软面团，分成小份压扁',
        '平底锅刷薄油，小火每面煎 3 分钟',
        '煎至两面熟透，放温食用'
      ],
      tips: [
        '土豆泥压细，面团不易有硬块',
        '厚度一致才容易煎透'
      ],
      nutrition: '碳水、钾',
      tags: ['手指食物', '主食', '煎制']
    },
    {
      id: 'n-bing-05',
      title: '韭菜鸡蛋盒子',
      emoji: '🥟',
      category: 'noodle',
      noodleType: 'bing',
      minMonths: 24,
      maxMonths: 36,
      desc: '薄面皮包韭菜蛋馅，煎至两面金黄',
      difficulty: 'hard',
      allergens: ['小麦', '鸡蛋'],
      ingredients: ['面粉 80g', '温水 45ml', '鸡蛋 1个', '韭菜 30g'],
      steps: [
        '面粉加温水揉成软面团，醒 20 分钟',
        '鸡蛋炒碎，与切细的韭菜拌匀放凉',
        '面团分两份擀薄，中间放馅，边缘捏合',
        '平底锅小火两面煎熟，切小块食用'
      ],
      tips: [
        '边缘捏紧，煎时不易漏馅',
        '面皮擀薄一些，中心更容易熟'
      ],
      nutrition: '碳水、蛋白质',
      tags: ['主食', '早餐', '煎制']
    },
    {
      id: 'n-bing-06',
      title: '葱油小酥饼',
      emoji: '🫓',
      category: 'noodle',
      noodleType: 'bing',
      minMonths: 24,
      maxMonths: 36,
      desc: '层层葱油的小酥饼',
      difficulty: 'hard',
      allergens: ['小麦'],
      ingredients: ['面粉 100g', '温水 55ml', '葱花 少许', '植物油 少许'],
      steps: [
        '面粉加温水揉成软面团，醒 20 分钟',
        '擀薄后刷薄油撒葱花，卷起再盘成圆饼',
        '轻轻擀平，平底锅小火两面烙熟',
        '切成小块，放温食用'
      ],
      tips: [
        '刷油只刷薄层，层次更清楚',
        '小火慢烙，避免外焦内生'
      ],
      nutrition: '碳水',
      tags: ['主食', '早餐', '煎制']
    },

    // ── 饺子·馄饨（2 道）─────────────────────────────────────────────
    {
      id: 'n-jiaozi-01',
      title: '菠菜鸡肉小馄饨',
      emoji: '🥬',
      category: 'noodle',
      noodleType: 'jiaozi',
      minMonths: 10,
      maxMonths: 12,
      desc: '薄皮小馄饨，馅料细碎',
      difficulty: 'hard',
      allergens: ['小麦'],
      ingredients: ['馄饨皮 6张', '鸡肉末 40g', '菠菜 20g'],
      steps: [
        '菠菜焯水切碎挤干，与鸡肉末拌匀',
        '馄饨皮切成小方，放少量馅料',
        '对折捏紧边缘，包成小馄饨',
        '水开后下锅煮至浮起、馅心熟透，切成小块'
      ],
      tips: [
        '馅料少放一点，容易包紧也易煮熟',
        '煮好后切开确认馅心熟透'
      ],
      nutrition: '碳水、蛋白质',
      tags: ['主食', '煮制']
    },
    {
      id: 'n-jiaozi-02',
      title: '虾仁小饺',
      emoji: '🦐',
      category: 'noodle',
      noodleType: 'jiaozi',
      minMonths: 12,
      maxMonths: 24,
      desc: '虾仁白菜馅的迷你水饺',
      difficulty: 'hard',
      allergens: ['小麦', '虾'],
      ingredients: ['饺子皮 6张', '虾仁 40g', '白菜 30g'],
      steps: [
        '虾仁去虾线剁碎，白菜焯水切碎挤干后拌匀',
        '饺子皮分小份，放少量馅包成小饺',
        '水开下锅，煮至浮起后再煮 3 分钟',
        '捞出放温，剪成适合入口的小块'
      ],
      tips: [
        '虾线要去干净，虾仁剁细',
        '首次尝试虾类时注意观察宝宝反应'
      ],
      nutrition: '碳水、蛋白质',
      tags: ['主食', '煮制']
    },

    // ── 面条·面片（1 道）─────────────────────────────────────────────
    {
      id: 'n-noodle-01',
      title: '番茄鸡蛋碎面',
      emoji: '🍅',
      category: 'noodle',
      noodleType: 'noodle',
      minMonths: 8,
      maxMonths: 10,
      desc: '番茄汤底煮软的碎面',
      difficulty: 'easy',
      allergens: ['小麦', '鸡蛋'],
      ingredients: ['宝宝面条 25g', '番茄 半个', '蛋黄 1个'],
      steps: [
        '番茄去皮切小丁，少量水煮出汤底',
        '面条掰成短段，下锅煮至软烂',
        '蛋黄打散淋入，边倒边搅成蛋花',
        '煮至完全熟透，放温食用'
      ],
      tips: [
        '面条掰短、煮软，方便吞咽',
        '番茄去皮后口感更细'
      ],
      nutrition: '碳水、蛋白质',
      tags: ['主食', '煮制']
    },

    // ── 其他面点（2 道，无小麦，供「只看无小麦」筛选使用）────────────
    {
      id: 'n-other-01',
      title: '大米发糕',
      emoji: '🍚',
      category: 'noodle',
      noodleType: 'other',
      minMonths: 10,
      maxMonths: 12,
      desc: '大米粉蒸出的松软发糕',
      difficulty: 'normal',
      allergens: ['牛奶'],
      ingredients: ['大米粉 60g', '配方奶 60ml', '酵母 1g'],
      steps: [
        '酵母化入温配方奶，倒入大米粉搅成细糊',
        '盖保鲜膜发酵至表面起泡',
        '倒入小模具，上锅蒸 15 分钟',
        '放温后脱模，切小块'
      ],
      tips: [
        '米糊别太稠，蒸出来更松软',
        '模具只需装七分满，留出膨胀空间'
      ],
      nutrition: '碳水、钙',
      tags: ['手指食物', '主食', '蒸制']
    },
    {
      id: 'n-other-02',
      title: '玉米面小窝头',
      emoji: '🌽',
      category: 'noodle',
      noodleType: 'other',
      minMonths: 12,
      maxMonths: 24,
      desc: '玉米面蒸成的小窝头',
      difficulty: 'normal',
      allergens: [],
      ingredients: ['玉米面 50g', '小米粉 20g', '温水 50ml'],
      steps: [
        '两种粉混匀，分次加温水揉成柔软面团',
        '分成小份，搓圆后底部按出小窝',
        '上锅蒸 15 分钟',
        '放温后掰成小块食用'
      ],
      tips: [
        '玉米面颗粒较粗，可提前过筛',
        '底部按窝更易蒸透'
      ],
      nutrition: '碳水、膳食纤维',
      tags: ['手指食物', '主食', '蒸制']
    }
  ]
};
