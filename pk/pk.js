/* ===== pk-app begin ===== */
(function () {
'use strict';
var SUPABASE_URL = 'https://abcwiryhsqenehhrvojs.supabase.co';
var SUPABASE_KEY = 'sb_publishable_2AsdeQ-AiXXTCmBOIm8XMA_7X8THyv8';
var SITE = 'https://teamlingua.app/';
var W = window.PK_WORDS || [], SETS = window.PK_SETS || [], RAR = window.PK_RARITY || {};
var TIERS = [['青铜', 0, '🥉'], ['白银', 100, '🥈'], ['黄金', 250, '🏆'], ['铂金', 500, '💠'], ['钻石', 900, '💎'], ['王者', 1500, '👑']];
var ROMAN = ['Ⅲ', 'Ⅱ', 'Ⅰ'];
var $ = function (id) { return document.getElementById(id); };
var sb = null, me = null, chans = {}, inGame = false;
var params = new URLSearchParams(location.search);
var SRC = (params.get('src') || 'direct').replace(/[^\w.\-]/g, '').slice(0, 60) || 'direct';

/* ---------- utils ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
function uuid() { return (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); })); }
function toast(t) { var el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2400); }
function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle(arr, r) { r = r || Math.random; for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
function tierOf(rating) {
  var k = 0; for (var i = 0; i < TIERS.length; i++) if (rating >= TIERS[i][1]) k = i;
  var lo = TIERS[k][1], hi = k < TIERS.length - 1 ? TIERS[k + 1][1] : lo + 900;
  var pct = Math.min(1, (rating - lo) / (hi - lo)), sub = Math.min(2, Math.floor(pct * 3));
  return { name: TIERS[k][0], icon: TIERS[k][2], idx: k, sub: k === 5 ? '' : ROMAN[sub], pct: pct, toNext: k === 5 ? 0 : hi - rating };
}
function fmtMs(ms) { return (ms / 1000).toFixed(1) + 's'; }
function show(id) { ['home', 'land', 'game', 'result'].forEach(function (s) { $(s).classList.toggle('on', s === id); }); window.scrollTo(0, 0); }
function wordsByLevel(l) { var o = []; for (var i = 0; i < W.length; i++) if (W[i][2] === l) o.push(i + 1); return o; }
function pickIds(spec) { var o = []; spec.forEach(function (s) { o = o.concat(shuffle(wordsByLevel(s[0])).slice(0, s[1])); }); return shuffle(o); }
function link(cid) { return location.origin + location.pathname + '?c=' + cid + '&src=pk_' + (me ? String(me.id).slice(0, 8) : 'guest'); }

/* ---------- sound ---------- */
var actx = null;
function beep(f, d, type, vol) {
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); var o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'square'; o.frequency.value = f; g.gain.value = vol || 0.05; o.connect(g); g.connect(actx.destination);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + d); o.start(); o.stop(actx.currentTime + d); } catch (e) {}
}
var SND = { tick: function () { beep(880, 0.08, 'square', 0.04); }, hit: function () { beep(520, 0.1, 'triangle', 0.08); setTimeout(function () { beep(780, 0.1, 'triangle', 0.08); }, 60); },
  crit: function () { beep(300, 0.08, 'sawtooth', 0.07); setTimeout(function () { beep(990, 0.18, 'square', 0.07); }, 70); }, bad: function () { beep(160, 0.25, 'sawtooth', 0.06); },
  win: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { beep(f, 0.18, 'triangle', 0.08); }, i * 110); }); }, lose: function () { [392, 330, 262].forEach(function (f, i) { setTimeout(function () { beep(f, 0.22, 'triangle', 0.07); }, i * 140); }); } };
function speak(word) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(word); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) {} }

/* ---------- backend ---------- */
function client() {
  if (sb) return sb;
  if (window.supabase && window.supabase.createClient) sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  return sb;
}
function guest() { var g = ls('pk_guest'); if (!g || !g.id || !g.s) { g = { id: uuid(), s: uuid() + uuid() }; ls('pk_guest', g); } return g; }
function rpc(name, args) {
  var c = client(); if (!c) return Promise.reject(new Error('offline'));
  var g = guest(); args = args || {};
  if (name !== 'pk_get_challenge' && name !== 'pk_leaderboard') { args.p_gid = g.id; args.p_secret = g.s; }
  return c.rpc(name, args).then(function (r) { if (r.error) throw r.error; return r.data; });
}
function errMsg(e) { var m = (e && e.message) || ''; return { pk_boss_limit: '今天 3 次 Boss 战已用完，明天再来', pk_expired: '这张挑战卡已过期（24 小时）', pk_no_challenge: '挑战不存在', pk_no_box: '没有可开的盲盒', pk_rate_limit: '今天发起的挑战太多了，明天再来', pk_login: '登录后才能查看错词' }[m] || '网络开小差了，请重试'; }

