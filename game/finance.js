var WealthFinance = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // finance-source/index.ts
  var index_exports = {};
  __export(index_exports, {
    DEFAULT_CONFIG: () => DEFAULT_CONFIG,
    INVESTMENT_STRATEGIES: () => INVESTMENT_STRATEGIES,
    calculateFinancialYear: () => calculateFinancialYear,
    compareMoney: () => compareMoney,
    createRng: () => createRng,
    goalForYear: () => goalForYear,
    initialGoal: () => initialGoal,
    isBankrupt: () => isBankrupt,
    isFire: () => isFire,
    moneyUnits: () => moneyUnits,
    runStrategyComparison: () => runStrategyComparison
  });

  // finance-source/simulation/config.ts
  var DEFAULT_CONFIG = {
    inflation: 0.025,
    incomeGrowth: 0.03,
    marketMean: 0.07,
    marketStd: 0.15,
    withdrawalMultiple: 25,
    debtRate: 0.08,
    returnFloor: -0.95,
    bankruptConsecutiveYears: 5,
    bankruptDebtMultiple: 5
  };
  var INVESTMENT_STRATEGIES = [
    { id: "aggressive", label: "\u8FDB\u53D6", marketMean: 0.09, marketStd: 0.22 },
    { id: "balanced", label: "\u5E73\u8861", marketMean: DEFAULT_CONFIG.marketMean, marketStd: DEFAULT_CONFIG.marketStd },
    { id: "conservative", label: "\u4FDD\u5B88", marketMean: 0.045, marketStd: 0.08 }
  ];
  var MONTE_CARLO_DEFAULT_PATHS = 300;
  var MONTE_CARLO_MAX_PATHS = 1e4;

  // finance-source/simulation/rng.ts
  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = h << 13 | h >>> 19;
    }
    return () => {
      h = Math.imul(h ^ h >>> 16, 2246822507);
      h = Math.imul(h ^ h >>> 13, 3266489909);
      h ^= h >>> 16;
      return h >>> 0;
    };
  }
  function mulberry32(a) {
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function createRng(seed, domain) {
    const seedHash = xmur3(`${seed}::${domain}`);
    const next = mulberry32(seedHash());
    return {
      next,
      normal() {
        let u1 = next();
        while (u1 <= Number.EPSILON) u1 = next();
        const u2 = next();
        return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      }
    };
  }

  // finance-source/simulation/money.ts
  function decimalUnits(value, places) {
    if (!Number.isFinite(value)) throw new RangeError("\u91D1\u989D\u6216\u6BD4\u7387\u8D85\u51FA\u6709\u9650\u6570\u8303\u56F4");
    const [coefficient, exponent = "0"] = Math.abs(value).toString().split("e");
    const [whole, fraction = ""] = coefficient.split(".");
    const digits = BigInt(whole + fraction);
    const shift = Number(exponent) + places - fraction.length;
    let units;
    if (shift >= 0) units = digits * 10n ** BigInt(shift);
    else {
      const divisor = 10n ** BigInt(-shift);
      units = digits / divisor + (digits % divisor * 2n >= divisor ? 1n : 0n);
    }
    return value < 0 ? -units : units;
  }
  function moneyUnits(value) {
    return decimalUnits(value, 2);
  }
  function compareMoney(a, b) {
    const left = moneyUnits(a);
    const right = moneyUnits(b);
    return left < right ? -1 : left > right ? 1 : 0;
  }

  // finance-source/simulation/goals.ts
  function goalForYear(inputs, config, yearIndex, expenses) {
    if (inputs.goal.mode === "auto") return expenses * config.withdrawalMultiple;
    return inputs.goal.amount * Math.pow(1 + config.inflation, yearIndex);
  }
  function initialGoal(inputs, config) {
    return goalForYear(inputs, config, 0, inputs.annualExpenses);
  }

  // finance-source/simulation/endings.ts
  function isFire(assets, goalAmount) {
    const balance = moneyUnits(assets);
    return balance > 0n && balance >= moneyUnits(goalAmount);
  }
  function isBankrupt(assets, expenses, consecutiveNegativeYears, config) {
    return consecutiveNegativeYears >= config.bankruptConsecutiveYears || compareMoney(assets, -config.bankruptDebtMultiple * expenses) < 0;
  }

  // finance-source/simulation/engine.ts
  function calculateFinancialYear(inputs, config, seed, t, assetsStart, modifiers = []) {
    const incomeMult = modifiers.filter((m) => m.kind === "incomeMult").reduce((acc, m) => acc * m.factor, 1);
    const expenseMult = modifiers.filter((m) => m.kind === "expenseMult").reduce((acc, m) => acc * m.factor, 1);
    const returnDelta = modifiers.filter((m) => m.kind === "returnDelta").reduce((acc, m) => acc + m.factor, 0);
    const income = inputs.annualIncome * Math.pow(1 + config.incomeGrowth, t) * incomeMult;
    const expenses = inputs.annualExpenses * Math.pow(1 + config.inflation, t) * expenseMult;
    const sample = createRng(seed, `market:${t}`).normal();
    const marketReturn = Math.max(
      config.marketMean + config.marketStd * sample + returnDelta,
      config.returnFloor
    );
    const rate = compareMoney(assetsStart, 0) >= 0 ? marketReturn : config.debtRate;
    const assets = assetsStart * (1 + rate) + income - expenses;
    return {
      yearIndex: t,
      age: inputs.startAge + t,
      calendarYear: inputs.startYear + t,
      assetsStart,
      assets,
      income,
      expenses,
      marketReturn,
      goalAmount: goalForYear(inputs, config, t, expenses),
      eventId: null,
      choiceId: null
    };
  }

  // finance-source/simulation/montecarlo.ts
  function quantile(sorted, p) {
    const h = (sorted.length - 1) * p;
    const low = Math.floor(h);
    return sorted[low] + (sorted[Math.ceil(h)] - sorted[low]) * (h - low);
  }
  function distribution(point, goalAmount, assets) {
    const sortedAssets = assets.sort((a, b) => a - b);
    return {
      ...point,
      goalAmount,
      sortedAssets,
      p10: quantile(sortedAssets, 0.1),
      p50: quantile(sortedAssets, 0.5),
      p90: quantile(sortedAssets, 0.9)
    };
  }
  function runMonteCarlo(inputs, baseSeed, n = MONTE_CARLO_DEFAULT_PATHS, config = DEFAULT_CONFIG) {
    if (!Number.isInteger(n) || n < 1 || n > MONTE_CARLO_MAX_PATHS) {
      throw new RangeError(`n \u5FC5\u987B\u4E3A 1\u2026${MONTE_CARLO_MAX_PATHS} \u7684\u6574\u6570`);
    }
    const horizon = inputs.endAge - inputs.startAge;
    if (!Number.isSafeInteger(horizon) || horizon <= 0) {
      throw new RangeError("endAge \u2212 startAge \u5FC5\u987B\u4E3A\u6B63\u6574\u6570");
    }
    const start = {
      phase: "initial",
      yearIndex: 0,
      calendarYear: inputs.startYear,
      age: inputs.startAge
    };
    const goal = initialGoal(inputs, config);
    const fireAtStart = isFire(inputs.initialAssets, goal);
    const paths = [];
    for (let i = 0; i < n; i++) {
      const seed = `${baseSeed}:mc:${i}`;
      const years2 = [];
      let assets = inputs.initialAssets;
      let negativeYears = 0;
      let firstFire = fireAtStart ? { ...start } : null;
      let firstBankruptcy = null;
      for (let t = 0; t < horizon; t++) {
        const year = calculateFinancialYear(inputs, config, seed, t, assets);
        if (![year.assets, year.income, year.expenses, year.goalAmount, year.marketReturn].every(Number.isFinite)) {
          throw new RangeError(`\u8DEF\u5F84 ${i} \u5E74\u4EFD ${t} \u7684\u8D22\u52A1\u503C\u8D85\u51FA\u6709\u9650\u6570\u8303\u56F4`);
        }
        assets = year.assets;
        negativeYears = compareMoney(assets, 0) < 0 ? negativeYears + 1 : 0;
        const point = {
          phase: "yearEnd",
          yearIndex: t,
          calendarYear: year.calendarYear,
          age: year.age
        };
        if (!firstFire && !firstBankruptcy && isFire(assets, year.goalAmount)) firstFire = point;
        if (!firstBankruptcy && isBankrupt(assets, year.expenses, negativeYears, config)) {
          firstBankruptcy = point;
        }
        years2.push(year);
      }
      paths.push({ seed, years: years2, firstFire, firstBankruptcy });
    }
    const initial = distribution(start, goal, paths.map(() => inputs.initialAssets));
    const years = paths[0].years.map((year) => distribution(
      { phase: "yearEnd", yearIndex: year.yearIndex, calendarYear: year.calendarYear, age: year.age },
      year.goalAmount,
      paths.map((path) => path.years[year.yearIndex].assets)
    ));
    const fireAges = paths.flatMap((path) => path.firstFire ? [path.firstFire.age] : []).sort((a, b) => a - b);
    const firstFireDistribution = [];
    for (const point of [initial, ...years]) {
      const count = paths.filter((path) => path.firstFire?.phase === point.phase && path.firstFire.yearIndex === point.yearIndex).length;
      if (count > 0) {
        firstFireDistribution.push({
          phase: point.phase,
          yearIndex: point.yearIndex,
          calendarYear: point.calendarYear,
          age: point.age,
          count,
          proportion: count / n
        });
      }
    }
    return {
      model: "continued-work-no-events",
      inputs: { ...inputs, goal: { ...inputs.goal } },
      config: { ...config },
      baseSeed,
      totalPaths: n,
      paths,
      initial,
      years,
      fireCount: fireAges.length,
      nonFireCount: n - fireAges.length,
      fireRate: fireAges.length / n,
      nonFireRate: (n - fireAges.length) / n,
      medianFireAge: fireAges.length ? quantile(fireAges, 0.5) : null,
      firstFireDistribution,
      bankruptcyCount: paths.filter((path) => path.firstBankruptcy !== null).length
    };
  }
  function runStrategyComparison(inputs, baseSeed, n = MONTE_CARLO_DEFAULT_PATHS, config = DEFAULT_CONFIG, strategies = INVESTMENT_STRATEGIES) {
    return strategies.map((strategy) => ({
      strategy: { ...strategy },
      result: runMonteCarlo(inputs, baseSeed, n, {
        ...config,
        marketMean: strategy.marketMean,
        marketStd: strategy.marketStd
      })
    }));
  }
  return __toCommonJS(index_exports);
})();
