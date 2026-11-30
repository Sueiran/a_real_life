export interface WWScene {
  title: string;
  caption: string;
  svg: string;
}

const frame = (content: string) => `<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect x="0" y="150" width="320" height="40" fill="var(--surface2)"/>${content}</svg>`;

export const WW_SCENES: Record<string, WWScene> = {
  single: {
    title: '一个人的出租屋', caption: '灯还亮着，梦还没标价。',
    svg: frame(`<rect x="28" y="24" width="92" height="76" rx="6" fill="var(--bg2)" stroke="var(--line)"/><line x1="74" y1="24" x2="74" y2="100" stroke="var(--line)"/><line x1="28" y1="62" x2="120" y2="62" stroke="var(--line)"/><circle cx="98" cy="46" r="11" fill="var(--gold2)" class="soft"/><circle cx="160" cy="84" r="27" fill="var(--gold)" class="glow"/><rect x="148" y="112" width="142" height="8" rx="3" fill="var(--line)"/><rect x="158" y="120" width="6" height="32" fill="var(--line)"/><rect x="276" y="120" width="6" height="32" fill="var(--line)"/><rect x="180" y="86" width="48" height="26" rx="3" fill="var(--ink)" opacity=".8"/><rect x="184" y="90" width="40" height="18" rx="2" fill="var(--info)" class="soft"/><rect x="246" y="96" width="16" height="16" rx="3" fill="var(--warm)"/><path d="M250 92 q3 -5 0 -9 M256 92 q-3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam"/>`),
  },
  promoYes: {
    title: '总监办公室', caption: '灯越亮，回家越晚。',
    svg: frame(`<rect x="32" y="70" width="54" height="82" fill="var(--info)" opacity=".22"/><rect x="94" y="44" width="60" height="108" fill="var(--info)" opacity=".34"/><rect x="164" y="22" width="66" height="130" fill="var(--info)" opacity=".46"/><g fill="var(--gold2)" class="tw"><rect x="176" y="36" width="10" height="8"/><rect x="196" y="36" width="10" height="8"/><rect x="176" y="56" width="10" height="8"/><rect x="196" y="56" width="10" height="8"/></g><path d="M226 150 h18 v-16 h18 v-16 h18 v-16 h16" stroke="var(--gold)" stroke-width="3" fill="none"/><path d="M52 120 v-18 m0 0 -6 7 m6 -7 6 7" stroke="var(--rise)" stroke-width="2.5" fill="none" class="bob"/>`),
  },
  promoNo: {
    title: '按时回家的晚饭', caption: '职位没涨，汤是热的。',
    svg: frame(`<circle cx="48" cy="36" r="12" fill="var(--gold2)" class="soft"/><path d="M100 84 L160 44 L220 84 Z" fill="var(--warm)" opacity=".85"/><rect x="110" y="84" width="100" height="66" fill="var(--surface)" stroke="var(--line)"/><rect x="126" y="98" width="30" height="26" rx="3" fill="var(--gold2)" class="soft"/><line x1="141" y1="98" x2="141" y2="124" stroke="var(--line)"/><rect x="172" y="106" width="22" height="44" rx="3" fill="var(--line)"/><rect x="232" y="126" width="64" height="7" rx="3" fill="var(--line)"/><path d="M246 122 a8 5 0 0 0 16 0 Z M272 122 a8 5 0 0 0 16 0 Z" fill="var(--warm)"/><path d="M254 116 q3 -5 0 -9 M280 116 q-3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam"/>`),
  },
  weddingSimple: {
    title: '旅行结婚 · 山海为礼', caption: '仪式很小，预算留给了小家。',
    svg: frame(`<path d="M0 120 L70 78 L140 120 Z" fill="var(--info)" opacity=".18"/><path d="M120 120 L210 66 L320 120 Z" fill="var(--info)" opacity=".26"/><rect x="0" y="118" width="320" height="72" fill="var(--surface2)"/><circle cx="262" cy="42" r="16" fill="var(--gold2)" class="soft"/><path d="M118 150 Q160 62 202 150" stroke="var(--gold)" stroke-width="3" fill="none"/><circle cx="128" cy="106" r="4" fill="var(--warm)"/><circle cx="160" cy="84" r="4" fill="var(--warm)"/><circle cx="192" cy="106" r="4" fill="var(--warm)"/><circle cx="148" cy="118" r="7" fill="var(--ink)" opacity=".75"/><rect x="141" y="126" width="14" height="24" rx="6" fill="var(--ink)" opacity=".75"/><circle cx="172" cy="118" r="7" fill="var(--warm)"/><rect x="165" y="126" width="14" height="24" rx="6" fill="var(--warm)"/><path d="M160 66 c-3 -5 -9 -2 -7 3 c1 3 7 6 7 6 c0 0 6 -3 7 -6 c2 -5 -4 -8 -7 -3" fill="var(--warm)" class="bob"/>`),
  },
  weddingGrand: {
    title: '盛大婚礼 · 亲友满座', caption: '两个家庭都满意，存款瘦了一圈。',
    svg: frame(`<path d="M96 140 Q160 40 224 140" stroke="var(--gold)" stroke-width="4" fill="none"/><path d="M96 140 Q160 52 224 140" stroke="var(--warm)" stroke-width="2" opacity=".6" fill="none"/><circle cx="110" cy="98" r="4" fill="var(--warm)"/><circle cx="160" cy="66" r="5" fill="var(--warm)"/><circle cx="210" cy="98" r="4" fill="var(--warm)"/><circle cx="148" cy="108" r="7" fill="var(--ink)" opacity=".75"/><rect x="141" y="116" width="14" height="24" rx="6" fill="var(--ink)" opacity=".75"/><circle cx="172" cy="108" r="7" fill="var(--warm)"/><rect x="165" y="116" width="14" height="24" rx="6" fill="var(--warm)"/><g fill="var(--gold2)" class="conf"><rect x="60" y="20" width="5" height="8"/><rect x="110" y="10" width="5" height="8"/><rect x="210" y="14" width="5" height="8"/><rect x="260" y="26" width="5" height="8"/></g>`),
  },
  babySelf: {
    title: '自己带的第一年', caption: '夜奶三次，第一次走路在视频里。',
    svg: frame(`<line x1="160" y1="14" x2="160" y2="40" stroke="var(--line)" stroke-width="2"/><g class="spin-slow" style="transform-origin:160px 40px"><line x1="128" y1="40" x2="192" y2="40" stroke="var(--line)" stroke-width="2"/><line x1="132" y1="40" x2="132" y2="56" stroke="var(--line)"/><line x1="160" y1="40" x2="160" y2="60" stroke="var(--line)"/><line x1="188" y1="40" x2="188" y2="56" stroke="var(--line)"/><circle cx="132" cy="60" r="5" fill="var(--gold2)"/><circle cx="188" cy="60" r="5" fill="var(--info)"/></g><rect x="112" y="98" width="96" height="46" rx="9" fill="none" stroke="var(--gold)" stroke-width="2.5"/><g stroke="var(--gold)" opacity=".6"><line x1="128" y1="98" x2="128" y2="144"/><line x1="144" y1="98" x2="144" y2="144"/><line x1="160" y1="98" x2="160" y2="144"/><line x1="176" y1="98" x2="176" y2="144"/><line x1="192" y1="98" x2="192" y2="144"/></g><circle cx="140" cy="112" r="7" fill="var(--warm)"/><rect x="146" y="108" width="34" height="12" rx="6" fill="var(--warm)" opacity=".7"/><text x="252" y="86" font-size="12" fill="var(--muted)" class="bob" font-family="Georgia,serif">z</text>`),
  },
  babyNanny: {
    title: '育儿嫂接手', caption: '账单每月准时，第一次走路在视频里。',
    svg: frame(`<rect x="42" y="102" width="80" height="42" rx="8" fill="none" stroke="var(--gold)" stroke-width="2.5"/><g stroke="var(--gold)" opacity=".6"><line x1="56" y1="102" x2="56" y2="144"/><line x1="72" y1="102" x2="72" y2="144"/><line x1="88" y1="102" x2="88" y2="144"/><line x1="104" y1="102" x2="104" y2="144"/></g><circle cx="66" cy="116" r="6" fill="var(--warm)"/><g class="bob"><path d="M150 118 a26 20 0 0 1 52 0 Z" fill="var(--info)" opacity=".6"/><rect x="148" y="118" width="56" height="10" rx="5" fill="var(--info)" opacity=".75"/><circle cx="160" cy="136" r="8" fill="none" stroke="var(--ink)" stroke-width="2.5"/><circle cx="192" cy="136" r="8" fill="none" stroke="var(--ink)" stroke-width="2.5"/></g><circle cx="262" cy="62" r="24" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><line x1="262" y1="62" x2="262" y2="46" stroke="var(--flare)" stroke-width="2.5"/><line x1="262" y1="62" x2="272" y2="66" stroke="var(--ink)" stroke-width="2.5"/>`),
  },
  hospitalSelf: {
    title: '病床前的两周', caption: '项目交给别人，手交给妈妈。',
    svg: frame(`<rect x="58" y="112" width="150" height="26" rx="6" fill="var(--surface)" stroke="var(--line)"/><rect x="64" y="102" width="30" height="14" rx="5" fill="var(--bg2)" stroke="var(--line)"/><circle cx="80" cy="108" r="7" fill="var(--muted)"/><rect x="96" y="104" width="106" height="14" rx="6" fill="var(--info)" opacity=".35"/><g class="sway"><circle cx="228" cy="102" r="9" fill="var(--ink)" opacity=".75"/><path d="M218 112 q10 -6 20 0 l3 30 h-26 Z" fill="var(--ink)" opacity=".75"/></g><path d="M196 84 c-3 -5 -9 -2 -7 3 c1 3 7 6 7 6 c0 0 6 -3 7 -6 c2 -5 -4 -8 -7 -3" fill="var(--flare)" class="soft"/><line x1="286" y1="60" x2="286" y2="152" stroke="var(--line)" stroke-width="2.5"/><rect x="276" y="60" width="20" height="26" rx="4" fill="var(--info)" opacity=".4" stroke="var(--line)"/>`),
  },
  hospitalCare: {
    title: '远程安排', caption: '钱到位了，人在屏幕里。',
    svg: frame(`<rect x="48" y="112" width="140" height="26" rx="6" fill="var(--surface)" stroke="var(--line)"/><rect x="54" y="102" width="30" height="14" rx="5" fill="var(--bg2)" stroke="var(--line)"/><circle cx="70" cy="108" r="7" fill="var(--muted)"/><rect x="86" y="104" width="96" height="14" rx="6" fill="var(--info)" opacity=".35"/><rect x="230" y="64" width="38" height="62" rx="7" fill="var(--ink)" opacity=".85"/><rect x="235" y="72" width="28" height="44" rx="3" fill="var(--info)" class="soft"/><path d="M239 96 h6 l3 -7 l4 12 l3 -5 h6" stroke="var(--flare)" stroke-width="2" fill="none" class="tw"/>`),
  },
  endWarm: {
    title: '人间小满的桌子', caption: '钱没攒够，日子满了。',
    svg: frame(`<line x1="160" y1="10" x2="160" y2="34" stroke="var(--line)" stroke-width="2"/><path d="M144 34 h32 l-6 14 h-20 Z" fill="var(--gold)"/><circle cx="160" cy="60" r="30" fill="var(--gold)" class="glow"/><ellipse cx="160" cy="132" rx="74" ry="17" fill="var(--line)"/><path d="M120 126 a9 6 0 0 0 18 0 Z M152 130 a9 6 0 0 0 18 0 Z M184 126 a9 6 0 0 0 18 0 Z" fill="var(--warm)"/><path d="M129 120 q3 -5 0 -9 M161 124 q-3 -5 0 -9 M193 120 q3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam"/><circle cx="104" cy="106" r="9" fill="var(--ink)" opacity=".75"/><circle cx="160" cy="98" r="8" fill="var(--warm)"/><circle cx="216" cy="106" r="9" fill="var(--info)" opacity=".8"/>`),
  },
  endBoth: {
    title: '两全 · 卡里有数字，桌上有热汤', caption: '你两样都拿到了。',
    svg: frame(`<circle cx="160" cy="52" r="22" fill="var(--gold2)" class="soft"/><g class="spin-slow" style="transform-origin:160px 52px"><path d="M160 18 v8 M160 78 v8 M126 52 h8 M186 52 h8 M136 28 l6 6 M178 70 l6 6 M184 28 l-6 6 M142 70 l-6 6" stroke="var(--gold)" stroke-width="2.5"/></g><ellipse cx="160" cy="136" rx="66" ry="15" fill="var(--line)"/><path d="M132 130 a9 6 0 0 0 18 0 Z M170 130 a9 6 0 0 0 18 0 Z" fill="var(--warm)"/><path d="M141 124 q3 -5 0 -9 M179 124 q-3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam"/><circle cx="112" cy="112" r="8" fill="var(--ink)" opacity=".75"/><circle cx="208" cy="112" r="8" fill="var(--warm)"/><circle cx="262" cy="128" r="9" fill="var(--gold)" class="bob"/>`),
  },
  endFire: {
    title: '黄金自由', caption: '卡里有数字，深夜的屋里有点安静。',
    svg: frame(`<circle cx="160" cy="66" r="28" fill="var(--gold2)" class="soft"/><g class="spin-slow" style="transform-origin:160px 66px"><path d="M160 24 v10 M160 98 v10 M118 66 h10 M192 66 h10 M130 36 l7 7 M183 89 l7 7 M190 36 l-7 7 M137 89 l-7 7" stroke="var(--gold)" stroke-width="2.5"/></g><g fill="var(--gold)" opacity=".85"><circle cx="120" cy="140" r="12"/><circle cx="146" cy="146" r="12"/><circle cx="172" cy="140" r="12"/><circle cx="198" cy="146" r="12"/></g><circle cx="146" cy="124" r="12" fill="var(--gold2)" class="bob"/><circle cx="172" cy="124" r="12" fill="var(--gold2)" class="bob"/>`),
  },
  endPlain: {
    title: '细水长流', caption: '普通的一生，也认真过完了。',
    svg: frame(`<path d="M0 168 q80 -10 160 0 t160 0" stroke="var(--line)" stroke-width="3" stroke-dasharray="10 8" fill="none"/><rect x="70" y="96" width="8" height="50" fill="var(--line)"/><g class="sway"><circle cx="74" cy="76" r="26" fill="var(--rise)" opacity=".5"/><circle cx="56" cy="90" r="16" fill="var(--rise)" opacity=".4"/><circle cx="92" cy="90" r="16" fill="var(--rise)" opacity=".4"/></g><rect x="196" y="118" width="70" height="7" rx="3" fill="var(--line)"/><rect x="202" y="125" width="6" height="21" fill="var(--line)"/><rect x="254" y="125" width="6" height="21" fill="var(--line)"/><circle cx="262" cy="40" r="12" fill="var(--gold2)" class="soft"/>`),
  },
};

export function wwScene(key?: string): WWScene {
  return WW_SCENES[key ?? 'single'] ?? WW_SCENES.single;
}
