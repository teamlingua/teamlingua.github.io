/* ===== pk-app begin ===== */
(function () {
'use strict';
var SUPABASE_URL = 'https://abcwiryhsqenehhrvojs.supabase.co';
var SUPABASE_KEY = 'sb_publishable_2AsdeQ-AiXXTCmBOIm8XMA_7X8THyv8';
var SITE = 'https://teamlingua.app/';
var W = window.PK_WORDS || [], SETS = window.PK_SETS || [], RAR = window.PK_RARITY || {};
var TIERS = [['青铜', 0, '🥉'], ['白银', 100, '🥈'], ['黄金', 250, '🏆'], ['铂金', 500, '💠'], ['钻石', 900, '💎'], ['王者', 1500, '👑']];
/* rank-badge begin: set A metal shield badges (static SVGs in pk/badges/) */
var RB_FILES = ['1_bronze', '2_silver', '3_gold', '4_plat', '5_diamond', '6_king'];
function rb(idx, cls) { idx = Math.max(0, Math.min(5, idx | 0)); return '<img class="rb' + (cls ? ' ' + cls : '') + '" src="badges/' + RB_FILES[idx] + '.svg?v=1" alt="' + TIERS[idx][0] + '" width="200" height="200" decoding="async">'; }
function rbTier(rating) { var t = tierOf(rating || 0); return rb(t.idx, 'in') + t.name; }
/* rank-badge end */
var ROMAN = ['Ⅲ', 'Ⅱ', 'Ⅰ'];
var $ = function (id) { return document.getElementById(id); };
var sb = null, me = null, chans = {}, inGame = false;
var params = new URLSearchParams(location.search);
var SRC = (params.get('src') || 'direct').replace(/[^\w.\-]/g, '').slice(0, 60) || 'direct';

/* ---------- utils ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
/* pk v3 begin: kiwi mascot + member badge helpers */
var QIQI_SRC = '/pets3d/pet-kiwi-adult.webp?v=53';
function qiqiImg() { return '<img class="qiqi" src="' + QIQI_SRC + '" alt="奇奇">'; }
/* Member badge: exact copy of the main site's window.tlMemberBadgeFor (tiers m=VIP gold, q=VIP+ rose-gold, y=SVIP purple) */
var TL_TOK = { m: 'VIP', q: 'VIP+', y: 'SVIP' };
var TL_MET = { m: ['url(#tlmbGold)', '#B8780A', '#8A5200'], q: ['url(#tlmbRose)', '#B0644E', '#9A523E'], y: ['url(#tlmbPurp)', '#5B21B6', '#4C1D95'] };
function tlEnsureDefs() {
  if (document.getElementById('tlmbDefs') || !document.body) return;
  var d = document.createElement('div'); d.id = 'tlmbDefs'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<svg width="0" height="0" style="position:absolute"><defs>' +
    '<linearGradient id="tlmbGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1A8"/><stop offset=".5" stop-color="#FFD34D"/><stop offset="1" stop-color="#E39A0C"/></linearGradient>' +
    '<linearGradient id="tlmbRose" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE6DD"/><stop offset=".5" stop-color="#F3B5A3"/><stop offset="1" stop-color="#C97A62"/></linearGradient>' +
    '<linearGradient id="tlmbPurp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3E8FF"/><stop offset=".35" stop-color="#C4A1FF"/><stop offset=".7" stop-color="#8B5CF6"/><stop offset="1" stop-color="#5B21B6"/></linearGradient>' +
    '</defs></svg>';
  document.body.appendChild(d);
}
function tlSpark(c) { return '<svg viewBox="0 0 24 24"><path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" fill="' + c + '"/></svg>'; }
function tierKey(m) { return m === 'y' || m === 'q' ? m : (m ? 'm' : ''); }
var PK_AUTHED = false; /* badges only for logged-in viewers, like the main site */
function mb(m) {
  if (!PK_AUTHED) return '';
  var t = tierKey(m); if (!TL_MET[t]) return '';
  tlEnsureDefs();
  var M = TL_MET[t];
  var body = '<svg class="body" viewBox="0 0 26 18" preserveAspectRatio="none"><path d="M2 1.5h22l-1.2 9.2c-.4 2.8-3.3 4.3-9.8 6.6C6.5 15 3.6 13.5 3.2 10.7z" fill="' + M[0] + '" stroke="' + M[1] + '" stroke-width="1.1" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M4 3h18" stroke="rgba(255,255,255,.8)" stroke-width="1" stroke-linecap="round"/></svg>';
  var spk = t === 'y' ? '<span class="spk" style="right:-5px;top:-4px;width:8px;height:8px">' + tlSpark('#fff') + '</span><span class="spk" style="left:-4px;bottom:-2px;width:5px;height:5px">' + tlSpark('#DFF4FF') + '</span>' : '';
  return '<span class="tl-member-badge tl-tier-' + t + '" data-tier="' + t + '" role="img" aria-label="' + TL_TOK[t] + '">' + body + '<span class="tx">' + TL_TOK[t] + '</span>' + spk + '</span>';
}
function nm(name, m) { return esc(name) + mb(m); }
function addNameBadge(side, m) { var v = $('gVs'); if (!v) return; var n = v.querySelectorAll('.nm')[side === 'L' ? 0 : 1]; if (n && !n.querySelector('.tl-member-badge')) n.insertAdjacentHTML('beforeend', mb(m)); }
function boardHtml(rows, unit, key, empty) {
  if (!rows || !rows.length) return '<div class="empty muted tc">' + empty + '</div>';
  return '<div class="list">' + rows.map(function (r, i) { return '<div class="it ' + (['g', 's', 'b'][i] || '') + (me && r.id === me.id ? ' me' : '') + '"><span class="no">' + (i + 1) + '</span><span class="nm2">' + nm(r.name, r.m) + '</span><span class="sc">' + r[key] + unit + '</span></div>'; }).join('') + '</div>';
}
/* pk v3 end */
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
function uuid() { return (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); })); }
function toast(t) { var el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2400); }
function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle(arr, r) { r = r || Math.random; for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
function tierOf(rating) {
  var k = 0; for (var i = 0; i < TIERS.length; i++) if (rating >= TIERS[i][1]) k = i;
  var lo = TIERS[k][1], hi = k < TIERS.length - 1 ? TIERS[k + 1][1] : lo + 900;
  var pct = Math.min(1, (rating - lo) / (hi - lo)), sub = Math.min(2, Math.floor(pct * 3));
  return { name: TIERS[k][0], icon: rb(k), idx: k, sub: k === 5 ? '' : ROMAN[sub], pct: pct, toNext: k === 5 ? 0 : hi - rating };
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
  if (['pk_get_challenge', 'pk_leaderboard', 'pk_boss_board', 'pk_tower_board', 'pk_member_flags'].indexOf(name) < 0) { args.p_gid = g.id; args.p_secret = g.s; }
  return c.rpc(name, args).then(function (r) { if (r.error) throw r.error; return r.data; });
}
function errMsg(e) { var m = (e && e.message) || ''; return { pk_boss_limit: '今天 3 次 Boss 战已用完，明天再来', pk_expired: '这张挑战卡已过期（24 小时）', pk_no_challenge: '挑战不存在', pk_no_box: '没有可开的盲盒', pk_rate_limit: '今天发起的挑战太多了，明天再来', pk_login: '登录后才能查看错词' }[m] || '网络开小差了，请重试'; }

/* ---------- home ---------- */
var curTab = /^#(boss|tower|cards)$/.test(location.hash) ? location.hash.slice(1) : 'pk'; /* pk-entry: /pk/#boss deep link */
function setTab(t) {
  curTab = t; Array.prototype.forEach.call($('tabs').children, function (s) { s.classList.toggle('a', s.getAttribute('data-t') === t); });
  ['pk', 'tower', 'boss', 'cards'].forEach(function (k) { $('tab-' + k).classList.toggle('hide', k !== t); });
  ({ pk: renderPk, tower: renderTower, boss: renderBoss, cards: renderCards })[t]();
}
$('tabs').addEventListener('click', function (e) { var t = e.target.getAttribute('data-t'); if (t) setTab(t); });
function regCard() { if (!me || !me.is_guest) return ''; return '<div class="card reg"><div style="flex:1">游客战绩只存在这台设备。注册后可保存战绩、查看错词、保留段位</div><a href="' + SITE + '?src=pk_reg">注册 / 登录</a></div>'; }
function renderMe() {
  if (!me) { $('mePill').textContent = '游客'; return; }
  var t = tierOf(me.rating); $('mePill').innerHTML = rb(t.idx, 'in') + esc(t.name + ' ' + t.sub + ' · ') + nm(me.nickname, me.m);
}
function renderPk() {
  var t = tierOf(me ? me.rating : 0), st = me ? me.streak : 0, days = '';
  for (var i = 1; i <= 7; i++) days += '<span class="' + (i <= Math.min(st, 7) ? 'on' : '') + '">' + i + '</span>';
  $('tab-pk').innerHTML =
    '<div class="card"><div class="rank"><div class="badge rbx">' + t.icon + '</div><div style="flex:1"><div class="muted">当前段位 · 段位分 ' + (me ? me.rating : 0) + '</div><div style="font-size:22px;font-weight:900">' + t.name + ' ' + t.sub + '</div><div class="bar" style="margin-top:6px"><i style="width:' + Math.round(t.pct * 100) + '%"></i></div><div class="muted" style="margin-top:4px">' + (t.idx === 5 ? '已是最高段位' : '再得 ' + t.toNext + ' 段位分升 ' + TIERS[t.idx + 1][0]) + (me ? ' · ' + me.wins + ' 胜 ' + me.losses + ' 负' : '') + '</div><div class="muted">题库：' + ['', '简单词', '简单 + 面试词', '简单 + 面试 + 进阶词'][myCap()] + (myCap() < 3 ? '（升到' + (myCap() === 1 ? '黄金解锁面试词' : '钻石解锁进阶词') + '）' : '') + (me && me.badges && me.badges.length ? ' · 🏅 徽章 ' + me.badges.length : '') + '</div></div></div>' +
    '<div class="tiers">' + TIERS.map(function (x, k) { return k === t.idx ? '<b>' + x[0] + '</b>' : '<span>' + x[0] + '</span>'; }).join('') + '</div></div>' +
    '<div class="card"><div class="fire"><div class="flame" style="' + (st ? '' : 'filter:grayscale(1);opacity:.5') + '">🔥</div><div style="flex:1"><div style="font-size:20px;font-weight:900">连胜火焰 ' + st + ' 天</div><div class="muted">' + (me && me.played_today ? '今天已点燃，明天继续' : (st ? '今天再打 1 局，火焰不灭' : '每天打 1 局点燃火焰，断一天清零')) + '</div><div class="days">' + days + '</div></div></div></div>' +
    '<div class="modes mb"><div class="mode m1" id="goHp">闪电对决<small>实时 PK · 打到对方归零</small><span class="e">🥊</span></div><div class="mode m2" id="goScore">发起挑战卡<small>20 题 · 24 小时等人应战</small><span class="e">📨</span></div><div class="mode m3" id="goBoss">奇奇 Boss 战<small>全站一起打 · 每天 3 次</small><span class="e">👾</span></div><div class="mode m4" id="goTower">无尽之塔<small>答错即止 · 最高 ' + (me ? me.best_tower : 0) + ' 层</small><span class="e">🗼</span></div></div>' +
    '<div class="card lb"><h3>🎯 段位相近的对手</h3><div id="rivals"><div class="empty">加载中…</div></div></div>' +
    /* pkinv-1216 begin */ '<div class="card invcard" id="invCard"><div class="invtx"><b>📨 邀请好友来擂台</b><div class="muted">好友注册并完成第一次练习，你们各得 +50 积分和 1 个词卡盲盒</div><div class="muted invnote">（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）</div></div><button class="btn sm" id="invBtn">邀请</button></div>' + /* pkinv-1216 end */
    '<div class="card lb"><h3>🏅 本周擂主榜</h3><div id="lbList"><div class="empty">加载中…</div></div></div>' + regCard();
  $('goHp').onclick = function () { startHpCreate(); };
  $('invBtn').onclick = invShare; /* pkinv-1216 */
  $('goScore').onclick = function () { startScoreCreate(); };
  $('goBoss').onclick = function () { setTab('boss'); };
  $('goTower').onclick = function () { setTab('tower'); };
  rpc('pk_find_rivals').then(function (rows) {
    if (!rows || !rows.length) { $('rivals').innerHTML = '<div class="empty">暂时没有段位相近的挑战，发起一个吧</div>'; return; }
    $('rivals').innerHTML = '<div class="list">' + rows.map(function (r) { var tt = tierOf(r.rating); return '<div class="it"><span class="no">' + (r.kind === 'hp' ? '🥊' : '📨') + '</span><span class="nm2">' + nm(r.name, r.m) + ' <span class="tag">' + rb(tt.idx, 'in') + tt.name + '</span>' + (r.diff && DIFF[r.diff] ? ' <span class="tag">' + DIFF[r.diff].name + '</span>' : '') + '</span><button class="btn sm" style="width:auto;padding:7px 14px;font-size:14px" data-c="' + esc(r.id) + '">应战</button></div>'; }).join('') + '</div>';
    Array.prototype.forEach.call($('rivals').querySelectorAll('[data-c]'), function (b) { b.onclick = function () { loadChallenge(b.getAttribute('data-c')); }; });
  }).catch(function () { $('rivals').innerHTML = '<div class="empty">加载失败</div>'; });
  rpc('pk_leaderboard').then(function (rows) {
    if (!rows || !rows.length) { $('lbList').innerHTML = '<div class="empty">本周还没有人上榜，打一局就能上榜</div>'; return; }
    $('lbList').innerHTML = '<div class="list">' + rows.map(function (r, i) { var tt = tierOf(r.rating); return '<div class="it ' + (['g', 's', 'b'][i] || '') + (me && r.id === me.id ? ' me' : '') + '"><span class="no">' + (i + 1) + '</span><span class="nm2">' + nm(r.name, r.m) + (i === 0 ? ' 👑' : '') + ' <span class="tag">' + rb(tt.idx, 'in') + tt.name + '</span></span><span class="sc">' + r.pts + '</span></div>'; }).join('') + '</div><div class="muted tc mt">按本周获得的段位分排名</div>';
  }).catch(function () { $('lbList').innerHTML = '<div class="empty">榜单加载失败</div>'; });
}
function renderTower() {
  var best = me ? me.best_tower : 0, fl = '';
  for (var i = Math.max(1, best - 3); i <= best + 4; i++) fl = '<div class="fl ' + (i <= best ? 'done' : 'lock') + '">' + (i === best ? '👑 ' : '') + '第 ' + i + ' 层' + (i === 11 ? ' <small>难度 ↑ 中级</small>' : i === 26 ? ' <small>难度 ↑ 高级</small>' : '') + (i === best ? ' · 你的纪录' : '') + '</div>' + fl;
  $('tab-tower').innerHTML = '<div class="tower tw" style="flex-direction:column">' + fl + '</div>' +
    '<div class="card tc mt"><div style="font-size:18px;font-weight:900">最高纪录：第 ' + best + ' 层</div><div class="muted">答错一题即结束 · 越往上越难、限时越短 · 第 10 层起可得盲盒</div></div>' +
    '<button class="btn p" id="goT">🧗 开始闯塔</button>' + '<div class="card mt"><h3>🏔️ 无尽之塔排行榜</h3><div id="towerBoard"><div class="muted tc">加载中…</div></div><div class="muted tc mt">按最高层数排名</div></div>' + '<div class="mt">' + regCard() + '</div>';
  $('goT').onclick = startTower;
  rpc('pk_tower_board').then(function (rows) { var el = $('towerBoard'); if (el) el.innerHTML = boardHtml(rows, ' 层', 'floor', '还没有人上榜，来创造第一个纪录'); }).catch(function (e) { var el = $('towerBoard'); if (el) el.innerHTML = '<div class="muted tc">' + errMsg(e) + '</div>'; });
}
var bossState = null;
function renderBoss() {
  $('tab-boss').innerHTML = '<div class="card empty">加载中…</div>';
  rpc('pk_boss_state').then(function (s) {
    bossState = s; var left = Math.max(0, s.hp - s.dealt), pct = Math.round(left / s.hp * 100), tix = '';
    for (var i = 0; i < 3; i++) tix += '<span class="' + (i < 3 - s.my_today ? '' : 'off') + '">🎟️</span>';
    $('tab-boss').innerHTML =
      '<div class="card tc"><div style="font-size:18px;font-weight:900">奇奇 · 词汇魔王</div><div class="boss"><div class="bossav">' + qiqiImg() + '</div></div>' +
      '<div class="bhp"><i style="width:' + pct + '%"></i><em>' + left.toLocaleString() + ' / ' + s.hp.toLocaleString() + ' HP</em></div>' +
      '<div class="muted" style="margin-top:6px">' + (s.fighters ? '本周 ' + s.fighters + ' 人参战，已打掉 ' + s.dealt.toLocaleString() + ' 血' : '本周还没有人出手，你来打第一刀') + (left === 0 ? ' · 奇奇已被击倒！' : '') + '</div><div class="muted">每周一重置 · 本周截止 ' + String(s.ends).slice(5).replace('-', '月') + '日</div></div>' +
      '<div class="card"><h3>⚔️ 本周伤害榜</h3><div id="bossBoard"><div class="muted tc">加载中…</div></div></div>' +
      '<div class="card"><div class="row" style="align-items:center"><div><div class="muted">我本周伤害</div><div style="font-size:24px;font-weight:900;color:#FDE68A">' + s.my_week + '</div></div><div style="text-align:right"><div class="muted">今日入场券</div><div class="tix" style="justify-content:flex-end">' + tix + '</div></div></div></div>' +
      '<button class="btn p" id="goB"' + (s.my_today >= 3 ? ' disabled' : '') + '>' + (s.my_today >= 3 ? '今天 3 次已用完' : '⚔️ 进场挑战（20 题）') + '</button><div class="mt">' + regCard() + '</div>';
    var b = $('goB'); if (b) b.onclick = startBoss;
    rpc('pk_boss_board').then(function (rows) { var el = $('bossBoard'); if (el) el.innerHTML = boardHtml(rows, ' 血', 'dmg', '本周还没有人对奇奇造成伤害'); }).catch(function (e) { var el = $('bossBoard'); if (el) el.innerHTML = '<div class="muted tc">' + errMsg(e) + '</div>'; });
  }).catch(function (e) { $('tab-boss').innerHTML = '<div class="card empty">' + errMsg(e) + '</div>'; });
}
var RN = { n: '普通', r: '稀有', l: '传说' };
function renderCards() {
  $('tab-cards').innerHTML = '<div class="card empty">加载中…</div>';
  Promise.all([rpc('pk_my_cards'), rpc('pk_me')]).then(function (res) {
    var mine = {}; (res[0] || []).forEach(function (c) { mine[c.w] = c; }); me = res[1]; renderMe();
    var h = '<div class="card tc"><div style="font-size:18px;font-weight:900">🎁 盲盒 × ' + me.boxes + '</div><div class="muted">赢下对战 / 挑战卡、爬到 10 层、单次 Boss 伤害 ≥100 可得盲盒</div>' +
      '<button class="btn mt" id="openBox"' + (me.boxes ? '' : ' disabled') + '>开盲盒</button>' + perkLine() + '</div><div id="boxStage"></div>';
    /* card-sets begin: collapsible sets; first set or the most recently drawn set starts open */
    var openSi = ls('pk_last_set'); if (typeof openSi !== 'number' || !SETS[openSi]) openSi = 0;
    SETS.forEach(function (s, si) {
      var got = s.ids.filter(function (id) { return mine[id]; }).length, full = got === s.ids.length, op = si === openSi;
      h += '<div class="card cset' + (op ? ' open' : '') + '" data-si="' + si + '"><button type="button" class="csh" aria-expanded="' + op + '"><span class="nm">📚 ' + esc(s.name) + '</span><span class="ct">' + got + ' / ' + s.ids.length + '</span><span class="chev" aria-hidden="true">›</span></button>' +
        '<div class="bar"><i style="width:' + Math.round(got / s.ids.length * 100) + '%"></i></div><div class="csb"><div class="csi"><div class="album">' +
        s.ids.map(function (id) { var w = W[id - 1]; return mine[id] ? '<div class="mini ' + RAR[id] + '" data-w="' + id + '" role="button" tabindex="0" title="' + esc(w[1]) + '">' + esc(w[0]) + (mine[id].n > 1 ? '<br>×' + mine[id].n : '') + '</div>' : '<div class="mini u">?</div>'; }).join('') +
        '</div><div class="unlock">🏅 ' + ((me.badges || []).indexOf(si + 1) >= 0 ? '已获得「' + esc(s.name) + '」纪念徽章' : '集齐整套可获得纪念徽章') + '</div></div></div></div>';
    });
    /* card-sets end */
    h += '<div class="card"><h3>📕 我的错词</h3><div id="wrongBox">' + (me.is_guest ? '<div class="reg"><div style="flex:1;font-size:13px">注册登录后可查看对战中答错的词</div><a href="' + SITE + '?src=pk_reg">注册 / 登录</a></div>' : '<div class="empty">加载中…</div>') + '</div></div>';
    $('tab-cards').innerHTML = h;
    $('openBox').onclick = openBox;
    /* card-modal begin: tap a collected card to see it enlarged */
    $('tab-cards').onclick = function (e) {
      var hd = e.target.closest && e.target.closest('.csh');
      if (hd) { var cs = hd.parentNode, on = !cs.classList.contains('open'); cs.classList.toggle('open', on); hd.setAttribute('aria-expanded', on); return; }
      var el = e.target.closest && e.target.closest('.mini[data-w]'); if (el) showCard(+el.getAttribute('data-w'));
    };
    $('tab-cards').onkeydown = function (e) { if (e.key === 'Enter') { var el = e.target.closest && e.target.closest('.mini[data-w]'); if (el) showCard(+el.getAttribute('data-w')); } };
    /* card-modal end */
    if (!me.is_guest) rpc('pk_my_wrong').then(function (ids) { $('wrongBox').innerHTML = ids && ids.length ? '<div class="wrongs">' + ids.map(function (id) { var w = W[id - 1]; return w ? '<span><b>' + esc(w[0]) + '</b> ' + esc(w[1]) + '</span>' : ''; }).join('') + '</div>' : '<div class="empty">还没有错词，继续保持</div>'; }).catch(function () { $('wrongBox').innerHTML = '<div class="empty">加载失败</div>'; });
  }).catch(function (e) { $('tab-cards').innerHTML = '<div class="card empty">' + errMsg(e) + '</div>'; });
}
/* card-modal begin */
function showCard(id) {
  var w = W[id - 1]; if (!w) return;
  var rar = RAR[id] || 'n', ex = w[3] || ('I learned the word "' + w[0] + '" today.'), exz = w[3] ? (w[4] || '') : ('我今天学了「' + w[1] + '」这个词。');
  modal('<div class="cmodal"><div class="wcard big ' + (rar === 'l' ? '' : rar) + '"><span class="lv">★ ' + RN[rar] + '</span><div class="en">' + esc(w[0]) + '</div><div class="zh">' + esc(w[1]) + '</div></div>' +
    '<button class="btn g sm mt" id="cSpk" style="width:auto;padding:8px 18px">🔊 听发音</button>' +
    '<div class="cex"><div class="e">' + esc(ex) + '</div>' + (exz ? '<div class="z">' + esc(exz) + '</div>' : '') + '</div>' +
    '<button class="btn p mt" id="cOk">收起</button></div>', function (box, close) {
      box.querySelector('#cOk').onclick = close; box.querySelector('#cSpk').onclick = function () { speak(w[0]); };
    });
  speak(w[0]);
}
/* card-modal end */
/* member-perk begin */
function perkLine() { return me && me.m ? '<div class="perk on">👑 会员加成已生效</div>' : '<div class="perk"><span>👑 会员抽到稀有卡、传说卡的概率更高</span><a href="/?src=pk_cards#subscribe">开通会员</a></div>'; }
/* member-perk end */
function openBox() {
  var b = $('openBox'); b.disabled = true;
  rpc('pk_open_box').then(function (r) {
    var w = W[r.word_id - 1] || ['?', '?'];
    SETS.forEach(function (s, si) { if (s.ids.indexOf(r.word_id) >= 0) ls('pk_last_set', si); }); /* card-sets: remember last drawn set */
    $('boxStage').innerHTML = '<div class="box"><div class="ray"></div><div class="wcard flip ' + (r.rarity === 'l' ? '' : r.rarity) + '"><span class="lv">★ ' + RN[r.rarity] + '</span><div class="en">' + esc(w[0]) + '</div><div class="zh">' + esc(w[1]) + '</div><div class="ex">' + (r.dup ? '重复卡 · 已收入图鉴' : '新卡！已收入图鉴') + '</div></div></div>' + perkLine();
    r.rarity === 'l' ? SND.win() : SND.hit(); speak(w[0]);
    var sdT = seedDropText(r.seed_drop); if (sdT) setTimeout(function () { toast('🎁 盲盒掉落：' + sdT); }, 900); /* farm r7 */
    if (r.badge) { SND.win(); toast('🏅 集齐「' + (SETS[r.badge - 1] ? SETS[r.badge - 1].name : '') + '」，获得纪念徽章！'); }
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
  return { qid: qid, type: type, word: w, opts: opts, ans: opts.indexOf(qid), tier: w[2] };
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
  $('game').innerHTML = top + (cfg.top || '') + '<div style="position:relative" id="gStage"><div class="timer" id="gTimer"><b id="gT">10</b></div><div class="q" id="gQ"></div><div class="opts" id="gOpts"></div><div id="gFx"></div></div>';
  /* items-v2 begin: in-match items only (no inventory, no points) */
  G.items = cfg.items ? itemsFor(cfg) : []; G.slots = []; G.shield = false; G.oppShield = false; G.lowGiven = false; G.grants = 0;
  G.chestAt = G.items.length ? 2 + Math.floor(Math.random() * 6) : -1;
  if (window.__pkDebug && typeof window.__pkChestAt === 'number') G.chestAt = window.__pkChestAt;
  if (G.items.length) {
    $('gStage').insertAdjacentHTML('beforebegin', '<div class="islots" id="gSlots"></div>');
    $('gSlots').addEventListener('click', function (e) { var b = e.target.closest('.islot.f'); if (b) useSlot(+b.getAttribute('data-s')); });
    renderSlots();
  }
  /* items-v2 end */
  show('game');
  if (me && me.m) addNameBadge('L', me.m);
  if (opp.m) addNameBadge('R', opp.m);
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
  G.q = q; G.limit = cfg.limit ? cfg.limit(G.i) : 10000; /* pk v4: 10s per question (was 6s); speed bonus scales with G.limit */ G.answered = false; G.lastTick = -1;
  $('gCnt').textContent = cfg.counter ? cfg.counter(G) : '第 ' + (G.i + 1) + ' 题';
  var tt = '<span class="tag t' + q.tier + '">' + TN[q.tier] + '</span> ';
  $('gQ').innerHTML = q.type === 'listen' ? '<div class="k">' + tt + '听发音，选出正确单词</div><button class="listen" id="gSpk">🔊</button>' : '<div class="k">' + tt + '看中文选英文</div><div class="w">' + esc(q.word[1]) + '</div>';
  $('gOpts').innerHTML = q.opts.map(function (id, k) { return '<button class="opt" data-k="' + k + '">' + esc(W[id - 1][0]) + '</button>'; }).join('');
  if (q.type === 'listen') { speak(q.word[0]); $('gSpk').onclick = function () { speak(q.word[0]); }; }
  $('gOpts').onclick = function (e) { var b = e.target.closest('.opt'); if (b) answer(+b.getAttribute('data-k')); };
  if (window.__pkDebug) { window.__pkCur = { ans: q.ans, i: G.i, tier: q.tier }; (window.__pkTiers = window.__pkTiers || []).push(q.tier); }
  var exb = $('gEx'); if (exb) exb.remove();
  /* items-v2: 宝箱题 */
  var isChest = G.i === G.chestAt; $('gQ').classList.toggle('chest', isChest);
  if (isChest) $('gQ').insertAdjacentHTML('afterbegin', '<div class="chestk">🎁 宝箱题 · 答对得 1 个道具</div>');
  if (window.__pkDebug && window.__pkCur) window.__pkCur.chest = isChest;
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
  /* pkfix2-1216 begin: 对手出手按题目进度走：每题最多出手 1 次，出手前至少等 2 秒（按对方每题用时，最少 2 秒），冻结时暂停计时 */
  if (opp.kind === 'ghost' && opp.run) {
    var fz = now < G.frozenTill;
    if (G.gLast == null) { G.gLast = now; G.gAcc = 0; G.gQ = -1; G.gDelay = 0; }
    if (G.ghostDelay > G.gDelay) { G.gAcc -= (G.ghostDelay - G.gDelay); G.gDelay = G.ghostDelay; } /* 被冻结：推迟出手 */
    if (!fz) G.gAcc += now - G.gLast;
    G.gLast = now;
    if (G.ghostIdx < opp.run.length && G.i >= 0 && G.gQ !== G.i) {
      var gap = G.ghostIdx === 0 ? opp.run[0].t : opp.run[G.ghostIdx].t - opp.run[G.ghostIdx - 1].t;
      if (G.gAcc >= Math.max(2000, gap || 0)) { G.gQ = G.i; G.gAcc = 0; onOpp(opp.run[G.ghostIdx]); G.ghostIdx++; if (!G) return; }
    }
  }
  /* pkfix2-1216 end */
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
    var dmg = Math.round((6 + 6 * speed) * (crit ? 1.5 : 1) * mult); if (cfg.dmgCap) dmg = Math.min(dmg, cfg.dmgCap * mult);
    if (G.oppShield && cfg.mode === 'hp') { G.oppShield = false; ev.sh = 1; dmg = 0; fx('🛡️ 被对手护盾挡住', '40%', '-6px'); } /* items-v2 */
    G.dbl = false; ev.pts = pts; ev.d = dmg; ev.crit = crit; ev.s = G.score;
    G.dealt += dmg;
    crit ? SND.crit() : SND.hit();
    fx((crit ? '暴击 ' : '') + '-' + dmg + (mult > 1 ? ' ×2' : ''), '58%', '-6px', crit);
    if (G.combo >= 2) { var c = document.createElement('div'); c.className = 'combo'; c.style.top = '40px'; c.innerHTML = '<div class="n">x' + G.combo + '</div><div class="t">COMBO!</div>'; $('gFx').appendChild(c); setTimeout(function () { c.remove(); }, 900); }
    if (cfg.onHit) cfg.onHit(G, ev);
    /* items-v2: 宝箱题 + 连对充能 */
    if (G && !G.ended && G.items && G.items.length) {
      if (G.i === G.chestAt) grant(randItem(), '🎁 宝箱题');
      seedDropChestQ(); /* farm r7: 宝箱题有几率掉家园种子 */
      if (G.combo % 3 === 0) grant(randItem(), '⚡ 连对充能');
    }
  } else {
    G.combo = 0; G.dbl = false; G.wrong.push(q.qid); ev.s = G.score; SND.bad(); $('gStage').classList.remove('shake'); void $('gStage').offsetWidth; $('gStage').classList.add('shake');
    if (cfg.onMiss) cfg.onMiss(G, ev);
  }
  G.run.push(ev);
  if (G.items && G.items.length) renderSlots(); /* items-v2 */
  if (cfg.adapt) cfg.adapt(ok);
  var hasEx = !ok && q.word[3];
  if (hasEx) { var eb = document.createElement('div'); eb.className = 'exbox'; eb.id = 'gEx'; eb.innerHTML = '<b>' + esc(q.word[0]) + '</b> ' + esc(q.word[1]) + '<div>' + esc(q.word[3]) + '</div><div class="zh">' + esc(q.word[4]) + '</div>'; $('gStage').appendChild(eb); /* pkbug3-1216 begin: 例句自动滚入视野 */ try { var er = eb.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight; if (er.bottom > vh - 8) window.scrollTo({ top: window.scrollY + er.bottom - vh + 32, behavior: 'smooth' }); } catch (e) {} /* pkbug3-1216 end */ }
  if (cfg.after) cfg.after(G, ev);
  if (!G || G.ended) return;
  var tm = setTimeout(nextQ, ok ? 450 : (hasEx ? 2000 : 900)); G.timers.push(tm);
}
function onOpp(e) { if (G && G.cfg.onOpp) G.cfg.onOpp(G, e); }
function finish(reason) { if (!G || G.ended) return; G.reason = reason; var g = G; setTimeout(function () { if (G === g) endGame(false); }, 600); G.answered = true; }
/* items-v2 begin */
var IT = { shield: { i: '🛡️', n: '护盾', d: '挡下下一次伤害' }, dbl: { i: '⚔️', n: '双倍伤害', d: '下一题答对伤害 ×2' }, freeze: { i: '❄️', n: '冻结', d: '对手暂停 3 秒' }, cut: { i: '✂️', n: '去掉两个错误选项', d: '本题去掉 2 个错误选项' } };
/* 对战：四种道具 + 逆风补给；挑战卡：双倍/冻结/去错项（没有血量，不用护盾）；Boss：双倍/去错项；爬塔：护盾（抵消一次答错）/去错项 */
function itemsFor(cfg) { return cfg.mode === 'hp' ? ['shield', 'dbl', 'freeze', 'cut'] : cfg.mode === 'score' ? ['dbl', 'freeze', 'cut'] : cfg.mode === 'boss' ? ['dbl', 'cut'] : cfg.mode === 'tower' ? ['shield', 'cut'] : []; }
var MAX_SLOTS = 2, MAX_GRANTS = 6;
function renderSlots(pop) {
  var el = $('gSlots'); if (!el || !G) return;
  var h = '<div class="ichg" title="连对 3 题充能">' + [0, 1, 2].map(function (k) { return '<i class="' + (k < G.combo % 3 ? 'on' : '') + '"></i>'; }).join('') + '<span>充能</span></div>';
  for (var k = 0; k < MAX_SLOTS; k++) {
    var it = G.slots[k];
    h += it ? '<button type="button" class="islot f' + (pop === k ? ' pop' : '') + '" data-s="' + k + '"><b>' + IT[it].i + '</b><span>' + IT[it].n + '</span></button>' : '<div class="islot e"><b>＋</b><span>空道具槽</span></div>';
  }
  var st = (G.shield ? '<em>🛡️ 护盾生效</em>' : '') + (G.dbl ? '<em>⚔️ 下题 ×2</em>' : '');
  el.innerHTML = h + (st ? '<div class="ist">' + st + '</div>' : '');
}
function randItem() { return G.items[Math.floor(Math.random() * G.items.length)]; }
/* farm r7: 擂台宝箱题答对后，服务器按几率掉普通/高级/稀有种子（仅登录账号） */
function seedDropText(d) { if (!d) return ''; var t = []; if (d.ordinary) t.push('🌰 普通种子 +' + d.ordinary); if (d.advanced) t.push('🌟 高级种子 +' + d.advanced); if (d.rare) t.push('✨ 稀有种子 +' + d.rare); return t.length ? t.join(' · ') + (d.stored === false ? '（种子袋满，已放进家园宝箱）' : '') : ''; }
function seedDropChestQ() { try { var c = client(); if (!c) return; c.rpc('farm_arena_chestq_seed', {}).then(function (r) { var t = r && !r.error && r.data && r.data.ok ? seedDropText(r.data.seed_drop) : ''; if (t) toast('🎁 宝箱题：' + t); }, function () {}); } catch (_) {} }
function grant(it, why) {
  if (!G || !G.items.length || G.items.indexOf(it) < 0) return false;
  if (G.slots.length >= MAX_SLOTS) { toast('道具槽已满，先用掉一个'); return false; }
  if (why !== '调试') { if (G.grants >= MAX_GRANTS) return false; G.grants++; }
  G.slots.push(it); renderSlots(G.slots.length - 1); SND.win && SND.win();
  toast((why ? why + '：' : '') + '获得 ' + IT[it].i + ' ' + IT[it].n);
  return true;
}
function sendItem(it) { var o = G && G.cfg.opp; if (o && o.kind === 'live' && o.send) o.send('item', { it: it }); }
function useSlot(k) {
  if (!G || G.ended) return; var it = G.slots[k]; if (!it) return;
  var o = G.cfg.opp || {};
  if (it === 'shield') { if (G.shield) { toast('护盾已在生效中'); return; } G.shield = true; toast('🛡️ 护盾已生效：挡下下一次伤害'); }
  else if (it === 'dbl') { if (G.dbl) { toast('双倍已在生效中'); return; } G.dbl = true; toast('⚔️ 下一题答对伤害 ×2'); }
  else if (it === 'freeze') {
    if (o.kind === 'ghost') G.ghostDelay += 3000;
    if (o.kind === 'live' && o.send) o.send('freeze', {});
    var oe = $('gOpp'); if (oe) { oe.classList.add('oppfrz'); setTimeout(function () { oe.classList.remove('oppfrz'); }, 3000); }
    toast('❄️ 对手被冻结 3 秒');
  } else if (it === 'cut') {
    if (G.answered) { toast('等下一题出现再用'); return; }
    var wrongs = []; Array.prototype.forEach.call($('gOpts').children, function (b, j) { if (j !== G.q.ans && !b.classList.contains('gone')) wrongs.push(b); });
    shuffle(wrongs).slice(0, 2).forEach(function (b) { b.classList.add('gone'); b.disabled = true; });
    toast('✂️ 去掉了两个错误选项');
  }
  G.slots.splice(k, 1); renderSlots(); sendItem(it);
}
function oppUsed(it) {
  if (!G || !IT[it]) return;
  if (it === 'shield') G.oppShield = true;
  var oe = $('gOpp'); if (oe) { var b = document.createElement('div'); b.className = 'oitem'; b.textContent = IT[it].i; oe.appendChild(b); setTimeout(function () { b.remove(); }, 1600); }
  toast('对手使用了 ' + IT[it].i + ' ' + IT[it].n);
}
if ((function () { try { return localStorage.getItem('pk_debug') === '1'; } catch (e) { return false; } })()) {
  window.__pkGive = function (it) { return grant(it, '调试'); };
  window.__pkUse = function (k) { useSlot(k || 0); };
  window.__pkState = function () { return G ? { mode: G.cfg.mode, items: G.items, slots: G.slots.slice(), shield: G.shield, dbl: G.dbl, oppShield: G.oppShield, chestAt: G.chestAt, i: G.i, taken: G.taken, dealt: G.dealt, grants: G.grants, lowGiven: G.lowGiven, ghostDelay: G.ghostDelay, frozenMs: Math.round(G.frozenTill - performance.now()), gone: document.querySelectorAll('#gOpts .opt.gone').length, lastEv: G.run[G.run.length - 1] || null, ended: !!G.ended } : null; };
}
/* items-v2 end */
function setHp(side, hp, label) { var el = $(side === 'L' ? 'gHpL' : 'gHpR'); if (!el) return; el.querySelector('i').style.width = Math.max(0, hp) + '%'; el.querySelector('em').textContent = label; }
function frozeMe() { if (!G) return; G.frozenTill = performance.now() + 3000; var f = document.createElement('div'); f.className = 'frozen'; f.textContent = '❄️'; $('gStage').appendChild(f); setTimeout(function () { f.remove(); }, 3000); toast('你被对手冻结 3 秒！'); }

/* ---------- adaptive difficulty (v2) ---------- */
var TN = window.PK_TIER_NAMES || ['', '简单', '面试', '进阶'];
var DIFF = { easy: { name: '简单', spec: [[1, 20]] }, normal: { name: '普通', spec: [[1, 12], [2, 8]] }, hard: { name: '困难', spec: [[2, 10], [3, 10]] } };
/* 段位决定题库上限：青铜/白银 只出简单；黄金/铂金 加入面试；钻石/王者 加入进阶 */
function capOf(rating) { var k = tierOf(rating || 0).idx; return k <= 1 ? 1 : k <= 3 ? 2 : 3; }
function myCap() { return capOf(me ? me.rating : 0); }
/* 从简单开始；连对 3 题升一档（不超过段位上限），答错降一档 */
function adaptive(cap, forceType) {
  var st = { tier: 1, run: 0, used: {}, tiers: [] };
  st.gen = function (i) {
    var pool = wordsByLevel(st.tier).filter(function (id) { return !st.used[id]; });
    if (!pool.length) { st.used = {}; pool = wordsByLevel(st.tier); }
    var id = pool[Math.floor(Math.random() * pool.length)]; st.used[id] = 1; st.tiers.push(st.tier);
    return buildQ(id, i, forceType || (Math.random() < 0.3 ? 'listen' : 'zh2en'));
  };
  st.adapt = function (ok) {
    var old = st.tier;
    if (ok) { st.run++; if (st.run >= 3 && st.tier < cap) { st.tier++; st.run = 0; } }
    else { st.run = 0; if (st.tier > 1) st.tier--; }
    if (st.tier !== old) toast(st.tier > old ? '⬆ 升级到「' + TN[st.tier] + '」词' : '⬇ 回到「' + TN[st.tier] + '」词');
  };
  return st;
}
function randQids(n) { return shuffle(wordsByLevel(1)).slice(0, n); }

/* ---------- HP battle ---------- */
/* 公平对战：双方各按自己的水平出题（自适应），伤害只看对错和速度 */
/* hp200 begin: 闪电对决双方血量 150（原 100） */
var HP_MAX = 150;
function hpPct(left) { return Math.max(0, left) / HP_MAX * 100; }
/* hp200 end */
function hpCfg(opp, extra) {
  var ad = adaptive(myCap());
  var cfg = {
    mode: 'hp', gen: ad.gen, adapt: ad.adapt, ad: ad, maxQ: 80, items: true, opp: opp, tag: '闪电对决',
    top: hpBarsHtml(me ? me.nickname : '我', tierOf(me ? me.rating : 0).name, opp.name, opp.sub || '', opp.kind === 'dummy' ? qiqiImg() : '🐶', '150 / 150', '150 / 150'),
    onHit: function (g, ev) {
      setHp('R', hpPct(HP_MAX - g.dealt), Math.max(0, HP_MAX - g.dealt) + ' / ' + HP_MAX); /* hp200 */
      if (opp.kind === 'live' && opp.send) opp.send('hit', { d: ev.d, crit: ev.crit, dealt: g.dealt, tier: g.q.tier, sh: ev.sh || 0 });
      if (g.dealt >= HP_MAX) { g.won = true; /* hp200 */ g.killMs = ev.t; if (opp.kind === 'live' && opp.send) opp.send('end', { dealt: g.dealt }); finish('ko'); }
    },
    onOpp: function (g, e) {
      if (g.ended || g.answered && g.reason) return;
      if (e.tier) { var sub = document.querySelector('#gOpp .muted'); if (sub) sub.textContent = '对手题目：' + TN[e.tier]; }
      /* items-v2: 护盾挡伤害（实时对战以对方确认 sh 为准，避免两边血量不一致） */
      /* pkfix2-1216 begin: 逆风补给在这一击生效之前判定：若这一击会让血量低于 30%（或致命），先给护盾并挡下这一击 */
      if (!g.lowGiven && !g.shield && opp.kind !== 'dummy' && g.items && g.items.indexOf('shield') >= 0 && HP_MAX - g.taken > 0 && HP_MAX - (g.taken + e.d) < HP_MAX * 0.3 && !(opp.kind === 'live' && e.sh)) {
        g.lowGiven = true; g.shield = true; renderSlots(); toast('🛡️ 逆风补给：护盾已自动生效，挡下这一击'); sendItem('shield');
      }
      /* pkfix2-1216 end */
      if (e.sh || (g.shield && opp.kind !== 'live')) { if (g.shield) { g.shield = false; renderSlots(); } fx('🛡️ 护盾挡住', '6%', '-60px'); return; }
      g.taken += e.d; setHp('L', hpPct(HP_MAX - g.taken), Math.max(0, HP_MAX - g.taken) + ' / ' + HP_MAX); /* hp200 */
      var v = $('gVs'); v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake');
      fx((e.crit ? '暴击 ' : '') + '-' + e.d, '6%', '6px', e.crit); SND.bad();
      if (g.taken >= HP_MAX && !g.won) /* hp200 */ { g.won = false; finish('ko'); }
    },
    onEnd: extra.onEnd
  };
  if (opp.kind === 'live') cfg.freeze = function () { opp.send('freeze', {}); };
  return cfg;
}
function startHpCreate() {
  modal('<h3>🥊 发起闪电对决</h3><div class="muted" style="margin:6px 0 12px">先和「奇奇木桩」打一局，留下你的战绩。<br>好友打开链接时：你在线就实时对战，不在线时好友也能直接挑战你。<br>双方各按自己的水平出题，只比对错和速度。</div><button class="btn p" id="mGo">开始挑战</button><button class="btn g mt" id="mX">取消</button>', function (box, close) {
    box.querySelector('#mX').onclick = close;
    box.querySelector('#mGo').onclick = function () { close(); startGame(hpCfg({ kind: 'dummy', name: '奇奇木桩', sub: '不还手' }, { onEnd: function (g) { onHpCreated(g); } })); };
  });
}
function onHpCreated(g) {
  var run = g.run.filter(function (e) { return e.ok; }).map(function (e) { return { t: e.t, d: e.d, crit: e.crit ? 1 : 0 }; });
  var kill = g.won ? g.killMs : null;
  resultLoading();
  rpc('pk_create_challenge_v2', { p_kind: 'hp', p_qids: randQids(30), p_score: g.score, p_run: run, p_diff: null, p_kill_ms: kill, p_src: SRC }).then(function (cid) {
    var open = (ls('pk_hp_open') || []).filter(function (x) { return x.exp > Date.now(); }); open.unshift({ id: cid, exp: Date.now() + 864e5 }); ls('pk_hp_open', open.slice(0, 5));
    listenOwn(cid);
    return rpc('pk_submit_v2', { p_mode: 'practice', p_score: g.score, p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }).then(function (p) { me = p; renderMe(); showHpWait(cid, g, kill); });
  }).catch(function (e) { resultErr(e); });
}
function showHpWait(cid, g, kill) {
  var url = link(cid), poster = drawPoster({ head: '闪电对决', big: kill ? (kill / 1000).toFixed(1) : String(g.dealt), unit: kill ? '秒' : '伤害', line1: kill ? '我击倒了奇奇木桩' : '我对奇奇木桩打出', line2: '来和我对打吗？', stats: [[g.correct + '/' + g.total, '答对'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: url });
  $('result').innerHTML = '<div class="top"><div class="logo">🥊 对战<b>已发起</b></div><span class="pill">24 小时有效</span></div><img class="poster-img" src="' + poster + '" alt="战绩海报">' +
    '<div class="card tc"><div id="waitTxt"><span class="wait">⏳</span> 等待对手应战… 保持此页打开就能实时对战</div><div class="linkbox">' + esc(url) + '</div></div>' + shareBtns() + wrongBlock(g) + '<button class="btn g mt" id="rHome">返回擂台</button>';
  bindShare(url, poster, '我发起了单词闪电对决，来和我对打！'); bindWrong(g); $('rHome').onclick = goHome; show('result');
}

/* ---------- live channel ---------- */
function chan(cid) {
  var c = client(); if (!c || !me) return null;
  if (chans[cid]) return chans[cid];
  var ch = c.channel('pk-live-' + cid, { config: { broadcast: { self: false }, presence: { key: me.id } } });
  chans[cid] = { ch: ch, handlers: {}, ready: null };
  ['invite', 'accept', 'decline', 'hit', 'freeze', 'item', 'end', 'bye'].forEach(function (ev) { ch.on('broadcast', { event: ev }, function (m) { var h = chans[cid].handlers[ev]; if (h) h(m.payload || {}); }); });
  ch.on('presence', { event: 'sync' }, function () { var h = chans[cid].handlers.sync; if (h) h(ch.presenceState()); });
  chans[cid].ready = new Promise(function (res) { ch.subscribe(function (st) { if (st === 'SUBSCRIBED') res(true); else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') res(false); }); });
  return chans[cid];
}
function send(cid, ev, payload) { var c = chans[cid]; if (c) c.ch.send({ type: 'broadcast', event: ev, payload: payload }); }
function listenOwn(cid) {
  var c = chan(cid); if (!c) return;
  c.ready.then(function (ok) { if (ok) c.ch.track({ role: 'creator', name: me.nickname, rating: me.rating }); });
  c.handlers.invite = function (p) {
    if (inGame) { send(cid, 'decline', { to: p.from, busy: true }); return; }
    SND.win();
    var t = tierOf(p.rating || 0);
    modal('<h3>⚔️ ' + esc(p.name) + '（' + rb(t.idx, 'in') + t.name + '）来应战了！</h3><div class="muted" style="margin:6px 0 12px">现在开始实时闪电对决？双方各按自己的水平出题。</div><button class="btn p" id="mOk">开始实时对战</button><button class="btn g mt" id="mNo">稍后</button>', function (box, close) {
      box.querySelector('#mNo').onclick = function () { send(cid, 'decline', { to: p.from }); close(); };
      box.querySelector('#mOk').onclick = function () { close(); send(cid, 'accept', { to: p.from, delay: 3000 }); liveStart(cid, { id: p.from, name: p.name }, true); };
    });
  };
}
function liveStart(cid, oppInfo, isCreator) {
  countdown(function () {
    var c = chans[cid], opp = { kind: 'live', name: oppInfo.name, m: oppInfo.m, sub: '在线', send: function (ev, pl) { send(cid, ev, pl); } };
    var cfg = hpCfg(opp, { onEnd: function (g) { liveDone(cid, g, oppInfo, isCreator); } });
    c.handlers.hit = function (p) { onOpp(p); };
    c.handlers.freeze = function () { frozeMe(); };
    c.handlers.item = function (p) { oppUsed(p.it); }; /* items-v2 */
    c.handlers.end = function () { if (G && !G.won) { G.won = false; finish('ko'); } };
    c.handlers.bye = function () { if (G && !G.ended) { toast('对手已离开'); G.won = G.dealt >= G.taken; finish('left'); } };
    startGame(cfg);
    if (oppInfo.m === undefined && oppInfo.id) rpc('pk_member_flags', { p_ids: [oppInfo.id] }).then(function (f) { if (f && f[oppInfo.id]) addNameBadge('R', f[oppInfo.id]); }).catch(function () {});
  });
}
function liveDone(cid, g, oppInfo, isCreator) {
  resultLoading();
  rpc('pk_submit_v2', { p_mode: 'hp_live', p_challenge: cid, p_won: !!g.won, p_correct: g.correct, p_total: g.total, p_score: g.score, p_damage: Math.min(400, g.dealt), p_ms: g.killMs || null, p_wrong: g.wrong, p_src: SRC, p_opp: oppInfo.id || null })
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
  if (ch.kind === 'hp') return '<div class="list">' + rows.slice(0, 20).map(function (r) { return '<div class="it' + (r.id === mineId ? ' me' : '') + '"><span class="no">' + (r.is_creator ? '👑' : (r.won ? '胜' : '负')) + '</span><span class="nm2">' + nm(r.name, r.m) + (r.is_creator ? '（发起人）' : '') + (r.id === mineId ? '（我）' : '') + '</span><span class="sc">' + (r.is_creator ? '' : (r.won ? '击败擂主' : '被击败')) + '</span></div>'; }).join('') + '</div>';
  return '<div class="list">' + rows.slice(0, 20).map(function (r, i) { return '<div class="it ' + (['g', 's', 'b'][i] || '') + (r.id === mineId ? ' me' : '') + '"><span class="no">' + (i + 1) + '</span><span class="nm2">' + nm(r.name, r.m) + (i === 0 ? ' 👑' : '') + (r.id === mineId ? '（我）' : '') + '</span><span class="sc">' + r.score + '</span></div>'; }).join('') + '</div>';
}
function leftTime(exp) { var s = Math.max(0, (new Date(exp).getTime() - Date.now()) / 1000 | 0); var h = s / 3600 | 0, m = (s % 3600) / 60 | 0, ss = s % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss; }
function diffTag(d) { return d && DIFF[d] ? '<span class="tag">难度：' + DIFF[d].name + '</span>' : ''; }
function renderLand(ch) {
  var mine = me && ch.creator === me.id, champ = (ch.ranking || [])[0], ct = tierOf(ch.creator_rating || 0);
  var head = '<div class="top"><div class="logo">' + (ch.kind === 'hp' ? '🥊 闪电<b>对决</b>' : '📨 挑战<b>卡</b>') + '</div><span class="pill" id="lLeft">' + (ch.expired ? '已结束' : '⏳ 剩 ' + leftTime(ch.expires_at)) + '</span></div>';
  var top = ch.kind === 'score'
    ? '<div class="card champ"><div class="crown">👑</div><div class="muted">当前擂主</div><div style="font-size:24px;font-weight:900">' + (champ ? nm(champ.name, champ.m) : nm(ch.creator_name, ch.creator_m)) + ' · ' + (champ ? champ.score : ch.creator_score) + ' 分</div><div class="muted">' + (ch.challengers ? '已有 ' + ch.challengers + ' 人应战' : '还没有人应战') + ' · 20 题 · 每题 10 秒</div><div class="mt">' + diffTag(ch.diff) + ' <span class="tag">发起人：' + rb(ct.idx, 'in') + ct.name + '</span></div></div>'
    : '<div class="card champ"><div class="crown">🥊</div><div style="font-size:22px;font-weight:900">' + nm(ch.creator_name, ch.creator_m) + '（' + rb(ct.idx, 'in') + ct.name + '）发起闪电对决</div><div class="muted">' + (ch.kill_ms ? 'TA 的战绩：' + (ch.kill_ms / 1000).toFixed(1) + ' 秒击倒木桩' : 'TA 的战绩已就绪') + ' · 双方各 ' + HP_MAX + ' 血</div><div class="muted">双方各按自己的水平出题，只比对错和速度</div><div class="muted" id="liveSt">' + (ch.expired ? '' : '正在查看对方是否在线…') + '</div></div>';
  var btns = '';
  if (mine) btns = '<div class="card tc muted">这是你发起的挑战' + (ch.kind === 'hp' && !ch.expired ? '，保持此页打开，有人应战会提醒你' : '') + '<div class="linkbox">' + esc(link(ch.id)) + '</div></div>' + shareBtns();
  else if (ch.expired) btns = '<div class="card tc">这张挑战卡已过期（24 小时）</div><button class="btn p" id="lNew">我也发一张挑战卡</button>';
  else btns = (ch.kind === 'hp' ? '<button class="btn p hide" id="lLive">⚡ 对方在线 · 实时对战</button><button class="btn mt" id="lGo">⚔️ 直接应战（免注册）</button>' : '<button class="btn p" id="lGo">⚔️ 应战（免注册）</button>') + '<div class="noreg mt">✅ 不用注册，打开就能玩</div><div class="muted tc mt">' + (ch.kind === 'hp' ? '打完直接看结果' : '同一套题、同样限时，打完直接看对比') + '</div>' /* pkbug3-1216 */;
  $('land').innerHTML = head + top + '<div class="card"><h3>' + (ch.kind === 'hp' ? '⚔️ 应战记录' : '🏆 挑战排名') + '</h3>' + rankHtml(ch, me && me.id) + '</div>' + btns + '<button class="btn g mt" id="lHome">逛逛单词擂台</button>';
  $('lHome').onclick = goHome;
  if (mine) bindShare(link(ch.id), null, ch.kind === 'hp' ? '来和我单词闪电对决！' : '我在单词擂台等你应战！');
  if ($('lNew')) $('lNew').onclick = startScoreCreate;
  if ($('lGo')) $('lGo').onclick = function () { ch.kind === 'hp' ? startHpGhost(ch) : startScoreAccept(ch); };
  if (mine && ch.kind === 'hp' && !ch.expired) listenOwn(ch.id);
  if (!mine && ch.kind === 'hp' && !ch.expired) {
    var c = chan(ch.id); if (!c) return;
    c.handlers.sync = function (state) {
      var online = Object.keys(state).some(function (k) { return k === ch.creator; });
      var b = $('lLive'), st = $('liveSt'); if (b) b.classList.toggle('hide', !online); if (st) st.innerHTML = online ? '<span class="live">对方在线</span>' : '对方不在线，也能直接挑战 TA';
    };
    c.ready.then(function (ok) { if (!ok) { var st = $('liveSt'); if (st) st.textContent = '实时连接失败，也可以直接挑战 TA'; } else c.ch.track({ role: 'challenger', name: me.nickname, rating: me.rating }); });
    $('lLive').onclick = function () {
      var b = $('lLive'); b.disabled = true; b.textContent = '已邀请，等待对方接受…';
      var to = setTimeout(function () { c.handlers.accept = null; b.disabled = false; b.textContent = '⚡ 对方在线 · 实时对战'; toast('对方暂未接受，可以先直接挑战 TA'); }, 15000);
      c.handlers.accept = function (p) { if (p.to !== me.id) return; clearTimeout(to); c.handlers.accept = null; liveStart(ch.id, { id: ch.creator, name: ch.creator_name, m: ch.creator_m }, false); };
      c.handlers.decline = function (p) { if (p.to !== me.id) return; clearTimeout(to); b.disabled = false; b.textContent = '⚡ 对方在线 · 实时对战'; toast(p.busy ? '对方正在对战中，可以先直接挑战 TA' : '对方稍后再战，可以先直接挑战 TA'); };
      send(ch.id, 'invite', { from: me.id, name: me.nickname, rating: me.rating });
    };
  }
  clearInterval(renderLand._t); if (!ch.expired) renderLand._t = setInterval(function () { var el = $('lLeft'); if (el && $('land').classList.contains('on')) el.textContent = '⏳ 剩 ' + leftTime(ch.expires_at); }, 1000);
}
function startHpGhost(ch) {
  /* hp200 begin: 旧录像（100 血时代，总伤害 < 150）按 1.5 倍放大，保持原来的威胁 */
  var run = (ch.creator_run || []).map(function (e) { return { t: e.t, d: +e.d || 0, crit: e.crit }; });
  var sum = run.reduce(function (a, e) { return a + e.d; }, 0);
  if (sum > 0 && sum < HP_MAX) run = run.map(function (e) { return { t: e.t, d: Math.round(e.d * HP_MAX / 100), crit: e.crit }; });
  /* hp200 end */
  var opp = { kind: 'ghost', name: ch.creator_name, m: ch.creator_m, sub: tierOf(ch.creator_rating || 0).name, run: run };
  startGame(hpCfg(opp, { onEnd: function (g) {
    if (g.won === undefined) g.won = g.dealt > g.taken;
    resultLoading();
    rpc('pk_submit_v2', { p_mode: 'hp', p_challenge: ch.id, p_won: !!g.won, p_correct: g.correct, p_total: g.total, p_score: g.score, p_damage: Math.min(400, g.dealt), p_ms: g.killMs || null, p_wrong: g.wrong, p_src: SRC })
      .then(function (p) { me = p; renderMe(); hpResult(ch.id, g, ch.creator_name, p, false); }).catch(resultErr);
  } }));
}
function eloLine(p) {
  if (!p || p.opp_rating == null) return '';
  return '<div class="card tc" style="font-size:13px">对手段位 <b>' + rbTier(p.opp_rating) + '</b> · 我的段位 <b>' + rbTier(p.before) + '</b> → 段位分 <b style="color:' + (p.delta >= 0 ? '#34D399' : '#FDA4AF') + '">' + (p.delta >= 0 ? '+' : '') + p.delta + '</b><div class="muted">强胜弱少加分，弱胜强多加分（Elo）</div></div>';
}
function upsetPoster(p, oppName, g, cid) { /* pkbug3-1216 */
  return drawPoster({ head: '以弱胜强', big: '胜', unit: '', line1: '我（' + tierOf(p.before).name + '）击败了', line2: oppName + '（' + tierOf(p.opp_rating).name + '）', stats: [[g.correct + '/' + g.total, '答对'], ['+' + p.delta, '段位分'], ['x' + g.maxCombo, '最高连击']], url: cid ? link(cid) : posterFallbackUrl(), upset: true }); /* pkbug3-1216: 二维码指向本挑战 */
}
function hpResult(cid, g, oppName, p, isCreator) {
  if (INV_MATCH) { setTimeout(invAfter, 0); } /* pkinv-1216 */
  g.won ? SND.win() : SND.lose();
  var poster = p.upset ? upsetPoster(p, oppName, g, cid) : drawPoster({ head: '闪电对决', big: g.won ? '胜' : '败', unit: '', line1: g.won ? '我击败了 ' + oppName : '惜败 ' + oppName, line2: g.won ? '还有谁敢来？' : '下次一定赢回来', stats: [[g.correct + '/' + g.total, '答对'], [String(Math.min(HP_MAX, g.dealt)), '造成伤害'], ['x' + g.maxCombo, '最高连击']], url: cid ? link(cid) : posterFallbackUrl() }); /* pkbug3-1216: 二维码指向本挑战，无挑战时用邀请链接 */
  $('result').innerHTML = '<div class="top"><div class="logo">' + (p.upset ? '🔥 以弱<b>胜强</b>' : g.won ? '🎉 你<b>赢了</b>' : '💪 再接<b>再厉</b>') + '</div><span class="pill">段位分 ' + (p.delta >= 0 ? '+' : '') + p.delta + '</span></div><img class="poster-img" src="' + poster + '" alt="战绩海报">' + eloLine(p) + boxLine(p) +
    (isCreator ? '' : '<button class="btn p" id="rRev">🔥 复仇！发起我的闪电对决</button>') + '<div class="row mt"><button class="btn c sm" id="rSave">💾 保存海报</button><button class="btn g sm" id="rRank">看应战记录</button></div>' + wrongBlock(g) + regCard() + '<button class="btn g mt" id="rHome">返回擂台</button>';
  if ($('rRev')) $('rRev').onclick = startHpCreate;
  $('rSave').onclick = function () { savePng(poster); }; $('rRank').onclick = function () { loadChallenge(cid); }; $('rHome').onclick = goHome; bindBox(); bindWrong(g); show('result');
}

/* ---------- score challenge (fixed set, creator picks difficulty) ---------- */
function scoreCfg(qids, opp, onEnd, diff) {
  var labelR = opp.kind === 'none' ? '' : '0 分';
  return { mode: 'score', qids: qids, maxQ: 20, items: true, opp: opp, tag: '挑战卡 · ' + (DIFF[diff] ? DIFF[diff].name : '20 题'), counter: function (g) { return '第 ' + (g.i + 1) + ' / 20 题'; },
    top: hpBarsHtml(me ? me.nickname : '我', '0 分', opp.name || '等待应战', opp.kind === 'ghost' ? '擂主' : '', '🐶', '0 分', labelR || '—'),
    init: function () { ['gHpL', 'gHpR'].forEach(function (k) { var el = $(k); if (el) el.querySelector('i').style.width = '0%'; }); },
    after: function (g) { var el = $('gHpL'); el.querySelector('i').style.width = g.score + '%'; el.querySelector('em').textContent = g.score + ' 分'; },
    onOpp: function (g, e) { g.oppScore = e.s; var el = $('gHpR'); if (el) { el.querySelector('i').style.width = e.s + '%'; el.querySelector('em').textContent = e.s + ' 分'; } },
    onEnd: onEnd };
}
function startScoreCreate() {
  var def = myCap() >= 3 ? 'hard' : myCap() >= 2 ? 'normal' : 'easy';
  modal('<h3>📨 发起挑战卡</h3><div class="muted" style="margin:6px 0 12px">选难度：好友会做同一套 20 题</div>' +
    ['easy', 'normal', 'hard'].map(function (d) { return '<button class="btn ' + (d === def ? 'p' : 'g') + ' mt" data-d="' + d + '">' + DIFF[d].name + '<span style="font-size:12px;font-weight:700;opacity:.8">（' + (d === 'easy' ? '全部简单词' : d === 'normal' ? '简单 + 面试词' : '面试 + 进阶词') + '）</span></button>'; }).join('') +
    '<button class="btn g mt" id="mX">取消</button>', function (box, close) {
    box.querySelector('#mX').onclick = close;
    Array.prototype.forEach.call(box.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { close(); scoreCreateGo(b.getAttribute('data-d')); }; });
  });
}
function scoreCreateGo(diff) {
  var qids = pickIds(DIFF[diff].spec);
  var cfg = scoreCfg(qids, { kind: 'none', name: '等待应战' }, function (g) {
    resultLoading();
    var run = g.run.map(function (e) { return { t: e.t, s: e.s }; });
    rpc('pk_create_challenge_v2', { p_kind: 'score', p_qids: qids, p_score: g.score, p_run: run, p_diff: diff, p_src: SRC }).then(function (cid) {
      return rpc('pk_submit_v2', { p_mode: 'score', p_challenge: cid, p_score: g.score, p_correct: g.correct, p_total: g.total, p_ms: g.run.reduce(function (a, e) { return a + e.ms; }, 0), p_wrong: g.wrong, p_src: SRC }).then(function (p) { me = p; renderMe(); scoreCreated(cid, g, p, diff); });
    }).catch(resultErr);
  }, diff);
  startGame(cfg);
}
function scoreCreated(cid, g, p, diff) {
  SND.win();
  var url = link(cid), poster = drawPoster({ head: '单词擂台 · ' + DIFF[diff].name, big: String(g.score), unit: '分', line1: '我', line2: '敢来吗？', stats: [[g.correct + '/20', '答对'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: url, scoreStyle: true });
  $('result').innerHTML = '<div class="top"><div class="logo">🎉 挑战<b>完成</b></div><span class="pill">' + DIFF[diff].name + ' · +' + p.delta + '</span></div><img class="poster-img" id="posterImg" src="' + poster + '" alt="挑战海报">' + shareBtns() +
    '<div class="card tc mt" style="font-size:13px">好友不用注册就能应战，同一套 20 题、同样限时<div class="linkbox">' + esc(url) + '</div></div>' + wrongBlock(g) + '<button class="btn g mt" id="rRank">查看挑战排名</button><button class="btn g mt" id="rHome">返回擂台</button>';
  bindShare(url, poster, '我在单词擂台（' + DIFF[diff].name + '）拿了 ' + g.score + ' 分，敢来挑战吗？'); bindWrong(g); $('rRank').onclick = function () { loadChallenge(cid); }; $('rHome').onclick = goHome; show('result');
}
function startScoreAccept(ch) {
  var opp = { kind: 'ghost', name: ch.creator_name, m: ch.creator_m, run: ch.creator_run || [] };
  startGame(scoreCfg(ch.qids, opp, function (g) {
    resultLoading();
    var tot = g.run.reduce(function (a, e) { return a + e.ms; }, 0);
    rpc('pk_submit_v2', { p_mode: 'score', p_challenge: ch.id, p_score: g.score, p_correct: g.correct, p_total: g.total, p_ms: tot, p_wrong: g.wrong, p_src: SRC })
      .then(function (p) { me = p; renderMe(); return rpc('pk_get_challenge', { p_id: ch.id }).then(function (ch2) { scoreAccepted(ch2, g, p, tot); }); }).catch(resultErr);
  }, ch.diff));
}
function scoreAccepted(ch, g, p, tot) {
  var champ = (ch.ranking || [])[0], won = p.won, dn = DIFF[ch.diff] ? DIFF[ch.diff].name : '';
  won ? SND.win() : SND.lose();
  var poster = p.upset ? upsetPoster(p, ch.creator_name, g, ch.id) : drawPoster({ head: '单词擂台' + (dn ? ' · ' + dn : ''), big: String(g.score), unit: '分', line1: won ? '我赢了 ' + ch.creator_name : '我挑战了 ' + ch.creator_name, line2: champ && champ.id === me.id ? '现在我是擂主！' : '你敢来吗？', stats: [[g.correct + '/20', '答对'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: ch && ch.id ? link(ch.id) : location.origin + location.pathname, scoreStyle: true }); /* pkbug3-1216: 二维码指向本挑战 */;
  $('result').innerHTML = '<div class="top"><div class="logo">' + (p.upset ? '🔥 以弱<b>胜强</b>' : won ? '🎉 挑战<b>成功</b>' : '💪 差一点<b>点</b>') + '</div><span class="pill">段位分 ' + (p.delta >= 0 ? '+' : '') + p.delta + '</span></div>' +
    '<div class="card"><h3>你 vs ' + esc(ch.creator_name) + ' ' + diffTag(ch.diff) + '</h3><div class="cmp"><div><div class="muted">你</div><div class="big" style="color:#F9A8D4">' + g.score + '</div><div class="muted">' + g.correct + ' 对 · 均 ' + fmtMs(tot / Math.max(1, g.total)) + '</div></div><div class="vsx">VS</div><div><div class="muted">' + esc(ch.creator_name) + '</div><div class="big" style="color:#FDE68A">' + ch.creator_score + '</div><div class="muted">发起人成绩</div></div></div></div>' +
    eloLine(p) + '<div class="card"><h3>🏆 挑战排名</h3>' + rankHtml(ch, me.id) + '</div>' + boxLine(p) + wrongBlock(g) +
    '<button class="btn p" id="rRev">🔥 复仇！换一套题发回去</button><img class="poster-img mt" src="' + poster + '" alt="战绩海报"><button class="btn c sm" id="rSave">💾 保存战绩海报</button>' + regCard() + '<button class="btn g mt" id="rHome">返回擂台</button>';
  $('rRev').onclick = startScoreCreate; $('rSave').onclick = function () { savePng(poster); }; $('rHome').onclick = goHome; bindBox(); bindWrong(g); show('result');
}

/* ---------- tower (adaptive, capped by rank) ---------- */
function startTower() {
  var ad = adaptive(myCap());
  startGame({ mode: 'tower', gen: ad.gen, adapt: ad.adapt, ad: ad, items: true, opp: { kind: 'none' }, tag: '无尽之塔',
    limit: function (i) { return Math.max(6500, 10000 - i * 100); },
    counter: function (g) { return '第 ' + (g.i + 1) + ' 层 · ' + TN[ad.tier]; },
    top: '<div class="card tc" style="padding:10px"><div class="muted">最高纪录 ' + (me ? me.best_tower : 0) + ' 层 · 题库上限：' + TN[myCap()] + '</div><div style="font-size:26px;font-weight:900" id="gFloor">🧗 第 1 层</div></div>',
    after: function (g, ev) { if (ev.ok) { $('gFloor').textContent = '🧗 第 ' + (g.i + 2) + ' 层'; } else if (g.shield) { g.shield = false; renderSlots(); toast('🛡️ 护盾抵消了这次答错，继续爬！'); } else { g.floor = g.i; finish('fall'); } },
    onEnd: function (g) {
      var floor = g.correct; resultLoading();
      rpc('pk_submit_v2', { p_mode: 'tower', p_floor: floor, p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }).then(function (p) {
        var rec = floor > 0 && floor >= p.best_tower; me = p; renderMe(); SND.win();
        var poster = drawPoster({ head: '无尽之塔', big: String(floor), unit: '层', line1: '我爬到第', line2: rec ? '新纪录！你能超过我吗？' : '你能爬多高？', stats: [[String(p.best_tower), '最高纪录'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: location.origin + location.pathname });
        $('result').innerHTML = '<div class="top"><div class="logo">🗼 无尽之塔<b>结束</b></div><span class="pill">段位分 +' + p.delta + '</span></div><img class="poster-img" src="' + poster + '" alt="无尽之塔海报">' + boxLine(p) +
          '<div class="row"><button class="btn sm" id="rAgain">再爬一次</button><button class="btn c sm" id="rSave">💾 保存海报</button></div>' + wrongBlock(g) + regCard() + '<button class="btn g mt" id="rHome">返回擂台</button>';
        $('rAgain').onclick = startTower; $('rSave').onclick = function () { savePng(poster); }; $('rHome').onclick = function () { goHome('tower'); }; bindBox(); bindWrong(g); show('result');
      }).catch(resultErr);
    } });
}

/* ---------- boss (adaptive) ---------- */
function startBoss() {
  var ad = adaptive(myCap()), s = bossState || { hp: 3000, dealt: 0 };
  var left0 = Math.max(0, s.hp - s.dealt);
  startGame({ mode: 'boss', gen: ad.gen, adapt: ad.adapt, ad: ad, maxQ: 20, items: true, opp: { kind: 'none' }, tag: '奇奇 Boss 战', dmgCap: 15, counter: function (g) { return '第 ' + (g.i + 1) + ' / 20 题'; },
    top: '<div class="card tc" style="padding:10px"><div style="display:flex;align-items:center;gap:10px"><div class="bossav" id="gBoss" style="width:56px;height:56px;font-size:30px;animation:none">' + qiqiImg() + '</div><div style="flex:1;text-align:left"><div style="font-weight:900">奇奇 · 词汇魔王</div><div class="bhp" style="height:18px"><i id="gBhp" style="width:' + (left0 / s.hp * 100) + '%"></i><em id="gBtx">' + left0 + ' / ' + s.hp + '</em></div></div></div><div class="muted" style="margin-top:6px">本次伤害 <b id="gDmg" style="color:#FDE68A">0</b></div></div>',
    onHit: function (g) { var l = Math.max(0, left0 - g.dealt); $('gBhp').style.width = (l / s.hp * 100) + '%'; $('gBtx').textContent = l + ' / ' + s.hp; $('gDmg').textContent = g.dealt; var b = $('gBoss'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); },
    onEnd: function (g) {
      resultLoading();
      rpc('pk_submit_v2', { p_mode: 'boss', p_damage: Math.min(300, g.dealt), p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }).then(function (p) {
        me = p; renderMe(); SND.win();
        var poster = drawPoster({ head: '奇奇 Boss 战', big: String(g.dealt), unit: '伤害', line1: '我对奇奇造成', line2: '全站一起来打 Boss！', stats: [[g.correct + '/20', '答对'], [g.fastest ? fmtMs(g.fastest) : '-', '最快一题'], ['x' + g.maxCombo, '最高连击']], url: location.origin + location.pathname });
        $('result').innerHTML = '<div class="top"><div class="logo">👾 Boss <b>战报</b></div><span class="pill">段位分 +' + p.delta + '</span></div><img class="poster-img" src="' + poster + '" alt="Boss 海报">' + boxLine(p) +
          '<div class="row"><button class="btn c sm" id="rSave">💾 保存海报</button><button class="btn g sm" id="rBoss">看全站进度</button></div>' + wrongBlock(g) + regCard() + '<button class="btn g mt" id="rHome">返回擂台</button>';
        $('rSave').onclick = function () { savePng(poster); }; $('rBoss').onclick = function () { goHome('boss'); }; $('rHome').onclick = goHome; bindBox(); bindWrong(g); show('result');
      }).catch(function (e) { resultErr(e); });
    } });
}

/* ---------- wrong words + one-tap review ---------- */
function uniq(a) { var o = [], s = {}; (a || []).forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
function wrongBlock(g) {
  var ids = uniq(g.wrong); if (!g.total) return '<div class="card tc" style="font-size:13px">📝 本局还没答题</div>'; /* pkfix2-1216 */
  if (!ids.length) return '<div class="card tc" style="font-size:13px">🎯 本局全部答对，没有错词</div>';
  return '<div class="card"><h3>📕 本局错词（' + ids.length + '）</h3><div class="wlist">' + ids.slice(0, 20).map(function (id) { var w = W[id - 1]; return '<div class="wi"><b>' + esc(w[0]) + '</b> <span>' + esc(w[1]) + '</span>' + (w[3] ? '<div class="ex">' + esc(w[3]) + '<br>' + esc(w[4]) + '</div>' : '') + '</div>'; }).join('') + '</div><button class="btn c sm mt" id="rRevw">🔁 一键复习错词</button></div>';
}
function bindWrong(g) { var b = $('rRevw'); if (b) b.onclick = function () { startReview(uniq(g.wrong)); }; }
function startReview(ids) {
  ids = shuffle(ids.slice(0, 20));
  startGame({ mode: 'practice', qids: ids, maxQ: ids.length, items: false, opp: { kind: 'none' }, tag: '错词复习', limit: function () { return 10000; },
    gen: function (i) { return ids[i] ? buildQ(ids[i], i, 'zh2en') : null; },
    counter: function (g) { return '复习 ' + (g.i + 1) + ' / ' + ids.length; }, top: '',
    onEnd: function (g) {
      rpc('pk_submit_v2', { p_mode: 'practice', p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }).then(function (p) { me = p; renderMe(); }).catch(function () {});
      $('result').innerHTML = '<div class="top"><div class="logo">🔁 复习<b>完成</b></div><span class="pill">' + g.correct + ' / ' + g.total + '</span></div><div class="card tc"><div style="font-size:22px;font-weight:900">' + (g.correct === g.total ? '全部记住了！' : '还有 ' + (g.total - g.correct) + ' 个词要再看看') + '</div></div>' + wrongBlock(g) + '<button class="btn g mt" id="rHome">返回擂台</button>';
      bindWrong(g); $('rHome').onclick = goHome; show('result');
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
    /* pkfix2-1216: 只复制一整段文字（文字+换行+链接），避免微信把链接拆成文件 */
    var t = text + '\n' + url; (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('已复制，去微信粘贴给好友'); }).catch(function () { prompt('复制下面的文字发给好友', t); });
  };
  if (v) { if (poster) v.onclick = function () { savePng(poster); }; else v.classList.add('hide'); }
}
function savePng(data) { var a = document.createElement('a'); a.href = data; a.download = 'teamlingua-pk.png'; document.body.appendChild(a); a.click(); a.remove(); toast('海报已保存（手机可长按图片保存）'); }
function drawPoster(o) {
  var c = document.createElement('canvas'), w = 1080, h = 1440; c.width = w; c.height = h; var x = c.getContext('2d');
  var g = x.createLinearGradient(0, 0, w, h); if (o.upset) { g.addColorStop(0, '#FEF08A'); g.addColorStop(0.5, '#FB923C'); g.addColorStop(1, '#E11D48'); } else { g.addColorStop(0, '#FDE68A'); g.addColorStop(0.5, '#F9A8D4'); g.addColorStop(1, '#A78BFA'); } x.fillStyle = g; x.fillRect(0, 0, w, h);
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
  var qrOk = drawQr(x, String(o.url || ''), 120, 1140, 170);
  x.textAlign = qrOk ? 'left' : 'center'; var tx = qrOk ? 330 : w / 2;
  x.fillStyle = '#FDE68A'; x.font = '900 54px ' + F; x.fillText(qrOk ? '扫码来应战' : '单词擂台 · 免注册直接应战', tx, 1215);
  x.fillStyle = '#fff'; x.font = '700 34px ' + F; x.fillText('免注册 · 打开就能玩', tx, 1275);
  x.textAlign = 'center';
  return c.toDataURL('image/png');
}
function drawQr(x, url, px, py, size) {
  try { if (!window.qrcode || !url) return false; var q = window.qrcode(0, 'M'); q.addData(url); q.make(); var n = q.getModuleCount(), m = size / (n + 2);
    x.fillStyle = '#fff'; rr(x, px, py, size, size, 14); x.fill(); x.fillStyle = '#1E1B4B';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(px + (c + 1) * m, py + (r + 1) * m, Math.ceil(m), Math.ceil(m));
    return true; } catch (e) { return false; }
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
  sess.then(function (r) { PK_AUTHED = !!(r && r.data && r.data.session); return rpc('pk_me'); }).then(function (p) {
    me = p; renderMe();
    loadMyInv(); /* pkbug3-1216 */
    (ls('pk_hp_open') || []).filter(function (x) { return x.exp > Date.now(); }).slice(0, 3).forEach(function (x) { listenOwn(x.id); });
    var cid = (params.get('c') || '').replace(/[^a-f0-9]/g, '').slice(0, 20);
    if (cid) loadChallenge(cid); else if (INV_CODE) invLand(INV_CODE); else setTab(curTab); /* pkinv-1216 */
    if (PK_AUTHED) invClaim(); /* pkinv-1216 */
  }).catch(function (e) { $('tab-pk').innerHTML = '<div class="card tc">' + errMsg(e) + '</div>'; });
}
/* pkinv-1216 begin: permanent personal invite link */
var INV_CODE = (params.get('inv') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
if (INV_CODE.length < 6) INV_CODE = '';
var INV_MATCH = false, INV_INFO = null;
/* pkbug3-1216 begin: 没有挑战链接的闪电对决海报，二维码用本人永久邀请链接 */
var MY_INV = null;
function posterFallbackUrl() { return MY_INV ? invLink(MY_INV) : location.origin + location.pathname; }
function loadMyInv() { if (MY_INV) return; rpc('pk_inv_my_code').then(function (r) { if (r && r.code) MY_INV = r.code; }).catch(function () {}); }
/* pkbug3-1216 end */
var INV_REWARD = '好友注册并完成第一次练习，你们各得 +50 积分和 1 个词卡盲盒';
function invLink(code) { return location.origin + location.pathname + '?inv=' + encodeURIComponent(code) + '&src=pk_inv'; }
function invShare() {
  rpc('pk_inv_my_code').then(function (r) {
    if (!r || !r.code) { toast('邀请链接暂时不可用，请稍后再试'); return; }
    var url = invLink(r.code), text = '我在单词擂台等你来战！' + INV_REWARD;
    /* pkfix2-1216: 只复制一整段文字（文字+换行+链接），避免微信把链接拆成文件 */
    var t = text + '\n' + url; (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('已复制，去微信粘贴给好友'); }).catch(function () { prompt('复制下面的文字发给好友', t); });
  }).catch(function () { toast('邀请链接暂时不可用，请稍后再试'); });
}
function invRemember(code) {
  try {
    localStorage.setItem('pk_inv_from', JSON.stringify({ code: code, ts: Date.now() }));
    var o = JSON.parse(localStorage.getItem('tl_pending_invite') || 'null');
    if (!o || !o.code || (Date.now() - (o.ts || 0)) >= 30 * 86400000) localStorage.setItem('tl_pending_invite', JSON.stringify({ code: code, ts: Date.now() }));
  } catch (e) {}
}
function invLand(code) {
  $('land').innerHTML = '<div class="card empty mt">加载中…</div>'; show('land');
  rpc('pk_inv_peek', { p_code: code }).then(function (d) {
    if (!d || !d.ok) { toast('邀请链接无效'); setTab('pk'); return; }
    INV_INFO = d;
    if (!d.self && !(me && !me.is_guest)) invRemember(d.code);
    var t = tierOf(d.rating || 0);
    $('land').innerHTML = '<div class="top"><div class="logo">⚔️ 单词<b>擂台</b></div><a class="pill" href="/pk/">进入擂台</a></div>' +
      '<div class="card tc invland"><div class="invbd">' + rb(t.idx, 'big') + '</div>' +
      '<div class="invwho">' + esc(d.name) + ' 邀请你来单词擂台</div>' +
      '<div class="muted">' + rb(t.idx, 'in') + esc(t.name) + '</div>' +
      (d.self ? '<div class="muted mt">这是你自己的邀请链接，发给好友吧</div><button class="btn p mt" id="invSelf">📨 邀请好友来擂台</button>'
        : '<button class="btn p mt" id="invGo">🥊 立即开始闪电对决</button><div class="muted" style="margin-top:8px">' + (d.challenge ? '对手：' + esc(d.name) + ' 的战绩' : '对手：奇奇木桩') + ' · 免注册直接玩</div>' +
          /* pkbug3-1216 begin */ (!(me && !me.is_guest) ? '<a class="btn g mt" id="invReg" href="/?src=pk_inv&ref=' + encodeURIComponent(d.code) + '">📝 先注册，保存战绩和奖励</a>' : '') + /* pkbug3-1216 end */
          (me && me.is_guest ? '<div class="invrw">🎁 注册后完成第一次练习，' + INV_REWARD.replace('好友注册并完成第一次练习，', '') + '<div class="invnote">（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）</div></div>' /* pkbug3-1216 */ : '')) +
      '</div>';
    if ($('invGo')) $('invGo').onclick = function () { invPlay(d); };
    if ($('invSelf')) $('invSelf').onclick = invShare;
  }).catch(function (e) { $('land').innerHTML = '<div class="card tc mt">' + errMsg(e) + '</div>'; });
}
function invPlay(d) {
  INV_MATCH = true;
  if (d.challenge) {
    var ch = d.challenge;
    var run = (ch.creator_run || []).map(function (e) { return { t: e.t, d: +e.d || 0, crit: e.crit }; });
    var sum = run.reduce(function (a, e) { return a + e.d; }, 0);
    if (sum > 0 && sum < HP_MAX) run = run.map(function (e) { return { t: e.t, d: Math.round(e.d * HP_MAX / 100), crit: e.crit }; });
    var opp = { kind: 'ghost', name: d.name, sub: tierOf(d.rating || 0).name, run: run };
    startGame(hpCfg(opp, { onEnd: function (g) {
      if (g.won === undefined) g.won = g.dealt > g.taken;
      resultLoading();
      var sub = ch.expired ? { p_mode: 'practice', p_score: g.score, p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }
        : { p_mode: 'hp', p_challenge: ch.id, p_won: !!g.won, p_correct: g.correct, p_total: g.total, p_score: g.score, p_damage: Math.min(400, g.dealt), p_ms: g.killMs || null, p_wrong: g.wrong, p_src: SRC };
      rpc('pk_submit_v2', sub).then(function (p) { me = p; renderMe(); hpResult(ch.id, g, d.name, p, false); }).catch(resultErr);
    } }));
  } else {
    startGame(hpCfg({ kind: 'dummy', name: '奇奇木桩', sub: '不还手' }, { onEnd: function (g) {
      resultLoading();
      rpc('pk_submit_v2', { p_mode: 'practice', p_score: g.score, p_correct: g.correct, p_total: g.total, p_wrong: g.wrong, p_src: SRC }).then(function (p) {
        me = p; renderMe();
        $('result').innerHTML = '<div class="top"><div class="logo">🥊 闪电<b>对决</b></div></div><div class="card tc"><div style="font-size:22px;font-weight:900">对奇奇木桩打出 ' + g.dealt + ' 伤害</div><div class="muted">答对 ' + g.correct + ' / ' + g.total + ' 题</div></div><button class="btn g mt" id="rHome">逛逛单词擂台</button>';
        $('rHome').onclick = function () { goHome(); }; show('result'); invAfter();
      }).catch(resultErr);
    } }));
  }
}
function invAfter() {
  if (!INV_MATCH || !me || !me.is_guest) return;
  var d = INV_INFO || {}, code = d.code || INV_CODE;
  var el = document.createElement('div'); el.className = 'card reg invreg';
  el.innerHTML = '<div style="flex:1">注册保存战绩<div class="muted" style="font-size:12px">注册并完成第一次练习，' + INV_REWARD.replace('好友注册并完成第一次练习，', '') + '</div><div class="muted" style="font-size:12px">（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）</div></div><a href="' + SITE + '?src=pk_inv' /* pkbug3-1216 */ + (code ? '&ref=' + encodeURIComponent(code) : '') + '">注册 / 登录</a>';
  var old = $('result').querySelector('.reg:not(.invreg)'); if (old) old.remove();
  $('result').appendChild(el);
}
function invClaim() {
  var o = null; try { o = JSON.parse(localStorage.getItem('pk_inv_from') || 'null'); } catch (e) {}
  if (!o || !o.code) return;
  rpc('pk_inv_claim', { p_code: o.code }).then(function () { try { localStorage.removeItem('pk_inv_from'); } catch (e) {} }).catch(function () {});
}
/* pkinv-1216 end */

boot();
})();
/* ===== pk-app end ===== */
