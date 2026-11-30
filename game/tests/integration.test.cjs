const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
function boot(storage = new Map(), options = {}) {
  const timeouts = new Map(); let timeoutId = 0;
  const nodes = new Map();
  const defaults = { inputAge: '18', inputEndAge: '90', inputAssets: '30000', inputIncome: '0', inputExpenses: '12000', inputGoalMode: 'auto', inputGoal: '3000000' };
  function node(key) {
    if (!nodes.has(key)) nodes.set(key, { value: defaults[key.replace(/^#/, '')] || '', textContent: '', innerHTML: '', hidden: false, dataset: { layout: 'modal' }, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, appendChild() {}, remove() {}, setAttribute() {}, insertAdjacentHTML() {}, getBoundingClientRect() { return { top: 0, bottom: 40 }; }, offsetHeight: 40 });
    return nodes.get(key);
  }
  const context = vm.createContext({ console, Uint32Array, Math, Date, BigInt, JSON, Number, String, Object, Array, Error, Set, Map, btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), escape, unescape, encodeURIComponent, decodeURIComponent,
    document: { getElementById: id => node('#' + id), querySelector: node, querySelectorAll: () => [], createElement: () => node('created'), addEventListener() {}, body: node('body') },
    localStorage: { getItem: k => storage.get(k) || null, setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k) },
    navigator: {}, location: { href: 'http://localhost/index.html', hash: '' }, requestAnimationFrame() {}, setInterval() { return 1; }, clearInterval() {}, setTimeout(fn, delay) { const id=++timeoutId; if(options.captureTimeouts) timeouts.set(id,{fn,delay}); return id; }, clearTimeout(id) { timeouts.delete(id); },
    window: { crypto: { getRandomValues(a) { a[0] = 123; } }, scrollTo() {}, addEventListener() {}, scrollY: 0, innerHeight: 900 }
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'finance.js'), 'utf8'), context);
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8').replace('  initIntegration();', `  globalThis.api = { decisionVisual, chooseWithPause, completeChoiceTransition, cancelChoiceTransition, eventById, eventChoices, eligibleEvent, openNextEvent, applyEffects, choiceBtn, growthRoute, finish, scheduleEvent, start, tick, pick, continueLife, confirmFinancing, cancelFinancing, makePayload, restore, reconstruct, watchReplay, replayStep, terminal, validateInputs, dispatch, get state() { return S; }, get replay() { return replay; }, get inputs() { return INPUTS; }, get choices() { return S.event ? eventChoices(S.event) : []; }, persist };\n  initIntegration();`);
  vm.runInContext(app, context);
  return { api: context.api, F: context.WealthFinance, context, nodes, storage, timeouts, flushTimeouts() { const pending=[...timeouts.values()]; timeouts.clear(); pending.forEach(t=>t.fn()); } };
}
const inputs = (overrides = {}) => ({ startAge: 28, startYear: 2026, endAge: 90, initialAssets: 200000, annualIncome: 200000, annualExpenses: 120000, goal: { mode: 'auto' }, ...overrides });
function step(api, choice = 0) {
  const s = api.state;
  if (s.phase === 'play') api.tick();
  else if (s.phase === 'event') { let i = api.choices.findIndex(c => !c.growthNeed || c.growthNeed <= s.growth); if (choice) { const j = api.choices.length - 1; if (!api.choices[j].growthNeed || api.choices[j].growthNeed <= s.growth) i = j; } api.pick(i); }
  else if (s.phase === 'finance') api.confirmFinancing();
  else if (['result','echo'].includes(s.phase)) api.continueLife();
  else if (s.phase !== 'ending') throw Error('unexpected phase ' + s.phase);
}
test('financial source files are exact copies of the original kernel when original is available', () => {
  const original = '/Users/sueiran/Documents/Qoder/A-Real-Life/src';
  if (!fs.existsSync(original)) return;
  for (const name of ['config','rng','money','goals','engine','endings','types','montecarlo']) assert.equal(fs.readFileSync(path.join(root,'finance-source/simulation',name+'.ts'),'utf8'), fs.readFileSync(path.join(original,'simulation',name+'.ts'),'utf8'));
});
test('first financial year matches original yearly formula, including negative assets', () => {
  for (const initialAssets of [200000, 1]) {
    const { api, F } = boot(); const i = inputs({initialAssets, annualIncome: 100, annualExpenses: 120000}); api.start(999, i); api.tick();
    const expected = F.calculateFinancialYear(i, F.DEFAULT_CONFIG, '999', 0, initialAssets);
    assert.ok(Math.abs(api.state.hist[1].w - expected.assets) < 1e-7);
  }
});
test('market sample and original cash flow match for several years before story events', () => {
 const {api,F}=boot(); const i=inputs({startAge:65,initialAssets:200000,annualIncome:200000,annualExpenses:120000}); api.start(9876,i); let assets=i.initialAssets;
 for(let t=0;t<3;t++){assets=F.calculateFinancialYear(i,F.DEFAULT_CONFIG,'9876',t,assets).assets; api.tick();assert.ok(Math.abs(api.state.wealth-assets)<1e-6);}
});
test('original cent boundary, inflation-adjusted manual goal and bankruptcy rules', () => {
 const {F}=boot(); assert.equal(F.isFire(99.995,100),true); assert.equal(F.isFire(0,0),false);
 const i=inputs({goal:{mode:'manual',amount:3000000}});assert.equal(F.goalForYear(i,F.DEFAULT_CONFIG,10,0),3000000*1.025**10);
 assert.equal(F.isBankrupt(-100,100,5,F.DEFAULT_CONFIG),true);assert.equal(F.isBankrupt(-501,100,1,F.DEFAULT_CONFIG),true);
});
test('initial freedom ends immediately',()=>{const {api}=boot();api.start(1,inputs({initialAssets:4000000}));assert.equal(api.state.phase,'ending');assert.equal(api.state.status,'fire');});
test('story runs, stored progress, rewind and replay remain deterministic over seeds', () => {
 for(let seed=1;seed<=12;seed++) {
  const {api,storage}=boot(); api.start(seed,inputs({startAge:18,initialAssets:30000,annualIncome:0,annualExpenses:12000}));
  for(let j=0;j<22&&api.state.phase!=='ending';j++)step(api,seed%2);
  const p=api.makePayload(); api.restore(p);assert.equal(api.makePayload().fingerprint,p.fingerprint);
  const restored=boot(storage); const saved=JSON.parse(storage.get('wealth-warmth-progress-v1')); restored.api.restore(saved.run);assert.equal(restored.api.makePayload().fingerprint,p.fingerprint);
  // Compare resumed versus uninterrupted runs.
  const other=boot();other.api.restore(p);api.state.paused=false;other.api.state.paused=false;
  for(let j=0;j<1000&&api.state.phase!=='ending';j++)step(api,seed%2);
  for(let j=0;j<1000&&other.api.state.phase!=='ending';j++)step(other.api,seed%2);
  assert.equal(api.state.phase,'ending'); assert.equal(api.makePayload().fingerprint,other.api.makePayload().fingerprint);
  const final=api.makePayload(); const checkpoints=api.state.decisions.map(d=>({index:d.checkpoint,event:d.eventId}));
  for(const point of checkpoints){api.restore(final,final.actions.slice(0,point.index),false);assert.equal(api.state.phase,'event');assert.equal(api.state.event.id,point.event);}
  api.watchReplay(final);
  for(let j=0;j<final.actions.length+2;j++)api.replayStep();
  assert.equal(api.makePayload().fingerprint,final.fingerprint);
  const index=final.actions.findIndex(a=>a[0]==='p'); if(index>=0){api.restore(final,final.actions.slice(0,index),false);assert.equal(api.state.phase,'event');}
 }
});
test('corrupt replay is rejected and current run preserved',()=>{const {api}=boot();api.start(55,inputs());const p=api.makePayload();const bad=JSON.parse(JSON.stringify(p));bad.fingerprint='wrong';assert.throws(()=>api.restore(bad),/校验/);assert.equal(api.makePayload().fingerprint,p.fingerprint);assert.throws(()=>api.validateInputs(inputs({annualExpenses:NaN})));});
test('original Monte Carlo uses paired paths across three strategies',()=>{const {F}=boot();const result=F.runStrategyComparison(inputs(), 'paired',300);assert.equal(result.length,3);for(const d of result){assert.equal(d.result.totalPaths,300);assert.equal(d.result.years.length,62);assert.ok(d.result.fireRate>=0&&d.result.fireRate<=1);for(const y of d.result.years)assert.ok(y.p10<=y.p50&&y.p50<=y.p90);}assert.equal(result[0].result.paths[0].seed,result[1].result.paths[0].seed);});
test('negative net assets accrue original interest exactly once across years',()=>{
 const {api,F}=boot();const i=inputs({startAge:65,initialAssets:0,annualIncome:10000,annualExpenses:100000});api.start(837,i);let assets=0;
 for(let t=0;t<5;t++){assets=F.calculateFinancialYear(i,F.DEFAULT_CONFIG,'837',t,assets).assets;api.state.paused=false;api.tick();assert.ok(Math.abs(api.state.wealth-assets)<1e-6);if(api.state.phase==='echo')api.continueLife();}
 assert.equal(api.state.status,'bankrupt');
});
test('every phase can be restored, including unconfirmed finance and cancellation',()=>{
 const {api}=boot();api.start(8,inputs({startAge:18,initialAssets:0,annualIncome:0,annualExpenses:12000}));
 let phases=new Set();for(let j=0;j<400&&api.state.phase!=='ending';j++){phases.add(api.state.phase);const p=api.makePayload();api.restore(p);api.state.paused=false;step(api,1);}
 assert.ok(phases.has('event'));assert.ok(phases.has('result'));
});
test('shared replay codec rejects version mismatch and malformed actions',()=>{
 const {api}=boot();api.start(3,inputs());const p=JSON.parse(JSON.stringify(api.makePayload()));p.rules='old';assert.throws(()=>api.reconstruct(p,[],true),/版本/);
 p.rules='wealth-warmth-original-finance-v1';p.actions=[['p',-1]];assert.throws(()=>api.reconstruct(p,[],true),/选择/);
});
test('initial-choice freedom and its rewind restore the original event',()=>{
 const {api}=boot();api.start(23,inputs({startAge:18,initialAssets:280000,annualIncome:0,annualExpenses:12000}));api.pick(0);api.continueLife();assert.equal(api.state.status,'fire');const d=api.state.decisions[0];const p=api.makePayload();api.restore(p,p.actions.slice(0,d.checkpoint),false);assert.equal(api.state.phase,'event');assert.equal(api.state.cash,280000);
});
test('single-file build embeds current finance, application, styles and background',()=>{
 const html=fs.readFileSync(path.join(root,'standalone.html'),'utf8');for(const f of ['finance.js','app.js']) assert.ok(html.includes(fs.readFileSync(path.join(root,f),'utf8').replace(/<\/script/gi,'<\\/script')),f+' not embedded'); assert.ok(html.includes('data:image/jpeg;base64,'));assert.ok(!html.includes('src="app.js"'));assert.ok(!html.includes('href="style.css"'));
});
test('all eleven endings can be reached and collected through recorded legal actions',()=>{
 const fixtures=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/ending-witnesses.json'),'utf8'));
 const {api,storage}=boot();const keys=new Set();
 for(const w of fixtures.witnesses){api.watchReplay(w.run);for(let j=0;j<w.run.actions.length+2;j++)api.replayStep();assert.equal(api.state.phase,'ending');assert.equal(api.state.endingKey,w.key);assert.equal(api.makePayload().fingerprint,w.run.fingerprint);keys.add(w.key);}
 assert.equal(keys.size,11);assert.equal(new Set(JSON.parse(storage.get('wealth-warmth-endings-v3'))).size,11);
});

test('fresh page keeps default inputs while saved runs remain explicitly resumable', () => {
 const previous = boot();
 previous.api.start(2, inputs({startAge:23,initialAssets:0,annualIncome:200000,annualExpenses:20000}));
 for(let n=0;n<3;n++) previous.api.tick();
 assert.equal(previous.api.state.phase,'ending');
 assert.equal(previous.api.state.decisionCount,0);
 const saved = previous.api.makePayload();
 const fresh = boot(previous.storage);
 assert.equal(fresh.nodes.get('#inputAge').value,'18');
 assert.equal(fresh.nodes.get('#inputAssets').value,'30000');
 assert.equal(fresh.nodes.get('#inputIncome').value,'0');
 assert.equal(fresh.nodes.get('#inputExpenses').value,'12000');
 assert.equal(fresh.api.state.phase,'setup');
 fresh.nodes.get('#resumeBtn').onclick();
 assert.equal(fresh.api.makePayload().fingerprint,saved.fingerprint);
 assert.equal(fresh.api.inputs.startAge,23);
});

test('default start button waits at the first decision without advancing assets or years', () => {
 const {api,nodes} = boot(); nodes.get('#startBtn').onclick();
 assert.equal(api.inputs.openingChoice,true);
 assert.equal(api.state.phase,'event'); assert.equal(api.state.event.id,'path18');
 for(let n=0;n<20;n++) api.tick();
 assert.equal(api.state.age,18); assert.equal(api.state.wealth,30000);
 assert.equal(api.state.decisionCount,0); assert.equal(api.state.hist.length,1);
 assert.equal(api.state.endingKey,undefined);
});

test('adult starts wait for a housing decision and retain that opening in saved replays', () => {
 for(const age of [19,23,38,65,80]) {
  const {api,nodes} = boot();
  nodes.get('#inputAge').value=String(age); nodes.get('#inputAssets').value='0';
  nodes.get('#inputIncome').value='200000'; nodes.get('#inputExpenses').value='20000';
  nodes.get('#startBtn').onclick();
  assert.equal(api.state.phase,'event'); assert.equal(api.state.event.id,'rent');
  assert.ok(api.state.event.title.includes('从现在开始'));
  const initial = api.makePayload();
  for(let n=0;n<20;n++) api.tick();
  assert.equal(api.state.wealth,0); assert.equal(api.state.age,age);
  assert.equal(api.state.hist.length,1); assert.equal(api.makePayload().actions.length,0);
  api.restore(initial); assert.equal(api.makePayload().fingerprint,initial.fingerprint);
  api.pick(2); api.continueLife();
  assert.equal(api.state.decisionCount,1);
  api.state.paused=false;
  // An existing milestone at this exact age may ask a second decision first.
  for(let n=0;n<20&&api.state.hist.length===1&&api.state.phase!=='ending';n++) step(api);
  assert.ok(api.state.hist.length>1);
 }
});

const modernInputs = (overrides = {}) => inputs({storyVersion:2,openingChoice:true,goal:{mode:'manual',amount:1e12},...overrides});
function present(api,id) { api.state.event=api.eventById(id); api.state.phase='event'; }

test('housing follows household state and relocation waits for an explicit housing choice', () => {
 const {api}=boot(); api.start(12,modernInputs());
 api.state.partner=true; api.state.married=true; api.state.children=1;
 api.state.partnerLiving='together'; api.state.partnerCity='local';
 api.state.housing='family'; api.state.housingCost=0;
 let choices=api.eventChoices(api.eventById('housingReview'));
 assert.ok(!choices.some(c=>c.set&&c.set.housing==='shared'));
 assert.ok(choices.some(c=>c.set&&c.set.housing==='familyUnit'));
 assert.ok(choices.some(c=>c.keepHousing));
 api.applyEffects({set:{city:'metro'},relocate:'metro'},'搬迁');
 assert.equal(api.state.housing,'family'); assert.equal(api.state.housingCost,0);
 assert.equal(api.state.partnerCity,'local'); assert.equal(api.state.partnerLiving,'distance');
 assert.ok(api.state.scheduled.some(e=>e.id==='housingReview'&&e.age===api.state.age));
 choices=api.eventChoices(api.eventById('housingReview'));
 assert.ok(!choices.some(c=>c.keepHousing));
 assert.ok(!choices.some(c=>c.set&&['family','shared'].includes(c.set.housing)));
 present(api,'housingReview'); api.pick(0);
 assert.equal(api.state.housing,'familyUnit'); assert.equal(api.state.housingCost,36000);
});

test('housing review preserves valid current arrangements without repeating rewards or periodic prompts', () => {
 const {api}=boot(); api.start(3,modernInputs());
 api.state.housing='solo'; api.state.housingCost=18000;
 present(api,'housingReview'); const before={warm:api.state.warmth,growth:api.state.growth,expense:api.state.expenses};
 const choices=api.choices;
 assert.ok(choices[0].keepHousing);
 assert.ok(!choices.some(c=>c.set&&c.set.housing==='solo'));
 api.pick(0);
 assert.equal(api.state.warmth,before.warm);assert.equal(api.state.growth,before.growth);
 assert.equal(api.state.expenses,before.expense);assert.equal(api.state.housingCost,18000);
 assert.ok(!api.state.scheduled.some(e=>e.id==='housingReview'));
 api.scheduleEvent({id:'housingReview',in:8});
 assert.ok(!api.state.scheduled.some(e=>e.id==='housingReview'));
 api.applyEffects({set:{partner:true}},'建立关系');
 api.applyEffects({set:{married:true,commitmentDone:true}},'共同生活');
 assert.ok(api.state.scheduled.some(e=>e.id==='housingReview'));
 const review=api.eventChoices(api.eventById('housingReview'));
 assert.ok(!review.some(c=>c.keepHousing||c.set&&c.set.housing==='shared'));
});

test('choice previews and result rows display actual diminished, clamped gains and housing expense changes', () => {
 const {api}=boot();api.start(5,modernInputs());api.state.warmth=60;api.state.growth=30;
 const c={label:'测试投入',desc:'',warmth:10,growth:12,pm:'收支不变',pw:'温度 +10',pg:'成长 +12',scene:'single',set:{housing:'solo',housingCost:18000}};
 api.state.event={id:'previewTest',title:'测试',choices:[c]};api.state.phase='event';
 const html=api.choiceBtn(c,0);
 assert.ok(html.includes('温度 +0.75'));assert.ok(html.includes('成长 +4.59'));
 assert.ok(!html.includes('温度 +10'));assert.ok(!html.includes('成长 +12'));
 api.pick(0);
 assert.equal(api.state.warmth,60.75);assert.ok(Math.abs(api.state.growth-34.59)<1e-9);
 assert.ok(api.state.result.changes.some(c=>c.label==='关系温度'&&c.value==='+0.75'));
 assert.ok(api.state.result.changes.some(c=>c.label==='自我成长'&&c.value==='+4.59'));
 assert.ok(api.state.result.changes.some(c=>c.label==='长期支出'&&c.value==='+18,000'));
 api.state.warmth=99.999;
 assert.ok(api.choiceBtn(c,0).includes('温度不变'));
});

test('city offers do not reward the same location repeatedly and remote work does not imply moving', () => {
 const {api}=boot();api.start(9,modernInputs());
 api.state.city='metro';api.state.growth=65;api.state.partner=true;
 api.state.partnerCity='metro';api.state.partnerLiving='together';
 for(const id of ['cityChoice','cityReview']) {
  const c=api.eventChoices(api.eventById(id));
  assert.ok(!c.some(x=>x.set&&x.set.city==='metro'));
  assert.ok(!c[0].incomeAdd&&!c[0].expenseAdd);
 }
 present(api,'cityReview');const remote=api.choices.findIndex(c=>c.set&&c.set.workMode==='remote');api.pick(remote);
 assert.equal(api.state.city,'metro');assert.equal(api.state.partnerCity,'metro');assert.equal(api.state.partnerLiving,'together');
 assert.equal(api.state.workMode,'remote');
 assert.ok(!api.eventChoices(api.eventById('cityReview')).some(c=>c.set&&c.set.workMode==='remote'));
 assert.equal(api.eligibleEvent(api.eventById('distancePlan')),false);
});

test('distance and reunion track where both partners live and end obsolete travel costs', () => {
 const {api}=boot();api.start(11,modernInputs());
 api.state.city='local';api.state.partner=true;api.state.partnerCity='metro';api.state.partnerLiving='distance';
 assert.equal(api.eligibleEvent(api.eventById('distancePlan')),true);
 api.applyEffects({term:{id:'distanceTravel',label:'双城交通',years:3,expense:8000}},'双城');
 present(api,'distancePlan');api.pick(1);
 assert.equal(api.state.city,'local');assert.equal(api.state.partnerCity,'local');assert.equal(api.state.partnerLiving,'together');
 assert.ok(!api.state.terms.some(t=>t.id==='distanceTravel'));
 assert.ok(api.state.scheduled.some(e=>e.id==='housingReview'));
 assert.equal(api.eligibleEvent(api.eventById('distancePlan')),false);
 api.state.age++;
 api.applyEffects({set:{city:'metro'},relocate:'metro'},'再次搬迁');
 assert.ok(api.state.scheduled.some(e=>e.id==='distancePlan'));
 assert.equal(api.eligibleEvent(api.eventById('distancePlan')),true);
});

test('growth endings require sustained learning across distinct experiences, not score alone', () => {
 const {api}=boot();api.start(4,modernInputs());api.state.growth=79;
 api.finish();assert.notEqual(api.state.endingKey,'self');
 api.start(4,modernInputs());api.state.growth=79;
 api.state.decisions=[
  {age:20,eventId:'collegeProject',growthEvidence:'learning',growthDelta:1},
  {age:24,eventId:'course',growthEvidence:'learning',growthDelta:1},
  {age:27,eventId:'journey',growthEvidence:'exploration',growthDelta:1}
 ];
 assert.equal(api.growthRoute().qualified,true);api.finish();assert.equal(api.state.endingKey,'self');
 api.start(4,modernInputs());api.state.growth=79;
 api.state.decisions=[{age:20,eventId:'course',growthEvidence:'learning',growthDelta:1},{age:24,eventId:'course',growthEvidence:'learning',growthDelta:1},{age:30,eventId:'course',growthEvidence:'learning',growthDelta:1}];
 assert.equal(api.growthRoute().qualified,false);
});

test('recap and ending headings avoid duplicate captions', () => {
 const {api,nodes}=boot();api.start(8,inputs({initialAssets:4000000}));
 const html=nodes.get('#ending').innerHTML;
 assert.ok(html.includes('<h2>人生复盘</h2>'));
 assert.ok(!html.includes('这一生如何走到这里'));assert.ok(!html.includes('你的人生最终走向哪里'));
});

test('new story routes keep household invariants and restore/replay without changing outcomes', () => {
 for(let seed=1;seed<=24;seed++) {
  const {api}=boot();api.start(seed,modernInputs({startAge:18,initialAssets:30000,annualIncome:0,annualExpenses:12000}));
  let random=seed, turns=0;
  while(api.state.phase!=='ending'&&turns++<1500) {
   const s=api.state;
   if(s.phase==='play') {
    assert.ok(!(s.city==='metro'&&s.housing==='family'));
    assert.ok(!(s.housing==='shared'&&(s.married||s.children>0||s.partnerLiving==='together')));
   }
   if(s.partnerLiving==='together'||s.partnerLiving==='apart') assert.equal(s.partnerCity,cityKeyForTest(s.city));
   if(s.partnerLiving==='distance') assert.notEqual(s.partnerCity,cityKeyForTest(s.city));
   if(s.phase==='event') {
    const valid=api.choices.map((c,i)=>({c,i})).filter(({c})=>!c.growthNeed||s.growth>=c.growthNeed);
    random=(Math.imul(random,1664525)+1013904223)>>>0;
    api.pick(valid[random%valid.length].i);
   } else step(api);
  }
  assert.equal(api.state.phase,'ending');
  const payload=api.makePayload();
  api.restore(payload);assert.equal(api.makePayload().fingerprint,payload.fingerprint);
  const other=boot();other.api.watchReplay(payload);
  for(let n=0;n<payload.actions.length+2;n++) other.api.replayStep();
  assert.equal(other.api.makePayload().fingerprint,payload.fingerprint);
 }
 function cityKeyForTest(city){return ['home','remote'].includes(city)?'local':city;}
});

test('choice pause commits once after the beat and cannot apply an old choice after restarting', () => {
 const view=boot(new Map(),{captureTimeouts:true});const {api,nodes}=view;
 nodes.get('#startBtn').onclick();
 api.chooseWithPause(2);api.chooseWithPause(0);
 assert.equal(api.state.phase,'event');assert.equal(api.state.decisionCount,0);
 assert.equal([...view.timeouts.values()].filter(t=>t.delay===2400).length,1);
 view.flushTimeouts();
 assert.equal(api.state.phase,'result');assert.equal(api.state.decisionCount,1);
 assert.equal(api.state.decisions[0].eventId,'path18');
 assert.ok(api.state.decisions[0].choice.includes('直接就业'));
 api.start(50,modernInputs({startAge:18,annualIncome:0,annualExpenses:12000,initialAssets:30000}));
 api.chooseWithPause(0);nodes.get('#resetBtn').onclick();
 nodes.get('#startBtn').onclick();view.flushTimeouts();
 assert.equal(api.state.phase,'event');assert.equal(api.state.decisionCount,0);
 assert.equal(api.state.wealth,30000);assert.equal(api.makePayload().actions.length,0);
});

test('skipping the ink animation commits once and stale callbacks cannot finish a later choice', () => {
 const view=boot(new Map(),{captureTimeouts:true});const {api,nodes}=view;
 nodes.get('#startBtn').onclick();api.chooseWithPause(2);
 const stale=[...view.timeouts.values()].find(t=>t.delay===2400).fn;
 api.completeChoiceTransition();api.completeChoiceTransition();
 assert.equal(api.state.decisionCount,1);assert.equal(api.state.phase,'result');
 assert.equal([...view.timeouts.values()].filter(t=>t.delay===2400).length,0);
 api.start(10,modernInputs({startAge:18,initialAssets:30000,annualIncome:0,annualExpenses:12000}));
 api.chooseWithPause(1);stale();
 assert.equal(api.state.decisionCount,0);assert.equal(api.state.phase,'event');
 api.completeChoiceTransition();assert.equal(api.state.decisionCount,1);
 assert.ok(api.state.decisions[0].choice.includes('职业技能'));
});

test('decision animation follows the chosen story branch rather than a shared landscape', () => {
 const {api}=boot();api.start(1,modernInputs({startAge:18,initialAssets:30000,annualIncome:0,annualExpenses:12000}));
 const opening=api.choices.map(c=>api.decisionVisual(api.state.event,c));
 assert.deepEqual(Array.from(opening,v=>v.kind),['study','skills','work']);
 assert.equal(new Set(opening.map(v=>v.svg)).size,3);
 const housing=api.eventChoices(api.eventById('rent')).map(c=>api.decisionVisual(api.eventById('rent'),c));
 assert.equal(new Set(housing.map(v=>v.svg)).size,3);
 const family=api.eventById('familyPlan');
 assert.equal(api.decisionVisual(family,family.choices[0]).kind,'baby');
 assert.notEqual(api.decisionVisual(family,family.choices[1]).kind,'baby');
 const romance=api.eventById('romance');
 assert.notEqual(api.decisionVisual(romance,romance.choices[0]).svg,api.decisionVisual(romance,romance.choices[1]).svg);
 const journey=api.eventById('journey');
 assert.equal(api.decisionVisual(journey,journey.choices[0]).kind,'travel');
 for(const v of opening.concat(housing)) {assert.ok(v.svg.startsWith('<svg'));assert.ok(v.whisper);assert.ok(!v.svg.includes('decision-mountain'));}
});
