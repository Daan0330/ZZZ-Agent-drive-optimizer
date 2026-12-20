// Randomized parity test: the pruned optimizer must return exactly the same Top N
// as an exhaustive brute-force search that uses only the public helpers
// (validateBuild / calculatePanel / passesConstraints / scoreBuild).
const assert = require("node:assert/strict");
global.window = global.window || {};
require("../optimizer.js");
const O = window.ZZZOptimizer;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SUB_IDS = ["hp_flat", "atk_flat", "def_flat", "hp_pct", "atk_pct", "def_pct", "cr_pct", "cd_pct", "ap_flat", "pen_flat"];
const ALIAS = { cr_pct: "cr", cd_pct: "cd", ap_flat: "ap", pen_flat: "pen" };
const SETS = ["星之碑", "棘刺玫瑰", "啄木鳥電音", "折枝劍歌"];
const WEIGHT_VALUES = [0, 0.5, 1, 1.5, 2, 0.35, 1.3, 3.03];
const CONSTRAINT_STATS = ["hp", "atk", "def", "cr", "cd", "ap", "am_pct", "pen_ratio", "pen_flat", "er_pct"];

function makeGenerator(rand) {
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  const pick = list => list[int(0, list.length - 1)];
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function makeDisc(id, slot, set, invalid) {
    const main = pick(Object.keys(O.MAIN_STATS[slot]));
    const subIds = shuffle(SUB_IDS.filter(s => s !== O.canonicalStatId(main))).slice(0, 4);
    const total = invalid ? pick([3, 6]) : pick([4, 5]);
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < total; i++) counts[int(0, 3)]++;
    const subs = subIds.map((s, i) => ({ id: ALIAS[s] && rand() < 0.2 ? ALIAS[s] : s, count: counts[i] }));
    return { id, slot, set, main, subs };
  }

  function makeInput() {
    const four = pick(SETS);
    const twoCandidates = SETS.filter(s => s !== four);
    const twoSets = shuffle(twoCandidates).slice(0, int(1, 2));
    const discs = [];
    let n = 0;
    for (let slot = 1; slot <= 6; slot++) {
      const count = int(2, 4);
      for (let i = 0; i < count; i++) {
        const r = rand();
        const set = r < 0.5 ? four : r < 0.85 ? pick(twoSets) : pick(twoCandidates);
        discs.push(makeDisc("d" + (n++), slot, set, rand() < 0.05));
      }
    }
    const statPool = [...SUB_IDS, "cr", "cd", "ap", "pen"];
    const enabledStats = shuffle(statPool).slice(0, int(1, 5));
    const weights = {};
    for (const id of enabledStats) weights[id] = pick(WEIGHT_VALUES);
    const input = {
      discs,
      character: pick(["wan", "dan"]),
      base: { hp: 10000, atk: 1000, def: 800, ap: 100, cr: 5, cd: 50 },
      weapon: { baseStat: pick(["atk", "def", "hp"]), baseValue: 500, atk_pct: 10, cr_pct: 4 },
      fourPieceSets: [four],
      twoPieceSets: twoSets,
      weights,
      enabledStats,
      constraints: {},
      mainStatFilters: {},
      excludedDiscIds: discs.filter(() => rand() < 0.05).map(d => d.id),
      topN: int(1, 6)
    };
    if (rand() < 0.3) input.mainStatFilters[4] = pick(Object.keys(O.MAIN_STATS[4]));
    if (rand() < 0.2) input.mainStatFilters[5] = pick(Object.keys(O.MAIN_STATS[5]));
    return { input, int, pick };
  }
  return { makeInput, int, pick };
}

