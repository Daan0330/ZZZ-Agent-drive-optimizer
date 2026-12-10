/* Optimizer core v1.0
 * All inputs are plain data. No UI dependencies, so this module can be unit-tested.
 */
(function (root) {
  "use strict";

  const SET_EFFECTS = Object.freeze({
    "靈魂搖滾": { def_pct: 16 },
    "激素龐克": { atk_pct: 10 },
    "自由藍調": { ap_flat: 30 },
    "啄木鳥電音": { cr_pct: 8 },
    "混沌爵士": { ap_flat: 30 },
    "靜聽嘉音": { atk_pct: 10 },
    "折枝劍歌": { cd_pct: 16 },
    "雲巋如我": { hp_pct: 10 },
    "雪兔夢遊仙境": { hp_pct: 10 },
    "讖羽之誓": { ap_flat: 30 },
    "棘刺玫瑰": { def_pct: 16 },
    "星之碑": { def_pct: 16 }
  });

  const MAIN_STATS = Object.freeze({
    1: { hp_flat:{key:"hp_flat",value:2200} },
    2: { atk_flat:{key:"atk_flat",value:316} },
    3: { def_flat:{key:"def_flat",value:184} },
    4: { hp_pct:{key:"hp_pct",value:30}, atk_pct:{key:"atk_pct",value:30}, def_pct:{key:"def_pct",value:48}, cr_pct:{key:"cr_pct",value:24}, cd_pct:{key:"cd_pct",value:48}, ap_flat:{key:"ap_flat",value:92} },
    5: { hp_pct:{key:"hp_pct",value:30}, atk_pct:{key:"atk_pct",value:30}, def_pct:{key:"def_pct",value:48} },
    6: { hp_pct:{key:"hp_pct",value:30}, atk_pct:{key:"atk_pct",value:30}, def_pct:{key:"def_pct",value:48}, ap_flat:{key:"ap_flat",value:0} }
  });

  const SUBSTAT_VALUES = Object.freeze({
    hp_flat: 112, atk_flat: 19, def_flat: 15,
    hp_pct: 3, atk_pct: 3, def_pct: 4.8,
    cr_pct: 2.4, cd_pct: 4.8, ap_flat: 9, pen_flat: 9
  });

  const roundHalfUp = value => Math.floor(value + 0.5);

  function validateBuild(discs) {
    if (!Array.isArray(discs) || discs.length !== 6) return { ok: false, reason: "必須剛好有六件驅動盤" };
    const slots = new Set(discs.map(d => Number(d.slot)));
    if (slots.size !== 6 || [1,2,3,4,5,6].some(n => !slots.has(n))) return { ok: false, reason: "位置 1–6 必須各有一件驅動盤" };
    for (const disc of discs) {
      if (!Array.isArray(disc.subs) || disc.subs.length !== 4) return { ok: false, reason: "每件驅動盤必須有四個副屬性" };
      const ids = disc.subs.map(s => s.id);
      if (new Set(ids).size !== 4) return { ok: false, reason: "同一件驅動盤的副屬性不可重複" };
      if (ids.includes(disc.main)) return { ok: false, reason: "主屬性不可與副屬性相同" };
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
    const result = { hp_pct:0, atk_pct:0, def_pct:0, cr_pct:0, cd_pct:0, ap_flat:0 };
    for (const [name,count] of Object.entries(counts)) {
      if (count >= 2 && SET_EFFECTS[name]) {
        for (const [key,value] of Object.entries(SET_EFFECTS[name])) result[key] += value;
      }
    }
    return result;
  }

  function getDiscTotals(discs) {
    const t = { hp_flat:0, atk_flat:0, def_flat:0, hp_pct:0, atk_pct:0, def_pct:0, cr_pct:0, cd_pct:0, ap_flat:0 };
    for (const d of discs) {
      const main = (MAIN_STATS[d.slot] || {})[d.main];
      if (main && Object.hasOwn(t, main.key)) t[main.key] += main.value;
      for (const sub of d.subs) {
        const value = SUBSTAT_VALUES[sub.id];
        if (value !== undefined && Object.hasOwn(t, sub.id)) t[sub.id] += value * (1 + Number(sub.count || 0));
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
    const panel = {
      hp: roundHalfUp(Number(base.hp) * (1 + pct("hp_pct")) + d.hp_flat),
      atk: roundHalfUp(Number(base.atk) * (1 + pct("atk_pct")) + d.atk_flat),
      def: roundHalfUp(Number(base.def) * (1 + pct("def_pct")) + d.def_flat),
      ap: roundHalfUp(Number(base.ap) + Number(weapon.ap_flat||0) + d.ap_flat + s.ap_flat),
      cr: Number(base.cr) + Number(weapon.cr_pct||0) + d.cr_pct + s.cr_pct,
      cd: Number(base.cd) + Number(weapon.cd_pct||0) + d.cd_pct + s.cd_pct
    };
    panel.cr = roundHalfUp(panel.cr + (character === "wan" ? panel.cd * 0.35 : 0));
    panel.cd = roundHalfUp(panel.cd);
    return { ok:true, panel, discTotals:d, setBonuses:s };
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
    const tie = {};
    for (const disc of discs) for (const sub of disc.subs) {
      const weight = Number(weights[sub.id] || 0);
      const units = 1 + Number(sub.count || 0);
      score += units * weight;
      tie[sub.id] = (tie[sub.id] || 0) + Number(sub.count || 0);
    }
    return { score, tie };
  }

  function compareScoredBuilds(a,b,weightOrder) {
    if (a.score !== b.score) return b.score - a.score;
    for (const id of weightOrder) {
      const diff = (b.tie[id]||0) - (a.tie[id]||0);
      if (diff) return diff;
    }
    return String(a.stableId).localeCompare(String(b.stableId));
  }

  root.ZZZOptimizer = Object.freeze({
    SET_EFFECTS, MAIN_STATS, SUBSTAT_VALUES, validateBuild, countSets, getSetBonuses,
    getDiscTotals, calculatePanel, buildSetPairs, scoreBuild, compareScoredBuilds,
    roundHalfUp
  });
})(window);
