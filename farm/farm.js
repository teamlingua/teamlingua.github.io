/* TeamLingua 家园 (home + farm) — farm/farm.js
 * Built 2026-12-17. r3: 点小屋直接进小屋(TL86)、宠物悬浮按钮、宠物坐门口垫子. Backend: farm_* RPCs in migrations/20261217_001_farm_home.sql (pending Aaron's OK).
 * All limits are enforced server-side; this file only renders and calls RPCs.
 */
(function () {
  'use strict';
  if (window.__tlFarmLoaded) return; window.__tlFarmLoaded = true;

  var VER = 'f1';
  var PLOT_COUNT = 12;
  var STYLES = [
    { k: 'mushroom', zh: '蘑菇屋', en: 'Mushroom House' },
    { k: 'villa', zh: '两层乡间别墅', en: 'Country Villa' },
    { k: 'seaside', zh: '海边小屋', en: 'Seaside Cottage' },
    { k: 'windmill', zh: '风车农场', en: 'Windmill Farm' },
    { k: 'orchard', zh: '果园小屋', en: 'Orchard Cottage' },
    { k: 'japanese', zh: '青苔庭院', en: 'Moss Garden', es: 'Jardín de musgo', vi: 'Vườn rêu', ja: '苔の庭', ko: '이끼 정원', th: 'สวนมอส' }
  ];
  /* plot overlays: [centerX%, centerY%, width%, height%, rotateDeg] on the 720x1280 art — 12 beds per style, measured from the art (r2) */
  var PLOTS = {"mushroom":[[21.5,42.4,25.6,10,0],[51.1,47,22.5,8.8,0],[81,48.8,22.2,8,0],[21.5,56.1,24.4,9.2,0],[51.4,58.8,22.5,8.9,0],[81.1,60,23.1,8.9,0],[20.4,69.1,23.3,9.4,0],[51.8,71,23.3,9.1,0],[82.2,72.1,23.6,9.1,0],[19.2,82.1,24.2,10.3,0],[51,83.6,23.9,9.5,0],[81.9,84.8,23.1,9.4,0]],"villa":[[22.4,44.7,18.6,7.7,0],[51.1,44.7,18.6,7.7,0],[78.9,44.8,18.1,7.7,0],[21.4,56.5,20.3,8.4,0],[50.7,56.6,20,8.1,0],[80.1,56.6,19.4,8.4,0],[20,69.5,21.4,9.4,0],[50.7,69.7,21.1,9.2,0],[81.1,69.5,21.4,9.2,0],[18.1,82.7,23.1,8.8,0],[50.7,83,22.2,8.9,0],[82.2,83.2,23.1,8.8,0]],"seaside":[[23.5,49.1,18.3,7.2,0],[49.7,49.1,18.1,7,0],[76.2,49.1,17.8,7.2,0],[22.2,60.9,19.2,7.5,0],[49.6,60.9,18.9,7.5,0],[77.2,60.9,18.6,7.5,0],[21.1,73,19.7,7.2,0],[49.6,73.2,19.4,7.2,0],[78.2,73.2,19.4,7.2,0],[19.7,85.8,20.8,8.3,0],[49.4,85.9,20.3,8.4,0],[79,85.9,20,8.3,0]],"japanese":[[23.2,55.2,19.4,6.6,0],[49.7,55.3,19.7,6.4,0],[76.1,55.3,19.2,6.4,0],[21.8,65.5,20.6,6.9,0],[49.7,65.5,20.3,6.9,0],[77.4,65.6,20,7,0],[20.6,76.4,21.4,7.3,0],[49.3,76.6,21.1,7.3,0],[78.2,76.6,21.1,7.3,0],[19.2,88.1,22.5,8,0],[49,88.1,22.2,8,0],[79.2,88.1,21.9,8,0]],"orchard":[[52.4,48.8,10.4,6.5,0],[67.5,50.3,10.6,7.5,26.6],[78.8,55.3,15.0,5.4,-33],[83.6,62.3,16.7,5.5,0],[79.5,69.5,16.9,6.1,39.5],[67.6,74.9,12.6,8.9,-18.4],[51.7,76.6,11.2,8.9,0],[35.7,74.8,12.1,9.1,20.6],[23.5,69.3,16.8,6.5,-38.7],[19.6,61.8,17.2,5.5,0],[24.3,54.0,15.8,5.8,24],[36.8,50.6,12.9,9.1,-24.9]],"windmill":[[23.3,51.2,20.3,6.4,0],[49.9,51.2,20.6,6.4,0],[76.7,51.2,19.7,6.4,0],[22.1,61.3,21.1,6.9,0],[49.9,61.3,21.1,6.9,0],[78.1,61.3,20.8,6.9,0],[20.8,72.3,21.9,7.7,0],[49.9,72.3,22.2,7.7,0],[79,72.3,21.7,7.7,0],[19.6,84.3,22.8,8.1,0],[49.7,84.2,23.1,8,0],[80.1,84.2,22.8,8,0]]};
  /* house hotspot per style: [left%, top%, right%, bottom%] — tap the house in the picture to enter the cottage */
  var HOUSE = {"mushroom":[42,2,90,28],"villa":[5,2,55,27],"seaside":[45,6,95,27],"japanese":[47,3,98,27],"orchard":[40,9,80,33],"windmill":[50,3,99,33]};
  /* 宠物坐在小屋门口：[中心X%, 脚底Y%, 宽%]（蘑菇屋/别墅/风车/日式坐在薄荷色圆垫上；海边、果园站在门口台阶前） */
  var PET = {"mushroom":[78.1,33.9,10],"villa":[48.3,33.6,9.5],"windmill":[72.3,41.4,9.5],"japanese":[69.3,32.4,9],"seaside":[59.6,30.9,8.5],"orchard":[54.2,37.4,9]};
  function cropImg(k, cls) { return '<img class="' + (cls || 'tf-sp') + '" src="farm/img/crops/' + k + '.webp?v=2" alt="" draggable="false">'; }
  var CROPS = [{"k":"carrot","zh":"胡萝卜","en":"carrot","ph":"/ˈkærət/","exEn":"I pull a carrot out of the soil.","exZh":"我从土里拔出一根胡萝卜。","tier":"quick","lv":1,"grow":180,"y":6,"v10":20,"mem":false,"seed":"seed","e":"🥕"},{"k":"lettuce","zh":"生菜","en":"lettuce","ph":"/ˈletɪs/","exEn":"Wash the lettuce before you eat it.","exZh":"吃之前把生菜洗干净。","tier":"quick","lv":1,"grow":180,"y":6,"v10":20,"mem":false,"seed":"seed","e":"🥬"},{"k":"strawberry","zh":"草莓","en":"strawberry","ph":"/ˈstrɔːbəri/","exEn":"This strawberry is sweet and red.","exZh":"这颗草莓又红又甜。","tier":"quick","lv":1,"grow":180,"y":6,"v10":20,"mem":false,"seed":"seed","e":"🍓"},{"k":"onion","zh":"洋葱","en":"onion","ph":"/ˈʌnjən/","exEn":"Cutting an onion makes me cry.","exZh":"切洋葱让我流眼泪。","tier":"quick","lv":1,"grow":180,"y":6,"v10":20,"mem":false,"seed":"seed","e":"🧅"},{"k":"tomato","zh":"番茄","en":"tomato","ph":"/təˈmɑːtəʊ/","exEn":"I picked a ripe tomato.","exZh":"我摘了一个熟透的番茄。","tier":"normal","lv":2,"grow":480,"y":8,"v10":25,"mem":false,"seed":"seed","e":"🍅"},{"k":"corn","zh":"玉米","en":"corn","ph":"/kɔːn/","exEn":"We grilled corn at the barbecue.","exZh":"我们烧烤时烤了玉米。","tier":"normal","lv":2,"grow":480,"y":8,"v10":25,"mem":false,"seed":"seed","e":"🌽"},{"k":"potato","zh":"土豆","en":"potato","ph":"/pəˈteɪtəʊ/","exEn":"She baked a potato for lunch.","exZh":"她午饭烤了一个土豆。","tier":"normal","lv":2,"grow":480,"y":8,"v10":25,"mem":false,"seed":"seed","e":"🥔"},{"k":"cucumber","zh":"黄瓜","en":"cucumber","ph":"/ˈkjuːkʌmbə/","exEn":"Cucumber makes the salad fresh.","exZh":"黄瓜让沙拉更清爽。","tier":"normal","lv":2,"grow":480,"y":8,"v10":25,"mem":false,"seed":"seed","e":"🥒"},{"k":"eggplant","zh":"茄子","en":"eggplant","ph":"/ˈeɡplɑːnt/","exEn":"My mum cooks eggplant with garlic.","exZh":"妈妈用蒜炒茄子。","tier":"normal","lv":2,"grow":480,"y":8,"v10":25,"mem":false,"seed":"seed","e":"🍆"},{"k":"pepper","zh":"甜椒","en":"pepper","ph":"/ˈpepə/","exEn":"Add some green pepper to the pizza.","exZh":"给披萨加点青椒。","tier":"normal","lv":2,"grow":480,"y":8,"v10":25,"mem":false,"seed":"seed","e":"🫑"},{"k":"pumpkin","zh":"南瓜","en":"pumpkin","ph":"/ˈpʌmpkɪn/","exEn":"The pumpkin grew bigger every day.","exZh":"南瓜一天比一天大。","tier":"slow","lv":3,"grow":1200,"y":10,"v10":40,"mem":false,"seed":"seed","e":"🎃"},{"k":"sunflower","zh":"向日葵","en":"sunflower","ph":"/ˈsʌnflaʊə/","exEn":"A sunflower always faces the sun.","exZh":"向日葵总是朝着太阳。","tier":"slow","lv":3,"grow":1200,"y":10,"v10":40,"mem":false,"seed":"seed","e":"🌻"},{"k":"grape","zh":"葡萄","en":"grape","ph":"/ɡreɪp/","exEn":"These grapes taste a little sour.","exZh":"这些葡萄有点酸。","tier":"slow","lv":3,"grow":1200,"y":10,"v10":40,"mem":false,"seed":"seed","e":"🍇"},{"k":"watermelon","zh":"西瓜","en":"watermelon","ph":"/ˈwɔːtəmelən/","exEn":"Watermelon is perfect on a hot day.","exZh":"大热天最适合吃西瓜。","tier":"slow","lv":3,"grow":1200,"y":10,"v10":40,"mem":false,"seed":"seed","e":"🍉"},{"k":"peach","zh":"桃子","en":"peach","ph":"/piːtʃ/","exEn":"The peach is soft and sweet.","exZh":"这个桃子又软又甜。","tier":"slow","lv":3,"grow":1200,"y":10,"v10":40,"mem":false,"seed":"seed","e":"🍑"},{"k":"apple","zh":"苹果","en":"apple","ph":"/ˈæpl/","exEn":"I eat an apple every morning.","exZh":"我每天早上吃一个苹果。","tier":"slow","lv":3,"grow":1200,"y":10,"v10":40,"mem":false,"seed":"seed","e":"🍎"},{"k":"pear","zh":"梨","en":"pear","ph":"/peə/","exEn":"This pear is juicy and sweet.","exZh":"这个梨又多汁又甜。","tier":"slow","lv":3,"grow":1200,"y":10,"v10":40,"mem":false,"seed":"seed","e":"🍐"},{"k":"broccoli","zh":"西兰花","en":"broccoli","ph":"/ˈbrɒkəli/","exEn":"Broccoli is full of vitamins.","exZh":"西兰花富含维生素。","tier":"rare","lv":4,"grow":1440,"y":10,"v10":48,"mem":false,"seed":"rare_seed","e":"🥦"},{"k":"pineapple","zh":"菠萝","en":"pineapple","ph":"/ˈpaɪnæpl/","exEn":"Pineapple goes well with ham.","exZh":"菠萝和火腿很搭。","tier":"rare","lv":4,"grow":1440,"y":10,"v10":48,"mem":false,"seed":"rare_seed","e":"🍍"},{"k":"kiwifruit","zh":"奇异果","en":"kiwifruit","ph":"/ˈkiːwiːfruːt/","exEn":"New Zealand is famous for kiwifruit.","exZh":"新西兰以奇异果闻名。","tier":"member","lv":3,"grow":720,"y":10,"v10":32,"mem":true,"seed":"seed","e":"🥝"},{"k":"blueberry","zh":"蓝莓","en":"blueberry","ph":"/ˈbluːbəri/","exEn":"I put blueberries on my pancakes.","exZh":"我在松饼上放了蓝莓。","tier":"member","lv":3,"grow":720,"y":10,"v10":32,"mem":true,"seed":"seed","e":"🫐"},{"k":"cherry","zh":"樱桃","en":"cherry","ph":"/ˈtʃeri/","exEn":"The cherry tree blooms in spring.","exZh":"樱桃树在春天开花。","tier":"member","lv":3,"grow":720,"y":10,"v10":32,"mem":true,"seed":"seed","e":"🍒"},{"k":"mango","zh":"芒果","en":"mango","ph":"/ˈmæŋɡəʊ/","exEn":"A ripe mango smells amazing.","exZh":"熟芒果闻起来特别香。","tier":"member","lv":3,"grow":720,"y":10,"v10":32,"mem":true,"seed":"seed","e":"🥭"},{"k":"avocado","zh":"牛油果","en":"avocado","ph":"/ˌævəˈkɑːdəʊ/","exEn":"Avocado on toast is a popular breakfast.","exZh":"牛油果吐司是很受欢迎的早餐。","tier":"member","lv":4,"grow":720,"y":10,"v10":32,"mem":true,"seed":"seed","e":"🥑"},{"k":"tulip","zh":"郁金香","en":"tulip","ph":"/ˈtjuːlɪp/","exEn":"She planted tulips by the gate.","exZh":"她在门口种了郁金香。","tier":"member","lv":4,"grow":720,"y":10,"v10":32,"mem":true,"seed":"seed","e":"🌷"}];
  var CROP = {}; CROPS.forEach(function (c) { CROP[c.k] = c; });
  var TIER = { quick: ['快熟', 'Quick'], normal: ['普通', 'Normal'], slow: ['慢熟', 'Slow'], rare: ['稀有', 'Rare'], member: ['会员专属', 'Members only'] };
  var PRESETS = {
    hi: ['你好呀，来串门啦 👋', 'Hi, just dropping by 👋'],
    nice_farm: ['你的家园好漂亮！🌸', 'Your home looks lovely! 🌸'],
    thanks_crop: ['谢谢你的菜，明天还你 🥕', 'Thanks for the veggies! 🥕'],
    come_study: ['一起来学英语吧 📚', 'Let’s study English together 📚'],
    watered: ['帮你浇过水啦 💧', 'I watered your crops 💧'],
    sorry_steal: ['拿了一点点，别生气 🙈', 'Took just a little, sorry 🙈'],
    good_job: ['今天也学得很棒 👍', 'Great studying today 👍'],
    see_you: ['明天见 👋', 'See you tomorrow 👋']
  };
  var ERR = {
    not_enough_points: ['积分不够，多学一会儿再来解锁吧', 'Not enough points yet — keep learning and come back'],
    unlock_in_order: ['菜地要按顺序解锁，先解锁前一块哦', 'Unlock plots in order — open the previous one first'],
    invite_only: ['这块地要邀请好友才能开', 'This plot opens with a friend invite'],
    already_open: ['这块地已经开好了', 'This plot is already open'],
    points_blocked: ['该账号积分受限，暂时不能解锁', 'Points are restricted on this account'],
    points_failed: ['扣积分没成功，请稍后再试', 'Could not spend points, please try again'],
    members_only: ['这是会员专属种子，开通 AI 会员后就能种 🌷', 'Members-only seed — available with AI membership 🌷'],
    no_seed: ['普通种子不够啦：每做满 5 题开普通宝箱、学满 20 分钟都能得普通种子', 'Out of ordinary seeds — open a chest every 5 questions or study 20 min'],
    no_adv_seed: ['高级种子不够：做完每天第 20 题开高级宝箱、学满 20 分钟可得高级种子', 'Out of advanced seeds — finish the 20th question or study 20 min'],
    seeds_full: ['种子袋满了，先去种几块地再开宝箱吧', 'Seed bag is full — plant some plots, then open the chest'],
    no_chest: ['这个宝箱不存在', 'Chest not found'],
    chest_opened: ['这个宝箱已经开过了', 'This chest is already open'],
    no_rare_seed: ['稀有种子不够：连续学习 7 天可领 1 颗', 'No rare seeds — a 7-day study streak gives one'],
    no_water: ['水滴不够：学满 10 / 20 分钟、打卡、帮好友都能得水滴', 'Out of water — study, check in or help friends to earn more'],
    no_fertilizer: ['肥料不够：学满 20 分钟可领', 'No fertilizer — study 20 min to get one'],
    plot_locked: ['这块地还没解锁', 'This plot is still locked'],
    invite_lock: ['邀请 1 位好友注册并完成第一次练习（新设备），就能开这块地', 'Invite a friend who signs up and finishes a first practice (on their own device) to open this plot'],
    guarded: ['对方今天已完成 20 题，家园受学习守护 🛡', 'They finished today’s 20 questions — protected 🛡'],
    new_account_protected: ['新同学注册未满 3 天，家园受保护', 'New learners are protected for 3 days'],
    daily_limit: ['今天的次数用完啦，明天再来', 'Daily limit reached — come back tomorrow'],
    friend_limit: ['今天已经拿过 TA 的菜了，明天再来', 'You already took from this friend today'],
    plot_protected: ['这块地已经被拿走 30%，剩下的要留给主人', 'This plot already lost 30% — the rest stays with the owner'],
    window_closed: ['成熟超过 24 小时，已经收进仓库了', 'Ripe for over 24h — safely stored'],
    not_ripe: ['还没成熟哦', 'Not ripe yet'],
    same_device: ['同一台设备上的账号之间不能互动', 'Accounts on the same device can’t interact'],
    not_friends: ['加为好友后才能互动', 'Add them as a friend to interact'],
    blocked: ['无法互动', 'Can’t interact'],
    already_liked: ['今天已经点过赞啦', 'Already liked today'],
    cap_reached: ['今日卖菜积分已满，菜先留在菜篮，明天再卖', 'Today’s farm points are maxed — sell the rest tomorrow'],
    nothing_to_sell: ['菜篮是空的', 'Your basket is empty'],
    nothing_to_claim: ['今天的学习奖励已经领过了，去学一会儿再来', 'Nothing to claim yet — study a bit more'],
    no_help_needed: ['这块地现在不需要帮忙', 'This plot doesn’t need help now'],
    already_fertilized: ['这块地已经施过肥', 'Already fertilized'],
    already_active: ['稻草人已经在站岗', 'Scarecrow already on duty'],
    farm_login_required: ['登录后才能使用家园', 'Please sign in to use your home'],
    no_backend: ['家园马上开放，敬请期待', 'Home is opening soon']
  };

  /* ---------------- utils ---------------- */
  function $(id) { return document.getElementById(id); }
  function lang() { try { return (window.getLang ? window.getLang() : 'zh') || 'zh'; } catch (_) { return 'zh'; } }
  function zh() { return lang() === 'zh'; }
  function tr(z, e) { return zh() ? z : (e || z); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function styleOf(k) { for (var i = 0; i < STYLES.length; i++) if (STYLES[i].k === k) return STYLES[i]; return STYLES[0]; }
  /* r10: 青苔庭院（key japanese）提供全部 7 种语言名称；其他风格仍 zh/en */
  function styleLabel(s) { var L = lang(); return (L !== 'zh' && L !== 'en' && s[L]) ? s[L] : tr(s.zh, s.en); }
  function styleName(k) { return styleLabel(styleOf(k)); }
  function cropName(k) { var c = CROP[k]; return c ? tr(c.zh, c.en) : k; }
  var BASE = (function () { try { var s = document.currentScript && document.currentScript.src; if (s) return s.replace(/farm\.js.*$/, ''); } catch (_) {} return 'farm/'; })();
  function art(k) { return BASE + 'img/home-' + k + '.webp?v=' + VER; }
  function thumb(k) { return BASE + 'img/thumb-' + k + '.webp?v=' + VER; }
  function uid() { if (window.__FARM_TEST_UID) return window.__FARM_TEST_UID; var u = (window.appState || {}).currentUser; return (u && u.id) || null; }
  function errText(code) { var m = ERR[code]; return m ? tr(m[0], m[1]) : tr('出了点小问题，请稍后再试', 'Something went wrong, please try again'); }
  function fmtLeft(ms) {
    if (ms <= 0) return tr('已成熟', 'Ripe');
    var m = Math.ceil(ms / 60000), h = Math.floor(m / 60); m = m % 60;
    return h > 0 ? (zh() ? h + ' 小时 ' + m + ' 分' : h + 'h ' + m + 'm') : (zh() ? m + ' 分钟' : m + ' min');
  }
  function growLabel(c) { var h = c.grow / 60; return zh() ? h + ' 小时' : h + 'h'; }
  function speak(word) {
    try { var u = new SpeechSynthesisUtterance(word); u.lang = 'en-GB'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (_) {}
  }
  function toast(msg) {
    var t = $('tfToast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------------- backend ---------------- */
  function rpc(name, args) {
    if (typeof window.__FARM_RPC === 'function') return Promise.resolve(window.__FARM_RPC(name, args || {}));
    var sb = window.sb;
    if (!sb || typeof sb.rpc !== 'function') return Promise.reject({ code: 'no_backend' });
    return Promise.resolve(sb.rpc(name, args || {})).then(function (r) {
      if (r && r.error) {
        var m = String(r.error.message || '');
        if (r.error.code === 'PGRST202' || /Could not find the function/i.test(m)) throw { code: 'no_backend' };
        if (/farm_login_required/.test(m)) throw { code: 'farm_login_required' };
        throw { code: 'error', message: m };
      }
      return r ? r.data : null;
    });
  }
  function fail(e) { toast(errText(e && (e.code || e.error))); }

  /* ---------------- state ---------------- */
  var S = { me: null, plots: [], basket: [], claims: [], seedChests: [], unread: 0, view: 'mine', friend: null, backend: true, loading: false, localStyle: null };
  try { S.localStyle = localStorage.getItem('tl_farm_style'); } catch (_) {}
  function curStyle() {
    if (S.view === 'friend' && S.friend) return S.friend.owner.style || 'mushroom';
    return (S.me && S.me.style) || S.localStyle || 'mushroom';
  }
  function curPlots() { return S.view === 'friend' && S.friend ? S.friend.plots : S.plots; }

  /* ---------------- DOM ---------------- */
  var ICON = { style: '🎨', shop: '🌱', basket: '🧺', friends: '👥', feed: '🔔', guest: '💬', house: '🏠', help: '❓', like: '❤️', back: '↩️', scare: '🎃' };
  function build() {
    if ($('tlFarm')) return;
    var root = document.createElement('div');
    root.id = 'tlFarm'; root.setAttribute('aria-label', '家园');
    root.innerHTML =
      '<div class="tf-bg" id="tfBg"></div>' +
      '<div class="tf-stage" id="tfStage"><img class="tf-art" id="tfArt" alt="" draggable="false"><div class="tf-plots" id="tfPlots"></div></div>' +
      '<div class="tf-top" id="tfTop"></div>' +
      '<div class="tf-fabs" id="tfFabs"></div>' +
      '<div class="tf-bottom" id="tfBottom"></div>' +
      '<div class="tf-gate" id="tfGate" hidden></div>' +
      '<div class="tf-mask" id="tfMask" hidden></div>' +
      '<div class="tf-sheet" id="tfSheet" hidden role="dialog" aria-modal="true"><div class="tf-sheet-h"><b id="tfSheetT"></b><button type="button" class="tf-x" data-tf="close" aria-label="close">×</button></div><div class="tf-sheet-b" id="tfSheetB"></div></div>' +
      '<div class="tf-toast" id="tfToast" role="status"></div>';
    document.body.appendChild(root);
    var back = document.createElement('button');
    back.type = 'button'; back.id = 'tfBackHome'; back.className = 'tf-backhome'; back.setAttribute('data-tf', 'home');
    back.innerHTML = '🌱 <span></span>';
    document.body.appendChild(back);
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      var sh = $('tfSheet'), r = $('tlFarm');
      if (sh && !sh.hidden && r && !r.hidden) { closeSheet(); e.stopPropagation(); }
    });
    back.addEventListener('click', onClick);
    $('tfArt').addEventListener('load', layout);
    window.addEventListener('resize', layout);
  }

  function layout() {
    var root = $('tlFarm'); if (!root || root.hidden) return;
    var side = document.getElementById('tl69Side'), tabs = document.getElementById('tl69Tabs');
    var left = 0, bottom = 0;
    if (side && getComputedStyle(side).display !== 'none') left = Math.round(side.getBoundingClientRect().right);
    if (tabs && getComputedStyle(tabs).display !== 'none') bottom = Math.round(tabs.getBoundingClientRect().height);
    root.style.left = left + 'px'; root.style.bottom = bottom + 'px';
    var W = window.innerWidth - left, H = window.innerHeight - bottom, R = 720 / 1280;
    var w, h, x, y;
    if (W / H <= R) { w = W; h = W / R; x = 0; y = Math.max(0, H - h); if (h > H) { y = H - h; } }
    else { h = H; w = H * R; x = (W - w) / 2; y = 0; }
    var st = $('tfStage');
    st.style.width = w + 'px'; st.style.height = h + 'px'; st.style.left = x + 'px'; st.style.top = y + 'px';
    root.classList.toggle('tf-wide', W / H > R + 0.05);
    root.style.setProperty('--tf-stage-l', x + 'px'); root.style.setProperty('--tf-stage-w', w + 'px');
    placeFabs();
    root.setAttribute('data-cover', String(Math.round(w * h / (window.innerWidth * window.innerHeight) * 100)));
  }

  function plotHtml(p, i, coords, mine) {
    var c = coords[i] || [50, 50, 10, 6, 0];
    var st = p ? p.state : 'empty', cls = 'tf-plot tf-' + st, inner = '', badge = '';
    var crop = p && p.crop ? CROP[p.crop] : null;
    if (p && p.locked) {
      cls = 'tf-plot tf-locked tf-lk-' + (p.lock || 'invite');
      if (p.lock === 'points') {
        var nxt = S.view !== 'friend' && S.me && S.me.unlock_next === i + 1;
        if (nxt) cls += ' tf-next';
        inner = '<span class="tf-sign">' + (nxt ? '🔓' : '🔒') + ' <b>⭐' + p.price + '</b></span>';
      } else inner = '<span class="tf-sign inv">💌 <b>' + tr('邀请', 'Invite') + '</b></span>';
    }
    else if (st === 'empty') { inner = mine ? '<span class="tf-plus">＋</span>' : ''; }
    else if (st === 'thirsty') { inner = cropImg('seedling', 'tf-sp s1'); badge = '<i class="tf-bub">💧</i>'; }
    else if (st === 'growing') {
      var tot = new Date(p.ready_at) - new Date(p.watered_at), done = Date.now() - new Date(p.watered_at);
      var pct = Math.max(0, Math.min(1, tot > 0 ? done / tot : 1));
      inner = cropImg(pct > 0.5 ? 'young' : 'seedling', 'tf-sp ' + (pct > 0.5 ? 's2' : 's1')) + '<span class="tf-bar"><i style="width:' + Math.round(pct * 100) + '%"></i></span>';
    } else if (st === 'ripe' && crop) {
      inner = cropImg(crop.k, 'tf-sp s3') + '<span class="tf-spark">✨</span>';
      if (!mine && S.friend && S.friend.interact && p.stolen_units + Math.max(1, Math.floor(p.yield_units * 0.1)) <= p.steal_max && new Date(p.stealable_until) > Date.now()) badge = '<i class="tf-bub tf-hand">✋</i>';
    }
    if (p && p.pest && !p.locked) badge += '<i class="tf-bub tf-pest">🐛</i>';
    return '<button type="button" class="' + cls + '" data-tf="plot" data-i="' + i + '" style="left:' + c[0] + '%;top:' + c[1] + '%;width:' + c[2] + '%;height:' + c[3] + '%;--r:' + c[4] + 'deg;z-index:' + Math.round(c[1] * 10) + '" aria-label="plot ' + (i + 1) + '"><span class="tf-soil"></span><span class="tf-in">' + inner + '</span>' + badge + '</button>';
  }
  /* r4: 好友还没开垦家园（has_farm:false / plots:[]）——不画成可点的空土，画成锁定态 */
  function friendNoFarm() {
    var f = S.friend; if (!f) return false;
    if (f.owner && f.owner.has_farm === false) return true;
    return !(f.plots && f.plots.length);
  }
  function unfarmedHtml(i, coords) {
    var c = coords[i] || [50, 50, 10, 6, 0];
    return '<span class="tf-plot tf-locked tf-unfarmed" aria-hidden="true" style="left:' + c[0] + '%;top:' + c[1] + '%;width:' + c[2] + '%;height:' + c[3] + '%;--r:' + c[4] + 'deg;z-index:' + Math.round(c[1] * 10) + '"><span class="tf-soil"></span><span class="tf-in"><span class="tf-sign">🔒</span></span></span>';
  }
  function houseHtml(k) {
    var h = HOUSE[k]; if (!h || S.view === 'friend') return '';
    return '<button type="button" class="tf-house" data-tf="house" style="left:' + h[0] + '%;top:' + h[1] + '%;width:' + (h[2] - h[0]) + '%;height:' + (h[3] - h[1]) + '%" aria-label="' + esc(tr('进入小屋', 'Enter house')) + '"><span class="tf-door">🚪 ' + tr('进入小屋', 'Enter house') + '</span></button>';
  }

  /* 自己的宠物：只用 appState.petStatus.pet 的真实数据，没有宠物就不画；好友家园不画（拿不到对方宠物） */
  function myPet() {
    if (S.view === 'friend' || !uid()) return null;
    var st = (window.appState || {}).petStatus, pet = st && st.pet;
    if (!pet || !pet.species || typeof window.petImageSrc !== 'function') return null;
    var src = ''; try { src = window.petImageSrc(pet.species, pet.stage); } catch (_) {}
    return src ? { src: src, name: pet.name || '' } : null;
  }
  function paintPet() {
    var box = $('tfPlots'); if (!box) return;
    var k = curStyle(), pos = PET[k], p = pos ? myPet() : null;
    var sig = p ? k + '|' + p.src : '';
    var el = box.querySelector('.tf-pet');
    if (el && el.getAttribute('data-sig') === sig) return;
    if (el) el.remove();
    if (!p) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tf-pet'; b.setAttribute('data-tf', 'pet'); b.setAttribute('data-sig', sig);
    b.setAttribute('aria-label', tr('我的宠物', 'My pet'));
    b.style.left = pos[0] + '%'; b.style.top = pos[1] + '%'; b.style.width = pos[2] + '%';
    b.innerHTML = '<i class="tf-pet-sh"></i><img src="' + esc(p.src) + '" alt="" draggable="false">';
    box.appendChild(b);
  }
  /* 点画面里的小屋：直接打开小屋内部（TL86），未登录由小屋自己提示「请先登录」 */
  function enterHouse() {
    closeSheet();
    setTimeout(function () {
      try { if (window.TL86 && typeof window.TL86.open === 'function') { window.TL86.open(); return; } } catch (_) {}
      house(true);
    }, 0);
  }

  function render() {
    var root = $('tlFarm'); if (!root) return;
    var k = curStyle(), mine = S.view !== 'friend';
    root.scrollTop = 0; root.scrollLeft = 0;
    var a = $('tfArt'); if (a.getAttribute('data-k') !== k) { a.src = art(k); a.setAttribute('data-k', k); $('tfBg').style.backgroundImage = 'url(' + art(k) + ')'; }
    root.setAttribute('data-style', k); root.setAttribute('data-view', S.view);
    var plots = curPlots() || [], coords = PLOTS[k], html = '';
    var nofarm = !mine && friendNoFarm();
    for (var i = 0; i < PLOT_COUNT; i++) html += nofarm ? unfarmedHtml(i, coords) : plotHtml(plots[i], i, coords, mine);
    if (nofarm) html += '<div class="tf-nofarm" role="status">🔒 ' + esc(tr('TA 还没开垦家园', 'They haven’t started their home yet')) + '</div>';
    $('tfPlots').innerHTML = houseHtml(k) + html;
    paintPet();
    renderTop(); renderFabs(); renderBottom(); placeFabs();
    var back = $('tfBackHome'); if (back) back.querySelector('span').textContent = tr('回家园', 'Back home');
  }

  function placeFabs() {
    var root = $('tlFarm'), t = $('tfTop'), f = $('tfFabs'); if (!root || !t || !f) return;
    if (root.classList.contains('tf-wide')) { f.style.top = ''; return; }
    f.style.top = (t.offsetTop + t.offsetHeight + 6) + 'px';
  }
  function pill(icon, val, title) { return '<span class="tf-pill" title="' + esc(title) + '">' + icon + '<b>' + esc(val) + '</b></span>'; }
  function renderTop() {
    var t = $('tfTop'), me = S.me;
    if (S.view === 'friend' && S.friend) {
      var o = S.friend.owner, chips = '';
      if (o.guarded) chips += '<span class="tf-chip">🛡 ' + tr('学习守护中', 'Study-protected') + '</span>';
      if (o.new_account) chips += '<span class="tf-chip">🐣 ' + tr('新同学保护期', 'New learner') + '</span>';
      if (o.has_dog) chips += '<span class="tf-chip">🐕 ' + tr('看门狗在家', 'Guard pet home') + '</span>';
      if (o.scarecrow) chips += '<span class="tf-chip">🎃 ' + tr('稻草人站岗', 'Scarecrow on duty') + '</span>';
      if (!S.friend.interact) chips += '<span class="tf-chip warn">👀 ' + errText(S.friend.reason) + '</span>';
      var addBtn = S.friend.is_friend === false ? '<button type="button" class="tf-mini tf-add" data-tf="addfriend" data-u="' + esc(o.id) + '">＋ ' + tr('加好友', 'Add friend') + '</button>' : (S.friend.is_friend === true ? '<span class="tf-chip">👥 ' + tr('已是好友', 'Friends') + '</span>' : '');
      t.innerHTML = '<div class="tf-visit"><button type="button" class="tf-backbtn" data-tf="mine">↩︎ ' + tr('回我的家园', 'My home') + '</button>' +
        '<div class="tf-title">' + tr('参观中 · ', 'Visiting · ') + esc(o.name) + tr(' 的家园', '’s home') + ' <small>❤️ ' + (o.likes_total || 0) + '</small> ' + addBtn + '</div></div>' +
        '<div class="tf-pills">' + pill('✋', (S.friend.steals_left != null ? S.friend.steals_left : '-') + '/5', tr('今日可偷次数', 'Steals left today')) + pill('🤝', (S.friend.helps_left != null ? S.friend.helps_left : '-') + '/3', tr('今日可帮忙次数', 'Helps left today')) + '</div>' +
        (chips ? '<div class="tf-chips">' + chips + '</div>' : '');
      return;
    }
    var title = '<div class="tf-title">🏡 ' + tr('我的家园', 'My home') + ' · ' + esc(styleName(curStyle())) + (me && me.likes_total ? ' <small>❤️ ' + me.likes_total + '</small>' : '') + '</div>';
    if (!me) { t.innerHTML = title; return; }
    t.innerHTML = title + '<div class="tf-pills">' +
      pill('🌰', me.seeds, tr('普通种子', 'Ordinary seeds')) + pill('🌟', me.advanced_seeds || 0, tr('高级种子', 'Advanced seeds')) + pill('✨', me.rare_seeds, tr('稀有种子', 'Rare seeds')) +
      pill('💧', me.water, tr('水滴', 'Water')) + pill('🧪', me.fertilizer, tr('肥料', 'Fertilizer')) +
      pill('⭐', me.points != null ? me.points : '-', tr('我的积分', 'My points')) + pill('🧺', (me.farm_points_today || 0), tr('今天卖菜获得的积分', 'Points from selling today')) + '</div>' +
      chipsMine(me);
  }

  function chipsMine(me) {
    var h = '';
    if (S.claims && S.claims.length) h += '<button type="button" class="tf-chip cta" data-tf="claim">🎁 ' + tr('领取学习时长奖励', 'Claim study-time rewards') + '</button>';
    (S.seedChests || []).forEach(function (c) {
      var adv = c.kind === 'advanced';
      h += '<button type="button" class="tf-chip cta' + (adv ? ' adv' : '') + '" data-tf="seedchest" data-id="' + esc(c.id) + '">' + (adv ? '👑 ' : '🎁 ') +
        (adv ? tr('高级宝箱', 'Advanced chest') : tr('普通宝箱', 'Ordinary chest')) + '</button>';
    });
    if (S.unread) h += '<button type="button" class="tf-chip note" data-tf="feed">🔔 ' + (zh() ? '你不在时有 ' + S.unread + ' 条新动态' : S.unread + ' new while you were away') + '</button>';
    if (me.guarded) h += '<span class="tf-chip">🛡 ' + tr('今天完成 20 题，家园受守护', 'Finished 20 questions — protected today') + '</span>';
    return h ? '<div class="tf-chips">' + h + '</div>' : '';
  }
  function fab(act, icon, label, badge) {
    return '<button type="button" class="tf-fab" data-tf="' + act + '"><span class="i">' + icon + (badge ? '<em>' + badge + '</em>' : '') + '</span><span class="l">' + esc(label) + '</span></button>';
  }
  function renderFabs() {
    var f = $('tfFabs');
    if (S.view === 'friend') {
      f.innerHTML = fab('like', S.friend && S.friend.liked_today ? '💖' : '❤️', tr('点赞', 'Like')) + fab('guest', ICON.guest, tr('留言', 'Message')) +
        fab('friends', ICON.friends, tr('好友', 'Friends')) + fab('mine', '🏡', tr('回家', 'Home'));
      return;
    }
    f.innerHTML = fab('pet', '🐾', tr('宠物', 'Pet')) + fab('style', ICON.style, tr('换风格', 'Style')) + fab('shop', ICON.shop, tr('种子店', 'Seeds')) +
      fab('basket', ICON.basket, tr('菜篮', 'Basket'), basketCount() || '') + fab('friends', ICON.friends, tr('好友', 'Friends')) +
      fab('feed', ICON.feed, tr('动态', 'Activity'), S.unread || '') + fab('guest', ICON.guest, tr('留言板', 'Guestbook')) +
      fab('help', ICON.help, tr('玩法', 'How to'));
  }
  function basketCount() { var n = 0; (S.basket || []).forEach(function (b) { n += b.qty; }); return n; }
  function renderBottom() {
    var b = $('tfBottom'); b.innerHTML = ''; return;
    /* eslint-disable no-unreachable */
    if (S.view === 'friend' || !S.me) { b.innerHTML = ''; return; }
    var h = '';
    if (S.claims && S.claims.length) h += '<button type="button" class="tf-cta" data-tf="claim">🎁 ' + tr('领取学习时长奖励', 'Claim study-time rewards') + '</button>';
    if (S.unread) h += '<button type="button" class="tf-cta soft" data-tf="feed">🔔 ' + (zh() ? '你不在时有 ' + S.unread + ' 条新动态' : S.unread + ' new while you were away') + '</button>';
    b.innerHTML = h;
  }

  /* ---------------- gate (logged out / backend not ready) ---------------- */
  function gate(kind) {
    var g = $('tfGate');
    if (!kind) { g.hidden = true; return; }
    g.hidden = false;
    if (kind === 'login') g.innerHTML = '<div class="tf-card"><b>🏡 ' + tr('登录后开垦你的家园', 'Sign in to start your home') + '</b><p>' + tr('学习得种子和水滴，种菜认单词，去好友家园串门、帮忙、偷菜。', 'Learn to earn seeds and water, grow word-crops, and visit friends.') + '</p><button type="button" class="tf-cta" data-tf="login">' + tr('登录 / 注册', 'Sign in / Sign up') + '</button><button type="button" class="tf-link" data-tf="style">🎨 ' + tr('先看看 6 种家园风格', 'Browse the 6 styles') + '</button></div>';
    else g.innerHTML = '<div class="tf-card"><b>🌱 ' + tr('家园农场马上开放', 'The farm opens soon') + '</b><p>' + tr('现在可以先挑选喜欢的家园风格，宠物和小屋照常使用。', 'Pick a home style now — pets and your house work as usual.') + '</p><button type="button" class="tf-link" data-tf="style">🎨 ' + tr('挑选家园风格', 'Pick a style') + '</button><button type="button" class="tf-link" data-tf="house">🏠 ' + tr('去小屋', 'Go to house') + '</button></div>';
  }

  /* ---------------- data ---------------- */
  function load() {
    if (!uid()) { S.me = null; S.plots = []; render(); gate('login'); return Promise.resolve(); }
    S.loading = true;
    var t0 = Date.now();
    return rpc('farm_get').then(function (d) {
      S.loading = false; S.backend = true;
      if (!d) return;
      d = pendMerge(d, t0);
      S.me = d.me; S.plots = d.plots || []; S.basket = d.basket || []; S.claims = d.claims || []; S.seedChests = d.seed_chests || []; S.unread = d.unread || 0;
      if (S.me && S.me.style) { S.localStyle = S.me.style; try { localStorage.setItem('tl_farm_style', S.me.style); } catch (_) {} }
      gate(null); render();
    }, function (e) {
      S.loading = false;
      if (e && e.code === 'no_backend') { S.backend = false; gate('soon'); render(); return; }
      if (e && e.code === 'farm_login_required') { gate('login'); render(); return; }
      render(); fail(e);
    });
  }
  /* T-206: 种菜/浇水等操作先在本地立刻显示结果，服务器确认后在后台刷新；失败则恢复原样并提示 */
  var PEND = { plots: {}, me: null, friend: {} };
  function pendActive() { return Object.keys(PEND.plots).length + Object.keys(PEND.friend).length > 0; }
  function pendMerge(d, t0) {
    if (!pendActive() || !d) return d;
    d = Object.assign({}, d);
    if (d.plots) d.plots = d.plots.map(function (p, i) { var e = PEND.plots[i]; return e && !(e.done && e.done <= t0) ? Object.assign({}, p, e.p) : p; });
    if (PEND.me && d.me && !(PEND.me.done && PEND.me.done <= t0)) d.me = Object.assign({}, d.me, PEND.me.v);
    if (PEND.me && PEND.me.done && PEND.me.done <= t0) PEND.me = null;
    Object.keys(PEND.plots).forEach(function (i) { var e = PEND.plots[i]; if (e.done && e.done <= t0) delete PEND.plots[i]; });
    return d;
  }
  function pendFriend(r, t0) {
    if (!r || !r.plots) return r;
    r = Object.assign({}, r);
    r.plots = r.plots.map(function (p, i) { var e = PEND.friend[i]; return e && !(e.done && e.done <= t0) ? Object.assign({}, p, e.p) : p; });
    Object.keys(PEND.friend).forEach(function (i) { var e = PEND.friend[i]; if (e.done && e.done <= t0) delete PEND.friend[i]; });
    return r;
  }
  /* 立刻提交：fn 为服务器操作，apply 改本地状态并登记覆盖，undo 在失败时撤回 */
  function quick(fn, args, okMsg, apply, undo) {
    var tok = apply();
    render();
    if (okMsg && typeof okMsg !== 'function') toast(okMsg);
    return rpc(fn, args).then(function (r) {
      if (r && r.ok === false) { undo(tok); render(); fail({ code: r.error }); return r; }
      if (typeof okMsg === 'function') toast(okMsg(r));
      var now = Date.now();
      tok.forEach(function (t) { if (t.e && t.e.queued) return; if (t.e) t.e.done = now; if (t.m && !t.m.hold) t.m.done = now; });
      (S.view === 'friend' && S.friend ? visit(S.friend.owner.id, true) : load());
      r = r || {}; if (r.ok == null) r.ok = true;
      return r;
    }, function (e) { undo(tok); render(); fail(e); });
  }
  /* 同一次操作里，本地显示的几块地共用一个确认时间 */
  function pendDone(es, now) { es.forEach(function (e) { if (e) e.done = now; }); }
  function doWater(i) {
        quick('farm_water', { p_plot: i + 1 }, tr('浇水成功，开始生长 💧', 'Watered — growing 💧'), function () {
          var prev = snapPlot(i), mePrev = { water: S.me.water }, c = CROP[S.plots[i].crop], now = Date.now();
          var np = { state: 'growing', watered_at: new Date(now).toISOString(), ready_at: new Date(now + ((c && c.grow) || 180) * 60000).toISOString() };
          Object.assign(S.plots[i], np);
          var e = { p: np, done: 0 }; PEND.plots[i] = e;
          S.me.water = (S.me.water || 0) - 1;
          var m = { v: { water: S.me.water }, done: 0 }; PEND.me = m;
          return [{ e: e, m: m, i: i, prev: prev, mePrev: mePrev }];
        }, function (tok) {
          var t = tok[0]; if (t.prev) S.plots[t.i] = t.prev; if (PEND.plots[t.i] === t.e) delete PEND.plots[t.i];
          if (S.me) S.me.water = t.mePrev.water; if (PEND.me === t.m) PEND.me = null;
        });
  }
  function snapPlot(i, friend) {
    var plots = friend ? (S.friend && S.friend.plots) : S.plots;
    return plots && plots[i] ? Object.assign({}, plots[i]) : null;
  }
  function after(p, okMsg) {
    return p.then(function (r) {
      if (r && r.ok === false) { fail({ code: r.error }); return r; }
      if (okMsg) toast(typeof okMsg === 'function' ? okMsg(r) : okMsg);
      return (S.view === 'friend' && S.friend ? visit(S.friend.owner.id, true) : load()).then(function () { return r; });
    }, function (e) { fail(e); });
  }

  /* ---------------- sheets ---------------- */
  function sheet(title, html) {
    $('tfSheetT').textContent = title; $('tfSheetB').innerHTML = html;
    $('tfSheet').hidden = false; $('tfMask').hidden = false; $('tlFarm').classList.add('tf-sheet-open'); $('tfSheetB').scrollTop = 0; $('tlFarm').scrollTop = 0;
  }
  function closeSheet() { $('tfSheet').hidden = true; $('tfMask').hidden = true; var r = $('tlFarm'); if (r) { r.classList.remove('tf-sheet-open'); r.scrollTop = 0; r.scrollLeft = 0; } }

  function wordCard(c, extra) {
    return '<div class="tf-word"><div class="e">' + cropImg(c.k, 'tf-ci') + '</div><div class="w"><b>' + esc(c.en) + '</b> <span class="ph">' + esc(c.ph) + '</span> <button type="button" class="tf-say" data-tf="say" data-w="' + esc(c.en) + '" aria-label="speak">🔊</button>' +
      '<div class="zh">' + esc(c.zh) + ' · ' + esc(tr(TIER[c.tier][0], TIER[c.tier][1])) + '</div><div class="ex">' + esc(c.exEn) + '<br><span>' + esc(c.exZh) + '</span></div></div></div>' + (extra || '');
  }

  function seedAvail(c, me) {
    me = me || {};
    if (c.tier === 'rare' || c.seed === 'rare_seed') return me.rare_seeds || 0;
    if (c.tier === 'slow' || c.tier === 'member' || c.mem) return me.advanced_seeds || 0;
    return (me.seeds || 0) + (me.advanced_seeds || 0);
  }

  function seedText(o) {
    var s = [];
    if (o.ordinary) s.push('🌰 ' + tr('普通种子', 'ordinary seeds') + ' +' + o.ordinary);
    if (o.advanced) s.push('🌟 ' + tr('高级种子', 'advanced seeds') + ' +' + o.advanced);
    if (o.rare) s.push('✨ ' + tr('稀有种子', 'rare seeds') + ' +' + o.rare);
    return s.join(' · ');
  }

  function openSeedChest(id) {
    return rpc('farm_open_seed_chest', { p_id: Number(id) }).then(function (r) {
      if (r && r.ok === false) { fail({ code: r.error }); return r; }
      var adv = r.kind === 'advanced';
      sheet(adv ? tr('高级宝箱', 'Advanced chest') : tr('普通宝箱', 'Ordinary chest'),
        '<div class="tf-chest-open"><div class="big">' + (adv ? '👑' : '🎁') + '</div><b>' + tr('打开宝箱，获得：', 'Chest opened — you got:') + '</b><div class="got">' + (seedText(r) || tr('没有种子', 'No seeds')) + '</div>' +
        '<button type="button" class="tf-cta" data-tf="close">' + tr('收下', 'OK') + '</button></div>');
      return load();
    }, function (e) { fail(e); });
  }

  function openShop(plotIdx) {
    var me = S.me || {}, member = !!me.is_member, pick = plotIdx != null;
    var head = '<div class="tf-res">🌰 ' + tr('普通种子', 'Ordinary') + ' ×' + (me.seeds || 0) + ' · 🌟 ' + tr('高级种子', 'Advanced') + ' ×' + (me.advanced_seeds || 0) + ' · ✨ ' + tr('稀有种子', 'Rare') + ' ×' + (me.rare_seeds || 0) + '</div>' +
      '<p class="tf-note">' + tr('每做满 5 题送 1 个普通宝箱（2 颗普通种子）；每天做完第 20 题送 1 个高级宝箱（2 颗高级种子）；学习时长奖励：学满 20 分钟得 2 颗普通种子和 2 颗高级种子；连续学习 7 天得 1 颗稀有种子。每日任务宝箱和擂台开箱也有几率掉种子。每张种子卡都是一个单词。', 'Every 5 questions: an ordinary chest (2 ordinary seeds). The 20th question each day: an advanced chest (2 advanced seeds). Study-time reward: study 20 min for 2 ordinary + 2 advanced seeds. 7-day streak: 1 rare seed. Daily quest chests and arena chests may also drop seeds. Every crop is a word card.') + '</p>';
    var groups = [['quick', 'normal'], ['slow'], ['member'], ['rare']], html = head;
    groups.forEach(function (g, gi) {
      if (gi === 0) html += '<h4>🌰 ' + tr('快速菜 · 普通菜（普通种子或高级种子）', 'Quick & normal (ordinary or advanced seed)') + '</h4>';
      if (gi === 1) html += '<h4>🌟 ' + tr('慢熟菜（用高级种子种）', 'Slow crops (needs an advanced seed)') + '</h4>';
      if (gi === 2) html += '<h4>👑 ' + tr('会员菜（会员专享，用高级种子种）', 'Member crops (members only, uses an advanced seed)') + '</h4>' + (member ? '' : '<p class="tf-note soft">🌷 ' + tr('会员菜只有会员能种。', 'Only members can plant member crops.') + '</p>');
      if (gi === 3) html += '<h4>✨ ' + tr('稀有菜（用稀有种子种）', 'Rare crops (needs a rare seed)') + '</h4>';
      html += '<div class="tf-seeds">';
      CROPS.filter(function (c) { return g.indexOf(c.tier) >= 0; }).forEach(function (c) {
        var locked = c.mem && !member, need = seedAvail(c, me);
        html += '<div class="tf-seed' + (locked ? ' locked' : '') + (c.mem ? ' mem' : '') + '">' +
          '<div class="e">' + cropImg(c.k, 'tf-ci') + (locked ? '<i class="lock">🔒</i>' : '') + '</div>' +
          '<b>' + esc(c.en) + '</b><span class="ph">' + esc(c.ph) + '</span><span class="zh">' + esc(c.zh) + '</span>' +
          '<span class="meta">⏱ ' + growLabel(c) + ' · 🧺 ' + c.y + '</span>' +
          (locked ? '<span class="tag">👑 ' + tr('会员专属', 'Members') + '</span>' :
            pick ? '<button type="button" class="tf-mini" data-tf="plant" data-c="' + c.k + '" data-i="' + plotIdx + '"' + (need < 1 ? ' disabled' : '') + '>' + tr('种下', 'Plant') + '</button>' :
              '<button type="button" class="tf-mini ghost" data-tf="card" data-c="' + c.k + '">' + tr('看单词', 'Word') + '</button>') +
          '</div>';
      });
      html += '</div>';
    });
    sheet(pick ? tr('选一种种子 · 第 ', 'Pick a seed · Plot ') + (plotIdx + 1) + tr(' 块地', '') : tr('种子店', 'Seed shop'), html);
  }

  function openBasket() {
    var me = S.me || {}, items = S.basket || [], html = '';
    html += '<p class="tf-note">' + tr('收获和串门拿到的菜都在这里。卖给小摊换积分，积分可以在家具店买家具。', 'Harvests land here. Sell them for points to spend in the furniture shop.') + '</p>';
    html += '<div class="tf-res">⭐ ' + tr('今天卖菜获得', 'Earned from selling today') + ' ' + (me.farm_points_today || 0) + ' ' + tr('积分', 'pts') + '</div>';
    html += '<p class="tf-note">' + tr('按菜的等级卖不同积分，一整块地完整收获：快速菜 3、普通菜 5、会员菜 8、慢熟菜 10、稀有菜 12。被偷走一部分时按剩下的份数算。卖菜没有每日上限。', 'Each tier sells for different points. A full plot harvest: quick 3, normal 5, member 8, slow 10, rare 12. If some was taken, points follow the remaining amount. No daily limit.') + '</p>';
    if (!items.length) html += '<div class="tf-empty">🧺 ' + tr('菜篮还是空的，先去种点菜吧', 'Empty — go plant something') + '</div>';
    else {
      html += '<div class="tf-list">' + items.map(function (b) { var c = CROP[b.crop] || { k: 'young', en: b.crop, zh: b.crop, v10: 0 }; return '<div class="tf-row"><span class="e">' + cropImg(c.k, 'tf-ci') + '</span><span class="n"><b>' + esc(c.en) + '</b> ' + esc(c.zh) + '</span><span class="q">×' + b.qty + '</span></div>'; }).join('') + '</div>';
      html += '<button type="button" class="tf-cta" data-tf="sell">🏪 ' + tr('全部卖给小摊', 'Sell all at the stall') + '</button>';
    }
    html += '<button type="button" class="tf-link" data-tf="house">🛋 ' + tr('去小屋 / 家具店', 'Go to house & furniture shop') + '</button>';
    sheet(tr('菜篮', 'Basket'), html);
  }

  function openStyles() {
    var cur = curStyle(), html = '<p class="tf-note">' + tr('6 种家园随时可以换，菜地数量都一样（12 块），换风格不影响正在种的菜。', 'Switch any time — every style has the same 12 plots and your crops stay.') + '</p><div class="tf-styles">';
    STYLES.forEach(function (s) {
      html += '<button type="button" class="tf-style' + (s.k === cur ? ' on' : '') + '" data-tf="setstyle" data-k="' + s.k + '"><img src="' + thumb(s.k) + '" alt="" loading="lazy"><span>' + esc(styleLabel(s)) + (s.k === cur ? ' ✓' : '') + '</span></button>';
    });
    sheet(tr('换家园风格', 'Home style'), html + '</div>');
  }

  /* r9: 好友家园改成两个分页 —— 好友（学习搭档 + 主动添加，上限 50）/ 可能认识的人（每次 10 人，可刷新）；打开先看好友 */
  var FR = { friends: [], sugg: [], seen: [], loading: false, title: '', tab: 'friends' };
  function friendRow(f, sugg) {
    var tags = '', side = '';
    if (f.same_device) tags += '<i class="t gray">' + tr('同设备', 'Same device') + '</i>';
    else if (!sugg) {
      if (f.can_steal) tags += '<i class="t red">✋ ' + tr('可偷', 'Ripe') + '</i>';
      if (f.can_help) tags += '<i class="t blue">💧 ' + tr('需帮忙', 'Needs help') + '</i>';
      if (f.protected) tags += '<i class="t green">🛡 ' + tr('受保护', 'Protected') + '</i>';
      if (f.liked_today) tags += '<i class="t pink">💖</i>';
    }
    if (f.has_farm === false) tags += '<i class="t gray">' + tr('还没开垦家园', 'No home yet') + '</i>';
    else if (sugg && f.fof) tags += '<i class="t pink">' + tr('朋友的朋友', 'Friend of friend') + '</i>';
    if (sugg) side = '<button type="button" class="tf-mini tf-add" data-tf="addfriend" data-u="' + esc(f.id) + '">＋ ' + tr('加好友', 'Add') + '</button>';
    else side = '<span class="go">›</span>';
    return '<div class="tf-row tf-friend' + (sugg ? ' tf-sugg' : '') + '"><button type="button" class="tf-fmain" data-tf="visit" data-u="' + esc(f.id) + '"><img src="' + thumb(f.style || 'mushroom') + '" alt=""><span class="n"><b>' + esc(f.name) + '</b><small>' + esc(styleName(f.style)) + (!sugg && f.ripe ? ' · ' + (zh() ? f.ripe + ' 块成熟' : f.ripe + ' ripe') : '') + '</small></span><span class="tags">' + tags + '</span></button>' + side + '</div>';
  }
  function friendsHtml() {
    var fl = FR.friends, sg = FR.sugg, html = '', sgTab = FR.tab === 'sugg';
    html += '<div class="tf-ftabs" role="tablist">' +
      '<button type="button" role="tab" class="tf-ftab' + (sgTab ? '' : ' on') + '" aria-selected="' + (sgTab ? 'false' : 'true') + '" data-tf="ftab" data-k="friends">👥 ' + tr('好友', 'Friends') + ' <small>' + fl.length + '/50</small></button>' +
      '<button type="button" role="tab" class="tf-ftab' + (sgTab ? ' on' : '') + '" aria-selected="' + (sgTab ? 'true' : 'false') + '" data-tf="ftab" data-k="sugg">✨ ' + tr('可能认识的人', 'People you might know') + '</button></div>';
    if (!sgTab) {
      html += '<p class="tf-note">' + tr('好友可以互相偷菜、帮忙浇水除虫。加好友是单向的，由你决定。', 'Steal and help only work between friends. Adding a friend is one-way and up to you.') + '</p>';
      if (!fl.length) html += '<div class="tf-empty">' + tr('还没有好友，去「可能认识的人」里加几个吧', 'No friends yet — add some from People you might know') + '</div>';
      else html += '<div class="tf-list">' + fl.map(function (f) { return friendRow(f, false); }).join('') + '</div>';
    } else {
      html += '<div class="tf-sec"><p class="tf-note">' + tr('可能认识的人可以串门看看，加为好友后才能互动。', 'You can visit people you might know, and interact once you add them.') + '</p><button type="button" class="tf-mini ghost" data-tf="refreshsugg">🔄 ' + tr('换一批', 'Refresh') + '</button></div>';
      if (FR.loading) html += '<div class="tf-empty">…</div>';
      else if (!sg.length) html += '<div class="tf-empty">' + tr('暂时没有推荐，稍后再来看看', 'No suggestions right now') + '</div>';
      else html += '<div class="tf-list">' + sg.map(function (f) { return friendRow(f, true); }).join('') + '</div>';
    }
    html += '<button type="button" class="tf-cta" data-tf="invite">💌 ' + tr('邀请好友一起种菜', 'Invite a friend') + '</button><p class="tf-note soft">' + tr('好友注册并完成第一次练习，你多开 1 块地（最多 3 块）。', 'When they finish a first practice you open 1 extra plot (max 3).') + '</p>';
    return html;
  }
  function paintFriends() {
    var sh = $('tfSheet'); if (!sh || sh.hidden || FR.title !== $('tfSheetT').textContent) return;
    $('tfSheetB').innerHTML = friendsHtml();
  }
  function loadSugg(keepScroll) {
    var y = keepScroll ? $('tfSheetB').scrollTop : 0;
    return rpc('farm_suggestions', { p_exclude: FR.seen }).then(function (r) {
      var items = (r && r.items) || [];
      FR.sugg = items; FR.loading = false;
      FR.seen = FR.seen.concat(items.map(function (f) { return f.id; })).slice(-40);
      paintFriends(); if (keepScroll) $('tfSheetB').scrollTop = y;
    }, function () { FR.loading = false; paintFriends(); });
  }
  function openFriends() {
    if (!uid()) { gate('login'); return; }
    FR.title = tr('好友家园', 'Friends’ homes');
    FR.tab = 'friends';
    FR.loading = true;
    sheet(FR.title, '<div class="tf-empty">…</div>');
    Promise.all([rpc('farm_friends'), rpc('farm_suggestions', { p_exclude: [] })]).then(function (rs) {
      FR.friends = rs[0] || [];
      var items = (rs[1] && rs[1].items) || [];
      FR.sugg = items; FR.seen = items.map(function (f) { return f.id; }); FR.loading = false;
      sheet(FR.title, friendsHtml());
    }, function (e) { closeSheet(); fail(e); });
  }
  function addFriend(id, btn) {
    if (!id) return;
    if (btn) btn.disabled = true;
    rpc('farm_add_friend', { p_friend: id }).then(function (r) {
      if (!r || r.ok === false) {
        if (btn) btn.disabled = false;
        toast(r && r.error === 'friend_limit' ? tr('好友已满 50 人', 'Friend limit reached (50)') : errText(r && r.error));
        return;
      }
      toast(tr('已加为好友 👥', 'Added as friend 👥'));
      if (S.view === 'friend' && S.friend && S.friend.owner && S.friend.owner.id === id) { visit(id, true); }
      var sh = $('tfSheet');
      if (sh && !sh.hidden && FR.title === $('tfSheetT').textContent) {
        FR.sugg = FR.sugg.filter(function (f) { return f.id !== id; });
        rpc('farm_friends').then(function (list) { FR.friends = list || []; paintFriends(); });
      }
    }, function (e) { if (btn) btn.disabled = false; fail(e); });
  }

  function evText(e) {
    var n = '<b>' + esc(e.name) + '</b>', c = e.crop ? cropName(e.crop) : '';
    switch (e.kind) {
      case 'visit': return n + tr(' 来你的家园串门了', ' visited your home');
      case 'steal': return n + (zh() ? ' 拿走了 ' + e.amount + ' 个' + c : ' took ' + e.amount + ' ' + c);
      case 'steal_caught': return n + tr(' 想拿你的' + c + '，被看门狗/稻草人吓跑了', ' tried to take your ' + c + ' but got scared off');
      case 'help_water': return n + tr(' 帮你的' + c + '浇了水 💧', ' watered your ' + c + ' 💧');
      case 'help_pest': return n + tr(' 帮你的' + c + '除了虫 🐛', ' removed pests from your ' + c + ' 🐛');
      case 'like': return n + tr(' 给你的家园点了赞 ❤️', ' liked your home ❤️');
      case 'message': return n + tr(' 留言：', ': ') + esc(PRESETS[e.preset] ? tr(PRESETS[e.preset][0], PRESETS[e.preset][1]) : '');
    }
    return n;
  }
  function ago(t) { var m = Math.round((Date.now() - new Date(t)) / 60000); if (m < 1) return tr('刚刚', 'now'); if (m < 60) return zh() ? m + ' 分钟前' : m + 'm ago'; var h = Math.round(m / 60); if (h < 24) return zh() ? h + ' 小时前' : h + 'h ago'; return zh() ? Math.round(h / 24) + ' 天前' : Math.round(h / 24) + 'd ago'; }
  function openFeed() {
    sheet(tr('家园动态', 'Activity'), '<div class="tf-empty">…</div>');
    rpc('farm_events_feed', { p_limit: 40 }).then(function (list) {
      list = list || []; S.unread = 0; renderFabs(); renderBottom();
      var html = list.length ? '<div class="tf-list">' + list.map(function (e) {
        return '<div class="tf-row tf-ev' + (e.seen ? '' : ' new') + '"><span class="n">' + evText(e) + '<small>' + ago(e.at) + '</small></span><button type="button" class="tf-mini ghost" data-tf="visit" data-u="' + esc(e.actor) + '">' + tr('回访', 'Visit back') + '</button></div>';
      }).join('') + '</div>' : '<div class="tf-empty">🔔 ' + tr('还没有动态，去好友家园逛逛吧', 'Nothing yet — go visit a friend') + '</div>';
      sheet(tr('家园动态', 'Activity'), html);
    }, function (e) { closeSheet(); fail(e); });
  }

  function guestTitle(friend) {
    if (!friend) return tr('我的留言板', 'My guestbook');
    var n = String((S.friend && S.friend.owner && S.friend.owner.name) || '').trim();
    if (!n) return tr('好友留言板', 'Friend’s guestbook');
    return zh() ? n + ' 的留言板' : n + '’s guestbook';
  }
  function openGuestbook() {
    var friend = S.view === 'friend' && S.friend, owner = friend ? S.friend.owner.id : null;
    sheet(guestTitle(friend), '<div class="tf-empty">…</div>');
    rpc('farm_guestbook', { p_owner: owner }).then(function (r) {
      var items = (r && r.items) || [], html = '';
      if (friend && S.friend.interact) {
        html += '<p class="tf-note">' + tr('选一句话留给 TA（每天最多 3 条）：', 'Pick a phrase to leave (3 per day):') + '</p><div class="tf-phr">' +
          Object.keys(PRESETS).map(function (k) { return '<button type="button" class="tf-mini ghost" data-tf="msg" data-p="' + k + '">' + esc(tr(PRESETS[k][0], PRESETS[k][1])) + '</button>'; }).join('') + '</div>';
      }
      html += items.length ? '<div class="tf-list">' + items.map(function (m) {
        return '<div class="tf-row"><span class="n"><b>' + esc(m.name) + '</b> ' + esc(PRESETS[m.preset] ? tr(PRESETS[m.preset][0], PRESETS[m.preset][1]) : '') + '<small>' + ago(m.at) + '</small></span></div>';
      }).join('') + '</div>' : '<div class="tf-empty">💬 ' + tr('还没有留言', 'No messages yet') + '</div>';
      sheet(guestTitle(friend), html);
    }, function (e) { closeSheet(); fail(e); });
  }

  function openHelp() {
    var html = '<div class="tf-help">' +
      '<p><b>🌱 ' + tr('学习 → 资源', 'Learning → resources') + '</b><br>' + tr('每做满 5 题：1 个普通宝箱，开出 2 颗普通种子（20 题以后继续）；每天做完第 20 题：1 个高级宝箱，开出 2 颗高级种子；学习时长奖励：学满 20 分钟：普通种子 +2、高级种子 +2、水滴 +2、肥料 +1；学满 10 分钟：水滴 +2；打卡：水滴 +2；连续学习 7 天：稀有种子 +1。每日任务宝箱、擂台盲盒和擂台宝箱题也有几率掉普通、高级或稀有种子，种子等级越高几率越低。', 'Every 5 questions: 1 ordinary chest with 2 ordinary seeds (continues after 20) · 20th question each day: 1 advanced chest with 2 advanced seeds · study-time rewards: 20 min: 2 ordinary + 2 advanced seeds, 2 water, 1 fertilizer · 10 min: 2 water · check-in: 2 water · 7-day streak: 1 rare seed. Daily quest chests, arena blind boxes and arena chest questions may also drop seeds — rarer seeds drop less often.') + '</p>' +
      '<p><b>🌰 ' + tr('种子等级', 'Seed grades') + '</b><br>' + tr('普通种子只能种快速菜、普通菜；高级种子能种慢熟菜，也能种快速菜、普通菜；会员菜是会员专享，会员用高级种子种；稀有种子只能种稀有菜。每块地用 1 颗种子。', 'Ordinary seeds: quick and normal crops. Advanced seeds: slow crops, and also quick and normal crops. Member crops are members-only; members plant them with advanced seeds. Rare seeds: rare crops only. Each plot uses 1 seed.') + '</p>' +
      '<p><b>🔓 ' + tr('开地', 'Opening plots') + '</b><br>' + tr('一共 12 块地：前 3 块直接能种；接下来 6 块用积分按顺序开（⭐20 / 35 / 55 / 80 / 110 / 140）；最后 3 块每成功邀请 1 位好友开 1 块。点房子可以进小屋。', '12 plots: the first 3 are open; the next 6 open in order with points (⭐20 / 35 / 55 / 80 / 110 / 140); the last 3 open with one successful invite each. Tap the house to go inside.') + '</p>' +
      '<p><b>💧 ' + tr('种菜', 'Growing') + '</b><br>' + tr('种下后要浇 1 次水才开始长；施肥让剩余时间缩短 1/4；长虫记得除，不除会少收 1 份。每种菜都是一张单词卡。', 'Water once to start growing; fertilizer cuts the remaining time by 1/4; clear pests or lose 1 unit. Every crop is a word card.') + '</p>' +
      '<p><b>🏪 ' + tr('卖菜', 'Selling') + '</b><br>' + tr('菜篮里的菜可以卖给小摊换积分，积分和学习积分是同一个账户，可以在家具店买家具。不同等级的菜卖的积分不同，越高级越贵：一整块地完整收获，快速菜 3 分、普通菜 5 分、会员菜 8 分、慢熟菜 10 分、稀有菜 12 分；被偷走一部分时按剩下的份数算。卖菜没有每日上限。', 'Sell your basket for points (same balance as study points) to buy furniture. Higher tiers sell for more: a full plot harvest gives quick 3, normal 5, member 8, slow 10, rare 12. No daily limit.') + '</p>' +
      '<p><b>✋ ' + tr('串门偷菜', 'Visiting & taking crops') + '</b><br>' + tr('只能去学习搭档和同组好友家；每天最多 5 次，同一好友每天 1 次；每次拿 1 份（约 10%），每块地最多被拿走 30%，主人至少留 70%。成熟超过 24 小时就收进仓库，不能再拿。', 'Only buddies and group mates; 5 a day, 1 per friend; each take is ~10%, max 30% per plot. After 24h ripe crops are safe.') + '</p>' +
      '<p><b>🛡 ' + tr('保护', 'Protection') + '</b><br>' + tr('当天完成 20 题，家园自动受学习守护；注册未满 3 天的新同学受保护；有宠物的家有看门狗，还可以花 3 滴水放稻草人（24 小时）。被吓跑也不扣积分。', 'Finish today’s 20 questions to be protected for the day; new learners are protected 3 days; pets guard the yard, and a scarecrow costs 3 water for 24h. Getting scared off never costs points.') + '</p>' +
      '<p><b>🤝 ' + tr('帮忙', 'Helping') + '</b><br>' + tr('帮好友浇水或除虫：好友的菜长得更快，你得 1 滴水（每天 3 次）。', 'Water or de-bug a friend’s crop: theirs grows faster and you get 1 water (3 a day).') + '</p>' +
      '<p><b>👑 ' + tr('会员', 'Members') + '</b><br>' + tr('会员菜（奇异果、蓝莓、樱桃、芒果、牛油果、郁金香）是会员专享，会员用高级种子种，一整块地完整收获卖 8 积分。', 'Member crops are members-only; members plant them with advanced seeds. A full plot harvest sells for 8 points.') + '</p>' +
      '<p class="tf-note soft">' + tr('同一台设备上的账号之间不能互动；游客需要先注册。', 'Accounts on one device can’t interact; guests need to sign up.') + '</p>' +
      (S.me ? '<button type="button" class="tf-link" data-tf="scare">🎃 ' + tr('放稻草人（3 滴水 / 24 小时）', 'Place scarecrow (3 water / 24h)') + '</button>' : '') +
      '</div>';
    sheet(tr('家园玩法', 'How it works'), html);
  }

  function openLocked(i, p) {
    var title = tr('第 ', 'Plot ') + (i + 1) + tr(' 块地 · 未解锁', ' · locked'), me = S.me || {};
    if (p.lock !== 'points') {
      sheet(title, '<div class="tf-lockcard inv"><div class="big">💌</div><p>' + errText('invite_lock') + '</p><p class="tf-note">' + tr('最后 3 块地靠邀请开：每成功邀请 1 位好友开 1 块。', 'The last 3 plots open with invites — one per successful invite.') + '</p></div><button type="button" class="tf-cta" data-tf="invite">💌 ' + tr('邀请好友', 'Invite a friend') + '</button>');
      return;
    }
    var next = me.unlock_next, pts = me.points || 0, html = '<div class="tf-lockcard"><div class="big">⭐ ' + p.price + '</div><p>' + tr('用积分开这块地，开了就一直是你的。', 'Spend points to open this plot — it stays yours.') + '</p><p class="tf-note">' + tr('我的积分：', 'My points: ') + '<b>' + pts + '</b></p></div>';
    if (next && next !== i + 1) {
      var np = (curPlots() || [])[next - 1] || {};
      html += '<p class="tf-note">' + tr('菜地按顺序开，请先开第 ' + next + ' 块（⭐' + (np.price || '') + '）。', 'Plots open in order — open plot ' + next + ' first (⭐' + (np.price || '') + ').') + '</p><button type="button" class="tf-cta" data-tf="plot" data-i="' + (next - 1) + '">' + tr('去第 ' + next + ' 块', 'Go to plot ' + next) + '</button>';
    } else if (pts < p.price) {
      html += '<p class="tf-note">' + tr('还差 ' + (p.price - pts) + ' 积分，学习、打卡都能攒积分。', (p.price - pts) + ' more points needed — learning and check-ins earn points.') + '</p><button type="button" class="tf-cta" disabled>⭐ ' + tr('用 ' + p.price + ' 积分解锁', 'Unlock for ' + p.price + ' points') + '</button>';
    } else {
      html += '<button type="button" class="tf-cta" data-tf="unlock" data-i="' + i + '">⭐ ' + tr('用 ' + p.price + ' 积分解锁', 'Unlock for ' + p.price + ' points') + '</button>';
    }
    sheet(title, html);
  }
  function unlockPlot(i) {
    var b = document.querySelector('#tlFarm [data-tf="unlock"]'); if (b) b.disabled = true;
    rpc('farm_unlock_plot', { p_plot: i + 1 }).then(function (r) {
      if (!r || r.ok === false) { if (b) b.disabled = false; fail({ code: r && r.error }); return; }
      closeSheet(); toast(tr('第 ' + (i + 1) + ' 块地开好啦！花了 ' + r.price + ' 积分', 'Plot ' + (i + 1) + ' is open! Spent ' + r.price + ' points')); load();
    }, function (e) { if (b) b.disabled = false; fail(e); });
  }
  function openPlot(i) {
    var mine = S.view !== 'friend', p = (curPlots() || [])[i];
    if (!p) return;
    if (mine) {
      if (!S.me) { gate('login'); return; }
      if (p.locked) { openLocked(i, p); return; }
      if (p.state === 'empty') { openShop(i); return; }
      var c = CROP[p.crop];
      if (p.state === 'thirsty') {
        var pe = PEND.plots[i];
        if (!S.me || (S.me.water || 0) < 1) { if (pe) return; act('farm_water', { p_plot: i + 1 }, tr('浇水成功，开始生长 💧', 'Watered — growing 💧')); return; }
        if (pe && !pe.done) {
          /* 刚种下、服务器还没确认：先本地显示已浇水，等种下确认后再发浇水 */
          if (pe.queued) return;
          pe.queued = true;
          var prevW = snapPlot(i), mePrevW = { water: S.me.water }, cw = CROP[p.crop], nw = Date.now();
          var npw = { state: 'growing', watered_at: new Date(nw).toISOString(), ready_at: new Date(nw + ((cw && cw.grow) || 180) * 60000).toISOString() };
          Object.assign(S.plots[i], npw); S.me.water = S.me.water - 1;
          pe.p = Object.assign({}, pe.p, npw); if (PEND.me) PEND.me.v.water = S.me.water; else PEND.me = { v: { water: S.me.water }, done: 0 };
          pe.waterBefore = mePrevW.water;
          render(); toast(tr('浇水成功，开始生长 💧', 'Watered — growing 💧'));
          return;
        }
        doWater(i);
        return;
      }
      if (p.state === 'ripe') {
        rpc('farm_harvest', { p_plot: i + 1 }).then(function (r) {
          if (!r || r.ok === false) { fail({ code: r && r.error }); return; }
          speak(c.en);
          sheet(tr('收获啦！', 'Harvested!'), wordCard(c, '<div class="tf-res big">🧺 +' + r.units + ' ' + esc(c.en) + (r.stolen ? ' <small>(' + (zh() ? '被好友拿走 ' + r.stolen : r.stolen + ' taken by friends') + ')</small>' : '') + (r.pest_loss ? ' <small>🐛 -1</small>' : '') + '</div><button type="button" class="tf-cta" data-tf="basket">🧺 ' + tr('去菜篮', 'Open basket') + '</button>'));
          load();
        }, fail);
        return;
      }
      var left = new Date(p.ready_at) - Date.now(), btns = '';
      if (p.pest) btns += '<button type="button" class="tf-cta" data-tf="pest" data-i="' + i + '">🐛 ' + tr('除虫', 'Remove pests') + '</button>';
      if (!p.fertilized) btns += '<button type="button" class="tf-cta soft" data-tf="fert" data-i="' + i + '"' + ((S.me.fertilizer || 0) < 1 ? ' disabled' : '') + '>🧪 ' + tr('施肥（剩余时间 -25%）', 'Fertilize (-25% time)') + '</button>';
      sheet(cropName(p.crop) + ' · ' + tr('生长中', 'Growing'), wordCard(c, '<div class="tf-res">⏱ ' + tr('还要 ', '') + fmtLeft(left) + (p.helped ? ' · 🤝 ' + tr('好友帮过忙', 'friend helped') : '') + '</div>' + btns));
      return;
    }
    /* friend's plot */
    var f = S.friend; if (!f) return;
    if (p.locked) { toast(errText('plot_locked')); return; }
    var cc = p.crop ? CROP[p.crop] : null;
    if (!f.interact) { toast(errText(f.reason)); return; }
    if (p.state === 'ripe' && cc) {
      rpc('farm_steal', { p_owner: f.owner.id, p_plot: i + 1 }).then(function (r) {
        if (!r || r.ok === false) { fail({ code: r && r.error }); return; }
        if (r.caught) sheet(tr('被发现啦！', 'Spotted!'), '<div class="tf-word"><div class="e">🐕</div><div class="w"><b>' + tr('看门狗/稻草人把你吓跑了', 'The guard scared you off') + '</b><div class="ex">' + tr('这次空手而归，不扣积分。留句话再走吧～', 'No crops this time and no points lost. Leave a message?') + '</div></div></div><button type="button" class="tf-cta soft" data-tf="guest">💬 ' + tr('留言', 'Message') + '</button>');
        else { speak(cc.en); sheet(tr('拿到啦！', 'Got it!'), wordCard(cc, '<div class="tf-res big">🧺 +' + r.amount + ' ' + esc(cc.en) + '</div><button type="button" class="tf-cta soft" data-tf="msgp" data-p="sorry_steal">🙈 ' + tr('留言：拿了一点点，别生气', 'Leave: “Took just a little, sorry”') + '</button>')); }
        visit(f.owner.id, true);
      }, fail);
      return;
    }
    if (p.state === 'thirsty' || p.pest) {
      var helpMsg = function (r) { return (r.kind === 'help_pest' ? tr('除虫成功 🐛', 'Pests removed 🐛') : tr('浇水成功 💧', 'Watered 💧')) + tr('，你得到 1 滴水', ' — you got 1 water'); };
      if (PEND.friend[i] || (S.me && S.me.helps_left === 0)) { act('farm_help', { p_owner: f.owner.id, p_plot: i + 1 }, helpMsg); return; }
      quick('farm_help', { p_owner: f.owner.id, p_plot: i + 1 }, helpMsg, function () {
        var prev = snapPlot(i, true), np = {}, now = Date.now();
        if (p.pest) np.pest = false;
        if (p.state === 'thirsty') { var c = CROP[p.crop]; np.state = 'growing'; np.watered_at = new Date(now).toISOString(); np.ready_at = new Date(now + ((c && c.grow) || 180) * 60000).toISOString(); }
        np.helped = true;
        Object.assign(f.plots[i], np);
        var e = { p: np, done: 0 }; PEND.friend[i] = e;
        return [{ e: e, i: i, prev: prev }];
      }, function (tok) { var t = tok[0]; if (t.prev && S.friend && S.friend.plots) S.friend.plots[t.i] = t.prev; if (PEND.friend[t.i] === t.e) delete PEND.friend[t.i]; });
      return;
    }
    if (cc && p.state === 'growing') { sheet(cropName(p.crop) + ' · ' + tr('生长中', 'Growing'), wordCard(cc, '<div class="tf-res">⏱ ' + fmtLeft(new Date(p.ready_at) - Date.now()) + '</div>')); return; }
    toast(tr('这块地空着', 'This plot is empty'));
  }

  function act(fn, args, okMsg) { return after(rpc(fn, args), okMsg); }

  function visit(ownerId, quiet) {
    if (!uid()) { gate('login'); return Promise.resolve(); }
    var t0 = Date.now();
    return rpc('farm_visit', { p_owner: ownerId }).then(function (r) {
      if (!r || r.ok === false) { fail({ code: r && r.error }); return; }
      if (S.friend && S.friend.owner && r.owner && S.friend.owner.id === r.owner.id) r = pendFriend(r, t0);
      S.view = 'friend'; S.friend = r; if (!quiet) closeSheet(); render();
    }, fail);
  }
  function goMine() { S.view = 'mine'; S.friend = null; closeSheet(); render(); load(); }

  function setStyle(k) {
    S.localStyle = k; try { localStorage.setItem('tl_farm_style', k); } catch (_) {}
    if (S.me) { S.me.style = k; render(); after(rpc('farm_set_style', { p_style: k })); }  /* r2: no toast — the picker's ✓ shows the choice (toast used to cover a thumbnail) */
    else render();
    openStyles();
  }

  /* ---------------- house mode (pet / 小屋 / furniture stay reachable) ---------------- */
  function setCls(c, on) { var b = document.body; if (b.classList.contains(c) !== !!on) b.classList.toggle(c, !!on); }
  function house(on) {
    setCls('tlfarm-house', !!on);
    var root = $('tlFarm'); if (root) root.hidden = !!on || !document.body.classList.contains('tl69-tab-pet');
    closeSheet(); if (!on) { layout(); render(); }
    try { window.scrollTo(0, 0); } catch (_) {}
  }

  function onClick(e) {
    var t = e.target.closest('[data-tf]'); if (!t) { if (e.target.id === 'tfMask') closeSheet(); return; }
    var a = t.getAttribute('data-tf'), i = +t.getAttribute('data-i');
    switch (a) {
      case 'close': closeSheet(); break;
      case 'plot': openPlot(i); break;
      case 'style': openStyles(); break;
      case 'setstyle': setStyle(t.getAttribute('data-k')); break;
      case 'shop': if (!S.me) { gate('login'); break; } openShop(null); break;
      case 'card': var c = CROP[t.getAttribute('data-c')]; sheet(c.en + ' · ' + c.zh, wordCard(c, '<button type="button" class="tf-link" data-tf="shop">‹ ' + tr('返回种子店', 'Back to seeds') + '</button>')); break;
      case 'plant': var ck = t.getAttribute('data-c');
        var pmsg = function () { return tr('种下了 ', 'Planted ') + cropName(ck) + tr('，记得浇水 💧', ' — now water it 💧'); };
        if (PEND.plots[i] || !S.me || !S.plots[i] || S.plots[i].state !== 'empty') { act('farm_plant', { p_plot: i + 1, p_crop: ck }, pmsg).then(function (r) { if (r && r.ok) closeSheet(); }); break; }
        closeSheet();
        quick('farm_plant', { p_plot: i + 1, p_crop: ck }, pmsg, function () {
          var prev = snapPlot(i), c = CROP[ck] || {}, me = S.me, mePrev = { seeds: me.seeds, advanced_seeds: me.advanced_seeds, rare_seeds: me.rare_seeds };
          if (c.tier === 'rare' || c.seed === 'rare_seed') me.rare_seeds = Math.max(0, (me.rare_seeds || 0) - 1);
          else if (c.tier === 'slow' || c.tier === 'member' || c.mem) me.advanced_seeds = Math.max(0, (me.advanced_seeds || 0) - 1);
          else if ((me.seeds || 0) >= 1) me.seeds = me.seeds - 1;
          else me.advanced_seeds = Math.max(0, (me.advanced_seeds || 0) - 1);
          var np = { state: 'thirsty', crop: ck, planted_at: new Date().toISOString(), watered_at: null, ready_at: null, pest: false, fertilized: false, helped: false };
          Object.assign(S.plots[i], np);
          var e = { p: np, p0: Object.assign({}, np), done: 0 }; PEND.plots[i] = e;
          var m = { v: { seeds: me.seeds, advanced_seeds: me.advanced_seeds, rare_seeds: me.rare_seeds }, done: 0 }; PEND.me = m;
          return [{ e: e, m: m, i: i, prev: prev, mePrev: mePrev }];
        }, function (tok) {
          var t = tok[0]; if (t.prev) S.plots[t.i] = t.prev; if (PEND.plots[t.i] === t.e) delete PEND.plots[t.i];
          if (S.me) Object.assign(S.me, t.mePrev); if (PEND.me === t.m) PEND.me = null;
          if (t.e.queued && S.me && t.e.waterBefore != null) { S.me.water = t.e.waterBefore; PEND.me = null; }
        }).then(function (r) {
          var e = PEND.plots[i];
          if (!e || !e.queued || !r || r.ok === false) return;
          rpc('farm_water', { p_plot: i + 1 }).then(function (w) {
            if (w && w.ok === false) { S.plots[i] = Object.assign({}, S.plots[i], e.p0); if (S.me && e.waterBefore != null) S.me.water = e.waterBefore; if (PEND.plots[i] === e) delete PEND.plots[i]; PEND.me = null; render(); fail({ code: w.error }); load(); return; }
            var now = Date.now(); e.done = now; if (PEND.me) PEND.me.done = now;
            load();
          }, function (err) { if (PEND.plots[i] === e) delete PEND.plots[i]; PEND.me = null; fail(err); load(); });
        });
        break;
      case 'basket': if (!S.me) { gate('login'); break; } openBasket(); break;
      case 'sell': act('farm_sell', {}, function (r) { return (zh() ? '卖出 ' + r.sold + ' 份，+' + r.points + ' 积分' : 'Sold ' + r.sold + ', +' + r.points + ' points'); }).then(function (r) { if (r && r.ok) openBasket(); }); break;
      case 'friends': openFriends(); break;
      case 'feed': openFeed(); break;
      case 'guest': if (!uid()) { gate('login'); break; } openGuestbook(); break;
      case 'msg': case 'msgp': act('farm_message', { p_owner: S.friend && S.friend.owner.id, p_preset: t.getAttribute('data-p') }, tr('留言已送达 💬', 'Message sent 💬')).then(function (r) { if (r && r.ok && a === 'msg') openGuestbook(); else if (r && r.ok) closeSheet(); }); break;
      case 'like': if (S.friend && S.friend.liked_today) { toast(errText('already_liked')); break; } act('farm_like', { p_owner: S.friend && S.friend.owner.id }, tr('点赞成功 ❤️', 'Liked ❤️')); break;
      case 'visit': visit(t.getAttribute('data-u')); break;
      case 'addfriend': addFriend(t.getAttribute('data-u'), t); break;
      case 'ftab': FR.tab = t.getAttribute('data-k') === 'sugg' ? 'sugg' : 'friends'; paintFriends(); $('tfSheetB').scrollTop = 0; break;
      case 'refreshsugg': FR.loading = true; paintFriends(); loadSugg(true); break;
      case 'mine': goMine(); break;
      case 'house': enterHouse(); break;
      case 'pet': house(true); break;
      case 'unlock': unlockPlot(i); break;
      case 'home': house(false); break;
      case 'help': openHelp(); break;
      case 'seedchest': openSeedChest(t.getAttribute('data-id')); break;
      case 'claim': act('farm_claim', {}, function (r) { var s = []; if (r.seeds) s.push('🌰+' + r.seeds); if (r.advanced_seeds) s.push('🌟+' + r.advanced_seeds); if (r.seeds_stored === false) s.push(tr('（种子袋满了，种子已放进宝箱）', '(seed bag full — seeds saved in a chest)')); if (r.rare_seeds) s.push('✨+' + r.rare_seeds); if (r.water) s.push('💧+' + r.water); if (r.fertilizer) s.push('🧪+' + r.fertilizer); return tr('学习奖励到账：', 'Study rewards: ') + s.join(' '); }); break;
      case 'pest': closeSheet();
        if (PEND.plots[i] || !S.plots[i]) { act('farm_clear_pest', { p_plot: i + 1 }, tr('虫子赶跑啦 🐛', 'Pests gone 🐛')); break; }
        quick('farm_clear_pest', { p_plot: i + 1 }, tr('虫子赶跑啦 🐛', 'Pests gone 🐛'), function () {
          var prev = snapPlot(i), np = { pest: false }; S.plots[i].pest = false;
          var e = { p: np, done: 0 }; PEND.plots[i] = e; return [{ e: e, i: i, prev: prev }];
        }, function (tok) { var t = tok[0]; if (t.prev) S.plots[t.i] = t.prev; if (PEND.plots[t.i] === t.e) delete PEND.plots[t.i]; });
        break;
      case 'fert': closeSheet();
        if (PEND.plots[i] || !S.plots[i] || !S.me || (S.me.fertilizer || 0) < 1) { act('farm_fertilize', { p_plot: i + 1 }, tr('施肥成功 🧪', 'Fertilized 🧪')); break; }
        quick('farm_fertilize', { p_plot: i + 1 }, tr('施肥成功 🧪', 'Fertilized 🧪'), function () {
          var prev = snapPlot(i), pl = S.plots[i], mePrev = { fertilizer: S.me.fertilizer }, np = { fertilized: true };
          if (pl.ready_at) { var ra = new Date(pl.ready_at).getTime(), now = Date.now(); if (ra > now) np.ready_at = new Date(now + (ra - now) * 0.75).toISOString(); }
          Object.assign(pl, np); S.me.fertilizer = S.me.fertilizer - 1;
          var e = { p: np, done: 0 }; PEND.plots[i] = e;
          var m = { v: { fertilizer: S.me.fertilizer }, done: 0 }; PEND.me = m;
          return [{ e: e, m: m, i: i, prev: prev, mePrev: mePrev }];
        }, function (tok) { var t = tok[0]; if (t.prev) S.plots[t.i] = t.prev; if (PEND.plots[t.i] === t.e) delete PEND.plots[t.i]; if (S.me) S.me.fertilizer = t.mePrev.fertilizer; if (PEND.me === t.m) PEND.me = null; });
        break;
      case 'scare': act('farm_scarecrow', {}, tr('稻草人开始站岗 24 小时 🎃', 'Scarecrow on duty for 24h 🎃')).then(closeSheet); break;
      case 'say': speak(t.getAttribute('data-w')); break;
      case 'invite': closeSheet(); try { if (typeof window.openShareModal === 'function') window.openShareModal(); } catch (_) {} break;
      case 'login': try { if (typeof window.switchAuthMode === 'function') window.switchAuthMode('login'); var m = $('loginModal'); if (m) m.classList.remove('hidden'); } catch (_) {} break;
    }
  }

  /* ---------------- tab integration ---------------- */
  function sync() {
    var on = document.body.classList.contains('tl69-tab-pet');
    var root = $('tlFarm');
    if (!on) { if (root && !root.hidden) root.hidden = true; setCls('tlfarm-on', false); setCls('tlfarm-house', false); return; }
    build(); root = $('tlFarm');
    setCls('tlfarm-on', true);
    if (document.body.classList.contains('tlfarm-house')) { root.hidden = true; return; }
    var wasHidden = root.hidden; if (wasHidden) root.hidden = false; if (wasHidden || !S._laid) { S._laid = true; layout(); }
    if (wasHidden || !S.me) { S.view = 'mine'; S.friend = null; render(); load(); }
  }
  var lastUid = null;
  function watch() {
    setInterval(function () { var root = $('tlFarm'); if (root && !root.hidden) paintPet(); }, 2000);
    var mo = new MutationObserver(function () { sync(); });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    setInterval(function () {
      var u = uid(); if (u !== lastUid) { lastUid = u; S.me = null; if (document.body.classList.contains('tl69-tab-pet')) { render(); load(); } }
      var root = $('tlFarm'); if (root && !root.hidden && S.view === 'mine' && S.plots.some(function (p) { return p.state === 'growing'; })) {
        var due = S.plots.some(function (p) { return p.state === 'growing' && new Date(p.ready_at) <= Date.now(); });
        if (due) load(); else render();
      }
    }, 30000);
    sync();
  }

  /* header 家园 button: go straight to the home tab */
  window.tlFarmOpen = function () {
    setCls('tlfarm-house', false);
    if (typeof window.tl69SetTab === 'function') { window.tl69SetTab('pet'); sync(); }
    else if (typeof window.openPetFromNav === 'function') window.openPetFromNav();
  };
  /* r7: 每日任务宝箱开出的种子（index.html 开箱弹窗调用） */
  window.__farmSeedDropHtml = function (d) {
    try { var t = d ? seedText(d) : ''; if (!t) return ''; return '<div class="nm">' + esc(t) + (d.stored === false ? esc(tr('（种子袋满，已放进家园宝箱）', ' (seed bag full — saved in a home chest)')) : '') + '</div>'; } catch (_) { return ''; }
  };
  window.tlFarm = { reload: load, visit: visit, house: house, styles: STYLES, plots: PLOTS, crops: CROPS, state: S, layout: layout, open: window.tlFarmOpen };

  /* i18n for the renamed tab (zh: 家园) */
  try {
    var D = window.__TL_I18N_DATA, L = { zh: '家园', en: 'Home', es: 'Hogar', vi: 'Nhà', ja: 'ホーム', ko: '홈', th: 'บ้าน' };
    if (D) Object.keys(L).forEach(function (k) { if (D[k] && !D[k]['家园']) D[k]['家园'] = L[k]; });
  } catch (_) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
