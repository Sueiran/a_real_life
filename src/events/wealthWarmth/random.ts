import type { WWEvent } from '../../simulation/wealthWarmthTypes';

const employed: WWEvent['when'] = { type: 'employment', values: ['entry', 'fulltime', 'flexible', 'business'] };

export const WW_RANDOM_EVENTS: readonly WWEvent[] = [
  {
    id: 'startup', minAge: 22, maxAge: 45, tag: '际遇', title: '老友的创业邀约',
    description: '朋友拿出一份商业计划书。你可以只出资、不辞职，三年后检验投资与合作关系。',
    when: employed,
    choices: [
      {
        id: 'invest', label: '投入 8 万，成为合伙人',
        description: '一次性投资 8 万，不修改工资；三年后揭晓创业结果。',
        hints: { money: '一次性财富 −8万', warmth: '温度不变', growth: '成长 +8', future: '3 年后 · 创业结果' }, negative: true,
        effects: [
          { type: 'cash', amount: -80000 }, { type: 'growth', amount: 8 }, { type: 'flag', flag: 'career' },
          { type: 'echo', echo: { years: 3, title: '创业账本揭晓', hint: '3 年后 · 创业结果', outcomes: [
            { probability: 0.4, text: '公司完成融资，你收回 24 万，朋友也第一时间与你分享好消息。', scene: 'endBoth', effects: [{ type: 'cash', amount: 240000 }, { type: 'warmth', amount: 4 }, { type: 'growth', amount: 4 }] },
            { probability: 0.35, text: '公司平稳退出，你拿回本金，也获得了完整的项目经验。', scene: 'single', effects: [{ type: 'cash', amount: 80000 }, { type: 'growth', amount: 5 }] },
            { probability: 0.25, text: '项目失败，本金归零；你们为责任争执过，最终仍把边界说清楚。', scene: 'endFire', effects: [{ type: 'warmth', amount: -3 }, { type: 'growth', amount: 6 }] },
          ] } },
        ],
        scene: 'promoYes', after: '你签下合伙协议，把一部分积蓄交给未来。',
      },
      {
        id: 'decline', label: '婉拒投资，继续支持朋友',
        description: '不承担本金风险，也不影响彼此关系。',
        hints: { money: '财富不变', warmth: '温度 +3', growth: '成长 +3' },
        effects: [{ type: 'warmth', amount: 3 }, { type: 'growth', amount: 3 }],
        scene: 'promoNo', after: '你坦白自己的风险边界，朋友尊重了你的选择。',
      },
    ],
  },
  {
    id: 'course', minAge: 22, maxAge: 44, tag: '际遇', title: '一张在职进修通知书',
    description: '课程一次性收费 6 万，不会形成永久学费。它可能在两年后转化为长期加薪，也可能只改变你的方向。',
    when: employed,
    choices: [
      {
        id: 'enroll', label: '投入 6 万，系统进修',
        description: '一次性支出；两年后检验学习成果。',
        hints: { money: '一次性财富 −6万', warmth: '温度不变', growth: '成长 +13', future: '2 年后 · 学习回报' }, negative: true,
        effects: [
          { type: 'cash', amount: -60000 }, { type: 'growth', amount: 13 }, { type: 'flag', flag: 'self' },
          { type: 'echo', echo: { years: 2, title: '进修后的新机会', hint: '2 年后 · 学习回报', outcomes: [
            { probability: 0.75, text: '能力被新的岗位看见，长期基础收入提升 22%。', scene: 'promoYes', effects: [{ type: 'incomeMult', factor: 1.22 }, { type: 'growth', amount: 4 }] },
            { probability: 0.25, text: '学习没有直接加薪，却让你找到更愿意长期投入的方向。', scene: 'single', effects: [{ type: 'growth', amount: 12 }, { type: 'warmth', amount: 3 }] },
          ] } },
        ],
        scene: 'single', after: '你把一部分周末交给课程，费用只发生这一次。',
      },
      {
        id: 'self', label: '暂不缴费，选择低成本自学',
        description: '不发生课程支出，成长较慢，也保留更多生活时间。',
        hints: { money: '财富不变', warmth: '温度 +4', growth: '成长 +5' },
        effects: [{ type: 'warmth', amount: 4 }, { type: 'growth', amount: 5 }],
        scene: 'promoNo', after: '你用公开资料和自己的节奏继续前进。',
      },
    ],
  },
  {
    id: 'health', minAge: 28, maxAge: 52, tag: '危机', title: '体检报告上的红字',
    description: '医生建议调整作息。休养只持续一年，继续冲刺的收入也只持续两年，不会变成永久状态。',
    choices: [
      {
        id: 'rest', label: '休养一年，重新安排作息',
        description: '基础收入 ×0.9，仅持续 1 年；到期自动恢复，成长与关系得到改善。',
        hints: { money: '收入 ×0.9 · 持续1年', warmth: '温度 +6', growth: '成长 +9', future: '2 年后 · 健康回响' },
        effects: [
          { type: 'warmth', amount: 6 }, { type: 'growth', amount: 9 }, { type: 'flag', flag: 'self' },
          { type: 'term', term: { id: 'healthRest', label: '健康休养减薪', years: 1, incomeMult: 0.9 } },
          { type: 'echo', echo: { years: 2, title: '休养后的复查', hint: '2 年后 · 健康回响', outcomes: [
            { probability: 1, text: '指标恢复正常。减薪早已结束，你保留了更可持续的生活习惯。', scene: 'promoNo', effects: [{ type: 'warmth', amount: 4 }, { type: 'growth', amount: 6 }] },
          ] } },
        ],
        scene: 'hospitalSelf', after: '你把休养限制在明确的一年，重新学习按时吃饭和睡觉。',
      },
      {
        id: 'sprint', label: '冲刺两年，接下额外项目',
        description: '每年额外收入 3 万，仅持续 2 年；健康与相处时间承担明确代价。',
        hints: { money: '收入 +3万/年×2年', warmth: '温度 −5', growth: '成长 +5', future: '2 年后 · 健康代价' }, negative: true,
        effects: [
          { type: 'warmth', amount: -5 }, { type: 'growth', amount: 5 }, { type: 'flag', flag: 'career' },
          { type: 'term', term: { id: 'healthSprint', label: '额外项目收入', years: 2, income: 30000 } },
          { type: 'echo', echo: { years: 2, title: '身体开出的账单', hint: '2 年后 · 健康代价', outcomes: [
            { probability: 0.65, text: '身体迫使你停下来，一次性治疗与休养花去 10 万。', scene: 'hospitalSelf', effects: [{ type: 'cash', amount: -100000 }, { type: 'growth', amount: -5 }] },
            { probability: 0.35, text: '几次小病及时提醒了你，一次性治疗和调整花去 3 万。', scene: 'hospitalCare', effects: [{ type: 'cash', amount: -30000 }, { type: 'growth', amount: 3 }] },
          ] } },
        ],
        scene: 'promoYes', after: '你接下两年的额外项目，收入到期自动停止，身体账单却可能随后到来。',
      },
    ],
  },
  {
    id: 'journey', minAge: 20, maxAge: 54, tag: '际遇', title: '搁置多年的远行',
    description: '你可以独自出发，也可以与重要的人同行。它是一笔一次性消费，也可能在三年后带来新机会。',
    choices: [
      {
        id: 'travel', label: '花 5 万，认真出发一次',
        description: '一次性支出，提升关系与成长；三年后揭晓旅途回响。',
        hints: { money: '一次性财富 −5万', warmth: '温度 +10', growth: '成长 +7', future: '3 年后 · 旅途回响' }, negative: true,
        effects: [
          { type: 'cash', amount: -50000 }, { type: 'warmth', amount: 10 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'self' },
          { type: 'echo', echo: { years: 3, title: '远行带回来的东西', hint: '3 年后 · 旅途回响', outcomes: [
            { probability: 0.5, text: '旅途灵感变成长期合作，基础年薪增加 1.5 万。', scene: 'endBoth', effects: [{ type: 'incomeAdd', amount: 15000 }, { type: 'growth', amount: 4 }] },
            { probability: 0.5, text: '旅行没有变现，却成了你与重要的人反复讲起的共同记忆。', scene: 'endWarm', effects: [{ type: 'warmth', amount: 7 }, { type: 'growth', amount: 7 }] },
          ] } },
        ],
        scene: 'weddingSimple', after: '你终于出发，山海不再只是手机里的图片。',
      },
      {
        id: 'stay', label: '今年不出发，先做附近的探索',
        description: '不支付远行费用，也不扣关系温度；保留一点低成本的新鲜感。',
        hints: { money: '财富不变', warmth: '温度 +2', growth: '成长 +3' },
        effects: [{ type: 'warmth', amount: 2 }, { type: 'growth', amount: 3 }],
        scene: 'single', after: '你没有出发去远方，但重新走了一遍生活的城市。',
      },
    ],
  },
  {
    id: 'sidejob', minAge: 22, maxAge: 43, tag: '两难', title: '下班后的第二份事业',
    description: '副业每年增加 4 万，只持续 3 年。第二年可以复盘，提前结束或转为长期事业。',
    when: { type: 'all', conditions: [employed, { type: 'noTerm', id: 'sidejob' }] },
    choices: [
      {
        id: 'take', label: '接下限期三年的副业',
        description: '副业收入 +4 万/年，持续 3 年；减少部分自由时间。',
        hints: { money: '副业 +4万/年×3年', warmth: '温度 −3', growth: '成长 +8', future: '3 年后 · 副业成败' }, negative: true,
        effects: [
          { type: 'warmth', amount: -3 }, { type: 'growth', amount: 8 }, { type: 'flag', flag: 'career' },
          { type: 'term', term: { id: 'sidejob', label: '限期副业', years: 3, income: 40000 } },
          { type: 'schedule', schedules: [{ eventId: 'sidejobReview', afterYears: 2 }] },
          { type: 'echo', echo: { years: 3, title: '副业的最终账本', hint: '3 年后 · 副业成败', outcomes: [
            { probability: 0.5, text: '副业完成大客户项目，一次性再带来 15 万收益。', scene: 'endBoth', effects: [{ type: 'cash', amount: 150000 }, { type: 'growth', amount: 5 }] },
            { probability: 0.5, text: '合作中止产生 4 万一次性损失，但你及时止损，也积累了经验。', scene: 'endFire', effects: [{ type: 'cash', amount: -40000 }, { type: 'growth', amount: 7 }] },
          ] } },
        ],
        scene: 'promoYes', after: '你接下限期副业，第二年还可以重新决定是否继续。',
      },
      {
        id: 'decline', label: '不接，把时间留给生活与学习',
        description: '不增加收入，也不默认关系受损；保留自我成长空间。',
        hints: { money: '收入不变', warmth: '温度 +5', growth: '成长 +6' },
        effects: [{ type: 'warmth', amount: 5 }, { type: 'growth', amount: 6 }, { type: 'flag', flag: 'self' }],
        scene: 'promoNo', after: '你保留工作之外的时间，用来休息、相处或学习。',
      },
    ],
  },
  {
    id: 'loan', minAge: 22, maxAge: 52, tag: '际遇', title: '朋友开口借钱',
    description: '一位老朋友想借 5 万周转。借款是一次性支出，归还或失约会在三年后揭晓。',
    choices: [
      {
        id: 'lend', label: '借出 5 万，帮朋友渡难关',
        description: '一次性支出；三年后揭晓借款结果。',
        hints: { money: '一次性财富 −5万', warmth: '温度 +5', growth: '成长 +2', future: '3 年后 · 借款结果' }, negative: true,
        effects: [
          { type: 'cash', amount: -50000 }, { type: 'warmth', amount: 5 }, { type: 'growth', amount: 2 }, { type: 'flag', flag: 'family' },
          { type: 'echo', echo: { years: 3, title: '那张借条有了下文', hint: '3 年后 · 借款结果', outcomes: [
            { probability: 0.7, text: '朋友归还 6.5 万，也认真感谢了你曾经的信任。', scene: 'endWarm', effects: [{ type: 'cash', amount: 65000 }, { type: 'warmth', amount: 4 }] },
            { probability: 0.3, text: '钱没有回来，你最终停止追讨，也重新学会了关系中的边界。', scene: 'single', effects: [{ type: 'warmth', amount: -4 }, { type: 'growth', amount: 5 }] },
          ] } },
        ],
        scene: 'hospitalSelf', after: '你把转账和一句「慢慢来」发了过去。',
      },
      {
        id: 'decline', label: '坦诚拒绝，帮助朋友寻找别的资源',
        description: '不借出本金，仍通过信息和时间提供支持。',
        hints: { money: '财富不变', warmth: '温度 +2', growth: '成长 +3' },
        effects: [{ type: 'warmth', amount: 2 }, { type: 'growth', amount: 3 }],
        scene: 'single', after: '你没有出钱，但花了一个晚上帮朋友梳理其他解决办法。',
      },
    ],
  },
  {
    id: 'market', minAge: 22, maxAge: 55, tag: '危机', title: '市场突然下跌',
    description: '离场会立即产生一次性损失，持有则把结果交给两年后的市场。',
    when: { type: 'wealthMin', amount: 100000 },
    choices: [
      {
        id: 'sell', label: '立刻离场，接受 8% 损失',
        description: '当前资产一次性 ×0.92，之后不再承担这次波动。',
        hints: { money: '一次性资产 ×0.92', warmth: '温度 +2', growth: '成长 +3' }, negative: true,
        effects: [{ type: 'wealthMult', factor: 0.92 }, { type: 'warmth', amount: 2 }, { type: 'growth', amount: 3 }],
        scene: 'endFire', after: '你按下卖出键，资产变小了，但风险也到此为止。',
      },
      {
        id: 'hold', label: '继续持有，等待周期反转',
        description: '当前不修改资产；两年后统一结算涨跌。',
        hints: { money: '资产暂不变', warmth: '温度不变', growth: '成长 +4', future: '2 年后 · 投资结果' },
        effects: [
          { type: 'growth', amount: 4 },
          { type: 'echo', echo: { years: 2, title: '市场走完一轮周期', hint: '2 年后 · 投资结果', outcomes: [
            { probability: 0.55, text: '市场反弹，当前资产一次性增长 15%。', scene: 'endBoth', effects: [{ type: 'wealthMult', factor: 1.15 }, { type: 'warmth', amount: 3 }] },
            { probability: 0.45, text: '下跌持续，当前资产一次性缩水 12%，你重新检查了风险边界。', scene: 'endFire', effects: [{ type: 'wealthMult', factor: 0.88 }, { type: 'growth', amount: 4 }] },
          ] } },
        ],
        scene: 'single', after: '你关掉行情软件，等待一个明确的周期结果。',
      },
    ],
  },
  {
    id: 'community', minAge: 20, maxAge: 54, tag: '际遇', title: '社区里的一盏灯',
    description: '社区需要长期帮扶。参与是一次性捐助加时间投入，不会形成永久支出。',
    choices: [
      {
        id: 'join', label: '捐出 3 万，并成为志愿者',
        description: '一次性支出；四年后揭晓善意以何种方式回来。',
        hints: { money: '一次性财富 −3万', warmth: '温度 +9', growth: '成长 +6', future: '4 年后 · 善意回响' }, negative: true,
        effects: [
          { type: 'cash', amount: -30000 }, { type: 'warmth', amount: 9 }, { type: 'growth', amount: 6 }, { type: 'flag', flag: 'family' },
          { type: 'echo', echo: { years: 4, title: '善意绕了一圈', hint: '4 年后 · 善意回响', outcomes: [
            { probability: 0.45, text: '志愿伙伴介绍长期合作，基础年薪增加 2.5 万。', scene: 'endBoth', effects: [{ type: 'incomeAdd', amount: 25000 }, { type: 'warmth', amount: 4 }] },
            { probability: 0.55, text: '你帮助过的人也开始帮助别人，社区成为可靠的支持网络。', scene: 'endWarm', effects: [{ type: 'warmth', amount: 9 }, { type: 'growth', amount: 5 }] },
          ] } },
        ],
        scene: 'endWarm', after: '你认识了楼道里许多从前只点头示意的人。',
      },
      {
        id: 'once', label: '只做一次志愿服务，不捐款',
        description: '不发生支出，用较少时间建立新的联系。',
        hints: { money: '财富不变', warmth: '温度 +4', growth: '成长 +3' },
        effects: [{ type: 'warmth', amount: 4 }, { type: 'growth', amount: 3 }],
        scene: 'promoNo', after: '你贡献了一个下午，也为自己的生活打开一扇小窗。',
      },
    ],
  },
  {
    id: 'hobby', minAge: 19, maxAge: 55, tag: '际遇', title: '重拾被遗忘的爱好',
    description: '课程每年 1.2 万，只持续 3 年。到期自动停止，不会成为永久负担。',
    choices: [
      {
        id: 'course', label: '学习三年，给热爱一个正式位置',
        description: '每年支出 1.2 万，持续 3 年；三年后揭晓创作回响。',
        hints: { money: '课程 −1.2万/年×3年', warmth: '温度 +8', growth: '成长 +12', future: '3 年后 · 热爱回响' }, negative: true,
        effects: [
          { type: 'warmth', amount: 8 }, { type: 'growth', amount: 12 }, { type: 'flag', flag: 'self' },
          { type: 'term', term: { id: 'hobbyCourse', label: '兴趣课程', years: 3, expense: 12000 } },
          { type: 'echo', echo: { years: 3, title: '热爱结出了果实', hint: '3 年后 · 热爱回响', outcomes: [
            { probability: 0.3, text: '作品获得一次性 10 万合作收入，课程费用也已到期。', scene: 'endBoth', effects: [{ type: 'cash', amount: 100000 }, { type: 'warmth', amount: 5 }, { type: 'growth', amount: 6 }] },
            { probability: 0.7, text: '爱好没有变现，但带来了朋友、作品和更稳定的自我认同。', scene: 'endWarm', effects: [{ type: 'warmth', amount: 7 }, { type: 'growth', amount: 10 }] },
          ] } },
        ],
        scene: 'single', after: '每周有了一个不谈绩效的晚上，课程会在三年后结束。',
      },
      {
        id: 'free', label: '不报名，用免费资源偶尔创作',
        description: '不增加持续支出，成长较慢但没有任何关系惩罚。',
        hints: { money: '财富不变', warmth: '温度 +2', growth: '成长 +4' },
        effects: [{ type: 'warmth', amount: 2 }, { type: 'growth', amount: 4 }],
        scene: 'single', after: '你没有正式上课，但仍给热爱留了一个角落。',
      },
    ],
  },
  {
    id: 'familytrip', minAge: 40, maxAge: 55, tag: '家庭', title: '带父母看看远方',
    description: '无论你是否拥有伴侣或孩子，都可以安排一次与父母的共同旅行。',
    choices: [
      {
        id: 'travel', label: '花 8 万，安排一次共同旅行',
        description: '一次性支出；三年后揭晓亲情回响。',
        hints: { money: '一次性财富 −8万', warmth: '温度 +12', growth: '成长 +5', future: '3 年后 · 亲情回响' }, negative: true,
        effects: [
          { type: 'cash', amount: -80000 }, { type: 'warmth', amount: 12 }, { type: 'growth', amount: 5 }, { type: 'flag', flag: 'family' },
          { type: 'echo', echo: { years: 3, title: '相册被重新翻开', hint: '3 年后 · 亲情回响', outcomes: [
            { probability: 1, text: '那趟旅行成了常翻看的相册，一些没说出口的爱有了形状。', scene: 'endWarm', effects: [{ type: 'warmth', amount: 8 }, { type: 'growth', amount: 3 }] },
          ] } },
        ],
        scene: 'weddingSimple', after: '你负责拍照，也负责按照父母的节奏慢慢走。',
      },
      {
        id: 'plan', label: '转 2 万，并帮父母做好行程',
        description: '一次性支出更少，用规划和时间表达关心。',
        hints: { money: '一次性财富 −2万', warmth: '温度 +5', growth: '成长 +3' }, negative: true,
        effects: [{ type: 'cash', amount: -20000 }, { type: 'warmth', amount: 5 }, { type: 'growth', amount: 3 }],
        scene: 'hospitalCare', after: '你没有只转账，也把交通、住宿和紧急联系人逐项安排好。',
      },
    ],
  },
  {
    id: 'layoff', minAge: 35, maxAge: 52, tag: '危机', title: '公司裁员名单',
    description: '你可以拿补偿进入两年转型期，也可以留下进行两年冲刺。两条路都有后续调整。',
    when: { type: 'employment', values: ['entry', 'fulltime'] },
    choices: [
      {
        id: 'leave', label: '拿 10 万补偿，离开并重新就业',
        description: '补偿一次性到账；转型期没有固定工资，两年后出现重新就业事件。',
        hints: { money: '补偿 +10万 · 转型期工资为0', warmth: '温度 +6', growth: '成长 +10' },
        effects: [{ type: 'cash', amount: 100000 }, { type: 'incomeSet', amount: 0 }, { type: 'warmth', amount: 6 }, { type: 'growth', amount: 10 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { employment: 'none' } }, { type: 'schedule', schedules: [{ eventId: 'reemployment', afterYears: 2 }] }],
        scene: 'promoNo', after: '你交还工牌，用两年转型期换取重新选择的机会。',
      },
      {
        id: 'stay', label: '留下冲刺两年，再决定去留',
        description: '基础收入 ×1.1，仅持续 2 年；两年后揭晓长期结果。',
        hints: { money: '收入 ×1.1 · 持续2年', warmth: '温度 −4', growth: '成长 +7', future: '2 年后 · 职场结果' }, negative: true,
        effects: [
          { type: 'warmth', amount: -4 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'career' },
          { type: 'term', term: { id: 'layoffSprint', label: '裁员后冲刺', years: 2, incomeMult: 1.1 } },
          { type: 'echo', echo: { years: 2, title: '裁员后的竞争结果', hint: '2 年后 · 职场结果', outcomes: [
            { probability: 0.5, text: '你赢得长期位置，基础收入永久提升 20%；限期冲刺加成已结束。', scene: 'promoYes', effects: [{ type: 'incomeMult', factor: 1.2 }, { type: 'growth', amount: 5 }] },
            { probability: 0.5, text: '下一轮调整让你离开岗位，工资暂时归零；一年后将出现重新就业选择。', scene: 'single', effects: [{ type: 'incomeSet', amount: 0 }, { type: 'growth', amount: 8 }, { type: 'set', values: { employment: 'none' } }, { type: 'schedule', schedules: [{ eventId: 'reemployment', afterYears: 1 }] }] },
          ] } },
        ],
        scene: 'promoYes', after: '你接下两年的高强度安排，期满后的长期位置仍不确定。',
      },
    ],
  },
  {
    id: 'mentor', minAge: 24, maxAge: 48, tag: '际遇', title: '经验可以怎样传递？',
    description: '你可以花时间指导后来者，也可以付费寻找一位导师。两种选择分别偏向关系网络与个人成长。',
    when: employed,
    choices: [
      {
        id: 'mentor', label: '成为导师，建立长期同行关系',
        description: '不修改工资；三年后可能获得合作机会或更深的支持网络。',
        hints: { money: '财富不变', warmth: '温度 +8', growth: '成长 +8', future: '3 年后 · 同行回响' },
        effects: [
          { type: 'warmth', amount: 8 }, { type: 'growth', amount: 8 }, { type: 'flag', flag: 'family' },
          { type: 'echo', echo: { years: 3, title: '同行者带来新消息', hint: '3 年后 · 同行回响', outcomes: [
            { probability: 0.5, text: '曾经的同行者介绍了长期合作，基础年薪增加 2 万。', scene: 'endBoth', effects: [{ type: 'incomeAdd', amount: 20000 }, { type: 'warmth', amount: 4 }] },
            { probability: 0.5, text: '你们没有商业合作，却成为能够彼此托付的重要朋友。', scene: 'endWarm', effects: [{ type: 'warmth', amount: 10 }, { type: 'growth', amount: 5 }] },
          ] } },
        ],
        scene: 'endWarm', after: '你开始分享自己的经验，也从年轻人的问题里看见新的世界。',
      },
      {
        id: 'learn', label: '花 1 万寻找导师，系统补短板',
        description: '一次性支出，快速积累个人能力，不承诺必然加薪。',
        hints: { money: '一次性财富 −1万', warmth: '温度不变', growth: '成长 +15' }, negative: true,
        effects: [{ type: 'cash', amount: -10000 }, { type: 'growth', amount: 15 }, { type: 'flag', flag: 'self' }],
        scene: 'single', after: '你带着具体问题求教，少走了一些独自摸索的弯路。',
      },
    ],
  },
];
