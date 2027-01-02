/* TeamLingua Town Integration Bridge (Mia 3D Clay Frontend <-> TeamLingua & Supabase) */
(function () {
  "use strict";

  var SHOP = [
    { k: "seeds", zh: "种子礼包", en: "Seed pack", desc: "随机掉落1颗种子", price: null, vip: false },
    { k: "furniture", zh: "家具礼包", en: "Furniture pack", desc: "随机1件：盆栽/椅子/地毯/书架", price: null, vip: false },
    { k: "voucher", zh: "搬家券", en: "Relocation voucher", price: null, vip: false }
  ];

  var DIALOGS = {
    cafe: [
      { npc: "Morning! Flat white or long black today?", hint: "Order a coffee in English, e.g. 'A flat white, please.'" },
      { npc: "Nice choice. How's your week going so far?", hint: "Share one thing about your week." },
      { npc: "Lovely chatting with you! Have a great day.", hint: "Say goodbye politely." }
    ]
  };

  var HAIR_MAP = ["cap", "long", "bun"];

  var S = {
    open: false,
    built: false,
    backend: false,
    district: 1,
    zone: "center",
    plots: [],
    myPlot: null,
    plotLoaded: false,
    homeHydrated: false,
    dressSavedInSession: false,
    friends: [],
    vouchers: 0,
    seeds: 0,
    aiLeft: 3,
    tier: "",
    chatOutfit: null,
    myPet: null,
    yard: false,
    yardOwner: null,
    cafe: false,
    dialog: null,
    cafeLeft: 180,
    cafeTick: null,
    lastPlotFetch: 0,
    ch: null
  };

  function $(id) { return document.getElementById(id); }
  function lang() { try { return (window.getLang ? window.getLang() : "zh") || "zh"; } catch (_) { return "zh"; } }
  function zh() { return lang() === "zh"; }
  function t(z, e) { return zh() ? z : e; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function uid() {
    var u = (window.appState || {}).currentUser;
    return (u && u.id) || null;
  }
  function meName() {
    var u = (window.appState || {}).currentUser;
    if (window.tlCanonicalName && u) return window.tlCanonicalName(u);
    return (u && (u.name || u.display_name || u.username)) || t("WeiWei", "Me");
  }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function aucklandDay() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" }).format(new Date());
    } catch (_) {
      return new Date().toISOString().slice(0, 10);
    }
  }
  function homeStorageKey() { return "tl_home_v3_" + (uid() || "guest"); }
  /* T244: 一次性清空非保留账号的院子商品、院子仓库和铺路；所有账号去掉室内已摆的地毯。之后新买的保留。 */
  var KEEP_YARD_USER_IDS = [
    "bf15779c-39bf-4495-9356-ca5f10291e2b",
    "d7c33a27-a838-4b6b-bead-464cf72503fb",
    "35461ae4-7ef7-4726-99c8-1832e9dfbc41",
    "b6df9924-dafb-42d3-8b72-7834687a8016",
    "9372164b-5e70-494e-9f60-4ad5d4a093ad",
    "b2807c93-ff89-436c-99d1-b88536672537",
    "ab0944ca-c5eb-46d6-b1ac-d851af8c4a5b",
    "5a4bc956-7938-4631-ba35-cd676401f72b",
    "913f661b-f184-49c7-b86c-b1a64f74c5b8"
  ];
  var yardResetDoneKey = null;
  function houseOnly(list, fallback) {
    var house = Array.isArray(list) ? list.filter(function (it) { return it && it.kind === "house"; })[0] : null;
    return [house || fallback];
  }
  function stripRugs(list) {
    return Array.isArray(list) ? list.filter(function (f) { return !(f && f.kind === "rug"); }) : list;
  }
  var starterFarmsDoneKey = null;
  /* T244b: 初始 4 块菜地（0–3）若不在院子里也不在仓库，补进院子仓库；不摆到草地上 */
  function ensureStarterFarms(h) {
    var yl = (h.yardLayouts && typeof h.yardLayouts === "object") ? h.yardLayouts : {};
    var placed = [].concat(Array.isArray(yl.normal) ? yl.normal : [], Array.isArray(yl.member) ? yl.member : [],
                           Array.isArray(h.layout) ? h.layout : [], Array.isArray(h.yardItems) ? h.yardItems : []);
    if (!Array.isArray(h.yardWarehouse)) h.yardWarehouse = [];
    for (var i = 0; i < 4; i++) {
      var has = function (it) { return it && it.kind === "farmplot" && (Math.floor(+it.plotIndex) || 0) === i; };
      if (placed.some(has) || h.yardWarehouse.some(has)) continue;
      h.yardWarehouse.push({ id: "farm-" + i, kind: "farmplot", plotIndex: i });
    }
  }
  function migrateHomeV244(saved) {
    var key = homeStorageKey();
    var h = (saved && typeof saved === "object") ? saved : {};
    if (h.yardResetV244) {
      yardResetDoneKey = key;
      if (!h.starterFarmsV244b) {
        ensureStarterFarms(h);
        h.starterFarmsV244b = true;
        starterFarmsDoneKey = key;
        lsSet(key, h);
      } else starterFarmsDoneKey = key;
      return h;
    }
    var id = uid();
    var keep = !!(id && KEEP_YARD_USER_IDS.indexOf(String(id)) >= 0);
    if (!keep) {
      var yl = (h.yardLayouts && typeof h.yardLayouts === "object") ? h.yardLayouts : {};
      var starterFarms = function (bx) {
        return [
          { id: "farm-0", kind: "farmplot", plotIndex: 0, x: bx, y: 18 },
          { id: "farm-1", kind: "farmplot", plotIndex: 1, x: bx + 2.5, y: 18 },
          { id: "farm-2", kind: "farmplot", plotIndex: 2, x: bx, y: 20.5 },
          { id: "farm-3", kind: "farmplot", plotIndex: 3, x: bx + 2.5, y: 20.5 }
        ];
      };
      h.yardLayouts = {
        normal: houseOnly(yl.normal || h.layout || h.yardItems, { id: "house", kind: "house", x: 8, y: 9 }).concat(starterFarms(8)),
        member: houseOnly(yl.member, { id: "house", kind: "house", x: 9, y: 9 }).concat(starterFarms(9))
      };
      delete h.layout;
      delete h.yardItems;
      h.yardWarehouse = [];
      h.pathTiles = { normal: {}, member: {} };
      if (!saved) {
        h.furnitureLayouts = { normal: [], member: [] };
        h.furniture = [];
        h.furnitureWarehouse = [];
      }
    }
    if (h.furnitureLayouts && typeof h.furnitureLayouts === "object") {
      if (Array.isArray(h.furnitureLayouts.normal)) h.furnitureLayouts.normal = stripRugs(h.furnitureLayouts.normal);
      if (Array.isArray(h.furnitureLayouts.member)) h.furnitureLayouts.member = stripRugs(h.furnitureLayouts.member);
    }
    if (Array.isArray(h.furniture)) h.furniture = stripRugs(h.furniture);
    ensureStarterFarms(h);
    h.starterFarmsV244b = true;
    starterFarmsDoneKey = key;
    h.yardResetV244 = true;
    yardResetDoneKey = key;
    lsSet(key, h);
    return h;
  }
  function loadLocalHome() {
    return migrateHomeV244(lsGet(homeStorageKey(), null));
  }
  function saveLocalHome() {
    if (!window.TownApp || typeof window.TownApp.getState !== "function") return;
    if (typeof window.TownApp.isVisiting === "function" && window.TownApp.isVisiting()) return;   // T233 参观别人家园时不写自己的存档
    try {
      var st = window.TownApp.getState();
      if (!st || !st.home) return;
      var h = st.home;
      lsSet(homeStorageKey(), {
        stars: h.stars,
        invitedFriends: h.invitedFriends,
        floor: h.floor,
        floor2Unlocked: h.floor2 && h.floor2.unlocked ? true : null,
        basket: h.basket,
        pet: { name: "", adopted: false, satiety: h.pet && h.pet.satiety },
        plots: h.plots,
        yardLayouts: h.yardLayouts,
        yardWarehouse: h.yardWarehouse,
        pathTiles: h.pathTiles,
        furnitureLayouts: h.furnitureLayouts,
        furnitureWarehouse: h.furnitureWarehouse,
        market: h.market,
        yardResetV244: yardResetDoneKey === homeStorageKey() ? true : undefined,
        starterFarmsV244b: starterFarmsDoneKey === homeStorageKey() ? true : undefined
      });
      if (Number.isFinite(+st.coins)) {
        S.lastCoins = +st.coins;
        if (!uid()) lsSet("tl_town_coins", S.lastCoins);
      }
    } catch (_) {}
  }
  function coinsNow() {
    var u = (window.appState || {}).currentUser;
    if (u && Number.isFinite(+u.points)) return +u.points;
    var saved = lsGet("tl_town_coins", null);
    if (saved != null && saved !== "" && Number.isFinite(+saved)) return +saved;
    if (S.lastCoins != null) return S.lastCoins;
    return uid() ? 0 : 200;
  }
  function coinsForHud() {
    var u = (window.appState || {}).currentUser;
    if (u && u.id && u.points != null && Number.isFinite(+u.points)) { S.lastCoins = +u.points; return S.lastCoins; }
    if (S.lastCoins != null) return S.lastCoins;
    if (!u && !hasStoredSession()) { S.lastCoins = coinsNow(); return S.lastCoins; }
    return null; // 49 P0: never show stale localStorage balance before server responds
  }
  function hasStoredSession() {
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k || "")) return true; } } catch (_) {}
    return false;
  }
  function myTier() {
    if (S.tier) return S.tier;
    var id = uid();
    if (id && typeof window.tlMemberTier === "function") {
      try { return window.tlMemberTier(id) || ""; } catch (_) {}
    }
    return "";
  }
  function isVip() {
    var tr = myTier();
    return tr === "y" || tr === "q" || tr === "m";
  }
  function isAnnualVip() {
    return myTier() === "y";
  }
  function isPointsBlocked() {
    var id = uid();
    if (!id) return false;
    if (S.pointsBlocked === true) return true;
    return !!(window.appState && window.appState.tl85PointsBlockedUid === id);
  }
  var COINS_BLOCKED_ZH = "该账号金币受限，暂时不能使用金币";
  var COINS_BLOCKED_EN = "Coins are restricted on this account";
  function annualOnlyPlot(n) {
    return +n === 1;   // 海#1 年费 VIP（SVIP）专用地块
  }
  function openMembership() {
    try { if (typeof window.openMemberModal === "function") window.openMemberModal(); } catch (_) {}
  }
  function normTier(v) {
    if (v === "y" || v === "SVIP") return "y";
    if (v === "q" || v === "VIP+") return "q";
    if (v === "m" || v === "VIP") return "m";
    return "";
  }
  function badgeOf(tier) {
    var tr = normTier(tier);
    return tr === "y" ? "SVIP" : tr === "q" ? "VIP+" : tr === "m" ? "VIP" : "";
  }
  function badgeHtml(tier) {
    var tr = normTier(tier);
    if (!tr) return "";
    if (typeof window.tlMemberBadgeFor === "function") {
      try { return window.tlMemberBadgeFor(tr) || ""; } catch (_) {}
    }
    return "";
  }
  function tierName(tr) {
    tr = normTier(tr);
    return tr === "y" ? t("年度会员", "Annual member") : tr === "q" ? t("季度会员", "Quarterly member") : tr === "m" ? t("月度会员", "Monthly member") : "";
  }
  function figHtml(o, cls) {
    if (!o || (o.gender !== "f" && o.gender !== "m")) return "";
    var g = o.gender, base = (window.CR_ASSET_BASE || "cr/") + "layers_s/";
    if (g === "f" && o.top === "tee" && (o.bot === "khaki" || o.bot === "dshorts")) o = Object.assign({}, o, { top: "dr_plaid", shoe: o.shoe && o.shoe !== "none" ? o.shoe : "white" });
    var dress = typeof o.top === "string" && o.top.indexOf("dr_") === 0;
    var urls = [base + g + "_body.webp"];
    if (!dress && o.bot) urls.push(base + g + "_bot_" + o.bot + ".webp");
    if (o.shoe && o.shoe !== "none") urls.push(base + g + "_shoe_" + o.shoe + ".webp");
    if (o.top) urls.push(base + g + "_top_" + o.top + ".webp");
    if (o.hair && !(g === "m" && o.hair === "buzz")) urls.push(base + g + "_hair_" + o.hair + ".webp");
    var acc = o.acc;
    if (acc && acc !== "none" && /^[a-z0-9_]{1,30}$/.test(acc)) { if (acc === 'angelwings' || acc === 'butterflywings' || acc === 'royalcape') urls.unshift(base + g + "_acc_" + acc + ".webp"); else urls.push(base + g + "_acc_" + acc + ".webp"); }
    return '<span class="tt-fig ' + (cls || "") + '">' + urls.map(function (u) { return '<img alt="" src="' + esc(u) + '" onerror="this.style.visibility=\'hidden\'">'; }).join("") + "</span>";
  }
  function zoneNameOf(n) {
    var z = zoneOfPlot(n);
    return zh() ? ({ bay: "海景湾", market: "中心商业街", forest: "森林溪谷", hill: "山丘庄园" }[z] || "小镇") : ({ bay: "Seaview Bay", market: "Central Market Street", forest: "Forest Valley", hill: "Hilltop Garden" }[z] || "Town");
  }

  /* ---------------- Owner profile card (occupied house) ---------------- */
  function showOwnerCard(plotId, srvPlot, uiPlot) {
    var mine = !!(S.myPlot && +S.myPlot.plot_no === plotId);
    var row = srvPlot || {};
    var ownerId = row.owner_id || (mine ? uid() : null);
    var real = !!(ownerId && String(ownerId).indexOf("sim-") !== 0 && ownerId !== "local-me");
    var name = mine ? meName() : (row.owner_name || (uiPlot && uiPlot.owner) || t("邻居", "Neighbor"));
    var demoPlot = null;
    try { demoPlot = ((window.TownApp.getState() || {}).plots || []).filter(function (q) { return q.id === plotId; })[0] || null; } catch (_) {}
    var tier = mine ? myTier() : (row.owner_tier || (real && window.tlMemberTier ? (function () { try { return window.tlMemberTier(ownerId) || ""; } catch (_) { return ""; } })() : "") || (demoPlot && demoPlot.ownerTier) || "");
    var outfit = mine ? resolveChatOutfit() : (row.owner_outfit || null);
    var isFriend = real && (S.friends || []).some(function (f) { return f && String(f.id) === String(ownerId); });
    var fig = figHtml(outfit) || '<span class="tt-fig tt-fig-txt">' + esc(String(name)[0] || "?") + "</span>";
    var html =
      '<div class="tt-prof">' +
        '<div class="tt-prof-fig">' + fig + "</div>" +
        '<div class="tt-prof-main">' +
          '<div class="tt-prof-name"><b>' + esc(name) + "</b>" + (mine ? '<span class="tt-prof-me">' + t("我", "Me") + "</span>" : "") + badgeHtml(tier) + "</div>" +
          '<div class="tt-prof-sub">' + (tierName(tier) || t("普通用户", "Regular user")) + "</div>" +
          '<div class="tt-prof-sub">🏡 ' + t("第", "District ") + S.district + t("区", "") + " · " + esc(zoneNameOf(plotId)) + " · " + ({ bay: "海", market: "商", forest: "溪", hill: "山" }[zoneOfPlot(plotId)] || "") + "#" + plotId +
            (vipPrime(plotId) ? " " + t("会员庄园", "Member estate") : " " + t("住宅", "House")) + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="row tt-prof-acts">' +
        '<button type="button" class="tt-btn pri" data-tt="profyard" data-plot="' + plotId + '">' + (mine ? t("进入我的家园", "Enter my home") : t("进入TA的家园", "Visit their home")) + "</button>" +
        (!mine && real && uid() && !isFriend ? '<button type="button" class="tt-btn" data-tt="proffriend" data-u="' + esc(ownerId) + '">＋ ' + t("加好友", "Add friend") + "</button>" : "") +
        (!mine && isFriend ? '<span class="tt-prof-friend">👥 ' + t("已是好友", "Friends") + "</span>" : "") +
        '<button type="button" class="tt-btn" data-tt="close">' + t("关闭", "Close") + "</button>" +
      "</div>";
    openSheet(html);
    S.profTarget = { plotId: plotId, row: row, uiPlot: uiPlot, mine: mine };
  }
  function outfitCacheKey() {
    return "tl_town_chat_outfit_" + (uid() || "guest");
  }
  function normChatOutfit(o) {
    if (!o || (o.gender !== "f" && o.gender !== "m")) return null;
    try {
      if (window.TLChat && window.TLChat._t && typeof window.TLChat._t.normOutfit === "function") {
        return window.TLChat._t.normOutfit(o);
      }
    } catch (_) {}
    var g = o.gender;
    var okSlug = function (v) { return typeof v === "string" && /^[a-z0-9_]{1,32}$/.test(v); };
    return {
      gender: g,
      hair: okSlug(o.hair) ? o.hair : (g === "f" ? "bob" : "buzz"),
      top: okSlug(o.top) ? o.top : (g === "f" ? "dr_plaid" : "tee_yellow"),
      bot: okSlug(o.bot) ? o.bot : (g === "f" ? "dshorts" : "khaki"),
      shoe: okSlug(o.shoe) ? o.shoe : "white",
      acc: okSlug(o.acc) ? o.acc : "none"
    };
  }
  function defaultChatOutfit() {
    return { gender: "f", hair: "bob", top: "dr_plaid", bot: "dshorts", shoe: "white" };
  }
  function resolveChatOutfit() {
    try {
      if (window.__tlSavedChatOutfit) {
        var ns = normChatOutfit(window.__tlSavedChatOutfit);
        if (ns) { S.chatOutfit = ns; return ns; }
      }
    } catch (_) {}
    if (S.chatOutfit) {
      var n0 = normChatOutfit(S.chatOutfit);
      if (n0) return n0;
    }
    try {
      var crMe = window.TLChat && window.TLChat._t && window.TLChat._t.S && window.TLChat._t.S.me;
      if (crMe && crMe.outfit) {
        var n1 = normChatOutfit(crMe.outfit);
        if (n1) { S.chatOutfit = n1; return n1; }
      }
    } catch (_) {}
    var cached = lsGet(outfitCacheKey(), null) || lsGet("tl_chat_outfit_v1_" + (uid() || "guest"), null) || lsGet("tl_chat_outfit_v1_last", null);
    var n2 = normChatOutfit(cached);
    if (n2) { S.chatOutfit = n2; return n2; }
    return defaultChatOutfit();
  }
  function petRecordToTownPet(pet) {
    if (!pet || !pet.species) return null;
    var sp = String(pet.species);
    var st = String(pet.stage || "young");
    var src = "";
    try { if (typeof window.petImageSrc === "function") src = window.petImageSrc(sp, st) || ""; } catch (_) {}
    if (!src) src = "pets3d/pet-" + sp + "-" + st + ".webp";
    return { species: sp, stage: st, name: pet.name || "", src: src };
  }
  function resolveMyPet() {
    if (S.myPet && S.myPet.src) return S.myPet;
    var rec = null;
    try {
      if (typeof window.currentPetRecord === "function") rec = window.currentPetRecord();
      else if (window.appState && window.appState.petStatus) rec = window.appState.petStatus.pet || null;
    } catch (_) {}
    return petRecordToTownPet(rec);
  }
  function zoneOfPlot(n) {
    n = +n;
    if (n >= 1 && n <= 6) return "bay";
    if (n >= 7 && n <= 12) return "market";
    if ((n >= 13 && n <= 18) || (n >= 25 && n <= 30)) return "forest";
    return "hill";
  }
  function vipPrime(n) {
    n = +n;
    return (n >= 1 && n <= 4) || n === 23 || n === 24;   // 海景湾 #1–#4 都是 VIP
  }
  function sbClient() {
    return window.sb || window.supabaseClient || (window.appState && window.appState.sb) || null;
  }
  function rpc(name, args) {
    var sb = sbClient();
    if (!sb || typeof sb.rpc !== "function") return Promise.reject(new Error("no_supabase"));
    return Promise.resolve(sb.rpc(name, args || {})).then(function (r) {
      if (r && r.error) throw r.error;
      return r ? r.data : null;
    });
  }
  function toast(msg) {
    if (window.TownApp && typeof window.TownApp.toast === "function") {
      window.TownApp.toast(msg);
      return;
    }
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function setCls(c, on) { document.body.classList.toggle(c, !!on); if (c === "tltown-on") document.documentElement.classList.toggle(c, !!on); }

  function claimErrorText(code) {
    if (code === "vip_required") return t("VIP 庄园仅限会员入住", "VIP estates require membership");
    if (code === "annual_vip_only") return t("海#1 是年费 VIP 专用地块，升级年费会员即可入住", "Bay #1 is reserved for Annual VIP (SVIP) members");
    if (code === "plot_taken") return t("这块地刚刚被别人抢先啦", "This plot was just claimed");
    if (code === "already_has_plot") return t("你已经有家啦，可以用搬家券搬家", "You already have a home; use a voucher to move");
    if (code === "need_voucher") return t("搬家需要 1 张搬家券（可在小镇商店购买）", "Moving requires 1 relocation voucher");
    if (code === "login_required") return t("请先登录后再认领地块", "Please log in first");
    if (code === "district_full") return t("当前街区已满", "This district is full");
    return t("操作未完成，请稍后再试", "Action failed, please try again");
  }

  /* ---------------- Build DOM containers ---------------- */
  function build() {
    if (S.built) return;
    S.built = true;

    var root = $("tlTown");
    if (!root) {
      root = document.createElement("div");
      root.id = "tlTown";
      root.hidden = true;
      document.body.appendChild(root);
    }

    if (window.TLMiaTown && typeof window.TLMiaTown.mount === "function") {
      window.TLMiaTown.mount(root);
    if (window.TownApp) window.TownApp.saveLocalHome = saveLocalHome;
    }

    if (!$("ttBackStreet")) {
      var back = document.createElement("button");
      back.id = "ttBackStreet";
      back.type = "button";
      back.className = "tt-glass";
      back.hidden = true;
      back.textContent = "← 返回小镇";
      back.addEventListener("click", function () { leaveYard(false); });
      document.body.appendChild(back);
    }

    if (!$("ttYard")) {
      var yard = document.createElement("div");
      yard.id = "ttYard";
      yard.className = "tt-yard";
      yard.hidden = true;
      yard.addEventListener("click", onOverlayAction);
      document.body.appendChild(yard);
    }

    if (!$("ttCafe")) {
      var cafe = document.createElement("div");
      cafe.id = "ttCafe";
      cafe.className = "tt-cafe";
      cafe.hidden = true;
      cafe.innerHTML =
        '<img class="bg" src="town/img/cafe-interior.webp" alt="">' +
        '<div id="ttCafeCast" class="cast"></div>' +
        '<div id="ttCafeDlg" class="dlg tt-glass"></div>';
      cafe.addEventListener("click", onOverlayAction);
      document.body.appendChild(cafe);
    }

    if (!$("ttSheet")) {
      var sheet = document.createElement("div");
      sheet.id = "ttSheet";
      sheet.className = "tt-sheet tt-glass";
      sheet.hidden = true;
      sheet.addEventListener("click", onOverlayAction);
      document.body.appendChild(sheet);
    }

    wireTownApp();
  }

  function openSheet(html) {
    var el = $("ttSheet");
    if (!el) return;
    el.innerHTML = html;
    el.hidden = false;
    if (window.TownApp && window.TownApp.setPaused) window.TownApp.setPaused(true);
  }
  function closeSheet() {
    var el = $("ttSheet");
    if (el) { el.hidden = true; el.innerHTML = ""; }
    if (window.TownApp && window.TownApp.setPaused && !S.cafe) window.TownApp.setPaused(false);
  }

  /* ---------------- Push state into Mia's TownApp ---------------- */
  function syncToTownApp(opts) {
    if (!window.TownApp || typeof window.TownApp.setState !== "function") return;
    opts = opts || {};
    var savedOutfit = lsGet("tl_town_outfit_mia", null);
    var tr = myTier();
    var myPlayer = {
      name: meName(),
      tier: tr,
      badge: badgeOf(tr),
      coins: coinsForHud(),
      pointsBlocked: isPointsBlocked(),
      chatOutfit: resolveChatOutfit(),
      pet: resolveMyPet()
    };
    if (savedOutfit && savedOutfit.outfit) myPlayer.outfit = savedOutfit.outfit;
    if (savedOutfit && [0, 1, 2].indexOf(savedOutfit.hairStyle) >= 0) myPlayer.hairStyle = savedOutfit.hairStyle;

    var homePayload = {
      membership: isVip() ? "member" : "normal"
    };
    if (S.homeHydrated && S.homeHydratedKey !== homeStorageKey()) S.homeHydrated = false;
    if (!S.homeHydrated) {
      S.homeHydrated = true;
      S.homeHydratedKey = homeStorageKey();
      var savedHome = loadLocalHome();
      if (savedHome) {
        Object.keys(savedHome).forEach(function (k) {
          if (k === "market" || k === "basket" || k === "theme") return; // server-authoritative via town_yard_state
          if (savedHome[k] != null) homePayload[k] = savedHome[k];
        });
      }
      homePayload.membership = isVip() ? "member" : "normal";
    }
    if (S.yardState && S.yardState.ok) {
      homePayload.basket = Array.isArray(S.yardState.basket) ? S.yardState.basket : [];
      homePayload.invitedFriends = +S.yardState.invitedFriends || 0;
      homePayload.market = {
        myListings: Array.isArray(S.yardState.myListings) ? S.yardState.myListings : [],
        listings: Array.isArray(S.yardState.listings) ? S.yardState.listings : []
      };
    }
    var livePetRec = null;
    try {
      livePetRec = (typeof window.currentPetRecord === "function" ? window.currentPetRecord() : null) ||
        (window.appState && window.appState.petStatus && window.appState.petStatus.pet) || null;
    } catch (_) {}
    var meId = uid();
    if (livePetRec && !(livePetRec.id && livePetRec.created_at && meId && String(livePetRec.user_id || '') === String(meId))) livePetRec = null;
    if ((S.myPet && S.myPet.src && S.myPet.name) || livePetRec) {
      var petPatch = {
        adopted: true,
        name: (livePetRec && livePetRec.name) || (S.myPet && S.myPet.name) || ""
      };
      if (S.myPet && S.myPet.src) petPatch.src = S.myPet.src;
      else if (livePetRec && livePetRec.species) {
        petPatch.src = "pets3d/pet-" + livePetRec.species + "-" + (livePetRec.stage || "baby") + ".webp";
      }
      if (livePetRec && livePetRec.fullness != null && isFinite(+livePetRec.fullness)) {
        petPatch.satiety = Math.max(0, Math.min(100, Math.round(+livePetRec.fullness)));
      }
      homePayload.pet = Object.assign({}, homePayload.pet || {}, petPatch);
    } else {
      homePayload.pet = { adopted: false, name: "", src: "" };
    }
    if (Array.isArray(S.friends) && S.friends.length) {
      var realFriends = S.friends.filter(function (f) {
        var nm = f && (f.username || f.friend_name || f.display_name || f.name || "");
        return !(typeof window.tlIsTestUsername === "function" && window.tlIsTestUsername(nm));
      });
      homePayload.visitors = realFriends.slice(0, 20).map(function (f) {
        var nm = f.username || f.friend_name || f.display_name || f.name || t("好友", "Friend");
        var fTier = normTier(f.tier || (f.user_id && window.tlMemberTier ? window.tlMemberTier(f.user_id) : ""));
        return {
          id: String(f.user_id || nm),
          name: nm,
          tier: fTier,
          badge: badgeOf(fTier),
          zone: "center",
          outfit: "#58b368",
          time: t("最近来访", "Recent"),
          message: t("来院子里看看你啦", "Stopped by your yard"),
          unread: false
        };
      });
    }

    var payload = {
      silent: opts.silent !== false,
      districtNo: S.district,
      myPlotId: S.myPlot ? +S.myPlot.plot_no : null,
      myHome: S.myPlot && S.myPlot.plot_no ? { zoneId: S.myPlot.zone || zoneOfPlot(S.myPlot.plot_no), plotId: +S.myPlot.plot_no } : null,
      showUnhomedPrompt: !!(S.plotLoaded && !(S.myPlot && S.myPlot.plot_no)),
      myPlayer: myPlayer,
      home: homePayload
    };

    if (S.backend && Array.isArray(S.plots) && S.plots.length) {
      var byNo = {};
      S.plots.forEach(function (r) { byNo[+r.plot_no] = r; });
      var mapped = [];
      for (var i = 1; i <= 30; i++) {
        var row = byNo[i];
        if (row && row.owner_id) {
          mapped.push({
            id: i,
            occupied: true,
            owner: row.owner_name || (String(row.owner_id) === String(uid()) ? meName() : t("邻居", "Neighbor")),
            ownerTier: row.owner_tier || (String(row.owner_id) === String(uid()) ? myTier() : "")
          });
        } else {
          mapped.push({ id: i, occupied: false, owner: null });
        }
      }
      payload.plots = mapped;
    }

    if (typeof window.TownApp.isVisiting === "function" && window.TownApp.isVisiting()) { delete payload.home; delete payload.myHome; }
    window.TownApp.setState(payload);
    var cn = $("coinNum") || document.querySelector("#tlTown #coinNum");
    if (cn && payload.myPlayer.coins == null) cn.textContent = "…";
  }

  function refreshPlots(force) {
    if (!uid()) return Promise.resolve();
    var now = Date.now();
    if (!force && (document.hidden || now - S.lastPlotFetch < 30000)) return Promise.resolve();
    S.lastPlotFetch = now;
    return rpc("town_list_plots", { p_district_no: S.district }).then(function (rows) {
      if (Array.isArray(rows)) {
        S.backend = true;
        S.plots = rows;
        var me = uid();
        if (me) {
          var mine = rows.filter(function (r) { return r.owner_id && String(r.owner_id) === String(me); })[0];
          if (mine) S.myPlot = mine;
        }
        syncToTownApp({ silent: true });
      }
    }).catch(function () {});
  }

  function loadState(force) {
    var nowLs = Date.now();
    var curUid = uid() || "";
    if (!force && S.lastStateLoad && S.lastStateLoadUid === curUid && nowLs - S.lastStateLoad < 30000) { syncToTownApp({ silent: true }); return; }
    S.vouchers = lsGet("tl_town_vouchers", 0) || 0;
    S.seeds = lsGet("tl_town_seeds", 0) || 0;
    var used = lsGet("tl_town_ai_" + aucklandDay(), 0) || 0;
    S.aiLeft = Math.max(0, 3 - used);
    if (!curUid) {
      if (hasStoredSession()) {
        S.plotLoaded = false;
        syncToTownApp({ silent: true });
        if (!S._authRetryTimer) {
          S._authRetryTimer = setTimeout(function () {
            S._authRetryTimer = null;
            if (S.open && !S.plotLoaded) loadState(true);
          }, 400);
        }
        return;
      }
      S.lastStateLoad = nowLs;
      S.lastStateLoadUid = "";
      var localMine = lsGet("tl_town_my_plot", null);
      if (localMine && localMine.plot_no) S.myPlot = localMine;
      S.plotLoaded = true;
      S.chatOutfitLoaded = true;
      syncToTownApp({ silent: true });
      return;
    }
    S.lastStateLoad = nowLs;
    S.lastStateLoadUid = curUid;
    S.plotLoaded = false;
    S.tierLoaded = false;
    syncToTownApp({ silent: true });
    rpc("tl85_my_points_status").then(function (st) {
      S.pointsBlocked = !!(st && st.points_blocked);
      if (S.pointsBlocked && window.appState) window.appState.tl85PointsBlockedUid = uid();
      syncToTownApp({ silent: true });
    }).catch(function () {});
    rpc("my_membership_status").then(function (d) {
      S.tierLoaded = true;
      if (d && (d.period || d.tier)) {
        S.tier = normTier(d.period || d.tier) || d.period || d.tier;
      }
      syncToTownApp({ silent: true });
    }).catch(function () { S.tierLoaded = true; });
    rpc("town_vip_grace").catch(function () {});
    S.plotLoadPromise = rpc("town_bootstrap").then(function (d) {
      if (d && d.ok) {
        S.backend = true;
        if (d.my_plot && d.my_plot.plot_no) S.myPlot = d.my_plot;
      }
      return refreshPlots(true);
    }).then(function () {
      S.plotLoaded = true;
      syncToTownApp({ silent: true });
    }).catch(function () {
      S.plotLoaded = true;
      syncToTownApp({ silent: true });
    });
    rpc("farm_friends").then(function (rows) {
      if (Array.isArray(rows)) S.friends = rows;
    }).catch(function () {});
    rpc("town_owner_pet", { p_owner_id: uid() }).then(function (pr) {
      if (pr && pr.adopted && pr.name) {
        var psrc = pr.species ? ("pets3d/pet-" + pr.species + "-" + (pr.stage || "baby") + ".webp") : "";
        S.myPet = { name: pr.name, src: psrc, satiety: pr.fullness != null ? +pr.fullness : 80 };
        if (window.TownApp && typeof window.TownApp.setState === "function" && !(typeof window.TownApp.isVisiting === "function" && window.TownApp.isVisiting())) {
          window.TownApp.setState({ silent: true, home: { pet: { adopted: true, name: pr.name, src: psrc, satiety: S.myPet.satiety } } });
        }
      } else {
        S.myPet = null;
        if (window.TownApp && typeof window.TownApp.setState === "function" && !(typeof window.TownApp.isVisiting === "function" && window.TownApp.isVisiting())) {
          window.TownApp.setState({ silent: true, home: { pet: { adopted: false, name: "", src: "" } } });
        }
      }
    }).catch(function () {});
    /* t269b N3: crop timers follow the server ready_at, so time spent away from the yard still counts */
    (function () {
      var sb = sbClient();
      var me = uid();
      if (!sb || !me || typeof sb.from !== "function") return;
      Promise.resolve(sb.from("town_yard_plots").select("plot_idx,seed_key,ready_at").eq("user_id", me)).then(function (res) {
        if (!res || res.error || !Array.isArray(res.data)) return;
        if (!window.TownApp || typeof window.TownApp.getState !== "function" || typeof window.TownApp.setState !== "function") return;
        if (typeof window.TownApp.isVisiting === "function" && window.TownApp.isVisiting()) return;
        var st = window.TownApp.getState();
        var plots = st && st.home && Array.isArray(st.home.plots) ? st.home.plots.map(function (pl) { return Object.assign({}, pl); }) : null;
        if (!plots) return;
        var byIdx = {};
        res.data.forEach(function (r) { byIdx[+r.plot_idx] = r; });
        var changed = false;
        plots.forEach(function (pl, i) {
          var r = byIdx[i];
          if (r && r.ready_at) {
            var ready = Date.parse(r.ready_at);
            if (!Number.isFinite(ready)) return;
            var status = ready <= Date.now() ? "mature" : "growing";
            if (pl.status !== status || pl.seedKey !== r.seed_key || pl.readyAt !== ready) changed = true;
            pl.status = status; pl.seedKey = r.seed_key; pl.readyAt = ready;
          } else if ((pl.status === "growing" || pl.status === "mature") && pl.seedKey) {
            pl.status = "empty"; delete pl.seedKey; delete pl.readyAt; delete pl.remainingSec; changed = true;
          }
        });
        if (changed) {
          window.TownApp.setState({ silent: true, home: { plots: plots } });
          saveLocalHome();
        }
      }).catch(function () {});
    })();
    rpc("town_yard_state").then(function (ys) {
      if (ys && ys.ok) {
        S.yardState = ys;
        if (ys.points != null && Number.isFinite(+ys.points)) {
          S.lastCoins = +ys.points;
          if (window.appState && window.appState.currentUser) window.appState.currentUser.points = +ys.points;
        }
        if (window.TownApp && typeof window.TownApp.setState === "function") {
          var ysPayload = {
            silent: true,
            home: {
              basket: Array.isArray(ys.basket) ? ys.basket : [],
              invitedFriends: +ys.invitedFriends || 0,
              market: {
                myListings: Array.isArray(ys.myListings) ? ys.myListings : [],
                listings: Array.isArray(ys.listings) ? ys.listings : []
              }
            }
          };
          if (ys.points != null && Number.isFinite(+ys.points)) {
            ysPayload.coins = +ys.points;
            ysPayload.myPlayer = { coins: +ys.points };
            var cnEl = $("coinNum") || document.querySelector("#tlTown #coinNum");
            var hcnEl = $("homeCoinNum") || document.querySelector("#tlTown #homeCoinNum");
            var fmtC = (+ys.points).toLocaleString("en-NZ");
            if (cnEl) cnEl.textContent = fmtC;
            if (hcnEl) hcnEl.textContent = fmtC;
          }
          window.TownApp.setState(ysPayload);
        }
      }
    }).catch(function () {});
    rpc("dress_get_state").then(function (r) {
      S.chatOutfitLoaded = true;
      if (r && r.points != null && window.appState && window.appState.currentUser) {
        window.appState.currentUser.points = +r.points;
      }
      var o = r && (r.outfit || r.saved || (r.gender ? r : null));
      var norm = normChatOutfit(o);
      if (norm) {
        S.chatOutfit = norm;
        lsSet(outfitCacheKey(), S.chatOutfit);
      }
      syncToTownApp({ silent: true });
    }).catch(function () {
      S.chatOutfitLoaded = true;
      syncToTownApp({ silent: true });
    });
    if (!resolveMyPet()) {
      var rid = (window.appState && window.appState.currentRoomId) || null;
      rpc("get_my_pet", { p_room_id: rid }).then(function (d) {
        if (d && d.pet && d.pet.species) {
          S.myPet = petRecordToTownPet(d.pet);
        }
        if (d && d.points != null && window.appState && window.appState.currentUser && window.appState.currentUser.points == null) {
          window.appState.currentUser.points = +d.points;
        }
        syncToTownApp({ silent: true });
      }).catch(function () {});
    }
  }

  /* ---------------- Claim / Move Plot ---------------- */
  function claimPlot(plotNo, moving) {
    plotNo = +plotNo;
    if (annualOnlyPlot(plotNo) && myTier() && !isAnnualVip()) {   // 档位未知时交给后端 annual_vip_only 判定
      toast(claimErrorText("annual_vip_only"));
      openMembership();
      return;
    }
    if (vipPrime(plotNo) && !isVip()) {
      toast(claimErrorText("vip_required"));
      return;
    }
    function applyLocal() {
      S.myPlot = { plot_no: plotNo, zone: zoneOfPlot(plotNo), vip_prime: vipPrime(plotNo), owner_id: uid() || "local-me", owner_name: meName() };
      lsSet("tl_town_my_plot", S.myPlot);
      if (window.TownApp) {
        window.TownApp.setState({
          silent: true,
          myPlotId: plotNo,
          myHome: { zoneId: zoneOfPlot(plotNo), plotId: plotNo },
          plots: [{ id: plotNo, occupied: true, owner: meName() }]
        });
      }
      toast(t("入住成功！欢迎来到 #" + plotNo, "Moved into #" + plotNo));
    }
    if (uid() && !S.backend) {
      // 后端尚未就绪：先拉一次真实地块数据，再按真实状态入住，避免只存在本地
      rpc("town_bootstrap").then(function (d) {
        if (d && d.ok) {
          S.backend = true;
          if (d.my_plot && d.my_plot.plot_no) { S.myPlot = d.my_plot; syncToTownApp({ silent: true }); }
        }
        if (S.backend) claimPlot(plotNo, moving && !!(S.myPlot && S.myPlot.plot_no));
        else toast(claimErrorText("error"));
      }).catch(function () { toast(claimErrorText("error")); });
      return;
    }
    if (!uid()) {
      if (hasStoredSession()) { toast(t("正在加载你的小镇数据，请稍后再点一次", "Loading your Town data, please tap again in a moment")); return; }
      applyLocal();
      return;
    }
    var fn = moving ? "town_move_plot" : "town_claim_plot";
    rpc(fn, { p_district_no: S.district, p_plot_no: plotNo }).then(function (r) {
      if (!r || r.ok === false) {
        toast(claimErrorText(r && r.error));
        if (r && (r.error === "annual_vip_only" || r.error === "vip_required")) openMembership();
        return;
      }
      S.myPlot = (r.plot && r.plot.plot_no) ? r.plot : { plot_no: plotNo, zone: zoneOfPlot(plotNo), vip_prime: vipPrime(plotNo), owner_id: uid(), owner_name: meName() };
      syncToTownApp({ silent: true });
      refreshPlots(true);
      toast(moving ? t("搬家成功！新家 #" + plotNo, "Moved to #" + plotNo) : t("入住成功！#" + plotNo + " 是你的新家", "Claimed #" + plotNo));
    }).catch(function () {
      toast(claimErrorText("error"));
    });
  }

  function handleNeedHome() {
    var proceed = function () {
      if (S.myPlot && S.myPlot.plot_no) {
        syncToTownApp({ silent: true });
        if (window.TownApp && typeof window.TownApp.enterHome === "function") {
          window.TownApp.enterHome();
          return;
        }
      }
      if (window.TownApp && typeof window.TownApp.pickFreePlot === "function") {
        window.TownApp.pickFreePlot();
        return;
      }
      toast(t("点击任意空地即可免费安家", "Tap any empty plot to move in for free"));
    };
    if (uid()) {
      if (S.myPlot && S.myPlot.plot_no) { proceed(); return; }
      if (!S.plotLoaded) {
        if (!S.plotLoadPromise) loadState(true);
        if (S.plotLoadPromise) { S.plotLoadPromise.then(proceed, proceed); return; }
      }
    } else if (hasStoredSession()) {
      toast(t("正在加载你的家园数据，请稍候…", "Loading your home data…"));
      return;
    }
    proceed();
  }

  /* ---------------- Yard Integration (Farm) ---------------- */
  function hideTownForFarm() {
    var town = $("tlTown");
    if (town) {
      town.hidden = true;
      town.style.display = "none";
      town.style.pointerEvents = "none";
    }
    if (window.TownApp && window.TownApp.setActive) window.TownApp.setActive(false);
    setCls("tltown-yard-farm", true);
  }
  function showTownAfterFarm() {
    var town = $("tlTown");
    if (town && S.open) {
      town.hidden = false;
      town.style.display = "";
      town.style.pointerEvents = "";
      if (window.TownApp && window.TownApp.setActive) window.TownApp.setActive(true);
    }
    setCls("tltown-yard-farm", false);
  }

  function ownerIsMember(owner, plotNo) {
    var tier = normTier((owner && (owner.owner_tier || owner.tier)) || "");
    if (!tier && owner && owner.owner_id && window.tlMemberTier) {
      try { tier = normTier(window.tlMemberTier(owner.owner_id) || ""); } catch (_) {}
    }
    return !!(plotNo && vipPrime(plotNo)) || !!tier;
  }
  function visitOtherHome(owner, plot) {
    owner = owner || {}; plot = plot || owner || {};
    var ownerId = owner.owner_id || plot.owner_id || null;
    var plotNo = +(plot.plot_no || owner.plot_no || plot.plotId || 0) || null;
    if (!plotNo && ownerId) {
      var found = (S.plots || []).filter(function (p) { return p.owner_id && String(p.owner_id) === String(ownerId); })[0];
      if (found) { plotNo = +found.plot_no; if (!owner.owner_tier) owner = Object.assign({}, owner, { owner_tier: found.owner_tier }); }
    }
    var name = owner.owner_name || plot.owner_name || owner.name || t("邻居", "Neighbor");
    if (ownerId && uid() && String(ownerId) === String(uid())) {
      if (window.TownApp && typeof window.TownApp.enterHome === "function") { syncToTownApp({ silent: true }); window.TownApp.enterHome(); }
      return;
    }
    if (window.TownApp && typeof window.TownApp.visitHome === "function") {
      window.TownApp.visitHome({
        ownerId: ownerId,
        name: name,
        plotId: plotNo,
        zone: plotNo ? zoneOfPlot(plotNo) : (plot.zone || owner.zone || "bay"),
        membership: ownerIsMember(owner, plotNo) ? "member" : "normal",
        pet: { adopted: false, name: "", src: "" }
      });
      if (ownerId && uid()) {
        rpc("town_owner_pet", { p_owner_id: ownerId }).then(function (pr) {
          if (!window.TownApp || typeof window.TownApp.isVisiting !== "function" || !window.TownApp.isVisiting()) return;
          if (pr && pr.adopted && pr.name) {
            var psrc = pr.species ? ("pets3d/pet-" + pr.species + "-" + (pr.stage || "baby") + ".webp") : "";
            window.TownApp.setState({ silent: true, home: { pet: { adopted: true, name: pr.name, src: psrc, satiety: pr.fullness != null ? +pr.fullness : 80 } } });
          } else {
            window.TownApp.setState({ silent: true, home: { pet: { adopted: false, name: "", src: "" } } });
          }
        }).catch(function () {});
      }
      return;
    }
  }
  function visitHomeByUser(id, name) {
    var plot = (S.plots || []).filter(function (p) { return p.owner_id && String(p.owner_id) === String(id); })[0];
    var owner = plot ? Object.assign({}, plot) : { owner_id: id, owner_name: name || t("邻居", "Neighbor") };
    if (!owner.owner_name) owner.owner_name = name || t("邻居", "Neighbor");
    if (!S.open) show();
    if (id && uid() && String(id) === String(uid())) { enterYard(null, S.myPlot || null); return; }
    visitOtherHome(owner, owner);
  }

  function enterYard(owner, plot) {
    var mine = !owner;
    if (owner && owner.owner_id && uid() && String(owner.owner_id) === String(uid())) mine = true;
    if (!mine && window.TownApp && typeof window.TownApp.visitHome === "function") {
      visitOtherHome(owner, plot);
      return;
    }
    if (mine && window.TownApp && typeof window.TownApp.enterHome === "function") {
      syncToTownApp({ silent: true });
      window.TownApp.enterHome();
      return;
    }
    S.yard = true;
    S.yardOwner = owner || null;
    setCls("tltown-yard", true);
    var mine = !owner;
    var back = $("ttBackStreet");
    if (back) {
      back.hidden = false;
      back.textContent = mine ? "← 返回小镇" : "← 返回街道";
    }
    var logged = !!uid();
    var farm = $("tlFarm");
    if (logged && window.tlFarm) {
      try {
        if (owner && owner.owner_id && String(owner.owner_id) !== String(uid()) && String(owner.owner_id).indexOf("sim-") !== 0 && owner.owner_id !== "local-me") {
          window.tlFarm.visit(owner.owner_id);
        } else if (window.tlFarm.reload) {
          window.tlFarm.reload();
        }
      } catch (_) {}
      farm = $("tlFarm");
      if (farm) { farm.hidden = false; farm.style.zIndex = "90"; farm.style.display = "block"; }
      hideTownForFarm();
      return;
    }
    if (farm) farm.hidden = true;
    showDemoYard(plot || { zone: S.zone, owner_name: meName() });
  }

  function showDemoYard(plot) {
    var yard = $("ttYard");
    if (!yard) return;
    var zKey = (plot && plot.zone) || S.zone || "bay";
    var bgMap = { bay: "town/img/yard-ocean.webp", market: "town/img/yard-market.webp", forest: "town/img/yard-forest.webp", hill: "town/img/yard-hill.webp" };
    var yardBg = bgMap[zKey] || bgMap.bay;
    var ownerLabel = (plot && plot.owner_name) || meName();
    yard.hidden = false;
    yard.classList.remove("tt-in");
    void yard.offsetWidth;
    yard.classList.add("tt-in");
    yard.innerHTML =
      '<img class="bg" src="' + yardBg + '" alt="">' +
      '<div class="tt-yard-hud"><div class="tt-pill tt-glass">' + esc(ownerLabel) + " 的院子" + (plot && plot.vip_prime ? " · " + badgeHtml("m") + " 庄园" : "") + "</div></div>" +
      '<img src="pets3d/pet-kiwi-young.webp" alt="kiwi" style="position:absolute;left:60%;top:50%;width:76px;pointer-events:none">' +
      '<div class="tt-yard-acts">' +
      '<button type="button" data-tt="feedkiwi">喂宠物</button>' +
      '<button type="button" data-tt="water">帮浇水</button>' +
      '<button type="button" data-tt="like">❤️ 点赞</button>' +
      "</div>";
  }

  function leaveYard(instant) {
    if (!S.yard && !instant) return;
    S.yard = false;
    S.yardOwner = null;
    setCls("tltown-yard", false);
    var back = $("ttBackStreet"); if (back) back.hidden = true;
    var farm = $("tlFarm"); if (farm) { farm.hidden = true; farm.style.zIndex = ""; farm.style.display = ""; }
    var yard = $("ttYard"); if (yard) { yard.hidden = true; yard.innerHTML = ""; yard.classList.remove("tt-in"); }
    try { if (window.tlFarm && window.tlFarm.house) window.tlFarm.house(false); } catch (_) {}
    syncToTownApp({ silent: true });
    showTownAfterFarm();
  }

  /* ---------------- Qiqi Language Cafe ---------------- */
  function openCafe(role) {
    S.cafe = true;
    try {
      lsSet("tl_town_daily_done_" + aucklandDay(), true);
      if (window.tlLifePano && typeof window.tlLifePano.markDaily === "function") window.tlLifePano.markDaily("town");
    } catch (_) {}
    var cafe = $("ttCafe");
    if (!cafe) return;
    cafe.hidden = false;
    if (window.TownApp && window.TownApp.setPaused) window.TownApp.setPaused(true);
    cafe.classList.remove("tt-in"); void cafe.offsetWidth; cafe.classList.add("tt-in");
    var cast = $("ttCafeCast");
    if (cast) {
      var meFig = figHtml(resolveChatOutfit(), "tt-cafe-av") || '<span class="tt-cafe-fallback">' + esc(String(meName())[0] || "我") + "</span>";
      cast.innerHTML =
        '<div class="tt-person"><div class="tt-cafe-fig">' + meFig + '</div><div class="nm">' + esc(meName()) + "</div></div>" +
        '<div class="tt-person"><div class="tt-cafe-fig"><img class="tt-cafe-qiqi" src="img/life/qiqi-avatar.png" alt="Qiqi"></div><div class="nm">Qiqi</div></div>';
    }
    startDialog(role || "cafe");
  }
  function closeCafe() {
    S.cafe = false;
    var cafe = $("ttCafe");
    if (cafe) { cafe.hidden = true; cafe.classList.remove("tt-in"); }
    if (window.TownApp && window.TownApp.setPaused) window.TownApp.setPaused(false);
    S.dialog = null;
    clearInterval(S.cafeTick); S.cafeTick = null;
  }
  function startDialog(role) {
    if (!isVip() && S.aiLeft <= 0) {
      $("ttCafeDlg").innerHTML =
        "<p>" + t("今天的免费口语次数用完了。开通会员可无限练习。", "Free chats used up today.") + "</p>" +
        '<div class="row"><button type="button" class="tt-btn gold" data-tt="vipup">了解会员</button>' +
        '<button type="button" class="tt-btn" data-tt="leavecafe">离开</button></div>';
      return;
    }
    S.dialog = { role: role, i: 0, lines: DIALOGS[role] || DIALOGS.cafe, started: false, rewarded: false };
    S.cafeLeft = 180;
    if (!isVip()) {
      S.aiLeft -= 1;
      var k = "tl_town_ai_" + aucklandDay();
      lsSet(k, (lsGet(k, 0) || 0) + 1);
      if (uid()) rpc("town_ai_use", { p_kind: "chat" }).catch(function () {});
    }
    paintDialog();
  }
  function paintDialog() {
    var d = S.dialog;
    var dlg = $("ttCafeDlg");
    if (!d || !dlg) return;
    if (!d.started) {
      dlg.innerHTML =
        "<p><b>Qiqi 语言咖啡馆 · 3 句新西兰生活口语</b></p>" +
        "<p>" + t("点开始后和 Qiqi 练一轮日常英语对话，完成可领 +15 金币和 +1 种子。", "Complete a short English chat with Qiqi for +15 coins and +1 seed.") + "</p>" +
        '<div class="row"><button type="button" class="tt-btn pri" data-tt="startchat">开始 3 句练习</button>' +
        '<button type="button" class="tt-btn" data-tt="leavecafe">离开</button></div>';
      return;
    }
    if (S.cafeLeft <= 0) {
      timeoutCafePractice();
      return;
    }
    var step = d.lines[d.i];
    if (!step) {
      finishCafePractice();
      return;
    }
    dlg.innerHTML =
      '<div class="tt-timer">⏱ ' + S.cafeLeft + "s</div>" +
      "<p><b>Qiqi:</b> " + esc(step.npc) + "</p>" +
      "<p>" + esc(step.hint) + "</p>" +
      '<input id="ttCafeInput" maxlength="120" autocomplete="off" placeholder="Type your English reply...">' +
      '<div class="row">' +
      '<button type="button" id="ttCafeSend" class="tt-btn pri" data-tt="nextline" disabled>发送并继续</button>' +
      '<button type="button" class="tt-btn" data-tt="leavecafe">离开</button></div>';
    var inp = $("ttCafeInput");
    var snd = $("ttCafeSend");
    if (inp && snd) {
      var syncSend = function () { snd.disabled = !inp.value.trim(); };
      inp.addEventListener("input", syncSend);
      inp.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          if (!inp.value.trim()) { toast(t("请先输入一句英文再发送哦", "Please type an English reply first")); return; }
          snd.click();
        }
      });
      syncSend();
    }
  }
  function applyCafeRewardLocal() {
    var day = aucklandDay();
    var rec = lsGet("tl_town_cafe_" + day, { sessions: 0 });
    var awarded = rec.sessions < 3;
    if (awarded) {
      rec.sessions += 1;
      lsSet("tl_town_cafe_" + day, rec);
      var u = (window.appState || {}).currentUser;
      if (u && Number.isFinite(+u.points)) u.points = +u.points + 15;
      else lsSet("tl_town_coins", coinsNow() + 15);
      S.seeds = (S.seeds || 0) + 1;
      lsSet("tl_town_seeds", S.seeds);
    }
    lsSet("tl_town_daily_done_" + day, true);
    syncToTownApp({ silent: true });
    try { if (window.tlLifePano && window.tlLifePano.refreshDaily) window.tlLifePano.refreshDaily(); } catch (_) {}
    toast(awarded ? t("+15 金币 · +1 种子 · 每日小镇任务已完成", "+15 coins · +1 seed · Done") : t("今日咖啡馆奖励已达上限 · 每日任务已完成", "Daily cap reached"));
  }
  function timeoutCafePractice() {
    clearInterval(S.cafeTick); S.cafeTick = null;
    var dlg = $("ttCafeDlg");
    if (dlg) {
      dlg.innerHTML =
        "<p><b>" + t("时间到啦！", "Time's up!") + "</b></p>" +
        "<p>" + t("别着急，再来一轮把对话说完就能领 +15 金币和 +1 种子。", "No rush — finish a full round to earn +15 coins and +1 seed.") + "</p>" +
        '<div class="row"><button type="button" class="tt-btn pri" data-tt="retrycafe">' + t("再练一次", "Try again") + "</button>" +
        '<button type="button" class="tt-btn" data-tt="leavecafe">' + t("离开", "Leave") + "</button></div>";
    }
  }
  function startCafeTimer() {
    clearInterval(S.cafeTick);
    S.cafeTick = setInterval(function () {
      S.cafeLeft -= 1;
      if (S.cafeLeft <= 0) { timeoutCafePractice(); return; }
      var tm = document.querySelector("#ttCafeDlg .tt-timer");
      if (tm) tm.textContent = "⏱ " + S.cafeLeft + "s";
    }, 1000);
  }
  function finishCafePractice() {
    clearInterval(S.cafeTick); S.cafeTick = null;
    var dlg = $("ttCafeDlg");
    if (dlg) {
      dlg.innerHTML = '<p>Great practice! See you next time.</p><div class="row"><button type="button" class="tt-btn pri" data-tt="leavecafe">完成</button></div>';
    }
    if (!S.dialog || S.dialog.rewarded) return;
    S.dialog.rewarded = true;
    if (uid() && S.backend) {
      rpc("town_complete_cafe_practice").then(function (r) {
        if (!r || r.ok === false) { applyCafeRewardLocal(); return; }
        if (r.points != null && window.appState && window.appState.currentUser) window.appState.currentUser.points = r.points;
        if (r.seeds != null) S.seeds = r.seeds;
        try {
          rpc("town_yard_signin_status").then(function (st) {
            if (st && typeof window.t254bSetFreeSeeds === "function") window.t254bSetFreeSeeds(st);
            try { if (window.TownApp && typeof window.TownApp.refreshSeedPanel === "function") window.TownApp.refreshSeedPanel(); } catch (_) {}
          }).catch(function () {});
        } catch (_) {}
        lsSet("tl_town_daily_done_" + aucklandDay(), true);
        syncToTownApp({ silent: true });
        try { if (window.tlLifePano && window.tlLifePano.refreshDaily) window.tlLifePano.refreshDaily(); } catch (_) {}
        toast(r.already_capped ? t("今日咖啡馆奖励已达上限 · 每日任务已完成", "Daily cap reached") : t("+15 金币 · +1 种子 · 每日小镇任务已完成", "+15 coins · +1 seed · Done"));
      }).catch(function () { applyCafeRewardLocal(); });
    } else {
      applyCafeRewardLocal();
    }
  }

  /* ---------------- Shop & Venues ---------------- */
  function updateShopBalanceUi() {
    var bal = $("ttShopBal");
    if (bal) bal.textContent = coinsNow().toLocaleString("en-NZ") + " " + t("金币", "coins");
    try { if (typeof window.syncCurrentUserToUI === "function") window.syncCurrentUserToUI(); } catch (_) {}
  }
  function buyItem(k) {
    var it = SHOP.filter(function (x) { return x.k === k; })[0];
    if (!it) return;
    if (it.price == null) { toast(t("商店价格尚未读取，请稍后重试", "Shop prices are not available yet")); return; }
    if (isPointsBlocked()) { toast(t(COINS_BLOCKED_ZH, COINS_BLOCKED_EN)); return; }
    if (it.vip && !isVip()) { toast(t("仅限会员购买", "VIP only")); return; }
    function localBuy() {
      var c = coinsNow();
      if (c < it.price) { toast(t("金币不够", "Not enough coins")); return; }
      var u = (window.appState || {}).currentUser;
      if (u && Number.isFinite(+u.points)) u.points = c - it.price;
      else lsSet("tl_town_coins", c - it.price);
      if (k === "voucher") { S.vouchers += 1; lsSet("tl_town_vouchers", S.vouchers); }
      syncToTownApp({ silent: true });
      updateShopBalanceUi();
      toast(t("购买成功：" + it.zh, "Purchased"));
    }
    if (uid() && S.backend) {
      rpc("town_buy", { p_item: k }).then(function (r) {
        if (r && r.ok === false) {
          toast(r.error === "points_blocked" ? t(COINS_BLOCKED_ZH, COINS_BLOCKED_EN) : r.error === "not_enough_points" ? t("金币不够", "Not enough coins") : t("购买失败", "Purchase failed"));
          return;
        }
        if (r && r.points != null && window.appState && window.appState.currentUser) window.appState.currentUser.points = r.points;
        if (k === "voucher") S.vouchers += 1;
        syncToTownApp({ silent: true });
        updateShopBalanceUi();
        if (k === "furniture" && r && r.granted && r.granted.name) toast(t("购买成功：" + it.zh + "，获得" + r.granted.name + "，已放进小屋背包", "Purchased"));
        else if (k === "seeds") {
          var seedNames = { strawberry: "草莓", lettuce: "生菜", carrot: "胡萝卜", tomato: "番茄", corn: "玉米", sunflower: "向日葵", pea: "豌豆", onion: "洋葱", blueberry: "蓝莓", potato: "土豆", cucumber: "黄瓜", grape: "葡萄", eggplant: "茄子", pumpkin: "南瓜", chili: "辣椒", cabbage: "白菜", watermelon: "西瓜", mushroom: "蘑菇", nightpea: "夜豌豆", pineapple: "菠萝", cherry: "樱桃", peach: "桃子", moonmelon: "月瓜", starberry: "星光莓", kumquat: "金桔", dragonfruit: "火龙果", crystalberry: "水晶莓", rainbowfruit: "彩虹果", auroralotus: "星辉莲" };
          var gotSeed = r && r.granted && Object.keys(r.granted)[0];
          if (gotSeed && seedNames[gotSeed]) toast(t("获得：" + seedNames[gotSeed] + "种子 ×1", "Received: " + gotSeed + " seed ×1"));
          else toast(t("购买成功：" + it.zh + "，种子已放进菜地种子袋", "Purchased"));
        }
        else toast(t("购买成功：" + it.zh, "Purchased"));
      }).catch(function () {
        if (k === "seeds" || k === "furniture") { toast(t("网络开小差了，请刷新后查看购买结果", "Network error. Refresh to check your purchase")); return; }
        localBuy();
      });
    } else {
      localBuy();
    }
  }

  function leaveTownThen(href) {
    exitToHome();
    if (href) location.href = href;
  }

  function openVenue(venueKey) {
    if (venueKey === "cafe") { closeSheet(); openCafe("cafe"); return; }
    if (venueKey === "shop") {
      var html = '<h3>小镇商店</h3><p>当前金币：<b id="ttShopBal">' + coinsNow().toLocaleString("en-NZ") + " 金币</b> · 用金币兑换种子、家具和搬家券。</p>";
      SHOP.forEach(function (it) {
        it.price = window.tlShopPricesData && window.tlShopPricesData.bundle ? window.tlShopPricesData.bundle[it.k] : null;
        var contents = window.tlShopPricesData && window.tlShopPricesData.bundle_contents && window.tlShopPricesData.bundle_contents[it.k] || it.desc;
        html += '<div class="row" style="display:block"><button type="button" class="tt-btn' + (it.vip ? " gold" : " pri") + '" data-tt="buy" data-k="' + it.k + '"' + (it.price == null ? " disabled" : "") + '>' + it.zh + " · " + (it.price == null ? "价格读取中…" : it.price + " 金币") + "</button>" + (contents ? '<div class="tt-bundle-contents" data-bundle="' + it.k + '" style="margin-top:4px;font-size:13px;line-height:1.5">' + esc(contents) + "</div>" : "") + "</div>";
      });
      html += window.tlShopCatalogHTML ? window.tlShopCatalogHTML(window.tlShopPricesData) : "";
      html += '<p id="tlMapFeedPrice"></p>';
      html += '<div class="row"><button type="button" class="tt-btn" data-tt="openYardSeeds">去院子种种子</button><button type="button" class="tt-btn" data-tt="openYardFurniture">去院子家具店</button></div>';
      html += '<div class="row"><button type="button" class="tt-btn" data-tt="close">关闭</button></div>';
      openSheet(html);
      window.tlLoadShopPrices(true).then(function (d) {
        var sheet = $("ttSheet");
        if (!sheet || sheet.hidden || !sheet.querySelector("#tlSharedShopCatalog")) return;
        SHOP.forEach(function (it) {
          it.price = d.bundle[it.k];
          var b = sheet.querySelector('[data-tt="buy"][data-k="' + it.k + '"]');
          if (b) { b.textContent = it.zh + " · " + it.price + " 金币"; b.disabled = it.price == null; }
          var contentsEl = sheet.querySelector('[data-bundle="' + it.k + '"]');
          if (contentsEl && d.bundle_contents && d.bundle_contents[it.k]) contentsEl.textContent = d.bundle_contents[it.k];
        });
        var catalog = sheet.querySelector("#tlSharedShopCatalog");
        if (!catalog.querySelector("details")) catalog.outerHTML = window.tlShopCatalogHTML(d);
        var feed = sheet.querySelector("#tlMapFeedPrice");
        if (feed) feed.textContent = "宠物饲料（小零食） · " + d.feed + " 金币";
      }).catch(function () {
        var catalog = $("tlSharedShopCatalog");
        if (catalog) catalog.textContent = "商店价格读取失败，请关闭后重试";
      });
      if (uid()) {
        rpc("dress_get_state").then(function (r) {
          if (r && r.points != null && window.appState && window.appState.currentUser) {
            window.appState.currentUser.points = +r.points;
            syncToTownApp({ silent: true });
            updateShopBalanceUi();
          }
        }).catch(function () {});
      }
      return;
    }
    if (venueKey === "learn") {
      openSheet(
        "<h3>职业学习中心</h3><p>选择想练的英语课程或返回首页继续今日任务。</p>" +
        '<div class="row">' +
        '<button type="button" class="tt-btn pri" data-tt="interview">面试英语</button>' +
        '<button type="button" class="tt-btn" data-tt="life">我的人生主线</button>' +
        '<button type="button" class="tt-btn" data-tt="close">关闭</button></div>'
      );
      return;
    }
    if (venueKey === "arena") { leaveTownThen("/pk/?src=town"); return; }
    if (venueKey === "petpark") {
      if (window.TLPetPark && typeof window.TLPetPark.open === "function") { closeSheet(); window.TLPetPark.open(); return; }
      openSheet(
        '<h3>宠物公园</h3><p>和奇异鸟奇奇玩耍，或者回到院子宠物屋照看你的宠物。</p>' +
        '<div style="text-align:center;margin:8px 0"><img src="pets3d/pet-kiwi-adult.webp" alt="kiwi" style="width:88px;height:88px;object-fit:contain"></div>' +
        '<div class="row">' +
        '<button type="button" class="tt-btn pri" data-tt="feedkiwi">摸摸 / 喂食</button>' +
        '<button type="button" class="tt-btn" data-tt="pethouse">进宠物屋</button>' +
        '<button type="button" class="tt-btn" data-tt="close">关闭</button></div>'
      );
      return;
    }
    toast("预留空地筹备中，敬请期待");
  }

  /* ---------------- Friends List (existing Town neighbors + platform friends + recommendations) ---------------- */
  var FM = { friends: null, sugg: null, loading: false, sent: {}, seq: 0 };
  function fmId(f) { return f && (f.id || f.user_id || f.friend_id) ? String(f.id || f.user_id || f.friend_id) : ""; }
  function fmName(f) { return String((f && (f.name || f.username || f.friend_name || f.display_name)) || t("好友", "Friend")); }
  function fmPlotOf(id, name) {
    var plots = S.plots || [];
    var p = id ? plots.filter(function (q) { return q.owner_id && String(q.owner_id) === String(id); })[0] : null;
    if (!p && name) p = plots.filter(function (q) { return q.owner_id && q.owner_name && String(q.owner_name).toLowerCase() === String(name).toLowerCase(); })[0];
    return p || null;
  }
  function fmTier(f, plot) {
    var tr = normTier(f && (f.tier || f.owner_tier || f.membership_tier));
    if (!tr && plot) tr = normTier(plot.owner_tier);
    if (!tr && f && fmId(f) && typeof window.tlMemberTier === "function") { try { tr = normTier(window.tlMemberTier(fmId(f)) || ""); } catch (_) {} }
    return tr;
  }
  function fmPlotHint(plot) {
    if (!plot) return "";
    var n = +plot.plot_no;
    var code = ({ bay: "海", market: "商", forest: "溪", hill: "山" }[zoneOfPlot(n)] || "") + "#" + n;
    return zoneNameOf(n) + " · " + code;
  }
  function fmAvatar(f, plot, color) {
    var outfit = (plot && plot.owner_outfit) || (f && (f.outfit || f.owner_outfit || f.chat_outfit)) || null;
    var fig = outfit && typeof outfit === "object" ? figHtml(outfit) : "";
    if (fig) return '<span class="tf-av fig">' + fig + "</span>";
    var url = f && (f.avatar_url || f.photo_url || (typeof f.avatar === "string" && /^(https?:|data:image|\/)/.test(f.avatar) ? f.avatar : ""));
    if (url) return '<span class="tf-av"><img alt="" src="' + esc(url) + '" onerror="this.remove()"></span>';
    var nm = fmName(f);
    return '<span class="tf-av" style="background:' + esc(color || "#58b368") + '">' + esc(nm[0] || "友") + "</span>";
  }
  function fmPartnerList() {
    var rels = [];
    try { rels = (window.tlPartnerRelations && window.tlPartnerRelations()) || []; } catch (_) { rels = []; }
    return rels.map(function (r) {
      var p = (r && r.partner) || {};
      var id = p.id || p.user_id || r.partner_id || "";
      return { id: id ? String(id) : "", name: p.name || t("同学", "Learner"), avatar: p.avatar || "", tier: p.tier || "", _partner: r.kind === "couple" ? "couple" : "friend" };
    }).filter(function (x) { return x.id || x.name; });
  }
  function fmMergedFriends() {
    var me = uid() ? String(uid()) : "";
    var out = [], seenId = {}, seenName = {};
    function add(f, src) {
      if (!f) return;
      var id = fmId(f), nm = fmName(f);
      if (id && me && id === me) return;
      if (id && seenId[id]) return;
      if (!id && seenName[nm.toLowerCase()]) return;
      if (id) seenId[id] = 1;
      seenName[nm.toLowerCase()] = 1;
      out.push({ raw: f, id: id, name: nm, src: src });
    }
    (Array.isArray(FM.friends) ? FM.friends : (S.friends || [])).forEach(function (f) { add(f, "farm"); });
    fmPartnerList().forEach(function (f) { add(f, "partner"); });
    return out;
  }
  function fmClose() {
    var o = document.querySelector("#tlTown #listOverlay");
    if (o) o.classList.remove("open");
  }
  function fmVisit(id, name) {
    fmClose();
    visitHomeByUser(id || null, name);
  }
  function fmFind(plotNo, name) {
    fmClose();
    if (window.TownApp && typeof window.TownApp.walkToPlot === "function") window.TownApp.walkToPlot(+plotNo);
    toast(t("去 " + name + " 家门口看看吧", "Heading to " + name + "'s house"));
  }
  function fmRealRow(item) {
    var f = item.raw, plot = fmPlotOf(item.id, item.name);
    var tier = fmTier(f, plot);
    var hint = plot ? fmPlotHint(plot) : (item.src === "partner" ? (f._partner === "couple" ? t("情侣学习搭档", "Couple study partner") : t("好友学习搭档", "Study partner")) : t("平台好友", "Platform friend"));
    var acts = '<button type="button" class="tf-b pri" data-fm="visit" data-id="' + esc(item.id) + '" data-name="' + esc(item.name) + '">' + t("进院", "Visit") + "</button>";
    if (plot) acts += '<button type="button" class="tf-b" data-fm="find" data-plot="' + (+plot.plot_no) + '" data-name="' + esc(item.name) + '">' + t("找TA", "Find") + "</button>";
    return '<div class="tf-row" data-fm-id="' + esc(item.id) + '">' + fmAvatar(f, plot, "#58b368") +
      '<span class="tf-main"><b>' + esc(item.name) + badgeHtml(tier) + '</b><small>' + esc(hint) + "</small></span>" +
      '<span class="tf-acts">' + acts + "</span></div>";
  }
  function fmNeighborRow(pl) {
    var zoneNm = "";
    try { zoneNm = ({ center: "小镇中心", bay: "海景湾", market: "中心商业街", forest: "森林溪谷", hill: "山丘庄园" })[pl.zone] || "小镇"; } catch (_) {}
    return '<div class="tf-row tf-nb">' + fmAvatar({ name: pl.name, outfit: pl.chatOutfit }, null, pl.outfit || "#58b368") +
      '<span class="tf-main"><b>' + esc(pl.name) + badgeHtml(pl.tier || pl.badge) + '</b><small>' + esc(t("在" + zoneNm + "逛街 · 小镇邻居", "Strolling · Town neighbor")) + "</small></span>" +
      '<span class="tf-acts"><button type="button" class="tf-b" data-fm="nb" data-nb="' + esc(pl.id) + '">' + t("去找他", "Find") + "</button></span></div>";
  }
  function fmSuggRow(f, hintOverride) {
    var id = fmId(f), nm = fmName(f), plot = fmPlotOf(id, nm);
    var tier = fmTier(f, plot);
    var hint = hintOverride || (plot ? fmPlotHint(plot) : (f && f.fof ? t("朋友的朋友", "Friend of a friend") : t("同城学友", "Fellow learner")));
    var sent = id && FM.sent[id];
    var addBtn = sent
      ? '<button type="button" class="tf-b done" disabled>' + esc(sent === "friend" ? t("已是好友", "Friends") : t("已申请", "Sent")) + "</button>"
      : '<button type="button" class="tf-b add" data-fm="add" data-id="' + esc(id) + '" data-name="' + esc(nm) + '">＋ ' + t("加好友", "Add") + "</button>";
    var visitBtn = '<button type="button" class="tf-b pri" data-fm="visit" data-id="' + esc(id) + '" data-name="' + esc(nm) + '">' + t("进院", "Visit") + "</button>";
    return '<div class="tf-row tf-sg" data-fm-id="' + esc(id) + '">' + fmAvatar(f, plot, "#f0a35e") +
      '<span class="tf-main"><b>' + esc(nm) + badgeHtml(tier) + '</b><small>' + esc(hint) + "</small></span>" +
      '<span class="tf-acts">' + addBtn + visitBtn + "</span></div>";
  }
  function fmRender() {
    var body = document.querySelector("#tlTown #listBody");
    if (!body) return;
    var title = document.querySelector("#tlTown #listTitle"), sub = document.querySelector("#tlTown #listSub");
    if (title) title.textContent = t("好友", "Friends");
    var real = fmMergedFriends();
    if (sub) sub.textContent = t("我的好友 " + real.length + " 位 · 也可以看看推荐认识的人", real.length + " friends · see people you may know");
    var h = "";
    h += '<div class="tf-sec"><h3>👥 ' + t("我的好友", "My friends") + '<small>' + real.length + "</small></h3></div>";
    if (FM.loading && !real.length) h += '<p class="tf-empty">' + t("正在加载好友…", "Loading friends…") + "</p>";
    else if (!real.length) h += '<p class="tf-empty">' + (uid() ? t("还没有平台好友，从下面「推荐认识的人」加几个吧", "No platform friends yet — add some from recommendations below") : t("登录后这里会显示你之前加过的好友", "Log in to see friends you added before")) + "</p>";
    else h += '<div class="tf-list">' + real.map(fmRealRow).join("") + "</div>";
    var players = [];
    try { players = (window.TownApp.getState().players || []); } catch (_) {}
    var friendIds = {}, friendNames = {};
    real.forEach(function (x) { if (x.id) friendIds[x.id] = 1; friendNames[x.name.toLowerCase()] = 1; });
    var me = uid() ? String(uid()) : "", myNm = String(meName() || "").toLowerCase();
    var sugg = (Array.isArray(FM.sugg) ? FM.sugg : []).filter(function (f) {
      var id = fmId(f), nm = fmName(f).toLowerCase();
      if (id && (id === me || friendIds[id])) return false;
      if (nm && (friendNames[nm] || nm === myNm)) return false;
      return true;
    });
    var extra = [];
    if (sugg.length < 3) {
      var have = {};
      sugg.forEach(function (f) { have[fmId(f)] = 1; });
      (S.plots || []).forEach(function (p) {
        if (!p.owner_id || String(p.owner_id).indexOf("sim-") === 0) return;
        var id = String(p.owner_id);
        if (id === me || friendIds[id] || have[id]) return;
        if (p.owner_name && friendNames[String(p.owner_name).toLowerCase()]) return;
        have[id] = 1;
        extra.push({ id: id, name: p.owner_name || t("邻居", "Neighbor"), tier: p.owner_tier, _plotHint: t("小镇邻居", "Town neighbor") + " · " + fmPlotHint(p) });
      });
    }
    var all = sugg.map(function (f) { return { f: f }; }).concat(extra.map(function (f) { return { f: f, hint: f._plotHint }; }));
    h += '<div class="tf-sec rec"><h3>✨ ' + t("推荐认识的人", "People you may know") + '<small>' + all.length + "</small></h3>" +
      '<button type="button" class="tf-refresh" data-fm="refresh">🔄 ' + t("换一批", "Refresh") + "</button></div>";
    if (!uid()) h += '<p class="tf-empty">' + t("登录后可以看到推荐认识的人，并加为好友", "Log in to see people you may know and add friends") + "</p>";
    else if (FM.loading && !all.length) h += '<p class="tf-empty">' + t("正在找推荐…", "Finding people…") + "</p>";
    else if (!all.length) h += '<p class="tf-empty">' + t("暂时没有推荐，稍后再来看看", "No recommendations right now") + "</p>";
    else h += '<div class="tf-list">' + all.slice(0, 12).map(function (x) { return fmSuggRow(x.f, x.hint); }).join("") + "</div>";
    h += '<div class="tf-sec sub"><h3>🏘️ ' + t("小镇邻居", "Town neighbors") + '<small>' + players.length + "</small></h3></div>";
    h += '<div class="tf-list">' + players.map(fmNeighborRow).join("") + "</div>";
    var y = body.scrollTop;
    body.innerHTML = '<div class="tf-friends">' + h + "</div>";
    body.scrollTop = y;
    if (!body.__fmBound) {
      body.__fmBound = true;
      body.addEventListener("click", fmClick);
    }
  }
  function fmClick(ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-fm]") : null;
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    var act = b.getAttribute("data-fm");
    if (act === "visit") { fmVisit(b.getAttribute("data-id"), b.getAttribute("data-name")); return; }
    if (act === "find") { fmFind(b.getAttribute("data-plot"), b.getAttribute("data-name")); return; }
    if (act === "nb") {
      var nid = b.getAttribute("data-nb"), st = window.TownApp.getState();
      var pl = (st.players || []).filter(function (p) { return String(p.id) === String(nid); })[0];
      if (!pl) return;
      fmClose();
      var go = function () { window.TownApp.walkNear(pl.x, pl.y); toast("去和 " + pl.name + " 打个招呼吧"); };
      if (st.zone !== pl.zone && window.TownApp.switchZone) window.TownApp.switchZone(pl.zone, { then: go }); else go();
      return;
    }
    if (act === "refresh") { fmLoad(true); return; }
    if (act === "add") {
      var id = b.getAttribute("data-id"), nm = b.getAttribute("data-name") || "";
      if (!uid()) {
        toast(t("请先登录，再加好友", "Please log in to add friends"));
        var lb = document.getElementById("tl69LLogin");
        if (lb) { try { lb.click(); } catch (_) {} }
        return;
      }
      if (!id) return;
      b.disabled = true;
      rpc("farm_add_friend", { p_friend: id }).then(function (r) {
        if (r && r.ok === false) {
          b.disabled = false;
          toast(r.error === "friend_limit" ? t("好友已满 50 人", "Friend limit reached (50)") : t("加好友失败，请稍后再试", "Could not add friend"));
          return;
        }
        var pending = !!(r && (r.pending || r.status === "pending" || r.requested));
        FM.sent[id] = pending ? "sent" : "friend";
        b.outerHTML = '<button type="button" class="tf-b done" disabled>' + (pending ? t("已申请", "Sent") : t("已是好友", "Friends")) + "</button>";
        toast(pending ? t("好友申请已发送", "Friend request sent") : t("已和 " + nm + " 成为好友 👥", "You and " + nm + " are now friends 👥"));
        if (!pending) {
          var cur = Array.isArray(FM.friends) ? FM.friends.slice() : (S.friends || []).slice();
          if (!cur.some(function (f) { return fmId(f) === String(id); })) cur.push({ id: id, name: nm });
          FM.friends = cur; S.friends = cur;
          rpc("farm_friends").then(function (rows) { if (Array.isArray(rows) && rows.length) { FM.friends = rows; S.friends = rows; } fmRender(); }).catch(function () { fmRender(); });
        }
      }).catch(function () { b.disabled = false; toast(t("加好友失败，请稍后再试", "Could not add friend")); });
    }
  }
  function fmLoad(refreshSugg) {
    var seq = ++FM.seq;
    if (!uid()) { FM.loading = false; fmRender(); return; }
    FM.loading = true;
    fmRender();
    var jobs = [
      rpc("farm_friends").catch(function () { return null; }),
      rpc("farm_suggestions", { p_exclude: refreshSugg ? (FM.sugg || []).map(fmId).filter(Boolean) : [] }).catch(function () { return null; }),
      (function () {
        try {
          if (window.tlPartnerLoaded && window.tlPartnerLoaded()) return Promise.resolve();
          if (typeof window.tlPartnerReload === "function") return Promise.resolve(window.tlPartnerReload(true)).catch(function () {});
        } catch (_) {}
        return Promise.resolve();
      })()
    ];
    Promise.all(jobs).then(function (rs) {
      if (seq !== FM.seq) return;
      if (Array.isArray(rs[0])) { FM.friends = rs[0]; S.friends = rs[0]; }
      var items = rs[1] && Array.isArray(rs[1].items) ? rs[1].items : (Array.isArray(rs[1]) ? rs[1] : null);
      if (items) FM.sugg = items;
      FM.loading = false;
      fmRender();
    });
  }
  function openFriendsList() {
    if (!window.TownApp) return;
    var ov = document.querySelector("#tlTown #listOverlay");
    if (!ov) return;
    var body = document.querySelector("#tlTown #listBody");
    if (body) body.scrollTop = 0;
    fmRender();
    ov.classList.add("open");
    fmLoad(false);
  }

  /* ---------------- Chatroom dress-up over Town ---------------- */
  function reloadMyOutfit() {
    if (!uid()) return;
    rpc("dress_get_state").then(function (r) {
      if (r && r.points != null && window.appState && window.appState.currentUser) {
        window.appState.currentUser.points = +r.points;
      }
      var o = r && (r.outfit || r.saved || (r.gender ? r : null));
      var norm = normChatOutfit(o);
      if (norm) {
        S.chatOutfit = norm;
        lsSet(outfitCacheKey(), S.chatOutfit);
      }
      syncToTownApp({ silent: true });
    }).catch(function () {});
  }
  window.addEventListener("tl-dress-saved", function (ev) {
    var det = ev && ev.detail;
    if (!det) return;
    S.dressSavedInSession = true;
    var norm = normChatOutfit(det.outfit);
    if (norm) {
      S.chatOutfit = norm;
      S.chatOutfitLoaded = true;
      lsSet(outfitCacheKey(), S.chatOutfit);
    }
    if (det.points != null && window.appState && window.appState.currentUser) {
      window.appState.currentUser.points = +det.points;
    }
    syncToTownApp({ silent: true });
  });
  function setDressBackLabel(fromTown) {
    var b = document.querySelector("#crDress .cr-dtop [data-cr-act='dclose']");
    if (!b) return;
    if (fromTown) {
      if (!b.hasAttribute("data-tt-aria")) b.setAttribute("data-tt-aria", b.getAttribute("aria-label") || "");
      var lab = t("返回小镇", "Back to Town");
      if (b.getAttribute("aria-label") !== lab) b.setAttribute("aria-label", lab);
      if (b.getAttribute("title") !== lab) b.setAttribute("title", lab);
      var sp = b.querySelector(".tt-dress-back");
      if (!sp) { sp = document.createElement("span"); sp.className = "tt-dress-back"; b.appendChild(sp); }
      if (sp.textContent !== lab) sp.textContent = lab;
      if (!b.classList.contains("tt-dress-from-town")) b.classList.add("tt-dress-from-town");
    } else {
      if (b.hasAttribute("data-tt-aria")) { var o = b.getAttribute("data-tt-aria"); if (o) b.setAttribute("aria-label", o); b.removeAttribute("data-tt-aria"); }
      b.removeAttribute("title");
      var sp2 = b.querySelector(".tt-dress-back"); if (sp2) sp2.remove();
      b.classList.remove("tt-dress-from-town");
    }
  }
  function openChatDress() {
    if (!uid()) { toast(t("登录后就能换装啦", "Log in to change your look")); return true; }
    var C = window.TLChat;
    if (!C || typeof C.openDress !== "function") return false;
    try { C.openDress(); } catch (_) { return false; }
    var d = $("crDress");
    if (!d) return false;
    var preSnap = S.chatOutfit ? Object.assign({}, S.chatOutfit) : resolveChatOutfit();
    S.dressSavedInSession = false;
    setCls("tltown-dress", true);
    S.dressFromTown = true;
    setDressBackLabel(true);
    [150, 500, 1200].forEach(function (ms) { setTimeout(function () { if (S.dressFromTown) setDressBackLabel(true); }, ms); });
    if (S.dressMo) S.dressMo.disconnect();
    S.dressMo = new MutationObserver(function () {
      if (d.hidden) {
        S.dressMo.disconnect(); S.dressMo = null;
        S.dressFromTown = false;
        setCls("tltown-dress", false);
        setDressBackLabel(false);
        if (!S.dressSavedInSession && preSnap) {
          S.chatOutfit = Object.assign({}, preSnap);
          syncToTownApp({ silent: true });
        }
        reloadMyOutfit();
      }
    });
    S.dressMo.observe(d, { attributes: true, attributeFilter: ["hidden"] });
    return true;
  }

  /* ---------------- Realtime Street Broadcast ---------------- */
  function connectRealtime() {
    var sb = sbClient();
    if (!sb || typeof sb.channel !== "function" || S.ch || !uid()) return;
    try {
      S.ch = sb.channel("town:d" + S.district, { config: { broadcast: { self: false } } });
      S.ch.subscribe();
    } catch (_) { S.ch = null; }
  }
  function broadcastSay(text) {
    if (!S.ch) return;
    try { S.ch.send({ type: "broadcast", event: "say", payload: { uid: uid(), name: meName(), zone: S.zone, text: String(text || "").slice(0, 60) } }); } catch (_) {}
  }

  /* ---------------- Overlay button actions ---------------- */
  function onOverlayAction(e) {
    var btn = e.target.closest("[data-tt]");
    if (!btn) return;
    var act = btn.getAttribute("data-tt");
    if (act === "close") { closeSheet(); return; }
    if (act === "profyard") {
      var pid = +btn.getAttribute("data-plot");
      var pt = S.profTarget && S.profTarget.plotId === pid ? S.profTarget : null;
      closeSheet();
      if (pt && pt.mine) { enterYard(null, pt.row && pt.row.plot_no ? pt.row : (S.myPlot || { plot_no: pid, zone: zoneOfPlot(pid), vip_prime: vipPrime(pid), owner_name: meName() })); return; }
      var tg = (pt && pt.row && pt.row.plot_no) ? pt.row : { plot_no: pid, zone: zoneOfPlot(pid), vip_prime: vipPrime(pid), owner_id: "sim-" + pid, owner_name: (pt && pt.uiPlot && pt.uiPlot.owner) || t("邻居", "Neighbor") };
      enterYard(tg, tg);
      return;
    }
    if (act === "proffriend") {
      var fu = btn.getAttribute("data-u");
      if (!fu) return;
      btn.disabled = true;
      rpc("farm_add_friend", { p_friend: fu }).then(function (r) {
        if (r && r.ok === false) { btn.disabled = false; toast(t("加好友失败，请稍后再试", "Could not add friend")); return; }
        btn.outerHTML = '<span class="tt-prof-friend">👥 ' + t("已是好友", "Friends") + "</span>";
        toast(t("已加为好友", "Friend added"));
        rpc("farm_friends").then(function (rows) { if (Array.isArray(rows)) S.friends = rows; }).catch(function () {});
      }).catch(function () { btn.disabled = false; toast(t("加好友失败，请稍后再试", "Could not add friend")); });
      return;
    }
    if (act === "buy") { buyItem(btn.getAttribute("data-k")); return; }
    if (act === "openYardSeeds" || act === "openYardFurniture") {
      closeSheet();
      var target = new URL(location.href);
      target.searchParams.set("town", "yard");
      target.searchParams.set("open", act === "openYardSeeds" ? "plant" : "shop");
      if (act === "openYardFurniture") sessionStorage.setItem("tl_open_furniture_shop", "1");
      location.assign(target.pathname + target.search + target.hash);
      return;
    }
    if (act === "interview") { closeSheet(); leaveTownThen("/interview/?src=town"); return; }
    if (act === "life") {
      closeSheet();
      exitToHome();
      setTimeout(function () {
        try { if (window.tlLifePano && window.tlLifePano.open) window.tlLifePano.open(); } catch (_) {}
      }, 120);
      return;
    }
    if (act === "pethouse") {
      closeSheet();
      enterYard(null, S.myPlot || { zone: S.zone, owner_name: meName() });
      setTimeout(function () {
        try { if (window.tlFarm && window.tlFarm.house) window.tlFarm.house(true); } catch (_) {}
      }, 250);
      return;
    }
    if (act === "feedkiwi") { toast("奇奇开心地拍了拍翅膀！"); return; }
    if (act === "water") { toast("帮院子浇了水，作物长得更快了！"); return; }
    if (act === "like") { toast("已点赞 ❤️"); return; }
    if (act === "leavecafe") { closeCafe(); return; }
    if (act === "vipup") {
      closeCafe();
      exitToHome();
      setTimeout(function () {
        try { if (typeof window.openMemberModal === "function") window.openMemberModal(); } catch (_) {}
      }, 120);
      return;
    }
    if (act === "startchat") {
      if (!S.dialog) return;
      S.dialog.started = true;
      paintDialog();
      startCafeTimer();
      return;
    }
    if (act === "retrycafe") {
      if (!S.dialog) return;
      S.dialog.i = 0;
      S.dialog.started = true;
      S.dialog.rewarded = false;
      S.cafeLeft = 180;
      paintDialog();
      startCafeTimer();
      return;
    }
    if (act === "nextline") {
      if (!S.dialog) return;
      var cafeInp = $("ttCafeInput");
      if (!cafeInp || !cafeInp.value.trim()) {
        toast(t("请先输入一句英文再发送哦", "Please type an English reply first"));
        if (cafeInp) cafeInp.focus();
        return;
      }
      S.dialog.i += 1;
      paintDialog();
      return;
    }
    if (act === "confirmmove") {
      var targetPlot = +btn.getAttribute("data-plot");
      closeSheet();
      if (targetPlot) claimPlot(targetPlot, true);
      return;
    }
    if (act === "confirmclaim") {
      var claimNo = +btn.getAttribute("data-plot");
      closeSheet();
      if (claimNo) claimPlot(claimNo, false);
      return;
    }
    if (act === "yardpet_feed") {
      closeSheet();
      if (window.TownApp && typeof window.TownApp.feedPet === "function") window.TownApp.feedPet();
      return;
    }
    if (act === "yardpet_pat") {
      closeSheet();
      var pname = btn.getAttribute("data-name") || "宠物";
      toast(t("摸了摸" + pname + "的头，它开心地蹭了蹭你 🐾", "You patted " + pname + " 🐾"));
      if (window.TownApp && typeof window.TownApp.sayBubble === "function") window.TownApp.sayBubble("me", "乖乖～", 3);
      return;
    }
    if (act === "yardpet_full") {
      closeSheet();
      openFullPetView();
      return;
    }
  }

  /* ---------------- Wire all window.TownApp callbacks ---------------- */
  function wireTownApp() {
    if (!window.TownApp) return;
    window.TownApp.__ownHomeKey = homeStorageKey;

    window.TownApp.onExitTown = function () {
      exitToHome();
    };

    window.TownApp.onSwitchZone = function (zoneId) {
      S.zone = zoneId;
      refreshPlots(false);
    };

    window.TownApp.onEnterPlot = function (plotId) {
      plotId = +plotId;
      var st = window.TownApp.getState();
      var uiPlot = (st.plots || []).filter(function (p) { return p.id === plotId; })[0];
      var srvPlot = (S.plots || []).filter(function (p) { return +p.plot_no === plotId; })[0];
      var isMine = !!(S.myPlot && +S.myPlot.plot_no === plotId);

      if (isMine) {
        showOwnerCard(plotId, srvPlot, uiPlot);
        return;
      }
      var occupied = srvPlot ? !!srvPlot.owner_id : !!(uiPlot && uiPlot.occupied);
      if (occupied) {
        showOwnerCard(plotId, srvPlot, uiPlot);
        return;
      }
      // Empty plot: 海#1 is Annual VIP (SVIP) only
      if (annualOnlyPlot(plotId) && myTier() && !isAnnualVip()) {
        toast(claimErrorText("annual_vip_only"));
        openMembership();
        return;
      }
      // Empty plot: VIP estates are members-only
      if (vipPrime(plotId) && !isVip()) {
        toast(claimErrorText("vip_required"));
        return;
      }
      // Empty plot: claim (0 threshold) or confirm move
      if (S.myPlot && S.myPlot.plot_no) {
        openSheet(
          "<h3>搬家到 #" + plotId + (vipPrime(plotId) ? " " + badgeHtml("m") : "") + "？</h3>" +
          "<p>你目前住在 #" + S.myPlot.plot_no + "。" + (isVip() ? "会员可免费搬家。" : "搬家需要 1 张搬家券（可在小镇商店购买）。") + "</p>" +
          '<div class="row">' +
          '<button type="button" class="tt-btn pri" data-tt="confirmmove" data-plot="' + plotId + '">确认搬家</button>' +
          '<button type="button" class="tt-btn" data-tt="close">取消</button></div>'
        );
      } else {
        openSheet(
          "<h3>" + t("免费认领 #" + plotId + " 安家？", "Claim plot #" + plotId + " for free?") + (vipPrime(plotId) ? " " + badgeHtml("m") : "") + "</h3>" +
          "<p>" + t("确认后这块地将成为你的专属院子，随时可以在这里种菜、装修和养宠物。", "Once confirmed, this plot becomes your home yard.") + "</p>" +
          '<div class="row">' +
          '<button type="button" class="tt-btn pri" data-tt="confirmclaim" data-plot="' + plotId + '">' + t("确认安家", "Confirm") + "</button>" +
          '<button type="button" class="tt-btn" data-tt="close">' + t("取消", "Cancel") + "</button></div>"
        );
      }
    };

    window.TownApp.onNeedHome = handleNeedHome;
    window.TownApp.onOpenStation = function () { refreshPlots(false); };
    window.TownApp.onGoHome = function () { refreshPlots(false); };
    window.TownApp.onOpenFeature = function (featureKey) {
      var names = { "wishing-tree": "许愿大树", fishing: "湖畔钓鱼点", stage: "露天舞台", "market-stall": "市集摊位", "notice-board": "公告栏", "photo-spot": "合影点" };
      toast("「" + (names[featureKey] || featureKey) + "」功能即将开放，先逛逛吧");
    };
    window.TownApp.onOpenVenue = openVenue;
    window.TownApp.onOpenFriends = openFriendsList;
    openFriendsList.__tl = true;

    window.TownApp.onOpenOutfit = function () {
      return openChatDress();
    };
    window.TownApp.onPlotProfile = function (plotId) {
      plotId = +plotId;
      var st = window.TownApp.getState();
      var uiPlot = (st.plots || []).filter(function (p) { return p.id === plotId; })[0];
      var srvPlot = (S.plots || []).filter(function (p) { return +p.plot_no === plotId; })[0];
      var mine = !!(S.myPlot && +S.myPlot.plot_no === plotId);
      var occ = mine || (srvPlot ? !!srvPlot.owner_id : !!(uiPlot && uiPlot.occupied));
      if (!occ) return false;
      showOwnerCard(plotId, srvPlot, uiPlot);
      return true;
    };

    window.TownApp.onOutfitChange = function (o) {
      if (!o) return;
      lsSet("tl_town_outfit_mia", o);
    };

    window.TownApp.onNavTab = function (tabKey) {
      if (tabKey === "friends") refreshPlots(false);
    };

    window.TownApp.onSay = function (text) {
      broadcastSay(text);
    };

    window.TownApp.onGreet = function (playerId) {
      broadcastSay("Hi " + playerId + "!");
    };

    /* ---- Mia v3 Home callbacks (real membership + pronunciation + invite + local persistence hooks) ---- */
    window.TownApp.onOpenMembership = function (reason) {
      if (window.TownApp && window.TownApp.closeOverlays) window.TownApp.closeOverlays();
      if (typeof window.openMemberModal === "function") {
        exitToHome();
        setTimeout(function () {
          try { window.openMemberModal(); } catch (_) {}
        }, 120);
      } else {
        toast(t("请前往会员中心开通月卡 / 季卡 / 年卡解锁全部家园权益", "Open Membership Center to unlock full Home perks"));
      }
    };

    window.TownApp.onPronounce = function (word) {
      if (!word) return;
      try {
        if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function") {
          window.speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(String(word));
          u.lang = "en-NZ";
          u.rate = 0.92;
          window.speechSynthesis.speak(u);
        }
      } catch (_) {}
    };

    window.TownApp.onCopyInvite = function (text) {
      var link = location.origin + "/?ref=" + encodeURIComponent(uid() || meName());
      var full = (text ? text + " " : "") + link;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(full).then(function () {
          toast(t("已复制邀请链接，发给好友吧", "Invite link copied!"));
        }).catch(function () {});
      }
    };

    function applyServerPoints(pts) {
      if (pts == null || !Number.isFinite(+pts)) return;
      S.lastCoins = +pts;
      lsSet("tl_town_coins_last", S.lastCoins);
      if (window.appState && window.appState.currentUser) {
        window.appState.currentUser.points = +pts;
        try { if (typeof window.syncCurrentUserToUI === "function") window.syncCurrentUserToUI(); } catch (_) {}
      }
    }
    function handleYardRpcErr(r, onFail) {
      var err = (r && r.error) || "error";
      if (err === "points_blocked") { S.pointsBlocked = true; toast(t(COINS_BLOCKED_ZH, COINS_BLOCKED_EN)); }
      else if (err === "not_enough_points") toast(t("金币不够啦，先卖菜篮或去学习赚金币", "Not enough coins"));
      else if (err === "empty_basket") toast(t("菜篮里还没有已收获的作物哦", "No harvested crops in basket"));
      else if (err === "member_required") toast(t("会员作物仅限会员种植，开通会员即可解锁", "Member crops require membership"));
      else if (err === "not_ready") toast(t("作物还没成熟，再等一下哦", "Crop isn't ready yet"));
      else if (err === "not_owned") toast(t("仓库/菜篮里没有这件可上架的物品", "Item not found in server inventory"));
      else if (err === "cannot_buy_own") toast(t("不能买自己上架的物品哦", "Cannot buy your own listing"));
      else if (err === "not_found") toast(t("这笔挂单已经卖掉或下架了", "Listing no longer available"));
      else if (err === "invalid_price") toast(t("请输入 1 到 100,000 之间的有效价格", "Invalid price"));
      else if (err === "members_only") toast(t("这是会员专属，开通会员后可用金币购买", "Members only — join membership to buy it with coins"));
      else toast(t("操作未完成，请稍后再试", "Action failed, please try again"));
      if (r && r.points != null) applyServerPoints(r.points);
      syncToTownApp({ silent: true });
      if (onFail) onFail(err);
    }
    window.TownApp.onYardBuyCatalog = function (itemType, kind, onOk, onFail) {
      if (isPointsBlocked()) { toast(t(COINS_BLOCKED_ZH, COINS_BLOCKED_EN)); if (onFail) onFail("points_blocked"); return; }
      if (!uid()) { toast(t("请先登录后再购买", "Please log in first")); if (onFail) onFail("login_required"); return; }
      rpc("town_yard_buy_catalog", { p_item_type: itemType, p_kind: kind }).then(function (r) {
        if (!r || r.ok === false) return handleYardRpcErr(r, onFail);
        applyServerPoints(r.points);
        if (onOk) onOk(r);
        saveLocalHome();
      }).catch(function () { toast(t("网络开小差了，请稍后再试", "Network error")); if (onFail) onFail("network"); });
    };
    window.TownApp.onYardPlant = function (plotIdx, seedKey, onOk, onFail) {
      if (isPointsBlocked()) { toast(t(COINS_BLOCKED_ZH, COINS_BLOCKED_EN)); if (onFail) onFail("points_blocked"); return; }
      if (!uid()) { toast(t("请先登录后再种菜", "Please log in first")); if (onFail) onFail("login_required"); return; }
      rpc("town_yard_plant", { p_plot_idx: +plotIdx, p_seed_key: seedKey }).then(function (r) {
        if (!r || r.ok === false) return handleYardRpcErr(r, onFail);
        applyServerPoints(r.points);
        if (onOk) onOk(r);
        saveLocalHome();
      }).catch(function () { toast(t("网络开小差了，请稍后再试", "Network error")); if (onFail) onFail("network"); });
    };
    window.TownApp.onYardHarvest = function (plotIdx, onOk, onFail) {
      if (!uid()) { if (onOk) onOk(null); return; }
      rpc("town_yard_harvest", { p_plot_idx: +plotIdx }).then(function (r) {
        if (!r || r.ok === false) return handleYardRpcErr(r, onFail);
        if (onOk) onOk(r);
        saveLocalHome();
      }).catch(function () { toast(t("网络开小差了，请稍后再试", "Network error")); if (onFail) onFail("network"); });
    };
    window.TownApp.onYardSellBasket = function (onOk, onFail) {
      if (isPointsBlocked()) { toast(t(COINS_BLOCKED_ZH, COINS_BLOCKED_EN)); if (onFail) onFail("points_blocked"); return; }
      if (!uid()) { toast(t("请先登录后再卖出作物", "Please log in first")); if (onFail) onFail("login_required"); return; }
      rpc("town_yard_sell_basket", {}).then(function (r) {
        if (!r || r.ok === false) return handleYardRpcErr(r, onFail);
        applyServerPoints(r.points);
        if (onOk) onOk(r);
        saveLocalHome();
      }).catch(function () { toast(t("网络开小差了，请稍后再试", "Network error")); if (onFail) onFail("network"); });
    };
    window.TownApp.onYardMarketList = function (itemType, kind, price, qty, onOk, onFail) {
      if (isPointsBlocked()) { toast(t(COINS_BLOCKED_ZH, COINS_BLOCKED_EN)); if (onFail) onFail("points_blocked"); return; }
      if (!uid()) { toast(t("请先登录后再上架", "Please log in first")); if (onFail) onFail("login_required"); return; }
      rpc("town_yard_market_list", { p_item_type: itemType, p_kind: kind, p_price: +price, p_qty: +qty || 1 }).then(function (r) {
        if (!r || r.ok === false) return handleYardRpcErr(r, onFail);
        if (onOk) onOk(r);
        saveLocalHome();
      }).catch(function () { toast(t("网络开小差了，请稍后再试", "Network error")); if (onFail) onFail("network"); });
    };
    window.TownApp.onYardMarketCancel = function (listingId, onOk, onFail) {
      if (!uid()) { if (onOk) onOk(null); return; }
      rpc("town_yard_market_cancel", { p_listing_id: listingId }).then(function (r) {
        if (!r || r.ok === false) return handleYardRpcErr(r, onFail);
        if (onOk) onOk(r);
        saveLocalHome();
      }).catch(function () { toast(t("网络开小差了，请稍后再试", "Network error")); if (onFail) onFail("network"); });
    };
    window.TownApp.onYardMarketBuy = function (listingId, onOk, onFail) {
      if (isPointsBlocked()) { toast(t(COINS_BLOCKED_ZH, COINS_BLOCKED_EN)); if (onFail) onFail("points_blocked"); return; }
      if (!uid()) { toast(t("请先登录后再购买", "Please log in first")); if (onFail) onFail("login_required"); return; }
      rpc("town_yard_market_buy", { p_listing_id: listingId }).then(function (r) {
        if (!r || r.ok === false) return handleYardRpcErr(r, onFail);
        applyServerPoints(r.points);
        if (onOk) onOk(r);
        saveLocalHome();
      }).catch(function () { toast(t("网络开小差了，请稍后再试", "Network error")); if (onFail) onFail("network"); });
    };

    [
      "onMoveItem", "onPavePath",
      "onPlant", "onWater", "onHarvest", "onSellBasket",
      "onUnlockPlot", "onClaimInvitePlot", "onInviteFriend",
      "onBuyYardItem", "onPlaceYardItem", "onRotateYardItem", "onStoreYardItem",
      "onBuyFurniture", "onPlaceFurniture", "onRotateFurniture", "onStoreFurniture",
      "onListMarketItem", "onBuyMarketItem", "onMarketSold",
      "onFeedPet", "onEnterFloor", "onUnlockFloor2"
    ].forEach(function (cb) {
      window.TownApp[cb] = function () { saveLocalHome(); };
    });
    ["onPlant", "onWater", "onHarvest"].forEach(function (cb) {
      var prev = window.TownApp[cb];
      window.TownApp[cb] = function () {
        if (typeof prev === "function") prev.apply(this, arguments);
        try { if (window.tlLifePano && typeof window.tlLifePano.markDaily === "function") window.tlLifePano.markDaily("farm"); } catch (_) {}
      };
    });
    window.TownApp.onFeedPet = function (satiety) {
      saveLocalHome();
      try { if (window.tlLifePano && typeof window.tlLifePano.markDaily === "function") window.tlLifePano.markDaily("pet"); } catch (_) {}
      try {
        var satNow = Math.max(0, Math.min(100, Math.round(+satiety || 0)));
        if (uid() && S.backend) rpc("town_record_pet_feed", { p_satiety: satNow }).then(function () {}).catch(function () {});
      } catch (_) {}
      try {
        var sat = Math.max(0, Math.min(100, Math.round(+satiety || 0)));
        var rec = (typeof window.currentPetRecord === "function" ? window.currentPetRecord() : null) ||
          (window.appState && window.appState.petStatus && window.appState.petStatus.pet) || null;
        if (rec) {
          rec.fullness = sat;
          if (sat >= 50 && rec.mood === "hungry") rec.mood = "happy";
        }
        if (typeof window.renderPetPanel === "function") window.renderPetPanel();
        if (typeof window.tl69Schedule === "function") window.tl69Schedule();
      } catch (_) {}
    };
  }


  /* ---------------- T223: Town English UI ---------------- */
  var EN_MAP = {
    "小猫": "Kitten", "柯基": "Corgi", "兔子": "Rabbit", "熊猫": "Panda", "几维鸟": "Kiwi", "小狐狸": "Fox", "小企鹅": "Penguin", "小羊驼": "Alpaca",
    "幼崽": "Baby", "少年": "Young", "成年": "Adult", "宠物": "Pet", "会员专属": "Members only", "金币": "coins", "操作失败，请稍后再试": "Something went wrong. Please try again.",
    "公园草坪": "Park lawn", "陪玩单词": "Word play", "交朋友": "Make friends", "来访记录": "Visits", "登录后带宠物来公园玩吧": "Log in to bring your pet to the park", "可以看看公园，登录后就能和宠物玩单词、交朋友": "Look around! Log in to play word games and make friends with your pet",
    "我": "Me", "你还没有宠物": "You don't have a pet yet", "去宠物屋免费领养一只，就能带它来公园玩单词、交朋友": "Adopt one for free in the pet house, then bring it here to play and make friends", "去领养": "Adopt", "加载中…": "Loading…",
    "这个街区暂时还没有其他邻居的宠物": "No other neighbors' pets in this district yet", "我的宠物": "My pet", "主人": "Owner", "在别的房间养宠物": "Pet lives in another room", "陪它玩单词": "Play words", "留言": "Message",
    "这位好友的宠物不在当前房间，暂时不能留言": "This friend's pet isn't in the current room, so you can't leave a message yet",
    "登录后可以陪宠物玩单词": "Log in to play word games with your pet", "先领养一只宠物，就能陪它玩单词啦": "Adopt a pet first to play word games",
    "看句子选单词，答对了宠物会很开心。每天前 3 次答对有奖励。": "Read the sentence and pick the word. Your pet loves correct answers! The first 3 correct answers each day earn rewards.",
    "出题中…": "Loading question…", "开始一局": "Start a round", "这个空应该填哪个单词？": "Which word fills the blank?", "成长": "growth",
    "登录后可以给同学的宠物留言": "Log in to leave messages for classmates' pets", "当前房间还没有其他同学的宠物，邀请同学加入一起玩吧": "No other pets from this district yet. Invite classmates to join!",
    "选择一位同学的宠物": "Choose a classmate's pet", "点上面的宠物，或在草坪上点一只宠物": "Tap a pet above, or tap one on the lawn", "选一句英文问候，或自己写一句": "Pick an English greeting, or write your own",
    "或写一句简短英文（80 字符以内）": "Or write a short English message (up to 80 characters)", "顺便送一份小零食（5 金币）": "Also send a snack (5 coins)", "发送中…": "Sending…",
    "登录后可以查看谁来看过你的宠物": "Log in to see who visited your pet", "最近还没有同学来看你的宠物": "No one has visited your pet recently", "同学": "Classmate",
    "来看了看你的宠物": "came to see your pet", "来和你的宠物打了招呼": "said hi to your pet", "送来一份小零食": "sent a snack", "请先登录": "Please log in first", "请先领养一只宠物": "Please adopt a pet first",
    "出题失败，请稍后再试": "Couldn't load a question. Please try again.", "请先选一句英文问候，或写一句英文留言": "Pick an English greeting or write a short English message first",
    "留言请控制在 80 个字符以内": "Please keep your message within 80 characters", "留言请用简短英文（字母、数字和常见标点）": "Please write a short English message (letters, numbers and common punctuation)",
    "金币不够，买不了这份小零食": "Not enough coins for this snack",
    "Qiqi 语言咖啡馆 · 3 句新西兰生活口语": "Qiqi's Language Café · 3-line NZ life English", "再练一次": "Try again", "用金币兑换种子、家具和搬家券。": "Trade coins for seeds, furniture and relocation vouchers.",
    "临海庄园 · 木栈道 · VIP": "Seaside estates · boardwalk · VIP", "樱花大道 · 山顶庄园 · VIP": "Cherry blossom lane · hilltop estates · VIP", "庄园": "estates",
    "当前金币：": "Coins: ", "临海庄园": "Seaside estates", "木栈道": "boardwalk", "樱花大道": "hilltop estates", "山顶庄园": "hilltop estates", "广场喷泉": "Plaza fountain", "松林": "Pine woods", "小溪木桥": "creek bridge",
    "🐾 宠物公园": "🐾 Pet Park", "← 返回": "← Back", "· 用金币兑换种子、家具和搬家券。": "· Trade coins for seeds, furniture and relocation vouchers.", "樱花大道": "Cherry blossom lane",
    "VIP 庄园": "VIP estates",
    "🏠 还没安家？免费选一块空地吧": "🏠 No home yet? Pick an empty plot for free",
    "首页": "Home", "院子": "Yard", "一楼": "1F", "二楼": "2F", "🏠 还没安家？": "🏠 No home yet?", "小镇中心": "Town Center", "金": "Coins", "还没安家？免费选一块空地吧": "No home yet? Pick an empty plot for free",
    "田园小院": "Garden Yard", "海边庭院": "Seaside Yard", "樱花庭院": "Sakura Yard", "森林小院": "Forest Yard",
    "小镇": "Town", "好友": "Friends", "装扮": "Outfit", "回家": "My Home", "地图": "Map",
    "返回主站": "Back to Home", "退出小镇": "Exit Town", "商店": "Shop", "布置": "Decorate", "仓库": "Storage",
    "拐角楼梯上二楼": "Stairs to 2F", "拐角楼梯回一楼": "Stairs to 1F", "房门 · 回院子": "Door · Yard",
    "找好友": "Find Friends", "传送": "Travel", "去逛逛": "Explore", "进入院子": "Visit Yard",
    "选空地": "Pick a plot", "点车站去各街区 · 点小路走动 · 拖动逛小镇": "Tap the station to travel · tap paths to walk · drag to explore",
    "打招呼": "Say hi", "说话": "Chat", "进院": "Visit", "发送": "Send", "街区": "Map", "我家": "My home", "好友": "Friends", "学习": "Study",
    "小镇地图": "Town Map", "小镇中心在中间，点任意街区直接过去逛逛": "Town Center is in the middle. Tap any district to go there.",
    "庄园": "Estate", "公共场所": "Public places", "住宅地": "Homes", "我在这里": "You are here",
    "小镇车站": "Town Station", "回家，或者直达四个街区": "Go home, or travel straight to a district", "换装": "Dress up",
    "挑一套今天逛小镇的衣服": "Pick an outfit for today's stroll", "上衣颜色": "Top color", "发型": "Hair", "进去看看": "Take a look", "小镇加载中…": "Loading Town…",
    "海景湾": "Seaview Bay", "中心商业街": "Central Market Street", "森林溪谷": "Forest Valley", "山顶花园": "Hilltop Garden", "山丘庄园": "Hilltop Garden",
    "临海庄园 · 木栈道": "Seaside estates · boardwalk", "广场喷泉 · 公共场所": "Plaza fountain · public places", "松林 · 小溪木桥": "Pine woods · creek bridge", "樱花大道 · 山顶庄园": "Cherry blossom lane · hilltop estates",
    "车站 · 草坪 · 湖畔 · 舞台市集": "Station · lawn · lakeside · stage & market",
    "许愿大树": "Wishing Tree", "湖畔钓鱼点": "Lakeside Fishing Spot", "露天舞台": "Open-air Stage", "市集摊位": "Market Stall", "公告栏": "Notice Board", "合影点": "Photo Spot",
    "大树": "Tree", "舞台": "Stage", "车站": "Station", "小吃": "Snacks", "手作": "Crafts", "花市": "Flowers",
    "Qiqi 语言咖啡馆": "Qiqi's Language Café", "语言咖啡馆": "Language Café", "Qiqi 语言": "Qiqi's Language", "小镇商店": "Town Shop", "职业学习中心": "Career Learning Center",
    "英语擂台": "English Arena", "宠物公园": "Pet Park", "预留空地": "Reserved plot", "小镇新设施筹备中，敬请期待": "New Town facility coming soon",
    "点杯咖啡，和 Qiqi 聊聊今天的英语": "Grab a coffee and chat in English with Qiqi", "金币换装扮、家具和宠物零食": "Spend coins on outfits, furniture and pet treats",
    "面试、职场英语的系统课程": "Structured interview and workplace English courses", "和邻居组队闯关，比比谁说得溜": "Team up with neighbors and see who speaks best",
    "带宠物来草坪上撒欢、交朋友": "Bring your pet to play on the lawn and make friends",
    "待入住": "Available", "会员大庄园": "Member estate", "免费入住": "Move in free", "搬入会员庄园": "Move into estate", "搬家到这里": "Move here",
    "进院参观": "Visit estate", "进院看看": "Visit", "申请入住庄园": "Apply to move in",
    "回家": "Go home", "选个房子安家": "Pick a house", "去选地": "Pick a plot", "直达": "Go", "四个街区直达": "Go straight to a district",
    "还没入住小镇 · 免费选一块空地安家": "You haven't moved in yet · pick an empty plot for free",
    "前往": "Go", "去找他": "Find them", "去车站": "Go to station", "知道了": "OK", "看看": "Look", "邻居": "Neighbor",
    "好友 · 小镇邻居": "Friends · Town neighbors",
    "暂无好友 · 下面是小镇邻居，先去拜访打个招呼吧": "No friends yet — visit your Town neighbors below",
    "暂无好友 · 小镇里暂时没有可拜访的邻居": "No friends yet — no neighbors to visit right now",
    "点一位好友，直接去 TA 的院子串门": "Tap a friend to visit their yard", "点一位邻居，去他所在的街区找他": "Tap a neighbor to find them in their district",
    "中心商业街的公共场所，点一个过去": "Public places on Central Market Street. Tap one to go.",
    "当前街区普通空地已满，可看看其他街区": "No regular empty plots here. Try another district.",
    "点击任意发光的空地即可免费安家": "Tap any highlighted empty plot to move in for free",
    "水面不能走哦，沿着小路和木栈道逛吧": "You can't walk on water. Follow the paths and boardwalk.",
    "草地不能踩，点小路走过去吧": "Stay off the grass. Tap a path to walk there.",
    "这条路走不通，换个小路的位置试试": "That way is blocked. Try another spot on the path.",
    "先走到一户人家的大门前吧": "Walk up to a front gate first", "附近没有邻居，走近一点再打招呼吧": "No neighbors nearby. Move closer to say hi.",
    "换好啦，新衣服很精神": "All set! Your new outfit looks great", "小镇数据已更新": "Town updated", "串门啦！": "Time to visit!", "这块地不错！": "Nice plot!",
    "说得好！我们去英语擂台练练？": "Well said! Want to practice at the English Arena?", "草坪好舒服": "The lawn feels so nice", "舞台晚上有活动哦": "There's a show on stage tonight",
    "Hello! 这边风景超棒的": "Hello! The view here is amazing", "Hi! 一起去咖啡馆坐坐？": "Hi! Want to grab a coffee together?",
    "你好呀！今天小镇天气真好": "Hi! Lovely weather in Town today", "你好！我刚练完今天的英语": "Hi! I just finished today's English practice",
    "敬请期待": "Coming soon", "筹备中，敬请期待": "Coming soon", "返回大厅": "Back to Lobby", "返回小镇": "Back to Town",
    "← 返回小镇": "← Back to Town", "← 返回街道": "← Back to street", "返回": "Back",
    "喂宠物": "Feed pet", "帮浇水": "Water plants", "❤️ 点赞": "❤️ Like", "关闭": "Close", "了解会员": "See membership", "离开": "Leave",
    "发送并继续": "Send & continue", "开始 3 句练习": "Start 3-line practice", "面试英语": "Interview English", "我的人生主线": "My life story",
    "种子礼包": "Seed pack", "随机家具": "Random furniture", "家具礼包": "Furniture pack", "随机掉落1颗种子": "1 random seed", "随机1件：盆栽/椅子/地毯/书架": "1 random item: plant/chair/rug/bookshelf", "搬家券": "Relocation voucher", "确认搬家": "Confirm move", "取消": "Cancel",
    "小镇场景，点击小路走动": "Town scene, tap a path to walk", "返回 TeamLingua 首页": "Back to TeamLingua home", "返回首页": "Back to home", "小地图": "Mini map",
    "放大": "Zoom in", "缩小": "Zoom out", "回到我身边": "Recenter on me", "说点什么…": "Say something…", "说话内容": "Message", "小镇菜单": "Town menu",
    "丸子头": "Bun", "长发": "Long hair", "棒球帽": "Cap", "公 告 栏": "Notice Board"
  };
  var EN_RULES = [
    [/^(\d+)\s*金币$/, function (m) { return m[1] + " coins"; }],
    [/^上衣颜色\s*(#.*)$/, function (m) { return "Top color " + m[1]; }],
    [/^陪 (.+) 玩单词$/, function (m) { return "Play words with " + m[1]; }],
    [/^答对了！(.+) 很高兴$/, function (m) { return "Correct! " + m[1] + " is happy"; }],
    [/^答错了，正确答案是 (.+)$/, function (m) { return "Not quite. The answer is " + m[1]; }],
    [/^今日奖励 (\d+) \/ (\d+)$/, function (m) { return "Today's rewards " + m[1] + " / " + m[2]; }],
    [/^发送给 (.+)$/, function (m) { return "Send to " + m[1]; }],
    [/^已送到！(.+) 收到了你的问候$/, function (m) { return "Sent! " + m[1] + " got your greeting"; }],
    [/^当前金币：(\d+)\s*金币 · 用金币兑换种子、家具和搬家券。$/, function (m) { return "Coins: " + m[1] + " · Trade coins for seeds, furniture and relocation vouchers."; }],
    [/^当前金币：(\d+)\s*金币$/, function (m) { return "Coins: " + m[1]; }],
    [/^(.+) · (\d+) 金币$/, function (m) { return trEn(m[1]) + " · " + m[2] + " coins"; }],
    [/^场所×(\d+)$/, function (m) { return "Places ×" + m[1]; }],
    [/^(.+?) · 场所×?(\d+)?$/, function (m) { return trEn(m[1]) + (m[2] ? " · Places ×" + m[2] : " · Places"); }],
    [/^第\s*(\d+)\s*区\s*·\s*(.*)$/, function (m) { return "District " + m[1] + " · " + trEn(m[2]); }],
    [/^已经在(.+)啦$/, function (m) { return "You're already in " + trEn(m[1]); }],
    [/^已来到(.+)$/, function (m) { return "Welcome to " + trEn(m[1]); }],
    [/^到家啦，#(\d+) · (.+)$/, function (m) { return "Home sweet home, #" + m[1] + " · " + trEn(m[2]); }],
    [/^去和 (.+) 打个招呼吧$/, function (m) { return "Go say hi to " + m[1]; }],
    [/^你好，(.+)！$/, function (m) { return "Hi, " + m[1] + "!"; }],
    [/^在(.+)逛街$/, function (m) { return "Strolling in " + trEn(m[1]); }],
    [/^#(\d+) · (.+) 的小屋$/, function (m) { return "#" + m[1] + " · " + m[2] + "'s house"; }],
    [/^(.+) 的庄园$/, function (m) { return m[1] + "'s estate"; }],
    [/^#(\d+) · (.+?) · (.+) 的家$/, function (m) { return "#" + m[1] + " · " + trEn(m[2]) + " · " + m[3] + "'s home"; }],
    [/^(.+) 的家$/, function (m) { return m[1] + "'s home"; }],
    [/^(.+) 的院子$/, function (m) { return m[1] + "'s yard"; }],
    [/^住在 #(\d+) · 点去 TA 的院子$/, function (m) { return "Lives at #" + m[1] + " · tap to visit their yard"; }],
    [/^进入\s*(.+)$/, function (m) { return "Enter " + trEn(m[1]); }],
    [/^「(.+)」功能即将开放，先逛逛吧$/, function (m) { return trEn(m[1]) + " is coming soon. Have a look around!"; }],
    [/^进院 #(\d+)$/, function (m) { return "Visit #" + m[1]; }],
    [/^(.+?) · 会员专属庄园（仅限会员入住）(.*)$/, function (m) { return trEn(m[1]) + " · Members-only estate" + (m[2] ? " · Available" : ""); }],
    [/^(.+?) · 已入住，敲敲门打个招呼吧$/, function (m) { return trEn(m[1]) + " · Occupied. Knock and say hi!"; }],
    [/^(.+?) · 免费入住，零门槛选作你的小镇新家$/, function (m) { return trEn(m[1]) + " · Move in free and make it your Town home"; }],
    [/^(.+?) · 空置小院，可使用搬家券搬来这里$/, function (m) { return trEn(m[1]) + " · Empty yard. Use a relocation voucher to move here"; }],
    [/^#(\d+) · 待入住空地$/, function (m) { return "#" + m[1] + " · Empty plot"; }],
    [/^#(\d+) · 待入住$/, function (m) { return "#" + m[1] + " · Available"; }],
    [/^(.+?) · 当前所在$/, function (m) { return trEn(m[1]) + " · You are here"; }],
    [/^入住成功！欢迎来到 #(\d+)$/, function (m) { return "Welcome to your new home #" + m[1]; }],
    [/^入住成功！#(\d+) 是你的新家$/, function (m) { return "Done! #" + m[1] + " is your new home"; }],
    [/^搬家成功！新家 #(\d+)$/, function (m) { return "Moved! #" + m[1] + " is your new home"; }],
    [/^搬家到 #(\d+)(.*)$/, function (m) { return "Move to #" + m[1] + "?"; }]
  ];
  function isEnTown() { try { var l = lang(); return !!l && l !== "zh"; } catch (_) { return false; } }
  function trEn(s) {
    if (s == null) return s;
    var raw = String(s);
    var lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0];
    var core = raw.trim();
    if (!core || !/[\u4e00-\u9fff]/.test(core)) return raw;
    if (EN_MAP[core]) return lead + EN_MAP[core] + tail;
    for (var i = 0; i < EN_RULES.length; i++) {
      var m = core.match(EN_RULES[i][0]);
      if (m) return lead + EN_RULES[i][1](m) + tail;
    }
    if (core.indexOf(" · ") >= 0) {
      var parts = core.split(" · "), changed = false;
      var out = parts.map(function (p) { var q = trEn(p); if (q !== p) changed = true; return q; });
      if (changed) return lead + out.join(" · ") + tail;
    }
    return raw;
  }
  var I18N_ATTRS = ["aria-label", "placeholder", "title"];
  var AV_EN = { "咖": "C", "啡": "C", "小": "S", "职": "L", "英": "A", "宠": "P", "预": "R" };
  function trNode(n) {
    if (n.nodeType === 3) {
      var pe = n.parentElement;
      if (pe && pe.classList && pe.classList.contains("avatar") && AV_EN[(n.nodeValue || "").trim()]) {
        if (n.__ttZh == null) n.__ttZh = n.nodeValue;
        n.__ttEn = AV_EN[n.__ttZh.trim()];
        if (n.nodeValue !== n.__ttEn) n.nodeValue = n.__ttEn;
        return;
      }
      var cur = n.nodeValue;
      if (n.__ttZh != null && cur !== n.__ttEn && cur !== n.__ttZh) n.__ttZh = null;
      var src = n.__ttZh != null ? n.__ttZh : cur;
      if (!/[\u4e00-\u9fff]/.test(src)) return;
      var en = trEn(src);
      if (en !== src) { n.__ttZh = src; n.__ttEn = en; if (cur !== en) n.nodeValue = en; }
      return;
    }
    if (n.nodeType !== 1) return;
    for (var i = 0; i < I18N_ATTRS.length; i++) {
      var a = I18N_ATTRS[i], v = n.getAttribute(a);
      if (v && /[\u4e00-\u9fff]/.test(v)) {
        var key = "__ttZh_" + a;
        if (n[key] == null || (v !== n[key] && v !== n["__ttEn_" + a])) n[key] = v;
        var e2 = trEn(n[key]);
        if (e2 !== n[key]) { n["__ttEn_" + a] = e2; if (v !== e2) n.setAttribute(a, e2); }
      }
    }
    for (var c = n.firstChild; c; c = c.nextSibling) trNode(c);
  }
  function restoreNode(n) {
    if (n.nodeType === 3) { if (n.__ttZh != null && n.nodeValue === n.__ttEn) n.nodeValue = n.__ttZh; return; }
    if (n.nodeType !== 1) return;
    I18N_ATTRS.forEach(function (a) { var key = "__ttZh_" + a; if (n[key] != null && n.getAttribute(a) === n["__ttEn_" + a]) n.setAttribute(a, n[key]); });
    for (var c = n.firstChild; c; c = c.nextSibling) restoreNode(c);
  }
  var i18nMo = null, i18nBusy = false;
  function townI18nRoots() {
    return [$("tlTown"), $("tlPetPark"), $("ttSheet"), $("ttCafe"), $("ttYard"), $("ttBackStreet"), document.body.classList.contains("tltown-dress") ? $("crDress") : null].filter(Boolean);
  }
  function applyTownLang() {
    var roots = townI18nRoots();
    i18nBusy = true;
    try { roots.forEach(isEnTown() ? trNode : restoreNode); } catch (_) {}
    i18nBusy = false;
  }
  function scheduleTownLang() {
    if (S.dressFromTown) { try { setDressBackLabel(true); } catch (_) {} }
    if (S.i18nT) return;
    S.i18nT = setTimeout(function () { S.i18nT = null; applyTownLang(); }, 30);
  }
  function installTownI18n() {
    if (S.i18nInstalled) return;
    S.i18nInstalled = true;
    try {
      i18nMo = new MutationObserver(function () { if (!i18nBusy) scheduleTownLang(); });
      i18nMo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-label", "placeholder", "title", "class"] });
    } catch (_) {}
    try {
      if (typeof window.setLang === "function" && !window.setLang.__ttTown) {
        var orig = window.setLang;
        var wrapped = function () { var r = orig.apply(this, arguments); setTimeout(applyTownLang, 0); return r; };
        wrapped.__ttTown = true;
        window.setLang = wrapped;
      }
    } catch (_) {}
    try {
      var P = CanvasRenderingContext2D.prototype;
      if (!P.__ttTown) {
        P.__ttTown = true;
        ["fillText", "strokeText", "measureText"].forEach(function (fn) {
          var o = P[fn];
          P[fn] = function (text) {
            if (isEnTown() && this.canvas && this.canvas.closest && this.canvas.closest("#tlTown")) {
              arguments[0] = trEn(text);
            }
            return o.apply(this, arguments);
          };
        });
      }
    } catch (_) {}
    applyTownLang();
  }

  /* ---------------- Open / Close Town ---------------- */
  function dismissLanding() {
    try {
      if (!/[?&](town=1|town=yard|town_preview=1)/.test(location.search)) return;
      setCls("tl69-landing", false);
      var L = $("tl69Landing");
      if (L) L.style.display = "none";
    } catch (_) {}
  }

  function show() {
    // T223: 在个人家园/拜访院子期间，body class 变化触发的 syncTab 不得把小镇重新显示并重启渲染循环（否则循环叠加导致页面卡死）
    if (S.yard) { dismissLanding(); return; }
    if (S.open && $("tlTown") && !$("tlTown").hidden) { dismissLanding(); return; }
    if (!window.TLMiaTown) { setTimeout(show, 40); return; }
    build();
    S.open = true;
    dismissLanding();
    var root = $("tlTown");
    if (root) {
      root.hidden = false;
      root.style.display = "";
      root.style.pointerEvents = "";
    }
    setCls("tltown-on", true);
    var farm = $("tlFarm");
    if (farm && !S.yard) farm.hidden = true;
    if (window.TownApp && window.TownApp.setActive) window.TownApp.setActive(true);
    loadState();
    connectRealtime();
    installTownI18n();
    scheduleTownLang();
  }

  function hide() {
    if (!S.open && (!$("tlTown") || $("tlTown").hidden)) return;
    S.open = false;
    var root = $("tlTown");
    if (root) root.hidden = true;
    if (window.TownApp && window.TownApp.setActive) window.TownApp.setActive(false);
    if (window.TownApp && window.TownApp.closeOverlays) window.TownApp.closeOverlays();
    setCls("tltown-on", false);
    setCls("tltown-yard", false);
    setCls("tltown-yard-farm", false);
    leaveYard(true);
    closeCafe();
    closeSheet();
    if (S.ch) { try { var sb = sbClient(); if (sb && typeof sb.removeChannel === "function") sb.removeChannel(S.ch); else if (S.ch.unsubscribe) S.ch.unsubscribe(); } catch (_) {} S.ch = null; }
  }

  function exitToHome() {
    hide();
    try {
      if (typeof window.tl69SetTab === "function") window.tl69SetTab("learn");
      else document.body.classList.remove("tl69-tab-pet");
    } catch (_) {}
  }

  function syncTab() {
    var on = document.body.classList.contains("tl69-tab-pet");
    if (on) show(); else hide();
  }

  window.tlTown = {
    open: show,
    close: exitToHome,
    hide: hide,
    ownsHomeTab: function () { return true; },
    inYard: function () { return S.yard; },
    state: S,
    enterYard: enterYard,
    visitHomeByUser: visitHomeByUser,
    leaveYard: leaveYard,
    myTier: myTier
  };

  window.tlTownOpen = function () {
    try { if (typeof window.tl69SetTab === "function") window.tl69SetTab("pet"); } catch (_) {}
    show();
  };
  window.tlFarmOpen = function () { window.tlTownOpen(); };

  var watchedUid = null;
  function watchLogin() {
    watchedUid = uid();
    var tries = 0;
    var iv = setInterval(function () {
      if (document.hidden) return;
      tries++;
      var u = uid();
      if (u !== watchedUid) {
        watchedUid = u;
        if (u && S.open) { S.myPlot = null; S.backend = false; loadState(true); connectRealtime(); }
        else if (!u) { S.myPlot = null; S.backend = false; S.lastCoins = null; if (S.open) loadState(true); }
      } else if (u && S.open) {
        // 余额/宠物在登录后才到位时补同步
        var pts = window.appState.currentUser && window.appState.currentUser.points;
        if (pts != null && +pts !== S.lastCoins) syncToTownApp({ silent: true });
      }
      if (tries > 400) clearInterval(iv);
    }, 3000);
  }

  /* T248: 宠物入口 —— 小镇 / 自己院子 / 自己小屋左侧常驻「宠物」，打开原「我的宠物」页（#tl69PetView），参观别人院子时隐藏 */
  function petEntrySync() {
    var root = $("tlTown");
    if (!root) return;
    var btn = $("tlPetEntryBtn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "tlPetEntryBtn";
      btn.className = "glass";
      btn.setAttribute("aria-label", "宠物");
      btn.title = "我的宠物";
      btn.innerHTML = '<span class="peIco" aria-hidden="true">🐾</span><span class="peTxt">宠物</span>';
      btn.addEventListener("click", function (e) { e.stopPropagation(); openPetEntry(); });
      root.appendChild(btn);
    }
    var hide = !S.open || root.hidden || document.body.classList.contains("tl-visiting") ||
      document.body.classList.contains("tl-petentry-open") || document.body.classList.contains("tlpetpark-on");
    btn.hidden = !!hide;
    var back = $("tlPetEntryBack");
    if (!back) {
      back = document.createElement("button");
      back.type = "button";
      back.id = "tlPetEntryBack";
      back.innerHTML = '<span aria-hidden="true">←</span> <span>返回小镇</span>';
      back.addEventListener("click", function () { closePetEntry(); });
      document.body.appendChild(back);
    }
    back.hidden = !document.body.classList.contains("tl-petentry-open");
    var backTxt = back.querySelector("span:last-child");
    if (backTxt) {
      var stScene = "";
      try { stScene = window.TownApp && window.TownApp.getState ? window.TownApp.getState().scene : ""; } catch (_) {}
      var want = stScene === "home" ? (isEnTown() ? "Back to Yard" : "返回院子")
        : stScene === "cottage" ? (isEnTown() ? "Back to House" : "返回小屋")
        : (isEnTown() ? "Back to Town" : "返回小镇");
      if (backTxt.textContent !== want) backTxt.textContent = want;
    }
  }
  function openFullPetView() {
    var v = $("tl69PetView");
    if (!v) return;
    document.body.classList.add("tl-petentry-open");
    try { if (typeof window.refreshPetPanel === "function") { var pr = window.refreshPetPanel(); if (pr && pr.catch) pr.catch(function () {}); } } catch (_) {}
    try { window.scrollTo(0, 0); v.scrollTop = 0; } catch (_) {}
    petEntrySync();
    scheduleTownLang();
  }
  window.t269bRefreshOwnPet = t269bRefreshOwnPet;
  function t269bRefreshOwnPet(done) {
    /* t269b N4: a pet adopted after the yard loaded should show without a reload */
    var me = uid();
    if (!me) { if (done) done(); return; }
    rpc("town_owner_pet", { p_owner_id: me }).then(function (pr) {
      if (window.TownApp && typeof window.TownApp.setState === "function" && !(typeof window.TownApp.isVisiting === "function" && window.TownApp.isVisiting())) {
        if (pr && pr.adopted && pr.name) {
          var psrc = pr.species ? ("pets3d/pet-" + pr.species + "-" + (pr.stage || "baby") + ".webp") : "";
          S.myPet = { name: pr.name, src: psrc, satiety: pr.fullness != null ? +pr.fullness : 80 };
          window.TownApp.setState({ silent: true, home: { pet: { adopted: true, name: pr.name, src: psrc, satiety: S.myPet.satiety } } });
        }
      }
    }).catch(function () {}).then(function () { if (done) done(); });
  }
  function openPetEntry() {
    if (document.body.classList.contains("tl-visiting")) return;
    var t269st = null;
    try { t269st = window.TownApp && window.TownApp.getState ? window.TownApp.getState() : null; } catch (_) {}
    var t269has = !!(t269st && t269st.home && t269st.home.pet && t269st.home.pet.adopted && t269st.home.pet.name);
    if (!t269has && !openPetEntry.t269bChecking && uid()) {
      openPetEntry.t269bChecking = true;
      t269bRefreshOwnPet(function () { openPetEntry.t269bChecking = false; openPetEntry(); });
      return;
    }
    var st = null;
    try { st = window.TownApp && window.TownApp.getState ? window.TownApp.getState() : null; } catch (_) {}
    if (st && (st.scene === "home" || st.scene === "cottage") && st.home && st.home.pet && st.home.pet.adopted && st.home.pet.name) {
      var pet = st.home.pet;
      var pname = pet.name || "宠物";
      var sat = Math.max(0, Math.min(100, Math.round(+pet.satiety || 0)));
      var statusTxt = sat < 30 ? t("有点饿了，快喂点吃的吧", "Hungry — time for a snack!") : t("精神满满，正在院子里撒欢", "Happy and full of energy");
      openSheet(
        '<h3>🐾 ' + esc(pname) + '</h3>' +
        '<p>' + esc(t("饱食度：", "Fullness: ")) + '<b>' + sat + '%</b> · ' + esc(statusTxt) + '</p>' +
        '<div class="row">' +
        '<button type="button" class="tt-btn pri" data-tt="yardpet_feed">' + esc(t("喂食", "Feed")) + '</button>' +
        '<button type="button" class="tt-btn" data-tt="yardpet_pat" data-name="' + esc(pname) + '">' + esc(t("摸摸它", "Pat")) + '</button>' +
        '<button type="button" class="tt-btn" data-tt="yardpet_full">' + esc(t("宠物屋 / 串门", "Pet House")) + '</button>' +
        '<button type="button" class="tt-btn" data-tt="close">' + esc(t("关闭", "Close")) + '</button>' +
        '</div>'
      );
      return;
    }
    if (st && (st.scene === "home" || st.scene === "cottage")) {
      openSheet(
        '<h3>🐾 ' + esc(t("你还没有宠物", "You don't have a pet yet")) + '</h3>' +
        '<p>' + esc(t("去宠物屋领养一只，它才会出现在院子里。", "Adopt one in the pet house and it will appear in your yard.")) + '</p>' +
        '<div class="row">' +
        '<button type="button" class="tt-btn pri" data-tt="yardpet_full">' + esc(t("去领养", "Adopt")) + '</button>' +
        '<button type="button" class="tt-btn" data-tt="close">' + esc(t("关闭", "Close")) + '</button>' +
        '</div>'
      );
      return;
    }
    openFullPetView();
  }
  function closePetEntry() {
    document.body.classList.remove("tl-petentry-open");
    petEntrySync();
  }
  window.tlPetEntry = { open: openPetEntry, close: closePetEntry };
  setInterval(petEntrySync, 500);


  /* Check-in reward links: always open the signed-in user's own yard. */
  (function () {
    var params = new URLSearchParams(location.search);
    var target = params.get("open");
    if (params.get("town") !== "yard" || ["pet", "plant", "shop", "feed"].indexOf(target) < 0) return;

    var timer = null;
    var opened = false;
    var openingFor = null;
    var loginPrompted = false;
    var petResult = null;
    var petRequested = false;
    var entered = false;
    var started = Date.now();

    function finish() {
      if (timer) clearInterval(timer);
      timer = null;
      try {
        var url = new URL(location.href);
        url.searchParams.delete("open");
        url.searchParams.set("town", "1");
        history.replaceState(history.state, "", url.pathname + url.search + url.hash);
      } catch (_) {}
    }

    function tick() {
      // Preserve the pending destination while the visitor signs in.
      var user = uid();
      if (!user) {
        if (!loginPrompted && !hasStoredSession() && Date.now() - started > 1800) {
          if (typeof window.tl69OpenAuth === "function") {
            window.tl69OpenAuth("login");
            loginPrompted = true;
          }
        }
        return;
      }
      if (openingFor && openingFor !== user) {
        finish();
        return;
      }
      if (!window.TLMiaTown) return;
      if (!opened) {
        opened = true;
        openingFor = user;
        dismissLanding();
        window.tlTownOpen();
      }
      if (!window.TownApp) return;
      if (S.lastStateLoadUid !== user || !S.plotLoaded) return;

      if (target === "pet" && !petRequested) {
        petRequested = true;
        rpc("town_owner_pet", { p_owner_id: user }).then(function (pr) {
          petResult = pr || { adopted: false };
        }).catch(function () {
          petResult = { error: true };
        });
      }

      if (window.TownApp.isVisiting && window.TownApp.isVisiting()) {
        window.TownApp.leaveVisit("town");
        return;
      }
      var st = window.TownApp.getState();
      if (st.scene !== "home") {
        if (!entered) {
          entered = true;
          enterYard(null, S.myPlot || null);
        }
        return;
      }
      // enterHome removes all overlays at the end of its transition; st.scene changes then.
      var fade = document.querySelector("#tlTown #fade");
      if (fade && fade.style.opacity === "1") return;

      if (target === "pet") {
        if (!petResult) return;
        if (petResult.error) {
          openFullPetView();
        } else if (petResult.adopted && petResult.name) {
          var src = petResult.species
            ? "pets3d/pet-" + petResult.species + "-" + (petResult.stage || "baby") + ".webp" : "";
          window.TownApp.setState({ silent: true, home: { pet: {
            adopted: true, name: petResult.name, src: src,
            satiety: petResult.fullness != null ? +petResult.fullness : 80
          } } });
          openPetEntry();
        } else if (typeof window.openPetAdoptModal === "function") {
          window.openPetAdoptModal();
        } else {
          openFullPetView();
        }
      } else if (target === "feed") {
        openFullPetView();
        var feedTries = 0;
        var feedTimer = setInterval(function () {
          feedTries++;
          var ps = window.appState && window.appState.petStatus;
          if (typeof window.tlOpenCheckinPetFood === "function" && ps && (ps.pet || ps.ok === true)) {
            if (window.tlOpenCheckinPetFood()) { clearInterval(feedTimer); return; }
          }
          if (feedTries >= 40) clearInterval(feedTimer);
        }, 250);
      } else if (target === "plant") {
        window.TownApp.openCheckinPlanting();
      } else if (target === "shop") {
        var furnitureShop = sessionStorage.getItem("tl_open_furniture_shop") === "1";
        sessionStorage.removeItem("tl_open_furniture_shop");
        window.TownApp.openDecorate(furnitureShop ? "furnitureShop" : "yardShop");
      }
      finish();
    }

    function start() { timer = setInterval(tick, 250); }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  })();

  /* Sync the town as soon as the shared session becomes available. */
  (function () {
    var town = new URLSearchParams(location.search).get("town");
    if (town !== "1" && town !== "yard") return;
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var u = uid();
      if (u && S.open) {
        if (S.lastStateLoadUid !== u) {
          watchedUid = u;
          S.myPlot = null;
          S.backend = false;
          loadState(true);
          connectRealtime();
        }
        clearInterval(timer);
      } else if (tries >= 240) clearInterval(timer);
    }, 250);
  })();

  function watch() {
    var mo = new MutationObserver(syncTab);
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    syncTab();
    watchLogin();
    try {
      if (/[?&](town=1|town_preview=1)/.test(location.search)) {
        setTimeout(function () { dismissLanding(); window.tlTownOpen(); }, 600);
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
  else watch();
})();

/* t269b N4: refresh the yard pet right after adoption */
(function t269bAdoptWrap() {
  function hook() {
    var f = window.adoptPet;
    if (typeof f !== "function" || f.__t269b) return;
    var wrapped = async function () {
      var r = await f.apply(this, arguments);
      try { if (typeof window.t269bRefreshOwnPet === "function") window.t269bRefreshOwnPet(); } catch (_) {}
      return r;
    };
    wrapped.__t269b = true;
    window.adoptPet = wrapped;
  }
  hook();
  var n = 0;
  var timer = setInterval(function () { hook(); if (++n > 15) clearInterval(timer); }, 2000);
})();

/* t269b N4: adoption buttons may replace window.adoptPet later, so refresh the yard pet after the adopt click */
document.addEventListener("click", function (e) {
  var t = e.target && e.target.closest ? e.target.closest("#petAdoptBtn, #petAdoptMoreBtn, [onclick*=adoptPet]") : null;
  if (!t) return;
  setTimeout(function () { if (typeof window.t269bRefreshOwnPet === "function") window.t269bRefreshOwnPet(); }, 1200);
  setTimeout(function () { if (typeof window.t269bRefreshOwnPet === "function") window.t269bRefreshOwnPet(); }, 3000);
}, true);
