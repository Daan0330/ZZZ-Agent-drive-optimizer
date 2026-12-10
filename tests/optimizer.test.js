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

console.log("optimizer core tests passed");
