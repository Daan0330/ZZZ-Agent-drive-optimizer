/* Optimizer core v1.0
 * All inputs are plain data. No UI dependencies, so this module can be unit-tested.
 */
(function (root) {
  "use strict";

  const SET_EFFECTS = Object.freeze({
    "獠牙重金屬": { dmg_phys: 10 },
    "極地重金屬": { dmg_ice: 10 },
    "雷暴重金屬": { dmg_elec: 10 },
    "混沌重金屬": { dmg_ether: 10 },
    "炎獄重金屬": { dmg_fire: 10 },
    "搖擺爵士": { er_pct: 20 },
    "靈魂搖滾": { def_pct: 16 },
    "激素龐克": { atk_pct: 10 },
    "自由藍調": { ap_flat: 30 },
    "震星迪斯科": { impact_pct: 6 },
    "河豚電音": { pen_ratio: 8 },
    "啄木鳥電音": { cr_pct: 8 },
    "原始龐克": { shield_pct: 15 },
    "混沌爵士": { ap_flat: 30 },
    "靜聽嘉音": { atk_pct: 10 },
    "折枝劍歌": { cd_pct: 16 },
    "如影相隨": { dmg_aftershock_dash: 15 },
    "法厄同之歌": { am_pct: 8 },
    "雲巋如我": { hp_pct: 10 },
    "山大王": { daze_pct: 6 },
    "拂曉生花": { dmg_basic: 15 },
    "月光騎士頌": { er_pct: 20 },
    "滄浪行歌": { dmg_phys: 10 },
    "流光詠嘆": { dmg_ether: 10 },
    "雪兔夢遊仙境": { hp_pct: 10 },
    "囚徒手記": { dmg_ice: 10 },
    "呼嘯沙龍": { dmg_wind: 10 },
    "拂曉行紀": { dmg_ether: 10 },
    "讖羽之誓": { ap_flat: 30 },
    "棘刺玫瑰": { def_pct: 16 },
    "星之碑": { def_pct: 16 },
    "赤翼夜曲": { er_pct: 20 }
  });

  const MAIN_STATS = Object.freeze({
    1: { hp_flat:{key:"hp_flat",value:2200} },
    2: { atk_flat:{key:"atk_flat",value:316} },
    3: { def_flat:{key:"def_flat",value:184} },
    4: { hp_pct:{key:"hp_pct",value:30}, atk_pct:{key:"atk_pct",value:30}, def_pct:{key:"def_pct",value:48}, cr:{key:"cr_pct",value:24}, cd:{key:"cd_pct",value:48}, ap:{key:"ap_flat",value:92} },
    5: { hp_pct:{key:"hp_pct",value:30}, atk_pct:{key:"atk_pct",value:30}, def_pct:{key:"def_pct",value:48}, pen_ratio:{key:"pen_ratio",value:24}, dmg_phys:{key:"dmg_phys",value:30}, dmg_fire:{key:"dmg_fire",value:30}, dmg_ice:{key:"dmg_ice",value:30}, dmg_elec:{key:"dmg_elec",value:30}, dmg_ether:{key:"dmg_ether",value:30}, dmg_wind:{key:"dmg_wind",value:30} },
    6: { hp_pct:{key:"hp_pct",value:30}, atk_pct:{key:"atk_pct",value:30}, def_pct:{key:"def_pct",value:48}, am:{key:"am_pct",value:30}, er:{key:"er_pct",value:60}, impact:{key:"impact_pct",value:18} }
  });

  const SUBSTAT_VALUES = Object.freeze({
    hp_flat: 112, atk_flat: 19, def_flat: 15,
    hp_pct: 3, atk_pct: 3, def_pct: 4.8,
    cr_pct: 2.4, cd_pct: 4.8, ap_flat: 9, pen_flat: 9
  });

  const STAT_ALIASES = Object.freeze({cr:"cr_pct",cd:"cd_pct",ap:"ap_flat",pen:"pen_flat"});
  const canonicalStatId = id => STAT_ALIASES[id] || id;
  const roundHalfUp = value => Math.floor(value + 0.5);
  // Final panel rounding follows the requested per-stat rules.
  const ceilPanelStat = value => Math.ceil(value - 1e-9);
  const floorPanelStat = value => Math.floor(value + 1e-9);
  const roundPanelStat = value => floorPanelStat(value);

  function validateBuild(discs) {
    if (!Array.isArray(discs) || discs.length !== 6) return { ok: false, reason: "必須剛好有六件驅動盤" };
    const slots = new Set(discs.map(d => Number(d.slot)));
    if (slots.size !== 6 || [1,2,3,4,5,6].some(n => !slots.has(n))) return { ok: false, reason: "位置 1–6 必須各有一件驅動盤" };
    for (const disc of discs) {
      if (!Array.isArray(disc.subs) || disc.subs.length !== 4) return { ok: false, reason: "每件驅動盤必須有四個副屬性" };
      const ids = disc.subs.map(s => canonicalStatId(s.id));
      if (new Set(ids).size !== 4) return { ok: false, reason: "同一件驅動盤的副屬性不可重複" };
      if (ids.includes(canonicalStatId(disc.main))) return { ok: false, reason: "主屬性不可與副屬性相同" };
      const rolls = disc.subs.reduce((sum,s)=>sum+Number(s.count||0),0);
      if (rolls < 4 || rolls > 5) return { ok: false, reason: "副屬性強化次數總和必須為 4–5" };
    }
    return { ok: true };
  }

  function countSets(discs) {
    const counts = {};
    for (const d of discs) counts[d.set] = (counts[d.set] || 0) + 1;
    return counts;
  }

  // A 4-piece set receives its 2-piece bonus once, not twice.
  function getSetBonuses(discs) {
    const counts = countSets(discs);
    // Initialize every stat used by any 2-piece effect, not only panel stats.
    // This prevents undefined + value from producing NaN for extra stats.
    const keys = new Set(Object.values(SET_EFFECTS).flatMap(effects => Object.keys(effects)));
    const result = Object.fromEntries([...keys].map(key => [key, 0]));
    for (const [name,count] of Object.entries(counts)) {
      const effects = SET_EFFECTS[name];
      if (count >= 2 && effects) {
        for (const [key,value] of Object.entries(effects)) {
          result[key] = (Number.isFinite(Number(result[key])) ? Number(result[key]) : 0) + Number(value);
        }
      }
    }
    return result;
  }

  const SET_BONUS_LABELS = Object.freeze({
    hp_pct:"生命值", atk_pct:"攻擊力", def_pct:"防禦力", cr_pct:"暴擊率", cd_pct:"暴擊傷害",
    ap_flat:"異常精通", dmg_phys:"物理傷害", dmg_ice:"冰屬性傷害", dmg_elec:"電屬性傷害",
    dmg_ether:"以太傷害", dmg_fire:"火屬性傷害", dmg_wind:"風屬性傷害", er_pct:"能量自動回復",
    impact_pct:"衝擊力", pen_ratio:"穿透率", am_pct:"異常掌控", shield_pct:"護盾量",
    dmg_aftershock_dash:"追加攻擊／衝刺攻擊傷害", daze_pct:"攻擊造成的失衡值", dmg_basic:"普通攻擊傷害"
  });
  function formatSetBonuses(bonuses, separator="、") {
    return Object.entries(bonuses || {}).filter(([, value]) => value !== null && value !== "" && Number.isFinite(Number(value)) && Number(value) !== 0).map(([key, value]) => {
      const label = SET_BONUS_LABELS[key] || key;
      const unit = key === "ap_flat" ? "點" : "%";
      const amount = Number(value);
      return label + " " + (amount > 0 ? "+" : "") + amount + unit;
    }).join(separator);
  }

  function getDiscTotals(discs) {
    const t = { hp_flat:0, atk_flat:0, def_flat:0, hp_pct:0, atk_pct:0, def_pct:0, cr_pct:0, cd_pct:0, ap_flat:0, pen_ratio:0, pen_flat:0, dmg_phys:0, dmg_fire:0, dmg_ice:0, dmg_elec:0, dmg_ether:0, dmg_wind:0, am_pct:0, er_pct:0, impact_pct:0 };
    for (const d of discs) {
      const main = (MAIN_STATS[d.slot] || {})[d.main];
      if (main && Object.hasOwn(t, main.key)) t[main.key] += main.value;
      for (const sub of d.subs) {
        const id = canonicalStatId(sub.id);
        const value = SUBSTAT_VALUES[id];
        if (value !== undefined && Object.hasOwn(t, id)) t[id] += value * (1 + Number(sub.count || 0));
      }
    }
    return t;
  }

  function calculatePanel(character, base, weapon, discs) {
    const valid = validateBuild(discs);
    if (!valid.ok) return valid;
    const d = getDiscTotals(discs);
    const s = getSetBonuses(discs);
    const pct = key => (Number(weapon[key]||0) + d[key] + s[key]) / 100;
    const panelBase={...base};
    const weaponBaseStat=weapon.baseStat;
    if(["hp","atk","def","ap"].includes(weaponBaseStat))panelBase[weaponBaseStat]=Number(panelBase[weaponBaseStat]||0)+Number(weapon.baseValue||0);
    const panel = {
      hp: ceilPanelStat(Number(panelBase.hp) * (1 + pct("hp_pct")) + d.hp_flat),
      atk: floorPanelStat(Number(panelBase.atk) * (1 + pct("atk_pct")) + d.atk_flat),
      def: floorPanelStat(Number(panelBase.def) * (1 + pct("def_pct")) + d.def_flat),
      ap: roundHalfUp(Number(panelBase.ap) + Number(weapon.ap_flat||0) + d.ap_flat + s.ap_flat),
      cr: Number(base.cr) + Number(weapon.cr_pct||0) + d.cr_pct + s.cr_pct,
      cd: Number(base.cd) + Number(weapon.cd_pct||0) + d.cd_pct + s.cd_pct
    };
    // Keep CR/CD at full precision for hard constraints and calculations.
    // The UI formats both values to one decimal place.
    panel.cr += character === "wan" ? panel.cd * 0.35 : 0;
    // These values are intentionally exposed as drive-disc contributions only.
    // Their full character/weapon panel formulas are not yet modeled.
    const discExtras = {
      pen_ratio: d.pen_ratio, pen_flat: d.pen_flat,
      dmg_phys: d.dmg_phys, dmg_fire: d.dmg_fire, dmg_ice: d.dmg_ice,
      dmg_elec: d.dmg_elec, dmg_ether: d.dmg_ether, dmg_wind: d.dmg_wind,
      am_pct: d.am_pct, er_pct: d.er_pct, impact_pct: d.impact_pct
    };
    return { ok:true, panel, discExtras, discTotals:d, setBonuses:s };
  }

  // Enumerates all legal 4pc + 2pc set pairs. The ranking layer is deliberately
  // separate: user-specific weights and hard constraints must be supplied first.
  function buildSetPairs(fourPieceSets, twoPieceSets) {
    const pairs = [];
    for (const four of fourPieceSets) for (const two of twoPieceSets) {
      if (four !== two) pairs.push({ fourPiece:four, twoPiece:two });
    }
    return pairs;
  }

  function scoreBuild(discs, weights) {
    let score = 0;
    const tie = {}, byStat = {};
    for (const disc of discs) for (const sub of disc.subs) {
      const id = canonicalStatId(sub.id);
      const weight = Number(weights[sub.id] ?? weights[id] ?? 0);
      const units = 1 + Number(sub.count || 0);
      const contribution = units * weight;
      score += contribution;
      tie[id] = (tie[id] || 0) + Number(sub.count || 0);
      if (!byStat[id]) byStat[id] = { units:0, weight, contribution:0 };
      byStat[id].units += units;
      byStat[id].contribution += contribution;
    }
    return { score, tie, byStat };
  }

  // Scores that differ only by floating-point noise are treated as ties so the
  // tie-break (roll counts, then stable id) decides, independent of summation order.
  const SCORE_EPS = 1e-9;
  function compareScoredBuilds(a,b,weightOrder) {
    const diff = b.score - a.score;
    if (Math.abs(diff) > SCORE_EPS) return diff;
    for (const id of weightOrder) {
      const diff = (b.tie[id]||0) - (a.tie[id]||0);
      if (diff) return diff;
    }
    return String(a.stableId).localeCompare(String(b.stableId));
  }


  function passesConstraints(panel, constraints) {
    for (const [stat, rule] of Object.entries(constraints || {})) {
      if (!rule || rule.enabled === false) continue;
      const value = panel[stat];
      if (value === undefined || !Number.isFinite(Number(value))) return false;
      if (rule.min !== "" && rule.min != null && value < Number(rule.min)) return false;
      if (rule.max !== "" && rule.max != null && value > Number(rule.max)) return false;
    }
    return true;
  }

  // Build one shared set of substats that matter to ranking or panel constraints.
  // Both minimum and maximum constraints are included. Wan's CR conversion is
  // handled here so CD is recognized whenever CR is constrained or weighted.
  function getEffectiveSubstatIds(character, enabledStats, weights, constraints) {
    const effective = new Set();
    for (const id of enabledStats || []) {
      const canonical = canonicalStatId(id);
      const weight = Number(weights?.[id] ?? weights?.[canonical] ?? 0);
      if (weight > 0) effective.add(canonical);
    }
    const constraintSubstats = {
      hp: ["hp_pct", "hp_flat"], atk: ["atk_pct", "atk_flat"],
      def: ["def_pct", "def_flat"], cr: ["cr_pct"], cd: ["cd_pct"], ap: ["ap_flat"], pen_flat: ["pen_flat"]
    };
    let hasActiveMaxConstraint = false;
    for (const [stat, rule] of Object.entries(constraints || {})) {
      if (!rule || rule.enabled === false) continue;
      const hasMin = rule.min !== "" && rule.min != null && Number.isFinite(Number(rule.min));
      const hasMax = rule.max !== "" && rule.max != null && Number.isFinite(Number(rule.max));
      if (!hasMin && !hasMax) continue;
      for (const id of constraintSubstats[stat] || []) effective.add(id);
      if (hasMax) hasActiveMaxConstraint = true;
    }
    // Wan's character-specific conversion: CD contributes to the CR panel.
    if (character === "wan" && effective.has("cr_pct")) effective.add("cd_pct");
    return { ids: effective, hasActiveMaxConstraint };
  }

  function buildCandidatePools(pool, mainStatFilters, effectiveSubstats, preserveNeutralCandidates = false) {
    const bySlot = {}, candidateStats = {};
    for (let slot = 1; slot <= 6; slot++) {
      const available = pool.filter(d => Number(d.slot) === slot && (!mainStatFilters[slot] || d.main === mainStatFilters[slot]));
      // A maximum constraint reverses the usual pruning assumption: a disc with
      // none of the target substats may be needed to avoid exceeding the maximum.
      // Keep every 1-3 candidate in that case to preserve search completeness.
      const shouldFilter = slot <= 3 && !preserveNeutralCandidates;
      const candidates = shouldFilter
        ? available.filter(d => Array.isArray(d.subs) && d.subs.some(sub => effectiveSubstats.has(canonicalStatId(sub.id))))
        : available;
      bySlot[slot] = candidates;
      candidateStats[slot] = {
        before: available.length, after: candidates.length,
        excluded: available.length - candidates.length, filtered: shouldFilter,
        preservedForMaxConstraint: slot <= 3 && preserveNeutralCandidates
      };
    }
    return { bySlot, candidateStats };
  }

  // ---------------------------------------------------------------------------
  // Search core, shared by optimize() and optimizeAsync().
  //
  // * Every disc is validated once, up front. The DFS never re-validates.
  // * Panel totals are carried down the DFS as one Float64Array per depth
  //   (copy-forward, never subtract), so there is no floating-point drift and the
  //   sums are bit-identical to getDiscTotals().
  // * A set pair is always exactly 4pc + 2pc, so its set bonus is constant for the
  //   whole pair and is computed once.
  // * A disc's score is additive, so candidates are sorted by score and a suffix
  //   upper bound prunes against the current N-th best result (shared by all set
  //   pairs). Pruning only removes builds that provably cannot enter the Top N.
  // ---------------------------------------------------------------------------
  const TOTAL_KEYS = Object.freeze(["hp_flat","atk_flat","def_flat","hp_pct","atk_pct","def_pct","cr_pct","cd_pct","ap_flat","pen_ratio","pen_flat","dmg_phys","dmg_fire","dmg_ice","dmg_elec","dmg_ether","dmg_wind","am_pct","er_pct","impact_pct"]);
  const TOTAL_INDEX = Object.freeze(Object.fromEntries(TOTAL_KEYS.map((key, index) => [key, index])));
  const EXTRA_KEYS = Object.freeze(["pen_ratio","pen_flat","dmg_phys","dmg_fire","dmg_ice","dmg_elec","dmg_ether","dmg_wind","am_pct","er_pct","impact_pct"]);

  // Per-disc rules from validateBuild(), checked once per disc instead of per build.
  function isValidDisc(disc) {
    const slot = Number(disc && disc.slot);
    if (!Number.isInteger(slot) || slot < 1 || slot > 6) return false;
    if (!Array.isArray(disc.subs) || disc.subs.length !== 4) return false;
    const ids = disc.subs.map(s => canonicalStatId(s.id));
    if (new Set(ids).size !== 4) return false;
    if (ids.includes(canonicalStatId(disc.main))) return false;
    const rolls = disc.subs.reduce((sum, s) => sum + Number(s.count || 0), 0);
    return rolls >= 4 && rolls <= 5;
  }

  // Same contributions as getDiscTotals(), for a single disc.
  function discTotalsVector(disc) {
    const vector = new Float64Array(TOTAL_KEYS.length);
    const main = (MAIN_STATS[disc.slot] || {})[disc.main];
    if (main && Object.hasOwn(TOTAL_INDEX, main.key)) vector[TOTAL_INDEX[main.key]] += main.value;
    for (const sub of disc.subs) {
      const id = canonicalStatId(sub.id);
      const value = SUBSTAT_VALUES[id];
      if (value !== undefined && Object.hasOwn(TOTAL_INDEX, id)) vector[TOTAL_INDEX[id]] += value * (1 + Number(sub.count || 0));
    }
    return vector;
  }

  function discWeightedScore(disc, weights) {
    let score = 0;
    for (const sub of disc.subs) {
      const id = canonicalStatId(sub.id);
      score += (1 + Number(sub.count || 0)) * Number(weights[sub.id] ?? weights[id] ?? 0);
    }
    return score;
  }

  // Mirrors calculatePanel() (same operations, same order) but reads the running
  // totals array and writes into a reusable object. Used only for constraint checks;
  // reported results still go through calculatePanel().
  function createPanelFiller(character, base, weapon, setBonuses) {
    const I = TOTAL_INDEX;
    const panelBase = { ...base };
    if (["hp","atk","def","ap"].includes(weapon.baseStat)) {
      panelBase[weapon.baseStat] = Number(panelBase[weapon.baseStat] || 0) + Number(weapon.baseValue || 0);
    }
    const wHp = Number(weapon.hp_pct || 0), wAtk = Number(weapon.atk_pct || 0), wDef = Number(weapon.def_pct || 0);
    const bHp = Number(panelBase.hp), bAtk = Number(panelBase.atk), bDef = Number(panelBase.def);
    const apBase = Number(panelBase.ap) + Number(weapon.ap_flat || 0);
    const crBase = Number(base.cr) + Number(weapon.cr_pct || 0);
    const cdBase = Number(base.cd) + Number(weapon.cd_pct || 0);
    const s = setBonuses;
    const isWan = character === "wan";
    return function fill(out, d) {
      out.hp = ceilPanelStat(bHp * (1 + (wHp + d[I.hp_pct] + s.hp_pct) / 100) + d[I.hp_flat]);
      out.atk = floorPanelStat(bAtk * (1 + (wAtk + d[I.atk_pct] + s.atk_pct) / 100) + d[I.atk_flat]);
      out.def = floorPanelStat(bDef * (1 + (wDef + d[I.def_pct] + s.def_pct) / 100) + d[I.def_flat]);
      out.ap = roundHalfUp(apBase + d[I.ap_flat] + s.ap_flat);
      out.cr = crBase + d[I.cr_pct] + s.cr_pct;
      out.cd = cdBase + d[I.cd_pct] + s.cd_pct;
      if (isWan) out.cr += out.cd * 0.35;
      for (const key of EXTRA_KEYS) out[key] = d[I[key]];
    };
  }

  // Returns { error } for unusable input, otherwise { search } where
  // search.run(nodeBudget) advances the DFS (true when finished), so the sync and
  // async entry points share one implementation.
  function createSearch(input) {
    const {discs,character,base,weapon,fourPieceSets,twoPieceSets,weights={},enabledStats=Object.keys(weights),constraints={},mainStatFilters={},excludedDiscIds=[],topN=10}=input||{};
    if (!Array.isArray(discs)||!base||!weapon) return {error:{ok:false,reason:"缺少必要輸入資料",results:[]}};
    const pairs=buildSetPairs(fourPieceSets||[],twoPieceSets||[]);
    if (!pairs.length) return {error:{ok:false,reason:"請選擇不同的四件套與兩件套",results:[]}};
    const excluded=new Set(excludedDiscIds),usable=discs.filter(d=>!excluded.has(d.id));
    const pool=usable.filter(isValidDisc),invalidDiscCount=usable.length-pool.length;
    const effective=getEffectiveSubstatIds(character,enabledStats,weights,constraints);
    const {bySlot,candidateStats}=buildCandidatePools(pool,mainStatFilters,effective.ids,effective.hasActiveMaxConstraint);
    if([1,2,3,4,5,6].some(slot=>!bySlot[slot].length)) return {error:{ok:false,reason:"篩選後可用庫存缺少至少一個位置的驅動盤",results:[],candidateStats}};
    const weightMap={}; for(const id of enabledStats) weightMap[canonicalStatId(id)]=Number(weights[id]??weights[canonicalStatId(id)]??0);
    const weightOrder=[...new Set(enabledStats.map(canonicalStatId))].sort((a,b)=>{const wa=weightMap[a]??weightMap[Object.keys(STAT_ALIASES).find(k=>STAT_ALIASES[k]===a)]??0;const wb=weightMap[b]??weightMap[Object.keys(STAT_ALIASES).find(k=>STAT_ALIASES[k]===b)]??0;return wb-wa||a.localeCompare(b)});
    const limit=Math.max(1,Number(topN)||10);

    // Wrap each disc once; the caller's disc objects are never mutated.
    const wrapped=new Map();
    const wrap=d=>{let w=wrapped.get(d);if(!w){w={d,set:d.set,w:discWeightedScore(d,weightMap),vec:discTotalsVector(d)};wrapped.set(d,w);}return w;};

    // One plan per set pair: score-sorted candidates per slot, suffix tables, bonus.
    const plans=[];let totalLegal=0;
    for(const pair of pairs){
      const cand=[],hasFour=[],hasTwo=[];
      for(let i=0;i<6;i++){
        const list=bySlot[i+1].filter(d=>d.set===pair.fourPiece||d.set===pair.twoPiece).map(wrap);
        list.sort((a,b)=>b.w-a.w);
        cand.push(list);
        hasFour.push(list.some(x=>x.set===pair.fourPiece));
        hasTwo.push(list.some(x=>x.set===pair.twoPiece));
      }
      // Exact number of legal 4pc+2pc combinations for this pair.
      let dp=[[1,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
      for(const list of cand){
        const n4=list.filter(x=>x.set===pair.fourPiece).length,n2=list.length-n4;
        const next=[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
        for(let f=0;f<=4;f++)for(let t=0;t<=2;t++){
          const v=dp[f][t];if(!v)continue;
          if(f<4)next[f+1][t]+=v*n4;
          if(t<2)next[f][t+1]+=v*n2;
        }
        dp=next;
      }
      const ways=dp[4][2];
      if(!ways)continue;
      totalLegal+=ways;
      const sufFour=new Array(7).fill(0),sufTwo=new Array(7).fill(0),sufBest=new Array(7).fill(0);
      for(let i=5;i>=0;i--){
        sufFour[i]=sufFour[i+1]+(hasFour[i]?1:0);
        sufTwo[i]=sufTwo[i+1]+(hasTwo[i]?1:0);
        sufBest[i]=sufBest[i+1]+cand[i][0].w;
      }
      const setBonuses=getSetBonuses([
        ...Array(4).fill({set:pair.fourPiece}),...Array(2).fill({set:pair.twoPiece})
      ]);
      plans.push({pair,cand,sufFour,sufTwo,sufBest,ub:sufBest[0],setBonuses,fill:createPanelFiller(character,base,weapon,setBonuses)});
    }
    // Most promising pairs first, so the Top-N cutoff tightens early.
    plans.sort((a,b)=>b.ub-a.ub);

    const hasConstraints=Object.values(constraints||{}).some(rule=>rule&&rule.enabled!==false);
    const view={};
    const K=TOTAL_KEYS.length;
    const stack=Array.from({length:7},()=>new Float64Array(K));
    const ptr=new Int32Array(6),fc=new Int8Array(7),tc=new Int8Array(7),acc=new Float64Array(7),sel=new Array(6);
    const top=[];
    let topFull=false,worstScore=-Infinity,evaluated=0,passed=0;
    let planIdx=0,plan=null,depth=0,finished=false;
    let cand,four,two,sufFour,sufTwo,sufBest;

    function startNextPlan(){
      if(planIdx<plans.length){
        const p=plans[planIdx++];
        if(topFull&&p.ub<worstScore-SCORE_EPS){planIdx=plans.length;} // plans are sorted by bound: the rest cannot qualify either
        else{
          plan=p;cand=p.cand;four=p.pair.fourPiece;two=p.pair.twoPiece;
          sufFour=p.sufFour;sufTwo=p.sufTwo;sufBest=p.sufBest;
          depth=0;ptr[0]=0;fc[0]=0;tc[0]=0;acc[0]=0;stack[0].fill(0);
          return true;
        }
      }
      finished=true;
      return false;
    }

    function leaf(score){
      evaluated++;
      if(hasConstraints){
        plan.fill(view,stack[6]);
        if(!passesConstraints(view,constraints))return;
      }
      passed++;
      const build=sel.map(w=>w.d);
      const scored=scoreBuild(build,weightMap);
      const stableId=build.map(d=>String(d.id)).sort().join("|");
      const light={score:scored.score,tie:scored.tie,stableId};
      if(topFull&&compareScoredBuilds(light,top[limit-1],weightOrder)>=0)return;
      const result=calculatePanel(character,base,weapon,build);
      if(!result.ok)return;
      const item={stableId,score:scored.score,tie:scored.tie,scoreBreakdown:scored.byStat,panel:result.panel,discs:build,setPair:{...plan.pair},discTotals:result.discTotals,setBonuses:result.setBonuses};
      let pos=top.length;
      while(pos>0&&compareScoredBuilds(item,top[pos-1],weightOrder)<0)pos--;
      top.splice(pos,0,item);
      if(top.length>limit)top.pop();
      topFull=top.length>=limit;
      worstScore=top[top.length-1].score;
    }

    function run(budget){
      let steps=0;
      for(;;){
        if(finished)return true;
        if(!plan&&!startNextPlan())return true;
        for(;;){
          if(steps++>=budget)return false;
          const list=cand[depth],i=ptr[depth];
          if(i>=list.length){
            depth--;
            if(depth<0){plan=null;break;}
            ptr[depth]++;
            continue;
          }
          const w=list[i],next=depth+1,rem=6-next;
          const nf=fc[depth]+(w.set===four?1:0),nt=tc[depth]+(w.set===two?1:0);
          if(nf>4||nt>2||nf+rem<4||nt+rem<2||nf+sufFour[next]<4||nt+sufTwo[next]<2){ptr[depth]++;continue;}
          const nacc=acc[depth]+w.w;
          if(topFull&&nacc+sufBest[next]<worstScore-SCORE_EPS){ptr[depth]=list.length;continue;} // later discs score no higher
          sel[depth]=w;
          const src=stack[depth],dst=stack[next],vec=w.vec;
          for(let k=0;k<K;k++)dst[k]=src[k]+vec[k];
          if(next===6){leaf(nacc);ptr[depth]++;continue;}
          fc[next]=nf;tc[next]=nt;acc[next]=nacc;ptr[next]=0;depth=next;
        }
      }
    }

    const progress=()=>({pair:planIdx,pairCount:plans.length,examined:evaluated,evaluated,passed});
    function result(){
      const results=[],seen=new Set();
      for(const item of top){if(seen.has(item.stableId))continue;seen.add(item.stableId);results.push(item);if(results.length>=limit)break;}
      return {ok:true,results,examined:totalLegal,evaluated,passed,pruned:Math.max(0,totalLegal-evaluated),pairCount:pairs.length,candidateStats,invalidDiscCount,reason:results.length?"":"沒有符合套裝組合與硬性條件的配裝"};
    }
    return {search:{run,progress,result,candidateStats,pairCount:pairs.length,totalLegal}};
  }

  function optimize(input) {
    const created=createSearch(input);
    if(created.error)return created.error;
    created.search.run(Infinity);
    return created.search.result();
  }

  // Cooperative version for the main thread: runs the same search in short time
  // slices and yields between them. (A Web Worker would not need this.)
  async function optimizeAsync(input, options={}) {
    const onProgress=typeof options.onProgress==="function"?options.onProgress:()=>{};
    const shouldCancel=typeof options.shouldCancel==="function"?options.shouldCancel:()=>false;
    const sliceMs=Math.max(1,Number(options.sliceMs)||12);
    const now=()=>(typeof performance!=="undefined"&&performance.now?performance.now():Date.now());
    const created=createSearch(input);
    if(created.error)return created.error;
    const search=created.search;
    let budget=Math.max(50,Number(options.yieldEvery)||2000);
    for(;;){
      if(shouldCancel())return {ok:false,cancelled:true,reason:"搜尋已取消",results:[],pairCount:search.pairCount,candidateStats:search.candidateStats,...(({examined,passed})=>({examined,passed}))(search.progress())};
      onProgress(search.progress());
      const startedAt=now();
      const done=search.run(budget);
      const elapsed=now()-startedAt;
      if(done)break;
      // Keep each slice near sliceMs so the UI stays responsive without a timer per node.
      if(elapsed<sliceMs/2)budget*=2;else if(elapsed>sliceMs*2)budget=Math.max(50,Math.floor(budget/2));
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    onProgress(search.progress());
    return search.result();
  }

  function calculateFlatSubstatWeights(base, weapon, weights) {
    const pairs = [
      { flat: "atk_flat", percent: "atk_pct", stat: "atk", roll: 19, rate: 0.03 },
      { flat: "hp_flat", percent: "hp_pct", stat: "hp", roll: 112, rate: 0.03 },
      { flat: "def_flat", percent: "def_pct", stat: "def", roll: 15, rate: 0.048 }
    ];
    const result = { ...(weights || {}) };
    for (const pair of pairs) {
      const characterBase = Number(base?.[pair.stat]);
      const weaponBase = weapon?.baseStat === pair.stat ? Number(weapon?.baseValue) : 0;
      const totalBase = characterBase + (Number.isFinite(weaponBase) ? weaponBase : 0);
      const denominator = totalBase * pair.rate;
      const ratio = denominator > 0 && Number.isFinite(denominator)
        ? Math.floor((pair.roll / denominator) * 100) / 100
        : 0;
      // Normalize binary floating-point artifacts without limiting the
      // meaningful precision of user-entered weights.
      result[pair.flat] = Number((ratio * (Number(weights?.[pair.percent]) || 0)).toFixed(10));
    }
    return result;
  }

  root.ZZZOptimizer = Object.freeze({
    SET_EFFECTS, MAIN_STATS, SUBSTAT_VALUES, STAT_ALIASES, canonicalStatId, validateBuild, countSets, getSetBonuses, formatSetBonuses,
    getDiscTotals, calculatePanel, buildSetPairs, scoreBuild, compareScoredBuilds, passesConstraints, optimize, optimizeAsync, calculateFlatSubstatWeights,
    getEffectiveSubstatIds, buildCandidatePools, isValidDisc,
    roundHalfUp, roundPanelStat, ceilPanelStat, floorPanelStat
  });
})(window);
