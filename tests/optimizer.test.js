const assert = require("node:assert/strict");
global.window = {};
require("../optimizer.js");
const O = window.ZZZOptimizer;

function disc(slot,set,main,subs) {
  return {slot,set,main,subs:[
    {id:"cr_pct",count:1},{id:"cd_pct",count:1},
    {id:"ap_flat",count:1},{id:"pen_flat",count:1}
  ],...(subs||{})};
}
const build = [
  disc(1,"星之碑","hp_flat"),
  disc(2,"星之碑","atk_flat"),
  disc(3,"星之碑","def_flat"),
  disc(4,"星之碑","hp_pct"),
  disc(5,"棘刺玫瑰","atk_pct"),
  disc(6,"棘刺玫瑰","def_pct")
];

assert.equal(O.validateBuild(build).ok,true);
assert.equal(O.getSetBonuses(build).def_pct,32,"two 2pc DEF effects should stack");
const apSetBuild = [
  {slot:1,set:"讖羽之誓"},{slot:2,set:"讖羽之誓"},{slot:3,set:"讖羽之誓"},{slot:4,set:"讖羽之誓"},
  {slot:5,set:"自由藍調"},{slot:6,set:"自由藍調"}
];
const apSetBonuses=O.getSetBonuses(apSetBuild);
assert.equal(apSetBonuses.ap_flat,60,"讖羽之誓 and 自由藍調 should grant +30 AP each");
assert.equal(O.formatSetBonuses(apSetBonuses),"異常精通 +60點","flat anomaly proficiency must display points, not percent");
assert.deepEqual(O.SET_EFFECTS["原始龐克"],{shield_pct:15},"Proto Punk 2pc shield effect should be represented");
assert.ok(Object.values(O.SET_EFFECTS).every(effect=>Object.keys(effect).length>0),"every selectable 2pc set should have an explicit effect");
const everyEffectKey=[...new Set(Object.values(O.SET_EFFECTS).flatMap(effect=>Object.keys(effect)))];
const everyEffectSummary=O.formatSetBonuses(Object.fromEntries(everyEffectKey.map(key=>[key,1])));
for(const key of everyEffectKey)assert.ok(!everyEffectSummary.includes(key),"set effect key "+key+" should have a readable label");
assert.ok(everyEffectSummary.includes("異常精通 +1點"),"Anomaly Proficiency must use points");

assert.deepEqual(O.SET_EFFECTS["如影相隨"],{dmg_aftershock_dash:15},"Shadow Harmony 2pc damage effect should be represented");
assert.deepEqual(O.SET_EFFECTS["山大王"],{daze_pct:6},"King of the Summit 2pc Daze effect should be represented");
assert.deepEqual(O.SET_EFFECTS["拂曉生花"],{dmg_basic:15},"Dawn's Bloom 2pc Basic Attack DMG effect should be represented");
assert.equal(O.formatSetBonuses({def_pct:16,cr_pct:8,er_pct:20,pen_ratio:8,am_pct:8,shield_pct:15,dmg_basic:15}),"防禦力 +16%、暴擊率 +8%、能量自動回復 +20%、穿透率 +8%、異常掌控 +8%、護盾量 +15%、普通攻擊傷害 +15%","all displayed percentage effects should use readable labels and percent units");
const autoFlatWeights = O.calculateFlatSubstatWeights(
  {hp:5736,atk:626,def:441},
  {baseStat:"def",baseValue:446},
  {hp_pct:2,atk_pct:3,def_pct:1}
);
assert.equal(autoFlatWeights.def_flat,0.35,"flat DEF weight should use (character base + weapon flat base) and floor ratio to 2 decimals");
assert.ok(Math.abs(autoFlatWeights.atk_flat-3.03)<1e-10,"flat ATK weight should use 3% big substat value and the matching weapon base only");
assert.ok(Math.abs(autoFlatWeights.hp_flat-1.3)<1e-10,"flat HP weight should use 3% big substat value");
const changedBigWeight = O.calculateFlatSubstatWeights(
  {hp:5736,atk:626,def:441},
  {baseStat:"def",baseValue:446},
  {hp_pct:2,atk_pct:3,def_pct:2}
);
assert.equal(changedBigWeight.def_flat,0.70,"flat weight should scale immediately with big-stat weight");

