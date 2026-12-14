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
    const result = { hp_pct:0, atk_pct:0, def_pct:0, cr_pct:0, cd_pct:0, ap_flat:0 };
    for (const [name,count] of Object.entries(counts)) {
      if (count >= 2 && SET_EFFECTS[name]) {
        for (const [key,value] of Object.entries(SET_EFFECTS[name])) result[key] += value;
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
    return Object.entries(bonuses || {}).filter(([, value]) => Number(value) !== 0).map(([key, value]) => {
      const label = SET_BONUS_LABELS[key] || key;
      const unit = key === "ap_flat" ? "點" : "%";
      return label + " +" + value + unit;
    }).join(separator);
  }

  function getDiscTotals(discs) {
    const t = { hp_flat:0, atk_flat:0, def_flat:0, hp_pct:0, atk_pct:0, def_pct:0, cr_pct:0, cd_pct:0, ap_flat:0, pen_ratio:0, dmg_phys:0, dmg_fire:0, dmg_ice:0, dmg_elec:0, dmg_ether:0, dmg_wind:0, am_pct:0, er_pct:0, impact_pct:0 };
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
      pen_ratio: d.pen_ratio,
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

  function compareScoredBuilds(a,b,weightOrder) {
    if (a.score !== b.score) return b.score - a.score;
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

  // Build the set of substats that can contribute to this character's current
  // optimization goals. A minimum panel constraint makes its contributing
  // substats relevant even when they have no ranking weight.
  function getEffectiveSubstatIds(character, enabledStats, weights, constraints) {
    const effective = new Set();
    for (const id of enabledStats || []) {
      const canonical = canonicalStatId(id);
      const weight = Number(weights?.[id] ?? weights?.[canonical] ?? 0);
      if (weight > 0) effective.add(canonical);
    }
    const constraintSubstats = {
      hp: ["hp_pct", "hp_flat"], atk: ["atk_pct", "atk_flat"],
      def: ["def_pct", "def_flat"], cr: ["cr_pct"], cd: ["cd_pct"], ap: ["ap_flat"]
    };
    for (const [stat, rule] of Object.entries(constraints || {})) {
      if (!rule || rule.enabled === false || rule.min === "" || rule.min == null || !Number.isFinite(Number(rule.min))) continue;
      for (const id of constraintSubstats[stat] || []) effective.add(id);
    }
    // Wan's character-specific conversion: whenever CR is an optimization goal,
    // CD is also effective because it contributes to the calculated CR panel.
    if (character === "wan" && effective.has("cr_pct")) effective.add("cd_pct");
    return effective;
  }

  function buildCandidatePools(pool, mainStatFilters, effectiveSubstats) {
    const bySlot = {}, candidateStats = {};
    for (let slot = 1; slot <= 6; slot++) {
      const available = pool.filter(d => Number(d.slot) === slot && (!mainStatFilters[slot] || d.main === mainStatFilters[slot]));
      const candidates = slot <= 3
        ? available.filter(d => Array.isArray(d.subs) && d.subs.some(sub => effectiveSubstats.has(canonicalStatId(sub.id))))
        : available;
      bySlot[slot] = candidates;
      candidateStats[slot] = { before: available.length, after: candidates.length, excluded: available.length - candidates.length, filtered: slot <= 3 };
    }
    return { bySlot, candidateStats };
  }

  function optimize(input) {
    const {discs,character,base,weapon,fourPieceSets,twoPieceSets,weights={},enabledStats=Object.keys(weights),constraints={},mainStatFilters={},excludedDiscIds=[],topN=10}=input||{};
    if (!Array.isArray(discs)||!base||!weapon) return {ok:false,reason:"缺少必要輸入資料",results:[]};
    const pairs=buildSetPairs(fourPieceSets||[],twoPieceSets||[]);
    if (!pairs.length) return {ok:false,reason:"請選擇不同的四件套與兩件套",results:[]};
    const excluded=new Set(excludedDiscIds),pool=discs.filter(d=>!excluded.has(d.id));
    const effectiveSubstats=getEffectiveSubstatIds(character,enabledStats,weights,constraints);
    const {bySlot,candidateStats}=buildCandidatePools(pool,mainStatFilters,effectiveSubstats);
    if([1,2,3,4,5,6].some(slot=>!bySlot[slot].length)) return {ok:false,reason:"篩選後可用庫存缺少至少一個位置的驅動盤",results:[],candidateStats};
    const weightMap={}; for(const id of enabledStats) weightMap[canonicalStatId(id)]=Number(weights[id]??weights[canonicalStatId(id)]??0);
    const weightOrder=[...new Set(enabledStats.map(canonicalStatId))].sort((a,b)=>{const wa=weightMap[a]??weightMap[Object.keys(STAT_ALIASES).find(k=>STAT_ALIASES[k]===a)]??0;const wb=weightMap[b]??weightMap[Object.keys(STAT_ALIASES).find(k=>STAT_ALIASES[k]===b)]??0;return wb-wa||a.localeCompare(b)});
    const limit=Math.max(1,Number(topN)||10),global=[]; let examined=0,passed=0;
    for(const pair of pairs){
      // Build slot-local candidates once per set pair. This avoids scanning every
      // inventory item at every DFS level when the inventory contains many sets.
      const candidates={},hasFour={},hasTwo={},suffixFour={},suffixTwo={};
      let possibleFourSlots=0,possibleTwoSlots=0,possibleAnySlots=0;
      for(let slot=1;slot<=6;slot++){
        candidates[slot]=bySlot[slot].filter(d=>d.set===pair.fourPiece||d.set===pair.twoPiece);
        hasFour[slot]=candidates[slot].some(d=>d.set===pair.fourPiece);
        hasTwo[slot]=candidates[slot].some(d=>d.set===pair.twoPiece);
        if(hasFour[slot])possibleFourSlots++;
        if(hasTwo[slot])possibleTwoSlots++;
        if(hasFour[slot]||hasTwo[slot])possibleAnySlots++;
      }
      // Precompute suffix feasibility once; DFS no longer rescans candidate
      // arrays at every node just to count which future slots can hold a set.
      suffixFour[7]=0;suffixTwo[7]=0;
      for(let slot=6;slot>=1;slot--){
        suffixFour[slot]=suffixFour[slot+1]+(hasFour[slot]?1:0);
        suffixTwo[slot]=suffixTwo[slot+1]+(hasTwo[slot]?1:0);
      }
      // A valid build needs four distinct slots available to the 4pc set
      // and two distinct slots available to the 2pc set.
      if(possibleFourSlots<4||possibleTwoSlots<2||possibleAnySlots<6)continue;
      const pairTop=[],selected=[];
      const visit=(slot,fourCount,twoCount)=>{
        const remaining=7-slot;
        if(fourCount>4||twoCount>2||fourCount+remaining<4||twoCount+remaining<2)return;
        if(slot<=6&&(fourCount+suffixFour[slot]<4||twoCount+suffixTwo[slot]<2))return;
        if(slot===7){
          if(fourCount!==4||twoCount!==2)return;
          examined++;
          if(!validateBuild(selected).ok)return;
          const result=calculatePanel(character,base,weapon,selected);
          if(!result.ok||!passesConstraints({...result.panel,...result.discExtras},constraints))return;
          passed++;
          const scored=scoreBuild(selected,weightMap);
          const item={stableId:selected.map(d=>String(d.id)).sort().join("|"),score:scored.score,tie:scored.tie,scoreBreakdown:scored.byStat,panel:result.panel,discs:selected.slice(),setPair:{...pair},discTotals:result.discTotals,setBonuses:result.setBonuses};
          pairTop.push(item);pairTop.sort((a,b)=>compareScoredBuilds(a,b,weightOrder));if(pairTop.length>limit)pairTop.pop();
          return;
        }
        for(const d of candidates[slot]){
          const f=fourCount+(d.set===pair.fourPiece?1:0),t=twoCount+(d.set===pair.twoPiece?1:0);
          if(f>4||t>2)continue;
          selected.push(d);visit(slot+1,f,t);selected.pop();
        }
      };
      visit(1,0,0);global.push(...pairTop);
    }
    global.sort((a,b)=>compareScoredBuilds(a,b,weightOrder));
    const results=[],seen=new Set();
    for(const item of global){if(seen.has(item.stableId))continue;seen.add(item.stableId);results.push(item);if(results.length>=limit)break;}
    return {ok:true,results,examined,passed,pairCount:pairs.length,candidateStats,reason:results.length?"":"沒有符合套裝組合與硬性條件的配裝"};
  }

  async function optimizeAsync(input, options={}) {
    const onProgress=typeof options.onProgress==="function"?options.onProgress:()=>{};
    const shouldCancel=typeof options.shouldCancel==="function"?options.shouldCancel:()=>false;
    const yieldEvery=Math.max(50,Number(options.yieldEvery)||500);
    let visited=0, currentPair=0, cancelled=false;
    const {discs,character,base,weapon,fourPieceSets,twoPieceSets,weights={},enabledStats=Object.keys(weights),constraints={},mainStatFilters={},excludedDiscIds=[],topN=10}=input||{};
    if (!Array.isArray(discs)||!base||!weapon) return {ok:false,reason:"缺少必要輸入資料",results:[]};
    const pairs=buildSetPairs(fourPieceSets||[],twoPieceSets||[]);
    if (!pairs.length) return {ok:false,reason:"請選擇不同的四件套與兩件套",results:[]};
    const excluded=new Set(excludedDiscIds),pool=discs.filter(d=>!excluded.has(d.id));
    const effectiveSubstats=getEffectiveSubstatIds(character,enabledStats,weights,constraints);
    const {bySlot,candidateStats}=buildCandidatePools(pool,mainStatFilters,effectiveSubstats);
    if([1,2,3,4,5,6].some(slot=>!bySlot[slot].length)) return {ok:false,reason:"篩選後可用庫存缺少至少一個位置的驅動盤",results:[],candidateStats};
    const weightMap={}; for(const id of enabledStats) weightMap[canonicalStatId(id)]=Number(weights[id]??weights[canonicalStatId(id)]??0);
    const weightOrder=[...new Set(enabledStats.map(canonicalStatId))].sort((a,b)=>{const wa=weightMap[a]??weightMap[Object.keys(STAT_ALIASES).find(k=>STAT_ALIASES[k]===a)]??0;const wb=weightMap[b]??weightMap[Object.keys(STAT_ALIASES).find(k=>STAT_ALIASES[k]===b)]??0;return wb-wa||a.localeCompare(b)});
    const limit=Math.max(1,Number(topN)||10),global=[]; let examined=0,passed=0;
    for(const pair of pairs){
      if(shouldCancel()){cancelled=true;break;}
      currentPair++;
      onProgress({pair:currentPair,pairCount:pairs.length,examined,passed});
      // Build slot-local candidates once per set pair. This avoids scanning every
      // inventory item at every DFS level when the inventory contains many sets.
      const candidates={},hasFour={},hasTwo={},suffixFour={},suffixTwo={};
      let possibleFourSlots=0,possibleTwoSlots=0,possibleAnySlots=0;
      for(let slot=1;slot<=6;slot++){
        candidates[slot]=bySlot[slot].filter(d=>d.set===pair.fourPiece||d.set===pair.twoPiece);
        hasFour[slot]=candidates[slot].some(d=>d.set===pair.fourPiece);
        hasTwo[slot]=candidates[slot].some(d=>d.set===pair.twoPiece);
        if(hasFour[slot])possibleFourSlots++;
        if(hasTwo[slot])possibleTwoSlots++;
        if(hasFour[slot]||hasTwo[slot])possibleAnySlots++;
      }
      // Precompute suffix feasibility once; DFS no longer rescans candidate
      // arrays at every node just to count which future slots can hold a set.
      suffixFour[7]=0;suffixTwo[7]=0;
      for(let slot=6;slot>=1;slot--){
        suffixFour[slot]=suffixFour[slot+1]+(hasFour[slot]?1:0);
        suffixTwo[slot]=suffixTwo[slot+1]+(hasTwo[slot]?1:0);
      }
      // A valid build needs four distinct slots available to the 4pc set
      // and two distinct slots available to the 2pc set.
      if(possibleFourSlots<4||possibleTwoSlots<2||possibleAnySlots<6)continue;
      const pairTop=[],selected=[];
      const visit=async (slot,fourCount,twoCount)=>{
        visited++;
        if(visited%yieldEvery===0){
          if(shouldCancel()){cancelled=true;return;}
          onProgress({pair:currentPair,pairCount:pairs.length,examined,passed});
          await new Promise(resolve=>setTimeout(resolve,0));
          if(shouldCancel()){cancelled=true;return;}
        }
        const remaining=7-slot;
        if(fourCount>4||twoCount>2||fourCount+remaining<4||twoCount+remaining<2)return;
        if(slot<=6&&(fourCount+suffixFour[slot]<4||twoCount+suffixTwo[slot]<2))return;
        if(slot===7){
          if(fourCount!==4||twoCount!==2)return;
          examined++;
          if(!validateBuild(selected).ok)return;
          const result=calculatePanel(character,base,weapon,selected);
          if(!result.ok||!passesConstraints({...result.panel,...result.discExtras},constraints))return;
          passed++;
          const scored=scoreBuild(selected,weightMap);
          const item={stableId:selected.map(d=>String(d.id)).sort().join("|"),score:scored.score,tie:scored.tie,scoreBreakdown:scored.byStat,panel:result.panel,discs:selected.slice(),setPair:{...pair},discTotals:result.discTotals,setBonuses:result.setBonuses};
          pairTop.push(item);pairTop.sort((a,b)=>compareScoredBuilds(a,b,weightOrder));if(pairTop.length>limit)pairTop.pop();
          return;
        }
        for(const d of candidates[slot]){
          const f=fourCount+(d.set===pair.fourPiece?1:0),t=twoCount+(d.set===pair.twoPiece?1:0);
          if(f>4||t>2)continue;
          selected.push(d);await visit(slot+1,f,t);selected.pop();
          if(cancelled)return;
        }
      };
      await visit(1,0,0);global.push(...pairTop);
      onProgress({pair:currentPair,pairCount:pairs.length,examined,passed});
      if(cancelled)break;
    }
    if(cancelled)return {ok:false,cancelled:true,reason:"搜尋已取消",results:[],examined,passed,pairCount:pairs.length,candidateStats};
    global.sort((a,b)=>compareScoredBuilds(a,b,weightOrder));
    const results=[],seen=new Set();
    for(const item of global){if(seen.has(item.stableId))continue;seen.add(item.stableId);results.push(item);if(results.length>=limit)break;}
    return {ok:true,results,examined,passed,pairCount:pairs.length,candidateStats,reason:results.length?"":"沒有符合套裝組合與硬性條件的配裝"};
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
    roundHalfUp, roundPanelStat, ceilPanelStat, floorPanelStat
  });
})(window);