/* ---------- home ---------- */
var curTab = 'pk';
function setTab(t) {
  curTab = t; Array.prototype.forEach.call($('tabs').children, function (s) { s.classList.toggle('a', s.getAttribute('data-t') === t); });
  ['pk', 'tower', 'boss', 'cards'].forEach(function (k) { $('tab-' + k).classList.toggle('hide', k !== t); });
  ({ pk: renderPk, tower: renderTower, boss: renderBoss, cards: renderCards })[t]();
}
$('tabs').addEventListener('click', function (e) { var t = e.target.getAttribute('data-t'); if (t) setTab(t); });
function regCard() { if (!me || !me.is_guest) return ''; return '<div class="card reg"><div style="flex:1">游客战绩只存在这台设备。注册后可保存战绩、查看错词、保留段位</div><a href="' + SITE + '?src=pk_reg">注册 / 登录</a></div>'; }
function renderMe() {
  if (!me) { $('mePill').textContent = '游客'; return; }
  var t = tierOf(me.rating); $('mePill').textContent = t.icon + ' ' + t.name + ' ' + t.sub + ' · ' + me.nickname;
}
function renderPk() {
  var t = tierOf(me ? me.rating : 0), st = me ? me.streak : 0, days = '';
  for (var i = 1; i <= 7; i++) days += '<span class="' + (i <= Math.min(st, 7) ? 'on' : '') + '">' + i + '</span>';
  $('tab-pk').innerHTML =
    '<div class="card"><div class="rank"><div class="badge">' + t.icon + '</div><div style="flex:1"><div class="muted">当前段位 · 战力 ' + (me ? me.rating : 0) + '</div><div style="font-size:22px;font-weight:900">' + t.name + ' ' + t.sub + '</div><div class="bar" style="margin-top:6px"><i style="width:' + Math.round(t.pct * 100) + '%"></i></div><div class="muted" style="margin-top:4px">' + (t.idx === 5 ? '已是最高段位' : '再得 ' + t.toNext + ' 战力升 ' + TIERS[t.idx + 1][0]) + (me ? ' · ' + me.wins + ' 胜 ' + me.losses + ' 负' : '') + '</div></div></div>' +
    '<div class="tiers">' + TIERS.map(function (x, k) { return k === t.idx ? '<b>' + x[0] + '</b>' : '<span>' + x[0] + '</span>'; }).join('') + '</div></div>' +
    '<div class="card"><div class="fire"><div class="flame" style="' + (st ? '' : 'filter:grayscale(1);opacity:.5') + '">🔥</div><div style="flex:1"><div style="font-size:20px;font-weight:900">连胜火焰 ' + st + ' 天</div><div class="muted">' + (me && me.played_today ? '今天已点燃，明天继续' : (st ? '今天再打 1 局，火焰不灭' : '每天打 1 局点燃火焰，断一天清零')) + '</div><div class="days">' + days + '</div></div></div></div>' +
    '<div class="modes mb"><div class="mode m1" id="goHp">血条对战<small>实时 PK · 打到对方归零</small><span class="e">🥊</span></div><div class="mode m2" id="goScore">发起挑战卡<small>20 题 · 24 小时等人应战</small><span class="e">📨</span></div><div class="mode m3" id="goBoss">奇奇 Boss 战<small>全站一起打 · 每天 3 次</small><span class="e">👾</span></div><div class="mode m4" id="goTower">生存爬塔<small>答错即止 · 最高 ' + (me ? me.best_tower : 0) + ' 层</small><span class="e">🗼</span></div></div>' +
    '<div class="card lb"><h3>🏅 本周擂主榜</h3><div id="lbList"><div class="empty">加载中…</div></div></div>' + regCard();
  $('goHp').onclick = function () { startHpCreate(); };
  $('goScore').onclick = function () { startScoreCreate(); };
  $('goBoss').onclick = function () { setTab('boss'); };
  $('goTower').onclick = function () { setTab('tower'); };
  rpc('pk_leaderboard').then(function (rows) {
    if (!rows || !rows.length) { $('lbList').innerHTML = '<div class="empty">本周还没有人上榜，打一局就能上榜</div>'; return; }
    $('lbList').innerHTML = '<div class="list">' + rows.map(function (r, i) { var tt = tierOf(r.rating); return '<div class="it ' + (['g', 's', 'b'][i] || '') + (me && r.id === me.id ? ' me' : '') + '"><span class="no">' + (i + 1) + '</span><span class="nm2">' + esc(r.name) + (i === 0 ? ' 👑' : '') + ' <span class="tag">' + tt.name + '</span></span><span class="sc">' + r.pts + '</span></div>'; }).join('') + '</div><div class="muted tc mt">按本周获得的战力排名</div>';
  }).catch(function () { $('lbList').innerHTML = '<div class="empty">榜单加载失败</div>'; });
}
function renderTower() {
  var best = me ? me.best_tower : 0, fl = '';
  for (var i = Math.max(1, best - 3); i <= best + 4; i++) fl = '<div class="fl ' + (i <= best ? 'done' : 'lock') + '">' + (i === best ? '👑 ' : '') + '第 ' + i + ' 层' + (i === 11 ? ' <small>难度 ↑ 中级</small>' : i === 26 ? ' <small>难度 ↑ 高级</small>' : '') + (i === best ? ' · 你的纪录' : '') + '</div>' + fl;
  $('tab-tower').innerHTML = '<div class="tower tw" style="flex-direction:column">' + fl + '</div>' +
    '<div class="card tc mt"><div style="font-size:18px;font-weight:900">最高纪录：第 ' + best + ' 层</div><div class="muted">答错一题即结束 · 越往上越难、限时越短 · 第 10 层起可得盲盒</div></div>' +
    '<button class="btn p" id="goT">🧗 开始爬塔</button>' + '<div class="mt">' + regCard() + '</div>';
  $('goT').onclick = startTower;
}
var bossState = null;
function renderBoss() {
  $('tab-boss').innerHTML = '<div class="card empty">加载中…</div>';
  rpc('pk_boss_state').then(function (s) {
    bossState = s; var left = Math.max(0, s.hp - s.dealt), pct = Math.round(left / s.hp * 100), tix = '';
    for (var i = 0; i < 3; i++) tix += '<span class="' + (i < 3 - s.my_today ? '' : 'off') + '">🎟️</span>';
    $('tab-boss').innerHTML =
      '<div class="card tc"><div style="font-size:18px;font-weight:900">奇奇 · 词汇魔王</div><div class="boss"><div class="bossav">🦊</div></div>' +
      '<div class="bhp"><i style="width:' + pct + '%"></i><em>' + left.toLocaleString() + ' / ' + s.hp.toLocaleString() + ' HP</em></div>' +
      '<div class="muted" style="margin-top:6px">' + (s.fighters ? '本周 ' + s.fighters + ' 人参战，已打掉 ' + s.dealt.toLocaleString() + ' 血' : '本周还没有人出手，你来打第一刀') + (left === 0 ? ' · 奇奇已被击倒！' : '') + '</div><div class="muted">每周一重置 · 本周截止 ' + String(s.ends).slice(5).replace('-', '月') + '日</div></div>' +
      '<div class="card"><div class="row" style="align-items:center"><div><div class="muted">我本周伤害</div><div style="font-size:24px;font-weight:900;color:#FDE68A">' + s.my_week + '</div></div><div style="text-align:right"><div class="muted">今日入场券</div><div class="tix" style="justify-content:flex-end">' + tix + '</div></div></div></div>' +
      '<button class="btn p" id="goB"' + (s.my_today >= 3 ? ' disabled' : '') + '>' + (s.my_today >= 3 ? '今天 3 次已用完' : '⚔️ 进场挑战（20 题）') + '</button><div class="mt">' + regCard() + '</div>';
    var b = $('goB'); if (b) b.onclick = startBoss;
  }).catch(function (e) { $('tab-boss').innerHTML = '<div class="card empty">' + errMsg(e) + '</div>'; });
}
var RN = { n: '普通', r: '稀有', l: '传说' };
function renderCards() {
  $('tab-cards').innerHTML = '<div class="card empty">加载中…</div>';
  Promise.all([rpc('pk_my_cards'), rpc('pk_me')]).then(function (res) {
    var mine = {}; (res[0] || []).forEach(function (c) { mine[c.w] = c; }); me = res[1]; renderMe();
    var h = '<div class="card tc"><div style="font-size:18px;font-weight:900">🎁 盲盒 × ' + me.boxes + '</div><div class="muted">赢下对战 / 挑战卡、爬到 10 层、单次 Boss 伤害 ≥100 可得盲盒</div>' +
      '<button class="btn mt" id="openBox"' + (me.boxes ? '' : ' disabled') + '>开盲盒</button></div><div id="boxStage"></div>';
    SETS.forEach(function (s) {
      var got = s.ids.filter(function (id) { return mine[id]; }).length, full = got === s.ids.length;
      h += '<div class="card"><div class="prog"><span>📚 ' + esc(s.name) + '</span><span style="color:#FDE68A">' + got + ' / ' + s.ids.length + '</span></div><div class="bar" style="margin-bottom:10px"><i style="width:' + Math.round(got / s.ids.length * 100) + '%"></i></div><div class="album">' +
        s.ids.map(function (id) { var w = W[id - 1]; return mine[id] ? '<div class="mini ' + RAR[id] + '" title="' + esc(w[1]) + '">' + esc(w[0]) + (mine[id].n > 1 ? '<br>×' + mine[id].n : '') + '</div>' : '<div class="mini u">?</div>'; }).join('') +
        '</div><div class="unlock">🏠 ' + (full ? '已集齐！可解锁小屋专属家具 / 宠物装扮（预览）' : '集齐整套可解锁小屋专属家具 / 宠物装扮（预览）') + '</div></div>';
    });
    h += '<div class="card"><h3>📕 我的错词</h3><div id="wrongBox">' + (me.is_guest ? '<div class="reg"><div style="flex:1;font-size:13px">注册登录后可查看对战中答错的词</div><a href="' + SITE + '?src=pk_reg">注册 / 登录</a></div>' : '<div class="empty">加载中…</div>') + '</div></div>';
    $('tab-cards').innerHTML = h;
    $('openBox').onclick = openBox;
    if (!me.is_guest) rpc('pk_my_wrong').then(function (ids) { $('wrongBox').innerHTML = ids && ids.length ? '<div class="wrongs">' + ids.map(function (id) { var w = W[id - 1]; return w ? '<span><b>' + esc(w[0]) + '</b> ' + esc(w[1]) + '</span>' : ''; }).join('') + '</div>' : '<div class="empty">还没有错词，继续保持</div>'; }).catch(function () { $('wrongBox').innerHTML = '<div class="empty">加载失败</div>'; });
  }).catch(function (e) { $('tab-cards').innerHTML = '<div class="card empty">' + errMsg(e) + '</div>'; });
}
function openBox() {
  var b = $('openBox'); b.disabled = true;
  rpc('pk_open_box').then(function (r) {
    var w = W[r.word_id - 1] || ['?', '?'];
    $('boxStage').innerHTML = '<div class="box"><div class="ray"></div><div class="wcard flip ' + (r.rarity === 'l' ? '' : r.rarity) + '"><span class="lv">★ ' + RN[r.rarity] + '</span><div class="en">' + esc(w[0]) + '</div><div class="zh">' + esc(w[1]) + '</div><div class="ex">' + (r.dup ? '重复卡 · 已收入图鉴' : '新卡！已收入图鉴') + '</div></div></div>';
    r.rarity === 'l' ? SND.win() : SND.hit(); speak(w[0]);
    setTimeout(function () { var y = $('boxStage').getBoundingClientRect().top + scrollY - 10; window.scrollTo(0, y); }, 50);
    setTimeout(function () { var st = $('boxStage').innerHTML; renderCards(); setTimeout(function () { if ($('boxStage')) $('boxStage').innerHTML = st; }, 600); }, 2600);
  }).catch(function (e) { toast(errMsg(e)); b.disabled = false; });
}

