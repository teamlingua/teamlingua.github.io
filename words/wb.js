/* TeamLingua 单词本 r92.3 — separate page /words/. Shares the main site's Supabase session (same origin localStorage). */
(function () {
  'use strict';
  var SUPABASE_URL = 'https://abcwiryhsqenehhrvojs.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_2AsdeQ-AiXXTCmBOIm8XMA_7X8THyv8';
  var V = '92.3-pte1', NEW_PER_DAY = 10, DUE_CAP = 60, LS_BOOK = 'tl_wb_book', LS_TRY = 'tl_wb_try';
  var sb = null;
  try { sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }); } catch (e) { console.warn('[wb] supabase', e && e.message); }
  window.__wbSb = sb;

  /* ---------- i18n (zh source, en, ja) ---------- */
  var L = {
    '单词本': ['Word book', '単語帳'], '今日任务': ["Today's task", '今日のタスク'], '完成后 +{n} 积分': ['+{n} pts when done', '達成で +{n} pt'],
    '今日已领 +{n} 积分': ['+{n} pts claimed today', '本日 +{n} pt 獲得済み'], '新词': ['New', '新出'], '今日还剩：': ['Left today: ', '今日の残り：'], '复习': ['Review', '復習'],
    '今日进度': ["Today's progress", '今日の進み具合'], '开始背词': ['Start', '始める'], '继续背词': ['Keep going', '続ける'],
    '正在学：': ['Learning: ', '学習中：'], '换一本': ['Change', '変更'], '我的生词本': ['My word list', 'マイ単語帳'], '{n} 个': ['{n}', '{n} 件'],
    '最近加入': ['Recently added', '最近追加'], '还没有收藏的词。背词时点 ☆ 或在练习结果页点「加入单词本」。': ['No saved words yet. Tap ☆ on a card, or “Add to word book” on a practice result.', 'まだありません。カードの ☆ か練習結果の「単語帳に追加」で保存できます。'],
    '手动添加': ['Add a word', '手動で追加'], '英文单词或短语': ['English word or phrase', '英単語またはフレーズ'], '中文意思（可不填）': ['Meaning (optional)', '意味（任意）'],
    '保存': ['Save', '保存'], '取消': ['Cancel', 'キャンセル'], '复习生词本': ['Study my list', 'マイ単語帳を学ぶ'], '现成词库': ['Ready-made books', '単語帳ライブラリ'],
    '选一本直接开始': ['Pick one and start', '選んですぐ開始'], '已学 {n}%': ['{n}% learned', '{n}% 学習済み'], '未开始': ['Not started', '未開始'], '当前': ['Current', '学習中'],
    '登录后保存进度、领积分': ['Log in to save progress and earn points', 'ログインすると進捗保存とポイント獲得'], '去登录': ['Log in', 'ログイン'],
    '「日常高频」以 NGSL 1.2 词表为基础（Browne, Culligan & Phillips, 2013，CC BY-SA 4.0），释义和例句由 TeamLingua 编写。': ['“Everyday core words” is based on the NGSL 1.2 word list (Browne, Culligan & Phillips, 2013, CC BY-SA 4.0); meanings and examples written by TeamLingua.', '「日常の頻出語」は NGSL 1.2（Browne, Culligan & Phillips, 2013、CC BY-SA 4.0）に基づき、訳と例文は TeamLingua が作成しました。'],
    '其他词库与短语均为 TeamLingua 原创。音标为自动生成的英式音标，仅供参考。': ['Other books and phrases are original TeamLingua content. Phonetics are auto-generated British IPA, for reference.', 'その他の単語帳とフレーズは TeamLingua オリジナルです。発音記号は自動生成（英国式）の参考表記です。'],
    '设为当前并开始': ['Set as current & start', 'これで始める'], '全部': ['All', 'すべて'], '加载更多': ['Load more', 'もっと見る'],
    '收藏': ['Save', '保存'], '已收藏': ['Saved', '保存済み'], '点一下卡片看释义': ['Tap the card to see the meaning', 'カードをタップして意味を表示'],
    '中文释义': ['Meaning', '意味'], '不认识': ["Don't know", '知らない'], '模糊': ['Unsure', 'あいまい'], '认识': ['Know it', '知ってる'],
    '这组背完了！': ['Set complete!', 'このセット完了！'], '共 {n} 张 · 认识 {k} 张': ['{n} cards · knew {k}', '{n} 枚 · 知ってる {k} 枚'],
    '今日 {a} / {b}': ['Today {a} / {b}', '今日 {a} / {b}'], '+{n} 积分': ['+{n} pts', '+{n} pt'], '再背一组': ['Another set', 'もう1セット'], '返回单词本': ['Back to word book', '単語帳に戻る'],
    '今天的词都背完了，明天再来～': ['All done for today — see you tomorrow!', '今日の分は完了。また明日！'], '没有可背的词': ['Nothing to study here yet', 'まだ学ぶ単語がありません'],
    '登录后才能保存进度和领积分。试背的进度不会保存。': ['Log in to save progress and earn points. Trial progress is not saved.', 'ログインすると進捗が保存されます。お試しの進捗は保存されません。'],
    '已加入生词本': ['Added to your word list', 'マイ単語帳に追加しました'], '已从生词本移除': ['Removed from your word list', 'マイ単語帳から削除しました'],
    '请先登录': ['Please log in first', '先にログインしてください'], '网络不太好，请重试': ['Network problem, please try again', '通信エラー。もう一度お試しください'],
    '请输入英文单词或短语': ['Enter an English word or phrase', '英単語またはフレーズを入力'], '打开铃声才能播放哦': ['Turn on your ringer to hear audio', 'マナーモードを解除すると再生できます'],
    '当前浏览器不支持朗读': ["This browser can't read aloud", 'このブラウザは読み上げ非対応です'], '语言': ['Language', '言語'], '词': ['words', '語'], '条': ['items', '件'],
    '今日任务完成，+{n} 积分！': ['Daily task done, +{n} pts!', '今日のタスク達成、+{n} pt！'], '今天的积分已经领过了': ["Today's points are already claimed", '本日のポイントは獲得済みです'],
    '再背 {n} 个就能领积分': ['{n} more to earn points', 'あと {n} 語でポイント獲得'], '生词本': ['My list', 'マイ単語帳'], '听发音': ['Listen', '発音を聞く'],
    '例句': ['Example', '例文'], '移除': ['Remove', '削除'], '自己添加': ['Added by you', '自分で追加'], '暂无释义': ['No meaning yet', '意味なし'],
    '常用短语里全是短语和表达，按场景分组。': ['Phrases only, grouped by situation.', 'フレーズと表現のみ、場面別。']
  };
  function lang() { var l = 'zh'; try { l = localStorage.getItem('tl_lang') || 'zh'; } catch (_) {} return l === 'zh' || l === 'ja' ? l : (l ? 'en' : 'zh'); }
  var LANG = lang();
  function T(k, o) { var r = L[k], s = k; if (r && LANG === 'en') s = r[0]; else if (r && LANG === 'ja') s = r[1]; if (o) Object.keys(o).forEach(function (x) { s = s.split('{' + x + '}').join(o[x]); }); return s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function slug(s) { s = String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[āĀ]/g, 'a').replace(/[ēĒ]/g, 'e').replace(/[īĪ]/g, 'i').replace(/[ōŌ]/g, 'o').replace(/[ūŪ]/g, 'u').replace(/\.\.\.|…/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); return s.slice(0, 100); }
  window.__wbSlug = slug;
  function $(id) { return document.getElementById(id); }
  var tt = null;
  function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('show'); }, 2400); }
  function nzToday() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date()); } catch (_) { return new Date().toISOString().slice(0, 10); } }

  /* ---------- icons ---------- */
  var I = {
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spk: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 9.5v5a1 1 0 0 0 1 1h2.6L12 19.5v-15L7.6 8.5H5a1 1 0 0 0-1 1z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    star: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    starOn: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    book: function (c, bg) { return '<span class="ic" style="background:' + bg + ';color:' + c + '"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 4.6h9.2a2.2 2.2 0 0 1 2.2 2.2v12.4H8.2A2.2 2.2 0 0 1 6 17V4.6z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 17a2.2 2.2 0 0 1 2.2-2.2h9.2M9.2 8.2h5.2M9.2 11.2h3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>'; },
    chat: function (c, bg) { return '<span class="ic" style="background:' + bg + ';color:' + c + '"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15h0.5A2.5 2.5 0 0 1 5 12.5v-6z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 9h6M9 11.8h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>'; },
    globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17M12 3.5c2.5 2.4 3.6 5.2 3.6 8.5s-1.1 6.1-3.6 8.5c-2.5-2.4-3.6-5.2-3.6-8.5S9.5 5.9 12 3.5z" stroke="currentColor" stroke-width="1.6"/></svg>'
  };
  var BOOK_STYLE = { daily: ['#16A34A', '#E6F9EE', 'book'], ielts: ['#B45309', '#FEF3C7', 'book'], pte: ['#0369A1', '#E0F2FE', 'book'], nz: ['#EA580C', '#FFF3E8', 'book'], phrases: ['#7C3AED', '#F3E8FF', 'chat'] };

  /* ---------- state ---------- */
  var S = { user: null, meta: null, books: {}, progress: {}, saved: [], status: null, view: 'home', cur: null, tag: '', listN: 60 };
  window.__wbState = S;
  function bookName(b) { return b ? (b.name[LANG] || b.name.zh) : ''; }
  function bookDesc(b) { return b ? (b.desc[LANG] || b.desc.zh) : ''; }
  function curBookId() { var id = 'daily'; try { id = localStorage.getItem(LS_BOOK) || 'daily'; } catch (_) {} return /^(daily|ielts|pte|nz|phrases)$/.test(id) ? id : 'daily'; }
  function setCurBook(id) { try { localStorage.setItem(LS_BOOK, id); } catch (_) {} }
  function fetchJSON(u) { return fetch(u, { cache: 'default' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
  function loadMeta() { return S.meta ? Promise.resolve(S.meta) : fetchJSON('data/books.json?v=' + V).then(function (m) { S.meta = m; return m; }); }
  function bookMeta(id) { return (S.meta && S.meta.books || []).filter(function (b) { return b.id === id; })[0]; }
  function loadBook(id) {
    if (S.books[id]) return Promise.resolve(S.books[id]);
    var bm = bookMeta(id); if (!bm) return Promise.resolve(null);
    return fetchJSON(bm.file).then(function (d) { d.map = {}; d.entries.forEach(function (e) { d.map[e.k] = e; }); S.books[id] = d; return d; });
  }
  function savedEntry(s) { return { k: s.item_key, w: s.word, zh: s.meaning || '', mine: true }; }
  function findEntry(key, book) {
    if (book && book !== 'mine' && S.books[book] && S.books[book].map[key]) return S.books[book].map[key];
    for (var id in S.books) if (S.books[id].map[key]) return S.books[id].map[key];
    for (var i = 0; i < S.saved.length; i++) if (S.saved[i].item_key === key) return savedEntry(S.saved[i]);
    return null;
  }
  function isSaved(key) { return S.saved.some(function (s) { return s.item_key === key; }); }

  /* ---------- data from Supabase ---------- */
  function refreshUser() {
    if (!sb) return Promise.resolve(null);
    return sb.auth.getSession().then(function (r) { S.user = r && r.data && r.data.session ? r.data.session.user : null; return S.user; }).catch(function () { S.user = null; return null; });
  }
  function loadUserData() {
    if (!S.user) { S.progress = {}; S.saved = []; S.status = null; return Promise.resolve(); }
    return Promise.all([
      sb.from('wb_progress').select('item_key,book,interval_days,due_on,reps,last_grade').limit(5000).then(function (r) { if (r.error) throw r.error; S.progress = {}; (r.data || []).forEach(function (p) { S.progress[p.item_key] = p; }); }),
      sb.from('wb_saved').select('item_key,word,meaning,source,created_at').order('created_at', { ascending: false }).limit(3000).then(function (r) { if (r.error) throw r.error; S.saved = r.data || []; }),
      sb.rpc('wb_status').then(function (r) { if (r.error) throw r.error; S.status = r.data; })
    ]).catch(function (e) { console.warn('[wb] load', e && e.message); toast(T('网络不太好，请重试')); });
  }
  function refreshStatus() { if (!S.user) return Promise.resolve(); return sb.rpc('wb_status').then(function (r) { if (!r.error) S.status = r.data; }); }

  /* ---------- audio: browser speechSynthesis only (no paid TTS) ---------- */
  var iOS = /iPad|iPhone|iPod/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
  var ringerShown = false;
  function pickVoice() {
    var vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    function f(p) { return vs.filter(function (v) { return String(v.lang || '').toLowerCase().replace('_', '-').indexOf(p) === 0; })[0]; }
    return f('en-nz') || f('en-au') || f('en-gb') || f('en-us') || f('en') || null;
  }
  function speak(text) {
    text = String(text || '').replace(/\.\.\./g, ' something ').replace(/…/g, ' something ');
    if (!('speechSynthesis' in window) || typeof speechSynthesis.speak !== 'function') { toast(T('当前浏览器不支持朗读')); return; }
    try {
      if (iOS && !ringerShown) { ringerShown = true; toast(T('打开铃声才能播放哦')); }
      var u = new SpeechSynthesisUtterance(text); u.lang = 'en-NZ'; u.rate = 0.92;
      var v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; }
      try { speechSynthesis.cancel(); } catch (_) {}
      if (iOS) { setTimeout(function () { try { speechSynthesis.speak(u); } catch (_) {} }, 60); } else speechSynthesis.speak(u);
    } catch (e) { console.warn('[wb] speak', e && e.message); }
  }
  window.__wbSpeak = speak;
  try { if (window.speechSynthesis) speechSynthesis.getVoices(); } catch (_) {}

  /* ---------- save / unsave ---------- */
  function toggleSave(e) {
    if (!S.user) { toast(T('请先登录')); return Promise.resolve(false); }
    var key = e.k;
    if (isSaved(key)) {
      return sb.from('wb_saved').delete().eq('user_id', S.user.id).eq('item_key', key).then(function (r) {
        if (r.error) { toast(T('网络不太好，请重试')); return false; }
        S.saved = S.saved.filter(function (s) { return s.item_key !== key; }); toast(T('已从生词本移除')); return true;
      });
    }
    var row = { user_id: S.user.id, item_key: key, word: String(e.w).slice(0, 120), meaning: e.zh ? String(e.zh).slice(0, 200) : null, source: e.mine ? 'manual' : 'card' };
    return sb.from('wb_saved').upsert(row, { onConflict: 'user_id,item_key' }).select('item_key,word,meaning,source,created_at').then(function (r) {
      if (r.error) { toast(T('网络不太好，请重试')); return false; }
      S.saved = [(r.data && r.data[0]) || row].concat(S.saved.filter(function (s) { return s.item_key !== key; })); toast(T('已加入生词本')); return true;
    });
  }
  function addManual(word, meaning) {
    word = String(word || '').trim().replace(/\s+/g, ' ');
    if (!word || !/[a-z]/i.test(word) || word.length > 80) { toast(T('请输入英文单词或短语')); return Promise.resolve(false); }
    var k = slug(word); if (!k) { toast(T('请输入英文单词或短语')); return Promise.resolve(false); }
    if (isSaved(k)) { toast(T('已收藏')); return Promise.resolve(true); }
    var known = findEntry(k);
    var look = known ? Promise.resolve(null) : fetchJSON('data/lookup.json?v=' + V).then(function (L) { return L && L[k] ? { w: L[k][0], zh: L[k][1] } : null; }).catch(function () { return null; });
    return look.then(function (lk) {
      known = known || lk;
      return toggleSave({ k: k, w: known ? known.w : word, zh: (meaning || '').trim() || (known ? known.zh : ''), mine: true });
    });
  }

  /* ---------- rendering ---------- */
  var app = $('app');
  function head(title, opts) {
    opts = opts || {};
    return '<header class="head"><button class="back" id="wbBack" aria-label="Back">' + I.back + '</button>' +
      (opts.mid ? '<div class="mid">' + esc(title) + '</div>' : '<h1>' + esc(title) + '</h1>') + (opts.right || '') + '</header>';
  }
  function langBtn() {
    var names = { zh: '中文', en: 'English', ja: '日本語' };
    return '<button class="pillbtn" id="wbLang" aria-label="' + esc(T('语言')) + '">' + I.globe + esc(names[LANG]) + '</button>' +
      '<div class="langm" id="wbLangM">' + ['zh', 'en', 'ja'].map(function (l) { return '<button data-lang="' + l + '" class="' + (l === LANG ? 'on' : '') + '">' + names[l] + '</button>'; }).join('') + '</div>';
  }
  function learnedPct(id) {
    var b = S.books[id], bm = bookMeta(id); if (!bm || !bm.count) return 0;
    var n = 0;
    if (b) b.entries.forEach(function (e) { if (S.progress[e.k]) n++; });
    else Object.keys(S.progress).forEach(function (k) { if (S.progress[k].book === id) n++; });
    return Math.min(100, Math.round(100 * n / bm.count));
  }
  function dueKeys() { var t = (S.status && S.status.today) || nzToday(); return Object.keys(S.progress).filter(function (k) { return S.progress[k].due_on <= t; }); }
  function plan() {
    var st = S.status || {}, newDone = st.new_today || 0;
    var due = S.user ? Math.min(DUE_CAP, dueKeys().length) : 0;
    var nw = Math.max(0, NEW_PER_DAY - newDone);
    return { due: due, nw: nw, reviewed: st.reviewed_today || 0, goal: st.goal || 10, reward: st.reward || 10, claimed: !!st.claimed_today };
  }
  function renderHome() {
    S.view = 'home';
    var p = plan(), cur = bookMeta(curBookId());
    var pct = Math.min(100, Math.round(100 * p.reviewed / Math.max(1, p.goal)));
    var h = head(T('单词本'), { right: langBtn() }) + '<main class="body">';
    if (!S.user) h += '<div class="login"><span>' + esc(T('登录后保存进度、领积分')) + '</span><a href="../" id="wbLogin">' + esc(T('去登录')) + '</a></div>';
    h += '<section class="card task" id="wbTask"><div class="kick"><span>' + esc(T('今日任务')) + '</span>' +
      '<span class="reward' + (p.claimed ? ' got' : '') + '">' + esc(p.claimed ? T('今日已领 +{n} 积分', { n: p.reward }) : T('完成后 +{n} 积分', { n: p.reward })) + '</span></div>' +
      '<h2><small class="r110-left">' + esc(T('今日还剩：')) + '</small>' + esc(T('新词')) + ' <em>' + p.nw + '</em> · ' + esc(T('复习')) + ' <em>' + p.due + '</em></h2>' +
      '<div class="meta">' + esc(T('正在学：')) + esc(bookName(cur)) + ' · <button id="wbChange">' + esc(T('换一本')) + '</button></div>' +
      '<div class="prow"><span>' + esc(T('今日进度')) + '</span><b>' + p.reviewed + ' / ' + p.goal + '</b></div><div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<button class="btn" id="wbStart">' + esc(p.reviewed > 0 ? T('继续背词') : T('开始背词')) + '</button></section>';
    h += '<div class="sech"><h2>' + esc(T('我的生词本')) + '</h2><small>' + esc(T('{n} 个', { n: S.saved.length })) + '</small></div>' +
      '<section class="card mine" id="wbMine"><div class="lbl">' + esc(T('最近加入')) + '</div>';
    h += S.saved.length ? '<div class="chips">' + S.saved.slice(0, 8).map(function (s) { return '<span class="chip">' + esc(s.word) + '</span>'; }).join('') + '</div>' : '<div class="empty">' + esc(T('还没有收藏的词。背词时点 ☆ 或在练习结果页点「加入单词本」。')) + '</div>';
    h += '<button class="addbtn" id="wbAddOpen">＋ ' + esc(T('手动添加')) + '</button>' +
      '<form class="addform" id="wbAddForm" autocomplete="off"><input id="wbAddW" maxlength="80" placeholder="' + esc(T('英文单词或短语')) + '" autocapitalize="off" spellcheck="false"><input id="wbAddM" maxlength="100" placeholder="' + esc(T('中文意思（可不填）')) + '">' +
      '<div class="row"><button type="button" class="no" id="wbAddCancel">' + esc(T('取消')) + '</button><button type="submit" class="ok">' + esc(T('保存')) + '</button></div></form>';
    if (S.saved.length) h += '<button class="btn ghost" id="wbMineGo">' + esc(T('复习生词本')) + ' · ' + S.saved.length + '</button>';
    h += '</section><div class="sech"><h2>' + esc(T('现成词库')) + '</h2><small>' + esc(T('选一本直接开始')) + '</small></div><div class="books">';
    (S.meta.books || []).forEach(function (b) {
      var st = BOOK_STYLE[b.id] || BOOK_STYLE.daily, pc = learnedPct(b.id);
      h += '<button class="card book" data-book="' + b.id + '">' + I[st[2]](st[0], st[1]) + '<span class="tx"><span class="nm">' + esc(bookName(b)) + (b.id === curBookId() ? ' <span class="cur">' + esc(T('当前')) + '</span>' : '') + '</span><span class="ds">' + esc(bookDesc(b)) + ' · ' + b.count + ' ' + esc(b.kind === 'phrase' ? T('条') : T('词')) + '</span></span>' +
        '<span class="pr"><b class="' + (pc ? '' : 'none') + '">' + esc(pc ? T('已学 {n}%', { n: pc }) : T('未开始')) + '</b><span class="bar"><i style="width:' + pc + '%"></i></span></span></button>';
    });
    h += '</div><p class="credit">' + esc(T('「日常高频」以 NGSL 1.2 词表为基础（Browne, Culligan & Phillips, 2013，CC BY-SA 4.0），释义和例句由 TeamLingua 编写。')) +
      ' <a href="https://www.newgeneralservicelist.com/" target="_blank" rel="noopener">newgeneralservicelist.com</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a><br>' + esc(T('其他词库与短语均为 TeamLingua 原创。音标为自动生成的英式音标，仅供参考。')) + '</p></main>';
    app.innerHTML = h;
    ckPaintBanner();
    $('wbBack').onclick = function () { location.href = '../'; };
    $('wbStart').onclick = function () { if (CK) startCheckinSession(); else startSession('daily-task'); };
    $('wbChange').onclick = function () { var el = document.querySelector('.books'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    $('wbAddOpen').onclick = function () { $('wbAddForm').classList.add('show'); $('wbAddOpen').classList.add('hidden'); $('wbAddW').focus(); };
    $('wbAddCancel').onclick = function () { $('wbAddForm').classList.remove('show'); $('wbAddOpen').classList.remove('hidden'); };
    $('wbAddForm').onsubmit = function (ev) { ev.preventDefault(); addManual($('wbAddW').value, $('wbAddM').value).then(function (ok) { if (ok) renderHome(); }); };
    if ($('wbMineGo')) $('wbMineGo').onclick = function () { startSession('mine'); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-book]'), function (b) { b.onclick = function () { go('book/' + b.getAttribute('data-book')); }; });
    bindLang();
  }
  function bindLang() {
    var b = $('wbLang'), m = $('wbLangM'); if (!b) return;
    b.onclick = function (e) { e.stopPropagation(); m.classList.toggle('show'); };
    Array.prototype.forEach.call(m.querySelectorAll('[data-lang]'), function (x) { x.onclick = function () { try { localStorage.setItem('tl_lang', x.getAttribute('data-lang')); } catch (_) {} LANG = x.getAttribute('data-lang'); document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : LANG; route(); }; });
    document.addEventListener('click', function () { m.classList.remove('show'); }, { once: true });
  }
  function itemHTML(e, bookId) {
    var on = isSaved(e.k);
    return '<div class="card item" data-k="' + esc(e.k) + '"><div class="tx"><div class="w">' + esc(e.w) + (e.ph ? '<span class="ph">' + esc(e.ph) + '</span>' : '') + '</div><div class="zh">' + (e.pos ? '<span style="color:var(--muted);font-size:11.5px">' + esc(e.pos) + '</span> ' : '') + esc(e.zh || T('暂无释义')) + '</div>' +
      (e.ex ? '<div class="ex">' + esc(e.ex) + '<small>' + esc(e.exZh) + '</small></div>' : '') + '</div>' +
      '<button class="iconbtn spk" data-say="' + esc(e.w) + '" aria-label="' + esc(T('听发音')) + '">' + I.spk + '</button>' +
      '<button class="iconbtn' + (on ? ' on' : '') + '" data-star="' + esc(e.k) + '" aria-label="' + esc(on ? T('已收藏') : T('收藏')) + '">' + (on ? I.starOn : I.star) + '</button></div>';
  }
  function renderBook(id) {
    S.view = 'book';
    loadBook(id).then(function (b) {
      if (location.hash !== '#book/' + id) return;
      if (!b) { go(''); return; }
      setCurBook(id);
      var bm = bookMeta(id), list = b.entries;
      var learned = b.entries.filter(function (e) { return !!S.progress[e.k]; }).length;
      var today = (S.status && S.status.today) || nzToday();
      var due = b.entries.filter(function (e) { var pr = S.progress[e.k]; return pr && pr.due_on <= today; }).length;
      if (S.tag) list = list.filter(function (e) { return e.tag === S.tag; });
      var progressText = LANG === 'en' ? 'Learned ' + learned + ' / ' + b.entries.length + ' · Due for review ' + due
        : LANG === 'ja' ? '学習済み ' + learned + ' / ' + b.entries.length + ' · 復習 ' + due
        : '已学 ' + learned + ' / ' + b.entries.length + ' · 待复习 ' + due;
      var h = head(bookName(bm)) + '<main class="body"><div class="meta" style="font-size:12.5px">' + esc(bookDesc(bm)) + ' · ' + b.entries.length + ' ' + esc(b.kind === 'phrase' ? T('条') : T('词')) + '</div>' +
        '<div id="wbBookProgress" class="card" style="padding:14px;margin:10px 0" data-book="' + esc(id) + '"><strong>' + esc(T('正在学：')) + esc(bookName(bm)) + '</strong><div class="meta" style="margin:6px 0">' + esc(progressText) + '</div><div class="bar"><i style="width:' + learnedPct(id) + '%"></i></div></div>' +
        '<button class="btn" id="wbBookGo">' + esc(T(learned > 0 ? '继续背词' : '开始背词')) + '</button>';
      if (b.tags && b.tags.length) h += '<div class="chips" id="wbTags"><button class="chip tag' + (S.tag ? '' : ' on') + '" data-tag="">' + esc(T('全部')) + '</button>' + b.tags.map(function (t) { return '<button class="chip tag' + (S.tag === t ? ' on' : '') + '" data-tag="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
      h += '<div class="list" id="wbList">' + list.slice(0, S.listN).map(function (e) { return itemHTML(e, id); }).join('') + '</div>';
      if (list.length > S.listN) h += '<button class="btn ghost more" id="wbMore">' + esc(T('加载更多')) + ' (' + (list.length - S.listN) + ')</button>';
      h += '</main>';
      app.innerHTML = h;
      ckPaintBanner();
      $('wbBack').onclick = function () { S.tag = ''; S.listN = 60; go(''); };
      $('wbBookGo').onclick = function () { setCurBook(id); if (CK) startCheckinSession(); else startSession('book:' + id); };
      if ($('wbMore')) $('wbMore').onclick = function () { S.listN += 120; renderBook(id); };
      Array.prototype.forEach.call(document.querySelectorAll('[data-tag]'), function (x) { x.onclick = function () { S.tag = x.getAttribute('data-tag'); S.listN = 60; renderBook(id); }; });
      bindList(b);
    });
  }
  function bindList(b) {
    var list = $('wbList'); if (!list) return;
    list.onclick = function (ev) {
      var t = ev.target.closest('button');
      if (t && t.hasAttribute('data-say')) { speak(t.getAttribute('data-say')); return; }
      if (t && t.hasAttribute('data-star')) { var e = b.map[t.getAttribute('data-star')]; toggleSave(e).then(function (ok) { if (ok) { var on = isSaved(e.k); t.classList.toggle('on', on); t.innerHTML = on ? I.starOn : I.star; } }); return; }
      var it = ev.target.closest('.item'); if (it) it.classList.toggle('open');
    };
  }


  /* check-in task: session sized to today's remaining words */
  var CK = (function () {
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('fromCheckin') !== 'words') return null;
      var room = q.get('ckRoom') || '';
      var target = parseInt(q.get('ckTarget') || '', 10);
      var next = q.get('next') || '/checkin/';
      if (!room || !(target > 0)) return null;
      if (next.charAt(0) !== '/' || next.charAt(1) === '/' || next.indexOf('/checkin') !== 0) next = '/checkin/';
      return { room: room, target: target, next: next, done: 0, seen: {}, started: false, pending: [] };
    } catch (_) { return null; }
  })();
  function ckProgressText() {
    if (!CK) return '';
    return '打卡进度 已背 ' + Math.min(CK.done, CK.target) + '/' + CK.target;
  }
  function ckBanner() {
    if (!CK) return '';
    return '<div id="wbCkProgress" style="margin:8px 12px 0;padding:8px 12px;border-radius:14px;background:#ecfdf5;color:#065f46;font-weight:800;font-size:14px;text-align:center">' + ckProgressText() + '</div>';
  }
  function ckRefresh() {
    if (!CK || !sb || !S.user) return Promise.resolve();
    return sb.rpc('ci_my_progress_today').then(function (r) {
      var d = r && r.data;
      if (!d || !d.ok) return;
      CK.done = Number(d.vocab_words_today || 0);
      CK.day = d.today;
      return sb.from('wb_review_log').select('item_key').eq('day', d.today).then(function (logs) {
        CK.seen = {};
        (logs.data || []).forEach(function (row) { CK.seen[row.item_key] = 1; });
        var el = document.getElementById('wbCkProgress');
        if (el) el.textContent = ckProgressText();
      });
    }).catch(function (e) { console.warn('[wb] checkin progress', e && e.message); });
  }
  function ckReturnIfMet() {
    if (!CK) return Promise.resolve(false);
    return Promise.all(CK.pending.splice(0)).then(function () { return ckRefresh(); }).then(function () {
      if (CK.done >= CK.target) {
        location.assign(CK.next);
        return true;
      }
      return false;
    });
  }
  function startCheckinSession() {
    if (!CK) return;
    var id = curBookId();
    var hash = location.hash.replace('#', '');
    if (hash.indexOf('book/') === 0) id = hash.slice(5);
    ckRefresh().then(function () {
      if (CK.done >= CK.target) { location.assign(CK.next); return; }
      var remaining = Math.max(1, CK.target - CK.done);
      var need = [id].concat(Object.keys(S.progress).map(function (k) { return S.progress[k].book; }).filter(function (b, i, a) { return b !== 'mine' && a.indexOf(b) === i; }));
      ['daily', 'ielts', 'pte', 'nz', 'phrases'].forEach(function (b) { if (need.indexOf(b) < 0) need.push(b); });
      return Promise.all(need.map(loadBook)).then(function () {
        var queue = [], used = {};
        function take(e, book, isNew) {
          if (!e || !e.k || used[e.k] || CK.seen[e.k] || queue.length >= remaining) return;
          used[e.k] = 1;
          queue.push({ e: e, book: book, isNew: isNew });
        }
        if (S.user) {
          dueKeys().forEach(function (k) {
            var pr = S.progress[k];
            if (!pr || pr.book !== id) return;
            take(findEntry(k, pr.book), pr.book, false);
          });
        }
        var b = S.books[id];
        if (b) b.entries.forEach(function (e) { if (!S.progress[e.k]) take(e, id, true); });
        if (b) b.entries.forEach(function (e) { take(e, id, !S.progress[e.k]); });
        need.forEach(function (bid) {
          var bb = S.books[bid];
          if (!bb) return;
          bb.entries.forEach(function (e) { take(e, bid, !S.progress[e.k]); });
        });
        if (!queue.length) { toast(T('今天的词都背完了，明天再来～')); return; }
        Q = { kind: 'checkin', items: queue, i: 0, total: queue.length, known: 0, seen: 0, again: {} };
        go('study');
      });
    });
  }

  /* ---------- session ---------- */
  var Q = null;
  function startSession(kind) {
    var id = curBookId();
    if (kind.indexOf('book:') === 0) id = kind.slice(5);
    var p = plan(), queue = [];
    var need = [id].concat(Object.keys(S.progress).map(function (k) { return S.progress[k].book; }).filter(function (b, i, a) { return b !== 'mine' && a.indexOf(b) === i; }));
    Promise.all(need.map(loadBook)).then(function () {
      if (kind === 'mine') {
        var t = (S.status && S.status.today) || nzToday();
        var due = S.saved.filter(function (s) { var pr = S.progress[s.item_key]; return pr && pr.due_on <= t; });
        var fresh = S.saved.filter(function (s) { return !S.progress[s.item_key]; });
        queue = due.concat(fresh).slice(0, 30).map(function (s) { var e = findEntry(s.item_key) || savedEntry(s); return { e: e, book: 'mine', isNew: !S.progress[s.item_key] }; });
      } else {
        if (S.user) {
          dueKeys().filter(function (k) {
            return kind.indexOf('book:') !== 0 || S.progress[k].book === id;
          }).slice(0, DUE_CAP).forEach(function (k) { var pr = S.progress[k]; var e = findEntry(k, pr.book); if (e) queue.push({ e: e, book: pr.book, isNew: false }); });
        }
        var tried = {}; if (!S.user) { try { tried = JSON.parse(sessionStorage.getItem(LS_TRY) || '{}'); } catch (_) {} }
        var nw = S.user ? p.nw : NEW_PER_DAY;
        if (kind.indexOf('book:') === 0 && nw === 0) nw = 5; /* explicitly picked a book: always allow a small new set */
        var b = S.books[id];
        var fresh2 = b.entries.filter(function (e) { return !S.progress[e.k] && !tried[e.k] && !queue.some(function (q) { return q.e.k === e.k; }); }).slice(0, nw);
        fresh2.forEach(function (e) { queue.push({ e: e, book: id, isNew: true }); });
      }
      if (!queue.length) { toast(kind === 'mine' ? T('没有可背的词') : T('今天的词都背完了，明天再来～')); return; }
      if (!S.user) toast(T('登录后才能保存进度和领积分。试背的进度不会保存。'));
      Q = { kind: kind, items: queue, i: 0, total: queue.length, known: 0, seen: 0, again: {} };
      go('study');
    });
  }
  function hl(ex, w) {
    var s = esc(ex), base = String(w || '').replace(/\.\.\.|…|[?!.]$/g, '').trim();
    if (!base || base.split(' ').length > 3) return s;
    try { var re = new RegExp('\\b(' + base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*)', 'i'); return s.replace(re, '<mark>$1</mark>'); } catch (_) { return s; }
  }
  function renderStudy() {
    S.view = 'study';
    if (!Q) { go(''); return; }
    if (Q.i >= Q.items.length) { renderDone(); return; }
    var it = Q.items[Q.i], e = it.e, on = isSaved(e.k), phr = /\s/.test(e.w) && !e.ph;
    var bm = it.book === 'mine' ? { name: { zh: '生词本', en: 'My list', ja: 'マイ単語帳' } } : bookMeta(it.book);
    var h = ckBanner() + head((Math.min(Q.i + 1, Q.items.length)) + ' / ' + Q.items.length, { mid: true, right: '<button class="pillbtn' + (on ? ' on' : '') + '" id="wbFav">' + (on ? I.starOn : I.star) + esc(on ? T('已收藏') : T('收藏')) + '</button>' }) +
      '<div class="study"><section class="card fc" id="wbCard" role="button" tabindex="0"><div class="bk">' + esc(bookName(bm)) + (e.tag ? ' · ' + esc(e.tag) : '') + '</div>' +
      '<div class="word' + (phr ? ' phr' : '') + '">' + esc(e.w) + '</div>' + (e.ph ? '<div class="ph">' + esc(e.ph) + '</div>' : '') +
      '<button class="spk" id="wbSay" aria-label="' + esc(T('听发音')) + '">' + I.spk + '</button><div class="hint">' + esc(T('点一下卡片看释义')) + '</div>' +
      '<div class="backside"><div class="lab">' + esc(T('中文释义')) + '</div><div class="mean">' + esc(e.zh || T('暂无释义')) + (e.pos ? '<span class="pos">' + esc(e.pos) + '</span>' : '') + '</div>' +
      (e.ex ? '<div class="exbox"><button id="wbSayEx" aria-label="' + esc(T('例句')) + '">' + I.spk + '</button>' + hl(e.ex, e.w) + '<small>' + esc(e.exZh) + '</small></div>' : '') + '</div></section>' +
      '<div class="grades"><button class="g0" data-g="0">' + esc(T('不认识')) + '</button><button class="g1" data-g="1">' + esc(T('模糊')) + '</button><button class="g2" data-g="2">' + esc(T('认识')) + '</button></div></div>';
    app.innerHTML = h;
    var card = $('wbCard');
    $('wbBack').onclick = function () { Q = null; go(''); };
    card.onclick = function (ev) { if (ev.target.closest('button')) return; card.classList.add('rev'); };
    $('wbSay').onclick = function (ev) { ev.stopPropagation(); speak(e.w); };
    if ($('wbSayEx')) $('wbSayEx').onclick = function (ev) { ev.stopPropagation(); speak(e.ex); };
    $('wbFav').onclick = function () { toggleSave(e).then(function (ok) { if (ok) renderStudy(); }); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-g]'), function (b) { b.onclick = function () { grade(+b.getAttribute('data-g')); }; });
    setTimeout(function () { speak(e.w); }, 250);
  }
  function grade(g) {
    var it = Q.items[Q.i];
    if (!it._graded) { Q.seen++; if (g === 2) Q.known++; it._graded = true; }
    if (g === 0 && (Q.again[it.e.k] || 0) < 2) { Q.again[it.e.k] = (Q.again[it.e.k] || 0) + 1; var copy = { e: it.e, book: it.book, isNew: false, _graded: true, repeat: true }; Q.items.splice(Math.min(Q.items.length, Q.i + 4), 0, copy); }
    if (S.user && !it.repeat) {
      var reviewCall = sb.rpc('wb_review', { p_key: it.e.k, p_book: it.book, p_grade: g }).then(function (r) {
        if (r.error || !r.data || !r.data.ok) { console.warn('[wb] review', r.error ? r.error.message : r.data && r.data.reason); return; }
        S.progress[it.e.k] = { item_key: it.e.k, book: it.book, interval_days: r.data.interval_days, due_on: r.data.due_on, last_grade: g };
        if (S.status) { S.status.reviewed_today = r.data.reviewed_today; if (r.data.was_new) S.status.new_today = (S.status.new_today || 0) + 1; }
        if (CK && typeof r.data.reviewed_today === 'number') { CK.done = r.data.reviewed_today; var pel = document.getElementById('wbCkProgress'); if (pel) pel.textContent = ckProgressText(); }
      });
      if (CK) CK.pending.push(reviewCall);
    } else if (!S.user) {
      try { var tr = JSON.parse(sessionStorage.getItem(LS_TRY) || '{}'); tr[it.e.k] = 1; sessionStorage.setItem(LS_TRY, JSON.stringify(tr)); } catch (_) {}
    }
    /* r110: 模糊 / 不认识 go into the word list (existing save path) */
    if (S.user && g < 2 && it.e && !it.e.mine && !isSaved(it.e.k)) { try { toggleSave(it.e); } catch (_) {} }
    Q.i++;
    renderStudy();
  }
  function renderDone() {
    S.view = 'done';
    var h = ckBanner() + head(T('单词本')) + '<main class="body"><section class="card done"><div class="big">' + Q.known + '<span style="font-size:20px;color:var(--muted)"> / ' + Q.seen + '</span></div>' +
      '<div class="sub">' + esc(T('这组背完了！')) + ' ' + esc(T('共 {n} 张 · 认识 {k} 张', { n: Q.seen, k: Q.known })) + '</div><div class="pills" id="wbPills"></div></section>';
    if (!S.user) h += '<div class="login"><span>' + esc(T('登录后才能保存进度和领积分。试背的进度不会保存。')) + '</span><a href="../">' + esc(T('去登录')) + '</a></div>';
    h += '<button class="btn" id="wbAgain">' + esc(T('再背一组')) + '</button><button class="btn ghost" id="wbHome">' + esc(T('返回单词本')) + '</button></main>';
    app.innerHTML = h;
    var kind = Q.kind;
    $('wbBack').onclick = $('wbHome').onclick = function () { Q = null; go(''); };
    $('wbAgain').onclick = function () { Q = null; if (CK) startCheckinSession(); else startSession(kind === 'daily-task' ? 'book:' + curBookId() : kind); };
    if (CK) {
      ckReturnIfMet().then(function (left) {
        if (left) return;
        var again = $('wbAgain');
        if (again) again.textContent = '继续背，完成打卡';
      });
    }
    if (!S.user) return;
    /* wait briefly for in-flight review RPCs, then refresh status and try the once-per-day claim (server decides) */
    setTimeout(function () {
      refreshStatus().then(function () {
        var st = S.status || {}, pills = $('wbPills'); if (!pills) return;
        var line = '<span class="pill g">' + esc(T('今日 {a} / {b}', { a: st.reviewed_today || 0, b: st.goal || 10 })) + '</span>';
        if (st.claimed_today) { pills.innerHTML = line + '<span class="pill h">' + esc(T('今日已领 +{n} 积分', { n: st.reward || 10 })) + '</span>'; return; }
        if ((st.reviewed_today || 0) < (st.goal || 10)) { pills.innerHTML = line + '<span class="pill h">' + esc(T('再背 {n} 个就能领积分', { n: (st.goal || 10) - (st.reviewed_today || 0) })) + '</span>'; return; }
        sb.rpc('wb_claim_daily').then(function (r) {
          var d = r.data || {};
          if (d.ok) { toast(T('今日任务完成，+{n} 积分！', { n: d.awarded })); S.status.claimed_today = true; pills.innerHTML = line + '<span class="pill h">' + esc(T('+{n} 积分', { n: d.awarded })) + '</span>'; }
          else { if (d.reason === 'already_claimed') S.status.claimed_today = true; pills.innerHTML = line; }
        });
      });
    }, 700);
  }

  /* ---------- routing ---------- */
  function go(h) { if (location.hash.replace('#', '') === h) route(); else location.hash = h; }
  function ckPaintBanner() {
    if (!CK) return;
    var old = document.getElementById('wbCkProgress');
    if (old) { old.textContent = ckProgressText(); return; }
    var host = document.getElementById('app') || document.querySelector('main') || document.body;
    if (!host) return;
    host.insertAdjacentHTML('afterbegin', ckBanner());
  }
  function route() {
    var h = location.hash.replace('#', '');
    window.scrollTo(0, 0);
    if (h === 'study') { if (Q) renderStudy(); else go(''); ckPaintBanner(); return; }
    if (h.indexOf('book/') === 0) { renderBook(h.slice(5)); setTimeout(ckPaintBanner, 0); return; }
    renderHome();
    ckPaintBanner();
  }
  window.addEventListener('hashchange', route);
  document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : LANG;
  document.title = T('单词本') + ' · TeamLingua';
  var boot = loadMeta().then(refreshUser).then(loadUserData).then(function () {
    /* preload the current book so % and the first session are instant */
    return loadBook(curBookId());
  }).then(function () { if (location.hash === '#study') location.hash = ''; route(); window.__wbReady = true; if (CK && !CK.started) { CK.started = true; startCheckinSession(); } })
    .catch(function (e) { console.error('[wb] boot', e); app.innerHTML = '<div class="loading">' + esc(T('网络不太好，请重试')) + '</div>'; window.__wbReady = true; });
  if (sb) sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT' || ev === 'SIGNED_IN') { boot.then(refreshUser).then(loadUserData).then(function () { if (S.view === 'home') renderHome(); }); } });
})();
