const SETS = ["赤翼夜曲","星之碑","棘刺玫瑰","讖羽之誓","拂曉行紀","呼嘯沙龍","囚徒手記","雪兔夢遊仙境","流光詠嘆","滄浪行歌","月光騎士頌","拂曉生花","山大王","雲巋如我","法厄同之歌","如影相隨","折枝劍歌","靜聽嘉音","混沌爵士","原始龐克","啄木鳥電音","河豚電音","震星迪斯科","自由藍調","激素龐克","靈魂搖滾","搖擺爵士","炎獄重金屬","混沌重金屬","雷暴重金屬","極地重金屬","獠牙重金屬"];
const STATS = [
  {id:"hp_flat",name:"小生命",value:112},{id:"atk_flat",name:"小攻擊",value:19},{id:"def_flat",name:"小防禦",value:15},
  {id:"hp_pct",name:"大生命",value:3},{id:"atk_pct",name:"大攻擊",value:3},{id:"def_pct",name:"大防禦",value:4.8},
  {id:"cr",name:"暴擊率",value:2.4},{id:"cd",name:"暴擊傷害",value:4.8},{id:"ap",name:"異常精通",value:9},{id:"pen",name:"穿透值",value:9}
];
const MAIN = {
  1:[["hp_flat","生命值",2200]],2:[["atk_flat","攻擊力",316]],3:[["def_flat","防禦力",184]],
  4:[["hp_pct","生命值",30],["atk_pct","攻擊力",30],["def_pct","防禦力",48],["cr","暴擊率",24],["cd","暴擊傷害",48],["ap","異常精通",92]],
  5:[["hp_pct","生命值",30],["atk_pct","攻擊力",30],["def_pct","防禦力",48],["pen_ratio","穿透率",24],["dmg_phys","物理傷害",30],["dmg_fire","火屬性傷害",30],["dmg_ice","冰屬性傷害",30],["dmg_elec","電屬性傷害",30],["dmg_ether","以太傷害",30],["dmg_wind","風屬性傷害",30]],
  6:[["hp_pct","生命值",30],["atk_pct","攻擊力",30],["def_pct","防禦力",48],["am","異常掌控",30],["er","能量自動回復",60],["impact","衝擊力",18]]
};
const WEAPON_BONUS_KEYS=["hp_pct","atk_pct","def_pct","ap_flat","cr_pct","cd_pct"];
const DEFAULT_CHARACTER_DATA=character=>{
 if(character==="wan")return {name:"挽晝",special:true,base:{hp:"5736",atk:"626",def:"441",ap:"77",cr:"33.8",cd:"50"},weapon:{baseStat:"def",baseValue:"446",hp_pct:"",atk_pct:"",def_pct:"48",ap_flat:"",cr_pct:"",cd_pct:""}};
 if(character==="dan")return {name:"蕾米埃爾·丹",special:false,base:{hp:"7482",atk:"823",def:"600",ap:"170",cr:"5",cd:"50"},weapon:{baseStat:"atk",baseValue:"743",hp_pct:"",atk_pct:"36",def_pct:"",ap_flat:"",cr_pct:"",cd_pct:""}};
 if(character==="miyabi")return {name:"星見雅",special:false,base:{hp:"7673",atk:"880",def:"606",ap:"238",cr:"5",cd:"50"},weapon:{baseStat:"atk",baseValue:"743",hp_pct:"",atk_pct:"",def_pct:"",ap_flat:"",cr_pct:"24",cd_pct:""}};
 if(character==="shunguang")return {name:"葉瞬光",special:false,base:{hp:"7673",atk:"938",def:"606",ap:"93",cr:"19.4",cd:"50"},weapon:{baseStat:"atk",baseValue:"743",hp_pct:"",atk_pct:"",def_pct:"",ap_flat:"",cr_pct:"",cd_pct:"48"}};
 if(character==="yixuan")return {name:"儀玄",special:false,base:{hp:"8373",atk:"872",def:"441",ap:"90",cr:"19.4",cd:"50"},weapon:{baseStat:"atk",baseValue:"743",hp_pct:"30",atk_pct:"",def_pct:"",ap_flat:"",cr_pct:"",cd_pct:""}};
 return {name:"",special:false,base:{hp:"",atk:"",def:"",ap:"",cr:"",cd:""},weapon:{baseStat:"atk",baseValue:"",hp_pct:"",atk_pct:"",def_pct:"",ap_flat:"",cr_pct:"",cd_pct:""}};
};
const isLegacyDanDefault=data=>!!data&&data.base?.hp==="5736"&&data.base?.atk==="1369"&&data.base?.def==="887"&&data.base?.ap==="77"&&data.base?.cr==="33.8"&&data.base?.cd==="50"&&data.weapon?.atk_pct==="36"&&["hp_pct","def_pct","ap_flat","cr_pct","cd_pct"].every(k=>data.weapon?.[k]==="");
const isLegacyWanDefault=data=>!!data&&data.base?.hp==="5736"&&data.base?.atk==="626"&&data.base?.def==="887"&&data.base?.ap==="77"&&data.base?.cr==="33.8"&&data.base?.cd==="50"&&data.weapon?.def_pct==="48";
const migrateWanWeaponBase=data=>{if(Number(data?.base?.def)===441&&data?.weapon?.baseStat==="def"&&Number(data?.weapon?.baseValue)===441&&Number(data?.weapon?.def_pct)===48)data.weapon.baseValue="446";return data;};
const DEFAULT_OPTIMIZER_CONFIG=character=>({
 fourPieceSets:character==="wan"?["星之碑"]:[],
 twoPieceSets:character==="wan"?["棘刺玫瑰","啄木鳥電音"]:[],
 weights:{hp_flat:1,atk_flat:1,def_flat:1,hp_pct:1,atk_pct:1,def_pct:1,cr:1,cd:1,ap:1,pen:1},
 enabledStats:[],
  constraints:{hp:{enabled:false,min:"",max:""},atk:{enabled:false,min:"",max:""},def:{enabled:false,min:"",max:""},ap:{enabled:false,min:"",max:""},cr:{enabled:false,min:"",max:""},cd:{enabled:false,min:"",max:""}},
 mainStatFilters:{4:"",5:"",6:""},
 includeOtherCharacters:false
});
function migrateWanTwoPieceDefaults(config){const previous=["炎獄重金屬","啄木鳥電音","棘刺玫瑰"];const current=config?.twoPieceSets;if(Array.isArray(current)&&current.length===previous.length&&previous.every(set=>current.includes(set)))config.twoPieceSets=["棘刺玫瑰","啄木鳥電音"];}
let optimizerCancelRequested=false;
const state={setPickerDraft:null,discs:[],assignments:{wan:{},dan:{},miyabi:{},shunguang:{},yixuan:{}},characters:{wan:DEFAULT_CHARACTER_DATA("wan"),dan:DEFAULT_CHARACTER_DATA("dan"),miyabi:DEFAULT_CHARACTER_DATA("miyabi"),shunguang:DEFAULT_CHARACTER_DATA("shunguang"),yixuan:DEFAULT_CHARACTER_DATA("yixuan")},baseEditing:false,characterConfigOpen:false,characterConfigDraft:null,discPicker:{slot:null,set:"all",main:"all",subs:[],expanded:null},optimizer:{wan:DEFAULT_OPTIMIZER_CONFIG("wan"),dan:DEFAULT_OPTIMIZER_CONFIG("dan")},optimizerMode:"wan",optimizerCharacter:"dan",history:[],optimizerResults:null,editing:null,character:"wan"};
const characterName=id=>state.characters[id]?.name||id;
const CHARACTER_AVATARS={wan:"https://i.gachabase.net/0zgIg-I_MQppkeCMaQO3OuJOSn_lB8Ax7EGrIoiAgs8/q%3A50/f%3Awebp/plain/zzz/assets/6b0c232fce010491568399344ca5804b.png",dan:"https://i.gachabase.net/HDpsgwMQAABcbnwdg-hno-gjQ_ExE08ud1ngMMNOAy8/q%3A50/f%3Awebp/plain/zzz/assets/3133a8a3d5acc5b3c48d95b915c0001a.png",miyabi:"https://i.gachabase.net/XBDuJeZDhzJD2tWGFsGAlricmhLvKty7klGjNkxCBAw/q%3A50/f%3Awebp/plain/zzz/assets/c7e5b81f7ae13cfa527167bd2c14733d.png",shunguang:"https://i.gachabase.net/3yFUJ7V6gDQLjMkHhdB6kyIUQcD65IVoERjeG0i_crU/q%3A50/f%3Awebp/plain/zzz/assets/30f45ba4bed50cb0c26ec3039d62ea5b.png",yixuan:"https://i.gachabase.net/HIzTIkgf_bsJRSUkzScLr8E9Aid2NN_3w-xLizM7sV8/q%3A50/f%3Awebp/plain/zzz/assets/865c82ed5bc51effaea85d62f6e39040.png"};

