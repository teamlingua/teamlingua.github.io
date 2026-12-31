/* t215: 我的 page — merged 使用说明与金币说明, invite membership rules, 积分 -> 金币 everywhere visible */
(function () {
  'use strict';
  if (window.__t215) return; window.__t215 = true;

  function lang() {
    try { var l = (window.getLang && window.getLang()) || localStorage.getItem('tl_lang') || 'zh'; return String(l).slice(0, 2).toLowerCase(); } catch (_) { return 'zh'; }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- 1. merged guide ---------- */
  var G = {
    zh: {
      title: '使用说明与金币说明',
      how: '怎么用',
      howL: [
        '在首页「今日任务」下面点「想多练」，可以按听力、口语、阅读、写作、听写筛选题目，不选题型时默认混合出题，题目不限量。也可以从「Qiqi 急找你」进入「我的人生」，跟着剧情练英语。',
        '完成任意 1 题即可保持连续学习 🔥。',
        '同一等级做满 15 题且近 15 题正确率达到 80% 升阶，低于 40% 降阶（当日重复作答与错题本复习不计入）。普通练习共 5 个等级、每级 3 个小阶：Lv.1 基础句 (A1)、Lv.2 日常沟通 (A2)、Lv.3 职场熟练 (B1)、Lv.4 职场高阶 (B2)、Lv.5 流利表达 (C1)。',
        '口语请先开口，再点「标记已练习」才得金币。没有麦克风时，可用无麦跟读自评（勾选后点「标记已练习」），不计入口语统计，也不计金币。',
        '英语基础比较弱？可以先做「🌱 零基础」，通过后再来普通练习。',
        '答错的题目会自动进入错题本，可立即复练，也可按 1/3/7/14 天计划复习。'
      ],
      coin: '金币怎么得',
      coinL: [
        '答对一题 +1 金币。同一道题当天（新西兰时间）重复作答不再加金币；答题得到的金币每天最多 300。',
        '今日任务有四项：主线、收菜、喂宠物、复习错题。四项全部完成，额外 +50 金币，每天一次。',
        '「想多练」每做满 5 题掉一个金币宝箱，打开随机得 3–10 金币。宝箱按第几个五题分为：第 1 个铁、第 2 个铜、第 3 个银、第 4 个金，第 5 个及以后是铂金。',
        '每天学习满 20 分钟，额外 +10 金币。',
        '连续学习：连签每满 7 天 +20 金币，每满 30 天再 +100 金币；每个里程碑只奖励一次。',
        '聊天室：英文发言满 5 个词 +1，回答话题 +5，被点赞 +1。每天上限：非会员 20 金币，会员 40 金币。',
        '邀请好友：好友用你的链接注册并完成第一次练习后，双方各得 +50 金币；好友付费订阅后，双方各送 1 个月 AI 会员。'
      ],
      use: '金币怎么用',
      useL: [
        '300 金币可兑换 3 天体验会员：每人每月限 1 次，已是会员不能兑换，到期不自动续费。',
        '宠物：完成 3 题、首次打卡或金币满 30，可免费领养第一只宠物；第 2 只起每只 100 金币，最多养 6 只。',
        '宠物商店用金币买食物；家园可以用金币开地、在家具店买家具。'
      ],
      more: '头衔、技能等完整规则',
      close: '关闭'
    },
    en: {
      title: 'How it works & coin rules',
      how: 'How it works',
      howL: [
        'Tap "Practice more" under Today\'s tasks on the home page. Filter by listening, speaking, reading, writing or dictation; with no filter, questions are mixed, and there is no question limit. You can also open "My Life" from the Qiqi card and practise through the story.',
        'Finishing any 1 question keeps your streak 🔥.',
        'At the same level, after 15 questions you move up if your last-15 accuracy is 80% or more, and down if it is below 40% (same-day repeats and wrong-book reviews do not count). There are 5 levels, each with 3 sub-levels: Lv.1 (A1) to Lv.5 (C1).',
        'For speaking, speak first and then tap "Mark as practiced" to earn coins. Without a microphone you can use self-assessed read-along, which does not count for speaking stats or coins.',
        'New to English? Start with "🌱 Beginner".',
        'Wrong answers go to the wrong-answer book. Retry right away or review on the 1/3/7/14-day plan.'
      ],
      coin: 'How to earn coins',
      coinL: [
        '+1 coin for each correct answer. The same question answered again on the same day (NZ time) earns nothing; coins from answers are capped at 300 per day.',
        'There are four daily tasks: main story, harvesting, feeding your pet, and reviewing mistakes. Finish all four to get +50 coins, once a day.',
        'Every 5 questions in "Practice more" drops a coin chest worth 3–10 coins at random. Chest tiers by set of 5: 1st iron, 2nd copper, 3rd silver, 4th gold, 5th and later platinum.',
        'Study 20 minutes in a day to get +10 coins.',
        'Streaks: +20 coins every 7 days, +100 more every 30 days; each milestone is rewarded once.',
        'Chat room: +1 for an English message of 5+ words, +5 for answering a topic, +1 when liked. Daily cap: 20 coins, 40 for members.',
        'Invite friends: when a friend signs up with your link and finishes a first practice, you each get +50 coins; when a friend pays for a subscription, you each get 1 month of AI membership.'
      ],
      use: 'How to use coins',
      useL: [
        '300 coins = 3 days of trial membership: once per person per month, not for current members, no auto-renewal.',
        'Pets: your first pet is free after 3 questions, your first check-in, or reaching 30 coins; each extra pet costs 100 coins, up to 6 pets.',
        'Buy pet food with coins; in your home, coins can open plots and buy furniture.'
      ],
      more: 'Full rules (titles, skills)',
      close: 'Close'
    },
    ja: {
      title: '使い方とコインの説明',
      how: '使い方',
      howL: [
        'ホームの「今日のタスク」の下にある「もっと練習」をタップすると、リスニング・スピーキング・リーディング・ライティング・ディクテーションで絞り込めます。選ばない場合はミックスで、問題数に制限はありません。Qiqi のカードから「マイライフ」を開き、ストーリーに沿って練習することもできます。',
        'どれか 1 問を終えると、連続学習 🔥 が続きます。',
        '同じレベルで 15 問解き、直近 15 問の正答率が 80% 以上なら昇格、40% 未満なら降格します（同じ日の再解答と苦手帳の復習は含みません）。通常練習は 5 レベル、各レベル 3 段階です：Lv.1 (A1) から Lv.5 (C1)。',
        'スピーキングは先に声に出し、そのあと「練習済みにする」をタップするとコインがもらえます。マイクがない場合は自己評価の音読が使えますが、スピーキング統計にもコインにも入りません。',
        '英語の基礎に不安がある場合は、先に「🌱 ゼロから」を終えてから通常練習へ進んでください。',
        '間違えた問題は自動で苦手帳に入り、すぐに解き直すか、1/3/7/14 日の計画で復習できます。'
      ],
      coin: 'コインの貯め方',
      coinL: [
        '正解 1 問につき +1 コイン。同じ問題を同じ日（ニュージーランド時間）にもう一度解いてもコインは増えません。解答で得られるコインは 1 日最大 300 です。',
        '今日のタスクは 4 つ：メイン、収穫、ペットのごはん、苦手の復習。4 つすべて終えると、1 日 1 回 +50 コイン。',
        '「もっと練習」で 5 問ごとにコインの宝箱が出て、ランダムに 3〜10 コイン。宝箱は 5 問の組ごとに、1 回目は鉄、2 回目は銅、3 回目は銀、4 回目は金、5 回目以降はプラチナです。',
        '1 日の学習が 20 分に達すると、さらに +10 コイン。',
        '連続学習：7 日ごとに +20 コイン、30 日ごとにさらに +100 コイン。各マイルストーンの報酬は 1 回だけです。',
        'チャットルーム：5 語以上の英語の発言で +1、話題への回答で +5、いいねされると +1。1 日の上限は非会員 20 コイン、会員 40 コイン。',
        '友だち招待：友だちがあなたのリンクで登録し、最初の練習を終えると、双方に +50 コイン。友だちが有料登録すると、双方に AI 会員 1 か月。'
      ],
      use: 'コインの使い方',
      useL: [
        '300 コインで 3 日間のお試し会員：1 人につき月 1 回まで。すでに会員の方は交換できません。期限後に自動更新はされません。',
        'ペット：3 問の完了、初回チェックイン、またはコイン 30 で、最初の 1 匹を無料で迎えられます。2 匹目からは 1 匹 100 コイン、最大 6 匹。',
        'ペットショップではコインでごはんを買えます。ホームではコインで畑を開いたり、家具を買ったりできます。'
      ],
      more: '称号・スキルなどの詳しいルール',
      close: '閉じる'
    }
  };
  function guideHtml() {
    var g = G[lang()] || (lang() === 'zh' ? G.zh : G.en);
    function sec(h, arr) { return '<h4 style="margin:12px 0 4px;font-size:14px;font-weight:800;color:#7C3AED">' + esc(h) + '</h4><ul style="margin:0;padding-left:18px;list-style:disc">' + arr.map(function (x) { return '<li style="margin:3px 0">' + esc(x) + '</li>'; }).join('') + '</ul>'; }
    return '<h3>' + esc(g.title) + '</h3><div class="sub t215-guide" style="line-height:1.55;max-height:62vh;overflow-y:auto">' +
      sec(g.how, g.howL) + sec(g.coin, g.coinL) + sec(g.use, g.useL) +
      '<details class="t215-full" style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">' + esc(g.more) + '</summary><div class="t215-fullbody"></div></details>' +
      '</div><button type="button" class="tl69-btn" data-tl71="close-guide" style="width:100%;height:42px;margin-top:8px">' + esc(g.close) + '</button>';
  }
  function fillFull() {
    var box = document.querySelector('#tl71Guide .t215-fullbody'); if (!box || box.firstChild) return;
    var m = document.getElementById('pointsRulesModal'); if (!m) return;
    var det = m.querySelector('details.tl72-fullrules');
    var src = det || m.firstElementChild; if (!src) return;
    var clone = src.cloneNode(true);
    if (clone.tagName === 'DETAILS') { var sm = clone.querySelector('summary'); if (sm) sm.remove(); clone.open = true; clone.style.border = '0'; }
    clone.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); });
    clone.querySelectorAll('[onclick]').forEach(function (e) { e.removeAttribute('onclick'); });
    clone.querySelectorAll('button').forEach(function (e) { if (/我知道了|Got it/i.test(e.textContent || '')) e.remove(); });
    box.appendChild(clone);
    coins(box);
    fixOldGoal(clone);
  }
  /* old rules text still said 今日目标 20 题; the daily goal behind these rewards is 20 minutes of study */
  var OLD = [
    [/每日完成 20 题自动额外奖励/g, '每天学习满 20 分钟自动额外奖励'],
    [/今日目标为 20 题，答对或答错都计入进度环，只有答对才得 \+1 金币。/g, '答对一题 +1 金币。'],
    [/每日完成 20 题（今日目标）额外 \+10 金币。/g, '每天学习满 20 分钟额外 +10 金币。'],
    [/不计入今日 20 题进度和口语统计/g, '不计入口语统计'],
    [/完成今日 20 题目标/g, '当天学习满 20 分钟'],
    [/今日 20 题目标/g, '今日 20 分钟学习目标'],
    [/完成 20 题目标/g, '学习满 20 分钟'],
    [/20 题目标/g, '20 分钟学习目标'],
    [/今日目标 20 题/g, '今日学习满 20 分钟'],
    [/完成 3 题即可免费领取第一只宠物蛋/g, '完成 3 题、首次打卡或金币满 30 即可免费领取第一只宠物'],
    [/偷不到分/g, '偷不到金币'],
    [/不再加分/g, '不再加金币'],
    [/不会得分/g, '不会得金币'],
    [/不会重复计分/g, '不会重复计金币'],
    [/金币达到 (\d[\d,]*) 金币/g, '金币达到 $1']
  ];
  function fixOldGoal(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var v = n.nodeValue; if (!v) continue;
      for (var i = 0; i < OLD.length; i++) v = v.replace(OLD[i][0], OLD[i][1]);
      if (v !== n.nodeValue) n.nodeValue = v;
    }
    root.querySelectorAll('strong[data-i18n="4,500 分"]').forEach(function (st) {
      var prev = st.previousElementSibling;
      if (prev && /^\s*金币达到\s*$/.test(prev.textContent)) prev.textContent = '达到 ';
      var nx = st.nextElementSibling;
      if (nx && /^\s*即可/.test(nx.textContent) && prev && prev.textContent === '达到 ') {}
      if (st.textContent.indexOf('金币') >= 0 && prev && prev.textContent === '达到 ') st.textContent = st.textContent;
    });
  }
  function renderGuide() {
    var g = document.getElementById('tl71Guide'); if (!g) return;
    var sheet = g.querySelector('.tl71-sheet'); if (!sheet) return;
    sheet.innerHTML = guideHtml();
    sheet.setAttribute('data-t215', '1');
    coins(sheet);
  }
  document.addEventListener('toggle', function (e) { if (e.target && e.target.classList && e.target.classList.contains('t215-full') && e.target.open) fillFull(); }, true);
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var full = t.closest('#tl71Guide .t215-full > summary'); if (full) { setTimeout(fillFull, 0); return; }
    if (t.closest('[data-tl69-act="help"]')) setTimeout(renderGuide, 0);
  }, true);

  /* ---------- 2. invite card: membership rules ---------- */
  var INV = {
    zh: ['🎁 邀请奖励细则', '好友用你的链接注册并完成第一次练习后，双方各得 +50 金币。', '好友付费订阅后，双方各送 1 个月 AI 会员。'],
    en: ['🎁 Invite rewards', 'When a friend signs up with your link and finishes a first practice, you each get +50 coins.', 'When a friend pays for a subscription, you each get 1 month of AI membership.'],
    ja: ['🎁 招待特典', '友だちがあなたのリンクで登録し、最初の練習を終えると、双方に +50 コイン。', '友だちが有料登録すると、双方に AI 会員 1 か月。'],
    es: ['🎁 Recompensas por invitar', 'Cuando un amigo se registra con tu enlace y termina su primera práctica, cada uno recibe +50 monedas.', 'Cuando un amigo paga una suscripción, cada uno recibe 1 mes de membresía AI.'],
    vi: ['🎁 Phần thưởng mời bạn', 'Khi bạn bè đăng ký bằng liên kết của bạn và hoàn thành bài luyện đầu tiên, mỗi người nhận +50 xu.', 'Khi bạn bè trả phí đăng ký, mỗi người nhận 1 tháng hội viên AI.'],
    ko: ['🎁 초대 보상', '친구가 내 링크로 가입하고 첫 연습을 마치면 서로 +50 코인을 받습니다.', '친구가 유료 구독하면 서로 AI 멤버십 1개월을 받습니다.'],
    th: ['🎁 รางวัลเชิญเพื่อน', 'เมื่อเพื่อนสมัครด้วยลิงก์ของคุณและฝึกครั้งแรกเสร็จ ทั้งสองฝ่ายได้ +50 เหรียญ', 'เมื่อเพื่อนชำระค่าสมาชิก ทั้งสองฝ่ายได้สมาชิก AI 1 เดือน']
  };
  function inviteRules() {
    var card = document.getElementById('r97Invite'); if (!card) return;
    var L = INV[lang()] || INV.en;
    var box = document.getElementById('t215InvRules');
    var html = '<b style="display:block;font-size:13.5px;margin-bottom:3px">' + esc(L[0]) + '</b><span style="display:block">① ' + esc(L[1]) + '</span><span style="display:block;font-weight:900">② ' + esc(L[2]) + '</span>';
    if (!box) {
      box = document.createElement('div'); box.id = 't215InvRules';
      box.style.cssText = 'margin:10px 0 0;padding:9px 11px;border-radius:12px;background:#FFF7D6;color:#9D174D;border:2px solid #FDE68A;font-size:12.5px;line-height:1.5;box-shadow:0 2px 8px rgba(0,0,0,.12)';
      var anchor = card.querySelector('.r100-top');
      if (anchor) anchor.insertAdjacentElement('afterend', box); else card.appendChild(box);
    }
    if (box.innerHTML !== html) box.innerHTML = html;
    /* the old headline repeats rule ① with 积分; the rules box replaces it */
    var h = card.querySelector('.r100-h'), s = card.querySelector('.r100-s');
    var title = ({ zh: '邀请好友，一起得金币和会员', en: 'Invite friends — earn coins & membership together', ja: '友だちを招待して、一緒にコインと会員をゲット', es: 'Invita a amigos y ganen monedas y membresía juntos', vi: 'Mời bạn bè, cùng nhận xu và hội viên', ko: '친구를 초대하고 함께 코인과 멤버십 받기', th: 'ชวนเพื่อน รับเหรียญและสมาชิกด้วยกัน' })[lang()] || 'Invite friends — earn coins & membership together';
    if (h && h.textContent !== title) h.textContent = title;
    if (s && s.style.display !== 'none') s.style.display = 'none';
  }

  /* ---------- 3. 积分 -> 金币 (visible text + labels only) ---------- */
  var MAP = { points: 'coins', Points: 'Coins', POINTS: 'COINS', puntos: 'monedas', Puntos: 'Monedas', 'ポイント': 'コイン', '점': null, 'คะแนน': 'เหรียญ', 'điểm': 'xu' };
  function fixStr(v) {
    if (!v) return v;
    var o = v;
    if (v.indexOf('积分') >= 0) v = v.replace(/积分/g, '金币');
    /* 「分」 used as the points unit, e.g. 「0分」, 「再获得 20 分」, 「20 - 74 分」 (not 分钟/分享/分数) */
    if (lang() !== 'ja' && /\d\s*分/.test(v)) v = v.replace(/(\d)(\s*)分(?![钟享析类配额数之辨明\d秒半])/g, '$1$2金币'); /* t269: Japanese 分 means minutes */
    if (v.indexOf('分') >= 0) v = v.replace(/偷不到分/g, '偷不到金币').replace(/不会重复计分/g, '不会重复计金币').replace(/重复计分/g, '重复计金币').replace(/计分规则/g, '金币规则').replace(/不计分/g, '不计金币').replace(/不会得分/g, '不会得金币').replace(/不再加分/g, '不再加金币');
    return v;
  }
  function coins(root) {
    if (!root) return;
    if (root.nodeType === 3) { var nv = fixStr(root.nodeValue); if (nv !== root.nodeValue) root.nodeValue = nv; return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) continue;
      var v = fixStr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v;
    }
    var els = root.querySelectorAll ? root.querySelectorAll('[title],[aria-label],[placeholder],[alt]') : [];
    Array.prototype.forEach.call(els, function (e) {
      ['title', 'aria-label', 'placeholder', 'alt'].forEach(function (a) { var v = e.getAttribute(a); if (v && v.indexOf('积分') >= 0) e.setAttribute(a, fixStr(v)); });
    });
    if (root.nodeType === 1 && root.hasAttribute) ['title', 'aria-label', 'placeholder'].forEach(function (a) { var v = root.getAttribute(a); if (v && v.indexOf('积分') >= 0) root.setAttribute(a, fixStr(v)); });
  }
  function otherLangPoints() {
    /* non-Chinese UI: the points currency word -> coins (same meaning as 积分 -> 金币) */
    var L = lang(); if (L === 'zh') return;
    var rules = {
      en: [[/\bpts\b/g, 'coins'], [/\bPoints\b/g, 'Coins'], [/\bpoints\b/g, 'coins'], [/\bPOINTS\b/g, 'COINS'], [/\bPoint\b/g, 'Coin'], [/(?<!the )\bpoint\b(?! of view)/g, 'coin']],
      es: [[/\bPuntos\b/g, 'Monedas'], [/\bpuntos\b/g, 'monedas'], [/\bPunto\b/g, 'Moneda'], [/\bpunto\b/g, 'moneda'], [/\bpts\b/g, 'monedas']],
      ja: [[/ポイント/g, 'コイン'], [/\bpts\b/g, 'コイン'], [/(\d)\s*点(?!検)/g, '$1コイン']],
      ko: [[/포인트/g, '코인'], [/\bpts\b/g, '코인']],
      vi: [[/điểm/g, 'xu'], [/Điểm/g, 'Xu'], [/\bpts\b/g, 'xu']],
      th: [[/คะแนน/g, 'เหรียญ'], [/\bpts\b/g, 'เหรียญ']]
    }[L];
    if (!rules) return;
    function fx(v) { if (!v) return v; for (var i = 0; i < rules.length; i++) v = v.replace(rules[i][0], rules[i][1]); return v; }
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) continue;
      var v = fx(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v;
    }
    document.querySelectorAll('[title],[aria-label],[placeholder]').forEach(function (e) {
      ['title', 'aria-label', 'placeholder'].forEach(function (a) { var v = e.getAttribute(a); var f = fx(v); if (f !== v) e.setAttribute(a, f); });
    });
  }
  var pending = false;
  function helpLabel() {
    var map = { en: 'How it works & coin rules', ja: '使い方とコインの説明', es: 'Cómo funciona y reglas de monedas', vi: 'Cách dùng và quy tắc xu', ko: '이용 방법과 코인 안내', th: 'วิธีใช้และกฎเหรียญ' };
    var L = lang();
    var want = L === 'zh' ? '使用说明与金币说明' : (map[L] || map.en);
    var known = ['使用说明与金币说明'].concat(Object.keys(map).map(function (k) { return map[k]; }));
    document.querySelectorAll('#tl69MeView .tl69-item').forEach(function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        var v = (n.nodeValue || '').trim();
        if (known.indexOf(v) >= 0 && v !== want) n.nodeValue = n.nodeValue.replace(v, want);
      }
    });
  }
  function schedule() { if (pending) return; pending = true; setTimeout(function () { pending = false; try { coins(document.body); otherLangPoints(); inviteRules(); helpLabel(); } catch (_) {} }, 60); }
  function start() {
    coins(document.body); inviteRules();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) { schedule(); return; }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label', 'placeholder'] });
    setInterval(function () { try { inviteRules(); } catch (_) {} }, 2000);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