assert.equal(O.calculateFlatSubstatWeights(
  {hp:8373,atk:872,def:441},
  {baseStat:"atk",baseValue:743},
  {hp_pct:0.8,atk_pct:1,def_pct:1}
).hp_flat,0.352,"Yixuan HP flat weight should be exactly 0.352, without floating-point display artifacts");

// Verify all configured character bases and weapon-base matching rules.
const characterWeightCases = [
  {name:"Wan",base:{hp:5736,atk:626,def:441},weapon:{baseStat:"def",baseValue:446},expected:{hp_flat:0.65,atk_flat:1.01,def_flat:0.35}},
  {name:"Dan",base:{hp:7482,atk:823,def:600},weapon:{baseStat:"atk",baseValue:743},expected:{hp_flat:0.49,atk_flat:0.40,def_flat:0.52}},
  {name:"Miyabi",base:{hp:7673,atk:880,def:606},weapon:{baseStat:"atk",baseValue:743},expected:{hp_flat:0.48,atk_flat:0.39,def_flat:0.51}},
  {name:"Shunguang",base:{hp:7673,atk:938,def:606},weapon:{baseStat:"atk",baseValue:743},expected:{hp_flat:0.48,atk_flat:0.37,def_flat:0.51}},
  {name:"Yixuan",base:{hp:8373,atk:872,def:441},weapon:{baseStat:"atk",baseValue:743},expected:{hp_flat:0.44,atk_flat:0.39,def_flat:0.70}}
];
for (const characterCase of characterWeightCases) {
  const actual = O.calculateFlatSubstatWeights(characterCase.base,characterCase.weapon,{hp_pct:1,atk_pct:1,def_pct:1});
  for (const [stat,expected] of Object.entries(characterCase.expected)) {
    assert.equal(actual[stat],expected,characterCase.name+" "+stat+" conversion should match the character and matching weapon base");
  }
}

assert.equal(O.roundHalfUp(2733.49),2733);
assert.equal(O.roundHalfUp(2733.50),2734);
assert.equal(O.ceilPanelStat(2703.01),2704,"HP must always round fractional values up");
assert.equal(O.ceilPanelStat(2703.00),2703,"integer HP must remain unchanged");
assert.equal(O.floorPanelStat(2703.99),2703,"ATK and DEF must always discard fractional values");
assert.equal(O.floorPanelStat(2703.00),2703,"integer ATK and DEF must remain unchanged");
const mainStatProbe=O.getDiscTotals([
  {slot:4,main:"ap",subs:[]},
  {slot:5,main:"pen_ratio",subs:[]},
  {slot:6,main:"am",subs:[]}
]);
assert.equal(mainStatProbe.ap_flat,92,"slot 4 anomaly proficiency main stat should be +92 flat");
assert.equal(O.getDiscTotals([{slot:5,main:"dmg_fire",subs:[]},{slot:6,main:"er",subs:[]}]).dmg_fire,30);
assert.equal(O.getDiscTotals([{slot:5,main:"dmg_fire",subs:[]},{slot:6,main:"er",subs:[]}]).er_pct,60);
assert.equal(mainStatProbe.pen_ratio,24,"slot 5 penetration ratio main stat should be +24%");
assert.equal(mainStatProbe.am_pct,30,"slot 6 anomaly mastery main stat should be +30%");

assert.equal(O.buildSetPairs(["星之碑"],["啄木鳥電音","棘刺玫瑰"]).length,2);

const invalid = build.slice(1);
assert.equal(O.validateBuild(invalid).ok,false,"five pieces must fail");
const duplicate = build.map(d=>({...d,subs:d.subs.map(s=>({...s}))}));
duplicate[0].subs[1].id = duplicate[0].subs[0].id;
assert.equal(O.validateBuild(duplicate).ok,false,"duplicate substats must fail");


