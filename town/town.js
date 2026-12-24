/* TeamLingua 模拟人生小镇 — 45° isometric modular town.
 * Positions and street bubbles stay on Realtime Presence/Broadcast (or local fallback).
 * Never writes coordinates to Postgres.
 */
(function () {
  'use strict';
  if (window.__tlTownLoaded) return;
  window.__tlTownLoaded = true;

  var Iso = window.TLIso;
  var ZONES = [
    { k: 'bay', zh: '海景湾', en: 'Ocean Bay', street: '海景湾', yard: 'town/img/yard-ocean.webp', vipYard: 'town/img/yard-ocean.webp', vip: true },
    { k: 'market', zh: '中心商业街', en: 'Market Street', street: '中心商业街', yard: 'town/img/yard-market.webp', vip: false },
    { k: 'forest', zh: '森林溪谷', en: 'Forest Valley', street: '森林溪谷', yard: 'town/img/yard-forest.webp', vip: false },
    { k: 'hill', zh: '山顶花园', en: 'Hill Garden', street: '山顶花园', yard: 'town/img/yard-hill.webp', vipYard: 'town/img/yard-hill.webp', vip: true }
  ];

  var AI = [
    { id: 'ai-qiqi', name: 'Qiqi', role: 'cafe', zone: 'market', gx: 17.4, gy: 20.6, outfit: { gender: 'f', hair: 'bun', top: 'blazer', bot: 'grey', shoe: 'loafer' } },
    { id: 'ai-barista', name: 'Mia', role: 'barista', zone: 'market', gx: 18.6, gy: 19.4, outfit: { gender: 'f', hair: 'bob', top: 'cardigan', bot: 'jeans', shoe: 'white' } },
    { id: 'ai-clerk', name: 'Sam', role: 'clerk', zone: 'market', gx: 21.4, gy: 20.6, outfit: { gender: 'm', hair: 'crop', top: 'tee', bot: 'khaki', shoe: 'canvas' } },
    { id: 'ai-nurse', name: 'Ana', role: 'nurse', zone: 'bay', gx: 19.2, gy: 20.2, outfit: { gender: 'f', hair: 'lowpony', top: 'knit_stripe', bot: 'jeans', shoe: 'white' } }
  ];

  var SIM = [
    { id: 'sim-leo', name: 'Leo', zone: 'bay', gx: 19.2, gy: 14.4, vip: true, outfit: { gender: 'm', hair: 'curtain', top: 'hoodie_mint', bot: 'jeans', shoe: 'white' }, line: 'Hey! Want coffee?' },
    { id: 'sim-wei', name: 'WeiWei', zone: 'market', gx: 19.2, gy: 18.4, outfit: { gender: 'm', hair: 'spiky', top: 'denim', bot: 'jeans', shoe: 'black' }, line: '一起逛街吗？' },
    { id: 'sim-mei', name: 'Mei', zone: 'forest', gx: 19.2, gy: 14.4, outfit: { gender: 'f', hair: 'pony', top: 'hoodie_pink', bot: 'dskirt', shoe: 'pink' }, line: 'Nice garden!' }
  ];

  var DIALOGS = {
    cafe: [
      { npc: 'What would you like to order?', hint: '可以说：A flat white, please.' },
      { npc: 'Would you like that to have here or takeaway?', hint: 'Have here, please.' },
      { npc: 'That will be six dollars fifty. Card is fine.', hint: 'Here you go. Thanks!' }
    ],
    barista: [
      { npc: 'Morning! The cabinet cakes are fresh today.', hint: 'Could I get a slice of carrot cake?' },
      { npc: 'Sure. Would you like it warmed up?', hint: 'Yes, please.' }
    ],
    clerk: [
      { npc: 'Hi there. Looking for anything in particular?', hint: 'Where can I find the milk?' },
      { npc: 'Aisle three, next to the yoghurt.', hint: 'Thanks a lot!' }
    ],
    nurse: [
      { npc: 'Kia ora. Do you have an appointment today?', hint: 'Yes, I booked for three o’clock.' },
      { npc: 'Please take a seat. The GP will call your name.', hint: 'Thank you.' }
    ]
  };

  var GREETS = ['Hey! Nice garden!', 'Want to practice English?', 'Lovely day for a walk!'];
  var SHOP = [
    { k: 'seeds', zh: '作物种子包', price: 20 },
    { k: 'furniture', zh: '庭院家具', price: 40 },
    { k: 'voucher', zh: '搬家券', price: 80 },
    { k: 'vip_pack', zh: 'VIP 家具包', price: 120, vip: true }
  ];

  var OPEN_DISTRICT_NOS = [1];
  var S = {
    open: false, yard: false, cafe: false, district: 1, districts: [1], transitioning: false,
    gx: 12.5, gy: 12.6, zone: 'bay', facing: 1,
    people: {}, near: null, nearKey: '', sheet: null, keys: {}, joy: false, joyOn: false, drag: null,
    backend: true, cafeLeft: 60, cafeTick: null, guestBook: [],
    myPlot: null, plots: [], coins: 74, vip: false, previewVip: false,
    vouchers: 0, aiLeft: 2, walkTarget: null, path: null, ch: null, bc: null, raf: 0,
    lastBroadcast: 0, camX: 0, camY: 0, stage: { x: 0, y: 0, w: 390, h: 844 },
    dialog: null, polishLeft: true, moving: false, bootReady: false, portalLockUntil: 0,
    seeds: 0, friends: [], ripple: null, yardOwner: null, returnGate: null,
    tier: '', dress: null
  };

  var DRESS_ITEMS = [
    ['buzz', 'hair', '清爽寸头', 'u', 0], ['bob', 'hair', '波波头', 'f', 0], ['spiky', 'hair', '蓬松短发', 'u', 80],
    ['pony', 'hair', '高马尾', 'f', 80], ['curly', 'hair', '棕色卷发', 'u', 150], ['bun', 'hair', '丸子头', 'u', 150],
    ['side', 'hair', '侧分油头', 'm', 150], ['twin', 'hair', '双马尾', 'f', 150], ['wavy', 'hair', '长卷发', 'f', 150],
    ['crop', 'hair', '碎盖短发', 'm', 80], ['curtain', 'hair', '中分刘海', 'm', 150], ['blond', 'hair', '金色蓬松短发', 'm', 150],
    ['straight', 'hair', '黑长直', 'f', 150], ['braid', 'hair', '侧编麻花辫', 'f', 150], ['lowpony', 'hair', '低马尾', 'f', 80],
    ['tee', 'top', '白色T恤', 'u', 0], ['hoodie_mint', 'top', '薄荷卫衣', 'u', 80], ['hoodie_pink', 'top', '粉色卫衣', 'u', 80],
    ['stripe', 'top', '条纹长袖', 'u', 80], ['knit_stripe', 'top', '条纹针织衫', 'u', 80], ['denim', 'top', '牛仔外套', 'u', 150],
    ['varsity', 'top', '薄荷棒球夹克', 'u', 150], ['blazer', 'top', '校服西装', 'u', 300], ['hoodie_grey', 'top', '灰色卫衣', 'u', 80],
    ['cardigan', 'top', '米白针织开衫', 'u', 150], ['tee_yellow', 'top', '柠檬黄T恤', 'u', 0],
    ['hoodie_starry', 'top', '星空卫衣', 'u', 200, 1], ['dr_plaid', 'top', '红绿格连衣裙', 'f', 0],
    ['dr_floral', 'top', '碎花夏日裙', 'f', 80], ['dr_velvet', 'top', '丝绒小礼裙', 'f', 300, 1],
    ['khaki', 'bot', '卡其短裤', 'u', 0], ['dshorts', 'bot', '牛仔短裤', 'u', 0], ['jeans', 'bot', '牛仔裤', 'u', 80],
    ['olive', 'bot', '橄榄长裤', 'u', 150], ['grey', 'bot', '灰色西裤', 'u', 150], ['dskirt', 'bot', '牛仔短裙', 'f', 80],
    ['star_skirt', 'bot', '星点短裙', 'f', 200, 1], ['navy', 'bot', '藏青休闲裤', 'm', 80],
    ['none', 'shoe', '光脚', 'u', 0], ['white', 'shoe', '小白鞋', 'u', 80], ['canvas', 'shoe', '藏青帆布鞋', 'u', 80],
    ['loafer', 'shoe', '乐福鞋', 'u', 150], ['gold_boots', 'shoe', '鎏金短靴', 'u', 200, 1], ['pink', 'shoe', '粉色芭蕾鞋', 'f', 150]
  ];
  var DRESS_PRESETS = [
    { k: 'street', zh: '街头日常', outfit: { gender: 'f', hair: 'pony', top: 'hoodie_pink', bot: 'dskirt', shoe: 'pink' } },
    { k: 'campus', zh: '校园西装', outfit: { gender: 'f', hair: 'bun', top: 'blazer', bot: 'grey', shoe: 'loafer' } },
    { k: 'vip', zh: 'VIP 星空', vip: true, outfit: { gender: 'm', hair: 'curtain', top: 'hoodie_starry', bot: 'jeans', shoe: 'gold_boots' } },
    { k: 'svip', zh: 'SVIP 礼裙', vip: true, outfit: { gender: 'f', hair: 'wavy', top: 'dr_velvet', bot: 'star_skirt', shoe: 'gold_boots' } }
  ];

  function $(id) { return document.getElementById(id); }
  function lang() { try { return (window.getLang ? window.getLang() : 'zh') || 'zh'; } catch (_) { return 'zh'; } }
  function zh() { return lang() === 'zh'; }
  function t(z, e) { return zh() ? z : e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { var u = (window.appState || {}).currentUser; return (u && u.id) || null; }
  function meName() { var u = (window.appState || {}).currentUser; return (u && (u.name || u.username)) || t('我', 'Me'); }
  function coinsNow() {
    var u = (window.appState || {}).currentUser;
    if (u && u.points != null) return +u.points || 0;
    try { return +localStorage.getItem('tl_town_coins') || 74; } catch (_) { return 74; }
  }
  function previewMode() {
    var h = location.hostname || '';
    return h === 'localhost' || h === '127.0.0.1' || /preview|pages\.dev/.test(h) || /[?&]town_preview=1/.test(location.search);
  }
  function isVip() {
    if (S.previewVip) return true;
    try { if (window.__TL_PW1_MEMBER_MOCK === true) return true; } catch (_) {}
    try { var st = window.__tlMemST; if (st && st.data && st.data.is_member) return true; } catch (_) {}
    return !!S.vip;
  }
  function myTier() {
    if (S.previewVip) return S.tier || 'm';
    try {
      var st = window.__tlMemST;
      if (st && st.data && st.data.is_member) return st.data.period === 'y' || st.data.period === 'q' ? st.data.period : 'm';
    } catch (_) {}
    try { if (uid() && window.tlMemberTier) { var t = window.tlMemberTier(uid()); if (t) return t; } } catch (_) {}
    return S.vip ? (S.tier || 'm') : '';
  }
  function tierTok(tier) { return tier === 'y' ? 'SVIP' : tier === 'q' ? 'VIP+' : tier === 'm' ? 'VIP' : ''; }
  function badgeHtml(tier) {
    if (!tier) return '';
    try { if (window.tlMemberBadgeFor) return window.tlMemberBadgeFor(tier); } catch (_) {}
    return '<span class="tt-badge ' + tier + '">' + tierTok(tier) + '</span>';
  }
  function nameWithBadge(name, tier) {
    return esc(name || '') + badgeHtml(tier);
  }
  function plotTier(p) {
    if (!p) return '';
    if (p.owner_id && uid() && String(p.owner_id) === String(uid())) return myTier();
    if (p.owner_id && window.tlMemberTier) {
      try { var t = window.tlMemberTier(p.owner_id); if (t) return t; } catch (_) {}
    }
    if (p.vip_prime && p.owner_id) return 'm';
    return '';
  }
  function zoneIndex(k) { for (var i = 0; i < ZONES.length; i++) if (ZONES[i].k === k) return i; return 0; }
  function zoneOfPlot(n) { return n <= 6 ? 'bay' : n <= 12 ? 'market' : n <= 18 ? 'forest' : 'hill'; }
  function vipPrime(n) { n = +n; return n === 1 || n === 2 || n === 23 || n === 24; }
  function map() { return Iso.mapOf(S.zone); }
  function toNorm(gx, gy) { return { x: gx / Iso.MAP_W, y: gy / Iso.MAP_H }; }
  function fromNorm(x, y) { return { gx: x * Iso.MAP_W, gy: y * Iso.MAP_H }; }
  function syncNorm() {
    var n = toNorm(S.gx, S.gy);
    S.x = n.x; S.y = n.y;
  }
  function claimErrorText(code) {
    var mapErr = {
      already_has_plot: t('你已经有小屋了，正在带你回家', 'You already have a home — taking you there'),
      plot_taken: t('这栋小屋刚刚被邻居选走了，换一块吧', 'That cottage was just taken — pick another'),
      vip_required: t('这是 VIP 专属豪宅，开通会员后才能入住', 'This VIP estate needs a membership'),
      login_required: t('请先登录后再入住小镇', 'Please sign in before moving in'),
      need_voucher: t('免费用户搬家需要先在商店购买搬家券', 'Buy a relocation voucher in the town shop first'),
      district_closed: t('该区尚未开放', 'That district is not open yet'),
      district_full: t('第1区暂时住满了，请稍后再来看看空宅', 'District 1 is full for now'),
      network: t('网络不太稳，入住没有保存成功，请再试一次', 'Network issue — the claim was not saved. Please try again')
    };
    return mapErr[code] || t('入住没有成功，请再试一次', 'Could not move in. Please try again');
  }
  function persistMyPlot(plot) {
    S.myPlot = plot || null;
    lsSet('tl_town_myplot', S.myPlot);
  }
  function plotFromRow(row, districts) {
    if (!row) return null;
    return {
      district: districtNoOf(row.district_id, districts || S.openMeta),
      plot_no: row.plot_no,
      zone: row.zone || zoneOfPlot(row.plot_no),
      vip_prime: !!row.vip_prime
    };
  }
  function myOutfit() {
    try {
      var o = window.TLChat && window.TLChat.state && window.TLChat.state.me && window.TLChat.state.me.outfit;
      if (o) return o;
    } catch (_) {}
    try {
      var raw = localStorage.getItem('tl_cr_outfit');
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { gender: 'f', hair: 'pony', top: 'hoodie_pink', bot: 'dskirt', shoe: 'pink' };
  }
  function persistOutfit(o) {
    try { localStorage.setItem('tl_cr_outfit', JSON.stringify(o)); } catch (_) {}
    try { if (window.TLChat && window.TLChat.state && window.TLChat.state.me) window.TLChat.state.me.outfit = o; } catch (_) {}
  }
  function applyOutfit(o, saveRemote) {
    persistOutfit(o);
    paintCanvas();
    var n = toNorm(S.gx, S.gy);
    broadcastMove(S.zone, n.x, n.y);
    try {
      if (S.ch) S.ch.track({ id: uid(), name: meName(), zone: S.zone, x: S.x, y: S.y, gx: S.gx, gy: S.gy, outfit: o, vip: isVip(), tier: myTier() });
    } catch (_) {}
    if (saveRemote && uid()) {
      rpc('dress_save', { p_gender: o.gender, p_hair: o.hair, p_top: o.top, p_bot: o.bot, p_shoe: o.shoe, p_request_id: String(Date.now()), p_expected_cost: 0 }).catch(function () {});
    }
  }
  function fig(o) {
    o = o || myOutfit();
    var g = o.gender === 'm' ? 'm' : 'f';
    var hair = o.hair || (g === 'f' ? 'bob' : 'buzz');
    var top = o.top || 'tee';
    var bot = o.bot || (g === 'f' ? 'dshorts' : 'khaki');
    var shoe = o.shoe || 'none';
    var dress = typeof top === 'string' && top.indexOf('dr_') === 0;
    var parts = ['cr/layers_s/' + g + '_body.webp'];
    if (!dress && bot && bot !== 'none') parts.push('cr/layers_s/' + g + '_bot_' + bot + '.webp');
    if (shoe && shoe !== 'none') parts.push('cr/layers_s/' + g + '_shoe_' + shoe + '.webp');
    if (top) parts.push('cr/layers_s/' + g + '_top_' + top + '.webp');
    if (!(g === 'm' && hair === 'buzz') && hair) parts.push('cr/layers_s/' + g + '_hair_' + hair + '.webp');
    return parts.map(function (s) { return '<img alt="" src="' + s + '" onerror="this.style.display=\'none\'">'; }).join('');
  }
  function toast(msg) {
    var el = $('ttToast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2400);
  }
  function rpc(name, args) {
    var sb = window.sb;
    if (!S.backend || !sb || typeof sb.rpc !== 'function') return Promise.reject({ code: 'no_backend' });
    return Promise.resolve(sb.rpc(name, args || {})).then(function (r) {
      if (r && r.error) {
        var m = String(r.error.message || r.error.code || '');
        if (r.error.code === 'PGRST202' || /Could not find the function|404/i.test(m)) S.backend = false;
        throw { code: 'error', message: m };
      }
      return r ? r.data : null;
    });
  }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }

  function localPlots(district) {
    var all = lsGet('tl_town_plots', {});
    if (!all[district]) {
      all[district] = [];
      for (var i = 1; i <= 24; i++) {
        var owner = null, name = '';
        if (district === 1 && (i === 2 || i === 8 || i === 14)) {
          owner = 'sim-' + i; name = i === 2 ? 'Leo' : i === 8 ? 'WeiWei' : 'Mei';
        }
        all[district].push({ plot_no: i, zone: zoneOfPlot(i), vip_prime: vipPrime(i), owner_id: owner, owner_name: name, house_style: i % 2 ? 'seaside' : 'villa' });
      }
      lsSet('tl_town_plots', all);
    }
    return all[district];
  }
  function saveLocalPlots(district, plots) {
    var all = lsGet('tl_town_plots', {});
    all[district] = plots;
    lsSet('tl_town_plots', all);
  }

  function maybeOpenFirstPicker() {
    if (!S.open || S.yard || S.cafe) return;
    if (S.myPlot) { closeSheet(); return; }
    if (uid() && !S.bootReady) return;
    lotPicker(false);
  }
  function syncHomeFromServer() {
    if (!uid() || !S.backend) return Promise.resolve(S.myPlot);
    return rpc('town_bootstrap').then(function (d) {
      if (!d || !d.ok) return S.myPlot;
      if (d.districts && d.districts.length) {
        S.openMeta = d.districts;
        S.districts = d.districts.map(function (x) { return x.district_no; });
        if (visibleDistricts().indexOf(S.district) < 0) S.district = visibleDistricts()[0] || 1;
      }
      persistMyPlot(d.my_plot ? plotFromRow(d.my_plot, d.districts) : null);
      return rpc('town_list_plots', { p_district_no: S.district });
    }).then(function (rows) {
      if (Array.isArray(rows) && rows.length) S.plots = rows;
      paintHud(); paintGates();
      return S.myPlot;
    });
  }
  function loadState() {
    S.coins = coinsNow();
    S.myPlot = lsGet('tl_town_myplot', null);
    S.vouchers = lsGet('tl_town_vouchers', 0);
    S.previewVip = previewMode() && lsGet('tl_town_preview_vip', false);
    S.districts = lsGet('tl_town_districts', [1]);
    S.seeds = lsGet('tl_town_seeds', 0);
    if (visibleDistricts().indexOf(S.district) < 0) S.district = visibleDistricts()[0] || 1;
    if (S.myPlot && !districtIsOpen(S.myPlot.district)) S.myPlot.district = S.district;
    S.plots = localPlots(S.district);
    var used = lsGet('tl_town_ai_' + aucklandDay(), 0);
    S.aiLeft = isVip() ? 99 : Math.max(0, 2 - used);
    S.bootReady = !uid();
    if (!uid()) return Promise.resolve();
    if (!S.backend) { S.bootReady = true; return Promise.resolve(); }
    return syncHomeFromServer().then(function () {
      S.bootReady = true;
      maybeOpenFirstPicker();
    }).catch(function () {
      S.backend = false;
      S.bootReady = true;
      maybeOpenFirstPicker();
    }).then(function () {
      rpc('my_membership_status').then(function (d) {
        if (d && d.is_member) {
          S.vip = true;
          S.tier = d.period === 'y' || d.period === 'q' ? d.period : 'm';
        }
        paintHud();
      }).catch(function () {});
      rpc('town_vip_grace').catch(function () {});
      rpc('farm_friends').then(function (rows) {
        if (Array.isArray(rows)) S.friends = rows;
      }).catch(function () {});
    });
  }
  function districtNoOf(id, list) {
    list = list || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].district_no;
    return S.district;
  }
  function districtIsOpen(n) {
    n = +n;
    var meta = S.openMeta || [];
    for (var i = 0; i < meta.length; i++) {
      if (+meta[i].district_no === n && meta[i].is_open != null) return !!meta[i].is_open;
    }
    return OPEN_DISTRICT_NOS.indexOf(n) >= 0;
  }
  function visibleDistricts() {
    var src = (S.districts && S.districts.length) ? S.districts : [1];
    var open = src.filter(districtIsOpen);
    return open.length ? open : [1];
  }
  function aucklandDay() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Pacific/Auckland' }); } catch (_) { return new Date().toISOString().slice(0, 10); }
  }

  var ICO = {
    street: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 18.5 12 5l8 13.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.2 14.2h7.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4.5 11.2 12 5l7.5 6.2V19a1 1 0 0 1-1 1h-4.2v-5.2H9.7V20H5.5a1 1 0 0 1-1-1v-7.8z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    friends: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="9" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="15.4" cy="9.6" r="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4.6 18.2c.6-2.6 2.5-4 4.4-4s3.8 1.4 4.4 4M13.2 14.6c1.5-.3 3.2.5 3.9 2.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    learn: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 8.2 12 5l7 3.2-7 3.2L5 8.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7.2 10.4v4.1c0 1.5 2.1 2.7 4.8 2.7s4.8-1.2 4.8-2.7v-4.1" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    map: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4.5 6.2 9.2 4.5l5.6 1.8 4.7-1.6v13.1l-4.7 1.6-5.6-1.8-4.7 1.6V6.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.2 4.5v13.1M14.8 6.3v13.1" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    dress: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5.2h6l1.4 3.2 2.6.8-1.6 2.2.8 7.4H5.8l.8-7.4L5 9.2l2.6-.8L9 5.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    greet: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M8.2 11.2V7.4a1.3 1.3 0 0 1 2.6 0v3.2M10.8 10.4V6.6a1.3 1.3 0 1 1 2.6 0v4M13.4 10.6V7.8a1.3 1.3 0 1 1 2.6 0v5.1c0 2.6-1.8 4.6-4.5 4.6H10c-2.3 0-4.1-1.6-4.4-3.8L5 11.4a1.3 1.3 0 0 1 2.5-.5l.7 1.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    talk: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 19 16.5h-6.2L8 19.4v-2.9H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    yard: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 11.2 12 5.4l7 5.8V19H5v-7.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 19v-4.4h4V19" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
  };

  function build() {
    if ($('tlTown')) return;
    var root = document.createElement('div');
    root.id = 'tlTown';
    root.hidden = true;
    root.innerHTML =
      '<div class="tt-stage" id="ttStage">' +
        '<canvas id="ttCanvas" class="tt-canvas"></canvas>' +
        '<div class="tt-world" id="ttWorld"></div>' +
        '<div class="tt-load tt-glass" id="ttLoad"><i></i><span>小镇加载中</span></div>' +
        '<div class="tt-cross" id="ttCross" aria-hidden="true"></div>' +
        '<div class="tt-top">' +
          '<div class="tt-pill tt-glass" id="ttDistrictPill"><button type="button" id="ttDistrictBtn">第1区 · 海景湾</button></div>' +
          '<button type="button" class="tt-ico tt-glass" id="ttMapBtn" data-tt="map" aria-label="mini-map">' + ICO.map + '</button>' +
          '<button type="button" class="tt-ico tt-glass" id="ttDressBtn" data-tt="dress" aria-label="dress">' + ICO.dress + '</button>' +
          '<div class="tt-vip tt-glass" id="ttVipBadge" hidden>VIP</div>' +
          '<div class="tt-coin tt-glass" id="ttCoins">🪙 74</div>' +
        '</div>' +
        '<div class="tt-near tt-glass" id="ttNear" hidden></div>' +
        '<div class="tt-dock tt-glass" id="ttDock">' +
          '<button type="button" class="on" data-tt="street"><span>' + ICO.street + '</span>街区</button>' +
          '<button type="button" data-tt="home"><span>' + ICO.home + '</span>我家</button>' +
          '<button type="button" data-tt="friends"><span>' + ICO.friends + '</span>好友</button>' +
          '<button type="button" data-tt="learn"><span>' + ICO.learn + '</span>学习</button>' +
        '</div>' +
        '<div class="tt-minimap tt-glass" id="ttMiniMap" hidden></div>' +
        '<div class="tt-joy tt-glass" id="ttJoy" hidden></div>' +
        '<div class="tt-mask" id="ttMask" hidden></div>' +
        '<div class="tt-sheet tt-glass" id="ttSheet" hidden></div>' +
        '<div class="tt-cafe" id="ttCafe" hidden><img class="bg" src="town/img/cafe-interior.webp" alt=""><div class="cast" id="ttCafeCast"></div><div class="tt-dialog tt-glass" id="ttCafeDlg"></div></div>' +
        '<div class="tt-yard" id="ttYard" hidden></div>' +
        '<div class="tt-toast tt-glass" id="ttToast"></div>' +
      '</div>';
    document.body.appendChild(root);
    var back = document.createElement('button');
    back.type = 'button'; back.id = 'ttBackStreet'; back.className = 'tt-backyard tt-glass'; back.hidden = true;
    back.textContent = '← 返回小镇';
    document.body.appendChild(back);
    var dressYard = document.createElement('button');
    dressYard.type = 'button'; dressYard.id = 'ttYardDress'; dressYard.className = 'tt-yard-dress tt-glass'; dressYard.hidden = true;
    dressYard.textContent = '换装 / 形象';
    document.body.appendChild(dressYard);
    var dressSheet = document.createElement('div');
    dressSheet.id = 'ttYardDressSheet'; dressSheet.className = 'tt-glass'; dressSheet.hidden = true;
    document.body.appendChild(dressSheet);

    root.addEventListener('pointerdown', onPointer);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerup', onPointerUp);
    root.addEventListener('pointercancel', onPointerUp);
    root.addEventListener('click', onClick);
    back.addEventListener('click', function () { leaveYard(); });
    dressYard.addEventListener('click', function () { openDressSheet(true); });
    dressSheet.addEventListener('click', onClick);
    window.addEventListener('resize', function () { layout(); if (S.yard) placeYardChrome(); });
    window.addEventListener('keydown', function (e) {
      if (!S.open || S.yard || S.cafe) return;
      S.keys[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', function (e) { S.keys[e.key.toLowerCase()] = false; });
    try {
      S.bc = new BroadcastChannel('tl-town');
      S.bc.onmessage = function (ev) { onRemote(ev.data); };
    } catch (_) {}
  }

  function layout() {
    var root = $('tlTown'); if (!root || root.hidden) return;
    var side = document.getElementById('tl69Side');
    var left = 0, bottom = 0;
    if (side && getComputedStyle(side).display !== 'none') left = Math.round(side.getBoundingClientRect().right);
    root.style.left = left + 'px'; root.style.right = '0'; root.style.top = '0'; root.style.bottom = bottom + 'px';
    var W = window.innerWidth - left, H = window.innerHeight - bottom, R = 9 / 16;
    var w, h, x, y;
    if (W / H <= R + 0.02) { w = W; h = H; x = 0; y = 0; }
    else { h = H; w = Math.min(W, H * R); x = (W - w) / 2; y = 0; }
    var st = $('ttStage');
    st.style.width = w + 'px'; st.style.height = h + 'px'; st.style.left = x + 'px'; st.style.top = y + 'px';
    root.classList.toggle('tt-wide', W / H > R + 0.05);
    S.stage = { x: x, y: y, w: w, h: h };
    paintWorld();
  }

  function peopleList() {
    var list = [{ id: 'me', name: meName(), zone: S.zone, gx: S.gx, gy: S.gy, facing: S.facing, outfit: myOutfit(), me: true, vip: isVip(), tier: myTier() }];
    Object.keys(S.people).forEach(function (id) {
      var p = S.people[id];
      if (p.zone === S.zone) list.push(p);
    });
    return list;
  }

  function paintCanvas() {
    var cv = $('ttCanvas'); if (!cv) return;
    Iso.render(cv, {
      zone: S.zone, w: S.stage.w, h: S.stage.h,
      camX: S.camX, camY: S.camY,
      plots: S.plots, people: peopleList(),
      time: performance.now() / 1000, timeMs: performance.now(),
      ripple: S.ripple
    });
  }

  function paintWorld() {
    paintCanvas();
    paintGates();
    followCam(true);
  }

  function screenOf(gx, gy) {
    var p = Iso.gridToWorld(gx, gy);
    return { x: p.x - S.camX, y: p.y - S.camY };
  }

  function overlayKey() {
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    return S.zone + '|' + plots.map(function (p) { return p.plot_no + ':' + (p.owner_id || '') + ':' + (p.owner_name || ''); }).join(',') + '|' + (S.myPlot && S.myPlot.plot_no) + '|' + myTier();
  }
  function clampOverlay(btn, x, y, halfW) {
    var st = S.stage || { w: 390, h: 844 };
    var hw = halfW || 36;
    var vip = btn.classList && btn.classList.contains('vip');
    var visible = vip
      ? (x >= -36 && x <= st.w + 36 && y >= 28 && y <= st.h - 64)
      : (x >= 2 && x <= st.w - 2 && y >= 44 && y <= st.h - 78);
    btn.style.visibility = visible ? 'visible' : 'hidden';
    btn.style.pointerEvents = visible ? 'auto' : 'none';
    if (visible) {
      x = Math.max(hw, Math.min(st.w - hw, x));
      y = Math.max(50, Math.min(st.h - 92, y));
    }
    btn.style.left = x + 'px';
    btn.style.top = y + 'px';
  }
  function plateCandidates(L) {
    if (L.vip) {
      return [
        screenOf(L.gateGx, L.gateGy + 0.18),
        screenOf((L.gateGx + L.gx) / 2, L.gateGy + 0.08),
        screenOf(L.approachGx, L.approachGy - 0.22),
        screenOf((L.gateGx + L.approachGx) / 2, Math.max(L.gateGy, L.approachGy) + 0.42),
        screenOf(L.approachGx, L.approachGy + 0.42)
      ];
    }
    return [
      screenOf(L.gateGx, L.gateGy + 0.22),
      screenOf(L.gateGx + (L.gx - L.gateGx) * 0.45, L.gateGy + (L.gy - L.gateGy) * 0.35),
      screenOf(L.gx, L.gy + 0.18),
      screenOf(L.gx, Math.min(L.y0, L.y1) + 0.55),
      screenOf(L.gateGx, L.gateGy - 0.18),
      screenOf(L.gx, L.gy - 0.15),
      screenOf(L.approachGx, L.approachGy - 0.35)
    ];
  }
  function occluderBoxes() {
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    return Iso.overlayOccluders ? Iso.overlayOccluders(S.zone, plots) : [];
  }
  function plateHitsSprite(L, x, y, btn) {
    var boxes = occluderBoxes();
    var wx = x + S.camX;
    var wy = y + S.camY;
    var hw = Math.max(28, ((btn && btn.offsetWidth) || 78) / 2);
    var hh = Math.max(16, (btn && btn.offsetHeight) || 18);
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (b.kind === 'lot' && L && b.plot === L.plot) continue;
      if (wx + hw > b.left + 4 && wx - hw < b.right - 4 && wy + hh > b.top + 4 && wy < b.bottom - 2) return true;
    }
    return false;
  }
  function plateHitsOwnRoof(L, x, y, btn) {
    if (!L) return false;
    var boxes = occluderBoxes();
    var own = null;
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].kind === 'lot' && boxes[i].plot === L.plot) { own = boxes[i]; break; }
    }
    if (!own || own.empty) return false;
    var wy = y + S.camY;
    var hh = Math.max(16, (btn && btn.offsetHeight) || 18);
    var roofBand = own.top + (own.bottom - own.top) * 0.46;
    return wy < roofBand && wy + hh > own.top + 4;
  }
  function housePlatePos(L, btn) {
    var cands = plateCandidates(L);
    for (var i = 0; i < cands.length; i++) {
      var pos = { x: cands[i].x, y: cands[i].y + (L.vip ? 10 : -2) };
      if (plateHitsSprite(L, pos.x, pos.y, btn)) continue;
      if (plateHitsOwnRoof(L, pos.x, pos.y, btn)) continue;
      return pos;
    }
    return { x: cands[0].x, y: cands[0].y + (L.vip ? 10 : -2), hide: true };
  }
  function hidePlatesOnSprites() {
    var world = $('ttWorld'); if (!world) return;
    world.querySelectorAll('.tt-house').forEach(function (btn) {
      if (btn.style.visibility === 'hidden') return;
      if (btn.classList.contains('vip')) return;
      var plot = +btn.getAttribute('data-plot');
      var L = Iso.lotByPlot(S.zone, plot);
      var x = parseFloat(btn.style.left) || 0;
      var y = parseFloat(btn.style.top) || 0;
      if (plateHitsSprite(L, x, y, btn) || plateHitsOwnRoof(L, x, y, btn)) {
        btn.style.visibility = 'hidden';
        btn.style.pointerEvents = 'none';
      }
    });
  }
  function slotPlatePos(s) {
    var pos = screenOf(s.gx, s.gy + 1.18);
    var boxes = occluderBoxes();
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].kind !== 'slot' || boxes[i].slot !== s.k) continue;
      var below = boxes[i].bottom - S.camY + 8;
      if (pos.y < below) pos.y = below;
      break;
    }
    return pos;
  }
  function overlayPriority(btn) {
    if (btn.classList.contains('tt-portal')) return 5;
    if (btn.classList.contains('tt-slot') && !btn.classList.contains('soon')) return 4;
    if (btn.classList.contains('vip')) return 3;
    if (btn.classList.contains('mine')) return 3;
    if (btn.classList.contains('tt-house')) return 1;
    return 0;
  }
  function separateOverlays() {
    var world = $('ttWorld'); if (!world) return;
    var items = [];
    world.querySelectorAll('.tt-house,.tt-slot,.tt-portal').forEach(function (btn) {
      if (btn.style.visibility === 'hidden') return;
      items.push({
        btn: btn,
        x: parseFloat(btn.style.left) || 0,
        y: parseFloat(btn.style.top) || 0,
        w: btn.offsetWidth || 72,
        h: Math.max(16, btn.offsetHeight || 18),
        p: overlayPriority(btn)
      });
    });
    items.sort(function (a, b) { return b.p - a.p || a.y - b.y; });
    for (var i = 0; i < items.length; i++) {
      var a = items[i];
      if (a.btn.style.visibility === 'hidden') continue;
      for (var j = i + 1; j < items.length; j++) {
        var b = items[j];
        if (b.btn.style.visibility === 'hidden') continue;
        var dx = Math.abs(a.x - b.x);
        var dy = Math.abs(a.y - b.y);
        var minDx = (a.w + b.w) / 2 + 4;
        var minDy = (a.h + b.h) / 2 + 3;
        if (dx < minDx && dy < minDy) {
          if (b.btn.classList.contains('tt-slot') && !b.btn.classList.contains('soon')) continue;
          if (b.btn.classList.contains('vip')) continue;
          if (b.btn.classList.contains('tt-portal')) continue;
          b.btn.style.visibility = 'hidden';
          b.btn.style.pointerEvents = 'none';
        }
      }
    }
  }
  function placeOverlays() {
    var world = $('ttWorld'); if (!world) return;
    (map().lots || []).forEach(function (L) {
      var btn = world.querySelector('.tt-house[data-plot="' + L.plot + '"]');
      if (!btn) return;
      var pos = housePlatePos(L, btn);
      clampOverlay(btn, pos.x, pos.y, 54);
      if (pos.hide && !btn.classList.contains('vip')) {
        btn.style.visibility = 'hidden';
        btn.style.pointerEvents = 'none';
      }
    });
    (map().slots || []).forEach(function (s) {
      var btn = world.querySelector('.tt-slot[data-k="' + s.k + '"]');
      if (!btn) return;
      var pos = slotPlatePos(s);
      clampOverlay(btn, pos.x, pos.y + 2, 56);
    });
    (map().portals || []).forEach(function (pt, i) {
      var btn = world.querySelector('.tt-portal[data-i="' + i + '"]');
      if (!btn) return;
      var pos = screenOf(pt.gx, pt.gy);
      clampOverlay(btn, pos.x, pos.y - 22, 62);
    });
    separateOverlays();
    hidePlatesOnSprites();
  }
  function paintGates() {
    var world = $('ttWorld'); if (!world) return;
    var key = overlayKey();
    if (world.getAttribute('data-ov') === key && world.querySelector('.tt-house')) {
      placeOverlays();
      return;
    }
    world.querySelectorAll('.tt-gate,.tt-slot,.tt-house,.tt-portal').forEach(function (n) { n.remove(); });
    world.setAttribute('data-ov', key);
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    (map().lots || []).forEach(function (L) {
      var p = plots.filter(function (x) { return x.plot_no === L.plot; })[0] || { plot_no: L.plot, zone: S.zone, vip_prime: vipPrime(L.plot) };
      p.vip_prime = vipPrime(p.plot_no);
      var mine = S.myPlot && S.myPlot.plot_no === p.plot_no && S.myPlot.district === S.district;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tt-house' + (p.vip_prime ? ' vip' : '') + (!p.owner_id && !mine ? ' empty' : '') + (mine ? ' mine' : '');
      var pos = housePlatePos(L, btn);
      clampOverlay(btn, pos.x, pos.y, 54);
      if (pos.hide && !p.vip_prime) {
        btn.style.visibility = 'hidden';
        btn.style.pointerEvents = 'none';
      }
      var label;
      if (mine) label = t('我家', 'Mine');
      else if (!p.owner_id && p.vip_prime) label = '#' + p.plot_no + ' ' + t('VIP庄园', 'VIP estate');
      else if (!p.owner_id) label = '#' + p.plot_no + ' ' + t('空地待入住', 'Open lot');
      else label = '#' + p.plot_no + ' ' + (p.owner_name || t('邻居', 'Neighbor'));
      var plateTier = plotTier(p) || (mine ? myTier() : '');
      var plateTok = tierTok(plateTier);
      if (p.vip_prime && (p.owner_id || mine) && plateTok) label = label + ' · ' + plateTok;
      btn.innerHTML = '<span class="tt-plate">' + (p.vip_prime ? '👑 ' : '') + ((p.owner_id || mine) && !p.vip_prime ? nameWithBadge(label, plateTier) : esc(label)) + '</span>';
      btn.setAttribute('data-tt', 'gate');
      btn.setAttribute('data-plot', String(p.plot_no));
      world.appendChild(btn);
    });
    (map().slots || []).forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tt-slot' + (s.soon ? ' soon' : '');
      var pos = slotPlatePos(s);
      clampOverlay(btn, pos.x, pos.y + 2, 56);
      btn.textContent = s.soon ? t('建设中', 'Coming soon') : s.zh;
      btn.setAttribute('data-tt', 'slot');
      btn.setAttribute('data-k', s.k);
      world.appendChild(btn);
    });
    (map().portals || []).forEach(function (pt, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tt-portal';
      var pos = screenOf(pt.gx, pt.gy);
      clampOverlay(btn, pos.x, pos.y - 22, 62);
      btn.innerHTML = '<span class="sign">' + esc(t(pt.zh, pt.en)) + '</span>';
      btn.setAttribute('data-tt', 'portal');
      btn.setAttribute('data-i', String(i));
      world.appendChild(btn);
    });
    separateOverlays();
    hidePlatesOnSprites();
  }

  function followCam(hard) {
    var ws = Iso.worldSize();
    var p = Iso.gridToWorld(S.gx, S.gy);
    var tx = p.x - S.stage.w * 0.5;
    var ty = p.y - S.stage.h * 0.58;
    var maxX = Math.max(0, ws.w - S.stage.w);
    var maxY = Math.max(0, ws.h - S.stage.h);
    tx = Math.max(0, Math.min(maxX, tx));
    ty = Math.max(0, Math.min(maxY, ty));
    if (hard) { S.camX = tx; S.camY = ty; }
    else {
      S.camX += (tx - S.camX) * 0.12;
      S.camY += (ty - S.camY) * 0.12;
    }
    paintHud();
  }

  function paintHud() {
    var z = ZONES[zoneIndex(S.zone)];
    if (!districtIsOpen(S.district)) S.district = visibleDistricts()[0] || 1;
    var pill = $('ttDistrictBtn');
    if (pill) pill.textContent = '第' + S.district + '区 · ' + z.zh;
    var vip = $('ttVipBadge'); if (vip) { vip.hidden = !isVip(); vip.textContent = tierTok(myTier()) || 'VIP'; }
    var c = $('ttCoins'); if (c) c.textContent = '🪙 ' + coinsNow() + (S.seeds ? ' · 🌰 ' + S.seeds : '');
    var dailyDone = false;
    try { dailyDone = lsGet('tl_town_daily_done_' + aucklandDay(), false) === true; } catch (_) {}
    if (c && dailyDone) c.title = t('每日小镇任务已完成', 'Town daily task done');
    var joy = $('ttJoy'); if (joy) joy.hidden = !S.joyOn;
  }

  function spawnRipple(gx, gy) {
    S.ripple = { gx: gx, gy: gy, t: performance.now() };
  }

  function walkableAt(zone, x, y) {
    var g = (x > 1 || y > 1) ? { gx: x, gy: y } : fromNorm(x, y);
    return Iso.isWalkable(zone, g.gx, g.gy);
  }
  function nearestWalkable(zone, x, y) {
    var g = (x > 1.5 || y > 1.5) ? { gx: x, gy: y } : fromNorm(x == null ? S.gx / Iso.MAP_W : x, y == null ? S.gy / Iso.MAP_H : y);
    if (x != null && x <= 1.5 && y != null && y <= 1.5) g = fromNorm(x, y);
    var n = Iso.nearestWalkable(zone, g.gx, g.gy);
    var nm = toNorm(n.gx, n.gy);
    return { zone: zone, gx: n.gx, gy: n.gy, x: nm.x, y: nm.y };
  }
  function snapSelfToRoad() {
    var n = Iso.nearestWalkable(S.zone, S.gx, S.gy);
    S.gx = n.gx; S.gy = n.gy; syncNorm();
  }

  function planPath(zone, gx, gy) {
    var dest = Iso.nearestWalkable(zone, gx, gy);
    var start = Iso.nearestWalkable(S.zone, S.gx, S.gy);
    S.gx = start.gx; S.gy = start.gy;
    var cells = Iso.astar(zone, start.gx, start.gy, dest.gx, dest.gy) || [];
    var path = cells.map(function (c) {
      var n = toNorm(c.gx, c.gy);
      return { zone: zone, gx: c.gx, gy: c.gy, x: n.x, y: n.y };
    });
    if (path.length > 1) path.shift();
    var dn = toNorm(dest.gx, dest.gy);
    return { dest: { zone: zone, gx: dest.gx, gy: dest.gy, x: dn.x, y: dn.y }, path: path };
  }

  function walkTo(zone, x, y, silent) {
    var g = (x > 1.5 || y > 1.5) ? { gx: x, gy: y } : fromNorm(x, y);
    if (zone !== S.zone) {
      teleport(zone, false, function () { walkTo(zone, g.gx, g.gy, silent); });
      return;
    }
    var hit = Iso.hitTest(S.zone, g.gx, g.gy);
    if (hit.type === 'lot') { g = { gx: hit.approachGx, gy: hit.approachGy }; }
    else if (hit.type === 'slot') { g = { gx: hit.approachGx, gy: hit.approachGy }; }
    else if (hit.type === 'portal') { g = { gx: hit.approachGx, gy: hit.approachGy }; }
    var planned = planPath(S.zone, g.gx, g.gy);
    S.walkTarget = planned.dest;
    S.path = planned.path;
    S.moving = !!(planned.path && planned.path.length);
    if (!S.moving) arrive();
    if (!silent) {
      spawnRipple(planned.dest.gx, planned.dest.gy);
      broadcastMove(S.zone, planned.dest.x, planned.dest.y);
    }
  }

  function tryStepGrid(ngx, ngy) {
    if (!Iso.isWalkable(S.zone, ngx, ngy)) return false;
    S.gx = ngx; S.gy = ngy; syncNorm();
    return true;
  }

  function tick() {
    if (!S.open) return;
    if (S.yard) { S.raf = requestAnimationFrame(tick); return; }
    if (S.transitioning) { paintCanvas(); S.raf = requestAnimationFrame(tick); return; }
    var dx = 0, dy = 0;
    if (S.keys.a || S.keys.arrowleft) { dx -= 1; dy += 1; }
    if (S.keys.d || S.keys.arrowright) { dx += 1; dy -= 1; }
    if (S.keys.w || S.keys.arrowup) { dx -= 1; dy -= 1; }
    if (S.keys.s || S.keys.arrowdown) { dx += 1; dy += 1; }
    if (dx || dy) {
      var ngx = Math.round(S.gx + Math.sign(dx) * 0.18);
      var ngy = Math.round(S.gy + Math.sign(dy) * 0.18);
      if (!tryStepGrid(ngx, ngy)) {
        if (!tryStepGrid(Math.round(S.gx + Math.sign(dx)), Math.round(S.gy))) tryStepGrid(Math.round(S.gx), Math.round(S.gy + Math.sign(dy)));
      }
      S.facing = dx < 0 ? -1 : dx > 0 ? 1 : S.facing;
      S.moving = true; S.walkTarget = null; S.path = null; S.drag = null;
      throttleBroadcast();
    } else if (S.drag && S.drag.active) {
      var dest = Iso.nearestWalkable(S.zone, S.drag.gx, S.drag.gy);
      var ddx = dest.gx - S.gx, ddy = dest.gy - S.gy;
      var dist = Math.hypot(ddx, ddy);
      if (dist > 0.2) {
        var step = 0.12;
        var nx = S.gx + (ddx / dist) * step;
        var ny = S.gy + (ddy / dist) * step;
        if (Iso.isWalkable(S.zone, nx, ny)) { S.gx = nx; S.gy = ny; syncNorm(); }
        else snapSelfToRoad();
        S.facing = ddx < 0 ? -1 : 1;
        S.moving = true; S.walkTarget = null; S.path = null;
        throttleBroadcast();
      } else S.moving = false;
    } else if (S.path && S.path.length) {
      var wp = S.path[0];
      var ddx2 = wp.gx - S.gx, ddy2 = wp.gy - S.gy;
      var dist2 = Math.hypot(ddx2, ddy2);
      var dt = Math.min(0.05, ((tick._t ? (performance.now() - tick._t) : 16) / 1000));
      tick._t = performance.now();
      if (dist2 < 0.12) {
        S.gx = wp.gx; S.gy = wp.gy; syncNorm();
        S.path.shift();
        if (!S.path.length) { S.walkTarget = null; S.moving = false; arrive(); }
      } else {
        S.facing = ddx2 < 0 ? -1 : 1;
        var spd = 3.4 * dt;
        var nx2 = S.gx + (ddx2 / dist2) * spd;
        var ny2 = S.gy + (ddy2 / dist2) * spd;
        if (Iso.isWalkable(S.zone, nx2, ny2) || Iso.isWalkable(S.zone, Math.round(nx2), Math.round(ny2))) {
          S.gx = nx2; S.gy = ny2; syncNorm();
        } else {
          S.path.shift();
        }
      }
    } else if (S.moving && !(S.drag && S.drag.active)) {
      S.moving = false;
    }
    if (!Iso.isWalkable(S.zone, S.gx, S.gy) && !Iso.isWalkable(S.zone, Math.round(S.gx), Math.round(S.gy))) snapSelfToRoad();
    wanderAI();
    followCam(false);
    paintCanvas();
    paintGates();
    placeOverlays();
    updateNear();
    checkPortal();
    S.raf = requestAnimationFrame(tick);
  }

  function wanderAI() {
    var tnow = Date.now() / 1000;
    AI.concat(guestSims()).forEach(function (a, i) {
      if (!S.people[a.id]) {
        S.people[a.id] = { id: a.id, name: a.name, zone: a.zone, gx: a.gx, gy: a.gy, facing: 1, outfit: a.outfit, vip: !!a.vip, tier: a.vip ? 'm' : '', ai: a.id.indexOf('ai-') === 0, role: a.role, line: a.line };
      }
      var p = S.people[a.id];
      if (p.zone !== S.zone) return;
      if (p.ai || p.id.indexOf('sim-') === 0) {
        var snapped = Iso.nearestWalkable(a.zone, a.gx + Math.sin(tnow * 0.4 + i) * 0.4, a.gy + Math.cos(tnow * 0.35 + i) * 0.3);
        p.gx = snapped.gx; p.gy = snapped.gy;
        var n = toNorm(p.gx, p.gy); p.x = n.x; p.y = n.y;
      }
    });
  }
  function guestSims() { return uid() && S.ch ? [] : SIM; }

  function arrive() {
    if (S.pending) {
      var p = S.pending; S.pending = null;
      if (p.type === 'gate') enterGate(p.plot);
      if (p.type === 'slot') openSlot(p.k);
      if (p.type === 'person') showNear(S.people[p.id]);
      if (p.type === 'portal') travelPortal(p.i);
    }
  }

  function updateNear() {
    var best = null, bestD = 1.6;
    Object.keys(S.people).forEach(function (id) {
      var p = S.people[id];
      if (p.zone !== S.zone) return;
      var d = Math.hypot((p.gx || 0) - S.gx, (p.gy || 0) - S.gy);
      if (d < bestD) { bestD = d; best = p; }
    });
    S.near = best;
    var nearHouse = null, houseD = 2.2;
    (map().lots || []).forEach(function (h) {
      var d = Math.hypot(h.approachGx - S.gx, h.approachGy - S.gy);
      if (d < houseD) { houseD = d; nearHouse = h; }
    });
    var box = $('ttNear');
    if (!box) return;
    var key = (best ? best.id : '') + '|' + (nearHouse ? nearHouse.plot : '');
    if (key === S.nearKey) return;
    S.nearKey = key;
    if (!best && !nearHouse) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    var html = '';
    if (best) {
      html += '<button type="button" data-tt="greet">' + ICO.greet + '<span>打招呼</span></button><button type="button" data-tt="talk">' + ICO.talk + '<span>说话</span></button>';
      if (!best.ai) html += '<button type="button" data-tt="enter-near">' + ICO.yard + '<span>进院</span></button>';
    }
    if (nearHouse) html += '<button type="button" data-tt="gate" data-plot="' + nearHouse.plot + '">' + ICO.yard + '<span>进院</span></button>';
    var nearPortal = null;
    (map().portals || []).forEach(function (pt, i) {
      if (Math.hypot(pt.gx - S.gx, pt.gy - S.gy) < 1.4) nearPortal = i;
    });
    if (nearPortal != null) html += '<button type="button" data-tt="portal" data-i="' + nearPortal + '"><span>前往</span></button>';
    box.innerHTML = html;
  }

  function showNear(p) { S.near = p; updateNear(); }

  function say(text, who) {
    who = who || 'me';
    toast((who === 'me' ? meName() : ((S.people[who] && S.people[who].name) || '')) + '：' + text);
    if (who === 'me') broadcastSay(text);
  }

  function polish(text) {
    var s = String(text || '').trim();
    if (!s) return s;
    s = s.replace(/\bi\b/g, 'I').replace(/\s+/g, ' ');
    s = s.charAt(0).toUpperCase() + s.slice(1);
    if (!/[.!?]$/.test(s)) s += '.';
    var mapP = { 'i want coffee': 'Could I get a coffee, please?', 'give me water': 'Could I have some water, please?', 'where toilet': 'Excuse me, where is the toilet?' };
    return mapP[s.toLowerCase().replace(/[.!?]$/, '')] || s;
  }

  function openSheet(html) {
    $('ttSheet').hidden = false; $('ttMask').hidden = false;
    $('ttSheet').innerHTML = html;
  }
  function closeSheet() {
    var sh = $('ttSheet'), mk = $('ttMask');
    if (sh) sh.hidden = true; if (mk) mk.hidden = true;
    var ys = $('ttYardDressSheet'); if (ys) ys.hidden = true;
    closeMiniMap();
  }
  function dressList(g, slot) {
    return DRESS_ITEMS.filter(function (it) { return it[1] === slot && (it[2 + 1] === 'u' || it[3] === g); });
  }
  function dressFigHtml(o) {
    return '<div class="tt-dress-fig">' + fig(o) + '</div>';
  }
  function openDressSheet(fromYard) {
    var sel = Object.assign({}, myOutfit());
    S.dress = { sel: sel, tab: (S.dress && S.dress.tab) || 'hair', fromYard: !!fromYard };
    renderDressSheet();
  }
  function renderDressSheet() {
    var d = S.dress; if (!d) return;
    var g = d.sel.gender === 'm' ? 'm' : 'f';
    var html = '<h3>' + t('换装 / 形象', 'Outfit') + '</h3>';
    html += '<div class="row"><button type="button" class="tt-btn' + (g === 'f' ? ' pri' : '') + '" data-tt="dg" data-g="f">♀ 女生</button><button type="button" class="tt-btn' + (g === 'm' ? ' pri' : '') + '" data-tt="dg" data-g="m">♂ 男生</button></div>';
    html += dressFigHtml(d.sel);
    html += '<div class="tt-presets">' + DRESS_PRESETS.map(function (p) {
      return '<button type="button" data-tt="dpreset" data-k="' + p.k + '"' + (p.vip && !isVip() ? ' class="lock"' : '') + '>' + p.zh + (p.vip ? ' · VIP' : '') + '</button>';
    }).join('') + '</div>';
    html += '<div class="tt-dress-tabs">' + [['hair', '发型'], ['top', '上衣'], ['bot', '下装'], ['shoe', '鞋子']].map(function (s) {
      return '<button type="button" data-tt="dtab" data-t="' + s[0] + '" class="' + (d.tab === s[0] ? 'on' : '') + '">' + s[1] + '</button>';
    }).join('') + '</div>';
    html += '<div class="tt-dress-items">' + DRESS_ITEMS.filter(function (it) { return it[1] === d.tab && (it[3] === 'u' || it[3] === g); }).map(function (it) {
      var vipLock = !!it[5] && !isVip();
      return '<button type="button" class="' + (d.sel[d.tab] === it[0] ? 'on' : '') + (vipLock ? ' lock' : '') + '" data-tt="ditem" data-id="' + it[0] + '">' + it[2] + (it[5] ? ' · VIP' : '') + '</button>';
    }).join('') + '</div>';
    html += '<div class="sticky"><button type="button" class="tt-btn pri" data-tt="dsave">保存形象</button><button type="button" class="tt-btn" data-tt="close">关闭</button></div>';
    if (d.fromYard) {
      var ys = $('ttYardDressSheet');
      if (ys) { ys.hidden = false; ys.innerHTML = html; }
    } else openSheet(html);
  }
  function dressPick(id) {
    var d = S.dress; if (!d) return;
    var it = DRESS_ITEMS.filter(function (x) { return x[1] === d.tab && x[0] === id; })[0];
    if (it && it[5] && !isVip()) { toast(t('这是 VIP 专属造型', 'This look is VIP only')); return; }
    d.sel[d.tab] = id;
    applyOutfit(d.sel, false);
    renderDressSheet();
  }
  function dressGender(g) {
    var d = S.dress; if (!d) return;
    d.sel.gender = g;
    if (g === 'm' && d.sel.hair === 'bob') d.sel.hair = 'buzz';
    if (g === 'f' && d.sel.hair === 'buzz') d.sel.hair = 'bob';
    applyOutfit(d.sel, false);
    renderDressSheet();
  }
  function dressPreset(k) {
    var p = DRESS_PRESETS.filter(function (x) { return x.k === k; })[0];
    if (!p) return;
    if (p.vip && !isVip()) { toast(t('VIP 专属套装，开通会员后可穿', 'VIP preset — join membership to wear it')); return; }
    S.dress.sel = Object.assign({}, p.outfit);
    applyOutfit(S.dress.sel, false);
    renderDressSheet();
  }
  function dressSave() {
    if (!S.dress) return;
    applyOutfit(S.dress.sel, true);
    toast(t('形象已保存，街上的你已经换好啦', 'Outfit saved — your street look is updated'));
    closeSheet();
  }

  function lotPicker(moving) {
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    var html = '<h3>' + (moving ? t('搬家 · 选择新房址', 'Move — pick a new lot') : t('首次进小镇 · 自选房址', 'Choose your first lot')) + '</h3>';
    html += '<p>' + t('第' + S.district + '区 · 绿色可选。金色为 4 块 VIP 豪宅：海景湾 1–2 号、山顶花园 23–24 号。', 'District ' + S.district + '. Green lots are open. Gold marks the 4 VIP estates: Ocean Bay 1–2 and Hill Garden 23–24.') + '</p>';
    html += '<div class="tt-lots">';
    plots.forEach(function (p) {
      var cls = 'tt-lot ', label = p.plot_no + ' · ' + ZONES[zoneIndex(p.zone)].zh;
      if (p.owner_id) { cls += 'taken'; label += '<br>👤 ' + esc(p.owner_name || t('已入住', 'Taken')); }
      else if (p.vip_prime || vipPrime(p.plot_no)) { cls += 'vip'; label += '<br>👑 VIP 豪宅'; }
      else { cls += 'open'; label += '<br>可选'; }
      html += '<button type="button" class="' + cls + '" data-tt="claim" data-plot="' + p.plot_no + '" data-move="' + (moving ? '1' : '0') + '">' + label + '</button>';
    });
    html += '</div><div class="sticky"><button type="button" class="tt-btn pri" data-tt="autoland">' + t('一键入住', 'Move in now') + '</button>';
    html += '<button type="button" class="tt-btn" data-tt="close">关闭</button>';
    if (previewMode()) html += '<button type="button" class="tt-btn gold" data-tt="togglevip">预览 VIP：' + (S.previewVip ? '开' : '关') + '</button>';
    html += '</div>';
    openSheet(html);
  }

  function claim(plotNo, moving) {
    plotNo = +plotNo;
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    var p = plots.filter(function (x) { return x.plot_no === plotNo; })[0];
    if (!p) return;
    if (p.owner_id && !(S.myPlot && S.myPlot.plot_no === plotNo && S.myPlot.district === S.district) && p.owner_id !== (uid() || 'local-me')) {
      toast(claimErrorText('plot_taken'));
      return;
    }
    if (S.myPlot && S.myPlot.plot_no === plotNo && S.myPlot.district === S.district) {
      closeSheet();
      goHomeYard();
      return;
    }
    if (S.myPlot && !moving && !(S.myPlot.plot_no === plotNo && S.myPlot.district === S.district)) {
      moving = true;
    }
    p.vip_prime = vipPrime(p.plot_no);
    if (p.vip_prime && !isVip()) {
      openSheet('<h3>VIP 专属豪宅</h3><p>' + t('海景湾 1–2 号和山顶花园 23–24 号是会员专属豪宅。开通会员即可入住。', 'Ocean Bay 1–2 and Hill Garden 23–24 are member estates.') + '</p><div class="row"><button type="button" class="tt-btn gold" data-tt="vipup">开通会员</button><button type="button" class="tt-btn" data-tt="close">再看看</button></div>');
      return;
    }
    function done(row) {
      plots.forEach(function (x) {
        if (x.owner_id === (uid() || 'local-me') || (S.myPlot && x.plot_no === S.myPlot.plot_no && S.myPlot.district === S.district)) {
          x.owner_id = null; x.owner_name = '';
        }
      });
      var destNo = (row && row.plot_no) || plotNo;
      var dest = plots.filter(function (x) { return x.plot_no === destNo; })[0] || p;
      dest.owner_id = uid() || 'local-me'; dest.owner_name = meName();
      persistMyPlot({ district: S.district, plot_no: destNo, zone: dest.zone || zoneOfPlot(destNo), vip_prime: vipPrime(destNo) });
      saveLocalPlots(S.district, plots);
      S.plots = plots;
      closeSheet(); paintGates();
      toast(t('入住成功！欢迎回家', 'Welcome home!'));
      goHomeStreet();
    }
    function handleClaimFail(code) {
      if (code === 'already_has_plot') {
        toast(claimErrorText('already_has_plot'));
        syncHomeFromServer().then(function () {
          closeSheet();
          goHomeYard();
        }).catch(function () { closeSheet(); goHomeYard(); });
        return;
      }
      toast(claimErrorText(code || 'network'));
    }
    if (moving && !isVip()) {
      if (S.vouchers < 1) { toast(claimErrorText('need_voucher')); return; }
    }
    if (uid()) {
      var fn = moving ? 'town_move_plot' : 'town_claim_plot';
      rpc(fn, { p_district_no: S.district, p_plot_no: plotNo }).then(function (r) {
        if (r && r.ok === false) { handleClaimFail(r.error); return; }
        if (moving && !isVip()) { S.vouchers = Math.max(0, S.vouchers - 1); lsSet('tl_town_vouchers', S.vouchers); }
        done(r && r.plot);
        syncHomeFromServer().catch(function () {});
      }).catch(function () {
        handleClaimFail('network');
      });
    } else done();
  }

  function homeLot() {
    if (!S.myPlot) return null;
    var zone = S.myPlot.zone || zoneOfPlot(S.myPlot.plot_no);
    return { zone: zone, lot: Iso.lotByPlot(zone, S.myPlot.plot_no) };
  }
  function goHomeStreet() {
    if (!S.myPlot) { lotPicker(false); return; }
    var home = homeLot();
    function walkHomeGate() {
      if (!home || !home.lot) return;
      walkTo(home.zone, home.lot.approachGx, home.lot.approachGy, true);
    }
    if (S.zone === home.zone) walkHomeGate();
    else teleport(home.zone, false, walkHomeGate);
  }
  function goHomeYard() {
    if (!S.myPlot) { lotPicker(false); return; }
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    var p = plots.filter(function (x) { return x.plot_no === S.myPlot.plot_no; })[0] || { plot_no: S.myPlot.plot_no, zone: S.myPlot.zone, owner_name: meName(), vip_prime: vipPrime(S.myPlot.plot_no) };
    enterYard(null, p);
  }

  function autoLand() {
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    var open = plots.filter(function (p) { return !p.owner_id && (isVip() || !p.vip_prime); });
    open.sort(function (a, b) {
      var na = plots.some(function (n) { return n.owner_id && Math.abs(n.plot_no - a.plot_no) === 1; }) ? 0 : 1;
      var nb = plots.some(function (n) { return n.owner_id && Math.abs(n.plot_no - b.plot_no) === 1; }) ? 0 : 1;
      return na - nb || a.plot_no - b.plot_no;
    });
    if (!open.length) {
      toast(t('第1区暂时住满了，请稍后再来看看空宅', 'District 1 is full for now — please check back for an empty lot'));
      lotPicker(false); return;
    }
    if (uid()) rpc('town_auto_claim').then(function (r) {
      if (r && r.ok === false) { toast(claimErrorText(r.error)); return; }
      if (r && r.plot) {
        persistMyPlot(plotFromRow(r.plot, S.openMeta) || { district: S.district, plot_no: r.plot.plot_no, zone: r.plot.zone });
        closeSheet(); paintGates();
        toast(t('入住成功！欢迎回家', 'Welcome home!'));
        goHomeStreet();
        syncHomeFromServer().catch(function () {});
        return;
      }
      claim(open[0].plot_no, false);
    }).catch(function () { toast(claimErrorText('network')); });
    else claim(open[0].plot_no, false);
  }

  function withSceneTransition(done) {
    if (S.transitioning) return;
    S.transitioning = true;
    var stage = $('ttStage');
    var cross = $('ttCross');
    if (stage) stage.classList.add('tt-zoom');
    if (cross) cross.classList.add('on');
    setTimeout(function () {
      try { done(); } catch (_) {}
      setTimeout(function () {
        if (stage) stage.classList.remove('tt-zoom');
        if (cross) cross.classList.remove('on');
        S.transitioning = false;
        paintWorld();
      }, 250);
    }, 250);
  }

  function teleport(zone, instant, after, spawn) {
    function go() {
      S.zone = zone;
      var sp = spawn || Iso.mapOf(zone).spawn;
      var n = Iso.nearestWalkable(zone, sp.gx, sp.gy);
      S.gx = n.gx; S.gy = n.gy; syncNorm();
      S.portalLockUntil = Date.now() + 1600;
      S.walkTarget = null; S.path = null;
      paintWorld();
      snapSelfToRoad();
      followCam(true); closeSheet();
      if (typeof after === 'function') after();
    }
    if (instant) go();
    else withSceneTransition(go);
  }

  function travelPortal(i) {
    var list = map().portals || [];
    var pt = list[+i];
    if (!pt) return;
    S.portalLockUntil = Date.now() + 1800;
    teleport(pt.to, true, null, { gx: pt.ax, gy: pt.ay });
  }

  function checkPortal() {
    if (S.yard || S.cafe || S.transitioning) return;
    if (Date.now() < (S.portalLockUntil || 0)) return;
    var list = map().portals || [];
    for (var i = 0; i < list.length; i++) {
      var pt = list[i];
      if (Math.hypot(pt.gx - S.gx, pt.gy - S.gy) < 0.85) { travelPortal(i); return; }
    }
  }

  function walkToGate(plotNo) {
    var z = zoneOfPlot(+plotNo);
    var L = Iso.lotByPlot(z, plotNo);
    closeSheet();
    S.pending = { type: 'gate', plot: String(plotNo) };
    function go() {
      if (L) walkTo(z, L.approachGx, L.approachGy);
    }
    if (S.zone !== z) teleport(z, false, go);
    else go();
  }

  function enterGate(plotNo) {
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    var p = plots.filter(function (x) { return x.plot_no === +plotNo; })[0];
    if (!p) return;
    var mine = S.myPlot && S.myPlot.plot_no === p.plot_no && S.myPlot.district === S.district;
    if (!p.owner_id && !mine) { lotPicker(!S.myPlot ? false : true); return; }
    enterYard(mine ? null : p, p);
  }

  function placeYardChrome() {
    var farm = $('tlFarm');
    var back = $('ttBackStreet');
    var dress = $('ttYardDress');
    var stage = farm && farm.querySelector('.tf-stage');
    var r = stage ? stage.getBoundingClientRect() : { left: 0, right: window.innerWidth, top: 0 };
    if (back && !back.hidden) back.style.left = Math.round(r.left + 10) + 'px';
    if (dress && !dress.hidden) {
      var wide = !!(farm && farm.classList.contains('tf-wide'));
      if (wide) {
        dress.style.right = 'auto';
        dress.style.left = Math.round(r.right + 14) + 'px';
      } else {
        dress.style.left = 'auto';
        dress.style.right = Math.round(Math.max(10, window.innerWidth - r.right + 10)) + 'px';
      }
    }
  }
  function hideTownForFarm() {
    var town = $('tlTown');
    if (town) {
      town.hidden = true;
      town.style.display = 'none';
      town.style.pointerEvents = 'none';
    }
    setCls('tltown-yard-farm', true);
  }
  function showTownAfterFarm() {
    var town = $('tlTown');
    if (town && S.open) {
      town.hidden = false;
      town.style.display = '';
      town.style.pointerEvents = '';
    }
    setCls('tltown-yard-farm', false);
  }

  function enterYard(owner, plot, instant) {
    function go() {
      S.yard = true;
      S.yardOwner = owner;
      var home = homeLot();
      if (home && home.lot) S.returnGate = { zone: home.zone, gx: home.lot.approachGx, gy: home.lot.approachGy };
      else S.returnGate = { zone: S.zone, gx: S.gx, gy: S.gy };
      setCls('tltown-yard', true);
      var mine = !owner;
      var back = $('ttBackStreet');
      if (back) {
        back.hidden = false;
        back.textContent = mine ? '← 返回小镇' : '← 返回街道';
      }
      var dressBtn = $('ttYardDress');
      if (dressBtn) dressBtn.hidden = !mine;
      placeYardChrome();
      setTimeout(placeYardChrome, 60);
      setTimeout(placeYardChrome, 280);
      var logged = !!uid();
      var farm = $('tlFarm');
      var yardPlot = plot || { zone: (S.myPlot && S.myPlot.zone) || 'bay', owner_name: meName(), vip_prime: S.myPlot && vipPrime(S.myPlot.plot_no) };
      if (logged && window.tlFarm) {
        try {
          if (owner && owner.owner_id && String(owner.owner_id).indexOf('sim-') !== 0 && owner.owner_id !== 'local-me') window.tlFarm.visit(owner.owner_id);
          else if (window.tlFarm.reload) window.tlFarm.reload();
        } catch (_) {}
        farm = $('tlFarm');
        if (farm) { farm.hidden = false; farm.style.zIndex = '90'; farm.style.display = 'block'; }
        hideTownForFarm();
        return;
      }
      if (farm) farm.hidden = true;
      showDemoYard(yardPlot);
    }
    if (instant || S.yard) go();
    else withSceneTransition(go);
  }

  function showDemoYard(plot) {
    var z = ZONES[zoneIndex(plot.zone || 'bay')];
    var yardBg = (plot.vip_prime || vipPrime(plot.plot_no)) && z.vipYard ? z.vipYard : z.yard;
    var yard = $('ttYard');
    yard.hidden = false;
    var crops = ['carrot', 'lettuce', 'strawberry', 'tomato', 'corn', 'kiwifruit'];
    var plots = '';
    for (var i = 0; i < 12; i++) {
      var c = crops[i % crops.length];
      plots += '<button type="button" class="tt-btn" data-tt="crop" data-c="' + c + '" style="position:absolute;left:' + (18 + (i % 4) * 20) + '%;top:' + (58 + Math.floor(i / 4) * 10) + '%;width:16%;height:8%;padding:0;background:rgba(90,50,20,.18)"><img src="farm/img/crops/' + c + '.webp" alt="" style="width:70%;height:70%;object-fit:contain"></button>';
    }
    yard.classList.remove('tt-in');
    void yard.offsetWidth;
    yard.classList.add('tt-in');
    yard.innerHTML = '<img class="bg" src="' + yardBg + '" alt="">' +
      '<div class="tt-yard-hud"><div class="tt-pill tt-glass">' + nameWithBadge((plot.owner_name || meName()) + '的院子', plot.owner_id ? plotTier(plot) : myTier()) + (plot.vip_prime || vipPrime(plot.plot_no) ? ' · 👑 VIP 庄园' : '') + '</div>' + (!S.yardOwner ? '<button type="button" class="tt-btn" data-tt="dress">换装 / 形象</button>' : '') + '</div>' +
      plots +
      '<img src="pets3d/pet-kiwi-young.webp" alt="kiwi" style="position:absolute;left:62%;top:48%;width:72px">' +
      '<img src="furniture3d/chair__wood.webp" alt="" style="position:absolute;left:18%;top:46%;width:54px">' +
      '<div class="tt-yard-acts"><button type="button" data-tt="feedkiwi">喂宠物</button><button type="button" data-tt="water">帮浇水</button><button type="button" data-tt="guest">英文留言</button><button type="button" data-tt="like">❤️ 点赞</button></div>';
  }

  function leaveYard(instant) {
    function go() {
      S.yard = false;
      setCls('tltown-yard', false);
      var back = $('ttBackStreet'); if (back) { back.hidden = true; back.style.left = ''; }
      var dressBtn = $('ttYardDress'); if (dressBtn) { dressBtn.hidden = true; dressBtn.style.right = ''; dressBtn.style.left = ''; }
      var dressSheet = $('ttYardDressSheet'); if (dressSheet) dressSheet.hidden = true;
      var farm = $('tlFarm'); if (farm) { farm.hidden = true; farm.style.zIndex = ''; farm.style.display = ''; }
      var yard = $('ttYard'); if (yard) { yard.hidden = true; yard.innerHTML = ''; yard.classList.remove('tt-in'); }
      try { if (window.tlFarm && window.tlFarm.house) window.tlFarm.house(false); } catch (_) {}
      showTownAfterFarm();
      if (S.returnGate) {
        S.zone = S.returnGate.zone;
        S.gx = S.returnGate.gx; S.gy = S.returnGate.gy; syncNorm();
      }
      layout();
      snapSelfToRoad();
    }
    if (instant || !S.yard) go();
    else withSceneTransition(go);
  }

  function openCafe(role, instant) {
    function go() {
      S.cafe = true;
      var cafe = $('ttCafe'); cafe.hidden = false;
      cafe.classList.remove('tt-in'); void cafe.offsetWidth; cafe.classList.add('tt-in');
      var cast = $('ttCafeCast');
      var npc = AI.filter(function (a) { return a.role === (role || 'cafe'); })[0] || AI[0];
      var mate = npc.role === 'cafe' ? AI[1] : AI[0];
      cast.innerHTML = '<div class="tt-person me"><div class="nm">' + esc(meName()) + '</div><div class="fig">' + fig(myOutfit()) + '</div></div>' +
        '<div class="tt-person"><div class="nm">' + esc(mate.name) + '</div><div class="fig">' + fig(mate.outfit) + '</div></div>' +
        '<div class="tt-person"><div class="nm">' + esc(npc.name) + '</div><div class="fig">' + fig(npc.outfit) + '</div></div>';
      startDialog(npc.role || 'cafe');
    }
    if (instant || S.cafe) go();
    else withSceneTransition(go);
  }
  function closeCafe(instant) {
    function go() {
      S.cafe = false; var c = $('ttCafe'); if (c) { c.hidden = true; c.classList.remove('tt-in'); } S.dialog = null;
      clearInterval(S.cafeTick); S.cafeTick = null; closeSheet();
    }
    if (instant || !S.cafe) go();
    else withSceneTransition(go);
  }

  function startDialog(role) {
    if (!isVip() && S.aiLeft <= 0) {
      $('ttCafeDlg').innerHTML = '<p>' + t('今天的免费口语次数用完了。开通 VIP 可无限练习。', 'Free chats used up today. VIP unlocks unlimited practice.') + '</p><button type="button" class="tt-btn gold" data-tt="vipup">开通会员</button> <button type="button" class="tt-btn" data-tt="leavecafe">离开</button>';
      return;
    }
    S.dialog = { role: role, i: 0, lines: DIALOGS[role] || DIALOGS.cafe, started: false };
    S.cafeLeft = 60;
    if (!isVip()) {
      S.aiLeft -= 1;
      var k = 'tl_town_ai_' + aucklandDay();
      lsSet(k, (lsGet(k, 0) + 1));
      if (uid()) rpc('town_ai_use', { p_kind: 'chat' }).catch(function () {});
    }
    paintDialog();
  }
  function applyCafeRewardLocal() {
    var day = aucklandDay();
    var rec = lsGet('tl_town_cafe_' + day, { sessions: 0 });
    var awarded = rec.sessions < 3;
    if (awarded) {
      rec.sessions += 1;
      lsSet('tl_town_cafe_' + day, rec);
      var u = (window.appState || {}).currentUser;
      if (u) u.points = (+u.points || 0) + 15;
      else lsSet('tl_town_coins', coinsNow() + 15);
      S.seeds = (S.seeds || 0) + 1;
      lsSet('tl_town_seeds', S.seeds);
    }
    lsSet('tl_town_daily_done_' + day, true);
    S.coins = coinsNow();
    paintHud();
    try { if (window.tlLifePano && window.tlLifePano.refreshDaily) window.tlLifePano.refreshDaily(); } catch (_) {}
    toast(awarded ? t('+15 金币 · +1 种子 · 每日小镇任务已完成', '+15 coins · +1 seed · Town daily task done') : t('今日咖啡馆奖励已达上限 · 每日小镇任务已完成', 'Cafe reward cap reached · Town daily task done'));
  }
  function finishCafePractice() {
    var dlg = $('ttCafeDlg');
    if (dlg) dlg.innerHTML = '<p>Great practice! See you next time.</p><button type="button" class="tt-btn pri" data-tt="leavecafe">完成</button>';
    if (!S.dialog || S.dialog.rewarded) return;
    S.dialog.rewarded = true;
    if (uid() && S.backend) {
      rpc('town_complete_cafe_practice').then(function (r) {
        if (!r || r.ok === false) { applyCafeRewardLocal(); return; }
        if (r.points != null && window.appState && window.appState.currentUser) window.appState.currentUser.points = r.points;
        if (r.seeds != null) S.seeds = r.seeds;
        S.coins = coinsNow();
        lsSet('tl_town_daily_done_' + aucklandDay(), true);
        paintHud();
        try {
          if (window.appState && window.appState.currentUser && r.points != null) window.appState.currentUser.points = r.points;
          var coinEls = document.querySelectorAll('[data-points], #userPoints, .user-points');
          coinEls.forEach(function (el) { if (r.points != null) el.textContent = String(r.points); });
        } catch (_) {}
        toast(r.already_capped ? t('今日咖啡馆奖励已达上限 · 每日小镇任务已完成', 'Cafe reward cap reached · Town daily task done') : t('+15 金币 · +1 种子 · 每日小镇任务已完成', '+15 coins · +1 seed · Town daily task done'));
      }).catch(function () { applyCafeRewardLocal(); });
    } else applyCafeRewardLocal();
  }
  function leaveTownThen(href) {
    try { hide(); } catch (_) {}
    try { if (typeof window.tl69SetTab === 'function') window.tl69SetTab('learn'); } catch (_) {}
    location.href = href;
  }
  function openFriendsPanel() {
    var html = '<h3>' + t('好友院子', 'Friends’ yards') + '</h3>';
    var friends = S.friends || [];
    if (uid() && S.backend && !friends.length) {
      html += '<p>' + t('正在读取好友…', 'Loading friends…') + '</p>';
      openSheet(html + '<button type="button" class="tt-btn" data-tt="close">关闭</button>');
      rpc('farm_friends').then(function (rows) {
        S.friends = Array.isArray(rows) ? rows : [];
        openFriendsPanel();
      }).catch(function () {
        S.friends = [];
        openFriendsPanel();
      });
      return;
    }
    if (friends.length) {
      friends.forEach(function (f) {
        var plot = (S.plots || []).filter(function (p) { return p.owner_id && String(p.owner_id) === String(f.id); })[0];
        html += '<div class="row"><button type="button" class="tt-btn" data-tt="visitfriend" data-id="' + esc(f.id) + '" data-plot="' + (plot ? plot.plot_no : '') + '">' + nameWithBadge(f.name || t('好友', 'Friend'), (window.tlMemberTier && window.tlMemberTier(f.id)) || '') + (plot ? ' · ' + plot.plot_no : '') + '</button></div>';
      });
    } else {
      html += '<p>' + t('还没有好友。先去拜访街上的邻居院子吧。', 'No friends yet. Visit a neighbor on the street.') + '</p>';
      (S.plots || []).filter(function (p) { return p.owner_id; }).forEach(function (p) {
        html += '<div class="row"><button type="button" class="tt-btn" data-tt="visitfriend" data-id="' + esc(p.owner_id) + '" data-plot="' + p.plot_no + '">' + nameWithBadge(p.owner_name || t('邻居', 'Neighbor'), plotTier(p)) + ' · ' + p.plot_no + '</button></div>';
      });
    }
    html += '<button type="button" class="tt-btn" data-tt="close">关闭</button>';
    openSheet(html);
  }
  function visitFriend(ownerId, plotNo) {
    closeSheet();
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    var p = plotNo ? plots.filter(function (x) { return x.plot_no === +plotNo; })[0] : plots.filter(function (x) { return x.owner_id && String(x.owner_id) === String(ownerId); })[0];
    if (p) { enterYard(p, p); return; }
    enterYard({ owner_id: ownerId, owner_name: t('好友', 'Friend') }, { zone: 'bay', owner_name: t('好友', 'Friend'), owner_id: ownerId });
  }

  function paintDialog() {
    var d = S.dialog; if (!d) return;
    if (!d.started) {
      $('ttCafeDlg').innerHTML = '<p>' + t('1 分钟新西兰生活口语', '1-minute NZ life English') + '</p><p>' + t('点开始后跟邻居练一轮日常对话。', 'Start a short everyday chat with your neighbor.') + '</p>' +
        '<div class="row"><button type="button" class="tt-btn pri" data-tt="startchat">' + t('开始 1 分钟练习', 'Start 1-minute practice') + '</button>' +
        '<button type="button" class="tt-btn" data-tt="leavecafe">离开</button></div>';
      return;
    }
    var step = d.lines[d.i];
    if (!step || S.cafeLeft <= 0) {
      finishCafePractice();
      return;
    }
    $('ttCafeDlg').innerHTML = '<div class="tt-timer">⏱ ' + S.cafeLeft + 's</div><p><b>Neighbor:</b> ' + esc(step.npc) + '</p><p>' + esc(step.hint) + '</p>' +
      '<input id="ttCafeInput" maxlength="120" placeholder="Type your English reply">' +
      '<div class="row"><button type="button" class="tt-btn pri" data-tt="follow">' + t('跟读打卡', 'Follow along') + '</button>' +
      '<button type="button" class="tt-btn" data-tt="polish">' + t('一键英文润色', 'Polish English') + '</button>' +
      '<button type="button" class="tt-btn" data-tt="nextline">下一句</button>' +
      '<button type="button" class="tt-btn" data-tt="leavecafe">离开</button></div>';
    try { var u = new SpeechSynthesisUtterance(step.npc); u.lang = 'en-NZ'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (_) {}
  }

  function openSlot(k) {
    if (k === 'cafe') { closeSheet(); openCafe('cafe'); return; }
    if (k === 'shop') {
      var html = '<h3>小镇商店</h3><p>' + t('用学习金币购买种子、家具和搬家券。', 'Spend learning coins on seeds, furniture and relocation vouchers.') + '</p>';
      SHOP.forEach(function (it) {
        html += '<div class="row"><button type="button" class="tt-btn' + (it.vip ? ' gold' : ' pri') + '" data-tt="buy" data-k="' + it.k + '">' + it.zh + ' · ' + it.price + ' 金币</button></div>';
      });
      html += '<button type="button" class="tt-btn" data-tt="close">关闭</button>';
      openSheet(html); return;
    }
    if (k === 'learn') {
      openSheet('<h3>职业学习中心</h3><div class="row">' +
        '<button type="button" class="tt-btn pri" data-tt="interview">Interview English</button>' +
        '<button type="button" class="tt-btn" data-tt="life">Life Storyline</button>' +
        '<button type="button" class="tt-btn" data-tt="board">Leaderboard</button>' +
        '<button type="button" class="tt-btn" data-tt="close">关闭</button></div>');
      return;
    }
    if (k === 'arena') { leaveTownThen('/pk/?src=town'); return; }
    if (k === 'park') {
      openSheet('<h3>宠物公园</h3><p>' + t('摸摸奇奇，它开心地拍了拍翅膀。', 'You pet the kiwi. It flaps happily.') + '</p><img src="pets3d/pet-kiwi-adult.webp" alt="" style="width:96px"><div class="row"><button type="button" class="tt-btn pri" data-tt="feedkiwi">摸摸 / 喂食</button><button type="button" class="tt-btn" data-tt="close">关闭</button></div>');
      return;
    }
    if (k === 'reserve_a' || k === 'reserve_b') toast('建设中 · 敬请期待');
  }

  function buy(k) {
    var it = SHOP.filter(function (x) { return x.k === k; })[0]; if (!it) return;
    if (it.vip && !isVip()) { toast('VIP 专属'); return; }
    function localBuy() {
      var c = coinsNow();
      if (c < it.price) { toast(t('金币不够', 'Not enough coins')); return; }
      var u = (window.appState || {}).currentUser;
      if (u) u.points = c - it.price; else lsSet('tl_town_coins', c - it.price);
      if (k === 'voucher') { S.vouchers += 1; lsSet('tl_town_vouchers', S.vouchers); }
      toast(t('购买成功', 'Purchased')); paintHud();
    }
    if (uid()) rpc('town_buy', { p_item: k }).then(function (r) {
      if (r && r.ok === false) { toast(r.error === 'not_enough_points' ? t('金币不够', 'Not enough coins') : t('购买失败', 'Purchase failed')); return; }
      if (r && r.points != null && window.appState && window.appState.currentUser) window.appState.currentUser.points = r.points;
      if (k === 'voucher') S.vouchers += 1;
      toast(t('购买成功', 'Purchased')); paintHud();
    }).catch(localBuy);
    else localBuy();
  }

  function closeMiniMap() {
    var el = $('ttMiniMap');
    if (el) el.hidden = true;
  }
  function miniTileColor(tile) {
    var T = Iso.T;
    if (tile === T.WATER) return '#4aa8d8';
    if (tile === T.BOARD || tile === T.BRIDGE) return '#c9a36a';
    if (tile === T.ROAD || tile === T.CURB || tile === T.PATH || tile === T.PLAZA) return '#d8c7a4';
    if (tile === T.LOT) return '#efe3c0';
    if (tile === T.SAND) return '#e6d3a3';
    if (tile === T.WALL) return '#8ea36a';
    if (tile === T.TERRACE) return '#b7c98a';
    return '#8fbf86';
  }
  function drawMiniZone(canvas, zone) {
    if (!canvas) return;
    var map = Iso.mapOf(zone);
    var w = canvas.width, h = canvas.height;
    var ctx = canvas.getContext('2d');
    var cw = w / Iso.MAP_W, ch = h / Iso.MAP_H;
    ctx.clearRect(0, 0, w, h);
    for (var y = 0; y < Iso.MAP_H; y++) {
      for (var x = 0; x < Iso.MAP_W; x++) {
        ctx.fillStyle = miniTileColor(map.tiles[y][x]);
        ctx.fillRect(x * cw, y * ch, cw + 0.4, ch + 0.4);
      }
    }
    (map.lots || []).forEach(function (L) {
      ctx.fillStyle = L.vip ? 'rgba(245,196,81,.95)' : 'rgba(255,255,255,.86)';
      ctx.fillRect(L.x0 * cw, L.y0 * ch, L.w * cw, L.h * ch);
      ctx.strokeStyle = L.vip ? '#b8860b' : 'rgba(120,96,64,.45)';
      ctx.lineWidth = L.vip ? 1.6 : 1;
      ctx.strokeRect(L.x0 * cw + 0.5, L.y0 * ch + 0.5, L.w * cw - 1, L.h * ch - 1);
      if (L.vip) {
        ctx.fillStyle = '#8a5a00';
        ctx.font = '700 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('VIP', (L.x0 + L.w / 2) * cw, (L.y0 + L.h / 2) * ch + 3);
      }
    });
    (map.slots || []).forEach(function (s) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(s.x0 * cw, s.y0 * ch, (s.x1 - s.x0 + 1) * cw, (s.y1 - s.y0 + 1) * ch);
      ctx.fillStyle = '#0c4a6e';
      ctx.font = '700 8px sans-serif';
      ctx.textAlign = 'center';
      var tag = s.k === 'cafe' ? '咖' : s.k === 'shop' ? '店' : s.k === 'learn' ? '学' : s.k === 'arena' ? '擂' : s.k === 'park' ? '宠' : '·';
      ctx.fillText(tag, ((s.x0 + s.x1 + 1) / 2) * cw, ((s.y0 + s.y1 + 1) / 2) * ch + 3);
    });
    if (zone === S.zone) {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc((S.gx + 0.5) * cw, (S.gy + 0.5) * ch, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
  function miniMap() {
    closeSheet();
    var el = $('ttMiniMap');
    if (!el) return;
    var html = '<div class="tt-mini-head"><b>' + t('小地图', 'Mini-map') + '</b><button type="button" class="tt-btn" data-tt="closemap">' + t('关闭', 'Close') + '</button></div>';
    html += '<p class="tt-mini-sub">' + t('第' + S.district + '区 · 点街区即可传送', 'District ' + S.district + ' · tap a street to travel') + '</p>';
    html += '<div class="tt-zonegrid">';
    ZONES.forEach(function (z) {
      var here = z.k === S.zone;
      html += '<button type="button" class="tt-zonecard' + (here ? ' on' : '') + '" data-tt="zone" data-z="' + z.k + '">';
      html += '<span class="tt-zonename">' + z.zh + (z.vip ? ' · VIP' : '') + '</span>';
      html += '<span class="tt-zonemap" data-zone="' + z.k + '"><canvas width="200" height="200" aria-hidden="true"></canvas></span></button>';
    });
    html += '</div><div class="tt-mini-legend"><i class="road"></i>街道<i class="vip"></i>VIP庄园<i class="pub"></i>公共场所<i class="me"></i>我</div>';
    html += '<div class="row"><button type="button" class="tt-btn pri" data-tt="home">我家大门</button><button type="button" class="tt-btn" data-tt="slot" data-k="cafe">咖啡馆</button><button type="button" class="tt-btn" data-tt="move">搬家</button>';
    if (previewMode()) html += '<button type="button" class="tt-btn gold" data-tt="togglevip">预览 VIP</button>';
    html += '</div>';
    el.innerHTML = html;
    el.hidden = false;
    el.querySelectorAll('.tt-zonemap').forEach(function (box) {
      drawMiniZone(box.querySelector('canvas'), box.getAttribute('data-zone'));
    });
  }

  function switchDistrict(n) {
    if (!districtIsOpen(n)) { toast(t('该区尚未开放', 'That district is not open yet')); return; }
    S.district = +n;
    S.plots = localPlots(S.district);
    if (uid() && S.backend) rpc('town_list_plots', { p_district_no: S.district }).then(function (rows) { if (Array.isArray(rows) && rows.length) S.plots = rows; paintGates(); }).catch(function () { S.backend = false; });
    paintGates(); paintHud(); closeSheet();
    connectRealtime();
    toast('第' + S.district + '区');
  }

  function pointerGrid(e) {
    var st = $('ttStage').getBoundingClientRect();
    var sx = e.clientX - st.left + S.camX;
    var sy = e.clientY - st.top + S.camY;
    var g = Iso.worldToGrid(sx, sy);
    return { gx: g.gx, gy: g.gy, cx: e.clientX, cy: e.clientY };
  }
  function onPointer(e) {
    if (!S.open || S.yard || S.cafe || S.transitioning) return;
    if (e.target.closest('.tt-top,.tt-dock,.tt-near,.tt-sheet,.tt-mask,.tt-minimap,.tt-gate,.tt-slot,.tt-house,.tt-portal,.tt-person,button,a')) return;
    var pw = pointerGrid(e);
    S.drag = { active: false, moved: false, gx: pw.gx, gy: pw.gy, cx: pw.cx, cy: pw.cy, id: e.pointerId };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
  }
  function onPointerMove(e) {
    if (!S.drag || (S.drag.id != null && e.pointerId !== S.drag.id)) return;
    if (!S.open || S.yard || S.cafe || S.transitioning) return;
    var pw = pointerGrid(e);
    if (Math.hypot(pw.cx - S.drag.cx, pw.cy - S.drag.cy) > 10) S.drag.moved = true;
    if (!S.drag.moved) return;
    var dest = Iso.nearestWalkable(S.zone, pw.gx, pw.gy);
    S.drag.active = true;
    S.drag.gx = dest.gx; S.drag.gy = dest.gy;
    S.path = null; S.walkTarget = null;
  }
  function onPointerUp(e) {
    if (!S.drag) return;
    var drag = S.drag;
    S.drag = null;
    if (!S.open || S.yard || S.cafe || S.transitioning) return;
    if (drag.moved) { S.moving = false; return; }
    var pw = pointerGrid(e);
    var hit = Iso.hitTest(S.zone, pw.gx, pw.gy);
    if (hit.type === 'lot') {
      S.pending = { type: 'gate', plot: String(hit.plot) };
      walkTo(S.zone, hit.approachGx, hit.approachGy);
      return;
    }
    if (hit.type === 'slot') {
      S.pending = { type: 'slot', k: hit.k };
      walkTo(S.zone, hit.approachGx, hit.approachGy);
      return;
    }
    if (hit.type === 'portal') {
      travelPortal(hit.i);
      return;
    }
    var person = nearestPerson(pw.gx, pw.gy);
    if (person) {
      S.pending = { type: 'person', id: person.id };
      walkTo(S.zone, person.gx, person.gy);
      return;
    }
    walkTo(S.zone, pw.gx, pw.gy);
  }
  function nearestPerson(gx, gy) {
    var best = null, bestD = 1.1;
    Object.keys(S.people).forEach(function (id) {
      var p = S.people[id];
      if (p.zone !== S.zone) return;
      var d = Math.hypot((p.gx || 0) - gx, (p.gy || 0) - gy);
      if (d < bestD) { bestD = d; best = p; }
    });
    return best;
  }

  function onClick(e) {
    var tEl = e.target.closest('[data-tt]');
    if (e.target.id === 'ttMask') { closeSheet(); return; }
    if (e.target.id === 'ttMapBtn' || e.target.closest('#ttMapBtn') || e.target.id === 'ttDistrictBtn') { miniMap(); return; }
    if (!tEl) return;
    var a = tEl.getAttribute('data-tt');
    if (a === 'close') closeSheet();
    else if (a === 'map') { miniMap(); return; }
    else if (a === 'closemap') { closeMiniMap(); return; }
    else if (a === 'street') {
      withSceneTransition(function () { leaveYard(true); closeCafe(true); closeSheet(); teleport(S.zone, true); });
    }
    else if (a === 'home') {
      if (!S.myPlot) lotPicker(false);
      else goHomeYard();
    }
    else if (a === 'dress') openDressSheet(!!S.yard);
    else if (a === 'dtab') { if (S.dress) { S.dress.tab = tEl.getAttribute('data-t'); renderDressSheet(); } }
    else if (a === 'ditem') dressPick(tEl.getAttribute('data-id'));
    else if (a === 'dg') dressGender(tEl.getAttribute('data-g'));
    else if (a === 'dpreset') dressPreset(tEl.getAttribute('data-k'));
    else if (a === 'dsave') dressSave();
    else if (a === 'friends') openFriendsPanel();
    else if (a === 'visitfriend') visitFriend(tEl.getAttribute('data-id'), tEl.getAttribute('data-plot'));
    else if (a === 'portal') travelPortal(tEl.getAttribute('data-i'));
    else if (a === 'interview') leaveTownThen('/interview/?src=town');
    else if (a === 'learn') openSlot('learn');
    else if (a === 'gate') { walkToGate(tEl.getAttribute('data-plot')); }
    else if (a === 'slot') { closeSheet(); var k = tEl.getAttribute('data-k'); S.pending = { type: 'slot', k: k }; var sl = (map().slots || []).filter(function (s) { return s.k === k; })[0]; if (sl) walkTo(S.zone, sl.agx, sl.agy); else openSlot(k); }
    else if (a === 'claim') claim(tEl.getAttribute('data-plot'), tEl.getAttribute('data-move') === '1');
    else if (a === 'autoland') autoLand();
    else if (a === 'district') switchDistrict(tEl.getAttribute('data-n'));
    else if (a === 'newdistrict') { toast(t('新区尚未开放', 'New districts are not open yet')); }
    else if (a === 'zone') { closeSheet(); closeMiniMap(); teleport(tEl.getAttribute('data-z'), true); }
    else if (a === 'move') { if (!S.myPlot) lotPicker(false); else if (!isVip() && S.vouchers < 1) openSlot('shop'); else lotPicker(true); }
    else if (a === 'buy') buy(tEl.getAttribute('data-k'));
    else if (a === 'greet') { var gline = GREETS[Math.floor(Math.random() * GREETS.length)]; say(gline); if (S.near) say(S.near.line || 'Hey! Nice to meet you!', S.near.id); }
    else if (a === 'talk') {
      if (S.near && S.near.ai) { closeSheet(); openCafe(S.near.role || 'cafe'); }
      else {
        openSheet('<h3>' + t('用英语说话', 'Speak English') + '</h3><input id="ttTalkInput" maxlength="120" value="Want to practice English?">' +
          '<div class="row"><button type="button" class="tt-btn pri" data-tt="sendtalk">发送</button><button type="button" data-tt="polishtalk">润色</button><button type="button" class="tt-btn" data-tt="close">关闭</button></div>');
      }
    }
    else if (a === 'sendtalk') { var talk = $('ttTalkInput'); if (talk && talk.value) say(talk.value); closeSheet(); }
    else if (a === 'polishtalk') { var talk2 = $('ttTalkInput'); if (talk2) talk2.value = polish(talk2.value); }
    else if (a === 'enter-near') {
      var ownerPlot = (S.plots || []).filter(function (p) { return p.owner_name === (S.near && S.near.name); })[0];
      if (ownerPlot) walkToGate(ownerPlot.plot_no); else toast(t('这位邻居还没有院子', 'This neighbor has no yard yet'));
    }
    else if (a === 'leavecafe') closeCafe();
    else if (a === 'startchat') {
      if (S.dialog) S.dialog.started = true;
      S.cafeLeft = 60;
      clearInterval(S.cafeTick);
      S.cafeTick = setInterval(function () {
        S.cafeLeft -= 1;
        var tmr = document.querySelector('#ttCafeDlg .tt-timer');
        if (tmr) tmr.textContent = '⏱ ' + Math.max(0, S.cafeLeft) + 's';
        if (S.cafeLeft <= 0) { clearInterval(S.cafeTick); paintDialog(); }
      }, 1000);
      paintDialog();
    }
    else if (a === 'follow') { toast(t('跟读完成 +1', 'Follow-along done')); if (S.dialog) { S.dialog.i += 1; paintDialog(); } }
    else if (a === 'nextline') { if (S.dialog) { S.dialog.i += 1; paintDialog(); } }
    else if (a === 'polish') {
      if (!isVip() && !S.polishLeft) { toast('VIP 可无限润色'); return; }
      var inp = $('ttCafeInput');
      var step = S.dialog && S.dialog.lines[S.dialog.i];
      var raw = (inp && inp.value) || (step ? step.hint : 'Could I get a flat white, please?');
      var polished = polish(raw);
      if (inp) inp.value = polished;
      toast(polished); S.polishLeft = isVip();
    }
    else if (a === 'leaveyard') leaveYard();
    else if (a === 'feedkiwi') toast(t('奇奇吃得很开心', 'The kiwi is happy'));
    else if (a === 'water') toast(t('浇水成功', 'Watered'));
    else if (a === 'like') toast('❤️ ' + t('点赞成功', 'Liked'));
    else if (a === 'guest') {
      var notes = (S.guestBook || []).map(function (n) { return '<p>💬 ' + esc(n) + '</p>'; }).join('') || '<p>' + t('还没有留言', 'No notes yet') + '</p>';
      openSheet('<h3>' + t('英文留言板', 'English guestbook') + '</h3>' + notes +
        '<input id="ttGuestInput" maxlength="120" value="Your garden looks lovely!">' +
        '<div class="row"><button type="button" class="tt-btn pri" data-tt="sendguest">留言</button><button type="button" data-tt="polishguest">润色</button><button type="button" class="tt-btn" data-tt="close">关闭</button></div>');
    }
    else if (a === 'sendguest') {
      var g = $('ttGuestInput');
      if (g && g.value) { S.guestBook = S.guestBook || []; S.guestBook.push(polish(g.value)); toast(t('留言已送达', 'Note saved')); }
      closeSheet();
    }
    else if (a === 'polishguest') { var g2 = $('ttGuestInput'); if (g2) g2.value = polish(g2.value); }
    else if (a === 'crop') toast((tEl.getAttribute('data-c') || '') + ' · word crop');
    else if (a === 'life') { closeSheet(); try { if (window.tlLifePano && window.tlLifePano.open) window.tlLifePano.open(); } catch (_) {} }
    else if (a === 'board') { closeSheet(); try { if (window.tl69SetTab) window.tl69SetTab('learn'); } catch (_) {} setTimeout(function () { var el = document.getElementById('leaderboardList'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 200); }
    else if (a === 'vipup') { closeSheet(); try { if (typeof window.openSubscribeModal === 'function') window.openSubscribeModal(); else location.hash = '#me'; } catch (_) {} }
    else if (a === 'togglevip') { S.previewVip = !S.previewVip; lsSet('tl_town_preview_vip', S.previewVip); paintHud(); lotPicker(false); }
    else if (a === 'togglejoy') { S.joyOn = !S.joyOn; paintHud(); closeSheet(); }
  }

  function broadcastMove(zone, x, y) {
    var payload = { type: 'move', id: uid() || 'guest-' + (S._gid || (S._gid = Math.random().toString(36).slice(2, 7))), name: meName(), zone: zone, x: x, y: y, gx: S.gx, gy: S.gy, outfit: myOutfit(), vip: isVip(), tier: myTier(), district: S.district };
    try { if (S.bc) S.bc.postMessage(payload); } catch (_) {}
    try { if (S.ch) S.ch.send({ type: 'broadcast', event: 'move', payload: payload }); } catch (_) {}
  }
  function throttleBroadcast() {
    var now = Date.now();
    if (now - S.lastBroadcast < 250) return;
    S.lastBroadcast = now;
    var n = toNorm(S.gx, S.gy);
    broadcastMove(S.zone, n.x, n.y);
  }
  function broadcastSay(text) {
    var payload = { type: 'say', id: uid() || 'guest', name: meName(), text: text, district: S.district };
    try { if (S.bc) S.bc.postMessage(payload); } catch (_) {}
    try { if (S.ch) S.ch.send({ type: 'broadcast', event: 'say', payload: payload }); } catch (_) {}
  }
  function onRemote(p) {
    if (!p || p.district !== S.district) return;
    if (p.type === 'move' && p.id && p.id !== (uid() || '')) {
      S.people[p.id] = S.people[p.id] || { id: p.id, outfit: p.outfit };
      var cur = S.people[p.id];
      cur.name = p.name; cur.zone = p.zone; cur.outfit = p.outfit; cur.vip = p.vip; cur.tier = p.tier || (p.vip ? 'm' : '');
      if (p.gx != null) { cur.gx = p.gx; cur.gy = p.gy; }
      else { var g = fromNorm(p.x || 0.5, p.y || 0.5); cur.gx = g.gx; cur.gy = g.gy; }
      cur.x = p.x; cur.y = p.y;
    }
    if (p.type === 'say' && p.id) say(p.text, p.id === (uid() || '') ? 'me' : p.id);
  }

  function connectRealtime() {
    if (S.ch && window.sb) { try { window.sb.removeChannel(S.ch); } catch (_) {} S.ch = null; }
    if (!uid() || !window.sb || typeof window.sb.channel !== 'function') return;
    try {
      var ch = window.sb.channel('town:district:' + S.district, { config: { presence: { key: uid() }, broadcast: { self: false } } });
      S.ch = ch;
      ch.on('broadcast', { event: 'move' }, function (m) { onRemote(m && m.payload); });
      ch.on('broadcast', { event: 'say' }, function (m) { onRemote(m && m.payload); });
      ch.on('presence', { event: 'sync' }, function () {
        var st = {}; try { st = ch.presenceState() || {}; } catch (_) {}
        Object.keys(st).forEach(function (k) {
          var p = (st[k] || [])[0]; if (!p || p.id === uid()) return;
          onRemote({ type: 'move', id: p.id, name: p.name, zone: p.zone, x: p.x, y: p.y, gx: p.gx, gy: p.gy, outfit: p.outfit, vip: p.vip, tier: p.tier, district: S.district });
        });
      });
      ch.subscribe(function (status) {
        if (status === 'SUBSCRIBED') {
          try { ch.track({ id: uid(), name: meName(), zone: S.zone, x: S.x, y: S.y, gx: S.gx, gy: S.gy, outfit: myOutfit(), vip: isVip(), tier: myTier() }); } catch (_) {}
        }
      });
    } catch (_) { S.ch = null; }
  }

  function setCls(c, on) {
    var b = document.body;
    if (b.classList.contains(c) !== !!on) b.classList.toggle(c, !!on);
  }
  function dismissLanding() {
    try {
      if (!/[?&](town=1|town_preview=1)/.test(location.search)) return;
      setCls('tl69-landing', false);
      var L = $('tl69Landing'); if (L) L.style.display = 'none';
    } catch (_) {}
  }
  function setLoading(on) {
    var el = $('ttLoad');
    if (el) el.hidden = !on;
  }
  function show() {
    if (S.open && $('tlTown') && !$('tlTown').hidden) { dismissLanding(); return; }
    if (!window.TLIso) { setTimeout(show, 40); return; }
    Iso = window.TLIso;
    build();
    S.open = true;
    dismissLanding();
    var root = $('tlTown'); root.hidden = false;
    if (!Iso.assetsReady || !Iso.assetsReady()) {
      setLoading(true);
      Iso.preload().then(function () {
        setLoading(false);
        if (S.open) { layout(); paintWorld(); }
      }).catch(function () { setLoading(false); });
    } else setLoading(false);
    setCls('tltown-on', true);
    var farm = $('tlFarm'); if (farm && !S.yard) farm.hidden = true;
    if (document.body.classList.contains('tlfarm-house')) {
      var rootH = $('tlTown'); if (rootH) rootH.hidden = true;
    }
    var sp = Iso.mapOf(S.zone).spawn;
    S.gx = sp.gx; S.gy = sp.gy; syncNorm();
    loadState();
    layout();
    snapSelfToRoad();
    S.portalLockUntil = Date.now() + 1800;
    connectRealtime();
    cancelAnimationFrame(S.raf);
    S.raf = requestAnimationFrame(tick);
    maybeOpenFirstPicker();
  }
  function hide() {
    if (!S.open && (!$('tlTown') || $('tlTown').hidden)) return;
    S.open = false;
    var root = $('tlTown'); if (root) root.hidden = true;
    setCls('tltown-on', false);
    setCls('tltown-yard', false);
    setCls('tltown-yard-farm', false);
    leaveYard(true); closeCafe(true); closeSheet();
    cancelAnimationFrame(S.raf);
  }

  function syncTab() {
    var on = document.body.classList.contains('tl69-tab-pet');
    if (on) show(); else hide();
  }

  window.tlTown = {
    open: show, close: hide, ownsHomeTab: function () { return true; }, inYard: function () { return S.yard; },
    state: S, enterYard: enterYard, leaveYard: leaveYard, openDress: openDressSheet, myTier: myTier,
    iso: {
      maps: function () { return Iso.MAPS; },
      isWalkable: function (z, gx, gy) { return Iso.isWalkable(z, gx, gy); },
      nearest: function (z, gx, gy) { return Iso.nearestWalkable(z, gx, gy); },
      hitTest: function (z, gx, gy) { return Iso.hitTest(z, gx, gy); },
      lotByPlot: function (z, n) { return Iso.lotByPlot(z, n); },
      isoToScreen: Iso.isoToScreen,
      screenToIso: Iso.screenToIso
    },
    nav: {
      walkable: walkableAt,
      nearest: nearestWalkable,
      path: function () { return S.path; },
      rebuild: function () {}
    }
  };
  window.tlTownOpen = function () {
    try { if (typeof window.tl69SetTab === 'function') window.tl69SetTab('pet'); } catch (_) {}
    show();
  };

  window.tlFarmOpen = function () { window.tlTownOpen(); };

  function watch() {
    var mo = new MutationObserver(syncTab);
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    syncTab();
    try {
      if (/[?&](town=1|town_preview=1)/.test(location.search)) {
        setTimeout(function () { dismissLanding(); window.tlTownOpen(); }, 900);
      }
    } catch (_) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  function decorateYardHeader() {
    var title = document.querySelector('#tlFarm .tf-title');
    if (!title || title.getAttribute('data-tt-badge') === '1') return;
    var ownerId = null, tier = '';
    try {
      if (window.tlFarm && window.tlFarm.state && window.tlFarm.state.view === 'friend' && window.tlFarm.state.friend && window.tlFarm.state.friend.owner) {
        ownerId = window.tlFarm.state.friend.owner.id;
      }
    } catch (_) {}
    if (ownerId && window.tlMemberTier) tier = window.tlMemberTier(ownerId) || '';
    else if (!S.yardOwner) tier = myTier();
    else if (S.yardOwner) tier = plotTier(S.yardOwner);
    if (tier) title.insertAdjacentHTML('beforeend', badgeHtml(tier));
    title.setAttribute('data-tt-badge', '1');
  }

  var farmSyncTimer = setInterval(function () {
    if (!S.open) return;
    var town = $('tlTown');
    var farm = $('tlFarm');
    var back = $('ttBackStreet');
    if (document.body.classList.contains('tlfarm-house')) { if (town) town.hidden = true; return; }
    if (S.yard && uid() && farm) {
      if (town) { town.hidden = true; town.style.display = 'none'; }
      farm.hidden = false;
      farm.style.zIndex = '90';
      farm.style.display = 'block';
      if (back) back.hidden = false;
      var dressBtn = $('ttYardDress'); if (dressBtn) dressBtn.hidden = !!S.yardOwner;
      decorateYardHeader();
      return;
    }
    if (town && town.hidden && document.body.classList.contains('tl69-tab-pet') && !S.yard) {
      town.hidden = false;
      town.style.display = '';
    }
    if (farm && (!S.yard || !uid())) farm.hidden = true;
  }, 400);
})();
