(()=>{'use strict';
const $=id=>document.getElementById(id);
const node=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(className)e.className=className;return e;};
let paths=[],selected='',done=new Map();
const safeId=value=>typeof value==='string'&&/^[a-z][a-z0-9-]{0,60}$/.test(value);
function link(text,key,id){const a=node('a',text,'counter-drill-link');a.href='./knowledge.html?'+key+'='+encodeURIComponent(id);return a;}
function render(){
 const target=$('study-path-content'),id=$('study-path-choice')?.value;
 const path=paths.find(p=>p.id===id);if(!target||!path)return;
 selected=id;
 const checked=done.get(id)||new Set(),fragment=document.createDocumentFragment();
 const heading=node('div',undefined,'study-heading');
 if(path.image){const img=node('img');img.src=path.image;img.alt='單位圖示';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.remove(),{once:true});heading.append(img);}
 const text=node('div');text.append(node('h3',path.title),node('small',(path.level||'')+' · '+(path.map||'')+' · '+(path.mode||'')));heading.append(text);
 fragment.append(heading,node('p',path.why));
 const status=node('p',undefined,'study-progress');status.textContent='本次頁面勾選 '+checked.size+'／5 場；不會自動保存，也不代表已驗證天梯勝負。';fragment.append(status);
 const items=node('div',undefined,'study-game-list');
 path.games.forEach((game,index)=>{
  const item=node('article',undefined,'study-game');
  const label=node('label',undefined,'study-game-label'),input=node('input');
  input.type='checkbox';input.checked=checked.has(index);input.setAttribute('aria-label','第'+(index+1)+'場完成');
  input.addEventListener('change',()=>{const set=done.get(id)||new Set();input.checked?set.add(index):set.delete(index);done.set(id,set);render();});
  label.append(input,node('strong','第 '+(index+1)+' 場｜'+game.target));item.append(label);
  const action=node('p');action.append(node('strong','這場怎麼練：'),document.createTextNode(game.action));
  const evidence=node('p');evidence.append(node('strong','回播怎麼核對：'),document.createTextNode(game.review));
  item.append(action,evidence);items.append(item);
 });fragment.append(items);
 const bottom=node('div',undefined,'study-links');
 if(safeId(path.manual_id))bottom.append(link('閱讀對應戰術手冊','manual',path.manual_id));
 if(safeId(path.drill_id))bottom.append(link('先做相關實戰決策題','drill',path.drill_id));
 fragment.append(bottom);
 fragment.append(node('p','重要：此處是原創練習規劃，不能據此推論實際村民存活、TC 閒置、部隊位置或戰損；真實狀態需畫面或可靠 CA／遊戲引擎資料。','muted'));
 target.replaceChildren(fragment);
}
function reset(){done.delete(selected);render();}
async function init(){
 const select=$('study-path-choice');if(!select)return;
 try{
  const response=await fetch('./api/knowledge.json');if(!response.ok)throw Error('HTTP '+response.status);
  const data=await response.json();paths=Array.isArray(data.study_paths)?data.study_paths:[];
  if(!paths.length)throw Error('未取得訓練路線');
  const fragment=document.createDocumentFragment();
  for(const path of paths){const option=node('option',path.title);option.value=path.id;fragment.append(option);}
  select.replaceChildren(fragment);
  const query=new URLSearchParams(location.search).get('path');
  if(paths.some(path=>path.id===query)){select.value=query;
   document.querySelector('[data-section="study_paths"]')?.click();
  }
  selected=select.value;render();
 }catch(error){$('study-path-content').replaceChildren(node('p','暫時無法載入訓練路線：'+error.message));}
}
$('study-path-choice')?.addEventListener('change',render);
$('study-path-reset')?.addEventListener('click',reset);
init();
})();