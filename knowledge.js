(()=>{'use strict';
const $=id=>document.getElementById(id);
let data=null,section='civs',visible=18,unitCategory='弓兵',counterCivChoices=null;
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
const COUNTER_MIN_AGE={scouts_against_spears:2,archers_against_skirmishers:2,
 knights_against_pikes:3,knights_against_camels:3,crossbows_against_mangonel:3,
 enemy_castle_trebuchets:4,goth_huskarls:3,monks_against_knights:3,
 elephants_and_expensive_units:3,raids_while_booming:3,team_2v2_unit_mix:2,trebuchet_timing:4};
// Stable POV labels: never make a reader infer who owns which army.
const COUNTER_SIDES={
 scouts_against_spears:['斥候騎兵（肉馬）','長槍兵'],
 archers_against_skirmishers:['弓兵／弩兵','矛兵／精銳矛兵'],
 knights_against_pikes:['騎士／黑光騎','長槍兵／重裝長槍兵'],
 knights_against_camels:['騎士','駱駝騎兵'],
 crossbows_against_mangonel:['弩兵','輕型投石車'],
 enemy_castle_trebuchets:['城堡防守軍','敵方巨型投石機'],
 goth_huskarls:['弓兵為主的軍隊','哥德衛隊'],
 monks_against_knights:['騎士','僧侶'],
 elephants_and_expensive_units:['一般主力軍','戰象／高成本兵'],
 raids_while_booming:['採集村民與守軍','襲擊經濟的騎兵'],
 team_2v2_unit_mix:['我方與隊友聯軍','敵方兩人聯軍'],
 trebuchet_timing:['城堡與前線守軍','帝王時代巨型投石機']
};
const COUNTER_SOURCES={
 official:{name:'AoE2 官方：軍事與經濟教學',url:'https://www.ageofempires.com/learn-to-play/military-and-economy-aoe2/',what:'兵種生產建築、一般兵種定位與相剋原則'},
 math:{name:'AOE Scout：封建／城堡兵種傷害計算',url:'https://aoescout.com/blog/age-of-empires-2-de/aoe2-counter-units-by-the-numbers',what:'基礎攻擊、額外傷害、未升級單位的每次命中傷害'},
 opening:{name:'AoE2 Guide：Hera 斥候轉矛兵開局',url:'https://aoe2.guide/19-pop-scouts-into-skirmishers/',what:'當斥候不再能有效突入時，轉為其他產線的開局案例'},
 discussion:{name:'Age of Empires 論壇：斥候是否續出與轉兵',url:'https://forums.ageofempires.com/t/help-me-creating-my-own-playstyle/197976',what:'依敵方長槍、圍牆、傷害決定加斥候或上城的玩家討論'},
 strategy:{name:'AoE2 Guide：兵種相剋指南',url:'https://aoe2guide.com/en/counters/',what:'各類兵種的基本剋制及常見反制配置'},
 detailed:{name:'AoE2 Guide：封建與城堡相剋原理',url:'https://aoe2guide.com/en/blog/unit-counters-explained/',what:'兵種護甲、傷害與速度之間的關係'}
};
function counterRoles(item){
 const sides=COUNTER_SIDES[item.key];if(!sides)return null;
 const row=el('div',undefined,'counter-roles');
 for(const [label,text] of [['我方（假設目前使用）',sides[0]],['敵方（假設已偵查）',sides[1]]]){
  const side=el('div',undefined,'counter-side');side.append(el('strong',label),el('span',text));row.append(side);
 }
 return row;
}
function counterSourcePanel(item){
 const details=el('details',undefined,'counter-sources');details.append(el('summary','這些建議根據什麼資料？'));
 const sources=item.key==='scouts_against_spears'?['official','math','opening','discussion']:['official','strategy','detailed','math'];
 const intro=el('p','單位基本相剋與數值來自下列資料；「首選／次選」的排序及兵量情境是本站整理的戰術判斷，不是原作者逐字推薦，也不是實戰勝率或模擬結果。');details.append(intro);
 const ul=el('ul');for(const id of sources){const entry=COUNTER_SOURCES[id],li=el('li');const link=el('a',entry.name);link.href=entry.url;link.target='_blank';link.rel='noopener noreferrer';li.append(link,el('small',' — '+entry.what));ul.append(li);}
 details.append(ul);return details;
}
function scoutSituationDecision(scouts,spears,health,covered){
 if(covered)return ['先繞開或退後，不直接衝','長槍旁有弓兵、TC 火力或其他護衛，斥候很容易換虧。先找另一側沒有長槍的伐木／果樹區。','只有對方多處都有防線、斥候長時間摸不到村民，才考慮補射箭場弓兵或直接存資源升城。'];
 if(health==='wounded')return ['不要硬圍長槍，先保住殘血斥候','長槍有反騎兵額外傷害。讓殘血斥候退到安全地點探路，健康斥候找其他外露村民。','若敵人持續用長槍封死騷擾路線，再考慮轉弓或升城。'];
 if(spears===1 && scouts>=3)return ['可評估用現有肉馬包圍單隻長槍，不必立刻蓋射箭場','選健康斥候分兩側接近 → 讓斥候同時攻擊同一隻長槍 → 盯住被打的肉馬，快殘血就往後拉。這不是保證無損的交換。','若對方有援軍、地形不利，立即撤走；對方長槍越補越多或封死資源時，再轉弓兵／升城。'];
 if(spears===2 && scouts>=5)return ['只有明顯兵力與血量優勢時，才考慮先集火一隻長槍','試著引開兩隻長槍，不要直接正面同時吃兩隻的反騎兵傷害。能單獨包到一隻才短打，出現損血過快就撤。','更穩定的方法是繞去無長槍的資源點；若被全面封住，才考慮轉弓兵。'];
 if(spears>=3)return ['長槍已成群：斥候避開，不要硬打','讓斥候保持視野並繞去另一邊騷擾，優先保住現有騎兵與村民生產。','如果敵方長槍／圍牆持續封住所有外露資源，補射箭場弓兵清槍，或把食物用於升城。'];
 return ['先用現有斥候繞開長槍，找外露村民','斥候不足以穩定交換長槍；不為了打一隻長槍而冒險送馬。保持斥候活動，查看其他木材與金礦。','當敵方長槍數量增加、斥候無法騷擾時，再補射箭場弓兵或準備升城。'];
}
function scoutScenarioPanel(){
 const panel=el('section',undefined,'scout-scenario');panel.append(el('h3','我方肉馬與敵方長槍各有幾隻？'));
 const chosenCiv=$('counter-civ').value,chosenAge=$('counter-age').value;
 if(chosenCiv&&counterCivChoices?.civs?.[chosenCiv]?.scoutCavalryAvailable===false){
  panel.append(el('p','你選的文明沒有一般斥候騎兵（肉馬）產線。請改查這個文明能生產的兵種，或換成有斥候騎兵的文明。','counter-missing'));
  return panel;
 }
 if(chosenAge!=='2'&&chosenCiv){panel.append(el('p','這張情境卡討論封建時代的肉馬開局。若你已經上城，請重新比較輕騎兵／特殊騎兵與敵方升級後的兵種。','counter-missing'));}
 const controls=el('div',undefined,'scout-input-grid');
 function choose(label,options,selected){
  const wrap=el('label');wrap.append(el('span',label));const select=el('select');
  for(const [value,text] of options){const opt=el('option',text);opt.value=String(value);if(String(value)===String(selected))opt.selected=true;select.append(opt);}
  wrap.append(select);controls.append(wrap);return select;
 }
 const ours=choose('我方肉馬數量',[[1,'1 隻'],[2,'2 隻'],[3,'3 隻'],[4,'4 隻'],[5,'5 隻'],[6,'6 隻以上']],3);
 const theirs=choose('敵方長槍數量',[[1,'1 隻'],[2,'2 隻'],[3,'3 隻'],[4,'4 隻以上']],1);
 const health=choose('我方肉馬血量',[['healthy','大多健康'],['wounded','至少一隻殘血']], 'healthy');
 const covered=choose('敵方有無其他保護',[['open','沒有，空地交戰'],['covered','有弓兵／TC／其他護衛']], 'open');
 panel.append(controls);const result=el('div',undefined,'scout-decision');panel.append(result);
 const update=()=>{const [title,steps,backup]=scoutSituationDecision(Number(ours.value),Number(theirs.value),health.value,covered.value==='covered');
  result.replaceChildren();for(const [label,msg] of [['當下首選',title],['實際操作',steps],['什麼時候才轉兵',backup]]){const block=el('div',undefined,'scout-result-line');block.append(el('strong',label),el('p',msg));result.append(block);}};
 for(const select of [ours,theirs,health,covered])select.addEventListener('change',update);update();return panel;
}
// Small-battle decision gates: existing army first, production transition only when needed.
// Thresholds are coaching heuristics, not a combat simulator or guaranteed engagements.
function encounterAdvice(key,number,upgrades,protectedEnemy){
 if(key==='archers_against_skirmishers'){
  if(protectedEnemy)return ['我方弓兵先撤，不直接讓騎兵衝進長槍護衛','先退到安全地帶，確認敵方護衛兵位置。已有斥候可繞路，沒有就暫時保留弓兵。','對面矛兵與長槍一起守住所有路口時，才補可用的近戰兵或考慮升城後的投石車。'];
  if(number==='few')return ['敵方只有少量矛兵：先用現有部隊找另一側','弓兵保持距離不要硬換矛兵；已有健康斥候就繞側清矛兵，弓兵繼續找外露村民。','若多處持續增加矛兵再考慮轉肉馬，沒有必要看到第一隻就蓋馬廄。'];
  return ['敵方矛兵持續增多：用騎兵或近戰兵處理','若已有馬廄，維持斥候／輕騎兵生產壓矛兵；弓兵負責支援和打村民。','沒有馬廄且已上城，可以評估投石車；但別在缺少護衛時單送攻城器。'];
 }
 if(key==='knights_against_pikes'){
  if(protectedEnemy)return ['不要讓我方騎士進入敵長槍與城堡／TC 交叉火力','騎士先退開，改尋找沒有守軍的金礦、木材或落單村民，不正面硬衝。','若敵方處處有槍兵和牆，才加弩兵或弩砲去清槍，再由騎士騷擾。'];
  if(number==='few'&&upgrades==='healthy')return ['敵方只有一兩隻槍兵：騎士先繞過去找村民','先探槍兵站位；若能分離孤立槍兵、又有明顯兵量與血量優勢，才短打集火。','不要為一兩隻槍兵立刻放棄騎士產線；對面持續補槍或封牆後，再補弩兵／弩砲。'];
  if(upgrades==='hurt')return ['騎士已經受傷：先退到安全地帶','用健康騎士偵查敵方另一側，殘血騎士不再頂長槍；等待部隊集結。','敵人長槍成群時，出弩兵或弩砲清槍，保留騎士打村民。'];
  return ['槍兵形成防線：不要正面硬換','騎士先繞開，偵查敵方資源與後方；既有弩兵能打長槍就先利用，不須盲目加建新射箭場。','射箭場已存在就升弩兵；沒有遠程產線而且資源合適時再考慮弩砲。'];
 }
 return null;
}
function otherEncounterPanel(item){
 const panel=el('section',undefined,'scout-scenario other-encounter');
 panel.append(el('h3','先判斷數量與站位，再決定要不要轉兵'));
 const inputs=el('div',undefined,'scout-input-grid');
 function select(label,options){const wrapper=el('label');wrapper.append(el('span',label));const control=el('select');for(const [value,name] of options){const option=el('option',name);option.value=value;control.append(option);}wrapper.append(control);inputs.append(wrapper);return control;}
 const amount=select('敵方兵量',[['few','1–2 隻'],['many','3 隻以上／成群']]);
 const healthy=select('我方主力血量',[['healthy','大多健康'],['hurt','已有殘血兵']]);
 const cover=select('敵方有無護衛',[['open','沒有，外露資源旁'],['cover','有長槍／TC／城堡等保護']]);
 const result=el('div',undefined,'scout-decision');panel.append(inputs,result);
 const update=()=>{const advice=encounterAdvice(item.key,amount.value,healthy.value,cover.value==='cover');result.replaceChildren();if(!advice)return;
  for(const [label,content] of [['首選做法',advice[0]],['實際操作',advice[1]],['何時轉兵',advice[2]]]){const block=el('div',undefined,'scout-result-line');block.append(el('strong',label),el('p',content));result.append(block);}};
 for(const control of [amount,healthy,cover])control.addEventListener('change',update);update();return panel;
}
function civCounterOptions(key){
 const civ=$('counter-civ').value,age=$('counter-age').value;
 if(!civ||!counterCivChoices)return null;
 return counterCivChoices.civs?.[civ]?.ages?.[age]?.[key]||[];
}
function renderCounterSpecific(item,article){
 const panel=el('div',undefined,'counter-specific');
 const age=Number($('counter-age').value);
 if(age<(COUNTER_MIN_AGE[item.key]||2)){
  panel.append(el('p','這種戰況主要出現在'+({3:'城堡',4:'帝王'}[COUNTER_MIN_AGE[item.key]]||'後期')+'時代。請切換到對應時代，再查看能生產的反制兵。','counter-missing'));
  article.append(panel);return;
 }
 if(!counterCivChoices){panel.append(el('p','正在載入文明科技樹…','counter-missing'));article.append(panel);return;}
 const options=civCounterOptions(item.key);
 if(!options?.length){
  panel.append(el('p','此文明在目前時代沒有可確認的反制生產方案。先撤離受攻擊的村民或主力，避免硬換，並檢查時代與科技樹。','counter-missing'));
  article.append(panel);return;
 }
 for(let i=0;i<options.length;i++){
  const choice=options[i],block=el('div',undefined,'practical-choice '+(i===0?'is-best':''));
  block.append(el('h3',(['archers_against_skirmishers','knights_against_pikes'].includes(item.key)?(i===0?'需要轉兵時：優先選':'需要轉兵時：替代選'):(i===0?'首選做法':'次選做法'))));
  const heading=el('div',undefined,'counter-unit-title');
  if(choice.image){const thumb=image(choice.image,choice.unitName);if(thumb)heading.append(thumb);}
  const text=el('span');text.append(el('b',choice.unitName),el('small','｜'+choice.building));heading.append(text);block.append(heading);
  block.append(el('p',choice.action));
  const link=el('a','查看這個兵種需要多少農田、木材與黃金','counter-economy-link');
  const params=new URLSearchParams({civ:$('counter-civ').value,age:{2:'feudal',3:'castle',4:'imperial'}[$('counter-age').value],all:'1',l:`83x1,${choice.unitId}x1`});
  link.href='./economy_lab.html?'+params.toString();
  block.append(link);panel.append(block);
 }
 if(['archers_against_skirmishers','knights_against_pikes'].includes(item.key))panel.prepend(el('p','以下是「確定要轉兵時」的文明可用兵種，不表示當下就必須蓋新建築。','counter-missing'));
if(options.length<2)panel.append(el('p','目前科技樹只找到一種符合此戰況的生產選擇，不會另列無法生產的兵種。','counter-missing'));
 article.append(panel);
}
function setupCounterCivs(){
 const select=$('counter-civ');if(!select||!counterCivChoices)return;
 const entries=Object.entries(counterCivChoices.civs).sort((a,b)=>a[1].name.localeCompare(b[1].name,'zh-Hant'));
 for(const [slug,c] of entries){const opt=el('option',c.name);opt.value=slug;select.append(opt);}
 const query=new URLSearchParams(location.search);
 const civ=query.get('counterCiv');if(civ&&counterCivChoices.civs[civ]){select.value=civ;section='counters';}
 const age=query.get('counterAge');if(['2','3','4'].includes(age))$('counter-age').value=age;
 if(section==='counters')render();
}
function counterControlsChanged(){
 const query=new URLSearchParams(location.search);
 if($('counter-civ').value){query.set('counterCiv',$('counter-civ').value);query.set('counterAge',$('counter-age').value);}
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
if(item.avoid){const details=el('details',undefined,'practical-extra');details.append(el('summary','不要這樣做'));details.append(el('p',item.avoid));article.append(details);}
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
const unitNames=(item.unique_units||[]).map(x=>String(x).split(' (')[0].split(String.fromCharCode(10))[0]).filter(Boolean);
const unitSummary=el('span',unitNames.length?'特殊兵種：'+unitNames.join('、'):'查看文明資訊','civ-unit-brief');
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
const icons=el('div',undefined,'counter-icons');
for(const url of item.images||[]){if(url){const node=image(url,item.enemy);if(node)icons.append(node);}}
if(icons.childNodes.length)article.append(icons);
const sideRow=counterRoles(item);if(sideRow)article.append(sideRow);
article.append(el('small','適用時代：'+(item.stage||'')));
if(item.key==='scouts_against_spears')article.append(scoutScenarioPanel());
else if(['archers_against_skirmishers','knights_against_pikes'].includes(item.key)){article.append(otherEncounterPanel(item));if($('counter-civ').value)renderCounterSpecific(item,article);}
else if($('counter-civ').value){renderCounterSpecific(item,article);}else{
for(const [heading,value] of [['首選做法',item.best||item.response],['次選做法',item.second||item.check],['實際操作順序',item.steps||item.practice]]){
 if(!value)continue;
 const block=el('div',undefined,'practical-choice '+(heading==='首選做法'?'is-best':''));
 block.append(el('h3',heading),el('p',value));article.append(block);
}
} // General tips replaced when a civilization is selected.
article.append(counterSourcePanel(item));
if(item.problem){const more=el('details',undefined,'practical-extra');more.append(el('summary','常見錯誤'));more.append(el('p',item.problem));article.append(more);}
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
function unitMatch(item){return unitCategory==='全部'||(unitCategory==='堡兵'?isCivilizationUnit(item):unitType(item)===unitCategory);}
function renderUnitFilters(){const box=$('unit-filters'),note=$('unit-filter-note');if(section!=='units'){box.hidden=true;note.hidden=true;return;}
 box.hidden=false;note.hidden=false;const choices=['全部',...UNIT_GROUPS];const frag=document.createDocumentFragment();for(const category of choices){const button=el('button',category,'unit-filter-button');button.type='button';button.setAttribute('aria-pressed',String(category===unitCategory));button.addEventListener('click',()=>{unitCategory=category;visible=18;render();});frag.append(button);}box.replaceChildren(frag);
 note.textContent='同類先列通用兵，再列文明特色兵；「堡兵」為特色兵種分類。';}
function render(){
if(!data)return;
const comparison=section==='matchup';
$('matchup-lab').hidden=!comparison;
$('catalog-section').hidden=comparison||section==='drills'||section==='study_paths';
$('drill-section').hidden=section!=='drills';
$('study-paths-section').hidden=section!=='study_paths';
$('tactics-controls').hidden=section!=='tactics100';
$('counter-civ-controls').hidden=section!=='counters';
if(section==='counters')$('counter-civ-note').textContent=$('counter-civ').value?'已依文明與時代篩選可生產的首選與次選兵種。':'先選你的文明與時代，查看能實際生產的反制兵種。';
renderUnitFilters();
for(const btn of document.querySelectorAll('[data-section]'))btn.setAttribute('aria-pressed',String(btn.dataset.section===section));
for(const goal of document.querySelectorAll('[data-goal]'))goal.setAttribute('aria-pressed',String(goal.dataset.goal===section));
if(comparison){$('count').textContent='文明對位：先選我方與對手文明，再選地圖及模式。';return;}
if(section==='drills'){$('count').textContent='11 個實戰決策情境：先選擇，再看理由。';return;}
if(section==='study_paths'){$('count').textContent='6 條五場爬分路線；勾選不會修改你的真實戰績。';return;}const filter=$('search').value.trim().toLocaleLowerCase();
const category=section==='tactics100' ? $('tactics-category').value : '';
const searchAllUnits=section==='units'&&Boolean(filter);
const matches=source().filter(item=>(!category||item.category===category) && [item.situation,item.action,item.avoid,item.evidence,item.category,item.id,item.name,item.name_zh,item.name_en,item.title,item.type,item.enemy,item.beginner,item.problem,item.response,item.check,item.practice,item.goal,item.maps,item.decision,item.trigger,item.first,item.dont,item.evidence,item.five,item.stage,...(item.sequence||[]),...(item.bonuses||[]),...(item.unique_units||[]),...(item.unique_techs||[])].some(x=>String(x||'').toLocaleLowerCase().includes(filter)));
const ordered=section==='units'?matches.filter(item=>searchAllUnits||unitMatch(item)).sort((a,b)=>Number(isCivilizationUnit(a))-Number(isCivilizationUnit(b)) || String(a.name_en||'').localeCompare(String(b.name_en||''))):matches;
const items=ordered.slice(0,section==='civs'?ordered.length:visible);
const frag=document.createDocumentFragment();let lastType='';
for(const item of items){if(section==='units'&&!searchAllUnits){const kind=isCivilizationUnit(item)?'文明特色兵種':'通用兵種';if(kind!==lastType){frag.append(el('h3',kind,'unit-section-heading'));lastType=kind;}}frag.append(card(item,section));}
$('cards').replaceChildren(frag);
const shown=items.length,total=ordered.length;
$('cards').classList.toggle('civ-overview-grid',section==='civs');
$('count').textContent=(section==='units'?(searchAllUnits?'兵種搜尋（跨全部類別）':'兵種分類：'+unitCategory):section==='civs'?'文明總覽（點選文明可一次展開完整資料）':section==='tactics100'?'戰況決策百科':section==='manual'?'實戰手冊':section==='playbook'?'教練觀念':section==='counters'?'實戰反制':section==='build_orders'?'開局流程':'搜尋結果')+'：目前顯示 '+shown+'／'+total+' 筆；圖示依需要逐批載入。';
$('load-more').hidden=shown>=total;
$('load-more').textContent='再顯示 '+Math.min(18,total-shown)+' 筆';
$('empty').hidden=items.length>0;
for(const btn of document.querySelectorAll('[data-section]'))btn.setAttribute('aria-pressed',String(btn.dataset.section===section));
for(const goal of document.querySelectorAll('[data-goal]'))goal.setAttribute('aria-pressed',String(goal.dataset.goal===section));
}
for(const goal of document.querySelectorAll('[data-goal]'))goal.addEventListener('click',()=>{
 const target=document.querySelector(`[data-section="${goal.dataset.goal}"]`);
 if(target){target.click();document.getElementById('search').focus({preventScroll:true});}
});
for(const btn of document.querySelectorAll('[data-section]'))btn.addEventListener('click',()=>{if(section!==btn.dataset.section && ( /^decision-\d{3}$/.test($('search').value) || $('search').value===new URLSearchParams(location.search).get('manual')))$('search').value='';section=btn.dataset.section;visible=18;render();});
$('counter-civ').addEventListener('change',counterControlsChanged);
$('counter-age').addEventListener('change',counterControlsChanged);
$('tactics-category').addEventListener('change',()=>{visible=18;render();});
$('search').addEventListener('input',()=>{visible=18;render();});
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
