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
if (SRC === 'town') {
  try {
    var pkBack = document.querySelector('.pkback');
    if (pkBack) {
      pkBack.setAttribute('href', '/?town=1');
      pkBack.setAttribute('aria-label', '返回小镇 TeamLingua');
      pkBack.textContent = '‹ 返回小镇';
    }
  } catch (_) {}
}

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
    '<div class="card"><div class="rank"><div class="badge rbx">' + t.icon + '</div><div style="flex:1"><div class="muted">当前段位 · 段位分 ' + (me && (me.wins > 0 || me.losses > 0) ? me.rating : 0) + '</div><div style="font-size:22px;font-weight:900">' + t.name + ' ' + t.sub + '</div><div class="bar" style="margin-top:6px"><i style="width:' + Math.round(t.pct * 100) + '%"></i></div><div class="muted" style="margin-top:4px">' + (t.idx === 5 ? '已是最高段位' : '再得 ' + t.toNext + ' 段位分升 ' + TIERS[t.idx + 1][0]) + (me ? ' · ' + me.wins + ' 胜 ' + me.losses + ' 负' : '') + '</div><div class="muted">题库：' + ['', '简单词', '简单 + 面试词', '简单 + 面试 + 进阶词'][myCap()] + (myCap() < 3 ? '（升到' + (myCap() === 1 ? '黄金解锁面试词' : '钻石解锁进阶词') + '）' : '') + (me && me.badges && me.badges.length ? ' · 🏅 徽章 ' + me.badges.length : '') + '</div></div></div>' +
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
    var list = (rows || []).filter(function (r) {
      if (!r || !(Number(r.pts) > 0)) return false;
      if (me && r.id === me.id && !(Number(me.wins) > 0 || Number(me.losses) > 0)) return false;
      return true;
    });
    if (!list.length) { $('lbList').innerHTML = '<div class="empty">本周还没有人上榜，打一局就能上榜</div>'; return; }
    $('lbList').innerHTML = '<div class="list">' + list.map(function (r, i) { var tt = tierOf(r.rating); return '<div class="it ' + (['g', 's', 'b'][i] || '') + (me && r.id === me.id ? ' me' : '') + '"><span class="no">' + (i + 1) + '</span><span class="nm2">' + nm(r.name, r.m) + (i === 0 ? ' 👑' : '') + ' <span class="tag">' + rb(tt.idx, 'in') + tt.name + '</span></span><span class="sc">' + r.pts + '</span></div>'; }).join('') + '</div><div class="muted tc mt">按本周获得的段位分排名</div>';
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
    if (!me.is_guest) rpc('pk_my_wrong').then(function (ids) {
      var list = (ids || []).filter(function (id) { return !!W[id - 1]; });
      if (!list.length) { $('wrongBox').innerHTML = '<div class="empty">还没有错词，继续保持</div>'; return; }
      $('wrongBox').innerHTML = '<div class="wrongs">' + list.map(function (id) { var w = W[id - 1]; return '<span><b>' + esc(w[0]) + '</b> ' + esc(w[1]) + '</span>'; }).join('') + '</div>' +
        '<div class="wrong-rev-bar"><span style="font-size:12.5px;color:#C4B5FD">共 ' + list.length + ' 个错词</span><button type="button" class="wrong-rev-btn" id="pkWrongReviewBtn">🔁 开始复习</button></div>';
      var rb = $('pkWrongReviewBtn');
      if (rb) rb.onclick = function () { startWrongReview(list); };
    }).catch(function () { $('wrongBox').innerHTML = '<div class="empty">加载失败</div>'; });
  }).catch(function (e) { $('tab-cards').innerHTML = '<div class="card empty">' + errMsg(e) + '</div>'; });
}
/* card-modal begin */

