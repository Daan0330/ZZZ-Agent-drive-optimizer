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
assert.equal(O.roundHalfUp(2733.49),2733);
assert.equal(O.roundHalfUp(2733.50),2734);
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
assert.equal(panelResult.panel.def,2733,"DEF example should round 2733.08 to 2733");
assert.equal(panelResult.discTotals.def_pct,120,"48% slot 6 main plus 72% DEF substats");
assert.equal(panelResult.discTotals.def_flat,30,"two flat DEF substats");

console.log("optimizer core tests passed");
