/* TeamLingua Town · 宠物公园 (T-221 MVP)
   Fullscreen Pet Park: lawn with my pet + classmates'/friends' pets, popover,
   drawer tabs 陪玩单词 / 交朋友 / 来访记录. Reuses existing pet RPCs only. */
(function () {
  "use strict";
  if (window.TLPetPark) return;

  var SPECIES = { cat: "小猫", dog: "柯基", rabbit: "兔子", panda: "熊猫", kiwi: "几维鸟", fox: "小狐狸", penguin: "小企鹅", alpaca: "小羊驼" };
  var MEMBER_SPECIES = { panda: 1, kiwi: 1, penguin: 1, alpaca: 1 };
  var STAGES = { baby: "幼崽", young: "少年", juvenile: "少年", adult: "成年" };
  var PRESETS = [
    { id: "great", text: "Your pet looks great today!" },
    { id: "cute", text: "Your pet is so cute!" },
    { id: "work", text: "Keep up the good work!" },
    { id: "study", text: "Let us study English together!" },
    { id: "day", text: "Have a nice day!" },
    { id: "job", text: "You are doing an awesome job!" }
  ];
  var FREE_RE = /^[A-Za-z0-9 ,.'!?+\-]+$/;
  var FALLBACK_WORDS = [
    ["schedule", "Please check the schedule before the meeting."],
    ["invoice", "The invoice was sent to the customer yesterday."],
    ["receipt", "Keep the receipt in case you need a refund."],
    ["delivery", "The delivery will arrive on Friday morning."],
    ["appointment", "I have an appointment with the dentist at three."],
    ["luggage", "Please do not leave your luggage unattended."],
    ["discount", "Members get a ten percent discount today."],
    ["manager", "Our manager will reply to your email soon."],
    ["colleague", "My colleague helped me finish the report."],
    ["interview", "The interview starts at ten o'clock."],
    ["pharmacy", "The pharmacy closes at six today."],
    ["passenger", "Every passenger must show a ticket."]
  ];

  var P = {
    open: false, tab: "word", loading: false,
    me: null, myLoaded: false, points: null,
    others: [], othersLoaded: false,
    visitors: null,
    pop: null,
    target: null, preset: null, snack: false, sending: false,
    game: null, gameBusy: false
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function lang() { try { return (window.getLang ? window.getLang() : "zh") || "zh"; } catch (_) { return "zh"; } }
  function t(z, e) { return lang() === "zh" ? z : (e || z); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function user() { return (window.appState || {}).currentUser || null; }
  function uid() { var u = user(); return (u && u.id) || null; }
  function roomId() { return (window.appState || {}).currentRoomId || null; }
  function sb() { return window.sb || window.supabaseClient || null; }
  function rpc(name, args) {
    var c = sb();
    if (!c || typeof c.rpc !== "function") return Promise.reject(new Error("no_supabase"));
    return Promise.resolve(c.rpc(name, args || {})).then(function (r) {
      if (r && r.error) throw r.error;
      return r ? r.data : null;
    });
  }
  function coins() {
    if (P.points != null && Number.isFinite(+P.points)) return +P.points;
    var u = user();
    if (u && Number.isFinite(+u.points)) return +u.points;
    return 0;
  }
  function setPoints(v) {
    if (v == null || !Number.isFinite(+v)) return;
    P.points = +v;
    var u = user(); if (u) u.points = +v;
    var el = $("#tlPetPark .pp-coins b"); if (el) el.textContent = P.points.toLocaleString("en-NZ");
  }
  function speciesName(s) { return SPECIES[s] || "宠物"; }
  function stageName(s) { return STAGES[s] || "幼崽"; }
  function petImg(species, stage) {
    var sp = SPECIES[species] ? species : "cat";
    var st = stage === "juvenile" ? "young" : (STAGES[stage] ? stage : "baby");
    return "pets3d/pet-" + sp + "-" + st + ".webp";
  }
  function memberBadge(ownerId) {
    try { if (ownerId && typeof window.tlMemberBadge === "function") return window.tlMemberBadge(ownerId) || ""; } catch (_) {}
    return "";
  }
  function memberOnlyTag(species) {
    return MEMBER_SPECIES[species] ? '<span class="mi-badge pp-mi">' + esc(t("会员专属")) + "</span>" : "";
  }
  function errText(e) {
    var m = (e && (e.message || e.error_description)) || String(e || "");
    m = m.replace(/积分/g, "金币");
    return m || t("操作失败，请稍后再试");
  }
  var toastTimer = null;
  function toast(msg) {
    var el = $("#tlPetPark .pp-toast");
    if (!el) return;
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2400);
  }

  /* ---------------- DOM ---------------- */
  function ensureDom() {
    var root = document.getElementById("tlPetPark");
    if (root) return root;
    root = document.createElement("div");
    root.id = "tlPetPark";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "宠物公园");
    root.innerHTML =
      '<div class="pp-top">' +
        '<button type="button" class="pp-back" data-pp="back" aria-label="返回小镇">← ' + esc(t("返回")) + "</button>" +
        '<h2 class="pp-title">🐾 ' + esc(t("宠物公园")) + "</h2>" +
        '<span class="pp-coins">🪙 <b>0</b> ' + esc(t("金币")) + "</span>" +
      "</div>" +
      '<div class="pp-body">' +
        '<section class="pp-lawn" id="ppLawn" aria-label="公园草坪"></section>' +
        '<section class="pp-panel">' +
          '<div class="pp-tabs" role="tablist">' +
            '<button type="button" role="tab" data-pp="tab" data-tab="word">' + esc(t("陪玩单词")) + "</button>" +
            '<button type="button" role="tab" data-pp="tab" data-tab="friend">' + esc(t("交朋友")) + "</button>" +
            '<button type="button" role="tab" data-pp="tab" data-tab="visits">' + esc(t("来访记录")) + "</button>" +
          "</div>" +
          '<div class="pp-content" id="ppContent"></div>' +
        "</section>" +
      "</div>" +
      '<div class="pp-toast" role="status"></div>';
    document.body.appendChild(root);
    root.addEventListener("click", onClick);
    root.addEventListener("change", function (e) { if (e.target && e.target.id === "ppSnack") P.snack = !!e.target.checked; });
    root.addEventListener("input", function (e) { if (e.target && e.target.id === "ppFreeText") P.free = e.target.value; });
    root.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target && e.target.id === "ppFreeText") { e.preventDefault(); sendVisit(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && P.open) close(); });
    return root;
  }

  /* ---------------- Data ---------------- */
  function loadAll() {
    P.loading = true;
    if (!uid()) { P.loading = false; P.myLoaded = true; P.othersLoaded = true; renderAll(); return; }
    var rid = roomId();
    var jobs = [
      rpc("get_my_pet", { p_room_id: rid }).then(function (d) {
        P.me = d && d.pet ? d.pet : null;
        if (d && d.points != null) P.points = +d.points;
      }).catch(function () { P.me = null; }).then(function () { P.myLoaded = true; }),
      loadOthers(),
      loadVisitors()
    ];
    Promise.all(jobs).then(function () { P.loading = false; renderAll(); });
  }

  function loadOthers() {
    var rid = roomId(), me = uid();
    var roomP = rid ? rpc("list_room_pets", { p_room_id: rid }).catch(function () { return null; }) : Promise.resolve(null);
    var frP = rpc("farm_friends").catch(function () { return []; });
    return Promise.all([roomP, frP]).then(function (res) {
      var roomPets = (res[0] && Array.isArray(res[0].pets)) ? res[0].pets : [];
      var friends = Array.isArray(res[1]) ? res[1] : [];
      var friendIds = {};
      friends.forEach(function (f) { if (f && f.id) friendIds[String(f.id)] = f; });
      var seen = {}, out = [];
      roomPets.forEach(function (p) {
        if (!p || !p.user_id || String(p.user_id) === String(me) || seen[String(p.user_id)]) return;
        seen[String(p.user_id)] = 1;
        out.push({
          owner_id: p.user_id, owner: p.display_name || t("同学"), name: p.name || speciesName(p.species),
          species: p.species, stage: p.stage, room: true, friend: !!friendIds[String(p.user_id)]
        });
      });
      out.sort(function (a, b) { return (b.friend ? 1 : 0) - (a.friend ? 1 : 0); });
      // Friends whose pet is not visible in this room: show owner only (cannot be visited across rooms)
      friends.forEach(function (f) {
        if (!f || !f.id || String(f.id) === String(me) || seen[String(f.id)]) return;
        seen[String(f.id)] = 1;
        out.push({ owner_id: f.id, owner: f.name || f.username || t("好友"), name: "", species: null, stage: null, room: false, friend: true });
      });
      // Lawn and 交朋友 only show pets we can actually see (same room); friends without a visible pet are skipped
      P.others = out.filter(function (o) { return !!o.species; });
      P.othersLoaded = true;
    });
  }

  function loadVisitors() {
    return rpc("list_my_pet_visitors", { p_limit: 40 }).then(function (d) {
      P.visitors = (d && Array.isArray(d.visitors)) ? d.visitors : (Array.isArray(d) ? d : []);
    }).catch(function () { P.visitors = []; });
  }

  /* ---------------- Render: lawn ---------------- */
  var SPOTS = [
    [22, 30], [78, 30], [14, 62], [86, 62], [36, 16], [64, 16], [50, 80], [30, 80]
  ];
  function renderLawn() {
    var lawn = document.getElementById("ppLawn"); if (!lawn) return;
    var html = '<div class="pp-grass"></div><div class="pp-deco d1">🌳</div><div class="pp-deco d2">🌳</div><div class="pp-deco d3">🌷</div><div class="pp-deco d4">🌼</div><div class="pp-deco d5">🪑</div>';
    if (!uid()) {
      html += '<div class="pp-adopt"><img src="pets3d/pet-kiwi-adult.webp" alt="" onerror="this.style.display=\'none\'"><b>' + esc(t("登录后带宠物来公园玩吧")) + "</b><span>" + esc(t("可以看看公园，登录后就能和宠物玩单词、交朋友")) + "</span></div>";
    } else if (P.myLoaded && P.me) {
      html += petNode({ mine: true, owner_id: uid(), owner: t("我"), name: P.me.name, species: P.me.species, stage: P.me.stage }, 50, 48, "me");
    } else if (P.myLoaded) {
      html += '<div class="pp-adopt"><img src="pets3d/pet-cat-baby.webp" alt="" onerror="this.style.display=\'none\'"><b>' + esc(t("你还没有宠物")) + "</b><span>" + esc(t("去宠物屋免费领养一只，就能带它来公园玩单词、交朋友")) + '</span><button type="button" class="pp-btn pri" data-pp="adopt">' + esc(t("去领养")) + "</button></div>";
    } else {
      html += '<div class="pp-loading">' + esc(t("加载中…")) + "</div>";
    }
    var list = P.others.slice(0, SPOTS.length);
    list.forEach(function (o, i) {
      html += petNode(o, SPOTS[i][0], SPOTS[i][1], "o" + i, i);
    });
    if (P.othersLoaded && uid() && !list.length) {
      html += '<div class="pp-lawn-hint">' + esc(t("公园里暂时还没有其他同学的宠物，邀请好友一起来玩吧")) + "</div>";
    }
    if (P.pop) html += popoverHtml(P.pop);
    lawn.innerHTML = html;
  }

  function petNode(o, x, y, key, idx) {
    var img = o.species ? petImg(o.species, o.stage) : "pets3d/pet-rabbit-baby.webp";
    var label = o.mine ? (o.name || speciesName(o.species)) : (o.species ? (o.name || speciesName(o.species)) : o.owner);
    var sub = o.mine ? t("我的宠物") : o.owner;
    return '<button type="button" class="pp-pet' + (o.mine ? " mine" : "") + (o.species ? "" : " nospec") + '" data-pp="pet" data-key="' + esc(key) + '" style="left:' + x + "%;top:" + y + '%">' +
      '<span class="pp-pet-imgwrap">' + memberOnlyTag(o.species) +
      '<img src="' + img + '" alt="' + esc(label) + '" draggable="false" onerror="this.onerror=null;this.src=\'pets3d/pet-cat-baby.webp\'"></span>' +
      '<span class="pp-pet-label"><b>' + esc(label) + "</b>" + memberBadge(o.owner_id) + "<small>" + esc(sub) + "</small></span>" +
      "</button>";
  }

  function findByKey(key) {
    if (key === "me") return P.me ? { mine: true, owner_id: uid(), owner: t("我"), name: P.me.name, species: P.me.species, stage: P.me.stage, room: true } : null;
    var i = +String(key).slice(1);
    return P.others[i] || null;
  }

  function popoverHtml(key) {
    var o = findByKey(key); if (!o) return "";
    var img = o.species ? petImg(o.species, o.stage) : "pets3d/pet-rabbit-baby.webp";
    var h = '<div class="pp-pop" role="dialog">' +
      '<button type="button" class="pp-pop-x" data-pp="popclose" aria-label="关闭">×</button>' +
      '<div class="pp-pop-head"><img src="' + img + '" alt="" onerror="this.onerror=null;this.src=\'pets3d/pet-cat-baby.webp\'"><div>' +
      '<div class="pp-pop-name">' + esc(o.name || (o.species ? speciesName(o.species) : t("宠物"))) + memberOnlyTag(o.species) + "</div>" +
      '<div class="pp-pop-sub">' + esc(t("主人")) + "：" + esc(o.owner) + memberBadge(o.owner_id) + "</div>" +
      '<div class="pp-pop-sub">' + (o.species ? esc(speciesName(o.species)) + " · " + esc(stageName(o.stage)) : esc(t("在别的房间养宠物"))) + "</div>" +
      "</div></div>";
    if (o.mine) {
      h += '<div class="pp-pop-acts"><button type="button" class="pp-btn pri" data-pp="tab" data-tab="word">' + esc(t("陪它玩单词")) + "</button></div>";
    } else if (o.room) {
      h += '<div class="pp-pop-acts"><button type="button" class="pp-btn" data-pp="greet" data-key="' + esc(key) + '">👋 ' + esc(t("打招呼")) + '</button>' +
        '<button type="button" class="pp-btn pri" data-pp="msg" data-key="' + esc(key) + '">✉️ ' + esc(t("留言")) + "</button></div>";
    } else {
      h += '<p class="pp-pop-note">' + esc(t("这位好友的宠物不在当前房间，暂时不能留言")) + "</p>";
    }
    return h + "</div>";
  }

  /* ---------------- Render: tabs ---------------- */
  function renderTabs() {
    var root = document.getElementById("tlPetPark"); if (!root) return;
    root.querySelectorAll(".pp-tabs button").forEach(function (b) {
      var on = b.getAttribute("data-tab") === P.tab;
      b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false");
    });
    var c = document.getElementById("ppContent"); if (!c) return;
    if (P.tab === "word") c.innerHTML = wordHtml();
    else if (P.tab === "friend") c.innerHTML = friendHtml();
    else c.innerHTML = visitsHtml();
  }

  function wordHtml() {
    if (!uid()) return '<p class="pp-empty">' + esc(t("登录后可以陪宠物玩单词")) + "</p>";
    if (P.myLoaded && !P.me) return '<div class="pp-empty"><p>' + esc(t("先领养一只宠物，就能陪它玩单词啦")) + '</p><button type="button" class="pp-btn pri" data-pp="adopt">' + esc(t("去领养")) + "</button></div>";
    var name = (P.me && P.me.name) || t("宠物");
    var g = P.game;
    var img = P.me ? petImg(P.me.species, P.me.stage) : "pets3d/pet-cat-baby.webp";
    if (!g || !g.roundId) {
      return '<div class="pp-word-intro"><img src="' + img + '" alt=""><div><b>' + esc(t("陪 {n} 玩单词").replace("{n}", name)) + "</b>" +
        "<p>" + esc(t("看句子选单词，答对了宠物会很开心。每天前 3 次答对有奖励。")) + "</p></div></div>" +
        '<button type="button" class="pp-btn pri wide" data-pp="gstart"' + (P.gameBusy ? " disabled" : "") + ">" + esc(P.gameBusy ? t("出题中…") : t("开始一局")) + "</button>" +
        (g && g.error ? '<p class="pp-err">' + esc(g.error) + "</p>" : "");
    }
    var h = '<div class="pp-q-head"><img class="' + (g.answered && g.correct ? "happy" : "") + '" src="' + img + '" alt=""><span>' + esc(name) + "：" + esc(t("这个空应该填哪个单词？")) + "</span></div>" +
      '<p class="pp-prompt">' + esc(g.prompt || "____") + "</p><div class=\"pp-opts\">";
    (g.options || []).forEach(function (w) {
      var cls = "";
      if (g.answered) {
        if (String(w).toLowerCase() === String(g.word).toLowerCase()) cls = " ok";
        else if (String(w).toLowerCase() === String(g.choice).toLowerCase()) cls = " bad";
      }
      h += '<button type="button" class="pp-opt' + cls + '" data-pp="ganswer" data-w="' + esc(w) + '"' + (g.answered ? " disabled" : "") + ">" + esc(w) + "</button>";
    });
    h += "</div>";
    if (g.answered) {
      h += '<div class="pp-result ' + (g.correct ? "ok" : "bad") + '">' +
        (g.correct ? "🎉 " + esc(t("答对了！{n} 很高兴").replace("{n}", name)) + (g.awarded_points ? " · +" + (+g.awarded_points) + " " + esc(t("金币")) : "") + (g.awarded_growth ? " · " + esc(t("成长")) + " +" + (+g.awarded_growth) : "")
                   : esc(t("答错了，正确答案是 {w}").replace("{w}", g.word || ""))) +
        '<small>' + esc(t("今日奖励 {u} / {c}").replace("{u}", g.awarded_today || 0).replace("{c}", g.cap || 3)) + "</small></div>" +
        '<button type="button" class="pp-btn pri wide" data-pp="gstart"' + (P.gameBusy ? " disabled" : "") + ">" + esc(t("再来一题")) + "</button>";
    }
    return h;
  }

  function friendHtml() {
    if (!uid()) return '<p class="pp-empty">' + esc(t("登录后可以给同学的宠物留言")) + "</p>";
    var cands = P.others.filter(function (o) { return o.room; });
    var h = "";
    if (!P.othersLoaded) return '<p class="pp-empty">' + esc(t("加载中…")) + "</p>";
    if (!cands.length) return '<p class="pp-empty">' + esc(t("当前房间还没有其他同学的宠物，邀请同学加入一起玩吧")) + "</p>";
    h += '<div class="pp-sub-title">' + esc(t("选择一位同学的宠物")) + '</div><div class="pp-cands">';
    cands.forEach(function (o) {
      var on = P.target && String(P.target.owner_id) === String(o.owner_id);
      h += '<button type="button" class="pp-cand' + (on ? " on" : "") + '" data-pp="target" data-id="' + esc(o.owner_id) + '">' +
        '<img src="' + petImg(o.species, o.stage) + '" alt="" onerror="this.onerror=null;this.src=\'pets3d/pet-cat-baby.webp\'">' +
        "<b>" + esc(o.name || speciesName(o.species)) + "</b><small>" + esc(o.owner) + "</small>" + memberBadge(o.owner_id) + "</button>";
    });
    h += "</div>";
    if (!P.target) { h += '<p class="pp-tip">' + esc(t("点上面的宠物，或在草坪上点一只宠物")) + "</p>"; return h; }
    h += '<div class="pp-sub-title">' + esc(t("选一句英文问候，或自己写一句")) + '</div><div class="pp-presets">';
    PRESETS.forEach(function (p) {
      h += '<button type="button" class="pp-preset' + (P.preset === p.id ? " on" : "") + '" data-pp="preset" data-id="' + p.id + '">' + esc(p.text) + "</button>";
    });
    h += '</div><input type="text" id="ppFreeText" class="pp-input" maxlength="80" value="' + esc(P.free || "") + '" placeholder="' + esc(t("或写一句简短英文（80 字符以内）")) + '" autocomplete="off">' +
      '<label class="pp-snack"><input type="checkbox" id="ppSnack"' + (P.snack ? " checked" : "") + "> 🍪 " + esc(t("顺便送一份小零食（5 金币）")) + "</label>" +
      '<button type="button" class="pp-btn pri wide" data-pp="send"' + (P.sending ? " disabled" : "") + ">" + esc(P.sending ? t("发送中…") : t("发送给 {n}").replace("{n}", P.target.name || speciesName(P.target.species))) + "</button>" +
      '<p class="pp-tip" id="ppSendTip"></p>';
    return h;
  }

  function visitsHtml() {
    if (!uid()) return '<p class="pp-empty">' + esc(t("登录后可以查看谁来看过你的宠物")) + "</p>";
    if (P.visitors == null) return '<p class="pp-empty">' + esc(t("加载中…")) + "</p>";
    if (!P.visitors.length) return '<p class="pp-empty">' + esc(t("最近还没有同学来看你的宠物")) + "</p>";
    var rows = P.visitors.slice().sort(function (a, b) {
      return (new Date(b.created_at || b.day || 0)).getTime() - (new Date(a.created_at || a.day || 0)).getTime();
    });
    return '<div class="pp-visits">' + rows.map(function (v) {
      var name = v.visitor_name || v.name || t("同学");
      var img = v.visitor_pet_species ? petImg(v.visitor_pet_species, "adult") : "";
      var when = "";
      try { when = new Date(v.created_at || v.day).toLocaleString("zh-CN", { timeZone: "Pacific/Auckland", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (_) {}
      var line = v.message ? "“" + v.message + "”" : (v.gift === "snack" ? t("来看了看你的宠物") : t("来和你的宠物打了招呼"));
      return '<div class="pp-visit">' + (img ? '<img src="' + img + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '<span class="pp-visit-ph">🐾</span>') +
        '<div><div class="pp-visit-name">' + esc(name) + memberBadge(v.visitor_id) + "<small>" + esc(when) + "</small></div>" +
        '<div class="pp-visit-msg">' + esc(line) + "</div>" +
        (v.gift === "snack" ? '<div class="pp-visit-gift">🍪 ' + esc(t("送来一份小零食")) + "</div>" : "") + "</div></div>";
    }).join("") + "</div>";
  }

  function renderAll() { renderLawn(); renderTabs(); var b = $("#tlPetPark .pp-coins b"); if (b) b.textContent = coins().toLocaleString("en-NZ"); }

  /* ---------------- Actions ---------------- */
  function startGame() {
    if (P.gameBusy) return;
    if (!uid()) { toast(t("请先登录")); return; }
    if (!P.me) { toast(t("请先领养一只宠物")); return; }
    var q = null;
    try { if (typeof window.buildPetWordGameQuestion === "function") q = window.buildPetWordGameQuestion(); } catch (_) { q = null; }
    if (!q || !q.word || !Array.isArray(q.options) || q.options.length !== 4) q = fallbackQuestion();
    P.gameBusy = true; renderTabs();
    rpc("start_pet_word_game", { p_room_id: roomId(), p_word: q.word, p_example: q.example || "", p_options: q.options }).then(function (d) {
      if (!d || !d.ok) throw new Error(t("出题失败，请稍后再试"));
      P.game = { roundId: d.round_id, word: d.word || q.word, prompt: q.prompt || "____", options: d.options || q.options, awarded_today: d.awarded_today || 0, cap: d.cap || 3, answered: false };
    }).catch(function (e) {
      P.game = { error: errText(e) };
    }).then(function () { P.gameBusy = false; renderTabs(); });
  }
  function fallbackQuestion() {
    var n = FALLBACK_WORDS.length, i = Math.floor(Math.random() * n);
    var tgt = FALLBACK_WORDS[i], opts = [tgt[0]], k = 1;
    while (opts.length < 4) { var w = FALLBACK_WORDS[(i + k * 3) % n][0]; if (opts.indexOf(w) < 0) opts.push(w); k++; }
    for (var j = opts.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)); var tmp = opts[j]; opts[j] = opts[r]; opts[r] = tmp; }
    var re = new RegExp("\\b" + tgt[0] + "\\b", "i");
    return { word: tgt[0], example: tgt[1], prompt: tgt[1].replace(re, "____"), options: opts };
  }
  function answerGame(w) {
    var g = P.game; if (!g || !g.roundId || g.answered || P.gameBusy) return;
    P.gameBusy = true;
    rpc("submit_pet_word_game", { p_room_id: roomId(), p_round_id: g.roundId, p_choice: w }).then(function (d) {
      d = d || {};
      g.answered = true; g.choice = w; g.correct = !!d.correct; g.word = d.word || g.word;
      g.awarded_points = d.awarded_points || 0; g.awarded_growth = d.awarded_growth || 0;
      g.awarded_today = d.awarded_today != null ? d.awarded_today : g.awarded_today;
      g.cap = d.cap || g.cap;
      if (d.points != null) setPoints(d.points);
      if (d.pet && P.me) P.me = d.pet;
    }).catch(function (e) { toast(errText(e)); }).then(function () { P.gameBusy = false; renderTabs(); if (g.answered && g.correct) renderLawn(); });
  }

  function selectTarget(ownerId) {
    var o = P.others.filter(function (x) { return String(x.owner_id) === String(ownerId) && x.room; })[0];
    if (!o) return;
    P.target = o; P.preset = null; P.snack = false; P.free = "";
  }
  function sendVisit() {
    if (P.sending || !P.target) return;
    var inp = document.getElementById("ppFreeText");
    var free = inp ? String(inp.value || "").trim() : "";
    var snackEl = document.getElementById("ppSnack");
    var snack = !!(snackEl && snackEl.checked);
    P.snack = snack;
    var tip = document.getElementById("ppSendTip");
    function fail(m) { if (tip) tip.textContent = m; toast(m); }
    if (!P.preset && !free) { fail(t("请先选一句英文问候，或写一句英文留言")); return; }
    if (free && free.length > 80) { fail(t("留言请控制在 80 个字符以内")); return; }
    if (free && !FREE_RE.test(free)) { fail(t("留言请用简短英文（字母、数字和常见标点）")); return; }
    if (snack && coins() < 5) { fail(t("金币不够，买不了这份小零食")); return; }
    P.sending = true; renderTabs();
    rpc("visit_member_pet", { p_room_id: roomId(), p_owner_id: P.target.owner_id, p_preset: P.preset || null, p_free_text: free || null, p_gift: snack ? "snack" : null }).then(function (d) {
      if (d && d.visitor_points != null) setPoints(d.visitor_points);
      else if (snack) setPoints(coins() - 5);
      toast(t("已送到！{n} 收到了你的问候").replace("{n}", P.target.name || speciesName(P.target.species)));
      P.preset = null; P.snack = false; P.free = "";
    }).catch(function (e) { toast(errText(e)); }).then(function () { P.sending = false; renderTabs(); });
  }

  function goAdopt() {
    close();
    try {
      var sheet = document.getElementById("ttSheet"); if (sheet) { sheet.hidden = true; sheet.innerHTML = ""; }
    } catch (_) {}
    // leave town, then open the pet house tab
    try {
      var back = document.querySelector("#tlTown #backHomeBtn");
      if (back && document.body.classList.contains("tltown-on")) back.click();
    } catch (_) {}
    setTimeout(function () {
      try { if (typeof window.tl69SetTab === "function") window.tl69SetTab("pet"); } catch (_) {}
    }, 250);
  }

  function onClick(e) {
    var b = e.target.closest("[data-pp]");
    if (!b) { if (P.pop && !e.target.closest(".pp-pop")) { P.pop = null; renderLawn(); } return; }
    var act = b.getAttribute("data-pp");
    if (act === "back") { close(); return; }
    if (act === "tab") { P.tab = b.getAttribute("data-tab") || "word"; P.pop = null; renderLawn(); renderTabs(); if (P.tab === "visits" && uid()) loadVisitors().then(renderTabs); return; }
    if (act === "pet") { var k = b.getAttribute("data-key"); P.pop = P.pop === k ? null : k; renderLawn(); return; }
    if (act === "popclose") { P.pop = null; renderLawn(); return; }
    if (act === "greet" || act === "msg") {
      var o = findByKey(b.getAttribute("data-key"));
      if (o && o.room && !o.mine) { selectTarget(o.owner_id); if (act === "greet") P.preset = "cute"; }
      P.pop = null; P.tab = "friend"; renderLawn(); renderTabs();
      return;
    }
    if (act === "target") { selectTarget(b.getAttribute("data-id")); renderTabs(); return; }
    if (act === "preset") { var id = b.getAttribute("data-id"); P.preset = P.preset === id ? null : id; renderTabs(); return; }
    if (act === "send") { sendVisit(); return; }
    if (act === "gstart") { startGame(); return; }
    if (act === "ganswer") { answerGame(b.getAttribute("data-w")); return; }
    if (act === "adopt") { goAdopt(); return; }
  }

  /* ---------------- Open / close ---------------- */
  function open() {
    var root = ensureDom();
    try { var sheet = document.getElementById("ttSheet"); if (sheet) { sheet.hidden = true; sheet.innerHTML = ""; } } catch (_) {}
    P.open = true; P.tab = "word"; P.pop = null; P.game = null; P.target = null; P.preset = null; P.snack = false; P.free = "";
    P.myLoaded = false; P.othersLoaded = false; P.visitors = null; P.points = null;
    root.hidden = false;
    document.body.classList.add("tlpetpark-on");
    renderAll();
    loadAll();
  }
  function close() {
    var root = document.getElementById("tlPetPark");
    P.open = false; P.pop = null;
    if (root) root.hidden = true;
    document.body.classList.remove("tlpetpark-on");
  }

  window.TLPetPark = { open: open, close: close, _state: P };
})();