/* t239: interactive wrong-words review modal */
function startWrongReview(ids) {
  var list = (ids || []).filter(function (id) { return !!W[id - 1]; });
  if (!list.length) { toast('还没有错词'); return; }
  var idx = 0, revealed = false;
  function paint(box, close) {
    var w = W[list[idx] - 1];
    var ex = w[3] || ('I am reviewing the word "' + w[0] + '".');
    box.innerHTML = '<div class="cmodal" style="text-align:center">' +
      '<div style="font-size:12px;color:#C4B5FD;margin-bottom:6px">错词复习 · ' + (idx + 1) + ' / ' + list.length + '</div>' +
      '<div class="wcard big"><div class="en">' + esc(w[0]) + '</div>' +
      (revealed ? '<div class="zh">' + esc(w[1]) + '</div>' : '<div class="zh" style="opacity:.45">点击下方显示释义</div>') +
      '</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin-top:10px">' +
        '<button type="button" class="btn g sm" id="wrSpk" style="width:auto;padding:8px 14px">🔊 听发音</button>' +
        (!revealed ? '<button type="button" class="btn p sm" id="wrRev" style="width:auto;padding:8px 16px">显示释义</button>'
                   : '<button type="button" class="btn p sm" id="wrNext" style="width:auto;padding:8px 16px">' + (idx + 1 < list.length ? '下一个 ›' : '完成复习 ✓') + '</button>') +
      '</div>' +
      (revealed ? '<div class="cex" style="margin-top:10px"><div class="e">' + esc(ex) + '</div></div>' : '') +
      '<button type="button" class="btn sm mt" id="wrClose" style="background:rgba(43,27,107,.9);color:#fff;box-shadow:0 4px 0 #0005;margin-top:10px">结束复习</button></div>';
    box.querySelector('#wrSpk').onclick = function () { speak(w[0]); };
    box.querySelector('#wrClose').onclick = close;
    var rv = box.querySelector('#wrRev');
    if (rv) rv.onclick = function () { revealed = true; paint(box, close); };
    var nx = box.querySelector('#wrNext');
    if (nx) nx.onclick = function () {
      if (idx + 1 < list.length) { idx++; revealed = false; paint(box, close); speak(W[list[idx] - 1][0]); }
      else { close(); toast('🎉 本轮 ' + list.length + ' 个错词复习完成！'); }
    };
  }
  modal('<div id="wrHost"></div>', function (box, close) {
    paint(box, close);
    speak(W[list[0] - 1][0]);
  });
}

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
function hasAuthSession() { try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) return true; } } catch (_) {} return false; }
function seedDropChestQ() { try { if (!hasAuthSession()) return; var c = client(); if (!c) return; c.rpc('farm_arena_chestq_seed', {}).then(function (r) { var t = r && !r.error && r.data && r.data.ok ? seedDropText(r.data.seed_drop) : ''; if (t) toast('🎁 宝箱题：' + t); }, function () {}); } catch (_) {} }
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
window.PK_XL={"en":{"exact":{"‹ 返回主站":"‹ Back to main site","‹ 返回小镇":"‹ Back to Town","⚔️ 单词":"⚔️ Word","擂台":"Arena","对战":"Battle","无尽之塔":"Endless Tower","Boss":"Boss","我的词卡":"My word cards","青铜":"Bronze","白银":"Silver","黄金":"Gold","铂金":"Platinum","钻石":"Diamond","王者":"King","连胜火焰":"Win streak flame","今天已点燃，明天继续":"Lit today — keep it going tomorrow","今天再打 1 局，火焰不灭":"Play 1 more match today to keep the flame alive","每天打 1 局点燃火焰，断一天清零":"Play 1 match a day to light the flame; miss a day and it resets","闪电对决":"Lightning Duel","实时 PK · 打到对方归零":"Live PK · fight until one side hits zero","发起挑战卡":"Start a challenge card","20 题 · 24 小时等人应战":"20 questions · 24 hours for others to answer","奇奇 Boss 战":"Qiqi Boss Battle","全站一起打 · 每天 3 次":"Everyone together · 3 times a day","🎯 段位相近的对手":"🎯 Opponents near your rank","加载中…":"Loading…","应战":"Accept","📨 邀请好友来擂台":"📨 Invite friends to the arena","好友注册并完成第一次练习，你们各得 +50 积分和 1 个词卡盲盒":"When a friend signs up and finishes a first practice, you each get +50 points and 1 word-card blind box","（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）":"(“First practice” means one study activity after signing up: a check-in, the daily question, or a word-book review — any one counts)","邀请":"Invite","🏅 本周擂主榜":"🏅 This week's champions","暂时没有段位相近的挑战，发起一个吧":"No opponents near your rank right now — start one","加载失败":"Failed to load","本周还没有人上榜，打一局就能上榜":"No one on the board this week — play a match to get on it","按本周获得的段位分排名":"Ranked by rating points earned this week","榜单加载失败":"Leaderboard failed to load","难度 ↑ 中级":"Difficulty ↑ Intermediate","难度 ↑ 高级":"Difficulty ↑ Advanced","答错一题即结束 · 越往上越难、限时越短 · 第 10 层起可得盲盒":"One wrong answer ends the run · higher floors are harder with less time · blind boxes from floor 10","🧗 开始闯塔":"🧗 Start climbing","🏔️ 无尽之塔排行榜":"🏔️ Endless Tower leaderboard","按最高层数排名":"Ranked by highest floor","还没有人上榜，来创造第一个纪录":"No one on the board yet — set the first record","奇奇 · 词汇魔王":"Qiqi · Word Overlord","本周还没有人出手，你来打第一刀":"No one has attacked this week — land the first hit","⚔️ 本周伤害榜":"⚔️ This week's damage board","我本周伤害":"My damage this week","今日入场券":"Today's tickets","今天 3 次已用完":"All 3 used today","⚔️ 进场挑战（20 题）":"⚔️ Enter battle (20 questions)","本周还没有人对奇奇造成伤害":"No one has damaged Qiqi this week","赢下对战 / 挑战卡、爬到 10 层、单次 Boss 伤害 ≥100 可得盲盒":"Win a duel / challenge card, reach floor 10, or deal ≥100 Boss damage in one battle to get a blind box","开盲盒":"Open blind box","👑 会员加成已生效":"👑 Member bonus active","👑 会员抽到稀有卡、传说卡的概率更高":"👑 Members have a higher chance of rare and legendary cards","开通会员":"Become a member","🏅 集齐整套可获得纪念徽章":"🏅 Collect the full set to earn a commemorative badge","📕 我的错词":"📕 My missed words","注册登录后可查看对战中答错的词":"Sign up to see words you missed in battles","还没有错词，继续保持":"No missed words yet — keep it up","游客战绩只存在这台设备。注册后可保存战绩、查看错词、保留段位":"Guest results are only saved on this device. Sign up to save results, see missed words and keep your rank","注册 / 登录":"Sign up / Sign in","🥊 发起闪电对决":"🥊 Start a Lightning Duel","先和「奇奇木桩」打一局，留下你的战绩。":"Play a match against the “Qiqi Dummy” first to record your result.","好友打开链接时：你在线就实时对战，不在线时好友也能直接挑战你。":"When a friend opens the link: if you're online you battle live; if not, they can still challenge you directly.","双方各按自己的水平出题，只比对错和速度。":"Each side gets questions at their own level; only accuracy and speed count.","开始挑战":"Start challenge","取消":"Cancel","📨 发起挑战卡":"📨 Start a challenge card","选难度：好友会做同一套 20 题":"Pick a difficulty: friends get the same 20 questions","简单":"Easy","普通":"Normal","困难":"Hard","（全部简单词）":"(all easy words)","（简单 + 面试词）":"(easy + interview words)","（面试 + 进阶词）":"(interview + advanced words)","📚 面试开场":"📚 Interview opening","📚 职场能力":"📚 Workplace skills","📚 谈薪入职":"📚 Salary & onboarding","📚 交通出行":"📚 Transport","📚 生活日常":"📚 Daily life","📚 情绪性格":"📚 Feelings & personality","📚 饮食餐厅":"📚 Food & restaurants","📚 购物消费":"📚 Shopping","📚 医疗健康":"📚 Health & medical","📚 校园学习":"📚 School & study","📚 社交礼貌":"📚 Social & manners","面试开场":"Interview opening","职场能力":"Workplace skills","谈薪入职":"Salary & onboarding","交通出行":"Transport","生活日常":"Daily life","情绪性格":"Feelings & personality","饮食餐厅":"Food & restaurants","购物消费":"Shopping","医疗健康":"Health & medical","校园学习":"School & study","社交礼貌":"Social & manners","已是最高段位":"Already the highest rank","今天 3 次 Boss 战已用完，明天再来":"You've used all 3 Boss battles today — come back tomorrow","这张挑战卡已过期（24 小时）":"This challenge card has expired (24 hours)","挑战不存在":"Challenge not found","没有可开的盲盒":"No blind boxes to open","今天发起的挑战太多了，明天再来":"You've started too many challenges today — come back tomorrow","登录后才能查看错词":"Sign in to see missed words","网络开小差了，请重试":"Network hiccup, please try again","游客":"Guest","🔊 听发音":"🔊 Listen","收起":"Close","重复卡 · 已收入图鉴":"Duplicate card · added to collection","新卡！已收入图鉴":"New card! Added to collection","🎁 盲盒掉落：":"🎁 Blind box drop:","实时对战中":"Live battle","听发音，选出正确单词":"Listen and pick the right word","看中文选英文":"See the meaning, pick the English word","🎁 宝箱题 · 答对得 1 个道具":"🎁 Chest question · answer correctly to get 1 item","🛡️ 被对手护盾挡住":"🛡️ Blocked by opponent's shield","暴击":"Critical","🎁 宝箱题":"🎁 Chest question","⚡ 连对充能":"⚡ Combo charge","护盾":"Shield","挡下下一次伤害":"Blocks the next hit","双倍伤害":"Double damage","下一题答对伤害 ×2":"Next correct answer deals ×2 damage","冻结":"Freeze","对手暂停 3 秒":"Opponent pauses for 3 seconds","去掉两个错误选项":"Remove two wrong options","本题去掉 2 个错误选项":"Removes 2 wrong options this question","充能":"Charge","空道具槽":"Empty item slot","🛡️ 护盾生效":"🛡️ Shield active","⚔️ 下题 ×2":"⚔️ Next ×2","（种子袋满，已放进家园宝箱）":"(seed bag full — saved in a home chest)","道具槽已满，先用掉一个":"Item slots full — use one first","护盾已在生效中":"Shield already active","🛡️ 护盾已生效：挡下下一次伤害":"🛡️ Shield active: blocks the next hit","双倍已在生效中":"Double damage already active","⚔️ 下一题答对伤害 ×2":"⚔️ Next correct answer deals ×2 damage","❄️ 对手被冻结 3 秒":"❄️ Opponent frozen for 3 seconds","等下一题出现再用":"Wait for the next question","✂️ 去掉了两个错误选项":"✂️ Removed two wrong options","你被对手冻结 3 秒！":"You were frozen by your opponent for 3 seconds!","面试":"Interview","进阶":"Advanced","我":"Me","🛡️ 逆风补给：护盾已自动生效，挡下这一击":"🛡️ Comeback boost: shield activated automatically and blocked this hit","🛡️ 护盾挡住":"🛡️ Shield blocked","奇奇木桩":"Qiqi Dummy","不还手":"Doesn't fight back","我击倒了奇奇木桩":"I knocked out the Qiqi Dummy","来和我对打吗？":"Want to fight me?","答对":"Correct","最快一题":"Fastest question","最高连击":"Best combo","等待对手应战… 保持此页打开就能实时对战":"Waiting for an opponent… keep this page open to battle live","返回擂台":"Back to arena","我发起了单词闪电对决，来和我对打！":"I started a word Lightning Duel — want to fight me?","现在开始实时闪电对决？双方各按自己的水平出题。":"Start a live Lightning Duel now? Each side gets questions at their own level.","开始实时对战":"Start live battle","稍后":"Later","在线":"Online","对手已离开":"Opponent left","实时对战即将开始":"Live battle starting soon","加载挑战中…":"Loading challenge…","去擂台看看":"Go to the arena","还没有人应战":"No one has accepted yet","（发起人）":"(creator)","（我）":"(me)","击败擂主":"Beat the champion","被击败":"Defeated","已结束":"Ended","当前擂主":"Current champion","TA 的战绩已就绪":"Their result is ready","双方各按自己的水平出题，只比对错和速度":"Each side gets questions at their own level; only accuracy and speed count","正在查看对方是否在线…":"Checking if they're online…","这是你发起的挑战":"This is your challenge","我也发一张挑战卡":"I'll make a challenge card too","⚡ 对方在线 · 实时对战":"⚡ They're online · live battle","⚔️ 直接应战（免注册）":"⚔️ Accept directly (no sign-up)","⚔️ 应战（免注册）":"⚔️ Accept (no sign-up)","✅ 不用注册，打开就能玩":"✅ No sign-up needed — open and play","打完直接看结果":"See the result right after","同一套题、同样限时，打完直接看对比":"Same questions, same time limit — compare right after","⚔️ 应战记录":"⚔️ Challenge records","🏆 挑战排名":"🏆 Challenge ranking","逛逛单词擂台":"Explore the Word Arena","来和我单词闪电对决！":"Come duel me in a word Lightning Duel!","我在单词擂台等你应战！":"I'm waiting for you in the Word Arena!","对方在线":"Opponent online","对方不在线，也能直接挑战 TA":"They're offline, but you can still challenge them","实时连接失败，也可以直接挑战 TA":"Live connection failed — you can still challenge them","已邀请，等待对方接受…":"Invited — waiting for them to accept…","对方暂未接受，可以先直接挑战 TA":"They haven't accepted yet — you can challenge them directly first","对方正在对战中，可以先直接挑战 TA":"They're in a battle — you can challenge them directly first","对方稍后再战，可以先直接挑战 TA":"They'll play later — you can challenge them directly first","强胜弱少加分，弱胜强多加分（Elo）":"Beating stronger opponents earns more, beating weaker ones earns less (Elo)","以弱胜强":"Underdog win","还有谁敢来？":"Who else dares?","下次一定赢回来":"I'll win it back next time","🔥 复仇！发起我的闪电对决":"🔥 Revenge! Start my Lightning Duel","💾 保存海报":"💾 Save poster","看应战记录":"See challenge records","等待应战":"Waiting for challengers","擂主":"Champion","全部简单词":"All easy words","面试 + 进阶词":"Interview + advanced words","敢来吗？":"Dare to try?","好友不用注册就能应战，同一套 20 题、同样限时":"Friends can accept without signing up — same 20 questions, same time limit","查看挑战排名":"View challenge ranking","现在我是擂主！":"I'm the champion now!","你敢来吗？":"Do you dare?","🔥 复仇！换一套题发回去":"🔥 Revenge! Send one back with new questions","💾 保存战绩海报":"💾 Save result poster","🛡️ 护盾抵消了这次答错，继续爬！":"🛡️ Shield cancelled this wrong answer — keep climbing!","新纪录！你能超过我吗？":"New record! Can you beat me?","你能爬多高？":"How high can you climb?","再爬一次":"Climb again","全站一起来打 Boss！":"Everyone, come fight the Boss!","看全站进度":"See site progress","📝 本局还没答题":"📝 No answers this round","🎯 本局全部答对，没有错词":"🎯 All correct this round — no missed words","🔁 一键复习错词":"🔁 Review missed words","错词复习":"Missed word review","全部记住了！":"All remembered!","结算中…":"Scoring…","🎁 获得 1 个词卡盲盒！":"🎁 You got 1 word-card blind box!","去开盲盒":"Go open blind box","📤 发给好友":"📤 Send to friends","已复制，去微信粘贴给好友":"Copied — paste it to your friend on WeChat","复制下面的文字发给好友":"Copy the text below and send it to your friend","海报已保存（手机可长按图片保存）":"Poster saved (on mobile, long-press the image to save)","扫码来应战":"Scan to accept","单词擂台 · 免注册直接应战":"Word Arena · accept without signing up","免注册 · 打开就能玩":"No sign-up · open and play","邀请链接暂时不可用，请稍后再试":"Invite link unavailable right now, please try again later","我在单词擂台等你来战！":"I'm waiting for you in the Word Arena!","邀请链接无效":"Invalid invite link","进入擂台":"Enter arena","这是你自己的邀请链接，发给好友吧":"This is your own invite link — send it to friends","🥊 立即开始闪电对决":"🥊 Start a Lightning Duel now","对手：奇奇木桩":"Opponent: Qiqi Dummy","📝 先注册，保存战绩和奖励":"📝 Sign up first to save results and rewards","注册保存战绩":"Sign up to save your result","单词擂台 · TeamLingua":"Word Arena · TeamLingua","单词擂台":"Word Arena","奇奇":"Qiqi","连对 3 题充能":"Combo of 3 charges","战绩海报":"Result poster","挑战海报":"Challenge poster","无尽之塔海报":"Endless Tower poster","Boss 海报":"Boss poster","返回主站 TeamLingua":"Back to main site TeamLingua","秒":"sec","伤害":"damage","胜":"Win","败":"Loss","层":"floors","分":"points","我爬到第":"I reached floor","我对奇奇造成":"I dealt Qiqi","我对奇奇木桩打出":"I dealt the Qiqi Dummy","最高纪录":"Best"},"pat":[["^游客 ([A-Za-z0-9]+)$","Guest $1"],["^我赢了 ?(.*)$","I beat $1"],["^我挑战了 ?(.*)$","I challenged $1"],["^我对奇奇木桩打出 ?(.*) 伤害$","I dealt $1 damage to the Qiqi Dummy"],["^当前段位 · 段位分 (.*)$","Current rank · rating $1"],["^再得 (.*) 段位分升 (.*?) · (.*) 胜 (.*) 负$","Earn $1 rating points to reach $2 · $3 W $4 L"],["^题库：(.*?)（升到(.*?)解锁(.*?)）$","Word pool: $1 (reach $2 to unlock $3)"],["^题库：(.*)$","Word pool: $1"],["^连胜火焰 (.*) 天$","Win streak flame · $1 days"],["^答错即止 · 最高 (.*) 层$","One wrong answer ends it · best $1 floors"],["^👑 第 (.*) 层 · 你的纪录$","👑 Floor $1 · your best"],["^第 (.*) 层$","Floor $1"],["^第 (.*) 题$","Question $1"],["^最高纪录：第 (.*) 层$","Best: floor $1"],["^最高纪录 (.*) 层 · 题库上限：(.*)$","Best $1 floors · word pool up to: $2"],["^(.*) 层 · 题库上限：(.*)$","$1 floors · word pool up to: $2"],["^(.*) 层$","$1 floors"],["^本周 (.*) 人参战，已打掉 (.*) 血 · 奇奇已被击倒！$","This week $1 players joined and dealt $2 damage · Qiqi has been defeated!"],["^本周 (.*) 人参战，已打掉 (.*) 血$","This week $1 players joined and dealt $2 damage"],["^每周一重置 · 本周截止 (.*)月(.*)日$","Resets every Monday · this week ends $1/$2"],["^(.*) 血$","$1 HP"],["^🎁 盲盒 × (.*)$","🎁 Blind boxes × $1"],["^已获得「(.*)」纪念徽章$","Earned the “$1” commemorative badge"],["^我今天学了「(.*)」这个词。$","Today I learned the word “$1”."],["^🏅 集齐「(.*?)」，获得纪念徽章！$","🏅 Collected “$1” — commemorative badge earned!"],["^🌰 普通种子 \\+ ?(.*)$","🌰 Ordinary seeds + $1"],["^🌟 高级种子 \\+ ?(.*)$","🌟 Advanced seeds + $1"],["^✨ 稀有种子 \\+ ?(.*)$","✨ Rare seeds + $1"],["^🎁 宝箱题：(.*)$","🎁 Chest question: $1"],["^对手使用了 ?(.*)$","Opponent used $1"],["^⬆ 升级到「(.*?)」词$","⬆ Moved up to “$1” words"],["^⬇ 回到「(.*?)」词$","⬇ Back to “$1” words"],["^对手题目：(.*)$","Opponent's question: $1"],["^(.*) 题$","$1 questions"],["^(.*)）来应战了！$","$1) accepted your challenge!"],["^⏳ 剩 ?(.*)$","⏳ $1 left"],["^已有 (.*) 人应战$","$1 people accepted"],["^发起人：(.*)$","Creator: $1"],["^(.*)）发起闪电对决$","$1) started a Lightning Duel"],["^TA 的战绩：(.*) 秒击倒木桩$","Their result: knocked out the dummy in $1 sec"],["^TA 的战绩：(.*)$","Their result: $1"],["^· 双方各 (.*) 血$","· each side has $1 HP"],["^对手段位 ?(.*?) · 我的段位 ?(.*?) → 段位分 ?(.*)$","Opponent rank $1 · My rank $2 → rating $3"],["^我（(.*?)）击败了(.*)$","Me ($1) beat $2"],["^我击败了 ?(.*)$","I beat $1"],["^惜败 ?(.*)$","Narrow loss to $1"],["^段位分 \\+ ?(.*)$","Rating + $1"],["^段位分 ?(.*)$","Rating $1"],["^(.*) 分$","$1 points"],["^挑战卡 · ?(.*)$","Challenge card · $1"],["^(.*) / 20 题$","$1 / 20 questions"],["^单词擂台 · (.*)$","Word Arena · $1"],["^我在单词擂台（(.*?)）拿了 (.*) 分，敢来挑战吗？$","I scored $2 in the Word Arena ($1) — dare to challenge me?"],["^🧗 第 ?(.*) 层$","🧗 Floor $1"],["^我爬到第 ?(.*) 层$","I reached floor $1"],["^📕 本局错词（(.*)）$","📕 Missed words this round ($1)"],["^还有 (.*) 个词要再看看$","$1 words still to review"],["^(.*) 邀请你来单词擂台$","$1 invites you to the Word Arena"],["^对手：(.*) 的战绩$","Opponent: $1's result"],["^对手：(.*)$","Opponent: $1"],["^对奇奇木桩打出 ?(.*) 伤害$","dealt $1 damage to the Qiqi Dummy"],["^我对奇奇木桩打出 ?(.*)$","I dealt $1 to the Qiqi Dummy"],["^(.*) · 免注册直接玩$","$1 · play without signing up"],["^青铜 (.*)$","Bronze $1"],["^白银 (.*)$","Silver $1"],["^黄金 (.*)$","Gold $1"],["^铂金 (.*)$","Platinum $1"],["^钻石 (.*)$","Diamond $1"],["^王者 (.*)$","King $1"]],"rank":{"青铜":"Bronze","白银":"Silver","黄金":"Gold","铂金":"Platinum","钻石":"Diamond","王者":"King","简单词":"easy words","面试词":"interview words","进阶词":"advanced words","简单 + 面试词":"easy + interview words","简单 + 面试 + 进阶词":"easy + interview + advanced words"},"share":[["我在单词擂台等你来战！","I'm waiting for you in the Word Arena! "],["好友注册并完成第一次练习，你们各得 \\+50 积分和 1 个词卡盲盒","When a friend signs up and finishes a first practice, you each get +50 points and 1 word-card blind box"],["我发起了单词闪电对决，来和我对打！","I started a word Lightning Duel — want to fight me?"],["来和我单词闪电对决！","Come duel me in a word Lightning Duel!"],["我在单词擂台等你应战！","I'm waiting for you in the Word Arena!"],["全站一起来打 Boss！","Everyone, come fight the Boss!"],["新纪录！你能超过我吗？","New record! Can you beat me?"],["你能爬多高？","How high can you climb?"],["敢来吗？","Dare to try?"],["你敢来吗？","Do you dare?"],["分，敢来挑战吗？"," — dare to challenge me?"],["我在单词擂台（","In the Word Arena ("],["）拿了 "," ) I scored "],["单词擂台","Word Arena"]]},"es":{"exact":{"‹ 返回主站":"‹ Volver al sitio","⚔️ 单词":"⚔️ Palabras","擂台":"Arena","对战":"Duelo","无尽之塔":"Torre infinita","Boss":"Boss","我的词卡":"Mis tarjetas","青铜":"Bronce","白银":"Plata","黄金":"Oro","铂金":"Platino","钻石":"Diamante","王者":"Rey","连胜火焰":"Llama de racha","今天已点燃，明天继续":"Encendida hoy — sigue mañana","今天再打 1 局，火焰不灭":"Juega 1 partida más hoy para mantener la llama","每天打 1 局点燃火焰，断一天清零":"Juega 1 partida al día para encender la llama; si fallas un día, se reinicia","闪电对决":"Duelo relámpago","实时 PK · 打到对方归零":"PK en vivo · lucha hasta dejar al rival en cero","发起挑战卡":"Crear tarjeta de desafío","20 题 · 24 小时等人应战":"20 preguntas · 24 horas para que respondan","奇奇 Boss 战":"Batalla contra el Boss Qiqi","全站一起打 · 每天 3 次":"Todos juntos · 3 veces al día","🎯 段位相近的对手":"🎯 Rivales de rango similar","加载中…":"Cargando…","应战":"Aceptar","📨 邀请好友来擂台":"📨 Invita a amigos a la arena","好友注册并完成第一次练习，你们各得 +50 积分和 1 个词卡盲盒":"Cuando un amigo se registra y completa su primera práctica, ambos recibís +50 puntos y 1 caja sorpresa de tarjetas","（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）":"(«Primera práctica» significa una actividad de estudio tras registrarse: check-in, la pregunta diaria o repasar el cuaderno de palabras — cualquiera cuenta)","邀请":"Invitar","🏅 本周擂主榜":"🏅 Campeones de la semana","暂时没有段位相近的挑战，发起一个吧":"No hay rivales de rango similar ahora — crea uno","加载失败":"Error al cargar","本周还没有人上榜，打一局就能上榜":"Nadie en la tabla esta semana — juega una partida para entrar","按本周获得的段位分排名":"Ordenado por puntos de rango ganados esta semana","榜单加载失败":"No se pudo cargar la clasificación","难度 ↑ 中级":"Dificultad ↑ Intermedio","难度 ↑ 高级":"Dificultad ↑ Avanzado","答错一题即结束 · 越往上越难、限时越短 · 第 10 层起可得盲盒":"Un fallo termina la subida · los pisos altos son más difíciles y con menos tiempo · cajas sorpresa desde el piso 10","🧗 开始闯塔":"🧗 Empezar a subir","🏔️ 无尽之塔排行榜":"🏔️ Clasificación de la Torre infinita","按最高层数排名":"Ordenado por piso más alto","还没有人上榜，来创造第一个纪录":"Nadie en la tabla aún — marca el primer récord","奇奇 · 词汇魔王":"Qiqi · Señor de las palabras","本周还没有人出手，你来打第一刀":"Nadie ha atacado esta semana — da el primer golpe","⚔️ 本周伤害榜":"⚔️ Daño de la semana","我本周伤害":"Mi daño esta semana","今日入场券":"Entradas de hoy","今天 3 次已用完":"Las 3 usadas hoy","⚔️ 进场挑战（20 题）":"⚔️ Entrar a la batalla (20 preguntas)","本周还没有人对奇奇造成伤害":"Nadie ha dañado a Qiqi esta semana","赢下对战 / 挑战卡、爬到 10 层、单次 Boss 伤害 ≥100 可得盲盒":"Gana un duelo / tarjeta de desafío, llega al piso 10 o haz ≥100 de daño al Boss en una batalla para ganar una caja sorpresa","开盲盒":"Abrir caja sorpresa","👑 会员加成已生效":"👑 Bonificación de miembro activa","👑 会员抽到稀有卡、传说卡的概率更高":"👑 Los miembros tienen más probabilidad de tarjetas raras y legendarias","开通会员":"Hazte miembro","🏅 集齐整套可获得纪念徽章":"🏅 Completa todo el set para ganar una insignia conmemorativa","📕 我的错词":"📕 Mis palabras falladas","注册登录后可查看对战中答错的词":"Regístrate para ver las palabras que fallaste en los duelos","还没有错词，继续保持":"Aún no hay palabras falladas — ¡sigue así!","游客战绩只存在这台设备。注册后可保存战绩、查看错词、保留段位":"Los resultados de invitado solo se guardan en este dispositivo. Regístrate para guardar resultados, ver palabras falladas y conservar tu rango","注册 / 登录":"Registrarse / Iniciar sesión","🥊 发起闪电对决":"🥊 Iniciar un duelo relámpago","先和「奇奇木桩」打一局，留下你的战绩。":"Juega primero contra el «Muñeco Qiqi» para registrar tu resultado.","好友打开链接时：你在线就实时对战，不在线时好友也能直接挑战你。":"Cuando un amigo abre el enlace: si estás en línea, lucháis en vivo; si no, igual puede desafiarte directamente.","双方各按自己的水平出题，只比对错和速度。":"Cada uno recibe preguntas de su propio nivel; solo cuentan los aciertos y la velocidad.","开始挑战":"Empezar desafío","取消":"Cancelar","📨 发起挑战卡":"📨 Crear tarjeta de desafío","选难度：好友会做同一套 20 题":"Elige dificultad: tus amigos recibirán las mismas 20 preguntas","简单":"Fácil","普通":"Normal","困难":"Difícil","（全部简单词）":"(todas palabras fáciles)","（简单 + 面试词）":"(fáciles + de entrevista)","（面试 + 进阶词）":"(de entrevista + avanzadas)","📚 面试开场":"📚 Inicio de entrevista","📚 职场能力":"📚 Habilidades laborales","📚 谈薪入职":"📚 Salario e incorporación","📚 交通出行":"📚 Transporte","📚 生活日常":"📚 Vida diaria","📚 情绪性格":"📚 Emociones y personalidad","📚 饮食餐厅":"📚 Comida y restaurantes","📚 购物消费":"📚 Compras","📚 医疗健康":"📚 Salud y medicina","📚 校园学习":"📚 Escuela y estudio","📚 社交礼貌":"📚 Social y cortesía","面试开场":"Inicio de entrevista","职场能力":"Habilidades laborales","谈薪入职":"Salario e incorporación","交通出行":"Transporte","生活日常":"Vida diaria","情绪性格":"Emociones y personalidad","饮食餐厅":"Comida y restaurantes","购物消费":"Compras","医疗健康":"Salud y medicina","校园学习":"Escuela y estudio","社交礼貌":"Social y cortesía","已是最高段位":"Ya estás en el rango más alto","今天 3 次 Boss 战已用完，明天再来":"Ya usaste las 3 batallas contra el Boss de hoy — vuelve mañana","这张挑战卡已过期（24 小时）":"Esta tarjeta de desafío ha caducado (24 horas)","挑战不存在":"Desafío no encontrado","没有可开的盲盒":"No hay cajas sorpresa para abrir","今天发起的挑战太多了，明天再来":"Has creado demasiados desafíos hoy — vuelve mañana","登录后才能查看错词":"Inicia sesión para ver las palabras falladas","网络开小差了，请重试":"Fallo de red, inténtalo de nuevo","游客":"Invitado","🔊 听发音":"🔊 Escuchar","收起":"Cerrar","重复卡 · 已收入图鉴":"Tarjeta repetida · añadida a la colección","新卡！已收入图鉴":"¡Tarjeta nueva! Añadida a la colección","🎁 盲盒掉落：":"🎁 Caja sorpresa:","实时对战中":"Duelo en vivo","听发音，选出正确单词":"Escucha y elige la palabra correcta","看中文选英文":"Mira el significado y elige la palabra en inglés","🎁 宝箱题 · 答对得 1 个道具":"🎁 Pregunta cofre · acierta para ganar 1 objeto","🛡️ 被对手护盾挡住":"🛡️ Bloqueado por el escudo del rival","暴击":"Crítico","🎁 宝箱题":"🎁 Pregunta cofre","⚡ 连对充能":"⚡ Carga por combo","护盾":"Escudo","挡下下一次伤害":"Bloquea el siguiente golpe","双倍伤害":"Daño doble","下一题答对伤害 ×2":"El siguiente acierto hace ×2 de daño","冻结":"Congelar","对手暂停 3 秒":"El rival se detiene 3 segundos","去掉两个错误选项":"Quitar dos opciones incorrectas","本题去掉 2 个错误选项":"Quita 2 opciones incorrectas en esta pregunta","充能":"Carga","空道具槽":"Ranura de objeto vacía","🛡️ 护盾生效":"🛡️ Escudo activo","⚔️ 下题 ×2":"⚔️ Siguiente ×2","（种子袋满，已放进家园宝箱）":"(bolsa de semillas llena — guardadas en un cofre del hogar)","道具槽已满，先用掉一个":"Ranuras llenas — usa uno primero","护盾已在生效中":"El escudo ya está activo","🛡️ 护盾已生效：挡下下一次伤害":"🛡️ Escudo activo: bloquea el siguiente golpe","双倍已在生效中":"El daño doble ya está activo","⚔️ 下一题答对伤害 ×2":"⚔️ El siguiente acierto hace ×2 de daño","❄️ 对手被冻结 3 秒":"❄️ Rival congelado 3 segundos","等下一题出现再用":"Espera a la siguiente pregunta","✂️ 去掉了两个错误选项":"✂️ Se quitaron dos opciones incorrectas","你被对手冻结 3 秒！":"¡Tu rival te congeló 3 segundos!","面试":"Entrevista","进阶":"Avanzado","我":"Yo","🛡️ 逆风补给：护盾已自动生效，挡下这一击":"🛡️ Impulso de remontada: el escudo se activó solo y bloqueó este golpe","🛡️ 护盾挡住":"🛡️ El escudo bloqueó","奇奇木桩":"Muñeco Qiqi","不还手":"No contraataca","我击倒了奇奇木桩":"Derribé al Muñeco Qiqi","来和我对打吗？":"¿Quieres pelear conmigo?","答对":"Aciertos","最快一题":"Pregunta más rápida","最高连击":"Mejor combo","等待对手应战… 保持此页打开就能实时对战":"Esperando rival… mantén esta página abierta para luchar en vivo","返回擂台":"Volver a la arena","我发起了单词闪电对决，来和我对打！":"Empecé un duelo relámpago de palabras — ¿quieres pelear conmigo?","现在开始实时闪电对决？双方各按自己的水平出题。":"¿Empezar ahora un duelo relámpago en vivo? Cada uno recibe preguntas de su nivel.","开始实时对战":"Empezar duelo en vivo","稍后":"Más tarde","在线":"En línea","对手已离开":"El rival se fue","实时对战即将开始":"El duelo en vivo empieza pronto","加载挑战中…":"Cargando desafío…","去擂台看看":"Ir a la arena","还没有人应战":"Nadie ha aceptado aún","（发起人）":"(creador)","（我）":"(yo)","击败擂主":"Venció al campeón","被击败":"Derrotado","已结束":"Terminado","当前擂主":"Campeón actual","TA 的战绩已就绪":"Su resultado está listo","双方各按自己的水平出题，只比对错和速度":"Cada uno recibe preguntas de su propio nivel; solo cuentan los aciertos y la velocidad","正在查看对方是否在线…":"Comprobando si está en línea…","这是你发起的挑战":"Este es tu desafío","我也发一张挑战卡":"Yo también creo una tarjeta de desafío","⚡ 对方在线 · 实时对战":"⚡ Está en línea · duelo en vivo","⚔️ 直接应战（免注册）":"⚔️ Aceptar directamente (sin registro)","⚔️ 应战（免注册）":"⚔️ Aceptar (sin registro)","✅ 不用注册，打开就能玩":"✅ Sin registro — abre y juega","打完直接看结果":"Mira el resultado al terminar","同一套题、同样限时，打完直接看对比":"Mismas preguntas, mismo tiempo — compara al terminar","⚔️ 应战记录":"⚔️ Registro de desafíos","🏆 挑战排名":"🏆 Clasificación del desafío","逛逛单词擂台":"Explorar la Arena de palabras","来和我单词闪电对决！":"¡Ven a un duelo relámpago de palabras conmigo!","我在单词擂台等你应战！":"¡Te espero en la Arena de palabras!","对方在线":"Rival en línea","对方不在线，也能直接挑战 TA":"No está en línea, pero igual puedes desafiarlo","实时连接失败，也可以直接挑战 TA":"Falló la conexión en vivo — igual puedes desafiarlo","已邀请，等待对方接受…":"Invitado — esperando que acepte…","对方暂未接受，可以先直接挑战 TA":"Aún no acepta — puedes desafiarlo directamente primero","对方正在对战中，可以先直接挑战 TA":"Está en un duelo — puedes desafiarlo directamente primero","对方稍后再战，可以先直接挑战 TA":"Jugará más tarde — puedes desafiarlo directamente primero","强胜弱少加分，弱胜强多加分（Elo）":"Ganar a rivales más fuertes da más puntos; ganar a más débiles da menos (Elo)","以弱胜强":"Victoria sorpresa","还有谁敢来？":"¿Quién más se atreve?","下次一定赢回来":"La próxima vez lo recuperaré","🔥 复仇！发起我的闪电对决":"🔥 ¡Revancha! Iniciar mi duelo relámpago","💾 保存海报":"💾 Guardar póster","看应战记录":"Ver registro de desafíos","等待应战":"Esperando rivales","擂主":"Campeón","全部简单词":"Todas palabras fáciles","面试 + 进阶词":"Entrevista + avanzadas","敢来吗？":"¿Te atreves?","好友不用注册就能应战，同一套 20 题、同样限时":"Tus amigos pueden aceptar sin registrarse — mismas 20 preguntas, mismo tiempo","查看挑战排名":"Ver clasificación del desafío","现在我是擂主！":"¡Ahora soy el campeón!","你敢来吗？":"¿Te atreves?","🔥 复仇！换一套题发回去":"🔥 ¡Revancha! Devuélvele uno con preguntas nuevas","💾 保存战绩海报":"💾 Guardar póster de resultado","🛡️ 护盾抵消了这次答错，继续爬！":"🛡️ El escudo anuló este fallo — ¡sigue subiendo!","新纪录！你能超过我吗？":"¡Nuevo récord! ¿Puedes superarme?","你能爬多高？":"¿Hasta dónde puedes subir?","再爬一次":"Subir otra vez","全站一起来打 Boss！":"¡Vengan todos a luchar contra el Boss!","看全站进度":"Ver progreso del sitio","📝 本局还没答题":"📝 Sin respuestas en esta ronda","🎯 本局全部答对，没有错词":"🎯 Todo correcto esta ronda — sin palabras falladas","🔁 一键复习错词":"🔁 Repasar palabras falladas","错词复习":"Repaso de palabras falladas","全部记住了！":"¡Todas recordadas!","结算中…":"Calculando…","🎁 获得 1 个词卡盲盒！":"🎁 ¡Ganaste 1 caja sorpresa de tarjetas!","去开盲盒":"Ir a abrir la caja","📤 发给好友":"📤 Enviar a amigos","已复制，去微信粘贴给好友":"Copiado — pégalo a tu amigo en WeChat","复制下面的文字发给好友":"Copia el texto de abajo y envíaselo a tu amigo","海报已保存（手机可长按图片保存）":"Póster guardado (en el móvil, mantén pulsada la imagen para guardar)","扫码来应战":"Escanea para aceptar","单词擂台 · 免注册直接应战":"Arena de palabras · acepta sin registrarte","免注册 · 打开就能玩":"Sin registro · abre y juega","邀请链接暂时不可用，请稍后再试":"El enlace de invitación no está disponible, inténtalo más tarde","我在单词擂台等你来战！":"¡Te espero en la Arena de palabras!","邀请链接无效":"Enlace de invitación no válido","进入擂台":"Entrar en la arena","这是你自己的邀请链接，发给好友吧":"Este es tu propio enlace de invitación — envíalo a tus amigos","🥊 立即开始闪电对决":"🥊 Empezar un duelo relámpago ahora","对手：奇奇木桩":"Rival: Muñeco Qiqi","📝 先注册，保存战绩和奖励":"📝 Regístrate primero para guardar resultados y recompensas","注册保存战绩":"Regístrate para guardar tu resultado","单词擂台 · TeamLingua":"Arena de palabras · TeamLingua","单词擂台":"Arena de palabras","奇奇":"Qiqi","连对 3 题充能":"Un combo de 3 carga","战绩海报":"Póster de resultado","挑战海报":"Póster de desafío","无尽之塔海报":"Póster de la Torre infinita","Boss 海报":"Póster del Boss","返回主站 TeamLingua":"Volver al sitio TeamLingua","秒":"s","伤害":"daño","胜":"Victoria","败":"Derrota","层":"pisos","分":"puntos","我爬到第":"Llegué al piso","我对奇奇造成":"Le hice a Qiqi","我对奇奇木桩打出":"Le hice al Muñeco Qiqi","最高纪录":"Mejor"},"pat":[["^游客 ([A-Za-z0-9]+)$","Invitado $1"],["^我赢了 ?(.*)$","Vencí a $1"],["^我挑战了 ?(.*)$","Desafié a $1"],["^我对奇奇木桩打出 ?(.*) 伤害$","Le hice $1 de daño al Muñeco Qiqi"],["^当前段位 · 段位分 (.*)$","Rango actual · puntuación $1"],["^再得 (.*) 段位分升 (.*?) · (.*) 胜 (.*) 负$","Consigue $1 puntos de rango para llegar a $2 · $3 V $4 D"],["^题库：(.*?)（升到(.*?)解锁(.*?)）$","Banco de palabras: $1 (llega a $2 para desbloquear $3)"],["^题库：(.*)$","Banco de palabras: $1"],["^连胜火焰 (.*) 天$","Llama de racha · $1 días"],["^答错即止 · 最高 (.*) 层$","Un fallo termina la subida · mejor $1 pisos"],["^👑 第 (.*) 层 · 你的纪录$","👑 Piso $1 · tu récord"],["^第 (.*) 层$","Piso $1"],["^第 (.*) 题$","Pregunta $1"],["^最高纪录：第 (.*) 层$","Mejor: piso $1"],["^最高纪录 (.*) 层 · 题库上限：(.*)$","Mejor $1 pisos · banco de palabras hasta: $2"],["^(.*) 层 · 题库上限：(.*)$","$1 pisos · banco de palabras hasta: $2"],["^(.*) 层$","$1 pisos"],["^本周 (.*) 人参战，已打掉 (.*) 血 · 奇奇已被击倒！$","Esta semana $1 jugadores participaron e hicieron $2 de daño · ¡Qiqi fue derrotado!"],["^本周 (.*) 人参战，已打掉 (.*) 血$","Esta semana $1 jugadores participaron e hicieron $2 de daño"],["^每周一重置 · 本周截止 (.*)月(.*)日$","Se reinicia cada lunes · esta semana termina el $2/$1"],["^(.*) 血$","$1 HP"],["^🎁 盲盒 × (.*)$","🎁 Cajas sorpresa × $1"],["^已获得「(.*)」纪念徽章$","Conseguiste la insignia conmemorativa “$1”"],["^我今天学了「(.*)」这个词。$","Hoy aprendí la palabra “$1”."],["^🏅 集齐「(.*?)」，获得纪念徽章！$","🏅 Completaste “$1” — ¡insignia conmemorativa conseguida!"],["^🌰 普通种子 \\+ ?(.*)$","🌰 Semillas normales + $1"],["^🌟 高级种子 \\+ ?(.*)$","🌟 Semillas avanzadas + $1"],["^✨ 稀有种子 \\+ ?(.*)$","✨ Semillas raras + $1"],["^🎁 宝箱题：(.*)$","🎁 Pregunta cofre: $1"],["^对手使用了 ?(.*)$","El rival usó $1"],["^⬆ 升级到「(.*?)」词$","⬆ Subiste a palabras “$1”"],["^⬇ 回到「(.*?)」词$","⬇ Volviste a “$1”"],["^对手题目：(.*)$","Pregunta del rival: $1"],["^(.*) 题$","$1 preguntas"],["^(.*)）来应战了！$","$1) ¡aceptó tu desafío!"],["^⏳ 剩 ?(.*)$","⏳ Quedan $1"],["^已有 (.*) 人应战$","$1 personas aceptaron"],["^发起人：(.*)$","Creador: $1"],["^(.*)）发起闪电对决$","$1) inició un duelo relámpago"],["^TA 的战绩：(.*) 秒击倒木桩$","Su resultado: derribó al muñeco en $1 s"],["^TA 的战绩：(.*)$","Su resultado: $1"],["^· 双方各 (.*) 血$","· cada lado tiene $1 HP"],["^对手段位 ?(.*?) · 我的段位 ?(.*?) → 段位分 ?(.*)$","Rango rival $1 · Mi rango $2 → puntuación $3"],["^我（(.*?)）击败了(.*)$","Yo ($1) vencí a $2"],["^我击败了 ?(.*)$","Vencí a $1"],["^惜败 ?(.*)$","Derrota ajustada ante $1"],["^段位分 \\+ ?(.*)$","Puntuación + $1"],["^段位分 ?(.*)$","Puntuación $1"],["^(.*) 分$","$1 puntos"],["^挑战卡 · ?(.*)$","Tarjeta de desafío · $1"],["^(.*) / 20 题$","$1 / 20 preguntas"],["^单词擂台 · (.*)$","Arena de palabras · $1"],["^我在单词擂台（(.*?)）拿了 (.*) 分，敢来挑战吗？$","Conseguí $2 en la Arena de palabras ($1) — ¿te atreves a desafiarme?"],["^🧗 第 ?(.*) 层$","🧗 Piso $1"],["^我爬到第 ?(.*) 层$","Llegué al piso $1"],["^📕 本局错词（(.*)）$","📕 Palabras falladas en esta ronda ($1)"],["^还有 (.*) 个词要再看看$","Quedan $1 palabras por repasar"],["^(.*) 邀请你来单词擂台$","$1 te invita a la Arena de palabras"],["^对手：(.*) 的战绩$","Rival: resultado de $1"],["^对手：(.*)$","Rival: $1"],["^对奇奇木桩打出 ?(.*) 伤害$","hizo $1 de daño al Muñeco Qiqi"],["^我对奇奇木桩打出 ?(.*)$","Le hice $1 al Muñeco Qiqi"],["^(.*) · 免注册直接玩$","$1 · juega sin registrarte"],["^青铜 (.*)$","Bronce $1"],["^白银 (.*)$","Plata $1"],["^黄金 (.*)$","Oro $1"],["^铂金 (.*)$","Platino $1"],["^钻石 (.*)$","Diamante $1"],["^王者 (.*)$","Rey $1"]],"rank":{"青铜":"Bronce","白银":"Plata","黄金":"Oro","铂金":"Platino","钻石":"Diamante","王者":"Rey","简单词":"palabras fáciles","面试词":"palabras de entrevista","进阶词":"palabras avanzadas","简单 + 面试词":"fáciles + de entrevista","简单 + 面试 + 进阶词":"fáciles + de entrevista + avanzadas"},"share":[["我在单词擂台等你来战！","¡Te espero en la Arena de palabras! "],["好友注册并完成第一次练习，你们各得 \\+50 积分和 1 个词卡盲盒","Cuando un amigo se registra y completa su primera práctica, ambos recibís +50 puntos y 1 caja sorpresa de tarjetas"],["我发起了单词闪电对决，来和我对打！","Empecé un duelo relámpago de palabras — ¿quieres pelear conmigo?"],["来和我单词闪电对决！","¡Ven a un duelo relámpago de palabras conmigo!"],["我在单词擂台等你应战！","¡Te espero en la Arena de palabras!"],["全站一起来打 Boss！","¡Vengan todos a luchar contra el Boss!"],["新纪录！你能超过我吗？","¡Nuevo récord! ¿Puedes superarme?"],["你能爬多高？","¿Hasta dónde puedes subir?"],["敢来吗？","¿Te atreves?"],["你敢来吗？","¿Te atreves?"],["分，敢来挑战吗？"," — ¿te atreves a desafiarme?"],["我在单词擂台（","En la Arena de palabras ("],["）拿了 "," ) conseguí "],["单词擂台","Arena de palabras"]]},"vi":{"exact":{"‹ 返回主站":"‹ Về trang chính","⚔️ 单词":"⚔️ Từ vựng","擂台":"Đấu trường","对战":"Đối chiến","无尽之塔":"Tháp vô tận","Boss":"Boss","我的词卡":"Thẻ từ của tôi","青铜":"Đồng","白银":"Bạc","黄金":"Vàng","铂金":"Bạch kim","钻石":"Kim cương","王者":"Vua","连胜火焰":"Ngọn lửa chuỗi thắng","今天已点燃，明天继续":"Hôm nay đã thắp — mai tiếp tục","今天再打 1 局，火焰不灭":"Chơi thêm 1 trận hôm nay để giữ lửa","每天打 1 局点燃火焰，断一天清零":"Mỗi ngày chơi 1 trận để thắp lửa; bỏ một ngày là lửa tắt","闪电对决":"Đấu chớp nhoáng","实时 PK · 打到对方归零":"PK trực tiếp · đánh đến khi đối thủ về 0","发起挑战卡":"Tạo thẻ thách đấu","20 题 · 24 小时等人应战":"20 câu · 24 giờ chờ người nhận đấu","奇奇 Boss 战":"Trận Boss Qiqi","全站一起打 · 每天 3 次":"Cả trang cùng đánh · 3 lần mỗi ngày","🎯 段位相近的对手":"🎯 Đối thủ gần hạng của bạn","加载中…":"Đang tải…","应战":"Nhận đấu","📨 邀请好友来擂台":"📨 Mời bạn bè đến đấu trường","好友注册并完成第一次练习，你们各得 +50 积分和 1 个词卡盲盒":"Khi bạn bè đăng ký và hoàn thành bài luyện đầu tiên, cả hai đều được +50 điểm và 1 hộp mù thẻ từ","（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）":"(“Bài luyện đầu tiên” nghĩa là một hoạt động học sau khi đăng ký: điểm danh, câu hỏi hằng ngày hoặc ôn sổ từ — chỉ cần một)","邀请":"Mời","🏅 本周擂主榜":"🏅 Bảng quán quân tuần này","暂时没有段位相近的挑战，发起一个吧":"Hiện không có đối thủ gần hạng — hãy tạo một trận","加载失败":"Tải thất bại","本周还没有人上榜，打一局就能上榜":"Tuần này chưa ai lên bảng — chơi một trận để lên bảng","按本周获得的段位分排名":"Xếp theo điểm hạng kiếm được tuần này","榜单加载失败":"Không tải được bảng xếp hạng","难度 ↑ 中级":"Độ khó ↑ Trung cấp","难度 ↑ 高级":"Độ khó ↑ Cao cấp","答错一题即结束 · 越往上越难、限时越短 · 第 10 层起可得盲盒":"Sai một câu là kết thúc · càng lên cao càng khó, thời gian càng ngắn · từ tầng 10 có thể nhận hộp mù","🧗 开始闯塔":"🧗 Bắt đầu leo tháp","🏔️ 无尽之塔排行榜":"🏔️ Bảng xếp hạng Tháp vô tận","按最高层数排名":"Xếp theo tầng cao nhất","还没有人上榜，来创造第一个纪录":"Chưa ai lên bảng — hãy lập kỷ lục đầu tiên","奇奇 · 词汇魔王":"Qiqi · Chúa tể từ vựng","本周还没有人出手，你来打第一刀":"Tuần này chưa ai ra tay — hãy đánh đòn đầu tiên","⚔️ 本周伤害榜":"⚔️ Bảng sát thương tuần này","我本周伤害":"Sát thương của tôi tuần này","今日入场券":"Vé vào hôm nay","今天 3 次已用完":"Hôm nay đã dùng hết 3 lượt","⚔️ 进场挑战（20 题）":"⚔️ Vào trận (20 câu)","本周还没有人对奇奇造成伤害":"Tuần này chưa ai gây sát thương cho Qiqi","赢下对战 / 挑战卡、爬到 10 层、单次 Boss 伤害 ≥100 可得盲盒":"Thắng một trận đấu / thẻ thách đấu, lên tầng 10, hoặc gây ≥100 sát thương Boss trong một trận để nhận hộp mù","开盲盒":"Mở hộp mù","👑 会员加成已生效":"👑 Đã áp dụng thưởng hội viên","👑 会员抽到稀有卡、传说卡的概率更高":"👑 Hội viên có cơ hội cao hơn nhận thẻ hiếm và huyền thoại","开通会员":"Đăng ký hội viên","🏅 集齐整套可获得纪念徽章":"🏅 Sưu tập đủ bộ để nhận huy hiệu kỷ niệm","📕 我的错词":"📕 Từ sai của tôi","注册登录后可查看对战中答错的词":"Đăng ký để xem các từ bạn trả lời sai trong trận","还没有错词，继续保持":"Chưa có từ sai — tiếp tục phát huy","游客战绩只存在这台设备。注册后可保存战绩、查看错词、保留段位":"Kết quả của khách chỉ lưu trên thiết bị này. Đăng ký để lưu kết quả, xem từ sai và giữ hạng","注册 / 登录":"Đăng ký / Đăng nhập","🥊 发起闪电对决":"🥊 Bắt đầu đấu chớp nhoáng","先和「奇奇木桩」打一局，留下你的战绩。":"Hãy đấu một trận với “Hình nộm Qiqi” trước để lưu kết quả của bạn.","好友打开链接时：你在线就实时对战，不在线时好友也能直接挑战你。":"Khi bạn bè mở liên kết: nếu bạn đang online thì đấu trực tiếp; nếu không, họ vẫn có thể thách đấu bạn trực tiếp.","双方各按自己的水平出题，只比对错和速度。":"Mỗi bên nhận câu hỏi theo trình độ của mình; chỉ tính đúng sai và tốc độ.","开始挑战":"Bắt đầu thách đấu","取消":"Hủy","📨 发起挑战卡":"📨 Tạo thẻ thách đấu","选难度：好友会做同一套 20 题":"Chọn độ khó: bạn bè sẽ làm cùng 20 câu","简单":"Dễ","普通":"Thường","困难":"Khó","（全部简单词）":"(toàn từ dễ)","（简单 + 面试词）":"(từ dễ + từ phỏng vấn)","（面试 + 进阶词）":"(từ phỏng vấn + từ nâng cao)","📚 面试开场":"📚 Mở đầu phỏng vấn","📚 职场能力":"📚 Năng lực công sở","📚 谈薪入职":"📚 Lương và nhận việc","📚 交通出行":"📚 Đi lại","📚 生活日常":"📚 Đời sống hằng ngày","📚 情绪性格":"📚 Cảm xúc và tính cách","📚 饮食餐厅":"📚 Ăn uống nhà hàng","📚 购物消费":"📚 Mua sắm","📚 医疗健康":"📚 Y tế sức khỏe","📚 校园学习":"📚 Trường học","📚 社交礼貌":"📚 Giao tiếp lịch sự","面试开场":"Mở đầu phỏng vấn","职场能力":"Năng lực công sở","谈薪入职":"Lương và nhận việc","交通出行":"Đi lại","生活日常":"Đời sống hằng ngày","情绪性格":"Cảm xúc và tính cách","饮食餐厅":"Ăn uống nhà hàng","购物消费":"Mua sắm","医疗健康":"Y tế sức khỏe","校园学习":"Trường học","社交礼貌":"Giao tiếp lịch sự","已是最高段位":"Đã ở hạng cao nhất","今天 3 次 Boss 战已用完，明天再来":"Hôm nay đã dùng hết 3 trận Boss — mai quay lại nhé","这张挑战卡已过期（24 小时）":"Thẻ thách đấu này đã hết hạn (24 giờ)","挑战不存在":"Không tìm thấy thử thách","没有可开的盲盒":"Không có hộp mù để mở","今天发起的挑战太多了，明天再来":"Hôm nay bạn đã tạo quá nhiều thử thách — mai quay lại nhé","登录后才能查看错词":"Đăng nhập để xem từ sai","网络开小差了，请重试":"Mạng gặp sự cố, vui lòng thử lại","游客":"Khách","🔊 听发音":"🔊 Nghe","收起":"Đóng","重复卡 · 已收入图鉴":"Thẻ trùng · đã thêm vào bộ sưu tập","新卡！已收入图鉴":"Thẻ mới! Đã thêm vào bộ sưu tập","🎁 盲盒掉落：":"🎁 Hộp mù rơi ra:","实时对战中":"Đang đấu trực tiếp","听发音，选出正确单词":"Nghe và chọn từ đúng","看中文选英文":"Xem nghĩa, chọn từ tiếng Anh","🎁 宝箱题 · 答对得 1 个道具":"🎁 Câu hỏi rương · trả lời đúng nhận 1 vật phẩm","🛡️ 被对手护盾挡住":"🛡️ Bị khiên của đối thủ chặn","暴击":"Chí mạng","🎁 宝箱题":"🎁 Câu hỏi rương","⚡ 连对充能":"⚡ Nạp bằng combo","护盾":"Khiên","挡下下一次伤害":"Chặn đòn tiếp theo","双倍伤害":"Sát thương gấp đôi","下一题答对伤害 ×2":"Câu đúng tiếp theo gây sát thương ×2","冻结":"Đóng băng","对手暂停 3 秒":"Đối thủ dừng 3 giây","去掉两个错误选项":"Loại hai đáp án sai","本题去掉 2 个错误选项":"Loại 2 đáp án sai ở câu này","充能":"Nạp","空道具槽":"Ô vật phẩm trống","🛡️ 护盾生效":"🛡️ Khiên đang bật","⚔️ 下题 ×2":"⚔️ Câu sau ×2","（种子袋满，已放进家园宝箱）":"(túi hạt giống đầy — đã cất vào rương khu vườn)","道具槽已满，先用掉一个":"Ô vật phẩm đã đầy — hãy dùng một cái trước","护盾已在生效中":"Khiên đã đang bật","🛡️ 护盾已生效：挡下下一次伤害":"🛡️ Khiên đang bật: chặn đòn tiếp theo","双倍已在生效中":"Sát thương gấp đôi đã đang bật","⚔️ 下一题答对伤害 ×2":"⚔️ Câu đúng tiếp theo gây sát thương ×2","❄️ 对手被冻结 3 秒":"❄️ Đối thủ bị đóng băng 3 giây","等下一题出现再用":"Hãy đợi câu tiếp theo xuất hiện","✂️ 去掉了两个错误选项":"✂️ Đã loại hai đáp án sai","你被对手冻结 3 秒！":"Bạn bị đối thủ đóng băng 3 giây!","面试":"Phỏng vấn","进阶":"Nâng cao","我":"Tôi","🛡️ 逆风补给：护盾已自动生效，挡下这一击":"🛡️ Tiếp sức khi bị ép: khiên tự bật và chặn đòn này","🛡️ 护盾挡住":"🛡️ Khiên đã chặn","奇奇木桩":"Hình nộm Qiqi","不还手":"Không đánh trả","我击倒了奇奇木桩":"Tôi đã hạ Hình nộm Qiqi","来和我对打吗？":"Dám đấu với tôi không?","答对":"Đúng","最快一题":"Câu nhanh nhất","最高连击":"Combo cao nhất","等待对手应战… 保持此页打开就能实时对战":"Đang chờ đối thủ… giữ trang này mở để đấu trực tiếp","返回擂台":"Về đấu trường","我发起了单词闪电对决，来和我对打！":"Tôi đã mở một trận đấu chớp nhoáng từ vựng — dám đấu với tôi không?","现在开始实时闪电对决？双方各按自己的水平出题。":"Bắt đầu đấu chớp nhoáng trực tiếp ngay? Mỗi bên nhận câu hỏi theo trình độ của mình.","开始实时对战":"Bắt đầu đấu trực tiếp","稍后":"Để sau","在线":"Online","对手已离开":"Đối thủ đã rời đi","实时对战即将开始":"Trận đấu trực tiếp sắp bắt đầu","加载挑战中…":"Đang tải thử thách…","去擂台看看":"Đến đấu trường","还没有人应战":"Chưa ai nhận đấu","（发起人）":"(người tạo)","（我）":"(tôi)","击败擂主":"Đánh bại quán quân","被击败":"Bị đánh bại","已结束":"Đã kết thúc","当前擂主":"Quán quân hiện tại","TA 的战绩已就绪":"Kết quả của họ đã sẵn sàng","双方各按自己的水平出题，只比对错和速度":"Mỗi bên nhận câu hỏi theo trình độ của mình; chỉ tính đúng sai và tốc độ","正在查看对方是否在线…":"Đang kiểm tra họ có online không…","这是你发起的挑战":"Đây là thử thách của bạn","我也发一张挑战卡":"Tôi cũng tạo một thẻ thách đấu","⚡ 对方在线 · 实时对战":"⚡ Đối thủ online · đấu trực tiếp","⚔️ 直接应战（免注册）":"⚔️ Nhận đấu ngay (không cần đăng ký)","⚔️ 应战（免注册）":"⚔️ Nhận đấu (không cần đăng ký)","✅ 不用注册，打开就能玩":"✅ Không cần đăng ký — mở là chơi","打完直接看结果":"Đấu xong xem kết quả ngay","同一套题、同样限时，打完直接看对比":"Cùng bộ câu hỏi, cùng thời gian — đấu xong so sánh ngay","⚔️ 应战记录":"⚔️ Lịch sử nhận đấu","🏆 挑战排名":"🏆 Xếp hạng thử thách","逛逛单词擂台":"Dạo quanh Đấu trường từ vựng","来和我单词闪电对决！":"Đến đấu chớp nhoáng từ vựng với tôi nào!","我在单词擂台等你应战！":"Tôi đang chờ bạn ở Đấu trường từ vựng!","对方在线":"Đối thủ online","对方不在线，也能直接挑战 TA":"Họ không online, nhưng bạn vẫn có thể thách đấu","实时连接失败，也可以直接挑战 TA":"Kết nối trực tiếp thất bại — bạn vẫn có thể thách đấu","已邀请，等待对方接受…":"Đã mời — đang chờ họ chấp nhận…","对方暂未接受，可以先直接挑战 TA":"Họ chưa chấp nhận — bạn có thể thách đấu trực tiếp trước","对方正在对战中，可以先直接挑战 TA":"Họ đang trong trận — bạn có thể thách đấu trực tiếp trước","对方稍后再战，可以先直接挑战 TA":"Họ sẽ đấu sau — bạn có thể thách đấu trực tiếp trước","强胜弱少加分，弱胜强多加分（Elo）":"Thắng đối thủ mạnh được nhiều điểm hơn, thắng đối thủ yếu được ít hơn (Elo)","以弱胜强":"Thắng ngược","还有谁敢来？":"Còn ai dám đến?","下次一定赢回来":"Lần sau tôi sẽ thắng lại","🔥 复仇！发起我的闪电对决":"🔥 Phục thù! Mở trận đấu chớp nhoáng của tôi","💾 保存海报":"💾 Lưu áp phích","看应战记录":"Xem lịch sử nhận đấu","等待应战":"Đang chờ người nhận đấu","擂主":"Quán quân","全部简单词":"Toàn từ dễ","面试 + 进阶词":"Phỏng vấn + nâng cao","敢来吗？":"Dám thử không?","好友不用注册就能应战，同一套 20 题、同样限时":"Bạn bè không cần đăng ký vẫn nhận đấu được — cùng 20 câu, cùng thời gian","查看挑战排名":"Xem xếp hạng thử thách","现在我是擂主！":"Bây giờ tôi là quán quân!","你敢来吗？":"Bạn có dám không?","🔥 复仇！换一套题发回去":"🔥 Phục thù! Gửi lại một thẻ với câu hỏi mới","💾 保存战绩海报":"💾 Lưu áp phích kết quả","🛡️ 护盾抵消了这次答错，继续爬！":"🛡️ Khiên đã hóa giải lần sai này — tiếp tục leo!","新纪录！你能超过我吗？":"Kỷ lục mới! Bạn vượt được tôi không?","你能爬多高？":"Bạn leo được cao bao nhiêu?","再爬一次":"Leo lại","全站一起来打 Boss！":"Mọi người cùng đến đánh Boss!","看全站进度":"Xem tiến độ cả trang","📝 本局还没答题":"📝 Ván này chưa trả lời câu nào","🎯 本局全部答对，没有错词":"🎯 Ván này đúng hết — không có từ sai","🔁 一键复习错词":"🔁 Ôn từ sai","错词复习":"Ôn tập từ sai","全部记住了！":"Đã nhớ hết!","结算中…":"Đang tính kết quả…","🎁 获得 1 个词卡盲盒！":"🎁 Bạn nhận được 1 hộp mù thẻ từ!","去开盲盒":"Đi mở hộp mù","📤 发给好友":"📤 Gửi cho bạn bè","已复制，去微信粘贴给好友":"Đã sao chép — dán gửi bạn bè trên WeChat","复制下面的文字发给好友":"Sao chép đoạn dưới và gửi cho bạn bè","海报已保存（手机可长按图片保存）":"Đã lưu áp phích (trên điện thoại, nhấn giữ ảnh để lưu)","扫码来应战":"Quét mã để nhận đấu","单词擂台 · 免注册直接应战":"Đấu trường từ vựng · nhận đấu không cần đăng ký","免注册 · 打开就能玩":"Không cần đăng ký · mở là chơi","邀请链接暂时不可用，请稍后再试":"Liên kết mời tạm thời không dùng được, vui lòng thử lại sau","我在单词擂台等你来战！":"Tôi đang chờ bạn ở Đấu trường từ vựng!","邀请链接无效":"Liên kết mời không hợp lệ","进入擂台":"Vào đấu trường","这是你自己的邀请链接，发给好友吧":"Đây là liên kết mời của chính bạn — hãy gửi cho bạn bè","🥊 立即开始闪电对决":"🥊 Bắt đầu đấu chớp nhoáng ngay","对手：奇奇木桩":"Đối thủ: Hình nộm Qiqi","📝 先注册，保存战绩和奖励":"📝 Đăng ký trước để lưu kết quả và phần thưởng","注册保存战绩":"Đăng ký để lưu kết quả","单词擂台 · TeamLingua":"Đấu trường từ vựng · TeamLingua","单词擂台":"Đấu trường từ vựng","奇奇":"Qiqi","连对 3 题充能":"Combo 3 câu để nạp","战绩海报":"Áp phích kết quả","挑战海报":"Áp phích thử thách","无尽之塔海报":"Áp phích Tháp vô tận","Boss 海报":"Áp phích Boss","返回主站 TeamLingua":"Về trang chính TeamLingua","秒":"giây","伤害":"sát thương","胜":"Thắng","败":"Thua","层":"tầng","分":"điểm","我爬到第":"Tôi đã leo tới tầng","我对奇奇造成":"Tôi đã gây cho Qiqi","我对奇奇木桩打出":"Tôi đã gây cho Hình nộm Qiqi","最高纪录":"Kỷ lục"},"pat":[["^游客 ([A-Za-z0-9]+)$","Khách $1"],["^我赢了 ?(.*)$","Tôi đã thắng $1"],["^我挑战了 ?(.*)$","Tôi đã thách đấu $1"],["^我对奇奇木桩打出 ?(.*) 伤害$","Tôi đã gây $1 sát thương cho Hình nộm Qiqi"],["^当前段位 · 段位分 (.*)$","Hạng hiện tại · điểm hạng $1"],["^再得 (.*) 段位分升 (.*?) · (.*) 胜 (.*) 负$","Cần thêm $1 điểm hạng để lên $2 · $3 thắng $4 thua"],["^题库：(.*?)（升到(.*?)解锁(.*?)）$","Ngân hàng từ: $1 (lên $2 để mở $3)"],["^题库：(.*)$","Ngân hàng từ: $1"],["^连胜火焰 (.*) 天$","Ngọn lửa chuỗi thắng · $1 ngày"],["^答错即止 · 最高 (.*) 层$","Sai một câu là kết thúc · cao nhất $1 tầng"],["^👑 第 (.*) 层 · 你的纪录$","👑 Tầng $1 · kỷ lục của bạn"],["^第 (.*) 层$","Tầng $1"],["^第 (.*) 题$","Câu $1"],["^最高纪录：第 (.*) 层$","Kỷ lục: tầng $1"],["^最高纪录 (.*) 层 · 题库上限：(.*)$","Kỷ lục $1 tầng · ngân hàng từ tối đa: $2"],["^(.*) 层 · 题库上限：(.*)$","$1 tầng · ngân hàng từ tối đa: $2"],["^(.*) 层$","$1 tầng"],["^本周 (.*) 人参战，已打掉 (.*) 血 · 奇奇已被击倒！$","Tuần này $1 người tham chiến, đã gây $2 sát thương · Qiqi đã bị hạ!"],["^本周 (.*) 人参战，已打掉 (.*) 血$","Tuần này $1 người tham chiến, đã gây $2 sát thương"],["^每周一重置 · 本周截止 (.*)月(.*)日$","Đặt lại mỗi thứ Hai · tuần này kết thúc $2/$1"],["^(.*) 血$","$1 HP"],["^🎁 盲盒 × (.*)$","🎁 Hộp mù × $1"],["^已获得「(.*)」纪念徽章$","Đã nhận huy hiệu kỷ niệm “$1”"],["^我今天学了「(.*)」这个词。$","Hôm nay tôi đã học từ “$1”."],["^🏅 集齐「(.*?)」，获得纪念徽章！$","🏅 Đã sưu tập đủ “$1” — nhận huy hiệu kỷ niệm!"],["^🌰 普通种子 \\+ ?(.*)$","🌰 Hạt giống thường + $1"],["^🌟 高级种子 \\+ ?(.*)$","🌟 Hạt giống cao cấp + $1"],["^✨ 稀有种子 \\+ ?(.*)$","✨ Hạt giống hiếm + $1"],["^🎁 宝箱题：(.*)$","🎁 Câu hỏi rương: $1"],["^对手使用了 ?(.*)$","Đối thủ đã dùng $1"],["^⬆ 升级到「(.*?)」词$","⬆ Nâng lên từ “$1”"],["^⬇ 回到「(.*?)」词$","⬇ Quay lại “$1”"],["^对手题目：(.*)$","Câu hỏi của đối thủ: $1"],["^(.*) 题$","$1 câu"],["^(.*)）来应战了！$","$1) đã nhận đấu!"],["^⏳ 剩 ?(.*)$","⏳ Còn $1"],["^已有 (.*) 人应战$","Đã có $1 người nhận đấu"],["^发起人：(.*)$","Người tạo: $1"],["^(.*)）发起闪电对决$","$1) đã mở đấu chớp nhoáng"],["^TA 的战绩：(.*) 秒击倒木桩$","Kết quả của họ: hạ hình nộm trong $1 giây"],["^TA 的战绩：(.*)$","Kết quả của họ: $1"],["^· 双方各 (.*) 血$","· mỗi bên có $1 HP"],["^对手段位 ?(.*?) · 我的段位 ?(.*?) → 段位分 ?(.*)$","Hạng đối thủ $1 · Hạng của tôi $2 → điểm hạng $3"],["^我（(.*?)）击败了(.*)$","Tôi ($1) đã đánh bại $2"],["^我击败了 ?(.*)$","Tôi đã đánh bại $1"],["^惜败 ?(.*)$","Thua sát nút $1"],["^段位分 \\+ ?(.*)$","Điểm hạng + $1"],["^段位分 ?(.*)$","Điểm hạng $1"],["^(.*) 分$","$1 điểm"],["^挑战卡 · ?(.*)$","Thẻ thách đấu · $1"],["^(.*) / 20 题$","$1 / 20 câu"],["^单词擂台 · (.*)$","Đấu trường từ vựng · $1"],["^我在单词擂台（(.*?)）拿了 (.*) 分，敢来挑战吗？$","Tôi đạt $2 điểm ở Đấu trường từ vựng ($1) — dám thách đấu tôi không?"],["^🧗 第 ?(.*) 层$","🧗 Tầng $1"],["^我爬到第 ?(.*) 层$","Tôi đã leo tới tầng $1"],["^📕 本局错词（(.*)）$","📕 Từ sai trong ván này ($1)"],["^还有 (.*) 个词要再看看$","Còn $1 từ cần xem lại"],["^(.*) 邀请你来单词擂台$","$1 mời bạn đến Đấu trường từ vựng"],["^对手：(.*) 的战绩$","Đối thủ: kết quả của $1"],["^对手：(.*)$","Đối thủ: $1"],["^对奇奇木桩打出 ?(.*) 伤害$","đã gây $1 sát thương cho Hình nộm Qiqi"],["^我对奇奇木桩打出 ?(.*)$","Tôi đã gây $1 cho Hình nộm Qiqi"],["^(.*) · 免注册直接玩$","$1 · chơi không cần đăng ký"],["^青铜 (.*)$","Đồng $1"],["^白银 (.*)$","Bạc $1"],["^黄金 (.*)$","Vàng $1"],["^铂金 (.*)$","Bạch kim $1"],["^钻石 (.*)$","Kim cương $1"],["^王者 (.*)$","Vua $1"]],"rank":{"青铜":"Đồng","白银":"Bạc","黄金":"Vàng","铂金":"Bạch kim","钻石":"Kim cương","王者":"Vua","简单词":"từ dễ","面试词":"từ phỏng vấn","进阶词":"từ nâng cao","简单 + 面试词":"từ dễ + từ phỏng vấn","简单 + 面试 + 进阶词":"từ dễ + từ phỏng vấn + từ nâng cao"},"share":[["我在单词擂台等你来战！","Tôi đang chờ bạn ở Đấu trường từ vựng! "],["好友注册并完成第一次练习，你们各得 \\+50 积分和 1 个词卡盲盒","Khi bạn bè đăng ký và hoàn thành bài luyện đầu tiên, cả hai đều được +50 điểm và 1 hộp mù thẻ từ"],["我发起了单词闪电对决，来和我对打！","Tôi đã mở một trận đấu chớp nhoáng từ vựng — dám đấu với tôi không?"],["来和我单词闪电对决！","Đến đấu chớp nhoáng từ vựng với tôi nào!"],["我在单词擂台等你应战！","Tôi đang chờ bạn ở Đấu trường từ vựng!"],["全站一起来打 Boss！","Mọi người cùng đến đánh Boss!"],["新纪录！你能超过我吗？","Kỷ lục mới! Bạn vượt được tôi không?"],["你能爬多高？","Bạn leo được cao bao nhiêu?"],["敢来吗？","Dám thử không?"],["你敢来吗？","Bạn có dám không?"],["分，敢来挑战吗？"," — dám thách đấu tôi không?"],["我在单词擂台（","Ở Đấu trường từ vựng ("],["）拿了 "," ) tôi đạt "],["单词擂台","Đấu trường từ vựng"]]},"ja":{"exact":{"‹ 返回主站":"‹ メインサイトに戻る","⚔️ 单词":"⚔️ 単語","擂台":"アリーナ","对战":"対戦","无尽之塔":"エンドレスタワー","Boss":"Boss","我的词卡":"マイ単語カード","青铜":"ブロンズ","白银":"シルバー","黄金":"ゴールド","铂金":"プラチナ","钻石":"ダイヤ","王者":"キング","连胜火焰":"連勝の炎","今天已点燃，明天继续":"今日は点火済み。明日も続けよう","今天再打 1 局，火焰不灭":"今日あと1試合すると炎が消えない","每天打 1 局点燃火焰，断一天清零":"毎日1試合で炎を点火。1日休むとリセット","闪电对决":"ライトニング対決","实时 PK · 打到对方归零":"リアルタイム PK · 相手をゼロにするまで戦う","发起挑战卡":"チャレンジカードを出す","20 题 · 24 小时等人应战":"20問 · 24時間以内に挑戦を待つ","奇奇 Boss 战":"奇奇ボス戦","全站一起打 · 每天 3 次":"みんなで一緒に · 1日3回","🎯 段位相近的对手":"🎯 ランクが近い相手","加载中…":"読み込み中…","应战":"挑戦を受ける","📨 邀请好友来擂台":"📨 友だちをアリーナに招待","好友注册并完成第一次练习，你们各得 +50 积分和 1 个词卡盲盒":"友だちが登録して最初の練習を終えると、ふたりとも +50 ポイントと単語カードのブラインドボックス 1 個","（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）":"（「最初の練習」とは登録後に1回学習すること：チェックイン、毎日の一問、単語帳の復習のどれでもOK）","邀请":"招待","🏅 本周擂主榜":"🏅 今週のチャンピオン","暂时没有段位相近的挑战，发起一个吧":"今はランクが近い相手がいません — 自分で出そう","加载失败":"読み込みに失敗しました","本周还没有人上榜，打一局就能上榜":"今週はまだ誰もランクインしていません。1試合すれば載ります","按本周获得的段位分排名":"今週獲得したランクポイント順","榜单加载失败":"ランキングを読み込めませんでした","难度 ↑ 中级":"難易度 ↑ 中級","难度 ↑ 高级":"難易度 ↑ 上級","答错一题即结束 · 越往上越难、限时越短 · 第 10 层起可得盲盒":"1問間違えると終了 · 上に行くほど難しく制限時間も短く · 10階からブラインドボックス","🧗 开始闯塔":"🧗 登り始める","🏔️ 无尽之塔排行榜":"🏔️ エンドレスタワーランキング","按最高层数排名":"最高到達階順","还没有人上榜，来创造第一个纪录":"まだ誰もいません — 最初の記録を作ろう","奇奇 · 词汇魔王":"奇奇 · 単語の魔王","本周还没有人出手，你来打第一刀":"今週はまだ誰も攻撃していません — 最初の一撃を","⚔️ 本周伤害榜":"⚔️ 今週のダメージランキング","我本周伤害":"今週の自分のダメージ","今日入场券":"今日の入場券","今天 3 次已用完":"今日の3回は使い切りました","⚔️ 进场挑战（20 题）":"⚔️ 挑戦する（20問）","本周还没有人对奇奇造成伤害":"今週はまだ誰も奇奇にダメージを与えていません","赢下对战 / 挑战卡、爬到 10 层、单次 Boss 伤害 ≥100 可得盲盒":"対戦／チャレンジカードに勝つ、10階に到達、ボス戦1回でダメージ ≥100 でブラインドボックスを獲得","开盲盒":"ブラインドボックスを開ける","👑 会员加成已生效":"👑 会員ボーナス適用中","👑 会员抽到稀有卡、传说卡的概率更高":"👑 会員はレアカード・伝説カードが出やすい","开通会员":"会員になる","🏅 集齐整套可获得纪念徽章":"🏅 セットを全部集めると記念バッジを獲得","📕 我的错词":"📕 間違えた単語","注册登录后可查看对战中答错的词":"登録すると対戦で間違えた単語を見られます","还没有错词，继续保持":"間違えた単語はまだありません — この調子で","游客战绩只存在这台设备。注册后可保存战绩、查看错词、保留段位":"ゲストの戦績はこの端末にだけ保存されます。登録すると戦績の保存、間違えた単語の確認、ランクの保持ができます","注册 / 登录":"登録 / ログイン","🥊 发起闪电对决":"🥊 ライトニング対決を始める","先和「奇奇木桩」打一局，留下你的战绩。":"まず「奇奇の人形」と1試合して戦績を残そう。","好友打开链接时：你在线就实时对战，不在线时好友也能直接挑战你。":"友だちがリンクを開いたとき：オンラインならリアルタイム対戦、オフラインでも友だちはそのまま挑戦できます。","双方各按自己的水平出题，只比对错和速度。":"両者とも自分のレベルに合った問題が出ます。正解と速さだけで勝負。","开始挑战":"チャレンジ開始","取消":"キャンセル","📨 发起挑战卡":"📨 チャレンジカードを出す","选难度：好友会做同一套 20 题":"難易度を選ぶ：友だちは同じ20問を解きます","简单":"かんたん","普通":"普通","困难":"難しい","（全部简单词）":"（すべてかんたんな単語）","（简单 + 面试词）":"（かんたん + 面接の単語）","（面试 + 进阶词）":"（面接 + 上級の単語）","📚 面试开场":"📚 面接の始め方","📚 职场能力":"📚 ビジネススキル","📚 谈薪入职":"📚 給与交渉・入社","📚 交通出行":"📚 交通・移動","📚 生活日常":"📚 日常生活","📚 情绪性格":"📚 感情・性格","📚 饮食餐厅":"📚 食事・レストラン","📚 购物消费":"📚 買い物","📚 医疗健康":"📚 医療・健康","📚 校园学习":"📚 学校・勉強","📚 社交礼貌":"📚 社交・マナー","面试开场":"面接の始め方","职场能力":"ビジネススキル","谈薪入职":"給与交渉・入社","交通出行":"交通・移動","生活日常":"日常生活","情绪性格":"感情・性格","饮食餐厅":"食事・レストラン","购物消费":"買い物","医疗健康":"医療・健康","校园学习":"学校・勉強","社交礼貌":"社交・マナー","已是最高段位":"すでに最高ランクです","今天 3 次 Boss 战已用完，明天再来":"今日のボス戦3回を使い切りました。また明日","这张挑战卡已过期（24 小时）":"このチャレンジカードは期限切れです（24時間）","挑战不存在":"チャレンジが見つかりません","没有可开的盲盒":"開けられるブラインドボックスがありません","今天发起的挑战太多了，明天再来":"今日出したチャレンジが多すぎます。また明日","登录后才能查看错词":"ログインすると間違えた単語を見られます","网络开小差了，请重试":"ネットワークエラーです。もう一度お試しください","游客":"ゲスト","🔊 听发音":"🔊 発音を聞く","收起":"閉じる","重复卡 · 已收入图鉴":"重複カード · 図鑑に追加済み","新卡！已收入图鉴":"新しいカード！図鑑に追加しました","🎁 盲盒掉落：":"🎁 ブラインドボックスの中身：","实时对战中":"リアルタイム対戦中","听发音，选出正确单词":"発音を聞いて正しい単語を選ぶ","看中文选英文":"意味を見て英語の単語を選ぶ","🎁 宝箱题 · 答对得 1 个道具":"🎁 宝箱問題 · 正解でアイテム1個","🛡️ 被对手护盾挡住":"🛡️ 相手のシールドに防がれた","暴击":"クリティカル","🎁 宝箱题":"🎁 宝箱問題","⚡ 连对充能":"⚡ 連続正解でチャージ","护盾":"シールド","挡下下一次伤害":"次の攻撃を防ぐ","双倍伤害":"ダメージ2倍","下一题答对伤害 ×2":"次の正解でダメージ ×2","冻结":"フリーズ","对手暂停 3 秒":"相手が3秒止まる","去掉两个错误选项":"間違った選択肢を2つ消す","本题去掉 2 个错误选项":"この問題の間違った選択肢を2つ消す","充能":"チャージ","空道具槽":"空きアイテム枠","🛡️ 护盾生效":"🛡️ シールド発動中","⚔️ 下题 ×2":"⚔️ 次の問題 ×2","（种子袋满，已放进家园宝箱）":"（種袋がいっぱい — ホームの宝箱に保存）","道具槽已满，先用掉一个":"アイテム枠がいっぱい — 先に1つ使おう","护盾已在生效中":"シールドはすでに発動中","🛡️ 护盾已生效：挡下下一次伤害":"🛡️ シールド発動中：次の攻撃を防ぐ","双倍已在生效中":"2倍ダメージはすでに発動中","⚔️ 下一题答对伤害 ×2":"⚔️ 次の正解でダメージ ×2","❄️ 对手被冻结 3 秒":"❄️ 相手を3秒フリーズ","等下一题出现再用":"次の問題が出てから使おう","✂️ 去掉了两个错误选项":"✂️ 間違った選択肢を2つ消しました","你被对手冻结 3 秒！":"相手に3秒フリーズされました！","面试":"面接","进阶":"上級","我":"自分","🛡️ 逆风补给：护盾已自动生效，挡下这一击":"🛡️ 逆転サポート：シールドが自動で発動し、この一撃を防ぎました","🛡️ 护盾挡住":"🛡️ シールドで防いだ","奇奇木桩":"奇奇の人形","不还手":"反撃しない","我击倒了奇奇木桩":"奇奇の人形を倒した","来和我对打吗？":"私と勝負しない？","答对":"正解","最快一题":"最速の1問","最高连击":"最高連続正解","等待对手应战… 保持此页打开就能实时对战":"相手の挑戦を待っています… このページを開いたままにするとリアルタイム対戦できます","返回擂台":"アリーナに戻る","我发起了单词闪电对决，来和我对打！":"単語ライトニング対決を始めました。私と勝負しない？","现在开始实时闪电对决？双方各按自己的水平出题。":"今からリアルタイムのライトニング対決を始めますか？両者とも自分のレベルに合った問題が出ます。","开始实时对战":"リアルタイム対戦を始める","稍后":"あとで","在线":"オンライン","对手已离开":"相手が退出しました","实时对战即将开始":"まもなくリアルタイム対戦が始まります","加载挑战中…":"チャレンジを読み込み中…","去擂台看看":"アリーナへ","还没有人应战":"まだ誰も挑戦していません","（发起人）":"（作成者）","（我）":"（自分）","击败擂主":"チャンピオンを倒した","被击败":"敗北","已结束":"終了","当前擂主":"現在のチャンピオン","TA 的战绩已就绪":"相手の戦績の準備ができました","双方各按自己的水平出题，只比对错和速度":"両者とも自分のレベルに合った問題が出ます。正解と速さだけで勝負","正在查看对方是否在线…":"相手がオンラインか確認中…","这是你发起的挑战":"これはあなたのチャレンジです","我也发一张挑战卡":"私もチャレンジカードを出す","⚡ 对方在线 · 实时对战":"⚡ 相手はオンライン · リアルタイム対戦","⚔️ 直接应战（免注册）":"⚔️ 直接挑戦（登録不要）","⚔️ 应战（免注册）":"⚔️ 挑戦する（登録不要）","✅ 不用注册，打开就能玩":"✅ 登録不要 · 開いたらすぐ遊べる","打完直接看结果":"終わったらすぐ結果が見られる","同一套题、同样限时，打完直接看对比":"同じ問題、同じ制限時間。終わったらすぐ比較","⚔️ 应战记录":"⚔️ 挑戦の記録","🏆 挑战排名":"🏆 チャレンジランキング","逛逛单词擂台":"単語アリーナを見て回る","来和我单词闪电对决！":"単語ライトニング対決をしよう！","我在单词擂台等你应战！":"単語アリーナで待ってるよ！","对方在线":"相手はオンライン","对方不在线，也能直接挑战 TA":"相手はオフラインですが、それでも挑戦できます","实时连接失败，也可以直接挑战 TA":"リアルタイム接続に失敗しました — それでも挑戦できます","已邀请，等待对方接受…":"招待済み — 相手の承諾を待っています…","对方暂未接受，可以先直接挑战 TA":"相手はまだ承諾していません — 先に直接挑戦できます","对方正在对战中，可以先直接挑战 TA":"相手は対戦中です — 先に直接挑戦できます","对方稍后再战，可以先直接挑战 TA":"相手はあとで対戦します — 先に直接挑戦できます","强胜弱少加分，弱胜强多加分（Elo）":"強い相手に勝つと多く、弱い相手に勝つと少なくポイントが入ります（Elo）","以弱胜强":"番狂わせ","还有谁敢来？":"ほかに挑戦する人は？","下次一定赢回来":"次は必ず取り返す","🔥 复仇！发起我的闪电对决":"🔥 リベンジ！自分のライトニング対決を出す","💾 保存海报":"💾 ポスターを保存","看应战记录":"挑戦の記録を見る","等待应战":"挑戦待ち","擂主":"チャンピオン","全部简单词":"すべてかんたんな単語","面试 + 进阶词":"面接 + 上級","敢来吗？":"挑戦する？","好友不用注册就能应战，同一套 20 题、同样限时":"友だちは登録なしで挑戦できます — 同じ20問、同じ制限時間","查看挑战排名":"チャレンジランキングを見る","现在我是擂主！":"今は私がチャンピオン！","你敢来吗？":"挑戦する勇気ある？","🔥 复仇！换一套题发回去":"🔥 リベンジ！新しい問題で返す","💾 保存战绩海报":"💾 戦績ポスターを保存","🛡️ 护盾抵消了这次答错，继续爬！":"🛡️ シールドがこのミスを打ち消しました — 登り続けよう！","新纪录！你能超过我吗？":"新記録！私を超えられる？","你能爬多高？":"どこまで登れる？","再爬一次":"もう一度登る","全站一起来打 Boss！":"みんなでボスを倒そう！","看全站进度":"全体の進捗を見る","📝 本局还没答题":"📝 今回はまだ答えていません","🎯 本局全部答对，没有错词":"🎯 今回は全問正解、間違えた単語なし","🔁 一键复习错词":"🔁 間違えた単語を復習","错词复习":"間違えた単語の復習","全部记住了！":"全部覚えました！","结算中…":"集計中…","🎁 获得 1 个词卡盲盒！":"🎁 単語カードのブラインドボックスを1個獲得！","去开盲盒":"ブラインドボックスを開けに行く","📤 发给好友":"📤 友だちに送る","已复制，去微信粘贴给好友":"コピーしました — WeChat で友だちに貼り付けて送ろう","复制下面的文字发给好友":"下の文章をコピーして友だちに送ろう","海报已保存（手机可长按图片保存）":"ポスターを保存しました（スマホでは画像を長押しして保存）","扫码来应战":"スキャンして挑戦","单词擂台 · 免注册直接应战":"単語アリーナ · 登録なしで挑戦","免注册 · 打开就能玩":"登録不要 · 開いたらすぐ遊べる","邀请链接暂时不可用，请稍后再试":"招待リンクは今使えません。あとでもう一度お試しください","我在单词擂台等你来战！":"単語アリーナで待ってるよ！","邀请链接无效":"招待リンクが無効です","进入擂台":"アリーナへ","这是你自己的邀请链接，发给好友吧":"これはあなた自身の招待リンクです — 友だちに送ろう","🥊 立即开始闪电对决":"🥊 今すぐライトニング対決を始める","对手：奇奇木桩":"相手：奇奇の人形","📝 先注册，保存战绩和奖励":"📝 先に登録して戦績と報酬を保存","注册保存战绩":"登録して戦績を保存","单词擂台 · TeamLingua":"単語アリーナ · TeamLingua","单词擂台":"単語アリーナ","奇奇":"奇奇","连对 3 题充能":"3問連続正解でチャージ","战绩海报":"戦績ポスター","挑战海报":"チャレンジポスター","无尽之塔海报":"エンドレスタワーポスター","Boss 海报":"ボスポスター","返回主站 TeamLingua":"メインサイト TeamLingua に戻る","秒":"秒","伤害":"ダメージ","胜":"勝ち","败":"負け","层":"階","分":"ポイント","我爬到第":"登った階：","我对奇奇造成":"奇奇に与えたダメージ","我对奇奇木桩打出":"奇奇の人形に与えたダメージ","最高纪录":"最高記録"},"pat":[["^游客 ([A-Za-z0-9]+)$","ゲスト $1"],["^我赢了 ?(.*)$","$1 に勝利"],["^我挑战了 ?(.*)$","$1 に挑戦しました"],["^我对奇奇木桩打出 ?(.*) 伤害$","奇奇の人形に $1 ダメージ"],["^当前段位 · 段位分 (.*)$","現在のランク · ランクポイント $1"],["^再得 (.*) 段位分升 (.*?) · (.*) 胜 (.*) 负$","あと $1 ランクポイントで $2 · $3 勝 $4 敗"],["^题库：(.*?)（升到(.*?)解锁(.*?)）$","出題範囲：$1（$2 になると$3が解放）"],["^题库：(.*)$","出題範囲：$1"],["^连胜火焰 (.*) 天$","連勝の炎 · $1 日"],["^答错即止 · 最高 (.*) 层$","間違えると終了 · 最高 $1 階"],["^👑 第 (.*) 层 · 你的纪录$","👑 $1 階 · 自分の記録"],["^第 (.*) 层$","$1 階"],["^第 (.*) 题$","第 $1 問"],["^最高纪录：第 (.*) 层$","最高記録：$1 階"],["^最高纪录 (.*) 层 · 题库上限：(.*)$","最高記録 $1 階 · 出題範囲の上限：$2"],["^(.*) 层 · 题库上限：(.*)$","$1 階 · 出題範囲の上限：$2"],["^(.*) 层$","$1 階"],["^本周 (.*) 人参战，已打掉 (.*) 血 · 奇奇已被击倒！$","今週 $1 人が参戦し、$2 ダメージ · 奇奇は倒されました！"],["^本周 (.*) 人参战，已打掉 (.*) 血$","今週 $1 人が参戦し、$2 ダメージ"],["^每周一重置 · 本周截止 (.*)月(.*)日$","毎週月曜リセット · 今週の締切 $1月$2日"],["^(.*) 血$","$1 HP"],["^🎁 盲盒 × (.*)$","🎁 ブラインドボックス × $1"],["^已获得「(.*)」纪念徽章$","「$1」記念バッジを獲得"],["^我今天学了「(.*)」这个词。$","今日は「$1」という単語を覚えました。"],["^🏅 集齐「(.*?)」，获得纪念徽章！$","🏅 「$1」をコンプリート — 記念バッジ獲得！"],["^🌰 普通种子 \\+ ?(.*)$","🌰 普通の種 + $1"],["^🌟 高级种子 \\+ ?(.*)$","🌟 上級の種 + $1"],["^✨ 稀有种子 \\+ ?(.*)$","✨ レアな種 + $1"],["^🎁 宝箱题：(.*)$","🎁 宝箱問題：$1"],["^对手使用了 ?(.*)$","相手が $1 を使いました"],["^⬆ 升级到「(.*?)」词$","⬆ 「$1」の単語にアップ"],["^⬇ 回到「(.*?)」词$","⬇ 「$1」に戻る"],["^对手题目：(.*)$","相手の問題：$1"],["^(.*) 题$","$1 問"],["^(.*)）来应战了！$","$1）が挑戦を受けました！"],["^⏳ 剩 ?(.*)$","⏳ 残り $1"],["^已有 (.*) 人应战$","$1 人が挑戦済み"],["^发起人：(.*)$","作成者：$1"],["^(.*)）发起闪电对决$","$1）がライトニング対決を開始"],["^TA 的战绩：(.*) 秒击倒木桩$","相手の戦績：$1 秒で人形を撃破"],["^TA 的战绩：(.*)$","相手の戦績：$1"],["^· 双方各 (.*) 血$","· 両者とも $1 HP"],["^对手段位 ?(.*?) · 我的段位 ?(.*?) → 段位分 ?(.*)$","相手のランク $1 · 自分のランク $2 → ランクポイント $3"],["^我（(.*?)）击败了(.*)$","自分（$1）が$2に勝利"],["^我击败了 ?(.*)$","$1 に勝利"],["^惜败 ?(.*)$","$1 に惜敗"],["^段位分 \\+ ?(.*)$","ランクポイント + $1"],["^段位分 ?(.*)$","ランクポイント $1"],["^(.*) 分$","$1 ポイント"],["^挑战卡 · ?(.*)$","チャレンジカード · $1"],["^(.*) / 20 题$","$1 / 20 問"],["^单词擂台 · (.*)$","単語アリーナ · $1"],["^我在单词擂台（(.*?)）拿了 (.*) 分，敢来挑战吗？$","単語アリーナ（$1）で $2 ポイントを取ったよ — 挑戦する？"],["^🧗 第 ?(.*) 层$","🧗 $1 階"],["^我爬到第 ?(.*) 层$","$1 階まで登った"],["^📕 本局错词（(.*)）$","📕 今回間違えた単語（$1）"],["^还有 (.*) 个词要再看看$","あと $1 語を見直そう"],["^(.*) 邀请你来单词擂台$","$1 が単語アリーナに招待しています"],["^对手：(.*) 的战绩$","相手：$1 の戦績"],["^对手：(.*)$","相手：$1"],["^对奇奇木桩打出 ?(.*) 伤害$","奇奇の人形に $1 ダメージ"],["^我对奇奇木桩打出 ?(.*)$","奇奇の人形に $1 を与えた"],["^(.*) · 免注册直接玩$","$1 · 登録なしで遊べる"],["^青铜 (.*)$","ブロンズ $1"],["^白银 (.*)$","シルバー $1"],["^黄金 (.*)$","ゴールド $1"],["^铂金 (.*)$","プラチナ $1"],["^钻石 (.*)$","ダイヤ $1"],["^王者 (.*)$","キング $1"]],"rank":{"青铜":"ブロンズ","白银":"シルバー","黄金":"ゴールド","铂金":"プラチナ","钻石":"ダイヤ","王者":"キング","简单词":"かんたんな単語","面试词":"面接の単語","进阶词":"上級の単語","简单 + 面试词":"かんたん + 面接の単語","简单 + 面试 + 进阶词":"かんたん + 面接 + 上級の単語"},"share":[["我在单词擂台等你来战！","単語アリーナで待ってるよ！"],["好友注册并完成第一次练习，你们各得 \\+50 积分和 1 个词卡盲盒","友だちが登録して最初の練習を終えると、ふたりとも +50 ポイントと単語カードのブラインドボックス 1 個"],["我发起了单词闪电对决，来和我对打！","単語ライトニング対決を始めました。私と勝負しない？"],["来和我单词闪电对决！","単語ライトニング対決をしよう！"],["我在单词擂台等你应战！","単語アリーナで待ってるよ！"],["全站一起来打 Boss！","みんなでボスを倒そう！"],["新纪录！你能超过我吗？","新記録！私を超えられる？"],["你能爬多高？","どこまで登れる？"],["敢来吗？","挑戦する？"],["你敢来吗？","挑戦する勇気ある？"],["分，敢来挑战吗？"," ポイントを取ったよ — 挑戦する？"],["我在单词擂台（","単語アリーナ（"],["）拿了 ","）で "],["单词擂台","単語アリーナ"]]},"ko":{"exact":{"‹ 返回主站":"‹ 메인 사이트로 돌아가기","⚔️ 单词":"⚔️ 단어","擂台":"아레나","对战":"대전","无尽之塔":"무한의 탑","Boss":"Boss","我的词卡":"내 단어 카드","青铜":"브론즈","白银":"실버","黄金":"골드","铂金":"플래티넘","钻石":"다이아","王者":"킹","连胜火焰":"연승 불꽃","今天已点燃，明天继续":"오늘 켰어요. 내일도 이어가요","今天再打 1 局，火焰不灭":"오늘 1판 더 하면 불꽃이 꺼지지 않아요","每天打 1 局点燃火焰，断一天清零":"매일 1판 하면 불꽃이 켜져요. 하루 쉬면 초기화","闪电对决":"번개 대결","实时 PK · 打到对方归零":"실시간 PK · 상대를 0으로 만들 때까지","发起挑战卡":"도전 카드 만들기","20 题 · 24 小时等人应战":"20문제 · 24시간 동안 도전 대기","奇奇 Boss 战":"치치 보스전","全站一起打 · 每天 3 次":"모두 함께 · 하루 3번","🎯 段位相近的对手":"🎯 랭크가 비슷한 상대","加载中…":"불러오는 중…","应战":"도전 받기","📨 邀请好友来擂台":"📨 친구를 아레나로 초대","好友注册并完成第一次练习，你们各得 +50 积分和 1 个词卡盲盒":"친구가 가입하고 첫 연습을 마치면 둘 다 +50점과 단어 카드 블라인드 박스 1개","（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）":"(“첫 연습”은 가입 후 한 번 학습하는 것: 출석, 오늘의 문제, 단어장 복습 중 하나면 돼요)","邀请":"초대","🏅 本周擂主榜":"🏅 이번 주 챔피언","暂时没有段位相近的挑战，发起一个吧":"지금 랭크가 비슷한 상대가 없어요 — 직접 만들어 보세요","加载失败":"불러오기 실패","本周还没有人上榜，打一局就能上榜":"이번 주 아직 순위에 오른 사람이 없어요 — 한 판 하면 올라가요","按本周获得的段位分排名":"이번 주 획득한 랭크 점수 순","榜单加载失败":"순위를 불러오지 못했어요","难度 ↑ 中级":"난이도 ↑ 중급","难度 ↑ 高级":"난이도 ↑ 고급","答错一题即结束 · 越往上越难、限时越短 · 第 10 层起可得盲盒":"한 문제 틀리면 종료 · 위로 갈수록 어렵고 제한 시간도 짧아요 · 10층부터 블라인드 박스","🧗 开始闯塔":"🧗 오르기 시작","🏔️ 无尽之塔排行榜":"🏔️ 무한의 탑 순위","按最高层数排名":"최고 층수 순","还没有人上榜，来创造第一个纪录":"아직 아무도 없어요 — 첫 기록을 만들어 보세요","奇奇 · 词汇魔王":"치치 · 단어 마왕","本周还没有人出手，你来打第一刀":"이번 주 아직 아무도 공격하지 않았어요 — 첫 공격을 해 보세요","⚔️ 本周伤害榜":"⚔️ 이번 주 데미지 순위","我本周伤害":"이번 주 내 데미지","今日入场券":"오늘의 입장권","今天 3 次已用完":"오늘 3번을 모두 사용했어요","⚔️ 进场挑战（20 题）":"⚔️ 도전하기 (20문제)","本周还没有人对奇奇造成伤害":"이번 주 아직 아무도 치치에게 데미지를 주지 않았어요","赢下对战 / 挑战卡、爬到 10 层、单次 Boss 伤害 ≥100 可得盲盒":"대전 / 도전 카드에서 이기거나, 10층에 도달하거나, 보스전 한 번에 데미지 ≥100이면 블라인드 박스 획득","开盲盒":"블라인드 박스 열기","👑 会员加成已生效":"👑 회원 보너스 적용 중","👑 会员抽到稀有卡、传说卡的概率更高":"👑 회원은 희귀 카드와 전설 카드가 나올 확률이 더 높아요","开通会员":"회원 가입","🏅 集齐整套可获得纪念徽章":"🏅 세트를 모두 모으면 기념 배지 획득","📕 我的错词":"📕 틀린 단어","注册登录后可查看对战中答错的词":"가입하면 대전에서 틀린 단어를 볼 수 있어요","还没有错词，继续保持":"아직 틀린 단어가 없어요 — 계속 이렇게!","游客战绩只存在这台设备。注册后可保存战绩、查看错词、保留段位":"게스트 기록은 이 기기에만 저장돼요. 가입하면 기록 저장, 틀린 단어 확인, 랭크 유지가 가능해요","注册 / 登录":"가입 / 로그인","🥊 发起闪电对决":"🥊 번개 대결 시작","先和「奇奇木桩」打一局，留下你的战绩。":"먼저 “치치 허수아비”와 한 판 해서 기록을 남기세요.","好友打开链接时：你在线就实时对战，不在线时好友也能直接挑战你。":"친구가 링크를 열 때: 온라인이면 실시간 대전, 오프라인이어도 친구가 바로 도전할 수 있어요.","双方各按自己的水平出题，只比对错和速度。":"양쪽 모두 자기 수준에 맞는 문제가 나와요. 정답과 속도만 비교해요.","开始挑战":"도전 시작","取消":"취소","📨 发起挑战卡":"📨 도전 카드 만들기","选难度：好友会做同一套 20 题":"난이도 선택: 친구는 같은 20문제를 풀어요","简单":"쉬움","普通":"보통","困难":"어려움","（全部简单词）":"(모두 쉬운 단어)","（简单 + 面试词）":"(쉬운 단어 + 면접 단어)","（面试 + 进阶词）":"(면접 단어 + 고급 단어)","📚 面试开场":"📚 면접 시작","📚 职场能力":"📚 직장 역량","📚 谈薪入职":"📚 연봉 협상·입사","📚 交通出行":"📚 교통·이동","📚 生活日常":"📚 일상생활","📚 情绪性格":"📚 감정·성격","📚 饮食餐厅":"📚 음식·식당","📚 购物消费":"📚 쇼핑","📚 医疗健康":"📚 의료·건강","📚 校园学习":"📚 학교·공부","📚 社交礼貌":"📚 사교·예절","面试开场":"면접 시작","职场能力":"직장 역량","谈薪入职":"연봉 협상·입사","交通出行":"교통·이동","生活日常":"일상생활","情绪性格":"감정·성격","饮食餐厅":"음식·식당","购物消费":"쇼핑","医疗健康":"의료·건강","校园学习":"학교·공부","社交礼貌":"사교·예절","已是最高段位":"이미 최고 랭크예요","今天 3 次 Boss 战已用完，明天再来":"오늘 보스전 3번을 모두 사용했어요. 내일 다시 오세요","这张挑战卡已过期（24 小时）":"이 도전 카드는 만료됐어요 (24시간)","挑战不存在":"도전을 찾을 수 없어요","没有可开的盲盒":"열 수 있는 블라인드 박스가 없어요","今天发起的挑战太多了，明天再来":"오늘 만든 도전이 너무 많아요. 내일 다시 오세요","登录后才能查看错词":"로그인하면 틀린 단어를 볼 수 있어요","网络开小差了，请重试":"네트워크 오류예요. 다시 시도해 주세요","游客":"게스트","🔊 听发音":"🔊 발음 듣기","收起":"닫기","重复卡 · 已收入图鉴":"중복 카드 · 도감에 추가됨","新卡！已收入图鉴":"새 카드! 도감에 추가했어요","🎁 盲盒掉落：":"🎁 블라인드 박스 결과:","实时对战中":"실시간 대전 중","听发音，选出正确单词":"발음을 듣고 알맞은 단어 고르기","看中文选英文":"뜻을 보고 영어 단어 고르기","🎁 宝箱题 · 答对得 1 个道具":"🎁 상자 문제 · 맞히면 아이템 1개","🛡️ 被对手护盾挡住":"🛡️ 상대 보호막에 막힘","暴击":"치명타","🎁 宝箱题":"🎁 상자 문제","⚡ 连对充能":"⚡ 연속 정답으로 충전","护盾":"보호막","挡下下一次伤害":"다음 공격을 막아요","双倍伤害":"데미지 2배","下一题答对伤害 ×2":"다음 정답 시 데미지 ×2","冻结":"얼리기","对手暂停 3 秒":"상대가 3초 멈춤","去掉两个错误选项":"틀린 선택지 2개 제거","本题去掉 2 个错误选项":"이 문제의 틀린 선택지 2개 제거","充能":"충전","空道具槽":"빈 아이템 칸","🛡️ 护盾生效":"🛡️ 보호막 작동 중","⚔️ 下题 ×2":"⚔️ 다음 문제 ×2","（种子袋满，已放进家园宝箱）":"(씨앗 주머니가 가득 참 — 홈 상자에 보관)","道具槽已满，先用掉一个":"아이템 칸이 가득 찼어요 — 먼저 하나 사용하세요","护盾已在生效中":"보호막이 이미 작동 중이에요","🛡️ 护盾已生效：挡下下一次伤害":"🛡️ 보호막 작동 중: 다음 공격을 막아요","双倍已在生效中":"2배 데미지가 이미 작동 중이에요","⚔️ 下一题答对伤害 ×2":"⚔️ 다음 정답 시 데미지 ×2","❄️ 对手被冻结 3 秒":"❄️ 상대를 3초 동안 얼렸어요","等下一题出现再用":"다음 문제가 나온 뒤 사용하세요","✂️ 去掉了两个错误选项":"✂️ 틀린 선택지 2개를 제거했어요","你被对手冻结 3 秒！":"상대에게 3초 동안 얼었어요!","面试":"면접","进阶":"고급","我":"나","🛡️ 逆风补给：护盾已自动生效，挡下这一击":"🛡️ 역전 지원: 보호막이 자동으로 켜져 이번 공격을 막았어요","🛡️ 护盾挡住":"🛡️ 보호막이 막음","奇奇木桩":"치치 허수아비","不还手":"반격하지 않음","我击倒了奇奇木桩":"치치 허수아비를 쓰러뜨렸어요","来和我对打吗？":"나랑 붙어 볼래?","答对":"정답","最快一题":"가장 빠른 문제","最高连击":"최고 연속 정답","等待对手应战… 保持此页打开就能实时对战":"상대의 도전을 기다리는 중… 이 페이지를 열어 두면 실시간 대전을 할 수 있어요","返回擂台":"아레나로 돌아가기","我发起了单词闪电对决，来和我对打！":"단어 번개 대결을 시작했어요. 나랑 붙어 볼래?","现在开始实时闪电对决？双方各按自己的水平出题。":"지금 실시간 번개 대결을 시작할까요? 양쪽 모두 자기 수준에 맞는 문제가 나와요.","开始实时对战":"실시간 대전 시작","稍后":"나중에","在线":"온라인","对手已离开":"상대가 나갔어요","实时对战即将开始":"곧 실시간 대전이 시작돼요","加载挑战中…":"도전 불러오는 중…","去擂台看看":"아레나로 가기","还没有人应战":"아직 아무도 도전하지 않았어요","（发起人）":"(만든 사람)","（我）":"(나)","击败擂主":"챔피언을 이김","被击败":"패배","已结束":"종료","当前擂主":"현재 챔피언","TA 的战绩已就绪":"상대 기록이 준비됐어요","双方各按自己的水平出题，只比对错和速度":"양쪽 모두 자기 수준에 맞는 문제가 나와요. 정답과 속도만 비교해요","正在查看对方是否在线…":"상대가 온라인인지 확인 중…","这是你发起的挑战":"회원님이 만든 도전이에요","我也发一张挑战卡":"나도 도전 카드 만들기","⚡ 对方在线 · 实时对战":"⚡ 상대 온라인 · 실시간 대전","⚔️ 直接应战（免注册）":"⚔️ 바로 도전 (가입 불필요)","⚔️ 应战（免注册）":"⚔️ 도전 (가입 불필요)","✅ 不用注册，打开就能玩":"✅ 가입 없이 열고 바로 플레이","打完直接看结果":"끝나면 바로 결과 확인","同一套题、同样限时，打完直接看对比":"같은 문제, 같은 제한 시간 — 끝나면 바로 비교","⚔️ 应战记录":"⚔️ 도전 기록","🏆 挑战排名":"🏆 도전 순위","逛逛单词擂台":"단어 아레나 둘러보기","来和我单词闪电对决！":"단어 번개 대결 하자!","我在单词擂台等你应战！":"단어 아레나에서 기다릴게!","对方在线":"상대 온라인","对方不在线，也能直接挑战 TA":"상대가 오프라인이어도 도전할 수 있어요","实时连接失败，也可以直接挑战 TA":"실시간 연결 실패 — 그래도 도전할 수 있어요","已邀请，等待对方接受…":"초대함 — 상대의 수락을 기다리는 중…","对方暂未接受，可以先直接挑战 TA":"상대가 아직 수락하지 않았어요 — 먼저 바로 도전할 수 있어요","对方正在对战中，可以先直接挑战 TA":"상대가 대전 중이에요 — 먼저 바로 도전할 수 있어요","对方稍后再战，可以先直接挑战 TA":"상대가 나중에 대전해요 — 먼저 바로 도전할 수 있어요","强胜弱少加分，弱胜强多加分（Elo）":"강한 상대를 이기면 더 많이, 약한 상대를 이기면 더 적게 점수를 받아요 (Elo)","以弱胜强":"이변 승리","还有谁敢来？":"또 도전할 사람?","下次一定赢回来":"다음엔 꼭 되찾을 거야","🔥 复仇！发起我的闪电对决":"🔥 복수! 내 번개 대결 시작","💾 保存海报":"💾 포스터 저장","看应战记录":"도전 기록 보기","等待应战":"도전 대기 중","擂主":"챔피언","全部简单词":"모두 쉬운 단어","面试 + 进阶词":"면접 + 고급","敢来吗？":"도전할래?","好友不用注册就能应战，同一套 20 题、同样限时":"친구는 가입 없이 도전할 수 있어요 — 같은 20문제, 같은 제한 시간","查看挑战排名":"도전 순위 보기","现在我是擂主！":"이제 내가 챔피언!","你敢来吗？":"도전할 수 있겠어?","🔥 复仇！换一套题发回去":"🔥 복수! 새 문제로 되돌려 보내기","💾 保存战绩海报":"💾 결과 포스터 저장","🛡️ 护盾抵消了这次答错，继续爬！":"🛡️ 보호막이 이번 오답을 막아 줬어요 — 계속 올라가요!","新纪录！你能超过我吗？":"신기록! 나를 넘을 수 있어?","你能爬多高？":"얼마나 높이 오를 수 있을까?","再爬一次":"다시 오르기","全站一起来打 Boss！":"모두 함께 보스를 물리쳐요!","看全站进度":"전체 진행 상황 보기","📝 本局还没答题":"📝 이번 판은 아직 답하지 않았어요","🎯 本局全部答对，没有错词":"🎯 이번 판 모두 정답, 틀린 단어 없음","🔁 一键复习错词":"🔁 틀린 단어 복습","错词复习":"틀린 단어 복습","全部记住了！":"모두 기억했어요!","结算中…":"결과 계산 중…","🎁 获得 1 个词卡盲盒！":"🎁 단어 카드 블라인드 박스 1개 획득!","去开盲盒":"블라인드 박스 열러 가기","📤 发给好友":"📤 친구에게 보내기","已复制，去微信粘贴给好友":"복사했어요 — WeChat에서 친구에게 붙여 넣으세요","复制下面的文字发给好友":"아래 글을 복사해 친구에게 보내세요","海报已保存（手机可长按图片保存）":"포스터를 저장했어요 (휴대폰에서는 이미지를 길게 눌러 저장)","扫码来应战":"스캔해서 도전","单词擂台 · 免注册直接应战":"단어 아레나 · 가입 없이 도전","免注册 · 打开就能玩":"가입 불필요 · 열고 바로 플레이","邀请链接暂时不可用，请稍后再试":"초대 링크를 지금 사용할 수 없어요. 잠시 후 다시 시도해 주세요","我在单词擂台等你来战！":"단어 아레나에서 기다릴게!","邀请链接无效":"유효하지 않은 초대 링크","进入擂台":"아레나 입장","这是你自己的邀请链接，发给好友吧":"회원님 본인의 초대 링크예요 — 친구에게 보내세요","🥊 立即开始闪电对决":"🥊 지금 번개 대결 시작","对手：奇奇木桩":"상대: 치치 허수아비","📝 先注册，保存战绩和奖励":"📝 먼저 가입하고 기록과 보상 저장","注册保存战绩":"가입하고 기록 저장","单词擂台 · TeamLingua":"단어 아레나 · TeamLingua","单词擂台":"단어 아레나","奇奇":"치치","连对 3 题充能":"3문제 연속 정답 시 충전","战绩海报":"결과 포스터","挑战海报":"도전 포스터","无尽之塔海报":"무한의 탑 포스터","Boss 海报":"보스 포스터","返回主站 TeamLingua":"메인 사이트 TeamLingua로 돌아가기","秒":"초","伤害":"데미지","胜":"승","败":"패","层":"층","分":"점","我爬到第":"오른 층:","我对奇奇造成":"치치에게 준 데미지","我对奇奇木桩打出":"치치 허수아비에게 준 데미지","最高纪录":"최고 기록"},"pat":[["^游客 ([A-Za-z0-9]+)$","게스트 $1"],["^我赢了 ?(.*)$","$1 님을 이겼어요"],["^我挑战了 ?(.*)$","$1 님에게 도전했어요"],["^我对奇奇木桩打出 ?(.*) 伤害$","치치 허수아비에게 $1 데미지"],["^当前段位 · 段位分 (.*)$","현재 랭크 · 랭크 점수 $1"],["^再得 (.*) 段位分升 (.*?) · (.*) 胜 (.*) 负$","$2까지 $1 랭크 점수 남음 · $3승 $4패"],["^题库：(.*?)（升到(.*?)解锁(.*?)）$","문제 범위: $1 ($2 달성 시 $3 해제)"],["^题库：(.*)$","문제 범위: $1"],["^连胜火焰 (.*) 天$","연승 불꽃 · $1일"],["^答错即止 · 最高 (.*) 层$","틀리면 종료 · 최고 $1층"],["^👑 第 (.*) 层 · 你的纪录$","👑 $1층 · 내 기록"],["^第 (.*) 层$","$1층"],["^第 (.*) 题$","$1번 문제"],["^最高纪录：第 (.*) 层$","최고 기록: $1층"],["^最高纪录 (.*) 层 · 题库上限：(.*)$","최고 기록 $1층 · 문제 범위 상한: $2"],["^(.*) 层 · 题库上限：(.*)$","$1층 · 문제 범위 상한: $2"],["^(.*) 层$","$1층"],["^本周 (.*) 人参战，已打掉 (.*) 血 · 奇奇已被击倒！$","이번 주 $1명 참전, $2 데미지 · 치치를 물리쳤어요!"],["^本周 (.*) 人参战，已打掉 (.*) 血$","이번 주 $1명 참전, $2 데미지"],["^每周一重置 · 本周截止 (.*)月(.*)日$","매주 월요일 초기화 · 이번 주 마감 $1월 $2일"],["^(.*) 血$","$1 HP"],["^🎁 盲盒 × (.*)$","🎁 블라인드 박스 × $1"],["^已获得「(.*)」纪念徽章$","“$1” 기념 배지 획득"],["^我今天学了「(.*)」这个词。$","오늘은 “$1” 단어를 배웠어요."],["^🏅 集齐「(.*?)」，获得纪念徽章！$","🏅 “$1” 세트 완성 — 기념 배지 획득!"],["^🌰 普通种子 \\+ ?(.*)$","🌰 일반 씨앗 + $1"],["^🌟 高级种子 \\+ ?(.*)$","🌟 고급 씨앗 + $1"],["^✨ 稀有种子 \\+ ?(.*)$","✨ 희귀 씨앗 + $1"],["^🎁 宝箱题：(.*)$","🎁 상자 문제: $1"],["^对手使用了 ?(.*)$","상대가 $1 사용"],["^⬆ 升级到「(.*?)」词$","⬆ “$1” 단어로 상승"],["^⬇ 回到「(.*?)」词$","⬇ “$1”(으)로 돌아감"],["^对手题目：(.*)$","상대 문제: $1"],["^(.*) 题$","$1문제"],["^(.*)）来应战了！$","$1) 님이 도전을 받았어요!"],["^⏳ 剩 ?(.*)$","⏳ $1 남음"],["^已有 (.*) 人应战$","$1명이 도전함"],["^发起人：(.*)$","만든 사람: $1"],["^(.*)）发起闪电对决$","$1) 님이 번개 대결 시작"],["^TA 的战绩：(.*) 秒击倒木桩$","상대 기록: $1초 만에 허수아비 격파"],["^TA 的战绩：(.*)$","상대 기록: $1"],["^· 双方各 (.*) 血$","· 양쪽 각각 $1 HP"],["^对手段位 ?(.*?) · 我的段位 ?(.*?) → 段位分 ?(.*)$","상대 랭크 $1 · 내 랭크 $2 → 랭크 점수 $3"],["^我（(.*?)）击败了(.*)$","나 ($1) 님이 $2 님을 이김"],["^我击败了 ?(.*)$","$1 님을 이김"],["^惜败 ?(.*)$","$1 님에게 아쉽게 패배"],["^段位分 \\+ ?(.*)$","랭크 점수 + $1"],["^段位分 ?(.*)$","랭크 점수 $1"],["^(.*) 分$","$1점"],["^挑战卡 · ?(.*)$","도전 카드 · $1"],["^(.*) / 20 题$","$1 / 20문제"],["^单词擂台 · (.*)$","단어 아레나 · $1"],["^我在单词擂台（(.*?)）拿了 (.*) 分，敢来挑战吗？$","단어 아레나($1)에서 $2점을 받았어 — 도전해 볼래?"],["^🧗 第 ?(.*) 层$","🧗 $1층"],["^我爬到第 ?(.*) 层$","$1층까지 올랐어요"],["^📕 本局错词（(.*)）$","📕 이번 판 틀린 단어 ($1)"],["^还有 (.*) 个词要再看看$","다시 볼 단어 $1개 남음"],["^(.*) 邀请你来单词擂台$","$1 님이 단어 아레나로 초대했어요"],["^对手：(.*) 的战绩$","상대: $1 님의 기록"],["^对手：(.*)$","상대: $1"],["^对奇奇木桩打出 ?(.*) 伤害$","치치 허수아비에게 $1 데미지"],["^我对奇奇木桩打出 ?(.*)$","치치 허수아비에게 $1 데미지를 줬어요"],["^(.*) · 免注册直接玩$","$1 · 가입 없이 플레이"],["^青铜 (.*)$","브론즈 $1"],["^白银 (.*)$","실버 $1"],["^黄金 (.*)$","골드 $1"],["^铂金 (.*)$","플래티넘 $1"],["^钻石 (.*)$","다이아 $1"],["^王者 (.*)$","킹 $1"]],"rank":{"青铜":"브론즈","白银":"실버","黄金":"골드","铂金":"플래티넘","钻石":"다이아","王者":"킹","简单词":"쉬운 단어","面试词":"면접 단어","进阶词":"고급 단어","简单 + 面试词":"쉬운 단어 + 면접 단어","简单 + 面试 + 进阶词":"쉬운 단어 + 면접 단어 + 고급 단어"},"share":[["我在单词擂台等你来战！","단어 아레나에서 기다릴게! "],["好友注册并完成第一次练习，你们各得 \\+50 积分和 1 个词卡盲盒","친구가 가입하고 첫 연습을 마치면 둘 다 +50점과 단어 카드 블라인드 박스 1개"],["我发起了单词闪电对决，来和我对打！","단어 번개 대결을 시작했어요. 나랑 붙어 볼래?"],["来和我单词闪电对决！","단어 번개 대결 하자!"],["我在单词擂台等你应战！","단어 아레나에서 기다릴게!"],["全站一起来打 Boss！","모두 함께 보스를 물리쳐요!"],["新纪录！你能超过我吗？","신기록! 나를 넘을 수 있어?"],["你能爬多高？","얼마나 높이 오를 수 있을까?"],["敢来吗？","도전할래?"],["你敢来吗？","도전할 수 있겠어?"],["分，敢来挑战吗？","점을 받았어 — 도전해 볼래?"],["我在单词擂台（","단어 아레나("],["）拿了 "," )에서 "],["单词擂台","단어 아레나"]]},"th":{"exact":{"‹ 返回主站":"‹ กลับไปหน้าหลัก","⚔️ 单词":"⚔️ คำศัพท์","擂台":"สนามประลอง","对战":"ต่อสู้","无尽之塔":"หอคอยไม่สิ้นสุด","Boss":"Boss","我的词卡":"การ์ดคำศัพท์ของฉัน","青铜":"บรอนซ์","白银":"ซิลเวอร์","黄金":"โกลด์","铂金":"แพลทินัม","钻石":"ไดมอนด์","王者":"คิง","连胜火焰":"เปลวไฟชนะต่อเนื่อง","今天已点燃，明天继续":"จุดแล้ววันนี้ — พรุ่งนี้มาต่อ","今天再打 1 局，火焰不灭":"เล่นอีก 1 ตาวันนี้เพื่อไม่ให้ไฟดับ","每天打 1 局点燃火焰，断一天清零":"เล่นวันละ 1 ตาเพื่อจุดไฟ ขาดไปหนึ่งวันไฟจะรีเซ็ต","闪电对决":"ดวลสายฟ้า","实时 PK · 打到对方归零":"PK สด · สู้จนกว่าอีกฝ่ายเหลือศูนย์","发起挑战卡":"สร้างการ์ดท้าดวล","20 题 · 24 小时等人应战":"20 ข้อ · รอคนมารับคำท้า 24 ชั่วโมง","奇奇 Boss 战":"ศึกบอสฉีฉี","全站一起打 · 每天 3 次":"ทุกคนช่วยกัน · วันละ 3 ครั้ง","🎯 段位相近的对手":"🎯 คู่ต่อสู้ที่ระดับใกล้กัน","加载中…":"กำลังโหลด…","应战":"รับคำท้า","📨 邀请好友来擂台":"📨 เชิญเพื่อนมาสนามประลอง","好友注册并完成第一次练习，你们各得 +50 积分和 1 个词卡盲盒":"เมื่อเพื่อนสมัครและทำการฝึกครั้งแรกเสร็จ ทั้งคู่ได้ +50 คะแนนและกล่องสุ่มการ์ดคำศัพท์ 1 กล่อง","（「第一次练习」指注册后完成一次学习：打卡、答每日一题或复习单词本，任一即可）":"(“การฝึกครั้งแรก” หมายถึงการเรียนหนึ่งครั้งหลังสมัคร: เช็กอิน ตอบคำถามประจำวัน หรือทบทวนสมุดคำศัพท์ อย่างใดอย่างหนึ่งก็ได้)","邀请":"เชิญ","🏅 本周擂主榜":"🏅 แชมป์ประจำสัปดาห์","暂时没有段位相近的挑战，发起一个吧":"ตอนนี้ไม่มีคู่ต่อสู้ที่ระดับใกล้กัน — ลองสร้างสักตา","加载失败":"โหลดไม่สำเร็จ","本周还没有人上榜，打一局就能上榜":"สัปดาห์นี้ยังไม่มีใครติดอันดับ — เล่นสักตาเพื่อขึ้นอันดับ","按本周获得的段位分排名":"เรียงตามคะแนนระดับที่ได้ในสัปดาห์นี้","榜单加载失败":"โหลดอันดับไม่สำเร็จ","难度 ↑ 中级":"ความยาก ↑ ระดับกลาง","难度 ↑ 高级":"ความยาก ↑ ระดับสูง","答错一题即结束 · 越往上越难、限时越短 · 第 10 层起可得盲盒":"ตอบผิดหนึ่งข้อก็จบ · ยิ่งสูงยิ่งยากและเวลาน้อยลง · ตั้งแต่ชั้น 10 มีโอกาสได้กล่องสุ่ม","🧗 开始闯塔":"🧗 เริ่มปีน","🏔️ 无尽之塔排行榜":"🏔️ อันดับหอคอยไม่สิ้นสุด","按最高层数排名":"เรียงตามชั้นสูงสุด","还没有人上榜，来创造第一个纪录":"ยังไม่มีใครติดอันดับ — มาสร้างสถิติแรกกัน","奇奇 · 词汇魔王":"ฉีฉี · จอมมารคำศัพท์","本周还没有人出手，你来打第一刀":"สัปดาห์นี้ยังไม่มีใครลงมือ — มาโจมตีเป็นคนแรก","⚔️ 本周伤害榜":"⚔️ อันดับความเสียหายประจำสัปดาห์","我本周伤害":"ความเสียหายของฉันสัปดาห์นี้","今日入场券":"ตั๋วเข้าวันนี้","今天 3 次已用完":"วันนี้ใช้ครบ 3 ครั้งแล้ว","⚔️ 进场挑战（20 题）":"⚔️ เข้าต่อสู้ (20 ข้อ)","本周还没有人对奇奇造成伤害":"สัปดาห์นี้ยังไม่มีใครทำร้ายฉีฉี","赢下对战 / 挑战卡、爬到 10 层、单次 Boss 伤害 ≥100 可得盲盒":"ชนะการดวล / การ์ดท้าดวล ขึ้นถึงชั้น 10 หรือทำดาเมจบอส ≥100 ในหนึ่งตา เพื่อรับกล่องสุ่ม","开盲盒":"เปิดกล่องสุ่ม","👑 会员加成已生效":"👑 โบนัสสมาชิกมีผลแล้ว","👑 会员抽到稀有卡、传说卡的概率更高":"👑 สมาชิกมีโอกาสได้การ์ดหายากและการ์ดตำนานมากขึ้น","开通会员":"สมัครสมาชิก","🏅 集齐整套可获得纪念徽章":"🏅 สะสมครบชุดเพื่อรับเหรียญที่ระลึก","📕 我的错词":"📕 คำที่ฉันตอบผิด","注册登录后可查看对战中答错的词":"สมัครเพื่อดูคำที่ตอบผิดในการต่อสู้","还没有错词，继续保持":"ยังไม่มีคำที่ตอบผิด — สู้ต่อไป","游客战绩只存在这台设备。注册后可保存战绩、查看错词、保留段位":"ผลของแขกบันทึกไว้ในอุปกรณ์นี้เท่านั้น สมัครเพื่อบันทึกผล ดูคำที่ตอบผิด และเก็บระดับไว้","注册 / 登录":"สมัคร / เข้าสู่ระบบ","🥊 发起闪电对决":"🥊 เริ่มดวลสายฟ้า","先和「奇奇木桩」打一局，留下你的战绩。":"ลองสู้กับ “หุ่นฉีฉี” ก่อนหนึ่งตาเพื่อบันทึกผลของคุณ","好友打开链接时：你在线就实时对战，不在线时好友也能直接挑战你。":"เมื่อเพื่อนเปิดลิงก์: ถ้าคุณออนไลน์จะสู้แบบสด ถ้าไม่ออนไลน์เพื่อนก็ยังท้าคุณได้โดยตรง","双方各按自己的水平出题，只比对错和速度。":"แต่ละฝ่ายได้คำถามตามระดับของตัวเอง นับแค่ถูกผิดและความเร็ว","开始挑战":"เริ่มท้าดวล","取消":"ยกเลิก","📨 发起挑战卡":"📨 สร้างการ์ดท้าดวล","选难度：好友会做同一套 20 题":"เลือกความยาก: เพื่อนจะได้ทำ 20 ข้อเดียวกัน","简单":"ง่าย","普通":"ปกติ","困难":"ยาก","（全部简单词）":"(คำง่ายทั้งหมด)","（简单 + 面试词）":"(คำง่าย + คำสัมภาษณ์)","（面试 + 进阶词）":"(คำสัมภาษณ์ + คำขั้นสูง)","📚 面试开场":"📚 เริ่มต้นการสัมภาษณ์","📚 职场能力":"📚 ทักษะในที่ทำงาน","📚 谈薪入职":"📚 เงินเดือนและเริ่มงาน","📚 交通出行":"📚 การเดินทาง","📚 生活日常":"📚 ชีวิตประจำวัน","📚 情绪性格":"📚 อารมณ์และนิสัย","📚 饮食餐厅":"📚 อาหารและร้านอาหาร","📚 购物消费":"📚 ช้อปปิ้ง","📚 医疗健康":"📚 สุขภาพและการแพทย์","📚 校园学习":"📚 โรงเรียนและการเรียน","📚 社交礼貌":"📚 สังคมและมารยาท","面试开场":"เริ่มต้นการสัมภาษณ์","职场能力":"ทักษะในที่ทำงาน","谈薪入职":"เงินเดือนและเริ่มงาน","交通出行":"การเดินทาง","生活日常":"ชีวิตประจำวัน","情绪性格":"อารมณ์และนิสัย","饮食餐厅":"อาหารและร้านอาหาร","购物消费":"ช้อปปิ้ง","医疗健康":"สุขภาพและการแพทย์","校园学习":"โรงเรียนและการเรียน","社交礼貌":"สังคมและมารยาท","已是最高段位":"อยู่ระดับสูงสุดแล้ว","今天 3 次 Boss 战已用完，明天再来":"วันนี้ใช้ศึกบอสครบ 3 ครั้งแล้ว — พรุ่งนี้ค่อยมา","这张挑战卡已过期（24 小时）":"การ์ดท้าดวลนี้หมดอายุแล้ว (24 ชั่วโมง)","挑战不存在":"ไม่พบการท้าดวล","没有可开的盲盒":"ไม่มีกล่องสุ่มให้เปิด","今天发起的挑战太多了，明天再来":"วันนี้คุณสร้างการท้าดวลมากเกินไป — พรุ่งนี้ค่อยมา","登录后才能查看错词":"เข้าสู่ระบบเพื่อดูคำที่ตอบผิด","网络开小差了，请重试":"เครือข่ายขัดข้อง กรุณาลองใหม่","游客":"แขก","🔊 听发音":"🔊 ฟังเสียง","收起":"ปิด","重复卡 · 已收入图鉴":"การ์ดซ้ำ · เพิ่มลงในคอลเลกชันแล้ว","新卡！已收入图鉴":"การ์ดใหม่! เพิ่มลงในคอลเลกชันแล้ว","🎁 盲盒掉落：":"🎁 กล่องสุ่มได้:","实时对战中":"กำลังต่อสู้แบบสด","听发音，选出正确单词":"ฟังเสียงแล้วเลือกคำที่ถูก","看中文选英文":"ดูความหมายแล้วเลือกคำภาษาอังกฤษ","🎁 宝箱题 · 答对得 1 个道具":"🎁 คำถามหีบ · ตอบถูกได้ไอเทม 1 ชิ้น","🛡️ 被对手护盾挡住":"🛡️ ถูกโล่ของคู่ต่อสู้ป้องกัน","暴击":"คริติคอล","🎁 宝箱题":"🎁 คำถามหีบ","⚡ 连对充能":"⚡ ชาร์จด้วยการตอบถูกต่อเนื่อง","护盾":"โล่","挡下下一次伤害":"ป้องกันการโจมตีครั้งถัดไป","双倍伤害":"ความเสียหายสองเท่า","下一题答对伤害 ×2":"ตอบถูกข้อถัดไปทำความเสียหาย ×2","冻结":"แช่แข็ง","对手暂停 3 秒":"คู่ต่อสู้หยุด 3 วินาที","去掉两个错误选项":"ตัดตัวเลือกผิดสองข้อ","本题去掉 2 个错误选项":"ตัดตัวเลือกผิด 2 ข้อในข้อนี้","充能":"ชาร์จ","空道具槽":"ช่องไอเทมว่าง","🛡️ 护盾生效":"🛡️ โล่ทำงานอยู่","⚔️ 下题 ×2":"⚔️ ข้อถัดไป ×2","（种子袋满，已放进家园宝箱）":"(ถุงเมล็ดเต็ม — เก็บไว้ในหีบบ้าน)","道具槽已满，先用掉一个":"ช่องไอเทมเต็ม — ใช้ไปหนึ่งชิ้นก่อน","护盾已在生效中":"โล่ทำงานอยู่แล้ว","🛡️ 护盾已生效：挡下下一次伤害":"🛡️ โล่ทำงานอยู่: ป้องกันการโจมตีครั้งถัดไป","双倍已在生效中":"ความเสียหายสองเท่าทำงานอยู่แล้ว","⚔️ 下一题答对伤害 ×2":"⚔️ ตอบถูกข้อถัดไปทำความเสียหาย ×2","❄️ 对手被冻结 3 秒":"❄️ คู่ต่อสู้ถูกแช่แข็ง 3 วินาที","等下一题出现再用":"รอให้ข้อถัดไปขึ้นก่อนจึงใช้ได้","✂️ 去掉了两个错误选项":"✂️ ตัดตัวเลือกผิดสองข้อแล้ว","你被对手冻结 3 秒！":"คุณถูกคู่ต่อสู้แช่แข็ง 3 วินาที!","面试":"สัมภาษณ์","进阶":"ขั้นสูง","我":"ฉัน","🛡️ 逆风补给：护盾已自动生效，挡下这一击":"🛡️ ตัวช่วยตอนเสียเปรียบ: โล่เปิดอัตโนมัติและป้องกันการโจมตีนี้","🛡️ 护盾挡住":"🛡️ โล่ป้องกันแล้ว","奇奇木桩":"หุ่นฉีฉี","不还手":"ไม่ตอบโต้","我击倒了奇奇木桩":"ฉันล้มหุ่นฉีฉีได้","来和我对打吗？":"มาสู้กับฉันไหม?","答对":"ตอบถูก","最快一题":"ข้อที่เร็วที่สุด","最高连击":"คอมโบสูงสุด","等待对手应战… 保持此页打开就能实时对战":"กำลังรอคู่ต่อสู้… เปิดหน้านี้ค้างไว้เพื่อสู้แบบสด","返回擂台":"กลับไปสนามประลอง","我发起了单词闪电对决，来和我对打！":"ฉันเริ่มดวลคำศัพท์สายฟ้าแล้ว — มาสู้กับฉันไหม?","现在开始实时闪电对决？双方各按自己的水平出题。":"เริ่มดวลสายฟ้าแบบสดตอนนี้ไหม? แต่ละฝ่ายได้คำถามตามระดับของตัวเอง","开始实时对战":"เริ่มต่อสู้แบบสด","稍后":"ไว้ทีหลัง","在线":"ออนไลน์","对手已离开":"คู่ต่อสู้ออกไปแล้ว","实时对战即将开始":"การต่อสู้แบบสดกำลังจะเริ่ม","加载挑战中…":"กำลังโหลดการท้าดวล…","去擂台看看":"ไปที่สนามประลอง","还没有人应战":"ยังไม่มีใครรับคำท้า","（发起人）":"(ผู้สร้าง)","（我）":"(ฉัน)","击败擂主":"ชนะแชมป์","被击败":"แพ้","已结束":"จบแล้ว","当前擂主":"แชมป์ปัจจุบัน","TA 的战绩已就绪":"ผลของเขาพร้อมแล้ว","双方各按自己的水平出题，只比对错和速度":"แต่ละฝ่ายได้คำถามตามระดับของตัวเอง นับแค่ถูกผิดและความเร็ว","正在查看对方是否在线…":"กำลังตรวจสอบว่าเขาออนไลน์ไหม…","这是你发起的挑战":"นี่คือการท้าดวลของคุณ","我也发一张挑战卡":"ฉันก็จะสร้างการ์ดท้าดวลด้วย","⚡ 对方在线 · 实时对战":"⚡ เขาออนไลน์ · ต่อสู้แบบสด","⚔️ 直接应战（免注册）":"⚔️ รับคำท้าทันที (ไม่ต้องสมัคร)","⚔️ 应战（免注册）":"⚔️ รับคำท้า (ไม่ต้องสมัคร)","✅ 不用注册，打开就能玩":"✅ ไม่ต้องสมัคร — เปิดแล้วเล่นได้เลย","打完直接看结果":"เล่นจบดูผลได้ทันที","同一套题、同样限时，打完直接看对比":"คำถามชุดเดียวกัน เวลาเท่ากัน — เล่นจบเปรียบเทียบได้ทันที","⚔️ 应战记录":"⚔️ ประวัติการรับคำท้า","🏆 挑战排名":"🏆 อันดับการท้าดวล","逛逛单词擂台":"เดินเล่นในสนามประลองคำศัพท์","来和我单词闪电对决！":"มาดวลคำศัพท์สายฟ้ากับฉันสิ!","我在单词擂台等你应战！":"ฉันรอคุณอยู่ในสนามประลองคำศัพท์!","对方在线":"คู่ต่อสู้ออนไลน์","对方不在线，也能直接挑战 TA":"เขาออฟไลน์ แต่คุณก็ยังท้าได้","实时连接失败，也可以直接挑战 TA":"เชื่อมต่อแบบสดไม่สำเร็จ — คุณก็ยังท้าได้","已邀请，等待对方接受…":"เชิญแล้ว — รอให้เขายอมรับ…","对方暂未接受，可以先直接挑战 TA":"เขายังไม่ยอมรับ — คุณท้าได้โดยตรงก่อน","对方正在对战中，可以先直接挑战 TA":"เขากำลังต่อสู้อยู่ — คุณท้าได้โดยตรงก่อน","对方稍后再战，可以先直接挑战 TA":"เขาจะเล่นทีหลัง — คุณท้าได้โดยตรงก่อน","强胜弱少加分，弱胜强多加分（Elo）":"ชนะคู่ต่อสู้ที่เก่งกว่าได้คะแนนมากกว่า ชนะคนที่อ่อนกว่าได้คะแนนน้อยกว่า (Elo)","以弱胜强":"ชนะทั้งที่เป็นรอง","还有谁敢来？":"มีใครกล้ามาอีกไหม?","下次一定赢回来":"คราวหน้าจะเอาคืนให้ได้","🔥 复仇！发起我的闪电对决":"🔥 แก้แค้น! เริ่มดวลสายฟ้าของฉัน","💾 保存海报":"💾 บันทึกโปสเตอร์","看应战记录":"ดูประวัติการรับคำท้า","等待应战":"รอผู้รับคำท้า","擂主":"แชมป์","全部简单词":"คำง่ายทั้งหมด","面试 + 进阶词":"สัมภาษณ์ + ขั้นสูง","敢来吗？":"กล้าลองไหม?","好友不用注册就能应战，同一套 20 题、同样限时":"เพื่อนรับคำท้าได้โดยไม่ต้องสมัคร — 20 ข้อเดียวกัน เวลาเท่ากัน","查看挑战排名":"ดูอันดับการท้าดวล","现在我是擂主！":"ตอนนี้ฉันเป็นแชมป์แล้ว!","你敢来吗？":"คุณกล้าไหม?","🔥 复仇！换一套题发回去":"🔥 แก้แค้น! ส่งกลับด้วยคำถามชุดใหม่","💾 保存战绩海报":"💾 บันทึกโปสเตอร์ผล","🛡️ 护盾抵消了这次答错，继续爬！":"🛡️ โล่ลบล้างการตอบผิดครั้งนี้ — ปีนต่อเลย!","新纪录！你能超过我吗？":"สถิติใหม่! คุณเอาชนะฉันได้ไหม?","你能爬多高？":"คุณปีนได้สูงแค่ไหน?","再爬一次":"ปีนอีกครั้ง","全站一起来打 Boss！":"ทุกคนมาช่วยกันสู้บอส!","看全站进度":"ดูความคืบหน้าทั้งเว็บ","📝 本局还没答题":"📝 ตานี้ยังไม่ได้ตอบ","🎯 本局全部答对，没有错词":"🎯 ตานี้ตอบถูกทั้งหมด ไม่มีคำที่ผิด","🔁 一键复习错词":"🔁 ทบทวนคำที่ตอบผิด","错词复习":"ทบทวนคำที่ตอบผิด","全部记住了！":"จำได้ทั้งหมดแล้ว!","结算中…":"กำลังคำนวณผล…","🎁 获得 1 个词卡盲盒！":"🎁 คุณได้รับกล่องสุ่มการ์ดคำศัพท์ 1 กล่อง!","去开盲盒":"ไปเปิดกล่องสุ่ม","📤 发给好友":"📤 ส่งให้เพื่อน","已复制，去微信粘贴给好友":"คัดลอกแล้ว — วางส่งให้เพื่อนใน WeChat","复制下面的文字发给好友":"คัดลอกข้อความด้านล่างแล้วส่งให้เพื่อน","海报已保存（手机可长按图片保存）":"บันทึกโปสเตอร์แล้ว (บนมือถือ กดค้างที่รูปเพื่อบันทึก)","扫码来应战":"สแกนเพื่อรับคำท้า","单词擂台 · 免注册直接应战":"สนามประลองคำศัพท์ · รับคำท้าโดยไม่ต้องสมัคร","免注册 · 打开就能玩":"ไม่ต้องสมัคร · เปิดแล้วเล่นได้เลย","邀请链接暂时不可用，请稍后再试":"ลิงก์เชิญใช้ไม่ได้ชั่วคราว กรุณาลองใหม่ภายหลัง","我在单词擂台等你来战！":"ฉันรอคุณอยู่ในสนามประลองคำศัพท์!","邀请链接无效":"ลิงก์เชิญไม่ถูกต้อง","进入擂台":"เข้าสนามประลอง","这是你自己的邀请链接，发给好友吧":"นี่คือลิงก์เชิญของคุณเอง — ส่งให้เพื่อนได้เลย","🥊 立即开始闪电对决":"🥊 เริ่มดวลสายฟ้าตอนนี้","对手：奇奇木桩":"คู่ต่อสู้: หุ่นฉีฉี","📝 先注册，保存战绩和奖励":"📝 สมัครก่อนเพื่อบันทึกผลและรางวัล","注册保存战绩":"สมัครเพื่อบันทึกผล","单词擂台 · TeamLingua":"สนามประลองคำศัพท์ · TeamLingua","单词擂台":"สนามประลองคำศัพท์","奇奇":"ฉีฉี","连对 3 题充能":"ตอบถูกติดกัน 3 ข้อเพื่อชาร์จ","战绩海报":"โปสเตอร์ผล","挑战海报":"โปสเตอร์ท้าดวล","无尽之塔海报":"โปสเตอร์หอคอยไม่สิ้นสุด","Boss 海报":"โปสเตอร์บอส","返回主站 TeamLingua":"กลับไปหน้าหลัก TeamLingua","秒":"วินาที","伤害":"ความเสียหาย","胜":"ชนะ","败":"แพ้","层":"ชั้น","分":"คะแนน","我爬到第":"ฉันปีนถึงชั้น","我对奇奇造成":"ฉันทำดาเมจให้ฉีฉี","我对奇奇木桩打出":"ฉันทำดาเมจให้หุ่นฉีฉี","最高纪录":"สถิติสูงสุด"},"pat":[["^游客 ([A-Za-z0-9]+)$","แขก $1"],["^我赢了 ?(.*)$","ฉันชนะ $1"],["^我挑战了 ?(.*)$","ฉันท้า $1"],["^我对奇奇木桩打出 ?(.*) 伤害$","ฉันทำดาเมจ $1 ให้หุ่นฉีฉี"],["^当前段位 · 段位分 (.*)$","ระดับปัจจุบัน · คะแนนระดับ $1"],["^再得 (.*) 段位分升 (.*?) · (.*) 胜 (.*) 负$","อีก $1 คะแนนระดับจะขึ้น $2 · ชนะ $3 แพ้ $4"],["^题库：(.*?)（升到(.*?)解锁(.*?)）$","คลังคำ: $1 (ถึง $2 เพื่อปลดล็อก $3)"],["^题库：(.*)$","คลังคำ: $1"],["^连胜火焰 (.*) 天$","เปลวไฟชนะต่อเนื่อง · $1 วัน"],["^答错即止 · 最高 (.*) 层$","ตอบผิดก็จบ · สูงสุด $1 ชั้น"],["^👑 第 (.*) 层 · 你的纪录$","👑 ชั้น $1 · สถิติของคุณ"],["^第 (.*) 层$","ชั้น $1"],["^第 (.*) 题$","ข้อ $1"],["^最高纪录：第 (.*) 层$","สถิติสูงสุด: ชั้น $1"],["^最高纪录 (.*) 层 · 题库上限：(.*)$","สถิติสูงสุด $1 ชั้น · คลังคำสูงสุด: $2"],["^(.*) 层 · 题库上限：(.*)$","$1 ชั้น · คลังคำสูงสุด: $2"],["^(.*) 层$","$1 ชั้น"],["^本周 (.*) 人参战，已打掉 (.*) 血 · 奇奇已被击倒！$","สัปดาห์นี้มีผู้ร่วมสู้ $1 คน ทำดาเมจ $2 · ฉีฉีถูกโค่นแล้ว!"],["^本周 (.*) 人参战，已打掉 (.*) 血$","สัปดาห์นี้มีผู้ร่วมสู้ $1 คน ทำดาเมจ $2"],["^每周一重置 · 本周截止 (.*)月(.*)日$","รีเซ็ตทุกวันจันทร์ · สัปดาห์นี้สิ้นสุด $2/$1"],["^(.*) 血$","$1 HP"],["^🎁 盲盒 × (.*)$","🎁 กล่องสุ่ม × $1"],["^已获得「(.*)」纪念徽章$","ได้รับเหรียญที่ระลึก “$1”"],["^我今天学了「(.*)」这个词。$","วันนี้ฉันเรียนคำว่า “$1”"],["^🏅 集齐「(.*?)」，获得纪念徽章！$","🏅 สะสม “$1” ครบ — ได้รับเหรียญที่ระลึก!"],["^🌰 普通种子 \\+ ?(.*)$","🌰 เมล็ดธรรมดา + $1"],["^🌟 高级种子 \\+ ?(.*)$","🌟 เมล็ดขั้นสูง + $1"],["^✨ 稀有种子 \\+ ?(.*)$","✨ เมล็ดหายาก + $1"],["^🎁 宝箱题：(.*)$","🎁 คำถามหีบ: $1"],["^对手使用了 ?(.*)$","คู่ต่อสู้ใช้ $1"],["^⬆ 升级到「(.*?)」词$","⬆ เลื่อนขึ้นเป็นคำ “$1”"],["^⬇ 回到「(.*?)」词$","⬇ กลับไปที่ “$1”"],["^对手题目：(.*)$","คำถามของคู่ต่อสู้: $1"],["^(.*) 题$","$1 ข้อ"],["^(.*)）来应战了！$","$1) รับคำท้าแล้ว!"],["^⏳ 剩 ?(.*)$","⏳ เหลือ $1"],["^已有 (.*) 人应战$","มีผู้รับคำท้า $1 คน"],["^发起人：(.*)$","ผู้สร้าง: $1"],["^(.*)）发起闪电对决$","$1) เริ่มดวลสายฟ้า"],["^TA 的战绩：(.*) 秒击倒木桩$","ผลของเขา: ล้มหุ่นใน $1 วินาที"],["^TA 的战绩：(.*)$","ผลของเขา: $1"],["^· 双方各 (.*) 血$","· แต่ละฝ่ายมี $1 HP"],["^对手段位 ?(.*?) · 我的段位 ?(.*?) → 段位分 ?(.*)$","ระดับคู่ต่อสู้ $1 · ระดับของฉัน $2 → คะแนนระดับ $3"],["^我（(.*?)）击败了(.*)$","ฉัน ($1) ชนะ $2"],["^我击败了 ?(.*)$","ฉันชนะ $1"],["^惜败 ?(.*)$","แพ้ $1 อย่างเฉียดฉิว"],["^段位分 \\+ ?(.*)$","คะแนนระดับ + $1"],["^段位分 ?(.*)$","คะแนนระดับ $1"],["^(.*) 分$","$1 คะแนน"],["^挑战卡 · ?(.*)$","การ์ดท้าดวล · $1"],["^(.*) / 20 题$","$1 / 20 ข้อ"],["^单词擂台 · (.*)$","สนามประลองคำศัพท์ · $1"],["^我在单词擂台（(.*?)）拿了 (.*) 分，敢来挑战吗？$","ฉันได้ $2 คะแนนในสนามประลองคำศัพท์ ($1) — กล้าท้าฉันไหม?"],["^🧗 第 ?(.*) 层$","🧗 ชั้น $1"],["^我爬到第 ?(.*) 层$","ฉันปีนถึงชั้น $1"],["^📕 本局错词（(.*)）$","📕 คำที่ตอบผิดในตานี้ ($1)"],["^还有 (.*) 个词要再看看$","ยังมีอีก $1 คำที่ต้องดูใหม่"],["^(.*) 邀请你来单词擂台$","$1 เชิญคุณมาสนามประลองคำศัพท์"],["^对手：(.*) 的战绩$","คู่ต่อสู้: ผลของ $1"],["^对手：(.*)$","คู่ต่อสู้: $1"],["^对奇奇木桩打出 ?(.*) 伤害$","ทำดาเมจ $1 ให้หุ่นฉีฉี"],["^我对奇奇木桩打出 ?(.*)$","ฉันทำดาเมจ $1 ให้หุ่นฉีฉี"],["^(.*) · 免注册直接玩$","$1 · เล่นได้โดยไม่ต้องสมัคร"],["^青铜 (.*)$","บรอนซ์ $1"],["^白银 (.*)$","ซิลเวอร์ $1"],["^黄金 (.*)$","โกลด์ $1"],["^铂金 (.*)$","แพลทินัม $1"],["^钻石 (.*)$","ไดมอนด์ $1"],["^王者 (.*)$","คิง $1"]],"rank":{"青铜":"บรอนซ์","白银":"ซิลเวอร์","黄金":"โกลด์","铂金":"แพลทินัม","钻石":"ไดมอนด์","王者":"คิง","简单词":"คำง่าย","面试词":"คำสัมภาษณ์","进阶词":"คำขั้นสูง","简单 + 面试词":"คำง่าย + คำสัมภาษณ์","简单 + 面试 + 进阶词":"คำง่าย + คำสัมภาษณ์ + คำขั้นสูง"},"share":[["我在单词擂台等你来战！","ฉันรอคุณอยู่ในสนามประลองคำศัพท์! "],["好友注册并完成第一次练习，你们各得 \\+50 积分和 1 个词卡盲盒","เมื่อเพื่อนสมัครและทำการฝึกครั้งแรกเสร็จ ทั้งคู่ได้ +50 คะแนนและกล่องสุ่มการ์ดคำศัพท์ 1 กล่อง"],["我发起了单词闪电对决，来和我对打！","ฉันเริ่มดวลคำศัพท์สายฟ้าแล้ว — มาสู้กับฉันไหม?"],["来和我单词闪电对决！","มาดวลคำศัพท์สายฟ้ากับฉันสิ!"],["我在单词擂台等你应战！","ฉันรอคุณอยู่ในสนามประลองคำศัพท์!"],["全站一起来打 Boss！","ทุกคนมาช่วยกันสู้บอส!"],["新纪录！你能超过我吗？","สถิติใหม่! คุณเอาชนะฉันได้ไหม?"],["你能爬多高？","คุณปีนได้สูงแค่ไหน?"],["敢来吗？","กล้าลองไหม?"],["你敢来吗？","คุณกล้าไหม?"],["分，敢来挑战吗？"," คะแนน — กล้าท้าฉันไหม?"],["我在单词擂台（","ในสนามประลองคำศัพท์ ("],["）拿了 "," ) ฉันได้ "],["单词擂台","สนามประลองคำศัพท์"]]}};