/* ---------- question engine ---------- */
function core(zh) { return zh.split(/[；;（）()、\/，]/).map(function (x) { return x.replace(/[的地]$/,'').trim(); }).filter(Boolean); }
function clash(a, b) {
  var ea = a[0].toLowerCase(), eb = b[0].toLowerCase(); if (ea === eb || ea.indexOf(eb) >= 0 || eb.indexOf(ea) >= 0) return true;
  var ta = core(a[1]), tb = core(b[1]);
  return ta.some(function (x) { return tb.some(function (y) { return x === y || (x.length >= 2 && y.length >= 2 && (x.indexOf(y) >= 0 || y.indexOf(x) >= 0)); }); });
}
function buildQ(qid, i, forceType) {
  var w = W[qid - 1], r = rng(qid * 9973 + i * 31 + 7), pool = wordsByLevel(w[2]), opts = [qid], guard = 0;
  while (opts.length < 4 && guard++ < 400) { var c = pool[Math.floor(r() * pool.length)]; if (opts.indexOf(c) < 0 && !opts.some(function (o) { return clash(W[o - 1], W[c - 1]); })) opts.push(c); }
  shuffle(opts, r);
  var type = forceType || (i % 3 === 2 ? 'listen' : 'zh2en');
  return { qid: qid, type: type, word: w, opts: opts, ans: opts.indexOf(qid) };
}

var G = null;
function hpBarsHtml(lname, lsub, rname, rsub, ravatar, labelL, labelR) {
  return '<div class="vs" id="gVs"><div class="pl"><div style="display:flex;gap:8px;align-items:center"><div class="av" style="background:#FBCFE8">🐱</div><div><div class="nm">' + esc(lname) + '</div><div class="muted">' + esc(lsub) + '</div></div></div><div class="hp l" id="gHpL"><i style="width:100%"></i><em>' + labelL + '</em></div></div>' +
    '<div class="vsx">VS</div><div class="pl r" id="gOpp"><div style="display:flex;gap:8px;align-items:center"><div style="text-align:right"><div class="nm">' + esc(rname) + '</div><div class="muted">' + esc(rsub) + '</div></div><div class="av" style="background:#BAE6FD">' + ravatar + '</div></div><div class="hp r" id="gHpR"><i style="width:100%"></i><em>' + labelR + '</em></div></div></div>';
}
/* cfg: {mode, qids?, gen?(i), limit(i), top: html, opp: {kind:'ghost'|'live'|'dummy'|'none', run, name}, items:boolean, maxQ, onEnd(G)} */
function startGame(cfg) {
  if (G) endGame(true);
  inGame = true;
  G = { cfg: cfg, i: -1, score: 0, correct: 0, total: 0, combo: 0, maxCombo: 0, dealt: 0, taken: 0, fastest: 0, wrong: [], run: [], itemUsed: null, dbl: false,
    start: 0, ghostIdx: 0, ghostDelay: 0, oppScore: 0, ended: false, raf: 0, frozenTill: 0, qShown: 0, lastTick: -1, timers: [] };
  var opp = cfg.opp || { kind: 'none' };
  var top = '<div class="top"><span class="' + (opp.kind === 'live' ? 'live' : 'pill') + '" id="gTag">' + (opp.kind === 'live' ? '实时对战中' : esc(cfg.tag || '')) + '</span><span class="pill" id="gCnt">第 1 题</span></div>';
  $('game').innerHTML = top + (cfg.top || '') + '<div style="position:relative" id="gStage"><div class="timer" id="gTimer"><b id="gT">6</b></div><div class="q" id="gQ"></div><div class="opts" id="gOpts"></div><div id="gFx"></div></div>' +
    (cfg.items ? '<div class="items" id="gItems"><div class="item' + (opp.kind === 'ghost' || opp.kind === 'live' ? '' : ' off') + '" data-it="freeze"><i>❄️</i>冻结对手3秒<small>积分价格待定</small></div><div class="item" data-it="cut"><i>✂️</i>去掉一个错误项<small>积分价格待定</small></div><div class="item" data-it="dbl"><i>✖️2</i>下题双倍<small>积分价格待定</small></div></div>' : '');
  if (cfg.items) $('gItems').addEventListener('click', function (e) { var el = e.target.closest('.item'); if (el) useItem(el.getAttribute('data-it'), el); });
  show('game');
  if (cfg.init) cfg.init();
  G.start = performance.now();
  nextQ();
  G.raf = requestAnimationFrame(loop);
}
function endGame(silent) {
  if (!G) return; G.ended = true; cancelAnimationFrame(G.raf); G.timers.forEach(clearTimeout); try { speechSynthesis.cancel(); } catch (e) {}
  inGame = false; var g = G; G = null; if (!silent && g.cfg.onEnd) g.cfg.onEnd(g);
}
function nextQ() {
  if (!G || G.ended) return;
  G.i++;
  var cfg = G.cfg;
  if (cfg.maxQ && G.i >= cfg.maxQ) return finish('out');
  var q = cfg.gen ? cfg.gen(G.i) : buildQ(cfg.qids[G.i], G.i);
  if (!q) return finish('out');
  G.q = q; G.limit = cfg.limit ? cfg.limit(G.i) : 6000; G.answered = false; G.lastTick = -1;
  $('gCnt').textContent = cfg.counter ? cfg.counter(G) : '第 ' + (G.i + 1) + ' 题';
  $('gQ').innerHTML = q.type === 'listen' ? '<div class="k">听发音，选出正确单词</div><button class="listen" id="gSpk">🔊</button>' : '<div class="k">看中文选英文</div><div class="w">' + esc(q.word[1]) + '</div>';
  $('gOpts').innerHTML = q.opts.map(function (id, k) { return '<button class="opt" data-k="' + k + '">' + esc(W[id - 1][0]) + '</button>'; }).join('');
  if (q.type === 'listen') { speak(q.word[0]); $('gSpk').onclick = function () { speak(q.word[0]); }; }
  $('gOpts').onclick = function (e) { var b = e.target.closest('.opt'); if (b) answer(+b.getAttribute('data-k')); };
  if (window.__pkDebug) window.__pkCur = { ans: q.ans, i: G.i };
  G.qShown = performance.now();
}
function loop(now) {
  if (!G || G.ended) return;
  var cfg = G.cfg, opp = cfg.opp || {};
  if (!G.answered) {
    var frozen = now < G.frozenTill;
    var dt = now - (G.lastNow || now); G.lastNow = now;
    if (frozen) G.qShown += dt; // pause my timer while frozen
    var left = Math.max(0, G.limit - (now - G.qShown)), sec = Math.ceil(left / 1000);
    var tEl = $('gTimer'); $('gT').textContent = sec;
    tEl.style.background = 'conic-gradient(' + (sec <= 3 ? '#F43F5E' : '#A78BFA') + ' 0 ' + (left / G.limit * 100) + '%,#0005 0)';
    tEl.classList.toggle('calm', sec > 3);
    if (sec <= 3 && sec > 0 && sec !== G.lastTick && !frozen) { G.lastTick = sec; SND.tick(); }
    if (left <= 0) answer(-1);
  }
  if (opp.kind === 'ghost' && opp.run) {
    var el = now - G.start - G.ghostDelay;
    while (G.ghostIdx < opp.run.length && opp.run[G.ghostIdx].t <= el) { onOpp(opp.run[G.ghostIdx]); G.ghostIdx++; if (!G) return; }
  }
  if (G) G.raf = requestAnimationFrame(loop);
}
function fx(text, x, y, big) { var d = document.createElement('div'); d.className = 'float'; d.textContent = text; d.style.left = x; d.style.top = y; if (big) d.style.fontSize = '28px'; $('gFx').appendChild(d); setTimeout(function () { d.remove(); }, 1000); }
function answer(k) {
  if (!G || G.answered) return; G.answered = true;
  var q = G.q, ms = Math.round(performance.now() - G.qShown), ok = k === q.ans, cfg = G.cfg;
  ms = Math.min(ms, G.limit);
  var btns = $('gOpts').querySelectorAll('.opt');
  Array.prototype.forEach.call(btns, function (b) { b.disabled = true; });
  if (btns[q.ans]) { btns[q.ans].classList.add('ok'); btns[q.ans].textContent = '✓ ' + W[q.qid - 1][0]; }
  if (!ok && k >= 0 && btns[k]) btns[k].classList.add('bad');
  G.total++;
  var ev = { t: Math.round(performance.now() - G.start), ok: ok, ms: ms };
  if (ok) {
    G.correct++; G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); if (!G.fastest || ms < G.fastest) G.fastest = ms;
    var speed = 1 - ms / G.limit, mult = G.dbl ? 2 : 1, crit = G.combo >= 3;
    var pts = Math.round(3 + 2 * speed) * mult; G.score = Math.min(100, G.score + pts);
    var dmg = Math.round((6 + 6 * speed) * (crit ? 1.5 : 1) * mult); if (cfg.dmgCap) dmg = Math.min(dmg, cfg.dmgCap);
    G.dbl = false; ev.pts = pts; ev.d = dmg; ev.crit = crit; ev.s = G.score;
    G.dealt += dmg;
    crit ? SND.crit() : SND.hit();
    fx((crit ? '暴击 ' : '') + '-' + dmg + (mult > 1 ? ' ×2' : ''), '58%', '-6px', crit);
    if (G.combo >= 2) { var c = document.createElement('div'); c.className = 'combo'; c.style.top = '40px'; c.innerHTML = '<div class="n">x' + G.combo + '</div><div class="t">COMBO!</div>'; $('gFx').appendChild(c); setTimeout(function () { c.remove(); }, 900); }
    if (cfg.onHit) cfg.onHit(G, ev);
  } else {
    G.combo = 0; G.dbl = false; G.wrong.push(q.qid); ev.s = G.score; SND.bad(); $('gStage').classList.remove('shake'); void $('gStage').offsetWidth; $('gStage').classList.add('shake');
    if (cfg.onMiss) cfg.onMiss(G, ev);
  }
  G.run.push(ev);
  if (cfg.after) cfg.after(G, ev);
  if (!G || G.ended) return;
  var tm = setTimeout(nextQ, ok ? 450 : 900); G.timers.push(tm);
}
function onOpp(e) { if (G && G.cfg.onOpp) G.cfg.onOpp(G, e); }
function finish(reason) { if (!G || G.ended) return; G.reason = reason; var g = G; setTimeout(function () { if (G === g) endGame(false); }, 600); G.answered = true; }
function useItem(it, el) {
  if (!G || G.itemUsed) { toast('每局最多使用 1 张道具卡'); return; }
  if (it === 'cut') { if (G.answered) return; var wrongs = []; Array.prototype.forEach.call($('gOpts').children, function (b, k) { if (k !== G.q.ans && !b.classList.contains('gone')) wrongs.push(b); }); if (!wrongs.length) return; wrongs[Math.floor(Math.random() * wrongs.length)].classList.add('gone'); }
  else if (it === 'dbl') { G.dbl = true; toast('下一题答对得分、伤害翻倍'); }
  else if (it === 'freeze') { if (G.cfg.opp.kind === 'ghost') G.ghostDelay += 3000; if (G.cfg.freeze) G.cfg.freeze(); var o = $('gOpp'); if (o) { o.classList.add('oppfrz'); setTimeout(function () { o.classList.remove('oppfrz'); }, 3000); } toast('❄️ 对手被冻结 3 秒'); }
  G.itemUsed = it; el.classList.add('sel');
  Array.prototype.forEach.call($('gItems').children, function (x) { if (x !== el) x.classList.add('used'); });
  el.querySelector('small').textContent = '本局已使用（预览不扣积分）';
}
function setHp(side, hp, label) { var el = $(side === 'L' ? 'gHpL' : 'gHpR'); if (!el) return; el.querySelector('i').style.width = Math.max(0, hp) + '%'; el.querySelector('em').textContent = label; }
function frozeMe() { if (!G) return; G.frozenTill = performance.now() + 3000; var f = document.createElement('div'); f.className = 'frozen'; f.textContent = '❄️'; $('gStage').appendChild(f); setTimeout(function () { f.remove(); }, 3000); toast('你被对手冻结 3 秒！'); }