const panelBuild = [
  {slot:1,set:"星之碑",main:"hp_flat",subs:[{id:"def_pct",count:2},{id:"def_flat",count:0},{id:"cr_pct",count:1},{id:"cd_pct",count:1}]},
  {slot:2,set:"星之碑",main:"atk_flat",subs:[{id:"def_pct",count:2},{id:"def_flat",count:0},{id:"cr_pct",count:1},{id:"cd_pct",count:1}]},
  {slot:3,set:"星之碑",main:"def_flat",subs:[{id:"def_pct",count:2},{id:"cr_pct",count:1},{id:"cd_pct",count:1},{id:"ap_flat",count:0}]},
  {slot:4,set:"星之碑",main:"hp_pct",subs:[{id:"def_pct",count:2},{id:"cr_pct",count:1},{id:"cd_pct",count:1},{id:"ap_flat",count:0}]},
  {slot:5,set:"啄木鳥電音",main:"atk_pct",subs:[{id:"def_pct",count:2},{id:"cr_pct",count:1},{id:"cd_pct",count:1},{id:"ap_flat",count:0}]},
  {slot:6,set:"啄木鳥電音",main:"def_pct",subs:[{id:"cr_pct",count:1},{id:"cd_pct",count:1},{id:"ap_flat",count:1},{id:"pen_flat",count:1}]}
];
const panelResult = O.calculatePanel("dan",
  {hp:10000,atk:1000,def:887,ap:100,cr:5,cd:50},
  {hp_pct:0,atk_pct:0,def_pct:48,ap_flat:0,cr_pct:0,cd_pct:0},
  panelBuild
);
assert.equal(panelResult.ok,true);
assert.equal(panelResult.panel.def,2733,"DEF must always round down");
assert.equal(panelResult.panel.atk,Math.floor(1000*(1+(O.getDiscTotals(build).atk_pct+O.getSetBonuses(build).atk_pct)/100)+O.getDiscTotals(build).atk_flat),"ATK must always round down");
assert.equal(panelResult.panel.hp,Math.ceil(10000*(1+(O.getDiscTotals(build).hp_pct+O.getSetBonuses(build).hp_pct)/100)+O.getDiscTotals(build).hp_flat),"HP must always round up");
assert.equal(panelResult.discTotals.def_pct,120,"48% slot 6 main plus 72% DEF substats");
assert.equal(panelResult.discTotals.def_flat,214,"slot 3 main DEF 184 plus two flat DEF substats 30");

const weaponBaseResult=O.calculatePanel("dan",
  {hp:7482,atk:823,def:600,ap:170,cr:5,cd:50},
  {baseStat:"def",baseValue:100,def_pct:0,ap_flat:0,cr_pct:0,cd_pct:0},
  build
);
assert.equal(weaponBaseResult.ok,true);
assert.equal(weaponBaseResult.panel.def,O.roundPanelStat((600+100)*(1+(O.getDiscTotals(build).def_pct+O.getSetBonuses(build).def_pct)/100)+O.getDiscTotals(build).def_flat),"weapon base DEF should be added to character base DEF before percent bonuses");
const weaponAttackBaseResult=O.calculatePanel("dan",
  {hp:7482,atk:823,def:600,ap:170,cr:5,cd:50},
  {baseStat:"atk",baseValue:743,atk_pct:36},
  build
);
assert.equal(weaponAttackBaseResult.panel.atk,O.roundPanelStat((823+743)*(1+(36+O.getDiscTotals(build).atk_pct+O.getSetBonuses(build).atk_pct)/100)+O.getDiscTotals(build).atk_flat),"weapon base ATK should combine with character base ATK and all percent bonuses");



