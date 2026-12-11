"use strict";
const DATA_URL="./opening_lab_data.json";
const MAX_STORED_STEPS=150;
const KEYS={prev:"ArrowLeft",next:"ArrowRight"};
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const element=document.createElement(tag);if(cls)element.className=cls;if(text!==undefined&&text!==null)element.textContent=text;return element;};
let builds=[],selected=null,activeIndex=0,done=new Set(),filter='全部';
const eras={"黑暗":"黑暗時代","升級中":"升級期間","封建":"封建時代","城堡":"城堡時代","帝王":"帝王時代"};
function safeStored(build){try{const saved=JSON.parse(localStorage.getItem('warroom-build-progress-v1:'+build.id)||'null');if(!saved||saved.version!==1)return new Set();return new Set((saved.done||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<build.steps.length).slice(0,MAX_STORED_STEPS));}catch{return new Set();}}
function save(){if(!selected)return;try{localStorage.setItem('warroom-build-progress-v1:'+selected.id,JSON.stringify({version:1,done:[...done].sort((a,b)=>a-b)}));}catch{/* storage disabled: interactions remain functional */}}
function findBuild(id){return builds.find(b=>b.id===id)||null;}
function renderList(){const needle=$('build-search').value.trim().toLocaleLowerCase();const result=builds.filter(b=>(filter==='全部'||(filter==='團戰'?b.maps.includes('2v2'):b.category===filter))&&[b.title,b.maps,b.goal,b.pop].join(' ').toLocaleLowerCase().includes(needle));
 const list=$('build-list'),fragment=document.createDocumentFragment();
 for(const b of result){const button=make('button',null,'build-option');button.type='button';button.dataset.build=b.id;button.setAttribute('aria-current',String(b.id===selected?.id));button.setAttribute('role','listitem');const img=document.createElement('img');img.src=b.icon;img.alt='';img.loading='lazy';button.append(img);const copy=make('span',null,'build-copy');copy.append(make('span',b.title,'build-name'),make('span',b.pop+' · '+b.maps,'build-sub'));button.append(copy);button.addEventListener('click',()=>choose(b.id));fragment.append(button);}
 list.replaceChildren(fragment);$('library-count').textContent=result.length+' 套符合條件';document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
}
function choose(id){const target=findBuild(id);if(!target)return;selected=target;done=safeStored(target);activeIndex=Math.min(Math.max(0,[...done].length),target.steps.length-1);
 const url=new URL(window.location.href);url.searchParams.set('build',id);history.replaceState(null,'',url.pathname+url.search+url.hash);renderList();renderLesson();
 if(window.matchMedia('(max-width: 750px)').matches)$('lesson').scrollIntoView({block:'start'});
}
function currentStep(){return selected?.steps[activeIndex]||null;}
function updateStep(index){if(!selected)return;activeIndex=Math.max(0,Math.min(index,selected.steps.length-1));renderLesson();}
function toggleStep(index){if(!selected)return;if(done.has(index))done.delete(index);else done.add(index);save();activeIndex=done.has(index)&&index<selected.steps.length-1?index+1:index;renderLesson();}
function addPill(container,content){container.append(make('span',content,'lesson-pill'));}
function renderLesson(){if(!selected)return;const build=selected,lesson=$('lesson'),fragment=document.createDocumentFragment();
 const head=make('div',null,'lesson-head'),img=document.createElement('img');img.src=build.icon;img.alt='';head.append(img);
 const headText=make('div',null,'lesson-head-text'),title=make('div',null,'lesson-title');title.append(make('h2',build.title));headText.append(title,make('p',build.maps+' · '+build.level,'lesson-tagline'));head.append(headText);fragment.append(head);
 const pills=make('div',null,'lesson-pills');addPill(pills,build.pop);addPill(pills,build.category+'主軸');if(build.timing)addPill(pills,'時間目標：'+build.timing);addPill(pills,build.steps.length+' 個節點');fragment.append(pills,make('p',build.goal,'lesson-summary'));
 const bar=make('div',null,'lesson-bar');bar.append(make('strong','練習進度'),make('span',done.size+'/'+build.steps.length+' 已完成'));fragment.append(bar);
 const progress=make('div',null,'progress'),fill=document.createElement('div');fill.style.width=(100*done.size/build.steps.length).toFixed(2)+'%';progress.setAttribute('role','progressbar');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(build.steps.length));progress.setAttribute('aria-valuenow',String(done.size));progress.setAttribute('aria-label','開局步驟完成進度');progress.append(fill);fragment.append(progress);
 const buttons=make('div',null,'lesson-controls');const prev=make('button','← 上一步','lesson-btn ghost');prev.disabled=activeIndex===0;prev.addEventListener('click',()=>updateStep(activeIndex-1));buttons.append(prev);
 const complete=make('button',done.has(activeIndex)?'取消此步完成':'完成這一步 ✓','lesson-btn primary');complete.addEventListener('click',()=>toggleStep(activeIndex));buttons.append(complete);
 const next=make('button','下一步 →','lesson-btn');next.disabled=activeIndex===build.steps.length-1;next.addEventListener('click',()=>updateStep(activeIndex+1));buttons.append(next);
 const reset=make('button','重置進度','lesson-btn ghost');reset.addEventListener('click',()=>{done.clear();save();activeIndex=0;renderLesson();});buttons.append(reset);fragment.append(buttons);
 const step=currentStep(),current=make('section',null,'current-step');current.setAttribute('aria-label','目前練習步驟');current.append(make('div',eras[step.era]+' · 第 '+(activeIndex+1)+'／'+build.steps.length+' 步','step-number'),make('h3',step.action));
 const marks=make('div',null,'step-marks');if(step.villagers!==null)marks.append(make('span','村民：'+step.villagers,'mark'));marks.append(make('span','進度：'+Math.round((activeIndex+1)/build.steps.length*100)+'%','mark'));current.append(marks);if(step.tip)current.append(make('p','注意：'+step.tip,'tip'));fragment.append(current);
 fragment.append(make('h3','完整練習時間軸','timeline-label'));
 const timeline=make('div',null,'timeline');let lastEra='';build.steps.forEach((step,index)=>{if(step.era!==lastEra){lastEra=step.era;timeline.append(make('div',eras[step.era]||step.era,'phase-title'));}
 const button=make('button',null,'timeline-step');button.type='button';button.setAttribute('aria-current',index===activeIndex?'step':'false');button.dataset.complete=String(done.has(index));button.append(make('span',String(index+1).padStart(2,'0'),'num'),make('span',step.action,'task'),make('span',done.has(index)?'✓':(step.villagers===null?'':step.villagers+' 村'),'state'));
 button.addEventListener('click',()=>updateStep(index));timeline.append(button);});fragment.append(timeline);
 const origin=make('p',null,'source-link');origin.append(make('span','這是戰情室自行撰寫的練習流程，並非原站逐字內容。更多專業作者開局請看 '));const link=make('a','AoE Buddy 原始資料庫 ↗');link.href=build.source;link.target='_blank';link.rel='noopener noreferrer';origin.append(link);fragment.append(origin);
 lesson.replaceChildren(fragment);
}
async function start(){try{const res=await fetch(DATA_URL,{cache:'no-cache'});if(!res.ok)throw Error('HTTP '+res.status);const payload=await res.json();builds=payload.builds||[];if(!builds.length)throw Error('無開局資料');$('build-count').textContent=String(builds.length);
 document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;renderList();}));$('build-search').addEventListener('input',renderList);
 document.addEventListener('keydown',event=>{const node=document.activeElement;if(!selected||event.altKey||event.ctrlKey||event.metaKey||['INPUT','TEXTAREA','SELECT'].includes(node?.tagName))return;if(event.key===KEYS.prev||event.key===KEYS.next){event.preventDefault();updateStep(activeIndex+(event.key===KEYS.next?1:-1));}});
 const wanted=new URLSearchParams(location.search).get('build');choose(findBuild(wanted)?wanted:builds[0].id);
 }catch(error){const lesson=$('lesson');lesson.replaceChildren(make('h2','開局資料讀取失敗'));lesson.append(make('p','請重新整理頁面，或返回兵種百科。'));$('library-count').textContent='目前無法載入';console.error('Opening lab',error.message);}}
start();
