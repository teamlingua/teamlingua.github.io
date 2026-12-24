/* TeamLingua Town Integration Bridge (Mia 3D Clay Frontend <-> TeamLingua & Supabase) */
(function () {
  "use strict";

  var SHOP = [
    { k: "seeds", zh: "种子礼包", en: "Seed pack", price: 20, vip: false },
    { k: "furniture", zh: "随机家具", en: "Random furniture", price: 40, vip: false },
    { k: "voucher", zh: "搬家券", en: "Relocation voucher", price: 200, vip: false }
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
    cafeLeft: 60,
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
    return (u && (u.name || u.username)) || t("WeiWei", "Me");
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
  function coinsNow() {
    var u = (window.appState || {}).currentUser;
    if (u && Number.isFinite(+u.points)) return +u.points;
    var saved = lsGet("tl_town_coins", null);
    return Number.isFinite(+saved) ? +saved : 200;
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
    var dress = typeof o.top === "string" && o.top.indexOf("dr_") === 0;
    var urls = [base + g + "_body.webp"];
    if (!dress && o.bot) urls.push(base + g + "_bot_" + o.bot + ".webp");
    if (o.shoe && o.shoe !== "none") urls.push(base + g + "_shoe_" + o.shoe + ".webp");
    if (o.top) urls.push(base + g + "_top_" + o.top + ".webp");
    if (o.hair && !(g === "m" && o.hair === "buzz")) urls.push(base + g + "_hair_" + o.hair + ".webp");
    return '<span class="tt-fig ' + (cls || "") + '">' + urls.map(function (u) { return '<img alt="" src="' + esc(u) + '" onerror="this.style.visibility=\'hidden\'">'; }).join("") + "</span>";
  }
  function zoneNameOf(n) {
    var z = zoneOfPlot(n);
    return zh() ? ({ bay: "海景湾", market: "中心商业街", forest: "森林溪谷", hill: "山丘庄园" }[z] || "小镇") : z;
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
          '<div class="tt-prof-sub">🏡 ' + t("第", "District ") + S.district + t("区", "") + " · " + esc(zoneNameOf(plotId)) + " · #" + plotId +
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
  function defaultChatOutfit() {
    return { gender: "m", hair: "buzz", top: "tee", bot: "khaki", shoe: "none" };
  }
  function resolveChatOutfit() {
    if (S.chatOutfit && (S.chatOutfit.gender === "f" || S.chatOutfit.gender === "m")) return S.chatOutfit;
    var cached = lsGet("tl_town_chat_outfit", null);
    if (cached && (cached.gender === "f" || cached.gender === "m")) return cached;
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
    return n === 1 || n === 2 || n === 23 || n === 24;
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
  function setCls(c, on) { document.body.classList.toggle(c, !!on); }

  function claimErrorText(code) {
    if (code === "vip_required") return t("VIP 庄园仅限会员入住", "VIP estates require membership");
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
  }
  function closeSheet() {
    var el = $("ttSheet");
    if (el) { el.hidden = true; el.innerHTML = ""; }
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
      coins: coinsNow(),
      chatOutfit: resolveChatOutfit(),
      pet: resolveMyPet()
    };
    if (savedOutfit && savedOutfit.outfit) myPlayer.outfit = savedOutfit.outfit;
    if (savedOutfit && [0, 1, 2].indexOf(savedOutfit.hairStyle) >= 0) myPlayer.hairStyle = savedOutfit.hairStyle;

    var payload = {
      silent: opts.silent !== false,
      districtNo: S.district,
      myPlotId: S.myPlot ? +S.myPlot.plot_no : null,
      myHome: S.myPlot && S.myPlot.plot_no ? { zoneId: S.myPlot.zone || zoneOfPlot(S.myPlot.plot_no), plotId: +S.myPlot.plot_no } : null,
      showUnhomedPrompt: !(S.myPlot && S.myPlot.plot_no),
      myPlayer: myPlayer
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

    window.TownApp.setState(payload);
  }

  function refreshPlots(force) {
    if (!uid()) return Promise.resolve();
    var now = Date.now();
    if (!force && now - S.lastPlotFetch < 15000) return Promise.resolve();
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

  function loadState() {
    S.vouchers = lsGet("tl_town_vouchers", 0) || 0;
    S.seeds = lsGet("tl_town_seeds", 0) || 0;
    var used = lsGet("tl_town_ai_" + aucklandDay(), 0) || 0;
    S.aiLeft = Math.max(0, 3 - used);
    if (!uid()) {
      var localMine = lsGet("tl_town_my_plot", null);
      if (localMine && localMine.plot_no) S.myPlot = localMine;
      syncToTownApp({ silent: true });
      return;
    }
    syncToTownApp({ silent: true });
    rpc("my_membership_status").then(function (d) {
      if (d && (d.period || d.tier)) {
        S.tier = normTier(d.period || d.tier) || d.period || d.tier;
        syncToTownApp({ silent: true });
      }
    }).catch(function () {});
    rpc("town_vip_grace").catch(function () {});
    rpc("town_bootstrap").then(function (d) {
      if (d && d.ok) {
        S.backend = true;
        if (d.my_plot && d.my_plot.plot_no) S.myPlot = d.my_plot;
      }
      return refreshPlots(true);
    }).catch(function () {
      syncToTownApp({ silent: true });
    });
    rpc("farm_friends").then(function (rows) {
      if (Array.isArray(rows)) S.friends = rows;
    }).catch(function () {});
    rpc("dress_get_state").then(function (r) {
      var o = r && (r.outfit || r.saved || r.sel || (r.gender ? r : null));
      if (o && (o.gender === "f" || o.gender === "m")) {
        S.chatOutfit = {
          gender: o.gender,
          hair: o.hair || (o.gender === "f" ? "bob" : "buzz"),
          top: o.top || "tee",
          bot: o.bot || (o.gender === "f" ? "dshorts" : "khaki"),
          shoe: o.shoe || "none"
        };
        lsSet("tl_town_chat_outfit", S.chatOutfit);
        syncToTownApp({ silent: true });
      }
    }).catch(function () {});
    if (!resolveMyPet()) {
      var sb = sbClient();
      if (sb && typeof sb.from === "function") {
        Promise.resolve(sb.from("user_pets").select("species,stage,name").eq("user_id", uid()).maybeSingle()).then(function (res) {
          if (res && res.data && res.data.species) {
            S.myPet = petRecordToTownPet(res.data);
            syncToTownApp({ silent: true });
          }
        }).catch(function () {});
      }
    }
  }

  /* ---------------- Claim / Move Plot ---------------- */
  function claimPlot(plotNo, moving) {
    plotNo = +plotNo;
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
          plots: [{ id: plotNo, occupied: true, owner: meName() }]
        });
      }
      toast(t("入住成功！欢迎来到 #" + plotNo, "Moved into #" + plotNo));
    }
    if (!uid() || !S.backend) {
      applyLocal();
      return;
    }
    var fn = moving ? "town_move_plot" : "town_claim_plot";
    rpc(fn, { p_district_no: S.district, p_plot_no: plotNo }).then(function (r) {
      if (!r || r.ok === false) {
        toast(claimErrorText(r && r.error));
        return;
      }
      if (r.plot) S.myPlot = r.plot;
      refreshPlots(true);
      toast(moving ? t("搬家成功！新家 #" + plotNo, "Moved to #" + plotNo) : t("入住成功！#" + plotNo + " 是你的新家", "Claimed #" + plotNo));
    }).catch(function () {
      toast(claimErrorText("error"));
    });
  }

  function handleNeedHome() {
    if (uid() && S.backend) {
      rpc("town_auto_claim").then(function (r) {
        if (r && r.ok && r.plot) {
          S.myPlot = r.plot;
          refreshPlots(true).then(function () {
            if (window.TownApp && typeof window.TownApp.goHome === "function") window.TownApp.goHome();
          });
          toast(t("已为你自动分配 #" + r.plot.plot_no + "，欢迎回家！", "Assigned #" + r.plot.plot_no));
        } else {
          toast(t("点街区里的任意空地即可申请入住", "Tap any empty plot to claim your home"));
        }
      }).catch(function () {
        toast(t("点街区里的任意空地即可申请入住", "Tap any empty plot to claim your home"));
      });
      return;
    }
    // Guest/demo fallback: find first empty non-VIP plot
    var st = window.TownApp ? window.TownApp.getState() : null;
    var empty = st && st.plots ? st.plots.filter(function (p) { return !p.occupied && !p.vip; })[0] : null;
    if (empty) {
      claimPlot(empty.id, false);
      if (window.TownApp && typeof window.TownApp.goHome === "function") window.TownApp.goHome();
    } else {
      toast(t("点街区里的任意空地即可申请入住", "Tap any empty plot to claim your home"));
    }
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

  function enterYard(owner, plot) {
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
    showTownAfterFarm();
  }

  /* ---------------- Qiqi Language Cafe ---------------- */
  function openCafe(role) {
    S.cafe = true;
    var cafe = $("ttCafe");
    if (!cafe) return;
    cafe.hidden = false;
    cafe.classList.remove("tt-in"); void cafe.offsetWidth; cafe.classList.add("tt-in");
    var cast = $("ttCafeCast");
    if (cast) {
      cast.innerHTML =
        '<div class="tt-person"><div class="nm">' + esc(meName()) + "</div></div>" +
        '<div class="tt-person"><div class="nm">Qiqi</div></div>';
    }
    startDialog(role || "cafe");
  }
  function closeCafe() {
    S.cafe = false;
    var cafe = $("ttCafe");
    if (cafe) { cafe.hidden = true; cafe.classList.remove("tt-in"); }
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
    S.cafeLeft = 60;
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
        "<p><b>Qiqi 语言咖啡馆 · 1 分钟新西兰生活口语</b></p>" +
        "<p>" + t("点开始后和 Qiqi 练一轮日常英语对话，完成可领 +15 金币和 +1 种子。", "Complete a short English chat with Qiqi for +15 coins and +1 seed.") + "</p>" +
        '<div class="row"><button type="button" class="tt-btn pri" data-tt="startchat">开始 1 分钟练习</button>' +
        '<button type="button" class="tt-btn" data-tt="leavecafe">离开</button></div>';
      return;
    }
    var step = d.lines[d.i];
    if (!step || S.cafeLeft <= 0) {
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
  function buyItem(k) {
    var it = SHOP.filter(function (x) { return x.k === k; })[0];
    if (!it) return;
    if (it.vip && !isVip()) { toast(t("仅限会员购买", "VIP only")); return; }
    function localBuy() {
      var c = coinsNow();
      if (c < it.price) { toast(t("金币不够", "Not enough coins")); return; }
      var u = (window.appState || {}).currentUser;
      if (u && Number.isFinite(+u.points)) u.points = c - it.price;
      else lsSet("tl_town_coins", c - it.price);
      if (k === "voucher") { S.vouchers += 1; lsSet("tl_town_vouchers", S.vouchers); }
      syncToTownApp({ silent: true });
      toast(t("购买成功：" + it.zh, "Purchased"));
    }
    if (uid() && S.backend) {
      rpc("town_buy", { p_item: k }).then(function (r) {
        if (r && r.ok === false) {
          toast(r.error === "not_enough_points" ? t("金币不够", "Not enough coins") : t("购买失败", "Purchase failed"));
          return;
        }
        if (r && r.points != null && window.appState && window.appState.currentUser) window.appState.currentUser.points = r.points;
        if (k === "voucher") S.vouchers += 1;
        syncToTownApp({ silent: true });
        toast(t("购买成功：" + it.zh, "Purchased"));
      }).catch(localBuy);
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
      var html = "<h3>小镇商店</h3><p>当前金币：<b>" + coinsNow().toLocaleString("en-NZ") + " 金币</b> · 用金币兑换种子、家具和搬家券。</p>";
      SHOP.forEach(function (it) {
        html += '<div class="row"><button type="button" class="tt-btn' + (it.vip ? " gold" : " pri") + '" data-tt="buy" data-k="' + it.k + '">' + it.zh + " · " + it.price + " 金币</button></div>";
      });
      html += '<div class="row"><button type="button" class="tt-btn" data-tt="close">关闭</button></div>';
      openSheet(html);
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

  /* ---------------- Friends List (farm_friends + Town neighbors) ---------------- */
  function openFriendsList() {
    if (!window.TownApp || typeof window.TownApp.openList !== "function") return;
    function render(friends) {
      var rows = [];
      var list = Array.isArray(friends) ? friends : [];
      list.forEach(function (f) {
        var plot = (S.plots || []).filter(function (p) { return p.owner_id && String(p.owner_id) === String(f.id); })[0];
        var fName = f.name || f.username || t("好友", "Friend");
        rows.push({
          avatarText: fName[0] || "友",
          avatarColor: "#58b368",
          title: fName,
          badge: (window.tlMemberTier && window.tlMemberTier(f.id)) || "",
          sub: plot ? ("住在 #" + plot.plot_no + " · 点去 TA 的院子") : "去 TA 的院子串门",
          btnText: "进院",
          onClick: function () { enterYard(plot || { owner_id: f.id, owner_name: fName }, plot || { zone: "bay", owner_id: f.id, owner_name: fName }); }
        });
      });
      if (!rows.length) {
        var st = window.TownApp.getState();
        (st.players || []).forEach(function (pl) {
          rows.push({
            avatarText: pl.name[0] || "?",
            avatarColor: pl.outfit || "#58b368",
            title: pl.name,
            badge: pl.badge || "",
            sub: "在小镇逛街 · 点去打招呼",
            btnText: "去找他",
            onClick: function () {
              var go = function () { window.TownApp.walkNear(pl.x, pl.y); toast("去和 " + pl.name + " 打个招呼吧"); };
              if (st.zone !== pl.zone) window.TownApp.switchZone(pl.zone, { then: go }); else go();
            }
          });
        });
      }
      window.TownApp.openList("好友", list.length ? "点一位好友，直接去 TA 的院子串门" : "还没有好友，先和街上的邻居打个招呼吧", rows);
    }
    if (uid() && S.backend && !S.friends.length) {
      rpc("farm_friends").then(function (rows) {
        S.friends = Array.isArray(rows) ? rows : [];
        render(S.friends);
      }).catch(function () { render([]); });
    } else {
      render(S.friends);
    }
  }

  /* ---------------- Chatroom dress-up over Town ---------------- */
  function reloadMyOutfit() {
    if (!uid()) return;
    rpc("dress_get_state").then(function (r) {
      var o = r && (r.outfit || r.saved || (r.gender ? r : null));
      if (o && (o.gender === "f" || o.gender === "m")) {
        S.chatOutfit = { gender: o.gender, hair: o.hair || (o.gender === "f" ? "bob" : "buzz"), top: o.top || "tee",
          bot: o.bot || (o.gender === "f" ? "dshorts" : "khaki"), shoe: o.shoe || "none" };
        lsSet("tl_town_chat_outfit", S.chatOutfit);
        syncToTownApp({ silent: true });
      }
    }).catch(function () {});
  }
  function openChatDress() {
    if (!uid()) { toast(t("登录后就能换装啦", "Log in to change your look")); return true; }
    var C = window.TLChat;
    if (!C || typeof C.openDress !== "function") return false;
    try { C.openDress(); } catch (_) { return false; }
    var d = $("crDress");
    if (!d) return false;
    setCls("tltown-dress", true);
    if (S.dressMo) S.dressMo.disconnect();
    S.dressMo = new MutationObserver(function () {
      if (d.hidden) {
        S.dressMo.disconnect(); S.dressMo = null;
        setCls("tltown-dress", false);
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
      clearInterval(S.cafeTick);
      S.cafeTick = setInterval(function () {
        S.cafeLeft -= 1;
        if (S.cafeLeft <= 0) { finishCafePractice(); return; }
        var tm = document.querySelector("#ttCafeDlg .tt-timer");
        if (tm) tm.textContent = "⏱ " + S.cafeLeft + "s";
      }, 1000);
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
  }

  /* ---------------- Wire all window.TownApp callbacks ---------------- */
  function wireTownApp() {
    if (!window.TownApp) return;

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
      // Empty plot: VIP estates are members-only
      if (vipPrime(plotId) && !isVip()) {
        toast(claimErrorText("vip_required"));
        return;
      }
      // Empty plot: claim (0 threshold) or confirm move
      if (S.myPlot && S.myPlot.plot_no) {
        openSheet(
          "<h3>搬家到 #" + plotId + (vipPrime(plotId) ? " " + badgeHtml("m") : "") + "？</h3>" +
          "<p>你目前住在 #" + S.myPlot.plot_no + "。" + (isVip() ? "会员可免费搬家。" : "搬家需要 1 张搬家券（小镇商店 200 金币购买）。") + "</p>" +
          '<div class="row">' +
          '<button type="button" class="tt-btn pri" data-tt="confirmmove" data-plot="' + plotId + '">确认搬家</button>' +
          '<button type="button" class="tt-btn" data-tt="close">取消</button></div>'
        );
      } else {
        claimPlot(plotId, false);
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
      if (uid()) {
        rpc("dress_save", {
          p_gender: "f",
          p_hair: HAIR_MAP[o.hairStyle] || "cap",
          p_top: o.outfit || "#2f9be8",
          p_bot: "#3d5a80",
          p_shoe: "#ffffff",
          p_request_id: String(Date.now()),
          p_expected_coins: coinsNow()
        }).catch(function () {});
      }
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
  }

  /* ---------------- Open / Close Town ---------------- */
  function dismissLanding() {
    try {
      if (!/[?&](town=1|town_preview=1)/.test(location.search)) return;
      setCls("tl69-landing", false);
      var L = $("tl69Landing");
      if (L) L.style.display = "none";
    } catch (_) {}
  }

  function show() {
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
    leaveYard: leaveYard,
    myTier: myTier
  };

  window.tlTownOpen = function () {
    try { if (typeof window.tl69SetTab === "function") window.tl69SetTab("pet"); } catch (_) {}
    show();
  };
  window.tlFarmOpen = function () { window.tlTownOpen(); };

  function watch() {
    var mo = new MutationObserver(syncTab);
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    syncTab();
    try {
      if (/[?&](town=1|town_preview=1)/.test(location.search)) {
        setTimeout(function () { dismissLanding(); window.tlTownOpen(); }, 600);
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
  else watch();
})();
