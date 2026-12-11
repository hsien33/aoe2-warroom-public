(()=>{'use strict';
const $=id=>document.getElementById(id);
let data=null,section='civs',visible=18,unitCategory='弓兵',counterCivChoices=null,selectedUnitId=null;
const UNIT_GROUPS=['弓兵','騎兵','步兵','堡兵','攻城器','海上單位','其他'];
const UNIT_IDS={
 '弓兵':[4,5,6,7,8,11,24,39,46,73,185,474,492,530,557,559,561,763,765,827,829,866,868,873,875,1007,1009,1126,1128,1129,1131,1155,1231,1233,1260,1759,1761,1800,1802,1911,1952,1959,1961,1968,1970,2579,2581,2700,2701],
 '騎兵':[38,40,207,239,282,283,553,556,558,771,773,329,330,441,448,546,569,755,757,869,871,876,878,886,887,1010,1012,1132,1134,1225,1227,1228,1230,1234,1236,1254,1255,1263,1370,1372,1655,1657,1707,1751,1753,1755,1803,1805,1813,1901,1903,1908,1910,1944,1946,1949,1951,2569,2571],
 '步兵':[25,41,74,75,77,93,232,281,291,531,534,554,555,560,358,359,473,567,692,694,725,726,751,752,753,759,761,879,881,882,1013,1015,1016,1018,1123,1125,1658,1659,1660,1661,1699,1701,1703,1735,1737,1741,1743,1747,1749,1786,1787,1788,1790,1792,1793,1811,1920,1922,1974,2550,2552,2554,2562,2564,2566,2568,2582,2584,2586,2587,2588,2703,2704,2705,2706,2708,2709,2711,2712],
 '攻城器':[36,279,280,331,422,440,542,548,550,588,1001,1003,1105,1120,1122,1258,1704,1706,1709,1744,1746,1904,1907,1923,1942,1962],
 '海上單位':[13,17,21,250,420,442,527,528,529,532,533,539,545,691,831,832,1004,1006,1103,1104,1302,1750,1795,1948,2626,2627,2628,2633]
};
const UNIT_COMMON=new Set([4,5,6,7,13,17,21,24,36,38,39,74,75,77,83,93,279,280,283,329,330,331,358,359,420,422,440,441,442,448,473,474,492,527,528,529,532,539,542,545,546,548,550,567,569,588,691,751,752,753,1103,1104,1105,1132,1134,1155,1258,1370,1372,1744,1746,1786,1787,1788,1793]);
const UNIT_ID_GROUP=new Map(Object.entries(UNIT_IDS).flatMap(([group,ids])=>ids.map(id=>[id,group])));
function unitType(item){return UNIT_ID_GROUP.get(Number(item.id))||'其他';}
function isCivilizationUnit(item){return !UNIT_COMMON.has(Number(item.id))&&unitType(item)!=='其他';}
function el(tag,text,cls){const out=document.createElement(tag);if(text!==undefined)out.textContent=String(text);if(cls)out.className=cls;return out;}
function image(url,name){if(!url)return null;const node=document.createElement('img');node.src=url;node.alt=name+' 圖示';node.loading='lazy';node.decoding='async';node.width=60;node.height=60;node.addEventListener('error',()=>{node.remove();},{once:true});return node;}
function list(items){const ul=el('ul');for(const entry of items||[]){if(typeof entry==='string'&&entry.trim())ul.append(el('li',entry));}return ul;}
// Select counter units from the ranked civilization's actual age-specific tech tree.
// Stable POV labels: never make a reader infer who owns which army.
// Explicit *side-owned* icons, validated against SiegeEngineers AoE2 DE unit IDs.
// Never infer perspective from the deprecated mixed item.icons array.
const COUNTER_SIDES={
 scouts_against_spears:[[['unit',448,'斥候騎兵（肉馬）']],[['unit',93,'長槍兵']]],
 archers_against_skirmishers:[[['unit',4,'弓兵']],[['unit',7,'矛兵']]],
 knights_against_pikes:[[['unit',38,'騎士']],[['unit',358,'重裝長槍兵']]],
 knights_against_camels:[[['unit',38,'騎士']],[['unit',329,'駱駝騎兵']]],
 imperial_cavalry_vs_halberdiers:[[['unit',283,'重裝騎士']],[['unit',359,'戟兵']]],
 crossbows_against_mangonel:[[['unit',24,'弩兵']],[['unit',280,'輕型投石車']]],
 enemy_castle_trebuchets:[[['building',82,'我方城堡']],[['unit',331,'敵方巨型投石機']]],
 goth_huskarls:[[['unit',4,'弓兵']],[['unit',41,'哥德衛隊']]],
 monks_against_knights:[[['unit',38,'騎士']],[['unit',125,'僧侶']]],
 elephants_and_expensive_units:[[['unit',358,'重裝長槍兵（守軍）']],[['unit',1132,'戰象']]],
 raids_while_booming:[[['unit',83,'採金村民']],[['unit',38,'敵方騎士']]],
 team_2v2_unit_mix:[[['unit',38,'我方騎士'],['unit',4,'隊友弓兵']],[['unit',93,'敵方長槍兵'],['unit',7,'敵方矛兵']]],
 trebuchet_timing:[[['building',82,'我方城堡']],[['unit',331,'敵方巨型投石機']]]
};
function counterRoles(item){
 const sides=COUNTER_SIDES[item.key];if(!sides)return null;
 const row=el('div',undefined,'counter-roles');
 for(const [index,label] of [[0,'我方｜使用／防守'],[1,'敵方｜來襲／對戰']]){
  const side=el('div',undefined,'counter-side');side.append(el('strong',label));
  for(const [type,id,name] of sides[index]){
   const unit=el('div',undefined,'counter-side-unit');
   const url='./aoe_verified_icons/'+(type==='building'?'buildings':'units')+'/'+id+'.png';
   const portrait=image(url,name);if(portrait)unit.append(portrait);
   unit.append(el('span',name,'counter-unit-name'));side.append(unit);
  }
  row.append(side);
 }
 return row;
}
// Read-only coaching scenarios. The example unit counts are illustrative, not guaranteed trades.
const COUNTER_SCENARIOS={
 scouts_against_spears:[
 ['少量落單｜敵方只有 1 隻長槍','我方已有 3–4 隻健康肉馬、敵方沒有援軍或 TC 火力：可以試著從兩側包圍集火，並拉走被打到殘血的肉馬；也可以直接繞過，優先攻擊村民。不要把這寫成無損必勝。'],
 ['我方兵力優勢｜約 5–6 隻肉馬對 1–2 隻長槍','先把長槍引開、分散，再集中打孤立的一隻；血量不佳或敵方增援時立即撤退。多兩三倍肉馬不代表值得正面損兵。'],
 ['敵方防線成形｜長槍約 6–8 隻以上或多處有槍','停止肉馬硬衝。肉馬改探另一側金礦／木材；如果所有外露資源都守住，已有射箭場就出弓兵射槍，否則評估補射箭場或存資源升城。'],
 ['敵方混兵或有 TC 掩護','即使長槍只有一兩隻，也不要衝進弓兵、箭塔或 TC 火力。先用斥候探另一側，尋找沒有護衛的採集村民。']
 ],
 archers_against_skirmishers:[
 ['少量落單｜敵方只有 1–2 隻矛兵','弓兵先保持距離，不要站著和矛兵對射。若已有肉馬，可從側面直接處理矛兵；否則繞路找外露村民，暫時不需為一兩隻矛兵開新產線。'],
 ['我方兵力明顯較多｜弓兵約為矛兵兩倍以上','先觀察矛兵有無升級和護衛。兵數多不等於弓兵打矛兵划算；可集火孤立單位，但不宜在對方有足夠矛兵時硬換。'],
 ['敵方成群｜約 8–10 隻矛兵以上','若有馬廄，讓斥候／輕騎兵負責壓矛兵，弓兵改打對面長槍或村民。城堡時代沒有騎兵路線時，可由投石車配護衛處理密集矛兵。'],
 ['矛兵與長槍混編','先用弓兵射長槍、騎兵才從側面打矛兵；切勿讓騎兵直接衝進敵方長槍前排。']
 ],
 knights_against_pikes:[
 ['少量落單｜敵方只有 1–2 隻重裝長槍','騎士先繞過去打村民。如果有好幾隻滿血騎士且能孤立一隻，才考慮集火短打；不必因此立刻蓋射箭場。'],
 ['我方兵力優勢｜騎士約為槍兵兩倍以上','仍先看升級、血量、地形和敵方援軍。可以包孤立槍兵，但不要讓騎士在狹口同時吃多隻重裝長槍的額外傷害。'],
 ['槍兵約 8–10 隻以上並守住礦區','停止正面騎士交換。已有射箭場就升弩兵射槍；沒遠程產線、經濟足夠時用弩砲清槍，騎士負責護衛和切村民。'],
 ['20 隻以上重裝長槍／配牆與攻城','不要繼續單一騎士產線硬打。建立穩定弩兵或弩砲火力，視野確認有無敵方投石車與城堡後再推；騎士可轉為側翼騷擾。']
 ],
 imperial_cavalry_vs_halberdiers:[
 ['少量戟兵｜只有 1–2 隻落單','重裝騎士／遊俠可以繞過戟兵打村民；別為了清少數戟兵，拿高成本騎兵做不划算的換兵。'],
 ['我方有明顯兵力優勢｜重騎兵約兩倍以上','只在能孤立戟兵、對方無增援和防禦火力時考慮短打。即使數量較多，也要考慮資源交換，並非重騎兵一定划算。'],
 ['戟兵約 8–10 隻以上','讓重騎兵撤開、遠程兵站後排清戟兵；科技樹允許時優先利用現有火槍兵、強弩兵或弩砲，不硬用遊俠衝正面。'],
 ['戟兵約 20 隻以上，已成完整防線','不要持續純遊俠對戟兵。維持遠程清戟與前排護衛，再用重騎兵繞側翼；敵人有投石車時，先保護遠程軍。']
 ],
 knights_against_camels:[
 ['少量駱駝｜只有 1–2 隻孤立','騎士先繞另一側資源，健康騎士有明顯優勢才短打；駱駝有反騎兵加成，不需要為小交戰硬換。'],
 ['駱駝數量接近騎士','停止長時間正面互打，已有重裝長槍可站前排處理駱駝，騎士改找村民。'],
 ['駱駝約 8–10 隻以上','兵營升重裝長槍並保護主力，也可用已集結的弩兵支援；別持續單一馬廄騎士硬接。'],
 ['駱駝成群且有弓兵護衛','槍兵先擋駱駝、自己的遠程兵打對方弓兵，騎士保留側翼機動；避免一支兵種同時扛兩種剋制。']
 ],
 crossbows_against_mangonel:[
 ['單台投石車、護衛不足','弩兵立即分兩隊橫向移動；若已有騎士／輕騎兵，可繞側翼切入投石車，勿讓弩兵站著吃第一發。'],
 ['我方弩兵很多','大量弩兵仍會被投石車範圍傷害，一律先分散，不用兵數優勢判斷可以硬吃炮彈。'],
 ['對方已有 2–3 台投石車','優先用自己的投石車對轟，或用騎兵找缺口切入；弩兵退開，不把全部弩兵排成一團。'],
 ['投石車有長槍護衛','先用弩兵射護衛長槍，確認騎兵進場路線安全後才切投石車；不急著送騎兵。']
 ],
 enemy_castle_trebuchets:[
 ['單台巨投且護衛少','偵查敵方巨投位置，現有騎士／輕騎兵可從側翼切巨投；同時不要讓主力撞城堡箭火。'],
 ['我方機動兵明顯占優','先清巨投旁的戟兵或駱駝護衛，再衝巨投；沒有安全路線時勿只因兵多就硬闖。'],
 ['多台巨投一起拆堡','不能側切時，升帝後以己方巨投或火砲對轟並守關鍵城堡；單靠遠處衝車趕來通常太慢。'],
 ['巨投有城堡與戟兵護衛','先守關鍵通道，使用遠距攻城或繞路切資源；別讓騎兵在戟兵與城堡火力下硬換。']
 ],
 goth_huskarls:[
 ['少量哥德衛隊','若已有裝甲步兵，可用近戰兵去接戰；純弩兵先拉開，避免一直射高抗箭兵。'],
 ['己方步兵已能形成前排','裝甲步兵走前面處理哥德衛隊，弓兵留後方射敵方其他兵；不要強迫全部兵都轉遠程。'],
 ['哥德衛隊開始成群','追加可持續生產的近戰步兵；帝王時代有火槍兵科技的文明可配近戰護衛射步兵群。'],
 ['哥德衛隊配戟兵或攻城','先分辨哪一種兵在威脅主力，近戰兵與遠程火力分工，避免騎兵硬衝戟兵。']
 ],
 monks_against_knights:[
 ['只有 1 位僧侶落單','騎士先退開招降距離；已有輕騎兵可側切，或讓弩兵集火無護衛僧侶。'],
 ['我方騎士兵數占優','不要把多隻昂貴騎士同時送進招降區；從側邊逼走僧侶，確認護衛與退路後再出擊。'],
 ['敵方有多位僧侶','讓輕騎兵或遠程兵負責清僧侶；騎士保留距離，先不要深入僧侶防線。'],
 ['僧侶與長槍／城堡混編','騎兵先躲長槍，弩兵清長槍與僧侶，再由騎兵繞側翼；避免直接正面送騎士。']
 ],
 elephants_and_expensive_units:[
 ['少量敵方戰象','優先讓僧侶找安全招降位置，兵營長槍掩護，不用騎士正面硬換高血量象兵。'],
 ['我方兵力優勢','不要只按兵數決定；象兵血量和傷害很高。槍兵站前、僧侶在後方招降更划算。'],
 ['敵方戰象已成群','城堡時代補重裝長槍兵形成前排，僧侶在後方找機會招降；戟兵是帝王時代的升級，不能在城堡時代就要求生產。'],
 ['象兵搭配遠程兵或攻城','先偵查敵方支援，槍兵防象兵、另一組主力處理敵方遠程；別讓僧侶裸露在弓兵火力下。']
 ],
 raids_while_booming:[
 ['1–3 隻敵方騎兵騷擾金礦','受攻村民先撤到 TC 或短牆後；若已有少量長槍兵，就調到礦口，先保村民不急著追殺。'],
 ['我方守軍明顯較多','只在礦區附近攔截敵騎兵，不讓追擊把守軍帶離暴露經濟；村民仍先撤退。'],
 ['敵方約 8–10 隻騎兵','先集中重裝長槍守礦與農田缺口，村民撤到 TC；不要再開沒有護衛的遠處 TC。'],
 ['20 隻以上騎兵／多路同時騷擾','先保住主經濟和生村，放棄一時守不住的遠端農田；用槍兵、牆與現有騎兵分區攔截，待敵軍散開再恢復採集。']
 ],
 team_2v2_unit_mix:[
 ['對方只有少量防守兵','我方騎兵與隊友弓兵一起打同一處外露資源；騎兵清敵矛兵，弓兵射敵長槍。'],
 ['我方兩人軍隊合計有優勢','先在安全處集合再進場，讓騎兵走前、弓兵在後，切勿兩個人分批送進對方雙人聯軍。'],
 ['敵方兵力開始成群','確認對面主力是長槍、矛兵還是騎士，兩人分工補對應反制，不要都追加同一種被剋的兵。'],
 ['對方雙人混編並帶攻城','先確認攻城威脅與護衛，用己方騎兵找攻城缺口、弓兵清槍；必要時兩人一起回防，不分兵硬換。']
 ],
 trebuchet_timing:[
 ['敵方剛出第一台巨投','先探護衛與側路；有騎兵能切就先清護衛後打巨投，不要無視它繼續衝車攻堡。'],
 ['我方已經有機動兵優勢','先選安全路線切巨投；若敵方有戟兵或城堡保護，別因兵數占優就送騎兵。'],
 ['敵方巨投與護衛已成群','守住主城堡，升帝後以己方巨投或火砲對轟，部隊先保護攻城器。'],
 ['敵方巨投在城堡後方','從安全位置遠距對轟或轉打外露資源迫使對手分兵，避免慢衝車走全圖去救堡。']
 ]
};
function counterSituationPanel(item){
 const panel=el('section',undefined,'counter-situation-list');
 panel.append(el('h3','實戰遇到這幾種情況，直接照著做'));
 const rows=COUNTER_SCENARIOS[item.key]||[];
 for(const [situation,action] of rows){const block=el('div',undefined,'counter-situation-row');block.append(el('h4',situation),el('p',action));panel.append(block);}
 return panel;
}
// The scenario's era is intrinsic; players select only their civilization.
const COUNTER_SCENARIO_AGE={
 scouts_against_spears:2,archers_against_skirmishers:2,knights_against_pikes:3,
 knights_against_camels:3,imperial_cavalry_vs_halberdiers:4,crossbows_against_mangonel:3,enemy_castle_trebuchets:4,
 goth_huskarls:3,monks_against_knights:3,elephants_and_expensive_units:3,
 raids_while_booming:3,team_2v2_unit_mix:2,trebuchet_timing:4,
 imperial_cavalry_vs_halberdiers:4
};
function counterAgeForCard(key){return COUNTER_SCENARIO_AGE[key]||3;}
function counterAgeLabel(key){return ({2:'封建',3:'城堡',4:'帝王'})[counterAgeForCard(key)];}
function civCounterOptions(key){
 const civ=$('counter-civ').value,age=String(counterAgeForCard(key));
 if(!civ||!counterCivChoices)return null;
 return counterCivChoices.civs?.[civ]?.ages?.[age]?.[key]||[];
}
function renderCounterSpecific(item,article){
 const panel=el('div',undefined,'counter-specific');
 const age=counterAgeForCard(item.key);
 if(!counterCivChoices){panel.append(el('p','正在載入文明科技樹…','counter-missing'));article.append(panel);return;}
 const options=civCounterOptions(item.key);
 if(!options?.length){
  panel.append(el('p','此文明在目前時代沒有可確認的反制生產方案。先撤離受攻擊的村民或主力，避免硬換，並檢查時代與科技樹。','counter-missing'));
  article.append(panel);return;
 }
 for(let i=0;i<options.length;i++){
  const choice=options[i],block=el('div',undefined,'practical-choice '+(i===0?'is-best':''));
  block.append(el('h3',(['archers_against_skirmishers','knights_against_pikes','imperial_cavalry_vs_halberdiers'].includes(item.key)?(i===0?'可考慮的轉兵':'另一條可用兵線'):(i===0?'可用的反制兵種':'另一種反制兵種'))));
  const heading=el('div',undefined,'counter-unit-title');
  if(choice.image){const thumb=image(choice.image,choice.unitName);if(thumb)heading.append(thumb);}
  const text=el('span');text.append(el('b',choice.unitName),el('small','｜'+choice.building));heading.append(text);block.append(heading);
  block.append(el('p',choice.action));
  const link=el('a','查看這個兵種需要多少農田、木材與黃金','counter-economy-link');
  const params=new URLSearchParams({civ:$('counter-civ').value,age:{2:'feudal',3:'castle',4:'imperial'}[counterAgeForCard(item.key)],all:'1',l:`83x1,${choice.unitId}x1`});
  link.href='./economy_lab.html?'+params.toString();
  block.append(link);panel.append(block);
 }
 panel.prepend(el('p','可轉兵選項：依所選文明在本題時代可生產的兵種，是否轉兵先看上面的情境。','counter-missing'));
if(options.length<2)panel.append(el('p','目前科技樹只找到一種符合此戰況的生產選擇，不會另列無法生產的兵種。','counter-missing'));
 article.append(panel);
}
function setupCounterCivs(){
 const select=$('counter-civ');if(!select||!counterCivChoices)return;
 const entries=Object.entries(counterCivChoices.civs).sort((a,b)=>a[1].name.localeCompare(b[1].name,'zh-Hant'));
 for(const [slug,c] of entries){const opt=el('option',c.name);opt.value=slug;select.append(opt);}
 const query=new URLSearchParams(location.search);
 const civ=query.get('counterCiv');if(civ&&counterCivChoices.civs[civ]){select.value=civ;section='counters';}
 if(query.has('counterAge')){query.delete('counterAge');history.replaceState(null,'',location.pathname+(query.toString()?'?'+query.toString():'')+location.hash);}

 if(section==='counters')render();
}
function counterControlsChanged(){
 const query=new URLSearchParams(location.search);
 if($('counter-civ').value){query.set('counterCiv',$('counter-civ').value);query.delete('counterAge');}
 else{query.delete('counterCiv');query.delete('counterAge');}
 history.replaceState(null,'',location.pathname+(query.toString()?'?'+query.toString():'')+location.hash);
 visible=18;render();
}
function civNames(items){const ul=el('ul');for(const raw of items||[]){if(typeof raw!=='string'||!raw.trim())continue;const split=raw.indexOf(String.fromCharCode(10));const li=el('li');li.append(el('span',split<0?raw:raw.slice(0,split),'civ-item-zh'));li.append(el('span',split<0?'—':raw.slice(split+1),'civ-item-en'));ul.append(li);}return ul;}
// Raw combat facts are extracted from the game's attack and armour classes.
// A positive bonus is NOT a guaranteed counter or total HP damage.
function unitCombat(id){return data?.unit_combat?.units?.[String(id)]||null;}
function combatClassName(id){const v=data?.unit_combat?.class_labels?.[String(id)];return v?(v.zh+' / '+v.en):('類別 '+id+' / Class '+id);}
function bonusVs(attacker,target){
 if(!attacker||!target)return [];
 const armour=new Map((target.armours||[]).map(v=>[v.class_id,v.amount]));
 return (attacker.bonus||[]).filter(v=>armour.has(v.class_id))
  .map(v=>({class_id:v.class_id,raw:v.amount,effective:Math.max(0,v.amount-armour.get(v.class_id))}))
  .filter(v=>v.effective>0);
}
function appendBonusTargets(parent,title,rows,empty){
 const group=el('section',undefined,'unit-match-group');group.append(el('h4',title));
 if(!rows.length){group.append(el('p',empty,'unit-note'));parent.append(group);return;}
 const grid=el('div',undefined,'unit-match-grid');
 for(const entry of rows){
  const item=entry.unit,tag=el('div',undefined,'unit-match-item');
  const pic=image(item.image,item.name_zh||item.name_en);if(pic)tag.append(pic);
  const names=el('span',undefined,'unit-match-copy');
  names.append(el('strong',item.name_zh||item.name_en));
  if(item.name_en)names.append(el('small',item.name_en));
  const value=el('span','+'+entry.total,'unit-match-value');
  const classText=entry.hits.map(h=>combatClassName(h.class_id).split(' / ')[0]).join('＋');
  value.title='基礎類別加成（已扣除目標類別護甲） / Snapshot effective bonus: '+classText;
  value.setAttribute('aria-label','對 '+classText+' 預估有效加成 +'+entry.total+'');
  tag.append(names,value);grid.append(tag);
 }
 group.append(grid);parent.append(group);
}
function combatSummary(item,self,attackRows,incomingRows){
 const name=String(item.name_en||'').trim();
 const isKnightLine=['Knight','Cavalier','Paladin'].includes(name);
 if(isKnightLine)return {
  threat:'怕：長槍兵系、駱駝兵系。',
  edge:'擅長：追擊落單弓兵、騷擾村民（靠速度與近戰，不是隱藏攻擊加成）。'
 };
 const useful=[5,8,15,27,30,28,1,20,17,11,26,23];
 const bonus=(self.bonus||[]).filter(v=>useful.includes(v.class_id)).slice(0,3);
 const strongest=incomingRows.filter(v=>v.isCommon).slice(0,2);
 return {
  threat:strongest.length?'要防：'+strongest.map(v=>v.unit.name_zh||v.unit.name_en).join('、')+'（對本兵有額外加成）。':'要防：目前尚無足夠證據可直接判定常見剋制兵種。',
  edge:bonus.length?'擅長打：'+bonus.map(v=>combatClassName(v.class_id).split(' / ')[0]).join('、')+'（具有類別加成）。':'擅長打：請依移動速度、射程和兵力搭配判斷。'
 };
}
function unitCombatPanel(item){
 const panel=el('div',undefined,'unit-combat-panel');
 const self=unitCombat(item.id);
 if(!self){panel.append(el('p','此單位尚無可核對的攻擊與護甲類別數值。','unit-note'));return panel;}
 const others=(data?.units||[]).filter(v=>String(v.id)!==String(item.id));
 function entries(incoming){
  const result=[];
  for(const other of others){
   const hits=incoming?bonusVs(unitCombat(other.id),self):bonusVs(self,unitCombat(other.id));
   if(!hits.length)continue;
   const total=hits.reduce((sum,h)=>sum+h.effective,0);
   result.push({unit:other,hits,total,isCommon:!isCivilizationUnit(other)});
  }
  return result.sort((a,b)=>Number(b.isCommon)-Number(a.isCommon)||b.total-a.total||String(a.unit.name_en).localeCompare(String(b.unit.name_en)))
   .filter((entry,index,array)=>array.findIndex(x=>x.unit.name_en===entry.unit.name_en&&x.unit.name_zh===entry.unit.name_zh)===index);
 }
 const attackRows=entries(false),incomingRows=entries(true);
 const summary=combatSummary(item,self,attackRows,incomingRows);
 const quick=el('div',undefined,'unit-combat-quick');
 quick.append(el('p',summary.threat,'unit-combat-threat'));
 quick.append(el('p',summary.edge,'unit-combat-edge'));
 panel.append(quick);
 const bonus=(self.bonus||[]).filter(b=>b.amount>0);
 if(bonus.length){
  const line=el('div',undefined,'unit-bonus-line');
  line.append(el('strong','額外攻擊 / Bonus damage'));
  const useful=[5,8,15,27,30,28,1,20,17,11,26,23];
  const ordered=[...bonus].sort((a,b)=>Number(useful.includes(b.class_id))-Number(useful.includes(a.class_id))||b.amount-a.amount);
  for(const b of ordered){
   const chip=el('span',undefined,'unit-bonus-mini');
   chip.append(el('span',combatClassName(b.class_id).split(' / ')[0]));
   chip.append(el('b','+'+b.amount));
   line.append(chip);
  }
  panel.append(line);
 }
 const isKnightLine=['Knight','Cavalier','Paladin'].includes(String(item.name_en||'').trim());
 function compactRows(rows,against){
  if(!isKnightLine||!against)return rows.slice(0,6);
  const preferred=['Halberdier','Pikeman','Spearman','Heavy Camel Rider','Camel Rider'];
  const selected=preferred.map(name=>rows.find(r=>r.unit.name_en===name)).filter(Boolean);
  return selected.length>=3?selected:rows.slice(0,6);
 }
 appendBonusTargets(panel,'打我有加成 / Bonus against me',compactRows(incomingRows,true),'目前資料沒有可直接對照的常見攻擊加成。');
 if(attackRows.length)appendBonusTargets(panel,'我打誰有加成 / My bonus targets',compactRows(attackRows,false),'');
 const statline=el('p',undefined,'unit-combat-statline');
 const display=[['基礎 HP',self.hp],['基礎攻擊',self.attack],['基礎近防',self.melee_armor],['基礎遠防',self.pierce_armor]];
 statline.textContent=display.filter(([,value])=>value!==null&&value!==undefined).map(([label,value])=>label+' '+value).join(' · ');
 panel.append(statline);
 panel.append(el('small','傷害與護甲顯示單位的基礎數值；科技與文明效果可調整實際傷害。'));
 return panel;
}
function card(item,key){
const article=el('article',undefined,'entry');
const heading=el('div',undefined,'heading'),pic=image(item.image,item.name||item.title||item.enemy);if(pic){if(item.image_source)pic.title='圖示來源：'+item.image_source+'（已按節點索引對照）';heading.append(pic);}
const label=el('div');
const labelZh=item.name_zh||item.name||item.title||item.enemy||'';
const labelEn=item.name_en||'';
const headingTitle=el('h2');
headingTitle.append(el('span',labelZh,'entry-name-zh'));
if(labelEn && labelEn!==labelZh)headingTitle.append(el('span',labelEn,'entry-name-en'));
label.append(headingTitle);
if(item.type && key!=='civs')label.append(el('small',item.type));
heading.append(label);article.append(heading);
if(key==='tactics100'){
article.append(el('span','第 '+item.number+' 項 · '+(item.category_display||item.category),'tactics-index'));
const focusButton=el('button','加入下一場練習','tactic-focus-button');
focusButton.type='button';focusButton.dataset.tacticFocus=item.id;article.append(focusButton);
article.append(el('p',item.situation,'tactic-situation'));
for(const [heading,value] of [['首選做法',item.best||item.action],['次選做法',item.second],['立即操作',item.steps]]){
 if(!value)continue;
 const block=el('div',undefined,'practical-choice '+(heading==='首選做法'?'is-best':''));
 block.append(el('h3',heading),el('p',value));article.append(block);
}
if(item.avoid){const details=el('div',undefined,'practical-extra always-visible-mistake');details.append(el('h3','常見錯誤'),el('p',item.avoid));article.append(details);}
if(item.evidence){const details=el('details',undefined,'tactic-evidence');details.append(el('summary','賽後怎麼檢查'));details.append(el('p',item.evidence));article.append(details);}
const related=item.related_learning||{};
const relatedItems=[
 ['path','五場循序訓練','path'],
 ['manual','閱讀進階戰術手冊','manual'],
 ['drill','練習情境決策題','drill']
];
const relatedBox=el('div',undefined,'tactic-related');
for(const [key,title,param] of relatedItems){
 const id=related[key];
 if(typeof id!=='string'||!/^[a-z][a-z0-9-]{0,60}$/.test(id))continue;
 const link=el('a',title,'counter-drill-link');
 link.href='./knowledge.html?'+param+'='+encodeURIComponent(id);
 relatedBox.append(link);
}
if(relatedBox.childNodes.length){
 article.append(el('h3','相關學習｜從這項戰況繼續練'));
 article.append(relatedBox);
}
article.append(el('small','查看同主題練習，熟悉實戰時的操作順序。'));
}else if(key==='manual'){
article.append(el('small',(item.level||'')+' · '+(item.stage||'')+' · '+(item.map||'')));
for(const [heading,value] of [['什麼時候用？',item.trigger],['第一步做什麼？',item.first],['下一個決策',item.decision],['不要犯的錯',item.dont],['復盤可核對的證據',item.evidence],['五場驗收',item.five]]){
 if(value){article.append(el('h3',heading));article.append(el('p',value));}
}
if(typeof item.drill_id==='string'&&/^[a-z][a-z0-9-]{0,60}$/.test(item.drill_id)){
 const link=el('a','立即練習這個決策 →','counter-drill-link');
 link.href='./knowledge.html?drill='+encodeURIComponent(item.drill_id);article.append(link);
}
}else if(key==='civs'){
// Civ overview is deliberately independent from battle-situation categories.
// Show every civilization at once; one click expands its entire reference panel.
article.classList.add('civilization-card');
const trigger=el('button',undefined,'civ-trigger');
trigger.type='button';trigger.setAttribute('aria-expanded','false');
trigger.setAttribute('aria-label','展開 '+labelZh+' / '+labelEn+' 文明介紹');
heading.classList.add('civ-heading');trigger.append(heading);
const hint=el('span',item.type||'文明','civ-brief');
const unitSummary=el('div',undefined,'civ-unit-brief');
const unitLabel=el('span','特殊兵種','civ-unit-label');unitSummary.append(unitLabel);
if(item.unique_unit_icons?.length){
 for(const unit of item.unique_unit_icons.slice(0,4)){
  const chip=el('span',undefined,'civ-unique-unit');
  const img=image(unit.image,unit.name);if(img)chip.append(img);
  chip.append(el('span',unit.name));unitSummary.append(chip);
 }
}else{
 unitSummary.append(el('span',(item.unique_units?.length?'查看特殊兵種':'此文明無專屬兵種'),'civ-unit-none'));
}
const affordance=el('span','查看詳細資訊 ＋','civ-open-hint');
trigger.append(hint,unitSummary,affordance);
const full=el('div',undefined,'civ-full');full.hidden=true;
if(item.name_zh_verified===false)full.append(el('p','','civ-translation-note'));
const options=[['文明加成',item.bonuses],['特殊單位',item.unique_units],['特殊科技',item.unique_techs],['團隊加成',item.team_bonus]];
for(const [title,values] of options){
 if(!values?.length)continue;
 const group=el('section',undefined,'civ-detail-group');
 group.append(el('h3',title),(title==='特殊單位'||title==='特殊科技')?civNames(values):list(values));full.append(group);
}
article.replaceChildren(trigger,full);
trigger.addEventListener('click',()=>{
 const willOpen=full.hidden;
 for(const other of document.querySelectorAll('.civilization-card.is-expanded')){
  if(other!==article){other.classList.remove('is-expanded');const panel=other.querySelector('.civ-full');const btn=other.querySelector('.civ-trigger');const hint=other.querySelector('.civ-open-hint');if(panel)panel.hidden=true;if(btn)btn.setAttribute('aria-expanded','false');if(hint)hint.textContent='查看詳細資訊 ＋';}
 }
 full.hidden=!willOpen;article.classList.toggle('is-expanded',willOpen);
 trigger.setAttribute('aria-expanded',String(willOpen));
 affordance.textContent=willOpen?'收起完整介紹 −':'查看詳細資訊 ＋';
});
}else if(key==='playbook'){
article.append(el('p',item.beginner));article.append(el('small',item.advanced));
}else if(key==='counters'){
const sideRow=counterRoles(item);if(sideRow)article.append(sideRow);
article.append(el('small','本題時代：'+counterAgeLabel(item.key)+'（自動設定）'));
article.append(counterSituationPanel(item));
if($('counter-civ').value){
 const c=counterCivChoices?.civs?.[$('counter-civ').value];
 const wrongScout=item.key==='scouts_against_spears'&&c?.scoutCavalryAvailable===false;
 const wrongHeavy=item.key==='imperial_cavalry_vs_halberdiers'&&c?.heavyCavalryAvailable===false;
 if(wrongScout||wrongHeavy){article.append(el('p','所選文明沒有本題的主要騎兵產線，這張情境不適用。請看其他問題或更換文明。','counter-missing'));}
 else renderCounterSpecific(item,article);
}
if(item.problem){const more=el('div',undefined,'practical-extra always-visible-mistake');more.append(el('h3','常見錯誤'),el('p',item.problem));article.append(more);}
if(typeof item.practice_drill_id==='string' && /^[a-z][a-z0-9-]{0,60}$/.test(item.practice_drill_id)){
 const link=el('a','用這個兵種情境練習決策 →','counter-drill-link');
 link.href='./knowledge.html?drill='+encodeURIComponent(item.practice_drill_id);
 article.append(link);
}
}else if(key==='build_orders'){
article.append(el('small',(item.difficulty||'')+' · '+(item.maps||'')));
article.append(el('h3','這套開局的目的'),el('p',item.goal||''));
const steps=el('ol');for(const text of item.sequence||[])steps.append(el('li',text));
article.append(el('h3','簡明流程'),steps,el('h3','何時轉型？'),el('p',item.decision||''),
el('h3','怎麼核對？'),el('p',item.verify||''));
}else if(key==='units'){
// Every unit is fully readable at a glance: no expansion, no pagination.
article.classList.add('unit-card','unit-card-flat');
article.append(el('span',isCivilizationUnit(item)?'文明特色 · '+unitType(item):'通用兵種 · '+unitType(item),'unit-origin'));
if(item.cost&&typeof item.cost==='object'){
 const costs=el('div',undefined,'unit-resource-costs');
 const resources={Food:['🍖','食物'],Wood:['🪵','木材'],Gold:['🪙','黃金'],Stone:['🪨','石頭']};
 for(const [key,value] of Object.entries(item.cost)){
  const spec=resources[key],pill=el('span',undefined,'resource-pill');
  if(spec){const icon=el('span',spec[0],'resource-icon');icon.setAttribute('role','img');icon.setAttribute('aria-label',spec[1]);icon.title=spec[1];pill.append(icon);}
  else pill.append(el('span',key+' '));
  pill.append(el('strong',value));costs.append(pill);
 }
 article.append(costs);
}
if(typeof item.seconds==='number')article.append(el('p','⏱ '+item.seconds+' 秒','unit-train-time'));
const btn=el('button','查看克制、弱點與傷害加成 →','unit-combat-button');
btn.type='button';btn.setAttribute('aria-expanded','false');
btn.setAttribute('aria-label','查看 '+labelZh+' '+labelEn+' 的兵種反制數據');
const detail=el('div',undefined,'unit-combat-detail');detail.hidden=true;
btn.addEventListener('click',()=>{
 const opening=detail.hidden;
 if(opening && !detail.childNodes.length)detail.append(unitCombatPanel(item));
 detail.hidden=!opening;
 article.classList.toggle('is-combat-open',opening);
 btn.setAttribute('aria-expanded',String(opening));
 btn.textContent=opening?'收起反制分析 ↑':'查看克制、弱點與傷害加成 →';
});
article.append(btn,detail);
}else{
if(item.cost&&typeof item.cost==='object'){
const costs=el('div',undefined,'costs');for(const [resource,value] of Object.entries(item.cost)){costs.append(el('span',resource+' '+value));}article.append(costs);
}
if(key==='buildings')article.append(el('small','遊戲建造介面圖示（非建築外觀）'));
if(key==='techs')article.append(el('small','遊戲科技樹研究圖示'));
if(typeof item.seconds==='number')article.append(el('small','訓練／研究時間 '+item.seconds+' 秒（參考值）'));
}
return article;
}
function source(){if(section==='playbook')return(data?.playbook||[]).map(item=>{const group=item.icon_type==='unit'?'units':item.icon_type==='tech'?'techs':'buildings';return {...item,image:data?.[group]?.find(x=>x.id===item.icon_id)?.image};});return data?.[section]||[];}
// Upgrade trees are derived from the ranked civilization trees' upgradeFrom
// edges, not from alphabetical order or guessed similarities.
const UPGRADE_ROOT_PRIORITY=[4,39,7,5,38,448,329,93,74,280,279,13,17,21];
function unitUpgradeRoot(id){
 let current=Number(id),seen=new Set();
 while(!seen.has(current)){
  seen.add(current);
  const parent=Number(data?.unit_upgrade_parent?.[String(current)]||0);
  if(!parent||parent===current)break;
  current=parent;
 }
 return current;
}
function unitUpgradeDepth(id){
 let current=Number(id),depth=0,seen=new Set();
 while(!seen.has(current)){
  seen.add(current);
  const parent=Number(data?.unit_upgrade_parent?.[String(current)]||0);
  if(!parent||parent===current)break;
  depth++;current=parent;
 }
 return depth;
}
function unitUpgradeGroups(selected){
 const selectedRoots=new Set(selected.map(u=>unitUpgradeRoot(u.id)));
 const groups=new Map();
 for(const unit of data?.units||[]){
  const root=unitUpgradeRoot(unit.id);
  if(!selectedRoots.has(root))continue;
  if(!groups.has(root))groups.set(root,[]);
  groups.get(root).push(unit);
 }
 return [...groups.entries()].sort((a,b)=>{
  const ai=UPGRADE_ROOT_PRIORITY.indexOf(a[0]),bi=UPGRADE_ROOT_PRIORITY.indexOf(b[0]);
  if(ai!==-1||bi!==-1)return (ai<0?1000:ai)-(bi<0?1000:bi);
  const aunit=a[1].find(u=>u.id===a[0])||a[1][0];
  const bunit=b[1].find(u=>u.id===b[0])||b[1][0];
  return Number(isCivilizationUnit(aunit))-Number(isCivilizationUnit(bunit))||String(aunit.name_zh).localeCompare(String(bunit.name_zh),'zh-Hant');
 }).map(([root,units])=>{
  units.sort((a,b)=>unitUpgradeDepth(a.id)-unitUpgradeDepth(b.id)||Number(a.id)-Number(b.id));
  return {root,units};
 });
}
function compactUnitTile(item){
 const tile=el('button',undefined,'unit-pick-tile');tile.type='button';
 tile.dataset.unitId=String(item.id);
 tile.setAttribute('aria-label','查看 '+(item.name_zh||item.name)+' 完整兵種數據');
 tile.setAttribute('aria-pressed',String(String(selectedUnitId)===String(item.id)));
 const pic=image(item.image,item.name_zh||item.name||'兵種');if(pic){pic.loading='lazy';tile.append(pic);}
 tile.append(el('span',item.name_zh||item.name||item.name_en||'未知單位','unit-pick-name'));
 const age=Number(data?.unit_min_ages?.[String(item.id)]||0);
 if(age)tile.append(el('small',({1:'黑暗',2:'封建',3:'城堡',4:'帝王'})[age]+'時代','unit-pick-age'));
 tile.addEventListener('click',()=>{selectedUnitId=item.id;showUnitDetail();});
 return tile;
}
function unitUpgradeLine(group){
 const line=el('section',undefined,'unit-upgrade-line');
 const root=group.units.find(u=>Number(u.id)===Number(group.root))||group.units[0];
 line.append(el('h4',(root.name_zh||root.name)+'系','unit-line-title'));
 const track=el('div',undefined,'unit-upgrade-track');
 for(const [i,item] of group.units.entries()){
  if(i)track.append(el('span','→','unit-upgrade-arrow'));
  track.append(compactUnitTile(item));
 }
 line.append(track);return line;
}
function showUnitDetail(){
 const detail=$('unit-selected-detail');if(!detail)return;
 if(section!=='units'){if(detail.parentElement!==$('unit-workspace'))$('unit-workspace').append(detail);detail.hidden=true;detail.replaceChildren();return;}
 detail.hidden=false;
 const item=(data?.units||[]).find(u=>String(u.id)===String(selectedUnitId));
 detail.replaceChildren();
 if(item){
  const article=card(item,'units');
  const combat=article.querySelector('.unit-combat-button');
  if(combat)combat.click(); // Show counters, weakness and damage immediately on selection.
  detail.append(article);
 }else{
  const placeholder=el('div',undefined,'unit-detail-placeholder');
  placeholder.append(el('h3','兵種詳細介紹'));
  placeholder.append(el('p','請從左邊的升級路線選擇一隻兵，這裡會立即顯示成本、剋制、弱點與傷害加成。'));
  detail.append(placeholder);
 }
 document.querySelectorAll('.unit-pick-tile').forEach(tile=>tile.setAttribute('aria-pressed',String(tile.dataset.unitId===String(selectedUnitId))));
 const mobile=window.matchMedia('(max-width: 900px)').matches;
 if(mobile && item){
  const selectedTile=[...document.querySelectorAll('.unit-pick-tile')].find(t=>t.dataset.unitId===String(item.id));
  const selectedLine=selectedTile?.closest('.unit-upgrade-line');
  if(selectedLine)selectedLine.after(detail);
 }else if(detail.parentElement!==$('unit-workspace'))$('unit-workspace').append(detail);
 if(mobile && !item)detail.hidden=true;
 if(item && mobile)detail.scrollIntoView({behavior:'auto',block:'start'});
}
function unitMatch(item){return unitCategory==='全部'||(unitCategory==='堡兵'?isCivilizationUnit(item):unitType(item)===unitCategory);}
function renderUnitFilters(){const box=$('unit-filters'),note=$('unit-filter-note');$('unit-quick-controls').hidden=section!=='units';if(section!=='units'){box.hidden=true;note.hidden=true;return;}
 box.hidden=false;note.hidden=false;const choices=['全部',...UNIT_GROUPS];const frag=document.createDocumentFragment();for(const category of choices){const button=el('button',category,'unit-filter-button');button.type='button';button.setAttribute('aria-pressed',String(category===unitCategory));button.addEventListener('click',()=>{unitCategory=category;visible=48;selectedUnitId=null;render();});frag.append(button);}box.replaceChildren(frag);
 note.textContent='點選兵種圖示查看詳細資料；「堡兵」是文明特殊兵種的分類，不代表都由城堡訓練。';}
function render(){
if(!data)return;
const comparison=section==='matchup';
$('matchup-lab').hidden=!comparison;
$('catalog-section').hidden=comparison||section==='drills'||section==='study_paths';
$('drill-section').hidden=section!=='drills';
$('study-paths-section').hidden=section!=='study_paths';
$('tactics-controls').hidden=section!=='tactics100';
$('counter-civ-controls').hidden=section!=='counters';
if(section==='counters')$('counter-civ-note').textContent=$('counter-civ').value?'依本題時代及所選文明顯示可生產的單位。':'選擇我方文明，題目會自動判斷時代。';
renderUnitFilters();
for(const btn of document.querySelectorAll('[data-section]'))btn.setAttribute('aria-pressed',String(btn.dataset.section===section));
for(const goal of document.querySelectorAll('[data-goal]'))goal.setAttribute('aria-pressed',String(goal.dataset.goal===section));
if(comparison){$('count').textContent='文明對位：先選我方與對手文明，再選地圖及模式。';return;}
if(section==='drills'){$('count').textContent='11 個實戰決策情境：先選擇，再看理由。';return;}
if(section==='study_paths'){$('count').textContent='6 條五場爬分路線；勾選不會修改你的真實戰績。';return;}const filter=$('search').value.trim().toLocaleLowerCase();
const category=section==='tactics100' ? $('tactics-category').value : '';
const quickFilter=section==='units' ? $('unit-quick-search').value.trim().toLocaleLowerCase() : '';
const searchAllUnits=section==='units'&&Boolean(filter||quickFilter);
const matches=source().filter(item=>(!category||item.category===category) && [item.situation,item.action,item.avoid,item.evidence,item.category,item.id,item.name,item.name_zh,item.name_en,item.title,item.type,item.enemy,item.beginner,item.problem,item.response,item.check,item.practice,item.goal,item.maps,item.decision,item.trigger,item.first,item.dont,item.evidence,item.five,item.stage,...(item.sequence||[]),...(item.bonuses||[]),...(item.unique_units||[]),...(item.unique_techs||[])].some(x=>String(x||'').toLocaleLowerCase().includes(filter)));
const filtered=section==='units'&&quickFilter?matches.filter(item=>(String(item.name_zh||item.name||'')+' '+String(item.name_en||'')).toLocaleLowerCase().includes(quickFilter)):matches;
const ordered=section==='counters'?[...filtered].sort((a,b)=>counterAgeForCard(a.key)-counterAgeForCard(b.key)):section==='units'?filtered.filter(item=>searchAllUnits||unitMatch(item)).sort((a,b)=>Number(isCivilizationUnit(a))-Number(isCivilizationUnit(b)) || String(a.name_en||'').localeCompare(String(b.name_en||''))):filtered;
const items=ordered.slice(0,section==='civs'?ordered.length:section==='units'?Math.max(visible,48):visible);
const frag=document.createDocumentFragment();let lastType='';
if(section==='units'){
 for(const group of unitUpgradeGroups(ordered)){frag.append(unitUpgradeLine(group));}
}else for(const item of items){if(section==='counters'){const age=counterAgeLabel(item.key);if(age!==lastType){frag.append(el('h3',age+'時代常見問題','counter-era-heading'));lastType=age;}}if(section==='units'&&!searchAllUnits){const kind=isCivilizationUnit(item)?'文明特色兵種':'通用兵種';if(kind!==lastType){frag.append(el('h3',kind,'unit-section-heading'));lastType=kind;}}frag.append(card(item,section));}
if($('unit-selected-detail').parentElement===$('cards'))$('unit-workspace').append($('unit-selected-detail'));
$('cards').replaceChildren(frag);
const shown=section==='units'?ordered.length:items.length,total=ordered.length;
$('cards').classList.toggle('civ-overview-grid',section==='civs');
$('cards').classList.toggle('counter-cards',section==='counters');
$('cards').classList.toggle('unit-picker-grid',section==='units');
$('unit-workspace').classList.toggle('unit-mode',section==='units');
showUnitDetail();
$('count').textContent=(section==='units'?(searchAllUnits?'兵種搜尋（跨全部類別）':'兵種分類：'+unitCategory):section==='civs'?'文明總覽（點選文明可一次展開完整資料）':section==='tactics100'?'戰況決策百科':section==='manual'?'實戰手冊':section==='playbook'?'教練觀念':section==='counters'?'實戰反制':section==='build_orders'?'開局流程':'搜尋結果')+'：目前顯示 '+shown+'／'+total+' 筆；圖示依需要逐批載入。';
$('load-more').hidden=section==='units'||shown>=total;
$('load-more').textContent='再顯示 '+Math.min(18,total-shown)+' 筆';
$('empty').hidden=items.length>0;
for(const btn of document.querySelectorAll('[data-section]'))btn.setAttribute('aria-pressed',String(btn.dataset.section===section));
for(const goal of document.querySelectorAll('[data-goal]'))goal.setAttribute('aria-pressed',String(goal.dataset.goal===section));
}
for(const goal of document.querySelectorAll('[data-goal]'))goal.addEventListener('click',()=>{
 const target=document.querySelector(`[data-section="${goal.dataset.goal}"]`);
 if(!target)return;
 // The quick navigation is not a search action: do not focus the search box
 // or summon the mobile virtual keyboard.
 const search=$('search');if(document.activeElement===search)search.blur();
 if(section!==goal.dataset.goal){search.value='';}
 target.click();
 const destination=goal.dataset.goal==='counters' ? $('counter-civ-controls')
  :goal.dataset.goal==='units' ? $('unit-quick-controls') : $('catalog-section');
 requestAnimationFrame(()=>{(destination&&!destination.hidden?destination:$('cards')).scrollIntoView({behavior:'auto',block:'start'});});
});
for(const btn of document.querySelectorAll('[data-section]'))btn.addEventListener('click',()=>{if(section!==btn.dataset.section && ( /^decision-\d{3}$/.test($('search').value) || $('search').value===new URLSearchParams(location.search).get('manual')))$('search').value='';section=btn.dataset.section;visible=18;render();});
$('counter-civ').addEventListener('change',counterControlsChanged);

$('tactics-category').addEventListener('change',()=>{visible=18;render();});
$('search').addEventListener('input',()=>{visible=section==='units'?48:18;selectedUnitId=null;render();});
$('unit-quick-search').addEventListener('input',()=>{visible=48;selectedUnitId=null;render();});
$('load-more').addEventListener('click',()=>{visible+=18;render();});
fetch('./counter_civ_choices.json').then(x=>{if(!x.ok)throw Error('HTTP '+x.status);return x.json();}).then(x=>{counterCivChoices=x;setupCounterCivs();}).catch(()=>{$('counter-civ-note').textContent='文明資料未載入，請重新整理。';});
fetch('./api/knowledge.json').then(x=>{if(!x.ok)throw Error('HTTP '+x.status);return x.json();}).then(x=>{data=x;if($('patch-notice'))$('patch-notice').textContent='';
if($('reference-notice'))$('reference-notice').textContent='';
const categories=Array.isArray(data.tactics_categories)?data.tactics_categories:[];
for(const category of categories){const option=el('option',category);option.value=category;$('tactics-category').append(option);}
const tactical=new URLSearchParams(location.search).get('tactic');
if(tactical && Array.isArray(data.tactics100) && data.tactics100.some(item=>item.id===tactical)){section='tactics100';$('search').value=tactical;}
const manual=new URLSearchParams(location.search).get('manual');
if(manual && Array.isArray(data.manual) && data.manual.some(item=>item.id===manual)){section='manual';$('search').value=manual;}
render();}).catch(()=>{$('count').textContent='資料載入失敗，請重新整理。';});
})();