/* ---------- HP battle ---------- */
function hpCfg(qids, opp, extra) {
  var cfg = {
    mode: 'hp', qids: qids, maxQ: qids.length, items: true, opp: opp, tag: opp.kind === 'dummy' ? '录制战斗' : '血条对战',
    top: hpBarsHtml(me ? me.nickname : '我', tierOf(me ? me.rating : 0).name, opp.name, opp.sub || '', opp.kind === 'dummy' ? '🦊' : '🐶', '100 / 100', '100 / 100'),
    onHit: function (g, ev) {
      setHp('R', 100 - g.dealt, Math.max(0, 100 - g.dealt) + ' / 100');
      if (opp.kind === 'live' && opp.send) opp.send('hit', { d: ev.d, crit: ev.crit, dealt: g.dealt });
      if (g.dealt >= 100) { g.won = true; g.killMs = ev.t; if (opp.kind === 'live' && opp.send) opp.send('end', { dealt: g.dealt }); finish('ko'); }
    },
    onOpp: function (g, e) {
      if (g.ended || g.answered && g.reason) return;
      g.taken += e.d; setHp('L', 100 - g.taken, Math.max(0, 100 - g.taken) + ' / 100');
      var v = $('gVs'); v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake');
      fx((e.crit ? '暴击 ' : '') + '-' + e.d, '6%', '-60px', e.crit); SND.bad();
      if (g.taken >= 100 && !g.won) { g.won = false; finish('ko'); }
    },
    onEnd: extra.onEnd
  };
  if (opp.kind === 'live') cfg.freeze = function () { opp.send('freeze', {}); };
  return cfg;
}
function startHpCreate() {
  var qids = pickIds([[1, 30], [2, 35], [3, 15]]);
  modal('<h3>🥊 发起血条对战</h3><div class="muted" style="margin:6px 0 12px">先打一局「奇奇木桩」录下你的战斗。<br>好友打开链接时：你在线就实时对战，不在线就和你的录像对打。</div><button class="btn p" id="mGo">开始录制</button><button class="btn g mt" id="mX">取消</button>', function (box, close) {
    box.querySelector('#mX').onclick = close;
    box.querySelector('#mGo').onclick = function () { close(); startGame(hpCfg(qids, { kind: 'dummy', name: '奇奇木桩', sub: '不还手' }, { onEnd: function (g) { onHpCreated(g, qids); } })); };
  });
}
function onHpCreated(g, qids) {
  var run = g.run.filter(function (e) { return e.ok; }).map(function (e) { return { t: e.t, d: e.d, crit: e.crit ? 1 : 0 }; });
  var kill = g.won ? g.killMs : null;
  resultLoading();
  rpc('pk_create_challenge', { p_kind: 'hp', p_qids: qids, p_score: g.score, p_run: run, p_kill_ms: kill, p_src: SRC }).then(function (cid) {
    var open = (ls('pk_hp_open') || []).filter(function (x) { return x.exp > Date.now(); }); open.unshift({ id: cid, exp: Date.now() + 864e5 }); ls('pk_hp_open', open.slice(0, 5));
    listenOwn(cid);
    return rpc('pk_submit', { p_mode: 'practice', p_score: g.score, p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }).then(function (p) { me = p; renderMe(); showHpWait(cid, g, kill); });
  }).catch(function (e) { resultErr(e); });
}
function showHpWait(cid, g, kill) {
  var url = link(cid), poster = drawPoster({ head: '血条对战', big: kill ? (kill / 1000).toFixed(1) : String(g.dealt), unit: kill ? '秒' : '伤害', line1: kill ? '我击倒了奇奇木桩' : '我对奇奇木桩打出', line2: '来和我对打吗？', stats: [[g.correct + '/' + g.total, '答对'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: url });
  $('result').innerHTML = '<div class="top"><div class="logo">🥊 对战<b>已发起</b></div><span class="pill">24 小时有效</span></div><img class="poster-img" src="' + poster + '" alt="战绩海报">' +
    '<div class="card tc"><div id="waitTxt"><span class="wait">⏳</span> 等待对手应战… 保持此页打开就能实时对战</div><div class="linkbox">' + esc(url) + '</div></div>' + shareBtns() + '<button class="btn g mt" id="rHome">返回擂台</button>';
  bindShare(url, poster, '我发起了单词血条对战，来和我对打！'); $('rHome').onclick = goHome; show('result');
}

/* ---------- live channel ---------- */
function chan(cid) {
  var c = client(); if (!c || !me) return null;
  if (chans[cid]) return chans[cid];
  var ch = c.channel('pk-live-' + cid, { config: { broadcast: { self: false }, presence: { key: me.id } } });
  chans[cid] = { ch: ch, handlers: {}, ready: null };
  ['invite', 'accept', 'decline', 'hit', 'freeze', 'end', 'bye'].forEach(function (ev) { ch.on('broadcast', { event: ev }, function (m) { var h = chans[cid].handlers[ev]; if (h) h(m.payload || {}); }); });
  ch.on('presence', { event: 'sync' }, function () { var h = chans[cid].handlers.sync; if (h) h(ch.presenceState()); });
  chans[cid].ready = new Promise(function (res) { ch.subscribe(function (st) { if (st === 'SUBSCRIBED') res(true); else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') res(false); }); });
  return chans[cid];
}
function send(cid, ev, payload) { var c = chans[cid]; if (c) c.ch.send({ type: 'broadcast', event: ev, payload: payload }); }
function listenOwn(cid) {
  var c = chan(cid); if (!c) return;
  c.ready.then(function (ok) { if (ok) c.ch.track({ role: 'creator', name: me.nickname }); });
  c.handlers.invite = function (p) {
    if (inGame) { send(cid, 'decline', { to: p.from, busy: true }); return; }
    SND.win();
    modal('<h3>⚔️ ' + esc(p.name) + ' 来应战了！</h3><div class="muted" style="margin:6px 0 12px">现在开始实时血条对战？</div><button class="btn p" id="mOk">开始实时对战</button><button class="btn g mt" id="mNo">稍后</button>', function (box, close) {
      box.querySelector('#mNo').onclick = function () { send(cid, 'decline', { to: p.from }); close(); };
      box.querySelector('#mOk').onclick = function () { close(); send(cid, 'accept', { to: p.from, delay: 3000 }); liveStart(cid, p.qids || null, { id: p.from, name: p.name }, true); };
    });
  };
}
function liveStart(cid, qids, oppInfo, isCreator) {
  var go = function (q) {
    countdown(function () {
      var c = chans[cid], opp = { kind: 'live', name: oppInfo.name, sub: '在线', send: function (ev, pl) { send(cid, ev, pl); } };
      var cfg = hpCfg(q, opp, { onEnd: function (g) { liveDone(cid, g, oppInfo, isCreator); } });
      c.handlers.hit = function (p) { onOpp(p); };
      c.handlers.freeze = function () { frozeMe(); };
      c.handlers.end = function () { if (G && !G.won) { G.won = false; finish('ko'); } };
      c.handlers.bye = function () { if (G && !G.ended) { toast('对手已离开'); G.won = G.dealt >= G.taken; finish('left'); } };
      startGame(cfg);
    });
  };
  if (qids) go(qids); else rpc('pk_get_challenge', { p_id: cid }).then(function (ch) { go(ch.qids); });
}
function liveDone(cid, g, oppInfo, isCreator) {
  resultLoading();
  rpc('pk_submit', { p_mode: 'hp_live', p_challenge: cid, p_won: !!g.won, p_correct: g.correct, p_total: g.total, p_score: g.score, p_damage: Math.min(400, g.dealt), p_ms: g.killMs || null, p_wrong: g.wrong, p_src: SRC })
    .then(function (p) { me = p; renderMe(); hpResult(cid, g, oppInfo.name, p, isCreator); }).catch(resultErr);
}
function countdown(cb) {
  var n = 3; modal('<div style="font-size:72px;font-weight:900" id="cdN">3</div><div class="muted">实时对战即将开始</div>', function (box, close) {
    var t = setInterval(function () { n--; SND.tick(); if (n <= 0) { clearInterval(t); close(); cb(); } else box.querySelector('#cdN').textContent = n; }, 1000);
  });
}

/* ---------- challenge landing ---------- */
function loadChallenge(cid) {
  $('land').innerHTML = '<div class="card empty mt">加载挑战中…</div>'; show('land');
  rpc('pk_get_challenge', { p_id: cid }).then(function (ch) {
    if (!ch) { $('land').innerHTML = '<div class="card tc mt"><h3>挑战不存在</h3><button class="btn mt" id="lH">去擂台看看</button></div>'; $('lH').onclick = goHome; return; }
    renderLand(ch);
  }).catch(function (e) { $('land').innerHTML = '<div class="card tc mt">' + errMsg(e) + '</div>'; });
}
function rankHtml(ch, mineId) {
  var rows = ch.ranking || [];
  if (!rows.length) return '<div class="empty">还没有人应战</div>';
  if (ch.kind === 'hp') return '<div class="list">' + rows.slice(0, 20).map(function (r) { return '<div class="it' + (r.id === mineId ? ' me' : '') + '"><span class="no">' + (r.is_creator ? '👑' : (r.won ? '胜' : '负')) + '</span><span class="nm2">' + esc(r.name) + (r.is_creator ? '（发起人）' : '') + (r.id === mineId ? '（我）' : '') + '</span><span class="sc">' + (r.is_creator ? '' : (r.won ? '击败擂主' : '被击败')) + '</span></div>'; }).join('') + '</div>';
  return '<div class="list">' + rows.slice(0, 20).map(function (r, i) { return '<div class="it ' + (['g', 's', 'b'][i] || '') + (r.id === mineId ? ' me' : '') + '"><span class="no">' + (i + 1) + '</span><span class="nm2">' + esc(r.name) + (i === 0 ? ' 👑' : '') + (r.id === mineId ? '（我）' : '') + '</span><span class="sc">' + r.score + '</span></div>'; }).join('') + '</div>';
}
function leftTime(exp) { var s = Math.max(0, (new Date(exp).getTime() - Date.now()) / 1000 | 0); var h = s / 3600 | 0, m = (s % 3600) / 60 | 0, ss = s % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss; }
function renderLand(ch) {
  var mine = me && ch.creator === me.id, champ = (ch.ranking || [])[0];
  var head = '<div class="top"><div class="logo">' + (ch.kind === 'hp' ? '🥊 血条<b>对战</b>' : '📨 挑战<b>卡</b>') + '</div><span class="pill" id="lLeft">' + (ch.expired ? '已结束' : '⏳ 剩 ' + leftTime(ch.expires_at)) + '</span></div>';
  var top = ch.kind === 'score'
    ? '<div class="card champ"><div class="crown">👑</div><div class="muted">当前擂主</div><div style="font-size:24px;font-weight:900">' + esc(champ ? champ.name : ch.creator_name) + ' · ' + (champ ? champ.score : ch.creator_score) + ' 分</div><div class="muted">' + (ch.challengers ? '已有 ' + ch.challengers + ' 人应战' : '还没有人应战') + ' · 20 题 · 每题 6 秒</div></div>'
    : '<div class="card champ"><div class="crown">🥊</div><div style="font-size:22px;font-weight:900">' + esc(ch.creator_name) + ' 发起血条对战</div><div class="muted">' + (ch.kill_ms ? '录像：' + (ch.kill_ms / 1000).toFixed(1) + ' 秒击倒木桩' : '录像已就绪') + ' · 双方各 100 血</div><div class="muted" id="liveSt">' + (ch.expired ? '' : '正在查看对方是否在线…') + '</div></div>';
  var btns = '';
  if (mine) btns = '<div class="card tc muted">这是你发起的挑战' + (ch.kind === 'hp' && !ch.expired ? '，保持此页打开，有人应战会提醒你' : '') + '<div class="linkbox">' + esc(link(ch.id)) + '</div></div>' + shareBtns();
  else if (ch.expired) btns = '<div class="card tc">这张挑战卡已过期（24 小时）</div><button class="btn p" id="lNew">我也发一张挑战卡</button>';
  else btns = (ch.kind === 'hp' ? '<button class="btn p hide" id="lLive">⚡ 对方在线 · 实时对战</button><button class="btn ' + 'mt" id="lGo">⚔️ 和录像对打（免注册）</button>' : '<button class="btn p" id="lGo">⚔️ 应战（免注册）</button>') + '<div class="muted tc mt">同一套题、同样限时，打完直接看对比</div>';
  $('land').innerHTML = head + top + '<div class="card"><h3>' + (ch.kind === 'hp' ? '⚔️ 应战记录' : '🏆 挑战排名') + '</h3>' + rankHtml(ch, me && me.id) + '</div>' + btns + '<button class="btn g mt" id="lHome">逛逛单词擂台</button>';
  $('lHome').onclick = goHome;
  if (mine) bindShare(link(ch.id), null, ch.kind === 'hp' ? '来和我单词血条对战！' : '我在单词擂台等你应战！');
  if ($('lNew')) $('lNew').onclick = startScoreCreate;
  if ($('lGo')) $('lGo').onclick = function () { ch.kind === 'hp' ? startHpGhost(ch) : startScoreAccept(ch); };
  if (mine && ch.kind === 'hp' && !ch.expired) listenOwn(ch.id);
  if (!mine && ch.kind === 'hp' && !ch.expired) {
    var c = chan(ch.id); if (!c) return;
    c.handlers.sync = function (state) {
      var online = Object.keys(state).some(function (k) { return k === ch.creator; });
      var b = $('lLive'), st = $('liveSt'); if (b) b.classList.toggle('hide', !online); if (st) st.innerHTML = online ? '<span class="live">对方在线</span>' : '对方不在线，可以和录像对打';
    };
    c.ready.then(function (ok) { if (!ok) { var st = $('liveSt'); if (st) st.textContent = '实时连接失败，可以和录像对打'; } else c.ch.track({ role: 'challenger', name: me.nickname }); });
    $('lLive').onclick = function () {
      var b = $('lLive'); b.disabled = true; b.textContent = '已邀请，等待对方接受…';
      var to = setTimeout(function () { c.handlers.accept = null; b.disabled = false; b.textContent = '⚡ 对方在线 · 实时对战'; toast('对方暂未接受，可以先和录像对打'); }, 15000);
      c.handlers.accept = function (p) { if (p.to !== me.id) return; clearTimeout(to); c.handlers.accept = null; liveStart(ch.id, ch.qids, { id: ch.creator, name: ch.creator_name }, false); };
      c.handlers.decline = function (p) { if (p.to !== me.id) return; clearTimeout(to); b.disabled = false; b.textContent = '⚡ 对方在线 · 实时对战'; toast(p.busy ? '对方正在对战中，可以先和录像对打' : '对方稍后再战，可以先和录像对打'); };
      send(ch.id, 'invite', { from: me.id, name: me.nickname });
    };
  }
  clearInterval(renderLand._t); if (!ch.expired) renderLand._t = setInterval(function () { var el = $('lLeft'); if (el && $('land').classList.contains('on')) el.textContent = '⏳ 剩 ' + leftTime(ch.expires_at); }, 1000);
}
function startHpGhost(ch) {
  var opp = { kind: 'ghost', name: ch.creator_name, sub: '录像', run: ch.creator_run || [] };
  startGame(hpCfg(ch.qids, opp, { onEnd: function (g) {
    if (g.won === undefined) g.won = g.dealt > g.taken;
    resultLoading();
    rpc('pk_submit', { p_mode: 'hp', p_challenge: ch.id, p_won: !!g.won, p_correct: g.correct, p_total: g.total, p_score: g.score, p_damage: Math.min(400, g.dealt), p_ms: g.killMs || null, p_wrong: g.wrong, p_src: SRC })
      .then(function (p) { me = p; renderMe(); hpResult(ch.id, g, ch.creator_name, p, false); }).catch(resultErr);
  } }));
}
function hpResult(cid, g, oppName, p, isCreator) {
  g.won ? SND.win() : SND.lose();
  var poster = drawPoster({ head: '血条对战', big: g.won ? '胜' : '败', unit: '', line1: g.won ? '我击败了 ' + oppName : '惜败 ' + oppName, line2: g.won ? '还有谁敢来？' : '下次一定赢回来', stats: [[g.correct + '/' + g.total, '答对'], [String(Math.min(100, g.dealt)), '造成伤害'], ['x' + g.maxCombo, '最高连击']], url: location.origin + location.pathname });
  $('result').innerHTML = '<div class="top"><div class="logo">' + (g.won ? '🎉 你<b>赢了</b>' : '💪 再接<b>再厉</b>') + '</div><span class="pill">战力 ' + (p.delta >= 0 ? '+' : '') + p.delta + '</span></div><img class="poster-img" src="' + poster + '" alt="战绩海报">' + boxLine(p) +
    (isCreator ? '' : '<button class="btn p" id="rRev">🔥 复仇！发起我的血条对战</button>') + '<div class="row mt"><button class="btn c sm" id="rSave">💾 保存海报</button><button class="btn g sm" id="rRank">看应战记录</button></div>' + regCard() + '<button class="btn g mt" id="rHome">返回擂台</button>';
  if ($('rRev')) $('rRev').onclick = startHpCreate;
  $('rSave').onclick = function () { savePng(poster); }; $('rRank').onclick = function () { loadChallenge(cid); }; $('rHome').onclick = goHome; bindBox(); show('result');
}

/* ---------- score challenge ---------- */
function scoreCfg(qids, opp, onEnd) {
  var labelR = opp.kind === 'none' ? '' : '0 分';
  return { mode: 'score', qids: qids, maxQ: 20, items: true, opp: opp, tag: '挑战卡 20 题', counter: function (g) { return '第 ' + (g.i + 1) + ' / 20 题'; },
    top: hpBarsHtml(me ? me.nickname : '我', '0 分', opp.name || '等待应战', opp.kind === 'ghost' ? '擂主录像' : '', '🐶', '0 分', labelR || '—'),
    init: function () { ['gHpL', 'gHpR'].forEach(function (k) { var el = $(k); if (el) el.querySelector('i').style.width = '0%'; }); },
    after: function (g) { var el = $('gHpL'); el.querySelector('i').style.width = g.score + '%'; el.querySelector('em').textContent = g.score + ' 分'; },
    onOpp: function (g, e) { g.oppScore = e.s; var el = $('gHpR'); if (el) { el.querySelector('i').style.width = e.s + '%'; el.querySelector('em').textContent = e.s + ' 分'; } },
    onEnd: onEnd };
}
function startScoreCreate() {
  var qids = pickIds([[1, 8], [2, 8], [3, 4]]);
  var cfg = scoreCfg(qids, { kind: 'none', name: '等待应战' }, function (g) {
    resultLoading();
    var run = g.run.map(function (e) { return { t: e.t, s: e.s }; });
    rpc('pk_create_challenge', { p_kind: 'score', p_qids: qids, p_score: g.score, p_run: run, p_src: SRC }).then(function (cid) {
      return rpc('pk_submit', { p_mode: 'score', p_challenge: cid, p_score: g.score, p_correct: g.correct, p_total: g.total, p_ms: g.run.reduce(function (a, e) { return a + e.ms; }, 0), p_wrong: g.wrong, p_src: SRC }).then(function (p) { me = p; renderMe(); scoreCreated(cid, g, p); });
    }).catch(resultErr);
  });
  startGame(cfg);
}
function scoreCreated(cid, g, p) {
  SND.win();
  var url = link(cid), poster = drawPoster({ head: '单词擂台', big: String(g.score), unit: '分', line1: '我', line2: '敢来吗？', stats: [[g.correct + '/20', '答对'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: url, scoreStyle: true });
  $('result').innerHTML = '<div class="top"><div class="logo">🎉 挑战<b>完成</b></div><span class="pill">战力 +' + p.delta + '</span></div><img class="poster-img" id="posterImg" src="' + poster + '" alt="挑战海报">' + shareBtns() +
    '<div class="card tc mt" style="font-size:13px">好友不用注册就能应战，同一套 20 题、同样限时<div class="linkbox">' + esc(url) + '</div></div><button class="btn g mt" id="rRank">查看挑战排名</button><button class="btn g mt" id="rHome">返回擂台</button>';
  bindShare(url, poster, '我在单词擂台拿了 ' + g.score + ' 分，敢来挑战吗？'); $('rRank').onclick = function () { loadChallenge(cid); }; $('rHome').onclick = goHome; show('result');
}
function startScoreAccept(ch) {
  var opp = { kind: 'ghost', name: ch.creator_name, run: ch.creator_run || [] };
  startGame(scoreCfg(ch.qids, opp, function (g) {
    resultLoading();
    var tot = g.run.reduce(function (a, e) { return a + e.ms; }, 0);
    rpc('pk_submit', { p_mode: 'score', p_challenge: ch.id, p_score: g.score, p_correct: g.correct, p_total: g.total, p_ms: tot, p_wrong: g.wrong, p_src: SRC })
      .then(function (p) { me = p; renderMe(); return rpc('pk_get_challenge', { p_id: ch.id }).then(function (ch2) { scoreAccepted(ch2, g, p, tot); }); }).catch(resultErr);
  }));
}
function scoreAccepted(ch, g, p, tot) {
  var champ = (ch.ranking || [])[0], won = p.won;
  won ? SND.win() : SND.lose();
  var cr = ch.creator_run || [], cCorrect = 0, cMs = 0; for (var i = 0; i < cr.length; i++) { cMs = cr[i].t; }
  var poster = drawPoster({ head: '单词擂台', big: String(g.score), unit: '分', line1: won ? '我赢了 ' + ch.creator_name : '我挑战了 ' + ch.creator_name, line2: champ && champ.id === me.id ? '现在我是擂主！' : '你敢来吗？', stats: [[g.correct + '/20', '答对'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: location.origin + location.pathname, scoreStyle: true });
  $('result').innerHTML = '<div class="top"><div class="logo">' + (won ? '🎉 挑战<b>成功</b>' : '💪 差一点<b>点</b>') + '</div><span class="pill">战力 +' + p.delta + '</span></div>' +
    '<div class="card"><h3>你 vs ' + esc(ch.creator_name) + '</h3><div class="cmp"><div><div class="muted">你</div><div class="big" style="color:#F9A8D4">' + g.score + '</div><div class="muted">' + g.correct + ' 对 · 均 ' + fmtMs(tot / Math.max(1, g.total)) + '</div></div><div class="vsx">VS</div><div><div class="muted">' + esc(ch.creator_name) + '</div><div class="big" style="color:#FDE68A">' + ch.creator_score + '</div><div class="muted">发起人成绩</div></div></div></div>' +
    '<div class="card"><h3>🏆 挑战排名</h3>' + rankHtml(ch, me.id) + '</div>' + boxLine(p) +
    '<button class="btn p" id="rRev">🔥 复仇！换一套题发回去</button><img class="poster-img mt" src="' + poster + '" alt="战绩海报"><button class="btn c sm" id="rSave">💾 保存战绩海报</button>' + regCard() + '<button class="btn g mt" id="rHome">返回擂台</button>';
  $('rRev').onclick = startScoreCreate; $('rSave').onclick = function () { savePng(poster); }; $('rHome').onclick = goHome; bindBox(); show('result');
}

/* ---------- tower ---------- */
function startTower() {
  var used = {};
  var gen = function (i) {
    var floor = i + 1, lv = floor <= 10 ? 1 : floor <= 25 ? (Math.random() < 0.7 ? 2 : 1) : (Math.random() < 0.6 ? 3 : 2);
    var pool = wordsByLevel(lv).filter(function (id) { return !used[id]; }); if (!pool.length) { used = {}; pool = wordsByLevel(lv); }
    var id = pool[Math.floor(Math.random() * pool.length)]; used[id] = 1;
    return buildQ(id, i, Math.random() < 0.35 ? 'listen' : 'zh2en');
  };
  startGame({ mode: 'tower', gen: gen, items: true, opp: { kind: 'none' }, tag: '生存爬塔',
    limit: function (i) { return Math.max(4000, 6000 - i * 60); },
    counter: function (g) { return '第 ' + (g.i + 1) + ' 层 · ' + (g.i < 10 ? '初级' : g.i < 25 ? '中级' : '高级'); },
    top: '<div class="card tc" style="padding:10px"><div class="muted">最高纪录 ' + (me ? me.best_tower : 0) + ' 层</div><div style="font-size:26px;font-weight:900" id="gFloor">🧗 第 1 层</div></div>',
    after: function (g, ev) { if (ev.ok) { $('gFloor').textContent = '🧗 第 ' + (g.i + 2) + ' 层'; } else { g.floor = g.i; finish('fall'); } },
    onEnd: function (g) {
      var floor = g.correct; resultLoading();
      rpc('pk_submit', { p_mode: 'tower', p_floor: floor, p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }).then(function (p) {
        var rec = floor > 0 && floor >= p.best_tower; me = p; renderMe(); SND.win();
        var poster = drawPoster({ head: '生存爬塔', big: String(floor), unit: '层', line1: '我爬到第', line2: rec ? '新纪录！你能超过我吗？' : '你能爬多高？', stats: [[String(p.best_tower), '最高纪录'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: location.origin + location.pathname });
        $('result').innerHTML = '<div class="top"><div class="logo">🗼 爬塔<b>结束</b></div><span class="pill">战力 +' + p.delta + '</span></div><img class="poster-img" src="' + poster + '" alt="爬塔海报">' + boxLine(p) +
          '<div class="row"><button class="btn sm" id="rAgain">再爬一次</button><button class="btn c sm" id="rSave">💾 保存海报</button></div>' + regCard() + '<button class="btn g mt" id="rHome">返回擂台</button>';
        $('rAgain').onclick = startTower; $('rSave').onclick = function () { savePng(poster); }; $('rHome').onclick = function () { goHome('tower'); }; bindBox(); show('result');
      }).catch(resultErr);
    } });
}

/* ---------- boss ---------- */
function startBoss() {
  var qids = pickIds([[1, 7], [2, 9], [3, 4]]), s = bossState || { hp: 3000, dealt: 0 };
  var left0 = Math.max(0, s.hp - s.dealt);
  startGame({ mode: 'boss', qids: qids, maxQ: 20, items: true, opp: { kind: 'none' }, tag: '奇奇 Boss 战', dmgCap: 15, counter: function (g) { return '第 ' + (g.i + 1) + ' / 20 题'; },
    top: '<div class="card tc" style="padding:10px"><div style="display:flex;align-items:center;gap:10px"><div class="bossav" id="gBoss" style="width:56px;height:56px;font-size:30px;animation:none">🦊</div><div style="flex:1;text-align:left"><div style="font-weight:900">奇奇 · 词汇魔王</div><div class="bhp" style="height:18px"><i id="gBhp" style="width:' + (left0 / s.hp * 100) + '%"></i><em id="gBtx">' + left0 + ' / ' + s.hp + '</em></div></div></div><div class="muted" style="margin-top:6px">本次伤害 <b id="gDmg" style="color:#FDE68A">0</b></div></div>',
    onHit: function (g) { var l = Math.max(0, left0 - g.dealt); $('gBhp').style.width = (l / s.hp * 100) + '%'; $('gBtx').textContent = l + ' / ' + s.hp; $('gDmg').textContent = g.dealt; var b = $('gBoss'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); },
    onEnd: function (g) {
      resultLoading();
      rpc('pk_submit', { p_mode: 'boss', p_damage: Math.min(300, g.dealt), p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }).then(function (p) {
        me = p; renderMe(); SND.win();
        var poster = drawPoster({ head: '奇奇 Boss 战', big: String(g.dealt), unit: '伤害', line1: '我对奇奇造成', line2: '全站一起来打 Boss！', stats: [[g.correct + '/20', '答对'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: location.origin + location.pathname });
        $('result').innerHTML = '<div class="top"><div class="logo">👾 Boss <b>战报</b></div><span class="pill">战力 +' + p.delta + '</span></div><img class="poster-img" src="' + poster + '" alt="Boss 海报">' + boxLine(p) +
          '<div class="row"><button class="btn c sm" id="rSave">💾 保存海报</button><button class="btn g sm" id="rBoss">看全站进度</button></div>' + regCard() + '<button class="btn g mt" id="rHome">返回擂台</button>';
        $('rSave').onclick = function () { savePng(poster); }; $('rBoss').onclick = function () { goHome('boss'); }; $('rHome').onclick = goHome; bindBox(); show('result');
      }).catch(function (e) { resultErr(e); });
    } });
}

/* ---------- results / share / poster ---------- */
function resultLoading() { $('result').innerHTML = '<div class="card empty mt">结算中…</div>'; show('result'); }
function resultErr(e) { $('result').innerHTML = '<div class="card tc mt">' + errMsg(e) + '</div><button class="btn g mt" id="rHome">返回擂台</button>'; $('rHome').onclick = goHome; show('result'); }
function boxLine(p) { return p && p.box ? '<div class="card tc" style="border-color:#FDE68A"><div style="font-size:18px;font-weight:900">🎁 获得 1 个词卡盲盒！</div><button class="btn mt sm" id="rBox">去开盲盒</button></div>' : ''; }
function bindBox() { var b = $('rBox'); if (b) b.onclick = function () { goHome('cards'); }; }
function shareBtns() { return '<div class="row"><button class="btn sm" id="sShare">📤 发给好友</button><button class="btn c sm" id="sSave">💾 保存海报</button></div>'; }
function bindShare(url, poster, text) {
  var s = $('sShare'), v = $('sSave');
  if (s) s.onclick = function () {
    if (navigator.share) { navigator.share({ title: '单词擂台', text: text, url: url }).catch(function () {}); return; }
    var t = text + ' ' + url; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('链接已复制，发给好友吧'); }).catch(function () { prompt('复制链接发给好友', t); });
  };
  if (v) { if (poster) v.onclick = function () { savePng(poster); }; else v.classList.add('hide'); }
}
function savePng(data) { var a = document.createElement('a'); a.href = data; a.download = 'teamlingua-pk.png'; document.body.appendChild(a); a.click(); a.remove(); toast('海报已保存（手机可长按图片保存）'); }
function drawPoster(o) {
  var c = document.createElement('canvas'), w = 1080, h = 1440; c.width = w; c.height = h; var x = c.getContext('2d');
  var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#FDE68A'); g.addColorStop(0.5, '#F9A8D4'); g.addColorStop(1, '#A78BFA'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.18)'; for (var i = 0; i < 14; i++) { x.beginPath(); x.arc((i * 211) % w, (i * 337) % h, 30 + (i * 37) % 90, 0, 7); x.fill(); }
  var F = '-apple-system,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
  x.textAlign = 'center'; x.fillStyle = '#2B1B6B';
  x.font = '800 44px ' + F; x.fillText('TeamLingua · ' + o.head, w / 2, 130);
  x.font = '900 84px ' + F; x.fillText(o.line1, w / 2, 330);
  x.font = '900 300px ' + F; var bw = x.measureText(o.big).width; x.font = '900 100px ' + F; var uw = o.unit ? x.measureText(o.unit).width + 16 : 0;
  var sx = w / 2 - (bw + uw) / 2; x.textAlign = 'left'; x.font = '900 300px ' + F; x.fillStyle = '#fff'; x.fillText(o.big, sx + 6, 656); x.fillStyle = '#2B1B6B'; x.fillText(o.big, sx, 650);
  if (o.unit) { x.font = '900 100px ' + F; x.fillText(o.unit, sx + bw + 16, 650); }
  x.textAlign = 'center'; x.font = '900 84px ' + F; x.fillText(o.line2, w / 2, 790);
  var bx = 90, bwid = (w - 180 - 60) / 3;
  o.stats.forEach(function (s, k) { var px = bx + k * (bwid + 30); x.fillStyle = 'rgba(255,255,255,.7)'; rr(x, px, 870, bwid, 170, 32); x.fill(); x.fillStyle = '#2B1B6B'; x.font = '900 64px ' + F; x.fillText(s[0], px + bwid / 2, 960); x.font = '700 36px ' + F; x.fillText(s[1], px + bwid / 2, 1015); });
  x.fillStyle = 'rgba(43,27,107,.92)'; rr(x, 90, 1120, w - 180, 210, 40); x.fill();
  x.fillStyle = '#FDE68A'; x.font = '900 54px ' + F; x.fillText('单词擂台 · 免注册直接应战', w / 2, 1205);
  x.fillStyle = '#fff'; x.font = '600 30px ' + F; var u = String(o.url || '').replace(/^https?:\/\//, ''); x.fillText(u.length > 56 ? u.slice(0, 56) + '…' : u, w / 2, 1275);
  return c.toDataURL('image/png');
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function modal(inner, bind) {
  var m = document.createElement('div'); m.className = 'modal'; m.innerHTML = '<div class="card">' + inner + '</div>'; document.body.appendChild(m);
  var close = function () { m.remove(); }; bind(m, close); return close;
}
function goHome(tab) { if (G) endGame(true); if (history.replaceState) history.replaceState(null, '', location.pathname + (SRC !== 'direct' ? '?src=' + SRC : '')); show('home'); setTab(typeof tab === 'string' ? tab : 'pk'); }

/* ---------- boot ---------- */
window.addEventListener('pagehide', function () { Object.keys(chans).forEach(function (cid) { try { send(cid, 'bye', {}); } catch (e) {} }); });
try { window.__pkDebug = localStorage.getItem('pk_debug') === '1'; } catch (e) {}
function boot() {
  var c = client();
  var sess = c ? c.auth.getSession().catch(function () { return null; }) : Promise.resolve(null);
  sess.then(function () { return rpc('pk_me'); }).then(function (p) {
    me = p; renderMe();
    (ls('pk_hp_open') || []).filter(function (x) { return x.exp > Date.now(); }).slice(0, 3).forEach(function (x) { listenOwn(x.id); });
    var cid = (params.get('c') || '').replace(/[^a-f0-9]/g, '').slice(0, 20);
    if (cid) loadChallenge(cid); else setTab(curTab);
  }).catch(function (e) { $('tab-pk').innerHTML = '<div class="card tc">' + errMsg(e) + '</div>'; });
}
boot();
})();
/* ===== pk-app end ===== */
