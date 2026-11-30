(function () {
  var root = document.getElementById('wl-root');
  var $ = function (s) { return document.querySelector(s); };
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rng = mulberry32(1);
  var F = WealthFinance, CONFIG = F.DEFAULT_CONFIG;
  var GOAL = 300000, START_AGE = 18, END_AGE = 90;
  var INPUTS, journal = [], rebuilding = false, replay = null, replayCursor = 0;
  var RULES = 'wealth-warmth-original-finance-v1', SAVE_KEY = 'wealth-warmth-progress-v1';
  var COLLECTION_KEY = 'wealth-warmth-endings-v3';
  function loadCollection() {
    try {
      var saved = JSON.parse(localStorage.getItem(COLLECTION_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (e) { return []; }
  }
  function saveCollection() {
    try { localStorage.setItem(COLLECTION_KEY, JSON.stringify(collection)); } catch (e) {}
  }
  function newSeed() {
    var values = new Uint32Array(1);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(values);
    else values[0] = (Date.now() ^ Math.floor(Math.random() * 4294967295)) >>> 0;
    return values[0];
  }
  var collection = loadCollection();

  var SCENES = {
    single: { t: '一个人的出租屋', c: '灯还亮着，梦还没标价。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="152" width="320" height="38" fill="var(--surface2)"/>' +
      '<rect x="30" y="26" width="88" height="72" rx="6" fill="var(--bg2)" stroke="var(--line)"/>' +
      '<line x1="74" y1="26" x2="74" y2="98" stroke="var(--line)"/><line x1="30" y1="62" x2="118" y2="62" stroke="var(--line)"/>' +
      '<circle cx="96" cy="46" r="11" fill="var(--gold2)" class="soft"/>' +
      '<circle cx="46" cy="42" r="1.6" fill="var(--muted)" class="tw"/><circle cx="60" cy="80" r="1.4" fill="var(--muted)" class="tw" style="animation-delay:1.2s"/><circle cx="104" cy="84" r="1.5" fill="var(--muted)" class="tw" style="animation-delay:.6s"/>' +
      '<circle cx="160" cy="86" r="26" fill="var(--gold)" class="glow"/>' +
      '<rect x="150" y="112" width="140" height="8" rx="3" fill="var(--line)"/>' +
      '<rect x="158" y="120" width="6" height="32" fill="var(--line)"/><rect x="276" y="120" width="6" height="32" fill="var(--line)"/>' +
      '<rect x="180" y="88" width="46" height="24" rx="3" fill="var(--ink)" opacity=".8"/><rect x="184" y="92" width="38" height="16" rx="2" fill="var(--info)" class="soft"/>' +
      '<rect x="246" y="98" width="14" height="14" rx="3" fill="var(--warm)"/>' +
      '<path d="M250 94 q3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam"/><path d="M256 94 q-3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam" style="animation-delay:1.4s"/>' +
      '</svg>' },
    weddingSimple: { t: '旅行结婚 · 山海为礼', c: '仪式很小，预算留给了小家。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<path d="M0 120 L70 78 L140 120 Z" fill="var(--info)" opacity=".18"/><path d="M120 120 L210 66 L320 120 Z" fill="var(--info)" opacity=".26"/>' +
      '<rect x="0" y="118" width="320" height="72" fill="var(--surface2)"/>' +
      '<circle cx="262" cy="42" r="16" fill="var(--gold2)" class="soft"/>' +
      '<path d="M118 150 Q160 62 202 150" stroke="var(--gold)" stroke-width="3" fill="none"/>' +
      '<circle cx="128" cy="106" r="4" fill="var(--warm)"/><circle cx="160" cy="84" r="4" fill="var(--warm)"/><circle cx="192" cy="106" r="4" fill="var(--warm)"/>' +
      '<circle cx="148" cy="118" r="7" fill="var(--ink)" opacity=".75"/><rect x="141" y="126" width="14" height="24" rx="6" fill="var(--ink)" opacity=".75"/>' +
      '<circle cx="172" cy="118" r="7" fill="var(--warm)"/><rect x="165" y="126" width="14" height="24" rx="6" fill="var(--warm)"/>' +
      '<rect x="228" y="126" width="26" height="20" rx="4" fill="var(--gold)"/><path d="M236 126 v-5 h10 v5" stroke="var(--gold)" stroke-width="2.5" fill="none"/>' +
      '<path d="M160 66 c-3 -5 -9 -2 -7 3 c1 3 7 6 7 6 c0 0 6 -3 7 -6 c2 -5 -4 -8 -7 -3" fill="var(--warm)" class="bob"/>' +
      '<path d="M40 60 l14 4 l-14 4 l3 -4 Z" fill="var(--muted)" class="bob" style="animation-delay:.8s"/><path d="M20 66 q10 -2 20 -2" stroke="var(--muted)" stroke-dasharray="3 4" fill="none" opacity=".6"/>' +
      '</svg>' },
    weddingGrand: { t: '盛大婚礼 · 亲友满座', c: '两个家庭都满意，存款瘦了一圈。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="140" width="320" height="50" fill="var(--surface2)"/>' +
      '<path d="M96 140 Q160 40 224 140" stroke="var(--gold)" stroke-width="4" fill="none"/>' +
      '<path d="M96 140 Q160 52 224 140" stroke="var(--warm)" stroke-width="2" fill="none" opacity=".6"/>' +
      '<circle cx="110" cy="98" r="4" fill="var(--warm)"/><circle cx="160" cy="66" r="5" fill="var(--warm)"/><circle cx="210" cy="98" r="4" fill="var(--warm)"/>' +
      '<circle cx="148" cy="108" r="7" fill="var(--ink)" opacity=".75"/><rect x="141" y="116" width="14" height="24" rx="6" fill="var(--ink)" opacity=".75"/>' +
      '<circle cx="172" cy="108" r="7" fill="var(--warm)"/><rect x="165" y="116" width="14" height="24" rx="6" fill="var(--warm)"/>' +
      '<rect x="52" y="126" width="60" height="8" rx="3" fill="var(--line)"/><rect x="208" y="126" width="60" height="8" rx="3" fill="var(--line)"/>' +
      '<rect x="76" y="112" width="4" height="14" fill="var(--gold2)"/><circle cx="78" cy="109" r="2.5" fill="var(--flare)" class="tw"/>' +
      '<rect x="236" y="112" width="4" height="14" fill="var(--gold2)"/><circle cx="238" cy="109" r="2.5" fill="var(--flare)" class="tw" style="animation-delay:1.1s"/>' +
      '<rect x="60" y="20" width="5" height="8" fill="var(--gold)" class="conf"/><rect x="110" y="10" width="5" height="8" fill="var(--warm)" class="conf" style="animation-delay:-.7s"/><rect x="160" y="24" width="5" height="8" fill="var(--info)" class="conf" style="animation-delay:-1.4s"/><rect x="210" y="12" width="5" height="8" fill="var(--gold2)" class="conf" style="animation-delay:-2.1s"/><rect x="256" y="26" width="5" height="8" fill="var(--warm)" class="conf" style="animation-delay:-2.8s"/><rect x="36" y="34" width="5" height="8" fill="var(--info)" class="conf" style="animation-delay:-1.9s"/>' +
      '</svg>' },
    promoYes: { t: '总监办公室 · 灯越亮回家越晚', c: '收入 ×1.35，晚饭桌上少了你。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="152" width="320" height="38" fill="var(--surface2)"/>' +
      '<rect x="34" y="70" width="52" height="82" fill="var(--info)" opacity=".25"/><rect x="96" y="46" width="58" height="106" fill="var(--info)" opacity=".38"/><rect x="164" y="24" width="64" height="128" fill="var(--info)" opacity=".52"/>' +
      '<rect x="176" y="38" width="10" height="8" fill="var(--gold2)" class="tw"/><rect x="196" y="38" width="10" height="8" fill="var(--gold2)" class="tw" style="animation-delay:.9s"/><rect x="176" y="58" width="10" height="8" fill="var(--gold2)" class="tw" style="animation-delay:1.6s"/><rect x="196" y="78" width="10" height="8" fill="var(--gold2)" class="soft"/><rect x="108" y="60" width="9" height="7" fill="var(--gold2)" class="tw" style="animation-delay:.4s"/><rect x="126" y="80" width="9" height="7" fill="var(--gold2)" class="soft"/>' +
      '<path d="M226 152 h18 v-16 h18 v-16 h18 v-16 h16" stroke="var(--gold)" stroke-width="3" fill="none"/>' +
      '<line x1="296" y1="104" x2="296" y2="78" stroke="var(--ink)" stroke-width="2"/><path d="M296 78 l-20 6 l20 6 Z" fill="var(--flare)" class="flag"/>' +
      '<path d="M52 120 l0 -18 m0 0 l-6 7 m6 -7 l6 7" stroke="var(--rise)" stroke-width="2.5" fill="none" class="bob"/><path d="M76 132 l0 -14 m0 0 l-5 6 m5 -6 l5 6" stroke="var(--rise)" stroke-width="2" fill="none" class="bob" style="animation-delay:1s"/>' +
      '</svg>' },
    promoNo: { t: '按时回家的晚饭', c: '职位没涨，汤是热的。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="150" width="320" height="40" fill="var(--surface2)"/>' +
      '<circle cx="48" cy="38" r="12" fill="var(--gold2)" class="soft"/><circle cx="86" cy="26" r="1.5" fill="var(--muted)" class="tw"/><circle cx="262" cy="30" r="1.5" fill="var(--muted)" class="tw" style="animation-delay:1.3s"/>' +
      '<path d="M100 84 L160 44 L220 84 Z" fill="var(--warm)" opacity=".85"/>' +
      '<rect x="110" y="84" width="100" height="66" fill="var(--surface)" stroke="var(--line)"/>' +
      '<rect x="126" y="98" width="30" height="26" rx="3" fill="var(--gold2)" class="soft"/><line x1="141" y1="98" x2="141" y2="124" stroke="var(--line)"/><line x1="126" y1="111" x2="156" y2="111" stroke="var(--line)"/>' +
      '<rect x="172" y="106" width="22" height="44" rx="3" fill="var(--line)"/>' +
      '<rect x="232" y="126" width="64" height="7" rx="3" fill="var(--line)"/><rect x="240" y="133" width="5" height="17" fill="var(--line)"/><rect x="283" y="133" width="5" height="17" fill="var(--line)"/>' +
      '<path d="M246 122 a8 5 0 0 0 16 0 Z" fill="var(--warm)"/><path d="M272 122 a8 5 0 0 0 16 0 Z" fill="var(--warm)"/>' +
      '<path d="M254 116 q3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam"/><path d="M280 116 q-3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam" style="animation-delay:1.3s"/>' +
      '</svg>' },
    babySelf: { t: '自己带的第一年', c: '夜奶三次，第一次叫爸爸你在场。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="152" width="320" height="38" fill="var(--surface2)"/>' +
      '<line x1="160" y1="14" x2="160" y2="40" stroke="var(--line)" stroke-width="2"/>' +
      '<g class="spin-slow" style="transform-origin:160px 40px"><line x1="128" y1="40" x2="192" y2="40" stroke="var(--line)" stroke-width="2"/><line x1="132" y1="40" x2="132" y2="56" stroke="var(--line)"/><line x1="160" y1="40" x2="160" y2="60" stroke="var(--line)"/><line x1="188" y1="40" x2="188" y2="56" stroke="var(--line)"/><circle cx="132" cy="60" r="5" fill="var(--gold2)"/><path d="M160 64 a6 6 0 1 0 6 8 a5 5 0 1 1 -6 -8" fill="var(--warm)"/><circle cx="188" cy="60" r="5" fill="var(--info)"/></g>' +
      '<rect x="112" y="98" width="96" height="46" rx="9" fill="none" stroke="var(--gold)" stroke-width="2.5"/>' +
      '<line x1="128" y1="98" x2="128" y2="144" stroke="var(--gold)" opacity=".6"/><line x1="144" y1="98" x2="144" y2="144" stroke="var(--gold)" opacity=".6"/><line x1="160" y1="98" x2="160" y2="144" stroke="var(--gold)" opacity=".6"/><line x1="176" y1="98" x2="176" y2="144" stroke="var(--gold)" opacity=".6"/><line x1="192" y1="98" x2="192" y2="144" stroke="var(--gold)" opacity=".6"/>' +
      '<circle cx="140" cy="112" r="7" fill="var(--warm)"/><rect x="146" y="108" width="34" height="12" rx="6" fill="var(--warm)" opacity=".7"/>' +
      '<g class="sway"><circle cx="238" cy="104" r="9" fill="var(--ink)" opacity=".75"/><path d="M228 114 q10 -6 20 0 l4 38 h-28 Z" fill="var(--ink)" opacity=".75"/></g>' +
      '<text x="252" y="86" font-size="12" fill="var(--muted)" class="bob" font-family="Georgia,serif">z</text><text x="262" y="74" font-size="10" fill="var(--muted)" class="bob" style="animation-delay:.6s" font-family="Georgia,serif">z</text>' +
      '</svg>' },
    babyNanny: { t: '育儿嫂接手', c: '账单每月准时，第一次走路在视频里。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="152" width="320" height="38" fill="var(--surface2)"/>' +
      '<rect x="42" y="102" width="80" height="42" rx="8" fill="none" stroke="var(--gold)" stroke-width="2.5"/>' +
      '<line x1="56" y1="102" x2="56" y2="144" stroke="var(--gold)" opacity=".6"/><line x1="72" y1="102" x2="72" y2="144" stroke="var(--gold)" opacity=".6"/><line x1="88" y1="102" x2="88" y2="144" stroke="var(--gold)" opacity=".6"/><line x1="104" y1="102" x2="104" y2="144" stroke="var(--gold)" opacity=".6"/>' +
      '<circle cx="66" cy="116" r="6" fill="var(--warm)"/>' +
      '<g class="bob"><path d="M150 118 a26 20 0 0 1 52 0 Z" fill="var(--info)" opacity=".6"/><rect x="148" y="118" width="56" height="10" rx="5" fill="var(--info)" opacity=".75"/><circle cx="160" cy="136" r="8" fill="none" stroke="var(--ink)" stroke-width="2.5"/><circle cx="192" cy="136" r="8" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M202 118 q10 -12 4 -22" stroke="var(--ink)" stroke-width="2.5" fill="none"/></g>' +
      '<circle cx="262" cy="62" r="24" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>' +
      '<g class="spin-slow" style="transform-origin:262px 62px;animation-duration:6s"><line x1="262" y1="62" x2="262" y2="46" stroke="var(--flare)" stroke-width="2.5"/></g>' +
      '<line x1="262" y1="62" x2="272" y2="66" stroke="var(--ink)" stroke-width="2.5"/>' +
      '<circle cx="248" cy="126" r="8" fill="var(--gold)" class="bob"/><circle cx="262" cy="132" r="8" fill="var(--gold)" class="bob" style="animation-delay:.5s"/><circle cx="276" cy="126" r="8" fill="var(--gold)" class="bob" style="animation-delay:1s"/>' +
      '</svg>' },
    hospitalSelf: { t: '病床前的两周', c: '项目交给别人，手交给妈妈。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="152" width="320" height="38" fill="var(--surface2)"/>' +
      '<rect x="58" y="112" width="150" height="26" rx="6" fill="var(--surface)" stroke="var(--line)"/>' +
      '<rect x="64" y="102" width="30" height="14" rx="5" fill="var(--bg2)" stroke="var(--line)"/>' +
      '<circle cx="80" cy="108" r="7" fill="var(--muted)"/>' +
      '<rect x="96" y="104" width="106" height="14" rx="6" fill="var(--info)" opacity=".35"/>' +
      '<rect x="62" y="138" width="6" height="14" fill="var(--line)"/><rect x="198" y="138" width="6" height="14" fill="var(--line)"/>' +
      '<g class="sway" style="animation-duration:5s"><circle cx="228" cy="102" r="9" fill="var(--ink)" opacity=".75"/><path d="M218 112 q10 -6 20 0 l3 30 h-26 Z" fill="var(--ink)" opacity=".75"/><path d="M222 118 q-14 4 -22 0" stroke="var(--ink)" stroke-width="4" fill="none" opacity=".75"/></g>' +
      '<path d="M196 84 c-3 -5 -9 -2 -7 3 c1 3 7 6 7 6 c0 0 6 -3 7 -6 c2 -5 -4 -8 -7 -3" fill="var(--flare)" class="soft"/>' +
      '<line x1="286" y1="60" x2="286" y2="152" stroke="var(--line)" stroke-width="2.5"/><rect x="276" y="60" width="20" height="26" rx="4" fill="var(--info)" opacity=".4" stroke="var(--line)"/>' +
      '<line x1="286" y1="86" x2="286" y2="104" stroke="var(--line)"/><circle cx="286" cy="90" r="2.5" fill="var(--info)" class="drip"/>' +
      '</svg>' },
    hospitalCare: { t: '远程安排', c: '钱到位了，人在屏幕里。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="152" width="320" height="38" fill="var(--surface2)"/>' +
      '<rect x="48" y="112" width="140" height="26" rx="6" fill="var(--surface)" stroke="var(--line)"/>' +
      '<rect x="54" y="102" width="30" height="14" rx="5" fill="var(--bg2)" stroke="var(--line)"/><circle cx="70" cy="108" r="7" fill="var(--muted)"/>' +
      '<rect x="86" y="104" width="96" height="14" rx="6" fill="var(--info)" opacity=".35"/>' +
      '<g class="sway" style="animation-duration:5.5s"><circle cx="160" cy="98" r="8" fill="var(--muted)"/><path d="M151 107 q9 -5 18 0 l3 30 h-24 Z" fill="var(--muted)" opacity=".8"/></g>' +
      '<rect x="230" y="64" width="38" height="62" rx="7" fill="var(--ink)" opacity=".85"/><rect x="235" y="72" width="28" height="44" rx="3" fill="var(--info)" class="soft"/>' +
      '<path d="M239 96 h6 l3 -7 l4 12 l3 -5 h6" stroke="var(--flare)" stroke-width="2" fill="none" class="tw"/>' +
      '<circle cx="249" cy="140" r="7" fill="var(--gold)" class="bob"/><circle cx="263" cy="146" r="7" fill="var(--gold)" class="bob" style="animation-delay:.7s"/>' +
      '</svg>' },
    endWarm: { t: '人间小满的桌子', c: '钱没攒够，日子满了。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="150" width="320" height="40" fill="var(--surface2)"/>' +
      '<line x1="160" y1="10" x2="160" y2="34" stroke="var(--line)" stroke-width="2"/><path d="M144 34 h32 l-6 14 h-20 Z" fill="var(--gold)"/><circle cx="160" cy="60" r="30" fill="var(--gold)" class="glow"/>' +
      '<circle cx="272" cy="34" r="10" fill="var(--gold2)" class="soft"/><circle cx="40" cy="28" r="1.5" fill="var(--muted)" class="tw"/>' +
      '<ellipse cx="160" cy="132" rx="74" ry="17" fill="var(--line)"/>' +
      '<path d="M120 126 a9 6 0 0 0 18 0 Z" fill="var(--warm)"/><path d="M152 130 a9 6 0 0 0 18 0 Z" fill="var(--warm)"/><path d="M184 126 a9 6 0 0 0 18 0 Z" fill="var(--warm)"/>' +
      '<path d="M129 120 q3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam"/><path d="M161 124 q-3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam" style="animation-delay:.9s"/><path d="M193 120 q3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam" style="animation-delay:1.8s"/>' +
      '<circle cx="104" cy="106" r="9" fill="var(--ink)" opacity=".75"/><circle cx="160" cy="98" r="8" fill="var(--warm)"/><circle cx="216" cy="106" r="9" fill="var(--info)" opacity=".8"/>' +
      '</svg>' },
    endBoth: { t: '两全 · 卡里有数字桌上有热汤', c: '你两样都拿到了。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="150" width="320" height="40" fill="var(--surface2)"/>' +
      '<circle cx="160" cy="52" r="22" fill="var(--gold2)" class="soft"/>' +
      '<g class="spin-slow" style="transform-origin:160px 52px;animation-duration:26s"><line x1="160" y1="18" x2="160" y2="26" stroke="var(--gold)" stroke-width="2.5"/><line x1="160" y1="78" x2="160" y2="86" stroke="var(--gold)" stroke-width="2.5"/><line x1="126" y1="52" x2="134" y2="52" stroke="var(--gold)" stroke-width="2.5"/><line x1="186" y1="52" x2="194" y2="52" stroke="var(--gold)" stroke-width="2.5"/><line x1="136" y1="28" x2="142" y2="34" stroke="var(--gold)" stroke-width="2.5"/><line x1="178" y1="70" x2="184" y2="76" stroke="var(--gold)" stroke-width="2.5"/><line x1="184" y1="28" x2="178" y2="34" stroke="var(--gold)" stroke-width="2.5"/><line x1="142" y1="70" x2="136" y2="76" stroke="var(--gold)" stroke-width="2.5"/></g>' +
      '<ellipse cx="160" cy="136" rx="66" ry="15" fill="var(--line)"/>' +
      '<path d="M132 130 a9 6 0 0 0 18 0 Z" fill="var(--warm)"/><path d="M170 130 a9 6 0 0 0 18 0 Z" fill="var(--warm)"/>' +
      '<path d="M141 124 q3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam"/><path d="M179 124 q-3 -5 0 -9" stroke="var(--muted)" fill="none" class="steam" style="animation-delay:1.2s"/>' +
      '<circle cx="112" cy="112" r="8" fill="var(--ink)" opacity=".75"/><circle cx="208" cy="112" r="8" fill="var(--warm)"/>' +
      '<circle cx="262" cy="128" r="9" fill="var(--gold)" class="bob"/><circle cx="278" cy="136" r="9" fill="var(--gold)" class="bob" style="animation-delay:.6s"/><circle cx="262" cy="144" r="9" fill="var(--gold2)" class="bob" style="animation-delay:1.2s"/>' +
      '</svg>' },
    endFire: { t: '黄金自由', c: '卡里有数字，深夜的屋里有点安静。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="150" width="320" height="40" fill="var(--surface2)"/>' +
      '<circle cx="160" cy="66" r="28" fill="var(--gold2)" class="soft"/>' +
      '<g class="spin-slow" style="transform-origin:160px 66px;animation-duration:30s"><line x1="160" y1="24" x2="160" y2="34" stroke="var(--gold)" stroke-width="2.5"/><line x1="160" y1="98" x2="160" y2="108" stroke="var(--gold)" stroke-width="2.5"/><line x1="118" y1="66" x2="128" y2="66" stroke="var(--gold)" stroke-width="2.5"/><line x1="192" y1="66" x2="202" y2="66" stroke="var(--gold)" stroke-width="2.5"/><line x1="130" y1="36" x2="137" y2="43" stroke="var(--gold)" stroke-width="2.5"/><line x1="183" y1="89" x2="190" y2="96" stroke="var(--gold)" stroke-width="2.5"/><line x1="190" y1="36" x2="183" y2="43" stroke="var(--gold)" stroke-width="2.5"/><line x1="137" y1="89" x2="130" y2="96" stroke="var(--gold)" stroke-width="2.5"/></g>' +
      '<circle cx="120" cy="140" r="12" fill="var(--gold)" opacity=".85"/><circle cx="146" cy="146" r="12" fill="var(--gold)" opacity=".85"/><circle cx="172" cy="140" r="12" fill="var(--gold)" opacity=".85"/><circle cx="198" cy="146" r="12" fill="var(--gold)" opacity=".85"/><circle cx="146" cy="124" r="12" fill="var(--gold2)" class="bob"/><circle cx="172" cy="124" r="12" fill="var(--gold2)" class="bob" style="animation-delay:.8s"/>' +
      '<line x1="252" y1="150" x2="252" y2="104" stroke="var(--ink)" stroke-width="2"/><path d="M252 104 l-22 7 l22 7 Z" fill="var(--flare)" class="flag"/>' +
      '</svg>' },
    endPlain: { t: '细水长流', c: '普通的一生，也认真过完了。', svg:
      '<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax slice">' +
      '<rect x="0" y="146" width="320" height="44" fill="var(--surface2)"/>' +
      '<path d="M0 168 q80 -10 160 0 t160 0" stroke="var(--line)" stroke-width="3" stroke-dasharray="10 8" fill="none"/>' +
      '<rect x="70" y="96" width="8" height="50" fill="var(--line)"/>' +
      '<g class="sway" style="animation-duration:6s"><circle cx="74" cy="76" r="26" fill="var(--rise)" opacity=".5"/><circle cx="56" cy="90" r="16" fill="var(--rise)" opacity=".4"/><circle cx="92" cy="90" r="16" fill="var(--rise)" opacity=".4"/></g>' +
      '<circle cx="102" cy="60" r="3" fill="var(--rise)" class="bob" opacity=".7"/>' +
      '<rect x="196" y="118" width="70" height="7" rx="3" fill="var(--line)"/><rect x="202" y="125" width="6" height="21" fill="var(--line)"/><rect x="254" y="125" width="6" height="21" fill="var(--line)"/><rect x="196" y="104" width="70" height="5" rx="2" fill="var(--line)"/>' +
      '<circle cx="262" cy="40" r="12" fill="var(--gold2)" class="soft"/>' +
      '</svg>' }
  };

  var SCHEDULE = [
    { id: 'path18', age: 18, tag: '起点', title: '十八岁，走向哪一条路？', desc: '你刚成年，有 3 万积蓄，没有固定工资。升学、职业技能或直接就业，会开启不同的后续事件。', choices: [
      { label: '读本科，保留更长的探索期', desc: '家庭一次性支持 8 万；学费每年 1.5 万，持续 4 年。正常求学预算可以覆盖，兼职用于增加缓冲。', cash: 80000, warmth: 2, growth: 6, flag: 'self', set: { education: 'college', studying: true, studyUntil: 22 }, term: { id: 'tuition', label: '本科学费', years: 4, expense: 15000 }, schedule: [{ id: 'collegeProject', in: 2 }, { id: 'graduateCollege', in: 4 }], pm: '支持 +8万 · 学费 −1.5万/年×4年', pw: '温度 +2', pg: '成长 +6', scene: 'single', after: '你拖着行李走进校园。未来四年没有固定工资，但有时间试探自己的方向。' },
      { label: '学习职业技能，尽早进入行业', desc: '家庭一次性支持 5 万；学费每年 1.2 万，持续 2 年，初始预算可以覆盖。', cash: 50000, warmth: 2, growth: 8, flag: 'self', set: { education: 'vocational', studying: true, studyUntil: 20 }, term: { id: 'tuition', label: '职业技能学费', years: 2, expense: 12000 }, schedule: [{ id: 'graduateVocational', in: 2 }], pm: '支持 +5万 · 学费 −1.2万/年×2年', pw: '温度 +2', pg: '成长 +8', scene: 'single', after: '你选择了更短的学习路径，课程直接连着真实的工具和行业。' },
      { label: '直接就业，先挣第一份工资', desc: '长期年薪 4.5 万、基本支出升至每年 1.8 万；之后有租房、城市和进修机会。', incomeSet: 45000, expenseSet: 18000, growth: 4, flag: 'career', set: { education: 'direct', studying: false, employment: 'entry' }, schedule: [{ id: 'rent', in: 1 }, { id: 'directFirstJob', in: 2 }, { id: 'cityChoice', in: 3 }, { id: 'romance', in: 4 }], pm: '长期收入 4.5万/年 · 支出 1.8万/年', pw: '温度不变', pg: '成长 +4', scene: 'promoYes', after: '你拿到第一份录用通知。工资不高，但从下一年起，每一笔收入都真正属于自己。' } ] },
    { id: 'studentPartTime', age: 19, tag: '青年', title: '课余时间怎么安排？', desc: '学费和生活费正在消耗积蓄。兼职可以缓解现金流，专注学习则可能换来奖学金和能力积累。', when: function () { return S.studying; }, choices: [
      { label: '做校园兼职，补贴到毕业', desc: '每年增加 1.2 万收入，仅在剩余学年有效，毕业自动结束。', growth: 4, warmth: 2, term: { id: 'studentWork', label: '校园兼职', years: function () { return S.studyUntil - S.age; }, income: 12000, load: 0.25 }, pm: '兼职 +1.2万/年 · 至毕业', pw: '温度 +2', pg: '成长 +4', scene: 'promoYes', after: '你排好课程和班表，开始用课余时间补贴生活。' },
      { label: '暂不做兼职，投入学习与社团', desc: '不增加收入，专注成长；两年后可能获得奖学金或珍贵的同伴关系。', growth: 12, flag: 'self', pm: '收入不变', pw: '温度不变', pg: '成长 +12', scene: 'single', after: '你把课余时间交给图书馆和社团，账户紧张一些，世界却更大了一点。',
        delay: { in: 2, title: '专注学习的回音', hint: '2 年后 · 学习收获', outcomes: [
          { p: 0.6, cash: 12000, growth: 5, text: '你拿到 1.2 万奖学金，也形成了更扎实的学习方法。', scene: 'endBoth' },
          { p: 0.4, warmth: 8, growth: 5, text: '奖学金没有落到你头上，但社团里的朋友成了长期的同行者。', scene: 'endWarm' } ] } } ] },
    { id: 'collegeProject', tag: '青年', title: '大学里的一次真正选择', desc: '你可以加入需要付费和实践的研究项目，也可以把精力投入学生组织与公共活动。', when: function () { return S.education === 'college' && S.studying; }, choices: [
      { label: '投入 1 万做研究项目', desc: '一次性支出 1 万；毕业后检验项目经历能否转化为长期职业机会。', cash: -10000, growth: 12, flag: 'self', pm: '财富 −1万', pw: '温度不变', pg: '成长 +12', neg: true, scene: 'single', after: '你第一次把课堂知识用在真实问题上。',
        delay: { in: 3, title: '项目经历进入简历', hint: '3 年后 · 职业转化', outcomes: [
          { p: 0.75, when: function () { return S.growth >= 50; }, incomeAdd: 25000, growth: 4, text: '项目经历与持续成长帮助你获得更好的岗位，长期年薪增加 2.5 万。', scene: 'promoYes' },
          { p: 0.25, growth: 10, warmth: 3, text: '项目没有直接加薪，却让你确认了真正愿意长期投入的方向。', scene: 'endWarm' } ] } },
      { label: '投入学生组织与公共活动', desc: '不增加学费，建立跨越校园的关系网络。', warmth: 9, growth: 5, flag: 'family', pm: '财富不变', pw: '温度 +9', pg: '成长 +5', scene: 'promoNo', after: '你认识了一群与成绩无关、愿意彼此支持的朋友。' } ] },
    { id: 'directFirstJob', tag: '青年', title: '第一份工作站稳之后', desc: '你已经熟悉基本工作。接下来可以补技能、短期冲刺，或保住更可持续的节奏。', when: function () { return S.education === 'direct'; }, effect: { schedule: [{ id: 'returnStudy', in: 2 }] }, choices: [
      { label: '花 8 千考取职业证书', desc: '一次性支出；两年后检验证书能否带来长期加薪。', cash: -8000, growth: 12, flag: 'self', pm: '财富 −0.8万', pw: '温度不变', pg: '成长 +12', neg: true, scene: 'single', after: '你把下班后的部分时间留给了课程和练习。',
        delay: { in: 2, title: '证书变成新的机会', hint: '2 年后 · 技能回报', outcomes: [
          { p: 0.8, when: function () { return S.growth >= 45; }, incomeAdd: 25000, growth: 4, text: '证书与实践经验相互配合，长期年薪增加 2.5 万。', scene: 'promoYes' },
          { p: 0.2, growth: 8, text: '证书没有立刻加薪，但你借此确认了下一步需要补的能力。', scene: 'single' } ] } },
      { label: '冲刺两年，接受更多任务', desc: '基础收入 ×1.25，仅持续 2 年；休息和相处时间会减少。', growth: 5, warmth: -3, flag: 'career', term: { id: 'earlySprint', label: '职场冲刺', years: 2, incomeMult: 1.25, load: 0.35 }, pm: '收入 ×1.25 · 持续2年', pw: '温度 −3', pg: '成长 +5', neg: true, scene: 'promoYes', after: '你接下更多任务，这份加薪只持续两年，之后需要重新选择。' },
      { label: '保持稳定，建立工作之外的支点', desc: '工资不变，把成长分散到朋友、兴趣和身体健康。', warmth: 5, growth: 5, flag: 'family', pm: '收入不变', pw: '温度 +5', pg: '成长 +5', scene: 'promoNo', after: '你没有把全部筹码押在一份工作上，生活多了几个稳固支点。' } ] },
    { id: 'returnStudy', tag: '转向', title: '工作之后，还能不能再升学？', desc: '早年的直接就业不是永久锁定。你可以暂停工作重新学习，也可以用在职方式补能力；原有冲刺和副业安排会先结束。', when: function () { return S.education === 'direct' && !S.studying; }, choices: [
      { label: '离职读两年职业技能课程', desc: '基础工资归零 2 年；学费 1.5 万/年×2年，毕业后重新选择技术或服务岗位。', incomeSet: 0, growth: 12, flag: 'self', set: { education: 'vocational', studying: true, studyUntil: 24, employment: 'none' }, stopTerms: ['earlySprint', 'sidejob'], term: { id: 'tuition', label: '再学习职业技能学费', years: 2, expense: 15000 }, schedule: [{ id: 'graduateVocational', in: 2 }], pm: '工资归零2年 · 学费 −1.5万/年×2年', pw: '温度不变', pg: '成长 +12', neg: true, scene: 'single', after: '你交还工牌重新回到课堂。旧工作收入停止，新的毕业选择已排入两年后。' },
      { label: '花 2 万在职完成职业证书', desc: '保留工作，一次性支出 2 万；成长达到 45 时更可能转化为长期加薪。', cash: -20000, growth: 14, flag: 'self', pm: '一次性财富 −2万', pw: '温度不变', pg: '成长 +14', neg: true, scene: 'single', after: '你没有离开岗位，而是把下班后的时间投入一套完整训练。', delay: { in: 2, title: '工作后的学习成果', hint: '2 年后 · 再学习回报', outcomes: [
        { p: 0.65, when: function () { return S.growth >= 45; }, incomeAdd: 22000, growth: 4, text: '证书与工作经验结合，长期年薪增加 2.2 万。', scene: 'promoYes' },
        { p: 0.35, growth: 10, warmth: 2, text: '这次没有直接加薪，但你找到了更适合自己的学习方向。', scene: 'single' } ] } },
      { label: '继续工作，以后再看机会', desc: '不修改当前收支；保留住房、城市和职业的后续调整节点。', warmth: 3, growth: 3, pm: '收支不变', pw: '温度 +3', pg: '成长 +3', scene: 'promoNo', after: '你暂时不回到课堂，但早期选择不再是一辈子的锁定。' } ] },
    { id: 'graduateCollege', tag: '毕业', title: '本科毕业后的第一份工作', desc: '四年学习结束，限期学费已经完成最后一次扣款。你需要选择职业起点，也开始独立安排居住和生活。', when: function () { return S.education === 'college'; }, effect: { set: { studying: false }, schedule: [{ id: 'rent', in: 1 }, { id: 'cityChoice', in: 2 }, { id: 'romance', in: 3 }] }, choices: [
      { label: '进入成熟企业，走稳定专业路线', desc: '长期年薪 10.5 万，基本生活支出每年 2.4 万；房租另行选择。', incomeSet: 105000, expenseSet: 24000, growth: 5, flag: 'career', set: { employment: 'fulltime' }, pm: '长期收入 10.5万/年 · 基本支出 2.4万/年', pw: '温度不变', pg: '成长 +5', scene: 'promoYes', after: '你拿到正式工牌，开始积累可预期的专业经验。' },
      { label: '加入成长型团队，承担更多不确定性', desc: '长期年薪 8.5 万；三年后根据项目发展获得不同程度的长期加薪。', incomeSet: 85000, expenseSet: 24000, growth: 13, flag: 'self', set: { employment: 'fulltime' }, pm: '长期收入 8.5万/年', pw: '温度不变', pg: '成长 +13', scene: 'single', after: '你选择了一个边界不那么清晰、但能快速学习的团队。',
        delay: { in: 3, title: '成长型团队交出答卷', hint: '3 年后 · 职业跃迁', outcomes: [
          { p: 0.7, incomeAdd: 45000, growth: 6, text: '项目跑通了，你成为骨干，长期年薪增加 4.5 万。', scene: 'promoYes' },
          { p: 0.3, incomeAdd: 20000, growth: 10, text: '项目没有爆发，但你的能力被市场看见，长期年薪增加 2 万。', scene: 'single' } ] } },
      { label: '成为自由职业者，换取时间自主权', desc: '长期年收入 6.5 万，基本支出每年 2.4 万；收入较低，但能自主安排照护与创作。', incomeSet: 65000, expenseSet: 24000, growth: 12, warmth: 4, flag: 'self', set: { employment: 'flexible' }, pm: '长期收入 6.5万/年', pw: '温度 +4', pg: '成长 +12', scene: 'promoNo', after: '你没有固定工位，时间由自己安排，也要自己承担波动。' } ] },
    { id: 'graduateVocational', tag: '毕业', title: '职业技能学习结束', desc: '两年学习完成，限期学费已经完成最后一次扣款。你可以沿技术、服务管理或自由接单三个方向出发。', when: function () { return S.education === 'vocational'; }, effect: { set: { studying: false }, schedule: [{ id: 'rent', in: 1 }, { id: 'cityChoice', in: 2 }, { id: 'romance', in: 3 }] }, choices: [
      { label: '成为技术专员，继续打磨手艺', desc: '长期年薪 9 万，基本支出每年 2.2 万；后续可走技术深造路线。', incomeSet: 90000, expenseSet: 22000, growth: 9, flag: 'career', set: { employment: 'fulltime' }, pm: '长期收入 9万/年 · 基本支出 2.2万/年', pw: '温度不变', pg: '成长 +9', scene: 'promoYes', after: '你凭一套扎实技能进入行业，经验开始变成真正的竞争力。' },
      { label: '进入服务管理，发挥沟通优势', desc: '长期年薪 8 万，基本支出每年 2.2 万；更多的人际协作也带来新的关系支持。', incomeSet: 80000, expenseSet: 22000, warmth: 6, growth: 6, flag: 'family', set: { employment: 'fulltime' }, pm: '长期收入 8万/年', pw: '温度 +6', pg: '成长 +6', scene: 'promoNo', after: '你在人与人的协作里找到自己的位置。' },
      { label: '自由接单，逐步积累个人客户', desc: '长期年收入 6 万，基本支出每年 2.2 万；保留更灵活的生活安排。', incomeSet: 60000, expenseSet: 22000, warmth: 3, growth: 12, flag: 'self', set: { employment: 'flexible' }, pm: '长期收入 6万/年', pw: '温度 +3', pg: '成长 +12', scene: 'single', after: '你从第一批客户开始，慢慢建立自己的口碑。' } ] },
    { id: 'rent', tag: '青年', title: '第一次决定住在哪里', desc: '居住支出是长期变化，之后仍可通过换城市调整。独居、合租或与家人同住，各有不同的自由和支撑。', when: function () { return !S.studying && S.housing === 'undecided'; }, choices: [
      { label: '独立租房，保留完整私人空间', desc: '长期每年增加 1.8 万房租，换取独立与自我探索空间。', growth: 7, flag: 'self', set: { housing: 'solo', housingCost: 18000 }, pm: '长期房租 −1.8万/年', pw: '温度不变', pg: '成长 +7', neg: true, scene: 'single', after: '你拿到第一把属于自己的钥匙，房间不大，但可以按自己的方式生活。' },
      { label: '与朋友合租，分摊成本也分享生活', desc: '长期每年增加 9 千房租，同时获得稳定的朋友联系。', warmth: 6, growth: 4, flag: 'family', set: { housing: 'shared', housingCost: 9000 }, pm: '长期房租 −0.9万/年', pw: '温度 +6', pg: '成长 +4', neg: true, scene: 'promoNo', after: '你们商量家务和账单，也在下班后分享各自的一天。' },
      { label: '与家人同住，暂时降低支出', desc: '不新增房租，保留更多储蓄和相互陪伴；独立空间相对有限。', warmth: 6, growth: 2, flag: 'family', set: { housing: 'family', housingCost: 0 }, pm: '不新增房租', pw: '温度 +6', pg: '成长 +2', scene: 'promoNo', after: '你省下了房租，也需要学习在亲密中保留边界。' } ] },
    { id: 'housingReview', repeatable: true, tag: '调整', title: '居住安排复盘', desc: '住房不是一次选择后永远不变。替换居住方式时，旧房租会同时停止，只保留新方案的一项住房支出。', when: function () { return !S.studying; }, effect: { schedule: [{ id: 'housingReview', in: 10 }] }, choices: [
      { label: '改为独立租房', desc: '停止旧住房方案；新房租 1.8 万/年，增加独立空间。', growth: 6, flag: 'self', set: { housing: 'solo', housingCost: 18000 }, pm: '住房支出调整为 −1.8万/年', pw: '温度不变', pg: '成长 +6', neg: true, scene: 'single', after: '你结束旧居住安排，新房租从下一周期开始单独计算。' },
      { label: '改为与朋友合租', desc: '停止旧住房方案；新房租 9 千/年，保留朋友之间的日常支持。', warmth: 6, growth: 3, flag: 'family', set: { housing: 'shared', housingCost: 9000 }, pm: '住房支出调整为 −0.9万/年', pw: '温度 +6', pg: '成长 +3', neg: true, scene: 'promoNo', after: '旧房租已经停止，新方案只保留这一笔合租费用。' },
      { label: '搬回与家人同住', desc: '停止旧房租，新住房支出为 0；需要城市和生活安排允许共同居住。', when: function () { return S.city !== 'metro'; }, warmth: 7, growth: 2, flag: 'family', set: { housing: 'family', housingCost: 0 }, pm: '停止旧房租 · 新住房支出 0', pw: '温度 +7', pg: '成长 +2', scene: 'endWarm', after: '你结束旧租约回到家中，住房成本与关系安排一起更新。' } ] },
    { id: 'cityChoice', tag: '青年', title: '就业城市的选择', desc: '新的工作机会摆在面前。城市变化会直接修改长期收入和支出；如果已有伴侣，还会出现异地安排。', when: function () { return S.employment !== 'none'; }, effect: { schedule: [{ id: 'housingReview', in: 8 }] }, choices: [
      { label: '去机会更多的大城市', desc: '长期年薪 +3 万、生活支出 +2.4 万；成长机会更多，已有伴侣时需要另作异地安排。', incomeAdd: 30000, expenseAdd: 24000, growth: 9, flag: 'career', set: { city: 'metro' }, relocate: 'metro', schedule: [{ id: 'distancePlan', in: 1, when: function () { return S.partner; } }], pm: '长期收入 +3万/年 · 支出 +2.4万/年', pw: '温度不变', pg: '成长 +9', scene: 'promoYes', after: '你搬进新的城市，通勤路线和人生半径一起重画。' },
      { label: '留在熟悉城市，稳步积累', desc: '长期年薪 +8 千、支出 +3 千，保留原有的亲友网络。', incomeAdd: 8000, expenseAdd: 3000, warmth: 6, growth: 4, flag: 'family', set: { city: 'local' }, pm: '长期收入 +0.8万/年 · 支出 +0.3万/年', pw: '温度 +6', pg: '成长 +4', scene: 'promoNo', after: '你留下熟悉的生活网络，也继续寻找本地的成长空间。' },
      { label: '转向远程工作，降低生活成本', desc: '长期收入 ×0.85、长期支出 ×0.8；需要更强的自律，也获得地点自由。', incomeMult: 0.85, expenseMult: 0.8, growth: 10, warmth: 3, flag: 'self', set: { city: 'remote', employment: 'flexible' }, pm: '长期收入 ×0.85 · 支出 ×0.8', pw: '温度 +3', pg: '成长 +10', scene: 'single', after: '你把工作地点装进行囊，开始学习不被办公室定义的生活。' } ] },
    { id: 'cityReview', age: 38, repeatable: true, tag: '调整', title: '城市与生活半径，重新选择', desc: '每十年可以重新评估一次城市。搬迁会重新检查住房和异地关系，收入机会也会受到成长水平影响。', when: function () { return S.employment !== 'none' && !S.studying; }, effect: { schedule: [{ id: 'cityReview', in: 10 }] }, choices: [
      { label: '迁往大城市，接受新的职业机会', desc: '需要成长 55；长期年薪 +2 万、生活支出 +1.2 万。若原与家人同住，会自动转为合租。', growthNeed: 55, incomeAdd: 20000, expenseAdd: 12000, growth: 7, flag: 'career', set: { city: 'metro' }, relocate: 'metro', schedule: [{ id: 'distancePlan', in: 1, when: function () { return S.partner && S.city === 'metro'; } }], pm: '长期收入 +2万/年 · 支出 +1.2万/年', pw: '温度不变', pg: '成长 +7', scene: 'promoYes', after: '你再次搬动生活半径，住房和关系安排也同步更新。' },
      { label: '回到熟悉城市，靠近原有支持网络', desc: '长期生活支出 ×0.9；不自动增加收入，也不预设关系身份。', expenseMult: 0.9, warmth: 7, growth: 3, flag: 'family', set: { city: 'local' }, pm: '长期生活支出 ×0.9', pw: '温度 +7', pg: '成长 +3', scene: 'promoNo', after: '你把新的工作方式带回熟悉的城市，保留已有的支持网络。' },
      { label: '改为远程或灵活工作', desc: '长期基础收入 ×0.9、生活支出 ×0.9；此后年度收入会有小幅波动。', incomeMult: 0.9, expenseMult: 0.9, warmth: 3, growth: 8, flag: 'self', set: { city: 'remote', employment: 'flexible' }, pm: '长期收入 ×0.9 · 支出 ×0.9', pw: '温度 +3', pg: '成长 +8', scene: 'single', after: '你用一部分收入稳定度换取地点自由，每年实际收入会有波动。' } ] },
    { id: 'romance', min: 21, max: 30, repeatable: true, tag: '青年', title: '亲密关系，还是一个人的远行？', desc: '你遇见了一个想进一步了解的人，也清楚自己同样珍视独处。无论哪种选择，都可以拥有完整的关系网络。', when: function () { return !S.partner; }, choices: [
      { label: '认真了解彼此，进入伴侣关系', desc: '不预设婚姻或生育；之后会由你继续决定共同生活的形式。', warmth: 8, growth: 4, flag: 'family', set: { partner: true }, schedule: [{ id: 'distancePlan', in: 1, when: function () { return S.partner && S.city === 'metro'; } }, { id: 'commitment', in: 3 }], pm: '财富不变', pw: '温度 +8', pg: '成长 +4', scene: 'weddingSimple', after: '你们开始认真分享时间、计划与彼此的边界。' },
      { label: '不进入伴侣关系，经营自己与挚友圈', desc: '不扣关系温度；个人成长更快，并解锁亲友与自选家庭事件。', warmth: 4, growth: 12, flag: 'self', set: { relationshipDecided: true }, schedule: [{ id: 'chosenFamily', in: 3 }, { id: 'romance', in: 5 }], pm: '财富不变', pw: '温度 +4', pg: '成长 +12', scene: 'single', after: '你没有把单身当作空缺，而是认真安排自己与世界的关系。' } ] },
    { id: 'distancePlan', tag: '关系', title: '异地之后，如何保持连接？', desc: '城市选择让你和伴侣暂时分开。距离本身不决定关系好坏，真正重要的是沟通、成本与共同计划。', when: function () { return S.partner && S.city === 'metro'; }, choices: [
      { label: '保留双城生活，固定见面', desc: '每年交通支出 8 千，持续 3 年；用稳定沟通维持连接。', warmth: 9, growth: 3, flag: 'family', term: { id: 'distanceTravel', label: '双城交通', years: 3, expense: 8000 }, pm: '交通 −0.8万/年×3年', pw: '温度 +9', pg: '成长 +3', neg: true, scene: 'weddingSimple', after: '你们把见面和深谈写进日程，距离有了明确的管理方式。' },
      { label: '用一年完成搬迁与团聚', desc: '基础收入 ×0.9，仅持续 1 年，用于搬迁过渡；之后恢复原工资结构。', warmth: 10, growth: 4, flag: 'family', set: { city: 'local' }, term: { id: 'relocation', label: '团聚搬迁过渡', years: 1, incomeMult: 0.9 }, pm: '收入 ×0.9 · 持续1年', pw: '温度 +10', pg: '成长 +4', scene: 'promoNo', after: '你们共同承担一年的过渡成本，把生活重新放回同一座城市。' },
      { label: '坦诚结束关系，保留朋友支持', desc: '不进入婚姻和生育分支；个人成长提升，仍可获得完整结局。', warmth: -3, growth: 9, flag: 'self', set: { partner: false, relationshipDecided: true }, schedule: [{ id: 'chosenFamily', in: 2 }, { id: 'romance', in: 4 }], pm: '财富不变', pw: '温度 −3', pg: '成长 +9', neg: true, scene: 'single', after: '你们承认计划无法重合，也认真告别，而不是让沉默替你们决定。' } ] },
    { id: 'commitment', tag: '关系', title: '共同生活，需要怎样的承诺？', desc: '你们开始讨论未来。结婚不是必选项，婚礼规模也不等于关系质量；每种形式都有不同的资源与回报。', when: function () { return S.partner; }, effect: { set: { commitmentDone: true }, schedule: [{ id: 'familyPlan', in: 2 }, { id: 'relationshipReview', in: 4 }] }, choices: [
      { label: '旅行结婚或简单登记', desc: '一次性支出 3 万，把更多积蓄留给共同生活。', cash: -30000, warmth: 10, growth: 3, flag: 'family', set: { married: true }, pm: '一次性财富 −3万', pw: '温度 +10', pg: '成长 +3', neg: true, scene: 'weddingSimple', after: '你们用简单的方式确认承诺，把预算和注意力留给日常。' },
      { label: '举办盛大婚礼，连接两个家庭与亲友网络', desc: '一次性支出 15 万；两年后的亲友支持金额并不确定，成长和就业状态可能影响后续合作机会。', cash: -150000, warmth: 8, growth: 4, flag: 'family', set: { married: true }, pm: '一次性财富 −15万', pw: '温度 +8', pg: '成长 +4', neg: true, scene: 'weddingGrand', after: '这场仪式连接了更广的亲友网络，但它不是固定返利或保证加薪的投资。',
        delay: { in: 2, title: '婚礼之后的支持网络', hint: '2 年后 · 不确定的亲友支持', outcomes: [
          { p: 0.4, cash: 40000, warmth: 8, growth: 4, schedule: [{ id: 'networkOpportunity', in: 2, when: function () { return S.growth >= 55 && S.employment !== 'none'; } }], text: '亲友提供合计 4 万支持；若你持续成长且有工作，几年后还可能出现合作机会。', scene: 'endBoth' },
          { p: 0.35, cash: 25000, warmth: 10, growth: 3, text: '贺礼与资助合计 2.5 万，更重要的是几个家庭开始真正互相往来。', scene: 'endWarm' },
          { p: 0.25, warmth: 7, growth: 8, text: '没有形成可观的经济支持，但你在筹备与协商中认识了更广泛的亲友网络。', scene: 'endWarm' } ] } },
      { label: '不办理婚姻，继续以伴侣身份生活', desc: '不产生婚礼费用，保留共同生活与生育选择；个人边界和空间更清晰。', warmth: 7, growth: 7, flag: 'self', set: { married: false }, pm: '财富不变', pw: '温度 +7', pg: '成长 +7', scene: 'promoNo', after: '你们不需要一纸证书证明关系，而是继续讨论具体的责任与计划。' } ] },
    { id: 'familyPlan', tag: '关系', title: '是否把育儿写进未来？', desc: '无论是否结婚，你们都可以讨论生育。孩子不是默认剧情，不生育也会解锁自己的关系与成长事件。', when: function () { return S.partner; }, effect: { set: { familyPlanDone: true } }, choices: [
      { label: '迎接一个孩子', desc: '一次性准备费用 2 万；基础抚养支出每年 2.4 万，持续 20 年。之后出现照护和教育选择。', cash: -20000, warmth: 10, growth: 3, flag: 'family', set: { children: 1 }, term: { id: 'childBasic', label: '子女基础抚养', years: 20, expense: 24000, load: 0.1 }, schedule: [{ id: 'childCare', in: 1 }, { id: 'childSchool', in: 6 }], pm: '准备 −2万 · 抚养 −2.4万/年×20年', pw: '温度 +10', pg: '成长 +3', neg: true, scene: 'babySelf', after: '你们决定迎接孩子，也开始为长期照护、教育和自己的时间重新做预算。' },
      { label: '不生育，把资源投入彼此与更广阔的关系', desc: '不产生抚养费用；个人成长提升，之后解锁亲友、社区与自选家庭事件。', warmth: 6, growth: 10, flag: 'self', set: { childfree: true }, schedule: [{ id: 'chosenFamily', in: 3 }], pm: '财富不变', pw: '温度 +6', pg: '成长 +10', scene: 'endWarm', after: '你们把不育儿当作主动选择，而不是缺失，开始认真安排另一种充实生活。' } ] },
    { id: 'childCare', tag: '育儿', title: '第一年的照护安排', desc: '照护需要钱，也需要真实陪伴。亲自照顾、专业托育和灵活工作都不是道德答案，而是不同的资源组合。', when: function () { return S.children > 0; }, effect: { schedule: [{ id: 'careReview', in: 1 }] }, choices: [
      { label: '一年减少工作，亲自建立日常照护', desc: '基础收入 ×0.8，仅持续 1 年；高陪伴，但短期现金流压力更大。', warmth: 11, growth: 3, flag: 'family', term: { id: 'parentalLeave', label: '育儿减薪', years: 1, incomeMult: 0.8, load: 0.45 }, pm: '收入 ×0.8 · 持续1年', pw: '温度 +11', pg: '成长 +3', scene: 'babySelf', after: '你把一年的一部分工作时间换成日常照护，减薪会在一年后自动结束。' },
      { label: '请育儿嫂，同时保留固定陪伴时间', desc: '育儿嫂每年 6 万，持续 2 年；工作安排保持稳定，固定陪伴让关系继续增长。', warmth: 7, growth: 5, flag: 'family', term: { id: 'childNanny', label: '育儿嫂', years: 2, expense: 60000, load: 0.05 }, pm: '托育 −6万/年×2年', pw: '温度 +7', pg: '成长 +5', neg: true, scene: 'babyNanny', after: '专业照护分担了劳动，你们仍把固定陪伴写进每天的安排。' } ] },
    { id: 'careReview', tag: '育儿', title: '照护安排复盘', desc: '一年过去，你可以调整早期决定。所有减薪和托育费用都有明确期限，也可以在这里提前结束。', when: function () { return S.children > 0; }, choices: [
      { label: '减少两年工作量，增加共同时间', desc: '基础收入 ×0.95，持续 2 年；原育儿嫂等其他安排仍按原期限计费，与本次减薪并行。', warmth: 8, growth: 3, flag: 'family', term: { id: 'careTime', label: '亲子时间调整', years: 2, incomeMult: 0.95, load: 0.25 }, pm: '收入 ×0.95 · 原照护费用继续', pw: '温度 +8', pg: '成长 +3', scene: 'babySelf', after: '你重新划分工作与家庭时间；减薪持续两年，原有托育费用仍按各自期限单独结算。' },
      { label: '结束育儿嫂，改为家人协作照护', desc: '立即停止育儿嫂费用；基础收入 ×0.9，仅持续 1 年。', warmth: 10, growth: 3, flag: 'family', stopTerm: 'childNanny', term: { id: 'familyCare', label: '家人协作过渡', years: 1, incomeMult: 0.9, load: 0.35 }, when: function () { return hasTerm('childNanny'); }, pm: '停止育儿嫂 · 收入 ×0.9持续1年', pw: '温度 +10', pg: '成长 +3', scene: 'babySelf', after: '你们结束原有托育安排，用一年的过渡重新分配照护劳动。' },
      { label: '维持当前安排，把成长投向自己', desc: '不改变现有收支，也不扣关系温度；把省下的协调精力用于学习。', warmth: 3, growth: 9, flag: 'self', pm: '收支不变', pw: '温度 +3', pg: '成长 +9', scene: 'single', after: '现有安排运转良好，你把新的精力投向自己的成长。' } ] },
    { id: 'childSchool', tag: '育儿', title: '教育投入的上限在哪里？', desc: '教育支出不等于爱的多少。你需要在家庭预算、孩子需求与自己的生活之间划出可持续边界。', when: function () { return S.children > 0; }, choices: [
      { label: '公立教育加兴趣支持', desc: '每年增加 1.2 万，持续 6 年；保留共同活动和较多家庭储蓄。', warmth: 7, growth: 4, flag: 'family', term: { id: 'childEnrichment', label: '兴趣与教育支持', years: 6, expense: 12000, load: 0.05 }, pm: '教育 −1.2万/年×6年', pw: '温度 +7', pg: '成长 +4', neg: true, scene: 'babySelf', after: '你们选择适度的教育投入，也为家庭其他目标保留空间。' },
      { label: '选择高投入教育方案', desc: '每年增加 6 万，持续 6 年；节省大量协调时间，但长期现金流压力更高。', warmth: 5, growth: 7, flag: 'career', term: { id: 'childPrivate', label: '高投入教育', years: 6, expense: 60000, load: 0.05 }, pm: '教育 −6万/年×6年', pw: '温度 +5', pg: '成长 +7', neg: true, scene: 'babyNanny', after: '你们购买了更完整的教育服务，也需要持续审视它是否仍符合全家的需要。' } ] },
    { id: 'networkOpportunity', tag: '机会', title: '亲友网络中的合作机会', desc: '这次机会由盛大婚礼后的支持网络触发，但是否能转化为收入，仍取决于你的成长和当前工作状态。', when: function () { return S.employment !== 'none'; }, choices: [
      { label: '接受合作，花两年做出成果', desc: '不立即加薪；两年后根据成长和就业状态结算，转型期不会凭空恢复旧工资。', growth: 7, flag: 'career', pm: '当前收支不变', pw: '温度不变', pg: '成长 +7', scene: 'promoYes', after: '你把亲友介绍变成一份正式合作，而不是直接兑现的人情。', delay: { in: 2, title: '亲友合作的实际成果', hint: '2 年后 · 合作回报', outcomes: [
        { p: 0.55, when: function () { return S.growth >= 65; }, incomeAdd: 20000, warmth: 3, text: '能力与合作关系相互配合，长期年薪增加 2 万。', scene: 'promoYes' },
        { p: 0.45, cash: 30000, growth: 7, warmth: 3, text: '合作只带来 3 万一次性收入，没有形成永久加薪。', scene: 'endBoth' } ] } },
      { label: '不接受合作，保留亲友往来', desc: '不承担额外工作，关系仍因清晰边界而受益。', warmth: 7, growth: 3, flag: 'family', pm: '收支不变', pw: '温度 +7', pg: '成长 +3', scene: 'endWarm', after: '你把人情和合同分开，关系没有因为拒绝合作而消失。' } ] },
    { id: 'chosenFamily', tag: '关系', title: '重要的人，不只有一种身份', desc: '伴侣和孩子都不是幸福的必要条件。你可以经营挚友、亲属、邻里与社区，也可以继续拓展自己的世界。', choices: [
      { label: '建立稳定的亲友互助网络', desc: '一次性活动与互助支出 1 万，换来长期可靠的关系支持。', cash: -10000, warmth: 12, growth: 4, flag: 'family', pm: '一次性财富 −1万', pw: '温度 +12', pg: '成长 +4', neg: true, scene: 'endWarm', after: '你们约定在疾病、搬迁和低落时彼此出现，关系有了具体的承接方式。' },
      { label: '投入个人创作与远行', desc: '一次性支出 2 万，换取更强的自我成长和独立生活能力。', cash: -20000, warmth: 3, growth: 14, flag: 'self', pm: '一次性财富 −2万', pw: '温度 +3', pg: '成长 +14', neg: true, scene: 'single', after: '你把时间投向真正想做的事，独处不再意味着孤单。' } ] },
    { id: 'relationshipReview', tag: '关系', title: '共同生活的中期调整', desc: '关系需要随着人生变化重新协商，而不是沿用早年默认的分工。', when: function () { return S.partner; }, choices: [
      { label: '保留固定相处预算与时间', desc: '每年共同活动支出 6 千，持续 3 年，到期自动结束。', warmth: 10, growth: 3, flag: 'family', term: { id: 'relationshipTime', label: '共同活动预算', years: 3, expense: 6000 }, pm: '活动 −0.6万/年×3年', pw: '温度 +10', pg: '成长 +3', neg: true, scene: 'promoNo', after: '你们把相处从有空再说变成稳定而具体的安排。' },
      { label: '保留更多独立空间', desc: '不改变收支，双方在各自成长中获得新的能量。', warmth: 5, growth: 11, flag: 'self', pm: '财富不变', pw: '温度 +5', pg: '成长 +11', scene: 'single', after: '你们学会既相互依靠，也允许彼此拥有独立的方向。' },
      { label: '共同完成一个长期项目', desc: '一次性投入 2 万；两年后获得关系与职业上的复合回响。', cash: -20000, warmth: 6, growth: 8, flag: 'self', pm: '一次性财富 −2万', pw: '温度 +6', pg: '成长 +8', neg: true, scene: 'endBoth', after: '你们开始一起完成一件超出日常琐事的事情。',
        delay: { in: 2, title: '共同项目有了结果', hint: '2 年后 · 共同项目', outcomes: [
          { p: 0.5, cash: 50000, warmth: 5, growth: 5, text: '项目带来 5 万收入，你们也更懂得如何合作。', scene: 'endBoth' },
          { p: 0.5, warmth: 10, growth: 8, text: '项目没有赚钱，但一起完成它的过程成为重要的共同记忆。', scene: 'endWarm' } ] } } ] },
    { id: 'parentsCare', age: 45, tag: '照护', title: '父母需要长期照护', desc: '照护不是亲自或冷漠的二选一。时间、专业服务、沟通和亲属协作可以组合，也能在两年后重新调整。', effect: { schedule: [{ id: 'parentsReview', in: 1 }] }, choices: [
      { label: '一年减少工作，承担更多亲自照护', desc: '一次性支出 4 万；基础收入 ×0.85，仅持续 1 年；原有付费照护若存在会先结束。', cash: -40000, warmth: 12, growth: 3, flag: 'family', stopTerms: ['parentNanny', 'parentRemote', 'parentCareLater'], term: { id: 'parentCareLeave', label: '父母照护减薪', years: 1, incomeMult: 0.85, load: 0.45 }, pm: '支出 −4万 · 收入 ×0.85持续1年', pw: '温度 +12', pg: '成长 +3', neg: true, scene: 'hospitalSelf', after: '你亲自承担更多照护，也知道这一年的减薪会在期满后结束。' },
      { label: '请专业护工，同时保持固定探望', desc: '专业照护每年 4 万，持续 2 年；固定探望和沟通让关系继续升温。', warmth: 9, growth: 4, flag: 'family', term: { id: 'parentNanny', label: '父母专业照护', years: 2, expense: 40000, load: 0.05 }, pm: '照护 −4万/年×2年', pw: '温度 +9', pg: '成长 +4', neg: true, scene: 'hospitalCare', after: '专业护工承担劳动，你保留固定探望和重要决定的参与。' },
      { label: '远程协调，联合亲属分工', desc: '协调与照护每年 2 万，持续 2 年；保留更多工作时间，也维持稳定联系。', warmth: 5, growth: 7, flag: 'self', term: { id: 'parentRemote', label: '远程照护安排', years: 2, expense: 20000, load: 0.15 }, pm: '照护 −2万/年×2年', pw: '温度 +5', pg: '成长 +7', neg: true, scene: 'hospitalCare', after: '你建立清晰的照护表和沟通机制，而不是把远程等同于缺席。' } ] },
    { id: 'parentsReview', tag: '照护', title: '重新安排父母照护', desc: '父母的需要和你的资源都发生了变化。一年照护安排已经接受检验，现在可以调整下一阶段的时间与费用。', choices: [
      { label: '用一年降低工作量，增加陪伴', desc: '基础收入 ×0.92，持续 1 年；原有限期照护仍按原计划到期。', warmth: 9, growth: 3, flag: 'family', term: { id: 'parentCareTime', label: '父母陪伴调整', years: 1, incomeMult: 0.92, load: 0.35 }, pm: '收入 ×0.92 · 持续1年', pw: '温度 +9', pg: '成长 +3', scene: 'hospitalSelf', after: '你把下一年的部分工作时间留给父母，期限和代价都很明确。' },
      { label: '延续专业照护，再安排两年', desc: '先结束原专业照护、远程照护和旧后期安排，再以每年 2 万建立 2 年新方案，不重复叠加。', warmth: 6, growth: 5, flag: 'family', stopTerms: ['parentNanny', 'parentRemote', 'parentCareLater'], term: { id: 'parentCareLater', label: '后期专业照护', years: 2, expense: 20000, load: 0.05 }, pm: '停止旧照护 · 新照护 −2万/年×2年', pw: '温度 +6', pg: '成长 +5', neg: true, scene: 'hospitalCare', after: '旧的专业与远程照护费用已全部结束，新方案只保留每年 2 万这一项。' },
      { label: '由亲属轮值，停止付费照护', desc: '立即停止父母专业照护、远程照护和旧后期安排，以明确分工维持关系。', warmth: 8, growth: 3, flag: 'family', stopTerms: ['parentNanny', 'parentRemote', 'parentCareLater'], pm: '停止全部旧照护费用', pw: '温度 +8', pg: '成长 +3', scene: 'endWarm', after: '亲属们把轮值、就医和沟通写清楚，全部旧付费安排立即结束。' } ] },
    { id: 'sidejobReview', tag: '调整', title: '副业是否继续？', desc: '副业收入是限期收益，不是永久工资。你可以提前结束、按原计划到期，或把它转成真正的长期事业。', when: function () { return hasTerm('sidejob'); }, choices: [
      { label: '立即结束副业，收回时间', desc: '从现在起停止副业收入，增加个人成长和重要关系的时间。', warmth: 5, growth: 7, flag: 'self', stopTerm: 'sidejob', pm: '立即停止副业收入', pw: '温度 +5', pg: '成长 +7', scene: 'promoNo', after: '你关掉副业工作台，收入从下一周期起恢复为基础工资。' },
      { label: '按原计划做到期满', desc: '不改变副业期限，把额外精力用于流程和学习。', growth: 6, flag: 'career', pm: '副业期限不变', pw: '温度不变', pg: '成长 +6', scene: 'promoYes', after: '你决定完成原定期限，但不再默认它永远持续。' },
      { label: '转为长期事业，承担经营波动', desc: '停止限期副业，长期基础年薪增加 3 万，就业状态转为创业者。', incomeAdd: 30000, growth: 12, flag: 'career', stopTerm: 'sidejob', set: { employment: 'business' }, pm: '停止副业 · 长期收入 +3万/年', pw: '温度不变', pg: '成长 +12', scene: 'promoYes', after: '副业从限期项目变成长期事业，后续裁员事件将不再适用于你。' } ] },
    { id: 'reemployment', tag: '调整', title: '重新就业，把经验放进新位置', desc: '转型期结束。你可以选择稳定岗位、灵活工作，或用一部分积蓄开启长期经营。', when: function () { return S.employment === 'none'; }, choices: [
      { label: '进入稳定岗位，恢复长期工资', desc: '从下一周期起，长期基础年薪设为 11 万。', incomeSet: 110000, growth: 7, flag: 'career', set: { employment: 'fulltime' }, pm: '长期收入 11万/年', pw: '温度不变', pg: '成长 +7', scene: 'promoYes', after: '你重新获得稳定工资，转型期正式结束。' },
      { label: '选择灵活工作，保留时间自主权', desc: '从下一周期起，长期基础年薪设为 7 万。', incomeSet: 70000, warmth: 6, growth: 11, flag: 'self', set: { employment: 'flexible' }, pm: '长期收入 7万/年', pw: '温度 +6', pg: '成长 +11', scene: 'promoNo', after: '你用较低收入换回更灵活的时间安排。' },
      { label: '投入 5 万，开始长期经营', desc: '一次性支出；长期基础年薪设为 8 万，三年后检验经营结果。', cash: -50000, incomeSet: 80000, growth: 14, flag: 'career', set: { employment: 'business' }, pm: '支出 −5万 · 长期收入 8万/年', pw: '温度不变', pg: '成长 +14', neg: true, scene: 'promoYes', after: '你把转型期的积累变成一份长期事业。',
        delay: { in: 3, title: '重新出发后的事业', hint: '3 年后 · 经营结果', outcomes: [
          { p: 0.55, incomeAdd: 60000, growth: 6, text: '经营逐渐稳定，长期基础年薪增加 6 万。', scene: 'endBoth' },
          { p: 0.45, growth: 12, warmth: 4, text: '生意没有快速扩张，但你建立了更适合自己的工作节奏。', scene: 'endWarm' } ] } } ] },
    { id: 'careerReset', age: 50, tag: '调整', title: '职业生涯的中场调整', desc: '早期方向不必永远延续。你可以长期减负、争取管理责任，或通过再培训改变收入结构。', when: function () { return S.employment !== 'none'; }, choices: [
      { label: '长期减少工时，换取生活空间', desc: '长期基础收入 ×0.85，不会自动恢复；关系与自我成长提升。', incomeMult: 0.85, warmth: 9, growth: 8, flag: 'family', pm: '长期收入 ×0.85', pw: '温度 +9', pg: '成长 +8', scene: 'promoNo', after: '你把减负写进长期工作安排，而不是一个含糊的暂时承诺。' },
      { label: '承担管理责任，争取长期加薪', desc: '需要成长达到 60；长期年薪 +4 万，未来 10 年增加管理负荷，更多协调责任会压缩自由时间。', growthNeed: 60, incomeAdd: 40000, warmth: -3, growth: 7, flag: 'career', term: { id: 'managementLoad', label: '管理责任', years: 10, load: 0.3 }, pm: '长期收入 +4万/年 · 管理负荷10年', pw: '温度 −3', pg: '成长 +7', neg: true, scene: 'promoYes', after: '你接下长期管理职责，薪水和责任一起增加；这份负荷会持续到 60 岁。' },
      { label: '投入 4 万再培训，准备转向', desc: '一次性支出；两年后检验新能力带来的长期收入变化。', cash: -40000, growth: 14, flag: 'self', pm: '一次性财富 −4万', pw: '温度不变', pg: '成长 +14', neg: true, scene: 'single', after: '你为职业下半场增加一套新工具。',
        delay: { in: 2, title: '中场再培训的结果', hint: '2 年后 · 职业转型', outcomes: [
          { p: 0.7, when: function () { return S.growth >= 60; }, incomeMult: 1.18, growth: 6, text: '新能力与旧经验形成组合，长期基础收入提升 18%。', scene: 'promoYes' },
          { p: 0.3, growth: 12, warmth: 3, text: '转型没有带来加薪，但你找到了更适合后半程的工作方式。', scene: 'endWarm' } ] } } ] },
    { id: 'lifeDesign', age: 54, tag: '调整', title: '人生后段，重新分配时间', desc: '职业、关系和自我都不必沿用早年的比例。你可以用一份明确预算，为接下来几年保留真正重视的东西。', choices: [
      { label: '建立三年健康与学习预算', desc: '每年支出 1 万，持续 3 年，到期自动结束；投资身体与好奇心。', growth: 14, warmth: 3, flag: 'self', term: { id: 'midlifeLearning', label: '健康与学习预算', years: 3, expense: 10000 }, pm: '学习 −1万/年×3年', pw: '温度 +3', pg: '成长 +14', neg: true, scene: 'single', after: '你把健康检查、课程和练习放进日程，也写清楚这项预算只持续三年。' },
      { label: '与重要的人完成愿望清单', desc: '一次性支出 2 万；不预设伴侣或孩子，把共同时间留给彼此惦记的人。', cash: -20000, warmth: 12, growth: 6, flag: 'family', pm: '一次性财富 −2万', pw: '温度 +12', pg: '成长 +6', neg: true, scene: 'endWarm', after: '你们把一直想做的事逐项完成，关系不靠身份命名，而靠共同经历延续。' },
      { label: '整理资产与技能，保持从容节奏', desc: '不新增收支，梳理长期安排；获得稳健的成长与关系空间。', warmth: 5, growth: 9, flag: 'self', pm: '收支不变', pw: '温度 +5', pg: '成长 +9', scene: 'promoNo', after: '你没有增加新的承诺，而是把已有资源安排得更清楚。' } ] },
    { id: 'retirementPlan', age: 58, tag: '晚程', title: '六十岁之前，想留下什么？', desc: '人生没有统一模板。你可以安排退休、继续学习，或把多年经验转化为一张互助网络。', choices: [
      { label: '为退休生活做一次长期旅行', desc: '一次性支出 3 万，提升关系温度与个人成长。', cash: -30000, warmth: 8, growth: 9, flag: 'self', pm: '一次性财富 −3万', pw: '温度 +8', pg: '成长 +9', neg: true, scene: 'weddingSimple', after: '你把地图铺开，这一次不再把远方推迟到以后。' },
      { label: '继续学习一项新能力', desc: '每年学习支出 1.5 万，持续 2 年，到期自动结束。', growth: 15, warmth: 3, flag: 'self', term: { id: 'laterLearning', label: '晚程学习', years: 2, expense: 15000 }, pm: '学习 −1.5万/年×2年', pw: '温度 +3', pg: '成长 +15', neg: true, scene: 'single', after: '你再次成为学生，年龄没有取消好奇心。' },
      { label: '建立经验分享与互助网络', desc: '一次性支出 2 万，把经验转化为可靠的关系支持。', cash: -20000, warmth: 13, growth: 6, flag: 'family', pm: '一次性财富 −2万', pw: '温度 +13', pg: '成长 +6', neg: true, scene: 'endWarm', after: '你开始帮助后来者，也让多年经验继续在别人身上生长。' } ] }
  ];

  var RANDOM_EVENTS = [
    { id: 'startup', min: 22, max: 45, tag: '际遇', title: '老友的创业邀约', desc: '朋友拿出一份商业计划书。你可以只出资、不辞职，三年后检验投资与合作关系。', when: function () { return S.employment !== 'none'; }, choices: [
      { label: '投入 8 万，成为合伙人', desc: '一次性投资 8 万，不修改工资；三年后揭晓创业结果。', cash: -80000, growth: 8, flag: 'career', pm: '一次性财富 −8万', pw: '温度不变', pg: '成长 +8', neg: true, scene: 'promoYes', after: '你签下合伙协议，把一部分积蓄交给未来。',
        delay: { in: 3, title: '创业账本揭晓', hint: '3 年后 · 创业结果', outcomes: [
          { p: 0.4, cash: 240000, warmth: 4, growth: 4, text: '公司完成融资，你收回 24 万，朋友也第一时间与你分享好消息。', scene: 'endBoth' },
          { p: 0.35, cash: 80000, growth: 5, text: '公司平稳退出，你拿回本金，也获得了完整的项目经验。', scene: 'single' },
          { p: 0.25, warmth: -3, growth: 6, text: '项目失败，本金归零；你们为责任争执过，最终仍把边界说清楚。', scene: 'endFire' } ] } },
      { label: '婉拒投资，继续支持朋友', desc: '不承担本金风险，也不影响彼此关系。', warmth: 3, growth: 3, pm: '财富不变', pw: '温度 +3', pg: '成长 +3', scene: 'promoNo', after: '你坦白自己的风险边界，朋友尊重了你的选择。' } ] },
    { id: 'course', min: 22, max: 44, tag: '际遇', title: '一张在职进修通知书', desc: '课程一次性收费 6 万，不会形成永久学费。它可能在两年后转化为长期加薪，也可能只改变你的方向。', when: function () { return S.employment !== 'none'; }, choices: [
      { label: '投入 6 万，系统进修', desc: '一次性支出；两年后检验学习成果。', cash: -60000, growth: 13, flag: 'self', pm: '一次性财富 −6万', pw: '温度不变', pg: '成长 +13', neg: true, scene: 'single', after: '你把一部分周末交给课程，费用只发生这一次。',
        delay: { in: 2, title: '进修后的新机会', hint: '2 年后 · 学习回报', outcomes: [
          { p: 0.75, when: function () { return S.growth >= 55; }, incomeMult: 1.22, growth: 4, text: '持续成长让能力被新的岗位看见，长期基础收入提升 22%。', scene: 'promoYes' },
          { p: 0.25, growth: 12, warmth: 3, text: '学习没有直接加薪，却让你找到更愿意长期投入的方向。', scene: 'single' } ] } },
      { label: '暂不缴费，选择低成本自学', desc: '不发生课程支出，成长较慢，也保留更多生活时间。', warmth: 4, growth: 5, pm: '财富不变', pw: '温度 +4', pg: '成长 +5', scene: 'promoNo', after: '你用公开资料和自己的节奏继续前进。' } ] },
    { id: 'health', min: 28, max: 52, tag: '危机', title: '体检报告上的红字', desc: '医生建议调整作息。休养只持续一年，继续冲刺的收入也只持续两年，不会变成永久状态。', choices: [
      { label: '休养一年，重新安排作息', desc: '基础收入 ×0.9，仅持续 1 年；到期自动恢复，成长与关系得到改善。', warmth: 6, growth: 9, flag: 'self', term: { id: 'healthRest', label: '健康休养减薪', years: 1, incomeMult: 0.9 }, pm: '收入 ×0.9 · 持续1年', pw: '温度 +6', pg: '成长 +9', scene: 'hospitalSelf', after: '你把休养限制在明确的一年，重新学习按时吃饭和睡觉。',
        delay: { in: 2, title: '休养后的复查', hint: '2 年后 · 健康回响', outcomes: [
          { p: 1, warmth: 4, growth: 6, text: '指标恢复正常。减薪早已结束，你保留了更可持续的生活习惯。', scene: 'promoNo' } ] } },
      { label: '冲刺两年，接下额外项目', desc: '每年额外收入 3 万，仅持续 2 年；健康与相处时间承担明确代价。', warmth: -5, growth: 5, flag: 'career', term: { id: 'healthSprint', label: '额外项目收入', years: 2, income: 30000, load: 0.45 }, pm: '收入 +3万/年×2年', pw: '温度 −5', pg: '成长 +5', neg: true, scene: 'promoYes', after: '你接下两年的额外项目，收入到期自动停止，身体账单却可能随后到来。',
        delay: { in: 2, title: '身体开出的账单', hint: '2 年后 · 健康代价', outcomes: [
          { p: 0.65, cash: -100000, growth: -5, text: '身体迫使你停下来，一次性治疗与休养花去 10 万。', scene: 'hospitalSelf' },
          { p: 0.35, cash: -30000, growth: 3, text: '几次小病及时提醒了你，一次性治疗和调整花去 3 万。', scene: 'hospitalCare' } ] } } ] },
    { id: 'journey', min: 20, max: 54, tag: '际遇', title: '搁置多年的远行', desc: '你可以独自出发，也可以与重要的人同行。它是一笔一次性消费，也可能在三年后带来新机会。', choices: [
      { label: '花 5 万，认真出发一次', desc: '一次性支出，提升关系与成长；三年后揭晓旅途回响。', cash: -50000, warmth: 10, growth: 7, flag: 'self', pm: '一次性财富 −5万', pw: '温度 +10', pg: '成长 +7', neg: true, scene: 'weddingSimple', after: '你终于出发，山海不再只是手机里的图片。',
        delay: { in: 3, title: '远行带回来的东西', hint: '3 年后 · 旅途回响', outcomes: [
          { p: 0.5, incomeAdd: 15000, growth: 4, text: '旅途灵感变成长期合作，基础年薪增加 1.5 万。', scene: 'endBoth' },
          { p: 0.5, warmth: 7, growth: 7, text: '旅行没有变现，却成了你与重要的人反复讲起的共同记忆。', scene: 'endWarm' } ] } },
      { label: '今年不出发，先做附近的探索', desc: '不支付远行费用，也不扣关系温度；保留一点低成本的新鲜感。', warmth: 2, growth: 3, pm: '财富不变', pw: '温度 +2', pg: '成长 +3', scene: 'single', after: '你没有出发去远方，但重新走了一遍生活的城市。' } ] },
    { id: 'sidejob', min: 22, max: 43, tag: '两难', title: '下班后的第二份事业', desc: '副业每年增加 4 万，只持续 3 年。第二年可以复盘，提前结束或转为长期事业。', when: function () { return S.employment !== 'none' && !hasTerm('sidejob'); }, choices: [
      { label: '接下限期三年的副业', desc: '副业收入 +4 万/年，持续 3 年；减少部分自由时间。', warmth: -3, growth: 8, flag: 'career', term: { id: 'sidejob', label: '限期副业', years: 3, income: 40000, load: 0.45 }, schedule: [{ id: 'sidejobReview', in: 2 }], pm: '副业 +4万/年×3年', pw: '温度 −3', pg: '成长 +8', neg: true, scene: 'promoYes', after: '你接下限期副业，第二年还可以重新决定是否继续。',
        delay: { in: 3, title: '副业的最终账本', hint: '3 年后 · 副业成败', outcomes: [
          { p: 0.5, cash: 150000, growth: 5, text: '副业完成大客户项目，一次性再带来 15 万收益。', scene: 'endBoth' },
          { p: 0.5, cash: -40000, growth: 7, text: '合作中止产生 4 万一次性损失，但你及时止损，也积累了经验。', scene: 'endFire' } ] } },
      { label: '不接，把时间留给生活与学习', desc: '不增加收入，也不默认关系受损；保留自我成长空间。', warmth: 5, growth: 6, flag: 'self', pm: '收入不变', pw: '温度 +5', pg: '成长 +6', scene: 'promoNo', after: '你保留工作之外的时间，用来休息、相处或学习。' } ] },
    { id: 'loan', min: 22, max: 52, tag: '际遇', title: '朋友开口借钱', desc: '一位老朋友想借 5 万周转。借款是一次性支出，归还或失约会在三年后揭晓。', choices: [
      { label: '借出 5 万，帮朋友渡难关', desc: '一次性支出；三年后揭晓借款结果。', cash: -50000, warmth: 5, growth: 2, flag: 'family', pm: '一次性财富 −5万', pw: '温度 +5', pg: '成长 +2', neg: true, scene: 'hospitalSelf', after: '你把转账和一句「慢慢来」发了过去。',
        delay: { in: 3, title: '那张借条有了下文', hint: '3 年后 · 借款结果', outcomes: [
          { p: 0.7, cash: 65000, warmth: 4, text: '朋友归还 6.5 万，也认真感谢了你曾经的信任。', scene: 'endWarm' },
          { p: 0.3, warmth: -4, growth: 5, text: '钱没有回来，你最终停止追讨，也重新学会了关系中的边界。', scene: 'single' } ] } },
      { label: '坦诚拒绝，帮助朋友寻找别的资源', desc: '不借出本金，仍通过信息和时间提供支持。', warmth: 2, growth: 3, pm: '财富不变', pw: '温度 +2', pg: '成长 +3', scene: 'single', after: '你没有出钱，但花了一个晚上帮朋友梳理其他解决办法。' } ] },
    { id: 'market', min: 22, max: 55, tag: '危机', title: '市场突然下跌', desc: '离场会立即产生一次性损失，持有则把结果交给两年后的市场。', when: function () { return S.wealth > 100000; }, choices: [
      { label: '立刻离场，接受 8% 损失', desc: '当前资产一次性 ×0.92，之后不再承担这次波动。', wealthMult: 0.92, warmth: 2, growth: 3, pm: '一次性资产 ×0.92', pw: '温度 +2', pg: '成长 +3', neg: true, scene: 'endFire', after: '你按下卖出键，资产变小了，但风险也到此为止。' },
      { label: '继续持有，等待周期反转', desc: '当前不修改资产；两年后统一结算涨跌。', growth: 4, pm: '资产暂不变', pw: '温度不变', pg: '成长 +4', scene: 'single', after: '你关掉行情软件，等待一个明确的周期结果。',
        delay: { in: 2, title: '市场走完一轮周期', hint: '2 年后 · 投资结果', outcomes: [
          { p: 0.55, wealthMult: 1.15, warmth: 3, text: '市场反弹，当前资产一次性增长 15%。', scene: 'endBoth' },
          { p: 0.45, wealthMult: 0.88, growth: 4, text: '下跌持续，当前资产一次性缩水 12%，你重新检查了风险边界。', scene: 'endFire' } ] } } ] },
    { id: 'community', min: 20, max: 54, tag: '际遇', title: '社区里的一盏灯', desc: '社区需要长期帮扶。参与是一次性捐助加时间投入，不会形成永久支出。', choices: [
      { label: '捐出 3 万，并成为志愿者', desc: '一次性支出；四年后揭晓善意以何种方式回来。', cash: -30000, warmth: 9, growth: 6, flag: 'family', pm: '一次性财富 −3万', pw: '温度 +9', pg: '成长 +6', neg: true, scene: 'endWarm', after: '你认识了楼道里许多从前只点头示意的人。',
        delay: { in: 4, title: '善意绕了一圈', hint: '4 年后 · 善意回响', outcomes: [
          { p: 0.45, incomeAdd: 25000, warmth: 4, text: '志愿伙伴介绍长期合作，基础年薪增加 2.5 万。', scene: 'endBoth' },
          { p: 0.55, warmth: 9, growth: 5, text: '你帮助过的人也开始帮助别人，社区成为可靠的支持网络。', scene: 'endWarm' } ] } },
      { label: '只做一次志愿服务，不捐款', desc: '不发生支出，用较少时间建立新的联系。', warmth: 4, growth: 3, pm: '财富不变', pw: '温度 +4', pg: '成长 +3', scene: 'promoNo', after: '你贡献了一个下午，也为自己的生活打开一扇小窗。' } ] },
    { id: 'hobby', min: 19, max: 55, tag: '际遇', title: '重拾被遗忘的爱好', desc: '课程每年 1.2 万，只持续 3 年。到期自动停止，不会成为永久负担。', choices: [
      { label: '学习三年，给热爱一个正式位置', desc: '每年支出 1.2 万，持续 3 年；三年后揭晓创作回响。', warmth: 8, growth: 12, flag: 'self', term: { id: 'hobbyCourse', label: '兴趣课程', years: 3, expense: 12000 }, pm: '课程 −1.2万/年×3年', pw: '温度 +8', pg: '成长 +12', neg: true, scene: 'single', after: '每周有了一个不谈绩效的晚上，课程会在三年后结束。',
        delay: { in: 3, title: '热爱结出了果实', hint: '3 年后 · 热爱回响', outcomes: [
          { p: 0.3, cash: 100000, warmth: 5, growth: 6, text: '作品获得一次性 10 万合作收入，课程费用也已到期。', scene: 'endBoth' },
          { p: 0.7, warmth: 7, growth: 10, text: '爱好没有变现，但带来了朋友、作品和更稳定的自我认同。', scene: 'endWarm' } ] } },
      { label: '不报名，用免费资源偶尔创作', desc: '不增加持续支出，成长较慢但没有任何关系惩罚。', warmth: 2, growth: 4, pm: '财富不变', pw: '温度 +2', pg: '成长 +4', scene: 'single', after: '你没有正式上课，但仍给热爱留了一个角落。' } ] },
    { id: 'familytrip', min: 40, max: 55, tag: '家庭', title: '带父母看看远方', desc: '无论你是否拥有伴侣或孩子，都可以安排一次与父母的共同旅行。', choices: [
      { label: '花 8 万，安排一次共同旅行', desc: '一次性支出；三年后揭晓亲情回响。', cash: -80000, warmth: 12, growth: 5, flag: 'family', pm: '一次性财富 −8万', pw: '温度 +12', pg: '成长 +5', neg: true, scene: 'weddingSimple', after: '你负责拍照，也负责按照父母的节奏慢慢走。',
        delay: { in: 3, title: '相册被重新翻开', hint: '3 年后 · 亲情回响', outcomes: [
          { p: 1, warmth: 8, growth: 3, text: '那趟旅行成了常翻看的相册，一些没说出口的爱有了形状。', scene: 'endWarm' } ] } },
      { label: '转 2 万，并帮父母做好行程', desc: '一次性支出更少，用规划和时间表达关心。', cash: -20000, warmth: 5, growth: 3, pm: '一次性财富 −2万', pw: '温度 +5', pg: '成长 +3', neg: true, scene: 'hospitalCare', after: '你没有只转账，也把交通、住宿和紧急联系人逐项安排好。' } ] },
    { id: 'layoff', min: 35, max: 52, tag: '危机', title: '公司裁员名单', desc: '你可以拿补偿进入两年转型期，也可以留下进行两年冲刺。两条路都有后续调整。', when: function () { return S.employment === 'fulltime' || S.employment === 'entry'; }, choices: [
      { label: '拿 10 万补偿，离开并重新就业', desc: '补偿一次性到账；转型期没有固定工资，两年后出现重新就业事件。', cash: 100000, incomeSet: 0, warmth: 6, growth: 10, flag: 'self', set: { employment: 'none' }, schedule: [{ id: 'reemployment', in: 2 }], pm: '补偿 +10万 · 转型期工资为0', pw: '温度 +6', pg: '成长 +10', scene: 'promoNo', after: '你交还工牌，用两年转型期换取重新选择的机会。' },
      { label: '留下冲刺两年，再决定去留', desc: '基础收入 ×1.1，仅持续 2 年；两年后揭晓长期结果。', warmth: -4, growth: 7, flag: 'career', term: { id: 'layoffSprint', label: '裁员后冲刺', years: 2, incomeMult: 1.1, load: 0.4 }, pm: '收入 ×1.1 · 持续2年', pw: '温度 −4', pg: '成长 +7', neg: true, scene: 'promoYes', after: '你接下两年的高强度安排，期满后的长期位置仍不确定。',
        delay: { in: 2, title: '裁员后的竞争结果', hint: '2 年后 · 职场结果', outcomes: [
          { p: 0.5, incomeMult: 1.2, growth: 5, text: '你赢得长期位置，基础收入永久提升 20%；限期冲刺加成已结束。', scene: 'promoYes' },
          { p: 0.5, incomeSet: 0, growth: 8, set: { employment: 'none' }, schedule: [{ id: 'reemployment', in: 1 }], text: '下一轮调整让你离开岗位，工资暂时归零；一年后将出现重新就业选择。', scene: 'single' } ] } } ] },
    { id: 'mentor', min: 24, max: 48, tag: '际遇', title: '经验可以怎样传递？', desc: '你可以花时间指导后来者，也可以付费寻找一位导师。两种选择分别偏向关系网络与个人成长。', when: function () { return S.employment !== 'none'; }, choices: [
      { label: '成为导师，建立长期同行关系', desc: '不修改工资；三年后可能获得合作机会或更深的支持网络。', warmth: 8, growth: 8, flag: 'family', pm: '财富不变', pw: '温度 +8', pg: '成长 +8', scene: 'endWarm', after: '你开始分享自己的经验，也从年轻人的问题里看见新的世界。',
        delay: { in: 3, title: '同行者带来新消息', hint: '3 年后 · 同行回响', outcomes: [
          { p: 0.5, incomeAdd: 20000, warmth: 4, text: '曾经的同行者介绍了长期合作，基础年薪增加 2 万。', scene: 'endBoth' },
          { p: 0.5, warmth: 10, growth: 5, text: '你们没有商业合作，却成为能够彼此托付的重要朋友。', scene: 'endWarm' } ] } },
      { label: '花 1 万寻找导师，系统补短板', desc: '一次性支出，快速积累个人能力，不承诺必然加薪。', cash: -10000, growth: 15, flag: 'self', pm: '一次性财富 −1万', pw: '温度不变', pg: '成长 +15', neg: true, scene: 'single', after: '你带着具体问题求教，少走了一些独自摸索的弯路。' } ] }
  ];

  var ENDING_INFO = [
    { key: 'both', title: '两全其美' }, { key: 'freeGrowth', title: '自由生长' },
    { key: 'free', title: '黄金自由' }, { key: 'island', title: '金色孤岛' },
    { key: 'small', title: '人间小满' }, { key: 'lights', title: '灯火可亲' },
    { key: 'self', title: '自成山海' }, { key: 'cold', title: '高处清寒' },
    { key: 'together', title: '同舟共济' }, { key: 'debt', title: '风雨账本' },
    { key: 'plain', title: '细水长流' }
  ];
  var S = null, timer = null, disp = 30000;
  var choiceTransition = null;
  var rngEvents = mulberry32(1);
  var RUN_KEY = 'wealth-warmth-last-run-v4';

  function fresh(seed) {
    return { phase: 'setup', seed: seed === undefined ? null : seed, age: START_AGE, cash: 30000, wealth: 30000, debts: [], warmth: 60, growth: 30, income: 0, expenses: 12000, housingCost: 0,
      speed: 1, paused: false, career: 0, family: 0, self: 0, done: {}, fired: {}, log: [], decisions: [], decisionCount: 0, hist: [{ age: START_AGE, w: 30000 }], delta: 0, event: null, min: false, scene: 'single',
      pending: [], echoes: [], echoQueue: [], lastEcho: null, result: null, financing: null, transitionLock: false, effectNotes: [], freeAt: null, terms: [], scheduled: [], lastEventAge: START_AGE,
      education: 'undecided', studying: false, studyUntil: null, employment: 'none', housing: 'undecided', city: 'home', careerCredit: 0, careerMultCredit: 1,
      partner: false, married: false, children: 0, relationshipDecided: false, commitmentDone: false, familyPlanDone: false, childfree: false, previousRun: null };
  }
  function money(v) {
    var n = Math.round(v);
    return (n < 0 ? '−¥' : '¥') + Math.abs(n).toLocaleString('en-US');
  }
  function signed(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + money(Math.abs(v)).slice(1); }
  function debtBalance() { return S.debts.reduce(function (sum, debt) { return sum + debt.balance; }, 0); }
  function syncWealth() { S.wealth = S.cash - debtBalance(); }
  function stopTimer() { clearInterval(timer); timer = null; }
  function startTimer() {
    stopTimer();
    if (rebuilding || !S || S.paused) return;
    if (replay) timer = setInterval(replayStep, 900 / S.speed);
    else if (S.phase === 'play') timer = setInterval(tick, 900 / S.speed);
  }
  function loadPreviousRun(seed) {
    try {
      var run = JSON.parse(localStorage.getItem(RUN_KEY) || 'null');
      return run && run.seed === seed && JSON.stringify(run.inputs) === JSON.stringify(INPUTS) ? run : null;
    } catch (e) { return null; }
  }
  function saveRun(run) { try { localStorage.setItem(RUN_KEY, JSON.stringify(run)); } catch (e) {} }
  function allEvents() { return SCHEDULE.concat(RANDOM_EVENTS); }
  function eventById(id) { return allEvents().filter(function (e) { return e.id === id; })[0]; }
  function hasTerm(id) { return S.terms.some(function (term) { return term.id === id; }); }
  function annualIncome() {
    var multiplier = 1, extra = 0;
    S.terms.forEach(function (term) {
      if (term.from > S.age || term.until < S.age) return;
      if (term.incomeMult) multiplier *= term.incomeMult;
      if (term.income) extra += term.income;
    });
    return (S.income * multiplier + extra) * Math.pow(1 + CONFIG.incomeGrowth, yearIndex());
  }
  function realizedIncome() { return annualIncome(); }
  function annualExpenses() {
    return (S.expenses + S.housingCost + S.terms.reduce(function (sum, term) { return sum + (term.from <= S.age && term.until >= S.age ? term.expense || 0 : 0); }, 0)) * Math.pow(1 + CONFIG.inflation, yearIndex());
  }
  function annualLoad() {
    var base = S.studying ? 0.55 : S.employment === 'business' ? 1.25 : S.employment === 'flexible' ? 0.65 : S.employment === 'none' ? 0 : 1;
    return base + S.terms.reduce(function (sum, term) { return sum + (term.load || 0); }, 0);
  }
  function loanPayment(principal, rate, years) {
    return principal / years;
  }
  function takeLoan(principal, rate, years, source) {
    principal = Math.ceil(principal);
    if (principal <= 0) return null;
    var debt = { id: 'debt-' + S.age + '-' + (S.debts.length + 1), principal: principal, balance: principal, rate: rate, yearsLeft: years, payment: loanPayment(principal, rate, years), source: source };
    S.debts.push(debt); S.cash += principal; syncWealth();
    S.log.push({ age: S.age, text: '借款 ' + money(principal) + ' · 按原版净负债计息，分 ' + years + ' 年偿还 · 用于' + source });
    return debt;
  }
  function serviceDebts() {
    var notes = [];
    S.debts.forEach(function (debt) {
      // Interest is applied once to negative net assets by the original financial kernel.
      var due = Math.min(debt.payment, debt.balance);
      var paid = Math.min(Math.max(0, S.cash), due);
      S.cash -= paid; debt.balance -= paid; debt.yearsLeft--;
      if (paid < due) notes.push('「' + debt.source + '」本期应还 ' + money(due) + '，可用资金仅偿还 ' + money(paid) + '；未还本金顺延；负净资产按原版规则计息。');
      if (debt.balance <= 0) { debt.balance = 0; S.log.push({ age: S.age, text: '还清借款 · ' + debt.source }); }
      else if (debt.yearsLeft <= 0) { debt.yearsLeft = 1; debt.payment = Math.max(debt.payment, debt.balance); notes.push('「' + debt.source + '」仍有 ' + money(debt.balance) + ' 未还，还款期顺延一年。'); }
    });
    S.debts = S.debts.filter(function (debt) { return debt.balance > 0; });
    syncWealth(); return notes;
  }
  function applyCash(amount, source) {
    if (!amount) return;
    if (amount > 0) { S.cash += amount; return; }
    var available = S.cash;
    S.cash += amount;
    if (S.cash < 0) {
      var gap = -S.cash; S.cash = 0;
      takeLoan(gap, 0.08, 3, source || '临时资金缺口');
      S.cash -= gap; syncWealth();
      S.effectNotes.push('可用资金不足，缺口 ' + money(gap) + ' 已记入负债、分 3 年偿还本金；负净资产按原版 8% 计息；现金没有扣成负数。');
    }
    if (available < -amount) syncWealth();
  }
  function diminished(current, delta) {
    if (delta <= 0) return delta;
    var factor = current >= 90 ? 0.02 : current >= 80 ? 0.08 : current >= 70 ? 0.18 : current >= 60 ? 0.3 : current >= 50 ? 0.55 : 0.85;
    return delta * factor;
  }
  function modernStory() { return INPUTS && INPUTS.storyVersion === 2; }
  function statAfter(current, delta, scale) {
    return Math.max(0, Math.min(100, current + diminished(current, delta || 0) * (delta > 0 ? scale : 1)));
  }
  function statText(label, delta) {
    return label + (Math.abs(delta) < 0.005 ? '不变' : ' ' + (delta > 0 ? '+' : '−') + Math.abs(delta).toFixed(2));
  }
  function cityKey(city) { return city === 'home' || city === 'remote' ? 'local' : city; }
  function housingType() {
    return S.children > 0 ? 'familyUnit' : S.partner && (S.married || S.partnerLiving === 'together') ? 'couple' : 'single';
  }
  function requestHousingReview(reason) {
    if (!modernStory()) return;
    S.housingReviewReason = reason;
    delete S.fired['housingReview@' + S.age];
    if (!S.scheduled.some(function (item) { return item.id === 'housingReview'; })) {
      S.scheduled.push({ id: 'housingReview', age: S.age });
    }
  }
  function housingChoices(review) {
    var type = housingType(), metro = cityKey(S.city) === 'metro', choices = [];
    var validCurrent = type === 'single' ? ['solo', 'shared', 'family'] : [type, 'family'];
    if (review && validCurrent.indexOf(S.housing) >= 0 && !(metro && S.housing === 'family')) {
      choices.push({ label: '维持现有居住安排', desc: '住房支出仍为每年 ' + money(S.housingCost) + '，不重复加分或加收房租。', pm: '住房支出不变', scene: 'single', after: '现有安排仍适合你们的生活，住房预算保持不变。', keepHousing: true });
    }
    function add(housing, cost, label, growth, warmth) {
      if (review && S.housing === housing && S.housingCost === cost) return;
      choices.push({ label: label, desc: '替换原住房安排，住房支出为每年 ' + money(cost) + '，不会与旧房租叠加。', growth: growth, warmth: warmth, flag: warmth ? 'family' : 'self', set: { housing: housing, housingCost: cost }, pm: '住房支出设为 ' + money(cost) + '/年', scene: warmth ? 'promoNo' : 'single', after: '你重新安排了居住空间，旧房租已停止，新预算从下一周期生效。' });
    }
    if (type === 'single') {
      add('solo', metro ? 24000 : 18000, '独立租房，保留自己的空间', 6, 0);
      add('shared', metro ? 12000 : 9000, '与朋友合租，分享生活与成本', 3, 5);
    } else if (type === 'couple') {
      add('couple', metro ? 30000 : 24000, S.partnerLiving === 'distance' ? '保留整套住所，为团聚留出空间' : '与伴侣整租，安排共同生活', 4, 5);
    } else {
      add('familyUnit', metro ? 36000 : 30000, '整租适合育儿的住所，兼顾孩子与个人空间', 4, 5);
    }
    if (!metro) add('family', 0, type === 'single' ? '与父母同住，保留相互支持' : '与父母协商同住，安排各自的生活空间', 2, 5);
    return choices;
  }
  function growthEvidence(ev, c) {
    if (!(c.growth > 0)) return null;
    var learning = ['studentPartTime', 'collegeProject', 'directFirstJob', 'returnStudy', 'course', 'careerReset', 'lifeDesign', 'retirementPlan'];
    if (learning.indexOf(ev.id) >= 0 && (c.flag === 'self' || c.cash < 0 || c.set && c.set.studying)) return 'learning';
    if (['journey', 'hobby'].indexOf(ev.id) >= 0) return 'exploration';
    if (['community', 'mentor', 'chosenFamily'].indexOf(ev.id) >= 0) return 'contribution';
    return null;
  }
  function growthRoute() {
    var records = S.decisions.filter(function (d) { return d.growthEvidence && d.growthDelta > 0; });
    var learning = records.filter(function (d) { return d.growthEvidence === 'learning'; }).length;
    var span = records.length ? records[records.length - 1].age - records[0].age : 0;
    var events = new Set(records.map(function (d) { return d.eventId; })).size;
    return { count: records.length, learning: learning, span: span, events: events, qualified: learning >= 2 && events >= 3 && span >= 6 };
  }
  function modernChoices(ev, choices) {
    if (ev.id === 'rent' || ev.id === 'housingReview') return housingChoices(ev.id === 'housingReview');
    if (ev.id === 'cityChoice' || ev.id === 'cityReview') {
      choices = choices.filter(function (c) {
        if (!c.set || !c.set.city) return true;
        return c.set.city === 'remote' ? S.workMode !== 'remote' : cityKey(c.set.city) !== cityKey(S.city);
      });
      choices = choices.map(function (c) {
        c = Object.assign({}, c, { set: Object.assign({}, c.set) });
        if (c.set.city === 'remote') {
          delete c.set.city; c.set.workMode = 'remote';
          c.desc = '改为远程工作，保留当前居住城市和伴侣所在地；' + c.pm + '。';
        } else {
          c.relocate = c.set.city; c.set.workMode = 'onsite';
          c.desc = c.desc.replace('若原与家人同住，会自动转为合租。', '搬迁后由你重新选择住房；伴侣所在地将单独确认。');
        }
        return c;
      });
      choices.unshift({ label: '保持当前城市与工作安排', desc: '沿用当前收支，不重复获得搬迁或职业加成。', pm: '收支不变', scene: 'single', after: '你决定继续在熟悉的生活半径里积累。' });
    }
    if (ev.id === 'distancePlan') {
      choices = choices.map(function (c, i) {
        c = Object.assign({}, c, { set: Object.assign({}, c.set) });
        if (i === 0) c.set.partnerLiving = 'distance';
        if (i === 1) {
          delete c.set.city;
          c.set.partnerCity = cityKey(S.city); c.set.partnerLiving = 'together';
          c.after = '你们完成团聚，在当前城市共同生活；原有双城交通费用同时结束。';
        }
        return c;
      });
    }
    return choices;
  }
  function applyHouseholdChanges(before, e) {
    if (!before.partner && S.partner) {
      S.partnerCity = cityKey(S.city); S.partnerLiving = 'apart'; S.commitmentDone = false;
    }
    if (!S.partner) {
      S.partnerCity = null; S.partnerLiving = 'none'; S.married = false; S.commitmentDone = false;
      stopTerm('distanceTravel');
    } else {
      if (cityKey(before.city) !== cityKey(S.city)) {
        S.partnerLiving = S.partnerCity === cityKey(S.city) ? 'apart' : 'distance';
        if (S.partnerLiving === 'distance') scheduleEvent({ id: 'distancePlan', in: 0 });
      }
      if (!before.commitmentDone && S.commitmentDone && S.partnerLiving !== 'distance') {
        S.partnerLiving = 'together'; S.partnerCity = cityKey(S.city);
      }
      if (S.partnerLiving === 'together' || S.partnerCity === cityKey(S.city)) stopTerm('distanceTravel');
    }
    if (cityKey(before.city) !== cityKey(S.city)) requestHousingReview('搬迁后，重新确认居住预算与家庭安排。');
    if (before.married !== S.married || before.commitmentDone !== S.commitmentDone || before.children !== S.children || before.partnerLiving !== S.partnerLiving && (before.partnerLiving === 'together' || S.partnerLiving === 'together')) {
      requestHousingReview('共同生活或家庭成员发生变化，重新确认住房是否合适。');
    }
    if (e.set && Object.prototype.hasOwnProperty.call(e.set, 'housing')) S.housingReviewReason = null;
  }
  function addTerm(term, source) {
    var years = typeof term.years === 'function' ? term.years() : term.years;
    if (years <= 0) return;
    var item = Object.assign({}, term, { years: years, from: S.age + 1, until: S.age + years, source: source || '人生选择' });
    S.terms = S.terms.filter(function (current) { return current.id !== item.id; });
    S.terms.push(item); return item;
  }
  function stopTerm(id) {
    var item = S.terms.filter(function (term) { return term.id === id; })[0];
    if (!item) return;
    S.terms = S.terms.filter(function (term) { return term.id !== id; });
    S.log.push({ age: S.age, text: '提前结束 · ' + item.label + '（原选择：' + item.source + '）' });
  }
  function scheduleEvent(spec) {
    if (modernStory() && spec.id === 'housingReview') return;
    if (modernStory() && spec.id === 'distancePlan') {
      if (!S.partner || S.partnerLiving !== 'distance') return;
      spec = Object.assign({}, spec, { when: null });
    }
    if (spec.when && !spec.when()) return;
    var ev = eventById(spec.id), age = S.age + spec.in;
    if (age > END_AGE || !ev || (!ev.repeatable && S.done[spec.id] && !(modernStory() && spec.id === 'distancePlan'))) return;
    if (!S.scheduled.some(function (item) { return item.id === spec.id && item.age === age; })) S.scheduled.push({ id: spec.id, age: age, when: spec.when });
  }
  function applyEffects(e, source) {
    var householdBefore = modernStory() ? { city: S.city, partner: S.partner, married: S.married, children: S.children, commitmentDone: S.commitmentDone, partnerLiving: S.partnerLiving } : null;
    var futureIncome = source && source.indexOf('未来回响') >= 0 && S.employment === 'none';
    if (e.cash) applyCash(e.cash, source);
    if (e.wealthMult) S.cash = Math.max(0, Math.round(S.cash * e.wealthMult));
    if (typeof e.incomeSet === 'number') S.income = e.incomeSet;
    if (e.incomeAdd) {
      if (futureIncome && e.incomeAdd > 0) { S.careerCredit += e.incomeAdd; S.effectNotes.push('当前处于转型期，这笔年薪机会 ' + money(e.incomeAdd) + ' 已保留，重新就业后生效。'); }
      else S.income += e.incomeAdd;
    }
    if (e.incomeMult) {
      if (futureIncome) { S.careerMultCredit *= e.incomeMult; S.effectNotes.push('当前没有岗位，收入倍率机会已保留到重新就业时生效。'); }
      else S.income = Math.round(S.income * e.incomeMult);
    }
    if (typeof e.expenseSet === 'number') S.expenses = e.expenseSet;
    if (e.expenseAdd) S.expenses += e.expenseAdd;
    if (e.expenseMult) S.expenses = Math.round(S.expenses * e.expenseMult);
    if (typeof e.warmth === 'number') S.warmth = statAfter(S.warmth, e.warmth, 0.25);
    if (typeof e.growth === 'number') S.growth = statAfter(S.growth, e.growth, 0.45);
    if (e.flag === 'career') S.career++;
    if (e.flag === 'family') S.family++;
    if (e.flag === 'self') S.self++;
    if (e.set) Object.keys(e.set).forEach(function (key) { S[key] = e.set[key]; });
    if (!modernStory() && e.relocate === 'metro') {
      if (S.housing === 'family' || S.housing === 'undecided') {
        S.housing = 'shared'; S.housingCost = 12000;
        S.effectNotes.push('搬到外地后不再适用与家人同住的零房租状态：已转为合租，住房支出 1.2 万/年。');
      } else if (S.housing === 'shared') S.housingCost = Math.max(S.housingCost, 12000);
    }
    if (e.stopTerm) stopTerm(e.stopTerm);
    if (e.stopTerms) e.stopTerms.forEach(stopTerm);
    if (e.term) addTerm(e.term, source);
    if (e.schedule) e.schedule.forEach(scheduleEvent);
    if (householdBefore) applyHouseholdChanges(householdBefore, e);
    syncWealth();
    if (S.hist.length > 1) { var h = S.hist[S.hist.length - 1]; h.w = S.wealth; h.goal = F.goalForYear(INPUTS, CONFIG, yearIndex(), annualExpenses()); }
  }
  function eventChoices(ev) {
    var choices = ev.choices.filter(function (choice) { return !choice.when || choice.when(); });
    return modernStory() ? modernChoices(ev, choices) : choices;
  }
  function eligibleEvent(ev, age) {
    var eventAge = age === undefined ? S.age : age;
    var unused = ev.repeatable ? !S.fired[ev.id + '@' + eventAge] : !S.done[ev.id];
    if (modernStory() && ev.id === 'distancePlan') return !S.fired[ev.id + '@' + eventAge] && S.partner && S.partnerLiving === 'distance';
    return unused && (!ev.when || ev.when());
  }
  function nextKnownEvent() {
    var upcoming = S.scheduled.filter(function (item) { return item.age > S.age && (!item.when || item.when()); }).map(function (item) {
      return Object.assign({}, eventById(item.id), { age: item.age });
    });
    SCHEDULE.forEach(function (ev) { if (ev.age > S.age && eligibleEvent(ev, ev.age)) upcoming.push(ev); });
    return upcoming.sort(function (a, b) { return a.age - b.age; })[0];
  }
  function openNextEvent(allowRandom) {
    var ev = null;
    S.scheduled.sort(function (a, b) { return a.age - b.age; });
    while (S.scheduled.length && S.scheduled[0].age <= S.age && !ev) {
      var item = S.scheduled.shift(), scheduled = eventById(item.id);
      if (scheduled && eligibleEvent(scheduled, item.age) && (!item.when || item.when())) ev = scheduled;
    }
    if (!ev) ev = SCHEDULE.filter(function (candidate) { return candidate.age === S.age && eligibleEvent(candidate); })[0];
    if (!ev && allowRandom) {
      var pool = RANDOM_EVENTS.filter(function (candidate) { return candidate.min <= S.age && candidate.max >= S.age && eligibleEvent(candidate); });
      var gap = S.age - S.lastEventAge;
      if (pool.length && (gap >= 3 || rngEvents() < 0.2)) ev = pool[Math.floor(rngEvents() * pool.length)];
    }
    if (!ev) return false;
    if (modernStory() && ev.id === 'housingReview') ev = Object.assign({}, ev, { desc: S.housingReviewReason || '生活安排发生变化。你可以保留适用的现有住房，也可以替换方案；旧房租不会重复收取。' });
    if (ev.id === 'rent' && INPUTS.openingChoice && START_AGE > 18 && S.age === START_AGE) ev = Object.assign({}, ev, { tag: '起点', title: '从现在开始，怎样安排生活？', desc: '你从 ' + START_AGE + ' 岁开始，初始资产 ' + money(INPUTS.initialAssets) + '，基础年收入 ' + money(INPUTS.annualIncome) + '，基础年支出 ' + money(INPUTS.annualExpenses) + '。先选择居住安排；租房选项会在填写的基础年支出之外增加房租，与家人同住不新增房租。确认选择前不会自动结算年份。' });
    if (ev.id === 'path18') ev = Object.assign({}, ev, { desc: '你刚成年，初始资产 ' + money(INPUTS.initialAssets) + '，基础年收入 ' + money(INPUTS.annualIncome) + '。升学、职业技能或直接就业会改变后续收支与剧情。' });
    S.event = ev; S.fired[ev.id + '@' + S.age] = true; S.lastEventAge = S.age;
    setPhase('event'); renderRight(); return true;
  }
  function pickOutcome(outcomes) {
    var eligible = outcomes.filter(function (outcome) { return !outcome.when || outcome.when(); });
    if (!eligible.length) eligible = outcomes;
    if (eligible.length === 1) return eligible[0];
    var total = eligible.reduce(function (sum, outcome) { return sum + outcome.p; }, 0);
    var roll = rngEvents() * total, cumulative = 0;
    for (var i = 0; i < eligible.length; i++) { cumulative += eligible[i].p; if (roll < cumulative) return eligible[i]; }
    return eligible[eligible.length - 1];
  }
  function renderCollection() {
    var target = $('#collection');
    if (target) {
      target.innerHTML = ENDING_INFO.map(function (ending) {
        var unlocked = collection.indexOf(ending.key) >= 0;
        return '<span class="' + (unlocked ? 'unlocked' : '') + '">' + (unlocked ? ending.title : '尚未抵达') + '</span>';
      }).join('');
    }
    var count = $('#collectionCount');
    if (count) count.textContent = '结局图鉴 ' + collection.length + ' / ' + ENDING_INFO.length;
  }

  function placeOverlay() {
    var ov = $('#wl-overlay');
    if (!ov.classList.contains('show')) return;
    var header = document.querySelector('#wl-root header');
    var rootTop = root.getBoundingClientRect().top + window.scrollY;
    var hb = header.getBoundingClientRect().bottom;
    var top = window.scrollY + hb - rootTop;
    var avail = window.innerHeight - hb;
    var need = $('#modalEvent').offsetHeight + 36;
    if (need > avail) {
      if (ov.dataset.pinned !== '1') { ov.dataset.pinned = '1'; ov.style.top = top + 'px'; }
      ov.style.alignItems = 'flex-start';
      ov.style.height = need + 'px';
    } else {
      delete ov.dataset.pinned;
      ov.style.alignItems = 'center';
      ov.style.height = avail + 'px';
      ov.style.top = top + 'px';
    }
  }
  function syncChrome() {
    var h = document.querySelector('#wl-root header').offsetHeight;
    $('#wl-dock').style.top = (h + 8) + 'px';
    ['#setup', '#play', '#ending'].forEach(function (s) { $(s).style.scrollMarginTop = (h + 12) + 'px'; });
    placeOverlay();
  }

  function setPhase(p) {
    cancelChoiceTransition();
    S.phase = p;
    root.dataset.storyPhase = p;
    $('#setup').hidden = p !== 'setup';
    $('#play').hidden = ['setup', 'ending'].indexOf(p) >= 0;
    $('#ending').hidden = p !== 'ending';
    var interactive = ['event', 'result', 'echo', 'finance'].indexOf(p) >= 0;
    var modalLayout = root.dataset.layout === 'modal';
    $('#wl-overlay').classList.toggle('show', interactive && !S.min && modalLayout);
    $('#wl-dock').classList.toggle('show', p === 'event' && S.min && modalLayout);
    if (p === 'event' && S.min && modalLayout) {
      $('#dockText').innerHTML = '<b>' + S.age + ' 岁 · ' + S.event.title + '</b> 待选择';
      $('#dockWealth').textContent = money(S.wealth);
    }
    syncChrome();
  }

  function setScene(key, story) {
    S.scene = key;
    var sc = SCENES[key];
    var art = $('#stageArt');
    art.innerHTML = sc.svg;
    art.classList.remove('enter'); void art.offsetWidth; art.classList.add('enter');
    var caption = story || sc;
    $('#stageCap').innerHTML = '<b>' + caption.t + '</b>' + caption.c;
  }

  function burst(c) {
    var layer = $('#burst');
    var r = mulberry32((Date.now() & 0xffff) + S.age);
    var n = 8, i, el, nodes = [];
    var moneyish = !!(c.cash || c.incomeSet || c.incomeAdd || c.incomeMult || c.term || c.wealthMult);
    for (i = 0; i < n; i++) {
      el = document.createElement('span');
      var coin = moneyish && i % 2 === 0;
      el.className = coin ? 'pc' : 'pp' + (c.warmth < 0 ? ' neg' : '');
      el.textContent = coin ? '¥' : (c.warmth < 0 ? '✕' : '♥');
      el.style.setProperty('--dx', Math.round((r() - 0.5) * 190) + 'px');
      el.style.setProperty('--dy', Math.round(c.warmth < 0 ? 30 + r() * 60 : -50 - r() * 70) + 'px');
      el.style.setProperty('--rot', Math.round((r() - 0.5) * 240) + 'deg');
      el.style.setProperty('--dur', Math.round(750 + r() * 500) + 'ms');
      layer.appendChild(el); nodes.push(el);
    }
    setTimeout(function () { nodes.forEach(function (x) { x.remove(); }); }, 1400);
  }

  function deltaChip(c) {
    var old = $('#leftCard .dchip'); if (old) old.remove();
    var el = document.createElement('div');
    el.className = 'dchip num' + (c.warmth < 0 ? ' cold' : '');
    el.textContent = c.pm + ' · ' + c.pw + (c.pg ? ' · ' + c.pg : '');
    $('#leftCard').appendChild(el);
    setTimeout(function () { el.remove(); }, 1300);
  }

  function chart() {
    var values = S.hist.map(function (h) { return h.w; });
    var min = Math.min(0, Math.min.apply(null, values));
    var max = Math.max(GOAL, Math.max.apply(null, values)) * 1.1;
    var range = max - min, n = END_AGE - START_AGE;
    function y(value) { return 236 - (value - min) / range * 228; }
    var pts = S.hist.map(function (h, i) { return [i / n * 600, y(h.w)]; });
    document.querySelectorAll('.xaxis span').forEach(function (el, i) { el.textContent = Math.round(START_AGE + (END_AGE - START_AGE) * i / 4) + ' 岁'; });
    $('#goalLegend').textContent = '自由目标 ' + money(GOAL);
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    var baseline = y(0);
    $('#line').setAttribute('d', d);
    $('#area').setAttribute('d', d + 'L' + pts[pts.length - 1][0].toFixed(1) + ' ' + baseline + 'L0 ' + baseline + 'Z');
    var gy = y(GOAL);
    $('#goalLine').setAttribute('y1', gy); $('#goalLine').setAttribute('y2', gy);
    var last = pts[pts.length - 1];
    $('#dot').setAttribute('cx', last[0]); $('#dot').setAttribute('cy', last[1]);
  }

  function meters() {
    if (INPUTS) GOAL = F.goalForYear(INPUTS, CONFIG, yearIndex(), annualExpenses());
    $('#yearLine').textContent = (INPUTS.startYear + S.age - START_AGE) + ' · ' + S.age + ' 岁';
    $('#seedLine').textContent = S.seed === null ? '' : '人生种子 ' + S.seed;
    $('#eventCount').textContent = '人生抉择 ' + S.decisionCount + ' 次';
    $('#echoCount').textContent = ' · 未来回响 ' + S.echoes.length + ' 次';
    $('#deltaLine').textContent = '本年 ' + (S.delta >= 0 ? '+' : '−') + money(Math.abs(S.delta)).slice(1) + ' · 预计年收入 ' + money(annualIncome()) + ' · 年支出 ' + money(annualExpenses());
    $('#fundLine').textContent = '可用资金 ' + money(S.cash) + ' · 负债 ' + money(debtBalance()) + ' · 实际购买力 ' + money(S.wealth / Math.pow(1 + CONFIG.inflation, yearIndex()));
    var pct = Math.max(0, Math.min(100, S.wealth / GOAL * 100));
    $('#goalPct').textContent = pct.toFixed(1) + '%';
    $('#goalBar').style.width = pct + '%';
    $('#warmVal').textContent = S.warmth.toFixed(2);
    $('#warmBar').style.width = S.warmth + '%';
    $('#growthVal').textContent = S.growth.toFixed(2);
    $('#growthBar').style.width = S.growth + '%';
    chart();
  }

  function choiceBtn(c, i) {
    var locked = c.growthNeed && S.growth < c.growthNeed;
    var gap = c.cash < 0 && -c.cash > S.cash ? -c.cash - S.cash : 0;
    return '<button class="choice" data-i="' + i + '"' + (locked ? ' disabled' : '') + '><b>' + c.label + '</b><small>' + c.desc + '</small>' +
      '<span class="prev"><span class="m' + (c.neg ? ' neg' : '') + '">' + c.pm + '</span>' +
      '<span class="w' + (c.warmth < 0 ? ' neg' : '') + '">' + statText('温度', statAfter(S.warmth, c.warmth, 0.25) - S.warmth) + '</span>' +
      (typeof c.growth === 'number' ? '<span class="g">' + statText('成长', statAfter(S.growth, c.growth, 0.45) - S.growth) + '</span>' : '') +
      (c.delay ? '<span class="f">' + c.delay.hint + '</span>' : '') +
      (locked ? '<span class="f">需要成长 ' + c.growthNeed + ' · 当前 ' + Math.round(S.growth) + '</span>' : '') +
      (gap && !locked ? '<span class="f">可用资金不足 · 缺口 ' + money(gap) + ' · 点击查看借款方案</span>' : '') + '</span></button>';
  }
  function eventHTML(ev, withStrip) {
    return '<div class="mhead">' +
      (withStrip ? '<button class="minbtn" id="minBtn" aria-label="最小化弹窗，先看看财富曲线" title="最小化">—</button>' : '') +
      '<span class="tag' + (ev.tag === '两难' ? ' dilemma' : '') + '">' + ev.tag + ' · ' + S.age + ' 岁</span></div>' +
      (withStrip ? '<div class="wealthstrip num"><span>净资产 <b>' + money(S.wealth) + '</b></span><span class="t">可用 ' + money(S.cash) + ' · 负债 ' + money(debtBalance()) + '</span></div>' : '') +
      '<h2>' + ev.title + '</h2><p class="desc">' + ev.desc + '</p>' +
      eventChoices(ev).map(choiceBtn).join('') +
      '<div class="choice-moment" hidden><div class="decision-art" aria-hidden="true"></div>' +
      '<div role="status"><p class="decision-caption"></p><p class="decision-whisper">一笔落下，人生有了新的走向。</p></div>' +
      '<button type="button" class="decision-skip">跳过动画</button></div>';
  }
  function resultHTML(withStrip) {
    var r = S.result;
    return '<div class="mhead"><span class="tag">' + (r.kind === 'echo' ? '未来回响' : r.kind === 'notice' ? '年度提示' : '选择结果') + ' · ' + S.age + ' 岁</span></div>' +
      (withStrip ? '<div class="wealthstrip num"><span>净资产 <b>' + money(S.wealth) + '</b></span><span class="t">温度 ' + Math.round(S.warmth) + ' · 成长 ' + S.growth.toFixed(2) + '</span></div>' : '') +
      '<h2>' + r.title + '</h2>' + (r.choice ? '<div class="resultchoice">你选择了：<b>' + r.choice + '</b></div>' : '') +
      '<p class="desc resulttext">' + r.text + '</p>' +
      (r.changes && r.changes.length ? '<div class="resultgrid">' + r.changes.map(function (change) { return '<div><span>' + change.label + '</span><b class="num">' + change.value + '</b></div>'; }).join('') + '</div>' : '') +
      (r.notes && r.notes.length ? '<div class="resultnotes">' + r.notes.map(function (note) { return '<p>' + note + '</p>'; }).join('') + '</div>' : '') +
      '<button class="cta continue" id="continueBtn">继续人生</button>';
  }
  function financeHTML() {
    var f = S.financing;
    return '<div class="mhead"><span class="tag dilemma">资金安排 · ' + S.age + ' 岁</span></div><h2>可用资金还差一点</h2>' +
      '<p class="desc">「' + f.choiceLabel + '」需要一次性支付 ' + money(f.cost) + '，当前可用资金 ' + money(S.cash) + '，缺口 ' + money(f.gap) + '。</p>' +
      '<div class="loanbox"><h3>借款补足缺口</h3><div><span>借款金额</span><b>' + money(f.gap) + '</b></div><div><span>年利率 / 期限</span><b>负净资产 8% / 本金 3 年</b></div><div><span>预计每年还款</span><b>' + money(loanPayment(f.gap, 0.08, 3)) + '</b></div></div>' +
      '<button class="choice" id="confirmLoan"><b>借款 ' + money(f.gap) + ' 并确认选择</b></button>' +
      '<button class="ghost" id="cancelLoan">放弃借款，返回其他选项</button>';
  }
  function idleHTML() {
    var next = nextKnownEvent();
    var headline = S.freeAt !== null ? '自由已达成，人生还在继续。' : S.growth >= 80 ? '你越来越接近想成为的人。' : S.warmth >= 70 ? '重要的人彼此照亮。' : S.warmth < 40 ? '生活需要一些新的连接。' : '日子平稳向前。';
    var stage = S.studying ? '求学阶段' : S.employment === 'none' ? '转型阶段' : S.employment === 'business' ? '长期经营' : S.employment === 'flexible' ? '灵活工作' : '职业阶段';
    var html = '<span class="tag" style="margin-top:14px;display:inline-block">人生进行中</span><h2 style="margin-top:10px">' + headline + '</h2>' +
      '<p class="desc">' + (next ? next.age + ' 岁 · ' + next.title + ' 在等你。' : '') + '</p>' +
      '<div class="flags"><span>' + stage + '</span><span>事业 ' + S.career + '</span><span>关系投入 ' + S.family + '</span><span>自我探索 ' + S.self + '</span><span>精力负荷 ' + annualLoad().toFixed(1) + ' / 1.6</span></div>' +
      '<div class="budget"><div><span>基础工资</span><b>' + money(S.income) + ' / 年</b></div><div><span>基础生活支出</span><b>' + money(S.expenses) + ' / 年</b></div><div><span>住房支出</span><b>' + money(S.housingCost) + ' / 年</b></div><div><span>可用资金 / 负债</span><b>' + money(S.cash) + ' / ' + money(debtBalance()) + '</b></div></div>';
    if (modernStory()) {
      var route = growthRoute();
      var living = !S.partner ? '无伴侣' : S.partnerLiving === 'together' ? '伴侣同住' : S.partnerLiving === 'distance' ? '双城生活' : '同城分别居住';
      html += '<div class="hint">' + living + (S.children ? ' · 育儿中' : '') + '</div>';
      html += '<details><summary>成长足迹</summary><p class="desc">学习投入 ' + route.learning + ' 次 · 经历 ' + route.events + ' 类 · 跨越 ' + route.span + ' 年。成长类结局还需至少两次学习、三类经历，且跨越六年；自成山海需成长 72，自由生长需成长 78 并达到财富目标。</p></details>';
    }
    if (S.lastEcho) {
      html += '<div class="echo" aria-live="polite"><span>未来回响 · ' + S.lastEcho.age + ' 岁</span><b>' + S.lastEcho.title + '</b><p>' + S.lastEcho.text + '</p></div>';
    }
    if (S.debts.length) {
      html += '<div class="terms debts"><h3>负债与还款</h3>' + S.debts.map(function (debt) {
        return '<div><b>' + debt.source + ' · 余额 ' + money(debt.balance) + '</b><small>年利率 ' + Math.round(debt.rate * 100) + '% · 预计每年还款 ' + money(debt.payment) + ' · 剩余约 ' + debt.yearsLeft + ' 年</small></div>';
      }).join('') + '</div>';
    }
    if (S.terms.length) {
      html += '<div class="terms"><h3>限期收支</h3>' + S.terms.slice().sort(function (a, b) { return a.until - b.until; }).map(function (term) {
        var effect = term.incomeMult ? '基础收入 ×' + term.incomeMult : term.income ? '收入 +' + money(term.income) + '/年' : term.expense ? '支出 −' + money(term.expense) + '/年' : '仅增加精力负荷';
        return '<div><b>' + term.label + ' · ' + effect + '</b><small>' + term.from + '—' + term.until + ' 岁 · 来自「' + term.source + '」</small>' + (term.load ? '<em>精力负荷 +' + term.load + '</em>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (S.pending.length) {
      html += '<div class="pending"><h3>未来回响</h3>' + S.pending.map(function (p) {
        return '<div><b>' + p.due + ' 岁 · ' + p.title + '</b><small>来自 ' + p.age + ' 岁的「' + p.source + '」</small></div>';
      }).join('') + '</div>';
    }
    if (S.log.length) {
      html += '<div class="log">' + S.log.slice(-7).reverse().map(function (l) {
        return '<div><b>' + l.age + ' 岁</b> · ' + l.text + '</div>';
      }).join('') + '</div>';
    }
    return html;
  }
  function renderRight() {
    if (S.phase === 'event') {
      $('#modalEvent').innerHTML = eventHTML(S.event, true);
      $('#sideInfo').innerHTML = root.dataset.layout === 'side' ? eventHTML(S.event, false) : idleHTML();
      var mb = $('#minBtn');
      if (mb) mb.onclick = function () { S.min = true; setPhase('event'); renderRight(); };
    } else if (S.phase === 'finance') {
      $('#modalEvent').innerHTML = financeHTML();
      $('#sideInfo').innerHTML = root.dataset.layout === 'side' ? financeHTML() : idleHTML();
    } else if (S.phase === 'result' || S.phase === 'echo') {
      $('#modalEvent').innerHTML = resultHTML(true);
      $('#sideInfo').innerHTML = root.dataset.layout === 'side' ? resultHTML(false) : idleHTML();
    } else {
      $('#modalEvent').innerHTML = '';
      $('#sideInfo').innerHTML = idleHTML();
    }
    bindChoices();
    if (replay) document.querySelectorAll('.choice, #continueBtn, #confirmLoan, #cancelLoan').forEach(function (button) { button.disabled = true; });
    placeOverlay();
  }
  function cancelChoiceTransition() {
    if (!choiceTransition) return;
    clearTimeout(choiceTransition.timer);
    choiceTransition.buttons.forEach(function (item) {
      item.button.disabled = item.disabled;
      item.button.classList.remove('choice-selected', 'choice-muted');
    });
    choiceTransition = null;
    document.querySelectorAll('.choice-moment').forEach(function (el) { el.hidden = true; });
  }
  function decisionVisual(ev, c) {
    var kind, whisper, set = c.set || {};
    if (ev.id === 'path18') kind = set.education === 'college' ? 'study' : set.education === 'vocational' ? 'skills' : 'work';
    else if (ev.id === 'rent' || ev.id === 'housingReview') kind = c.keepHousing ? 'home' : set.housing === 'solo' ? 'home-solo' : set.housing === 'shared' ? 'home-shared' : 'home-family';
    else if (ev.id === 'cityChoice' || ev.id === 'cityReview') kind = set.workMode === 'remote' || set.city === 'remote' ? 'remote' : set.city ? 'move' : 'home';
    else if (ev.id === 'romance') kind = set.partner ? 'connection' : 'explore';
    else if (ev.id === 'distancePlan') kind = set.partner === false ? 'farewell' : set.partnerLiving === 'together' || set.city === 'local' ? 'reunion' : 'distance';
    else if (ev.id === 'commitment') kind = c.scene === 'weddingGrand' ? 'celebration' : set.married ? 'rings' : 'connection';
    else if (ev.id === 'familyPlan') kind = set.children ? 'baby' : 'explore';
    else if (['childCare', 'careReview', 'childSchool'].indexOf(ev.id) >= 0) kind = 'care';
    else if (ev.id === 'journey' || ev.id === 'familytrip') kind = c.cash < 0 ? 'travel' : 'home';
    else if (ev.id === 'health' || ev.id === 'parentsCare' || ev.id === 'parentsReview') kind = 'health';
    else if (['collegeProject', 'studentPartTime', 'directFirstJob', 'returnStudy', 'course', 'hobby', 'careerReset', 'lifeDesign', 'retirementPlan', 'mentor'].indexOf(ev.id) >= 0) kind = c.flag === 'self' || c.cash < 0 || set.studying ? 'study' : c.flag === 'family' ? 'community' : 'work';
    else if (ev.id === 'market') kind = c.wealthMult ? 'market-exit' : 'market-hold';
    else if (ev.id === 'loan' || ev.id === 'startup') kind = c.cash < 0 ? 'invest' : 'home';
    else kind = c.flag === 'career' ? 'work' : c.flag === 'family' ? 'community' : c.flag === 'self' ? 'explore' : 'home';
    var art = {
      study: ['<g class="film-book"><path d="M160 126V49Q119 31 78 49V126Q120 109 160 126Q200 109 242 126V49Q200 31 160 49"/><path class="film-page" d="M92 63Q119 52 146 63M92 78Q119 67 146 78M174 63Q201 52 228 63M174 78Q201 67 228 78"/></g>', '新的一页，从这里翻开。'],
      skills: ['<g class="film-gear"><circle cx="130" cy="88" r="29"/><circle cx="130" cy="88" r="11"/><path d="M130 49V59M130 117V127M91 88H101M159 88H169M102 60L109 67M151 109L158 116M102 116L109 109M151 67L158 60"/></g><path d="M204 49L216 61L200 77L216 93L190 119L178 107L195 90L180 75Z"/>', '把想法，变成手上的本领。'],
      work: ['<g class="film-case"><rect x="88" y="61" width="144" height="70" rx="5"/><path d="M136 61V45H184V61M88 82Q160 112 232 82M150 91V105H170V91"/></g><path class="film-progress" d="M101 145H219"/>', '新的工作日，正要开始。'],
      home: ['<path d="M88 81L160 30L232 81V139H88ZM144 139V95H176V139"/><circle class="film-lamp" cx="160" cy="72" r="9"/>', '把熟悉的日子，继续过好。'],
      'home-solo': ['<path d="M88 81L160 30L232 81V139H88ZM144 139V95H176V139"/><rect class="film-window" x="108" y="86" width="18" height="23"/><path d="M112 115H124"/>', '留一扇窗，给自己的生活。'],
      'home-shared': ['<path d="M72 81L160 30L248 81V139H72ZM146 139V100H174V139"/><rect class="film-window" x="94" y="83" width="22" height="24"/><rect class="film-window second" x="204" y="83" width="22" height="24"/>', '两扇亮着的窗，分担一份日常。'],
      'home-family': ['<path d="M65 78L160 25L255 78V140H65ZM146 140V103H174V140"/><g class="film-family"><circle cx="112" cy="91" r="8"/><path d="M100 127V111Q112 100 124 111V127"/><circle cx="208" cy="91" r="8"/><path d="M196 127V111Q208 100 220 111V127"/><circle cx="160" cy="84" r="5"/></g>', '为重要的人，重新安排生活的空间。'],
      move: ['<path d="M55 113V45H94V113M105 113V68H139V113M210 113V35H250V113M218 54H242M218 70H242"/><path d="M38 142H282"/><g class="film-train"><rect x="110" y="100" width="88" height="32" rx="7"/><path d="M122 109H141V120H122ZM151 109H170V120H151Z"/><circle cx="129" cy="135" r="4"/><circle cx="180" cy="135" r="4"/></g>', '生活的半径，开始移动。'],
      remote: ['<rect x="91" y="65" width="138" height="66" rx="4"/><path d="M78 141H242L229 131H91Z"/><g class="film-signal"><path d="M137 51Q160 27 183 51M146 58Q160 44 174 58"/><circle cx="160" cy="65" r="2"/></g>', '工作仍在继续，地点可以由你安排。'],
      connection: ['<g class="film-person left"><circle cx="123" cy="66" r="14"/><path d="M101 129V99Q123 79 145 99V129"/></g><g class="film-person right"><circle cx="197" cy="66" r="14"/><path d="M175 129V99Q197 79 219 99V129"/></g><path class="film-link" d="M145 113Q160 98 175 113"/>', '两个人的日常，慢慢靠近。'],
      reunion: ['<g class="film-reunite left"><circle cx="127" cy="65" r="13"/><path d="M106 129V98Q127 78 148 98V129"/></g><g class="film-reunite right"><circle cx="193" cy="65" r="13"/><path d="M172 129V98Q193 78 214 98V129"/></g><path d="M82 145H238"/>', '把两地的日程，放回同一张桌上。'],
      distance: ['<path d="M48 96L83 64L118 96V138H48ZM202 96L237 64L272 96V138H202Z"/><path class="film-dotted" d="M118 105Q160 39 202 105"/><circle class="film-letter" cx="160" cy="70" r="5"/>', '距离之间，留下一条认真经营的连接。'],
      farewell: ['<path class="film-fork left" d="M159 145V111Q159 79 97 48"/><path class="film-fork right" d="M161 145V111Q161 79 223 48"/><circle cx="97" cy="48" r="5"/><circle cx="223" cy="48" r="5"/>', '认真告别，也给彼此留下向前的路。'],
      rings: ['<circle class="film-ring left" cx="140" cy="90" r="32"/><circle class="film-ring right" cx="181" cy="90" r="32"/><path d="M147 44L160 29L173 44L160 57Z"/>', '把承诺，写进往后的每一天。'],
      celebration: ['<path d="M92 137V91Q160 4 228 91V137M109 137V92Q160 30 211 92V137"/><g class="film-confetti"><path d="M67 33L72 42M105 20L109 30M160 13V23M212 20L208 30M253 33L248 42"/></g><circle cx="145" cy="108" r="8"/><circle cx="177" cy="108" r="8"/>', '让亲友的祝福，见证这次承诺。'],
      baby: ['<g class="film-cradle"><path d="M100 80H226Q222 121 163 121Q110 121 100 80ZM163 80V35Q216 35 226 80M100 80L85 62H66"/><circle cx="128" cy="137" r="10"/><circle cx="199" cy="137" r="10"/></g>', '为一个新生命，腾出时间和位置。'],
      care: ['<circle cx="135" cy="66" r="15"/><circle cx="188" cy="90" r="9"/><path class="film-embrace" d="M109 132V103Q133 79 157 104L177 118Q199 131 214 108M157 104Q167 89 179 99"/>', '照护，落在每天具体的小事里。'],
      travel: ['<path class="film-dotted" d="M52 123Q124 21 260 61"/><g class="film-plane"><path d="M132 83L182 61L165 108L155 88Z M155 88L182 61"/></g><path d="M51 145H269"/>', '沿着地图，走进未曾见过的日常。'],
      health: ['<path d="M160 136L104 88Q77 46 115 38Q144 31 160 58Q176 31 205 38Q243 46 216 88Z"/><path class="film-heartbeat" d="M105 88H132L144 66L162 112L177 80L185 88H214"/>', '先照顾身体，再安排往后的路。'],
      community: ['<g class="film-neighbors"><circle cx="102" cy="73" r="12"/><path d="M82 127V101Q102 83 122 101V127"/><circle cx="160" cy="61" r="13"/><path d="M138 127V91Q160 72 182 91V127"/><circle cx="218" cy="73" r="12"/><path d="M198 127V101Q218 83 238 101V127"/></g><path d="M75 141H245"/>', '在彼此的生活里，留一个位置。'],
      explore: ['<path d="M160 144Q151 91 174 35M160 111Q109 112 112 72Q150 67 160 111M166 78Q211 81 216 45Q185 35 166 78"/><path class="film-leaf" d="M112 72L160 111M174 35L160 144M216 45L166 78"/>', '给自己留一点空间，让新的可能生长。'],
      invest: ['<g class="film-coins"><ellipse cx="121" cy="113" rx="30" ry="9"/><path d="M91 113V126Q121 145 151 126V113M91 103Q121 122 151 103M91 93Q121 112 151 93"/></g><path class="film-progress" d="M170 123L192 101L213 106L240 65M224 65H240V81"/>', '一份资源投入，后续回响尚待时间。'],
      'market-exit': ['<path d="M73 36V138H257"/><path class="film-market" d="M91 59L120 75L148 68L179 110L210 95L245 124"/><path d="M231 124H245V110"/>', '你决定先收回一部分风险。'],
      'market-hold': ['<path d="M73 36V138H257"/><path class="film-market" d="M91 74L119 103L148 89L177 115L208 91L242 99"/><circle class="film-lamp" cx="242" cy="99" r="5"/>', '保留持仓，把未知留给时间。']
    };
    var selected = art[kind] || art.home;
    whisper = selected[1];
    return { kind: kind, whisper: whisper, svg: '<svg viewBox="0 0 320 170" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + selected[0].replace(/<path /g, '<path pathLength="1" ') + '</svg>' };
  }
  function chooseWithPause(i) {
    if (choiceTransition || replay || rebuilding || S.phase !== 'event') return;
    var c = eventChoices(S.event)[i];
    if (!c || c.growthNeed && S.growth < c.growthNeed) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pick(i); return; }
    var run = S, event = S.event;
    var pending = { buttons: [], timer: null, run: run, event: event, index: i };
    choiceTransition = pending;
    document.querySelectorAll('.choice[data-i]').forEach(function (button) {
      pending.buttons.push({ button: button, disabled: button.disabled });
      button.disabled = true;
      button.classList.add(Number(button.dataset.i) === i ? 'choice-selected' : 'choice-muted');
    });
    var visual = decisionVisual(event, c);
    document.querySelectorAll('.decision-art').forEach(function (el) { el.innerHTML = visual.svg; el.dataset.visual = visual.kind; });
    document.querySelectorAll('.decision-whisper').forEach(function (el) { el.textContent = visual.whisper; });
    document.querySelectorAll('.decision-caption').forEach(function (el) { el.textContent = c.label; });
    document.querySelectorAll('.choice-moment').forEach(function (el) { el.hidden = false; });
    document.querySelectorAll('.decision-skip').forEach(function (button) { button.focus({ preventScroll: true }); });
    pending.timer = setTimeout(function () {
      if (choiceTransition === pending) completeChoiceTransition();
    }, 2400);
  }
  function completeChoiceTransition() {
    var pending = choiceTransition;
    if (!pending) return;
    cancelChoiceTransition();
    if (S === pending.run && S.event === pending.event && S.phase === 'event') pick(pending.index);
    var button = S.phase === 'finance' ? $('#confirmLoan') : $('#continueBtn');
    if (button && button.focus) button.focus({ preventScroll: true });
  }
  function bindChoices() {
    document.querySelectorAll('.decision-skip').forEach(function (button) { button.onclick = completeChoiceTransition; });
    document.querySelectorAll('.choice[data-i]').forEach(function (b) { b.onclick = function () { chooseWithPause(Number(b.dataset.i)); }; });
    var continueBtn = $('#continueBtn');
    if (continueBtn) continueBtn.onclick = continueLife;
    var confirmLoan = $('#confirmLoan');
    if (confirmLoan) confirmLoan.onclick = function () {
      confirmFinancing();
    };
    var cancelLoan = $('#cancelLoan');
    if (cancelLoan) cancelLoan.onclick = function () { cancelFinancing(); };
  }

  function snapshot() {
    return { cash: S.cash, debt: debtBalance(), wealth: S.wealth, income: S.income, expenses: S.expenses + S.housingCost, warmth: S.warmth, growth: S.growth };
  }
  function changesSince(before) {
    var values = [
      { key: 'cash', label: '可用资金', money: true }, { key: 'debt', label: '负债', money: true },
      { key: 'wealth', label: '净资产', money: true }, { key: 'income', label: '基础年薪', money: true },
      { key: 'expenses', label: '长期支出', money: true }, { key: 'warmth', label: '关系温度' }, { key: 'growth', label: '自我成长' }
    ];
    var after = snapshot();
    return values.filter(function (item) { return Math.abs(after[item.key] - before[item.key]) >= (item.money ? 0.5 : 0.005); }).map(function (item) {
      var delta = after[item.key] - before[item.key];
      return { label: item.label, value: item.money ? signed(delta) : (delta > 0 ? '+' : '−') + Math.abs(delta).toFixed(2) };
    });
  }
  function pick(i, financed) {
    if (S.phase !== 'event' || !S.event) return;
    var ev = S.event, c = eventChoices(ev)[i];
    if (!c || (c.growthNeed && S.growth < c.growthNeed)) return;
    stopTimer();
    if (!financed) S.choiceCheckpoint = journal.length;
    var cost = c.cash < 0 ? -c.cash : 0;
    if (!financed && cost > S.cash) {
      S.financing = { choiceIndex: i, cost: cost, gap: cost - S.cash, choiceLabel: c.label, eventTitle: ev.title };
      setPhase('finance'); renderRight(); return;
    }
    S.effectNotes = [];
    var before = snapshot(), wasUnemployed = S.employment === 'none';
    applyEffects(c, ev.title);
    if (ev.effect) applyEffects(ev.effect, ev.title);
    if (modernStory() && (ev.id === 'housingReview' || ev.id === 'rent')) S.housingReviewReason = null;
    if (wasUnemployed && S.employment !== 'none') {
      if (S.careerCredit) { S.income += S.careerCredit; S.effectNotes.push('转型期保留的 ' + money(S.careerCredit) + ' 年薪机会已并入新工作。'); S.careerCredit = 0; }
      if (S.careerMultCredit !== 1) { S.income = Math.round(S.income * S.careerMultCredit); S.effectNotes.push('转型期保留的收入倍率机会已并入新工作。'); S.careerMultCredit = 1; }
    }
    var notes = S.effectNotes.slice();
    if (c.delay) {
      var due = S.age + c.delay.in;
      if (due < END_AGE) {
        S.pending.push({ age: S.age, due: due, source: ev.title, title: c.delay.title, outcomes: c.delay.outcomes });
        S.pending.sort(function (a, b) { return a.due - b.due; });
        notes.push('新增未来回响：' + c.delay.title + '，将在 ' + due + ' 岁揭晓。');
      } else notes.push('这段回响超出本局终点，不会计入本局结算。');
    }
    if (c.term) notes.push('新增限期安排：' + c.term.label + '，' + (S.age + 1) + '—' + (S.age + (typeof c.term.years === 'function' ? c.term.years() : c.term.years)) + ' 岁。');
    if (!ev.repeatable) S.done[ev.id] = true;
    S.decisionCount++;
    var decision = { checkpoint: S.choiceCheckpoint, age: S.age, eventId: ev.id, title: ev.title, choice: c.label, cashDelta: S.cash - before.cash, debtDelta: debtBalance() - before.debt, wealthDelta: S.wealth - before.wealth, incomeDelta: S.income - before.income, expenseDelta: S.expenses + S.housingCost - before.expenses, warmthDelta: S.warmth - before.warmth, growthDelta: S.growth - before.growth };
    if (modernStory()) decision.growthEvidence = growthEvidence(ev, c);
    S.decisions.push(decision);
    S.log.push({ age: S.age, text: c.label });
    S.event = null; S.min = false;
    S.result = { kind: 'result', title: ev.title, choice: c.label, text: c.after || '你完成了这次选择。', changes: changesSince(before), notes: notes, scene: c.scene };
    setScene(c.scene, { t: ev.title, c: c.after || c.label }); burst(c); deltaChip(Object.assign({}, c, { pw: statText('温度', decision.warmthDelta), pg: statText('成长', decision.growthDelta) })); meters();
    setPhase('result'); renderRight();
  }

  function continueLife() {
    if (['result', 'echo'].indexOf(S.phase) < 0 || S.transitionLock) return;
    S.transitionLock = true; stopTimer(); S.result = null;
    if (modernStory() && S.housingReviewReason && openNextEvent(false)) { S.transitionLock = false; return; }
    if (terminal()) { S.transitionLock = false; finish(); return; }
    if (S.echoQueue.length) { showNextEcho(); S.transitionLock = false; return; }
    if (terminal()) { S.transitionLock = false; finish(); return; }
    if (openNextEvent(false)) { S.transitionLock = false; return; }
    setPhase('play'); renderRight(); S.transitionLock = false; startTimer();
  }

  function resolveEchoes() {
    var resolved = [];
    S.pending = S.pending.filter(function (item) {
      if (item.due > S.age) return true;
      var outcome = pickOutcome(item.outcomes), before = snapshot();
      S.effectNotes = []; applyEffects(outcome, item.source + ' · 未来回响');
      var echo = Object.assign({}, outcome, { age: S.age, title: item.title, source: item.source, wealthDelta: S.wealth - before.wealth, warmthDelta: S.warmth - before.warmth, growthDelta: S.growth - before.growth });
      resolved.push(echo); S.echoes.push(echo); S.lastEcho = echo;
      S.echoQueue.push({ kind: 'echo', title: item.title, text: outcome.text, changes: changesSince(before), notes: S.effectNotes.slice(), scene: outcome.scene || 'single' });
      S.log.push({ age: S.age, text: '回响 · ' + item.title + '：' + outcome.text });
      return false;
    });
    return resolved;
  }

  function showNextEcho() {
    var r = S.echoQueue.shift();
    if (!r) return false;
    S.result = r; setScene(r.scene, { t: r.title, c: r.text }); meters(); setPhase('echo'); renderRight(); return true;
  }

  function tick() {
    if (S.phase !== 'play' || S.paused) return;
    stopTimer(); S.age = START_AGE + S.hist.length - 1; S.effectNotes = [];
    var expired = S.terms.filter(function (term) { return term.until < S.age; });
    if (expired.length) {
      S.terms = S.terms.filter(function (term) { return term.until >= S.age; });
      expired.forEach(function (term) { S.log.push({ age: S.age, text: '限期结束 · ' + term.label + '（' + term.from + '—' + term.until + ' 岁，来自「' + term.source + '」）' }); });
    }
    var before = S.wealth, t = S.hist.length - 1;
    var financial = F.calculateFinancialYear(INPUTS, CONFIG, String(S.seed), t, before);
    var earned = annualIncome(), spent = annualExpenses();
    // Keep the original yearly asset formula; story effects only replace that year's cash flows.
    var assets = financial.assets + (earned - financial.income) - (spent - financial.expenses);
    applyCash(assets - before, '年度生活收支缺口');
    var debtNotes = serviceDebts(), annualNotes = S.effectNotes.concat(debtNotes);
    S.lastFinancial = Object.assign({}, financial, { income: earned, expenses: spent, assets: assets });
    var load = annualLoad();
    if (load > 1.6) {
      var drain = Math.min(7, 2 + (load - 1.6) * 5);
      S.warmth = Math.max(0, S.warmth - drain); S.growth = Math.max(0, S.growth - Math.min(4, drain * 0.55));
      annualNotes.push('本年精力负荷 ' + load.toFixed(1) + '，超过可持续上限 1.6，关系温度 −' + drain.toFixed(1) + '、成长受到挤压。可以结束副业或调整照护。');
      S.log.push({ age: S.age, text: '精力过载 ' + load.toFixed(1) + ' · 时间与关系受到挤压' });
    }
    syncWealth();
    var echoes = resolveEchoes();
    GOAL = F.goalForYear(INPUTS, CONFIG, t, spent);
    if (F.isFire(S.wealth, GOAL) && S.freeAt === null) S.freeAt = S.age;
    S.negativeYears = F.compareMoney(S.wealth, 0) < 0 ? (S.negativeYears || 0) + 1 : 0;
    if (annualNotes.length) S.echoQueue.push({ kind: 'notice', title: '本年资金与精力提示', text: '年度收支、借款与持续安排已分别结算。', changes: [], notes: annualNotes, scene: 'single' });
    S.delta = S.wealth - before; S.hist.push({ age: S.age, w: S.wealth, goal: GOAL, income: earned, expenses: spent });
    var h = $('#hero'); h.classList.remove('tick'); void h.offsetWidth; h.classList.add('tick');
    meters();
    if (terminal()) { finish(); return; }
    if (S.echoQueue.length) { showNextEcho(); return; }
    if (openNextEvent(true)) return;
    setPhase('play'); renderRight(); startTimer();
  }

  function decisionWeight(d) {
    return Math.abs(d.wealthDelta) / 50000 + Math.abs(d.incomeDelta) / 20000 + Math.abs(d.expenseDelta) / 12000 + Math.abs(d.warmthDelta) / 5 + Math.abs(d.growthDelta) / 6;
  }
  function recapHTML(previous) {
    var turns = S.decisions.slice().sort(function (a, b) { return decisionWeight(b) - decisionWeight(a); }).slice(0, 3).sort(function (a, b) { return a.age - b.age; });
    var financial = S.decisions.filter(function (d) {
      return d.cashDelta || d.debtDelta || d.incomeDelta || d.expenseDelta;
    }).sort(function (a, b) {
      return (Math.abs(b.cashDelta) + Math.abs(b.debtDelta) + Math.abs(b.incomeDelta) * 3 + Math.abs(b.expenseDelta) * 3) - (Math.abs(a.cashDelta) + Math.abs(a.debtDelta) + Math.abs(a.incomeDelta) * 3 + Math.abs(a.expenseDelta) * 3);
    }).slice(0, 4);
    var echoes = S.echoes.slice().sort(function (a, b) {
      return (Math.abs(b.warmthDelta) + Math.abs(b.growthDelta) + Math.abs(b.wealthDelta) / 10000) - (Math.abs(a.warmthDelta) + Math.abs(a.growthDelta) + Math.abs(a.wealthDelta) / 10000);
    }).slice(0, 3);
    var html = '<div class="liferecap"><div class="recaphead"><h2>人生复盘</h2></div>' +
      '<div class="recapgrid"><section><h3>关键转折</h3>' + (turns.length ? turns.map(function (d) {
        return '<div class="recapitem"><b>' + d.age + ' 岁 · ' + d.title + '</b><p>你选择了「' + d.choice + '」。</p></div>';
      }).join('') : '<p>暂无关键抉择</p>') + '</section>' +
      '<section><h3>主要财务决定</h3>' + (financial.length ? financial.map(function (d) {
        var changes = [];
        if (d.cashDelta) changes.push('现金 ' + signed(d.cashDelta));
        if (d.debtDelta) changes.push('负债 ' + signed(d.debtDelta));
        if (d.incomeDelta) changes.push('年薪 ' + signed(d.incomeDelta));
        if (d.expenseDelta) changes.push('长期支出 ' + signed(d.expenseDelta));
        return '<div class="recapitem"><b>' + d.age + ' 岁 · ' + d.choice + '</b><p class="num">' + changes.join(' · ') + '</p></div>';
      }).join('') : '<p>暂无财务决定</p>') + '</section></div>' +
      '<div class="finalbudget num"><span>最终年薪来源 <b>' + money(annualIncome()) + '</b></span><span>最终年度支出 <b>' + money(annualExpenses()) + '</b></span><span>可用资金 <b>' + money(S.cash) + '</b></span><span>剩余负债 <b>' + money(debtBalance()) + '</b></span></div>' +
      '<section class="recapechoes"><h3>重要回响</h3>' + (echoes.length ? echoes.map(function (e) {
        return '<div class="recapitem"><b>' + e.age + ' 岁 · ' + e.title + '</b><p>' + e.text + '（关系 ' + (e.warmthDelta >= 0 ? '+' : '−') + Math.abs(e.warmthDelta).toFixed(1) + '，成长 ' + (e.growthDelta >= 0 ? '+' : '−') + Math.abs(e.growthDelta).toFixed(1) + '）</p></div>';
      }).join('') : '<p>暂无回响</p>') + '</section>';
    if (previous) {
      var oldDecisions = Array.isArray(previous.decisions) ? previous.decisions : [];
      var differences = S.decisions.filter(function (d) {
        var old = oldDecisions.filter(function (item) { return item.age === d.age && item.eventId === d.eventId; })[0];
        return !old || old.choice !== d.choice;
      }).slice(0, 3);
      html += '<section class="runcompare"><h3>与上次比较</h3><div class="comparegrid num"><span>上次结局 <b>' + previous.title + '</b></span><span>本次结局 <b>' + ENDING_INFO.filter(function (e) { return e.key === S.endingKey; })[0].title + '</b></span>' +
        '<span>净资产 <b>' + signed(S.wealth - previous.wealth) + '</b></span><span>关系 / 成长 <b>' + (S.warmth - previous.warmth >= 0 ? '+' : '−') + Math.abs(S.warmth - previous.warmth).toFixed(0) + ' / ' + (S.growth - previous.growth >= 0 ? '+' : '−') + Math.abs(S.growth - previous.growth).toFixed(0) + '</b></span></div>' +
        (differences.length ? '<p>主要分歧</p>' + differences.map(function (d) {
          var old = oldDecisions.filter(function (item) { return item.age === d.age && item.eventId === d.eventId; })[0];
          return '<div class="recapitem"><b>' + d.age + ' 岁 · ' + d.title + '</b><p>上次：' + (old ? old.choice : '未走到这个事件') + '<br>本次：' + d.choice + '</p></div>';
        }).join('') : '<p>两次选择一致</p>') + '</section>';
    }
    return html + '</div>';
  }

  function finish() {
    if (S.phase === 'ending') return;
    stopTimer(); syncWealth();
    var routeQualified = !modernStory() || growthRoute().qualified;
    var free = F.isFire(S.wealth, GOAL), warm = S.warmth >= 60, growing = S.growth >= 72 && routeQualified;
    var key, title, badge = '', extra = '', scene;
    if (S.wealth < 0 && S.warmth >= 65) {
      key = 'together'; title = '同舟共济'; extra = '账本仍是赤字，但你并没有独自扛着。重要的人一起把问题逐项写下，也把每一顿热饭认真吃完。'; scene = 'endWarm';
    } else if (S.wealth < 0) {
      key = 'debt'; title = '风雨账本'; extra = '一些选择在最后变成了沉甸甸的账单。财务模拟已结束。你仍可以回到关键抉择，比较不同安排带来的变化。'; scene = 'endPlain';
    } else if (free && S.growth >= 78 && routeQualified) {
      key = 'freeGrowth'; title = '自由生长'; badge = '隐藏结局'; extra = '财富给了你拒绝的底气，持续成长给了你出发的方向。你没有停在退休数字上，而是把时间交给了真正想做的事。'; scene = 'endFire';
    } else if (free && warm && S.growth >= 55) {
      key = 'both'; title = '两全其美'; extra = '卡里有数字，生活里有牵挂，你也没有弄丢自己。自由、关系与成长，终于不再是单选题。'; scene = 'endBoth';
    } else if (free && S.warmth < 50) {
      key = 'island'; title = '金色孤岛'; extra = '你拥有了许多选择的自由，却很少向谁分享日常。孤岛不是惩罚，只是提醒你：仍可以为重要的联系留一扇门。'; scene = 'endFire';
    } else if (free) {
      key = 'free'; title = '黄金自由'; extra = '目标达成。你换来了选择工作与生活的底气，余下的岁月不必再被同一个数字催促。'; scene = 'endFire';
    } else if (S.wealth >= 800000 && S.warmth < 50) {
      key = 'cold'; title = '高处清寒'; extra = '你积累了一笔可观的资产，却很少为关系留下空档。事业给过答案，接下来仍可以重新学习如何与人靠近。'; scene = 'endFire';
    } else if (growing) {
      key = 'self'; title = '自成山海'; badge = '隐藏结局'; extra = '你持续学习、创作、远行，也学会了照顾自己。人生的答案不必从伴侣或孩子那里借来，你已经成为自己的支点。'; scene = 'endPlain';
    } else if (S.wealth >= 800000 && warm) {
      key = 'small'; title = '人间小满'; badge = '隐藏结局'; extra = '没有抵达财富自由目标，但有积蓄，也有可以分享日常的人。无论他们来自家庭、友谊还是社区，日子都已有了自己的分量。'; scene = 'endWarm';
    } else if (warm) {
      key = 'lights'; title = '灯火可亲'; extra = '账户没有抵达那个宏大的数字，但总有人与你互相惦记。你拥有的幸福，不需要用婚姻、孩子或资产来证明。'; scene = 'endWarm';
    } else {
      key = 'plain'; title = '细水长流'; extra = '没有戏剧性的抵达，也没有标准答案。普通的一生并非失败，那些认真工作、照顾自己和维系联系的日子，本身就有意义。'; scene = 'endPlain';
    }
    S.endingKey = key;
    if (S.status === 'bankrupt') { title = '财务重启 · ' + title; extra = '达到原版破产条件：连续五年负资产，或负债超过年支出的五倍。' + extra; }
    var previous = S.previousRun;
    var recap = recapHTML(previous);
    if (!rebuilding) saveRun({ seed: S.seed, inputs: INPUTS, key: key, title: title, wealth: S.wealth, cash: S.cash, debt: debtBalance(), warmth: S.warmth, growth: S.growth, decisionCount: S.decisionCount, decisions: S.decisions });
    setPhase('ending');
    var isNew = collection.indexOf(key) < 0;
    if (isNew && !rebuilding) { collection.push(key); saveCollection(); }
    renderCollection();
    var badges = [badge, isNew ? '新结局' : ''].filter(Boolean).join(' · ');
    var goalProgress = Math.max(0, Math.min(100, S.wealth / GOAL * 100));
    var bonds = [];
    if (S.married) bonds.push('伴侣'); else if (S.partner) bonds.push('同行的人');
    if (S.children) bonds.push('孩子');
    bonds.push('父母、亲友与自己');
    $('#ending').innerHTML =
      '<div class="stagebox endstage">' + SCENES[scene].svg + '</div>' +
      (badges ? '<span class="badge">' + badges + '</span>' : '') +
      '<h1>' + title + '</h1>' +
      '<p class="num" style="margin-top:10px">' + (INPUTS.startYear + S.age - START_AGE) + ' 年 · ' + S.age + ' 岁 · 最终净资产 ' + money(S.wealth) + '<br><small>人生种子 ' + S.seed + (S.freeAt !== null ? ' · ' + S.freeAt + ' 岁达成自由' : '') + '</small></p>' +
      '<div class="endmeters"><div class="card meter"><label><span>财富自由进度</span><b class="num">' + goalProgress.toFixed(0) + '%</b></label><div class="bar gold"><i style="width:' + goalProgress + '%"></i></div></div>' +
      '<div class="card meter"><label><span>关系温度</span><b class="num">' + Math.round(S.warmth) + '</b></label><div class="bar warm"><i style="width:' + S.warmth + '%"></i></div></div>' +
      '<div class="card meter"><label><span>自我成长</span><b class="num">' + Math.round(S.growth) + '</b></label><div class="bar growth"><i style="width:' + S.growth + '%"></i></div></div></div>' +
      '<div class="epitaph">' + extra + '<br>这一生里，你认真对待过' + bonds.join('、') + '。<br><b>' + S.family + ' 次选择关系，' + S.career + ' 次选择事业，' + S.self + ' 次选择成长，听见 ' + S.echoes.length + ' 次未来回响。</b>往后的每一年，都是你自己的。</div>' + recap +
      '<div class="collection-result">结局图鉴 ' + collection.length + ' / ' + ENDING_INFO.length + '</div>' +
      '<button class="cta" id="againBtn">开启新的人生</button>' +
      '<div style="margin-top:12px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
      '<button class="ghost" id="replayBtn" style="margin-top:0">重播此生</button>' +
      '<button class="ghost" id="backBtn" style="margin-top:0">回到开局</button>' +
      '<button class="ghost" id="copyBtn" style="margin-top:0">复制结局</button></div>';
    $('#againBtn').onclick = function () { start(undefined, Object.assign({}, INPUTS, { endAge: 90, storyVersion: 2, openingChoice: true })); };
    $('#replayBtn').onclick = function () { watchReplay(makePayload()); };
    endingTools();
    $('#backBtn').onclick = function () { S = fresh(); setPhase('setup'); renderCollection(); $('#speedBtn').textContent = '1×'; $('#pauseBtn').textContent = '暂停'; $('#pauseBtn').classList.remove('on'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    $('#copyBtn').onclick = function () {
      var btn = this;
      var txt = '此生何解｜结局：' + title + '｜' + (INPUTS.startYear + S.age - START_AGE) + ' 年 ' + S.age + ' 岁｜最终净资产 ' + money(S.wealth) + '｜关系温度 ' + Math.round(S.warmth) + '｜自我成长 ' + Math.round(S.growth) + '｜未来回响 ' + S.echoes.length + ' 次｜种子 ' + S.seed;
      function done(ok) { btn.textContent = ok ? '已复制 ✓' : '复制失败'; setTimeout(function () { btn.textContent = '复制结局'; }, 1600); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'absolute'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        ta.remove(); done(ok);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, fallback);
      else fallback();
    };
  }

  function start(seed, inputs) {
    stopTimer(); replay = null;
    INPUTS = validateInputs(inputs || readInputs());
    START_AGE = INPUTS.startAge; END_AGE = INPUTS.endAge;
    var actualSeed = typeof seed === 'number' ? seed : newSeed();
    rngEvents = mulberry32(actualSeed ^ 0x9e3779b9);
    S = fresh(actualSeed); S.inputs = INPUTS; S.negativeYears = 0;
    S.cash = INPUTS.initialAssets; S.wealth = S.cash;
    S.income = INPUTS.annualIncome; S.expenses = INPUTS.annualExpenses;
    S.hist = [{ age: START_AGE, w: S.wealth, goal: F.initialGoal(INPUTS, CONFIG) }];
    S.previousRun = loadPreviousRun(actualSeed); journal = [];
    if (START_AGE > 18) { S.education = 'direct'; S.employment = S.income ? 'employed' : 'none'; }
    if (modernStory()) { S.partnerCity = null; S.partnerLiving = 'none'; S.workMode = 'onsite'; S.housingReviewReason = null; }
    GOAL = F.initialGoal(INPUTS, CONFIG); disp = S.wealth;
    $('#speedBtn').textContent = '1×'; $('#pauseBtn').textContent = '暂停'; $('#pauseBtn').classList.remove('on');
    setPhase('play'); meters(); setScene('single');
    if (F.isFire(S.wealth, GOAL)) { S.freeAt = S.age; S.status = 'fire'; finish(); }
    else {
      if (INPUTS.openingChoice && START_AGE > 18) S.scheduled.push({ id: 'rent', age: START_AGE });
      if (!openNextEvent(false)) { renderRight(); startTimer(); }
    }
    persist();
  }

  function yearIndex() { return S.status && S.lastFinancial ? S.lastFinancial.yearIndex : Math.max(0, S.age - START_AGE); }
  function validateInputs(value) {
    if (!value || typeof value !== 'object') throw Error('开局参数缺失');
    var v = JSON.parse(JSON.stringify(value));
    ['startAge', 'endAge', 'startYear'].forEach(function (key) { if (!Number.isInteger(v[key])) throw Error('年龄和年份需为整数'); });
    if (v.startAge < 18 || v.startAge > 80 || v.endAge <= v.startAge || v.endAge > 90 || v.startYear < 1900 || v.startYear > 2200) throw Error('起始年龄需为18—80岁，终点需晚于起点且不超过90岁');
    ['initialAssets', 'annualIncome', 'annualExpenses'].forEach(function (key) { if (!Number.isFinite(v[key]) || v[key] < 0 || v[key] > 1e12) throw Error('资产和收支需为0—1万亿之间的数字'); });
    if (v.annualExpenses <= 0) throw Error('年支出需大于0');
    if (v.storyVersion !== undefined && v.storyVersion !== 2) throw Error('剧情规则版本不支持');
    if (v.openingChoice !== undefined && typeof v.openingChoice !== 'boolean') throw Error('开局选择标记无效');
    if (!v.goal || !['auto', 'manual'].includes(v.goal.mode)) throw Error('目标模式无效');
    if (v.goal.mode === 'manual' && (!Number.isFinite(v.goal.amount) || v.goal.amount <= v.annualExpenses * 5 || v.goal.amount > 1e12)) throw Error('自定义目标需大于年支出的5倍且不超过1万亿');
    return v;
  }
  function readInputs() {
    return validateInputs({ storyVersion: 2, openingChoice: true, startAge: Number($('#inputAge').value), startYear: new Date().getFullYear(), endAge: 90, initialAssets: Number($('#inputAssets').value), annualIncome: Number($('#inputIncome').value), annualExpenses: Number($('#inputExpenses').value), goal: $('#inputGoalMode').value === 'auto' ? { mode: 'auto' } : { mode: 'manual', amount: Number($('#inputGoal').value) } });
  }
  function terminal() {
    GOAL = F.goalForYear(INPUTS, CONFIG, yearIndex(), annualExpenses());
    if (F.isFire(S.wealth, GOAL)) { S.freeAt = S.freeAt === null ? S.age : S.freeAt; S.status = 'fire'; return true; }
    if (F.isBankrupt(S.wealth, annualExpenses(), S.negativeYears || 0, CONFIG)) { S.status = 'bankrupt'; return true; }
    if (S.hist.length - 1 >= END_AGE - START_AGE) { S.status = 'end'; S.age = END_AGE; return true; }
    return false;
  }
  function fingerprint() {
    function cents(n) { return String(F.moneyUnits(n)); }
    var value = { age: S.age, phase: S.phase, status: S.status || 'running', cash: cents(S.cash), debt: cents(debtBalance()), warmth: S.warmth.toFixed(6), growth: S.growth.toFixed(6), choices: S.decisions.map(function (d) { return [d.age, d.eventId, d.choice]; }), years: S.hist.map(function (h) { return [h.age, cents(h.w), cents(h.goal || GOAL)]; }), event: S.event ? S.event.id : null };
    if (modernStory()) value.household = { city: S.city, workMode: S.workMode, partnerCity: S.partnerCity, partnerLiving: S.partnerLiving, married: S.married, children: S.children, housing: S.housing, housingCost: cents(S.housingCost), review: S.housingReviewReason, growth: growthRoute() };
    return JSON.stringify(value);
  }
  function makePayload() { return { v: 1, rules: RULES, seed: S.seed, inputs: INPUTS, actions: journal.slice(), fingerprint: fingerprint() }; }
  function persist() {
    if (rebuilding || replay || !S || S.seed === null) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ run: makePayload(), paused: S.paused, speed: S.speed, layout: root.dataset.layout })); $('#resumeBtn').hidden = false; } catch (e) { $('#saveStatus').textContent = '浏览器无法保存进度'; }
  }
  function record(action) { if (!rebuilding) { journal.push(action); persist(); } }
  function confirmFinancing() {
    if (S.phase !== 'finance' || !S.financing) return;
    var f = S.financing; takeLoan(f.gap, CONFIG.debtRate, 3, f.eventTitle + ' · ' + f.choiceLabel);
    S.financing = null; setPhase('event'); rawPick(f.choiceIndex, true); record(['l']);
  }
  function cancelFinancing() {
    if (S.phase !== 'finance') return;
    S.financing = null; setPhase('event'); renderRight(); record(['x']);
  }
  var rawTick = tick, rawPick = pick, rawContinue = continueLife;
  tick = function () { if (S.phase !== 'play' || S.paused) return; rawTick(); record(['t']); };
  pick = function (i, financed) { if (replay && !rebuilding) return; var c = S.event && eventChoices(S.event)[i]; if (S.phase !== 'event' || !c || c.growthNeed && S.growth < c.growthNeed) return; rawPick(i, financed); record(['p', i]); };
  continueLife = function () { if (replay && !rebuilding) return; if (!['result', 'echo'].includes(S.phase)) return; rawContinue(); record(['c']); };
  var rawRender = renderRight, rawMeters = meters, rawScene = setScene, rawBurst = burst, rawChip = deltaChip, rawPhase = setPhase;
  renderRight = function () { if (!rebuilding) rawRender(); };
  meters = function () { if (!rebuilding) rawMeters(); };
  setScene = function (key, story) { if (rebuilding) { S.scene = key; return; } rawScene(key, story); };
  burst = function (c) { if (!rebuilding) rawBurst(c); };
  deltaChip = function (c) { if (!rebuilding) rawChip(c); };
  setPhase = function (p) { if (rebuilding) { S.phase = p; return; } rawPhase(p); };
  function validatePayload(p) {
    if (!p || p.v !== 1 || p.rules !== RULES || !Number.isInteger(p.seed) || p.seed < 0 || p.seed > 4294967295) throw Error('存档或分享版本不匹配');
    validateInputs(p.inputs);
    if (!Array.isArray(p.actions) || p.actions.length > 3000 || typeof p.fingerprint !== 'string' || p.fingerprint.length > 60000) throw Error('记录格式无效');
    p.actions.forEach(function (a) { if (!Array.isArray(a) || !['t','p','l','x','c'].includes(a[0]) || a.length !== (a[0] === 'p' ? 2 : 1) || a[0] === 'p' && (!Number.isInteger(a[1]) || a[1] < 0 || a[1] > 20)) throw Error('选择记录无效'); });
    return p;
  }
  function dispatch(a) {
    var phase = S.phase;
    if (a[0] === 't' && phase === 'play') rawTick();
    else if (a[0] === 'p' && phase === 'event') { var c = eventChoices(S.event)[a[1]]; if (!c || c.growthNeed && S.growth < c.growthNeed) throw Error('选项不匹配'); rawPick(a[1]); }
    else if (a[0] === 'c' && ['result','echo'].includes(phase)) rawContinue();
    else if (a[0] === 'l' && phase === 'finance') confirmFinancing();
    else if (a[0] === 'x' && phase === 'finance') cancelFinancing();
    else throw Error('记录与当前事件不匹配');
  }
  function reconstruct(p, actions, verify) {
    validatePayload(p); cancelChoiceTransition(); stopTimer(); rebuilding = true;
    try {
      start(p.seed, p.inputs);
      actions.forEach(function (a) { dispatch(a); journal.push(a); });
      journal = actions.slice();
      if (verify && fingerprint() !== p.fingerprint) throw Error('结果校验未通过，可能是规则或浏览器计算差异');
    } finally { rebuilding = false; stopTimer(); }
    return S;
  }
  function refreshState() {
    disp = S.wealth; setPhase(S.phase); setScene(S.scene || 'single');
    if (S.phase === 'ending') { S.phase = 'play'; finish(); }
    else { meters(); renderRight(); }
    $('#speedBtn').textContent = S.speed + '×'; $('#pauseBtn').textContent = S.paused ? '继续' : '暂停';
  }
  function restore(p, actions, verify) {
    var backup = S && S.seed !== null ? makePayload() : null;
    try { reconstruct(p, actions || p.actions, verify !== false); refreshState(); S.paused = true; $('#pauseBtn').textContent = '继续'; persist(); }
    catch (e) {
      if (backup) { reconstruct(backup, backup.actions, true); refreshState(); S.paused = true; }
      else { S = fresh(); setPhase('setup'); }
      throw e;
    }
  }
  function watchReplay(p) {
    var backup = S && S.seed !== null ? makePayload() : null;
    try { reconstruct(p, p.actions, true); } catch (e) { if (backup) { reconstruct(backup, backup.actions, true); refreshState(); } else { S = fresh(); setPhase('setup'); } throw e; }
    rebuilding = true; try { start(p.seed, p.inputs); } finally { rebuilding = false; stopTimer(); }
    replay = p; replayCursor = 0; refreshState();
    $('#saveStatus').textContent = '正在观看原选择重播'; startTimer();
  }
  function replayStep() {
    if (!replay || S.paused) return;
    var p = replay;
    if (replayCursor >= p.actions.length) {
      stopTimer(); replay = null;
      if (fingerprint() !== p.fingerprint) { $('#saveStatus').textContent = '重播结果校验失败'; return; }
      $('#saveStatus').textContent = '原选择重播完成'; persist(); return;
    }
    var a = p.actions[replayCursor++];
    try {
      rebuilding = true; dispatch(a); rebuilding = false;
      journal.push(a); refreshState();
      if (replayCursor >= p.actions.length) { replayStep(); return; }
      startTimer();
    } catch (e) { rebuilding = false; stopTimer(); replay = null; $('#saveStatus').textContent = e.message; }
  }
  function encode(p) { return btoa(unescape(encodeURIComponent(JSON.stringify(p)))); }
  function decode(text) { if (text.length > 250000) throw Error('分享内容过长'); return validatePayload(JSON.parse(decodeURIComponent(escape(atob(text))))); }
  function copyText(text, button) {
    function done() { button.textContent = '已复制'; }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(function () { window.prompt('复制以下内容', text); });
    else window.prompt('复制以下内容', text);
  }
  function endingTools() {
    if (rebuilding) return;
    var wrap = document.createElement('section'); wrap.className = 'liferecap';
    wrap.innerHTML = '<p>实际购买力 ' + money(S.wealth / Math.pow(1 + CONFIG.inflation, S.lastFinancial ? S.lastFinancial.yearIndex : 0)) + ' · 财富目标 ' + money(GOAL) + '</p><div class="integration-actions"><button class="ghost" id="shareRun">复制重播链接</button><button class="ghost" id="shareCode">复制重播码</button><button class="ghost" id="sameSeed">相同起点重新选择</button></div><details id="rewindDetails"><summary>回到关键抉择改选</summary><div id="rewindList"></div></details><details id="parallelDetails"><summary>平行宇宙 · 无事件基线</summary><div id="parallelResult">展开后计算</div></details>';
    $('#ending').appendChild(wrap);
    endingChart(wrap);
    $('#shareRun').onclick = function () { copyText(location.href.split('#')[0] + '#ww=' + encode(makePayload()), this); };
    $('#shareCode').onclick = function () { copyText('WW1.' + encode(makePayload()), this); };
    $('#sameSeed').onclick = function () { start(S.seed, Object.assign({}, INPUTS, { endAge: 90, storyVersion: 2, openingChoice: true })); };
    var p = makePayload(), list = $('#rewindList');
    S.decisions.forEach(function (d, i) {
      var b = document.createElement('button'); b.className = 'choice';
      b.textContent = d.age + ' 岁 · ' + d.title + ' · ' + d.choice;
      b.onclick = function () { restore(p, p.actions.slice(0, d.checkpoint), false); $('#saveStatus').textContent = '已回到抉择，可重新选择'; };
      list.appendChild(b);
    });
    $('#parallelDetails').ontoggle = function () {
      if (!this.open || this.dataset.ready) return;
      this.dataset.ready = '1'; var data = F.runStrategyComparison(INPUTS, String(S.seed), 300);
      $('#parallelResult').innerHTML = '<div class="table-scroll"><table><thead><tr><th>策略</th><th>达成自由</th><th>破产比例</th><th>终点P10</th><th>中位数</th><th>P90</th></tr></thead><tbody>' + data.map(function (d) { var r = d.result, last = r.years[r.years.length - 1]; return '<tr><td>' + d.strategy.label + '</td><td>' + (r.fireRate * 100).toFixed(1) + '%</td><td>' + (r.bankruptcyCount / r.totalPaths * 100).toFixed(1) + '%</td><td>' + money(last.p10) + '</td><td>' + money(last.p50) + '</td><td>' + money(last.p90) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      var r = data[1].result;
      var values = [r.initial].concat(r.years), max = Math.max.apply(null, values.map(function (v) { return v.p90; }).concat(S.hist.map(function (h) { return h.w; }))), min = Math.min(0, Math.min.apply(null, values.map(function (v) { return v.p10; }).concat(S.hist.map(function (h) { return h.w; }))));
      function y(v) { return 190 - (v - min) / (max - min || 1) * 180; }
      function points(key) { return values.map(function (v, i) { return (i / (values.length - 1) * 600).toFixed(1) + ',' + y(v[key]).toFixed(1); }).join(' '); }
      var actual = S.hist.map(function (h, i) { return (i / (values.length - 1) * 600).toFixed(1) + ',' + y(h.w).toFixed(1); }).join(' ');
      var svg = '<svg viewBox="0 0 600 200" role="img" aria-label="平衡策略P10至P90区间、中位线和本局财富曲线"><polygon points="' + points('p10') + ' ' + values.slice().reverse().map(function (v, i) { return ((values.length - 1 - i) / (values.length - 1) * 600).toFixed(1) + ',' + y(v.p90).toFixed(1); }).join(' ') + '" fill="var(--gold)" opacity=".18"/><polyline points="' + points('p50') + '" fill="none" stroke="var(--gold)" stroke-width="2"/><polyline points="' + actual + '" fill="none" stroke="var(--info)" stroke-width="2"/></svg><div class="legend"><span><i></i>平衡策略中位线</span><span>P10—P90</span><span>本局路线</span></div>';
      $('#parallelResult').insertAdjacentHTML('beforeend', svg);
    };
  }
  function endingChart(wrap) {
    var values = S.hist.slice();
    if (values[values.length - 1].w !== S.wealth) values.push({ age: S.age, w: S.wealth, goal: GOAL });
    var low = Math.min(0, Math.min.apply(null, values.map(function (h) { return h.w; }))), high = Math.max.apply(null, values.map(function (h) { return Math.max(h.w, h.goal || GOAL); }));
    function y(v) { return 190 - (v - low) / (high - low || 1) * 180; }
    function pts(key) { return values.map(function (h, i) { return (i / Math.max(1, values.length - 1) * 600).toFixed(1) + ',' + y(h[key] || 0).toFixed(1); }).join(' '); }
    var section = document.createElement('section');
    section.innerHTML = '<h3>财富曲线</h3><svg viewBox="0 0 600 200" role="img" aria-label="本局净资产与动态财富目标曲线"><polyline points="' + pts('w') + '" fill="none" stroke="var(--gold)" stroke-width="2"/><polyline points="' + pts('goal') + '" fill="none" stroke="var(--info)" stroke-width="2" stroke-dasharray="5 4"/></svg><div class="legend"><span><i></i>净资产</span><span class="g"><i></i>自由目标</span></div><details><summary>逐年金额与收支</summary><div class="table-scroll"><table><thead><tr><th>时点</th><th>年龄</th><th>净资产</th><th>自由目标</th><th>年收入</th><th>年支出</th></tr></thead><tbody>' + values.map(function (h, i) { return '<tr><td>' + (i ? (typeof h.income === 'number' ? '年末' : '抉择后') : '开局') + '</td><td>' + h.age + '</td><td>' + money(h.w) + '</td><td>' + money(h.goal) + '</td><td>' + (typeof h.income === 'number' ? money(h.income) : '—') + '</td><td>' + (typeof h.expenses === 'number' ? money(h.expenses) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
    wrap.appendChild(section);
  }
  function initIntegration() {
    // A fresh page starts with the displayed defaults. Saved inputs belong to resume only.
    [['inputAge', '18'], ['inputAssets', '30000'], ['inputIncome', '0'], ['inputExpenses', '12000']].forEach(function (pair) { $('#' + pair[0]).value = pair[1]; });
    $('#inputGoalMode').value = 'auto'; $('#manualGoalField').hidden = true;
    INPUTS = readInputs();
    $('#inputGoalMode').onchange = function () { $('#manualGoalField').hidden = this.value !== 'manual'; };
    $('#resumeBtn').onclick = function () {
      try { var saved = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!saved) throw Error('没有可恢复的存档'); restore(saved.run); S.speed = [1,2,4].includes(saved.speed) ? saved.speed : 1; root.dataset.layout = saved.layout === 'side' ? 'side' : 'modal'; refreshState(); S.paused = true; $('#pauseBtn').textContent = '继续'; }
      catch (e) { $('#setupError').textContent = '恢复失败：' + e.message; }
    };
    try { $('#resumeBtn').hidden = !localStorage.getItem(SAVE_KEY); } catch (e) {}
    $('#importBtn').onclick = function () {
      try { var text = $('#importCode').value.trim(); var token = text.startsWith('WW1.') ? text.slice(4) : text.split('#ww=')[1]; if (!token) throw Error('请粘贴完整重播码或链接'); var p = decode(token); watchReplay(p); }
      catch (e) { $('#setupError').textContent = '导入失败：' + e.message; }
    };
    if (location.hash.startsWith('#ww=')) {
      try { var p = decode(location.hash.slice(4)); reconstruct(p, p.actions, true); S = fresh(); setPhase('setup'); $('#importCode').value = 'WW1.' + encode(p); $('#setupError').textContent = '分享已校验，点击「观看分享」开始重播。'; }
      catch (e) { S = fresh(); setPhase('setup'); $('#setupError').textContent = '分享无法读取：' + e.message; }
    }
    window.addEventListener('pagehide', persist);
  }

  function loop() {
    if (S) {
      disp += (S.wealth - disp) * 0.16;
      if (Math.abs(S.wealth - disp) < 1) disp = S.wealth;
      $('#hero').textContent = money(disp);
    }
    requestAnimationFrame(loop);
  }

  $('#bgRange').oninput = function () { root.style.setProperty('--bgop', String(this.value / 100)); };
  $('#layoutBtn').onclick = function () {
    var modal = root.dataset.layout === 'modal';
    root.dataset.layout = modal ? 'side' : 'modal';
    $('#layoutBtn').textContent = modal ? '布局 · 并排' : '布局 · 弹窗';
    $('#layoutBtn').classList.toggle('on', !modal);
    if (S && ['event', 'result', 'echo', 'finance'].indexOf(S.phase) >= 0) { S.min = false; setPhase(S.phase); renderRight(); }
    syncChrome();
  };
  $('#speedBtn').onclick = function () {
    if (!S) return;
    S.speed = S.speed === 1 ? 2 : S.speed === 2 ? 4 : 1;
    $('#speedBtn').textContent = S.speed + '×';
    if ((S.phase === 'play' || replay) && !S.paused) startTimer(); else stopTimer(); persist();
  };
  $('#pauseBtn').onclick = function () {
    if (!S) return;
    S.paused = !S.paused;
    $('#pauseBtn').textContent = S.paused ? '继续' : '暂停';
    $('#pauseBtn').classList.toggle('on', S.paused);
    if ((S.phase === 'play' || replay) && !S.paused) startTimer(); else stopTimer(); persist();
  };
  $('#resetBtn').onclick = function () { stopTimer(); S = fresh(); setPhase('setup'); renderCollection(); $('#speedBtn').textContent = '1×'; $('#pauseBtn').textContent = '暂停'; $('#pauseBtn').classList.remove('on'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  $('#dockBtn').onclick = function () { S.min = false; setPhase('event'); renderRight(); };
  $('#startBtn').onclick = function () { try { start(); $('#setupError').textContent = ''; } catch (e) { $('#setupError').textContent = e.message; } };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S && S.phase === 'event' && !S.min && root.dataset.layout === 'modal') {
      S.min = true; setPhase('event'); renderRight();
    }
  });
  window.addEventListener('scroll', placeOverlay, { passive: true });
  window.addEventListener('resize', syncChrome);
  S = fresh(); setPhase('setup'); setScene('single'); renderCollection();
  syncChrome();
  initIntegration();
  function initPointerEffects() {
    if (!window.matchMedia || !Element.prototype.animate) return;
    var finePointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var layer = document.createElement('div');
    layer.className = 'pointer-effects';
    layer.setAttribute('aria-hidden', 'true');
    root.appendChild(layer);
    var halo = document.createElement('span');
    halo.className = 'pointer-halo'; layer.appendChild(halo);
    var pool = [], next = 0, last = 0, frame = 0, point = null;
    for (var i = 0; i < 28; i++) {
      var dot = document.createElement('span');
      dot.className = 'pointer-spark'; layer.appendChild(dot);
      pool.push({ node: dot, animation: null });
    }
    function enabled() { return finePointer.matches && !reducedMotion.matches; }
    function clear() {
      halo.style.opacity = '0'; point = null; last = 0;
      if (frame) { window.cancelAnimationFrame(frame); frame = 0; }
      pool.forEach(function (item) { if (item.animation) item.animation.cancel(); });
    }
    function emit(x, y, ripple) {
      var item = pool[next++ % pool.length];
      if (item.animation) item.animation.cancel();
      item.node.className = ripple ? 'pointer-ripple' : 'pointer-spark';
      item.node.style.left = x + 'px'; item.node.style.top = y + 'px';
      item.animation = item.node.animate(ripple ? [
        { transform: 'translate(-50%,-50%) scale(.25)', opacity: .65 },
        { transform: 'translate(-50%,-50%) scale(1.7)', opacity: 0 }
      ] : [
        { transform: 'translate(-50%,-50%) scale(1)', opacity: .65 },
        { transform: 'translate(-50%,-50%) translate(0,12px) scale(.15)', opacity: 0 }
      ], { duration: ripple ? 750 : 650, easing: 'ease-out' });
    }
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !enabled()) return;
      point = { x: e.clientX, y: e.clientY, time: e.timeStamp };
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        if (!point || !enabled()) return;
        halo.style.left = point.x + 'px'; halo.style.top = point.y + 'px';
        halo.style.opacity = '1';
        if (point.time - last > 32) { emit(point.x, point.y, false); last = point.time; }
      });
    }, { passive: true });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button === 0 && enabled()) emit(e.clientX, e.clientY, true);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', clear);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', function () { if (document.hidden) clear(); });
    finePointer.addEventListener('change', clear);
    reducedMotion.addEventListener('change', clear);
  }
  initPointerEffects();
  requestAnimationFrame(loop);
})();
