/* T247 小镇实时玩家：Supabase Realtime Presence + Broadcast（不写数据库）
   频道：小镇中心（所有大区共用）= "town:center"；住宅区 = "town:d<district>:<zone>"
   只在公共小镇场景（scene === "town" 且非参观）加入；进院子/室内/切换区域/离开小镇/关闭页面时退出。 */
(function () {
  "use strict";
  if (window.TLTownPresence) return;
  var SID = "s" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  var MOVE_MS = 250, PRESENCE_MS = 4000, POLL_MS = 300;
  var P = {
    sid: SID, channelName: null, ch: null, status: "idle", joined: false,
    remotes: new Map(), lastSent: null, lastMoveAt: 0, lastPresenceAt: 0, wasMoving: false,
    errors: 0, joins: 0, leaves: 0, sentMoves: 0, recvMoves: 0
  };
  window.TLTownPresence = P;

  function app() { return window.TownApp || null; }
  function sb() { return window.sb || window.supabaseClient || null; }
  function townVisible() {
    var root = document.getElementById("tlTown");
    if (!root || root.hidden) return false;
    try { if (getComputedStyle(root).display === "none") return false; } catch (_) {}
    return true;
  }
  function num(v, d) { v = +v; return Number.isFinite(v) ? Math.max(-2, Math.min(42, v)) : d; }
  function clean(s, n) { return String(s == null ? "" : s).replace(/[<>]/g, "").slice(0, n || 24); }
  function normTier(v) {
    if (v === "y" || v === "SVIP") return "y";
    if (v === "q" || v === "VIP+") return "q";
    if (v === "m" || v === "VIP") return "m";
    return "";
  }
  function cleanLook(o) {
    if (!o || typeof o !== "object") return null;
    var out = {};
    ["gender", "hair", "top", "bot", "shoe", "acc"].forEach(function (k) {
      if (typeof o[k] === "string") out[k] = o[k].replace(/[^a-z0-9_]/gi, "").slice(0, 32);
    });
    return (out.gender === "f" || out.gender === "m") ? out : null;
  }
  function isEn() {
    try { var l = (window.getLang && window.getLang()) || localStorage.getItem("tl_lang") || "zh"; return String(l).toLowerCase().indexOf("en") === 0; } catch (_) { return false; }
  }

  function snapshot() {
    var A = app();
    if (!A || typeof A.presenceSnapshot !== "function") return null;
    try { return A.presenceSnapshot(); } catch (_) { return null; }
  }
  function desiredChannel() {
    var s = snapshot();
    if (!s || !townVisible() || s.scene !== "town" || s.visiting) return null;
    var z = s.zone;
    if (z === "center") return "town:center";
    if (["bay", "market", "forest", "hill"].indexOf(z) < 0) return null;
    return "town:d" + (s.district || 1) + ":" + z;
  }
  function myPayload() {
    var s = snapshot() || {};
    var me = s.me || {};
    var u = (window.appState || {}).currentUser || null;
    var uid = u && u.id ? String(u.id) : null;
    var name = clean(me.name, 24);
    if (!uid) name = isEn() ? "Guest" : "游客";   // 未登录时平台默认名是 WeiWei，统一显示为游客
    var avatar = "";
    try { avatar = (u && (u.avatar_url || u.avatar || (u.user_metadata && u.user_metadata.avatar_url))) || ""; } catch (_) {}
    if (typeof avatar !== "string" || !/^(https?:|data:image)/.test(avatar)) avatar = "";
    return {
      sid: SID, userId: uid, name: name || (isEn() ? "Guest" : "游客"), avatar: avatar.slice(0, 400),
      membership: normTier(me.tier || me.badge), look: cleanLook(me.chatOutfit),
      x: +(+me.x || 0).toFixed(2), y: +(+me.y || 0).toFixed(2),
      tx: +(+me.tx || +me.x || 0).toFixed(2), ty: +(+me.ty || +me.y || 0).toFixed(2),
      dir: me.dir < 0 ? -1 : 1, ts: Date.now()
    };
  }

  function leave() {
    var ch = P.ch;
    P.ch = null; P.channelName = null; P.joined = false; P.status = "idle";
    P.remotes.clear(); P.lastSent = null;
    if (!ch) return;
    P.leaves++;
    try { ch.untrack(); } catch (_) {}
    try { var c = sb(); if (c && typeof c.removeChannel === "function") c.removeChannel(ch); else ch.unsubscribe(); } catch (_) {}
    notify();
  }

  function join(name) {
    var c = sb();
    if (!c || typeof c.channel !== "function") return;
    leave();
    P.channelName = name; P.status = "joining"; P.joins++;
    try {
      var ch = c.channel(name, { config: { presence: { key: SID }, broadcast: { self: false } } });
      P.ch = ch;
      ch.on("presence", { event: "sync" }, function () { if (P.ch === ch) syncPresence(ch); });
      ch.on("broadcast", { event: "move" }, function (msg) { if (P.ch === ch) onMove(msg && msg.payload); });
      ch.subscribe(function (st) {
        if (P.ch !== ch) return;
        P.status = st;
        if (st === "SUBSCRIBED") {
          P.joined = true;
          trackNow();
        } else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT" || st === "CLOSED") {
          P.joined = false;
        }
      });
    } catch (_) { P.errors++; P.ch = null; P.channelName = null; }
  }

  function trackNow() {
    if (!P.ch || !P.joined) return;
    var p = myPayload();
    P.lastPresenceAt = Date.now();
    try { var r = P.ch.track(p); if (r && r.catch) r.catch(function () {}); } catch (_) { P.errors++; }
  }

  function syncPresence(ch) {
    var st;
    try { st = ch.presenceState() || {}; } catch (_) { return; }
    var seen = new Set();
    Object.keys(st).forEach(function (key) {
      var metas = st[key] || [];
      var m = metas[metas.length - 1];
      if (!m) return;
      var sid = String(m.sid || key);
      if (sid === SID) return;
      seen.add(sid);
      upsert(sid, m, true);
    });
    Array.from(P.remotes.keys()).forEach(function (sid) { if (!seen.has(sid)) P.remotes.delete(sid); });
    notify();
  }

  function upsert(sid, m, fromPresence) {
    var r = P.remotes.get(sid);
    var x = num(m.x, null), y = num(m.y, null);
    if (x == null || y == null) { if (!r) return; x = r.tx; y = r.ty; }
    var tx = num(m.tx, x), ty = num(m.ty, y);
    if (!r) {
      r = { sid: sid, id: "rt:" + sid, remote: true, online: true, x: x, y: y };
      P.remotes.set(sid, r);
    }
    if (fromPresence || m.name != null) {
      r.userId = m.userId ? String(m.userId).slice(0, 64) : (fromPresence ? null : r.userId);
      if (m.name != null) r.name = clean(m.name, 24) || r.name;
      if (!r.name) r.name = isEn() ? "Guest" : "游客";
      if (m.avatar != null) r.avatar = typeof m.avatar === "string" ? m.avatar : "";
      if (m.membership != null) { r.tier = normTier(m.membership); r.badge = { y: "SVIP", q: "VIP+", m: "VIP" }[r.tier] || ""; }
      if (m.look !== undefined) r.chatOutfit = cleanLook(m.look);
    }
    r.tx = tx; r.ty = ty;
    r.rx = x; r.ry = y;
    if (m.dir != null) r.dir = m.dir < 0 ? -1 : 1;
    r.ts = Date.now();
    // 落后太多（例如切后台）直接拉到最新位置
    if (Math.hypot(r.x - x, r.y - y) > 9) { r.x = x; r.y = y; }
  }

  function onMove(m) {
    if (!m || !m.sid || String(m.sid) === SID) return;
    P.recvMoves++;
    upsert(String(m.sid), m, false);
    notify();
  }

  function notify() {
    var A = app();
    try { if (A && typeof A.wake === "function") A.wake(); } catch (_) {}
  }

  P.list = function () { return Array.from(P.remotes.values()); };
  P.liveUserIds = function () {
    var s = new Set();
    P.remotes.forEach(function (r) { if (r.userId) s.add(String(r.userId)); });
    return s;
  };
  P.debug = function () {
    var s = snapshot();
    return {
      sid: SID, channel: P.channelName, status: P.status, joined: P.joined, scene: s && s.scene, zone: s && s.zone,
      me: s && s.me, sentMoves: P.sentMoves, recvMoves: P.recvMoves, joins: P.joins, leaves: P.leaves, errors: P.errors,
      remotes: P.list().map(function (r) { return { sid: r.sid, userId: r.userId, name: r.name, tier: r.tier, x: +r.x.toFixed(2), y: +r.y.toFixed(2), tx: r.tx, ty: r.ty }; })
    };
  };

  function tick() {
    try {
      var want = desiredChannel();
      if (want !== P.channelName) {
        if (!want) { if (P.ch || P.channelName) leave(); }
        else join(want);
      }
      if (P.ch && P.joined) {
        var s = snapshot();
        var me = (s && s.me) || {};
        var now = Date.now();
        var moving = !!me.moving;
        var cur = [me.x, me.y, me.tx, me.ty].map(function (v) { return (+v || 0).toFixed(2); }).join(",");
        var changed = cur !== P.lastSent;
        var stopped = P.wasMoving && !moving;
        if ((moving && changed && now - P.lastMoveAt >= MOVE_MS) || (stopped && changed) || (!moving && changed && now - P.lastMoveAt >= MOVE_MS)) {
          var p = myPayload();
          P.lastSent = cur; P.lastMoveAt = now; P.sentMoves++;
          try {
            var r = P.ch.send({ type: "broadcast", event: "move", payload: { sid: SID, x: p.x, y: p.y, tx: p.tx, ty: p.ty, dir: p.dir } });
            if (r && r.catch) r.catch(function () {});
          } catch (_) { P.errors++; }
          if (stopped) trackNow();
        }
        P.wasMoving = moving;
        if (now - P.lastPresenceAt >= PRESENCE_MS) trackNow();
      }
    } catch (_) { P.errors++; }
  }
  setInterval(tick, POLL_MS);

  function bye() { try { leave(); } catch (_) {} }
  window.addEventListener("pagehide", bye);
  window.addEventListener("beforeunload", bye);

  /* 点击在线玩家 → 资料卡 */
  P.openCard = function (r) {
    try {
      var old = document.getElementById("tlPresenceCard");
      if (old) old.remove();
      var en = isEn();
      var tier = normTier(r.tier);
      var tierName = tier === "y" ? (en ? "Annual member" : "年度会员") : tier === "q" ? (en ? "Quarterly member" : "季度会员") : tier === "m" ? (en ? "Monthly member" : "月度会员") : (en ? "Regular user" : "普通用户");
      var badge = "";
      if (tier && typeof window.tlMemberBadgeFor === "function") { try { badge = window.tlMemberBadgeFor(tier) || ""; } catch (_) {} }
      if (tier && !badge) badge = '<span class="tlp-badge">' + ({ y: "SVIP", q: "VIP+", m: "VIP" }[tier]) + "</span>";
      var fig = "";
      var o = r.chatOutfit;
      if (o && (o.gender === "f" || o.gender === "m")) {
        var g = o.gender, base = (window.CR_ASSET_BASE || "cr/") + "layers_s/";
        var dress = typeof o.top === "string" && o.top.indexOf("dr_") === 0;
        var urls = [base + g + "_body.webp"];
        if (!dress && o.bot) urls.push(base + g + "_bot_" + o.bot + ".webp");
        if (o.shoe && o.shoe !== "none") urls.push(base + g + "_shoe_" + o.shoe + ".webp");
        if (o.top) urls.push(base + g + "_top_" + o.top + ".webp");
        if (o.hair && !(g === "m" && o.hair === "buzz")) urls.push(base + g + "_hair_" + o.hair + ".webp");
        var acc = o.acc;
        if (acc && acc !== "none" && /^[a-z0-9_]{1,30}$/.test(acc)) { if (acc === 'angelwings' || acc === 'butterflywings' || acc === 'royalcape') urls.unshift(base + g + "_acc_" + acc + ".webp"); else urls.push(base + g + "_acc_" + acc + ".webp"); }
        fig = '<span class="tt-fig">' + urls.map(function (u) { return '<img alt="" src="' + u + '" onerror="this.style.visibility=\'hidden\'">'; }).join("") + "</span>";
      } else if (r.avatar) {
        fig = '<img class="tlp-av" alt="" src="' + String(r.avatar).replace(/"/g, "") + '">';
      } else {
        fig = '<span class="tt-fig tt-fig-txt">' + clean(r.name, 1) + "</span>";
      }
      var s = snapshot() || {};
      var zoneName = { center: en ? "Town Center" : "小镇中心", bay: en ? "Seaview Bay" : "海景湾", market: en ? "Central Market Street" : "中心商业街", forest: en ? "Forest Valley" : "森林溪谷", hill: en ? "Hilltop Garden" : "山丘庄园" }[s.zone] || "";
      var wrap = document.createElement("div");
      wrap.id = "tlPresenceCard";
      wrap.innerHTML =
        '<div class="tlp-mask"></div>' +
        '<div class="tlp-card tt-sheet" role="dialog">' +
          '<div class="tt-prof"><div class="tt-prof-fig">' + fig + '</div><div class="tt-prof-main">' +
            '<div class="tt-prof-name"><b></b>' + badge + '</div>' +
            '<div class="tt-prof-sub">' + tierName + (r.userId ? "" : " · " + (en ? "Guest" : "游客")) + '</div>' +
            '<div class="tt-prof-sub"><span class="tlp-dot"></span>' + (en ? "Online now · " : "当前在线 · ") + zoneName + '</div>' +
          '</div></div>' +
          '<div class="row tt-prof-acts"><button type="button" class="tt-btn pri tlp-close">' + (en ? "Close" : "关闭") + '</button></div>' +
        '</div>';
      wrap.querySelector(".tt-prof-name b").textContent = r.name || (en ? "Guest" : "游客");
      var close = function () { wrap.remove(); };
      wrap.querySelector(".tlp-mask").addEventListener("click", close);
      wrap.querySelector(".tlp-close").addEventListener("click", close);
      (document.getElementById("tlTown") || document.body).appendChild(wrap);
    } catch (_) { P.errors++; }
  };

  var css = document.createElement("style");
  css.textContent =
    "#tlPresenceCard{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center}" +
    "#tlPresenceCard .tlp-mask{position:absolute;inset:0;background:rgba(30,40,50,.38)}" +
    "#tlPresenceCard .tlp-card{position:relative!important;inset:auto!important;left:auto!important;bottom:auto!important;transform:none!important;height:auto!important;width:auto!important;max-height:90vh;background:#fffaf0;border:2px solid #e6c99a;border-radius:20px;padding:18px 18px 14px;min-width:280px;max-width:92vw;box-shadow:0 12px 36px rgba(60,40,20,.28)}" +
    "#tlPresenceCard .tlp-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#2ecc71;margin-right:5px;box-shadow:0 0 0 2px rgba(46,204,113,.25);vertical-align:middle}" +
    "#tlPresenceCard .tlp-av{width:64px;height:64px;border-radius:50%;object-fit:cover}" +
    "#tlPresenceCard .tlp-badge{margin-left:6px;font-size:11px;font-weight:900;color:#7a5200;background:#ffd34d;border-radius:8px;padding:1px 6px}" +
    "#tlPresenceCard .tt-prof-acts{display:flex;justify-content:flex-end;margin-top:12px}";
  (document.head || document.documentElement).appendChild(css);
})();