// Exhaustive reference: enumerate every combination of one disc per slot.
function referenceSearch(input, { collectAll = false } = {}) {
  const { discs, character, base, weapon, fourPieceSets, twoPieceSets, weights = {}, enabledStats = Object.keys(weights), constraints = {}, mainStatFilters = {}, excludedDiscIds = [], topN = 10 } = input;
  const pairs = O.buildSetPairs(fourPieceSets, twoPieceSets);
  const excluded = new Set(excludedDiscIds);
  const pool = discs.filter(d => !excluded.has(d.id));
  const effective = O.getEffectiveSubstatIds(character, enabledStats, weights, constraints);
  const { bySlot } = O.buildCandidatePools(pool, mainStatFilters, effective.ids, effective.hasActiveMaxConstraint);
  const weightMap = {};
  for (const id of enabledStats) weightMap[O.canonicalStatId(id)] = Number(weights[id] ?? weights[O.canonicalStatId(id)] ?? 0);
  const weightOrder = [...new Set(enabledStats.map(O.canonicalStatId))].sort((a, b) => (weightMap[b] ?? 0) - (weightMap[a] ?? 0) || a.localeCompare(b));
  const all = [];
  let legal = 0;
  const selected = [];
  const visit = slot => {
    if (slot > 6) {
      const counts = O.countSets(selected);
      const pair = pairs.find(p => counts[p.fourPiece] === 4 && counts[p.twoPiece] === 2);
      if (!pair) return;
      if (!selected.every(O.isValidDisc)) return;
      legal++;
      const result = O.calculatePanel(character, base, weapon, selected);
      if (!result.ok) return;
      if (!O.passesConstraints({ ...result.panel, ...result.discExtras }, constraints)) return;
      const scored = O.scoreBuild(selected, weightMap);
      all.push({
        stableId: selected.map(d => String(d.id)).sort().join("|"),
        score: scored.score, tie: scored.tie, panel: { ...result.panel }, extras: { ...result.discExtras }
      });
      return;
    }
    for (const d of bySlot[slot]) { selected.push(d); visit(slot + 1); selected.pop(); }
  };
  visit(1);
  all.sort((a, b) => O.compareScoredBuilds(a, b, weightOrder));
  return { top: collectAll ? all : all.slice(0, Math.max(1, Number(topN) || 10)), legal, passedCount: all.length };
}

function compareResults(actual, expected, label) {
  assert.deepEqual(actual.results.map(r => r.stableId), expected.top.map(r => r.stableId), label + ": Top N builds differ");
  for (let i = 0; i < expected.top.length; i++) {
    assert.ok(Math.abs(actual.results[i].score - expected.top[i].score) < 1e-9, label + ": score differs at rank " + (i + 1));
  }
}

function run() {
  const CASES = 400;
  let prunedCases = 0, constrainedCases = 0, nonEmptyCases = 0;
  const cases = [];
  for (let seed = 1; seed <= CASES; seed++) {
    const rand = mulberry32(seed * 7919);
    const { input, int, pick } = makeGenerator(rand).makeInput();

    // Half of the cases get binding panel constraints drawn from real build values.
    if (seed % 2 === 0) {
      const probe = referenceSearch({ ...input, constraints: {} }, { collectAll: true });
      if (probe.top.length) {
        const count = int(1, 2);
        for (let c = 0; c < count; c++) {
          const stat = pick(CONSTRAINT_STATS);
          const values = probe.top.map(b => (stat in b.panel ? b.panel[stat] : b.extras[stat])).sort((a, b) => a - b);
          const quantile = values[Math.floor(rand() * values.length)];
          input.constraints[stat] = rand() < 0.7 ? { enabled: true, min: quantile } : { enabled: true, min: "", max: quantile };
        }
        constrainedCases++;
      }
    }

    const expected = referenceSearch(input);
    const actual = O.optimize(input);
    if (!actual.ok) {
      // Only legitimate failure: a slot has no candidate left after filtering.
      assert.equal(expected.top.length, 0, "seed " + seed + ": optimizer failed but reference found builds");
      continue;
    }
    compareResults(actual, expected, "seed " + seed);
    assert.equal(actual.examined, expected.legal, "seed " + seed + ": examined must equal the exact legal combination count");
    assert.equal(actual.evaluated + actual.pruned, actual.examined, "seed " + seed + ": evaluated + pruned must cover the search space");
    assert.ok(actual.passed <= actual.evaluated, "seed " + seed + ": passed cannot exceed evaluated");
    if (actual.pruned > 0) prunedCases++;
    if (expected.top.length) nonEmptyCases++;
    cases.push({ seed, input });
  }
  // Make sure the suite really exercised pruning and constraints.
  assert.ok(prunedCases >= 20, "parity suite should exercise score pruning (got " + prunedCases + ")");
  assert.ok(constrainedCases >= 50, "parity suite should exercise constraints (got " + constrainedCases + ")");
  assert.ok(nonEmptyCases >= 150, "parity suite should mostly produce non-empty results (got " + nonEmptyCases + ")");
  return cases;
}

