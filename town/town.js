/* TeamLingua 模拟人生小镇 — walkable multi-district town that replaces the Home tab.
 * Positions and street bubbles stay on Realtime Presence/Broadcast (or local fallback).
 * Never writes coordinates to Postgres.
 */
(function () {
  'use strict';
  if (window.__tlTownLoaded) return;
  window.__tlTownLoaded = true;

  var ZONES = [
    { k: 'bay', zh: '海景湾', en: 'Ocean Bay', street: '海滨主街', img: 'town/img/street-bay.webp', yard: 'town/img/yard-ocean.webp', vip: true },
    { k: 'market', zh: '中心商业街', en: 'Market Street', street: '中心商业街', img: 'town/img/street-market.webp', yard: 'town/img/yard-market.webp', vip: false },
    { k: 'forest', zh: '森林溪谷', en: 'Forest Valley', street: '森林溪谷', img: 'town/img/street-forest.webp', yard: 'town/img/yard-forest.webp', vip: false },
    { k: 'hill', zh: '山顶花园', en: 'Hill Garden', street: '山顶花园', img: 'town/img/yard-hill.webp', yard: 'town/img/yard-hill.webp', vip: true }
  ];
  ZONES[3].img = 'town/img/street-hill.webp';

  var SLOTS = [
    { k: 'cafe', zh: 'Qiqi 咖啡馆', x: 0.20, y: 0.40 },
    { k: 'shop', zh: '小镇商店', x: 0.78, y: 0.42 },
    { k: 'learn', zh: '职业学习中心', x: 0.50, y: 0.28 },
    { k: 'arena', zh: '英语擂台', x: 0.28, y: 0.30 },
    { k: 'park', zh: '宠物公园', x: 0.74, y: 0.62 },
    { k: 'reserve_a', zh: '建设中', x: 0.22, y: 0.78, soon: true },
    { k: 'reserve_b', zh: '建设中', x: 0.78, y: 0.80, soon: true }
  ];

  var GATES = {
    bay: [[0.18, 0.38], [0.82, 0.36], [0.16, 0.52], [0.84, 0.50], [0.18, 0.66], [0.82, 0.64]],
    market: [[0.18, 0.40], [0.82, 0.38], [0.16, 0.54], [0.84, 0.52], [0.20, 0.70], [0.80, 0.68]],
    forest: [[0.22, 0.36], [0.78, 0.34], [0.20, 0.52], [0.80, 0.50], [0.24, 0.68], [0.76, 0.66]],
    hill: [[0.22, 0.40], [0.78, 0.38], [0.20, 0.56], [0.80, 0.54], [0.24, 0.72], [0.76, 0.70]]
  };

  var AI = [
    { id: 'ai-qiqi', name: 'Qiqi', role: 'cafe', zone: 'market', x: 0.28, y: 0.60, outfit: { gender: 'f', hair: 'bun', top: 'blazer', bot: 'grey', shoe: 'loafer' } },
    { id: 'ai-barista', name: 'Mia', role: 'barista', zone: 'market', x: 0.34, y: 0.62, outfit: { gender: 'f', hair: 'bob', top: 'cardigan', bot: 'jeans', shoe: 'white' } },
    { id: 'ai-clerk', name: 'Sam', role: 'clerk', zone: 'market', x: 0.56, y: 0.48, outfit: { gender: 'm', hair: 'crop', top: 'tee', bot: 'khaki', shoe: 'canvas' } },
    { id: 'ai-nurse', name: 'Ana', role: 'nurse', zone: 'bay', x: 0.64, y: 0.74, outfit: { gender: 'f', hair: 'lowpony', top: 'knit_stripe', bot: 'jeans', shoe: 'white' } }
  ];

  var SIM = [
    { id: 'sim-wei', name: 'WeiWei', zone: 'bay', x: 0.60, y: 0.72, outfit: { gender: 'm', hair: 'spiky', top: 'denim', bot: 'jeans', shoe: 'black' }, line: '一起逛街吗？' },
    { id: 'sim-leo', name: 'Leo', zone: 'bay', x: 0.36, y: 0.76, vip: true, outfit: { gender: 'm', hair: 'curtain', top: 'hoodie_mint', bot: 'jeans', shoe: 'white' }, line: 'Hey! Want coffee?' },
    { id: 'sim-mei', name: 'Mei', zone: 'forest', x: 0.46, y: 0.64, outfit: { gender: 'f', hair: 'pony', top: 'hoodie_pink', bot: 'dskirt', shoe: 'pink' }, line: 'Nice garden!' }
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

  var ZONE_H = 920;
  var BLEND = 200;
  var OPEN_DISTRICT_NOS = [1];
  var JUNCTIONS = [
    { at: 1, img: 'town/img/landmark-arch.webp', sign: '海景湾 ⇄ 中心商业街' },
    { at: 2, img: 'town/img/landmark-bridge.webp', sign: '中心商业街 ⇄ 森林溪谷', under: true },
    { at: 3, img: 'town/img/landmark-pergola.webp', sign: '森林溪谷 ⇄ 山顶花园' }
  ];
  var S = {
    open: false, yard: false, cafe: false, district: 1, districts: [1], transitioning: false,
    x: 0.50, y: 0.78, tx: 0.50, ty: 0.78, zone: 'bay', facing: 1,
    people: {}, near: null, nearKey: '', sheet: null, keys: {}, joy: false, joyOn: false, drag: null,
    backend: true, cafeLeft: 60, cafeTick: null, guestBook: [],
    myPlot: null, plots: [], coins: 74, vip: false, previewVip: false,
    vouchers: 0, aiLeft: 2, walkTarget: null, path: null, ch: null, bc: null, raf: 0,
    lastBroadcast: 0, camY: 0, stage: { x: 0, y: 0, w: 390, h: 844 },
    dialog: null, polishLeft: true, moving: false
  };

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
  function zoneIndex(k) { for (var i = 0; i < ZONES.length; i++) if (ZONES[i].k === k) return i; return 0; }
  function zoneOfPlot(n) { return n <= 6 ? 'bay' : n <= 12 ? 'market' : n <= 18 ? 'forest' : 'hill'; }
  function vipPrime(n) { return n <= 6 || n >= 19; }
  function worldY(zone, y) { return zoneIndex(zone) * ZONE_H + y * ZONE_H; }
  function fromWorld(wy) {
    var i = Math.max(0, Math.min(ZONES.length - 1, Math.floor(wy / ZONE_H)));
    return { zone: ZONES[i].k, y: (wy - i * ZONE_H) / ZONE_H };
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

  function loadState() {
    S.coins = coinsNow();
    S.myPlot = lsGet('tl_town_myplot', null);
    S.vouchers = lsGet('tl_town_vouchers', 0);
    S.previewVip = previewMode() && lsGet('tl_town_preview_vip', false);
    S.districts = lsGet('tl_town_districts', [1]);
    if (visibleDistricts().indexOf(S.district) < 0) S.district = visibleDistricts()[0] || 1;
    if (S.myPlot && !districtIsOpen(S.myPlot.district)) S.myPlot.district = S.district;
    S.plots = localPlots(S.district);
    var used = lsGet('tl_town_ai_' + aucklandDay(), 0);
    S.aiLeft = isVip() ? 99 : Math.max(0, 2 - used);
    if (!uid()) return;
    if (!S.backend) return;
    rpc('town_bootstrap').then(function (d) {
      if (!d || !d.ok) return;
      if (d.districts && d.districts.length) {
        S.openMeta = d.districts;
        S.districts = d.districts.map(function (x) { return x.district_no; });
        if (visibleDistricts().indexOf(S.district) < 0) S.district = visibleDistricts()[0] || 1;
      }
      if (d.my_plot) S.myPlot = { district: districtNoOf(d.my_plot.district_id, d.districts), plot_no: d.my_plot.plot_no, zone: d.my_plot.zone };
      return rpc('town_list_plots', { p_district_no: S.district });
    }).then(function (rows) {
      if (Array.isArray(rows) && rows.length) S.plots = rows;
      paintHud(); paintGates();
    }).catch(function () { S.backend = false; });
    rpc('my_membership_status').then(function (d) {
      if (d && d.is_member) S.vip = true;
      paintHud();
    }).catch(function () {});
    rpc('town_vip_grace').catch(function () {});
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

  function build() {
    if ($('tlTown')) return;
    var root = document.createElement('div');
    root.id = 'tlTown';
    root.hidden = true;
    root.innerHTML =
      '<div class="tt-stage" id="ttStage">' +
        '<div class="tt-world" id="ttWorld"></div>' +
        '<div class="tt-sky" aria-hidden="true"></div>' +
        '<div class="tt-sunlight" aria-hidden="true"></div>' +
        '<div class="tt-cross" id="ttCross" aria-hidden="true"></div>' +
        '<div class="tt-top">' +
          '<div class="tt-pill tt-glass" id="ttDistrictPill"><button type="button" id="ttDistrictBtn">第1区 · 海滨主街</button></div>' +
          '<button type="button" class="tt-ico tt-glass" id="ttMapBtn" aria-label="mini-map">🗺️</button>' +
          '<div class="tt-vip tt-glass" id="ttVipBadge" hidden>★ VIP</div>' +
          '<div class="tt-coin tt-glass" id="ttCoins">🪙 74</div>' +
        '</div>' +
        '<div class="tt-near tt-glass" id="ttNear" hidden></div>' +
        '<div class="tt-dock tt-glass" id="ttDock">' +
          '<button type="button" data-tt="street"><span>🗺️</span>街区</button>' +
          '<button type="button" data-tt="home"><span>🏠</span>我家</button>' +
          '<button type="button" data-tt="friends"><span>👥</span>好友</button>' +
          '<button type="button" data-tt="learn"><span>📚</span>学习</button>' +
        '</div>' +
        '<div class="tt-joy tt-glass" id="ttJoy" hidden></div>' +
        '<div class="tt-mask" id="ttMask" hidden></div>' +
        '<div class="tt-sheet tt-glass" id="ttSheet" hidden></div>' +
        '<div class="tt-cafe" id="ttCafe" hidden><img class="bg" src="town/img/cafe-interior.webp" alt=""><div class="cast" id="ttCafeCast"></div><div class="tt-dialog tt-glass" id="ttCafeDlg"></div></div>' +
        '<div class="tt-yard" id="ttYard" hidden></div>' +
        '<div class="tt-toast tt-glass" id="ttToast"></div>' +
      '</div>';
    document.body.appendChild(root);
    var back = document.createElement('button');
    back.type = 'button'; back.id = 'ttBackStreet'; back.className = 'tt-backyard'; back.hidden = true;
    back.textContent = '↩ 回小镇';
    ($('ttStage') || root).appendChild(back);

    root.addEventListener('pointerdown', onPointer);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerup', onPointerUp);
    root.addEventListener('pointercancel', onPointerUp);
    root.addEventListener('click', onClick);
    back.addEventListener('click', function () { leaveYard(); });
    window.addEventListener('resize', layout);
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
    var prevW = S.stage.w;
    S.stage = { x: x, y: y, w: w, h: h };
    if (!NAV || prevW !== w) { NAV = null; buildNav(); }
    paintWorld();
  }

  function paintWorld() {
    var world = $('ttWorld'); if (!world) return;
    var html = '';
    ZONES.forEach(function (z, i) {
      var top = i === 0 ? 0 : (i * ZONE_H - BLEND);
      var h = i === 0 ? ZONE_H : (ZONE_H + BLEND);
      html += '<div class="tt-zone' + (i ? ' blend' : '') + '" data-zone="' + z.k + '" style="top:' + top + 'px;height:' + h + 'px"><img class="bg" src="' + z.img + '" alt=""></div>';
    });
    JUNCTIONS.forEach(function (j) {
      var y = j.at * ZONE_H;
      html += '<div class="tt-join-veil" style="top:' + (y - 110) + 'px"></div>';
      html += '<div class="tt-road-join" style="top:' + (y - 120) + 'px"></div>';
      var jz = (j.under ? 6 : 8) + Math.round(y / 10);
      html += '<div class="tt-landmark' + (j.under ? ' under' : '') + '" style="top:' + y + 'px;z-index:' + jz + '"><img src="' + j.img + '" alt=""><div class="tt-sign">' + j.sign + '</div></div>';
    });
    world.innerHTML = html;
    world.style.width = S.stage.w + 'px';
    world.style.height = (ZONE_H * ZONES.length) + 'px';
    paintNavDebug();
    paintGates();
    paintPeople();
    followCam(true);
  }

  function paintGates() {
    var world = $('ttWorld'); if (!world) return;
    world.querySelectorAll('.tt-gate,.tt-slot').forEach(function (n) { n.remove(); });
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    ZONES.forEach(function (z, zi) {
      var gates = GATES[z.k] || [];
      var zonePlots = plots.filter(function (p) { return p.zone === z.k; });
      gates.forEach(function (g, i) {
        var p = zonePlots[i] || { plot_no: zi * 6 + i + 1, vip_prime: z.vip };
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tt-gate' + (p.vip_prime ? ' vip' : '');
        btn.style.left = (g[0] * 100) + '%';
        btn.style.top = (zi * ZONE_H + g[1] * ZONE_H) + 'px';
        var mine = S.myPlot && S.myPlot.plot_no === p.plot_no && S.myPlot.district === S.district;
        if (!p.owner_id && !mine) { btn.style.opacity = '0.72'; }
        var label = mine ? t('我家', 'Mine') : (p.owner_name || (p.owner_id ? t('邻居', 'Neighbor') : t('空宅', 'Empty')));
        btn.innerHTML = esc(label) + '<small>' + (p.vip_prime ? 'VIP · ' : '') + p.plot_no + '</small>';
        btn.setAttribute('data-tt', 'gate');
        btn.setAttribute('data-plot', String(p.plot_no));
        world.appendChild(btn);
      });
    });
    SLOTS.forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tt-slot' + (s.soon ? ' soon' : '');
      btn.style.left = (s.x * 100) + '%';
      btn.style.top = (zoneIndex('market') * ZONE_H + s.y * ZONE_H) + 'px';
      btn.textContent = s.soon ? '建设中 · 敬请期待' : s.zh;
      btn.setAttribute('data-tt', 'slot');
      btn.setAttribute('data-k', s.k);
      world.appendChild(btn);
    });
  }

  function personEl(p) {
    var el = document.createElement('div');
    el.className = 'tt-person' + (p.me ? ' me' : '') + (p.vip ? ' vip' : '');
    el.setAttribute('data-id', p.id);
    el.innerHTML = '<div class="nm">' + esc(p.name) + '</div><div class="shadow" aria-hidden="true"></div><div class="fig">' + fig(p.outfit) + '</div>';
    return el;
  }
  function placePerson(p) {
    var world = $('ttWorld'); if (!world) return;
    var el = world.querySelector('.tt-person[data-id="' + p.id + '"]');
    if (!el) { el = personEl(p); world.appendChild(el); p.el = el; }
    var x = p.x * S.stage.w;
    var y = worldY(p.zone, p.y);
    var depth = 0.80 + 0.26 * Math.max(0, Math.min(1, p.y));
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.zIndex = String(7 + Math.round(y / 10));
    el.style.transform = 'translate(-50%,-100%) scale(' + depth.toFixed(3) + ') scaleX(' + (p.facing < 0 ? -1 : 1) + ')';
    var nm = el.querySelector('.nm'); if (nm) nm.style.transform = 'translateX(-50%) scaleX(' + (p.facing < 0 ? -1 : 1) + ')';
  }
  function paintPeople() {
    var me = { id: 'me', name: meName(), zone: S.zone, x: S.x, y: S.y, facing: S.facing, outfit: myOutfit(), me: true, vip: isVip() };
    placePerson(me);
    Object.keys(S.people).forEach(function (id) { placePerson(S.people[id]); });
  }

  function followCam(hard) {
    var world = $('ttWorld'); if (!world) return;
    var worldH = ZONE_H * ZONES.length;
    var py = worldY(S.zone, S.y);
    var maxCam = Math.max(0, worldH - S.stage.h);
    var target = Math.max(0, Math.min(maxCam, py - S.stage.h * 0.62));
    S.camY = hard ? target : S.camY + (target - S.camY) * 0.12;
    if (S.camY < 0) S.camY = 0;
    if (S.camY > maxCam) S.camY = maxCam;
    world.style.transform = 'translateY(' + (-S.camY) + 'px)';
    paintHud();
  }

  function paintHud() {
    var z = ZONES[zoneIndex(S.zone)];
    if (!districtIsOpen(S.district)) S.district = visibleDistricts()[0] || 1;
    var pill = $('ttDistrictBtn');
    if (pill) pill.textContent = '第' + S.district + '区 · ' + (S.zone === 'bay' ? '海滨主街' : z.street);
    var vip = $('ttVipBadge'); if (vip) vip.hidden = !isVip();
    var c = $('ttCoins'); if (c) c.textContent = '🪙 ' + coinsNow();
    var joy = $('ttJoy'); if (joy) joy.hidden = !S.joyOn;
  }

  function spawnRipple(wx, wy) {
    var world = $('ttWorld'); if (!world) return;
    var r = document.createElement('div');
    r.className = 'tt-ripple';
    r.style.left = wx + 'px';
    r.style.top = wy + 'px';
    world.appendChild(r);
    setTimeout(function () { r.remove(); }, 900);
  }

  function clampWorldY(wy) {
    var min = 0.05 * ZONE_H;
    var max = ZONES.length * ZONE_H - 0.05 * ZONE_H;
    return Math.max(min, Math.min(max, wy));
  }

  var NAV_C = 56;
  var NAV_R = 64;
  var NAV = null;
  var SPAN_CACHE = {};
  /* Road polygons and obstacle disks are traced in 720×1280 street-art UV space.
   * Runtime walk tests convert stage coordinates through object-fit:cover so the
   * navmesh stays glued to the visible cobblestones at every viewport. */
  var ROAD = {
    bay: [[
      [0.418, 0.398], [0.582, 0.398], [0.612, 0.430], [0.648, 0.470],
      [0.688, 0.515], [0.724, 0.560], [0.748, 0.620], [0.742, 0.700],
      [0.748, 0.780], [0.768, 0.860], [0.792, 0.940], [0.812, 1.000],
      [0.168, 1.000], [0.188, 0.940], [0.208, 0.860], [0.228, 0.780],
      [0.248, 0.700], [0.268, 0.620], [0.292, 0.560], [0.328, 0.515],
      [0.362, 0.470], [0.392, 0.430]
    ]],
    market: [
      [[0.300, 0.332], [0.700, 0.332], [0.688, 0.368], [0.640, 0.400],
        [0.590, 0.430], [0.582, 0.470], [0.590, 0.510], [0.612, 0.545],
        [0.628, 0.590], [0.642, 0.640], [0.658, 0.700], [0.700, 0.760],
        [0.748, 0.820], [0.792, 0.880], [0.828, 0.940], [0.852, 1.000],
        [0.070, 1.000], [0.078, 0.940], [0.092, 0.880], [0.108, 0.820],
        [0.128, 0.760], [0.175, 0.700], [0.162, 0.650], [0.145, 0.610],
        [0.155, 0.575], [0.195, 0.540], [0.250, 0.522], [0.310, 0.505],
        [0.392, 0.500], [0.408, 0.460], [0.412, 0.420], [0.360, 0.390],
        [0.318, 0.360]]
    ],
    forest: [
      [[0.455, 0.300], [0.575, 0.300], [0.610, 0.340], [0.655, 0.385],
        [0.700, 0.430], [0.735, 0.470], [0.700, 0.505], [0.640, 0.530],
        [0.560, 0.545], [0.500, 0.575], [0.470, 0.620], [0.455, 0.670],
        [0.470, 0.730], [0.500, 0.790], [0.545, 0.860], [0.590, 0.930],
        [0.625, 1.000],
        [0.250, 1.000], [0.255, 0.930], [0.270, 0.860], [0.285, 0.790],
        [0.275, 0.730], [0.230, 0.670], [0.195, 0.620], [0.175, 0.575],
        [0.195, 0.535], [0.250, 0.510], [0.310, 0.490], [0.280, 0.455],
        [0.340, 0.420], [0.400, 0.385], [0.440, 0.345]],
      [[0.250, 0.455], [0.620, 0.445], [0.640, 0.545], [0.265, 0.560]],
      [[0.620, 0.430], [0.780, 0.445], [0.790, 0.530], [0.640, 0.520]]
    ],
    hill: [[
      [0.115, 0.328], [0.400, 0.318], [0.430, 0.350], [0.415, 0.385],
      [0.455, 0.420], [0.500, 0.460], [0.545, 0.505], [0.585, 0.550],
      [0.625, 0.600], [0.665, 0.655], [0.700, 0.720], [0.725, 0.790],
      [0.740, 0.860], [0.735, 0.930], [0.720, 1.000],
      [0.275, 1.000], [0.295, 0.930], [0.315, 0.860], [0.340, 0.790],
      [0.370, 0.720], [0.400, 0.655], [0.385, 0.600], [0.355, 0.550],
      [0.330, 0.505], [0.300, 0.460], [0.270, 0.420], [0.200, 0.385],
      [0.130, 0.360], [0.108, 0.342]
    ]]
  };
  var OBSTACLES = {
    bay: [
      { x: 0.512, y: 0.578, r: 0.086 },
      { x: 0.512, y: 0.518, r: 0.032 },
      { x: 0.255, y: 0.640, r: 0.026 },
      { x: 0.755, y: 0.640, r: 0.026 },
      { x: 0.215, y: 0.790, r: 0.030 },
      { x: 0.775, y: 0.790, r: 0.030 },
      { x: 0.230, y: 0.970, r: 0.034 },
      { x: 0.760, y: 0.970, r: 0.034 }
    ],
    market: [
      { x: 0.155, y: 0.775, r: 0.058 },
      { x: 0.175, y: 0.575, r: 0.030 },
      { x: 0.455, y: 0.355, r: 0.022 },
      { x: 0.545, y: 0.355, r: 0.022 },
      { x: 0.090, y: 0.965, r: 0.040 },
      { x: 0.860, y: 0.955, r: 0.042 },
      { x: 0.300, y: 0.345, r: 0.024 },
      { x: 0.690, y: 0.345, r: 0.024 },
      { x: 0.785, y: 0.625, r: 0.046 }
    ],
    forest: [
      { x: 0.285, y: 0.500, r: 0.022 },
      { x: 0.300, y: 0.545, r: 0.022 },
      { x: 0.575, y: 0.490, r: 0.022 },
      { x: 0.590, y: 0.540, r: 0.022 },
      { x: 0.230, y: 0.700, r: 0.024 },
      { x: 0.620, y: 0.760, r: 0.024 },
      { x: 0.270, y: 0.970, r: 0.024 },
      { x: 0.610, y: 0.970, r: 0.024 }
    ],
    hill: [
      { x: 0.155, y: 0.355, r: 0.026 },
      { x: 0.230, y: 0.338, r: 0.024 },
      { x: 0.310, y: 0.338, r: 0.024 },
      { x: 0.385, y: 0.355, r: 0.026 },
      { x: 0.300, y: 0.970, r: 0.024 },
      { x: 0.700, y: 0.970, r: 0.024 }
    ]
  };

  function pip(x, y, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi)) inside = !inside;
    }
    return inside;
  }
  function zoneMetrics(zone) {
    var i = zoneIndex(zone);
    var zoneH = i === 0 ? ZONE_H : (ZONE_H + BLEND);
    var logicalTop = i === 0 ? 0 : BLEND;
    var stageW = Math.max(1, S.stage.w);
    var scale = Math.max(stageW / 720, zoneH / 1280);
    var dispW = 720 * scale;
    var dispH = 1280 * scale;
    return {
      zoneH: zoneH, logicalTop: logicalTop, stageW: stageW,
      dispW: dispW, dispH: dispH,
      cropX: (dispW - stageW) / 2,
      cropY: (dispH - zoneH) / 2
    };
  }
  function stageToImage(zone, x, y) {
    var m = zoneMetrics(zone);
    return {
      x: (x * m.stageW + m.cropX) / m.dispW,
      y: (m.logicalTop + y * ZONE_H + m.cropY) / m.dispH
    };
  }
  function imageOnRoad(zone, ix, iy) {
    if (ix < 0 || ix > 1 || iy < 0 || iy > 1) return false;
    var yy = Math.max(0.002, Math.min(0.998, iy));
    var polys = ROAD[zone] || [];
    for (var i = 0; i < polys.length; i++) if (pip(ix, yy, polys[i])) return true;
    return false;
  }
  function roadStageSpan(zone, y) {
    var key = zone + ':' + Math.round(S.stage.w) + ':' + y.toFixed(3);
    if (Object.prototype.hasOwnProperty.call(SPAN_CACHE, key)) return SPAN_CACHE[key];
    var lo = 1, hi = 0, found = false;
    for (var i = 0; i <= 48; i++) {
      var x = i / 48;
      var img = stageToImage(zone, x, y);
      if (!imageOnRoad(zone, img.x, img.y)) continue;
      found = true;
      if (x < lo) lo = x;
      if (x > hi) hi = x;
    }
    var span = found ? { lo: Math.max(0.04, lo - 0.01), hi: Math.min(0.96, hi + 0.01) } : null;
    SPAN_CACHE[key] = span;
    return span;
  }
  function inRoad(zone, x, y) {
    var img = stageToImage(zone, x, y);
    if (imageOnRoad(zone, img.x, img.y)) return true;
    /* Blended zones start 200px above the logical slice, so the cobble at the
     * seam can sit above the painted road. Keep a corridor through that join. */
    var zi = zoneIndex(zone);
    if (zi > 0 && y < 0.30) {
      for (var t = 0; t <= 30; t++) {
        var yy = t / 100;
        var span = roadStageSpan(zone, yy);
        if (!span) continue;
        if (y <= yy + 0.012 && x >= span.lo && x <= span.hi) return true;
        break;
      }
    }
    if (y > 0.93) {
      var spanB = roadStageSpan(zone, 0.90);
      if (spanB && x >= spanB.lo && x <= spanB.hi) return true;
    }
    if (zi < ZONES.length - 1 && y > 0.88) {
      var next = ZONES[zi + 1].k;
      var spanN = roadStageSpan(next, 0.12) || roadStageSpan(zone, 0.86);
      if (spanN && x >= spanN.lo && x <= spanN.hi) return true;
    }
    return false;
  }
  function inObstacle(zone, x, y) {
    var img = stageToImage(zone, x, y);
    var list = OBSTACLES[zone] || [];
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      var dx = (img.x - o.x) * 720;
      var dy = (img.y - o.y) * 1280;
      var rr = o.r * 720 + 8;
      if (dx * dx + dy * dy <= rr * rr) return true;
    }
    return false;
  }
  function cellIndex(c, r) { return r * NAV_C + c; }
  function buildNav() {
    var rows = NAV_R * ZONES.length;
    var grid = new Uint8Array(NAV_C * rows);
    ZONES.forEach(function (z, zi) {
      for (var r = 0; r < NAV_R; r++) {
        for (var c = 0; c < NAV_C; c++) {
          var x = (c + 0.5) / NAV_C;
          var y = (r + 0.5) / NAV_R;
          if (inRoad(z.k, x, y) && !inObstacle(z.k, x, y)) grid[cellIndex(c, zi * NAV_R + r)] = 1;
        }
      }
    });
    NAV = { grid: grid, rows: rows };
    SPAN_CACHE = {};
    return NAV;
  }
  function ensureNav() { return NAV || buildNav(); }
  function cellOfWorld(wx, wy) {
    ensureNav();
    var c = Math.max(0, Math.min(NAV_C - 1, Math.floor((wx / Math.max(1, S.stage.w)) * NAV_C)));
    var r = Math.max(0, Math.min(NAV.rows - 1, Math.floor(wy / ZONE_H * NAV_R)));
    return { c: c, r: r };
  }
  function walkableCell(c, r) {
    ensureNav();
    if (c < 0 || r < 0 || c >= NAV_C || r >= NAV.rows) return false;
    return !!NAV.grid[cellIndex(c, r)];
  }
  function walkablePoint(zone, x, y) {
    return inRoad(zone, x, y) && !inObstacle(zone, x, y);
  }
  function walkableAt(zone, x, y) {
    return walkablePoint(zone, x, y);
  }
  function walkableSegment(x0, y0, x1, y1) {
    var dist = Math.hypot(x1 - x0, y1 - y0);
    var steps = Math.max(2, Math.ceil(dist / 4));
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var z = fromWorld(y0 + (y1 - y0) * t);
      var x = (x0 + (x1 - x0) * t) / Math.max(1, S.stage.w);
      if (!walkableAt(z.zone, x, z.y)) return false;
    }
    return true;
  }
  function cellCenter(c, r) {
    var wy = (r + 0.5) / NAV_R * ZONE_H;
    var z = fromWorld(wy);
    return { zone: z.zone, x: (c + 0.5) / NAV_C, y: z.y, wx: (c + 0.5) / NAV_C * S.stage.w, wy: wy };
  }
  function nearestWalkableCell(c, r) {
    ensureNav();
    if (walkableCell(c, r)) return { c: c, r: r };
    var best = null, bestD = 1e9;
    var maxRad = Math.max(NAV_C, NAV_R);
    for (var rad = 1; rad <= maxRad && !best; rad++) {
      for (var dr = -rad; dr <= rad; dr++) {
        for (var dc = -rad; dc <= rad; dc++) {
          if (Math.max(Math.abs(dc), Math.abs(dr)) !== rad) continue;
          var nc = c + dc, nr = r + dr;
          if (!walkableCell(nc, nr)) continue;
          var d = dc * dc + dr * dr;
          if (d < bestD) { bestD = d; best = { c: nc, r: nr }; }
        }
      }
    }
    return best;
  }
  function nearestWalkable(zone, x, y) {
    ensureNav();
    x = Math.max(0.04, Math.min(0.96, x));
    var wy = clampWorldY(worldY(zone, y));
    var start = cellOfWorld(x * S.stage.w, wy);
    var here0 = fromWorld(wy);
    if (walkableAt(here0.zone, x, here0.y)) {
      return { zone: here0.zone, x: x, y: here0.y };
    }
    var best = nearestWalkableCell(start.c, start.r);
    if (!best) return { zone: 'bay', x: 0.50, y: 0.78 };
    return cellCenter(best.c, best.r);
  }
  function los(a, b) {
    return walkableSegment(a.wx, a.wy, b.wx, b.wy);
  }
  function astar(sc, sr, gc, gr) {
    ensureNav();
    var key = function (c, r) { return r * NAV_C + c; };
    var open = [{ c: sc, r: sr, g: 0, f: 0 }];
    var came = {};
    var gScore = {};
    gScore[key(sc, sr)] = 0;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    var guard = 0;
    while (open.length && guard++ < 24000) {
      var bi = 0;
      for (var i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
      var cur = open.splice(bi, 1)[0];
      if (cur.c === gc && cur.r === gr) {
        var path = [{ c: gc, r: gr }];
        var k = key(gc, gr);
        while (came[k]) {
          path.push(came[k]);
          k = key(came[k].c, came[k].r);
        }
        return path.reverse();
      }
      for (var d = 0; d < dirs.length; d++) {
        var nc = cur.c + dirs[d][0], nr = cur.r + dirs[d][1];
        if (!walkableCell(nc, nr)) continue;
        if (dirs[d][0] && dirs[d][1] && (!walkableCell(cur.c + dirs[d][0], cur.r) || !walkableCell(cur.c, cur.r + dirs[d][1]))) continue;
        var step = (dirs[d][0] && dirs[d][1]) ? 1.414 : 1;
        var nk = key(nc, nr);
        var ng = cur.g + step;
        if (gScore[nk] != null && ng >= gScore[nk]) continue;
        gScore[nk] = ng;
        came[nk] = { c: cur.c, r: cur.r };
        open.push({ c: nc, r: nr, g: ng, f: ng + Math.hypot(gc - nc, gr - nr) });
      }
    }
    return null;
  }
  function smoothPath(cells) {
    if (!cells || !cells.length) return [];
    var pts = cells.map(function (p) { return cellCenter(p.c, p.r); });
    var out = [pts[0]];
    var i = 0;
    while (i < pts.length - 1) {
      var j = pts.length - 1;
      while (j > i + 1 && !los(pts[i], pts[j])) j--;
      out.push(pts[j]);
      i = j;
    }
    return out;
  }
  function planPath(zone, x, y) {
    var dest = nearestWalkable(zone, x, y);
    var start = nearestWalkable(S.zone, S.x, S.y);
    S.zone = start.zone; S.x = start.x; S.y = start.y;
    var a0 = cellOfWorld(start.x * S.stage.w, worldY(start.zone, start.y));
    var b0 = cellOfWorld(dest.x * S.stage.w, worldY(dest.zone, dest.y));
    var a = nearestWalkableCell(a0.c, a0.r) || a0;
    var b = nearestWalkableCell(b0.c, b0.r) || b0;
    var cells = astar(a.c, a.r, b.c, b.r);
    if (!cells) return { dest: start, path: [] };
    var pts = smoothPath(cells);
    if (!pts.length) pts = [dest];
    pts[pts.length - 1] = dest;
    if (pts.length > 1) pts.shift();
    return { dest: dest, path: pts };
  }
  function tryStep(nx, ny) {
    var z = fromWorld(clampWorldY(ny));
    nx = Math.max(0.04, Math.min(0.96, nx));
    if (!walkableAt(z.zone, nx, z.y)) return false;
    if (!walkableSegment(S.x * S.stage.w, worldY(S.zone, S.y), nx * S.stage.w, worldY(z.zone, z.y))) return false;
    S.x = nx; S.zone = z.zone; S.y = z.y;
    return true;
  }
  function tryStepSlide(nx, ny) {
    if (tryStep(nx, ny)) return true;
    var cw = worldY(S.zone, S.y);
    if (tryStep(nx, cw) || tryStep(S.x, ny)) return true;
    var slides = [-0.018, 0.018, -0.036, 0.036, -0.054, 0.054, -0.078, 0.078, -0.11, 0.11];
    for (var i = 0; i < slides.length; i++) {
      if (tryStep(S.x + slides[i], ny) || tryStep(nx + slides[i], cw)) return true;
    }
    return false;
  }
  function movedFrom(x, zone, y) {
    return S.zone !== zone || Math.abs(S.x - x) > 0.0008 || Math.abs(S.y - y) > 0.0008;
  }
  function stepToward(tx, twy, distPx) {
    var ox = S.x, oz = S.zone, oy = S.y;
    var cw = worldY(S.zone, S.y);
    var ddx = tx - S.x, ddy = twy - cw;
    var len = Math.sqrt(ddx * ddx * S.stage.w * S.stage.w + ddy * ddy);
    if (len < 1.2) return false;
    var nx = S.x + (ddx * S.stage.w / len) * (distPx / S.stage.w);
    var ny = cw + (ddy / len) * distPx;
    return tryStepSlide(nx, ny) && movedFrom(ox, oz, oy);
  }
  function avoidOrStep(nx, wy) {
    var ox = S.x, oz = S.zone, oy = S.y;
    if (tryStepSlide(nx, wy) && movedFrom(ox, oz, oy)) return true;
    var z = fromWorld(clampWorldY(wy));
    var dest = nearestWalkable(z.zone, nx, z.y);
    if (stepToward(dest.x, worldY(dest.zone, dest.y), 8)) return true;
    var side = wy >= worldY(S.zone, S.y) ? 0.05 : -0.05;
    var left = nearestWalkable(S.zone, Math.max(0.06, S.x - 0.12), Math.max(0.06, Math.min(0.94, S.y + side)));
    var right = nearestWalkable(S.zone, Math.min(0.94, S.x + 0.12), Math.max(0.06, Math.min(0.94, S.y + side)));
    var leftD = Math.hypot((left.x - S.x) * S.stage.w, worldY(left.zone, left.y) - worldY(S.zone, S.y));
    var rightD = Math.hypot((right.x - S.x) * S.stage.w, worldY(right.zone, right.y) - worldY(S.zone, S.y));
    var pick = leftD <= rightD ? left : right;
    if (stepToward(pick.x, worldY(pick.zone, pick.y), 8)) return true;
    pick = pick === left ? right : left;
    return stepToward(pick.x, worldY(pick.zone, pick.y), 8);
  }
  function separateFromPeople(nx, wy) {
    var pushX = 0, pushY = 0;
    Object.keys(S.people).forEach(function (id) {
      var p = S.people[id];
      var px = p.x * S.stage.w, py = worldY(p.zone, p.y);
      var dx = nx * S.stage.w - px, dy = wy - py;
      var d = Math.hypot(dx, dy);
      if (d > 0.1 && d < 28) {
        pushX += dx / d;
        pushY += dy / d;
      }
    });
    if (!pushX && !pushY) return { x: nx, wy: wy };
    return { x: nx + pushX * 0.012, wy: wy + pushY * 4 };
  }
  function paintNavDebug() {
    if (!/[?&]town_nav=1/.test(location.search)) return;
    var world = $('ttWorld'); if (!world) return;
    ensureNav();
    var cv = document.createElement('canvas');
    cv.className = 'tt-navdbg';
    cv.width = S.stage.w;
    cv.height = ZONE_H * ZONES.length;
    var ctx = cv.getContext('2d');
    var cw = S.stage.w / NAV_C, ch = ZONE_H / NAV_R;
    for (var r = 0; r < NAV.rows; r++) {
      for (var c = 0; c < NAV_C; c++) {
        if (!walkableCell(c, r)) continue;
        ctx.fillStyle = 'rgba(40, 220, 90, 0.55)';
        ctx.fillRect(c * cw, r * ch, cw, ch);
      }
    }
    world.appendChild(cv);
  }
  function snapSelfToRoad() {
    var p = nearestWalkable(S.zone, S.x, S.y);
    S.zone = p.zone; S.x = p.x; S.y = p.y;
  }

  function walkTo(zone, x, y, silent) {
    var planned = planPath(zone, x, y);
    S.tx = planned.dest.x; S.ty = planned.dest.y;
    S.walkTarget = planned.dest;
    S.path = planned.path;
    S.moving = !!(planned.path && planned.path.length);
    if (!S.moving) arrive();
    if (!silent) {
      spawnRipple(planned.dest.x * S.stage.w, worldY(planned.dest.zone, planned.dest.y));
      broadcastMove(planned.dest.zone, planned.dest.x, planned.dest.y);
    }
  }

  function tick() {
    if (!S.open) return;
    if (S.transitioning) { S.raf = requestAnimationFrame(tick); return; }
    var speed = 0.012;
    var dx = 0, dy = 0;
    if (S.keys.a || S.keys.arrowleft) dx -= 1;
    if (S.keys.d || S.keys.arrowright) dx += 1;
    if (S.keys.w || S.keys.arrowup) dy -= 1;
    if (S.keys.s || S.keys.arrowdown) dy += 1;
    if (dx || dy) {
      var wy = worldY(S.zone, S.y) + dy * 8;
      var nx = S.x + dx * speed;
      if (!avoidOrStep(nx, wy)) {
        if (!tryStep(nx, worldY(S.zone, S.y))) tryStep(S.x, wy);
      }
      S.facing = dx < 0 ? -1 : dx > 0 ? 1 : S.facing;
      S.moving = true; S.walkTarget = null; S.path = null; S.drag = null;
      throttleBroadcast();
    } else if (S.drag && S.drag.active) {
      var dest = nearestWalkable(S.drag.zone, S.drag.x, S.drag.y);
      var dtw = worldY(dest.zone, dest.y);
      var dcw = worldY(S.zone, S.y);
      var ddx0 = dest.x - S.x, ddy0 = dtw - dcw;
      var ddist = Math.sqrt(ddx0 * ddx0 * S.stage.w * S.stage.w + ddy0 * ddy0);
      if (ddist > 6) {
        var dlen = ddist || 1;
        var dnx = S.x + (ddx0 * S.stage.w / dlen) * 0.018;
        var dny = dcw + (ddy0 / dlen) * 8;
        var dsep = separateFromPeople(dnx, dny);
        if (!avoidOrStep(dnx, dny) && !avoidOrStep(dsep.x, dsep.wy)) {
          if (!tryStep(dnx, dcw)) tryStep(S.x, dny);
        }
        S.facing = ddx0 < 0 ? -1 : ddx0 > 0 ? 1 : S.facing;
        S.moving = true; S.walkTarget = null; S.path = null;
        throttleBroadcast();
      } else S.moving = false;
    } else if (S.path && S.path.length) {
      var wp = S.path[0];
      var tw = worldY(wp.zone, wp.y);
      var cw = worldY(S.zone, S.y);
      var ddx = wp.x - S.x;
      var ddy = tw - cw;
      var dist = Math.sqrt(ddx * ddx * S.stage.w * S.stage.w + ddy * ddy);
      var dt = Math.min(0.05, ((tick._t ? (performance.now() - tick._t) : 16) / 1000));
      tick._t = performance.now();
      if (dist < 10) {
        S.x = wp.x; S.zone = wp.zone; S.y = wp.y;
        S.path.shift();
        S._stall = 0;
        if (!S.path.length) {
          S.walkTarget = null; S.moving = false;
          arrive();
        }
      } else {
        S.facing = ddx < 0 ? -1 : 1;
        var px = 220 * dt;
        var nx2 = ddx * S.stage.w, ny2 = ddy;
        var len = Math.sqrt(nx2 * nx2 + ny2 * ny2) || 1;
        var nextX = S.x + (nx2 / len) * (px / S.stage.w);
        var nextWY = cw + (ny2 / len) * px;
        var sep = separateFromPeople(nextX, nextWY);
        var beforeX = S.x, beforeZ = S.zone, beforeY = S.y;
        var stepped = avoidOrStep(nextX, nextWY) || avoidOrStep(sep.x, sep.wy);
        if (!walkableAt(S.zone, S.x, S.y)) snapSelfToRoad();
        if (!stepped) {
          var side = nextX + (ddx < 0 ? 0.03 : -0.03);
          stepped = tryStepSlide(side, nextWY) || tryStepSlide(S.x + (ddx < 0 ? -0.03 : 0.03), cw);
        }
        if (stepped && movedFrom(beforeX, beforeZ, beforeY)) S._stall = 0;
        else {
          S._stall = (S._stall || 0) + 1;
          if (dist < 36 && walkableAt(wp.zone, wp.x, wp.y) && walkableSegment(S.x * S.stage.w, cw, wp.x * S.stage.w, tw)) {
            S.x = wp.x; S.zone = wp.zone; S.y = wp.y;
            S.path.shift();
            S._stall = 0;
            if (!S.path.length) { S.walkTarget = null; S.moving = false; arrive(); }
          } else if (S._stall > 6) {
            if (S.path.length > 1) S.path.shift();
            var goal = S.walkTarget || wp;
            var replanned = planPath(goal.zone, goal.x, goal.y);
            S.path = replanned.path;
            S._stall = 0;
            if (!S.path.length) { S.walkTarget = null; S.moving = false; arrive(); }
          }
        }
      }
    } else if (S.moving && !(S.drag && S.drag.active)) {
      S.moving = false;
    }
    if (!walkableAt(S.zone, S.x, S.y)) snapSelfToRoad();
    wanderAI();
    paintPeople();
    followCam(false);
    updateNear();
    S.raf = requestAnimationFrame(tick);
  }

  function wanderAI() {
    var tnow = Date.now() / 1000;
    AI.concat(guestSims()).forEach(function (a, i) {
      if (!S.people[a.id]) {
        S.people[a.id] = { id: a.id, name: a.name, zone: a.zone, x: a.x, y: a.y, facing: 1, outfit: a.outfit, vip: !!a.vip, ai: a.id.indexOf('ai-') === 0, role: a.role, line: a.line };
      }
      var p = S.people[a.id];
      if (p.ai || p.id.indexOf('sim-') === 0) {
        var snapped = nearestWalkable(a.zone, a.x + Math.sin(tnow * 0.4 + i) * 0.03, a.y + Math.cos(tnow * 0.35 + i) * 0.02);
        p.zone = snapped.zone; p.x = snapped.x; p.y = snapped.y;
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
    }
  }

  function updateNear() {
    var best = null, bestD = 0.12;
    Object.keys(S.people).forEach(function (id) {
      var p = S.people[id];
      if (p.zone !== S.zone) return;
      var d = Math.hypot(p.x - S.x, p.y - S.y);
      if (d < bestD) { bestD = d; best = p; }
    });
    S.near = best;
    var box = $('ttNear');
    if (!box) return;
    var key = best ? best.id : '';
    if (key === S.nearKey) return;
    S.nearKey = key;
    if (!best) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    var yardBtn = best.ai ? '' : '<button type="button" data-tt="enter-near">🚪 进院</button>';
    box.innerHTML = '<button type="button" data-tt="greet">👋 打招呼</button><button type="button" data-tt="talk">💬 说话</button>' + yardBtn;
  }

  function showNear(p) { S.near = p; updateNear(); }

  function say(text, who) {
    who = who || 'me';
    var world = $('ttWorld'); if (!world) return;
    var host = who === 'me' ? world.querySelector('.tt-person.me') : world.querySelector('.tt-person[data-id="' + who + '"]');
    if (!host) return;
    var b = document.createElement('div');
    b.className = 'tt-bub';
    b.textContent = text;
    host.appendChild(b);
    setTimeout(function () { b.remove(); }, 4800);
    if (who === 'me') broadcastSay(text);
  }

  function polish(text) {
    var s = String(text || '').trim();
    if (!s) return s;
    s = s.replace(/\bi\b/g, 'I').replace(/\s+/g, ' ');
    s = s.charAt(0).toUpperCase() + s.slice(1);
    if (!/[.!?]$/.test(s)) s += '.';
    var map = { 'i want coffee': 'Could I get a coffee, please?', 'give me water': 'Could I have some water, please?', 'where toilet': 'Excuse me, where is the toilet?' };
    return map[s.toLowerCase().replace(/[.!?]$/, '')] || s;
  }

  function openSheet(html) {
    $('ttSheet').hidden = false; $('ttMask').hidden = false;
    $('ttSheet').innerHTML = html;
  }
  function closeSheet() {
    var sh = $('ttSheet'), mk = $('ttMask');
    if (sh) sh.hidden = true; if (mk) mk.hidden = true;
  }

  function lotPicker(moving) {
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    var html = '<h3>' + (moving ? t('搬家 · 选择新房址', 'Move — pick a new lot') : t('首次进小镇 · 自选房址', 'Choose your first lot')) + '</h3>';
    html += '<p>' + t('第' + S.district + '区 · 绿色可选，金色为海景湾 / 山顶花园 VIP 地段。', 'District ' + S.district + '. Green lots are open. Gold lots are VIP ocean and hill plots.') + '</p>';
    html += '<div class="tt-lots">';
    plots.forEach(function (p) {
      var cls = 'tt-lot ', label = p.plot_no + ' · ' + ZONES[zoneIndex(p.zone)].zh;
      if (p.owner_id) { cls += 'taken'; label += '<br>👤 ' + esc(p.owner_name || t('已入住', 'Taken')); }
      else if (p.vip_prime) { cls += 'vip'; label += '<br>VIP 专属'; }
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
    if (p.owner_id && !(S.myPlot && S.myPlot.plot_no === plotNo && S.myPlot.district === S.district)) {
      toast(t('这块地刚刚被邻居选走了，换一块吧', 'That lot was just taken — pick another'));
      return;
    }
    if (S.myPlot && !moving && !(S.myPlot.plot_no === plotNo && S.myPlot.district === S.district)) {
      moving = true;
    }
    if (p.vip_prime && !isVip()) {
      openSheet('<h3>VIP 专属地段</h3><p>' + t('海景湾和山顶花园对会员免费开放。开通会员即可入住。', 'Ocean Bay and Hill Garden are free for members.') + '</p><div class="row"><button type="button" class="tt-btn gold" data-tt="vipup">开通会员</button><button type="button" class="tt-btn" data-tt="close">再看看</button></div>');
      return;
    }
    function done() {
      plots.forEach(function (x) {
        if (x.owner_id === (uid() || 'local-me') || (S.myPlot && x.plot_no === S.myPlot.plot_no && S.myPlot.district === S.district)) {
          x.owner_id = null; x.owner_name = '';
        }
      });
      p.owner_id = uid() || 'local-me'; p.owner_name = meName();
      S.myPlot = { district: S.district, plot_no: plotNo, zone: p.zone };
      lsSet('tl_town_myplot', S.myPlot);
      saveLocalPlots(S.district, plots);
      S.plots = plots;
      closeSheet(); paintGates();
      toast(t('入住成功！欢迎回家', 'Welcome home!'));
      var homeGate = (GATES[p.zone] || GATES.bay)[(plotNo - 1) % 6];
      function walkHomeGate() {
        if (homeGate) {
          var approach = nearestWalkable(p.zone, homeGate[0] < 0.5 ? Math.max(homeGate[0] + 0.10, 0.28) : Math.min(homeGate[0] - 0.10, 0.72), Math.min(0.84, homeGate[1] + 0.08));
          walkTo(approach.zone, approach.x, approach.y, true);
        }
      }
      if (S.zone === p.zone) walkHomeGate();
      else teleport(p.zone, false, walkHomeGate);
    }
    if (moving && !isVip()) {
      if (S.vouchers < 1) { toast(t('免费用户搬家需要先在商店购买搬家券', 'Buy a relocation voucher in the town shop first')); return; }
      S.vouchers -= 1; lsSet('tl_town_vouchers', S.vouchers);
    }
    if (uid()) {
      var fn = moving ? 'town_move_plot' : 'town_claim_plot';
      rpc(fn, { p_district_no: S.district, p_plot_no: plotNo }).then(function (r) {
        if (r && r.ok === false) {
          toast(r.error === 'plot_taken' ? t('这块地刚刚被邻居选走了，换一块吧', 'That lot was just taken') : (r.error === 'vip_required' ? 'VIP 专属' : (r.error === 'district_closed' ? t('该区尚未开放', 'That district is not open yet') : t('入住失败，请再试一次', 'Could not claim, try again'))));
          return;
        }
        done();
      }).catch(function (err) {
        if (err && /district_closed/.test(String(err.message || ''))) {
          toast(t('该区尚未开放', 'That district is not open yet'));
          return;
        }
        done();
      });
    } else done();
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
    if (uid()) rpc('town_auto_claim').then(function (r) { if (r && r.plot) claim(r.plot.plot_no, false); else claim(open[0].plot_no, false); }).catch(function () { claim(open[0].plot_no, false); });
    else claim(open[0].plot_no, false);
  }

  function withSceneTransition(done, originX) {
    if (S.transitioning) return;
    S.transitioning = true;
    var stage = $('ttStage');
    var cross = $('ttCross');
    if (stage) {
      stage.style.transformOrigin = ((originX == null ? S.x : originX) * 100) + '% 64%';
      stage.classList.add('tt-zoom');
    }
    if (cross) cross.classList.add('on');
    setTimeout(function () {
      try { done(); } catch (_) {}
      setTimeout(function () {
        if (stage) stage.classList.remove('tt-zoom');
        if (cross) cross.classList.remove('on');
        S.transitioning = false;
      }, 350);
    }, 350);
  }

  function teleport(zone, instant, after) {
    function go() {
      S.zone = zone; S.x = 0.5; S.y = 0.72; S.tx = S.x; S.ty = S.y; S.walkTarget = null; S.path = null;
      snapSelfToRoad();
      paintPeople(); followCam(true); closeSheet();
      if (typeof after === 'function') after();
    }
    if (instant) go();
    else withSceneTransition(go, 0.5);
  }

  function walkToGate(plotNo) {
    var z = zoneOfPlot(+plotNo);
    var gi = (+plotNo - 1) % 6;
    var g = (GATES[z] || GATES.bay)[gi];
    closeSheet();
    S.pending = { type: 'gate', plot: String(plotNo) };
    function go() {
      var approach = nearestWalkable(z, g[0] < 0.5 ? Math.max(g[0] + 0.10, 0.28) : Math.min(g[0] - 0.10, 0.72), Math.min(0.84, g[1] + 0.08));
      walkTo(approach.zone, approach.x, approach.y);
    }
    if (S.zone !== z) teleport(z, false, go);
    else go();
  }

  function enterGate(plotNo) {
    var plots = S.plots && S.plots.length ? S.plots : localPlots(S.district);
    var p = plots.filter(function (x) { return x.plot_no === +plotNo; })[0];
    if (!p) return;
    if (!p.owner_id) { lotPicker(!S.myPlot ? false : true); return; }
    var mine = S.myPlot && S.myPlot.plot_no === p.plot_no && S.myPlot.district === S.district;
    enterYard(mine ? null : p, p);
  }

  function enterYard(owner, plot, instant) {
    function go() {
      S.yard = true;
      setCls('tltown-yard', true);
      var back = $('ttBackStreet'); if (back) back.hidden = false;
      var logged = !!uid();
      var farm = $('tlFarm');
      if (logged && window.tlFarm) {
        try {
          if (owner && owner.owner_id && String(owner.owner_id).indexOf('sim-') !== 0 && owner.owner_id !== 'local-me') window.tlFarm.visit(owner.owner_id);
          else {
            if (farm) farm.hidden = false;
            if (window.tlFarm.reload) window.tlFarm.reload();
          }
        } catch (_) {}
        if (farm) farm.hidden = false;
        return;
      }
      if (farm) farm.hidden = true;
      showDemoYard(plot || { zone: 'bay', owner_name: meName() });
    }
    if (instant || S.yard) go();
    else withSceneTransition(go, S.x);
  }

  function showDemoYard(plot) {
    var z = ZONES[zoneIndex(plot.zone || 'bay')];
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
    yard.innerHTML = '<img class="bg" src="' + z.yard + '" alt="">' +
      '<div class="tt-yard-hud"><button type="button" class="tt-btn" data-tt="leaveyard">↩ 回街道</button><div class="tt-pill tt-glass">' + esc((plot.owner_name || meName()) + '的院子') + (plot.vip_prime || isVip() ? ' · VIP' : '') + '</div></div>' +
      plots +
      '<img src="pets3d/pet-kiwi-young.webp" alt="kiwi" style="position:absolute;left:62%;top:48%;width:72px">' +
      '<img src="furniture3d/chair__wood.webp" alt="" style="position:absolute;left:18%;top:46%;width:54px">' +
      '<div class="tt-yard-acts"><button type="button" data-tt="feedkiwi">喂宠物</button><button type="button" data-tt="water">帮浇水</button><button type="button" data-tt="guest">英文留言</button><button type="button" data-tt="like">❤️ 点赞</button></div>';
  }

  function leaveYard(instant) {
    function go() {
      S.yard = false;
      setCls('tltown-yard', false);
      var back = $('ttBackStreet'); if (back) back.hidden = true;
      var farm = $('tlFarm'); if (farm) farm.hidden = true;
      var yard = $('ttYard'); if (yard) { yard.hidden = true; yard.innerHTML = ''; yard.classList.remove('tt-in'); }
      try { if (window.tlFarm && window.tlFarm.house) window.tlFarm.house(false); } catch (_) {}
    }
    if (instant || !S.yard) go();
    else withSceneTransition(go, 0.5);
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
    else withSceneTransition(go, S.x);
  }
  function closeCafe(instant) {
    function go() {
      S.cafe = false; var c = $('ttCafe'); if (c) { c.hidden = true; c.classList.remove('tt-in'); } S.dialog = null;
      clearInterval(S.cafeTick); S.cafeTick = null; closeSheet();
    }
    if (instant || !S.cafe) go();
    else withSceneTransition(go, 0.5);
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
      $('ttCafeDlg').innerHTML = '<p>Great practice! See you next time.</p><button type="button" class="tt-btn pri" data-tt="leavecafe">完成</button>';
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
        '<a class="tt-btn pri" href="/interview/?src=town">Interview English</a>' +
        '<button type="button" class="tt-btn" data-tt="life">Life Storyline</button>' +
        '<button type="button" class="tt-btn" data-tt="board">Leaderboard</button>' +
        '<button type="button" class="tt-btn" data-tt="close">关闭</button></div>');
      return;
    }
    if (k === 'arena') { location.href = '/pk/?src=town'; return; }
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

  function miniMap() {
    var html = '<h3>' + t('小地图 · 快速传送', 'Mini-map · Fast travel') + '</h3>' +
      '<div class="tt-mapviz" style="background:url(town/img/street-' + S.zone + '.webp) center/cover">' +
      '<i style="left:' + (S.x * 100) + '%;top:' + (S.y * 100) + '%"></i><b style="left:' + (S.x * 100) + '%;top:' + (S.y * 100) + '%">我</b></div>' +
      '<div class="tt-mini">';
    var openD = visibleDistricts();
    if (openD.length > 1) {
      openD.forEach(function (n) {
        html += '<button type="button" class="tt-btn" data-tt="district" data-n="' + n + '">第' + n + '区</button>';
      });
      html += '</div><div class="tt-mini" style="margin-top:8px">';
    } else {
      html += '<button type="button" class="tt-btn" disabled>第' + (openD[0] || 1) + '区</button></div><div class="tt-mini" style="margin-top:8px">';
    }
    ZONES.forEach(function (z) {
      html += '<button type="button" class="tt-btn" data-tt="zone" data-z="' + z.k + '">' + z.zh + (z.vip ? ' · VIP' : '') + '</button>';
    });
    html += '</div><div class="row"><button type="button" class="tt-btn pri" data-tt="home">我家大门</button><button type="button" class="tt-btn" data-tt="slot" data-k="cafe">咖啡馆</button><button type="button" class="tt-btn" data-tt="move">搬家</button>';
    if (previewMode()) html += '<button type="button" class="tt-btn gold" data-tt="togglevip">预览 VIP</button><button type="button" class="tt-btn" data-tt="togglejoy">长按摇杆 ' + (S.joyOn ? '开' : '关') + '</button>';
    html += '<button type="button" class="tt-btn" data-tt="close">关闭</button></div>';
    openSheet(html);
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

  function pointerWorld(e) {
    var st = $('ttStage').getBoundingClientRect();
    var x = (e.clientX - st.left) / st.width;
    var wy = S.camY + (e.clientY - st.top);
    var z = fromWorld(wy);
    return { zone: z.zone, x: Math.max(0.04, Math.min(0.96, x)), y: z.y, cx: e.clientX, cy: e.clientY };
  }
  function onPointer(e) {
    if (!S.open || S.yard || S.cafe || S.transitioning) return;
    if (e.target.closest('.tt-top,.tt-dock,.tt-near,.tt-sheet,.tt-mask,.tt-gate,.tt-slot,.tt-person,button,a')) return;
    var pw = pointerWorld(e);
    S.drag = { active: false, moved: false, zone: pw.zone, x: pw.x, y: pw.y, cx: pw.cx, cy: pw.cy, id: e.pointerId };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
  }
  function onPointerMove(e) {
    if (!S.drag || (S.drag.id != null && e.pointerId !== S.drag.id)) return;
    if (!S.open || S.yard || S.cafe || S.transitioning) return;
    var pw = pointerWorld(e);
    if (Math.hypot(pw.cx - S.drag.cx, pw.cy - S.drag.cy) > 10) S.drag.moved = true;
    if (!S.drag.moved) return;
    var dest = nearestWalkable(pw.zone, pw.x, pw.y);
    S.drag.active = true;
    S.drag.zone = dest.zone; S.drag.x = dest.x; S.drag.y = dest.y;
    S.path = null; S.walkTarget = null;
  }
  function onPointerUp(e) {
    if (!S.drag) return;
    var drag = S.drag;
    S.drag = null;
    if (!S.open || S.yard || S.cafe || S.transitioning) return;
    if (drag.moved) { S.moving = false; return; }
    var pw = pointerWorld(e);
    walkTo(pw.zone, pw.x, pw.y);
  }

  function onClick(e) {
    var tEl = e.target.closest('[data-tt]');
    if (e.target.id === 'ttMask') { closeSheet(); return; }
    if (e.target.id === 'ttMapBtn' || e.target.id === 'ttDistrictBtn') { miniMap(); return; }
    if (!tEl) {
      var person = e.target.closest('.tt-person');
      if (person && person.getAttribute('data-id') !== 'me') {
        var id = person.getAttribute('data-id');
        var p = S.people[id];
        if (p) {
          S.pending = { type: 'person', id: id };
          var meet = nearestWalkable(p.zone, p.x, Math.min(0.86, p.y + 0.04));
          walkTo(meet.zone, meet.x, meet.y);
        }
      }
      return;
    }
    var a = tEl.getAttribute('data-tt');
    if (a === 'close') closeSheet();
    else if (a === 'street') {
      withSceneTransition(function () { leaveYard(true); closeCafe(true); closeSheet(); teleport(S.zone, true); }, 0.5);
    }
    else if (a === 'home') {
      if (!S.myPlot) lotPicker(false);
      else {
        var homeDistrict = districtIsOpen(S.myPlot.district) ? S.myPlot.district : 1;
        switchDistrict(homeDistrict);
        walkToGate(S.myPlot.plot_no);
      }
    }
    else if (a === 'friends') {
      var html = '<h3>好友院子</h3>';
      (S.plots || []).filter(function (p) { return p.owner_id; }).forEach(function (p) {
        html += '<div class="row"><button type="button" class="tt-btn" data-tt="gate" data-plot="' + p.plot_no + '">' + esc(p.owner_name || '邻居') + ' · ' + p.plot_no + '</button></div>';
      });
      html += '<button type="button" class="tt-btn" data-tt="close">关闭</button>';
      openSheet(html);
    }
    else if (a === 'learn') openSlot('learn');
    else if (a === 'gate') { walkToGate(tEl.getAttribute('data-plot')); }
    else if (a === 'slot') { closeSheet(); var k = tEl.getAttribute('data-k'); var sl = SLOTS.filter(function (s) { return s.k === k; })[0]; if (sl) { S.pending = { type: 'slot', k: k }; var meet = nearestWalkable('market', sl.x, Math.min(0.84, sl.y + 0.06)); walkTo(meet.zone, meet.x, meet.y); } }
    else if (a === 'claim') claim(tEl.getAttribute('data-plot'), tEl.getAttribute('data-move') === '1');
    else if (a === 'autoland') autoLand();
    else if (a === 'district') switchDistrict(tEl.getAttribute('data-n'));
    else if (a === 'newdistrict') { toast(t('新区尚未开放', 'New districts are not open yet')); }
    else if (a === 'zone') { closeSheet(); teleport(tEl.getAttribute('data-z')); }
    else if (a === 'move') { if (!S.myPlot) lotPicker(false); else if (!isVip() && S.vouchers < 1) openSlot('shop'); else lotPicker(true); }
    else if (a === 'buy') buy(tEl.getAttribute('data-k'));
    else if (a === 'greet') { var gline = GREETS[Math.floor(Math.random() * GREETS.length)]; say(gline); if (S.near) say(S.near.line || 'Hey! Nice to meet you!', S.near.id); }
    else if (a === 'talk') {
      if (S.near && S.near.ai) { closeSheet(); openCafe(S.near.role || 'cafe'); }
      else {
        openSheet('<h3>' + t('用英语说话', 'Speak English') + '</h3><input id="ttTalkInput" maxlength="120" value="Want to practice English?">' +
          '<div class="row"><button type="button" class="tt-btn pri" data-tt="sendtalk">发送</button><button type="button" class="tt-btn" data-tt="polishtalk">润色</button><button type="button" class="tt-btn" data-tt="close">关闭</button></div>');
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
        '<div class="row"><button type="button" class="tt-btn pri" data-tt="sendguest">留言</button><button type="button" class="tt-btn" data-tt="polishguest">润色</button><button type="button" class="tt-btn" data-tt="close">关闭</button></div>');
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
    var payload = { type: 'move', id: uid() || 'guest-' + (S._gid || (S._gid = Math.random().toString(36).slice(2, 7))), name: meName(), zone: zone, x: x, y: y, outfit: myOutfit(), vip: isVip(), district: S.district };
    try { if (S.bc) S.bc.postMessage(payload); } catch (_) {}
    try { if (S.ch) S.ch.send({ type: 'broadcast', event: 'move', payload: payload }); } catch (_) {}
  }
  function throttleBroadcast() {
    var now = Date.now();
    if (now - S.lastBroadcast < 250) return;
    S.lastBroadcast = now;
    broadcastMove(S.zone, S.x, S.y);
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
      cur.name = p.name; cur.zone = p.zone; cur.outfit = p.outfit; cur.vip = p.vip;
      cur.tx = p.x; cur.ty = p.y;
      cur.x += ((p.x || cur.x) - cur.x) * 0.35;
      cur.y += ((p.y || cur.y) - cur.y) * 0.35;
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
          onRemote({ type: 'move', id: p.id, name: p.name, zone: p.zone, x: p.x, y: p.y, outfit: p.outfit, vip: p.vip, district: S.district });
        });
      });
      ch.subscribe(function (status) {
        if (status === 'SUBSCRIBED') {
          try { ch.track({ id: uid(), name: meName(), zone: S.zone, x: S.x, y: S.y, outfit: myOutfit(), vip: isVip() }); } catch (_) {}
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
  function show() {
    if (S.open && $('tlTown') && !$('tlTown').hidden) { dismissLanding(); return; }
    build();
    S.open = true;
    dismissLanding();
    var root = $('tlTown'); root.hidden = false;
    setCls('tltown-on', true);
    var farm = $('tlFarm'); if (farm && !S.yard) farm.hidden = true;
    if (document.body.classList.contains('tlfarm-house')) {
      var rootH = $('tlTown'); if (rootH) rootH.hidden = true;
    }
    loadState();
    layout();
    snapSelfToRoad();
    connectRealtime();
    cancelAnimationFrame(S.raf);
    S.raf = requestAnimationFrame(tick);
    if (!S.myPlot) setTimeout(function () { lotPicker(false); }, 350);
  }
  function hide() {
    if (!S.open && (!$('tlTown') || $('tlTown').hidden)) return;
    S.open = false;
    var root = $('tlTown'); if (root) root.hidden = true;
    setCls('tltown-on', false);
    setCls('tltown-yard', false);
    leaveYard(true); closeCafe(true); closeSheet();
    cancelAnimationFrame(S.raf);
  }

  function syncTab() {
    var on = document.body.classList.contains('tl69-tab-pet');
    if (on) show(); else hide();
  }

  window.tlTown = {
    open: show, close: hide, ownsHomeTab: function () { return true; }, inYard: function () { return S.yard; },
    state: S, enterYard: enterYard, leaveYard: leaveYard,
    nav: {
      walkable: walkableAt,
      nearest: nearestWalkable,
      path: function () { return S.path; },
      rebuild: buildNav
    }
  };
  window.tlTownOpen = function () {
    try { if (typeof window.tl69SetTab === 'function') window.tl69SetTab('pet'); } catch (_) {}
    show();
  };

  var prevOpen = window.tlFarmOpen;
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

  /* Keep farm from covering the street unless a yard visit is active. */
  var farmSyncTimer = setInterval(function () {
    if (!S.open) return;
    var town = $('tlTown');
    if (document.body.classList.contains('tlfarm-house')) { if (town) town.hidden = true; return; }
    if (town && town.hidden && document.body.classList.contains('tl69-tab-pet') && !S.yard) town.hidden = false;
    var farm = $('tlFarm');
    if (farm && (!S.yard || !uid())) farm.hidden = true;
  }, 400);
})();
