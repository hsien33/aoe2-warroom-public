(()=>{'use strict';
const $=id=>document.getElementById(id);
const make=(tag,text,className)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text);if(className)node.className=className;return node;};
const line=(label,value)=>{const node=make('p');node.append(make('strong',label+'：'),document.createTextNode(String(value||'暫無可靠資料')));return node;};
function paragraph(parent,label,value){parent.append(line(label,value));}
function bulleted(parent,title,items){
  if(!Array.isArray(items)||!items.length)return;
  parent.append(make('h3',title));
  const list=make('ul');for(const value of items){if(typeof value==='string'&&value.trim())list.append(make('li',value));}
  parent.append(list);
}
const contexts={
 arabia:{label:'阿拉伯／開放陸圖',
   intro:'優先查第一波偵察、裸露採金與外圍木材，避免把封閉圖快城流程直接照搬。',
   decision:'封建打完第一波後要重新選擇升城或補兵，不要只為了消耗對方而持續硬撞反制單位。'},
 arena:{label:'競技場／封閉陸圖',
   intro:'要區分守牆、聖物、中場城堡和快速上帝；封建斥候騷擾不一定是最佳主題。',
   decision:'城堡期優先確認對手前置城堡／僧侶／攻城工坊，計算自己下一步是多 TC、控圖或升帝。'},
 megarandom:{label:'超級隨機／未知地形',
   intro:'先核實地形、初始資源與對手位置；不能因為畫面像阿拉伯就直接套阿拉伯開局。',
   decision:'第一波偵查後再決定走斥候、弓兵或快城；把對手重要資源與通道位置加入判斷。'},
 water:{label:'海圖／混合圖',
   intro:'先確認漁船、碼頭、登陸通道與海軍科技；陸戰配兵建議不能取代制海權。',
   decision:'區分船隻戰鬥、漁業經濟和陸軍登陸防禦，再決定先投資海上或陸上部隊。'}
};
const modes={
 '1v1':'你要獨立兼顧經濟、反制與進攻時機；偵查到反制兵後，優先調整自己主力與資源方向。',
 '2v2':'你與隊友的文明、兵種和到場時間都會改變這套對位。先約定主騎兵／遠程或其他互補組合，再確認共同主攻與支援時點。'
};
let requestId=0;
const selects=['matchup-ours','matchup-rival','matchup-map','matchup-mode'];
function addIcon(parent, civId, civs){
  const civ=civs.find(x=>String(x.id)===String(civId));
  if(!civ)return;
  const url=civ.image;
  if(url){const img=make('img');img.src=url;img.alt=civ.name+' 文明圖示';img.loading='lazy';img.width=52;img.height=52;parent.append(img);}
}
function linkToGuide(parent,text,section,query){
  const link=make('button',text,'guide-jump');link.type='button';link.addEventListener('click',()=>{
    const tab=document.querySelector('[data-section="'+section+'"]');
    if(tab){tab.click();$('search').value=query; $('search').dispatchEvent(new Event('input'));}
  });parent.append(link);
}
async function refresh(civs){
  const nonce=++requestId;
  const our=$('matchup-ours').value,enemy=$('matchup-rival').value;
  const map=$('matchup-map').value,mode=$('matchup-mode').value;
  $('matchup-status').textContent='正在建立公開版文明資料比較…';
  try{
    if(!/^\d+$/.test(our)||!/^\d+$/.test(enemy))throw Error('文明編號無效');
    const current=civs.find(x=>String(x.id)===our);
    const opponent=civs.find(x=>String(x.id)===enemy);
    if(!current||!opponent)throw Error('文明選擇無效');
    const data={ours:current,enemy:opponent,coverage:'public-static',battle_plan:{eras:[],combinations:[],signals:[],practice:{trigger:'偵查對手主力兵種',action:'核對科技樹並調整反制',verify:'回顧出兵與升級時機'}}};if(nonce!==requestId)return;
    const root=$('matchup-guide'),frag=document.createDocumentFragment();
    const hero=make('div',undefined,'matchup-hero');
    addIcon(hero,our,civs);hero.append(make('strong',(data.ours?.name||'我方')+' VS '+(data.enemy?.name||'對手')));
    addIcon(hero,enemy,civs);frag.append(hero);
    const status=make('p',data.coverage==='curated'?'本站有此配對的專門撰寫內容，仍需查核當前遊戲版本與真實出兵。':'公開版僅比較兩文明的靜態資料與地圖決策框架；不提供伺服器對位評分或即時勝率。','muted');
    frag.append(status);
    const summary=make('article',undefined,'matchup-guide-card');
    summary.append(make('h3','文明定位與地圖決策'));
    paragraph(summary,'我方',data.ours?.type);
    paragraph(summary,'對手',data.enemy?.type);
    paragraph(summary,'地圖',contexts[map]?.intro);
    paragraph(summary,'該如何調整',contexts[map]?.decision);
    paragraph(summary,'對戰模式',modes[mode]);
    frag.append(summary);
    const compare=make('div',undefined,'matchup-guide-grid');
    for(const [label,civ] of [['我方文明特色',data.ours],['對手文明特色',data.enemy]]){
      const box=make('article',undefined,'matchup-guide-card');box.append(make('h3',label+' · '+(civ?.name||'')));
      bulleted(box,'已安裝遊戲字串：文明加成',(civ?.bonuses||[]).slice(0,4));
      bulleted(box,'特殊單位',(civ?.unique_units||[]).slice(0,3));
      bulleted(box,'特殊科技',(civ?.unique_techs||[]).slice(0,3));
      compare.append(box);
    }
    frag.append(compare);
    const plan=data.battle_plan||{};
    const stages=make('section',undefined,'matchup-stage-grid');
    for(const stage of plan.eras||[]){
      const item=make('article',undefined,'matchup-guide-card');
      item.append(make('h3',(stage.name||'時代')+'：'+(stage.mission||'')));
      paragraph(item,'我方重點',stage.our_edge);
      paragraph(item,'對手可能的方向',stage.their_edge);
      paragraph(item,'當下決策',stage.decision);
      stages.append(item);
    }
    frag.append(make('h3','暗黑到帝王：逐時代決策參考'));frag.append(stages);
    const pairs=make('section',undefined,'matchup-guide-card');
    pairs.append(make('h3','配兵與反制的決策條件'));
    for(const combo of (plan.combinations||[]).slice(0,4)){
      const block=make('div');block.append(make('h4',combo.name||'搭配'));
      paragraph(block,'使用時機',combo.when);
      paragraph(block,'該怎麼做',combo.do);
      paragraph(block,'要避開',combo.watch);
      pairs.append(block);
    }
    bulleted(pairs,'當場要辨識的訊號',(plan.signals||[]).map(v=>(v.if||'')+' → '+(v.then||'')));
    frag.append(pairs);
    const action=make('section',undefined,'matchup-guide-card');
    action.append(make('h3','下場只練一個決策'));
    paragraph(action,'觸發點',plan.practice?.trigger||'看到對方第一波反制');
    paragraph(action,'你要做',plan.practice?.action||'先偵查，核對科技樹後再轉兵');
    paragraph(action,'怎麼驗收',plan.practice?.verify||'重播核對實際排村、升級與軍事指令');
    linkToGuide(action,'查看實戰反制卡','counters','長槍');
    linkToGuide(action,'查看開局與轉型','build_orders','');
    frag.append(action);
    const warning=make('p','資料界線：本機文明文字／既有對位教學與條件式地圖建議；不代表最新版本勝率、實際戰場人口、實際可生兵種、敵方當時可見資訊。','muted');
    frag.append(warning);root.replaceChildren(frag);
    $('matchup-status').textContent='已建立 '+(contexts[map]?.label||'')+'、'+mode+' 的條件式對位教學。';
  }catch(error){
    if(nonce!==requestId)return;
    $('matchup-status').textContent='目前無法產生對位：'+error.message;
    $('matchup-guide').replaceChildren();
  }
}
async function init(){
  if(!$('matchup-ours')||!$('matchup-rival'))return;
  try{
    const res=await fetch('./api/knowledge.json');if(!res.ok)throw Error('無法載入本機文明');
    const data=await res.json(),civs=data.civs||[];
    if(!civs.length)throw Error('文明資料為空');
    for(const name of ['matchup-ours','matchup-rival']){
      const select=$(name);const frag=document.createDocumentFragment();
      for(const civ of civs){const option=make('option',civ.name+' · '+civ.type);option.value=String(civ.id);frag.append(option);}
      select.replaceChildren(frag);
    }
    const query=new URLSearchParams(location.search);
    const ids=new Set(civs.map(x=>String(x.id)));
    $('matchup-ours').value=ids.has(query.get('ours'))?query.get('ours'):ids.has('51')?'51':String(civs[0].id);
    $('matchup-rival').value=ids.has(query.get('enemy'))?query.get('enemy'):ids.has('14')?'14':String(civs[1].id);
    $('matchup-map').value=contexts[query.get('map')]?query.get('map'):'arabia';
    $('matchup-mode').value=Object.prototype.hasOwnProperty.call(modes,query.get('mode'))?query.get('mode'):'1v1';
    for(const id of selects)$(id).addEventListener('change',()=>refresh(civs));
    if(query.has('ours')||query.has('enemy')){
      const tab=document.querySelector('[data-section="matchup"]');if(tab)tab.click();
    }
    await refresh(civs);
  }catch(error){$('matchup-status').textContent='目前無法取得文明資料：'+error.message;}
}
init();
})();