/* t210-pk-i18n:begin — /pk/ follows the site language (localStorage tl_lang). zh unchanged. Display only. */
(function () {
  'use strict';
  if (window.__pkI18n) return; window.__pkI18n = true;
  var L = 'zh';
  try { L = localStorage.getItem('tl_lang') || 'zh'; } catch (_) {}
  if (L === 'zh' || !window.PK_XL || !window.PK_XL[L]) return;
  var X = window.PK_XL[L], EX = X.exact || {}, PT = X.pat || [], RK = X.rank || {}, WD = X.words || {};
  var HAN = /[\u4e00-\u9fff]/;
  function fixRanks(s) { return s.replace(/青铜|白银|黄金|铂金|钻石|王者|简单词|面试词|进阶词|简单 \+ 面试词|简单 \+ 面试 \+ 进阶词/g, function (w) { return RK[w] || w; }); }
  function tr(s) {
    if (s == null) return s;
    var raw = String(s);
    if (!HAN.test(raw)) return raw;
    var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0], core = raw.trim();
    if (EX[core] != null) return lead + EX[core] + trail;
    for (var i = 0; i < PT.length; i++) {
      var re = new RegExp(PT[i][0]);
      if (re.test(core)) { var out = core.replace(re, PT[i][1]); return lead + fixRanks(out) + trail; }
    }
    if (WD[core] != null) return lead + WD[core] + trail;
    return raw;
  }
  window.__pkTr = tr;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { var v = tr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1 || SKIP[root.tagName]) return;
    ['aria-label', 'title', 'alt', 'placeholder'].forEach(function (a) { if (root.hasAttribute && root.hasAttribute(a)) { var v0 = root.getAttribute(a), v1 = tr(v0); if (v1 !== v0) root.setAttribute(a, v1); } });
    root.querySelectorAll('[aria-label],[title],[alt],[placeholder]').forEach(function (el) { ['aria-label', 'title', 'alt', 'placeholder'].forEach(function (a) { if (el.hasAttribute(a)) { var a0 = el.getAttribute(a), a1 = tr(a0); if (a1 !== a0) el.setAttribute(a, a1); } }); });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    var list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) { var p = t.parentNode; if (p && SKIP[p.tagName]) return; var v = tr(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; });
  }
  function title() { var t = tr(document.title); if (t !== document.title) document.title = t; if (document.documentElement.lang !== L) document.documentElement.lang = L; }
  function start() {
    walk(document.body); title();
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') walk(m.target);
        else if (m.type === 'attributes') walk(m.target);
        else m.addedNodes.forEach(walk);
      });
      title();
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'alt', 'placeholder'] });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  /* posters drawn on canvas, and copied share text */
  try {
    var P = CanvasRenderingContext2D.prototype, ft = P.fillText, st = P.strokeText;
    P.fillText = function (t) { arguments[0] = tr(t); return ft.apply(this, arguments); };
    P.strokeText = function (t) { arguments[0] = tr(t); return st.apply(this, arguments); };
  } catch (_) {}
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      var wt = navigator.clipboard.writeText.bind(navigator.clipboard);
      navigator.clipboard.writeText = function (t) { return wt(trShare(t)); };
    }
  } catch (_) {}
  function trShare(t) {
    if (t == null) return t;
    var s = String(t);
    (X.share || []).forEach(function (p) { s = s.replace(new RegExp(p[0], 'g'), p[1]); });
    return s;
  }
  window.__pkTrShare = trShare;
})();
/* t210-pk-i18n:end */