const numericWeapon=weapon=>Object.fromEntries(Object.entries(weapon||{}).map(([k,v])=>[k,k==="baseStat"?v:Number(v||0)]));
const $=s=>document.querySelector(s);
const dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open("zzz-drive-optimizer",1);req.onupgradeneeded=()=>req.result.createObjectStore("data");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
function applySavedData(saved){
 if(!saved)return;
 state.discs=saved.discs||[];
 const savedCharacters={...(saved.characters||{})};
 const savedAssignments={...(saved.assignments||{})};
 const savedOptimizer={...(saved.optimizer||{})};
 const savedHistory=Array.isArray(saved.history)?saved.history:[];
 const presetCharacters=["miyabi","shunguang","yixuan"];
 for(const presetId of presetCharacters){
  if(savedCharacters[presetId])continue;
  const presetName=DEFAULT_CHARACTER_DATA(presetId).name;
  const matches=Object.keys(savedCharacters).filter(id=>id.startsWith("custom-")&&String(savedCharacters[id]?.name||"").trim()===presetName);
  if(matches.length===1){
   const oldId=matches[0];
   savedCharacters[presetId]=savedCharacters[oldId];
   delete savedCharacters[oldId];
   if(savedAssignments[oldId]){savedAssignments[presetId]=savedAssignments[oldId];delete savedAssignments[oldId];}
   if(savedOptimizer[oldId]){savedOptimizer[presetId]=savedOptimizer[oldId];delete savedOptimizer[oldId];}
   for(const item of savedHistory)if(item.character===oldId)item.character=presetId;
  }
 }
 state.characters={};
 for(const id of ["wan","dan","miyabi","shunguang","yixuan",...Object.keys(savedCharacters).filter(k=>!["wan","dan","miyabi","shunguang","yixuan"].includes(k))]){
  const defaults=DEFAULT_CHARACTER_DATA(id),old=savedCharacters[id]||{};
  state.characters[id]={...defaults,...old,name:old.name||defaults.name,base:{...defaults.base,...(old.base||{})},weapon:{...defaults.weapon,...(old.weapon||{})}};
 }
 migrateWanWeaponBase(state.characters.wan);
 if(isLegacyWanDefault(saved.characters?.wan))state.characters.wan=DEFAULT_CHARACTER_DATA("wan");
 if(isLegacyDanDefault(saved.characters?.dan))state.characters.dan=DEFAULT_CHARACTER_DATA("dan");
 state.assignments={};
 for(const id of Object.keys(state.characters))state.assignments[id]={...(savedAssignments[id]||{})};
 state.optimizer={};
 for(const id of Object.keys(state.characters)){
  const old=savedOptimizer[id]||{};
  state.optimizer[id]={...DEFAULT_OPTIMIZER_CONFIG(id),...old};
  delete state.optimizer[id].weightProfileId;delete state.optimizer[id].weightProfileName;
  if(id==="wan")migrateWanTwoPieceDefaults(state.optimizer[id]);
  state.optimizer[id].fourPieceSets=Array.isArray(state.optimizer[id].fourPieceSets)?state.optimizer[id].fourPieceSets.slice(0,1):[];
  const constraints=state.optimizer[id].constraints||{};
  state.optimizer[id].constraints=Object.fromEntries(PANEL_STATS.map(([key])=>[key,{enabled:!!constraints[key]?.enabled,min:constraints[key]?.min??"",max:constraints[key]?.max??""}]));
 }
 state.history=savedHistory;
 if(!state.characters[state.character])state.character="wan";
 if(!state.characters[state.optimizerCharacter])state.optimizerCharacter=Object.keys(state.characters).find(id=>id!=="wan")||"wan";
}
function otherIdsFor(id){return Object.keys(state.characters).filter(key=>key!==id)}
function openCharacterDialog(){$("#character-dialog").showModal()}
function loadLocalFallback(){try{const saved=JSON.parse(localStorage.getItem("zzz-drive-data")||"null");applySavedData(saved)}catch(error){console.warn("Local backup could not be loaded",error)}renderAll()}
async function load(){try{const db=await dbPromise;const tx=db.transaction("data","readonly");const req=tx.objectStore("data").get("app");req.onsuccess=()=>{if(req.result)applySavedData(req.result);else loadLocalFallback();renderAll()};req.onerror=loadLocalFallback}catch(e){loadLocalFallback()}}
async function persist(){const data={discs:state.discs,assignments:state.assignments,characters:state.characters,optimizer:state.optimizer,history:state.history};const serialized=JSON.stringify(data);try{const db=await dbPromise;await new Promise((resolve,reject)=>{const tx=db.transaction("data","readwrite");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error("IndexedDB transaction failed"));tx.onabort=()=>reject(tx.error||new Error("IndexedDB transaction aborted"));tx.objectStore("data").put(data,"app")});try{localStorage.setItem("zzz-drive-data",serialized)}catch(e){console.warn("Local backup could not be updated",e)}}catch(e){console.warn("IndexedDB save failed; using local backup",e);localStorage.setItem("zzz-drive-data",serialized)}}
function backupPayload(){return {format:"zzz-drive-optimizer-backup",version:1,exportedAt:new Date().toISOString(),data:{discs:state.discs,assignments:state.assignments,characters:state.characters,optimizer:state.optimizer,history:state.history}}}
function downloadBackup(){const blob=new Blob([JSON.stringify(backupPayload(),null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="zzz-drive-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)}

const SCANNER_SET_TO_APP={
"赤翼夜曲":"赤翼夜曲","星之碑":"星之碑","棘刺玫瑰":"棘刺玫瑰","谶羽之誓":"讖羽之誓","拂晓行纪":"拂曉行紀","呼啸沙龙":"呼嘯沙龍","囚徒手记":"囚徒手記","雪兔梦游仙境":"雪兔夢遊仙境","流光咏叹":"流光詠嘆","沧浪行歌":"滄浪行歌","月光骑士颂":"月光騎士頌","拂晓生花":"拂曉生花","山大王":"山大王","云岿如我":"雲巋如我","法厄同之歌":"法厄同之歌","如影相随":"如影相隨","折枝剑歌":"折枝劍歌","静听嘉音":"靜聽嘉音","混沌爵士":"混沌爵士","原始朋克":"原始龐克","啄木鸟电音":"啄木鳥電音","河豚电音":"河豚電音","震星迪斯科":"震星迪斯科","自由蓝调":"自由藍調","激素朋克":"激素龐克","灵魂摇滚":"靈魂搖滾","摇摆爵士":"搖擺爵士","炎狱重金属":"炎獄重金屬","混沌重金属":"混沌重金屬","雷暴重金属":"雷暴重金屬","极地重金属":"極地重金屬","獠牙重金属":"獠牙重金屬"
};
const APP_SET_TO_SCANNER=Object.fromEntries(Object.entries(SCANNER_SET_TO_APP).map(([scanner,app])=>[app,scanner]));
const SCANNER_MAIN_IDS={
1:{"生命值":"hp_flat"},
2:{"攻击力":"atk_flat"},
3:{"防御力":"def_flat"},
4:{"生命值":"hp_pct","攻击力":"atk_pct","防御力":"def_pct","暴击率":"cr","暴击伤害":"cd","异常精通":"ap"},
5:{"生命值":"hp_pct","攻击力":"atk_pct","防御力":"def_pct","穿透率":"pen_ratio","物理伤害加成":"dmg_phys","火属性伤害加成":"dmg_fire","冰属性伤害加成":"dmg_ice","电属性伤害加成":"dmg_elec","以太伤害加成":"dmg_ether","风属性伤害加成":"dmg_wind"},
6:{"生命值":"hp_pct","攻击力":"atk_pct","防御力":"def_pct","异常掌控":"am","能量自动回复":"er","冲击力":"impact"}
};
const SCANNER_SUB_IDS={"暴击率":"cr","暴击伤害":"cd","异常精通":"ap","穿透值":"pen"};
const SCANNER_PERCENT_MAIN=new Set(["hp_pct","atk_pct","def_pct","cr","cd","pen_ratio","dmg_phys","dmg_fire","dmg_ice","dmg_elec","dmg_ether","dmg_wind","am","er","impact"]);
const SCANNER_PERCENT_SUB=new Set(["hp_pct","atk_pct","def_pct","cr","cd"]);
const SCANNER_SUB_NAMES={hp_flat:"生命值",hp_pct:"生命值",atk_flat:"攻击力",atk_pct:"攻击力",def_flat:"防御力",def_pct:"防御力",cr:"暴击率",cd:"暴击伤害",ap:"异常精通",pen:"穿透值"};
const SCANNER_MAIN_NAMES={hp_flat:"生命值",hp_pct:"生命值",atk_flat:"攻击力",atk_pct:"攻击力",def_flat:"防御力",def_pct:"防御力",cr:"暴击率",cd:"暴击伤害",ap:"异常精通",pen_ratio:"穿透率",dmg_phys:"物理伤害加成",dmg_fire:"火属性伤害加成",dmg_ice:"冰属性伤害加成",dmg_elec:"电属性伤害加成",dmg_ether:"以太伤害加成",dmg_wind:"风属性伤害加成",am:"异常掌控",er:"能量自动回复",impact:"冲击力"};
function parseScannerValue(raw){
 if(typeof raw==="number"&&Number.isFinite(raw))return {value:raw,percent:false};
 if(typeof raw==="string"){
  const valueText=raw.trim(),percent=valueText.endsWith("%"),value=Number(percent?valueText.slice(0,-1):valueText);
  if(Number.isFinite(value))return {value,percent};
 }
 throw new Error("詞條數值格式不正確");
}
function scannerDiscSignature(d){return [d.set,d.slot,d.main,...d.subs.map(s=>s.id+":"+s.count)].join("|")}
function convertScannerDisc(row,index){
 if(!row||typeof row!=="object")throw new Error("資料列不是物件");
 if(row["品质"]!=="S"||Number(row["等级"])!==15||Number(row["最大等级"])!==15)throw new Error("目前最佳化器只支援 S 級、15 級驅動盤");
 const set=SCANNER_SET_TO_APP[row["名称"]];
 if(!set||!SETS.includes(set))throw new Error("不支援的套裝名稱："+String(row["名称"]||"（空白）"));
 const slot=Number(row["槽位"]);
 if(!Number.isInteger(slot)||slot<1||slot>6)throw new Error("位置必須為 1–6");
 const mainEntries=Object.entries(row["主属性"]||{});
 if(mainEntries.length!==1)throw new Error("主屬性必須且只能有一項");
 const mainName=mainEntries[0][0],mainRaw=mainEntries[0][1],mainId=SCANNER_MAIN_IDS[slot]?.[mainName];
 if(!mainId)throw new Error("位置 "+slot+" 不支援主屬性："+mainName);
 const mainValue=parseScannerValue(mainRaw),mainDef=(MAIN[slot]||[]).find(x=>x[0]===mainId);
 if(!mainDef)throw new Error("主屬性對應不到程式資料");
 if(SCANNER_PERCENT_MAIN.has(mainId)!==mainValue.percent||Math.abs(mainValue.value-mainDef[2])>0.02)throw new Error("主屬性數值與 S 級 15 級標準不符："+mainName);
 const sourceSubs=row["副属性"];
 if(!Array.isArray(sourceSubs)||sourceSubs.length!==4)throw new Error("副屬性必須剛好四項");
 const subs=sourceSubs.map(item=>{
  const entries=Object.entries(item||{});
  if(entries.length!==1)throw new Error("單一副屬性資料格式不正確");
  const name=entries[0][0],parsed=parseScannerValue(entries[0][1]);
  let id=SCANNER_SUB_IDS[name];
  if(!id&&["生命值","攻击力","防御力"].includes(name))id=name==="生命值"?(parsed.percent?"hp_pct":"hp_flat"):name==="攻击力"?(parsed.percent?"atk_pct":"atk_flat"):(parsed.percent?"def_pct":"def_flat");
  if(!id)throw new Error("不支援的副屬性："+name);
  const stat=STATS.find(x=>x.id===id);
  if(!stat||SCANNER_PERCENT_SUB.has(id)!==parsed.percent)throw new Error("副屬性類型不符："+name);
  const rolls=parsed.value/stat.value,rounded=Math.round(rolls);
  if(rounded<1||rounded>6||Math.abs(rolls-rounded)>0.025)throw new Error("副屬性數值不是固定強化檔位："+name+" "+String(entries[0][1]));
  return {id,count:rounded-1};
 });
 const ids=subs.map(s=>s.id),extraRolls=subs.reduce((sum,s)=>sum+s.count,0);
 if(new Set(ids).size!==4)throw new Error("副屬性不可重複");
 if(ids.includes(mainId))throw new Error("主屬性與副屬性不可相同");
 if(extraRolls<4||extraRolls>5)throw new Error("副屬性強化次數總和不符合 S 級 15 級規則");
 return {id:"d"+Date.now().toString(36)+index.toString(36)+Math.random().toString(16).slice(2,6),set,slot,main:mainId,subs,scanner:{index:Number(row["序号"])||index+1,rarity:"S",level:15,maxLevel:15}};
}
function parseScannerImport(value,fileName){
 if(!Array.isArray(value))throw new Error("Scanner JSON 頂層必須是陣列");
 const discs=[],errors=[];
 value.forEach((row,index)=>{try{discs.push(convertScannerDisc(row,index))}catch(error){errors.push("第 "+(index+1)+" 筆："+(error.message||"資料無法辨識"))}});
 return {discs,errors,partial:/export\.partial\.json/i.test(fileName||"")};
}
function scannerExportValue(value,isPercent){
 const rounded=Number(value.toFixed(2));
 return isPercent?(Number.isInteger(rounded)?String(rounded):String(rounded))+"%":rounded;
}
function convertAppDiscToScanner(disc,index){
 const set=APP_SET_TO_SCANNER[disc.set],main=(MAIN[disc.slot]||[]).find(x=>x[0]===disc.main);
 if(!set||!main)throw new Error("有驅動盤的套裝或主屬性無法轉換成 Scanner 格式："+disc.id);
 const mainPercent=SCANNER_PERCENT_MAIN.has(disc.main),mainName=SCANNER_MAIN_NAMES[disc.main];
 if(!mainName)throw new Error("主屬性名稱無法轉換："+disc.main);
 const subs=disc.subs.map(sub=>{
  const stat=STATS.find(x=>x.id===sub.id),name=SCANNER_SUB_NAMES[sub.id];
  if(!stat||!name)throw new Error("有不支援的副屬性："+sub.id);
  return {[name]:scannerExportValue(stat.value*(1+Number(sub.count||0)),SCANNER_PERCENT_SUB.has(sub.id))};
 });
 return {"序号":index+1,"名称":set,"槽位":Number(disc.slot),"品质":"S","等级":15,"最大等级":15,"主属性":{[mainName]:scannerExportValue(main[2],mainPercent)},"副属性":subs};
}
function downloadScannerExport(){
 try{
  const output=state.discs.map((disc,index)=>convertAppDiscToScanner(disc,index));
  const blob=new Blob([JSON.stringify(output,null,2)],{type:"application/json;charset=utf-8"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="export-zzz-drive-discs-"+new Date().toISOString().slice(0,10)+".json";
  document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
 }catch(error){alert("匯出失敗："+(error.message||"資料無法轉換"))}
}
async function importScannerFile(file){
 const parsed=JSON.parse(await file.text()),result=parseScannerImport(parsed,file.name);
 if(!result.discs.length)throw new Error("沒有可匯入的有效驅動盤。"+(result.errors[0]?"\n"+result.errors[0]:""));
 const existingCounts=new Map();
 state.discs.forEach(disc=>{
  const signature=scannerDiscSignature(disc);
  existingCounts.set(signature,(existingCounts.get(signature)||0)+1);
 });
 const matchedCounts=new Map();
 const newDiscs=[];
 let matchedExisting=0;
 result.discs.forEach(disc=>{
  const signature=scannerDiscSignature(disc);
  const matched=matchedCounts.get(signature)||0;
  const existing=existingCounts.get(signature)||0;
  if(matched<existing){
   matchedCounts.set(signature,matched+1);
   matchedExisting++;
   return;
  }
  newDiscs.push(disc);
 });
 const preview=[
  "檔案："+file.name,
  "掃描資料："+parsed.length+" 筆",
  "有效資料："+result.discs.length+" 筆",
  "可新增："+newDiscs.length+" 件",
  "與現有庫存配對略過："+matchedExisting+" 件",
  "格式錯誤（略過）："+result.errors.length+" 筆",
  result.partial?"\n注意：這是 Scanner 的 partial 部分掃描檔，只會新增掃描到的驅動盤，不會刪除網站中未出現在本次掃描的資料。":"",
  "\n比對條件：套裝、位置、主屬性，以及四項副屬性的種類、數值與排列順序。Scanner 序號不參與比對。",
  "\n相同指紋的多件實體會依掃描筆數保留，不會因為屬性完全相同而互相合併。",
  "\n匯入只新增缺少的驅動盤，不會覆蓋或刪除既有資料，也不會改動角色配裝、最佳化設定或歷史紀錄。",
  result.errors.length?"\n格式錯誤原因（最多顯示 8 筆）：\n"+result.errors.slice(0,8).join("\n"):""
 ].filter(Boolean).join("\n");
 if(!confirm(preview+"\n\n確定執行同步？"))return;
 if(newDiscs.length){
  state.discs=[...newDiscs,...state.discs];
  await persist();
  renderAll();
 }
 alert("同步完成：新增 "+newDiscs.length+" 件，與現有庫存配對略過 "+matchedExisting+" 件，格式錯誤 "+result.errors.length+" 筆。");
}
$("#export-scanner").addEventListener("click",downloadScannerExport);
$("#import-scanner").addEventListener("click",()=>$("#scanner-file").click());
$("#scanner-file").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{await importScannerFile(file)}catch(error){alert("Scanner JSON 匯入失敗："+(error.message||"檔案無法讀取"))}e.target.value=""});

function validateBackup(value){
 const data=value?.format==="zzz-drive-optimizer-backup"&&value.version===1?value.data:value;
 if(!data||!Array.isArray(data.discs)||!data.assignments||!data.characters||!data.optimizer)throw new Error("檔案格式不正確，或不是支援的備份版本。");
 const ids=new Set(),discById=new Map(),validStats=new Set(STATS.map(x=>x.id));
 for(const d of data.discs){
  const slot=Number(d?.slot),subs=d?.subs;
  if(!d||typeof d.id!=="string"||!d.id.trim()||ids.has(d.id)||!Number.isInteger(slot)||slot<1||slot>6||!SETS.includes(d.set)||!Array.isArray(subs)||subs.length!==4||!(MAIN[slot]||[]).some(x=>x[0]===d.main))throw new Error("驅動盤基本資料或主屬性有誤，已取消匯入。");
  const subIds=[];let rolls=0;
  for(const sub of subs){
   if(!sub||!validStats.has(sub.id)||!Number.isInteger(sub.count)||sub.count<0||sub.count>5)throw new Error("副屬性資料有誤，已取消匯入。");
   subIds.push(sub.id);rolls+=sub.count;
  }
  if(new Set(subIds).size!==4||subIds.includes(d.main)||rolls<4||rolls>5)throw new Error("副屬性重複、與主屬性衝突，或強化次數不合法。");
  ids.add(d.id);discById.set(d.id,d);
 }
 for(const c of Object.keys(data.characters)){
  if(!data.assignments[c]||typeof data.assignments[c]!=="object"||!data.characters[c]||!data.optimizer[c])throw new Error("角色或最佳化設定資料不完整。");
  for(const [slot,id] of Object.entries(data.assignments[c])){
   const disc=discById.get(id);
   if(!["1","2","3","4","5","6"].includes(slot)||!disc||Number(disc.slot)!==Number(slot))throw new Error("角色指派包含不存在或位置不符的驅動盤。");
  }
 }
 const assigned=Object.values(data.assignments).flatMap(slots=>Object.values(slots||{}));
 if(new Set(assigned).size!==assigned.length)throw new Error("同一件驅動盤被重複指派，已取消匯入。");
 if(data.history!==undefined&&!Array.isArray(data.history))throw new Error("歷史紀錄格式不正確。");
 return data;
}
async function importBackup(file){const parsed=JSON.parse(await file.text()),data=validateBackup(parsed);if(!confirm("匯入將完整取代目前這個瀏覽器中的庫存、角色配裝、最佳化設定與歷史紀錄。建議先匯出目前備份。確定繼續？"))return;state.discs=data.discs;state.characters={};state.assignments={};state.optimizer={};for(const id of Object.keys(data.characters)){const defaults=DEFAULT_CHARACTER_DATA(id),saved=data.characters[id];state.characters[id]={...defaults,...saved,base:{...defaults.base,...saved.base},weapon:{...defaults.weapon,...saved.weapon}};state.assignments[id]={...(data.assignments[id]||{})};state.optimizer[id]={...DEFAULT_OPTIMIZER_CONFIG(id),...(data.optimizer[id]||{})};delete state.optimizer[id].weightProfileId;delete state.optimizer[id].weightProfileName;if(id==="wan")migrateWanTwoPieceDefaults(state.optimizer[id]);}migrateWanWeaponBase(state.characters.wan);if(isLegacyWanDefault(data.characters?.wan))state.characters.wan=DEFAULT_CHARACTER_DATA("wan");if(isLegacyDanDefault(data.characters?.dan))state.characters.dan=DEFAULT_CHARACTER_DATA("dan");state.history=Array.isArray(data.history)?data.history.slice(0,20):[];state.character=state.characters[state.character]?state.character:"wan";state.optimizerCharacter=state.characters[state.optimizerCharacter]?state.optimizerCharacter:(Object.keys(state.characters).find(id=>id!=="wan")||"wan");state.optimizerResults=null;await persist();renderAll();alert("備份匯入完成。")}
$("#export-backup").addEventListener("click",downloadBackup);
$("#import-backup").addEventListener("click",()=>$("#backup-file").click());
$("#backup-file").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{await importBackup(file)}catch(error){alert("匯入失敗："+(error.message||"檔案無法讀取"))}e.target.value=""});
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fixedMain(slot){return slot<=3?MAIN[slot][0][0]:"hp_pct"}
function mainLabel(slot,mainId){const x=(MAIN[slot]||[]).find(v=>v[0]===(mainId||fixedMain(slot)));const percent=["hp_pct","atk_pct","def_pct","cr","cd","pen_ratio","dmg_phys","dmg_fire","dmg_ice","dmg_elec","dmg_ether","dmg_wind","am","er","impact"].includes(x?.[0]);return x?x[1]+" +"+x[2]+(percent?"%":""):""}
function formatSetBonuses(bonuses,separator="、"){return window.ZZZOptimizer.formatSetBonuses(bonuses,separator)}
function formatBuildSetBonuses(item,separator="、"){const bonuses=Array.isArray(item?.discs)?window.ZZZOptimizer.getSetBonuses(item.discs):(item?.setBonuses||{});return formatSetBonuses(bonuses,separator)}
function statValueText(stat,rolls){const value=stat.value*rolls;const formatted=Number.isInteger(value)?String(value):String(Number(value.toFixed(2)));return formatted+(stat.id.endsWith("_pct")||["cr","cd"].includes(stat.id)?"%":"")}
function subStatSummaryText(sub){const stat=STATS.find(x=>x.id===sub.id);if(!stat)return "";const rolls=1+Number(sub.count||0);return stat.name+" +"+Number(sub.count||0)+"（"+statValueText(stat,rolls)+"）"}
function subStatSummary(sub){return esc(subStatSummaryText(sub))}
const SET_EFFECT_LABELS={"獠牙重金屬":"物理傷害 +10%","極地重金屬":"冰屬性傷害 +10%","雷暴重金屬":"電屬性傷害 +10%","混沌重金屬":"以太傷害 +10%","炎獄重金屬":"火屬性傷害 +10%","搖擺爵士":"能量自動回復 +20%","靈魂搖滾":"防禦力 +16%","激素龐克":"攻擊力 +10%","自由藍調":"異常精通 +30點","震星迪斯科":"衝擊力 +6%","河豚電音":"穿透率 +8%","啄木鳥電音":"暴擊率 +8%","原始龐克":"護盾值 +15%","混沌爵士":"異常精通 +30點","靜聽嘉音":"攻擊力 +10%","折枝劍歌":"暴擊傷害 +16%","如影相隨":"追加攻擊／衝刺攻擊傷害 +15%","法厄同之歌":"異常掌控 +8%","雲巋如我":"生命值 +10%","山大王":"攻擊失衡值 +6%","拂曉生花":"普通攻擊傷害 +15%","月光騎士頌":"能量自動回復 +20%","滄浪行歌":"物理傷害 +10%","流光詠嘆":"以太傷害 +10%","雪兔夢遊仙境":"生命值 +10%","囚徒手記":"冰屬性傷害 +10%","呼嘯沙龍":"風屬性傷害 +10%","拂曉行紀":"以太傷害 +10%","讖羽之誓":"異常精通 +30點","棘刺玫瑰":"防禦力 +16%","星之碑":"防禦力 +16%","赤翼夜曲":"能量自動回復 +20%"};
function renderAll(){initInventoryFilters();renderInventory();renderCharacter();renderOptimizer();$("#optimizer-status").textContent=state.discs.length+" 件驅動盤已儲存；資料保存在此裝置的瀏覽器中。"}
function renderInventory(){const setFilter=$("#set-filter").value,slotFilter=$("#slot-filter").value,mainFilter=$("#main-filter").value,f=$("#usage-filter").value;const used=new Set(Object.values(state.assignments).flatMap(a=>Object.values(a)));const list=state.discs.filter(d=>(setFilter==="all"||d.set===setFilter)&&(slotFilter==="all"||d.slot===Number(slotFilter))&&(mainFilter==="all"||d.main===mainFilter)&&(f==="all"||(f==="used"?used.has(d.id):!used.has(d.id))));$("#inventory-count").textContent="顯示 "+list.length+" / "+state.discs.length+" 件";$("#empty-state").style.display=list.length?"none":"block";$("#disc-list").innerHTML=list.map(d=>{const owner=Object.entries(state.assignments).find(([k,a])=>Object.values(a).includes(d.id));const main=(MAIN[d.slot]||[]).find(x=>x[0]===d.main);return '<article class="disc-card"><div class="disc-top"><div class="disc-heading"><span class="disc-title">'+esc(d.set)+'</span><span class="disc-meta"> · 位置 '+d.slot+(owner?' · '+esc(characterName(owner[0]))+' 使用中':' · 未使用')+'</span></div><div class="disc-tools"><span class="version">#'+d.id.slice(-4)+'</span><button class="small-btn icon-action" data-edit="'+d.id+'" aria-label="編輯驅動盤" title="編輯">✎</button><button class="small-btn delete icon-action" data-delete="'+d.id+'" aria-label="刪除驅動盤" title="刪除">🗑</button></div></div><div class="disc-main">主屬性：'+(main?esc(mainLabel(d.slot,d.main)):"—")+'</div><div class="substats">'+d.subs.map(s=>{const st=STATS.find(x=>x.id===s.id);return '<span>'+(st?subStatSummary(s):esc(s.id))+'</span>'}).join("")+'</div></article>'}).join("");}
function buildForm(d){$("#form-title").textContent=d?"編輯驅動盤":"新增驅動盤";$("#save-add").hidden=!!d;$("#set").innerHTML=SETS.map(s=>'<option value="'+esc(s)+'">'+esc(s)+"</option>").join("");$("#set").value=d?.set||SETS[0];$("#slot").value=d?.slot||"1";renderSlotButtons();updateMain(d?.main);$("#sub-fields").innerHTML=Array.from({length:4},(_,i)=>{const sub=d?.subs?.[i];return '<div class="sub-row"><select class="sub-stat" aria-label="副屬性"><option value="" selected disabled hidden></option>'+STATS.map(s=>'<option value="'+s.id+'">'+s.name+' +'+s.value+(s.id.endsWith("_pct")||["cr","cd"].includes(s.id)?"%":"")+'</option>').join("")+'</select><div class="count"><input class="sub-count" data-count-index="'+i+'" type="number" min="0" max="5" step="1" value="'+(sub?.count??0)+'" aria-label="額外強化詞條數"></div></div>'}).join("");[...$("#sub-fields").querySelectorAll(".sub-stat")].forEach((el,i)=>el.value=d?.subs?.[i]?.id||"");validateForm()}
function renderSlotButtons(){$("#slot-buttons").innerHTML=[1,2,3,4,5,6].map(n=>'<button type="button" class="slot-choice '+(Number($("#slot").value)===n?"active":"") +'" data-slot-choice="'+n+'">'+n+"</button>").join("")}
function updateMain(selected){const slot=Number($("#slot").value);const current=selected||$("#main").value||"hp_pct";$("#main").innerHTML=(MAIN[slot]||[]).map(([id,label,value])=>'<option value="'+id+'">'+label+" +"+value+(["hp_pct","atk_pct","def_pct","cr","cd","pen_ratio","dmg_phys","dmg_fire","dmg_ice","dmg_elec","dmg_ether","dmg_wind","am","er","impact"].includes(id)?"%":"")+"</option>").join("");$("#main").value=(MAIN[slot]||[]).some(x=>x[0]===current)?current:(slot<=3?MAIN[slot][0][0]:"hp_pct");$("#main-display").textContent="主屬性："}
function validateForm(){const rows=[...$("#sub-fields").querySelectorAll(".sub-row")];let total=0,ids=[];rows.forEach(r=>{const id=r.querySelector(".sub-stat").value,n=Number(r.querySelector(".sub-count").value);if(id){ids.push(id);total+=n}});const duplicate=ids.length!==new Set(ids).size;const main=$("#main").value;const same=!!main&&ids.includes(main);const ok=!!$("#slot").value&&!!main&&ids.length===4&&total>=4&&total<=5&&!duplicate&&!same;let msg="副屬性需選滿 4 種，強化次數總和需為 4–5。";if(duplicate)msg="副屬性不可重複。";if(same)msg="主屬性與副屬性不可為相同屬性。";if(ids.length===4&&total>=4&&total<=5&&!duplicate&&!same)msg="資料正確，可以儲存。";$("#validation").textContent=msg;$("#validation").style.color=ok?"#9bd6a5":"var(--danger)";for(const id of ["save-disc","save-add"]){const button=$("#"+id);if(button){button.disabled=!ok;button.style.opacity=ok?"1":".45"}}return ok}
function openForm(id=null){state.editing=id;buildForm(id?state.discs.find(d=>d.id===id):null);$("#disc-dialog").showModal()}
function closeForm(){$("#disc-dialog").close();state.editing=null}
$("#add-disc").onclick=()=>openForm();$("#close-dialog").onclick=closeForm;$("#cancel-form").onclick=closeForm;
function clearSubstats(){ $("#sub-fields").querySelectorAll(".sub-row").forEach(r=>{r.querySelector(".sub-stat").value="";r.querySelector(".sub-count").value="0"}) }
function confirmReset(){const has=[...$("#sub-fields").querySelectorAll(".sub-stat")].some(x=>x.value);if(has&&!confirm("變更套裝、位置或主屬性會清除四個副屬性，確定繼續？"))return false;clearSubstats();return true}
$("#set").onchange=()=>{if(!confirmReset()){const old=state.editing?state.discs.find(d=>d.id===state.editing)?.set:SETS[0];$("#set").value=old||SETS[0]}validateForm()};
$("#main").addEventListener("change",()=>{if(!confirmReset()){updateMain();return}validateForm()});$("#slot-buttons").addEventListener("click",e=>{const btn=e.target.closest("[data-slot-choice]");if(!btn)return;const next=Number(btn.dataset.slotChoice);if(next===Number($("#slot").value))return;if(!confirmReset())return;$("#slot").value=String(next);renderSlotButtons();updateMain(next<=3?MAIN[next][0][0]:"hp_pct");validateForm()});$("#sub-fields").addEventListener("change",e=>{validateForm();if(e.target.classList.contains("sub-stat"))e.target.closest(".sub-row").querySelector(".sub-count").focus()});$("#sub-fields").addEventListener("focusin",e=>{if(e.target.classList.contains("sub-count")&&e.target.value==="0")e.target.value="";});$("#sub-fields").addEventListener("blur",e=>{if(e.target.classList.contains("sub-count")&&e.target.value==="")e.target.value="0"},true);$("#sub-fields").addEventListener("input",validateForm);$("#sub-fields").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList.contains("sub-count")){e.preventDefault();const next=e.target.closest(".sub-row").nextElementSibling?.querySelector(".sub-count");if(next)next.focus();else $("#save-disc").focus()}});
$("#disc-form").onsubmit=e=>{e.preventDefault();if(!validateForm())return;const addAnother=e.submitter?.id==="save-add"&&!state.editing;const subs=[...$("#sub-fields").querySelectorAll(".sub-row")].map(r=>({id:r.querySelector(".sub-stat").value,count:Number(r.querySelector(".sub-count").value)}));const disc={id:state.editing||("d"+Date.now()+Math.random().toString(16).slice(2,6)),set:$("#set").value,slot:Number($("#slot").value),main:$("#main").value,subs,updatedAt:Date.now()};if(state.editing)state.discs=state.discs.map(d=>d.id===state.editing?disc:d);else state.discs.unshift(disc);persist();renderAll();if(addAnother){state.editing=null;$("#form-title").textContent="新增驅動盤";clearSubstats();validateForm();$("#save-add").hidden=false}else closeForm()};
$("#disc-list").onclick=e=>{const edit=e.target.dataset.edit,del=e.target.dataset.delete;if(edit)openForm(edit);if(del&&confirm("確定刪除此驅動盤？")){state.discs=state.discs.filter(d=>d.id!==del);for(const a of Object.values(state.assignments))for(const [slot,id] of Object.entries(a))if(id===del)delete a[slot];persist();renderAll()}};
function refreshMainFilter(){
  const slot=$("#slot-filter").value;
  const previous=$("#main-filter").value||"all";
  const stats=slot==="all"?Object.values(MAIN).flat():MAIN[Number(slot)]||[];
  const unique=[...new Map(stats.map(([id,label,value])=>[id,[id,label,value]])).values()];
  $("#main-filter").innerHTML='<option value="all">全部主詞條</option>'+unique.map(([id,label,value])=>'<option value="'+id+'">'+label+' +'+value+(['hp_pct','atk_pct','def_pct','cr','cd','pen_ratio','dmg_phys','dmg_fire','dmg_ice','dmg_elec','dmg_ether','dmg_wind','am','er','impact'].includes(id)?'%':'')+'</option>').join("");
  $("#main-filter").value=unique.some(x=>x[0]===previous)?previous:"all";
}
function initInventoryFilters(){
  $("#set-filter").innerHTML='<option value="all">全部套裝</option>'+SETS.map(set=>'<option value="'+esc(set)+'">'+esc(set)+'</option>').join("");
  refreshMainFilter();
}
$("#set-filter").onchange=renderInventory;
$("#slot-filter").onchange=()=>{refreshMainFilter();renderInventory()};
$("#main-filter").onchange=renderInventory;
$("#usage-filter").onchange=renderInventory;
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("#"+b.dataset.page).classList.add("active")});
$("#character-switch").addEventListener("input",e=>{if(e.target.id!=="character-search")return;const query=e.target.value.trim().toLocaleLowerCase();$("#character-list").querySelectorAll("[data-character]").forEach(button=>{button.hidden=!button.dataset.characterName.includes(query)});});
const BUILTIN_CHARACTER_IDS=new Set(["wan","dan","miyabi","shunguang","yixuan"]);
$("#character-switch").addEventListener("click",e=>{
 const button=e.target.closest("[data-character]");
 if(button){
  const pageScrollY=window.scrollY;
  const list=$("#character-list");
  const listScrollLeft=list?.scrollLeft||0;
  // Remove focus from the button before its parent is re-rendered; otherwise
  // mobile browsers may scroll the whole document to the old focus position.
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  state.baseEditing=false;state.characterConfigDraft=null;state.characterConfigOpen=false;state.character=button.dataset.character;
  renderCharacter();
  requestAnimationFrame(()=>{
   const nextList=$("#character-list");
   if(nextList){
    nextList.scrollLeft=listScrollLeft;
    const selected=nextList.querySelector('[data-character="'+CSS.escape(state.character)+'"]');
    if(selected){
     const listRect=nextList.getBoundingClientRect(),itemRect=selected.getBoundingClientRect();
     let nextLeft=nextList.scrollLeft;
     if(itemRect.left<listRect.left)nextLeft-=listRect.left-itemRect.left;
     else if(itemRect.right>listRect.right)nextLeft+=itemRect.right-listRect.right;
     if(nextLeft!==nextList.scrollLeft)nextList.scrollTo({left:nextLeft,behavior:"smooth"});
    }
   }
   window.scrollTo(0,pageScrollY);
  });
  return;
 }
 if(e.target.closest("#add-character"))openCharacterDialog();
});
function renderDiscPicker(){
 const p=state.discPicker;if(!p.slot)return "";
 const slot=Number(p.slot),mainStats=MAIN[slot]||[],selectedMain=slot<=3?({1:"hp_flat",2:"atk_flat",3:"def_flat"}[slot]):(p.main==="all"?"":p.main),subOptions=STATS.filter(st=>!selectedMain||st.id!==selectedMain),assigned=new Set(Object.values(state.assignments).flatMap(a=>Object.values(a)));
 const assignedByOther=new Set(Object.entries(state.assignments).filter(([owner])=>owner!==state.character).flatMap(([,a])=>Object.values(a)));const currentAssigned=state.assignments[state.character]?.[slot];const list=state.discs.filter(d=>d.slot===slot&&(p.set==="all"||d.set===p.set)&&(slot<4||p.main==="all"||d.main===p.main)&&p.subs.every(id=>d.subs.some(x=>x.id===id)));
 const checks=subOptions.map(st=>'<label class="picker-check"><input type="checkbox" data-picker-sub="'+st.id+'" '+(p.subs.includes(st.id)?"checked":"")+'><span>'+st.name+'</span></label>').join("");
 const expanded=p.expanded;
 const mainText=p.main==="all"?"全部主詞條":(mainStats.find(x=>x[0]===p.main)?.[1]||"全部主詞條");
 const content=expanded==="set"?'<div class="picker-expanded"><div class="picker-subtitle">選擇套裝</div><select id="picker-set"><option value="all">全部套裝</option>'+SETS.map(x=>'<option value="'+esc(x)+'" '+(p.set===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select></div>'
 :expanded==="main"&&slot>=4?'<div class="picker-expanded"><div class="picker-subtitle">選擇主詞條</div><select id="picker-main"><option value="all">全部主詞條</option>'+mainStats.map(([id,label])=>'<option value="'+id+'" '+(p.main===id?"selected":"")+'>'+label+'</option>').join("")+'</select></div>'
 :expanded==="subs"?'<div class="picker-expanded"><div class="picker-subtitle">副詞條（可複選，需同時符合）</div><div class="picker-checks">'+checks+'</div></div>':"";
 return '<section class="panel disc-picker"><div class="picker-heading"><h3>選擇位置 '+slot+' 驅動盤</h3><button type="button" class="small-btn" data-picker-close>關閉</button></div><div class="picker-filter-bar"><div class="picker-filter-actions"><button type="button" class="picker-filter-chip '+(expanded==="set"?"active":"")+'" data-picker-expand="set">套裝：'+esc(p.set==="all"?"全部":p.set)+'⌄</button>'+(slot>=4?'<button type="button" class="picker-filter-chip '+(expanded==="main"?"active":"")+'" data-picker-expand="main">主詞條：'+esc(mainText)+'⌄</button>':'')+'<button type="button" class="picker-filter-chip '+(expanded==="subs"?"active":"")+'" data-picker-expand="subs">副詞條：'+(p.subs.length?p.subs.length+" 項":"未設定")+'⌄</button><button type="button" class="picker-clear" data-picker-clear>清除</button></div></div>'+content+'<div class="picker-count">符合 '+list.length+' / '+state.discs.filter(d=>d.slot===slot).length+' 件</div><div class="picker-disc-list">'+(list.length?list.map(d=>{const m=mainStats.find(x=>x[0]===d.main);return '<article class="disc-card picker-disc-card"><div class="disc-top"><div class="disc-heading"><span class="disc-title">'+esc(d.set)+'</span><span class="disc-meta"> · 位置 '+d.slot+(d.id===currentAssigned?" · 目前裝備":assignedByOther.has(d.id)?" · 其他角色使用中":" · 未指派")+'</span></div><span class="version">#'+d.id.slice(-4)+'</span></div><div class="disc-main">主屬性：'+esc(m?m[1]:"—")+'</div><div class="substats">'+d.subs.map(sub=>{const st=STATS.find(x=>x.id===sub.id);return '<span>'+(st?subStatSummary(sub):esc(sub.id))+'</span>'}).join("")+'</div><button type="button" class="primary full-button" data-pick-disc="'+esc(d.id)+'" '+(assignedByOther.has(d.id)?"disabled":"")+'>'+(d.id===currentAssigned?"目前裝備中":"指派此驅動盤")+'</button></article>'}).join(""):'<p class="muted">沒有符合條件的驅動盤。</p>')+'</div></section>';
}
function renderCharacter(){
 const assigned=state.assignments[state.character],saved=state.characters[state.character];
 const cfg=state.baseEditing&&state.characterConfigDraft?state.characterConfigDraft:saved;
 const names={hp:"生命值",atk:"攻擊力",def:"防禦力",cr:"暴擊率",cd:"暴擊傷害",ap:"異常精通"};
 const weaponNames={hp_pct:"生命值%",atk_pct:"攻擊力%",def_pct:"防禦力%",ap_flat:"異常精通",cr_pct:"暴擊率%",cd_pct:"暴擊傷害%"};
 const weaponKey=Object.keys(weaponNames).find(k=>cfg.weapon[k]!==""&&cfg.weapon[k]!==null)||"def_pct";
 const weaponValue=cfg.weapon[weaponKey]??"";
 const weaponBaseNames={atk:"基礎攻擊力",hp:"基礎生命值",def:"基礎防禦力",ap:"異常精通"};
 const weaponBaseEditor='<div class="weapon-bonus-row"><select id="weapon-base-stat" aria-label="武器基礎屬性">'+Object.entries(weaponBaseNames).map(([key,label])=>'<option value="'+key+'" '+(cfg.weapon.baseStat===key?"selected":"")+'>'+label+'</option>').join("")+'</select><input id="weapon-base-value" type="number" step="any" min="0" value="'+esc(cfg.weapon.baseValue??"")+'" aria-label="武器基礎數值"></div>';
 const fields=Object.entries(names).map(([key,label])=>'<div class="base-stat-row"><span>'+label+'</span>'+(state.baseEditing?'<input type="number" step="any" min="0" data-config="base" data-key="'+key+'" value="'+esc(cfg.base[key]??"")+'" aria-label="'+label+'">':'<strong>'+esc(saved.base[key]??"")+'</strong>')+'</div>').join("");
 const weaponDisplay=weaponBaseNames[cfg.weapon.baseStat]+' '+esc(cfg.weapon.baseValue??"")+"；"+weaponNames[weaponKey]+'：'+(weaponValue===""?"未設定":esc(weaponValue)+(weaponKey==="ap_flat"?"":"%"));
 const weaponEditor=state.baseEditing?weaponBaseEditor+'<div class="weapon-bonus-row"><select id="weapon-bonus-select" aria-label="武器加成類型">'+Object.entries(weaponNames).map(([key,label])=>'<option value="'+key+'" '+(key===weaponKey?"selected":"")+'>'+label+'</option>').join("")+'</select><input id="weapon-bonus-value" type="number" step="any" min="0" value="'+esc(weaponValue)+'" aria-label="武器加成數值"></div>':'<div class="weapon-bonus-readonly">'+weaponDisplay+'</div>';
 const discs=[1,2,3,4,5,6].map(n=>state.discs.find(x=>x.id===assigned[n])).filter(Boolean);
 const baseReady=Object.values(saved.base).every(v=>v!==""&&Number.isFinite(Number(v)));
 const weaponReady=!!saved.weapon.baseStat&&saved.weapon.baseValue!==""&&Number.isFinite(Number(saved.weapon.baseValue));
 const ready=discs.length===6&&baseReady&&weaponReady;
 let preview='<p class="muted">請先指派完整六件驅動盤，並確認角色基礎面板與武器加成。</p>';
 if(ready){const result=window.ZZZOptimizer.calculatePanel(state.character,Object.fromEntries(Object.entries(saved.base).map(([k,v])=>[k,Number(v)])),numericWeapon(saved.weapon),discs);preview=result.ok?'<div class="stat-results">'+Object.entries({hp:"生命值",atk:"攻擊力",def:"防禦力",cr:"暴擊率",cd:"暴擊傷害",ap:"異常精通"}).map(([k,label])=>'<div><span>'+label+'</span><strong>'+formatPanelStat(k,result.panel[k])+'</strong></div>').join("")+'</div><div class="stat-results stat-results-pen"><div><span>穿透值</span><strong>'+Number(result.discExtras.pen_flat||0)+'</strong></div></div><h4 class="config-subtitle">驅動盤額外屬性（不含角色／武器基礎值）</h4><div class="stat-results">'+Object.entries({pen_ratio:"穿透率",dmg_phys:"物理傷害",dmg_fire:"火傷",dmg_ice:"冰傷",dmg_elec:"電傷",dmg_ether:"以太傷害",dmg_wind:"風傷",am_pct:"異常掌控",er_pct:"能量自動回復",impact_pct:"衝擊力"}).filter(([k])=>Number(result.discExtras[k])>0).map(([k,label])=>'<div><span>'+label+'</span><strong>+'+result.discExtras[k]+(k==="pen_flat"?"":"%")+'</strong></div>').join("")+'</div>':'<p class="validation">'+esc(result.reason)+'</p>'}
 const configContent=state.characterConfigOpen?'<div class="character-config-content">'+(state.baseEditing?'<label class="stat-field">角色名稱<input type="text" data-character-name value="'+esc(cfg.name||"")+'" maxlength="40"></label>':'')+'<h4 class="config-subtitle">角色基礎面板</h4><div class="base-stats">'+fields+'</div><h4 class="config-subtitle">武器面板</h4><p class="muted">武器基礎屬性與額外加成分開設定。</p>'+weaponEditor+(state.baseEditing?'<div class="character-config-actions"><button type="button" id="cancel-character-config" class="secondary">取消</button><button type="button" id="save-character-config" class="primary">儲存</button></div>':'<button type="button" id="edit-character-config" class="secondary full-button">修改</button>')+'</div>':'';
 $("#character-switch").innerHTML='<div class="character-switch-toolbar"><label class="character-search-wrap"><span aria-hidden="true">⌕</span><input id="character-search" type="search" placeholder="搜尋角色名稱" aria-label="搜尋角色名稱"></label><span class="character-count">'+Object.keys(state.characters).length+' 位角色</span></div><div class="character-list" id="character-list">'+Object.entries(state.characters).map(([id,ch])=>'<button type="button" class="character '+(id===state.character?"active":"")+'" data-character="'+esc(id)+'" data-character-name="'+esc(ch.name.toLowerCase())+'" aria-pressed="'+(id===state.character?"true":"false")+'" title="'+esc(ch.name)+'"><span class="character-avatar" aria-hidden="true">'+(CHARACTER_AVATARS[id]?'<img src="'+CHARACTER_AVATARS[id]+'" alt="" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>'+esc(Array.from(ch.name||"?")[0])+'</span>':esc(Array.from(ch.name||"?")[0]))+'</span><span class="character-label" title="'+esc(ch.name)+'">'+esc(ch.name)+'</span></button>').join("")+'<button type="button" class="character add-character" id="add-character"><span class="character-avatar" aria-hidden="true">＋</span><span class="character-label">新增角色</span></button></div>';
 const equippedSets=Object.values(assigned).map(id=>state.discs.find(x=>x.id===id)).filter(Boolean).reduce((acc,d)=>{acc[d.set]=(acc[d.set]||0)+1;return acc;},{});
 const loadoutSetSummary=Object.entries(equippedSets).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"zh-Hant")).map(([name])=>name).join(" × ")||"尚未指派驅動盤";
 const equippedCount=Object.values(assigned).filter(Boolean).length;
 $("#character-panel").innerHTML=renderDiscPicker()+'<section class="panel loadout-group"><details class="loadout-group-details"><summary><span class="loadout-group-heading">已裝備驅動盤</span><strong class="loadout-group-summary">'+esc(loadoutSetSummary)+'</strong><span class="loadout-group-count">'+equippedCount+'/6</span><span class="loadout-chevron" aria-hidden="true">⌄</span></summary><div class="slots">'+[1,2,3,4,5,6].map(n=>{const d=state.discs.find(x=>x.id===assigned[n]);return d?'<div class="slot-card loadout-slot-card"><div class="loadout-slot-head"><span class="loadout-slot-number">位置 '+n+'</span><span class="loadout-slot-set">'+esc(d.set)+'</span><span class="version">#'+d.id.slice(-4)+'</span></div><div class="loadout-disc-content"><div class="disc-main">主屬性：'+esc(mainLabel(n,d.main))+'</div><div class="substats">'+d.subs.map(sub=>'<span>'+subStatSummary(sub)+'</span>').join("")+'</div><div class="loadout-disc-actions"><button type="button" data-change-slot="'+n+'">更換</button><button type="button" class="secondary" data-remove-slot="'+n+'">卸下</button></div></div></div>':'<div class="slot-card"><h3>位置 '+n+'</h3><button data-add-slot="'+n+'">＋ 指派驅動盤</button></div>'}).join("")+'</div></details></section>'+'<section class="panel character-config-panel"><div class="character-panel-heading"><h3>'+esc(saved.name)+'</h3>'+(!BUILTIN_CHARACTER_IDS.has(state.character)?'<button type="button" class="small-btn delete" id="delete-character">刪除角色</button>':'')+'</div><button type="button" id="toggle-character-config" class="character-config-toggle" aria-expanded="'+(state.characterConfigOpen?"true":"false")+'"><span>角色面板與武器加成</span><span class="config-chevron">'+(state.characterConfigOpen?"收合　⌃":"展開　⌄")+'</span></button>'+configContent+'</section><section class="panel"><h3>目前配裝面板預覽</h3>'+preview+'</section>';
}
$("#character-panel").addEventListener("input",e=>{
 if(!state.baseEditing||!state.characterConfigDraft)return;
 if(e.target.dataset.config){const {config,key}=e.target.dataset;state.characterConfigDraft[config][key]=e.target.value}
 if(e.target.dataset.characterName)state.characterConfigDraft.name=e.target.value
 if(e.target.id==="weapon-bonus-value"){const key=$("#weapon-bonus-select").value;state.characterConfigDraft.weapon[key]=e.target.value}
 if(e.target.id==="weapon-base-value")state.characterConfigDraft.weapon.baseValue=e.target.value;
});
$("#character-panel").addEventListener("change",e=>{
 if(!state.baseEditing||!state.characterConfigDraft)return;
 if(e.target.id==="weapon-bonus-select"){
  const key=e.target.value,current=state.characterConfigDraft.weapon[key]??"";
  const baseStat=state.characterConfigDraft.weapon.baseStat,baseValue=state.characterConfigDraft.weapon.baseValue;
  state.characterConfigDraft.weapon=Object.fromEntries(WEAPON_BONUS_KEYS.map(k=>[k,""]));
  state.characterConfigDraft.weapon.baseStat=baseStat;state.characterConfigDraft.weapon.baseValue=baseValue;
  state.characterConfigDraft.weapon[key]=current;renderCharacter();
 }
 if(e.target.id==="weapon-base-stat"){state.characterConfigDraft.weapon.baseStat=e.target.value;renderCharacter();}
});
$("#character-panel").onclick=e=>{
 const expand=e.target.closest("[data-picker-expand]")?.dataset.pickerExpand;
 if(expand){state.discPicker.expanded=state.discPicker.expanded===expand?null:expand;renderCharacter();return}
 if(e.target.closest("[data-picker-clear]")){state.discPicker={...state.discPicker,set:"all",main:"all",subs:[],expanded:null};renderCharacter();return}
 if(e.target.closest("#toggle-character-config")){state.characterConfigOpen=!state.characterConfigOpen;renderCharacter();return}
 if(e.target.id==="edit-character-config"){state.characterConfigDraft=JSON.parse(JSON.stringify(state.characters[state.character]));state.baseEditing=true;renderCharacter();return}
 if(e.target.id==="cancel-character-config"){state.characterConfigDraft=null;state.baseEditing=false;renderCharacter();return}
 if(e.target.id==="save-character-config"){state.characters[state.character]=state.characterConfigDraft;state.characterConfigDraft=null;state.baseEditing=false;persist();renderAll();return}
 if(e.target.id==="delete-character"&&!BUILTIN_CHARACTER_IDS.has(state.character)&&confirm("確定刪除角色「"+characterName(state.character)+"」？角色配裝與最佳化設定會刪除，驅動盤庫存及歷史紀錄會保留。")){delete state.characters[state.character];delete state.assignments[state.character];delete state.optimizer[state.character];state.character=Object.keys(state.characters)[0]||"wan";persist();renderAll();return}
 if(e.target.hasAttribute("data-picker-close")){state.discPicker.slot=null;renderCharacter();return}
 const add=e.target.dataset.addSlot,change=e.target.dataset.changeSlot,remove=e.target.dataset.removeSlot,pick=e.target.dataset.pickDisc;
 if(add){state.discPicker={slot:Number(add),set:"all",main:"all",subs:[],expanded:null};renderCharacter();requestAnimationFrame(()=>$("#character-panel .disc-picker")?.scrollIntoView({behavior:"smooth",block:"start"}));return}
 if(pick){const d=state.discs.find(x=>x.id===pick);if(d){state.assignments[state.character][d.slot]=d.id;state.discPicker.slot=null;persist();renderAll()}return}
 if(change){state.discPicker={slot:Number(change),set:"all",main:"all",subs:[],expanded:null};renderCharacter();requestAnimationFrame(()=>$("#character-panel .disc-picker")?.scrollIntoView({behavior:"smooth",block:"start"}));return}
 if(remove&&confirm("確定卸下位置 "+remove+" 的驅動盤？")){delete state.assignments[state.character][remove];persist();renderAll()}
};
$("#character-panel").addEventListener("change",e=>{if(e.target.id==="picker-set"){state.discPicker.set=e.target.value;state.discPicker.expanded=null;renderCharacter();return}if(e.target.id==="picker-main"){state.discPicker.main=e.target.value;const selectedMain=state.discPicker.main;if(selectedMain!=="all"&&STATS.some(st=>st.id===selectedMain))state.discPicker.subs=state.discPicker.subs.filter(id=>id!==selectedMain);state.discPicker.expanded=null;renderCharacter();return}if(e.target.dataset.pickerSub){const id=e.target.dataset.pickerSub;state.discPicker.subs=e.target.checked?[...state.discPicker.subs,id]:state.discPicker.subs.filter(x=>x!==id);renderCharacter();return}});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
      registration.update().catch(() => {});
      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    } catch (error) {
      console.warn("Service Worker registration failed:", error);
    }
  });
}