const searchResult=O.optimize({
  discs:build.map((d,i)=>({...d,id:"piece-"+i})),
  character:"dan",
  base:{hp:10000,atk:1000,def:887,ap:100,cr:5,cd:50},
  weapon:{hp_pct:0,atk_pct:0,def_pct:0,ap_flat:0,cr_pct:0,cd_pct:0},
  fourPieceSets:["星之碑"],
  twoPieceSets:["棘刺玫瑰"],
  weights:{cr_pct:1,cd_pct:2,ap_flat:0,pen_flat:0},
  enabledStats:["cr_pct","cd_pct"],
  constraints:{def:{enabled:true,min:1000,max:3000}},
  topN:10
});
assert.equal(searchResult.ok,true);
assert.equal(searchResult.results.length,1,"one legal six-disc combination should be found");
assert.equal(searchResult.examined,1);
assert.equal(searchResult.passed,1);
assert.equal(searchResult.results[0].setPair.fourPiece,"星之碑");
assert.equal(O.passesConstraints({def:999},{def:{min:1000}}),false);
assert.equal(O.passesConstraints({def:1000},{def:{min:1000}}),true);
assert.equal(O.passesConstraints({am_pct:30},{am_pct:{enabled:true,min:25,max:35}}),true);
assert.equal(O.passesConstraints({am_pct:20},{am_pct:{enabled:true,min:25}}),false);
const extraConstraintBuild=build.map((d,i)=>({...d,main:i===5?"am":d.main}));
const extraConstraintInput={
  discs:extraConstraintBuild.map((d,i)=>({...d,id:"extra-constraint-"+i})),
  character:"dan",base:{hp:10000,atk:1000,def:800,ap:100,cr:5,cd:50},weapon:{},
  fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
  weights:{cr_pct:1},enabledStats:["cr_pct"],
  constraints:{am_pct:{enabled:true,min:31}}
};
assert.equal(O.optimize(extraConstraintInput).results.length,0,"optimizer should reject builds below drive-disc bonus constraint");
extraConstraintInput.constraints.am_pct.min=30;
assert.equal(O.optimize(extraConstraintInput).results.length,1,"optimizer should accept build meeting drive-disc bonus constraint");
const mainFilterInput={
  discs:build.map((d,i)=>({...d,id:"main-filter-"+i})),
  character:"dan",base:{hp:10000,atk:1000,def:800,ap:100,cr:5,cd:50},weapon:{},
  fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
  weights:{cr_pct:1},enabledStats:["cr_pct"],
  mainStatFilters:{4:"cd"}
};
assert.equal(O.optimize(mainFilterInput).results.length,0,"slot 4 main stat filter should reject a different main stat");
mainFilterInput.mainStatFilters[4]="hp_pct";
assert.equal(O.optimize(mainFilterInput).results.length,1,"slot 4 main stat filter should retain matching builds");
const breakdownCheck=O.optimize({...mainFilterInput,weights:{cr:2,cd:1,ap:1,pen:1},enabledStats:["cr","cd","ap","pen"]}).results[0];
assert.ok(breakdownCheck.scoreBreakdown.cr_pct,"optimizer results should expose per-stat score breakdown");
assert.equal(breakdownCheck.scoreBreakdown.cr_pct.weight,2,"score breakdown should preserve the configured stat weight");
const excludedResult=O.optimize({
  discs:build.map((d,i)=>({...d,id:"piece-"+i})),
  character:"dan",base:{hp:1,atk:1,def:1,ap:1,cr:1,cd:1},
  weapon:{},fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
  excludedDiscIds:["piece-0"]
});
assert.equal(excludedResult.ok,false,"excluding a required slot should stop the search");


