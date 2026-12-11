'use strict';
/* Shared site-wide language selector. Exact editorial translations only:
   match/player/source text is deliberately not machine-translated. */
(() => {
  const KEY = 'aoe2_language';
  const modes = ['zh','en','both'];
  const pairs = {
    '世紀帝國戰情室':'Age of Empires II War Room',
    '世紀帝國 II 決定版':'Age of Empires II: Definitive Edition',
    '對局復盤':'Match Review',
    '天梯紀錄':'Ranked Match History',
    '進步追蹤':'Progress Tracking',
    '訓練路線':'Training Plan',
    '天梯玩家搜尋':'Ranked Player Search',
    '文明與經濟｜Civ & Eco':'Civilizations & Economy',
    '玩家設定':'Player Settings',
    '同步本機重播':'Sync Local Replays',
    '匯入檔案':'Import File',
    '切換重播':'Select Replay',
    '重播資料儲存在這台電腦':'Replay data stays on this computer',
    '升到封建與村民數':'Feudal arrival & villagers',
    '升到城堡與村民數':'Castle arrival & villagers',
    '升到帝王與村民數':'Imperial arrival & villagers',
    '術語：P（Population）是畫面總人口，包含斥候與軍事單位；標準暗黑開局 18P 通常是 17 村＋1 斥候。18 村則通常為 19P（斥候仍存活時）。每個時代點升時的 P、村民與軍事人口須分開核實，不能把起始 TC 累計生產數冒稱總人口。':'Terminology: P (population) is total population on screen, including scouts and military. With a typical Dark Age opening, 18P means 17 villagers plus one scout. Eighteen villagers would usually equal 19P if the scout is still alive. At each age-up click, verify total population, villagers and military separately; never label cumulative production from the starting Town Center as total P.',
    '城堡後五分鐘排程':'First five minutes after Castle: queued orders',
    '城堡後偏軍事投入':'Castle-age military-focused queues',
    '開局、升級與資源配置':'Opening, age-up & resource allocation',
    '首種軍事':'First military unit',
    '升到封建（點升）':'Feudal arrival (click-up)',
    '升到城堡（點升）':'Castle arrival (click-up)',
    '升到帝王（點升）':'Imperial arrival (click-up)',
    '前 15 分鐘指令成本':'Order costs in the first 15 minutes',
    '日期':'Date', '地圖':'Map', '開局／轉型':'Opening / transition',
    '文明／隊友':'Civilization / teammate', '結果':'Result',
    '暗黑TC空轉（估）':'Dark Age TC idle (estimated)',
    '2v2 雙人分工復盤':'2v2 Team Coordination Review',
    '可定位的操作與改進線索':'Actions and evidence to revisit',
    '這位玩家下場先修正':'Next match: one action to improve',
    '分時段兵種生產指令':'Military production orders by period',
    '封建時代':'Feudal Age', '城堡時代':'Castle Age', '帝王時代':'Imperial Age',
    '我方':'Our team', '敵方':'Opponents', '勝':'Win', '敗':'Loss',
    '中文':'中文', 'English':'English', '中 EN':'中 EN',
    '儲存設定':'Save Settings', '關閉設定':'Close Settings',
    '目前天梯 Elo':'Current ranked Elo', '主要玩家':'Primary player',
    '尚無證據':'No evidence yet', '進行中':'In progress',
    '實際村民數／P：待遊戲引擎或 CaptureAge 核對':'Actual villagers / population: requires engine or CaptureAge verification',
    '教練建議':'Coach recommendation',
    '當前主練':'Current training priority',
    '單場教練處方':'Match-specific coaching action',
    '未知地圖':'Unknown map',
    '無可驗證的完整五分鐘資料':'No verifiable full five-minute window'
  };
  // Curated, replay-specific coaching copy: translations are evidence-preserving,
  // not generated claims. New AI prose still needs review before being published in English.
  Object.assign(pairs, {
    '跳到主要內容':'Skip to main content',
    '這一場，真正要改進的是什麼？':'What matters most to improve from this match?',
    '1 · 找出不足':'1 · Identify the gap',
    '2 · 下場具體做法':'2 · One action for your next match',
    '3 · 怎麼確認練會':'3 · Verify the improvement',
    '只修正這一件':'Focus on just this one change',
    '用五場同條件對局驗收':'Verify over five comparable matches',
    '帶著本場問題安排五場練習':'Start a five-match practice challenge based on this replay',
    '城堡後偏軍事投入':'Military-focused queues after reaching Castle Age',
    '你打出了 14 村的領先':'You established a 14-villager lead',
    '黑光騎打出了領先，接下來沒把領先換成經濟和帝王時代':
      'Your cavalry raid created a lead, but the follow-up did not convert it into sustained economy and Imperial Age.',
    '下一場第一波殺到村民後，把主力拉到安全點。用全選城鎮中心的快捷鍵續村，再決定用現有兵封住資源，或調人採金準備上帝。':
      'After your first successful villager raid, pull the army to safety. Select all town centers and queue villagers; then decide whether to deny resources with your existing units or shift villagers to gold for Imperial Age.',
    '若兩座城鎮中心已運作，且計畫繼續擴經濟，成功騷擾後五分鐘至少排 18 名村民，並用重播核對實際出村。':
      'If two town centers are operating and you intend to expand your economy, queue at least 18 villagers during the five minutes after a successful raid, then verify actual production in the replay.',
    '這是本場一項最優先修正，不等於完整勝敗因果。跨場的三大訓練優先順序另看「訓練路線」。':
      'This is one priority correction, not a complete explanation of the result. See Training Plan for your three cross-match priorities.',
    '優勢拿到後，五分鐘做對了嗎？':'After gaining an advantage, did you use the next five minutes well?',
    '回看經畫面核對的領先時刻，而非憑空猜測擊殺':'Use an advantage timestamp verified on-screen, rather than guessing when a raid succeeded.',
    '已人工核對的優勢時點 · 接下來五分鐘':'Human-verified advantage · the following five minutes',
    '這場輸在哪裡':'Where did this match turn against you?',
    '已用遊戲畫面核對':'Verified against gameplay footage',
    '回看領先時刻':'Review the lead timestamp',
    '回看五分鐘後':'Review five minutes later',
    'AI 深度復盤':'AI Deep Replay Review',
    '重新分析這場':'Reanalyze this match',
    '關鍵決策與轉折':'Critical decisions and turning points',
    '分析已保存':'Analysis saved',
    '證據程度':'Evidence confidence',
    '村民 0 次，軍事 19 次（非真正出生）':
      '0 villager queues and 19 military queues (orders, not confirmed completed units)',
    '城堡後偏軍事投入：這五分鐘大量排兵、少排村。若當時不是刻意一波進攻，下場每隔約一分鐘切回 TC 確認生產是否中斷。':
      'Castle-age military focus: many military orders, few villager orders. Unless you deliberately planned an all-in, check your town-center production about once per minute next match.',
    '先排偵察騎兵，後有弓兵排程':
      'Scout cavalry orders came first, followed by archer production orders.'
  });
  // Only verified translations are displayed. Never send private replay notes to a third-party service.
  const glossary = {
    '西班牙人':'Spanish','魏國':'Wei','肉馬轉弓兵':'Scouts into Archers',
    '肉馬（斥候）開局':'Scout cavalry opening','超級隨機':'MegaRandom',
    '變動開局':'Variable opening','阿拉伯':'Arabia','競技場':'Arena',
    '天梯':'Ranked','封建':'Feudal','城堡':'Castle','帝王':'Imperial',
    '村民':'villagers','軍事':'military','不是存活數':'not surviving count',
    '不是實際出生':'not confirmed completed units',
    '非真正出生':'not confirmed completed units',
    '初始 TC 累計生產估計':'Initial TC cumulative production estimate',
    '實際村民數／P':'Actual villagers / population',
    '點升':'clicked','升到':'reached',
    '待遊戲引擎或 CaptureAge 核對':'requires game engine or CaptureAge verification',
    '已由人工畫面核對的復盤':'Human-reviewed replay analysis',
    '尚未核對':'not yet verified','勝':'Win','敗':'Loss'
  };
  const chinese = /[\u3400-\u9fff]/;
  let mode = modes.includes(localStorage.getItem(KEY)) ? localStorage.getItem(KEY) : 'zh';
  let modifying = false;
  const pending = 'English translation not yet verified for this replay note.';
  const pairsSorted = Object.entries(glossary).sort((a,b) => b[0].length-a[0].length);
  function english(text) {
    if (Object.prototype.hasOwnProperty.call(pairs,text)) return pairs[text];
    const pointAge = text.match(/^點(封建|城堡|帝王)時：起始 TC 累計生產約 (\d+) 村民（非實際存活村民）$/);
    if (pointAge) return 'When clicking ' + ({封建:'Feudal',城堡:'Castle',帝王:'Imperial'}[pointAge[1]]) +
      ': starting TC estimated cumulative production was ' + pointAge[2] +
      ' villagers (NOT the verified number alive).';
    const populationEvidence = text.match(/^點(封建|城堡|帝王)當下：實際村民數、軍事人口與總 P 尚待重播畫面／CaptureAge 核對$/);
    if (populationEvidence) return 'At the ' + ({封建:'Feudal',城堡:'Castle',帝王:'Imperial'}[populationEvidence[1]]) +
      ' age-up click: actual villagers, military population, and total population still require replay footage / CaptureAge verification.';
    const noVillagers = text.match(/^點(封建|城堡|帝王)時：村民數尚無可驗證資料$/);
    if (noVillagers) return 'No verified villager count at the ' +
      ({封建:'Feudal',城堡:'Castle',帝王:'Imperial'}[noVillagers[1]]) + ' age-up click.';
    const age = text.match(/^升到(封建|城堡|帝王)\s+(\d+:\d{2})（點升\s+(\d+:\d{2})）$/);
    if (age) return ({封建:'Feudal',城堡:'Castle',帝王:'Imperial'}[age[1]]) +
      ' reached ' + age[2] + ' (clicked ' + age[3] + ')';
    const villagers = text.match(/^實際村民數／P：待遊戲引擎或 CaptureAge 核對\s*·?\s*(?:初始 TC 累計生產估計\s+(\d+)\s+村民（不是存活數）)?$/);
    if (villagers) return 'Actual living villagers / population: requires engine or CaptureAge verification.' +
      (villagers[1] ? ' Initial TC cumulative production estimate: ' + villagers[1] + ' villagers (not surviving count).' : '');
    let translated = text;
    for (const [zh,en] of pairsSorted) translated = translated.split(zh).join(en);
    if (!chinese.test(translated)) return translated;
    // An untranslated historical/AI note is not falsely presented as a translation.
    return pending;
  }
  function applyMode(unit) {
    const original = unit.dataset.i18nSource || '';
    const zh = unit.querySelector('.i18n-zh'), en = unit.querySelector('.i18n-en');
    if (!zh || !en) return;
    const translated = english(original);
    zh.textContent = original; en.textContent = translated;
    en.classList.toggle('translation-pending', translated === pending);
    zh.hidden = mode === 'en'; en.hidden = mode === 'zh';
    unit.classList.toggle('is-bilingual', mode === 'both');
    unit.classList.toggle('is-pending', translated === pending);
  }
  function transform(node) {
    if (node.nodeType !== Node.TEXT_NODE || !node.parentElement) return;
    const p = node.parentElement;
    if (p.closest('script,style,textarea,select,option,code,pre,[contenteditable],.language-actions,.i18n-unit,#language-coverage-note')) return;
    const raw = node.nodeValue || '';
    const core = raw.trim();
    if (!core || (!chinese.test(core) && !Object.prototype.hasOwnProperty.call(pairs,core))) return;
    // Leave player-entered inputs and short proper names intact unless we can translate.
    if (p.closest('[data-player-name]')) return;
    const unit = document.createElement('span');
    unit.className = 'i18n-unit';
    unit.dataset.i18nSource = core;
    const zh = document.createElement('span'); zh.className = 'i18n-zh'; zh.lang = 'zh-Hant';
    const en = document.createElement('span'); en.className = 'i18n-en'; en.lang = 'en';
    unit.append(zh,en);
    const leading = raw.match(/^\s*/)[0], trailing = raw.match(/\s*$/)[0];
    const fragment = document.createDocumentFragment();
    if (leading) fragment.append(document.createTextNode(leading));
    fragment.append(unit);
    if (trailing) fragment.append(document.createTextNode(trailing));
    node.replaceWith(fragment);
    applyMode(unit);
  }
  function translate(area) {
    if (!area) return;
    const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(transform);
  }
  function consolidateUntranslatedNotes() {
    // The source often splits one paragraph across several nodes. Avoid
    // repeating the same warning after every bold span or timestamp.
    const seen = new Set();
    document.querySelectorAll('.i18n-unit.is-pending').forEach(unit => {
      const block = unit.closest('p,li,td,th,h1,h2,h3,h4,h5,button,summary') || unit.parentElement;
      const englishSpan = unit.querySelector('.i18n-en');
      if (!englishSpan || mode === 'zh') return;
      if (seen.has(block)) englishSpan.hidden = true;
      else seen.add(block);
    });
  }
  function update() {
    modifying = true;
    document.documentElement.lang = mode === 'en' ? 'en' : 'zh-Hant';
    document.body.dataset.languageMode = mode;
    document.querySelectorAll('[data-site-lang]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.siteLang === mode)));
    translate(document.body);
    document.querySelectorAll('.i18n-unit').forEach(applyMode);
    consolidateUntranslatedNotes();
    const note = document.getElementById('language-coverage-note');
    if (note) {
      note.hidden = mode === 'zh';
      note.textContent = mode === 'en'
        ? 'Verified translations are shown. Untranslated replay notes are marked, not guessed.'
        : '英文尚未核實的復盤內容會明確標示。完整中文在上、英文在下。';
    }
    modifying = false;
  }
  document.querySelectorAll('[data-site-lang]').forEach(b => b.addEventListener('click',() => {
    mode = b.dataset.siteLang; localStorage.setItem(KEY,mode); update();
  }));
  const observer = new MutationObserver(changes => {
    if (modifying) return;
    modifying = true;
    for (const change of changes) {
      for (const node of change.addedNodes) {
        if (node.nodeType === Node.TEXT_NODE) transform(node);
        else if (node.nodeType === Node.ELEMENT_NODE && !node.closest('.i18n-unit')) translate(node);
      }
    }
    consolidateUntranslatedNotes();
    modifying = false;
  });
  observer.observe(document.body,{childList:true,subtree:true});
  update();
})();