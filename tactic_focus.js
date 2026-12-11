(()=>{'use strict';
const byId=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e;};
let cards=[],selected=null,checked=new Set();
function render(){
 const section=byId('tactic-focus-section'),out=byId('tactic-focus-content');
 if(!section||!out)return;
 section.hidden=!selected;
 if(!selected){out.replaceChildren();return;}
 const card=selected,root=document.createDocumentFragment();
 const heading=make('h3','第 '+String(card.number).padStart(3,'0')+' 項｜'+card.name);
 root.append(heading,make('p',card.category+' · 條件式練習，並非已確認這場發生相同狀況','muted'));
 const steps=[
  ['辨識情境','先看局面是否符合：'+card.situation],
  ['下一個操作','當下準備執行：'+card.action],
  ['避免不利選擇','刻意避免：'+card.avoid],
  ['重播核對','賽後查證：'+card.evidence],
  ['五場比較','在接下來五場同類對局中，記錄至少四場有沒有做出上述選擇；沒有戰場證據的部分標記為未知。']
 ];
 const list=make('ol',undefined,'tactic-focus-steps');
 for(const [index,[title,detail]] of steps.entries()){
  const li=make('li');
  const label=make('label',undefined,'tactic-focus-step');
  const input=make('input');input.type='checkbox';input.checked=checked.has(index);
  input.setAttribute('aria-label','完成步驟 '+(index+1)+' '+title);
  input.addEventListener('change',()=>{if(input.checked)checked.add(index);else checked.delete(index);status.textContent='本次頁面進度：'+checked.size+'／5（不是天梯真實戰績）';});
  label.append(input,make('strong',title));li.append(label,make('p',detail));list.append(li);
 }
 root.append(list);
 const status=make('p','本次頁面進度：'+checked.size+'／5（不是天梯真實戰績）','tactic-focus-status');
 root.append(status);
 const related=card.related_learning||{};
 for(const [name,key] of [['五場進階訓練','path'],['延伸戰術手冊','manual'],['決策情境題','drill']]){
  const id=related[key];
  if(typeof id!=='string'||!/^[a-z][a-z0-9-]{0,60}$/.test(id))continue;
  const a=make('a',name,'counter-drill-link');a.href='./knowledge.html?'+key+'='+encodeURIComponent(id);root.append(a);
 }
 out.replaceChildren(root);
}
function select(id,scroll){
 const card=cards.find(x=>x.id===id);if(!card)return;
 selected=card;checked=new Set();render();
 if(scroll)byId('tactic-focus-section')?.scrollIntoView({behavior:'smooth',block:'start'});
}
async function init(){
 const section=byId('tactic-focus-section');if(!section)return;
 document.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-tactic-focus]');
  if(!button)return;
  select(button.dataset.tacticFocus,true);
 });
 byId('tactic-focus-clear')?.addEventListener('click',()=>{selected=null;checked.clear();render();});
 try{
  const response=await fetch('./api/knowledge.json');
  if(!response.ok)throw Error('HTTP '+response.status);
  const knowledge=await response.json();
  cards=Array.isArray(knowledge.tactics100)?knowledge.tactics100:[];
  const query=new URLSearchParams(location.search).get('focus');
  if(query && cards.some(x=>x.id===query)){
    document.querySelector('[data-section="tactics100"]')?.click();
    select(query,false);
  }
 }catch(error){section.hidden=false;byId('tactic-focus-content').replaceChildren(make('p','無法讀取練習內容：'+error.message));}
}
init();
})();