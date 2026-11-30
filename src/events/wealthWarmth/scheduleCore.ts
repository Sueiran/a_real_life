import type { WWCondition, WWEvent } from '../../simulation/wealthWarmthTypes';

const employed: WWCondition = { type: 'employment', values: ['entry', 'fulltime', 'flexible', 'business'] };

export const WW_SCHEDULE_CORE_EVENTS: readonly WWEvent[] = [
  {
    id: 'path18', tag: '起点', title: '十八岁，走向哪一条路？', age: 18,
    description: '你刚成年，有 3 万积蓄，没有固定工资。升学、职业技能或直接就业，会开启不同的后续事件。',
    choices: [
      {
        id: 'college', label: '读本科，保留更长的探索期',
        description: '家庭一次性支持 6 万；学费每年 1.8 万，持续 4 年。毕业后解锁本科岗位机会。',
        hints: { money: '支持 +6万 · 学费 −1.8万/年×4年', warmth: '温度 +2', growth: '成长 +6' },
        effects: [
          { type: 'cash', amount: 60000 }, { type: 'warmth', amount: 2 }, { type: 'growth', amount: 6 },
          { type: 'flag', flag: 'self' },
          { type: 'set', values: { education: 'college', studying: true, studyUntil: 22 } },
          { type: 'term', term: { id: 'tuition', label: '本科学费', years: 4, expense: 18000 } },
          { type: 'schedule', schedules: [{ eventId: 'collegeProject', afterYears: 2 }, { eventId: 'graduateCollege', afterYears: 4 }] },
        ],
        scene: 'single', after: '你拖着行李走进校园。未来四年没有固定工资，但有时间试探自己的方向。',
      },
      {
        id: 'vocational', label: '学习职业技能，尽早进入行业',
        description: '家庭一次性支持 4 万；学费每年 1.2 万，持续 2 年。毕业后解锁技术岗位机会。',
        hints: { money: '支持 +4万 · 学费 −1.2万/年×2年', warmth: '温度 +2', growth: '成长 +8' },
        effects: [
          { type: 'cash', amount: 40000 }, { type: 'warmth', amount: 2 }, { type: 'growth', amount: 8 },
          { type: 'flag', flag: 'self' },
          { type: 'set', values: { education: 'vocational', studying: true, studyUntil: 20 } },
          { type: 'term', term: { id: 'tuition', label: '职业技能学费', years: 2, expense: 12000 } },
          { type: 'schedule', schedules: [{ eventId: 'graduateVocational', afterYears: 2 }] },
        ],
        scene: 'single', after: '你选择了更短的学习路径，课程直接连着真实的工具和行业。',
      },
      {
        id: 'direct', label: '直接就业，先挣第一份工资',
        description: '长期年薪 4.5 万、基本支出升至每年 1.8 万；之后有租房、城市和进修机会。',
        hints: { money: '长期收入 4.5万/年 · 支出 1.8万/年', warmth: '温度不变', growth: '成长 +4' },
        effects: [
          { type: 'incomeSet', amount: 45000 }, { type: 'expenseSet', amount: 18000 },
          { type: 'growth', amount: 4 }, { type: 'flag', flag: 'career' },
          { type: 'set', values: { education: 'direct', studying: false, employment: 'entry' } },
          { type: 'schedule', schedules: [
            { eventId: 'rent', afterYears: 1 }, { eventId: 'directFirstJob', afterYears: 2 },
            { eventId: 'cityChoice', afterYears: 3 }, { eventId: 'romance', afterYears: 4 },
          ] },
        ],
        scene: 'promoYes', after: '你拿到第一份录用通知。工资不高，但从下一年起，每一笔收入都真正属于自己。',
      },
    ],
  },
  {
    id: 'studentPartTime', tag: '青年', title: '课余时间怎么安排？', age: 19,
    description: '学费和生活费正在消耗积蓄。兼职可以缓解现金流，专注学习则可能换来奖学金和能力积累。',
    when: { type: 'studying', value: true },
    choices: [
      {
        id: 'work', label: '做校园兼职，补贴到毕业',
        description: '每年增加 1.2 万收入，仅在剩余学年有效，毕业自动结束。',
        hints: { money: '兼职 +1.2万/年 · 至毕业', warmth: '温度 +2', growth: '成长 +4' },
        effects: [
          { type: 'growth', amount: 4 }, { type: 'warmth', amount: 2 },
          { type: 'term', term: { id: 'studentWork', label: '校园兼职', untilStudyEnd: true, income: 12000 } },
        ],
        scene: 'promoYes', after: '你排好课程和班表，开始用课余时间补贴生活。',
      },
      {
        id: 'study', label: '暂不做兼职，投入学习与社团',
        description: '不增加收入，专注成长；两年后可能获得奖学金或珍贵的同伴关系。',
        hints: { money: '收入不变', warmth: '温度不变', growth: '成长 +12', future: '2 年后 · 学习收获' },
        effects: [
          { type: 'growth', amount: 12 }, { type: 'flag', flag: 'self' },
          { type: 'echo', echo: { years: 2, title: '专注学习的回音', hint: '2 年后 · 学习收获', outcomes: [
            { probability: 0.6, text: '你拿到 1.2 万奖学金，也形成了更扎实的学习方法。', scene: 'endBoth', effects: [{ type: 'cash', amount: 12000 }, { type: 'growth', amount: 5 }] },
            { probability: 0.4, text: '奖学金没有落到你头上，但社团里的朋友成了长期的同行者。', scene: 'endWarm', effects: [{ type: 'warmth', amount: 8 }, { type: 'growth', amount: 5 }] },
          ] } },
        ],
        scene: 'single', after: '你把课余时间交给图书馆和社团，账户紧张一些，世界却更大了一点。',
      },
    ],
  },
  {
    id: 'collegeProject', tag: '青年', title: '大学里的一次真正选择',
    description: '你可以加入需要付费和实践的研究项目，也可以把精力投入学生组织与公共活动。',
    when: { type: 'all', conditions: [{ type: 'education', value: 'college' }, { type: 'studying', value: true }] },
    choices: [
      {
        id: 'research', label: '投入 1 万做研究项目',
        description: '一次性支出 1 万；毕业后检验项目经历能否转化为长期职业机会。',
        hints: { money: '财富 −1万', warmth: '温度不变', growth: '成长 +12', future: '3 年后 · 职业转化' },
        negative: true,
        effects: [
          { type: 'cash', amount: -10000 }, { type: 'growth', amount: 12 }, { type: 'flag', flag: 'self' },
          { type: 'echo', echo: { years: 3, title: '项目经历进入简历', hint: '3 年后 · 职业转化', outcomes: [
            { probability: 0.75, text: '项目经历帮助你获得更好的岗位，长期年薪增加 2.5 万。', scene: 'promoYes', effects: [{ type: 'incomeAdd', amount: 25000 }, { type: 'growth', amount: 4 }] },
            { probability: 0.25, text: '项目没有直接加薪，却让你确认了真正愿意长期投入的方向。', scene: 'endWarm', effects: [{ type: 'growth', amount: 10 }, { type: 'warmth', amount: 3 }] },
          ] } },
        ],
        scene: 'single', after: '你第一次把课堂知识用在真实问题上。',
      },
      {
        id: 'community', label: '投入学生组织与公共活动',
        description: '不增加学费，建立跨越校园的关系网络。',
        hints: { money: '财富不变', warmth: '温度 +9', growth: '成长 +5' },
        effects: [{ type: 'warmth', amount: 9 }, { type: 'growth', amount: 5 }, { type: 'flag', flag: 'family' }],
        scene: 'promoNo', after: '你认识了一群与成绩无关、愿意彼此支持的朋友。',
      },
    ],
  },
  {
    id: 'directFirstJob', tag: '青年', title: '第一份工作站稳之后',
    description: '你已经熟悉基本工作。接下来可以补技能、短期冲刺，或保住更可持续的节奏。',
    when: { type: 'education', value: 'direct' },
    choices: [
      {
        id: 'certificate', label: '花 8 千考取职业证书',
        description: '一次性支出；两年后检验证书能否带来长期加薪。',
        hints: { money: '财富 −0.8万', warmth: '温度不变', growth: '成长 +12', future: '2 年后 · 技能回报' },
        negative: true,
        effects: [
          { type: 'cash', amount: -8000 }, { type: 'growth', amount: 12 }, { type: 'flag', flag: 'self' },
          { type: 'echo', echo: { years: 2, title: '证书变成新的机会', hint: '2 年后 · 技能回报', outcomes: [
            { probability: 0.8, text: '证书与实践经验相互配合，长期年薪增加 2.5 万。', scene: 'promoYes', effects: [{ type: 'incomeAdd', amount: 25000 }, { type: 'growth', amount: 4 }] },
            { probability: 0.2, text: '证书没有立刻加薪，但你借此确认了下一步需要补的能力。', scene: 'single', effects: [{ type: 'growth', amount: 8 }] },
          ] } },
        ],
        scene: 'single', after: '你把下班后的部分时间留给了课程和练习。',
      },
      {
        id: 'sprint', label: '冲刺两年，接受更多任务',
        description: '基础收入 ×1.25，仅持续 2 年；休息和相处时间会减少。',
        hints: { money: '收入 ×1.25 · 持续2年', warmth: '温度 −3', growth: '成长 +5' },
        negative: true,
        effects: [
          { type: 'growth', amount: 5 }, { type: 'warmth', amount: -3 }, { type: 'flag', flag: 'career' },
          { type: 'term', term: { id: 'earlySprint', label: '职场冲刺', years: 2, incomeMult: 1.25 } },
        ],
        scene: 'promoYes', after: '你接下更多任务，这份加薪只持续两年，之后需要重新选择。',
      },
      {
        id: 'stable', label: '保持稳定，建立工作之外的支点',
        description: '工资不变，把成长分散到朋友、兴趣和身体健康。',
        hints: { money: '收入不变', warmth: '温度 +5', growth: '成长 +5' },
        effects: [{ type: 'warmth', amount: 5 }, { type: 'growth', amount: 5 }, { type: 'flag', flag: 'family' }],
        scene: 'promoNo', after: '你没有把全部筹码押在一份工作上，生活多了几个稳固支点。',
      },
    ],
  },
  {
    id: 'graduateCollege', tag: '毕业', title: '本科毕业后的第一份工作',
    description: '四年学习结束，限期学费已经完成最后一次扣款。你需要选择职业起点，也开始独立安排居住和生活。',
    when: { type: 'education', value: 'college' },
    effect: [
      { type: 'set', values: { studying: false } },
      { type: 'schedule', schedules: [{ eventId: 'rent', afterYears: 1 }, { eventId: 'cityChoice', afterYears: 2 }, { eventId: 'romance', afterYears: 3 }] },
    ],
    choices: [
      {
        id: 'mature', label: '进入成熟企业，走稳定专业路线',
        description: '长期年薪 10.5 万，基本生活支出每年 2.4 万；房租另行选择。',
        hints: { money: '长期收入 10.5万/年 · 基本支出 2.4万/年', warmth: '温度不变', growth: '成长 +5' },
        effects: [{ type: 'incomeSet', amount: 105000 }, { type: 'expenseSet', amount: 24000 }, { type: 'growth', amount: 5 }, { type: 'flag', flag: 'career' }, { type: 'set', values: { employment: 'fulltime' } }],
        scene: 'promoYes', after: '你拿到正式工牌，开始积累可预期的专业经验。',
      },
      {
        id: 'growth', label: '加入成长型团队，承担更多不确定性',
        description: '长期年薪 8.5 万；三年后根据项目发展获得不同程度的长期加薪。',
        hints: { money: '长期收入 8.5万/年', warmth: '温度不变', growth: '成长 +13', future: '3 年后 · 职业跃迁' },
        effects: [
          { type: 'incomeSet', amount: 85000 }, { type: 'expenseSet', amount: 24000 }, { type: 'growth', amount: 13 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { employment: 'fulltime' } },
          { type: 'echo', echo: { years: 3, title: '成长型团队交出答卷', hint: '3 年后 · 职业跃迁', outcomes: [
            { probability: 0.7, text: '项目跑通了，你成为骨干，长期年薪增加 4.5 万。', scene: 'promoYes', effects: [{ type: 'incomeAdd', amount: 45000 }, { type: 'growth', amount: 6 }] },
            { probability: 0.3, text: '项目没有爆发，但你的能力被市场看见，长期年薪增加 2 万。', scene: 'single', effects: [{ type: 'incomeAdd', amount: 20000 }, { type: 'growth', amount: 10 }] },
          ] } },
        ],
        scene: 'single', after: '你选择了一个边界不那么清晰、但能快速学习的团队。',
      },
      {
        id: 'freelance', label: '成为自由职业者，换取时间自主权',
        description: '长期年收入 6.5 万，基本支出每年 2.4 万；收入较低，但能自主安排照护与创作。',
        hints: { money: '长期收入 6.5万/年', warmth: '温度 +4', growth: '成长 +12' },
        effects: [{ type: 'incomeSet', amount: 65000 }, { type: 'expenseSet', amount: 24000 }, { type: 'growth', amount: 12 }, { type: 'warmth', amount: 4 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { employment: 'flexible' } }],
        scene: 'promoNo', after: '你没有固定工位，时间由自己安排，也要自己承担波动。',
      },
    ],
  },
  {
    id: 'graduateVocational', tag: '毕业', title: '职业技能学习结束',
    description: '两年学习完成，限期学费已经完成最后一次扣款。你可以沿技术、服务管理或自由接单三个方向出发。',
    when: { type: 'education', value: 'vocational' },
    effect: [
      { type: 'set', values: { studying: false } },
      { type: 'schedule', schedules: [{ eventId: 'rent', afterYears: 1 }, { eventId: 'cityChoice', afterYears: 2 }, { eventId: 'romance', afterYears: 3 }] },
    ],
    choices: [
      {
        id: 'tech', label: '成为技术专员，继续打磨手艺',
        description: '长期年薪 9 万，基本生活支出每年 2.2 万；后续可走技术深造路线。',
        hints: { money: '长期收入 9万/年 · 基本支出 2.2万/年', warmth: '温度不变', growth: '成长 +9' },
        effects: [{ type: 'incomeSet', amount: 90000 }, { type: 'expenseSet', amount: 22000 }, { type: 'growth', amount: 9 }, { type: 'flag', flag: 'career' }, { type: 'set', values: { employment: 'fulltime' } }],
        scene: 'promoYes', after: '你凭一套扎实技能进入行业，经验开始变成真正的竞争力。',
      },
      {
        id: 'service', label: '进入服务管理，发挥沟通优势',
        description: '长期年薪 8 万，基本生活支出每年 2.2 万；更多的人际协作也带来新的关系支持。',
        hints: { money: '长期收入 8万/年 · 基本支出 2.2万/年', warmth: '温度 +6', growth: '成长 +6' },
        effects: [{ type: 'incomeSet', amount: 80000 }, { type: 'expenseSet', amount: 22000 }, { type: 'warmth', amount: 6 }, { type: 'growth', amount: 6 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { employment: 'fulltime' } }],
        scene: 'promoNo', after: '你在人与人的协作里找到自己的位置。',
      },
      {
        id: 'freelance', label: '自由接单，逐步积累个人客户',
        description: '长期年收入 6 万，基本生活支出每年 2.2 万；保留更灵活的生活安排。',
        hints: { money: '长期收入 6万/年 · 基本支出 2.2万/年', warmth: '温度 +3', growth: '成长 +12' },
        effects: [{ type: 'incomeSet', amount: 60000 }, { type: 'expenseSet', amount: 22000 }, { type: 'warmth', amount: 3 }, { type: 'growth', amount: 12 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { employment: 'flexible' } }],
        scene: 'single', after: '你从第一批客户开始，慢慢建立自己的口碑。',
      },
    ],
  },
  {
    id: 'rent', tag: '青年', title: '第一次决定住在哪里',
    description: '居住支出是长期变化，之后仍可通过换城市调整。独居、合租或与家人同住，各有不同的自由和支撑。',
    when: { type: 'all', conditions: [{ type: 'studying', value: false }, { type: 'housing', value: 'undecided' }] },
    choices: [
      {
        id: 'solo', label: '独立租房，保留完整私人空间',
        description: '长期每年增加 1.8 万房租，换取独立与自我探索空间。',
        hints: { money: '长期房租 −1.8万/年', warmth: '温度不变', growth: '成长 +7' },
        negative: true,
        effects: [{ type: 'expenseAdd', amount: 18000 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { housing: 'solo' } }],
        scene: 'single', after: '你拿到第一把属于自己的钥匙，房间不大，但可以按自己的方式生活。',
      },
      {
        id: 'shared', label: '与朋友合租，分摊成本也分享生活',
        description: '长期每年增加 9 千房租，同时获得稳定的朋友联系。',
        hints: { money: '长期房租 −0.9万/年', warmth: '温度 +6', growth: '成长 +4' },
        negative: true,
        effects: [{ type: 'expenseAdd', amount: 9000 }, { type: 'warmth', amount: 6 }, { type: 'growth', amount: 4 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { housing: 'shared' } }],
        scene: 'promoNo', after: '你们商量家务和账单，也在下班后分享各自的一天。',
      },
      {
        id: 'family', label: '与家人同住，暂时降低支出',
        description: '不新增房租，保留更多储蓄和相互陪伴；独立空间相对有限。',
        hints: { money: '不新增房租', warmth: '温度 +6', growth: '成长 +2' },
        effects: [{ type: 'warmth', amount: 6 }, { type: 'growth', amount: 2 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { housing: 'family' } }],
        scene: 'promoNo', after: '你省下了房租，也需要学习在亲密中保留边界。',
      },
    ],
  },
  {
    id: 'cityChoice', tag: '青年', title: '就业城市的选择',
    description: '新的工作机会摆在面前。城市变化会直接修改长期收入和支出；如果已有伴侣，还会出现异地安排。',
    when: employed,
    choices: [
      {
        id: 'metro', label: '去机会更多的大城市',
        description: '长期年薪 +3 万、生活支出 +2.4 万；成长机会更多，已有伴侣时需要另作异地安排。',
        hints: { money: '长期收入 +3万/年 · 支出 +2.4万/年', warmth: '温度不变', growth: '成长 +9' },
        effects: [
          { type: 'incomeAdd', amount: 30000 }, { type: 'expenseAdd', amount: 24000 }, { type: 'growth', amount: 9 }, { type: 'flag', flag: 'career' },
          { type: 'set', values: { city: 'metro' } },
          { type: 'schedule', schedules: [{ eventId: 'distancePlan', afterYears: 1, condition: { type: 'partner', value: true } }] },
        ],
        scene: 'promoYes', after: '你搬进新的城市，通勤路线和人生半径一起重画。',
      },
      {
        id: 'local', label: '留在熟悉城市，稳步积累',
        description: '长期年薪 +8 千、支出 +3 千，保留原有的亲友网络。',
        hints: { money: '长期收入 +0.8万/年 · 支出 +0.3万/年', warmth: '温度 +6', growth: '成长 +4' },
        effects: [{ type: 'incomeAdd', amount: 8000 }, { type: 'expenseAdd', amount: 3000 }, { type: 'warmth', amount: 6 }, { type: 'growth', amount: 4 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { city: 'local' } }],
        scene: 'promoNo', after: '你留下熟悉的生活网络，也继续寻找本地的成长空间。',
      },
      {
        id: 'remote', label: '转向远程工作，降低生活成本',
        description: '长期收入 ×0.85、长期支出 ×0.8；需要更强的自律，也获得地点自由。',
        hints: { money: '长期收入 ×0.85 · 长期支出 ×0.8', warmth: '温度 +3', growth: '成长 +10' },
        effects: [{ type: 'incomeMult', factor: 0.85 }, { type: 'expenseMult', factor: 0.8 }, { type: 'growth', amount: 10 }, { type: 'warmth', amount: 3 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { city: 'remote', employment: 'flexible' } }],
        scene: 'single', after: '你把工作地点装进行囊，开始学习不被办公室定义的生活。',
      },
    ],
  },
  {
    id: 'romance', tag: '青年', title: '亲密关系，还是一个人的远行？', minAge: 21, maxAge: 30,
    description: '你遇见了一个想进一步了解的人，也清楚自己同样珍视独处。无论哪种选择，都可以拥有完整的关系网络。',
    when: { type: 'all', conditions: [{ type: 'partner', value: false }, { type: 'relationshipDecided', value: false }] },
    choices: [
      {
        id: 'partner', label: '认真了解彼此，进入伴侣关系',
        description: '不预设婚姻或生育；之后会由你继续决定共同生活的形式。',
        hints: { money: '财富不变', warmth: '温度 +8', growth: '成长 +4' },
        effects: [
          { type: 'warmth', amount: 8 }, { type: 'growth', amount: 4 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { partner: true } },
          { type: 'schedule', schedules: [
            { eventId: 'distancePlan', afterYears: 1, condition: { type: 'all', conditions: [{ type: 'partner', value: true }, { type: 'city', value: 'metro' }] } },
            { eventId: 'commitment', afterYears: 3 },
          ] },
        ],
        scene: 'weddingSimple', after: '你们开始认真分享时间、计划与彼此的边界。',
      },
      {
        id: 'single', label: '不进入伴侣关系，经营自己与挚友圈',
        description: '不扣关系温度；个人成长更快，并解锁亲友与自选家庭事件。',
        hints: { money: '财富不变', warmth: '温度 +4', growth: '成长 +12' },
        effects: [{ type: 'warmth', amount: 4 }, { type: 'growth', amount: 12 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { relationshipDecided: true } }, { type: 'schedule', schedules: [{ eventId: 'chosenFamily', afterYears: 3 }] }],
        scene: 'single', after: '你没有把单身当作空缺，而是认真安排自己与世界的关系。',
      },
    ],
  },
  {
    id: 'distancePlan', tag: '关系', title: '异地之后，如何保持连接？',
    description: '城市选择让你和伴侣暂时分开。距离本身不决定关系好坏，真正重要的是沟通、成本与共同计划。',
    when: { type: 'all', conditions: [{ type: 'partner', value: true }, { type: 'city', value: 'metro' }] },
    choices: [
      {
        id: 'travel', label: '保留双城生活，固定见面',
        description: '每年交通支出 8 千，持续 3 年；用稳定沟通维持连接。',
        hints: { money: '交通 −0.8万/年×3年', warmth: '温度 +9', growth: '成长 +3' },
        negative: true,
        effects: [{ type: 'warmth', amount: 9 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'distanceTravel', label: '双城交通', years: 3, expense: 8000 } }],
        scene: 'weddingSimple', after: '你们把见面和深谈写进日程，距离有了明确的管理方式。',
      },
      {
        id: 'move', label: '用一年完成搬迁与团聚',
        description: '基础收入 ×0.9，仅持续 1 年，用于搬迁过渡；之后恢复原工资结构。',
        hints: { money: '收入 ×0.9 · 持续1年', warmth: '温度 +10', growth: '成长 +4' },
        effects: [{ type: 'warmth', amount: 10 }, { type: 'growth', amount: 4 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { city: 'local' } }, { type: 'term', term: { id: 'relocation', label: '团聚搬迁过渡', years: 1, incomeMult: 0.9 } }],
        scene: 'promoNo', after: '你们共同承担一年的过渡成本，把生活重新放回同一座城市。',
      },
      {
        id: 'end', label: '坦诚结束关系，保留朋友支持',
        description: '不进入婚姻和生育分支；个人成长提升，仍可获得完整结局。',
        hints: { money: '财富不变', warmth: '温度 −3', growth: '成长 +9' },
        negative: true,
        effects: [{ type: 'warmth', amount: -3 }, { type: 'growth', amount: 9 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { partner: false, relationshipDecided: true } }, { type: 'schedule', schedules: [{ eventId: 'chosenFamily', afterYears: 2 }] }],
        scene: 'single', after: '你们承认计划无法重合，也认真告别，而不是让沉默替你们决定。',
      },
    ],
  },
  {
    id: 'commitment', tag: '关系', title: '共同生活，需要怎样的承诺？',
    description: '你们开始讨论未来。结婚不是必选项，婚礼规模也不等于关系质量；每种形式都有不同的资源与回报。',
    when: { type: 'partner', value: true },
    effect: [
      { type: 'set', values: { commitmentDone: true } },
      { type: 'schedule', schedules: [{ eventId: 'familyPlan', afterYears: 2 }, { eventId: 'relationshipReview', afterYears: 4 }] },
    ],
    choices: [
      {
        id: 'simple', label: '旅行结婚或简单登记',
        description: '一次性支出 3 万，把更多积蓄留给共同生活。',
        hints: { money: '一次性财富 −3万', warmth: '温度 +10', growth: '成长 +3' },
        negative: true,
        effects: [{ type: 'cash', amount: -30000 }, { type: 'warmth', amount: 10 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { married: true } }],
        scene: 'weddingSimple', after: '你们用简单的方式确认承诺，把预算和注意力留给日常。',
      },
      {
        id: 'grand', label: '举办盛大婚礼，连接两个家庭与亲友网络',
        description: '一次性支出 15 万；独有回报在 2 年后到来，包括贺礼、家庭支持和长期合作机会。',
        hints: { money: '一次性财富 −15万', warmth: '温度 +8', growth: '成长 +4', future: '2 年后 · 盛大婚礼独有回报' },
        negative: true,
        effects: [
          { type: 'cash', amount: -150000 }, { type: 'warmth', amount: 8 }, { type: 'growth', amount: 4 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { married: true } },
          { type: 'echo', echo: { years: 2, title: '婚礼之后的支持网络', hint: '2 年后 · 盛大婚礼独有回报', outcomes: [
            { probability: 1, text: '两个家庭共同提供支持：贺礼与资助合计 9 万，亲友介绍的合作让长期年薪增加 2.5 万。', scene: 'endBoth', effects: [{ type: 'cash', amount: 90000 }, { type: 'incomeAdd', amount: 25000 }, { type: 'warmth', amount: 6 }, { type: 'growth', amount: 4 }] },
          ] } },
        ],
        scene: 'weddingGrand', after: '这场仪式连接了更广的亲友网络，它的独有价值需要时间来兑现。',
      },
      {
        id: 'unmarried', label: '不办理婚姻，继续以伴侣身份生活',
        description: '不产生婚礼费用，保留共同生活与生育选择；个人边界和空间更清晰。',
        hints: { money: '财富不变', warmth: '温度 +7', growth: '成长 +7' },
        effects: [{ type: 'warmth', amount: 7 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { married: false } }],
        scene: 'promoNo', after: '你们不需要一纸证书证明关系，而是继续讨论具体的责任与计划。',
      },
    ],
  },
  {
    id: 'familyPlan', tag: '关系', title: '是否把育儿写进未来？',
    description: '无论是否结婚，你们都可以讨论生育。孩子不是默认剧情，不生育也会解锁自己的关系与成长事件。',
    when: { type: 'partner', value: true },
    effect: [{ type: 'set', values: { familyPlanDone: true } }],
    choices: [
      {
        id: 'child', label: '迎接一个孩子',
        description: '一次性准备费用 2 万；基础抚养支出每年 2.4 万，持续 20 年。之后出现照护和教育选择。',
        hints: { money: '准备 −2万 · 抚养 −2.4万/年×20年', warmth: '温度 +10', growth: '成长 +3' },
        negative: true,
        effects: [
          { type: 'cash', amount: -20000 }, { type: 'warmth', amount: 10 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'set', values: { children: 1 } },
          { type: 'term', term: { id: 'childBasic', label: '子女基础抚养', years: 20, expense: 24000 } },
          { type: 'schedule', schedules: [{ eventId: 'childCare', afterYears: 1 }, { eventId: 'childSchool', afterYears: 6 }] },
        ],
        scene: 'babySelf', after: '你们决定迎接孩子，也开始为长期照护、教育和自己的时间重新做预算。',
      },
      {
        id: 'childfree', label: '不生育，把资源投入彼此与更广阔的关系',
        description: '不产生抚养费用；个人成长提升，之后解锁亲友、社区与自选家庭事件。',
        hints: { money: '财富不变', warmth: '温度 +6', growth: '成长 +10' },
        effects: [{ type: 'warmth', amount: 6 }, { type: 'growth', amount: 10 }, { type: 'flag', flag: 'self' }, { type: 'set', values: { childfree: true } }, { type: 'schedule', schedules: [{ eventId: 'chosenFamily', afterYears: 3 }] }],
        scene: 'endWarm', after: '你们把不育儿当作主动选择，而不是缺失，开始认真安排另一种充实生活。',
      },
    ],
  },
  {
    id: 'childCare', tag: '育儿', title: '第一年的照护安排',
    description: '照护需要钱，也需要真实陪伴。亲自照顾、专业托育和灵活工作都不是道德答案，而是不同的资源组合。',
    when: { type: 'children', min: 1 },
    effect: [{ type: 'schedule', schedules: [{ eventId: 'careReview', afterYears: 1 }] }],
    choices: [
      {
        id: 'self', label: '一年减少工作，亲自建立日常照护',
        description: '基础收入 ×0.8，仅持续 1 年；高陪伴，但短期现金流压力更大。',
        hints: { money: '收入 ×0.8 · 持续1年', warmth: '温度 +11', growth: '成长 +3' },
        effects: [{ type: 'warmth', amount: 11 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'parentalLeave', label: '育儿减薪', years: 1, incomeMult: 0.8 } }],
        scene: 'babySelf', after: '你把一年的一部分工作时间换成日常照护，减薪会在一年后自动结束。',
      },
      {
        id: 'nanny', label: '请育儿嫂，同时保留固定陪伴时间',
        description: '育儿嫂每年 6 万，持续 2 年；工作安排保持稳定，固定陪伴让关系继续增长。',
        hints: { money: '托育 −6万/年×2年', warmth: '温度 +7', growth: '成长 +5' },
        negative: true,
        effects: [{ type: 'warmth', amount: 7 }, { type: 'growth', amount: 5 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'childNanny', label: '育儿嫂', years: 2, expense: 60000 } }],
        scene: 'babyNanny', after: '专业照护分担了劳动，你们仍把固定陪伴写进每天的安排。',
      },
    ],
  },
  {
    id: 'careReview', tag: '育儿', title: '照护安排复盘',
    description: '一年过去，你可以调整早期决定。所有减薪和托育费用都有明确期限，也可以在这里提前结束。',
    when: { type: 'children', min: 1 },
    choices: [
      {
        id: 'time', label: '减少两年工作量，增加共同时间',
        description: '基础收入 ×0.95，持续 2 年；关系温度进一步提升。',
        hints: { money: '收入 ×0.95 · 持续2年', warmth: '温度 +8', growth: '成长 +3' },
        effects: [{ type: 'warmth', amount: 8 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'careTime', label: '亲子时间调整', years: 2, incomeMult: 0.95 } }],
        scene: 'babySelf', after: '你重新划分工作与家庭时间，这项调整会在两年后结束。',
      },
      {
        id: 'family', label: '结束育儿嫂，改为家人协作照护',
        description: '立即停止育儿嫂费用；基础收入 ×0.9，仅持续 1 年。',
        hints: { money: '停止育儿嫂 · 收入 ×0.9持续1年', warmth: '温度 +10', growth: '成长 +3' },
        when: { type: 'hasTerm', id: 'childNanny' },
        effects: [{ type: 'warmth', amount: 10 }, { type: 'growth', amount: 3 }, { type: 'flag', flag: 'family' }, { type: 'stopTerm', id: 'childNanny' }, { type: 'term', term: { id: 'familyCare', label: '家人协作过渡', years: 1, incomeMult: 0.9 } }],
        scene: 'babySelf', after: '你们结束原有托育安排，用一年的过渡重新分配照护劳动。',
      },
      {
        id: 'self', label: '维持当前安排，把成长投向自己',
        description: '不改变现有收支，也不扣关系温度；把省下的协调精力用于学习。',
        hints: { money: '收支不变', warmth: '温度 +3', growth: '成长 +9' },
        effects: [{ type: 'warmth', amount: 3 }, { type: 'growth', amount: 9 }, { type: 'flag', flag: 'self' }],
        scene: 'single', after: '现有安排运转良好，你把新的精力投向自己的成长。',
      },
    ],
  },
  {
    id: 'childSchool', tag: '育儿', title: '教育投入的上限在哪里？',
    description: '教育支出不等于爱的多少。你需要在家庭预算、孩子需求与自己的生活之间划出可持续边界。',
    when: { type: 'children', min: 1 },
    choices: [
      {
        id: 'public', label: '公立教育加兴趣支持',
        description: '每年增加 1.2 万，持续 6 年；保留共同活动和较多家庭储蓄。',
        hints: { money: '教育 −1.2万/年×6年', warmth: '温度 +7', growth: '成长 +4' },
        negative: true,
        effects: [{ type: 'warmth', amount: 7 }, { type: 'growth', amount: 4 }, { type: 'flag', flag: 'family' }, { type: 'term', term: { id: 'childEnrichment', label: '兴趣与教育支持', years: 6, expense: 12000 } }],
        scene: 'babySelf', after: '你们选择适度的教育投入，也为家庭其他目标保留空间。',
      },
      {
        id: 'private', label: '选择高投入教育方案',
        description: '每年增加 6 万，持续 6 年；节省大量协调时间，但长期现金流压力更高。',
        hints: { money: '教育 −6万/年×6年', warmth: '温度 +5', growth: '成长 +7' },
        negative: true,
        effects: [{ type: 'warmth', amount: 5 }, { type: 'growth', amount: 7 }, { type: 'flag', flag: 'career' }, { type: 'term', term: { id: 'childPrivate', label: '高投入教育', years: 6, expense: 60000 } }],
        scene: 'babyNanny', after: '你们购买了更完整的教育服务，也需要持续审视它是否仍符合全家的需要。',
      },
    ],
  },
];

export const WW_SCHEDULE_CORE_BY_ID = new Map(WW_SCHEDULE_CORE_EVENTS.map((event) => [event.id, event]));