const OPT_STATS=[["hp_flat","小生命"],["atk_flat","小攻擊"],["def_flat","小防禦"],["hp_pct","大生命"],["atk_pct","大攻擊"],["def_pct","大防禦"],["cr","暴擊率"],["cd","暴擊傷害"],["ap","異常精通"],["pen","穿透值"]];
const PANEL_STATS=[["hp","生命值"],["atk","攻擊力"],["def","防禦力"],["cr","暴擊率"],["cd","暴擊傷害"],["ap","異常精通"]];
function formatPanelStat(id,value){const n=Number(value);return Number.isFinite(n)?((id==="cr"||id==="cd")?n.toFixed(1):String(n)):"—";}
function formatHistoryDateTime(value){const date=new Date(value);if(Number.isNaN(date.getTime()))return "日期不明";return new Intl.DateTimeFormat("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(date).replaceAll("/","/").replace(", "," ");}
function renderSetChips(selected,type){return selected.length?selected.map(name=>'<button type="button" class="set-selected-chip" data-remove-set="'+type+'" data-set-name="'+esc(name)+'" aria-label="移除套裝 '+esc(name)+'"><span>'+esc(name)+'</span><span aria-hidden="true">×</span></button>').join(""):'<span class="set-empty">尚未選擇</span>';}
function renderSetDialog(){const dialog=$("#set-picker-dialog"),draft=state.setPickerDraft;if(!dialog||!draft)return;const type=draft.type,selected=draft.selected;$("#set-picker-title").textContent=type==="four"?"選擇四件套":"選擇參與計算的兩件套";$("#set-picker-hint").textContent=type==="four"?"只能選擇一組四件套。":"可複選多組兩件套；搜尋時會逐組搭配四件套計算。";$("#set-picker-options").innerHTML=SETS.map(name=>'<label class="set-modal-option"><input type="'+(type==="four"?"radio":"checkbox")+'" name="set-modal-choice" data-draft-set value="'+esc(name)+'" '+(selected.includes(name)?"checked":"")+'><span>'+esc(name)+'</span></label>').join("");$("#set-picker-select-all").hidden=type!=="two";$("#set-picker-clear").hidden=!selected.length;}
function openSetPicker(type){const cfg=state.optimizer[activeOptimizerCharacter()];state.setPickerDraft={type,selected:[...(type==="four"?cfg.fourPieceSets:cfg.twoPieceSets)]};renderSetDialog();$("#set-picker-dialog").showModal();}
function closeSetPicker(){const dialog=$("#set-picker-dialog");if(dialog?.open)dialog.close();state.setPickerDraft=null;}
$("#set-picker-dialog").addEventListener("change",e=>{if(!e.target.matches("[data-draft-set]")||!state.setPickerDraft)return;const draft=state.setPickerDraft;if(draft.type==="four")draft.selected=e.target.checked?[e.target.value]:[];else draft.selected=e.target.checked?[...draft.selected,e.target.value]:draft.selected.filter(x=>x!==e.target.value);$("#set-picker-clear").hidden=!draft.selected.length;});
$("#set-picker-dialog").addEventListener("click",e=>{if(e.target.id==="set-picker-dialog"){closeSetPicker();return;}if(e.target.closest("#set-picker-cancel")||e.target.closest("#set-picker-cancel-bottom")){closeSetPicker();return;}if(e.target.closest("#set-picker-clear")){if(state.setPickerDraft){state.setPickerDraft.selected=[];renderSetDialog();}return;}if(e.target.closest("#set-picker-select-all")){if(state.setPickerDraft?.type==="two"){state.setPickerDraft.selected=[...SETS];renderSetDialog();}return;}if(e.target.closest("#set-picker-confirm")){if(!state.setPickerDraft)return;const {type,selected}=state.setPickerDraft,cfg=state.optimizer[activeOptimizerCharacter()];if(type==="four")cfg.fourPieceSets=selected.slice(0,1);else cfg.twoPieceSets=[...new Set(selected)];persist();closeSetPicker();renderOptimizer();}});
$("#set-picker-dialog").addEventListener("close",()=>{state.setPickerDraft=null;});
$("#optimizer-panel").addEventListener("click",e=>{const trigger=e.target.closest("[data-open-set-picker]");if(trigger)openSetPicker(trigger.dataset.openSetPicker);});
function renderOptimizer(){
 const c=state.optimizerMode==="wan"?"wan":state.optimizerCharacter,cfg=state.optimizer[c];
 const checks=(arr,selected,type)=>arr.map(name=>'<label class="check-option"><input type="checkbox" data-opt="'+type+'" value="'+esc(name)+'" '+(selected.includes(name)?"checked":"")+'><span>'+esc(name)+'</span></label>').join("");
 const mainFilterRows=[4,5,6].map(slot=>{const selected=cfg.mainStatFilters?.[slot]||"";return '<label class="main-filter-row"><span>位置 '+slot+'</span><select data-main-filter="'+slot+'"><option value="">不限</option>'+(MAIN[slot]||[]).map(([id,label])=>'<option value="'+id+'" '+(selected===id?"selected":"")+'>'+label+'</option>').join("")+'</select></label>'}).join("");
  const characterData=state.characters[c],effectiveWeights=window.ZZZOptimizer.calculateFlatSubstatWeights(characterData.base,numericWeapon(characterData.weapon),cfg.weights);
  const flatWeightIds=new Set(["hp_flat","atk_flat","def_flat"]);
  const weightRows=OPT_STATS.map(([id,label])=>'<label class="weight-row"><span><input type="checkbox" data-enabled="'+id+'" '+(cfg.enabledStats.includes(id)?"checked":"")+'>'+label+'</span><input type="number" step="any" data-weight="'+id+'" value="'+esc(effectiveWeights[id]??1)+'" aria-label="'+label+'權重" '+(flatWeightIds.has(id)?'readonly aria-readonly="true" title="依角色與武器基礎屬性自動換算"':'')+'></label>').join("");
 const constraintRows=PANEL_STATS.map(([id,label])=>{const r=cfg.constraints[id]||{enabled:false,min:"",max:""};return '<div class="constraint-row"><label><input type="checkbox" data-constraint-enabled="'+id+'" '+(r.enabled?"checked":"")+'>'+label+'</label><input type="number" step="any" data-constraint-min="'+id+'" value="'+esc(r.min??"")+'" placeholder="最低"><input type="number" step="any" data-constraint-max="'+id+'" value="'+esc(r.max??"")+'" placeholder="最高"></div>'}).join("");
 const baseReady=Object.values(state.characters[c].base).every(v=>v!==""&&Number.isFinite(Number(v)))&&!!state.characters[c].weapon.baseStat&&state.characters[c].weapon.baseValue!==""&&Number.isFinite(Number(state.characters[c].weapon.baseValue));
 const result=state.optimizerResults&&state.optimizerResults.character===c?state.optimizerResults.result:null;
 const candidateStatsHtml=result?.candidateStats?'<details class="candidate-stats"><summary>候選驅動盤篩選</summary><div class="candidate-stats-content">'+[1,2,3,4,5,6].map(slot=>{const stats=result.candidateStats[slot];return stats?'<p>位置 '+slot+'：'+Number(stats.before||0)+' 件 → '+Number(stats.after||0)+' 件'+(stats.filtered?'（排除 '+Number(stats.excluded||0)+' 件）':'（未篩選）')+'</p>':""}).join("")+'<p class="muted">位置 1–3 依有效副屬性篩選；位置 4–6 不篩選。</p></div></details>':"";
 const historyItems=state.history.filter(h=>h.character===c).slice(0,20);
 const historyHtml=historyItems.length?historyItems.map(h=>{const score=h.result?.results?.[0]?.score;return "<article class=\"history-row\"><div class=\"history-top\"><label class=\"history-compare\"><input type=\"checkbox\" data-compare-history=\""+esc(h.id)+"\">比較</label><b class=\"history-date\">"+esc(characterName(h.character))+"｜"+formatHistoryDateTime(h.createdAt)+"</b><button class=\"small-btn delete history-delete\" data-delete-history=\""+esc(h.id)+"\">刪除</button></div><div class=\"history-details\"><div class=\"history-detail\"><span>合法組合</span><strong>"+Number(h.result?.examined||0).toLocaleString("en-US")+" 組</strong></div><div class=\"history-detail\"><span>已評估且符合條件</span><strong>"+Number(h.result?.passed||0).toLocaleString("en-US")+" 組</strong></div><div class=\"history-detail history-detail-score\"><span>Top 1 分數</span><strong>"+(Number.isFinite(Number(score))?Number(score).toFixed(2):"—")+"</strong></div></div><div class=\"history-actions\"><button class=\"small-btn history-view\" data-view-history=\""+esc(h.id)+"\">查看結果</button></div></article>"}).join(""):"<p class=\"muted\">目前沒有搜尋紀錄。</p>";
 function buildResultShareText(item,index,character){
 const characterLabel=state.characters[character]?.name||character;
 const lines=[characterLabel+"｜最佳化配裝 #"+(index+1), "套裝："+item.setPair.fourPiece+"（4件）＋"+item.setPair.twoPiece+"（2件）", "啟發式副屬性分數："+Number(item.score).toFixed(2), "", "角色面板"];
 PANEL_STATS.forEach(([id,label])=>lines.push(label+"："+formatPanelStat(id,item.panel[id])));
 lines.push("", "驅動盤配置");
 for(let slot=1;slot<=6;slot++){
  const d=item.discs.find(x=>Number(x.slot)===slot);
  const main=(MAIN[slot]||[]).find(x=>x[0]===d.main);
  lines.push(d.set+" · 位置 "+slot);
  lines.push("主屬性："+mainLabel(slot,d.main));
  lines.push("副屬性："+d.subs.map(subStatSummaryText).join("、"));
 }
 const bonuses=formatBuildSetBonuses(item);
 if(bonuses.length)lines.push("", "套裝二件效果："+bonuses.join("、"));
 lines.push("", "註：分數為副屬性啟發式權重加總，非實際傷害/DPS。");
 return lines.join("\\n");
}
async function copyResultText(text){
 if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return;}
 const area=document.createElement("textarea");area.value=text;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();
 const copied=document.execCommand("copy");area.remove();if(!copied)throw new Error("此瀏覽器不支援複製");
}
const resultHtml=!result?"":!result.results.length?'<p class="muted">'+esc(result.reason||"沒有找到符合條件的配裝")+'</p>':result.results.slice(0,3).map((item,i)=>'<article class="result-card"><div class="result-head"><strong>#'+(i+1)+'　'+esc(item.setPair.fourPiece)+' × '+esc(item.setPair.twoPiece)+'</strong><span class="score">分數 '+Number(item.score).toFixed(2)+'</span></div><button class="primary full-button" data-adopt-result="'+i+'">採用此配裝</button><button class="secondary full-button" data-copy-result="'+i+'">複製配裝文字</button><div class="stat-results">'+PANEL_STATS.map(([id,label])=>'<div><span>'+label+'</span><strong>'+formatPanelStat(id,item.panel[id])+'</strong></div>').join("")+'</div><div class="stat-results stat-results-pen"><div><span>穿透值</span><strong>'+Number(item.discTotals?.pen_flat||0)+'</strong></div></div><details class="score-breakdown"><summary>副屬性評分拆解</summary><div class="score-breakdown-content"><div class="score-breakdown-grid">'+OPT_STATS.map(([id,label])=>{const v=item.scoreBreakdown?.[({cr:"cr_pct",cd:"cd_pct",ap:"ap_flat",pen:"pen_flat"}[id]||id)];return v?'<div class="score-breakdown-item"><span class="score-breakdown-label">'+label+'</span><span class="score-breakdown-equation">'+v.units+' × '+v.weight+' = '+Number(v.contribution).toFixed(2)+'</span></div>':""}).filter(Boolean).join("")+'</div><b>套裝二件效果</b><p>'+formatBuildSetBonuses(item,"　/ ")+'</p></div></details><div class="result-discs">'+[1,2,3,4,5,6].map(n=>{const d=item.discs.find(x=>Number(x.slot)===n);const m=(MAIN[n]||[]).find(x=>x[0]===d.main);return '<div class="result-disc"><b>'+esc(d.set)+' · 位置 '+n+'</b><div class="disc-main">主屬性：'+esc(mainLabel(n,d.main))+'</div><div class="substats">'+d.subs.map(sub=>'<span>'+esc(subStatSummaryText(sub))+'</span>').join("")+'</div></div>'}).join("")+'</div></article>').join("");
 $("#optimizer-panel").innerHTML='<div class="character-switch optimizer-mode-switch"><button class="character '+(state.optimizerMode==="wan"?"active":"")+'" data-opt-mode="wan">挽晝</button><button class="character '+(state.optimizerMode==="general"?"active":"")+'" data-opt-mode="general">通用</button></div>'+(state.optimizerMode==="general"?'<section class="panel"><h3>選擇計算角色</h3><select id="optimizer-character-select">'+Object.entries(state.characters).filter(([id])=>id!=="wan").map(([id,ch])=>'<option value="'+esc(id)+'" '+(id===c?"selected":"")+'>'+esc(ch.name)+'</option>').join("")+'</select></section>':'')+'<section class="panel optimizer-set-section"><h3>套裝組合</h3><div class="set-picker-grid"><div class="set-picker-block"><div class="set-picker-row"><div class="set-picker-heading">四件套（單選）</div><button type="button" class="secondary set-picker-open" data-open-set-picker="four">選擇</button></div><div class="set-selected-chips" data-set-chips="four">'+renderSetChips(cfg.fourPieceSets,"four")+'</div></div><div class="set-picker-block"><div class="set-picker-row"><div class="set-picker-heading">兩件套（可複選）</div><button type="button" class="secondary set-picker-open" data-open-set-picker="two">選擇</button></div><div class="set-selected-chips" data-set-chips="two">'+renderSetChips(cfg.twoPieceSets,"two")+'</div></div></div></section><section class="panel optimizer-main-filter-section"><h3>主屬性篩選</h3><div class="main-filter-list">'+mainFilterRows+'</div></section><section class="panel optimizer-constraint-section"><h3>面板硬性條件</h3>'+constraintRows+'</section><section class="panel optimizer-weight-section"><h3>副屬性權重</h3><div class="weight-grid">'+weightRows+'</div></section><section class="panel"><h3>搜尋範圍</h3><label class="check-option"><input type="checkbox" id="include-other" '+(cfg.includeOtherCharacters?"checked":"")+'>也納入已使用中的驅動盤</label><p class="muted">'+(baseReady?"角色面板資料已完整。":"請先到「角色配裝」填妥基礎面板與武器額外加成。")+'</p><div class="optimizer-action-dock"><button id="run-optimizer" class="primary" '+(!baseReady?"disabled":"")+'>開始搜尋 Top 3</button><button id="cancel-optimizer" class="secondary" disabled>取消搜尋</button><p id="optimizer-run-status" class="muted" aria-live="polite"></p></div></section><details class="panel optimizer-history"><summary><span>歷史搜尋紀錄</span><span class="muted">最近 20 次</span></summary><div class="optimizer-history-content"><div class="character-panel-heading"><h3>歷史搜尋紀錄</h3><button type="button" class="small-btn delete" id="clear-history">清除全部</button></div><p class="muted">最近 20 次搜尋會保留當時的條件與結果；可刪除單筆或比較兩筆 Top 1 配裝。</p>'+historyHtml+'<button id="compare-history" class="secondary full-button">比較勾選的兩筆紀錄</button><section id="history-comparison" class="comparison-panel" hidden></section></div></details><section class="panel" id="optimizer-results"><h3>最佳化結果</h3><p class="muted">'+(result?("共 "+result.examined+" 組合法；"+(result.evaluated!=null?"實際評估 "+result.evaluated+" 組（其餘由分數上界剪除），":"")+"其中符合條件 "+result.passed+" 組。"):"尚未執行搜尋。")+'</p>'+candidateStatsHtml+resultHtml+'</section>';
}
function formatBuildForCopy(item,rank,character){
 const names={hp:"生命值",atk:"攻擊力",def:"防禦力",ap:"異常精通",cr:"暴擊率",cd:"暴擊傷害"};
 const extras={pen_ratio:"穿透率",pen_flat:"穿透值",dmg_phys:"物理傷害",dmg_fire:"火傷",dmg_ice:"冰傷",dmg_elec:"電傷",dmg_ether:"以太傷害",dmg_wind:"風傷",am_pct:"異常掌控",er_pct:"能量自動回復",impact_pct:"衝擊力"};
 const stats=Object.entries(item.panel||{}).map(([k,v])=>(names[k]||k)+"："+formatPanelStat(k,v)).join("\n");
 const discs=[1,2,3,4,5,6].map(slot=>{const d=item.discs.find(x=>Number(x.slot)===slot);return d.set+" · 位置 "+slot+"\n主屬性："+mainLabel(slot,d.main)+"\n副屬性："+d.subs.map(subStatSummaryText).join("、")}).join("\n");
 const breakdown=OPT_STATS.map(([id,label])=>{const v=item.scoreBreakdown?.[({cr:"cr_pct",cd:"cd_pct",ap:"ap_flat",pen:"pen_flat"}[id]||id)];return v?label+"："+v.units+" × "+v.weight+" = "+Number(v.contribution).toFixed(2):null}).filter(Boolean).join("；");
 const extra=Object.entries(item.discTotals||{}).filter(([k,v])=>extras[k]&&v).map(([k,v])=>extras[k]+" +"+v+(k==="pen_flat"?"":"%")).join("、");
 return ["絕區零驅動盤配裝結果","角色："+characterName(character),"排名：#"+rank,"套裝："+item.setPair.fourPiece+"（四件）＋"+item.setPair.twoPiece+"（兩件）","啟發式分數："+Number(item.score).toFixed(2),"面板：",stats,"","六件驅動盤：",discs,"","副屬性評分拆解：",breakdown||"—","套裝二件效果："+formatBuildSetBonuses(item),"驅動盤額外屬性："+(extra||"—"),"註：此分數為副屬性權重加總，不是實際傷害或 DPS。"].join("\n");
}
async function copyText(text){
 if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return;}
 const area=document.createElement("textarea");area.value=text;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();const ok=document.execCommand("copy");area.remove();if(!ok)throw new Error("無法複製，請改用手動選取。");
}
function activeOptimizerCharacter(){return state.optimizerMode==="wan"?"wan":state.optimizerCharacter}
function saveOptimizerConfig(){
 const cfg=state.optimizer[activeOptimizerCharacter()],root=$("#optimizer-panel");
 cfg.enabledStats=OPT_STATS.map(x=>x[0]).filter(id=>root.querySelector('[data-enabled="'+id+'"]')?.checked);
  OPT_STATS.forEach(([id])=>{const el=root.querySelector('[data-weight="'+id+'"]');if(el&&!["hp_flat","atk_flat","def_flat"].includes(id))cfg.weights[id]=Number(el.value)||0});
  Object.assign(cfg.weights,window.ZZZOptimizer.calculateFlatSubstatWeights(state.characters[activeOptimizerCharacter()].base,numericWeapon(state.characters[activeOptimizerCharacter()].weapon),cfg.weights));
 cfg.mainStatFilters=cfg.mainStatFilters||{4:"",5:"",6:""};
 [4,5,6].forEach(slot=>{cfg.mainStatFilters[slot]=root.querySelector('[data-main-filter="'+slot+'"]')?.value||""});
 cfg.constraints=Object.fromEntries(PANEL_STATS.map(([id])=>{const old=cfg.constraints[id]||{};return [id,{enabled:!!root.querySelector('[data-constraint-enabled="'+id+'"]')?.checked,min:root.querySelector('[data-constraint-min="'+id+'"]')?.value??old.min??"",max:root.querySelector('[data-constraint-max="'+id+'"]')?.value??old.max??""}]}));
 cfg.includeOtherCharacters=$("#include-other")?.checked||false;
 persist();
}
$("#optimizer-panel").addEventListener("input",e=>{
  if(!e.target.matches("[data-weight]")||["hp_flat","atk_flat","def_flat"].includes(e.target.dataset.weight))return;
  const c=activeOptimizerCharacter(),cfg=state.optimizer[c],root=$("#optimizer-panel");
  const weights={...cfg.weights};
  ["hp_pct","atk_pct","def_pct"].forEach(id=>{const field=root.querySelector('[data-weight="'+id+'"]');if(field)weights[id]=Number(field.value)||0;});
  const calculated=window.ZZZOptimizer.calculateFlatSubstatWeights(state.characters[c].base,numericWeapon(state.characters[c].weapon),weights);
  for(const id of ["hp_flat","atk_flat","def_flat"]){const field=root.querySelector('[data-weight="'+id+'"]');if(field)field.value=calculated[id];}
});
$("#optimizer-panel").addEventListener("change",e=>{
 if(e.target.id==="optimizer-character-select"){saveOptimizerConfig();state.optimizerCharacter=e.target.value;state.optimizerResults=null;renderOptimizer();return;}
 if(e.target.matches("input,select")&&!e.target.matches("[data-weight-name]"))saveOptimizerConfig();
});
document.addEventListener("click",async e=>{
 const removeSetButton=e.target.closest("[data-remove-set]");
  if(removeSetButton){const cfg=state.optimizer[activeOptimizerCharacter()],key=removeSetButton.dataset.removeSet==="four"?"fourPieceSets":"twoPieceSets";cfg[key]=(cfg[key]||[]).filter(name=>name!==removeSetButton.dataset.setName);await persist();renderOptimizer();return;}
 const copyButton=e.target.closest("[data-copy-result]");
 if(copyButton){
  const c=activeOptimizerCharacter(),result=state.optimizerResults?.character===c?state.optimizerResults.result:null;
  const item=result?.results?.[Number(copyButton.dataset.copyResult)];
  if(!item)return;
  try{await copyText(formatBuildForCopy(item,Number(copyButton.dataset.copyResult)+1,c));copyButton.textContent="已複製";setTimeout(()=>{if(copyButton.isConnected)copyButton.textContent="複製配裝文字"},1600);}
  catch(error){alert(error.message||"複製失敗");}
  return;
 }
 const adoptButton=e.target.closest("[data-adopt-result]");
 if(adoptButton){
  const c=activeOptimizerCharacter(),result=state.optimizerResults?.character===c?state.optimizerResults.result:null;
  const item=result?.results?.[Number(adoptButton.dataset.adoptResult)];
  if(!item)return;
  const next={...state.assignments[c]},incoming=item.discs;
  const incomingIds=new Set(incoming.map(d=>d.id));
  const displaced=[];
  for(const [owner,slots] of Object.entries(state.assignments))for(const [slot,id] of Object.entries(slots)){
   if(incomingIds.has(id)&&owner!==c)displaced.push({owner,slot,id});
  }
  const oldCurrent=Object.entries(next).filter(([slot,id])=>!incomingIds.has(id));
  const summary=[];
  if(oldCurrent.length)summary.push("目前角色將更換 "+oldCurrent.length+" 個位置");
  if(displaced.length)summary.push("將從另一角色移出 "+displaced.length+" 件已指派驅動盤");
  const detail=displaced.map(x=>characterName(x.owner)+" 的位置 "+x.slot).join("、");
  if(!confirm("確定採用這組配裝？\n"+(summary.join("；")||"將更新目前角色六個位置")+(detail?"\n需移出的指派："+detail:"")+"\n此操作會直接更新角色指派。"))return;
  const updated=Object.fromEntries(Object.entries(state.assignments).map(([id,slots])=>[id,{...slots}]));
  for(const slots of Object.values(updated))for(const [slot,id] of Object.entries(slots))if(incomingIds.has(id))delete slots[slot];
  updated[c]={};
  for(const d of incoming)updated[c][String(d.slot)]=d.id;
  state.assignments=updated;
  persist();renderAll();
  alert("配裝已採用。");
  return;
 }
 if(e.target.id==="clear-history"){if(!confirm("確定清除所有歷史搜尋紀錄？此操作不會影響角色、配裝或驅動盤庫存。"))return;state.history=[];state.optimizerResults=null;await persist();renderOptimizer();return;}
 const deleteHistory=e.target.closest("[data-delete-history]");
 if(deleteHistory){if(!confirm("確定刪除這筆歷史搜尋紀錄？"))return;state.history=state.history.filter(h=>h.id!==deleteHistory.dataset.deleteHistory);await persist();renderOptimizer();return;}

 if(e.target.id==="compare-history"){
  const ids=[...document.querySelectorAll("[data-compare-history]:checked")].map(x=>x.dataset.compareHistory);
  if(ids.length!==2){alert("請剛好勾選兩筆歷史紀錄。");return;}
  const runs=ids.map(id=>state.history.find(h=>h.id===id));
  if(runs.some(x=>!x)||runs[0].character!==runs[1].character){alert("只能比較同一角色的兩筆有效紀錄。");return;}
  const builds=runs.map(run=>run.result?.results?.[0]||null);
  if(builds.some(x=>!x)){alert("其中一筆紀錄沒有 Top 1 配裝，無法比較。");return;}
  const panelRows=PANEL_STATS.map(([id,label])=>{const a=Number(builds[0].panel?.[id]||0),b=Number(builds[1].panel?.[id]||0),delta=b-a;return '<div class="comparison-stat"><span>'+esc(label)+'</span><b>'+formatPanelStat(id,a)+' → '+formatPanelStat(id,b)+'</b><small>差 '+(delta>0?"+":"")+formatPanelStat(id,delta)+'</small></div>';}).join("");
  const buildCards=builds.map((item,i)=>{
   const run=runs[i],discs=[1,2,3,4,5,6].map(slot=>{const d=item.discs.find(x=>Number(x.slot)===slot);if(!d)return '<div class="comparison-disc"><b>位置 '+slot+'</b><span>資料不完整</span></div>';const main=(MAIN[slot]||[]).find(x=>x[0]===d.main);const subs=(d.subs||[]).map(sub=>{const st=STATS.find(x=>x.id===sub.id);return (st?.name||sub.id)+" +"+(1+Number(sub.count||0));}).join("、");return '<div class="comparison-disc"><b>位置 '+slot+'｜'+esc(d.set)+'</b><span>主屬性：'+esc(main?.[1]||d.main)+'</span><small>'+esc(subs)+'</small></div>';}).join("");
   return '<article class="comparison-build"><h4>方案 '+String.fromCharCode(65+i)+'</h4><p class="muted">'+esc(formatHistoryDateTime(run.createdAt))+' · '+esc(run.config?.weightProfileName||"自訂權重")+'</p><div class="comparison-score">啟發式分數 '+Number(item.score).toFixed(2)+'</div><p><b>'+esc(item.setPair.fourPiece)+'</b>（4件）＋<b>'+esc(item.setPair.twoPiece)+'</b>（2件）</p><div class="comparison-discs">'+discs+'</div></article>';
  }).join("");
  const box=$("#history-comparison");
  box.innerHTML='<div class="comparison-head"><h3>Top 1 配裝比較｜'+characterName(runs[0].character)+'</h3><button type="button" class="small-btn secondary" id="close-history-comparison">收起</button></div><p class="muted">面板差值（A → B）</p><div class="comparison-stats">'+panelRows+'</div><div class="comparison-builds">'+buildCards+'</div><p class="comparison-note">注意：不同權重模板的啟發式分數不可直接互比；面板差值僅反映目前模型計算結果，不代表實際傷害差值。</p>';
  box.hidden=false;box.scrollIntoView({behavior:"smooth",block:"start"});return;
 }
 if(e.target.id==="close-history-comparison"){const box=$("#history-comparison");box.hidden=true;box.innerHTML="";return;}
 const historyButton=e.target.closest("[data-view-history]");
 if(historyButton){const run=state.history.find(h=>h.id===historyButton.dataset.viewHistory);if(run){state.optimizerMode=run.character==="wan"?"wan":"general";if(run.character!=="wan")state.optimizerCharacter=run.character;state.optimizerResults={character:run.character,result:run.result};renderOptimizer();requestAnimationFrame(()=>$("#optimizer-results")?.scrollIntoView({behavior:"smooth",block:"start"}));}return}
 const modeButton=e.target.closest("[data-opt-mode]");
 if(modeButton){saveOptimizerConfig();state.optimizerMode=modeButton.dataset.optMode;if(state.optimizerMode==="general"&&state.optimizerCharacter==="wan")state.optimizerCharacter=Object.keys(state.characters).find(id=>id!=="wan")||"wan";state.optimizerResults=null;renderOptimizer();return}

 if(e.target.id==="cancel-optimizer"){optimizerCancelRequested=true;e.target.disabled=true;$("#optimizer-run-status").textContent="正在停止搜尋…";return;}
 if(e.target.id!=="run-optimizer")return;
 saveOptimizerConfig();
 const c=activeOptimizerCharacter(),cfg=state.optimizer[c],other=c==="wan"?"dan":"wan",base=state.characters[c].base,weapon=state.characters[c].weapon;
 const complete=Object.values(base).every(v=>v!==""&&Number.isFinite(Number(v)))&&Object.values(weapon).some(v=>v!==""&&Number.isFinite(Number(v)));
 if(!complete){alert("請先填妥角色基礎面板與武器額外加成。");return}
 if(!cfg.fourPieceSets.length||!cfg.twoPieceSets.length){alert("請至少選擇一組四件套與兩件套候選。");return}
 if(!cfg.enabledStats.length){alert("請至少啟用一項副屬性權重。");return}
 const assignedOther=new Set(otherIdsFor(c).flatMap(id=>Object.values(state.assignments[id]||{})));
 const excluded=cfg.includeOtherCharacters?[]:[...assignedOther];
 const runButton=$("#run-optimizer"),cancelButton=$("#cancel-optimizer"),status=$("#optimizer-run-status");
 if(window.optimizerBusy)return;
 window.optimizerBusy=true;optimizerCancelRequested=false;runButton.disabled=true;runButton.textContent="搜尋中…";cancelButton.disabled=false;
 document.querySelectorAll("[data-opt-mode],#optimizer-character-select").forEach(x=>x.disabled=true);
 status.textContent="準備搜尋…";
 let result;
 try{
  result=await window.ZZZOptimizer.optimizeAsync({discs:state.discs,character:c,base:Object.fromEntries(Object.entries(base).map(([k,v])=>[k,Number(v)])),weapon:numericWeapon(weapon),fourPieceSets:cfg.fourPieceSets,twoPieceSets:cfg.twoPieceSets,weights:cfg.weights,enabledStats:cfg.enabledStats,constraints:cfg.constraints,mainStatFilters:cfg.mainStatFilters,excludedDiscIds:excluded,topN:3},{
   shouldCancel:()=>optimizerCancelRequested,
   yieldEvery:400,
   onProgress:p=>{status.textContent="搜尋中：套裝組合 "+p.pair+"/"+p.pairCount+"；已評估 "+p.examined+" 組，符合 "+p.passed+" 組。";}
  });
 }catch(error){status.textContent="搜尋發生錯誤："+error.message;return;}
 finally{window.optimizerBusy=false;runButton.disabled=false;runButton.textContent="開始搜尋 Top 3";cancelButton.disabled=true;document.querySelectorAll("[data-opt-mode],#optimizer-character-select").forEach(x=>x.disabled=false);}
 if(result.cancelled){status.textContent="已取消搜尋；未將未完成結果加入歷史紀錄。";return;}
 state.optimizerResults={character:c,result};
 state.history.unshift({id:"run-"+Date.now(),character:c,createdAt:Date.now(),config:JSON.parse(JSON.stringify(cfg)),result:JSON.parse(JSON.stringify(result))});
 state.history=state.history.slice(0,20);await persist();renderOptimizer();requestAnimationFrame(()=>requestAnimationFrame(()=>$("#optimizer-results")?.scrollIntoView({behavior:"smooth",block:"start"})));
});