const cases = run();

// Regression: flat penetration (pen_flat) substats must reach the totals, the
// exposed disc extras and the constraint check, not only the heuristic score.
{
  const slots = { 1: "hp_flat", 2: "atk_flat", 3: "def_flat", 4: "hp_pct", 5: "atk_pct", 6: "def_pct" };
  const discs = [1, 2, 3, 4, 5, 6].map(slot => ({
    id: "pen-" + slot, slot, set: slot <= 4 ? "星之碑" : "棘刺玫瑰", main: slots[slot],
    subs: [{ id: "cr", count: 1 }, { id: "cd", count: 1 }, { id: "ap", count: 1 }, { id: "pen", count: 1 }]
  }));
  // each disc: pen substat with 1 extra roll = 2 rolls x 9 = 18; six discs = 108
  assert.equal(O.getDiscTotals(discs).pen_flat, 108, "pen_flat substats must be summed");
  const panel = O.calculatePanel("dan", { hp: 10000, atk: 1000, def: 800, ap: 100, cr: 5, cd: 50 }, {}, discs);
  assert.equal(panel.discExtras.pen_flat, 108, "pen_flat must be exposed as a disc extra");
  const input = {
    discs, character: "dan", base: { hp: 10000, atk: 1000, def: 800, ap: 100, cr: 5, cd: 50 }, weapon: {},
    fourPieceSets: ["星之碑"], twoPieceSets: ["棘刺玫瑰"], weights: { cr_pct: 1 }, enabledStats: ["cr_pct"],
    constraints: { pen_flat: { enabled: true, min: 108 } }
  };
  assert.equal(O.optimize(input).results.length, 1, "pen_flat minimum that is met must pass");
  input.constraints.pen_flat.min = 109;
  assert.equal(O.optimize(input).results.length, 0, "pen_flat minimum that is not met must reject");
}

// Regression: with a maximum constraint active, slot 1-3 discs that carry none of the
// target substats must NOT be pre-filtered away (they may be needed to stay under the cap).
{
  const slots = { 1: "hp_flat", 2: "atk_flat", 3: "def_flat", 4: "hp_pct", 5: "atk_pct", 6: "def_pct" };
  const discs = [1, 2, 3, 4, 5, 6].map(slot => ({
    id: "max-" + slot, slot, set: slot <= 4 ? "星之碑" : "棘刺玫瑰", main: slots[slot],
    subs: [{ id: "cr", count: 1 }, { id: "cd", count: 1 }, { id: "ap", count: 1 }, { id: "pen", count: 1 }]
  }));
  const input = {
    discs, character: "dan", base: { hp: 10000, atk: 1000, def: 800, ap: 100, cr: 5, cd: 50 }, weapon: {},
    fourPieceSets: ["星之碑"], twoPieceSets: ["棘刺玫瑰"], weights: { atk_pct: 1 }, enabledStats: ["atk_pct"], constraints: {}
  };
  // No disc in slots 1-3 has atk_pct, so the ordinary filter removes them all.
  assert.equal(O.optimize(input).ok, false, "without a max constraint the 1-3 prefilter still applies");
  input.constraints = { def: { enabled: true, max: 100000 } };
  const kept = O.optimize(input);
  assert.equal(kept.ok, true, "a max constraint must preserve slot 1-3 candidates");
  assert.equal(kept.results.length, 1);
  assert.equal(kept.candidateStats[1].preservedForMaxConstraint, true);
}

console.log("optimizer parity tests passed (" + cases.length + " randomized cases)");

(async () => {
  // The cooperative async path must return identical results to the sync path.
  for (const { seed, input } of cases.slice(0, 60)) {
    const sync = O.optimize(input);
    const async_ = await O.optimizeAsync(input, { yieldEvery: 50, sliceMs: 1 });
    assert.deepEqual(async_.results.map(r => r.stableId), sync.results.map(r => r.stableId), "seed " + seed + ": async differs from sync");
    assert.equal(async_.examined, sync.examined);
    assert.equal(async_.passed, sync.passed);
    assert.equal(async_.evaluated, sync.evaluated);
  }
  console.log("optimizer async parity tests passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
