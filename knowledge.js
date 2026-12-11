(()=>{'use strict';
const $=id=>document.getElementById(id);
let data=null,section='civs',visible=18,unitCategory='弓兵';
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
article.append(el('small',item.stage||''));
for(const [heading,value] of [['首選做法',item.best||item.response],['次選做法',item.second||item.check],['實際操作順序',item.steps||item.practice]]){
 if(!value)continue;
 const block=el('div',undefined,'practical-choice '+(heading==='首選做法'?'is-best':''));
 block.append(el('h3',heading),el('p',value));article.append(block);
}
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
$('tactics-category').addEventListener('change',()=>{visible=18;render();});
$('search').addEventListener('input',()=>{visible=18;render();});
$('load-more').addEventListener('click',()=>{visible+=18;render();});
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