$("#character-form").addEventListener("submit",async e=>{
 e.preventDefault();
 const name=$("#new-character-name").value.trim();
 if(!name){alert("請輸入角色名稱。");return;}
 const id="custom-"+Date.now();
 const base=Object.fromEntries(["hp","atk","def","cr","cd","ap"].map(key=>[key,$("#new-base-"+key).value]));
 if(Object.values(base).some(v=>v===""||!Number.isFinite(Number(v)))){alert("請完整輸入角色基礎面板。");return;}
 const weapon={baseStat:$("#new-weapon-base-stat").value,baseValue:$("#new-weapon-base-value").value};
 if(weapon.baseValue===""||!Number.isFinite(Number(weapon.baseValue))){alert("請輸入武器基礎數值。");return;}
 for(const key of WEAPON_BONUS_KEYS)weapon[key]="";
 weapon[$("#new-weapon-bonus-key").value]=$("#new-weapon-bonus-value").value||"0";
 state.characters[id]={name,special:false,base,weapon};
 state.assignments[id]={};state.optimizer[id]=DEFAULT_OPTIMIZER_CONFIG(id);
 state.character=id;state.optimizerCharacter=id;state.optimizerMode="general";
 $("#character-dialog").close();e.currentTarget.reset();await persist();renderAll();
});
$("#cancel-character-dialog").addEventListener("click",()=>$("#character-dialog").close());
$("#cancel-character-dialog-bottom").addEventListener("click",()=>$("#character-dialog").close());
load();
