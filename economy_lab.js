(()=>{'use strict';
const $=id=>document.getElementById(id);
let language=['zh','en','both'].includes(localStorage.getItem('aoe2_language'))?localStorage.getItem('aoe2_language'):'zh';
let catalog=null,civs={},civ='51',age=3,building=101,lines=[],upgrades=true,farmLevel=0,woodTech=0,goldTech=0,carryTech=0,lastFarmCiv=null,allTiers=false,scenarioCatalog=[],scenarioShown=12;
const STR={back:['返回戰情室','Back to War Room'],title:['文明與經濟實驗室','Civilization & Economy Lab'],farmRate:['每片田每分鐘食物（估算）','Food / farm / min (estimate)'],woodRate:['伐木每人每分鐘（估算）','Wood / worker / min (estimate)'],goldRate:['採金每人每分鐘（估算）','Gold / worker / min (estimate)'],civ:['文明優勢索引','Civilization bonuses'],chooseCiv:['選擇文明','Select civilization'],sources:['來源與驗證限制','Sources & limits'],rates:['兵種可用性依本機科技樹；基礎採集率可調，僅所列科技效果部分計入，未全面模擬文明與實戰效率。','Unit availability is from local game trees. Gathering rates are adjustable estimates; only listed technology effects are modeled, not all civilization or pathing modifiers.'],food:['農田 / Farmers','Farmers'],wood:['伐木 / Lumberjacks','Lumberjacks'],gold:['採金 / Gold miners','Gold miners'],bonuses:['文明加成','Civilization bonuses'],team:['團隊加成','Team bonus'],unique:['特色單位','Unique units'],tech:['特色科技','Unique technologies'],unverified:['尚未核對最新線上補丁','Not verified against latest online patch'],load:['文明資料載入失敗','Failed to load civilization data']};
const txt=k=>{const x=STR[k];return x?(language==='both'?x.join(' / '):x[language==='en'?1:0]):k;};
const name=u=>language==='en'?u.en:(language==='both'?u.name+' / '+u.en:u.name);
const el=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e;};
// Verified civilization-local building speed modifiers. Team bonuses apply to self in 1v1;
// teammate-provided bonuses remain outside scope because no teammate selector exists.
const CIV_BUILDING_WORK={huns:{101:1.20},britons:{87:1.10},goths:{12:1.20},celts:{49:1.20}};
function productionSpeed(buildingId){
 const slug=catalog?.civs[civ]?.slug;
 if(slug==='persians'&&[109,45].includes(Number(buildingId)))return [1.05,1.10,1.15,1.20][age-1];
 return CIV_BUILDING_WORK[slug]?.[Number(buildingId)]||1;
}
function effectiveTrainTime(u,buildingId){return u.s/productionSpeed(buildingId);}
const format=(u,buildingId)=>`${u.f}F · ${u.w}W · ${u.g}G · ${effectiveTrainTime(u,buildingId).toFixed(1)}s`;
function productionBuilding(id){return options().find(e=>e.id===id)?.building;}
function renderProductionBonus(){
 const slug=catalog?.civs[civ]?.slug,notice=$('production-bonus-note');
 const messages={
   huns:'匈人：馬廄工作速度 +20%（團隊加成）。',
   britons:'不列顛人：射箭場工作速度 +10%（目前版本；不是舊版 +20%）。',
   goths:'哥德人：兵營工作速度 +20%（團隊加成）。',
   celts:'塞爾特人：攻城器製造所工作速度 +20%（團隊加成）。'
 };
 if(slug==='persians')notice.textContent=`已計入：波斯人城鎮中心與碼頭工作速度 +${Math.round((productionSpeed(109)-1)*100)}%（依時代）。其他加成尚未完整計算。`;
 else if(messages[slug])notice.textContent='已計入：'+messages[slug]+' 其他文明與隊友提供的加成尚未完整計算。';
 else notice.textContent='使用一般建築基礎生產時間；其他文明及隊友帶來的工作速度、單位成本折扣尚未全面計入。';
}
function options(){
 if(!catalog)return[];
 const entries=catalog.civs[civ]?.units||[];
 const available=entries.filter(e=>e.age<=age&&catalog.units[String(e.id)]);
 // Tech-tree age is the earliest possible age, not evidence that a unit upgrade was researched.
 // With upgrades disabled, keep the first trainable member of each chain.
 // With upgrades enabled, show the last available member of each upgrade chain.
 if(allTiers)return available;
 const byId=new Map(available.map(e=>[e.id,e]));
 const hidden=new Set();
 for(const e of available){
   if(!e.upgradeFrom || !byId.has(e.upgradeFrom))continue;
   const prev=byId.get(e.upgradeFrom);
   if(prev.building!==e.building)continue;
   if(upgrades)hidden.add(prev.id);
   else hidden.add(e.id);
 }
 // Propagate hidden status across 3+ tier lines, e.g. Militia -> MAA -> Longsword.
 if(!upgrades){
   let changed=true;
   while(changed){changed=false;for(const e of available){if(e.upgradeFrom&&hidden.has(e.upgradeFrom)&&!hidden.has(e.id)){hidden.add(e.id);changed=true;}}}
 }
 return available.filter(e=>!hidden.has(e.id));
}
function eligible(){return new Set(options().map(e=>e.id));}
function currentUnit(id){return catalog?.units[String(id)];}
function updateText(){document.querySelectorAll('[data-i]').forEach(e=>e.textContent=txt(e.dataset.i));document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===language)));document.documentElement.lang=language==='en'?'en':'zh-Hant';}
function picker(){if(!catalog)return;let possible=options();let buildings=[...new Set(possible.map(e=>e.building))];if(!buildings.includes(building))building=buildings.includes(101)?101:buildings[0];
const bt=$('building-tabs');bt.replaceChildren();for(const id of buildings){const count=possible.filter(e=>e.building===id).length;const b=el('button',`${catalog.buildings[id]} (${count})`);b.type='button';b.dataset.building=id;b.setAttribute('aria-pressed',String(building===id));b.addEventListener('click',()=>{building=id;picker();});bt.append(b);}
const root=$('unit-picker');root.replaceChildren();for(const e of possible.filter(e=>e.building===building)){const u=currentUnit(e.id);if(!u)continue;const tile=document.createElement('button');tile.type='button';tile.className='unit-tile';tile.title=`${name(u)}｜${format(u,e.building)}`;tile.setAttribute('aria-label',`加入 ${name(u)} 生產線`);const img=document.createElement('img');img.src=u.image;img.width=62;img.height=62;img.alt='';img.loading='lazy';tile.append(img);const lbl=el('span',name(u));lbl.className='unit-name';tile.append(lbl);tile.append(el('small',`${u.f}F ${u.w}W ${u.g}G`));tile.addEventListener('click',()=>{let old=lines.find(l=>l.id===e.id);if(old)old.count=Math.min(50,old.count+1);else if(lines.length<12)lines.push({id:e.id,count:1});else{$('share-notice').textContent='最多保留 12 條不同生產線。';return;}$('share-notice').textContent='';drawLines();calculate();});root.append(tile);}
if(!root.children.length)root.append(el('p','目前時代沒有可選兵種 / No available units'));
}
function drawLines(){const root=$('production');root.replaceChildren();if(!catalog)return;if(!lines.length){root.append(el('p',language==='en'?'Select any unit icon above to add it.':'點選上方兵種圖示即可加入；再以 ＋／－ 調整生產建築數。'));return;}
for(const line of lines){const u=currentUnit(line.id);if(!u)continue;const box=document.createElement('div');box.className='production-line';const img=document.createElement('img');img.src=u.image;img.alt=name(u);img.width=50;img.height=50;img.loading='lazy';box.append(img);const meta=el('div','');meta.className='line-meta';const strong=el('strong',name(u));const small=el('small',format(u,productionBuilding(line.id)));meta.append(strong,small);box.append(meta);
const group=document.createElement('div');group.className='quantity-controls';const minus=el('button','−');minus.type='button';minus.setAttribute('aria-label','減少 '+name(u));minus.addEventListener('click',()=>{line.count-=1;if(line.count<=0)lines=lines.filter(l=>l!==line);drawLines();calculate();});const qty=el('output',String(line.count));const plus=el('button','+');plus.type='button';plus.setAttribute('aria-label','增加 '+name(u));plus.addEventListener('click',()=>{line.count=Math.min(50,line.count+1);drawLines();calculate();});const remove=el('button','×');remove.type='button';remove.title='移除';remove.setAttribute('aria-label','移除 '+name(u));remove.addEventListener('click',()=>{lines=lines.filter(l=>l!==line);drawLines();calculate();});group.append(minus,qty,plus,remove);box.append(group);root.append(box);}
}
const TECH_GROUPS={carry:{ids:[213,249],control:'carry-tech',rates:[1,1.12,1.20]},wood:{ids:[202,203,221],control:'wood-tech',rates:[1,1.2,1.4,1.5]},gold:{ids:[55,182],control:'gold-tech',rates:[1,1.15,1.3]}};
function maxTechLevel(group){const ids=TECH_GROUPS[group].ids,available=catalog?.civs[civ]?.ecoTechs||{};let level=0;
 for(const id of ids){const earliest=available[String(id)];if(!earliest||earliest>age)break;level++;}return level;
}
function renderEcoTechs(){
 carryTech=Math.min(carryTech,maxTechLevel('carry'));woodTech=Math.min(woodTech,maxTechLevel('wood'));goldTech=Math.min(goldTech,maxTechLevel('gold'));
 for(const [type,group] of Object.entries(TECH_GROUPS)){
 const select=$(group.control),level=type==='carry'?carryTech:(type==='wood'?woodTech:goldTech);
 [...select.options].forEach(o=>o.disabled=Number(o.value)>maxTechLevel(type));select.value=String(level);
 }
 $('eco-tech-note').textContent=`農田搬運估計效率 ×${TECH_GROUPS.carry.rates[carryTech].toFixed(2)}（社群測量近似）；伐木理論速率 ×${TECH_GROUPS.wood.rates[woodTech].toFixed(2)}、採金 ×${TECH_GROUPS.gold.rates[goldTech].toFixed(2)}。未模擬全部文明、走位、存放點與搬運對伐木／採金的效率影響。`;
}
const FARM_FOOD=[175,250,375,550];
const FARM_TECH_IDS=[null,14,13,12];
function maxFarmLevel(){
 const available=catalog?.civs[civ]?.farmTechs||{};
 let max=0;
 for(let level=1;level<=3;level++){
   const firstAge=available[String(FARM_TECH_IDS[level])];
   if(!firstAge || firstAge>age)break;
   max=level;
 }
 return max;
}
function renderFarmTech(){
 const selection=$('farm-tech'),highest=maxFarmLevel();
 farmLevel=Math.min(farmLevel,highest);
 selection.value=String(farmLevel);
 [...selection.options].forEach(o=>o.disabled=Number(o.value)>highest);
 const civSlug=catalog?.civs[civ]?.slug;
 const cost=civSlug==='teutons'?36:60;
 if(lastFarmCiv!==civ){$('farmWoodCost').value=String(cost);lastFarmCiv=civ;}
 $('farm-tech-note').textContent=`新農田容量 ${FARM_FOOD[farmLevel]} 食物；文明預設農田 ${cost} 木（可在進階欄調整；已建農田不一定取得完整容量）。`;
}
function renderStartupCost(){
 if(!catalog)return;
 const total={w:0,s:0,g:0};let tcBuildings=0;
 for(const line of lines){
   const buildingId=productionBuilding(line.id);
   if(buildingId===109){tcBuildings+=line.count;continue;}
   const cost=catalog.buildingCosts?.[String(buildingId)];
   if(!cost)continue;
   for(const type of ['w','s','g'])total[type]+=(cost[type]||0)*line.count;
 }
 if(tcBuildings>1){const tcCost=catalog.buildingCosts?.['109']||{};
   for(const type of ['w','s','g'])total[type]+=(tcCost[type]||0)*(tcBuildings-1);
 }
 const note=$('startup-cost');
 note.textContent=`另需一次性建造資源：木材 ${total.w}、石頭 ${total.s}、黃金 ${total.g}。預設第一座 TC 已存在；只計新增建築的基礎成本，不含房屋、建築折扣及科技成本。`;
}
function number(id){const e=$(id);if(!e.value.trim())return NaN;const n=Number(e.value);return Number.isFinite(n)&&n>0?n:NaN;}
function calculate(){if(!catalog)return;renderStartupCost();let r={f:number('farmRate'),w:number('woodRate'),g:number('goldRate')},cap=FARM_FOOD[farmLevel],farmWood=number('farmWoodCost');let error=Object.values(r).some(v=>!Number.isFinite(v))||!Number.isFinite(farmWood)?'採集速度及農田木材必須為正數 / Enter positive gathering rates and farm wood cost.':'';
const uptime=Number($('uptime').value)/100;let total={f:0,w:0,g:0};for(const l of lines){const u=currentUnit(l.id);if(!u||u.s<=0||l.count<1||l.count>50){error='生產線資料錯誤 / Invalid production line';break;}for(const k of ['f','w','g'])total[k]+=uptime*l.count*u[k]*60/effectiveTrainTime(u,productionBuilding(l.id));}
$('validation').hidden=!error;$('validation').textContent=error;const root=$('stats');root.replaceChildren();if(error){$('math').textContent='';$('resource-breakdown').replaceChildren();return;}
const reseed=total.f*farmWood/cap,wood=total.w+reseed,effectiveFoodRate=r.f*TECH_GROUPS.carry.rates[carryTech];const effectiveWoodRate=r.w*TECH_GROUPS.wood.rates[woodTech],effectiveGoldRate=r.g*TECH_GROUPS.gold.rates[goldTech];for(const [key,val] of [['food',total.f/effectiveFoodRate],['wood',wood/effectiveWoodRate],['gold',total.g/effectiveGoldRate]]){const box=document.createElement('div');box.className='stat';box.append(el('small',txt(key)),el('strong',String(Math.ceil(val))));root.append(box);}
$('math').textContent=`稼動率 ${Math.round(uptime*100)}% · ${language==='en'?'Resources per minute':'每分鐘所需資源'} F ${total.f.toFixed(1)} · W ${wood.toFixed(1)} · G ${total.g.toFixed(1)}；${language==='en'?'farm reseeding wood':'其中農田重播種木材'} ${reseed.toFixed(1)}/min`;
const detail=$('resource-breakdown');detail.replaceChildren();
if(lines.length){
 const table=document.createElement('table');table.className='resource-table';
 const head=document.createElement('thead'),header=document.createElement('tr');
 for(const label of ['生產線','每分鐘食物','每分鐘木材','每分鐘黃金']){const th=el('th',label);th.scope='col';header.append(th);}head.append(header);table.append(head);
 const body=document.createElement('tbody');
 for(const line of lines){const u=currentUnit(line.id);if(!u)continue;const tr=document.createElement('tr');
 for(const value of [`${name(u)} ×${line.count}`,...['f','w','g'].map(k=>(uptime*line.count*u[k]*60/effectiveTrainTime(u,productionBuilding(line.id))).toFixed(1))])tr.append(el('td',value));body.append(tr);}
 const tr=document.createElement('tr');for(const value of ['農田重播種','—',reseed.toFixed(1),'—'])tr.append(el('td',value));body.append(tr);table.append(body);detail.append(table);
}

}
function renderCiv(){const c=civs[civ],root=$('civContent');root.replaceChildren();if(!c)return;root.append(el('h3',c.name+' · '+c.type));for(const [k,items] of [['bonuses',c.bonuses],['unique',c.unique_units],['tech',c.unique_techs],['team',c.team_bonus]]){root.append(el('h4',txt(k)));const ul=document.createElement('ul');for(const item of items||[])ul.append(el('li',item));root.append(ul);}root.append(el('p',txt('unverified')));}
function updateAge(){document.querySelectorAll('[data-age]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.age)===age)));}
function renderAll(){updateText();updateAge();$('all-tiers').checked=allTiers;renderFarmTech();renderEcoTechs();renderProductionBonus();picker();drawLines();calculate();renderCiv();}
function reconcileLines(){
 const all=catalog?.civs[civ]?.units||[];
 const candidates=options();
 const direct=new Set(candidates.map(e=>e.id));
 const allById=new Map(all.map(e=>[e.id,e]));
 function rootId(id){
   let node=allById.get(id),hops=0;
   if(!node)return null;
   const building=node.building;
   while(node.upgradeFrom&&hops++<12){
     const parent=allById.get(node.upgradeFrom);
     if(!parent||parent.building!==building)break;
     node=parent;
   }
   return `${building}:${node.id}`;
 }
 const remapped=[];
 for(const line of lines){
   let id=line.id;
   if(!direct.has(id)){
     const key=rootId(id);
     const replacement=key?candidates.find(e=>rootId(e.id)===key):null;
     if(!replacement)continue;
     id=replacement.id;
   }
   const old=remapped.find(e=>e.id===id);
   if(old)old.count=Math.min(50,old.count+line.count);
   else if(remapped.length<12)remapped.push({id,count:line.count});
 }
 lines=remapped;
}
function changeScope(){reconcileLines();renderAll();}
const AGE_NAMES={dark:1,feudal:2,castle:3,imperial:4};
const AGE_SLUGS={1:'dark',2:'feudal',3:'castle',4:'imperial'};
const SHARE_NUMBERS={fr:['farmRate',1,120],wr:['woodRate',1,120],gr:['goldRate',1,120],fw:['farmWoodCost',1,200]};
function readSharedRates(q){
 for(const [key,[id,min,max]] of Object.entries(SHARE_NUMBERS)){
   if(!q.has(key))continue;
   const value=Number(q.get(key));
   if(Number.isFinite(value)&&value>=min&&value<=max&&q.get(key).trim()!=='')$(id).value=String(value);
 }
}
function readSharedPlan(){
 const q=new URLSearchParams(location.search);
 const chosen=[...Object.entries(catalog.civs)].find(([id,v])=>v.slug===q.get('civ')||id===q.get('civ'));
 if(chosen)civ=chosen[0];
 if(AGE_NAMES[q.get('age')])age=AGE_NAMES[q.get('age')];
 if(q.has('upgrades'))upgrades=q.get('upgrades')!=='0';
 if(q.has('all'))allTiers=q.get('all')==='1';
 if(q.has('farm')){const level=Number(q.get('farm'));if(Number.isInteger(level)&&level>=0&&level<=3)farmLevel=level;}
 const up=Number(q.get('up'));if(q.has('up')&&Number.isInteger(up)&&up>=50&&up<=100&&up%5===0)$('uptime').value=String(up);
 for(const [key,limit] of [['ct',2],['wt',3],['gt',2]]){if(!q.has(key))continue;const val=Number(q.get(key));if(Number.isInteger(val)&&val>=0&&val<=limit){if(key==='ct')carryTech=val;else if(key==='wt')woodTech=val;else goldTech=val;}}
 const specified=q.has('l');
 if(!specified)return false;
 lines=[];
 const allowed=eligible();
 for(const token of (q.get('l')||'').split(',')){
   const match=/^(\d{1,5})x(\d{1,2})$/.exec(token);
   if(!match)continue;
   const id=Number(match[1]),count=Number(match[2]);
   if(!allowed.has(id)||count<1||count>50||lines.length>=12)continue;
   let existing=lines.find(item=>item.id===id);
   if(existing)existing.count=Math.min(50,existing.count+count);
   else lines.push({id,count});
 }
 return true;
}
function shareUrl(){
 const url=new URL(location.href),q=url.searchParams;
 q.set('civ',catalog.civs[civ].slug);
 q.set('age',AGE_SLUGS[age]);
 q.set('upgrades',upgrades?'1':'0');
 q.set('all',allTiers?'1':'0');
 q.set('farm',String(farmLevel));
 q.set('ct',String(carryTech));q.set('wt',String(woodTech));q.set('gt',String(goldTech));
 q.set('l',lines.map(item=>`${item.id}x${item.count}`).join(','));
 q.set('up',$('uptime').value);
 for(const [key,[id,min,max]] of Object.entries(SHARE_NUMBERS)){const val=number(id);if(Number.isFinite(val)&&val>=min&&val<=max)q.set(key,String(val));else q.delete(key);}
 return url.href;
}
function scenarioMatches(entry,query){
 const haystack=[entry.unitName,entry.unitEn,entry.civName,entry.civSlug,entry.buildingName,String(entry.unit)].join(' ').toLowerCase();
 return haystack.includes(query);
}
function applyScenario(entry){
 if(!catalog?.civs[entry.civ])return;
 civ=entry.civ;age=entry.age;building=entry.building;
 upgrades=true;allTiers=true;farmLevel=0;woodTech=0;goldTech=0;carryTech=0;
 $('plan-civ').value=civ;$('civ').value=civ;$('upgrades-on').checked=true;
 $('uptime').value='100';$('uptime-value').textContent='100%';
 $('farmRate').value='22';$('woodRate').value='20';$('goldRate').value='22';
 $('farmWoodCost').value=catalog.civs[civ].slug==='teutons'?'36':'60';
 lines=entry.lines.map(a=>({id:Number(a.id),count:Number(a.count)}));
 const allowed=eligible();
 if(lines.some(a=>!allowed.has(a.id)))return; // Ignore stale or mismatched scenario data.
 renderAll();$('share-notice').textContent='已載入：'+entry.description;
 $('scenarios-panel').open=false;
 $('lab-heading').scrollIntoView({block:'start',behavior:'smooth'});
}
function renderScenarios(){
 const query=$('scenario-search').value.trim().toLowerCase();
 const filtered=scenarioCatalog.filter(item=>scenarioMatches(item,query));
 const root=$('scenario-grid');root.replaceChildren();
 const shown=filtered.slice(0,scenarioShown);
 for(const entry of shown){
  const unit=catalog?.units[String(entry.unit)];if(!unit)continue;
  const button=document.createElement('button');button.type='button';button.className='scenario-card';
  button.dataset.scenario=entry.id;
  button.setAttribute('aria-label','套用 '+entry.description);
  const img=document.createElement('img');img.src=unit.image;img.loading='lazy';img.alt='';img.width=50;img.height=50;
  const text=document.createElement('span');text.className='scenario-text';
  text.append(el('strong',entry.unitName),el('small',`${entry.civName} · ${['','黑暗','封建','城堡','帝王'][entry.age]} · ${entry.buildingName}`));
  const e=entry.estimate;if(e)text.append(el('small',`基準：田 ${e.farmers} · 木 ${e.lumberjacks} · 金 ${e.goldMiners}`));
  const c=entry.startupCost;if(c)text.append(el('small',`新建：木 ${c.w} · 石 ${c.s}`));
  button.append(img,text);button.addEventListener('click',()=>applyScenario(entry));root.append(button);
 }
 $('scenario-count').textContent=`已顯示 ${shown.length}／${filtered.length} 組（共 ${scenarioCatalog.length} 組）`;
 $('scenario-show-more').hidden=shown.length>=filtered.length;
 if(!filtered.length)root.append(el('p','沒有符合的情境，請試試兵種、文明或英文名稱。'));
}
$('scenario-search').addEventListener('input',()=>{scenarioShown=12;renderScenarios();});
$('scenario-show-more').addEventListener('click',()=>{scenarioShown+=16;renderScenarios();});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{language=b.dataset.lang;localStorage.setItem('aoe2_language',language);renderAll();}));
document.querySelectorAll('[data-age]').forEach(b=>b.addEventListener('click',()=>{age=Number(b.dataset.age);changeScope();}));
$('plan-civ').addEventListener('change',()=>{civ=$('plan-civ').value;$('civ').value=civ;changeScope();});
$('civ').addEventListener('change',()=>{civ=$('civ').value;$('plan-civ').value=civ;changeScope();});
$('clear-lines').addEventListener('click',()=>{lines=[];drawLines();calculate();});
$('uptime').addEventListener('input',()=>{$('uptime-value').textContent=$('uptime').value+'%';calculate();});
$('upgrades-on').addEventListener('change',e=>{upgrades=e.target.checked;changeScope();});
$('all-tiers').addEventListener('change',e=>{allTiers=e.target.checked;changeScope();});
$('farm-tech').addEventListener('change',()=>{farmLevel=Math.min(Number($('farm-tech').value),maxFarmLevel());renderFarmTech();calculate();});
$('carry-tech').addEventListener('change',()=>{carryTech=Math.min(Number($('carry-tech').value),maxTechLevel('carry'));renderEcoTechs();calculate();});
$('wood-tech').addEventListener('change',()=>{woodTech=Math.min(Number($('wood-tech').value),maxTechLevel('wood'));renderEcoTechs();calculate();});
$('gold-tech').addEventListener('change',()=>{goldTech=Math.min(Number($('gold-tech').value),maxTechLevel('gold'));renderEcoTechs();calculate();});
$('copy-plan').addEventListener('click',async()=>{const url=shareUrl(),notice=$('share-notice');try{await navigator.clipboard.writeText(url);notice.textContent='已複製配置連結，可直接分享或下次重開。';}catch{notice.textContent='複製失敗，配置連結：'+url;}});
for(const id of ['farmRate','woodRate','goldRate','farmWoodCost'])$(id).addEventListener('input',calculate);
Promise.all([fetch('./economy_catalog.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}),fetch('./civilizations.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}),fetch('./economy_scenarios.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();})]).then(([data,meta,scenarioData])=>{catalog=data;civs=meta.civs||{};scenarioCatalog=scenarioData.scenarios||[];for(const [id,c] of Object.entries(civs)){if(!catalog.civs[id])continue;$('plan-civ').append(new Option(c.name,id));$('civ').append(new Option(c.name,id));}$('plan-civ').value=civ;$('civ').value=civ;
// Open with the example requested: 1 TC + two Wei castle-age Hei Guang cavalry stables.
const shared=readSharedPlan();$('uptime-value').textContent=$('uptime').value+'%';$('plan-civ').value=civ;$('civ').value=civ;$('upgrades-on').checked=upgrades;const sample=options().some(e=>e.id===1944);if(!shared)lines=sample?[{id:83,count:1},{id:1944,count:2}]:[];renderAll();readSharedRates(new URLSearchParams(location.search));calculate();renderScenarios();}).catch(e=>{$('validation').hidden=false;$('validation').textContent='無法載入科技樹資料 / Catalog load failed: '+e.message;});
updateText();updateAge();
})();