const uiAliasBuild=build.map((d,i)=>({...d,id:"ui-"+i,subs:[
  {id:"cr",count:1},{id:"cd",count:1},{id:"ap",count:1},{id:"pen",count:1}
]}));
assert.equal(O.validateBuild(uiAliasBuild).ok,true,"UI stat aliases should validate");
assert.equal(O.getDiscTotals(uiAliasBuild).cr_pct,28.8,"UI CR aliases should contribute to panel totals");
const aliasMainConflict={...uiAliasBuild[3],main:"cr",subs:[{id:"cr",count:1},{id:"cd",count:1},{id:"ap",count:1},{id:"pen",count:1}]};
assert.equal(O.validateBuild([...uiAliasBuild.slice(0,3),aliasMainConflict,...uiAliasBuild.slice(4)]).ok,false,"main/substat alias duplicates must be rejected");
// Candidate pre-filtering: slots 1-3 require an effective substat;
// slots 4-6 are deliberately left untouched.
function candidateDisc(slot, id, subIds, set) {
  const main=slot===1?"hp_flat":slot===2?"atk_flat":slot===3?"def_flat":slot===4?"hp_pct":slot===5?"atk_pct":"def_pct";
  // Discs are validated once up front, so fixtures must be legal: four distinct
  // substats (never equal to the main stat) with 4-5 total rolls. pen_flat is a
  // neutral filler that no constraint or weight in these tests treats as effective.
  return {id,slot,set,main,subs:subIds.map(stat=>({id:stat===main?"pen_flat":stat,count:1}))};
}
const filterInventory=[];
for(let slot=1;slot<=6;slot++){
  const set=slot<=4?"星之碑":"棘刺玫瑰";
  if(slot<=3){
    filterInventory.push(candidateDisc(slot,"effective-"+slot,["atk_pct","hp_flat","def_flat","ap_flat"],set));
    filterInventory.push(candidateDisc(slot,"irrelevant-"+slot,["cd_pct","hp_flat","def_flat","ap_flat"],set));
  }else{
    filterInventory.push(candidateDisc(slot,"unfiltered-a-"+slot,["cd_pct","hp_flat","def_flat","ap_flat"],set));
    filterInventory.push(candidateDisc(slot,"unfiltered-b-"+slot,["cd_pct","hp_flat","def_flat","ap_flat"],set));
  }
}
const generalFilter=O.optimize({
  discs:filterInventory,character:"dan",
  base:{hp:10000,atk:1000,def:800,ap:100,cr:100,cd:50},weapon:{},
  fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
  weights:{cr_pct:1},enabledStats:["cr_pct"],
  constraints:{atk:{enabled:true,min:1000}}
});
assert.equal(generalFilter.candidateStats[1].before,2);
assert.equal(generalFilter.candidateStats[1].after,1,"slot 1 should keep a disc with attack% because ATK has a hard minimum");
assert.equal(generalFilter.candidateStats[2].after,1);
assert.equal(generalFilter.candidateStats[3].after,1);
assert.equal(generalFilter.candidateStats[4].after,2,"slot 4 must not be filtered");
assert.equal(generalFilter.candidateStats[5].after,2,"slot 5 must not be filtered");
assert.equal(generalFilter.candidateStats[6].after,2,"slot 6 must not be filtered");
assert.equal(generalFilter.examined,8,"only filtered slot 1-3 candidates should reduce the combination count");

const crInventory=filterInventory.map(d=>({...d,subs:d.subs.map(s=>({...s,id:s.id==="atk_pct"?"cr_pct":s.id}))}));
const generalCrFilter=O.optimize({
  discs:crInventory,character:"dan",
  base:{hp:10000,atk:1000,def:800,ap:100,cr:128,cd:50},weapon:{},
  fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
  weights:{cr_pct:1},enabledStats:["cr_pct"],
  constraints:{cr:{enabled:true,min:128}}
});
assert.equal(generalCrFilter.candidateStats[1].after,1,"general CR target must not treat CD as an effective CR substat");
const wanInventory=filterInventory.map(d=>({...d,subs:d.subs.map((s,i)=>({...s,id:i===0?"cd_pct":s.id}))}));
const wanCrFilter=O.optimize({
  discs:wanInventory,character:"wan",
  base:{hp:10000,atk:1000,def:800,ap:100,cr:128,cd:50},weapon:{},
  fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
  weights:{cr_pct:1},enabledStats:["cr_pct"],
  constraints:{cr:{enabled:true,min:128}}
});
assert.equal(wanCrFilter.candidateStats[1].after,2,"Wan's CD-to-CR conversion must make CD substats effective");
assert.equal(wanCrFilter.candidateStats[2].after,2);
assert.equal(wanCrFilter.candidateStats[3].after,2);
assert.equal(wanCrFilter.candidateStats[4].after,2,"Wan's special rule must not affect slots 4-6");
const wanWeightedCrFilter=O.optimize({
  discs:wanInventory,character:"wan",
  base:{hp:10000,atk:1000,def:800,ap:100,cr:5,cd:50},weapon:{},
  fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
  weights:{cr_pct:1},enabledStats:["cr_pct"]
});
assert.equal(wanWeightedCrFilter.candidateStats[1].after,2,"Wan's CD conversion should apply when CR is enabled as a ranking target even without a CR minimum constraint");

