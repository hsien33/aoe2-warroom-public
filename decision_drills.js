(()=>{'use strict';
const $=id=>document.getElementById(id);
let exercises=[],index=0,answers=new Map();
const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=String(txt);if(cls)x.className=cls;return x;};
function jump(id){const position=exercises.findIndex(x=>x.id===id);if(position>=0){index=position;render();}}
function render(){
 const card=$('drill-card'),counter=$('drill-progress');
 if(!card||!counter)return;
 if(!exercises.length){card.replaceChildren(el('p','訓練題庫暫時無法取得。'));return;}
 const item=exercises[index],given=answers.get(item.id),done=given!==undefined;
 counter.textContent=(index+1)+' / '+exercises.length+' · 已練 '+answers.size+' 題';
 $('drill-previous').disabled=index===0;
 $('drill-next').disabled=index===exercises.length-1;
 const wrap=el('article',undefined,'drill-question');
 const header=el('div',undefined,'heading');
 if(item.image){const image=el('img');image.src=item.image;image.loading='lazy';image.alt='情境兵種圖示';image.width=58;image.height=58;header.append(image);}
 const text=el('div');text.append(el('small',item.stage+' · '+item.map));
 text.append(el('h3',item.title));header.append(text);wrap.append(header);
 wrap.append(el('p',item.scene,'drill-scene'),el('h4',item.question));
 const choices=el('div',undefined,'drill-options');
 item.options.forEach((option,i)=>{
   const button=el('button',String(i+1)+'. '+option,'drill-option');
   button.type='button';
   if(done){
     button.disabled=true;
     if(i===item.correct)button.classList.add('correct');
     if(i===given&&i!==item.correct)button.classList.add('incorrect');
   }else button.addEventListener('click',()=>{answers.set(item.id,i);render();});
   choices.append(button);
 });
 wrap.append(choices);
 if(done){
   const result=el('section',undefined,'drill-result');
   result.append(el('h4',given===item.correct?'這題判斷正確':'更適合的決策是第 '+(item.correct+1)+' 個選項'));
   result.append(el('p',item.explain));
   const evidence=el('p');evidence.append(el('strong','賽後怎麼核對：'),document.createTextNode(item.replay_check));result.append(evidence);
   const task=el('p');task.append(el('strong','下場一件練習：'),document.createTextNode(item.practice));result.append(task);
   result.append(el('p','資料界線：這是虛構情境的判斷練習，不是 AI 讀過你這場的真實兵力或人口。','muted'));
   const redo=el('button','重新作答此題','drill-reset');redo.type='button';redo.addEventListener('click',()=>{answers.delete(item.id);render();});result.append(redo);
   wrap.append(result);
 }
 card.replaceChildren(wrap);
}
async function init(){
 if(!$('drill-card'))return;
 try{
 const response=await fetch('./api/knowledge.json');if(!response.ok)throw Error('HTTP '+response.status);
 const info=await response.json();exercises=Array.isArray(info.drills)?info.drills:[];
 const params=new URLSearchParams(location.search);
 const requested=params.get('drill');
 if(requested){
   const tab=document.querySelector('[data-section="drills"]');
   if(tab)tab.click();jump(requested);
 }
 render();
 }catch{ $('drill-card').replaceChildren(el('p','無法讀取本機訓練題庫，請檢查連線。')); }
}
$('drill-previous')?.addEventListener('click',()=>{index=Math.max(0,index-1);render();});
$('drill-next')?.addEventListener('click',()=>{index=Math.min(exercises.length-1,index+1);render();});
init();
})();