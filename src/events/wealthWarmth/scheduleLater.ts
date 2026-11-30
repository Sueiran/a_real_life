import type { WWEvent } from '../../simulation/wealthWarmthTypes';

export const WW_SCHEDULE_LATER_EVENTS: readonly WWEvent[] = [
  {
    id: 'chosenFamily', tag: '关系', title: '重要的人，不只有一种身份',
    description: '伴侣和孩子都不是幸福的必要条件。你可以经营挚友、亲属、邻里与社区，也可以继续拓展自己的世界。',
    choices: [
      {
        id: 'network', label: '建立稳定的亲友互助网络',
        description: '一次性活动与互助支出 1 万，换来长期可靠的关系支持。',
        hints: { money: '一次性财富 −1万', warmth: '温度 +12', growth: '成长 +4' }, negative: true,
        effects: [{ type: 'cash', amount: -10000 }, { type: 'warmth', amount: 12 }, { type: 'growth', amount: 4 }, { type: 'flag', flag: 'family' }],
        scene: 'endWarm', after: '你们约定在疾病、搬迁和低落时彼此出现，关系有了具体的承接方式。',
      },
      {
        id: 'create', label: '投入个人创作与远行',
        description: '一次性支出 2 万，换取更强的自我成长和独立生活能力。',
        hints: { money: '一次性财富 −2万', warmth: '温度 +3', growth: '成长 +14' }, negative: true,
        effects: [{ type: 'cash', amount: -20000 }, { type: 'warmth', amount: 3 }, { type: 'growth', amount: 14 }, { type: 'flag', flag: 'self' }],
        scene: 'single', after: '你把时间投向真正想做的事，独处不再意味着孤单。',
      },
    ],
  },
  {
    id: 'relationshipReview', tag: '关系', title: '共同生活的中期调整',
    description: '关系需要随着人生变化重新协商，而不是沿用早年默认的分工。',
    when: { type: 'partner', value: true },
    choices: [
      {
        id: 'time', label: '保留固定相处预算与时间',
        description: '每年共同活动支出 6 千，持续 3 年，到期自动结束。',
        hints: { money: '活动 −0.6万/年×3年', warmth: '温度 +10', growth: '成长 +3' }, negative: true,
        effects: [{ type: 'warmth', amount: 10 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'relationshipTime', label: '共同活动预算', years: 3, expense: 6000 } }],
        scene: 'promoNo', after: '你们把相处从有空再说变成稳定而具体的安排。',
      },
      {
        id: 'space', label: '保留更多独立空间',
        description: '不改变收支，双方在各自成长中获得新的能量。',
        hints: { money: '财富不变', warmth: '温度 +5', growth: '成长 +11' },
        effects: [{ type: 'warmth', amount: 5 }, { type: 'growth', amount: 11 }, { type: 'flag', flag: 'self' }],
        scene: 'single', after: '你们学会既相互依靠，也允许彼此拥有独立的方向。',
      },
      {
        id: 'project', label: '共同完成一个长期项目',
        description: '一次性投入 2 万；两年后获得关系与职业上的复合回响。',
        hints: { money: '一次性财富 −2万', warmth: '温度 +6', growth: '成长 +8', future: '2 年后 · 共同项目' }, negative: true,
        effects: [
          { type: 'cash', amount: -20000 }, { type: 'warmth', amount: 6 }, { type: 'growth', amount: 8 }, { type: 'flag', flag: 'self' },
          { type: 'echo', echo: { years: 2, title: '共同项目有了结果', hint: '2 年后 · 共同项目', outcomes: [
            { probability: 0.5, text: '项目带来 5 万收入，你们也更懂得如何合作。', scene: 'endBoth', effects: [{ type: 'cash', amount: 50000 }, { type: 'warmth', amount: 5 }, { type: 'growth', amount: 5 }] },
            { probability: 0.5, text: '项目没有赚钱，但一起完成它的过程成为重要的共同记忆。', scene: 'endWarm', effects: [{ type: 'warmth', amount: 10 }, { type: 'growth', amount: 8 }] },
          ] } },
        ],
        scene: 'endBoth', after: '你们开始一起完成一件超出日常琐事的事情。',
      },
    ],
  },
  {
    id: 'parentsCare', age: 45, tag: '照护', title: '父母需要长期照护',
    description: '照护不是亲自或冷漠的二选一。时间、专业服务、沟通和亲属协作可以组合，也能在两年后重新调整。',
    effect: [{ type: 'schedule', schedules: [{ eventId: 'parentsReview', afterYears: 1 }] }],
    choices: [
      {
        id: 'self', label: '一年减少工作，承担更多亲自照护',
        description: '一次性支出 4 万；基础收入 ×0.85，仅持续 1 年。',
        hints: { money: '支出 −4万 · 收入 ×0.85持续1年', warmth: '温度 +12', growth: '成长 +3' }, negative: true,
        effects: [{ type: 'cash', amount: -40000 }, { type: 'warmth', amount: 12 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'parentCareLeave', label: '父母照护减薪', years: 1, incomeMult: 0.85 } }],
        scene: 'hospitalSelf', after: '你亲自承担更多照护，也知道这一年的减薪会在期满后结束。',
      },
      {
        id: 'nanny', label: '请专业护工，同时保持固定探望',
        description: '专业照护每年 4 万，持续 2 年；固定探望和沟通让关系继续升温。',
        hints: { money: '照护 −4万/年×2年', warmth: '温度 +9', growth: '成长 +4' }, negative: true,
        effects: [{ type: 'warmth', amount: 9 }, { type: 'growth', amount: 4 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'parentNanny', label: '父母专业照护', years: 2, expense: 40000 } }],
        scene: 'hospitalCare', after: '专业护工承担劳动，你保留固定探望和重要决定的参与。',
      },
      {
        id: 'remote', label: '远程协调，联合亲属分工',
        description: '协调与照护每年 2 万，持续 2 年；保留更多工作时间，也维持稳定联系。',
        hints: { money: '照护 −2万/年×2年', warmth: '温度 +5', growth: '成长 +7' }, negative: true,
        effects: [{ type: 'warmth', amount: 5 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'self' }, { type: 'term', term: { id: 'parentRemote', label: '远程照护安排', years: 2, expense: 20000 } }],
        scene: 'hospitalCare', after: '你建立清晰的照护表和沟通机制，而不是把远程等同于缺席。',
      },
    ],
  },
  {
    id: 'parentsReview', tag: '照护', title: '重新安排父母照护',
    description: '父母的需要和你的资源都发生了变化。一年照护安排已经接受检验，现在可以调整下一阶段的时间与费用。',
    choices: [
      {
        id: 'time', label: '用一年降低工作量，增加陪伴',
        description: '基础收入 ×0.92，持续 1 年；原有限期照护仍按原计划到期。',
        hints: { money: '收入 ×0.92 · 持续1年', warmth: '温度 +9', growth: '成长 +3' },
        effects: [{ type: 'warmth', amount: 9 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'parentCareTime', label: '父母陪伴调整', years: 1, incomeMult: 0.92 } }],
        scene: 'hospitalSelf', after: '你把下一年的部分工作时间留给父母，期限和代价都很明确。',
      },
      {
        id: 'nanny', label: '延续专业照护，再安排两年',
        description: '新增专业照护每年 2 万，持续 2 年；不与早期费用重复叠加。',
        hints: { money: '新照护 −2万/年×2年', warmth: '温度 +6', growth: '成长 +5' }, negative: true,
        effects: [{ type: 'warmth', amount: 6 }, { type: 'growth', amount: 5 }, { type: 'flag', flag: 'family' }, { type: 'stopTerm', id: 'parentNanny' }, { type: 'term', term: { id: 'parentCareLater', label: '后期专业照护', years: 2, expense: 20000 } }],
        scene: 'hospitalCare', after: '你替换掉旧安排，以更低的新费用延续专业支持。',
      },
      {
        id: 'family', label: '由亲属轮值，停止付费照护',
        description: '立即停止父母专业照护和远程照护费用，以明确分工维持关系。',
        hints: { money: '停止旧照护费用', warmth: '温度 +8', growth: '成长 +3' },
        effects: [{ type: 'warmth', amount: 8 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'stopTerms', ids: ['parentNanny', 'parentRemote'] }],
        scene: 'endWarm', after: '亲属们把轮值、就医和沟通写清楚，旧付费安排立即结束。',
      },
    ],
  },
  {
    id: 'sidejobReview', tag: '调整', title: '副业是否继续？',
    description: '副业收入是限期收益，不是永久工资。你可以提前结束、按原计划到期，或把它转成真正的长期事业。',
    when: { type: 'hasTerm', id: 'sidejob' },
    choices: [
      {
        id: 'stop', label: '立即结束副业，收回时间',
        description: '从现在起停止副业收入，增加个人成长和重要关系的时间。',
        hints: { money: '立即停止副业收入', warmth: '温度 +5', growth: '成长 +7' },
        effects: [{ type: 'warmth', amount: 5 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'self' }, { type: 'stopTerm', id: 'sidejob' }],
        scene: 'promoNo', after: '你关掉副业工作台，收入从下一周期起恢复为基础工资。',
      },
      {
        id: 'keep', label: '按原计划做到期满',
        description: '不改变副业期限，把额外精力用于流程和学习。',
        hints: { money: '副业期限不变', warmth: '温度不变', growth: '成长 +6' },
        effects: [{ type: 'growth', amount: 6 }, { type: 'flag', flag: 'career' }],
        scene: 'promoYes', after: '你决定完成原定期限，但不再默认它永远持续。',
      },
      {
        id: 'business', label: '转为长期事业，承担经营波动',
        description: '停止限期副业，长期基础年薪增加 3 万，就业状态转为创业者。',
        hints: { money: '停止副业 · 长期收入 +3万/年', warmth: '温度不变', growth: '成长 +12' },
        effects: [{ type: 'incomeAdd', amount: 30000 }, { type: 'growth', amount: 12 }, { type: 'flag', flag: 'career' }, { type: 'stopTerm', id: 'sidejob' }, { type: 'set', values: { employment: 'business' } }],
        scene: 'promoYes', after: '副业从限期项目变成长期事业，后续裁员事件将不再适用于你。',
      },
    ],
  },
  {
    id: 'reemployment', tag: '调整', title: '重新就业，把经验放进新位置',
    description: '转型期结束。你可以选择稳定岗位、灵活工作，或用一部分积蓄开启长期经营。',
    when: { type: 'employment', values: ['none'] },
    choices: [
      {
        id: 'fulltime', label: '进入稳定岗位，恢复长期工资',
        description: '从下一周期起，长期基础年薪设为 11 万。',
        hints: { money: '长期收入 11万/年', warmth: '温度不变', growth: '成长 +7' },
        effects: [{ type: 'incomeSet', amount: 110000 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'career' }, { type: 'set', values: { employment: 'fulltime' } }],
        scene: 'promoYes', after: '你重新获得稳定工资，转型期正式结束。',
      },
      {
        id: 'flexible', label: '选择灵活工作，保留时间自主权',
        description: '从下一周期起，长期基础年薪设为 7 万。',
        hints: { money: '长期收入 7万/年', warmth: '温度 +6', growth: '成长 +11' },
        effects: [{ type: 'incomeSet', amount: 70000 }, { type: 'warmth', amount: 6 }, { type: 'growth', amount: 11 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { employment: 'flexible' } }],
        scene: 'promoNo', after: '你用较低收入换回更灵活的时间安排。',
      },
      {
        id: 'business', label: '投入 5 万，开始长期经营',
        description: '一次性支出；长期基础年薪设为 8 万，三年后检验经营结果。',
        hints: { money: '支出 −5万 · 长期收入 8万/年', warmth: '温度不变', growth: '成长 +14', future: '3 年后 · 经营结果' }, negative: true,
        effects: [
          { type: 'cash', amount: -50000 }, { type: 'incomeSet', amount: 80000 }, { type: 'growth', amount: 14 }, { type: 'flag', flag: 'career' }, { type: 'set', values: { employment: 'business' } },
          { type: 'echo', echo: { years: 3, title: '重新出发后的事业', hint: '3 年后 · 经营结果', outcomes: [
            { probability: 0.55, text: '经营逐渐稳定，长期基础年薪增加 6 万。', scene: 'endBoth', effects: [{ type: 'incomeAdd', amount: 60000 }, { type: 'growth', amount: 6 }] },
            { probability: 0.45, text: '生意没有快速扩张，但你建立了更适合自己的工作节奏。', scene: 'endWarm', effects: [{ type: 'growth', amount: 12 }, { type: 'warmth', amount: 4 }] },
          ] } },
        ],
        scene: 'promoYes', after: '你把转型期的积累变成一份长期事业。',
      },
    ],
  },
  {
    id: 'careerReset', age: 50, tag: '调整', title: '职业生涯的中场调整',
    description: '早期方向不必永远延续。你可以长期减负、争取管理责任，或通过再培训改变收入结构。',
    when: { type: 'employment', values: ['entry', 'fulltime', 'flexible', 'business'] },
    choices: [
      {
        id: 'balance', label: '长期减少工时，换取生活空间',
        description: '长期基础收入 ×0.85，不会自动恢复；关系与自我成长提升。',
        hints: { money: '长期收入 ×0.85', warmth: '温度 +9', growth: '成长 +8' },
        effects: [{ type: 'incomeMult', factor: 0.85 }, { type: 'warmth', amount: 9 }, { type: 'growth', amount: 8 }, { type: 'flag', flag: 'family' }],
        scene: 'promoNo', after: '你把减负写进长期工作安排，而不是一个含糊的暂时承诺。',
      },
      {
        id: 'manage', label: '承担管理责任，争取长期加薪',
        description: '长期年薪 +4 万；更多协调责任会压缩部分自由时间。',
        hints: { money: '长期收入 +4万/年', warmth: '温度 −3', growth: '成长 +7' }, negative: true,
        effects: [{ type: 'incomeAdd', amount: 40000 }, { type: 'warmth', amount: -3 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'career' }],
        scene: 'promoYes', after: '你接下长期管理职责，薪水和责任一起增加。',
      },
      {
        id: 'retrain', label: '投入 4 万再培训，准备转向',
        description: '一次性支出；两年后检验新能力带来的长期收入变化。',
        hints: { money: '一次性财富 −4万', warmth: '温度不变', growth: '成长 +14', future: '2 年后 · 职业转型' }, negative: true,
        effects: [
          { type: 'cash', amount: -40000 }, { type: 'growth', amount: 14 }, { type: 'flag', flag: 'self' },
          { type: 'echo', echo: { years: 2, title: '中场再培训的结果', hint: '2 年后 · 职业转型', outcomes: [
            { probability: 0.7, text: '新能力与旧经验形成组合，长期基础收入提升 18%。', scene: 'promoYes', effects: [{ type: 'incomeMult', factor: 1.18 }, { type: 'growth', amount: 6 }] },
            { probability: 0.3, text: '转型没有带来加薪，但你找到了更适合后半程的工作方式。', scene: 'endWarm', effects: [{ type: 'growth', amount: 12 }, { type: 'warmth', amount: 3 }] },
          ] } },
        ],
        scene: 'single', after: '你为职业下半场增加一套新工具。',
      },
    ],
  },
  {
    id: 'lifeDesign', age: 54, tag: '调整', title: '人生后段，重新分配时间',
    description: '职业、关系和自我都不必沿用早年的比例。你可以用一份明确预算，为接下来几年保留真正重视的东西。',
    choices: [
      {
        id: 'health', label: '建立三年健康与学习预算',
        description: '每年支出 1 万，持续 3 年，到期自动结束；投资身体与好奇心。',
        hints: { money: '学习 −1万/年×3年', warmth: '温度 +3', growth: '成长 +14' }, negative: true,
        effects: [{ type: 'growth', amount: 14 }, { type: 'warmth', amount: 3 }, { type: 'flag', flag: 'self' }, { type: 'term', term: { id: 'midlifeLearning', label: '健康与学习预算', years: 3, expense: 10000 } }],
        scene: 'single', after: '你把健康检查、课程和练习放进日程，也写清楚这项预算只持续三年。',
      },
      {
        id: 'people', label: '与重要的人完成愿望清单',
        description: '一次性支出 2 万；不预设伴侣或孩子，把共同时间留给彼此惦记的人。',
        hints: { money: '一次性财富 −2万', warmth: '温度 +12', growth: '成长 +6' }, negative: true,
        effects: [{ type: 'cash', amount: -20000 }, { type: 'warmth', amount: 12 }, { type: 'growth', amount: 6 }, { type: 'flag', flag: 'family' }],
        scene: 'endWarm', after: '你们把一直想做的事逐项完成，关系不靠身份命名，而靠共同经历延续。',
      },
      {
        id: 'organize', label: '整理资产与技能，保持从容节奏',
        description: '不新增收支，梳理长期安排；获得稳健的成长与关系空间。',
        hints: { money: '收支不变', warmth: '温度 +5', growth: '成长 +9' },
        effects: [{ type: 'warmth', amount: 5 }, { type: 'growth', amount: 9 }, { type: 'flag', flag: 'self' }],
        scene: 'promoNo', after: '你没有增加新的承诺，而是把已有资源安排得更清楚。',
      },
    ],
  },
  {
    id: 'retirementPlan', age: 58, tag: '晚程', title: '六十岁之前，想留下什么？',
    description: '人生没有统一模板。你可以安排退休、继续学习，或把多年经验转化为一张互助网络。',
    choices: [
      {
        id: 'travel', label: '为退休生活做一次长期旅行',
        description: '一次性支出 3 万，提升关系温度与个人成长。',
        hints: { money: '一次性财富 −3万', warmth: '温度 +8', growth: '成长 +9' }, negative: true,
        effects: [{ type: 'cash', amount: -30000 }, { type: 'warmth', amount: 8 }, { type: 'growth', amount: 9 }, { type: 'flag', flag: 'self' }],
        scene: 'weddingSimple', after: '你把地图铺开，这一次不再把远方推迟到以后。',
      },
      {
        id: 'learn', label: '继续学习一项新能力',
        description: '每年学习支出 1.5 万，持续 2 年，到期自动结束。',
        hints: { money: '学习 −1.5万/年×2年', warmth: '温度 +3', growth: '成长 +15' }, negative: true,
        effects: [{ type: 'growth', amount: 15 }, { type: 'warmth', amount: 3 }, { type: 'flag', flag: 'self' }, { type: 'term', term: { id: 'laterLearning', label: '晚程学习', years: 2, expense: 15000 } }],
        scene: 'single', after: '你再次成为学生，年龄没有取消好奇心。',
      },
      {
        id: 'network', label: '建立经验分享与互助网络',
        description: '一次性支出 2 万，把经验转化为可靠的关系支持。',
        hints: { money: '一次性财富 −2万', warmth: '温度 +13', growth: '成长 +6' }, negative: true,
        effects: [{ type: 'cash', amount: -20000 }, { type: 'warmth', amount: 13 }, { type: 'growth', amount: 6 }, { type: 'flag', flag: 'family' }],
        scene: 'endWarm', after: '你开始帮助后来者，也让多年经验继续在别人身上生长。',
      },
    ],
  },
];

export const WW_SCHEDULE_LATER_BY_ID = new Map(WW_SCHEDULE_LATER_EVENTS.map((event) => [event.id, event]));