console.log("optimizer core tests passed");
require("./optimizer.parity.test.js");

(async()=>{
  const asyncResult=await O.optimizeAsync({
    discs:build.map((d,i)=>({...d,id:"async-piece-"+i})),
    character:"dan",
    base:{hp:10000,atk:1000,def:887,ap:100,cr:5,cd:50},
    weapon:{hp_pct:0,atk_pct:0,def_pct:0,ap_flat:0,cr_pct:0,cd_pct:0},
    fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
    weights:{cr_pct:1,cd_pct:2},enabledStats:["cr_pct","cd_pct"],topN:10
  },{yieldEvery:50});
  assert.equal(asyncResult.ok,true);
  assert.equal(asyncResult.examined,searchResult.examined,"async search should examine the same number of builds");
  assert.equal(asyncResult.results[0].score,searchResult.results[0].score,"async and sync ranking should match");

  // Expand every slot with a second legal candidate to exercise ranking across
  // multiple combinations, not only the single-build happy path.
  const expandedDiscs = build.flatMap((d,i)=>[
    {...d,id:"multi-a-"+i},
    {...d,id:"multi-b-"+i,subs:d.subs.map((s,j)=>({...s,count:j===0?Math.min(4,s.count+1):s.count}))}
  ]);
  const multiInput={
    discs:expandedDiscs,character:"dan",
    base:{hp:10000,atk:1000,def:887,ap:100,cr:5,cd:50},
    weapon:{hp_pct:0,atk_pct:0,def_pct:0,ap_flat:0,cr_pct:0,cd_pct:0},
    fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
    weights:{cr_pct:1,cd_pct:2,ap_flat:0,pen_flat:0},
    enabledStats:["cr_pct","cd_pct"],topN:10
  };
  const multiSync=O.optimize(multiInput);
  let progressCalls=0;
  const multiAsync=await O.optimizeAsync(multiInput,{
    yieldEvery:50,
    onProgress:()=>{progressCalls++}
  });
  assert.equal(multiAsync.ok,true);
  assert.equal(multiAsync.examined,multiSync.examined,"async and sync should examine identical combinations");
  assert.equal(multiAsync.passed,multiSync.passed,"async and sync should accept identical builds");
  assert.equal(multiAsync.results.length,multiSync.results.length,"async and sync should return the same Top N size");
  assert.deepEqual(
    multiAsync.results.map(x=>({id:x.stableId,score:x.score,panel:x.panel})),
    multiSync.results.map(x=>({id:x.stableId,score:x.score,panel:x.panel})),
    "async and sync Top N ranking should be identical"
  );
  assert.ok(progressCalls>0,"async search should report progress");

  const cancelled=await O.optimizeAsync({
    discs:build.map((d,i)=>({...d,id:"cancel-piece-"+i})),
    character:"dan",
    base:{hp:10000,atk:1000,def:887,ap:100,cr:5,cd:50},
    weapon:{},fourPieceSets:["星之碑"],twoPieceSets:["棘刺玫瑰"],
    weights:{cr_pct:1},enabledStats:["cr_pct"]
  },{shouldCancel:()=>true});
  assert.equal(cancelled.cancelled,true,"async search should honor cancellation");
  console.log("optimizer async tests passed");
})().catch(error=>{console.error(error);process.exitCode=1;});
