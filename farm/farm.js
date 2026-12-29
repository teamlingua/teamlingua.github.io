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
    { k: 'mushroom', zh: '蘑菇屋', en: 'Mushroom House', es: 'Casa champiñón', vi: 'Nhà nấm', ja: 'キノコの家', ko: '버섯 집', th: 'บ้านเห็ด' },
    { k: 'villa', zh: '两层乡间别墅', en: 'Country Villa', es: 'Villa campestre de dos plantas', vi: 'Biệt thự đồng quê hai tầng', ja: '2階建ての田舎の別荘', ko: '2층 시골 별장', th: 'วิลล่าชนบทสองชั้น' },
    { k: 'seaside', zh: '海边小屋', en: 'Seaside Cottage', es: 'Cabaña junto al mar', vi: 'Nhà nhỏ ven biển', ja: '海辺の小屋', ko: '바닷가 오두막', th: 'กระท่อมริมทะเล' },
    { k: 'windmill', zh: '风车农场', en: 'Windmill Farm', es: 'Granja del molino', vi: 'Nông trại cối xay gió', ja: '風車の農場', ko: '풍차 농장', th: 'ฟาร์มกังหันลม' },
    { k: 'orchard', zh: '果园小屋', en: 'Orchard Cottage', es: 'Casita del huerto', vi: 'Nhà nhỏ vườn cây', ja: '果樹園の小屋', ko: '과수원 오두막', th: 'กระท่อมสวนผลไม้' },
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
    points_blocked: ['该账号金币受限，暂时不能使用金币', 'Coins are restricted on this account'],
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
  /* t210: es/vi/ja/ko/th farm UI (zh and en unchanged) */
  var FARM_XL = {"es": {"出了点小问题，请稍后再试": "Algo salió mal, inténtalo de nuevo", "已成熟": "Maduro", "邀请": "Invitar", "进入小屋": "Entrar en la casa", "我的宠物": "Mi mascota", "TA 还没开垦家园": "Aún no ha empezado su hogar", "回家园": "Volver al hogar", "学习守护中": "Protegido por estudio", "新同学保护期": "Nuevo estudiante", "看门狗在家": "Mascota guardiana en casa", "稻草人站岗": "Espantapájaros de guardia", "加好友": "Añadir amigo", "已是好友": "Ya sois amigos", "回我的家园": "Mi hogar", "参观中 · ": "Visitando · ", " 的家园": " — su hogar", "今日可偷次数": "Robos restantes hoy", "今日可帮忙次数": "Ayudas restantes hoy", "我的家园": "Mi hogar", "普通种子": "Semillas normales", "高级种子": "Semillas avanzadas", "稀有种子": "Semillas raras", "水滴": "Agua", "肥料": "Fertilizante", "我的积分": "Mis puntos", "今天卖菜获得的积分": "Puntos por ventas de hoy", "领取学习时长奖励": "Reclamar recompensas por tiempo de estudio", "高级宝箱": "Cofre avanzado", "普通宝箱": "Cofre normal", "今天完成 20 题，家园受守护": "20 preguntas completadas — protegido hoy", "点赞": "Me gusta", "留言": "Mensaje", "好友": "Amigos", "回家": "Inicio", "宠物": "Mascota", "换风格": "Estilo", "种子店": "Semillas", "菜篮": "Cesta", "动态": "Actividad", "留言板": "Libro de visitas", "玩法": "Cómo jugar", "登录后开垦你的家园": "Inicia sesión para empezar tu hogar", "学习得种子和水滴，种菜认单词，去好友家园串门、帮忙、偷菜。": "Aprende para ganar semillas y agua, cultiva palabras y visita a tus amigos.", "登录 / 注册": "Iniciar sesión / Registrarse", "先看看 6 种家园风格": "Ver los 6 estilos de hogar", "家园农场马上开放": "El huerto abrirá pronto", "现在可以先挑选喜欢的家园风格，宠物和小屋照常使用。": "Elige un estilo ahora — las mascotas y tu casa funcionan como siempre.", "挑选家园风格": "Elige un estilo de hogar", "去小屋": "Ir a la casa", "浇水成功，开始生长 💧": "Regado — empieza a crecer 💧", "打开宝箱，获得：": "Cofre abierto — has conseguido:", "没有种子": "Sin semillas", "收下": "Vale", "每做满 5 题送 1 个普通宝箱（2 颗普通种子）；每天做完第 20 题送 1 个高级宝箱（2 颗高级种子）；学习时长奖励：学满 20 分钟得 2 颗普通种子和 2 颗高级种子；连续学习 7 天得 1 颗稀有种子。每日任务宝箱和擂台开箱也有几率掉种子。每张种子卡都是一个单词。": "Cada 5 preguntas: un cofre normal (2 semillas normales). La pregunta n.º 20 de cada día: un cofre avanzado (2 semillas avanzadas). Recompensa por tiempo de estudio: estudia 20 min para 2 semillas normales + 2 avanzadas. Racha de 7 días: 1 semilla rara. Los cofres de misiones diarias y de la arena también pueden dar semillas. Cada cultivo es una tarjeta de palabra.", "快速菜 · 普通菜（普通种子或高级种子）": "Rápidos y normales (semilla normal o avanzada)", "慢熟菜（用高级种子种）": "Cultivos lentos (necesitan semilla avanzada)", "会员菜（会员专享，用高级种子种）": "Cultivos de miembros (solo miembros, con semilla avanzada)", "会员菜只有会员能种。": "Solo los miembros pueden plantar cultivos de miembros.", "稀有菜（用稀有种子种）": "Cultivos raros (necesitan semilla rara)", "会员专属": "Miembros", "种下": "Plantar", "看单词": "Palabra", "选一种种子 · 第 ": "Elige una semilla · Parcela ", " 块地": "", "收获和串门拿到的菜都在这里。卖给小摊换积分，积分可以在家具店买家具。": "Aquí están tus cosechas y lo que trajiste de tus visitas. Véndelas para ganar puntos y comprar muebles en la tienda.", "今天卖菜获得": "Ganado vendiendo hoy", "积分": "pts", "按菜的等级卖不同积分，一整块地完整收获：快速菜 3、普通菜 5、会员菜 8、慢熟菜 10、稀有菜 12。被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "Cada nivel se vende por puntos distintos. Cosecha completa de una parcela: rápido 3, normal 5, de miembros 8, lento 10, raro 12. Si te quitaron algo, cuenta lo que queda. Las ventas no tienen límite diario.", "菜篮还是空的，先去种点菜吧": "Vacía — ve a plantar algo", "全部卖给小摊": "Vender todo en el puesto", "去小屋 / 家具店": "Ir a la casa y la tienda de muebles", "6 种家园随时可以换，菜地数量都一样（12 块），换风格不影响正在种的菜。": "Cambia cuando quieras — todos los estilos tienen las mismas 12 parcelas y tus cultivos se mantienen.", "换家园风格": "Estilo de hogar", "同设备": "Mismo dispositivo", "可偷": "Maduro", "需帮忙": "Necesita ayuda", "受保护": "Protegido", "还没开垦家园": "Aún sin hogar", "朋友的朋友": "Amigo de un amigo", "可能认识的人": "Personas que quizá conozcas", "好友可以互相偷菜、帮忙浇水除虫。加好友是单向的，由你决定。": "Robar y ayudar solo funciona entre amigos. Añadir un amigo es unilateral y lo decides tú.", "还没有好友，去「可能认识的人」里加几个吧": "Aún no tienes amigos — añade algunos de Personas que quizá conozcas", "可能认识的人可以串门看看，加为好友后才能互动。": "Puedes visitar a personas que quizá conozcas e interactuar cuando seáis amigos.", "换一批": "Actualizar", "暂时没有推荐，稍后再来看看": "No hay sugerencias ahora", "邀请好友一起种菜": "Invita a un amigo a cultivar", "好友注册并完成第一次练习，你多开 1 块地（最多 3 块）。": "Cuando complete su primera práctica, abres 1 parcela extra (máx. 3).", "好友家园": "Hogares de amigos", "好友已满 50 人": "Límite de amigos alcanzado (50)", "已加为好友 👥": "Añadido como amigo 👥", " 来你的家园串门了": " visitó tu hogar", " 给你的家园点了赞 ❤️": " le dio me gusta a tu hogar ❤️", " 留言：": ": ", "刚刚": "ahora", "家园动态": "Actividad", "回访": "Devolver visita", "还没有动态，去好友家园逛逛吧": "Nada aún — visita a un amigo", "我的留言板": "Mi libro de visitas", "好友留言板": "Libro de visitas de tu amigo", "选一句话留给 TA（每天最多 3 条）：": "Elige una frase para dejar (3 al día):", "还没有留言": "Aún no hay mensajes", "学习 → 资源": "Aprender → recursos", "每做满 5 题：1 个普通宝箱，开出 2 颗普通种子（20 题以后继续）；每天做完第 20 题：1 个高级宝箱，开出 2 颗高级种子；学习时长奖励：学满 20 分钟：普通种子 +2、高级种子 +2、水滴 +2、肥料 +1；学满 10 分钟：水滴 +2；打卡：水滴 +2；连续学习 7 天：稀有种子 +1。每日任务宝箱、擂台盲盒和擂台宝箱题也有几率掉普通、高级或稀有种子，种子等级越高几率越低。": "Cada 5 preguntas: 1 cofre normal con 2 semillas normales (continúa después de 20) · Pregunta n.º 20 de cada día: 1 cofre avanzado con 2 semillas avanzadas · Recompensas por tiempo de estudio: 20 min: 2 semillas normales + 2 avanzadas, 2 de agua, 1 fertilizante · 10 min: 2 de agua · check-in: 2 de agua · Racha de 7 días: 1 semilla rara. Los cofres de misiones diarias, las cajas sorpresa de la arena y las preguntas cofre de la arena también pueden dar semillas normales, avanzadas o raras — las más raras salen menos.", "种子等级": "Tipos de semilla", "普通种子只能种快速菜、普通菜；高级种子能种慢熟菜，也能种快速菜、普通菜；会员菜是会员专享，会员用高级种子种；稀有种子只能种稀有菜。每块地用 1 颗种子。": "Semillas normales: cultivos rápidos y normales. Semillas avanzadas: cultivos lentos, y también rápidos y normales. Los cultivos de miembros son solo para miembros; los miembros los plantan con semillas avanzadas. Semillas raras: solo cultivos raros. Cada parcela usa 1 semilla.", "开地": "Abrir parcelas", "一共 12 块地：前 3 块直接能种；接下来 6 块用积分按顺序开（⭐20 / 35 / 55 / 80 / 110 / 140）；最后 3 块每成功邀请 1 位好友开 1 块。点房子可以进小屋。": "12 parcelas: las 3 primeras están abiertas; las 6 siguientes se abren en orden con puntos (⭐20 / 35 / 55 / 80 / 110 / 140); las 3 últimas se abren con una invitación exitosa cada una. Toca la casa para entrar.", "种菜": "Cultivar", "种下后要浇 1 次水才开始长；施肥让剩余时间缩短 1/4；长虫记得除，不除会少收 1 份。每种菜都是一张单词卡。": "Riega una vez para que empiece a crecer; el fertilizante reduce el tiempo restante 1/4; quita las plagas o perderás 1 unidad. Cada cultivo es una tarjeta de palabra.", "卖菜": "Vender", "菜篮里的菜可以卖给小摊换积分，积分和学习积分是同一个账户，可以在家具店买家具。不同等级的菜卖的积分不同，越高级越贵：一整块地完整收获，快速菜 3 分、普通菜 5 分、会员菜 8 分、慢熟菜 10 分、稀有菜 12 分；被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "Vende tu cesta por puntos (el mismo saldo que los puntos de estudio) para comprar muebles. Los niveles altos valen más: una cosecha completa da rápido 3, normal 5, de miembros 8, lento 10, raro 12. Sin límite diario.", "串门偷菜": "Visitar y tomar cultivos", "只能去学习搭档和同组好友家；每天最多 5 次，同一好友每天 1 次；每次拿 1 份（约 10%），每块地最多被拿走 30%，主人至少留 70%。成熟超过 24 小时就收进仓库，不能再拿。": "Solo compañeros de estudio y miembros del grupo; 5 al día, 1 por amigo; cada vez tomas ~10%, máx. 30% por parcela. Tras 24 h maduros, los cultivos quedan guardados.", "保护": "Protección", "当天完成 20 题，家园自动受学习守护；注册未满 3 天的新同学受保护；有宠物的家有看门狗，还可以花 3 滴水放稻草人（24 小时）。被吓跑也不扣积分。": "Completa las 20 preguntas de hoy para estar protegido ese día; los nuevos estudiantes están protegidos 3 días; las mascotas vigilan el huerto y un espantapájaros cuesta 3 de agua por 24 h. Si te ahuyentan nunca pierdes puntos.", "帮忙": "Ayudar", "帮好友浇水或除虫：好友的菜长得更快，你得 1 滴水（每天 3 次）。": "Riega o quita plagas del cultivo de un amigo: el suyo crece más rápido y tú ganas 1 de agua (3 al día).", "会员": "Miembros", "会员菜（奇异果、蓝莓、樱桃、芒果、牛油果、郁金香）是会员专享，会员用高级种子种，一整块地完整收获卖 8 积分。": "Los cultivos de miembros (kiwi, arándano, cereza, mango, aguacate, tulipán) son solo para miembros; los miembros los plantan con semillas avanzadas. Una cosecha completa se vende por 8 puntos.", "同一台设备上的账号之间不能互动；游客需要先注册。": "Las cuentas en un mismo dispositivo no pueden interactuar; los invitados deben registrarse.", "放稻草人（3 滴水 / 24 小时）": "Poner espantapájaros (3 de agua / 24 h)", "家园玩法": "Cómo funciona", "第 ": "Parcela ", " 块地 · 未解锁": " · bloqueada", "最后 3 块地靠邀请开：每成功邀请 1 位好友开 1 块。": "Las últimas 3 parcelas se abren con invitaciones — una por cada invitación exitosa.", "邀请好友": "Invitar a un amigo", "用积分开这块地，开了就一直是你的。": "Gasta puntos para abrir esta parcela — será tuya para siempre.", "我的积分：": "Mis puntos: ", "收获啦！": "¡Cosechado!", "去菜篮": "Abrir cesta", "除虫": "Quitar plagas", "施肥（剩余时间 -25%）": "Fertilizar (-25% de tiempo)", "生长中": "Creciendo", "还要 ": "Faltan ", "好友帮过忙": "un amigo ayudó", "被发现啦！": "¡Te han visto!", "看门狗/稻草人把你吓跑了": "El guardián te ahuyentó", "这次空手而归，不扣积分。留句话再走吧～": "Sin cultivos esta vez y sin perder puntos. ¿Dejas un mensaje?", "拿到啦！": "¡Conseguido!", "留言：拿了一点点，别生气": "Dejar: «Tomé solo un poquito, perdón»", "除虫成功 🐛": "Plagas eliminadas 🐛", "浇水成功 💧": "Regado 💧", "，你得到 1 滴水": " — conseguiste 1 de agua", "这块地空着": "Esta parcela está vacía", "返回种子店": "Volver a las semillas", "种下了 ": "Plantado ", "，记得浇水 💧": " — ahora riégalo 💧", "留言已送达 💬": "Mensaje enviado 💬", "点赞成功 ❤️": "¡Me gusta dado! ❤️", "（种子袋满了，种子已放进宝箱）": "(bolsa de semillas llena — semillas guardadas en un cofre)", "学习奖励到账：": "Recompensas de estudio: ", "虫子赶跑啦 🐛": "¡Plagas fuera! 🐛", "施肥成功 🧪": "Fertilizado 🧪", "稻草人开始站岗 24 小时 🎃": "Espantapájaros de guardia 24 h 🎃", "（种子袋满，已放进家园宝箱）": " (bolsa de semillas llena — guardadas en un cofre del hogar)", "你好呀，来串门啦 👋": "¡Hola, solo pasaba a saludar! 👋", "你的家园好漂亮！🌸": "¡Tu hogar se ve precioso! 🌸", "谢谢你的菜，明天还你 🥕": "¡Gracias por las verduras! 🥕", "一起来学英语吧 📚": "¡Estudiemos inglés juntos! 📚", "帮你浇过水啦 💧": "Regué tus cultivos 💧", "拿了一点点，别生气 🙈": "Tomé solo un poquito, ¡no te enfades! 🙈", "今天也学得很棒 👍": "¡Hoy también estudiaste genial! 👍", "明天见 👋": "Hasta mañana 👋", "积分不够，多学一会儿再来解锁吧": "Aún no tienes suficientes puntos — sigue aprendiendo y vuelve", "菜地要按顺序解锁，先解锁前一块哦": "Abre las parcelas en orden — abre primero la anterior", "这块地要邀请好友才能开": "Esta parcela se abre invitando a un amigo", "这块地已经开好了": "Esta parcela ya está abierta", "该账号积分受限，暂时不能解锁": "Los puntos están restringidos en esta cuenta", "扣积分没成功，请稍后再试": "No se pudieron gastar los puntos, inténtalo de nuevo", "这是会员专属种子，开通 AI 会员后就能种 🌷": "Semilla solo para miembros — disponible con la membresía IA 🌷", "普通种子不够啦：每做满 5 题开普通宝箱、学满 20 分钟都能得普通种子": "Sin semillas normales — abre un cofre cada 5 preguntas o estudia 20 min", "高级种子不够：做完每天第 20 题开高级宝箱、学满 20 分钟可得高级种子": "Sin semillas avanzadas — completa la pregunta n.º 20 o estudia 20 min", "种子袋满了，先去种几块地再开宝箱吧": "La bolsa de semillas está llena — planta algunas parcelas y luego abre el cofre", "这个宝箱不存在": "Cofre no encontrado", "这个宝箱已经开过了": "Este cofre ya está abierto", "稀有种子不够：连续学习 7 天可领 1 颗": "Sin semillas raras — una racha de estudio de 7 días da una", "水滴不够：学满 10 / 20 分钟、打卡、帮好友都能得水滴": "Sin agua — estudia, haz check-in o ayuda a amigos para conseguir más", "肥料不够：学满 20 分钟可领": "Sin fertilizante — estudia 20 min para conseguir uno", "这块地还没解锁": "Esta parcela aún está bloqueada", "邀请 1 位好友注册并完成第一次练习（新设备），就能开这块地": "Invita a un amigo que se registre y complete su primera práctica (en su propio dispositivo) para abrir esta parcela", "对方今天已完成 20 题，家园受学习守护 🛡": "Completó las 20 preguntas de hoy — protegido 🛡", "新同学注册未满 3 天，家园受保护": "Los nuevos estudiantes están protegidos 3 días", "今天的次数用完啦，明天再来": "Límite diario alcanzado — vuelve mañana", "今天已经拿过 TA 的菜了，明天再来": "Ya tomaste de este amigo hoy", "这块地已经被拿走 30%，剩下的要留给主人": "Esta parcela ya perdió el 30% — el resto es para su dueño", "成熟超过 24 小时，已经收进仓库了": "Maduro más de 24 h — guardado a salvo", "还没成熟哦": "Aún no está maduro", "同一台设备上的账号之间不能互动": "Las cuentas en el mismo dispositivo no pueden interactuar", "加为好友后才能互动": "Añádelo como amigo para interactuar", "无法互动": "No se puede interactuar", "今天已经点过赞啦": "Ya diste me gusta hoy", "今日卖菜积分已满，菜先留在菜篮，明天再卖": "Los puntos de venta de hoy están al máximo — vende el resto mañana", "菜篮是空的": "Tu cesta está vacía", "今天的学习奖励已经领过了，去学一会儿再来": "Nada que reclamar aún — estudia un poco más", "这块地现在不需要帮忙": "Esta parcela no necesita ayuda ahora", "这块地已经施过肥": "Ya está fertilizada", "稻草人已经在站岗": "El espantapájaros ya está de guardia", "登录后才能使用家园": "Inicia sesión para usar tu hogar", "家园马上开放，敬请期待": "El hogar abrirá pronto", "快熟": "Rápido", "慢熟": "Lento"}, "vi": {"出了点小问题，请稍后再试": "Có lỗi xảy ra, vui lòng thử lại", "已成熟": "Chín", "邀请": "Mời", "进入小屋": "Vào nhà", "我的宠物": "Thú cưng của tôi", "TA 还没开垦家园": "Họ chưa bắt đầu khu vườn của mình", "回家园": "Về khu vườn", "学习守护中": "Được bảo vệ nhờ học tập", "新同学保护期": "Học viên mới", "看门狗在家": "Thú cưng canh nhà", "稻草人站岗": "Bù nhìn đang canh", "加好友": "Kết bạn", "已是好友": "Đã là bạn", "回我的家园": "Khu vườn của tôi", "参观中 · ": "Đang thăm · ", " 的家园": " — khu vườn", "今日可偷次数": "Lượt lấy trộm còn lại hôm nay", "今日可帮忙次数": "Lượt giúp còn lại hôm nay", "我的家园": "Khu vườn của tôi", "普通种子": "Hạt giống thường", "高级种子": "Hạt giống cao cấp", "稀有种子": "Hạt giống hiếm", "水滴": "Nước", "肥料": "Phân bón", "我的积分": "Điểm của tôi", "今天卖菜获得的积分": "Điểm bán rau hôm nay", "领取学习时长奖励": "Nhận thưởng thời gian học", "高级宝箱": "Rương cao cấp", "普通宝箱": "Rương thường", "今天完成 20 题，家园受守护": "Đã hoàn thành 20 câu — được bảo vệ hôm nay", "点赞": "Thích", "留言": "Lời nhắn", "好友": "Bạn bè", "回家": "Trang chủ", "宠物": "Thú cưng", "换风格": "Phong cách", "种子店": "Hạt giống", "菜篮": "Giỏ rau", "动态": "Hoạt động", "留言板": "Sổ lưu bút", "玩法": "Cách chơi", "登录后开垦你的家园": "Đăng nhập để bắt đầu khu vườn của bạn", "学习得种子和水滴，种菜认单词，去好友家园串门、帮忙、偷菜。": "Học để nhận hạt giống và nước, trồng rau-từ vựng và ghé thăm bạn bè.", "登录 / 注册": "Đăng nhập / Đăng ký", "先看看 6 种家园风格": "Xem 6 phong cách khu vườn", "家园农场马上开放": "Nông trại sắp mở", "现在可以先挑选喜欢的家园风格，宠物和小屋照常使用。": "Chọn phong cách ngay — thú cưng và ngôi nhà vẫn hoạt động như thường.", "挑选家园风格": "Chọn phong cách khu vườn", "去小屋": "Đến nhà", "浇水成功，开始生长 💧": "Đã tưới — bắt đầu lớn 💧", "打开宝箱，获得：": "Đã mở rương — bạn nhận được:", "没有种子": "Không có hạt giống", "收下": "OK", "每做满 5 题送 1 个普通宝箱（2 颗普通种子）；每天做完第 20 题送 1 个高级宝箱（2 颗高级种子）；学习时长奖励：学满 20 分钟得 2 颗普通种子和 2 颗高级种子；连续学习 7 天得 1 颗稀有种子。每日任务宝箱和擂台开箱也有几率掉种子。每张种子卡都是一个单词。": "Mỗi 5 câu: một rương thường (2 hạt giống thường). Câu thứ 20 mỗi ngày: một rương cao cấp (2 hạt giống cao cấp). Thưởng thời gian học: học 20 phút được 2 hạt giống thường + 2 cao cấp. Chuỗi 7 ngày: 1 hạt giống hiếm. Rương nhiệm vụ hằng ngày và rương đấu trường cũng có thể rơi hạt giống. Mỗi cây là một thẻ từ vựng.", "快速菜 · 普通菜（普通种子或高级种子）": "Nhanh & thường (hạt giống thường hoặc cao cấp)", "慢熟菜（用高级种子种）": "Cây chín chậm (cần hạt giống cao cấp)", "会员菜（会员专享，用高级种子种）": "Cây hội viên (chỉ hội viên, dùng hạt giống cao cấp)", "会员菜只有会员能种。": "Chỉ hội viên mới trồng được cây hội viên.", "稀有菜（用稀有种子种）": "Cây hiếm (cần hạt giống hiếm)", "会员专属": "Hội viên", "种下": "Trồng", "看单词": "Từ vựng", "选一种种子 · 第 ": "Chọn hạt giống · Ô ", " 块地": "", "收获和串门拿到的菜都在这里。卖给小摊换积分，积分可以在家具店买家具。": "Rau thu hoạch và rau lấy khi đi thăm đều ở đây. Bán để lấy điểm mua nội thất ở cửa hàng.", "今天卖菜获得": "Kiếm được từ bán hàng hôm nay", "积分": "điểm", "按菜的等级卖不同积分，一整块地完整收获：快速菜 3、普通菜 5、会员菜 8、慢熟菜 10、稀有菜 12。被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "Mỗi cấp bán được số điểm khác nhau. Thu hoạch trọn một ô: nhanh 3, thường 5, hội viên 8, chậm 10, hiếm 12. Nếu bị lấy mất một phần thì tính theo phần còn lại. Bán rau không giới hạn mỗi ngày.", "菜篮还是空的，先去种点菜吧": "Trống — hãy trồng gì đó", "全部卖给小摊": "Bán hết cho quầy", "去小屋 / 家具店": "Đến nhà & cửa hàng nội thất", "6 种家园随时可以换，菜地数量都一样（12 块），换风格不影响正在种的菜。": "Đổi bất cứ lúc nào — mọi phong cách đều có 12 ô và cây của bạn vẫn giữ nguyên.", "换家园风格": "Phong cách khu vườn", "同设备": "Cùng thiết bị", "可偷": "Chín", "需帮忙": "Cần giúp", "受保护": "Được bảo vệ", "还没开垦家园": "Chưa có khu vườn", "朋友的朋友": "Bạn của bạn", "可能认识的人": "Người bạn có thể quen", "好友可以互相偷菜、帮忙浇水除虫。加好友是单向的，由你决定。": "Lấy rau và giúp đỡ chỉ áp dụng giữa bạn bè. Kết bạn là một chiều và do bạn quyết định.", "还没有好友，去「可能认识的人」里加几个吧": "Chưa có bạn — hãy thêm vài người từ Người bạn có thể quen", "可能认识的人可以串门看看，加为好友后才能互动。": "Bạn có thể ghé thăm người bạn có thể quen và tương tác khi đã kết bạn.", "换一批": "Làm mới", "暂时没有推荐，稍后再来看看": "Hiện chưa có gợi ý", "邀请好友一起种菜": "Mời bạn cùng trồng rau", "好友注册并完成第一次练习，你多开 1 块地（最多 3 块）。": "Khi họ hoàn thành bài luyện đầu tiên, bạn mở thêm 1 ô (tối đa 3).", "好友家园": "Khu vườn của bạn bè", "好友已满 50 人": "Đã đủ 50 bạn", "已加为好友 👥": "Đã kết bạn 👥", " 来你的家园串门了": " đã ghé thăm khu vườn của bạn", " 给你的家园点了赞 ❤️": " đã thích khu vườn của bạn ❤️", " 留言：": ": ", "刚刚": "vừa xong", "家园动态": "Hoạt động", "回访": "Thăm lại", "还没有动态，去好友家园逛逛吧": "Chưa có gì — hãy ghé thăm một người bạn", "我的留言板": "Sổ lưu bút của tôi", "好友留言板": "Sổ lưu bút của bạn", "选一句话留给 TA（每天最多 3 条）：": "Chọn một câu để để lại (3 lần mỗi ngày):", "还没有留言": "Chưa có lời nhắn", "学习 → 资源": "Học → tài nguyên", "每做满 5 题：1 个普通宝箱，开出 2 颗普通种子（20 题以后继续）；每天做完第 20 题：1 个高级宝箱，开出 2 颗高级种子；学习时长奖励：学满 20 分钟：普通种子 +2、高级种子 +2、水滴 +2、肥料 +1；学满 10 分钟：水滴 +2；打卡：水滴 +2；连续学习 7 天：稀有种子 +1。每日任务宝箱、擂台盲盒和擂台宝箱题也有几率掉普通、高级或稀有种子，种子等级越高几率越低。": "Mỗi 5 câu: 1 rương thường có 2 hạt giống thường (tiếp tục sau 20 câu) · Câu thứ 20 mỗi ngày: 1 rương cao cấp có 2 hạt giống cao cấp · Thưởng thời gian học: 20 phút: 2 hạt giống thường + 2 cao cấp, 2 nước, 1 phân bón · 10 phút: 2 nước · điểm danh: 2 nước · Chuỗi 7 ngày: 1 hạt giống hiếm. Rương nhiệm vụ hằng ngày, hộp mù và câu hỏi rương của đấu trường cũng có thể rơi hạt giống thường, cao cấp hoặc hiếm — hạt càng hiếm càng ít rơi.", "种子等级": "Cấp hạt giống", "普通种子只能种快速菜、普通菜；高级种子能种慢熟菜，也能种快速菜、普通菜；会员菜是会员专享，会员用高级种子种；稀有种子只能种稀有菜。每块地用 1 颗种子。": "Hạt giống thường: cây nhanh và thường. Hạt giống cao cấp: cây chín chậm, và cả cây nhanh, thường. Cây hội viên chỉ dành cho hội viên; hội viên trồng bằng hạt giống cao cấp. Hạt giống hiếm: chỉ cây hiếm. Mỗi ô dùng 1 hạt.", "开地": "Mở ô đất", "一共 12 块地：前 3 块直接能种；接下来 6 块用积分按顺序开（⭐20 / 35 / 55 / 80 / 110 / 140）；最后 3 块每成功邀请 1 位好友开 1 块。点房子可以进小屋。": "12 ô: 3 ô đầu đã mở; 6 ô tiếp theo mở lần lượt bằng điểm (⭐20 / 35 / 55 / 80 / 110 / 140); 3 ô cuối mở bằng mỗi lời mời thành công. Chạm vào nhà để vào trong.", "种菜": "Trồng trọt", "种下后要浇 1 次水才开始长；施肥让剩余时间缩短 1/4；长虫记得除，不除会少收 1 份。每种菜都是一张单词卡。": "Tưới một lần để bắt đầu lớn; bón phân giảm 1/4 thời gian còn lại; bắt sâu nếu không sẽ mất 1 phần. Mỗi cây là một thẻ từ vựng.", "卖菜": "Bán rau", "菜篮里的菜可以卖给小摊换积分，积分和学习积分是同一个账户，可以在家具店买家具。不同等级的菜卖的积分不同，越高级越贵：一整块地完整收获，快速菜 3 分、普通菜 5 分、会员菜 8 分、慢熟菜 10 分、稀有菜 12 分；被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "Bán giỏ rau lấy điểm (cùng số dư với điểm học) để mua nội thất. Cấp cao hơn bán được nhiều hơn: thu hoạch trọn ô được nhanh 3, thường 5, hội viên 8, chậm 10, hiếm 12. Không giới hạn mỗi ngày.", "串门偷菜": "Đi thăm & lấy rau", "只能去学习搭档和同组好友家；每天最多 5 次，同一好友每天 1 次；每次拿 1 份（约 10%），每块地最多被拿走 30%，主人至少留 70%。成熟超过 24 小时就收进仓库，不能再拿。": "Chỉ bạn học và bạn cùng nhóm; 5 lần mỗi ngày, 1 lần mỗi bạn; mỗi lần lấy ~10%, tối đa 30% mỗi ô. Sau 24 giờ chín, rau được cất an toàn.", "保护": "Bảo vệ", "当天完成 20 题，家园自动受学习守护；注册未满 3 天的新同学受保护；有宠物的家有看门狗，还可以花 3 滴水放稻草人（24 小时）。被吓跑也不扣积分。": "Hoàn thành 20 câu hôm nay để được bảo vệ trong ngày; học viên mới được bảo vệ 3 ngày; thú cưng canh vườn, và bù nhìn tốn 3 nước trong 24 giờ. Bị đuổi đi không bao giờ mất điểm.", "帮忙": "Giúp đỡ", "帮好友浇水或除虫：好友的菜长得更快，你得 1 滴水（每天 3 次）。": "Tưới nước hoặc bắt sâu cho cây của bạn: cây của họ lớn nhanh hơn và bạn nhận 1 nước (3 lần mỗi ngày).", "会员": "Hội viên", "会员菜（奇异果、蓝莓、樱桃、芒果、牛油果、郁金香）是会员专享，会员用高级种子种，一整块地完整收获卖 8 积分。": "Cây hội viên (kiwi, việt quất, anh đào, xoài, bơ, tulip) chỉ dành cho hội viên; hội viên trồng bằng hạt giống cao cấp. Thu hoạch trọn ô bán được 8 điểm.", "同一台设备上的账号之间不能互动；游客需要先注册。": "Các tài khoản trên cùng một thiết bị không thể tương tác; khách cần đăng ký.", "放稻草人（3 滴水 / 24 小时）": "Đặt bù nhìn (3 nước / 24 giờ)", "家园玩法": "Cách chơi", "第 ": "Ô ", " 块地 · 未解锁": " · đã khóa", "最后 3 块地靠邀请开：每成功邀请 1 位好友开 1 块。": "3 ô cuối mở bằng lời mời — mỗi lời mời thành công mở một ô.", "邀请好友": "Mời bạn", "用积分开这块地，开了就一直是你的。": "Dùng điểm để mở ô này — nó sẽ luôn là của bạn.", "我的积分：": "Điểm của tôi: ", "收获啦！": "Đã thu hoạch!", "去菜篮": "Mở giỏ rau", "除虫": "Bắt sâu", "施肥（剩余时间 -25%）": "Bón phân (-25% thời gian)", "生长中": "Đang lớn", "还要 ": "Còn ", "好友帮过忙": "bạn đã giúp", "被发现啦！": "Bị phát hiện!", "看门狗/稻草人把你吓跑了": "Người canh đã đuổi bạn đi", "这次空手而归，不扣积分。留句话再走吧～": "Lần này không lấy được rau và không mất điểm. Để lại lời nhắn nhé?", "拿到啦！": "Nhận được rồi!", "留言：拿了一点点，别生气": "Để lại: “Lấy một chút thôi, xin lỗi nhé”", "除虫成功 🐛": "Đã bắt sâu 🐛", "浇水成功 💧": "Đã tưới 💧", "，你得到 1 滴水": " — bạn nhận 1 nước", "这块地空着": "Ô này đang trống", "返回种子店": "Về cửa hàng hạt giống", "种下了 ": "Đã trồng ", "，记得浇水 💧": " — nhớ tưới nước 💧", "留言已送达 💬": "Đã gửi lời nhắn 💬", "点赞成功 ❤️": "Đã thích ❤️", "（种子袋满了，种子已放进宝箱）": "(túi hạt giống đầy — hạt giống đã cất vào rương)", "学习奖励到账：": "Thưởng học tập: ", "虫子赶跑啦 🐛": "Sâu đã bị đuổi 🐛", "施肥成功 🧪": "Đã bón phân 🧪", "稻草人开始站岗 24 小时 🎃": "Bù nhìn canh 24 giờ 🎃", "（种子袋满，已放进家园宝箱）": " (túi hạt giống đầy — đã cất vào rương khu vườn)", "你好呀，来串门啦 👋": "Chào bạn, mình ghé chơi đây 👋", "你的家园好漂亮！🌸": "Khu vườn của bạn đẹp quá! 🌸", "谢谢你的菜，明天还你 🥕": "Cảm ơn rau nhé! 🥕", "一起来学英语吧 📚": "Cùng học tiếng Anh nào 📚", "帮你浇过水啦 💧": "Mình đã tưới cây cho bạn 💧", "拿了一点点，别生气 🙈": "Lấy một chút thôi, đừng giận nhé 🙈", "今天也学得很棒 👍": "Hôm nay bạn học giỏi lắm 👍", "明天见 👋": "Hẹn gặp lại ngày mai 👋", "积分不够，多学一会儿再来解锁吧": "Chưa đủ điểm — hãy học thêm rồi quay lại", "菜地要按顺序解锁，先解锁前一块哦": "Mở ô theo thứ tự — hãy mở ô trước đó", "这块地要邀请好友才能开": "Ô này mở bằng lời mời bạn bè", "这块地已经开好了": "Ô này đã được mở", "该账号积分受限，暂时不能解锁": "Điểm bị hạn chế trên tài khoản này", "扣积分没成功，请稍后再试": "Không thể dùng điểm, vui lòng thử lại", "这是会员专属种子，开通 AI 会员后就能种 🌷": "Hạt giống chỉ dành cho hội viên — có khi đăng ký hội viên AI 🌷", "普通种子不够啦：每做满 5 题开普通宝箱、学满 20 分钟都能得普通种子": "Hết hạt giống thường — mở rương mỗi 5 câu hoặc học 20 phút", "高级种子不够：做完每天第 20 题开高级宝箱、学满 20 分钟可得高级种子": "Hết hạt giống cao cấp — hoàn thành câu thứ 20 hoặc học 20 phút", "种子袋满了，先去种几块地再开宝箱吧": "Túi hạt giống đầy — hãy trồng vài ô rồi mở rương", "这个宝箱不存在": "Không tìm thấy rương", "这个宝箱已经开过了": "Rương này đã mở", "稀有种子不够：连续学习 7 天可领 1 颗": "Không có hạt giống hiếm — chuỗi học 7 ngày tặng một hạt", "水滴不够：学满 10 / 20 分钟、打卡、帮好友都能得水滴": "Hết nước — học, điểm danh hoặc giúp bạn để nhận thêm", "肥料不够：学满 20 分钟可领": "Không có phân bón — học 20 phút để nhận", "这块地还没解锁": "Ô này vẫn bị khóa", "邀请 1 位好友注册并完成第一次练习（新设备），就能开这块地": "Mời một người bạn đăng ký và hoàn thành bài luyện đầu tiên (trên thiết bị riêng) để mở ô này", "对方今天已完成 20 题，家园受学习守护 🛡": "Họ đã hoàn thành 20 câu hôm nay — được bảo vệ 🛡", "新同学注册未满 3 天，家园受保护": "Học viên mới được bảo vệ 3 ngày", "今天的次数用完啦，明天再来": "Đã hết lượt hôm nay — mai quay lại nhé", "今天已经拿过 TA 的菜了，明天再来": "Hôm nay bạn đã lấy rau của người bạn này rồi", "这块地已经被拿走 30%，剩下的要留给主人": "Ô này đã bị lấy 30% — phần còn lại dành cho chủ", "成熟超过 24 小时，已经收进仓库了": "Chín hơn 24 giờ — đã cất an toàn", "还没成熟哦": "Chưa chín", "同一台设备上的账号之间不能互动": "Các tài khoản trên cùng thiết bị không thể tương tác", "加为好友后才能互动": "Kết bạn để tương tác", "无法互动": "Không thể tương tác", "今天已经点过赞啦": "Hôm nay đã thích rồi", "今日卖菜积分已满，菜先留在菜篮，明天再卖": "Điểm bán rau hôm nay đã đạt tối đa — mai bán tiếp", "菜篮是空的": "Giỏ rau của bạn trống", "今天的学习奖励已经领过了，去学一会儿再来": "Chưa có gì để nhận — học thêm một chút nhé", "这块地现在不需要帮忙": "Ô này hiện không cần giúp", "这块地已经施过肥": "Đã bón phân rồi", "稻草人已经在站岗": "Bù nhìn đã đang canh", "登录后才能使用家园": "Đăng nhập để dùng khu vườn", "家园马上开放，敬请期待": "Khu vườn sắp mở", "快熟": "Nhanh", "慢熟": "Chậm"}, "ja": {"出了点小问题，请稍后再试": "問題が発生しました。もう一度お試しください", "已成熟": "収穫OK", "邀请": "招待", "进入小屋": "小屋に入る", "我的宠物": "マイペット", "TA 还没开垦家园": "まだホームを始めていません", "回家园": "ホームに戻る", "学习守护中": "学習で保護中", "新同学保护期": "新しい仲間", "看门狗在家": "番犬ペットが在宅", "稻草人站岗": "かかしが見張り中", "加好友": "友だち追加", "已是好友": "友だち", "回我的家园": "自分のホーム", "参观中 · ": "訪問中 · ", " 的家园": " のホーム", "今日可偷次数": "今日の残り収穫回数", "今日可帮忙次数": "今日の残りお手伝い回数", "我的家园": "自分のホーム", "普通种子": "普通の種", "高级种子": "上級の種", "稀有种子": "レアな種", "水滴": "水", "肥料": "肥料", "我的积分": "自分のポイント", "今天卖菜获得的积分": "今日の販売ポイント", "领取学习时长奖励": "学習時間報酬を受け取る", "高级宝箱": "上級宝箱", "普通宝箱": "普通の宝箱", "今天完成 20 题，家园受守护": "20問完了 — 今日は保護中", "点赞": "いいね", "留言": "メッセージ", "好友": "友だち", "回家": "ホーム", "宠物": "ペット", "换风格": "スタイル", "种子店": "種", "菜篮": "かご", "动态": "アクティビティ", "留言板": "伝言板", "玩法": "遊び方", "登录后开垦你的家园": "ログインしてホームを始めよう", "学习得种子和水滴，种菜认单词，去好友家园串门、帮忙、偷菜。": "学習で種と水を集め、単語の野菜を育て、友だちに遊びに行こう。", "登录 / 注册": "ログイン / 登録", "先看看 6 种家园风格": "6つのホームスタイルを見る", "家园农场马上开放": "ファームはまもなくオープン", "现在可以先挑选喜欢的家园风格，宠物和小屋照常使用。": "今すぐスタイルを選べます — ペットと小屋はいつも通り使えます。", "挑选家园风格": "ホームスタイルを選ぶ", "去小屋": "小屋へ", "浇水成功，开始生长 💧": "水やり完了 — 成長開始 💧", "打开宝箱，获得：": "宝箱を開けました — 獲得：", "没有种子": "種がありません", "收下": "OK", "每做满 5 题送 1 个普通宝箱（2 颗普通种子）；每天做完第 20 题送 1 个高级宝箱（2 颗高级种子）；学习时长奖励：学满 20 分钟得 2 颗普通种子和 2 颗高级种子；连续学习 7 天得 1 颗稀有种子。每日任务宝箱和擂台开箱也有几率掉种子。每张种子卡都是一个单词。": "5問ごとに普通の宝箱（普通の種2個）。毎日20問目で上級の宝箱（上級の種2個）。学習時間報酬：20分学習で普通の種2個＋上級の種2個。7日連続でレアな種1個。デイリーミッションの宝箱やアリーナの宝箱からも種が出ることがあります。どの作物も単語カードです。", "快速菜 · 普通菜（普通种子或高级种子）": "早熟・普通（普通または上級の種）", "慢熟菜（用高级种子种）": "ゆっくり育つ作物（上級の種が必要）", "会员菜（会员专享，用高级种子种）": "会員作物（会員限定、上級の種を使用）", "会员菜只有会员能种。": "会員作物は会員だけが植えられます。", "稀有菜（用稀有种子种）": "レア作物（レアな種が必要）", "会员专属": "会員", "种下": "植える", "看单词": "単語", "选一种种子 · 第 ": "種を選ぶ · ", " 块地": "番目の畑", "收获和串门拿到的菜都在这里。卖给小摊换积分，积分可以在家具店买家具。": "収穫した野菜や訪問で手に入れた野菜はここに入ります。売ってポイントにし、家具店で家具を買えます。", "今天卖菜获得": "今日の販売収入", "积分": "ポイント", "按菜的等级卖不同积分，一整块地完整收获：快速菜 3、普通菜 5、会员菜 8、慢熟菜 10、稀有菜 12。被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "等級ごとに売れるポイントが違います。1区画まるごと収穫：早熟3、普通5、会員8、ゆっくり10、レア12。一部を取られた場合は残りで計算します。販売に1日の上限はありません。", "菜篮还是空的，先去种点菜吧": "空っぽ — 何か植えよう", "全部卖给小摊": "屋台に全部売る", "去小屋 / 家具店": "小屋と家具店へ", "6 种家园随时可以换，菜地数量都一样（12 块），换风格不影响正在种的菜。": "いつでも変更できます — どのスタイルも12区画で、作物はそのまま残ります。", "换家园风格": "ホームスタイル", "同设备": "同じ端末", "可偷": "収穫OK", "需帮忙": "お手伝い必要", "受保护": "保護中", "还没开垦家园": "まだホームなし", "朋友的朋友": "友だちの友だち", "可能认识的人": "知り合いかも", "好友可以互相偷菜、帮忙浇水除虫。加好友是单向的，由你决定。": "野菜を取ったり手伝ったりできるのは友だち同士だけです。友だち追加は一方通行で、あなたが決めます。", "还没有好友，去「可能认识的人」里加几个吧": "まだ友だちがいません — 「知り合いかも」から追加しよう", "可能认识的人可以串门看看，加为好友后才能互动。": "知り合いかも の人を訪問でき、友だちになると交流できます。", "换一批": "更新", "暂时没有推荐，稍后再来看看": "今はおすすめがありません", "邀请好友一起种菜": "友だちを誘って野菜を育てよう", "好友注册并完成第一次练习，你多开 1 块地（最多 3 块）。": "友だちが最初の練習を終えると、畑が1区画増えます（最大3）。", "好友家园": "友だちのホーム", "好友已满 50 人": "友だちは上限の50人です", "已加为好友 👥": "友だちに追加しました 👥", " 来你的家园串门了": " があなたのホームに遊びに来ました", " 给你的家园点了赞 ❤️": " があなたのホームにいいねしました ❤️", " 留言：": "：", "刚刚": "たった今", "家园动态": "アクティビティ", "回访": "訪問を返す", "还没有动态，去好友家园逛逛吧": "まだ何もありません — 友だちに遊びに行こう", "我的留言板": "自分の伝言板", "好友留言板": "友だちの伝言板", "选一句话留给 TA（每天最多 3 条）：": "残す一言を選ぶ（1日3件まで）：", "还没有留言": "まだメッセージはありません", "学习 → 资源": "学習 → 資源", "每做满 5 题：1 个普通宝箱，开出 2 颗普通种子（20 题以后继续）；每天做完第 20 题：1 个高级宝箱，开出 2 颗高级种子；学习时长奖励：学满 20 分钟：普通种子 +2、高级种子 +2、水滴 +2、肥料 +1；学满 10 分钟：水滴 +2；打卡：水滴 +2；连续学习 7 天：稀有种子 +1。每日任务宝箱、擂台盲盒和擂台宝箱题也有几率掉普通、高级或稀有种子，种子等级越高几率越低。": "5問ごと：普通の宝箱1個、普通の種2個（20問以降も続く）· 毎日20問目：上級の宝箱1個、上級の種2個 · 学習時間報酬：20分：普通の種+2、上級の種+2、水+2、肥料+1 · 10分：水+2 · チェックイン：水+2 · 7日連続：レアな種+1。デイリーミッションの宝箱、アリーナのブラインドボックス、アリーナの宝箱問題からも普通・上級・レアの種が出ることがあります — レアなほど出にくくなります。", "种子等级": "種の等級", "普通种子只能种快速菜、普通菜；高级种子能种慢熟菜，也能种快速菜、普通菜；会员菜是会员专享，会员用高级种子种；稀有种子只能种稀有菜。每块地用 1 颗种子。": "普通の種：早熟・普通の作物。上級の種：ゆっくり育つ作物と、早熟・普通の作物。会員作物は会員限定で、会員は上級の種で植えます。レアな種：レア作物のみ。1区画につき種1個。", "开地": "畑を開く", "一共 12 块地：前 3 块直接能种；接下来 6 块用积分按顺序开（⭐20 / 35 / 55 / 80 / 110 / 140）；最后 3 块每成功邀请 1 位好友开 1 块。点房子可以进小屋。": "全12区画：最初の3区画は開いています。次の6区画はポイントで順番に開きます（⭐20 / 35 / 55 / 80 / 110 / 140）。最後の3区画は招待成功1回につき1区画開きます。家をタップすると中に入れます。", "种菜": "栽培", "种下后要浇 1 次水才开始长；施肥让剩余时间缩短 1/4；长虫记得除，不除会少收 1 份。每种菜都是一张单词卡。": "植えたら水を1回やると育ち始めます。肥料で残り時間が1/4短くなります。虫は取り除かないと1つ減ります。どの作物も単語カードです。", "卖菜": "販売", "菜篮里的菜可以卖给小摊换积分，积分和学习积分是同一个账户，可以在家具店买家具。不同等级的菜卖的积分不同，越高级越贵：一整块地完整收获，快速菜 3 分、普通菜 5 分、会员菜 8 分、慢熟菜 10 分、稀有菜 12 分；被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "かごの野菜を売ってポイントに（学習ポイントと同じ残高）、家具を買えます。上位ほど高く売れます：まるごと収穫で早熟3、普通5、会員8、ゆっくり10、レア12。1日の上限なし。", "串门偷菜": "訪問して野菜をもらう", "只能去学习搭档和同组好友家；每天最多 5 次，同一好友每天 1 次；每次拿 1 份（约 10%），每块地最多被拿走 30%，主人至少留 70%。成熟超过 24 小时就收进仓库，不能再拿。": "学習パートナーと同グループの友だちだけ。1日5回、同じ友だちは1日1回。1回約10%、1区画最大30%。熟してから24時間たつと安全に保管されます。", "保护": "保護", "当天完成 20 题，家园自动受学习守护；注册未满 3 天的新同学受保护；有宠物的家有看门狗，还可以花 3 滴水放稻草人（24 小时）。被吓跑也不扣积分。": "今日の20問を終えるとその日は保護されます。新しい仲間は3日間保護されます。ペットが庭を守り、かかしは水3で24時間置けます。追い払われてもポイントは減りません。", "帮忙": "お手伝い", "帮好友浇水或除虫：好友的菜长得更快，你得 1 滴水（每天 3 次）。": "友だちの作物に水やりや虫取りをすると、相手の作物が早く育ち、あなたは水1を得ます（1日3回）。", "会员": "会員", "会员菜（奇异果、蓝莓、樱桃、芒果、牛油果、郁金香）是会员专享，会员用高级种子种，一整块地完整收获卖 8 积分。": "会員作物（キウイ、ブルーベリー、さくらんぼ、マンゴー、アボカド、チューリップ）は会員限定で、会員は上級の種で植えます。まるごと収穫で8ポイント。", "同一台设备上的账号之间不能互动；游客需要先注册。": "同じ端末のアカウント同士は交流できません。ゲストは登録が必要です。", "放稻草人（3 滴水 / 24 小时）": "かかしを置く（水3 / 24時間）", "家园玩法": "遊び方", "第 ": "", " 块地 · 未解锁": "番目の畑 · 未解放", "最后 3 块地靠邀请开：每成功邀请 1 位好友开 1 块。": "最後の3区画は招待で開きます — 招待成功1回につき1区画。", "邀请好友": "友だちを招待", "用积分开这块地，开了就一直是你的。": "ポイントを使ってこの畑を開きます — ずっとあなたのものです。", "我的积分：": "自分のポイント：", "收获啦！": "収穫しました！", "去菜篮": "かごを開く", "除虫": "虫を取る", "施肥（剩余时间 -25%）": "肥料をやる（残り時間 -25%）", "生长中": "成長中", "还要 ": "あと ", "好友帮过忙": "友だちが手伝った", "被发现啦！": "見つかった！", "看门狗/稻草人把你吓跑了": "番犬に追い払われました", "这次空手而归，不扣积分。留句话再走吧～": "今回は何も取れず、ポイントも減りません。一言残していく？", "拿到啦！": "ゲット！", "留言：拿了一点点，别生气": "残す：「ちょっとだけもらったよ、ごめんね」", "除虫成功 🐛": "虫を取りました 🐛", "浇水成功 💧": "水やりしました 💧", "，你得到 1 滴水": " — 水を1つ獲得", "这块地空着": "この畑は空いています", "返回种子店": "種屋に戻る", "种下了 ": "植えました ", "，记得浇水 💧": " — 水やりを忘れずに 💧", "留言已送达 💬": "メッセージを送りました 💬", "点赞成功 ❤️": "いいねしました ❤️", "（种子袋满了，种子已放进宝箱）": "（種袋がいっぱい — 種は宝箱に保存）", "学习奖励到账：": "学習報酬：", "虫子赶跑啦 🐛": "虫を追い払いました 🐛", "施肥成功 🧪": "肥料をやりました 🧪", "稻草人开始站岗 24 小时 🎃": "かかしが24時間見張ります 🎃", "（种子袋满，已放进家园宝箱）": " （種袋がいっぱい — ホームの宝箱に保存）", "你好呀，来串门啦 👋": "こんにちは、遊びに来たよ 👋", "你的家园好漂亮！🌸": "あなたのホーム、すてき！🌸", "谢谢你的菜，明天还你 🥕": "野菜をありがとう！🥕", "一起来学英语吧 📚": "一緒に英語を勉強しよう 📚", "帮你浇过水啦 💧": "水やりしておいたよ 💧", "拿了一点点，别生气 🙈": "ちょっとだけもらったよ、怒らないで 🙈", "今天也学得很棒 👍": "今日も勉強がんばったね 👍", "明天见 👋": "また明日 👋", "积分不够，多学一会儿再来解锁吧": "ポイントが足りません — もっと学習してから来てね", "菜地要按顺序解锁，先解锁前一块哦": "畑は順番に開きます — 先に前の畑を開いてね", "这块地要邀请好友才能开": "この畑は友だち招待で開きます", "这块地已经开好了": "この畑はもう開いています", "该账号积分受限，暂时不能解锁": "このアカウントはポイントが制限されています", "扣积分没成功，请稍后再试": "ポイントを使えませんでした。もう一度お試しください", "这是会员专属种子，开通 AI 会员后就能种 🌷": "会員限定の種 — AI会員で使えます 🌷", "普通种子不够啦：每做满 5 题开普通宝箱、学满 20 分钟都能得普通种子": "普通の種がありません — 5問ごとに宝箱を開けるか、20分学習しよう", "高级种子不够：做完每天第 20 题开高级宝箱、学满 20 分钟可得高级种子": "上級の種がありません — 20問目を終えるか、20分学習しよう", "种子袋满了，先去种几块地再开宝箱吧": "種袋がいっぱい — いくつか植えてから宝箱を開けよう", "这个宝箱不存在": "宝箱が見つかりません", "这个宝箱已经开过了": "この宝箱はすでに開いています", "稀有种子不够：连续学习 7 天可领 1 颗": "レアな種がありません — 7日連続学習で1個もらえます", "水滴不够：学满 10 / 20 分钟、打卡、帮好友都能得水滴": "水がありません — 学習、チェックイン、友だちのお手伝いで増やそう", "肥料不够：学满 20 分钟可领": "肥料がありません — 20分学習で1個もらえます", "这块地还没解锁": "この畑はまだ開いていません", "邀请 1 位好友注册并完成第一次练习（新设备），就能开这块地": "友だちが登録して最初の練習を終える（自分の端末で）と、この畑を開けます", "对方今天已完成 20 题，家园受学习守护 🛡": "相手は今日の20問を終えました — 保護中 🛡", "新同学注册未满 3 天，家园受保护": "新しい仲間は3日間保護されます", "今天的次数用完啦，明天再来": "今日の回数は終わり — また明日", "今天已经拿过 TA 的菜了，明天再来": "今日はこの友だちからもう取りました", "这块地已经被拿走 30%，剩下的要留给主人": "この畑はすでに30%取られました — 残りは持ち主のものです", "成熟超过 24 小时，已经收进仓库了": "熟して24時間以上 — 安全に保管済み", "还没成熟哦": "まだ熟していません", "同一台设备上的账号之间不能互动": "同じ端末のアカウント同士は交流できません", "加为好友后才能互动": "友だちに追加すると交流できます", "无法互动": "交流できません", "今天已经点过赞啦": "今日はもういいねしました", "今日卖菜积分已满，菜先留在菜篮，明天再卖": "今日の販売ポイントは上限です — 残りは明日売ろう", "菜篮是空的": "かごは空です", "今天的学习奖励已经领过了，去学一会儿再来": "受け取れるものはまだありません — もう少し学習しよう", "这块地现在不需要帮忙": "この畑は今お手伝い不要です", "这块地已经施过肥": "すでに肥料をやりました", "稻草人已经在站岗": "かかしはすでに見張り中です", "登录后才能使用家园": "ログインしてホームを使おう", "家园马上开放，敬请期待": "ホームはまもなくオープン", "快熟": "早熟", "慢熟": "ゆっくり"}, "ko": {"出了点小问题，请稍后再试": "문제가 발생했어요. 다시 시도해 주세요", "已成熟": "수확 가능", "邀请": "초대", "进入小屋": "집에 들어가기", "我的宠物": "내 펫", "TA 还没开垦家园": "아직 홈을 시작하지 않았어요", "回家园": "홈으로 돌아가기", "学习守护中": "학습 보호 중", "新同学保护期": "새 학습자", "看门狗在家": "경비 펫이 집에 있음", "稻草人站岗": "허수아비 근무 중", "加好友": "친구 추가", "已是好友": "친구", "回我的家园": "내 홈", "参观中 · ": "방문 중 · ", " 的家园": "의 홈", "今日可偷次数": "오늘 남은 가져오기 횟수", "今日可帮忙次数": "오늘 남은 도움 횟수", "我的家园": "내 홈", "普通种子": "일반 씨앗", "高级种子": "고급 씨앗", "稀有种子": "희귀 씨앗", "水滴": "물", "肥料": "비료", "我的积分": "내 포인트", "今天卖菜获得的积分": "오늘 판매 포인트", "领取学习时长奖励": "학습 시간 보상 받기", "高级宝箱": "고급 상자", "普通宝箱": "일반 상자", "今天完成 20 题，家园受守护": "20문제 완료 — 오늘은 보호 중", "点赞": "좋아요", "留言": "메시지", "好友": "친구", "回家": "홈", "宠物": "펫", "换风格": "스타일", "种子店": "씨앗", "菜篮": "바구니", "动态": "활동", "留言板": "방명록", "玩法": "이용 방법", "登录后开垦你的家园": "로그인하고 홈을 시작하세요", "学习得种子和水滴，种菜认单词，去好友家园串门、帮忙、偷菜。": "학습으로 씨앗과 물을 얻고, 단어 작물을 키우고, 친구를 방문하세요.", "登录 / 注册": "로그인 / 가입", "先看看 6 种家园风格": "6가지 홈 스타일 보기", "家园农场马上开放": "농장이 곧 열려요", "现在可以先挑选喜欢的家园风格，宠物和小屋照常使用。": "지금 스타일을 골라 보세요 — 펫과 집은 평소처럼 사용할 수 있어요.", "挑选家园风格": "홈 스타일 고르기", "去小屋": "집으로 가기", "浇水成功，开始生长 💧": "물 주기 완료 — 자라기 시작 💧", "打开宝箱，获得：": "상자를 열었어요 — 획득:", "没有种子": "씨앗 없음", "收下": "확인", "每做满 5 题送 1 个普通宝箱（2 颗普通种子）；每天做完第 20 题送 1 个高级宝箱（2 颗高级种子）；学习时长奖励：学满 20 分钟得 2 颗普通种子和 2 颗高级种子；连续学习 7 天得 1 颗稀有种子。每日任务宝箱和擂台开箱也有几率掉种子。每张种子卡都是一个单词。": "5문제마다 일반 상자(일반 씨앗 2개). 매일 20번째 문제: 고급 상자(고급 씨앗 2개). 학습 시간 보상: 20분 학습 시 일반 씨앗 2개 + 고급 씨앗 2개. 7일 연속: 희귀 씨앗 1개. 일일 퀘스트 상자와 아레나 상자에서도 씨앗이 나올 수 있어요. 모든 작물은 단어 카드예요.", "快速菜 · 普通菜（普通种子或高级种子）": "빠른 작물 & 일반 작물(일반 또는 고급 씨앗)", "慢熟菜（用高级种子种）": "느린 작물(고급 씨앗 필요)", "会员菜（会员专享，用高级种子种）": "회원 작물(회원 전용, 고급 씨앗 사용)", "会员菜只有会员能种。": "회원 작물은 회원만 심을 수 있어요.", "稀有菜（用稀有种子种）": "희귀 작물(희귀 씨앗 필요)", "会员专属": "회원", "种下": "심기", "看单词": "단어", "选一种种子 · 第 ": "씨앗 고르기 · ", " 块地": "번 밭", "收获和串门拿到的菜都在这里。卖给小摊换积分，积分可以在家具店买家具。": "수확한 작물과 방문해서 가져온 작물이 여기 있어요. 팔아서 포인트로 가구점에서 가구를 살 수 있어요.", "今天卖菜获得": "오늘 판매 수익", "积分": "포인트", "按菜的等级卖不同积分，一整块地完整收获：快速菜 3、普通菜 5、会员菜 8、慢熟菜 10、稀有菜 12。被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "등급마다 판매 포인트가 달라요. 한 밭을 온전히 수확하면: 빠름 3, 일반 5, 회원 8, 느림 10, 희귀 12. 일부를 가져갔다면 남은 양으로 계산해요. 판매에는 하루 한도가 없어요.", "菜篮还是空的，先去种点菜吧": "비었어요 — 뭔가 심어 보세요", "全部卖给小摊": "가판대에 모두 팔기", "去小屋 / 家具店": "집과 가구점으로 가기", "6 种家园随时可以换，菜地数量都一样（12 块），换风格不影响正在种的菜。": "언제든 바꿀 수 있어요 — 모든 스타일은 같은 12개 밭이고 작물은 그대로예요.", "换家园风格": "홈 스타일", "同设备": "같은 기기", "可偷": "수확 가능", "需帮忙": "도움 필요", "受保护": "보호 중", "还没开垦家园": "아직 홈 없음", "朋友的朋友": "친구의 친구", "可能认识的人": "알 수도 있는 사람", "好友可以互相偷菜、帮忙浇水除虫。加好友是单向的，由你决定。": "작물 가져가기와 도움은 친구 사이에서만 돼요. 친구 추가는 일방적이고 내가 결정해요.", "还没有好友，去「可能认识的人」里加几个吧": "아직 친구가 없어요 — 알 수도 있는 사람에서 추가해 보세요", "可能认识的人可以串门看看，加为好友后才能互动。": "알 수도 있는 사람을 방문할 수 있고, 친구가 되면 교류할 수 있어요.", "换一批": "새로고침", "暂时没有推荐，稍后再来看看": "지금은 추천이 없어요", "邀请好友一起种菜": "친구를 초대해 함께 작물 키우기", "好友注册并完成第一次练习，你多开 1 块地（最多 3 块）。": "친구가 첫 연습을 마치면 밭 1개를 더 열어요(최대 3).", "好友家园": "친구의 홈", "好友已满 50 人": "친구 한도(50명)에 도달했어요", "已加为好友 👥": "친구로 추가했어요 👥", " 来你的家园串门了": " 님이 내 홈에 놀러 왔어요", " 给你的家园点了赞 ❤️": " 님이 내 홈에 좋아요를 눌렀어요 ❤️", " 留言：": ": ", "刚刚": "방금", "家园动态": "활동", "回访": "답방하기", "还没有动态，去好友家园逛逛吧": "아직 없어요 — 친구를 방문해 보세요", "我的留言板": "내 방명록", "好友留言板": "친구의 방명록", "选一句话留给 TA（每天最多 3 条）：": "남길 문구를 고르세요(하루 3개):", "还没有留言": "아직 메시지가 없어요", "学习 → 资源": "학습 → 자원", "每做满 5 题：1 个普通宝箱，开出 2 颗普通种子（20 题以后继续）；每天做完第 20 题：1 个高级宝箱，开出 2 颗高级种子；学习时长奖励：学满 20 分钟：普通种子 +2、高级种子 +2、水滴 +2、肥料 +1；学满 10 分钟：水滴 +2；打卡：水滴 +2；连续学习 7 天：稀有种子 +1。每日任务宝箱、擂台盲盒和擂台宝箱题也有几率掉普通、高级或稀有种子，种子等级越高几率越低。": "5문제마다: 일반 상자 1개, 일반 씨앗 2개(20문제 이후에도 계속) · 매일 20번째 문제: 고급 상자 1개, 고급 씨앗 2개 · 학습 시간 보상: 20분: 일반 씨앗 +2, 고급 씨앗 +2, 물 +2, 비료 +1 · 10분: 물 +2 · 출석: 물 +2 · 7일 연속: 희귀 씨앗 +1. 일일 퀘스트 상자, 아레나 블라인드 박스, 아레나 상자 문제에서도 일반·고급·희귀 씨앗이 나올 수 있어요 — 희귀할수록 확률이 낮아요.", "种子等级": "씨앗 등급", "普通种子只能种快速菜、普通菜；高级种子能种慢熟菜，也能种快速菜、普通菜；会员菜是会员专享，会员用高级种子种；稀有种子只能种稀有菜。每块地用 1 颗种子。": "일반 씨앗: 빠른 작물과 일반 작물. 고급 씨앗: 느린 작물, 그리고 빠른 작물과 일반 작물. 회원 작물은 회원 전용이며 회원은 고급 씨앗으로 심어요. 희귀 씨앗: 희귀 작물만. 밭마다 씨앗 1개.", "开地": "밭 열기", "一共 12 块地：前 3 块直接能种；接下来 6 块用积分按顺序开（⭐20 / 35 / 55 / 80 / 110 / 140）；最后 3 块每成功邀请 1 位好友开 1 块。点房子可以进小屋。": "총 12개 밭: 처음 3개는 열려 있고, 다음 6개는 포인트로 순서대로 열어요(⭐20 / 35 / 55 / 80 / 110 / 140). 마지막 3개는 초대 성공 1회마다 1개씩 열려요. 집을 누르면 안으로 들어가요.", "种菜": "재배", "种下后要浇 1 次水才开始长；施肥让剩余时间缩短 1/4；长虫记得除，不除会少收 1 份。每种菜都是一张单词卡。": "심은 뒤 물을 한 번 줘야 자라기 시작해요. 비료는 남은 시간을 1/4 줄여요. 벌레는 잡지 않으면 1개가 줄어요. 모든 작물은 단어 카드예요.", "卖菜": "판매", "菜篮里的菜可以卖给小摊换积分，积分和学习积分是同一个账户，可以在家具店买家具。不同等级的菜卖的积分不同，越高级越贵：一整块地完整收获，快速菜 3 分、普通菜 5 分、会员菜 8 分、慢熟菜 10 分、稀有菜 12 分；被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "바구니의 작물을 팔아 포인트로 바꾸세요(학습 포인트와 같은 잔액). 가구를 살 수 있어요. 높은 등급일수록 더 비싸요: 온전히 수확하면 빠름 3, 일반 5, 회원 8, 느림 10, 희귀 12. 하루 한도 없음.", "串门偷菜": "방문 & 작물 가져가기", "只能去学习搭档和同组好友家；每天最多 5 次，同一好友每天 1 次；每次拿 1 份（约 10%），每块地最多被拿走 30%，主人至少留 70%。成熟超过 24 小时就收进仓库，不能再拿。": "학습 파트너와 같은 그룹 친구만 가능해요. 하루 5번, 친구 한 명당 1번. 한 번에 약 10%, 밭마다 최대 30%. 익은 뒤 24시간이 지나면 안전하게 보관돼요.", "保护": "보호", "当天完成 20 题，家园自动受学习守护；注册未满 3 天的新同学受保护；有宠物的家有看门狗，还可以花 3 滴水放稻草人（24 小时）。被吓跑也不扣积分。": "오늘 20문제를 마치면 그날 보호돼요. 새 학습자는 3일 동안 보호돼요. 펫이 마당을 지키고, 허수아비는 물 3개로 24시간 둘 수 있어요. 쫓겨나도 포인트는 줄지 않아요.", "帮忙": "도움", "帮好友浇水或除虫：好友的菜长得更快，你得 1 滴水（每天 3 次）。": "친구의 작물에 물을 주거나 벌레를 잡으면 친구 작물이 더 빨리 자라고 나는 물 1개를 받아요(하루 3번).", "会员": "회원", "会员菜（奇异果、蓝莓、樱桃、芒果、牛油果、郁金香）是会员专享，会员用高级种子种，一整块地完整收获卖 8 积分。": "회원 작물(키위, 블루베리, 체리, 망고, 아보카도, 튤립)은 회원 전용이며 회원은 고급 씨앗으로 심어요. 온전히 수확하면 8포인트.", "同一台设备上的账号之间不能互动；游客需要先注册。": "같은 기기의 계정끼리는 교류할 수 없어요. 게스트는 먼저 가입해야 해요.", "放稻草人（3 滴水 / 24 小时）": "허수아비 세우기(물 3 / 24시간)", "家园玩法": "이용 방법", "第 ": "", " 块地 · 未解锁": "번 밭 · 잠김", "最后 3 块地靠邀请开：每成功邀请 1 位好友开 1 块。": "마지막 3개 밭은 초대로 열려요 — 초대 성공 1회마다 1개.", "邀请好友": "친구 초대", "用积分开这块地，开了就一直是你的。": "포인트를 써서 이 밭을 여세요 — 계속 내 것이에요.", "我的积分：": "내 포인트: ", "收获啦！": "수확했어요!", "去菜篮": "바구니 열기", "除虫": "벌레 잡기", "施肥（剩余时间 -25%）": "비료 주기(남은 시간 -25%)", "生长中": "자라는 중", "还要 ": "남은 시간 ", "好友帮过忙": "친구가 도와줬어요", "被发现啦！": "들켰어요!", "看门狗/稻草人把你吓跑了": "경비에게 쫓겨났어요", "这次空手而归，不扣积分。留句话再走吧～": "이번엔 작물을 못 가져왔고 포인트도 줄지 않았어요. 메시지를 남길까요?", "拿到啦！": "받았어요!", "留言：拿了一点点，别生气": "남기기: “조금만 가져갈게, 미안”", "除虫成功 🐛": "벌레를 잡았어요 🐛", "浇水成功 💧": "물을 줬어요 💧", "，你得到 1 滴水": " — 물 1개를 받았어요", "这块地空着": "이 밭은 비어 있어요", "返回种子店": "씨앗 상점으로 돌아가기", "种下了 ": "심었어요 ", "，记得浇水 💧": " — 물을 주세요 💧", "留言已送达 💬": "메시지를 보냈어요 💬", "点赞成功 ❤️": "좋아요를 눌렀어요 ❤️", "（种子袋满了，种子已放进宝箱）": "(씨앗 주머니가 가득 참 — 씨앗은 상자에 보관)", "学习奖励到账：": "학습 보상: ", "虫子赶跑啦 🐛": "벌레를 쫓았어요 🐛", "施肥成功 🧪": "비료를 줬어요 🧪", "稻草人开始站岗 24 小时 🎃": "허수아비가 24시간 지켜요 🎃", "（种子袋满，已放进家园宝箱）": " (씨앗 주머니가 가득 참 — 홈 상자에 보관)", "你好呀，来串门啦 👋": "안녕, 놀러 왔어 👋", "你的家园好漂亮！🌸": "홈이 정말 예쁘다! 🌸", "谢谢你的菜，明天还你 🥕": "작물 고마워! 🥕", "一起来学英语吧 📚": "같이 영어 공부하자 📚", "帮你浇过水啦 💧": "물 줘 놨어 💧", "拿了一点点，别生气 🙈": "조금만 가져갔어, 화내지 마 🙈", "今天也学得很棒 👍": "오늘도 공부 잘했어 👍", "明天见 👋": "내일 봐 👋", "积分不够，多学一会儿再来解锁吧": "포인트가 부족해요 — 더 학습하고 다시 오세요", "菜地要按顺序解锁，先解锁前一块哦": "밭은 순서대로 열려요 — 앞 밭을 먼저 여세요", "这块地要邀请好友才能开": "이 밭은 친구 초대로 열려요", "这块地已经开好了": "이 밭은 이미 열렸어요", "该账号积分受限，暂时不能解锁": "이 계정은 포인트가 제한되어 있어요", "扣积分没成功，请稍后再试": "포인트를 쓰지 못했어요. 다시 시도해 주세요", "这是会员专属种子，开通 AI 会员后就能种 🌷": "회원 전용 씨앗 — AI 멤버십으로 이용 가능 🌷", "普通种子不够啦：每做满 5 题开普通宝箱、学满 20 分钟都能得普通种子": "일반 씨앗이 없어요 — 5문제마다 상자를 열거나 20분 학습하세요", "高级种子不够：做完每天第 20 题开高级宝箱、学满 20 分钟可得高级种子": "고급 씨앗이 없어요 — 20번째 문제를 마치거나 20분 학습하세요", "种子袋满了，先去种几块地再开宝箱吧": "씨앗 주머니가 가득 찼어요 — 몇 개 심은 뒤 상자를 여세요", "这个宝箱不存在": "상자를 찾을 수 없어요", "这个宝箱已经开过了": "이 상자는 이미 열렸어요", "稀有种子不够：连续学习 7 天可领 1 颗": "희귀 씨앗이 없어요 — 7일 연속 학습하면 1개를 받아요", "水滴不够：学满 10 / 20 分钟、打卡、帮好友都能得水滴": "물이 없어요 — 학습, 출석, 친구 도움으로 더 모으세요", "肥料不够：学满 20 分钟可领": "비료가 없어요 — 20분 학습하면 받아요", "这块地还没解锁": "이 밭은 아직 잠겨 있어요", "邀请 1 位好友注册并完成第一次练习（新设备），就能开这块地": "친구가 가입하고 첫 연습을 마치면(자기 기기에서) 이 밭을 열 수 있어요", "对方今天已完成 20 题，家园受学习守护 🛡": "상대가 오늘 20문제를 마쳤어요 — 보호 중 🛡", "新同学注册未满 3 天，家园受保护": "새 학습자는 3일 동안 보호돼요", "今天的次数用完啦，明天再来": "오늘 횟수를 다 썼어요 — 내일 다시 오세요", "今天已经拿过 TA 的菜了，明天再来": "오늘은 이미 이 친구에게서 가져갔어요", "这块地已经被拿走 30%，剩下的要留给主人": "이 밭은 이미 30%가 빠져나갔어요 — 나머지는 주인 몫이에요", "成熟超过 24 小时，已经收进仓库了": "익은 지 24시간 넘음 — 안전하게 보관됨", "还没成熟哦": "아직 익지 않았어요", "同一台设备上的账号之间不能互动": "같은 기기의 계정끼리는 교류할 수 없어요", "加为好友后才能互动": "친구로 추가하면 교류할 수 있어요", "无法互动": "교류할 수 없어요", "今天已经点过赞啦": "오늘은 이미 좋아요를 눌렀어요", "今日卖菜积分已满，菜先留在菜篮，明天再卖": "오늘 판매 포인트가 최대예요 — 나머지는 내일 파세요", "菜篮是空的": "바구니가 비었어요", "今天的学习奖励已经领过了，去学一会儿再来": "아직 받을 보상이 없어요 — 조금 더 학습하세요", "这块地现在不需要帮忙": "이 밭은 지금 도움이 필요 없어요", "这块地已经施过肥": "이미 비료를 줬어요", "稻草人已经在站岗": "허수아비가 이미 지키고 있어요", "登录后才能使用家园": "로그인하고 홈을 이용하세요", "家园马上开放，敬请期待": "홈이 곧 열려요", "快熟": "빠름", "慢熟": "느림"}, "th": {"出了点小问题，请稍后再试": "เกิดข้อผิดพลาด กรุณาลองใหม่", "已成熟": "สุกแล้ว", "邀请": "เชิญ", "进入小屋": "เข้าบ้าน", "我的宠物": "สัตว์เลี้ยงของฉัน", "TA 还没开垦家园": "เขายังไม่ได้เริ่มบ้านของเขา", "回家园": "กลับบ้าน", "学习守护中": "ได้รับการปกป้องจากการเรียน", "新同学保护期": "ผู้เรียนใหม่", "看门狗在家": "สัตว์เลี้ยงเฝ้าบ้าน", "稻草人站岗": "หุ่นไล่กากำลังเฝ้า", "加好友": "เพิ่มเพื่อน", "已是好友": "เป็นเพื่อนแล้ว", "回我的家园": "บ้านของฉัน", "参观中 · ": "กำลังเยี่ยม · ", " 的家园": " — บ้านของ", "今日可偷次数": "จำนวนขโมยที่เหลือวันนี้", "今日可帮忙次数": "จำนวนช่วยเหลือที่เหลือวันนี้", "我的家园": "บ้านของฉัน", "普通种子": "เมล็ดธรรมดา", "高级种子": "เมล็ดขั้นสูง", "稀有种子": "เมล็ดหายาก", "水滴": "น้ำ", "肥料": "ปุ๋ย", "我的积分": "คะแนนของฉัน", "今天卖菜获得的积分": "คะแนนจากการขายวันนี้", "领取学习时长奖励": "รับรางวัลเวลาเรียน", "高级宝箱": "หีบขั้นสูง", "普通宝箱": "หีบธรรมดา", "今天完成 20 题，家园受守护": "ทำครบ 20 ข้อ — ได้รับการปกป้องวันนี้", "点赞": "ถูกใจ", "留言": "ข้อความ", "好友": "เพื่อน", "回家": "หน้าหลัก", "宠物": "สัตว์เลี้ยง", "换风格": "สไตล์", "种子店": "เมล็ด", "菜篮": "ตะกร้า", "动态": "กิจกรรม", "留言板": "สมุดเยี่ยม", "玩法": "วิธีเล่น", "登录后开垦你的家园": "เข้าสู่ระบบเพื่อเริ่มบ้านของคุณ", "学习得种子和水滴，种菜认单词，去好友家园串门、帮忙、偷菜。": "เรียนเพื่อรับเมล็ดและน้ำ ปลูกผักคำศัพท์ และไปเยี่ยมเพื่อน", "登录 / 注册": "เข้าสู่ระบบ / สมัคร", "先看看 6 种家园风格": "ดูสไตล์บ้านทั้ง 6 แบบ", "家园农场马上开放": "ฟาร์มจะเปิดเร็ว ๆ นี้", "现在可以先挑选喜欢的家园风格，宠物和小屋照常使用。": "เลือกสไตล์ได้เลย — สัตว์เลี้ยงและบ้านยังใช้ได้ตามปกติ", "挑选家园风格": "เลือกสไตล์บ้าน", "去小屋": "ไปที่บ้าน", "浇水成功，开始生长 💧": "รดน้ำแล้ว — เริ่มเติบโต 💧", "打开宝箱，获得：": "เปิดหีบแล้ว — คุณได้รับ:", "没有种子": "ไม่มีเมล็ด", "收下": "ตกลง", "每做满 5 题送 1 个普通宝箱（2 颗普通种子）；每天做完第 20 题送 1 个高级宝箱（2 颗高级种子）；学习时长奖励：学满 20 分钟得 2 颗普通种子和 2 颗高级种子；连续学习 7 天得 1 颗稀有种子。每日任务宝箱和擂台开箱也有几率掉种子。每张种子卡都是一个单词。": "ทุก 5 ข้อ: หีบธรรมดา (เมล็ดธรรมดา 2 เมล็ด) ข้อที่ 20 ของแต่ละวัน: หีบขั้นสูง (เมล็ดขั้นสูง 2 เมล็ด) รางวัลเวลาเรียน: เรียน 20 นาที ได้เมล็ดธรรมดา 2 + ขั้นสูง 2 ต่อเนื่อง 7 วัน: เมล็ดหายาก 1 หีบภารกิจรายวันและหีบสนามประลองก็อาจได้เมล็ด พืชทุกต้นคือการ์ดคำศัพท์", "快速菜 · 普通菜（普通种子或高级种子）": "โตเร็วและธรรมดา (เมล็ดธรรมดาหรือขั้นสูง)", "慢熟菜（用高级种子种）": "พืชโตช้า (ต้องใช้เมล็ดขั้นสูง)", "会员菜（会员专享，用高级种子种）": "พืชสมาชิก (เฉพาะสมาชิก ใช้เมล็ดขั้นสูง)", "会员菜只有会员能种。": "เฉพาะสมาชิกเท่านั้นที่ปลูกพืชสมาชิกได้", "稀有菜（用稀有种子种）": "พืชหายาก (ต้องใช้เมล็ดหายาก)", "会员专属": "สมาชิก", "种下": "ปลูก", "看单词": "คำศัพท์", "选一种种子 · 第 ": "เลือกเมล็ด · แปลงที่ ", " 块地": "", "收获和串门拿到的菜都在这里。卖给小摊换积分，积分可以在家具店买家具。": "ผลผลิตและผักที่ได้จากการไปเยี่ยมอยู่ที่นี่ ขายเพื่อรับคะแนนไปซื้อเฟอร์นิเจอร์ที่ร้าน", "今天卖菜获得": "รายได้จากการขายวันนี้", "积分": "คะแนน", "按菜的等级卖不同积分，一整块地完整收获：快速菜 3、普通菜 5、会员菜 8、慢熟菜 10、稀有菜 12。被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "แต่ละระดับขายได้คะแนนต่างกัน เก็บเกี่ยวเต็มแปลง: โตเร็ว 3, ธรรมดา 5, สมาชิก 8, โตช้า 10, หายาก 12 หากถูกเอาไปบางส่วนจะคิดตามที่เหลือ การขายไม่มีลิมิตรายวัน", "菜篮还是空的，先去种点菜吧": "ว่างเปล่า — ไปปลูกอะไรสักอย่าง", "全部卖给小摊": "ขายทั้งหมดที่แผง", "去小屋 / 家具店": "ไปที่บ้านและร้านเฟอร์นิเจอร์", "6 种家园随时可以换，菜地数量都一样（12 块），换风格不影响正在种的菜。": "เปลี่ยนได้ทุกเมื่อ — ทุกสไตล์มี 12 แปลงเท่ากัน และพืชของคุณยังอยู่", "换家园风格": "สไตล์บ้าน", "同设备": "อุปกรณ์เดียวกัน", "可偷": "สุกแล้ว", "需帮忙": "ต้องการความช่วยเหลือ", "受保护": "ได้รับการปกป้อง", "还没开垦家园": "ยังไม่มีบ้าน", "朋友的朋友": "เพื่อนของเพื่อน", "可能认识的人": "คนที่คุณอาจรู้จัก", "好友可以互相偷菜、帮忙浇水除虫。加好友是单向的，由你决定。": "การเอาผักและช่วยเหลือทำได้เฉพาะระหว่างเพื่อน การเพิ่มเพื่อนเป็นทางเดียวและคุณเป็นคนตัดสินใจ", "还没有好友，去「可能认识的人」里加几个吧": "ยังไม่มีเพื่อน — เพิ่มจากคนที่คุณอาจรู้จัก", "可能认识的人可以串门看看，加为好友后才能互动。": "คุณไปเยี่ยมคนที่คุณอาจรู้จักได้ และโต้ตอบได้เมื่อเป็นเพื่อนกัน", "换一批": "รีเฟรช", "暂时没有推荐，稍后再来看看": "ยังไม่มีคำแนะนำตอนนี้", "邀请好友一起种菜": "ชวนเพื่อนมาปลูกผักด้วยกัน", "好友注册并完成第一次练习，你多开 1 块地（最多 3 块）。": "เมื่อเพื่อนทำการฝึกครั้งแรกเสร็จ คุณจะเปิดแปลงเพิ่ม 1 แปลง (สูงสุด 3)", "好友家园": "บ้านของเพื่อน", "好友已满 50 人": "เพื่อนครบ 50 คนแล้ว", "已加为好友 👥": "เพิ่มเป็นเพื่อนแล้ว 👥", " 来你的家园串门了": " มาเยี่ยมบ้านของคุณ", " 给你的家园点了赞 ❤️": " ถูกใจบ้านของคุณ ❤️", " 留言：": ": ", "刚刚": "เมื่อกี้", "家园动态": "กิจกรรม", "回访": "เยี่ยมกลับ", "还没有动态，去好友家园逛逛吧": "ยังไม่มีอะไร — ไปเยี่ยมเพื่อนกัน", "我的留言板": "สมุดเยี่ยมของฉัน", "好友留言板": "สมุดเยี่ยมของเพื่อน", "选一句话留给 TA（每天最多 3 条）：": "เลือกประโยคที่จะฝากไว้ (วันละ 3 ครั้ง):", "还没有留言": "ยังไม่มีข้อความ", "学习 → 资源": "การเรียน → ทรัพยากร", "每做满 5 题：1 个普通宝箱，开出 2 颗普通种子（20 题以后继续）；每天做完第 20 题：1 个高级宝箱，开出 2 颗高级种子；学习时长奖励：学满 20 分钟：普通种子 +2、高级种子 +2、水滴 +2、肥料 +1；学满 10 分钟：水滴 +2；打卡：水滴 +2；连续学习 7 天：稀有种子 +1。每日任务宝箱、擂台盲盒和擂台宝箱题也有几率掉普通、高级或稀有种子，种子等级越高几率越低。": "ทุก 5 ข้อ: หีบธรรมดา 1 ใบ มีเมล็ดธรรมดา 2 เมล็ด (ต่อเนื่องหลัง 20 ข้อ) · ข้อที่ 20 ของแต่ละวัน: หีบขั้นสูง 1 ใบ มีเมล็ดขั้นสูง 2 เมล็ด · รางวัลเวลาเรียน: 20 นาที: เมล็ดธรรมดา +2, ขั้นสูง +2, น้ำ +2, ปุ๋ย +1 · 10 นาที: น้ำ +2 · เช็กอิน: น้ำ +2 · ต่อเนื่อง 7 วัน: เมล็ดหายาก +1 หีบภารกิจรายวัน กล่องสุ่มสนามประลอง และคำถามหีบในสนามประลองก็อาจได้เมล็ดธรรมดา ขั้นสูง หรือหายาก — ยิ่งหายากยิ่งออกน้อย", "种子等级": "ระดับเมล็ด", "普通种子只能种快速菜、普通菜；高级种子能种慢熟菜，也能种快速菜、普通菜；会员菜是会员专享，会员用高级种子种；稀有种子只能种稀有菜。每块地用 1 颗种子。": "เมล็ดธรรมดา: พืชโตเร็วและธรรมดา เมล็ดขั้นสูง: พืชโตช้า และปลูกพืชโตเร็วกับธรรมดาได้ด้วย พืชสมาชิกเป็นของสมาชิกเท่านั้น สมาชิกปลูกด้วยเมล็ดขั้นสูง เมล็ดหายาก: เฉพาะพืชหายาก แต่ละแปลงใช้ 1 เมล็ด", "开地": "เปิดแปลง", "一共 12 块地：前 3 块直接能种；接下来 6 块用积分按顺序开（⭐20 / 35 / 55 / 80 / 110 / 140）；最后 3 块每成功邀请 1 位好友开 1 块。点房子可以进小屋。": "มี 12 แปลง: 3 แปลงแรกเปิดอยู่ 6 แปลงถัดไปเปิดตามลำดับด้วยคะแนน (⭐20 / 35 / 55 / 80 / 110 / 140) 3 แปลงสุดท้ายเปิดด้วยการเชิญที่สำเร็จครั้งละ 1 แปลง แตะบ้านเพื่อเข้าไปข้างใน", "种菜": "การปลูก", "种下后要浇 1 次水才开始长；施肥让剩余时间缩短 1/4；长虫记得除，不除会少收 1 份。每种菜都是一张单词卡。": "ปลูกแล้วต้องรดน้ำ 1 ครั้งจึงเริ่มโต ปุ๋ยลดเวลาที่เหลือลง 1/4 ถ้าไม่กำจัดแมลงจะได้ลดลง 1 หน่วย พืชทุกต้นคือการ์ดคำศัพท์", "卖菜": "การขาย", "菜篮里的菜可以卖给小摊换积分，积分和学习积分是同一个账户，可以在家具店买家具。不同等级的菜卖的积分不同，越高级越贵：一整块地完整收获，快速菜 3 分、普通菜 5 分、会员菜 8 分、慢熟菜 10 分、稀有菜 12 分；被偷走一部分时按剩下的份数算。卖菜没有每日上限。": "ขายผักในตะกร้าเป็นคะแนน (ยอดเดียวกับคะแนนการเรียน) เพื่อซื้อเฟอร์นิเจอร์ ระดับสูงขายได้มากกว่า: เก็บเกี่ยวเต็มแปลงได้ โตเร็ว 3, ธรรมดา 5, สมาชิก 8, โตช้า 10, หายาก 12 ไม่มีลิมิตรายวัน", "串门偷菜": "ไปเยี่ยมและเก็บผัก", "只能去学习搭档和同组好友家；每天最多 5 次，同一好友每天 1 次；每次拿 1 份（约 10%），每块地最多被拿走 30%，主人至少留 70%。成熟超过 24 小时就收进仓库，不能再拿。": "เฉพาะคู่เรียนและเพื่อนกลุ่มเดียวกัน วันละ 5 ครั้ง เพื่อนคนละ 1 ครั้ง แต่ละครั้งได้ ~10% สูงสุด 30% ต่อแปลง หลังสุกเกิน 24 ชั่วโมง ผักจะถูกเก็บอย่างปลอดภัย", "保护": "การปกป้อง", "当天完成 20 题，家园自动受学习守护；注册未满 3 天的新同学受保护；有宠物的家有看门狗，还可以花 3 滴水放稻草人（24 小时）。被吓跑也不扣积分。": "ทำ 20 ข้อของวันนี้ให้ครบเพื่อรับการปกป้องทั้งวัน ผู้เรียนใหม่ได้รับการปกป้อง 3 วัน สัตว์เลี้ยงเฝ้าสวน และหุ่นไล่กาใช้ 3 น้ำ นาน 24 ชั่วโมง ถ้าถูกไล่ก็ไม่เสียคะแนน", "帮忙": "การช่วยเหลือ", "帮好友浇水或除虫：好友的菜长得更快，你得 1 滴水（每天 3 次）。": "รดน้ำหรือกำจัดแมลงให้พืชของเพื่อน: พืชของเพื่อนโตเร็วขึ้น และคุณได้น้ำ 1 (วันละ 3 ครั้ง)", "会员": "สมาชิก", "会员菜（奇异果、蓝莓、樱桃、芒果、牛油果、郁金香）是会员专享，会员用高级种子种，一整块地完整收获卖 8 积分。": "พืชสมาชิก (กีวี บลูเบอร์รี เชอร์รี มะม่วง อะโวคาโด ทิวลิป) เป็นของสมาชิกเท่านั้น สมาชิกปลูกด้วยเมล็ดขั้นสูง เก็บเกี่ยวเต็มแปลงขายได้ 8 คะแนน", "同一台设备上的账号之间不能互动；游客需要先注册。": "บัญชีบนอุปกรณ์เดียวกันโต้ตอบกันไม่ได้ ผู้เยี่ยมชมต้องสมัครก่อน", "放稻草人（3 滴水 / 24 小时）": "วางหุ่นไล่กา (3 น้ำ / 24 ชั่วโมง)", "家园玩法": "วิธีเล่น", "第 ": "แปลงที่ ", " 块地 · 未解锁": " · ล็อกอยู่", "最后 3 块地靠邀请开：每成功邀请 1 位好友开 1 块。": "3 แปลงสุดท้ายเปิดด้วยการเชิญ — การเชิญสำเร็จแต่ละครั้งเปิด 1 แปลง", "邀请好友": "เชิญเพื่อน", "用积分开这块地，开了就一直是你的。": "ใช้คะแนนเปิดแปลงนี้ — จะเป็นของคุณตลอดไป", "我的积分：": "คะแนนของฉัน: ", "收获啦！": "เก็บเกี่ยวแล้ว!", "去菜篮": "เปิดตะกร้า", "除虫": "กำจัดแมลง", "施肥（剩余时间 -25%）": "ใส่ปุ๋ย (เวลาที่เหลือ -25%)", "生长中": "กำลังเติบโต", "还要 ": "อีก ", "好友帮过忙": "เพื่อนช่วยแล้ว", "被发现啦！": "โดนจับได้!", "看门狗/稻草人把你吓跑了": "ผู้เฝ้าไล่คุณไป", "这次空手而归，不扣积分。留句话再走吧～": "ครั้งนี้ไม่ได้ผักและไม่เสียคะแนน ฝากข้อความไว้ไหม?", "拿到啦！": "ได้แล้ว!", "留言：拿了一点点，别生气": "ฝากไว้: “เอาไปนิดเดียวนะ ขอโทษที”", "除虫成功 🐛": "กำจัดแมลงแล้ว 🐛", "浇水成功 💧": "รดน้ำแล้ว 💧", "，你得到 1 滴水": " — คุณได้น้ำ 1", "这块地空着": "แปลงนี้ว่างอยู่", "返回种子店": "กลับไปร้านเมล็ด", "种下了 ": "ปลูกแล้ว ", "，记得浇水 💧": " — อย่าลืมรดน้ำ 💧", "留言已送达 💬": "ส่งข้อความแล้ว 💬", "点赞成功 ❤️": "กดถูกใจแล้ว ❤️", "（种子袋满了，种子已放进宝箱）": "(ถุงเมล็ดเต็ม — เก็บเมล็ดไว้ในหีบ)", "学习奖励到账：": "รางวัลการเรียน: ", "虫子赶跑啦 🐛": "ไล่แมลงแล้ว 🐛", "施肥成功 🧪": "ใส่ปุ๋ยแล้ว 🧪", "稻草人开始站岗 24 小时 🎃": "หุ่นไล่กาเฝ้า 24 ชั่วโมง 🎃", "（种子袋满，已放进家园宝箱）": " (ถุงเมล็ดเต็ม — เก็บไว้ในหีบบ้าน)", "你好呀，来串门啦 👋": "สวัสดี แวะมาเยี่ยมนะ 👋", "你的家园好漂亮！🌸": "บ้านของคุณสวยมาก! 🌸", "谢谢你的菜，明天还你 🥕": "ขอบคุณสำหรับผัก! 🥕", "一起来学英语吧 📚": "มาเรียนภาษาอังกฤษด้วยกันนะ 📚", "帮你浇过水啦 💧": "รดน้ำให้แล้วนะ 💧", "拿了一点点，别生气 🙈": "เอาไปนิดเดียวนะ อย่าโกรธเลย 🙈", "今天也学得很棒 👍": "วันนี้ก็เรียนเก่งมาก 👍", "明天见 👋": "เจอกันพรุ่งนี้ 👋", "积分不够，多学一会儿再来解锁吧": "คะแนนยังไม่พอ — เรียนเพิ่มแล้วค่อยกลับมา", "菜地要按顺序解锁，先解锁前一块哦": "เปิดแปลงตามลำดับ — เปิดแปลงก่อนหน้าก่อน", "这块地要邀请好友才能开": "แปลงนี้เปิดด้วยการเชิญเพื่อน", "这块地已经开好了": "แปลงนี้เปิดแล้ว", "该账号积分受限，暂时不能解锁": "บัญชีนี้ถูกจำกัดคะแนน", "扣积分没成功，请稍后再试": "ใช้คะแนนไม่สำเร็จ กรุณาลองใหม่", "这是会员专属种子，开通 AI 会员后就能种 🌷": "เมล็ดเฉพาะสมาชิก — ใช้ได้เมื่อเป็นสมาชิก AI 🌷", "普通种子不够啦：每做满 5 题开普通宝箱、学满 20 分钟都能得普通种子": "เมล็ดธรรมดาหมด — เปิดหีบทุก 5 ข้อ หรือเรียน 20 นาที", "高级种子不够：做完每天第 20 题开高级宝箱、学满 20 分钟可得高级种子": "เมล็ดขั้นสูงหมด — ทำข้อที่ 20 ให้เสร็จ หรือเรียน 20 นาที", "种子袋满了，先去种几块地再开宝箱吧": "ถุงเมล็ดเต็ม — ปลูกสักสองสามแปลงแล้วค่อยเปิดหีบ", "这个宝箱不存在": "ไม่พบหีบ", "这个宝箱已经开过了": "หีบนี้เปิดแล้ว", "稀有种子不够：连续学习 7 天可领 1 颗": "ไม่มีเมล็ดหายาก — เรียนต่อเนื่อง 7 วันจะได้ 1 เมล็ด", "水滴不够：学满 10 / 20 分钟、打卡、帮好友都能得水滴": "น้ำหมด — เรียน เช็กอิน หรือช่วยเพื่อนเพื่อรับเพิ่ม", "肥料不够：学满 20 分钟可领": "ไม่มีปุ๋ย — เรียน 20 นาทีเพื่อรับ", "这块地还没解锁": "แปลงนี้ยังล็อกอยู่", "邀请 1 位好友注册并完成第一次练习（新设备），就能开这块地": "เชิญเพื่อนที่สมัครและทำการฝึกครั้งแรกเสร็จ (บนอุปกรณ์ของเขาเอง) เพื่อเปิดแปลงนี้", "对方今天已完成 20 题，家园受学习守护 🛡": "เขาทำ 20 ข้อของวันนี้ครบแล้ว — ได้รับการปกป้อง 🛡", "新同学注册未满 3 天，家园受保护": "ผู้เรียนใหม่ได้รับการปกป้อง 3 วัน", "今天的次数用完啦，明天再来": "ใช้สิทธิ์วันนี้หมดแล้ว — พรุ่งนี้ค่อยมา", "今天已经拿过 TA 的菜了，明天再来": "วันนี้คุณเอาผักจากเพื่อนคนนี้แล้ว", "这块地已经被拿走 30%，剩下的要留给主人": "แปลงนี้ถูกเอาไปแล้ว 30% — ที่เหลือเป็นของเจ้าของ", "成熟超过 24 小时，已经收进仓库了": "สุกเกิน 24 ชั่วโมง — เก็บไว้อย่างปลอดภัย", "还没成熟哦": "ยังไม่สุก", "同一台设备上的账号之间不能互动": "บัญชีบนอุปกรณ์เดียวกันโต้ตอบกันไม่ได้", "加为好友后才能互动": "เพิ่มเป็นเพื่อนก่อนจึงจะโต้ตอบได้", "无法互动": "โต้ตอบไม่ได้", "今天已经点过赞啦": "วันนี้กดถูกใจแล้ว", "今日卖菜积分已满，菜先留在菜篮，明天再卖": "คะแนนขายวันนี้เต็มแล้ว — ขายส่วนที่เหลือพรุ่งนี้", "菜篮是空的": "ตะกร้าของคุณว่างเปล่า", "今天的学习奖励已经领过了，去学一会儿再来": "ยังไม่มีอะไรให้รับ — เรียนเพิ่มอีกนิด", "这块地现在不需要帮忙": "แปลงนี้ยังไม่ต้องการความช่วยเหลือ", "这块地已经施过肥": "ใส่ปุ๋ยแล้ว", "稻草人已经在站岗": "หุ่นไล่กากำลังเฝ้าอยู่แล้ว", "登录后才能使用家园": "เข้าสู่ระบบเพื่อใช้บ้าน", "家园马上开放，敬请期待": "บ้านจะเปิดเร็ว ๆ นี้", "快熟": "โตเร็ว", "慢熟": "โตช้า"}};
  var FARM_PAT = [
    [/^菜地按顺序开，请先开第 (.*) 块（⭐(.*)\）。$/, { es: 'Las parcelas se abren en orden — abre primero la parcela {0} (⭐{1}).', vi: 'Các ô mở theo thứ tự — hãy mở ô {0} trước (⭐{1}).', ja: '畑は順番に開きます — 先に {0} 番目の畑を開いてください（⭐{1}）。', ko: '밭은 순서대로 열려요 — {0}번 밭을 먼저 여세요 (⭐{1}).', th: 'เปิดแปลงตามลำดับ — เปิดแปลงที่ {0} ก่อน (⭐{1})' }],
    [/^还差 (.*) 积分，学习、打卡都能攒积分。$/, { es: 'Faltan {0} puntos — aprender y hacer check-in dan puntos.', vi: 'Còn thiếu {0} điểm — học và điểm danh đều được điểm.', ja: 'あと {0} ポイント — 学習やチェックインでポイントがたまります。', ko: '{0}포인트가 더 필요해요 — 학습과 출석으로 포인트를 모을 수 있어요.', th: 'ต้องการอีก {0} คะแนน — การเรียนและเช็กอินได้คะแนน' }],
    [/^用 (.*) 积分解锁$/, { es: 'Desbloquear por {0} puntos', vi: 'Mở khóa với {0} điểm', ja: '{0} ポイントで解放', ko: '{0}포인트로 잠금 해제', th: 'ปลดล็อกด้วย {0} คะแนน' }],
    [/^第 (.*) 块地开好啦！花了 (.*) 积分$/, { es: '¡La parcela {0} está abierta! Gastaste {1} puntos', vi: 'Ô {0} đã mở! Đã dùng {1} điểm', ja: '{0} 番目の畑が開きました！{1} ポイント使いました', ko: '{0}번 밭이 열렸어요! {1}포인트를 썼어요', th: 'เปิดแปลงที่ {0} แล้ว! ใช้ไป {1} คะแนน' }],
    [/^ 想拿你的(.*)，被看门狗\/稻草人吓跑了$/, { es: ' intentó llevarse tu {0}, pero el guardián lo ahuyentó', vi: ' định lấy {0} của bạn nhưng bị đuổi đi', ja: ' があなたの{0}を取ろうとしましたが、番犬／かかしに追い払われました', ko: ' 님이 회원님의 {0}을(를) 가져가려다 경비에게 쫓겨났어요', th: ' พยายามเอา {0} ของคุณ แต่ถูกไล่ไป' }],
    [/^ 帮你的(.*)浇了水 💧$/, { es: ' regó tu {0} 💧', vi: ' đã tưới {0} của bạn 💧', ja: ' があなたの{0}に水をやりました 💧', ko: ' 님이 회원님의 {0}에 물을 줬어요 💧', th: ' รดน้ำ {0} ของคุณ 💧' }],
    [/^ 帮你的(.*)除了虫 🐛$/, { es: ' quitó las plagas de tu {0} 🐛', vi: ' đã bắt sâu cho {0} của bạn 🐛', ja: ' があなたの{0}の虫を取りました 🐛', ko: ' 님이 회원님의 {0} 벌레를 잡았어요 🐛', th: ' กำจัดแมลงให้ {0} ของคุณ 🐛' }]
  ];
  function tr(z, e) {
    if (zh()) return z;
    var l = lang(), M = FARM_XL[l];
    if (M) {
      if (M[z] != null) return M[z];
      for (var i = 0; i < FARM_PAT.length; i++) { var m = FARM_PAT[i][0].exec(z); if (m && FARM_PAT[i][1][l]) return FARM_PAT[i][1][l].replace(/\{(\d)\}/g, function (_, k) { return m[+k + 1]; }); }
    }
    return e || z;
  }
  function xl(L, en) { var l = lang(); return (l !== 'zh' && l !== 'en' && L[l]) ? L[l] : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function styleOf(k) { for (var i = 0; i < STYLES.length; i++) if (STYLES[i].k === k) return STYLES[i]; return STYLES[0]; }
  /* r10: 青苔庭院（key japanese）提供全部 7 种语言名称；其他风格仍 zh/en */
  function styleLabel(s) { var L = lang(); return (L !== 'zh' && L !== 'en' && s[L]) ? s[L] : tr(s.zh, s.en); }
  function styleName(k) { return styleLabel(styleOf(k)); }
  /* t210: crop gloss — zh keeps Chinese; en shows no Chinese gloss; es/vi/ja/ko/th show the gloss in that language */
  var CROP_XL = {"es": {"胡萝卜": "zanahoria", "生菜": "lechuga", "草莓": "fresa", "洋葱": "cebolla", "番茄": "tomate", "玉米": "maíz", "土豆": "patata", "黄瓜": "pepino", "茄子": "berenjena", "甜椒": "pimiento", "南瓜": "calabaza", "向日葵": "girasol", "葡萄": "uva", "西瓜": "sandía", "桃子": "melocotón", "苹果": "manzana", "梨": "pera", "西兰花": "brócoli", "菠萝": "piña", "奇异果": "kiwi", "蓝莓": "arándano", "樱桃": "cereza", "芒果": "mango", "牛油果": "aguacate", "郁金香": "tulipán"}, "vi": {"胡萝卜": "cà rốt", "生菜": "xà lách", "草莓": "dâu tây", "洋葱": "hành tây", "番茄": "cà chua", "玉米": "ngô", "土豆": "khoai tây", "黄瓜": "dưa chuột", "茄子": "cà tím", "甜椒": "ớt chuông", "南瓜": "bí ngô", "向日葵": "hoa hướng dương", "葡萄": "nho", "西瓜": "dưa hấu", "桃子": "đào", "苹果": "táo", "梨": "lê", "西兰花": "bông cải xanh", "菠萝": "dứa", "奇异果": "kiwi", "蓝莓": "việt quất", "樱桃": "anh đào", "芒果": "xoài", "牛油果": "bơ", "郁金香": "hoa tulip"}, "ja": {"胡萝卜": "ニンジン", "生菜": "レタス", "草莓": "イチゴ", "洋葱": "タマネギ", "番茄": "トマト", "玉米": "トウモロコシ", "土豆": "ジャガイモ", "黄瓜": "キュウリ", "茄子": "ナス", "甜椒": "パプリカ", "南瓜": "カボチャ", "向日葵": "ヒマワリ", "葡萄": "ブドウ", "西瓜": "スイカ", "桃子": "モモ", "苹果": "リンゴ", "梨": "ナシ", "西兰花": "ブロッコリー", "菠萝": "パイナップル", "奇异果": "キウイ", "蓝莓": "ブルーベリー", "樱桃": "サクランボ", "芒果": "マンゴー", "牛油果": "アボカド", "郁金香": "チューリップ"}, "ko": {"胡萝卜": "당근", "生菜": "상추", "草莓": "딸기", "洋葱": "양파", "番茄": "토마토", "玉米": "옥수수", "土豆": "감자", "黄瓜": "오이", "茄子": "가지", "甜椒": "피망", "南瓜": "호박", "向日葵": "해바라기", "葡萄": "포도", "西瓜": "수박", "桃子": "복숭아", "苹果": "사과", "梨": "배", "西兰花": "브로콜리", "菠萝": "パイナップル", "奇异果": "키위", "蓝莓": "블루베리", "樱桃": "체리", "芒果": "망고", "牛油果": "아보카도", "郁金香": "튤립"}, "th": {"胡萝卜": "แครอท", "生菜": "ผักกาดหอม", "草莓": "สตรอว์เบอร์รี", "洋葱": "หัวหอม", "番茄": "มะเขือเทศ", "玉米": "ข้าวโพด", "土豆": "มันฝรั่ง", "黄瓜": "แตงกวา", "茄子": "มะเขือ", "甜椒": "พริกหวาน", "南瓜": "ฟักทอง", "向日葵": "ทานตะวัน", "葡萄": "องุ่น", "西瓜": "แตงโม", "桃子": "ลูกพีช", "苹果": "แอปเปิล", "梨": "ลูกแพร์", "西兰花": "บรอกโคลี", "菠萝": "สับปะรด", "奇异果": "กีวี", "蓝莓": "บลูเบอร์รี", "樱桃": "เชอร์รี", "芒果": "มะม่วง", "牛油果": "อะโวคาโด", "郁金香": "ทิวลิป"}};
  function gloss(z) { var l = lang(); if (l === 'zh') return z; if (l === 'en') return ''; var m = CROP_XL[l]; return (m && m[z]) || ''; }
  function glossSep(z, sep) { var g = gloss(z); return g ? g + sep : ''; }
  function cropName(k) { var c = CROP[k]; return c ? tr(c.zh, c.en) : k; }
  var BASE = (function () { try { var s = document.currentScript && document.currentScript.src; if (s) return s.replace(/farm\.js.*$/, ''); } catch (_) {} return 'farm/'; })();
  function art(k) { return BASE + 'img/home-' + k + '.webp?v=' + VER; }
  function thumb(k) { return BASE + 'img/thumb-' + k + '.webp?v=' + VER; }
  function uid() { if (window.__FARM_TEST_UID) return window.__FARM_TEST_UID; var u = (window.appState || {}).currentUser; return (u && u.id) || null; }
  function errText(code) { var m = ERR[code]; return m ? tr(m[0], m[1]) : tr('出了点小问题，请稍后再试', 'Something went wrong, please try again'); }
  function fmtLeft(ms) {
    if (ms <= 0) return tr('已成熟', 'Ripe');
    var m = Math.ceil(ms / 60000), h = Math.floor(m / 60); m = m % 60;
    return h > 0 ? (zh() ? h + ' 小时 ' + m + ' 分' : xl({ es: h + ' h ' + m + ' min', vi: h + ' giờ ' + m + ' phút', ja: h + '時間' + m + '分', ko: h + '시간 ' + m + '분', th: h + ' ชม. ' + m + ' นาที' }, h + 'h ' + m + 'm')) : (zh() ? m + ' 分钟' : xl({ es: m + ' min', vi: m + ' phút', ja: m + '分', ko: m + '분', th: m + ' นาที' }, m + ' min'));
  }
  function growLabel(c) { var h = c.grow / 60; return zh() ? h + ' 小时' : xl({ es: h + ' h', vi: h + ' giờ', ja: h + '時間', ko: h + '시간', th: h + ' ชม.' }, h + 'h'); }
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
    root.id = 'tlFarm'; root.setAttribute('aria-label', ({ zh: '家园', en: 'Home', es: 'Hogar', vi: 'Nhà', ja: 'ホーム', ko: '홈', th: 'บ้าน' })[lang()] || '家园');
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
    var h = HOUSE[k]; if (!h) return '';
    /* t215: a friend's home also shows the house hotspot; tapping it opens TA's house (view only) */
    var fr = S.view === 'friend' && S.friend && S.friend.owner && S.friend.owner.id;
    var lab = fr ? tr('参观小屋', 'Visit house') : tr('进入小屋', 'Enter house');
    return '<button type="button" class="tf-house" data-tf="house"' + (fr ? ' data-owner="' + esc(fr) + '" data-owner-name="' + esc(S.friend.owner.name || S.friend.owner.username || '') + '"' : '') + ' style="left:' + h[0] + '%;top:' + h[1] + '%;width:' + (h[2] - h[0]) + '%;height:' + (h[3] - h[1]) + '%" aria-label="' + esc(lab) + '"><span class="tf-door">🚪 ' + lab + '</span></button>';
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
      try {
        if (window.TL86 && typeof window.TL86.open === 'function') {
          if (S.view === 'friend' && S.friend && S.friend.owner && S.friend.owner.id) { window.TL86.open({ owner: S.friend.owner.id, name: S.friend.owner.name || S.friend.owner.username || '' }); return; }
          window.TL86.open(); return;
        }
      } catch (_) {}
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
    if (S.unread) h += '<button type="button" class="tf-chip note" data-tf="feed">🔔 ' + (zh() ? '你不在时有 ' + S.unread + ' 条新动态' : xl({ es: S.unread + ' nuevos mientras no estabas', vi: S.unread + ' tin mới khi bạn vắng mặt', ja: 'いない間に ' + S.unread + ' 件の新着', ko: '없는 동안 새 소식 ' + S.unread + '개', th: S.unread + ' รายการใหม่ระหว่างที่คุณไม่อยู่' }, S.unread + ' new while you were away')) + '</button>';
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
    if (S.unread) h += '<button type="button" class="tf-cta soft" data-tf="feed">🔔 ' + (zh() ? '你不在时有 ' + S.unread + ' 条新动态' : xl({ es: S.unread + ' nuevos mientras no estabas', vi: S.unread + ' tin mới khi bạn vắng mặt', ja: 'いない間に ' + S.unread + ' 件の新着', ko: '없는 동안 새 소식 ' + S.unread + '개', th: S.unread + ' รายการใหม่ระหว่างที่คุณไม่อยู่' }, S.unread + ' new while you were away')) + '</button>';
    b.innerHTML = h;
  }

  /* ---------------- gate (logged out / backend not ready) ---------------- */
  function gate(kind) {
    var g = $('tfGate');
    if (!g) return;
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
      try {
        if (S.me && S.me.points != null && window.appState && window.appState.currentUser) {
          window.appState.currentUser.points = +S.me.points;
          if (typeof window.syncCurrentUserToUI === 'function') window.syncCurrentUserToUI();
        }
      } catch (_) {}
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
      '<div class="zh">' + esc(glossSep(c.zh, ' · ')) + esc(tr(TIER[c.tier][0], TIER[c.tier][1])) + '</div><div class="ex">' + esc(c.exEn) + (zh() ? '<br><span>' + esc(c.exZh) + '</span>' : '') + '</div></div></div>' + (extra || '');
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
          '<b>' + esc(c.en) + '</b><span class="ph">' + esc(c.ph) + '</span><span class="zh">' + esc(gloss(c.zh)) + '</span>' +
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
      html += '<div class="tf-list">' + items.map(function (b) { var c = CROP[b.crop] || { k: 'young', en: b.crop, zh: b.crop, v10: 0 }; return '<div class="tf-row"><span class="e">' + cropImg(c.k, 'tf-ci') + '</span><span class="n"><b>' + esc(c.en) + '</b> ' + esc(gloss(c.zh)) + '</span><span class="q">×' + b.qty + '</span></div>'; }).join('') + '</div>';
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
    return '<div class="tf-row tf-friend' + (sugg ? ' tf-sugg' : '') + '"><button type="button" class="tf-fmain" data-tf="visit" data-u="' + esc(f.id) + '"><img src="' + thumb(f.style || 'mushroom') + '" alt=""><span class="n"><b>' + esc(f.name) + '</b><small>' + esc(styleName(f.style)) + (!sugg && f.ripe ? ' · ' + (zh() ? f.ripe + ' 块成熟' : xl({ es: f.ripe + ' maduras', vi: f.ripe + ' ô chín', ja: f.ripe + ' 区画が収穫OK', ko: f.ripe + '개 수확 가능', th: f.ripe + ' แปลงสุกแล้ว' }, f.ripe + ' ripe')) : '') + '</small></span><span class="tags">' + tags + '</span></button>' + side + '</div>';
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
    var isTestNm = function (f) {
      var nm = (f && (f.name || f.username || f.display_name || (f.owner && f.owner.name))) || '';
      return typeof window.tlIsTestUsername === 'function' ? window.tlIsTestUsername(nm) : /^(reviewtest|advisortest|roomtest|tlptn|testuser|qatest|qa_test)/i.test(String(nm));
    };
    Promise.all([rpc('farm_friends'), rpc('farm_suggestions', { p_exclude: [] })]).then(function (rs) {
      FR.friends = (rs[0] || []).filter(function (f) { return !isTestNm(f); });
      var items = ((rs[1] && rs[1].items) || []).filter(function (f) { return !isTestNm(f); });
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
        rpc('farm_friends').then(function (list) { FR.friends = (list || []).filter(function (f) { var nm = (f && (f.name || f.username || f.display_name)) || ''; return !(typeof window.tlIsTestUsername === 'function' && window.tlIsTestUsername(nm)); }); paintFriends(); });
      }
    }, function (e) { if (btn) btn.disabled = false; fail(e); });
  }

  function evText(e) {
    var n = '<b>' + esc(e.name) + '</b>', c = e.crop ? cropName(e.crop) : '';
    switch (e.kind) {
      case 'visit': return n + tr(' 来你的家园串门了', ' visited your home');
      case 'steal': return n + (zh() ? ' 拿走了 ' + e.amount + ' 个' + c : xl({ es: ' se llevó ' + e.amount + ' ' + c, vi: ' đã lấy ' + e.amount + ' ' + c, ja: ' が' + c + 'を ' + e.amount + ' 個持っていきました', ko: ' 님이 ' + c + ' ' + e.amount + '개를 가져갔어요', th: ' เอา ' + c + ' ไป ' + e.amount }, ' took ' + e.amount + ' ' + c));
      case 'steal_caught': return n + tr(' 想拿你的' + c + '，被看门狗/稻草人吓跑了', ' tried to take your ' + c + ' but got scared off');
      case 'help_water': return n + tr(' 帮你的' + c + '浇了水 💧', ' watered your ' + c + ' 💧');
      case 'help_pest': return n + tr(' 帮你的' + c + '除了虫 🐛', ' removed pests from your ' + c + ' 🐛');
      case 'like': return n + tr(' 给你的家园点了赞 ❤️', ' liked your home ❤️');
      case 'message': return n + tr(' 留言：', ': ') + esc(PRESETS[e.preset] ? tr(PRESETS[e.preset][0], PRESETS[e.preset][1]) : '');
    }
    return n;
  }
  function ago(t) { var m = Math.round((Date.now() - new Date(t)) / 60000); if (m < 1) return tr('刚刚', 'now'); if (m < 60) return zh() ? m + ' 分钟前' : xl({ es: 'hace ' + m + ' min', vi: m + ' phút trước', ja: m + '分前', ko: m + '분 전', th: m + ' นาทีที่แล้ว' }, m + 'm ago'); var h = Math.round(m / 60); if (h < 24) return zh() ? h + ' 小时前' : xl({ es: 'hace ' + h + ' h', vi: h + ' giờ trước', ja: h + '時間前', ko: h + '시간 전', th: h + ' ชั่วโมงที่แล้ว' }, h + 'h ago'); var dd = Math.round(h / 24); return zh() ? dd + ' 天前' : xl({ es: 'hace ' + dd + ' d', vi: dd + ' ngày trước', ja: dd + '日前', ko: dd + '일 전', th: dd + ' วันที่แล้ว' }, dd + 'd ago'); }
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
    return zh() ? n + ' 的留言板' : xl({ es: 'Libro de visitas de ' + n, vi: 'Sổ lưu bút của ' + n, ja: n + ' の伝言板', ko: n + '의 방명록', th: 'สมุดเยี่ยมของ ' + n }, n + '’s guestbook');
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
          sheet(tr('收获啦！', 'Harvested!'), wordCard(c, '<div class="tf-res big">🧺 +' + r.units + ' ' + esc(c.en) + (r.stolen ? ' <small>(' + (zh() ? '被好友拿走 ' + r.stolen : xl({ es: r.stolen + ' se lo llevaron amigos', vi: r.stolen + ' bị bạn bè lấy', ja: '友だちに ' + r.stolen + ' 個取られた', ko: '친구가 ' + r.stolen + '개 가져감', th: r.stolen + ' ถูกเพื่อนเอาไป' }, r.stolen + ' taken by friends')) + ')</small>' : '') + (r.pest_loss ? ' <small>🐛 -1</small>' : '') + '</div><button type="button" class="tf-cta" data-tf="basket">🧺 ' + tr('去菜篮', 'Open basket') + '</button>'));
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
      case 'card': var c = CROP[t.getAttribute('data-c')]; sheet(c.en + (gloss(c.zh) ? ' · ' + gloss(c.zh) : ''), wordCard(c, '<button type="button" class="tf-link" data-tf="shop">‹ ' + tr('返回种子店', 'Back to seeds') + '</button>')); break;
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
      case 'sell': act('farm_sell', {}, function (r) { return (zh() ? '卖出 ' + r.sold + ' 份，+' + r.points + ' 积分' : xl({ es: 'Vendiste ' + r.sold + ', +' + r.points + ' puntos', vi: 'Đã bán ' + r.sold + ', +' + r.points + ' điểm', ja: r.sold + ' 個売って +' + r.points + ' ポイント', ko: r.sold + '개 판매, +' + r.points + '포인트', th: 'ขาย ' + r.sold + ', +' + r.points + ' คะแนน' }, 'Sold ' + r.sold + ', +' + r.points + ' points')); }).then(function (r) { if (r && r.ok) openBasket(); }); break;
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
      case 'claim': act('farm_claim', {}, function (r) { S.claims = []; render(); var s = []; if (r.seeds) s.push('🌰+' + r.seeds); if (r.advanced_seeds) s.push('🌟+' + r.advanced_seeds); if (r.seeds_stored === false) s.push(tr('（种子袋满了，种子已放进宝箱）', '(seed bag full — seeds saved in a chest)')); if (r.rare_seeds) s.push('✨+' + r.rare_seeds); if (r.water) s.push('💧+' + r.water); if (r.fertilizer) s.push('🧪+' + r.fertilizer); return tr('学习奖励到账：', 'Study rewards: ') + s.join(' '); }); break;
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
  function townStreet() {
    try { return window.tlTown && window.tlTown.ownsHomeTab && window.tlTown.ownsHomeTab() && !(window.tlTown.inYard && window.tlTown.inYard()); } catch (_) { return false; }
  }
  function sync() {
    var on = document.body.classList.contains('tl69-tab-pet');
    var root = $('tlFarm');
    if (!on) { if (root && !root.hidden) root.hidden = true; setCls('tlfarm-on', false); setCls('tlfarm-house', false); return; }
    if (townStreet()) { if (root && !root.hidden) root.hidden = true; setCls('tlfarm-on', false); return; }
    try {
      if (window.tlTown && window.tlTown.inYard && window.tlTown.inYard() && !uid()) {
        if (root && !root.hidden) root.hidden = true; setCls('tlfarm-on', false); return;
      }
    } catch (_) {}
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
    if (typeof window.tlTownOpen === 'function') { window.tlTownOpen(); return; }
    if (typeof window.tl69SetTab === 'function') { window.tl69SetTab('pet'); sync(); }
    else if (typeof window.openPetFromNav === 'function') window.openPetFromNav();
  };
  /* r7: 每日任务宝箱开出的种子（index.html 开箱弹窗调用） */
  window.__farmSeedDropHtml = function (d) {
    try { var t = d ? seedText(d) : ''; if (!t) return ''; return '<div class="nm">' + esc(t) + (d.stored === false ? esc(tr('（种子袋满，已放进家园宝箱）', ' (seed bag full — saved in a home chest)')) : '') + '</div>'; } catch (_) { return ''; }
  };
  window.tlFarm = { reload: function () { S.view = 'mine'; S.friend = null; return load(); }, visit: visit, house: house, styles: STYLES, plots: PLOTS, crops: CROPS, state: S, layout: layout, open: window.tlFarmOpen };

  /* i18n for the renamed tab (zh: 家园) */
  try {
    var D = window.__TL_I18N_DATA, L = { zh: '家园', en: 'Home', es: 'Hogar', vi: 'Nhà', ja: 'ホーム', ko: '홈', th: 'บ้าน' };
    if (D) Object.keys(L).forEach(function (k) { if (D[k] && !D[k]['家园']) D[k]['家园'] = L[k]; });
  } catch (_) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
