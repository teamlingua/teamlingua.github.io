/* TeamLingua Town + Home v3 — Mia 3D Clay Isometric Engine (wrapped for TeamLingua) */
(function () {
  "use strict";
  const STAGE_HTML = "<div id=\"stage\">\n  <canvas id=\"game\" aria-label=\"小镇场景，点击小路走动\"></canvas>\n\n  <div id=\"topbar\">\n    <div id=\"topLeftWrap\" class=\"glass\">\n      <button type=\"button\" id=\"backHomeBtn\" title=\"返回 TeamLingua 首页\" aria-label=\"返回首页\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 18l-6-6 6-6\"/></svg>\n        <span>首页</span>\n      </button>\n      <span class=\"topSep\" aria-hidden=\"true\"></span>\n      <div id=\"zoneCapsule\">\n      <span id=\"zoneName\">小镇中心</span>\n      <button class=\"iconBtn\" id=\"mapBtn\" title=\"小地图\" aria-label=\"小地图\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z\"/><path d=\"M9 4v14M15 6v14\"/></svg>\n      </button>\n      <button class=\"iconBtn\" id=\"outfitBtn\" title=\"换装\" aria-label=\"换装\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8.5 4.5 3 8l2.5 3L8 9.5V20h8V9.5l2.5 1.5L21 8l-5.5-3.5a3.5 3.5 0 0 1-7 0Z\"/></svg>\n      </button>\n      </div>\n    </div>\n    <div id=\"coinCapsule\" class=\"glass\"><span class=\"coinDot\">金</span><span id=\"coinNum\">12,580</span></div>\n    <div id=\"homeResources\" aria-label=\"家园资源\">\n      <button class=\"resPill star glass\" id=\"starPill\" title=\"星星：收获和学习可获得\"><span class=\"ric\">★</span><span id=\"starNum\">18</span></button>\n      <button class=\"resPill coin glass\" id=\"homeCoinPill\" title=\"金币\"><span class=\"ric\">金</span><span id=\"homeCoinNum\">12,580</span></button>\n      <button class=\"resPill basket glass\" id=\"basketPill\" title=\"菜篮\"><span class=\"ric\"><img src=\"town/assets/clay-kit/prop-basket.webp\" alt=\"\"></span><span id=\"basketNum\">1</span></button>\n    </div>\n  </div>\n\n  <div id=\"unhomedBanner\" class=\"glass\" hidden>\n    <span class=\"uhText\"><span class=\"uhFull\">🏠 还没安家？免费选一块空地吧</span><span class=\"uhShort\">🏠 还没安家？</span></span>\n    <button type=\"button\" id=\"uhPickBtn\">选空地</button>\n    <button type=\"button\" id=\"uhCloseBtn\" aria-label=\"关闭\">×</button>\n  </div>\n\n  <section id=\"todayCard\" class=\"glass\" aria-label=\"今天的家园待办\">\n    <h2>今天 <span class=\"todayBadge\">家园待办</span></h2>\n    <button id=\"todayClose\" aria-label=\"收起今天卡\">✕</button>\n    <div id=\"todayList\"></div>\n    <button id=\"todayAction\">开始处理</button>\n  </section>\n\n  <div id=\"yardToggle\" class=\"glass tl-hide-preview\" role=\"group\" aria-label=\"院子规格预览\">\n    <button data-yard=\"normal\">普通地基<span class=\"tag\">34×34 · 锁半区</span></button>\n    <button data-yard=\"member\">会员地基<span class=\"tag\">34×34 · 全开</span></button>\n  </div>\n\n  <div id=\"arrangeBar\" class=\"glass\" role=\"toolbar\" aria-label=\"布置工具\">\n    <span class=\"selName\" id=\"arrangeSelName\">布置模式</span>\n    <button id=\"arrangeRotate\">旋转</button>\n    <span class=\"sep\"></span>\n    <button id=\"arrangeStore\">收回仓库</button>\n    <span class=\"sep\"></span>\n    <button id=\"arrangeList\">上架市场</button>\n    <span class=\"sep\"></span>\n    <button id=\"arrangePave\">铺路</button>\n    <span class=\"sep\"></span>\n    <button id=\"arrangeDone\" class=\"primary\">完成</button>\n  </div>\n\n  <div id=\"paveBar\" class=\"glass\" role=\"toolbar\" aria-label=\"铺路工具\">\n    <span class=\"selName\">铺石头路</span>\n    <button data-pave=\"slab\">青石板</button>\n    <button data-pave=\"stepping\">汀步</button>\n    <button data-pave=\"boardwalk\">木栈道</button>\n    <button data-pave=\"erase\">擦除</button>\n    <span class=\"sep\"></span>\n    <button id=\"paveDone\" class=\"primary\">完成</button>\n  </div>\n\n  <div id=\"sideTools\">\n    <button class=\"glass\" id=\"zoomIn\" aria-label=\"放大\">+</button>\n    <button class=\"glass\" id=\"zoomOut\" aria-label=\"缩小\">−</button>\n    <button class=\"glass\" id=\"recenter\" aria-label=\"回到我身边\" title=\"回到我身边\">\n      <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3\"/></svg>\n    </button>\n    <button class=\"glass\" id=\"lowFxBtn\" aria-label=\"低特效省电模式\" title=\"低特效省电模式\">⚡</button>\n  </div>\n\n  <div id=\"toast\" class=\"glass\" role=\"status\"></div>\n  <div id=\"hint\" class=\"glass\">点车站去各街区 · 点小路走动 · 拖动逛小镇</div>\n\n  <div id=\"quick\" class=\"glass\">\n    <button id=\"qGreet\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 11.5V21H4a1 1 0 0 1-1-1v-7.5A1.5 1.5 0 0 1 4.5 11H7Zm0 0 4.2-6.6A1.8 1.8 0 0 1 14.6 6L13.4 9.5H19a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 17.8 19.5H7\"/></svg>打招呼</button>\n    <span class=\"sep\"></span>\n    <button id=\"qSay\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12Z\"/><path d=\"M8.5 11h.01M12 11h.01M15.5 11h.01\"/></svg>说话</button>\n    <span class=\"sep\"></span>\n    <button id=\"qEnter\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5\"/><path d=\"M3 12h11M10.5 7.5 15 12l-4.5 4.5\"/></svg><span id=\"qEnterText\">进院</span></button>\n  </div>\n\n  <form id=\"sayBar\" class=\"glass\">\n    <input id=\"sayInput\" maxlength=\"40\" placeholder=\"说点什么…\" autocomplete=\"off\" aria-label=\"说话内容\">\n    <button id=\"saySend\" type=\"submit\">发送</button>\n  </form>\n\n  <nav id=\"bottomNav\" class=\"glass\" aria-label=\"小镇菜单\">\n    <button data-tab=\"zone\" class=\"active\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z\"/><path d=\"M9 4v14M15 6v14\"/></svg>街区</button>\n    <button data-tab=\"home\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m4 11 8-7 8 7\"/><path d=\"M6.5 9.5V20h11V9.5\"/><path d=\"M10 20v-5h4v5\"/></svg>我家</button>\n    <button data-tab=\"friends\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8.5\" r=\"3.2\"/><path d=\"M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5\"/><path d=\"M15.5 5.8a3.2 3.2 0 0 1 0 5.9M17.8 15.4c1.6.7 2.5 2.2 2.9 4.6\"/></svg>好友</button>\n    <button data-tab=\"study\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z\"/><path d=\"M4 18V5.5M20 18H6.5A2.5 2.5 0 0 0 4 20.5\"/></svg>学习</button>\n  </nav>\n\n  <!-- minimap -->\n  <div class=\"overlay\" id=\"mapOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"小地图\">\n      <div class=\"sheetHead\"><div><h2>小镇地图</h2><p class=\"sub\">小镇中心在中间，点任意街区直接过去逛逛</p></div>\n      <button class=\"closeBtn\" data-close=\"mapOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"mapGrid\"></div>\n      <div class=\"mapLegend\">\n        <span><i style=\"background:#ffc93c\"></i>VIP 庄园</span>\n        <span><i style=\"background:#9b6dd6\"></i>公共场所</span>\n        <span><i style=\"background:#f4a259\"></i>住宅地</span>\n        <span><i style=\"background:#e63946;border-radius:50%\"></i>我在这里</span>\n      </div>\n    </div>\n  </div>\n\n  <!-- station travel panel -->\n  <div class=\"overlay\" id=\"stationOverlay\">\n    <div class=\"sheet glass\" id=\"stationSheet\" role=\"dialog\" aria-label=\"小镇车站\">\n      <div class=\"sheetHead\"><div><h2>小镇车站</h2><p class=\"sub\">回家，或者直达四个街区</p></div>\n      <button class=\"closeBtn\" data-close=\"stationOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"stationBody\"></div>\n    </div>\n  </div>\n\n  <!-- outfit -->\n  <div class=\"overlay\" id=\"outfitOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"换装\">\n      <div class=\"sheetHead\"><div><h2>换装</h2><p class=\"sub\">挑一套今天逛小镇的衣服</p></div>\n      <button class=\"closeBtn\" data-close=\"outfitOverlay\" aria-label=\"关闭\">✕</button></div>\n      <p class=\"sub\" style=\"margin-bottom:6px;font-weight:700;color:#33586b\">上衣颜色</p>\n      <div class=\"swatches\" id=\"outfitSwatches\"></div>\n      <p class=\"sub\" style=\"margin:16px 0 6px;font-weight:700;color:#33586b\">发型</p>\n      <div class=\"hairRow\" id=\"hairRow\"></div>\n    </div>\n  </div>\n\n  <!-- generic list sheet (friends / study) -->\n  <div class=\"overlay\" id=\"listOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\">\n      <div class=\"sheetHead\"><div><h2 id=\"listTitle\"></h2><p class=\"sub\" id=\"listSub\"></p></div>\n      <button class=\"closeBtn\" data-close=\"listOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"listBody\"></div>\n    </div>\n  </div>\n\n  <!-- plot / venue info -->\n  <div class=\"overlay\" id=\"infoOverlay\">\n    <div class=\"sheet glass\" id=\"infoSheet\" role=\"dialog\">\n      <div class=\"sheetHead\"><div><h2 id=\"infoTitle\"></h2><p class=\"sub\" id=\"infoSub\" style=\"margin-bottom:0\"></p></div>\n      <button class=\"closeBtn\" data-close=\"infoOverlay\" aria-label=\"关闭\">✕</button></div>\n      <button class=\"bigBtn\" id=\"infoAction\">进去看看</button>\n    </div>\n  </div>\n\n  <!-- home: seeds + basket (seed shop merged into planting flow) -->\n  <div class=\"overlay\" id=\"seedOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"选种子\">\n      <div class=\"sheetHead\"><div><h2 id=\"seedTitle\">选一颗单词种子</h2><p class=\"sub\">种子就是单词，种下后边长边记；点喇叭听发音</p></div>\n      <button class=\"closeBtn\" data-close=\"seedOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"basketBar\"></div>\n      <div class=\"seedGrid\" id=\"seedGrid\"></div>\n      <p class=\"ruleNote\">卖出规则：按每份标价结算；菜篮满 3 份时额外 +10% 新鲜奖励。收获 +1 星，星星累计达到要求即可解锁新菜地。</p>\n    </div>\n  </div>\n\n  <!-- home: visitors + friends -->\n  <div class=\"overlay\" id=\"visitorOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"访客\">\n      <div class=\"sheetHead\"><div><h2>访客</h2><p class=\"sub\">谁来逛过、留了什么话，都收在这里</p></div>\n      <button class=\"closeBtn\" data-close=\"visitorOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div class=\"panelTabs\" id=\"visitorTabs\">\n        <button data-vtab=\"visitors\" class=\"active\">访客动态</button>\n        <button data-vtab=\"friends\">好友</button>\n      </div>\n      <div id=\"visitorBody\"></div>\n    </div>\n  </div>\n\n  <!-- 布置 + 商店（院子商店 / 家具店 / 市场） -->\n  <div class=\"overlay\" id=\"decorateOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"布置与商店\">\n      <div class=\"sheetHead\"><div><h2 id=\"decorateTitle\">布置与商店</h2><p class=\"sub\" id=\"decorateSub\">院子设施和家具都能自己布置、买卖</p></div>\n      <button class=\"closeBtn\" data-close=\"decorateOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"homeValueBox\"></div>\n      <div class=\"panelTabs\" id=\"decorateTabs\">\n        <button data-dtab=\"arrange\" class=\"active\">布置</button>\n        <button data-dtab=\"yardShop\">院子商店</button>\n        <button data-dtab=\"furnitureShop\">家具店</button>\n        <button data-dtab=\"market\">市场</button>\n      </div>\n      <div id=\"decorateBody\"></div>\n    </div>\n  </div>\n\n  <!-- 邀请好友扩建菜地 -->\n  <div class=\"overlay\" id=\"inviteOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"邀请好友\">\n      <div class=\"sheetHead\"><div><h2>邀请好友 · 开菜地</h2><p class=\"sub\">好友来小镇安家，你们各得一块新菜地</p></div>\n      <button class=\"closeBtn\" data-close=\"inviteOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"inviteBody\"></div>\n    </div>\n  </div>\n\n  <!-- 会员权益（院子锁定半区 / 室内锁定半区 / 会员风格共用） -->\n  <div class=\"overlay\" id=\"membershipOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"开通会员\">\n      <div class=\"sheetHead\"><div><h2>开通会员</h2><p class=\"sub\" id=\"membershipSub\">解锁更大的家园</p></div>\n      <button class=\"closeBtn\" data-close=\"membershipOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"membershipBody\"></div>\n    </div>\n  </div>\n\n  <div id=\"fade\"></div>\n  <div id=\"loading\" aria-hidden=\"true\"><div><div class=\"spin\"></div>小镇加载中…</div></div>\n</div>";

  function mount(rootEl) {
    if (!rootEl) return null;
    if (rootEl.dataset.miaMounted === "1") return window.TownApp || null;
    rootEl.dataset.miaMounted = "1";
    rootEl.innerHTML = STAGE_HTML;
"use strict";
/* =====================================================================
   小镇 · 45° 等距视角 + 3D 黏土微缩美术（Canvas2D 纯前端壳子）
   - 全场景严格落在同一套 2:1 标准等距网格（倾角 26.565°）上：
     道路/路缘/广场/桥梁/水岸/围栏/地块/建筑底座全部网格对齐
   - 建筑/喷泉为等距角度黏土精灵（两立面 + 屋顶），地面为黏土颗粒纹理
   - 2.5D 遮挡：实体按地面接触点 (gx+gy) 排序，北侧被屋顶遮挡、南侧在前
   - 行走：A* 寻路，只走道路类地块，喷泉/草地/水面不可走
   对接真实业务：覆盖 window.TownApp.onXxx 回调即可；
   外部数据注入：window.TownApp.setState({ plots, players, myPlayer, myHome })
   小镇中心（默认出生点）：车站传送 onOpenStation()/onGoHome()/onSwitchZone(zoneId)；
   装饰功能统一接口 onOpenFeature(featureKey)，featureKey 取值：
   'wishing-tree' 许愿大树 | 'fishing' 湖畔钓鱼点 | 'stage' 露天舞台 |
   'market-stall' 市集摊位 | 'notice-board' 公告栏 | 'photo-spot' 合影点。
   目前均为装饰 + toast「功能即将开放」，真实功能想好后接 onOpenFeature 即可。
   家园（整体方案）：普通与会员地基同为整个岛面 34×34，普通另一半雾面
   锁定（不可布置/走入，点击弹会员权益），会员全开；庭院风格整套融合进
   院子（地面/步道/围栏/植物/装饰/水景），非会员默认田园小院，海边/樱花/
   森林为会员专享。初始青草地 + 可用半区一角的房子，外圈木栏杆、院门临路；
   房子、菜地、设施、树木、留言牌、邮箱、稻草人全部可移动（拖动网格吸附/
   占地碰撞/旋转/收回仓库，onMoveItem 含 house；普通只能摆可用半区），
   石头路可自铺青石板/汀步/木栈道并擦除（onPavePath）。菜地 12 块 = 初始4
   （在仓库）+ 星星解锁4 + 邀请好友解锁4，解锁后进仓库再摆；房子外观
   普通/会员一致，院子外面不显示任何房子锁定标识。锁定的一半只在房子
   里面显示：室内总轮廓同为 21.2×21.2，普通原有可用 15×15 完整不变、
   旁边扩建的一半（东+南 L 形）雾面围挡锁定（锁牌「开通会员解锁更大
   面积」，不可布置/走入，点击弹会员权益），会员整间扩大一倍全部开放
   多分区；楼梯是北拐角的窄 L 形黏土梯（转角平台+扶手）。地基另一半
   锁定（院子东半区）是院子的锁定，与房子室内锁定区分；家园值积分达标开放二楼；
   家具店分类/仓库/布置/家园值来源；市场可上架自己的家具/院子物品/作物
   （建议价为原价60%）、买邻居的、成交通知。回调 onEnterHome/onPlant/
   onHarvest/onBuyYardItem/onPlaceYardItem/onRotateYardItem/onStoreYardItem/
   onBuyFurniture/onPlaceFurniture/onListMarketItem/onBuyMarketItem/
   onMarketSold/onInviteFriend/onClaimInvitePlot/onEnterFloor/onMoveItem/
   onPavePath/onOpenMembership/onSwitchMembershipPreview 等；setState 可注入
   home { membership, theme, stars, invitedFriends, basket, pet, plots,
   visitors, layout/yardItems/yardLayouts, yardWarehouse, pathTiles,
   furniture/furnitureLayouts, furnitureWarehouse, market, floor,
   floor2Unlocked, floor2RequiredPoints }。
   ===================================================================== */
let visitState = null;   // T233 参观别人的新版家园（提前声明：初始状态构建时就会用到）
const TW = 64, TH = 32, GRID = 40;              // 2:1 标准等距 tile
const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const iso = (gx, gy, z) => ({ x: (gx - gy) * TW / 2, y: (gx + gy) * TH / 2 - (z || 0) * 30 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function hash(x, y, s) { let n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------------- 地块类型 ---------------- */
const WALKABLE = new Set(["road", "plaza", "sidewalk", "path", "driveway", "boardwalk", "bridge", "steps", "terrace", "apron", "parkgrass"]);
const TILE_COLORS = {
  grass: ["#79bd4f", "#77ba4d"], lawn: ["#8ccb5d", "#8ac95b"], petgrass: ["#84c65a", "#82c458"],
  road: ["#d8c096", "#d5bc92"], plaza: ["#ecd9ae", "#ead6ab"], sidewalk: ["#f0e2c0", "#eeddb9"],
  path: ["#e4d2a8", "#e0cda2"], driveway: ["#c0ae8d", "#b9a482"], apron: ["#e6d3ab", "#e1cda4"],
  steps: ["#d3ba8f", "#ceb589"], terrace: ["#e2d0aa", "#dec9a2"],
  boardwalk: ["#c08d58", "#bb8854"], bridge: ["#bd8a54", "#b88550"],
  seawall: ["#a8b0b4", "#a2aaae"], bank: ["#e0d0a4", "#dbc99e"],
  sand: ["#f2dfae", "#eed9a6"], water: ["#48b6d2", "#46b3cf"], stream: ["#4ab7a6", "#48b4a3"],
  pool: ["#4fc3e8", "#4bbde4"], flowerbed: ["#6cab48", "#6aa946"], reserved: ["#d8c9a6", "#d3c39c"],
  parkgrass: ["#8ccb5d", "#8ac95b"], track: ["#c9b18c", "#c2a982"]
};

/* ---------------- Mock 数据 ---------------- */
const ZONE_META = {
  center: { name: "小镇中心",   desc: "车站 · 草坪 · 湖畔 · 舞台市集", spawn: [19.5, 21.5], arrival: [19.5, 21.5], tag: "" },
  bay:    { name: "海景湾",     desc: "临海庄园 · 木栈道", spawn: [16.5, 15.5], arrival: [26.5, 20.5], tag: "第1区 · " },
  market: { name: "中心商业街", desc: "广场喷泉 · 公共场所", spawn: [19.5, 25.5], arrival: [20.5, 5.5], tag: "第2区 · " },
  forest: { name: "森林溪谷",   desc: "松林 · 小溪木桥", spawn: [14.5, 19.5], arrival: [35.5, 20.5], tag: "第3区 · " },
  hill:   { name: "山顶花园",   desc: "樱花大道 · 山顶庄园", spawn: [19.5, 15.5], arrival: [20.5, 34.5], tag: "第4区 · " }
};
const FEATURE_NAMES = { "wishing-tree": "许愿大树", "fishing": "湖畔钓鱼点", "stage": "露天舞台",
  "market-stall": "市集摊位", "notice-board": "公告栏", "photo-spot": "合影点" };
const ZONE_SHORT = { bay: "海", market: "商", forest: "溪", hill: "山" };
const plotCode = p => (p && ZONE_SHORT[p.zone] ? ZONE_SHORT[p.zone] : "") + "#" + (p ? p.id : "");
const PLOT_OWNERS = { 1:"WeiWei", 2:"linxiaoyu_nz", 3:"lxt", 4:"Oi", 5:"Ken", 7:"林小雨", 9:"Amy", 10:"Tom", 11:"Grace", 12:"Yuki",
  14:"Leo", 15:"Hana", 16:"Nora", 17:"Ben", 19:"Olivia", 20:"Emma", 21:"Lucas", 23:"Ava", 24:"Noah",
  25:"Maya", 27:"Ethan", 28:"Ruby", 30:"Jack" };   // #26/#29 待入住（森林溪谷北组团）
const VENUE_DEFS = [
  { key:"cafe",    name:"Qiqi 语言咖啡馆", desc:"点杯咖啡，和 Qiqi 聊聊今天的英语", color:"#e2725b", roof:"#b84a39" },
  { key:"shop",    name:"小镇商店",       desc:"金币换装扮、家具和宠物零食",       color:"#f2b04a", roof:"#c97b2d" },
  { key:"learn",   name:"职业学习中心",   desc:"面试、职场英语的系统课程",         color:"#5b8dd9", roof:"#3a5f9e" },
  { key:"arena",   name:"英语擂台",       desc:"和邻居组队闯关，比比谁说得溜",     color:"#9b6dd6", roof:"#6d449e" },
  { key:"petpark", name:"宠物公园",       desc:"带宠物来草坪上撒欢、交朋友",       color:"#58b368", roof:"#3d8a4c" },
  { key:"reserve1",name:"预留空地",       desc:"小镇新设施筹备中，敬请期待",       color:"#b8a888", roof:"#8f8163", reserved:true },
  { key:"reserve2",name:"预留空地",       desc:"小镇新设施筹备中，敬请期待",       color:"#b8a888", roof:"#8f8163", reserved:true }
];

/* ---------------- 街区布局（全部网格对齐） ----------------
   坐标系：gx 向东南（屏幕右下），gy 向西南（屏幕左下），北在上方。
   每块地 gateSide 指向临街一侧，院门落在该侧边中段的整格上。        */
function makeZone(id) {
  const tiles = Array.from({ length: GRID }, () => Array(GRID).fill("grass"));
  const z = { id, tiles, plots: [], venues: [], trees: [], lamps: [], portals: [], decor: [],
              features: [], blocked: new Set(), groundCanvas: null };
  const rect = (x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++)
    if (i >= 0 && j >= 0 && i < GRID && j < GRID) tiles[j][i] = t; };
  const plot = (pid, x, y, w, h, gateSide, vip) => {
    rect(x, y, w, h, "lawn");
    const p = { id: pid, zone: id, x, y, w, h, gateSide, vip: !!vip,
      occupied: pid in PLOT_OWNERS, owner: PLOT_OWNERS[pid] || null, variant: pid % 3 };
    if (id === "bay" && pid === 1) p.annualVip = true;   // 海#1 年费 VIP（SVIP）专用地块
    p.gate = gateOf(p);
    if (p.vip && gateSide === "W") {                   // 院门南移：与房门步道同轴
      const gateV = Math.floor(h / 2) + 2.5;
      p.gate.gy = y + gateV; p.gate.inY = y + Math.floor(gateV); p.gate.outY = p.gate.inY;
    }
    if (p.vip && gateSide === "E" && h >= 8) {         // #23 院门北移：正对东南立面房门（海景湾小地块保持居中）
      p.gate.gy = y + 5.5; p.gate.inY = y + 5; p.gate.outY = p.gate.inY;
    }
    z.plots.push(p); return p;
  };
  const venue = (def, x, y, w, h, gateSide) => {
    rect(x - 1, y - 1, w + 2, h + 2, "apron");            // 公建直接平贴石板，不留绿草方块
    const v = Object.assign({}, def, { zone: id, x, y, w, h, gateSide });
    v.gate = gateOf(v); z.venues.push(v); return v;
  };
  const pathTo = (p, len) => {                              // 院门外入户石阶 / 门前小路
    const g = p.gate;
    for (let i = 0; i < len; i++) {
      const tx = g.outX + g.dx * i, ty = g.outY + g.dy * i;
      if (tx >= 0 && ty >= 0 && tx < GRID && ty < GRID &&
          ["grass", "flowerbed", "lawn"].includes(tiles[ty][tx])) tiles[ty][tx] = "path";
    }
  };
  const driveway = (p, len) => {                            // VIP 院内石板车道（三格宽，轴线与院门中心重合）
    const g = p.gate;
    for (let i = 0; i < len; i++) for (let k = -1; k <= 1; k++) {
      const tx = g.inX - g.dx * i + (g.dy ? k : 0), ty = g.inY - g.dy * i + (g.dx ? k : 0);
      if (tx >= p.x && ty >= p.y && tx < p.x + p.w && ty < p.y + p.h) tiles[ty][tx] = "driveway";
    }
  };
  const drivewayOut = (p, len) => {                         // VIP 门前车道直连主路（与院内同轴同宽）
    const g = p.gate;
    for (let i = 0; i < len; i++) for (let k = -1; k <= 1; k++) {
      const tx = g.outX + g.dx * i + (g.dy ? k : 0), ty = g.outY + g.dy * i + (g.dx ? k : 0);
      if (tx >= 0 && ty >= 0 && tx < GRID && ty < GRID &&
          ["grass", "flowerbed", "lawn", "path", "sidewalk"].includes(tiles[ty][tx])) tiles[ty][tx] = "driveway";
    }
  };
  /* ---- 统一布局模板（四区同一套逻辑，主题不同）----
     十字主路分四区块；大地块锚点（VIP 庄园 / 公共场所 / 主题公园）
     占最优一侧整区块，普通住宅在对侧成排成组（共享前花园与路缘），
     其余条带全部做成花园 / 公园 / 绿篱 / 停车前庭，不留无用途空草。 */
  const quad = (x, y, w, h) => rect(x, y, w, h, "lawn");
  const garden = (x, y, w, h) => rect(x, y, w, h, "flowerbed");
  const park = (x, y, w, h) => {                            // 主题公园：花坛边框 + 十字园路 + 草坪野餐角
    rect(x, y, w, h, "lawn");
    rect(x, y, w, 1, "flowerbed"); rect(x, y + h - 1, w, 1, "flowerbed");
    rect(x, y, 1, h, "flowerbed"); rect(x + w - 1, y, 1, h, "flowerbed");
    if (w >= 12 && h >= 12) {
      rect(x + 2, y + 2, 3, 3, "flowerbed"); rect(x + w - 5, y + 2, 3, 3, "flowerbed");
      rect(x + 2, y + h - 5, 3, 3, "flowerbed"); rect(x + w - 5, y + h - 5, 3, 3, "flowerbed");
    }
    rect(x + Math.floor(w / 2), y, 1, h, "path");
    rect(x, y + Math.floor(h / 2), w, 1, "path");
    z.decor.push({ kind: "picnic", x: x + 3.4, y: y + h - 3.4 });
    z.decor.push({ kind: "planter", x: x + Math.floor(w / 2) + 1.5, y: y + Math.floor(h / 2) + 1.5 });
  };
  const gardenBlock = (x, y, w, h) => {                     // 区块边条花园 + 园路
    rect(x, y, w, h, "flowerbed");
    if (w >= h) rect(x, y + Math.floor(h / 2), w, 1, "path");
    else rect(x + Math.floor(w / 2), y, 1, h, "path");
  };
  const decorAt = (kind, x, y) => z.decor.push({ kind, x, y });
  const lampsAt = list => list.forEach(([x, y]) => z.lamps.push({ x, y }));
  const treeGrid = (x, y, w, h, dx, dy, type, s) => {       // 成行种植（避开地块/院门/园路/路灯）
    for (let gy = y; gy < y + h; gy += dy) for (let gx = x; gx < x + w; gx += dx) {
      const tx = Math.floor(gx), ty = Math.floor(gy), t = tiles[ty] && tiles[ty][tx];
      if (!["grass", "flowerbed", "lawn"].includes(t)) continue;
      if (z.plots.some(p => gx > p.x - 1.15 && gx < p.x + p.w + 1.15 && gy > p.y - 1.15 && gy < p.y + p.h + 1.15)) continue;
      if (z.venues.some(v => gx > v.x - 1.15 && gx < v.x + v.w + 1.15 && gy > v.y - 1.15 && gy < v.y + v.h + 1.15)) continue;
      if (z.features.some(f => gx > f.x - 1.15 && gx < f.x + f.w + 1.15 && gy > f.y - 1.15 && gy < f.y + f.h + 1.15)) continue;
      if ([...z.plots, ...z.venues].some(p => Math.hypot(p.gate.gx - gx, p.gate.gy - gy) < 3.4)) continue;
      if (z.portals.some(po => Math.hypot(po.x - gx, po.y - gy) < 3.6)) continue;
      if (id === "forest" && gx > 14.5 && gx < 25.5 && gy > 15.5 && gy < 24.5) continue;
      if (z.lamps.some(l => Math.hypot(l.x - gx, l.y - gy) < 1.8)) continue;
      if (z.decor.some(d => Math.hypot(d.x - gx, d.y - gy) < 1.8)) continue;
      if (z.trees.some(tr => Math.hypot(tr.x - gx, tr.y - gy) < 2.0)) continue;
      z.trees.push({ x: gx, y: gy, type, s: (s || 1) * (.9 + hash(gx, gy, 31) * .25) });
    }
  };
  /* 南侧住宅组团（hill/forest/market 共用）：西、东各一组，院门朝中央主路，
     共享前花园条带 + 后绿篱 + 组间花篱；rows=2 时地块更高（8×6→9×6） */
  const housingSouth = (ids, rows) => {
    garden(12, 23, 5, 16); garden(23, 23, 5, 16);           // 共享前花园
    garden(1, 23, 2, 16); garden(37, 23, 2, 16);            // 后绿篱
    garden(1, 23, 16, 2); garden(23, 23, 16, 2);            // 组团北花园带
    const ys = rows === 2 ? [25, 32] : [25, 30, 35];
    const hh = rows === 2 ? 6 : 4;
    ys.forEach((y, i) => {
      const a = plot(ids[i], 3, y, 9, hh, "E"); pathTo(a, 5);
      const b = plot(ids[rows + i], 28, y, 9, hh, "W"); pathTo(b, 5);
      if (i < ys.length - 1) { garden(3, y + hh, 9, 1); garden(28, y + hh, 9, 1); }
    });
    decorAt("planter", 14.5, 36.5); decorAt("planter", 25.5, 36.5);
  };
  const crossRoads = spine => {                             // 十字主路骨架（spine: road/steps/stream）
    if (spine === "stream") {
      rect(18, 0, 3, 40, "stream"); rect(17, 0, 1, 40, "bank"); rect(21, 0, 1, 40, "bank");
    } else {
      rect(18, 0, 4, 40, spine); rect(17, 0, 1, 40, "sidewalk"); rect(22, 0, 1, 40, "sidewalk");
    }
    rect(0, 18, 40, 4, "road");
    rect(0, 17, 17, 1, "sidewalk"); rect(23, 17, 17, 1, "sidewalk");
    rect(0, 22, 17, 1, "sidewalk"); rect(23, 22, 17, 1, "sidewalk");
    if (spine === "stream") rect(17, 18, 6, 4, "bridge");   // 木桥与石板路严格等宽（4 格）
    quad(1, 1, 16, 16); quad(23, 1, 16, 16); quad(1, 23, 16, 16); quad(23, 23, 16, 16);
  };

  if (id === "center") {
    /* 小镇中心：紧凑聚集区（核心 4–36，外围公园环收边），进镇默认落点。
       十字广场大道分四象限：西北车站（传送点）、东北露天舞台+市集、
       西南湖畔、东南中央草坪（许愿大树/喷泉/野餐/合影）。
       功能性元素先做装饰，统一走 onOpenFeature(featureKey) 接口。 */
    rect(18, 0, 4, 40, "plaza");                            // 南北广场大道
    rect(0, 18, 40, 4, "plaza");                            // 东西广场大道
    rect(16, 16, 8, 8, "plaza");                            // 中心广场（出生点）
    /* 西北：车站。站房足迹中心 (11,7.54)，立面与月台/轨道平行同轴 */
    quad(4, 4, 14, 14);
    garden(4, 4, 14, 1); garden(4, 4, 1, 13);
    rect(5, 4, 12, 8, "apron");                             // 站前石板坪（与站房地基同中心）
    rect(5, 11, 12, 2, "boardwalk");                        // 月台
    rect(5, 13, 12, 2, "track");                            // 轨道（不可走）
    rect(15, 13, 2, 2, "boardwalk");                        // 东平交道口
    rect(5, 13, 2, 2, "boardwalk");                         // 西平交道口
    rect(5, 15, 13, 2, "plaza");                            // 站前广场直连中央大道
    for (let j = 5; j < 11; j++) for (let i = 6; i < 16; i++) z.blocked.add(i + "," + j);
    decorAt("planter", 5.6, 15.6); decorAt("planter", 14.4, 15.6);
    decorAt("fox", 17.3, 15.7);                             // Qiqi 在站前迎客
    z.features.push({ key: "station", x: 5, y: 4, w: 12, h: 9,
      walk: [16.5, 15.5] });   // 站名牌已绘在立面上，不再叠标签
    z.features.push({ key: "notice-board", x: 15.7, y: 15.5, w: 2.2, h: 2.2,
      walk: [16.8, 17.5], at: [16.8, 16.4] });
    /* 东北：露天舞台 + 市集。舞台台口朝南（观众草坪），摊位沿南侧广场 */
    rect(22, 4, 14, 14, "parkgrass");
    garden(22, 4, 14, 1); garden(35, 4, 1, 13);
    rect(24, 4, 10, 9, "apron");                            // 舞台石板坪（与舞台地基同中心）
    for (let j = 6; j < 11; j++) for (let i = 25; i < 33; i++) z.blocked.add(i + "," + j);
    rect(23, 14, 12, 3, "plaza");                           // 市集广场
    rect(22, 17, 14, 1, "path");
    [["花市", 25.5], ["小吃", 29.5], ["手作", 33]].forEach(([label, sx]) => {
      z.decor.push({ kind: "stall", x: sx, y: 15.5, s: 1.18, label });
      z.features.push({ key: "market-stall", x: sx - 1.1, y: 14.4, w: 2.2, h: 2.2,
        walk: [sx, 17.5], label: sx === 29.5 ? "市集摊位" : null, labelAt: [sx, 15.5], labelZ: 3.4 });
    });
    z.features.push({ key: "stage", x: 25, y: 6, w: 8, h: 5,
      walk: [29.5, 12.5], label: "露天舞台", labelAt: [29, 8.5], labelZ: 5.6 });
    /* 四区方向牌（22.6,16.6，渲染层绘制）只作装饰指示：不注册 feature，
       不响应点击、不打开传送面板；只有点击车站建筑才跳转。 */
    /* 西南：湖畔。小湖+沙岸+木栈道钓鱼点，水边与草坪步道自然衔接 */
    rect(4, 22, 14, 14, "parkgrass");
    rect(4, 22, 14, 1, "path");                             // 北岸步道
    rect(16, 22, 2, 14, "path");                            // 东岸步道直连大道
    rect(4, 24, 12, 12, "sand");                            // 沙岸
    rect(5, 25, 10, 10, "water");                           // 小湖
    [[5, 25], [14, 25], [5, 34], [14, 34]].forEach(([cx2, cy2]) => tiles[cy2][cx2] = "sand");
    [[6, 25], [13, 25], [5, 26], [14, 26], [5, 33], [14, 33], [6, 34], [13, 34]]
      .forEach(([cx2, cy2]) => tiles[cy2][cx2] = "sand");   // 圆角湖岸
    rect(11, 29, 6, 2, "boardwalk");                        // 钓鱼木栈道伸入湖面
    decorAt("planter", 16.9, 33.5);
    z.features.push({ key: "fishing", x: 10.6, y: 28.4, w: 3.4, h: 3.2,
      walk: [12.5, 29.5], label: "湖畔钓鱼点", labelAt: [12.4, 29.5], labelZ: 2.6 });
    /* 东南：中央草坪。许愿大树+许愿喷泉+野餐垫+合影拱门，步道十字穿过 */
    rect(22, 22, 14, 14, "parkgrass");
    garden(22, 35, 14, 1); garden(35, 22, 1, 14);
    rect(27, 22, 1, 14, "path");                            // 草坪南北步道
    rect(22, 29, 14, 1, "path");                            // 草坪东西步道
    rect(23, 30, 4, 4, "plaza");                            // 喷泉石坪
    [[24, 31], [25, 31], [24, 32], [25, 32]].forEach(([cx2, cy2]) => z.blocked.add(cx2 + "," + cy2));
    z.blocked.add("28,26");                                 // 大树树干
    decorAt("picnic", 24.6, 25.4); decorAt("picnic", 31.8, 24.6);
    decorAt("planter", 23.4, 23.4); decorAt("planter", 33.6, 33.6);
    z.features.push({ key: "wishing-tree", x: 25.8, y: 23.8, w: 5.4, h: 5.2,
      walk: [27.5, 28.5], label: "许愿大树", labelAt: [28.5, 26.5], labelZ: 6.4 });
    z.features.push({ key: "photo-spot", x: 30.4, y: 30.2, w: 3.8, h: 3.8,
      walk: [32.3, 33.5], at: [32.3, 31.9], label: "合影点", labelAt: [32.3, 31.9], labelZ: 3.6 });
    lampsAt([[17.4, 17.4], [24.6, 17.4], [17.4, 22.6], [22.6, 22.6],
             [6.5, 16.5], [33.5, 12.5], [16.9, 30.5], [27.5, 34.5]]);
    z.blocked.add("16,16"); z.blocked.add("22,16"); z.blocked.add("32,31");
    /* 外围公园环：主题树木错落收边（大道出口自动留口），核心保持紧凑 */
    treeGrid(1.5, 1.5, 37, 2.2, 3.1, 2.2, "round", .95);
    treeGrid(1.5, 36.8, 37, 2.2, 3.1, 2.2, "cherry", .92);
    treeGrid(1.5, 4.5, 2.2, 31, 2.2, 3.4, "pine", .9);
    treeGrid(36.8, 4.5, 2.2, 31, 2.2, 3.4, "round", .92);
    treeGrid(4.5, 16.2, 12, 1.2, 3.4, 1.2, "round", .72);
    scatterTrees(z, 8, "round", 71);
  }
  if (id === "bay") {
    /* 锚点在东：#1/#2 临海大庄园（10×12）占东南/东北整区块；
       西侧只留 #3（北）/#4（南）两套 VIP，海景湾一共四套 VIP。 */
    rect(33, 0, 7, 40, "water"); rect(31, 0, 2, 40, "boardwalk"); rect(30, 0, 1, 40, "seawall");
    rect(15, 0, 4, 40, "road"); rect(14, 0, 1, 40, "sidewalk"); rect(19, 0, 1, 40, "sidewalk");
    rect(0, 18, 33, 4, "road");                             // 横街直达海边观景台（木栈道开口）
    rect(0, 17, 14, 1, "sidewalk"); rect(20, 17, 10, 1, "sidewalk");
    rect(0, 22, 14, 1, "sidewalk"); rect(20, 22, 10, 1, "sidewalk");
    quad(1, 1, 13, 16); quad(20, 1, 10, 16); quad(1, 23, 13, 16); quad(20, 23, 10, 16);
    garden(11, 1, 3, 16); garden(11, 23, 3, 16);            // 住宅共享前花园
    garden(1, 1, 1, 16); garden(1, 23, 1, 16);              // 后绿篱
    gardenBlock(1, 15, 13, 2); gardenBlock(1, 23, 13, 2);
    gardenBlock(20, 14, 10, 3); gardenBlock(20, 23, 10, 3); // 庄园海景花园带
    const v1 = plot(1, 20, 2, 10, 12, "W", true);
    const v2 = plot(2, 20, 26, 10, 12, "W", true);
    driveway(v1, 3); driveway(v2, 3); drivewayOut(v1, 2); drivewayOut(v2, 2);
    [[3, 2], [4, 25]].forEach(([pid, y]) => {
      const p = plot(pid, 1, y, 12, 12, "E", true);   // 西侧 #3/#4 与临海庄园同级大地块，房子同尺寸
      driveway(p, 4); drivewayOut(p, 3);
    });
    decorAt("planter", 12.5, 15.5); decorAt("planter", 12.5, 23.5);
    z.portals.push({ x: 29.2, y: 20, axis: "gx", to: "market", label: "中心商业街" });
    lampsAt([[19.5, 4.5], [19.5, 13.5], [19.5, 27.5], [19.5, 37.5],
             [14.5, 10.5], [14.5, 29.5], [7.5, 17.5], [10.5, 22.5]]);
    [3, 8, 16, 26, 31, 38].forEach(y => z.trees.push({ x: 30.5, y: y + .5, type: "palm", s: .72 }));
    treeGrid(1.5, 2.5, 12, 14, 3, 3.2, "round", .95);
    treeGrid(1.5, 24.5, 12, 14, 3, 3.2, "round", .95);
    treeGrid(21.5, 23.5, 8, 2.4, 2.8, 2.4, "palm", .68);
    scatterTrees(z, 26, "round", 11);
    /* #1 南侧花园带保持低矮开敞：移走前景大树/棕榈，
       院门—步道—房门轴线不再被树冠遮挡（只留长椅/花坛低景） */
    z.trees = z.trees.filter(t => !(t.x > 19.8 && t.x < 30.2 && t.y > 13.2 && t.y < 17.4));
    decorAt("planter", 27.5, 15.5);
  }
  if (id === "market") {
    /* 锚点在北：公共场所占北两区块（体量与 VIP 庄园同级）；
       住宅组团在南：#7–#9 / #10–#12 两组各 3 栋；中心广场喷泉。 */
    crossRoads("road");
    rect(15, 15, 11, 11, "plaza");                          // 中心石板广场（公建平贴，无绿草方块）
    for (let j = 18; j < 22; j++) for (let i = 18; i < 22; i++) z.blocked.add(i + "," + j); // 喷泉占位
    const V = k => VENUE_DEFS.find(v => v.key === k);
    venue(V("cafe"),    2, 2, 7, 7, "S");
    venue(V("shop"),    10, 2, 7, 7, "S");
    venue(V("learn"),   23, 2, 7, 7, "S");
    venue(V("arena"),   31, 2, 7, 7, "S");
    const pet = venue(V("petpark"), 2, 10, 7, 6, "E"); rect(2, 10, 7, 6, "petgrass");
    venue(V("reserve1"), 23, 10, 7, 6, "S"); rect(23, 10, 7, 6, "flowerbed");
    venue(V("reserve2"), 31, 10, 7, 6, "S"); rect(31, 10, 7, 6, "flowerbed");
    park(10, 10, 5, 6);                                     // 西北小公园（与宠物公园相邻）
    rect(1, 9, 16, 1, "path"); rect(23, 9, 16, 1, "path");  // 场所前步行街
    rect(9, 13, 6, 1, "path");                              // 宠物公园入园路直达广场
    rect(23, 16, 16, 1, "path"); rect(1, 16, 14, 1, "path");
    housingSouth([7, 8, 9, 10, 11, 12], 3);
    decorAt("planter", 11.5, 11.5);

    decorAt("stall", 16.5, 16.5); decorAt("stall", 23.5, 23.5);
    z.decor.push({ kind: "umbrella", x: 23.5, y: 16.5, color: "#ff8fab" });
    z.decor.push({ kind: "umbrella", x: 16.5, y: 23.5, color: "#5cc8ee" });
    z.portals.push({ x: 20, y: 3.4, axis: "gy", to: "forest", label: "森林溪谷" });
    lampsAt([[17.5, 11.5], [22.5, 11.5], [17.5, 25.5], [22.5, 29.5],
             [17.5, 34.5], [4.5, 17.5], [35.5, 22.5], [13.5, 22.5]]);
    treeGrid(1.5, 1.5, 15, 15, 4.2, 4.2, "round", .88);
    treeGrid(23.5, 1.5, 15, 15, 4.2, 4.2, "round", .88);
    treeGrid(13.5, 24.5, 3, 14, 3, 4.8, "round", .8);
    treeGrid(24.5, 24.5, 3, 14, 3, 4.8, "round", .8);
    scatterTrees(z, 10, "round", 23);
  }
  if (id === "forest") {
    /* 住宅组团南北对称：南 #13–#15 / #16–#18，北 #25–#27 / #28–#30（原两片松林空地），
       每组 3 栋沿溪成排、共享前花园与路缘，溪流为中央脊，木桥连通两岸。 */
    crossRoads("stream");
    /* 北组团（与南组团同模板镜像）：共享前花园 + 后绿篱 + 组间花篱 */
    garden(12, 1, 5, 16); garden(23, 1, 5, 16);
    garden(1, 1, 2, 16); garden(37, 1, 2, 16);
    garden(1, 1, 16, 1); garden(23, 1, 16, 1);
    garden(1, 16, 16, 1); garden(23, 16, 16, 1);
    [2, 7, 12].forEach((y, i) => {
      const a = plot(25 + i, 3, y, 9, 4, "E"); pathTo(a, 5);
      const b = plot(28 + i, 28, y, 9, 4, "W"); pathTo(b, 5);
      if (i < 2) { garden(3, y + 4, 9, 1); garden(28, y + 4, 9, 1); }
    });
    decorAt("planter", 14.5, 1.5); decorAt("planter", 25.5, 1.5);
    housingSouth([13, 14, 15, 16, 17, 18], 3);
    z.decor.forEach(d => {
      if (d.kind !== "bench") return;
      if (Math.abs(d.x - 14.5) < .01 && Math.abs(d.y - 24.5) < .01) { d.x = 13.6; d.y = 26.6; }
      if (Math.abs(d.x - 25.5) < .01 && Math.abs(d.y - 24.5) < .01) { d.x = 26.4; d.y = 26.6; }
    });
    rect(16, 1, 1, 16, "path"); rect(23, 1, 1, 16, "path");   // 沿溪步道（北）连通各院门与横街
    rect(16, 22, 1, 17, "path"); rect(23, 22, 1, 17, "path"); // 沿溪步道（南）
    z.portals.push({ x: 37.2, y: 20, axis: "gx", to: "hill", label: "山顶花园" });
    lampsAt([[8.5, 17.5], [13.5, 22.5], [26.5, 17.5], [31.5, 22.5],
             [15.5, 29.5], [24.5, 34.5], [15.5, 6.5], [24.5, 11.5]]);
    treeGrid(13.5, 2.5, 2, 14, 2, 4.8, "pine", .85);
    treeGrid(24.5, 2.5, 2, 14, 2, 4.8, "pine", .85);
    treeGrid(1.5, 2.5, 2, 14, 2, 4.2, "pine", .9);
    treeGrid(37.5, 2.5, 2, 14, 2, 4.2, "pine", .9);
    treeGrid(13.5, 24.5, 3, 14, 3, 4.8, "pine", .85);
    treeGrid(24.5, 24.5, 3, 14, 3, 4.8, "pine", .85);
    treeGrid(1.5, 24.5, 2, 14, 2, 4.2, "pine", .9);
    treeGrid(37.5, 24.5, 2, 14, 2, 4.2, "pine", .9);
    scatterTrees(z, 10, "pine", 37);
  }
  if (id === "hill") {
    /* 锚点在北：#23/#24 山顶大庄园（12×11）占北两区块；
       住宅组团在南：#19#20 / #21#22 两组（9×6），樱花大道为中央脊。 */
    crossRoads("steps");
    garden(14, 1, 3, 16); garden(23, 1, 3, 16);             // 庄园前花园
    garden(1, 1, 1, 16); garden(38, 1, 1, 16);              // 后绿篱
    gardenBlock(1, 13, 16, 4); gardenBlock(23, 13, 16, 4);  // 庄园南花园带
    const v23 = plot(23, 2, 2, 12, 11, "E", true);
    const v24 = plot(24, 26, 2, 12, 11, "W", true);
    driveway(v23, 4); driveway(v24, 4); drivewayOut(v23, 4); drivewayOut(v24, 4);
    housingSouth([19, 20, 21, 22], 2);
    z.portals.push({ x: 20, y: 36.8, axis: "gy", to: "bay", label: "海景湾" });
    lampsAt([[17.5, 14.5], [22.5, 11.5], [17.5, 25.5], [22.5, 31.5],
             [8.5, 17.5], [31.5, 22.5]]);
    [4, 10, 24, 31].forEach(y =>                            // 樱花列阵（避开院门车道与传送门）
      z.trees.push({ x: 16.5, y: y + .5, type: "cherry", s: .92 }));
    [4, 13, 24, 31].forEach(y =>
      z.trees.push({ x: 23.5, y: y + .5, type: "cherry", s: .92 }));
    treeGrid(1.5, 1.5, 15, 15, 4.1, 4.1, "cherry", .9);
    treeGrid(23.5, 1.5, 15, 15, 4.1, 4.1, "cherry", .9);
    treeGrid(13.5, 24.5, 3, 14, 3, 4.8, "cherry", .8);
    treeGrid(24.5, 24.5, 3, 14, 3, 4.8, "cherry", .8);
    scatterTrees(z, 10, "cherry", 53);
    z.trees = z.trees.filter(t => Math.hypot(t.x - 20, t.y - 36.8) > 3.6);
  }
  /* 岛缘绿篱带：外圈空草全部收边（道路/水面开口保留） */
  for (let i = 0; i < GRID; i++) {
    if (tiles[0][i] === "grass") tiles[0][i] = "flowerbed";
    if (tiles[GRID - 1][i] === "grass") tiles[GRID - 1][i] = "flowerbed";
    if (tiles[i][0] === "grass") tiles[i][0] = "flowerbed";
    if (tiles[i][GRID - 1] === "grass") tiles[i][GRID - 1] = "flowerbed";
  }
  /* ---- 外围一圈主题树木/灌木：沿岛缘错落种植遮住生硬切边 ----
     北/西（背面）树大、探出轮廓柔化岛缘；南/东（前面）树小灌木为主，
     不压房子院门车道；道路/水面出口与传送门附近自动留口；
     全部在网格外 rim 上，不进寻路格、不挡点击。 */
  {
    const theme = { center: ["round", "cherry"], bay: ["palm", "round"], market: ["round", "round"],
                    forest: ["pine", "pine"], hill: ["cherry", "round"] }[id];
    const openingTile = t => ["road", "sidewalk", "path", "driveway", "boardwalk",
      "seawall", "water", "stream", "bridge", "steps", "plaza"].includes(t);
    const edgeTile = (gx, gy) =>
      tiles[clamp(Math.floor(gy), 0, GRID - 1)][clamp(Math.floor(gx), 0, GRID - 1)];
    const clearOf = (gx, gy) =>
      !openingTile(edgeTile(gx, gy)) &&
      z.portals.every(po => Math.hypot(po.x - gx, po.y - gy) > 3.4) &&
      [...z.plots, ...z.venues].every(p => Math.hypot(p.gate.gx - gx, p.gate.gy - gy) > 3.6) &&
      z.trees.every(t => Math.hypot(t.x - gx, t.y - gy) > 1.75);
    for (let side = 0; side < 4; side++) {              // 0北 1东 2南 3西
      const front = side === 1 || side === 2;
      let t = -0.6 + hash(side, 7, 171) * 1.4;
      while (t < GRID + 0.6) {
        const h1 = hash(Math.round(t * 3), side * 13, 172);
        const off = (front ? 1.25 : 1.0) + h1 * .8;     // 内外错落
        const gx = side === 1 ? GRID + off : side === 3 ? -off : t;
        const gy = side === 0 ? -off : side === 2 ? GRID + off : t;
        if (clearOf(gx, gy)) {
          if (h1 > .78) {                               // 间隔灌木/花丛
            z.decor.push({ kind: "bush", x: gx, y: gy, s: .8 + h1 * .7 });
          } else {
            const type = theme[hash(Math.round(t * 5), side, 173) > (id === "bay" ? .42 : .3) ? 0 : 1];
            z.trees.push({ x: gx, y: gy, type,
              s: front ? .6 + h1 * .3 : .85 + h1 * .38 });
          }
        }
        t += 2.3 + hash(Math.round(t * 7), side * 3, 174) * 1.7;   // 间距自然不排队
      }
      /* 第二排低灌木贴草坡唇边，与绿篱融合（前面为主，背面稀疏） */
      let t2 = .4 + hash(side, 11, 175) * 1.2;
      while (t2 < GRID - .2) {
        const h2 = hash(Math.round(t2 * 4), side * 17, 176);
        const off = .62 + h2 * .3;
        const gx = side === 1 ? GRID + off : side === 3 ? -off : t2;
        const gy = side === 0 ? -off : side === 2 ? GRID + off : t2;
        if ((front || h2 > .45) && clearOf(gx, gy))
          z.decor.push({ kind: "bush", x: gx, y: gy, s: .55 + h2 * .6 });
        t2 += 1.9 + hash(Math.round(t2 * 6), side, 177) * 1.5;
      }
    }
  }
  /* 路灯/家具所在格不可走（避免穿模），且已避开所有院门正前方 */
  z.lamps.forEach(l => z.blocked.add(Math.floor(l.x) + "," + Math.floor(l.y)));
  z.portals.forEach(po => portalPosts(po).forEach(([px, py]) =>
    z.blocked.add(Math.floor(px) + "," + Math.floor(py))));
  z.decor.forEach(d => { if (d.kind !== "picnic") z.blocked.add(Math.floor(d.x) + "," + Math.floor(d.y)); });
  return z;
}
function portalPosts(po) {           // 两柱落在道路两侧路缘，拱跨主路
  return po.axis === "gx" ? [[po.x, po.y - 2.5], [po.x, po.y + 2.5]]
                          : [[po.x - 2.5, po.y], [po.x + 2.5, po.y]];
}
function gateOf(p) {
  const midX = p.x + Math.floor(p.w / 2), midY = p.y + Math.floor(p.h / 2);
  if (p.gateSide === "E") return { gx: p.x + p.w, gy: midY + .5, inX: p.x + p.w - 1, inY: midY, outX: p.x + p.w, outY: midY, dx: 1, dy: 0 };
  if (p.gateSide === "W") return { gx: p.x, gy: midY + .5, inX: p.x, inY: midY, outX: p.x - 1, outY: midY, dx: -1, dy: 0 };
  if (p.gateSide === "S") return { gx: midX + .5, gy: p.y + p.h, inX: midX, inY: p.y + p.h - 1, outX: midX, outY: p.y + p.h, dx: 0, dy: 1 };
  return { gx: midX + .5, gy: p.y, inX: midX, inY: p.y, outX: midX, outY: p.y - 1, dx: 0, dy: -1 };
}
function scatterTrees(z, count, type, seed) {
  const rnd = mulberry(seed * 7919 + 13);
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 40) {
    const x = 1 + Math.floor(rnd() * (GRID - 2)), y = 1 + Math.floor(rnd() * (GRID - 2));
    const t = z.tiles[y][x];
    if (t !== "grass" && t !== "flowerbed" && t !== "lawn") continue;
    if ([...z.plots, ...z.venues].some(p => Math.hypot(p.gate.gx - x - .5, p.gate.gy - y - .5) < 3.4)) continue;
    if (z.lamps.some(l => Math.hypot(l.x - x - .5, l.y - y - .5) < 1.8)) continue;
    if (z.decor.some(d => Math.hypot(d.x - x - .5, d.y - y - .5) < 1.8)) continue;
    if (z.plots.some(p => x >= p.x - 2 && x < p.x + p.w + 2 && y >= p.y - 2 && y < p.y + p.h + 2)) continue;
    if (z.venues.some(v => x >= v.x - 2 && x < v.x + v.w + 2 && y >= v.y - 2 && y < v.y + v.h + 2)) continue;
    if (z.features.some(f => x >= f.x - 1 && x < f.x + f.w + 1 && y >= f.y - 1 && y < f.y + f.h + 1)) continue;
    if (z.id === "forest" && x > 14 && x < 26 && y > 15 && y < 25) continue;
    if (z.trees.some(tr => Math.abs(tr.x - x - .5) < 1.9 && Math.abs(tr.y - y - .5) < 1.9)) continue;
    if (z.portals.some(po => Math.hypot(po.x - x - .5, po.y - y - .5) < 3.6)) continue;
    z.trees.push({ x: x + .5, y: y + .5, type, s: .78 + rnd() * .3 });
    placed++;
  }
}
const ZONES = { center: makeZone("center"), bay: makeZone("bay"), market: makeZone("market"),
                forest: makeZone("forest"), hill: makeZone("hill") };
const ALL_PLOTS = Object.values(ZONES).flatMap(z => z.plots);

/* ---------------- 玩家（Mock，可由 setState 注入） ---------------- */
/* ---------------- 家园 Mock 数据（可由 setState.home 注入） ---------------- */
const SEEDS = {
  strawberry: { word: "strawberry", cn: "草莓", growSec: 1200, price: 5, sell: 5, yield: 3, color: "#e63950", leaf: "#3f9e4d" },
  lettuce: { word: "lettuce", cn: "生菜", growSec: 1500, price: 6, sell: 6, yield: 3, color: "#a6cf4b", leaf: "#65a644", customArt: true },
  carrot: { word: "carrot", cn: "胡萝卜", growSec: 1800, price: 6, sell: 5, yield: 4, color: "#f28c28", leaf: "#58b368" },
  tomato: { word: "tomato", cn: "番茄", growSec: 2400, price: 6, sell: 7, yield: 3, color: "#e85d4a", leaf: "#4e9e52" },
  corn: { word: "corn", cn: "玉米", growSec: 3000, price: 7, sell: 12, yield: 2, color: "#ffd34e", leaf: "#73ad43", customArt: true },
  sunflower: { word: "sunflower", cn: "向日葵", growSec: 3600, price: 8, sell: 13, yield: 2, color: "#ffc93c", leaf: "#4e9e52" },
  pea: { word: "pea", cn: "豌豆", growSec: 4500, price: 8, sell: 9, yield: 3, color: "#7fb33e", leaf: "#5d9a3a", customArt: true },
  onion: { word: "onion", cn: "洋葱", growSec: 5400, price: 9, sell: 10, yield: 3, color: "#e0a24a", leaf: "#6aa84f", customArt: true },
  blueberry: { word: "blueberry", cn: "蓝莓", growSec: 7200, price: 10, sell: 11, yield: 3, color: "#5b6dd6", leaf: "#3d8a4c" },
  potato: { word: "potato", cn: "土豆", growSec: 9000, price: 11, sell: 12, yield: 3, color: "#c9a063", leaf: "#6f9e45", customArt: true },
  cucumber: { word: "cucumber", cn: "黄瓜", growSec: 10800, price: 12, sell: 13, yield: 3, color: "#4f8f3a", leaf: "#5d9a3a", customArt: true },
  grape: { word: "grape", cn: "葡萄", growSec: 14400, price: 13, sell: 14, yield: 3, color: "#9b72cc", leaf: "#729f50", customArt: true, overnight: true },
  eggplant: { word: "eggplant", cn: "茄子", growSec: 18000, price: 14, sell: 22, yield: 2, color: "#5b2d82", leaf: "#6f9e45", customArt: true, overnight: true },
  pumpkin: { word: "pumpkin", cn: "南瓜", growSec: 21600, price: 15, sell: 24, yield: 2, color: "#e8762d", leaf: "#3f9e4d", overnight: true },
  chili: { word: "chili", cn: "辣椒", growSec: 25200, price: 16, sell: 17, yield: 3, color: "#d9362b", leaf: "#5d9a3a", customArt: true, overnight: true },
  cabbage: { word: "cabbage", cn: "白菜", growSec: 28800, price: 17, sell: 28, yield: 2, color: "#9ccb5a", leaf: "#6fae45", customArt: true, overnight: true },
  watermelon: { word: "watermelon", cn: "西瓜", growSec: 36000, price: 19, sell: 31, yield: 2, color: "#68b954", leaf: "#519e52", customArt: true, overnight: true },
  mushroom: { word: "mushroom", cn: "蘑菇", growSec: 43200, price: 21, sell: 33, yield: 2, color: "#b98a5a", leaf: "#8a6a45", customArt: true, overnight: true },
  nightpea: { word: "nightpea", cn: "夜豌豆", growSec: 50400, price: 22, sell: 71, yield: 1, color: "#6d8f4e", leaf: "#3f9e4d", sprite: "tomato", overnight: true },
  pineapple: { word: "pineapple", cn: "菠萝", growSec: 57600, price: 23, sell: 75, yield: 1, color: "#e0a526", leaf: "#5d9a3a", customArt: true, overnight: true },
  cherry: { word: "cherry", cn: "樱桃", growSec: 64800, price: 24, sell: 79, yield: 1, color: "#e95862", leaf: "#6da94f", customArt: true, overnight: true },
  peach: { word: "peach", cn: "桃子", growSec: 72000, price: 25, sell: 83, yield: 1, color: "#f4a07a", leaf: "#6da94f", customArt: true, overnight: true },
  moonmelon: { word: "moonmelon", cn: "月瓜", growSec: 79200, price: 26, sell: 86, yield: 1, color: "#c9b36a", leaf: "#3f9e4d", sprite: "pumpkin", overnight: true },
  starberry: { word: "starberry", cn: "星光莓", growSec: 86400, price: 28, sell: 91, yield: 1, color: "#a68de5", leaf: "#4d9d88", customArt: true, overnight: true },
  kumquat: { word: "kumquat", cn: "金桔", growSec: 2700, price: 13, sell: 41, yield: 1, color: "#f2a12b", leaf: "#6da94f", customArt: true, member: true },
  dragonfruit: { word: "dragonfruit", cn: "火龙果", growSec: 10800, price: 21, sell: 68, yield: 1, color: "#e0357f", leaf: "#6f9e45", customArt: true, member: true },
  crystalberry: { word: "crystalberry", cn: "水晶莓", growSec: 28800, price: 31, sell: 99, yield: 1, color: "#4fc3e8", leaf: "#6f9e45", customArt: true, overnight: true, member: true },
  rainbowfruit: { word: "rainbowfruit", cn: "彩虹果", growSec: 57600, price: 41, sell: 132, yield: 1, color: "#e86ab0", leaf: "#6f9e45", customArt: true, overnight: true, member: true },
  auroralotus: { word: "auroralotus", cn: "星辉莲", growSec: 86400, price: 50, sell: 160, yield: 1, color: "#f29ac2", leaf: "#6f9e45", customArt: true, overnight: true, member: true }
};
const HOME_THEMES = {
  chinese: { name: "田园小院", desc: "青石小径、绿树繁花与暖光庭院灯", tree: "pine", tree2: "round",
             memberOnly: false, tint: "rgba(72,128,92,.10)", path: "#9db8a4",
             fence: ["#6d4a2f", "#8a5a3b", "#c94f3d"],
             swatch: "linear-gradient(160deg,#e8dcc2 0 30%,#9db8a4 30% 55%,#5da843 55%)" },
};
/* 家具目录：分类购买 -> 进仓库 -> 布置到一楼/二楼；value 为家园值加成 */
const FURNITURE_CATALOG = [
  { kind: "sofa", name: "云朵沙发", cat: "客厅", price: 300, value: 180, color: "#7fb8d9" },
  { kind: "tv", name: "小镇电视", cat: "客厅", price: 340, value: 190, color: "#33586b" },
  { kind: "table", name: "圆木茶几", cat: "客厅", price: 80, value: 80, color: "#c99a63" },
  { kind: "rug", name: "海浪地毯", cat: "客厅", price: 120, value: 90, color: "#9fd8e8" },
  { kind: "dining", name: "餐桌椅", cat: "客厅", price: 180, value: 130, color: "#c98d54" },
  { kind: "kitchen", name: "小厨房", cat: "客厅", price: 400, value: 200, color: "#7ed6a5" },
  { kind: "bed", name: "午睡小床", cat: "卧室", price: 380, value: 210, color: "#ff9ec4" },
  { kind: "wardrobe", name: "衣柜", cat: "卧室", price: 260, value: 170, color: "#b98a58" },
  { kind: "mirror", name: "穿衣镜", cat: "卧室", price: 90, value: 85, color: "#bfe9f7" },
  { kind: "bookshelf", name: "单词书架", cat: "学习", price: 200, value: 150, color: "#b98a58" },
  { kind: "desk", name: "学习书桌", cat: "学习", price: 160, value: 140, color: "#a8743f" },
  { kind: "chair", name: "阅读椅", cat: "学习", price: 60, value: 70, color: "#e8b4c8" },
  { kind: "piano", name: "小钢琴", cat: "学习", price: 620, value: 260, color: "#3a3a44" },
  { kind: "plant", name: "龟背竹", cat: "装饰", price: 45, value: 60, color: "#3f9e4d" },
  { kind: "lamp", name: "暖光落地灯", cat: "装饰", price: 70, value: 75, color: "#ffc93c" },
  { kind: "cattree", name: "宠物爬架", cat: "宠物", price: 110, value: 95, color: "#e8b4c8" },
  { kind: "toybox", name: "宠物玩具箱", cat: "宠物", price: 55, value: 65, color: "#ffb03a" },
  /* t268: 会员家具（会员才能购买；买过后会员到期也保留、可继续摆放） */
  { kind: "canopybed", name: "公主帷幔大床", cat: "会员", price: 880, value: 360, color: "#e8a0b0", memberOnly: true },
  { kind: "fireplace", name: "大理石壁炉", cat: "会员", price: 720, value: 320, color: "#e6e2dc", memberOnly: true },
  { kind: "aquarium", name: "景观鱼缸", cat: "会员", price: 640, value: 300, color: "#7fc6d9", memberOnly: true },
  { kind: "harp", name: "金色竖琴", cat: "会员", price: 860, value: 350, color: "#d4af37", memberOnly: true },
  { kind: "grandbookcase", name: "典藏大书柜", cat: "会员", price: 780, value: 340, color: "#6b4430", memberOnly: true },
  { kind: "chandelier", name: "水晶吊灯", cat: "会员", price: 690, value: 310, color: "#d4af37", memberOnly: true },
  { kind: "gamingdesk", name: "电竞桌", cat: "会员", price: 960, value: 380, color: "#3a3a44", memberOnly: true },
  { kind: "throne", name: "皇家丝绒宝座", cat: "会员", price: 1100, value: 420, color: "#6d3fa0", memberOnly: true }
];
const FURNITURE_CATS = ["全部", "客厅", "卧室", "学习", "装饰", "宠物", "会员"];
/* 院子物品目录：分类购买 -> 进仓库 -> 布置进院子（网格吸附/旋转/收回）。
   memberOnly 物品只能摆进会员院子；w/d 为占地（格），与地面对齐。 */
const YARD_CATALOG = [
  { kind: "bench", name: "长椅", cat: "休闲", price: 75, value: 70, color: "#c99a63", w: 2, d: 1 },
  { kind: "swing", name: "秋千", cat: "休闲", price: 220, value: 140, color: "#e8b4c8", w: 3.2, d: 1.6 },
  { kind: "picnic", name: "野餐垫", cat: "休闲", price: 60, value: 60, color: "#ff9ec4", w: 2.6, d: 2 },
  { kind: "hammock", name: "吊床", cat: "休闲", price: 160, value: 110, color: "#5cc8ee", w: 3.2, d: 1.6 },
  { kind: "bbq", name: "烧烤架", cat: "休闲", price: 140, value: 100, color: "#e2725b", w: 1.8, d: 1.4 },
  { kind: "gazebo", name: "凉亭", cat: "景观", price: 480, value: 230, color: "#b98a58", w: 3.4, d: 3.4, memberOnly: true },
  { kind: "fountain", name: "小喷泉", cat: "景观", price: 380, value: 200, color: "#63cdf0", w: 2.6, d: 2.6, memberOnly: true },
  { kind: "pool", name: "泳池", cat: "景观", price: 720, value: 330, color: "#4fc3e8", w: 4.6, d: 3.4, memberOnly: true },
  { kind: "flowerbed", name: "花坛", cat: "景观", price: 90, value: 80, color: "#ff8fab", w: 2.4, d: 1.2 },
  { kind: "wishtree", name: "许愿树", cat: "景观", price: 320, value: 190, color: "#58b368", w: 1.8, d: 1.8, memberOnly: true },
  { kind: "arch", name: "花拱门", cat: "景观", price: 190, value: 120, color: "#ffb7d5", w: 2.6, d: 1 },
  { kind: "tree-round", name: "圆冠树", cat: "景观", price: 100, value: 85, color: "#58b368", w: 1.8, d: 1.8 },
  { kind: "tree-cherry", name: "樱花树", cat: "景观", price: 170, value: 110, color: "#ffb7d5", w: 1.8, d: 1.8 },
  { kind: "tree-palm", name: "棕榈树", cat: "景观", price: 140, value: 100, color: "#3da35d", w: 1.8, d: 1.8 },
  { kind: "yardlamp", name: "庭院灯", cat: "灯光", price: 50, value: 55, color: "#ffc93c", w: .9, d: .9 },
  { kind: "lights", name: "灯串", cat: "灯光", price: 120, value: 90, color: "#ffd166", w: 4, d: 1 },
  { kind: "pethouse", name: "宠物屋", cat: "宠物", price: 180, value: 120, color: "#e2725b", w: 1.8, d: 1.8 },
  { kind: "snowman", name: "雪人", cat: "季节", price: 80, value: 75, color: "#eaf6fb", w: 1.4, d: 1.4 },
  { kind: "pumpkin", name: "南瓜灯", cat: "季节", price: 65, value: 65, color: "#f28c28", w: 1.3, d: 1.3 },
  { kind: "teaset", name: "花园茶座", cat: "休闲", price: 150, value: 105, color: "#c99a63", w: 2.6, d: 2.2 },
  { kind: "eggchair", name: "吊篮椅", cat: "休闲", price: 210, value: 135, color: "#c99a63", w: 1.8, d: 1.8 },
  { kind: "tent", name: "露营帐篷", cat: "休闲", price: 230, value: 145, color: "#e8b4c8", w: 2.8, d: 2.6 },
  { kind: "firepit", name: "篝火石圈", cat: "休闲", price: 170, value: 115, color: "#e2725b", w: 3.2, d: 1.8 },
  { kind: "flowercart", name: "鲜花推车", cat: "景观", price: 160, value: 110, color: "#b98a58", w: 2.4, d: 1.5 },
  { kind: "birdbath", name: "鸟浴池", cat: "景观", price: 110, value: 85, color: "#bfe9f7", w: 1.4, d: 1.4 },
  { kind: "windmill", name: "风车摆件", cat: "景观", price: 260, value: 160, color: "#e2725b", w: 1.8, d: 1.8 },
  { kind: "stonelantern", name: "日式石灯笼", cat: "灯光", price: 95, value: 80, color: "#ffc93c", w: 1, d: 1 },
  { kind: "greenhouse", name: "法式玻璃花房", cat: "景观", price: 680, value: 320, color: "#f3e6cf", w: 3.4, d: 2.8, memberOnly: true },
  { kind: "hottub", name: "露天按摩温泉池", cat: "休闲", price: 620, value: 300, color: "#63cdf0", w: 3.2, d: 2.8, memberOnly: true },
  { kind: "marblefountain", name: "天使雕像喷泉", cat: "景观", price: 580, value: 280, color: "#f3e6cf", w: 2.8, d: 2.8, memberOnly: true },
  { kind: "gardenbar", name: "庭院香槟吧台", cat: "休闲", price: 520, value: 250, color: "#e8c9a0", w: 3.2, d: 2.2, memberOnly: true },
  { kind: "cabana", name: "度假纱幔躺床", cat: "休闲", price: 480, value: 230, color: "#f6efe2", w: 3.0, d: 2.6, memberOnly: true },
  { kind: "goldlamp", name: "欧式镀金双头灯", cat: "灯光", price: 360, value: 180, color: "#d4a84b", w: 1.2, d: 1.2, memberOnly: true },
  /* t268: 新会员庭院装饰 */
  { kind: "sakurabench", name: "樱花树下长椅", cat: "会员", price: 560, value: 260, color: "#ffb7d5", w: 2.6, d: 2.4, memberOnly: true },
  { kind: "carousel", name: "梦幻旋转木马", cat: "会员", price: 1180, value: 460, color: "#ffb7d5", w: 3.6, d: 3.6, memberOnly: true },
  { kind: "lanternpath", name: "灯笼小径", cat: "会员", price: 480, value: 230, color: "#ffc93c", w: 3.6, d: 2.4, memberOnly: true },
  { kind: "wishingwell", name: "花园许愿井", cat: "会员", price: 520, value: 240, color: "#b98a58", w: 2.2, d: 2.2, memberOnly: true },
  { kind: "koipond", name: "锦鲤池", cat: "会员", price: 740, value: 330, color: "#63cdf0", w: 3.2, d: 2.8, memberOnly: true },
  { kind: "parasolset", name: "阳伞花园茶座", cat: "会员", price: 620, value: 290, color: "#f6efe2", w: 3.0, d: 2.6, memberOnly: true },
  { kind: "roseswing", name: "玫瑰秋千", cat: "会员", price: 680, value: 310, color: "#ff8fab", w: 3.0, d: 2.4, memberOnly: true }
];
const YARD_CATS = ["全部", "休闲", "景观", "灯光", "宠物", "季节", "会员"];
const yardCatalogItem = kind => YARD_CATALOG.find(i => i.kind === kind);
const furnitureCatalogItem = kind => FURNITURE_CATALOG.find(i => i.kind === kind);
const state = {
  scene: "town",                                      // town | home | cottage
  zone: "center", coins: 0,
  districtNo: 1,
  myPlotId: null,
  showUnhomedPrompt: false,
  myHome: { zoneId: "bay", plotId: null },            // 回家目标（setState 可注入）
  home: {
    membership: "normal",          // normal 普通（同地基锁半区）| member 会员（全开）
    theme: "chinese", stars: 0, invitedFriends: 0,
    basket: [{ seedKey: "strawberry", count: 1 }],
    focus: [20, 20], todayDismissed: false, decorateMode: false,
    paveMode: false, paveTool: "slab",
    /* T243: 初始院子不预置石头路，只留草地、房子和栏杆；用户自铺的照常保留 */
    pathTiles: {
      normal: {},
      member: {}
    },
    selectedFurniture: null, selectedItem: null, seedPlotIndex: null,
    visitorTab: "visitors", decorateTab: "arrange",
    yardCat: "全部", furnitureCat: "全部",
    floor: 1, floor2Unlocked: null, floor2RequiredPoints: 4500,
    pet: { adopted: false, name: "", src: "", x: 20.5, y: 23.5, tx: 20.5, ty: 23.5, satiety: 80, thinkAt: 0, dir: 1 },
    /* 菜地 12 块：初始开放4（在仓库，摆进院子任意位置）+ 星星解锁4 + 邀请好友解锁4 */
    plots: [
      { status: "empty" }, { status: "empty" }, { status: "empty" }, { status: "empty" },
      { status: "locked", requiredStars: 20 }, { status: "locked", requiredStars: 26 },
      { status: "locked", requiredStars: 34 }, { status: "locked", requiredStars: 44 },
      { status: "invite", requiredInvites: 1 }, { status: "invite", requiredInvites: 2 },
      { status: "invite", requiredInvites: 3 }, { status: "invite", requiredInvites: 4 }
    ],
    /* 院子布置：初始只是一片青草地，房子在一角且可拖动；两种规格各存一份布局。
       菜地/留言牌/邮箱/稻草人/设施都在仓库，由用户自己取出来摆。 */
    yardLayouts: {
      member: [
        { id: "house", kind: "house", x: 9, y: 9 },
        { id: "farm-0", kind: "farmplot", plotIndex: 0, x: 9, y: 18 },
        { id: "farm-1", kind: "farmplot", plotIndex: 1, x: 11.5, y: 18 },
        { id: "farm-2", kind: "farmplot", plotIndex: 2, x: 9, y: 20.5 },
        { id: "farm-3", kind: "farmplot", plotIndex: 3, x: 11.5, y: 20.5 }
      ],
      normal: [
        { id: "house", kind: "house", x: 8, y: 9 },
        { id: "farm-0", kind: "farmplot", plotIndex: 0, x: 8, y: 18 },
        { id: "farm-1", kind: "farmplot", plotIndex: 1, x: 10.5, y: 18 },
        { id: "farm-2", kind: "farmplot", plotIndex: 2, x: 8, y: 20.5 },
        { id: "farm-3", kind: "farmplot", plotIndex: 3, x: 10.5, y: 20.5 }
      ]
    },
    /* 新居民院子初始直接摆好 4 块菜地（可移动/可收回仓库），仓库初始为空 */
    yardWarehouse: [],
    /* T244: 新搬入小镇不送室内家具 */
    furnitureWarehouse: [],
    market: { listings: [], myListings: [] },
    visitors: [],
    /* 室内家具：普通可用 15×15 不变（另一半锁定），会员整间 21.2×21.2 全开多分区，两套布局各存一份 */
    furniture: [],
    /* T244: 新搬入小镇的房子一楼、二楼都不摆默认家具和地毯 */
    furnitureLayouts: { member: [], normal: [] }
  },
  myPlayer: { id: "me", name: "我", badge: "", tier: "", zone: "center", x: 19.5, y: 21.5,
              outfit: "#2f9be8", hair: "#3a2a20", hairStyle: 0, skin: "#ffd9b3", chatOutfit: null, pet: null },
  players: [
    /* 小镇中心聚集的邻居（home 为活动锚点，闲逛不离开聚集区；全部使用平台聊天室形象） */
    { id: "hana",  name: "Hana",   badge: "",    tier: "",  zone: "center", x: 18.5, y: 18.5, home: [18.5, 18.5], outfit: "#ff7eb0", hair: "#5a3a26", hairStyle: 1, skin: "#ffe0c2", chatOutfit: { gender: "f", hair: "wavy", top: "hoodie_pink", bot: "tennis", shoe: "white" } },
    { id: "lucas", name: "Lucas",  badge: "VIP", tier: "m", zone: "center", x: 29.5, y: 18.5, home: [29.5, 18.5], outfit: "#2f9be8", hair: "#22252a", hairStyle: 0, skin: "#f2c894", chatOutfit: { gender: "m", hair: "side", top: "denim", bot: "jeans", shoe: "white" } },
    { id: "ruby",  name: "Ruby",   badge: "",    tier: "",  zone: "center", x: 25.5, y: 20.5, home: [25.5, 20.5], outfit: "#e85d4a", hair: "#8a5a2a", hairStyle: 2, skin: "#ffd9b3", chatOutfit: { gender: "f", hair: "bun", top: "dr_floral", bot: "", shoe: "white" } },
    { id: "emma",  name: "Emma",   badge: "",    tier: "",  zone: "center", x: 23.5, y: 29.5, home: [23.5, 29.5], outfit: "#58b368", hair: "#c94f6d", hairStyle: 1, skin: "#ffe0c2", chatOutfit: { gender: "f", hair: "bob", top: "hoodie_mint", bot: "jeans", shoe: "white" } },
    { id: "ben",   name: "Ben",    badge: "",    tier: "",  zone: "center", x: 16.5, y: 28.5, home: [16.5, 28.5], outfit: "#58b368", hair: "#3a2a20", hairStyle: 0, skin: "#f2c894", chatOutfit: { gender: "m", hair: "crop", top: "hoodie_mint", bot: "jeans", shoe: "white" } },
    { id: "mia",   name: "Mia",    badge: "VIP", tier: "q", zone: "bay",    x: 17.5, y: 6.5,  outfit: "#ff7eb0", hair: "#5a3a26", hairStyle: 1, skin: "#ffe0c2", chatOutfit: { gender: "f", hair: "straight", top: "dr_resort", bot: "", shoe: "white" } },
    { id: "sofia", name: "Sofia",  badge: "",    tier: "",  zone: "market", x: 16.5, y: 22.5, outfit: "#ffb03a", hair: "#8a5a2a", hairStyle: 1, skin: "#ffd9b3", chatOutfit: { gender: "f", hair: "pony", top: "cardigan", bot: "dskirt", shoe: "white" } },
    { id: "ken",   name: "Ken",    badge: "VIP", tier: "m", zone: "forest", x: 20.5, y: 20.5, outfit: "#58b368", hair: "#22252a", hairStyle: 0, skin: "#f2c894", chatOutfit: { gender: "m", hair: "buzz", top: "tee", bot: "khaki", shoe: "white" } },
    { id: "ava",   name: "Ava",    badge: "SVIP",tier: "y", zone: "hill",   x: 21.5, y: 24.5, outfit: "#9b6dd6", hair: "#c94f6d", hairStyle: 2, skin: "#ffe0c2", chatOutfit: { gender: "f", hair: "braid", top: "dr_pinafore", bot: "", shoe: "white" } },
    { id: "anan",  name: "陈安安", badge: "",    tier: "",  zone: "market", x: 23.5, y: 17.5, outfit: "#3fc1c9", hair: "#2a2a32", hairStyle: 1, skin: "#ffd9b3", chatOutfit: { gender: "f", hair: "bob", top: "knit_stripe", bot: "plaid", shoe: "white" } }
  ]
};
const DEFAULT_HOME_T233 = JSON.parse(JSON.stringify(state.home));   // T233 参观别人家园时的默认布置底稿
/* ---------------- 家园场景（同一等距引擎） ----------------
   普通与会员同为 34×34 整个岛面地基：普通可用一半、另一半锁定，会员全开；
   外圈木栏杆围合、院门临路。房子/菜地/设施/树木全部可拖动布置，
   石头路可自铺；房子精灵/地基与街区里同一套对齐规则。 */
const FURNITURE_SIZE = { canopybed: [3.4, 2.2], fireplace: [2.4, 1.0], aquarium: [2.2, 1.1], harp: [1.5, 1.2], grandbookcase: [2.8, 1.0], chandelier: [1.3, 1.3], gamingdesk: [2.8, 1.8], throne: [1.6, 1.5], sofa: [3.2, 1.5], tv: [3, .9], bookshelf: [2.7, 1], table: [1.7, 1.7],
  plant: [1.1, 1.1], lamp: [.9, .9], desk: [2.4, 1.3], cattree: [1.5, 1.5], bed: [3.4, 2.1],
  rug: [4.8, 3.8], dining: [2.6, 2.2], kitchen: [1.4, 3.8], wardrobe: [3, 1.1],
  mirror: [1, 2], chair: [1.2, 1.2], piano: [3.4, 2.4], toybox: [1.6, 1.2] };
/* 特殊可移动物品：房子/菜地/留言牌/邮箱/稻草人和设施同一套布置系统 */
const SPECIAL_YARD = {
  house:     { kind: "house", name: "我的房子", cat: "房子", price: 0, value: 0, color: "#e2725b", w: 5.7, d: 5.7 },
  farmplot:  { kind: "farmplot", name: "菜地", cat: "菜地", price: 0, value: 0, color: "#8a5f3d", w: 1.8, d: 1.8 },
  board:     { kind: "board", name: "访客留言牌", cat: "院子", price: 0, value: 0, color: "#b97f4a", w: 1.7, d: 1 },
  mailbox:   { kind: "mailbox", name: "邮箱", cat: "院子", price: 0, value: 0, color: "#e2725b", w: 1, d: 1 },
  scarecrow: { kind: "scarecrow", name: "稻草人", cat: "菜地", price: 0, value: 0, color: "#5cc8ee", w: 1.2, d: 1.2 },
  membermailbox: { kind: "membermailbox", name: "会员鎏金信箱", cat: "会员", price: 0, value: 120, color: "#d4a84b", w: 1.4, d: 1.4, memberOnly: true },
  memberwreath:  { kind: "memberwreath",  name: "会员玫瑰花环座", cat: "会员", price: 0, value: 120, color: "#ffb7d5", w: 1.5, d: 1.5, memberOnly: true }
};
const yardItemDef = kind => yardCatalogItem(kind) || SPECIAL_YARD[kind] || null;
const isSpecialYard = kind => !!SPECIAL_YARD[kind];
function enrichYardItem(it, membership) {
  const cat = yardItemDef(it.kind) || YARD_CATALOG[0];
  const member = (membership || state.home.membership) === "member";
  it.kind = cat.kind;
  it.cat = cat.cat; it.memberOnly = !!cat.memberOnly;
  it.price = Number.isFinite(+it.price) ? +it.price : cat.price;
  it.value = Number.isFinite(+it.value) ? +it.value : cat.value;
  it.color = /^#[0-9a-fA-F]{6}$/.test(it.color || "") ? it.color : cat.color;
  it.rot = it.rot ? 1 : 0;
  if (it.kind === "house") {           // 同地基同占地；房子外观普通/会员一致
    it.baseW = it.baseD = 5.7;
    it.name = "我的房子";
  } else if (it.kind === "farmplot") {
    it.plotIndex = Math.max(0, Math.min(11, Math.floor(+it.plotIndex) || 0));
    it.baseW = cat.w; it.baseD = cat.d;
    it.name = "菜地 " + (it.plotIndex + 1);
  } else {
    it.name = it.name || cat.name;
    it.baseW = Number.isFinite(+it.baseW) ? +it.baseW : cat.w;
    it.baseD = Number.isFinite(+it.baseD) ? +it.baseD : cat.d;
  }
  it.w = it.rot ? it.baseD : it.baseW;
  it.d = it.rot ? it.baseW : it.baseD;
  return it;
}
function enrichFurniture(f) {
  const cat = furnitureCatalogItem(f.kind) || FURNITURE_CATALOG[0];
  const size = FURNITURE_SIZE[cat.kind] || [1.6, 1.6];
  f.kind = cat.kind;
  f.name = f.name || cat.name;
  f.cat = cat.cat;
  f.price = Number.isFinite(+f.price) ? +f.price : cat.price;
  f.value = Number.isFinite(+f.value) ? +f.value : cat.value;
  f.color = /^#[0-9a-fA-F]{6}$/.test(f.color || "") ? f.color : cat.color;
  f.rot = f.rot ? 1 : 0;
  f.baseW = Number.isFinite(+f.baseW) ? +f.baseW : (Number.isFinite(+f.w) && !f.rot ? +f.w : size[0]);
  f.baseD = Number.isFinite(+f.baseD) ? +f.baseD : (Number.isFinite(+f.d) && !f.rot ? +f.d : size[1]);
  f.w = f.rot ? f.baseD : f.baseW;
  f.d = f.rot ? f.baseW : f.baseD;
  f.floor = f.floor === 2 ? 2 : 1;
  f.x = Number.isFinite(+f.x) ? +f.x : 18;
  f.y = Number.isFinite(+f.y) ? +f.y : 18;
  return f;
}
function syncFurnitureLayout() {
  if (!state.home.furnitureLayouts) state.home.furnitureLayouts = { normal: [], member: [] };
  if (!Array.isArray(state.home.furnitureLayouts.normal)) state.home.furnitureLayouts.normal = [];
  if (!Array.isArray(state.home.furnitureLayouts.member)) state.home.furnitureLayouts.member = [];
  state.home.furniture = state.home.furnitureLayouts[state.home.membership] || [];
  return state.home.furniture;
}
function normalizeOwnedItems() {
  Object.entries(state.home.yardLayouts).forEach(([key, list]) =>
    list.forEach(it => enrichYardItem(it, key)));
  state.home.yardWarehouse.forEach(it => enrichYardItem(it));
  Object.values(state.home.furnitureLayouts || {}).forEach(list =>
    list.forEach(enrichFurniture));
  syncFurnitureLayout();
  state.home.furnitureWarehouse.forEach(enrichFurniture);
}
normalizeOwnedItems();
const yardItems = () => {
  if (!state.home.yardLayouts) state.home.yardLayouts = { normal: [], member: [] };
  if (!Array.isArray(state.home.yardLayouts[state.home.membership])) state.home.yardLayouts[state.home.membership] = [];
  return state.home.yardLayouts[state.home.membership];
};
function homeVisitor() {
  const v = state.home.visitors[0];
  if (!v) return null;
  const spec = yardSpec();
  return { id: "home-visitor", name: v.name, badge: v.badge || "", tier: v.tier || "",
           chatOutfit: v.chatOutfit || { gender: "f", hair: "wavy", top: "hoodie_pink", bot: "tennis", shoe: "white" },
           x: spec.visitorPos[0], y: spec.visitorPos[1],
           outfit: v.outfit || "#ff7eb0", hair: "#5a3a26", hairStyle: 1, skin: "#ffe0c2" };
}
const isMemberYard = () => state.home.membership === "member";
/* 两种规格的全部几何：地基同为 34×34 整个岛面，木栏杆围最外圈；
   普通可用西半区（x 3–20）、东半区锁定雾面，会员整块全开。
   院门在西侧边中点，房子初始在可用半区，全部物品可拖动。 */
function yardSpec() {
  const member = isMemberYard();
  const yard = { x: 3, y: 3, w: 34, h: 34 };
  return {
    key: member ? "member" : "normal",
    label: member ? "会员院子" : "普通院子",
    yard,
    usable: member ? { x: 3, y: 3, w: 34, h: 34 } : { x: 3, y: 3, w: 17, h: 34 },
    locked: member ? null : { x: 20, y: 3, w: 17, h: 34 },
    houseW: 340, walkY: 20,
    spawn: [13, 20], focus: [20, 20],
    petHome: member ? [15, 16.5] : [13.5, 16.5],
    petAnchors: member
      ? [[15, 16.5], [24, 25], [18, 28.5], [28.5, 14], [10, 25], [22, 18]]
      : [[13.5, 16.5], [16.5, 25], [11, 28.5], [17.5, 17.5], [8, 25], [15, 18]],
    visitorPos: [13.6, 17.6],
    zoomDesktop: .6, zoomMobile: .44
  };
}
const lockedYardRect = () => yardSpec().locked;
const inLockedYard = (gx, gy) => {
  const r = lockedYardRect();
  return !!r && gx >= r.x && gx < r.x + r.w && gy >= r.y && gy < r.y + r.h;
};
const pathTiles = () => state.home.pathTiles[state.home.membership] || {};
const houseItem = () => yardItems().find(it => it.kind === "house") || null;
const farmPlotItem = i => yardItems().find(it => it.kind === "farmplot" && it.plotIndex === i) || null;
/* 房门位置随房子走：rot=0 门在西南立面前方，rot=1 镜像到东南立面 */
function houseDoor(it) {
  it = it || houseItem();
  if (!it) return null;
  const cx = it.x + it.w / 2, cy = it.y + it.d / 2;
  return it.rot ? [cx + it.w / 2 + .75, cy] : [cx, cy + it.d / 2 + .75];
}
function farmPlotRect(i) {
  const it = farmPlotItem(i);
  return it ? { x: it.x, y: it.y, w: it.w, h: it.d } : null;
}
function farmGardenRect() {
  const placed = yardItems().filter(it => it.kind === "farmplot");
  if (!placed.length) return null;
  const x0 = Math.min(...placed.map(it => it.x)), y0 = Math.min(...placed.map(it => it.y));
  const x1 = Math.max(...placed.map(it => it.x + it.w)), y1 = Math.max(...placed.map(it => it.y + it.d));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
/* 解锁的菜地若不在院里也不在仓库，补进仓库等用户摆放 */
function ensureFarmWarehouse() {
  state.home.plots.forEach((pl, i) => {
    /* T244: 初始开放的 4 块菜地不再自动补进院子仓库 */
    if (i < 4) return;
    if (pl.status === "locked" || pl.status === "invite") return;
    if (farmPlotItem(i)) return;
    if (state.home.yardWarehouse.some(it => it.kind === "farmplot" && it.plotIndex === i)) return;
    state.home.yardWarehouse.push(enrichYardItem({ id: "farm-" + i, kind: "farmplot", plotIndex: i }));
  });
}
function homeTownPlot() {
  return ALL_PLOTS.find(p => p.id === state.myHome.plotId) || ALL_PLOTS.find(p => p.id === 2);
}
function makeHomePlot() {
  const src = homeTownPlot(), spec = yardSpec(), member = isMemberYard();
  const house = houseItem();
  const size = 5.7;
  const p = { id: src.id, zone: src.zone, homeScene: true,
    x: house ? house.x : spec.yard.x + 1, y: house ? house.y : spec.yard.y + 1,
    w: house ? house.w : size, h: house ? house.d : size,
    gateSide: "W", vip: member, occupied: true, owner: state.myPlayer.name,
    variant: src.variant,
    gate: { gx: spec.yard.x, gy: spec.walkY, inX: spec.yard.x, inY: Math.floor(spec.walkY),
            outX: spec.yard.x - 1, outY: Math.floor(spec.walkY), dx: -1, dy: 0 } };
  return p;
}
let HOME_PLOT = makeHomePlot();
let HOME_YARD = null;
function refreshHomeYard() {
  const spec = yardSpec();
  HOME_YARD = Object.assign({}, spec.yard, { gateSide: "W", vip: isMemberYard(),
    zone: homeTownPlot().zone, homeYard: true,
    gate: { gx: spec.yard.x, gy: spec.walkY, inX: spec.yard.x, inY: Math.floor(spec.walkY),
            outX: spec.yard.x - 1, outY: Math.floor(spec.walkY), dx: -1, dy: 0 } });
  return HOME_YARD;
}
refreshHomeYard();
function normalizeHomePlots() {
  const now = Date.now();
  state.home.plots = state.home.plots.slice(0, 12);
  while (state.home.plots.length < 12) {
    const i = state.home.plots.length;
    state.home.plots.push(i < 8 ? { status: "locked", requiredStars: 20 + i * 8 }
                                : { status: "invite", requiredInvites: i - 7 });
  }
  state.home.plots.forEach((pl, i) => {
    if (pl.status === "invite" && !pl.requiredInvites) pl.requiredInvites = Math.max(1, i - 7);
    if (pl.status === "growing" && !pl.readyAt)
      pl.readyAt = now + Math.max(1, pl.remainingSec || 30) * 1000;
    if (pl.status === "growing" && pl.readyAt <= now) pl.status = "mature";
  });
}
let HOME_ZONE = null;
function refreshHomeBlocked() {
  if (!HOME_ZONE) return;
  HOME_ZONE.blocked.clear();
  const block = (x, y, w, h) => { for (let j = Math.floor(y); j < y + h; j++)
    for (let i = Math.floor(x); i < x + w; i++) HOME_ZONE.blocked.add(i + "," + j); };
  yardItems().forEach(it => {
    if (it.kind === "picnic" || it.kind === "lights") return;
    const inset = it.kind === "house" ? .3 : .12;
    block(it.x + inset, it.y + inset, it.w - inset * 2, it.d - inset * 2);
  });
  const locked = lockedYardRect();
  if (locked) block(locked.x, locked.y, locked.w, locked.h);   // 院子锁定半区不可走入
  themeDecorBlockers().forEach(r => block(r.x, r.y, r.w, r.h));
}
function makeHomeZone() {
  normalizeHomePlots();
  normalizeOwnedItems();
  HOME_PLOT = makeHomePlot();
  refreshHomeYard();
  const spec = yardSpec(), Y = spec.yard;
  /* 整个岛面画面就是地基：地基外没有草地，只有岛唇收边（bounds）+ 水面/天空，
     地基外格子为 null，不绘制、不可走、不可布置。 */
  const tiles = Array.from({ length: GRID }, () => Array(GRID).fill(null));
  const z = { id: "home", theme: state.home.theme, membership: state.home.membership,
              bounds: { lo: Y.x - .85, hi: Y.x + Y.w + .85 },
              tiles, plots: [HOME_PLOT], venues: [], trees: [], lamps: [],
              portals: [], decor: [], features: [], blocked: new Set() };
  const rect = (x, y, w, h, t) => { for (let j = Math.floor(y); j < y + h; j++)
    for (let i = Math.floor(x); i < x + w; i++)
      if (i >= 0 && j >= 0 && i < GRID && j < GRID) tiles[j][i] = t; };
  /* 栏杆内全部青草地（初始干净画布），不预置铺装/菜园/小路/树木 */
  rect(Y.x, Y.y, Y.w, Y.h, "parkgrass");
  /* 院门外岛唇不再铺步道，与院内草地连成一片 */
  /* 院门外岛唇上两盏灯，院内不预置任何固定物 */
  if (false)   // T244c: 别人的院子院门外也不放路灯
    z.lamps.push({ x: Y.x - .45, y: spec.walkY - 1.7 }, { x: Y.x - .45, y: spec.walkY + 1.9 });
  HOME_ZONE = z;
  refreshHomeBlocked();
  return z;
}
HOME_ZONE = makeHomeZone();
function makeCottageZone() {
  const tiles = Array.from({ length: GRID }, () => Array(GRID).fill("grass"));
  const z = { id: "cottage", tiles, plots: [], venues: [], trees: [], lamps: [],
              portals: [], decor: [], features: [], blocked: new Set() };
  return z;
}
const COTTAGE_ZONE = makeCottageZone();
function activeZone() {
  return state.scene === "home" ? HOME_ZONE
       : state.scene === "cottage" ? COTTAGE_ZONE : ZONES[state.zone];
}
function overlapsRect(a, b, pad) {
  const q = pad || 0;
  return a.x < b.x + b.w + q && a.x + a.w + q > b.x &&
         a.y < b.y + b.h + q && a.y + a.h + q > b.y;
}
/* 室内锁定只显示在房子里面：普通/会员室内总轮廓同为 21.2×21.2；
   普通原有可用 15×15（西北侧）完整不变，旁边扩建的一半是东+南
   L 形锁定区（面积 224 ≈ 总面积一半），雾面围挡+锁牌，不可布置/
   走入，点击弹会员权益；会员整间扩大一倍、全部开放。院子外面不
   显示任何房子锁定标识。楼梯在北拐角（见下）。 */
function roomRect(membership) {
  const member = (membership || state.home.membership) === "member";
  const total = { x: 13, y: 13, w: 21.2, h: 21.2 };
  const usable = member ? Object.assign({}, total)
                        : { x: 13, y: 13, w: 15, h: 15 };
  const lockedRects = member ? [] : [
    { x: usable.x + usable.w, y: total.y, w: total.w - usable.w, h: total.h },
    { x: total.x, y: usable.y + usable.h, w: usable.w, h: total.h - usable.h }];
  return Object.assign({}, total, {
    usable, lockedRects,
    locked: lockedRects.length ? lockedRects : null,
    area: Math.round(usable.w * usable.h),
    totalArea: Math.round(total.w * total.h), member });
}
const roomCenter = () => { const r = roomRect(); return [r.x + r.w / 2, r.y + r.h / 2]; };
function inRoomLocked(gx, gy) {
  return roomRect().lockedRects.some(r =>
    gx >= r.x && gx < r.x + r.w && gy >= r.y && gy < r.y + r.h);
}
const cottageZoom = () => view.w > 760 ? .7 : Math.min(.31, Math.max(.22, (view.w - 22) / 1500));   // 总轮廓一致，手机端完整显示不裁切
const cottageSpawn = () => { const u = roomRect().usable; return [u.x + 2.3, u.y + u.h - 2.1]; };
const cottagePetHome = () => { const u = roomRect().usable; return [u.x + u.w * 0.54, u.y + u.h * 0.62]; };
function cottagePetAnchors() {
  const u = roomRect().usable;
  return [[u.x + u.w * 0.54, u.y + u.h * 0.62], [u.x + u.w * 0.36, u.y + u.h * 0.68],
          [u.x + u.w * 0.64, u.y + u.h * 0.52], [u.x + u.w * 0.48, u.y + u.h * 0.74]];
}
/* 楼梯：北拐角窄 L 形黏土梯，不占房间中心。沿西北墙上行 -> 拐角
   转角平台 -> 沿东北墙上行到二楼；两层楼梯口同位置。stairRect 为
   包围盒（点击/标签），实际占地是两条窄梯段（stairBlockRects）。 */
function stairRect() {
  const u = roomRect().usable;
  return { x: u.x + .55, y: u.y + .55, w: 3.3, h: 3.3 };
}
function stairBlockRects() {
  const s = stairRect();
  return [{ x: s.x, y: s.y, w: 1.1, h: s.h },
          { x: s.x, y: s.y, w: s.w, h: 1.1 }];
}
const stairExitPos = () => { const u = roomRect().usable; return [u.x + 2.5, u.y + 2.7]; };
function refreshCottageBlocked() {
  const room = roomRect(), U = room.usable;
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++)
    COTTAGE_ZONE.tiles[y][x] =
      (x + .5 >= U.x && x + .5 < U.x + U.w &&
       y + .5 >= U.y && y + .5 < U.y + U.h) ? "parkgrass" : "grass";
  COTTAGE_ZONE.blocked.clear();
  syncFurnitureLayout();
  const block = r => {
    for (let j = Math.floor(r.y); j < r.y + r.h; j++)
      for (let i = Math.floor(r.x); i < r.x + r.w; i++)
        COTTAGE_ZONE.blocked.add(i + "," + j);
  };
  state.home.furniture.filter(f => f.floor === state.home.floor).forEach(f => {
    if (f.kind === "rug") return;
    block({ x: f.x, y: f.y, w: f.w, h: f.d });
  });
  stairBlockRects().forEach(block);            // 拐角楼梯两条梯段不可走入
  room.lockedRects.forEach(block);             // 室内锁定半区不可走入
}
refreshCottageBlocked();

/* ---------------- Canvas / 镜头：45° 等距投影 ----------------
   gx 向东南（屏幕右下），gy 向西南（屏幕左下），北在上方。
   tile 菱形 64×32（2:1，倾角 26.565°），镜头平滑跟随人物，可拖动/缩放。 */
const canvas = rootEl.querySelector("#game");
const ctx = canvas.getContext("2d");
const view = { w: 0, h: 0, dpr: 1, zoom: .9, targetZoom: .9, camGX: 20.5, camGY: 19.5,
  panGX: 0, panGY: 0, panVX: 0, panVY: 0, following: true };
let lowFx = false;
try { lowFx = localStorage.getItem("tl_town_low_fx") === "1"; } catch (_) {}
const perfStartT = performance.now();
const townPerf = {
  entryMs: 0, fps: 0, avgFrameMs: 0, dpr: 1, lowFx, scene: "town",
  paused: false, drawnEntities: 0, culledEntities: 0, _samples: [], _firstFrame: false
};
try { window.__tlTownPerf = townPerf; } catch (_) {}
let screenGradCache = { key: "" };
function resize() {
  view.dpr = lowFx ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  townPerf.dpr = view.dpr;
  const nw = window.innerWidth, nh = window.innerHeight;
  const cw = Math.round(nw * view.dpr), ch = Math.round(nh * view.dpr);
  view.w = nw; view.h = nh;
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw; canvas.height = ch;
    screenGradCache.key = "";
    try { if (typeof render === "function") render(performance.now() / 1000); } catch (_) {}
  }
}
window.addEventListener("resize", resize); resize();
view.zoom = view.targetZoom = view.w > 760 ? .8 : .52;
const camX = () => view.camGX + view.panGX;
const camY = () => view.camGY + view.panGY;
function clampPan() {
  const minG = 4, maxG = GRID - 4;
  view.panGX = clamp(view.panGX, minG - view.camGX, maxG - view.camGX);
  view.panGY = clamp(view.panGY, minG - view.camGY, maxG - view.camGY);
}
function depthScale() { return 1; }               // 等距无透视缩放，保留接口
function P(gx, gy, z) {                          // 世界坐标 -> 镜头中心相对坐标
  const dx = gx - camX(), dy = gy - camY();
  return { x: (dx - dy) * TW / 2, y: (dx + dy) * TH / 2 - (z || 0) * 30 };
}
const project = (gx, gy, z) => { const p = P(gx, gy, z);
  return { x: view.w / 2 + p.x * view.zoom, y: view.h * .5 + p.y * view.zoom }; };
function screenToWorld(sx, sy) {
  const wx = (sx - view.w / 2) / view.zoom, wy = (sy - view.h * .5) / view.zoom;
  const a = wx / (TW / 2), b = wy / (TH / 2);    // a=dx-dy, b=dx+dy
  return { gx: camX() + (a + b) / 2, gy: camY() + (b - a) / 2 };
}

/* ---------------- 基础绘制原语 ---------------- */
function shade(hex, f) {
  if (!hex || typeof hex !== "string" || hex[0] !== "#") hex = "#58b368";
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) * f, 0, 255), g = clamp(((n >> 8) & 255) * f, 0, 255), b = clamp((n & 255) * f, 0, 255);
  return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
}
function poly(c, pts, fill, stroke, lw) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
}
function line(c, a, b, stroke, lw) { c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y);
  c.strokeStyle = stroke; c.lineWidth = lw || 1; c.lineCap = "round"; c.stroke(); }
function ellipse(c, x, y, rx, ry, fill, stroke, lw) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
}
const shadowGrads = new Map();
function shadow(c, gx, gy, rx, ry, alpha) {
  const p = P(gx, gy), a = alpha || .26;
  let g = shadowGrads.get(a);
  if (!g) {
    g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(43,84,40," + a + ")"); g.addColorStop(1, "rgba(43,84,40,0)");
    shadowGrads.set(a, g);
  }
  c.save(); c.translate(p.x, p.y); c.scale(rx, ry);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore();
}
/* 在锚点处按纵深缩放整组绘制（建筑/树/人物远小近大） */
function scaled(c, gx, gy, fn) {
  const p = P(gx, gy), s = depthScale(gy);
  c.save(); c.translate(p.x, p.y); c.scale(s, s); c.translate(-p.x, -p.y);
  fn(p, s); c.restore();
}
/* ---------------- 黏土微缩素材 ----------------
   建筑/喷泉：等距角度精灵（assets/clay-iso，两立面 + 屋顶）；
   树/路灯/人物/纹理：黏土精灵（assets/clay）。 */
const CLAY_NAMES = ["tree-round","tree-pine","tree-cherry","tree-palm","bush","lamp","fox","portal",
  "char-blue","char-pink","char-purple","char-green"];
const ISO_NAMES = ["house-sea","house-coral","house-sage","house-lavender","house-estate","house-hill",
  "venue-cafe","venue-shop","venue-learn","venue-arena","venue-petpark","fountain","pool",
  "station","stage","market-stall","notice-board"];
/* 全场景统一黏土套件：院子设施 / 家具 / 小物作物 / 地面墙面材质，
   与建筑同一等距角向、同一暖光、同一颗粒质感。 */
const KIT_NAMES = [
  "yard-bench","yard-swing","yard-picnic","yard-hammock","yard-bbq","yard-gazebo",
  "yard-flowerbed","yard-arch","yard-yardlamp","yard-lights","yard-pethouse","yard-snowman",
  "yard-pumpkin","yard-wishtree","yard-umbrella","yard-planter",
  "yard-teaset","yard-eggchair","yard-tent","yard-firepit","yard-flowercart","yard-birdbath",
  "yard-windmill","yard-stonelantern",
  "yard-greenhouse","yard-hottub","yard-hottub-rot","yard-marblefountain","yard-gardenbar","yard-cabana","yard-goldlamp",
  "yard-membermailbox","yard-memberwreath",
  "yard-sakurabench","yard-carousel","yard-lanternpath","yard-wishingwell","yard-koipond","yard-parasolset","yard-roseswing",
  "furn-canopybed","furn-fireplace","furn-aquarium","furn-harp","furn-grandbookcase","furn-chandelier","furn-gamingdesk","furn-throne",
  "furn-sofa","furn-tv","furn-table","furn-rug","furn-dining","furn-kitchen","furn-bed",
  "furn-wardrobe","furn-mirror","furn-bookshelf","furn-desk","furn-chair","furn-piano",
  "furn-plant","furn-lamp","furn-cattree","furn-toybox","furn-cushion","furn-sidetable","furn-shelf",
  "prop-cat","prop-scarecrow","prop-message","prop-mailbox","prop-boat","prop-duck","prop-kite",
  "prop-signpost","prop-photoarch","prop-planter","prop-umbrella","prop-crate","prop-clothesline",
  "prop-veggiebed","prop-lock","prop-invite","prop-watering","prop-basket",
  "crop-strawberry","crop-tomato","crop-carrot","crop-blueberry","crop-sunflower","crop-pumpkin","crop-seedling","crop-lettuce","crop-lettuce-stage0","crop-lettuce-stage1","crop-corn","crop-corn-stage0","crop-corn-stage1","crop-grape","crop-grape-stage0","crop-grape-stage1","crop-watermelon","crop-watermelon-stage0","crop-watermelon-stage1","crop-cherry","crop-cherry-stage0","crop-cherry-stage1","crop-starberry","crop-starberry-stage0","crop-starberry-stage1","crop-pea","crop-pea-stage0","crop-pea-stage1","crop-onion","crop-onion-stage0","crop-onion-stage1","crop-potato","crop-potato-stage0","crop-potato-stage1","crop-cucumber","crop-cucumber-stage0","crop-cucumber-stage1","crop-eggplant","crop-eggplant-stage0","crop-eggplant-stage1","crop-chili","crop-chili-stage0","crop-chili-stage1","crop-cabbage","crop-cabbage-stage0","crop-cabbage-stage1","crop-mushroom","crop-mushroom-stage0","crop-mushroom-stage1","crop-pineapple","crop-pineapple-stage0","crop-pineapple-stage1","crop-peach","crop-peach-stage0","crop-peach-stage1","crop-kumquat","crop-kumquat-stage0","crop-kumquat-stage1","crop-dragonfruit","crop-dragonfruit-stage0","crop-dragonfruit-stage1","crop-crystalberry","crop-crystalberry-stage0","crop-crystalberry-stage1","crop-rainbowfruit","crop-rainbowfruit-stage0","crop-rainbowfruit-stage1","crop-auroralotus","crop-auroralotus-stage0","crop-auroralotus-stage1",
  "tex-grass","tex-lawn","tex-plaza","tex-stepping","tex-sand","tex-sea","tex-boardwalk","tex-soil",
  "tex-floor","tex-wall","tex-wallpink","tex-roof","tex-hedge","tex-curb","tex-rug","tex-tile"
];
const clayImg = {};
const SPRITE_URL = {};
CLAY_NAMES.forEach(n => { SPRITE_URL[n] = "town/assets/clay/" + n + ".webp"; });
ISO_NAMES.forEach(n => { SPRITE_URL[n] = "town/assets/clay-iso/" + n + ".webp"; });
KIT_NAMES.forEach(n => { SPRITE_URL[n] = "town/assets/clay-kit/" + n + ".webp" + (n === "furn-rug" ? "?v=t251h2" : ""); });
let texReadyCount = 0, texBatchVer = 0, texBatchTimer = 0;
function ensureClay(n) {
  if (clayImg[n]) return clayImg[n];
  const url = SPRITE_URL[n];
  if (!url) return null;
  const im = new Image();
  im.decoding = "async";
  if (n.startsWith("tex-")) {
    im.addEventListener("load", () => {
      texReadyCount++;
      if (!texBatchTimer) {
        texBatchTimer = setTimeout(() => {
          texBatchTimer = 0;
          texBatchVer++;
          wakeLoop();
        }, 350);
      }
    });
  }
  im.src = url;
  clayImg[n] = im;
  return im;
}
function preloadSceneAssets(scene) {
  if (scene === "home") {
    KIT_NAMES.forEach(n => { if (n.startsWith("yard-") || n.startsWith("crop-") || n.startsWith("prop-") || n.startsWith("tex-")) ensureClay(n); });
    ["tree-round","tree-pine","tree-cherry","tree-palm","bush","lamp","fox","fountain","pool","house-sea","house-coral","house-sage","house-lavender","house-estate","house-hill"].forEach(ensureClay);
  } else if (scene === "cottage") {
    KIT_NAMES.forEach(n => { if (n.startsWith("furn-") || n === "tex-floor" || n === "tex-wall" || n === "tex-wallpink" || n === "tex-rug" || n === "tex-tile" || n === "tex-roof" || n === "prop-lock") ensureClay(n); });
  } else {
    CLAY_NAMES.forEach(ensureClay);
    ISO_NAMES.forEach(ensureClay);
    ["tex-grass","tex-lawn","tex-plaza","tex-stepping","tex-sand","tex-sea","tex-boardwalk","tex-soil","tex-hedge","tex-curb",
     "prop-boat","prop-duck","prop-kite","prop-signpost","prop-photoarch","prop-planter","prop-umbrella","prop-crate","prop-clothesline","prop-veggiebed"].forEach(ensureClay);
  }
}
preloadSceneAssets("town");
const kitSrc = n => "town/assets/clay-kit/" + n + ".webp";
const clayReady = n => {
  const im = clayImg[n] || ensureClay(n);
  return !!(im && im.complete && im.naturalWidth > 0);
};
/* 预烘焙带 filter 的精灵离屏图：只在首次绘制时烘焙一次，彻底消除每帧 ctx.filter 软件滤镜重算 */
const filteredSpriteCache = new Map();
function getFilteredSprite(name, filterStr) {
  const im = clayImg[name];
  if (!im || !im.complete || !im.naturalWidth) return im;
  if (lowFx || !filterStr) return im;
  const key = name + "|" + filterStr;
  let cached = filteredSpriteCache.get(key);
  if (cached) return cached;
  try {
    const off = document.createElement("canvas");
    off.width = im.naturalWidth;
    off.height = im.naturalHeight;
    const og = off.getContext("2d");
    og.filter = filterStr;
    og.drawImage(im, 0, 0);
    filteredSpriteCache.set(key, off);
    return off;
  } catch (_) {
    return im;
  }
}
/* 统一色板校准：所有建筑同一饱和度/亮度，泳池喷泉略低一档做配角，
   树木人物同一档——全镇像同一套黏土材料制作 */
const BUILDING_FILTER = "saturate(.92) brightness(1.01)";
const SPRITE_FILTER = { "tree-cherry": "saturate(.92) brightness(1.01)",
  "pool": "saturate(.84) brightness(1.0)", "fountain": "saturate(.86) brightness(1.0)" };
const spriteFilter = n => SPRITE_FILTER[n] ||
  (n.startsWith("house-") || n.startsWith("venue-") ||
   ["station","stage","market-stall","notice-board"].includes(n) ? BUILDING_FILTER
                                                   : "saturate(.95) brightness(1.01)");
/* 精灵以地面接触点为锚（底边中心），带柔和接触阴影 */
function drawSprite(c, name, gx, gy, w, opts) {
  if (!clayReady(name)) return false;
  opts = opts || {};
  const img = clayImg[name];
  const h = opts.h || w * img.naturalHeight / img.naturalWidth;
  const ww = opts.h ? h * img.naturalWidth / img.naturalHeight : w;
  const p = P(gx, gy);
  if (opts.shadow !== false) shadow(c, gx, gy, ww * .42, Math.max(8, ww * .17), opts.shadowAlpha || .28);
  c.save();
  c.translate(p.x + (opts.dx || 0), p.y + (opts.dy || 0));
  if (opts.rot) c.rotate(opts.rot);
  if (opts.flip) c.scale(-1, 1);
  if (opts.sx || opts.sy) c.scale(opts.sx || 1, opts.sy || 1);
  if (opts.squash) c.scale(1, opts.squash);
  const fStr = opts.filter || ((name.startsWith("char-") || name === "tree-cherry") ? spriteFilter(name) : "");
  const srcImg = fStr ? getFilteredSprite(name, fStr) : img;
  c.drawImage(srcImg, -ww / 2, -h, ww, h);
  c.restore();
  return true;
}
/* 套件物品落点：图片底边是物品前沿，锚点落在占地中心偏南，
   接触阴影与占地菱形同宽，物品像摆在地基上而不是贴在地面上。 */
function drawKitItem(c, name, cx, cy, w, d, width, opts) {
  opts = opts || {};
  const gy = cy + (w + d) * (opts.anchor == null ? .2 : opts.anchor);
  return drawSprite(c, name, cx, gy, width, Object.assign({ shadowAlpha: .24 }, opts));
}
/* 建筑足迹实测（逐精灵量图）：w/s/e = 足迹菱形西/南/东角在图内的
   归一化坐标。地基与落点全部由这组实测值推导——足迹中心对准地基
   中心、地基长宽比 = 足迹长宽比、四周留同一圈边距，房子像长在
   地基上，不再按方块估尺寸、按图心估落点。 */
const FOOTPRINTS = {
  "house-sea":      { w: [.100, .820], s: [.390, .955], e: [.890, .835] },
  "house-coral":    { w: [.115, .790], s: [.490, .975], e: [.955, .755] },
  "house-sage":     { w: [.085, .855], s: [.460, .990], e: [.890, .815] },
  "house-lavender": { w: [.115, .835], s: [.455, .975], e: [.935, .815] },
  "house-estate":   { w: [.105, .815], s: [.495, .985], e: [.935, .795] },
  "house-hill":     { w: [.075, .735], s: [.500, .985], e: [.965, .715] },
  "venue-cafe":     { w: [.075, .885], s: [.455, .985], e: [.900, .835] },
  "venue-shop":     { w: [.115, .835], s: [.500, .985], e: [.965, .835] },
  "venue-learn":    { w: [.075, .865], s: [.490, .975], e: [.915, .855] },
  "venue-arena":    { w: [.155, .870], s: [.500, .985], e: [.885, .870] },
  "venue-petpark":  { w: [.030, .790], s: [.520, .920], e: [.970, .760] },
  "station":        { w: [.075, .745], s: [.503, .998], e: [.965, .720] },
  "stage":          { w: [.025, .715], s: [.500, .985], e: [.975, .715] },
  "market-stall":   { w: [.035, .840], s: [.490, .985], e: [.960, .810] },
  "pool":           { w: [.055, .560], s: [.500, .935], e: [.975, .590] }
};
/* 由实测足迹推导落点几何：hx/hy = 足迹半边（格，gx/gy 向），
   fcx/fcy = 足迹中心在图内的归一化坐标，sx/sy = 立面底边斜率
   向 2:1 网格轴靠拢的轻微校正（钳制幅度，不把建筑拉变形）。 */
function footprintGeom(name, width, flip) {
  const img = clayImg[name];
  const fp = FOOTPRINTS[name] || { w: [.08, .80], s: [.50, .98], e: [.92, .80] };
  const h = img && img.naturalWidth ? width * img.naturalHeight / img.naturalWidth : width;
  const dx1 = (fp.s[0] - fp.w[0]) * width, dy1 = Math.max(1, (fp.s[1] - fp.w[1]) * h);
  const dx2 = (fp.e[0] - fp.s[0]) * width, dy2 = Math.max(1, (fp.s[1] - fp.e[1]) * h);
  let r = Math.sqrt((.5 * dx1 / dy1) * (.5 * dx2 / dy2));
  r = name === "venue-petpark" ? 1 : clamp(r, .86, 1.18);
  const sx = 1 / Math.sqrt(r), sy = Math.sqrt(r);
  let hx = dx1 * sx / TW, hy = dx2 * sx / TW;         // 屏幕 dx = 64×格数
  let m = [sx, 0, 0, sy];                             // 校正矩阵（canvas transform 序）
  if (name === "station" && !flip) {
    /* 车站与月台/轨道相邻，对齐要求最高：不用钳制缩放近似，
       用仿射变换把实测足迹两边精确映射到 26.565° 网格轴
       （gx 向 (64,32)、gy 向 (64,-32)），站房底边与月台边、
       轨道、地基边严格平行，足迹与地基同中心同轴向。 */
    const v1 = [dx1, dy1], v2 = [dx2, -dy2];
    hx = Math.hypot(v1[0], v1[1]) / Math.hypot(TW, TH);
    hy = Math.hypot(v2[0], v2[1]) / Math.hypot(TW, TH);
    const t1 = [hx * TW, hx * TH], t2 = [hy * TW, -hy * TH];
    const det = v1[0] * v2[1] - v2[0] * v1[1];
    m = [(t1[0] * v2[1] - t2[0] * v1[1]) / det, (t1[1] * v2[1] - t2[1] * v1[1]) / det,
         (t2[0] * v1[0] - t1[0] * v2[0]) / det, (t2[1] * v1[0] - t1[1] * v2[0]) / det];
  }
  if (flip) { const t = hx; hx = hy; hy = t; }
  return { fp, h, sx, sy, hx, hy, m,
           fcx: flip ? 1 - (fp.w[0] + fp.e[0]) / 2 : (fp.w[0] + fp.e[0]) / 2,
           fcy: (fp.w[1] + fp.e[1]) / 2 };
}
/* 地基石板：与足迹同中心、同长宽比，四周均匀留 margin 格边距。
   调用方在步道/汀步之前画，地基与庭院铺装连成一层。 */
function drawFoundation(c, name, cx, cy, width, flip, margin) {
  const g = footprintGeom(name, width, flip), m = margin == null ? .45 : margin;
  stoneSlab(c, cx - g.hx - m, cy - g.hy - m, (g.hx + m) * 2, (g.hy + m) * 2);
  return g;
}
/* 图内归一化坐标 -> 屏幕坐标（与 drawBuildingSprite 同一变换，
   站名牌/烟囱/追光等叠绘元素跟着建筑一起对齐） */
function buildingPoint(name, cx, cy, width, flip, fx, fy) {
  const g = footprintGeom(name, width, flip), ctr = P(cx, cy);
  const dx = ((flip ? 1 - fx : fx) - g.fcx) * width, dy = (fy - g.fcy) * g.h;
  return { x: ctr.x + g.m[0] * dx + g.m[2] * dy,
           y: ctr.y + g.m[1] * dx + g.m[3] * dy };
}
/* 建筑精灵：足迹中心精确落在地基中心（cx,cy），接触阴影就是
   足迹菱形本身、贴着地面，不悬空、不溢出地基。 */
function drawBuildingSprite(c, name, p, width, opts) {
  if (!clayReady(name)) return false;
  opts = opts || {};
  const img = clayImg[name];
  const cx = p.x + p.w / 2 + (opts.ox || 0), cy = p.y + p.h / 2 + (opts.oy || 0);
  const ctr = P(cx, cy), g = footprintGeom(name, width, opts.flip);
  /* 接触阴影：足迹菱形向东南偏一点，紧贴地基面 */
  poly(c, [P(cx - g.hx, cy + g.hy), P(cx + g.hx, cy + g.hy),
           P(cx + g.hx, cy - g.hy), P(cx - g.hx, cy - g.hy)]
           .map(q => ({ x: q.x + 7, y: q.y + 5 })), "rgba(43,84,40,.13)");
  const rx = (g.hx + g.hy) * TW / 2 * .94;
  ellipse(c, ctr.x + 6, ctr.y + 4, rx * .88, rx * .44, "rgba(43,84,40,.14)");
  /* 平移使足迹中心与地基中心重合（不是图心、不是图底边） */
  const offX = (g.fcx - .5) * width, offY = (g.fcy - 1) * g.h;
  const anchorX = ctr.x - (g.m[0] * offX + g.m[2] * offY);  // 镜像时 fcx 已取镜像值，公式不变
  const anchorY = ctr.y - (g.m[1] * offX + g.m[3] * offY);
  c.save(); c.translate(anchorX, anchorY);
  if (opts.flip) c.scale(-1, 1);              // 院门在东侧时镜像，门朝东南立面
  c.transform(g.m[0], g.m[1], g.m[2], g.m[3], 0, 0);  // 立面底边校正到 26.565° 网格轴
  const bSrc = getFilteredSprite(name, spriteFilter(name));
  c.drawImage(bSrc, -width / 2, -g.h, width, g.h);
  c.restore();
  return true;
}
/* 建筑前沿（东南/西南两边）灌木花丛，避开院门，衔接底座与草坪 */
function frontGreenery(c, p, seed) {
  const nearGate = (gx, gy) => Math.hypot(gx - p.gate.gx, gy - p.gate.gy) < 1.5;
  for (let i = 0; i < p.w; i++) {                       // 南院边（稀疏小丛，不糊立面）
    const gx = p.x + i + .5, gy = p.y + p.h - .45;
    if (nearGate(gx, gy) || hash(seed, i, 60) < .3) continue;
    if (hash(seed, i, 61) > .5) bush(c, gx, gy, 8 + hash(i, seed, 62) * 3);
    else flowers(c, gx - .3, gy - .18, .6, .36, seed * 7 + i, 2);
  }
  const sideX = p.gateSide === "E" ? p.x + .45 : p.x + p.w - .45;
  for (let i = 0; i < p.h; i++) {                       // 与院门相对的侧院边
    const gx = sideX, gy = p.y + i + .5;
    if (nearGate(gx, gy) || hash(i, seed, 65) < .35) continue;
    if (hash(i, seed, 63) > .5) bush(c, gx, gy, 8 + hash(seed, i, 64) * 3);
    else flowers(c, gx - .3, gy - .18, .6, .36, seed * 11 + i, 2);
  }
}
/* 黏土纹理填充：pattern 两轴对齐等距网格（gx/gy 方向），拖动镜头不滑动。
   tiles = 一张纹理覆盖的格数。 */
const patternCache = new Map();
function fillPatternPath(c, path, name, tiles, alpha, bounds) {
  if (!clayReady(name) || !path) return;
  let pat = patternCache.get(name);
  if (!pat) { pat = c.createPattern(clayImg[name], "repeat"); if (pat) patternCache.set(name, pat); }
  if (!pat) return;
  if (pat.setTransform && typeof DOMMatrix !== "undefined") {
    const o = P(0, 0), k = (tiles || 4) / 512;
    pat.setTransform(new DOMMatrix([TW / 2 * k, TH / 2 * k, -TW / 2 * k, TH / 2 * k, o.x, o.y]));
  }
  c.save(); c.clip(path); c.globalAlpha = alpha; c.fillStyle = pat;
  if (bounds) {
    const qs = [P(bounds[0], bounds[1]), P(bounds[0] + bounds[2], bounds[1]),
                P(bounds[0] + bounds[2], bounds[1] + bounds[3]), P(bounds[0], bounds[1] + bounds[3])];
    const x0 = Math.min(...qs.map(q => q.x)) - 4, x1 = Math.max(...qs.map(q => q.x)) + 4;
    const y0 = Math.min(...qs.map(q => q.y)) - 4, y1 = Math.max(...qs.map(q => q.y)) + 4;
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
  } else {
    const hw = view.w / view.zoom / 2 + 120, hh = view.h / view.zoom / 2 + 120;
    c.fillRect(-hw, -hh, hw * 2, hh * 2);
  }
  c.restore();
}
/* 投影圆角矩形地块（草坪/广场/泳池等），边缘柔和 */
function groundPatch(c, x, y, w, h, r, fill, stroke, lw) {
  const pts = [];
  const seg = (x0, y0, x1, y1) => { for (let i = 0; i <= 4; i++) pts.push(P(lerp(x0, x1, i / 4), lerp(y0, y1, i / 4))); };
  seg(x + r, y, x + w - r, y); seg(x + w, y + r, x + w, y + h - r);
  seg(x + w - r, y + h, x + r, y + h); seg(x, y + h - r, x, y + r);
  const path = new Path2D();
  const corners = [P(x + w, y), P(x + w, y + h), P(x, y + h), P(x, y)];
  let idx = 0;
  const take = n => { const a = pts.slice(idx, idx + n); idx += n; return a; };
  let edge = take(5); path.moveTo(edge[0].x, edge[0].y);
  edge.forEach(p => path.lineTo(p.x, p.y));
  path.quadraticCurveTo(corners[0].x, corners[0].y, pts[idx].x, pts[idx].y);
  edge = take(5); edge.forEach(p => path.lineTo(p.x, p.y));
  path.quadraticCurveTo(corners[1].x, corners[1].y, pts[idx].x, pts[idx].y);
  edge = take(5); edge.forEach(p => path.lineTo(p.x, p.y));
  path.quadraticCurveTo(corners[2].x, corners[2].y, pts[idx].x, pts[idx].y);
  edge = take(5); edge.forEach(p => path.lineTo(p.x, p.y));
  path.quadraticCurveTo(corners[3].x, corners[3].y, pts[0].x, pts[0].y);
  path.closePath();
  if (fill) { c.fillStyle = fill; c.fill(path); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(path); }
  return path;
}
function ptsPath(pts) {
  const path = new Path2D();
  pts.forEach((p, i) => i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y));
  path.closePath(); return path;
}
function tileQuad(c, x, y, inset, fill) {
  const i = inset || 0;
  poly(c, [P(x + i, y + i), P(x + 1 - i, y + i), P(x + 1 - i, y + 1 - i), P(x + i, y + 1 - i)], fill);
}
function bush(c, gx, gy, r, color) {
  if (drawSprite(c, "bush", gx, gy, r * 2.7, { shadowAlpha: .22 })) return;
  scaled(c, gx, gy, p => {
    shadow(c, gx, gy, r * 1.1, r * .5, .2);
    [[0, -r * .5, r], [-r * .72, -r * .28, r * .74], [r * .72, -r * .28, r * .74]].forEach(([dx, dy, rr]) => {
      c.fillStyle = color; c.beginPath(); c.arc(p.x + dx, p.y + dy, rr, 0, 7); c.fill(); });
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.arc(p.x - r * .32, p.y - r * .82, r * .4, 0, 7); c.fill();
    c.fillStyle = "#ff9ec4";
    for (let i = 0; i < 4; i++) { c.beginPath();
      c.arc(p.x + (hash(gx, i, 71) - .5) * r * 1.5, p.y - r * (.3 + hash(i, gy, 72) * .55), 2.6, 0, 7); c.fill(); }
  });
}
function flowers(c, x, y, w, h, seed, n) {
  const cols = ["#ffa8c0", "#ffd98a", "#ffffff", "#ffb7a5", "#f9c6d8"];
  for (let i = 0; i < n; i++) {
    const fx = x + hash(seed, i, 1) * w, fy = y + hash(i, seed, 2) * h;
    const p = P(fx, fy), s = depthScale(fy);
    line(c, p, { x: p.x, y: p.y - 5 * s }, "rgba(46,120,52,.55)", 1.4 * s);
    c.fillStyle = cols[(hash(i, seed, 3) * cols.length) | 0];
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2;
      c.beginPath(); c.arc(p.x + Math.cos(a) * 2.3 * s, p.y - 6.5 * s + Math.sin(a) * 2.3 * s, 2.1 * s, 0, 7); c.fill(); }
    c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(p.x, p.y - 6.5 * s, 1.6 * s, 0, 7); c.fill();
  }
}
function grassTuft(c, gx, gy, seed) {
  const p = P(gx, gy), s = depthScale(gy);
  c.strokeStyle = "rgba(52,132,56,.75)"; c.lineWidth = 2 * s; c.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    c.beginPath(); c.moveTo(p.x + i * 3.4 * s, p.y);
    c.quadraticCurveTo(p.x + i * 4.6 * s, p.y - 6 * s, p.x + i * 6.4 * s + (hash(seed, i, 73) - .5) * 3, p.y - 10 * s);
    c.stroke();
  }
}

/* ---------------- 地面：等距浮岛，全部落在同一网格 ---------------- */
const PATH_TILES = new Set(["road","plaza","sidewalk","path","driveway","steps","terrace","apron","boardwalk","bridge"]);
function rectPath(x, y, w, h) {
  return ptsPath([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)]);
}
/* 地面静态缓存：黏土材质纹理只在区域/主题/素材就绪变化时重绘一次，
   每帧只贴一张底图，镜头拖动与人物动画不卡。 */
const groundCache = new WeakMap();
function drawGround(c, zone, time) {
  const texReady = texBatchVer;
  const key = zone.id + ":" + texReady + ":" + (zone.themeKey || "") + ":" +
    (zone.membership || "") + ":" + (zone.theme || "");
  let entry = groundCache.get(zone);
  if (!entry || entry.key !== key) {
    const cv = document.createElement("canvas");
    cv.width = 3072; cv.height = 1536;
    const g = cv.getContext("2d");
    g.translate(1536, 768);
    const saved = [view.camGX, view.camGY, view.panGX, view.panGY];
    view.camGX = 20; view.camGY = 20; view.panGX = 0; view.panGY = 0;
    drawGroundRaw(g, zone, 0);
    [view.camGX, view.camGY, view.panGX, view.panGY] = saved;
    entry = { key, cv };
    groundCache.set(zone, entry);
  }
  const dx = camX() - 20, dy = camY() - 20;
  const ox = -1536 - (dx - dy) * TW / 2, oy = -768 - (dx + dy) * TH / 2;
  const halfW = view.w / (2 * view.zoom) + 4, halfH = view.h / (2 * view.zoom) + 4;
  const sx = Math.max(0, Math.floor(-halfW - ox)), sy = Math.max(0, Math.floor(-halfH - oy));
  const ex = Math.min(entry.cv.width, Math.ceil(halfW - ox)), ey = Math.min(entry.cv.height, Math.ceil(halfH - oy));
  if (ex > sx && ey > sy) c.drawImage(entry.cv, sx, sy, ex - sx, ey - sy, ox + sx, oy + sy, ex - sx, ey - sy);
}
function drawGroundRaw(c, zone, time) {
  const tileAt = (x, y) => (x >= 0 && y >= 0 && x < GRID && y < GRID) ? zone.tiles[y][x] : null;
  const M = 2.1;                                   // 岛屿外扩（主题 rim）
  /* ---- 黏土微缩底座收边：圆角轮廓 + 主题 rim + 草坡唇边/绿篱点缀 +
         带波浪地层的岛身侧面，不再是生硬切边的平面图 ---- */
  const rimTheme = {
    center: { rim: "#a9d96e", tex: "tex-grass", alpha: .55,  face: ["#c69a68", "#ac7f52", "#8c6640"],
              bumps: ["#6db344", "#79c24f", "#ffb7d5"] },
    bay:    { rim: "#cfe39a", tex: "tex-grass", alpha: .55,  face: ["#cfa06e", "#b98a58", "#9a7148"],
              bumps: ["#5da33e", "#6db344", "#79c24f"] },
    market: { rim: "#e8d5ac", tex: "tex-plaza", alpha: .58, face: ["#c2b096", "#ab9878", "#8f7c5e"],
              bumps: ["#4e9e52", "#57ab5e", "#4e9e52"] },
    forest: { rim: "#8fae57", tex: "tex-grass", alpha: .55,  face: ["#a87f52", "#8f6a42", "#745334"],
              bumps: ["#3f7d44", "#478f4b", "#356b3a"] },
    hill:   { rim: "#a9d96e", tex: "tex-grass", alpha: .55,  face: ["#c69a68", "#ac7f52", "#8c6640"],
              bumps: ["#6db344", "#79c24f", "#5da33e"] },
    home:   { rim: "#cfe39a", tex: "tex-grass", alpha: .55,  face: ["#cfa06e", "#b98a58", "#9a7148"],
              bumps: ["#5da33e", "#6db344", "#ffb7d5"] }
  }[zone.id] || { rim: "#a9d96e", tex: "tex-grass", alpha: .55,
              face: ["#c69a68", "#ac7f52", "#8c6640"], bumps: ["#6db344", "#79c24f", "#5da33e"] };
  /* 圆角矩形轮廓（网格坐标，顺时针）；faceStart/faceEnd 为南向侧面范围。
     家园 bounds = 地基外扩一圈岛唇，整个岛面就是地基，栏杆围最外圈。 */
  if (zone.id === "home") {          // 庭院风格落到岛缘材质：沙滩/青石/落樱/林缘
    const homeRim = {
      seaside: { rim: "#f2dfae", tex: "tex-sand", alpha: .62 },
      chinese: { rim: "#b9c8b4", tex: "tex-plaza", alpha: .42 },
      sakura:  { rim: "#f4cfdc", tex: "tex-lawn", alpha: .42 },
      forest:  { rim: "#7fa653", tex: "tex-grass", alpha: .62 }
    }[zone.theme];
    if (homeRim) Object.assign(rimTheme, homeRim);
  }
  const B = zone.bounds || { lo: -M, hi: GRID + M };
  const islandPts = (lo, hi, r) => {
    const pts = [];
    const edge = (x0, y0, x1, y1) => {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2));
      for (let i = 0; i < n; i++) pts.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]);
    };
    const arc = (cx, cy, a0, a1) => {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = lerp(a0, a1, i / n);
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    };
    edge(lo + r, lo, hi - r, lo);                       // 北边
    arc(hi - r, lo + r, -Math.PI / 2, 0);               // 东北圆角
    const faceStart = pts.length;
    edge(hi, lo + r, hi, hi - r);                       // 东边（东南侧面）
    arc(hi - r, hi - r, 0, Math.PI / 2);                // 东南圆角
    edge(hi - r, hi, lo + r, hi);                       // 南边（西南侧面）
    arc(lo + r, hi - r, Math.PI / 2, Math.PI);          // 西南圆角
    const faceEnd = pts.length;
    edge(lo, hi - r, lo, lo + r);                       // 西边
    arc(lo + r, lo + r, Math.PI, Math.PI * 1.5);        // 西北圆角
    return { pts, faceStart, faceEnd };
  };
  const outline = islandPts(B.lo, B.hi, zone.id === "home" ? 2.2 : 3.4);
  const grassOutline = zone.id === "home"
    ? islandPts(B.lo + .5, B.hi - .5, 1.9) : islandPts(-.9, GRID + .9, 2.6);
  const pathOf = o => ptsPath(o.pts.map(([gx, gy]) => P(gx, gy)));
  const islandPath = pathOf(outline);
  const THICK = 64;
  /* 岛身侧面：三层波浪地层 + 石粒 + 纵向柔光，两端收分 */
  {
    const facePts = outline.pts.slice(outline.faceStart, outline.faceEnd + 1)
      .map(([gx, gy]) => P(gx, gy));
    const taper = i => {
      const t = i / (facePts.length - 1);
      return .4 + .6 * Math.min(1, Math.min(t, 1 - t) * 14);
    };
    const depths = [0, 17, 36, THICK];
    rimTheme.face.forEach((col, band) => {
      const top = facePts.map((q, i) => ({ x: q.x,
        y: q.y + depths[band] * taper(i) + (band ? Math.sin(i * .55 + band * 2.1) * 2.2 : 0) }));
      const bot = facePts.map((q, i) => ({ x: q.x,
        y: q.y + depths[band + 1] * taper(i) + Math.sin(i * .55 + (band + 1) * 2.1) * 2.2 })).reverse();
      poly(c, top.concat(bot), col);
    });
    const se = P(B.hi, B.hi);
    const shadeG = c.createLinearGradient(0, se.y - 160, 0, se.y + THICK);
    shadeG.addColorStop(0, "rgba(255,242,214,.16)");
    shadeG.addColorStop(1, "rgba(62,42,22,.24)");
    const facePoly = facePts.concat(facePts.map((q, i) =>
      ({ x: q.x, y: q.y + THICK * taper(i) })).reverse());
    c.fillStyle = shadeG; c.fill(ptsPath(facePoly));
    fillPatternPath(c, ptsPath(facePoly), zone.id === "market" ? "tex-curb" : "tex-soil",
      3.4, .3, [B.lo, B.lo + (B.hi - B.lo) * .45, B.hi - B.lo, (B.hi - B.lo) * .62]);
    for (let i = 0; i < 130; i++) {                     // 土层石粒（确定性）
      const idx = Math.floor(hash(i, 4, 141) * facePts.length);
      const q = facePts[idx], d = 5 + hash(4, i, 142) * (THICK - 12) * taper(idx);
      ellipse(c, q.x + (hash(i, 9, 143) - .5) * 26, q.y + d,
              2.6 + hash(9, i, 144) * 3.4, 1.8 + hash(i, 2, 145) * 2,
              hash(i, 6, 146) > .5 ? "rgba(70,48,28,.18)" : "rgba(255,240,214,.22)");
    }
    if (zone.id === "market")                           // 石质护坡块缝
      for (let i = 2; i < facePts.length - 2; i += 3) {
        const q = facePts[i];
        line(c, { x: q.x, y: q.y + 7 }, { x: q.x, y: q.y + THICK * taper(i) - 6 },
             "rgba(92,76,56,.32)", 2);
      }
    c.lineCap = "round";                                // 底座下缘描边
    for (let i = 0; i < facePts.length - 1; i++)
      line(c, { x: facePts[i].x, y: facePts[i].y + THICK * taper(i) },
              { x: facePts[i + 1].x, y: facePts[i + 1].y + THICK * taper(i + 1) },
           "rgba(70,50,30,.4)", 3);
  }

  /* 主题 rim 顶面（海边沙滩 / 商业街石板边 / 溪谷林缘 / 山顶花坡） */
  c.fillStyle = rimTheme.rim; c.fill(islandPath);
  fillPatternPath(c, islandPath, rimTheme.tex, 4.2, rimTheme.alpha, [B.lo, B.lo, B.hi - B.lo, B.hi - B.lo]);
  /* 草地顶面（内缩一圈，露出 rim） */
  const grassPath = pathOf(grassOutline);
  c.fillStyle = "#79c24f"; c.fill(grassPath);
  fillPatternPath(c, grassPath, "tex-grass", 3.8, .52,
    [B.lo + .5, B.lo + .5, B.hi - B.lo - 1, B.hi - B.lo - 1]);
  /* 边缘收口（地面画完后调用）：草坡唇边 + 绿篱/花丛点缀 + 轮廓描边，
     道路/水面出口处自动留口，不压院门与传送门 */
  const drawIslandTrim = () => {
    const opening = (gx, gy) => {
      const t = tileAt(clamp(Math.floor(gx), 0, GRID - 1), clamp(Math.floor(gy), 0, GRID - 1));
      return PATH_TILES.has(t) || ["water", "stream", "seawall", "bridge"].includes(t);
    };
    const gPts = grassOutline.pts;
    c.lineCap = "round";
    if (zone.id === "home") {          // 木栏杆围地基最外圈，不再叠绿篱唇边
      c.strokeStyle = "rgba(110,80,45,.45)"; c.lineWidth = 3.5;
      c.stroke(islandPath);
      if (zone.theme === "seaside") {
        const fPts = outline.pts.slice(outline.faceStart, outline.faceEnd + 1);
        for (let i = 0; i < fPts.length - 1; i++) {
          const a = P(fPts[i][0], fPts[i][1]), b = P(fPts[i + 1][0], fPts[i + 1][1]);
          const wob = REDUCED ? 0 : Math.sin(time * 1.7 + i * 1.3) * 1.6;
          line(c, { x: a.x, y: a.y + 8 + wob }, { x: b.x, y: b.y + 8 + wob },
               "rgba(255,255,255,.6)", 4);
        }
      }
      return;
    }
    for (let i = grassOutline.faceStart; i < grassOutline.faceEnd; i++) {
      const [ax, ay] = gPts[i], [bx, by] = gPts[i + 1];
      if (opening((ax + bx) / 2, (ay + by) / 2)) continue;
      const a = P(ax, ay), b = P(bx, by);
      line(c, a, b, "#5da33e", 13);                     // 草坡唇边（悬挑）
      line(c, { x: a.x, y: a.y - 3.4 }, { x: b.x, y: b.y - 3.4 }, "#86cc58", 5.5);
    }
    /* 沿草地轮廓一圈绿篱团/花丛（间距均匀，大小交错） */
    let acc = 0;
    for (let i = 0; i < gPts.length; i++) {
      const [ax, ay] = gPts[i], [bx, by] = gPts[(i + 1) % gPts.length];
      const segLen = Math.hypot(bx - ax, by - ay);
      for (let d = acc; d < segLen; d += .55) {
        const gx = lerp(ax, bx, d / segLen), gy = lerp(ay, by, d / segLen);
        if (opening(gx, gy)) continue;
        const h1 = hash(Math.round(gx * 4), Math.round(gy * 4), 151);
        if (h1 < .1) continue;                          // 偶有缺口，像自然绿篱
        const jx = (hash(Math.round(gx * 4), Math.round(gy * 4), 152) - .5) * .34;
        const jy = (hash(Math.round(gy * 4), Math.round(gx * 4), 153) - .5) * .34;
        const q = P(gx + jx, gy + jy);
        const r = (zone.id === "market" ? 9.5 : 11) + h1 * 6.5;
        c.fillStyle = "rgba(46,96,44,.55)";
        c.beginPath(); c.arc(q.x, q.y - r * .4 + 3, r, 0, 7); c.fill();
        c.fillStyle = rimTheme.bumps[Math.floor(h1 * 97) % rimTheme.bumps.length];
        c.beginPath(); c.arc(q.x, q.y - r * .48, r * .94, 0, 7); c.fill();
        c.fillStyle = "rgba(255,255,255,.26)";
        c.beginPath(); c.arc(q.x - r * .32, q.y - r * .82, r * .34, 0, 7); c.fill();
        if (zone.id === "bay" && h1 > .72) {
          c.fillStyle = h1 > .86 ? "#ffffff" : "#ffd98a";
          c.beginPath(); c.arc(q.x + r * .3, q.y - r * .7, 2.6, 0, 7); c.fill();
        }
        if (zone.id === "hill" && h1 > .5) {           // 樱花点缀（不是粉色糖豆排）
          c.fillStyle = "#ffb7d5";
          c.beginPath(); c.arc(q.x + r * .28, q.y - r * .72, 3, 0, 7); c.fill();
          c.beginPath(); c.arc(q.x - r * .3, q.y - r * .55, 2.4, 0, 7); c.fill();
        }
      }
      acc = (acc + segLen) % .55;
    }
    if (zone.id === "hill")                             // 花坡 rim 落瓣
      for (let i = 0; i < 60; i++) {
        const [gx, gy] = outline.pts[Math.floor(hash(i, 8, 161) * outline.pts.length)];
        const q = P(gx * .965 + .7, gy * .965 + .7);
        c.fillStyle = "rgba(255,183,213,.8)";
        c.beginPath(); c.ellipse(q.x, q.y, 3.8, 2.3, hash(8, i, 162) * 3, 0, 7); c.fill();
      }
    c.strokeStyle = "rgba(110,80,45,.45)"; c.lineWidth = 3.5;   // 底座轮廓描边
    c.stroke(islandPath);
    if (zone.id === "forest") {                         // 溪流南出口小瀑布（柔和水帘 + 水雾泡沫）
      const qL = P(18.25, GRID + M - .08), qR = P(20.75, GRID + M - .08);
      const wg = c.createLinearGradient(0, qL.y, 0, qL.y + THICK);
      wg.addColorStop(0, "rgba(98,198,192,.72)"); wg.addColorStop(.55, "rgba(176,236,232,.62)"); wg.addColorStop(1, "rgba(255,255,255,.78)");
      c.fillStyle = wg; c.beginPath();
      c.moveTo(qL.x, qL.y); c.lineTo(qR.x, qR.y);
      c.quadraticCurveTo(qR.x + 6, qR.y + THICK * .55, qR.x + 2, qR.y + THICK - 2);
      c.lineTo(qL.x - 2, qL.y + THICK - 2);
      c.quadraticCurveTo(qL.x - 6, qL.y + THICK * .55, qL.x, qL.y);
      c.closePath(); c.fill();
      for (let i = 0; i < 6; i++) {
        const t = (i + .5) / 6;
        const sx = lerp(qL.x + 4, qR.x - 4, t), sy = lerp(qL.y, qR.y, t);
        const sway = REDUCED ? 0 : Math.sin(time * 2.6 + i * 1.4) * 3.2;
        c.strokeStyle = i % 2 ? "rgba(255,255,255,.58)" : "rgba(215,248,245,.48)";
        c.lineWidth = i % 2 ? 3.2 : 2.2; c.lineCap = "round";
        c.beginPath(); c.moveTo(sx, sy + 2);
        c.bezierCurveTo(sx + sway, sy + THICK * .35, sx - sway * .7, sy + THICK * .7, sx + sway * .5, sy + THICK - 5);
        c.stroke();
      }
      const base = P(19.5, GRID + M);
      ellipse(c, base.x, base.y + THICK - 2, 52, 13, "rgba(255,255,255,.72)");
      ellipse(c, base.x - 24, base.y + THICK - 7, 19, 8, "rgba(235,252,250,.65)");
      ellipse(c, base.x + 25, base.y + THICK - 8, 17, 7, "rgba(235,252,250,.6)");
      ellipse(c, base.x, base.y + THICK - 9, 14, 6, "rgba(255,255,255,.82)");
    }
    if (zone.id === "bay" || (zone.id === "home" && zone.theme === "seaside")) { // 海水贴岛身的泡沫边
      const fPts = outline.pts.slice(outline.faceStart, outline.faceEnd + 1);
      c.lineCap = "round";
      for (let i = 0; i < fPts.length - 1; i++) {
        if (fPts[i][0] < 32.6) continue;
        const a = P(fPts[i][0], fPts[i][1]), b = P(fPts[i + 1][0], fPts[i + 1][1]);
        const wob = REDUCED ? 0 : Math.sin(time * 1.7 + i * 1.3) * 1.6;
        line(c, { x: a.x, y: a.y + 6 + wob }, { x: b.x, y: b.y + 6 + wob },
             "rgba(255,255,255,.6)", 4);
        if (i % 4 === 0)
          line(c, { x: a.x, y: a.y + 8 }, { x: a.x, y: a.y + 24 }, "rgba(255,255,255,.3)", 3.4);
      }
    }
  };

  /* 街区地貌延伸到岛缘（与网格内地块同宽同向，无缝衔接） */
  const ext = [];
  if (zone.id === "center") {
    ext.push([18, -2.1, 4, GRID + 4.2, "#ecd9ae", "tex-plaza", 2.2, .34]);   // 广场大道直达岛缘
    ext.push([-2.1, 18, GRID + 4.2, 4, "#ecd9ae", "tex-plaza", 2.2, .34]);
  } else if (zone.id === "bay") {
    ext.push([33, -2.1, 9.1, GRID + 4.2, "#3fb6d9", "tex-sea", 3.2, .3]);    // 海水直达岛缘
    ext.push([31, -2.1, 2, GRID + 4.2, "#c08d58", "tex-boardwalk", 1.8, .42]);    // 木栈道
    ext.push([30, -2.1, 1, GRID + 4.2, "#a8b0b4", "tex-plaza", 2.2, .34]);   // 石质护堤
    ext.push([15, -2.1, 4, GRID + 4.2, "#d9c096", "tex-plaza", 2.2, .34]);   // 滨海大道
    ext.push([14, -2.1, 1, GRID + 4.2, "#ecdcba", "tex-plaza", 2.2, .34]);
    ext.push([19, -2.1, 1, GRID + 4.2, "#ecdcba", "tex-plaza", 2.2, .34]);
    ext.push([-2.1, 18, 35.1, 4, "#d9c096", "tex-plaza", 2.2, .34]);         // 横街直达观景台
  } else if (zone.id === "market") {
    ext.push([18, -2.1, 4, GRID + 4.2, "#d9c096", "tex-plaza", 2.2, .34]);
    ext.push([-2.1, 18, GRID + 4.2, 4, "#d9c096", "tex-plaza", 2.2, .34]);
  } else if (zone.id === "forest") {
    ext.push([17, -2.1, 1, GRID + 4.2, "#e0d0a4", "tex-sand", 3, .35]);      // 溪岸
    ext.push([21, -2.1, 1, GRID + 4.2, "#e0d0a4", "tex-sand", 3, .35]);
    ext.push([18, -2.1, 3, GRID + 4.2, "#46bfae", "tex-sea", 3.2, .3]);      // 小溪切过岛缘
    ext.push([-2.1, 18, 19.1, 4, "#d9c096", "tex-plaza", 2.2, .34]);         // 林间石板路
    ext.push([22, 18, 20.1, 4, "#d9c096", "tex-plaza", 2.2, .34]);
  } else if (zone.id === "hill") {
    ext.push([17, -2.1, 1, GRID + 4.2, "#ecdcba", "tex-plaza", 2.2, .34]);
    ext.push([22, -2.1, 1, GRID + 4.2, "#ecdcba", "tex-plaza", 2.2, .34]);
    ext.push([18, -2.1, 4, GRID + 4.2, "#d3ba8f", "tex-plaza", 2.2, .34]);   // 石阶大道
    ext.push([-2.1, 18, GRID + 4.2, 4, "#d9c096", "tex-plaza", 2.2, .34]);   // 山腰横街
  }
  c.save(); c.clip(islandPath);                         // 地貌延伸不越过圆角岛缘
  ext.forEach(([x, y, w, h, col, tex, tiles, alpha]) => {
    const rp = rectPath(x, y, w, h);
    c.fillStyle = col; c.fill(rp);
    fillPatternPath(c, rp, tex, tiles, alpha, [x, y, w, h]);
  });
  c.restore();

  /* 视口内的格子范围（地面逐格绘制只跑这一段，拖动/缩放更流畅） */
  const corners = [[0, 0], [view.w, 0], [0, view.h], [view.w, view.h]].map(([sx, sy]) => screenToWorld(sx, sy));
  const vx0 = clamp(Math.floor(Math.min(...corners.map(q => q.gx))) - 3, 0, GRID - 1);
  const vx1 = clamp(Math.ceil(Math.max(...corners.map(q => q.gx))) + 3, 0, GRID - 1);
  const vy0 = clamp(Math.floor(Math.min(...corners.map(q => q.gy))) - 3, 0, GRID - 1);
  const vy1 = clamp(Math.ceil(Math.max(...corners.map(q => q.gy))) + 3, 0, GRID - 1);
  /* 逐格菱形底色（棋盘微差，黏土颗粒纹理叠加在下面统一裁剪） */
  for (let y = vy0; y <= vy1; y++) for (let x = vx0; x <= vx1; x++) {
    const t = zone.tiles[y][x];
    if (!t) continue;                  // 家园地基外：只有岛唇/水面/天空
    const cols = TILE_COLORS[t] || TILE_COLORS.grass;
    tileQuad(c, x, y, -.015, cols[(x + y) % 2]);
  }
  const overlayTiles = (types, tex, tiles, alpha) => {
    const pth = new Path2D(); let any = false;
    for (let y = vy0; y <= vy1; y++) for (let x = vx0; x <= vx1; x++) {
      if (!types.includes(zone.tiles[y][x])) continue;
      const q = [P(x - .03, y - .03), P(x + 1.03, y - .03), P(x + 1.03, y + 1.03), P(x - .03, y + 1.03)];
      q.forEach((pt, i) => i ? pth.lineTo(pt.x, pt.y) : pth.moveTo(pt.x, pt.y));
      pth.closePath(); any = true;
    }
    if (any) fillPatternPath(c, pth, tex, tiles, alpha, [vx0, vy0, vx1 - vx0 + 1, vy1 - vy0 + 1]);
  };
  overlayTiles(["grass"], "tex-grass", 3.8, .4);
  overlayTiles(["lawn","petgrass","parkgrass"], "tex-lawn", 3.8, .4);
  overlayTiles(["flowerbed"], "tex-lawn", 3.2, .48);
  overlayTiles(["road","plaza","apron","terrace","driveway","steps"], "tex-plaza", 2.5, .44);
  overlayTiles(["sidewalk","seawall"], "tex-curb", 2.4, .42);
  overlayTiles(["path"], "tex-stepping", 1.9, .5);
  overlayTiles(["boardwalk","bridge"], "tex-boardwalk", 2.1, .52);
  overlayTiles(["water","stream"], "tex-sea", 3.4, .5);
  overlayTiles(["sand","bank"], "tex-sand", 3.2, .58);
  overlayTiles(["reserved","track"], "tex-soil", 3.2, .42);

  /* 地块草坪 / 公建石板基座描边（公建平贴石板，无绿草方块） */
  zone.plots.forEach(p => {
    groundPatch(c, p.x + .1, p.y + .1, p.w - .2, p.h - .2, .22,
      p.vip ? "rgba(255,240,190,.16)" : "rgba(255,255,255,.08)", "rgba(255,255,240,.4)", 2);
  });
  zone.venues.forEach(v => {
    if (v.key === "petpark")
      groundPatch(c, v.x + .1, v.y + .1, v.w - .2, v.h - .2, .22, "rgba(255,255,255,.08)", "rgba(255,255,240,.45)", 2);
    else if (v.reserved)
      groundPatch(c, v.x + .1, v.y + .1, v.w - .2, v.h - .2, .22, "rgba(255,244,200,.25)", "rgba(190,160,105,.55)", 2);
    else
      groundPatch(c, v.x - .55, v.y - .55, v.w + 1.1, v.h + 1.1, .3, "rgba(255,248,225,.18)", "rgba(205,180,130,.5)", 2.2);
  });

  /* 路缘石：道路与草地交界的整齐亮边（沿网格线） */
  c.lineCap = "round";
  for (let y = vy0; y <= vy1; y++) for (let x = vx0; x <= vx1; x++) {
    const t = zone.tiles[y][x];
    if (!PATH_TILES.has(t) && t !== "seawall") continue;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const nt = tileAt(x + dx, y + dy);
      const a2 = dx === 1 ? P(x + 1, y) : dx === -1 ? P(x, y) : dy === 1 ? P(x, y + 1) : P(x, y);
      const b2 = dx === 1 ? P(x + 1, y + 1) : dx === -1 ? P(x, y + 1) : dy === 1 ? P(x + 1, y + 1) : P(x + 1, y);
      if ((t === "road" || t === "steps") && nt === "sidewalk") {   // 车行道与人行道分界
        line(c, a2, b2, "rgba(170,140,95,.55)", 2.6); return;
      }
      if (t === "boardwalk" && nt === "seawall") {
        line(c, a2, b2, "rgba(130,85,45,.6)", 3); return;
      }
      if (nt && (PATH_TILES.has(nt) || nt === "seawall")) return;
      const a = dx === 1 ? P(x + 1, y) : dx === -1 ? P(x, y) : dy === 1 ? P(x, y + 1) : P(x, y);
      const b = dx === 1 ? P(x + 1, y + 1) : dx === -1 ? P(x, y + 1) : dy === 1 ? P(x + 1, y + 1) : P(x + 1, y);
      line(c, a, b, "rgba(255,248,225,.8)", 3);
      line(c, { x: a.x, y: a.y + 2.2 }, { x: b.x, y: b.y + 2.2 }, "rgba(160,125,80,.28)", 2);
    });
  }

  /* VIP 车道描边 + 中心汀步：轴线与院门中心重合，垂直于道路直连路缘，
     与主路同色时也能一眼看清车道走向（地面层绘制，不遮走动的人物） */
  zone.plots.filter(p => p.vip && zone.id !== "home").forEach(p => {
    const L = vipLayout(p), outLen = zone.id === "bay" ? 2.05 : 4.05;
    const inLen = p.w >= 12 ? 4 : 3;
    const u0 = L.east ? p.w - inLen : -outLen, u1 = L.east ? p.w + outLen : inLen;
    [-1.5, 1.5].forEach(off => {
      line(c, P(p.x + u0, p.y + L.gateV + off), P(p.x + u1, p.y + L.gateV + off),
           "rgba(255,248,225,.85)", 4);
      line(c, P(p.x + u0, p.y + L.gateV + off + .09), P(p.x + u1, p.y + L.gateV + off + .09),
           "rgba(150,118,74,.4)", 2);
    });
    for (let u = u0 + .55; u < u1 - .2; u += 1.05) {
      const q = P(p.x + u, p.y + L.gateV);
      ellipse(c, q.x, q.y + 1.6, 13.5, 6.8, "rgba(120,95,60,.22)");
      ellipse(c, q.x, q.y, 13, 6.5, "#f0e2bc", "rgba(170,140,95,.55)", 1.6);
    }
  });

  /* 中心广场铺装环 + 喷泉基座 */
  if (zone.id === "market") {
    [[15.4, 15.4], [16.9, 16.9]].forEach(([o, oo]) => {
      const sz = 40 - o * 2;
      groundPatch(c, o, oo, sz, sz, .3, null, "rgba(214,150,95,.4)", 3);
    });
    const fp = P(20, 20);
    ellipse(c, fp.x, fp.y + 6, 136, 68, "rgba(43,84,40,.14)");
    ellipse(c, fp.x, fp.y, 130, 65, "#e9dcbc", "rgba(180,150,105,.55)", 2.4);
    ellipse(c, fp.x, fp.y, 114, 57, "#f4ead0");
  }

  /* 小镇中心：广场徽章 + 车站轨道 + 湖岸泡沫/荷叶（全部贴网格） */
  if (zone.id === "center") {
    [[16.5, 16.5], [17.8, 17.8]].forEach(([o, oo]) => {
      const sz = 40 - o * 2;
      groundPatch(c, o, oo, sz, sz, .3, null, "rgba(214,150,95,.42)", 3);
    });
    const mp = P(20, 20);
    ellipse(c, mp.x, mp.y + 4, 92, 46, "rgba(43,84,40,.12)");
    ellipse(c, mp.x, mp.y, 88, 44, "#f4ead0", "rgba(180,150,105,.55)", 2.4);
    ellipse(c, mp.x, mp.y, 66, 33, null, "rgba(214,150,95,.5)", 2.4);
    for (let i = 0; i < 8; i++) {                        // 罗盘星芒
      const a = i * Math.PI / 4, r = i % 2 ? 34 : 56;
      line(c, mp, { x: mp.x + Math.cos(a) * r, y: mp.y + Math.sin(a) * r * .5 },
           "rgba(214,150,95,.55)", 3);
    }
    ellipse(c, mp.x, mp.y, 15, 7.5, "#ffd76a", "rgba(190,140,60,.6)", 2);
    /* 轨道：枕木 + 双钢轨 + 两端木质车挡收尾，不再直插花坛与石板路 */
    for (let gx = 6.0; gx <= 15.8; gx += .58) {
      line(c, P(gx, 13.18), P(gx, 14.82), "rgba(122,82,48,.75)", 5);
    }
    [13.45, 14.55].forEach(gy => {
      line(c, P(5.8, gy), P(16.0, gy), "#8f9aa0", 3.4);
      line(c, P(5.8, gy - .07), P(16.0, gy - .07), "rgba(255,255,255,.65)", 1.4);
    });
    [5.75, 16.05].forEach(bx => {                        // 两端复古木质车挡
      const a = P(bx, 13.15), b = P(bx, 14.85);
      line(c, { x: a.x, y: a.y - 9 }, { x: b.x, y: b.y - 9 }, "#8a5a3b", 6.5);
      line(c, { x: a.x, y: a.y - 10 }, { x: b.x, y: b.y - 10 }, "#d89b60", 2.5);
      [13.4, 14.6].forEach(by => {
        const p = P(bx, by);
        line(c, p, { x: p.x, y: p.y - 13 }, "#6d442a", 4);
      });
    });
    /* 湖岸泡沫 + 荷叶 + 水波 */
    for (let y = 25; y < 35; y++) for (let x = 5; x < 15; x++) {
      if (zone.tiles[y][x] !== "water") continue;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nt = tileAt(x + dx, y + dy);
        if (nt !== "sand") return;
        const a = dx === 1 ? P(x + 1, y) : dx === -1 ? P(x, y) : dy === 1 ? P(x, y + 1) : P(x, y);
        const b = dx === 1 ? P(x + 1, y + 1) : dx === -1 ? P(x, y + 1) : dy === 1 ? P(x + 1, y + 1) : P(x + 1, y);
        const wob = REDUCED ? 0 : Math.sin(time * 1.6 + x + y) * 1.4;
        line(c, { x: a.x, y: a.y + wob }, { x: b.x, y: b.y + wob }, "rgba(255,255,255,.65)", 3);
      });
    }
    [[7.2, 27.4], [12.8, 26.6], [8.6, 32.8], [13.2, 33.2], [6.4, 30.6]].forEach(([lx, ly], i) => {
      const q = P(lx, ly);
      ellipse(c, q.x, q.y, 15, 7.5, "#57ab5e", "rgba(46,120,52,.5)", 1.6);
      ellipse(c, q.x - 4, q.y - 2, 6, 3, "rgba(255,255,255,.35)");
      if (i % 2 === 0) { c.fillStyle = "#ffb7d5"; c.beginPath(); c.arc(q.x + 5, q.y - 3, 4.4, 0, 7); c.fill();
        c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(q.x + 5, q.y - 3, 1.8, 0, 7); c.fill(); }
    });
    for (let i = 0; i < 12; i++) {
      const gx = 6 + hash(i, 21, 201) * 8, gy = 26 + hash(21, i, 202) * 8;
      if (gy > 28.6 && gy < 31.4 && gx > 10.6) continue;   // 避开栈道
      const q = P(gx, gy);
      c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2;
      c.beginPath(); c.arc(q.x + Math.sin(time * 1.5 + i * 1.9) * 4, q.y, 7, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
    }
    /* 草坪步道汀步点缀 */
    steppingStones(c, 27.5, 22.6, 27.5, 35.4, 9, .8);
  }

  /* 主路中心虚线（沿网格方向） */
  const dashes = (x0, y0, x1, y1, skip) => {
    const len = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(len);
    for (let i = 0; i < n; i++) {
      const t0 = (i + .22) / len, t1 = (i + .72) / len;
      const gx = lerp(x0, x1, (t0 + t1) / 2), gy = lerp(y0, y1, (t0 + t1) / 2);
      if (skip && skip(gx, gy)) continue;
      line(c, P(lerp(x0, x1, t0), lerp(y0, y1, t0)), P(lerp(x0, x1, t1), lerp(y0, y1, t1)),
        "rgba(255,252,240,.55)", 3);
    }
  };
  if (zone.id === "bay") {
    dashes(16.5, -.5, 16.5, 40.5, (gx, gy) => gy > 17.6 && gy < 22.4);
    dashes(-.5, 20, 29.5, 20, gx => gx > 13.6 && gx < 19.6);
  }
  if (zone.id === "market") {
    dashes(20, -.5, 20, 40.5, (gx, gy) => gy > 14.4 && gy < 25.6);
    dashes(-.5, 20, 40.5, 20, gx => gx > 14.4 && gx < 25.6);
  }
  if (zone.id === "forest") dashes(-.5, 20, 40.5, 20, gx => gx > 16.6 && gx < 23.4);

  /* 海景湾/海边家园：木栈道木板缝 + 海侧栏杆柱绳 + 护堤石缝 + 海浪泡沫 */
  if (zone.id === "bay") {
    for (let y = -.5; y <= 40.5; y += .5)
      line(c, P(31.04, y), P(32.96, y), "rgba(110,70,35,.4)", 2);
    line(c, P(31.06, -.9), P(31.06, 40.9), "rgba(130,85,45,.55)", 3.4);
    line(c, P(32.94, -.9), P(32.94, 40.9), "rgba(130,85,45,.55)", 3.4);
    for (let y = 0; y <= 40; y += 2) {                 // 栏杆柱 + 垂绳（观景台处开口）
      if (y >= 18 && y < 22) continue;
      const a = P(32.88, y), b = P(32.88, y + 2);
      line(c, a, { x: a.x, y: a.y - 26 }, "#8a5a3b", 4.6);
      c.fillStyle = "#a8743f"; c.beginPath(); c.arc(a.x, a.y - 28, 4.4, 0, 7); c.fill();
      c.strokeStyle = "rgba(240,230,205,.9)"; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(a.x, a.y - 24);
      c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 15, b.x, b.y - 24); c.stroke();
    }
    for (let y = 0; y <= 40; y += 1)                   // 护堤石块缝
      line(c, P(30.05, y), P(30.95, y), "rgba(110,120,125,.45)", 2);
    for (let y = -1; y < 41; y += .9) {                // 泡沫浪边（动画）
      const wx = 33.14 + Math.sin(time * 1.4 + y * 1.2) * .06;
      line(c, P(wx, y), P(wx, y + .55),
        "rgba(255,255,255," + (.5 + .35 * Math.sin(time * 1.4 + y)) + ")", 3.2);
    }
    for (let i = 0; i < 30; i++) {                     // 海面波光
      const gx = 34 + hash(i, 7, 81) * 6.4, gy = hash(7, i, 82) * 40;
      const p = P(gx, gy), off = Math.sin(time * 1.6 + i * 1.7) * 5;
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2;
      c.beginPath(); c.arc(p.x + off, p.y, 8, Math.PI * 1.08, Math.PI * 1.72); c.stroke();
    }
  }

  /* 森林溪谷：溪岸泡沫 + 木桥（与石板路等宽，木板/护栏/拱面全网格对齐） */
  if (zone.id === "forest") {
    for (let y = -1; y < 41; y += .85) {
      if (y > 17.2 && y < 22.8) continue;
      [18.12, 20.88].forEach(bx =>
        line(c, P(bx + Math.sin(y * 1.3 + time * 1.5) * .04, y), P(bx, y + .8),
          "rgba(255,255,255,.65)", 2.4));
      if (hash(y | 0, 3, 85) > .55) {
        const p = P(19.5 + (hash(3, y | 0, 86) - .5) * 1.4, y + .5);
        c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 1.8;
        c.beginPath(); c.arc(p.x + Math.sin(time * 1.8 + y * 2) * 4, p.y, 6, Math.PI * 1.12, Math.PI * 1.68); c.stroke();
      }
    }
    /* 桥拱南面：石木拱身 + 拱洞（洞里是溪水与泡沫） */
    const a = P(17, 22), b = P(23, 22);
    poly(c, [a, b, { x: b.x, y: b.y + 27 }, { x: a.x, y: a.y + 27 }], "#a87a4c");
    poly(c, [a, b, { x: b.x, y: b.y + 7 }, { x: a.x, y: a.y + 7 }], "#bd8f5c");
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    c.fillStyle = "#35a894"; c.beginPath();
    c.ellipse(mx, my + 27, 58, 21, Math.atan2(b.y - a.y, b.x - a.x), Math.PI, 0);
    c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(mx, my + 25, 46, 15, Math.atan2(b.y - a.y, b.x - a.x), Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    line(c, { x: a.x, y: a.y + 27 }, { x: b.x, y: b.y + 27 }, "rgba(110,70,35,.55)", 3);
    /* 桥面木板（垂直于行进方向）+ 边梁 */
    for (let x = 17; x <= 23.01; x += .5)
      line(c, P(x, 18.04), P(x, 21.96), "rgba(110,70,35,.42)", 2.2);
    line(c, P(17, 18.06), P(23, 18.06), "rgba(130,85,45,.6)", 4);
    line(c, P(17, 21.94), P(23, 21.94), "rgba(130,85,45,.6)", 4);
  }

  /* 山顶花园：石阶横纹 + 樱花瓣落点 */
  if (zone.id === "hill") {
    for (let y = -1; y <= 41; y += 1) {
      line(c, P(18.05, y), P(21.95, y), "rgba(170,140,95,.55)", 2.6);
      line(c, P(18.05, y + .09), P(21.95, y + .09), "rgba(255,252,240,.5)", 1.8);
    }
    for (let i = 0; i < 46; i++) {
      const gx = 16.6 + hash(i, 5, 83) * 6.8, gy = hash(5, i, 84) * 40;
      const p = P(gx, gy);
      c.fillStyle = "rgba(255,183,213,.75)"; c.beginPath();
      c.ellipse(p.x, p.y, 3.6, 2.2, hash(i, 9, 85) * 3, 0, 7); c.fill();
    }
  }

  /* 地面点缀：草叶 / 花 / 路面小石（确定性散布，不随镜头漂移） */
  for (let y = vy0; y <= vy1; y++) for (let x = vx0; x <= vx1; x++) {
    const t = zone.tiles[y][x], h1 = hash(x, y, 91), h2 = hash(y, x, 92);
    if (t === "grass" || t === "lawn" || t === "petgrass" || t === "flowerbed") {
      if (h1 > .7) grassTuft(c, x + .2 + h2 * .6, y + .25 + h1 * .55, x * 31 + y);
      if ((t === "flowerbed" && h2 > .58) || h2 > .965)
        flowers(c, x + .15, y + .15, .7, .7, x * 17 + y * 7, t === "flowerbed" ? 2 : 1);
    } else if (PATH_TILES.has(t) && h1 > .78) {
      const p = P(x + .25 + h2 * .5, y + .3 + h1 * .4);
      ellipse(c, p.x, p.y, 3.2, 1.9, "rgba(180,150,105,.4)");
    }
  }
  drawIslandTrim();
}
/* ---------------- 围栏（严格沿地块网格边，院门留口） ---------------- */
function picket(c, gx, gy, hgt, color) {
  const p = P(gx, gy), w = 8.5;
  shadow(c, gx, gy, 8, 3.6, .16);
  const pg = c.createLinearGradient(p.x - w / 2, 0, p.x + w / 2, 0);
  pg.addColorStop(0, "#fffdf4"); pg.addColorStop(.55, color); pg.addColorStop(1, "#e4cda6");
  c.fillStyle = pg;
  c.beginPath();
  c.moveTo(p.x - w / 2, p.y); c.lineTo(p.x - w / 2, p.y - hgt + w / 2);
  c.quadraticCurveTo(p.x - w / 2, p.y - hgt, p.x, p.y - hgt);
  c.quadraticCurveTo(p.x + w / 2, p.y - hgt, p.x + w / 2, p.y - hgt + w / 2);
  c.lineTo(p.x + w / 2, p.y); c.closePath(); c.fill();
  c.fillStyle = "rgba(160,120,70,.24)"; c.fillRect(p.x + w * .18, p.y - hgt + 4, w * .3, hgt - 4);
  c.fillStyle = "rgba(255,255,255,.65)"; c.fillRect(p.x - w * .34, p.y - hgt + 5, 1.7, hgt - 8);
}
/* 黏土木栏杆柱：圆头木桩 + 木纹高光，与房子同材质 */
function woodPost(c, gx, gy, hgt, palette) {
  const p = P(gx, gy), w = 9.5;
  const pal = palette || ["#d9a868", "#b97f4a", "#8a5a3b"];
  shadow(c, gx, gy, 9, 4, .18);
  const pg = c.createLinearGradient(p.x - w / 2, 0, p.x + w / 2, 0);
  pg.addColorStop(0, pal[0]); pg.addColorStop(.5, pal[1]); pg.addColorStop(1, shade(pal[1], .78));
  c.fillStyle = pg;
  c.beginPath();
  c.moveTo(p.x - w / 2, p.y); c.lineTo(p.x - w / 2, p.y - hgt + w / 2);
  c.quadraticCurveTo(p.x - w / 2, p.y - hgt, p.x, p.y - hgt);
  c.quadraticCurveTo(p.x + w / 2, p.y - hgt, p.x + w / 2, p.y - hgt + w / 2);
  c.lineTo(p.x + w / 2, p.y); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,240,210,.5)"; c.fillRect(p.x - w * .32, p.y - hgt + 5, 1.8, hgt - 9);
  c.fillStyle = "rgba(90,55,25,.35)"; c.fillRect(p.x + w * .16, p.y - hgt + 4, w * .26, hgt - 6);
  ellipse(c, p.x, p.y - hgt + 1.5, w * .42, 2.6, pal[2] || "#e8c491");
}
/* 家园木栏杆一段：双横杆 + 密排木桩，沿地基边对齐，转角桩重合无缺口，
   院门留口 + 双门柱 + 小木门半开 */
function woodFenceRun(c, x0, y0, x1, y1, gateT, themeKey) {
  const theme = HOME_THEMES[themeKey || state.home.theme] || HOME_THEMES.chinese;
  const pal = theme.fence || ["#d9a868", "#b97f4a", "#ffc93c"];
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len * 2));
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n), i / n]);
  const inGate = t => gateT >= -1 && Math.abs(t - gateT) * len < .78;
  [27, 15].forEach(hgt => {                              // 双横杆（跳过院门）
    let prev = null;
    pts.forEach(([gx, gy, t]) => {
      const p = P(gx, gy);
      const cur = { x: p.x, y: p.y - hgt };
      if (prev && !inGate(t) && !inGate(prev.t)) {
        line(c, { x: prev.x, y: prev.y + 2.4 }, { x: cur.x, y: cur.y + 2.4 }, "rgba(110,70,35,.55)", 7);
        line(c, prev, cur, pal[1], 5.6);
        line(c, { x: prev.x, y: prev.y - 2 }, { x: cur.x, y: cur.y - 2 }, "rgba(255,240,210,.65)", 1.8);
      }
      prev = Object.assign(cur, { t });
    });
  });
  pts.forEach(([gx, gy, t], i) => {
    if (inGate(t)) return;
    woodPost(c, gx, gy, 38, pal);
    if (i % 6 === 0) {                 // 风格小饰：红灯笼/贝壳球/樱花球/绿叶球
      const q = P(gx, gy);
      c.fillStyle = pal[2]; c.beginPath(); c.arc(q.x, q.y - 43, 4.6, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(q.x - 1.4, q.y - 44.6, 1.4, 0, 7); c.fill();
    }
  });
  if (gateT >= 0 && gateT <= 1) {                        // 院门：双门柱 + 半开小木门
    const gx = lerp(x0, x1, gateT), gy = lerp(y0, y1, gateT);
    const horiz = Math.abs(x1 - x0) > Math.abs(y1 - y0);
    const posts = [-.85, .85].map(off => horiz ? [gx + off, gy] : [gx, gy + off]);
    posts.forEach(([px, py]) => {
      woodPost(c, px, py, 52, pal);
      const q = P(px, py);
      c.fillStyle = pal[2]; c.beginPath(); c.arc(q.x, q.y - 56, 5.4, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.arc(q.x - 1.6, q.y - 58, 1.7, 0, 7); c.fill();
      bush(c, px + (horiz ? 0 : -.3), py + (horiz ? .3 : 0), 8.5);
    });
    /* 半开的木门扇（向院内斜开，不挡路） */
    const a = P(posts[0][0], posts[0][1]);
    const b = horiz ? P(gx + .1, gy + .85) : P(gx + .85, gy + .1);
    [34, 22, 10].forEach(hgt => {
      line(c, { x: a.x, y: a.y - hgt }, { x: b.x, y: b.y - hgt }, "#b97f4a", 5);
      line(c, { x: a.x, y: a.y - hgt - 2 }, { x: b.x, y: b.y - hgt - 2 }, "rgba(255,240,210,.55)", 1.6);
    });
    [.18, .5, .82].forEach(t => {
      const qx = lerp(a.x, b.x, t), qy = lerp(a.y, b.y, t);
      line(c, { x: qx, y: qy - 40 }, { x: qx, y: qy - 4 }, "#a8743f", 5.4);
    });
  }
}
/* 一段围栏（可为整边或单格分段）；gateT 为院门中心在本段的相对位置，可超出 0..1 */
function fenceRun(c, x0, y0, x1, y1, gateT, vip, lowHedge) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len * 2.6));
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n), i / n]);
  const inGate = t => gateT >= -1 && Math.abs(t - gateT) * len < (vip ? 1.52 : .58);
  [.36, .7].forEach(f => {                              // 横杆两道（跳过院门）
    let prev = null;
    pts.forEach(([gx, gy, t]) => {
      const p = P(gx, gy);
      const cur = { x: p.x, y: p.y - (vip ? (lowHedge ? 17 : 34) : 36) * f };
      if (prev && !inGate(t) && !inGate(prev.t)) {
        line(c, { x: prev.x, y: prev.y + 2 }, { x: cur.x, y: cur.y + 2 },
             vip ? "rgba(38,92,45,.55)" : "rgba(170,138,92,.55)", vip ? 10 : 6.4);
        line(c, prev, cur, vip ? "#478f4b" : "#f7e8c8", vip ? 8 : 5.2);
        line(c, { x: prev.x, y: prev.y - 2 }, { x: cur.x, y: cur.y - 2 },
             vip ? "rgba(190,240,170,.5)" : "rgba(255,255,255,.75)", 1.8);
      }
      prev = Object.assign(cur, { t });
    });
  });
  pts.forEach(([gx, gy, t], i) => {
    if (inGate(t)) return;
    if (vip) {                                          // 绿篱：黏土灌木精灵连续成篱，大小交错
      const rr = (i % 2 ? 13.5 : 15) * (lowHedge ? .52 : 1);
      if (!drawSprite(c, "bush", gx, gy, rr * 3.15, { shadowAlpha: .18 })) {
        const p = P(gx, gy);
        const hg = c.createRadialGradient(p.x - 5, p.y - rr - 8, 2, p.x, p.y - rr, rr * 1.25);
        hg.addColorStop(0, "#7cc46a"); hg.addColorStop(.65, i % 2 ? "#57ab5e" : "#4e9e52"); hg.addColorStop(1, "#3d7d45");
        c.fillStyle = hg; c.beginPath(); c.arc(p.x, p.y - rr - 1, rr, 0, 7); c.fill();
      }
      if (hash(gx * 3, gy, 95) > .62) flowers(c, gx + .12, gy - .18, .2, .12, gx * 9 + gy, 2);
    } else picket(c, gx, gy, 37, "#fff3dc");
  });
  if (gateT >= 0 && gateT <= 1) {                       // 院门双柱（+ VIP 石拱门）
    const gx = lerp(x0, x1, gateT), gy = lerp(y0, y1, gateT);
    const horiz = Math.abs(x1 - x0) > Math.abs(y1 - y0);
    const posts = [-(vip ? 1.52 : .58), (vip ? 1.52 : .58)].map(off => {
      const px = horiz ? gx + off : gx, py = horiz ? gy : gy + off;
      return { px, py, p: P(px, py) };
    });
    posts.forEach(({ px, py, p }) => {
      if (vip) {
        const postG = c.createLinearGradient(p.x - 10, 0, p.x + 10, 0);
        postG.addColorStop(0, "#fff8e8"); postG.addColorStop(.6, "#efe4cb"); postG.addColorStop(1, "#d9c49c");
        c.fillStyle = postG; c.strokeStyle = "rgba(170,145,100,.7)"; c.lineWidth = 2;
        c.beginPath(); c.roundRect(p.x - 10.5, p.y - 66, 21, 66, 7); c.fill(); c.stroke();
        c.fillStyle = "rgba(190,160,105,.35)"; c.fillRect(p.x + 3, p.y - 62, 6, 58);
        ellipse(c, p.x, p.y - 69, 14, 7.5, "#e2d2ae", "rgba(170,145,100,.5)", 1.4);
        c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(p.x, p.y - 80, 6, 0, 7); c.fill();
      } else {
        picket(c, px, py, 48, "#ffe9c4");
        c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(p.x, p.y - 50, 5.2, 0, 7); c.fill();
        c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.arc(p.x - 1.6, p.y - 52, 1.7, 0, 7); c.fill();
      }
    });
    if (vip) {                                          // 石拱梁沿围栏方向 + 金牌 + 两侧绿篱收口
      posts.forEach(({ px, py }, pi) => {
        const sgn = pi ? 1 : -1;
        const q = P(horiz ? px + sgn * .44 : px, horiz ? py : py + sgn * .44);
        if (!drawSprite(c, "bush", horiz ? px + sgn * .44 : px, horiz ? py : py + sgn * .44, 48, { shadowAlpha: .18 })) {
          c.fillStyle = "#4e9e52"; c.beginPath(); c.arc(q.x, q.y - 15, 15, 0, 7); c.fill();
        }
      });
      const a = { x: posts[0].p.x, y: posts[0].p.y - 74 };
      const b = { x: posts[1].p.x, y: posts[1].p.y - 74 };
      line(c, a, b, "rgba(170,145,100,.85)", 15);
      line(c, a, b, "#f4ecd9", 10);
      line(c, { x: a.x, y: a.y - 5.5 }, { x: b.x, y: b.y - 5.5 }, "#e8b13c", 2.6);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      c.fillStyle = "#ffc93c"; c.strokeStyle = "#b57f00"; c.lineWidth = 1.6;
      c.beginPath(); c.roundRect(mx - 16, my - 9, 32, 18, 7); c.fill(); c.stroke();
      c.fillStyle = "#7a5200"; c.font = "900 11px sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("VIP", mx, my + .5);
    }
  }
}
/* 地块四边围栏拆成单格分段实体：按地面接触点排序，人物/建筑遮挡正确，
   相邻地块不共边（布局留有间隔），不会出现双层错位围栏。 */
function fenceEntities(p, siblings) {
  const shared = side => (siblings || []).some(q => q !== p &&
    ((side === "N" && q.y + q.h === p.y - 1 && q.x < p.x + p.w && q.x + q.w > p.x) ||
     (side === "S" && q.y === p.y + p.h + 1 && q.x < p.x + p.w && q.x + q.w > p.x) ||
     (side === "W" && q.x + q.w === p.x - 1 && q.y < p.y + p.h && q.y + q.h > p.y) ||
     (side === "E" && q.x === p.x + p.w + 1 && q.y < p.y + p.h && q.y + q.h > p.y)));
  const sides = [
    { x0: p.x, y0: p.y, x1: p.x + p.w, y1: p.y, side: "N" },
    { x0: p.x, y0: p.y + p.h, x1: p.x + p.w, y1: p.y + p.h, side: "S" },
    { x0: p.x, y0: p.y, x1: p.x, y1: p.y + p.h, side: "W" },
    { x0: p.x + p.w, y0: p.y, x1: p.x + p.w, y1: p.y + p.h, side: "E" }
  ];
  const ents = [];
  sides.forEach(sd => {
    if (shared(sd.side)) return;      // 相邻地块之间只留花篱带，不双层围栏
    const len = Math.hypot(sd.x1 - sd.x0, sd.y1 - sd.y0);
    const gateC = p.gateSide === sd.side
      ? (sd.side === "S" || sd.side === "N" ? p.gate.gx - p.x : p.gate.gy - p.y)
      : -99;
    const segs = Math.max(1, Math.round(len));
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const sx0 = lerp(sd.x0, sd.x1, t0), sy0 = lerp(sd.y0, sd.y1, t0);
      const sx1 = lerp(sd.x0, sd.x1, t1), sy1 = lerp(sd.y0, sd.y1, t1);
      const gateT = (gateC - i) / (len / segs);
      /* #1/#2 泳池前方（南/东边）降为低花篱，池面完整露出不被绿篱吞掉 */
      const lowHedge = p.vip && p.zone === "bay" &&
        ((sd.side === "S" && i >= 5) || (sd.side === "E" && i >= 8));
      ents.push({
        d: (sx0 + sx1) / 2 + (sy0 + sy1) / 2 + .02,
        /* 家园：整个地基外圈一圈木栏杆；街区地块保持原围栏/绿篱 */
        draw: c => p.homeYard ? woodFenceRun(c, sx0, sy0, sx1, sy1, gateT, state.home.theme)
                              : fenceRun(c, sx0, sy0, sx1, sy1, gateT, p.vip, lowHedge)
      });
    }
  });
  return ents;
}

/* ---------------- 建筑（等距黏土精灵 + 院落） ---------------- */
function steppingStones(c, x0, y0, x1, y1, n, size) {
  const sz = size || 1;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? .5 : i / (n - 1);
    const p = P(lerp(x0, x1, t), lerp(y0, y1, t));
    ellipse(c, p.x, p.y + 2.2 * sz, 11.5 * sz, 5.9 * sz, "rgba(120,95,60,.26)");
    const sg = c.createRadialGradient(p.x - 3 * sz, p.y - 2 * sz, 1, p.x, p.y, 12 * sz);
    sg.addColorStop(0, "#fff3d2"); sg.addColorStop(.65, "#ead9b2"); sg.addColorStop(1, "#d8bf92");
    ellipse(c, p.x, p.y, 10.8 * sz, 5.6 * sz, sg, "rgba(170,138,92,.62)", 1.7);
    ellipse(c, p.x - 2.8 * sz, p.y - 1.8 * sz, 5.2 * sz, 2.4 * sz, "rgba(255,255,255,.5)");
    for (let k = 0; k < 5; k++)
      ellipse(c, p.x + (hash(i, k, 301) - .5) * 15 * sz, p.y + (hash(k, i, 302) - .5) * 6 * sz,
              1.1 * sz, .7 * sz, "rgba(150,120,80,.28)");
  }
}
/* 门前石板步道带：院门到房门的连续铺装（与基座露台同石材），
   房子/围栏/步道/地块连成一个整体，不再是汀步浮在草地上 */
function walkStrip(c, x0, y0, x1, y1, widthPx, color) {
  const a = P(x0, y0), b = P(x1, y1), w = widthPx || 27;
  c.lineCap = "round";
  line(c, a, b, "rgba(120,95,60,.5)", w + 6);
  line(c, a, b, color || "#e7d8b4", w);
  line(c, { x: a.x, y: a.y - w * .18 }, { x: b.x, y: b.y - w * .18 }, "rgba(255,250,230,.5)", Math.max(2, w * .22));
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.floor(len));
  const dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1;
  const nx = -dy / dl, ny = dx / dl;
  for (let i = 1; i < n; i++) {
    const t = i / n, qx = lerp(a.x, b.x, t), qy = lerp(a.y, b.y, t);
    line(c, { x: qx - nx * w / 2, y: qy - ny * w / 2 },
            { x: qx + nx * w / 2, y: qy + ny * w / 2 }, "rgba(190,160,105,.35)", 1.6);
  }
}
function drawSign(c, gx, gy, text, board, ink) {
  const p = P(gx, gy);
  shadow(c, gx, gy, 17, 8.5, .2);
  line(c, p, { x: p.x, y: p.y - 27 }, "#8a5a3b", 5.5);
  const bg = c.createLinearGradient(p.x, p.y - 53, p.x, p.y - 25);
  bg.addColorStop(0, board || "#dda267"); bg.addColorStop(1, shade(board || "#c98d54", .88));
  c.fillStyle = bg; c.strokeStyle = "#8a5a3b"; c.lineWidth = 2.4;
  c.save();
  c.beginPath(); c.roundRect(p.x - 28, p.y - 53, 56, 28, 10); c.fill(); c.stroke(); c.restore();
  line(c, { x: p.x - 21, y: p.y - 47 }, { x: p.x + 21, y: p.y - 47 }, "rgba(255,246,220,.5)", 2);
  ellipse(c, p.x - 22, p.y - 38, 2.2, 2.2, "#8a5a3b"); ellipse(c, p.x + 22, p.y - 38, 2.2, 2.2, "#8a5a3b");
  c.fillStyle = ink || "#fff6e6"; c.font = "800 14px 'PingFang SC','Microsoft YaHei',sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, p.x, p.y - 38.5);
}
function isoCrate(c, gx, gy, sz, col) {
  const p = P(gx, gy), w = sz * 32, h = sz * 16, lift = sz * 30;
  poly(c, [{ x: p.x - w, y: p.y - lift }, { x: p.x, y: p.y + h - lift },
           { x: p.x, y: p.y + h }, { x: p.x - w, y: p.y }], shade(col, .88));
  poly(c, [{ x: p.x, y: p.y + h - lift }, { x: p.x + w, y: p.y - lift },
           { x: p.x + w, y: p.y }, { x: p.x, y: p.y + h }], shade(col, .76));
  poly(c, [{ x: p.x, y: p.y - h - lift }, { x: p.x + w, y: p.y - lift },
           { x: p.x, y: p.y + h - lift }, { x: p.x - w, y: p.y - lift }], shade(col, 1.08));
}
/* 精灵未加载完时的等距占位（两立面 + 屋顶，网格对齐） */
function isoFallbackHouse(c, p, wall, roof) {
  const x = p.x + 1, y = p.y + 1, w = p.w - 2, h = p.h - 2, wallH = 76, roofH = 58;
  const cSW = P(x, y + h), cS = P(x + w, y + h), cSE = P(x + w, y), cN = P(x, y);
  const up = (q, dz) => ({ x: q.x, y: q.y - dz });
  poly(c, [cSW, cS, up(cS, wallH), up(cSW, wallH)], shade(wall, .94));
  poly(c, [cS, cSE, up(cSE, wallH), up(cS, wallH)], shade(wall, .82));
  const r1 = up(P(x + w * .22, y + h / 2), wallH + roofH);
  const r2 = up(P(x + w * .78, y + h / 2), wallH + roofH);
  poly(c, [up(cSW, wallH), up(cS, wallH), r2, r1], shade(roof, 1.05));
  poly(c, [up(cS, wallH), up(cSE, wallH), r2], shade(roof, .85));
  poly(c, [up(cSE, wallH), up(cN, wallH), r1, r2], shade(roof, .92));
  poly(c, [up(cN, wallH), up(cSW, wallH), r1], shade(roof, .98));
}
const HOUSE_SPRITES = ["house-coral", "house-sage", "house-lavender"];
function drawMailbox(c, p) {
  const side = p.gateSide === "E" || p.gateSide === "W" ? [0, p.vip ? (p.gateSide === "W" ? -2.05 : 2.05) : 1.05] : [1.05, 0];
  const gx = clamp(p.gate.gx - p.gate.dx * .55 + side[0], p.x + .55, p.x + p.w - .55);
  const gy = clamp(p.gate.gy - p.gate.dy * .55 + side[1], p.y + .55, p.y + p.h - .55);
  const q = P(gx, gy);
  if (drawSprite(c, "prop-mailbox", gx, gy + .08, 46, { shadowAlpha: .2 })) return;
  shadow(c, gx, gy, 13, 6, .2);
  line(c, q, { x: q.x, y: q.y - 22 }, "#8a5a3b", 4.5);
  c.fillStyle = p.vip ? "#e8b13c" : "#e2725b"; c.strokeStyle = "rgba(120,90,50,.55)"; c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(q.x - 9, q.y - 37, 18, 15, 6); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); c.roundRect(q.x - 5.5, q.y - 32.5, 11, 6, 1.6); c.fill();
  line(c, { x: q.x - 5.5, y: q.y - 32.5 }, { x: q.x, y: q.y - 28.5 }, "rgba(180,140,100,.8)", 1.3);
  line(c, { x: q.x + 5.5, y: q.y - 32.5 }, { x: q.x, y: q.y - 28.5 }, "rgba(180,140,100,.8)", 1.3);
  c.fillStyle = "#ffd166"; c.beginPath(); c.arc(q.x + 8, q.y - 39, 3, 0, 7); c.fill();
}
function drawVeggieBed(c, p) {
  const bx = p.x + p.w - 2.35, by = p.y + p.h - 1.55;
  if (drawSprite(c, "prop-veggiebed", bx + .95, by + .72, 112, { shadowAlpha: .2 })) return;
  groundPatch(c, bx, by, 1.9, 1.05, .14, "#8a5f3d", "rgba(110,75,45,.7)", 2);
  groundPatch(c, bx + .12, by + .1, 1.66, .85, .1, "#6d4a2f");
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
    const q = P(bx + .32 + i * .42, by + .3 + r * .45);
    c.fillStyle = r ? "#6abe4e" : "#4e9e52";
    c.beginPath(); c.arc(q.x, q.y - 4.5, 4.6, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(q.x - 1.6, q.y - 6.8, 1.8, 0, 7); c.fill();
    if ((i + r) % 3 === 0) { c.fillStyle = "#ff7b6b";
      c.beginPath(); c.arc(q.x + 3.2, q.y - 2.6, 2.3, 0, 7); c.fill(); }
  }
}
function drawClothesline(c, p, time) {
  const x0 = p.x + .75, y0 = p.y + p.h - .8, x1 = p.x + 2.9, y1 = p.y + p.h - .8;
  if (drawSprite(c, "prop-clothesline", (x0 + x1) / 2, y0 + .28, 140,
      { shadowAlpha: .2, rot: REDUCED ? 0 : Math.sin(time * 1.6 + p.id) * .012 })) return;
  [x0, x1].forEach(xx => { const q = P(xx, y0);
    shadow(c, xx, y0, 10, 5, .18);
    line(c, q, { x: q.x, y: q.y - 46 }, "#8a5a3b", 4.2);
    c.fillStyle = "#c98d54"; c.beginPath(); c.arc(q.x, q.y - 48, 3.6, 0, 7); c.fill(); });
  const a = P(x0, y0), b = P(x1, y1);
  c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(a.x, a.y - 43);
  c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 37, b.x, b.y - 43); c.stroke();
  const cols = ["#ff8fab", "#5cc8ee", "#ffd166"];
  cols.forEach((col, i) => {
    const t = .22 + i * .28, sway = REDUCED ? 0 : Math.sin(time * 2 + i * 1.7 + p.id) * 2.4;
    const cxp = lerp(a.x, b.x, t), cyp = lerp(a.y, b.y, t) - 40 + Math.sin(t * Math.PI) * 4;
    line(c, { x: cxp, y: cyp - 4 }, { x: cxp - 7, y: cyp + 2 }, "#a8a29a", 2);
    line(c, { x: cxp, y: cyp - 4 }, { x: cxp + 7, y: cyp + 2 }, "#a8a29a", 2);
    c.fillStyle = col; c.beginPath();
    c.moveTo(cxp - 7.5, cyp + 2); c.lineTo(cxp + 7.5, cyp + 2);
    c.lineTo(cxp + 6.5 + sway, cyp + 16); c.lineTo(cxp - 6.5 + sway, cyp + 16);
    c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(cxp - 7.5, cyp + 2, 15, 3);
  });
}
function drawSmoke(c, p, width, flip, time, center) {
  if (REDUCED) return;
  const cx = center ? center[0] : p.x + p.w / 2, cy = center ? center[1] : p.y + p.h / 2, ctr = P(cx, cy);
  const baseY = ctr.y + width / 4 - 14;
  const chimX = ctr.x + (flip ? -width * .2 : width * .2);
  const chimY = baseY - width * (p.vip ? 1.04 : .92);
  for (let i = 0; i < 4; i++) {
    const ph = (time * .16 + i * .25 + hash(p.id, 3, 55)) % 1;
    const r = 6 + ph * 17;
    c.fillStyle = "rgba(255,255,255," + (.5 * (1 - ph)) + ")";
    c.beginPath();
    c.arc(chimX + ph * 30 + Math.sin(time * 1.3 + i * 2) * 3, chimY - ph * 62, r, 0, 7);
    c.fill();
  }
}
/* VIP 庄园统一布局（四栋同一模板，按院门侧镜像）：
   房子退到远离道路的一侧，立面底边落在 26.565° 网格轴上与道路平行；
   院门—车道—石板步道—房门同一轴线，垂直于道路直连路缘；
   泳池在东南侧院露台、喷泉在侧翼花园，池边与立面平行，
   都不压轴线与绿篱。泳池/喷泉缩小、降饱和，做配角不抢房子。 */
function vipLayout(p) {
  const east = p.gateSide === "E";                 // #23 院门朝东，整体镜像
  const bay = !east && p.w < 12;                   // #1/#2 海景庄园（10×12）
  const compact = east && p.zone === "bay" && p.h < 8;  // 海景湾西侧 9×6 VIP 小庄园
  const s = east ? -1 : 1;
  /* 房子尺寸与地块协调：足迹约 5.7 格见方（校正后菱形宽约 362px），
     四周留边距，不再挤压木栈道/绿篱；#1 灯塔屋精灵足迹窄，宽度放大补齐 */
  const bayEstate = bay || (east && p.zone === "bay");   // 海景湾 #2/#3/#4 同一套庄园尺寸
  const width = p.id === 1 ? 380 : bayEstate ? 340 : 350;
  const half = p.id === 1 ? 2.76 : bayEstate ? 2.83 : 2.87;   // 足迹半边（格）
  const hu = east ? p.w - 6.3 : bay ? 5.7 : 6.3;   // 房子中心（地块内局部坐标）
  /* 轴线：院门—车道—步道—房门—门牌一线贯通，垂直于道路。
     朝西院门：步道沿西南立面正前方（gateV 在立面南侧 .78 格），
     房门居中在西南立面，台阶正落步道；朝东院门（#23 镜像）：
     房门居中在东南立面，车道轴线正对房门中心。 */
  const gateV = east ? 5.5 : Math.floor(p.h / 2) + 2.5;
  const hv = east ? gateV : gateV - half - .78;
  /* 泳池移到东南侧院露台（轴线南侧，不挤正门前方、不压绿篱），
     喷泉移到侧翼花园（轴线北侧），池边与房子立面平行 */
  const poolU = bay ? 7.5 : east ? 9.25 : 8.7;
  const poolV = bay ? 10.35 : 9.45;
  const fountU = east ? 10.1 : bay ? 1.55 : 2.1;
  const fountV = east ? 2.85 : bay ? 5.85 : 3.15;
  const walkV = gateV;                             // 步道与车道同轴
  const doorU = east ? hu + half : hu;             // 房门居中在临街立面
  const doorV = east ? gateV : hv + half;
  if (compact) {
    const cHalf = 1.72, cWidth = 214;
    const cGateV = p.h / 2;
    const cHu = 2.55;
    return { east, bay: false, compact: true, s, hu: cHu, hv: cGateV, half: cHalf,
             poolU: 6.55, poolV: 4.55, fountU: 1.35, fountV: 1.25,
             walkV: cGateV, gateV: cGateV, doorU: cHu + cHalf, doorV: cGateV,
             poolW: 92, fountW: 52, width: cWidth };
  }
  return { east, bay, s, hu, hv, half, poolU, poolV, fountU, fountV, walkV, gateV, doorU, doorV,
           poolW: bay ? 156 : 172,
           fountW: 80,
           width };
}
function drawVipHouse(c, p, time) {
  const L = vipLayout(p);
  /* 后院树 + 北侧花带（先画，被屋顶遮挡一部分） */
  drawTree(c, { x: p.x + 1.15, y: p.y + 1.25, type: "cherry", s: .82 }, time);
  drawTree(c, { x: p.x + p.w - 1.15, y: p.y + 1.25, type: "round", s: .82 }, time);
  flowers(c, p.x + .8, p.y + .45, p.w - 1.6, .55, p.id * 5, 10);
  /* 庭院地面层（露台/步道/泳池/喷泉/汀步）先于房子画，
     被立面挡住的部分自然被遮挡，不会浮在墙面上 */
  drawVipYard(c, p, L, time);
  const sprite = p.id === 1 ? "house-sea" : p.zone === "hill" ? "house-hill" : "house-estate";
  if (!drawBuildingSprite(c, sprite, p, L.width, {
        flip: L.east, ox: L.hu - p.w / 2, oy: L.hv - p.h / 2 }))
    isoFallbackHouse(c, p, "#fff3d6", "#c94f6d");
  drawMailbox(c, p);
  drawSmoke(c, p, L.width, L.east, time, [p.x + L.hu, p.y + L.hv]);
  if (p.id === 1) drawSprite(c, "fox", p.x + L.doorU - 1.7, p.y + L.walkV + .62, 34, { shadowAlpha: .25 });
}
/* 家园房子（可移动物品）：与街区同一栋，地基与足迹同中心，
   房门步道随房子位置走（渲染层画汀步），旋转镜像到另一立面 */
function drawHomeHouseItem(c, it, time) {
  const spec = yardSpec();
  const cx = it.x + it.w / 2, cy = it.y + it.d / 2;
  const src = homeTownPlot();
  const memberHouse = isMemberYard();
  const sprite = memberHouse ? "house-estate" : HOUSE_SPRITES[(src.variant + src.id) % 3];
  const houseW = memberHouse ? spec.houseW : 250;   // 普通院子用普通住宅，会员院子才是庄园
  const rect = { x: it.x, y: it.y, w: it.w, h: it.d };
  drawFoundation(c, sprite, cx, cy, houseW, !!it.rot, .45);
  if (!drawBuildingSprite(c, sprite, rect, houseW, { flip: !!it.rot }))
    isoFallbackHouse(c, rect, "#fff3d6", "#c94f6d");
  drawSmoke(c, { id: src.id, vip: memberHouse }, houseW, !!it.rot, time, [cx, cy]);
  /* 门前欢迎垫 + 两侧盆栽，房门一眼可辨（随旋转换边） */
  const door = houseDoor(it);
  return;   // T244c: 别人的房子也不带门垫、盆栽和花
  const doorQ = P(door[0], door[1]);
  ellipse(c, doorQ.x, doorQ.y + 2, 30, 13, "rgba(232,93,106,.85)", "rgba(255,255,255,.7)", 2);
  ellipse(c, doorQ.x, doorQ.y + 2, 19, 8, "rgba(255,248,234,.9)");
  const side = it.rot ? [0, 1] : [1, 0];
  [-1.35, 1.35].forEach(off => {
    const px = door[0] + side[0] * off - (it.rot ? .55 : 0);
    const py = door[1] + side[1] * off - (it.rot ? 0 : .55);
    const q = P(px, py);
    c.fillStyle = "#e2725b"; c.beginPath();
    c.moveTo(q.x - 10, q.y - 14); c.lineTo(q.x + 10, q.y - 14);
    c.lineTo(q.x + 7, q.y); c.lineTo(q.x - 7, q.y); c.closePath(); c.fill();
    bush(c, px, py, 11, "#4e9e52");
    c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(q.x - 5, q.y - 26, 3.4, 0, 7); c.fill();
    c.beginPath(); c.arc(q.x + 6, q.y - 30, 3, 0, 7); c.fill();
  });
  flowers(c, it.x + .3, it.y + it.d - .35, it.w - .6, .3, src.id * 5, 6);
}
function drawHouse(c, p, time) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (p.homeScene) { const it = houseItem(); if (it) drawHomeHouseItem(c, it, time); return; }
  if (!p.occupied) {                                   // 待入住花园空地（温馨草坪+长椅+花丛+可安家木牌）
    groundPatch(c, cx - 2.6, cy - 1.7, 5.2, 3.4, .3,
                "rgba(154,214,104,.38)", "rgba(182,155,104,.55)", 2);
    groundPatch(c, cx - 1.5, cy - 1.05, 3.0, 2.1, .26,
                "rgba(248,236,204,.62)", "rgba(210,180,128,.55)", 1.6);
    drawTree(c, { x: p.x + 1.25, y: p.y + 1.15, type: p.id % 2 ? "cherry" : "round", s: .72 }, time);
    drawTree(c, { x: p.x + p.w - 1.35, y: p.y + 1.1, type: "round", s: .54 }, time);
    walkStrip(c, p.gate.gx - p.gate.dx * .15, p.gate.gy - p.gate.dy * .15, cx, cy + .25, 25);
    steppingStones(c, p.gate.gx - p.gate.dx * .6, p.gate.gy - p.gate.dy * .6, cx, cy + .25, 3);
    flowers(c, p.x + .7, p.y + .7, p.w - 1.4, p.h - 1.4, p.id * 3, 12);
    flowers(c, cx - 2.1, cy + .5, 1.8, .9, p.id * 7 + 5, 6);
    flowers(c, cx + .8, cy + .5, 1.8, .9, p.id * 11 + 3, 6);
    grassTuft(c, cx - 1.8, cy - .7, p.id); grassTuft(c, cx + 1.7, cy - .6, p.id + 9);
    grassTuft(c, cx - .9, cy + 1.0, p.id + 17);
    const sx = p.gate.gx - p.gate.dx * 1.15 + (p.gate.dy ? 1.05 : 0);
    const sy = p.gate.gy - p.gate.dy * 1.15 + (p.gate.dx ? 1.05 : 0);
    drawSign(c, clamp(sx, p.x + .7, p.x + p.w - .7), clamp(sy, p.y + .7, p.y + p.h - .7), "可安家");
    frontGreenery(c, p, p.id);
    return;
  }
  if (p.vip) { drawVipHouse(c, p, time); return; }
  /* 院内后侧树（先画，被建筑遮挡一部分；前院不种大树挡立面） */
  drawTree(c, { x: p.x + 1.15, y: p.y + 1.25, type: hash(p.id, 2, 97) > .5 ? "round" : "cherry", s: .7 }, time);
  flowers(c, p.x + .7, p.y + .7, p.w - 1.4, .8, p.id * 5, 7);
  const sprite = HOUSE_SPRITES[(p.variant + p.id) % 3];
  /* 统一比例尺：深地块 238、浅地块（9×4）216，房子靠北留出前院，
     同类地块占地比例与边距一致，不压前后围栏 */
  const width = p.h >= 6 ? 238 : 216;
  const oy = p.h >= 6 ? -.32 : -.2, k = width / 240;
  const flip = p.gateSide === "E";       // 门在西南立面；院门朝东则镜像到东南
  drawFoundation(c, sprite, cx, cy + oy, width, flip, p.h >= 6 ? .45 : .25);
  /* 入户步道带 + 汀步：院门 -> 房门（先于房子画，末端被立面自然收口） */
  const door = flip ? [cx + 1.55 * k, cy + oy + .3 * k] : [cx + .3 * k, cy + oy + 1.55 * k];
  walkStrip(c, p.gate.gx - p.gate.dx * .15, p.gate.gy - p.gate.dy * .15, door[0], door[1], 27);
  steppingStones(c, p.gate.gx - p.gate.dx * .55, p.gate.gy - p.gate.dy * .55,
    door[0], door[1], 3, 1.12);
  if (!drawBuildingSprite(c, sprite, p, width, { flip, oy }))
    isoFallbackHouse(c, p, "#fff3d6", "#e2725b");
  frontGreenery(c, p, p.id);
  drawMailbox(c, p);
  if (p.variant === 0) drawVeggieBed(c, p);
  if (p.variant === 1) drawClothesline(c, p, time);
  drawSmoke(c, p, width, flip, time, [cx, cy + oy]);
}
/* 石板铺装：网格对齐的石板面 + 板缝，与车道/广场同色石材 */
function stoneSlab(c, x, y, w, h) {
  const slabPath = groundPatch(c, x, y, w, h, .22, "#e7d8b4", "rgba(170,138,92,.62)", 2.4);
  fillPatternPath(c, slabPath, "tex-plaza", 2.6, .58, [x, y, w, h]);
  c.lineCap = "round";
  for (let u = Math.ceil(x + .4); u < x + w - .2; u++)
    line(c, P(u, y + .12), P(u, y + h - .12), "rgba(190,160,105,.32)", 1.6);
  for (let v = Math.ceil(y + .4); v < y + h - .2; v++)
    line(c, P(x + .12, v), P(x + w - .12, v), "rgba(190,160,105,.32)", 1.6);
}
function drawVipYard(c, p, L, time) {
  const X = u => p.x + u, Y = v => p.y + v;
  const sprite = p.id === 1 ? "house-sea" : p.zone === "hill" ? "house-hill" : "house-estate";
  drawFoundation(c, sprite, X(L.hu), Y(L.hv), L.width, L.east, .45);   // 地基与房子足迹同中心同比例
  /* 轴线石板带：从院门连续铺到房门台阶，与车道同轴，
     北侧贴房子基座、南侧接泳池露台，整块庭院是一套石板地面 */
  if (L.east) stoneSlab(c, X(L.doorU - .7), Y(L.walkV - .68), p.w - L.doorU + .85, 1.36);
  else stoneSlab(c, X(-.15), Y(L.walkV - .68), L.doorU + 1.7, 1.36);
  /* 泳池露台：东南侧院，石板面与房子立面平行，池边对齐网格，
     与南/东绿篱留边距 */
  drawFoundation(c, "pool", X(L.poolU), Y(L.poolV), L.poolW, L.east, .3);   // 泳池露台与池体足迹同比例
  const poolCx = X(L.poolU), poolCy = Y(L.poolV);
  if (clayReady("pool")) {
    const w = L.poolW, h = w * clayImg["pool"].naturalHeight / clayImg["pool"].naturalWidth;
    /* 足迹中心对准露台中心；图心偏移补偿，朝东镜像与房子一致 */
    drawSprite(c, "pool", poolCx, poolCy, w,
      { dy: h * .425, dx: (L.east ? 1 : -1) * w * .015, flip: L.east,
        sx: .95, sy: 1.05,                 // 池边校正到 26.565° 与立面平行
        shadowAlpha: .16, filter: spriteFilter("pool") });
    if (!REDUCED) {                                  // 水面微光（克制）
      const wp = P(poolCx, poolCy);
      for (let i = 0; i < 3; i++) {
        const a = .14 + .11 * Math.sin(time * 1.6 + i * 2.1 + p.id);
        c.strokeStyle = "rgba(255,255,255," + a.toFixed(3) + ")"; c.lineWidth = 2; c.lineCap = "round";
        c.beginPath(); c.arc(wp.x + (i - 1) * 36, wp.y - 26 + (i % 2) * 14, 11,
                             Math.PI * 1.15, Math.PI * 1.65); c.stroke();
      }
    }
  } else {                                           // 素材未就绪时的平面兜底
    groundPatch(c, poolCx - 1.5, poolCy - .78, 3.0, 1.56, .24, "#5ec8e8");
    groundPatch(c, poolCx - 1.34, poolCy - .65, 2.68, 1.3, .2, "#7fd8f2");
  }
  /* 小喷泉：#1/#2 在西北侧翼花园（轴线北侧），其余在庭院轴线另一端；
     缩小成花园小景，落在同款圆形石坪上，不与房子抢戏 */
  const fx = X(L.fountU), fy = Y(L.fountV), fp = P(fx, fy);
  const fr = L.bay ? 54 : 58;
  ellipse(c, fp.x, fp.y + 4, fr + 2, (fr + 2) / 2, "rgba(43,84,40,.12)");
  ellipse(c, fp.x, fp.y, fr, fr / 2, "#e7d8b4", "rgba(190,160,105,.55)", 2.2);
  ellipse(c, fp.x, fp.y, fr - 12, (fr - 12) / 2, null, "rgba(190,160,105,.4)", 1.6);
  if (clayReady("fountain")) {
    const w = L.fountW, h = w * clayImg["fountain"].naturalHeight / clayImg["fountain"].naturalWidth;
    drawSprite(c, "fountain", fx, fy, w, { dy: h * .19, shadowAlpha: .15, filter: spriteFilter("fountain") });
  } else {
    shadow(c, fx, fy, 26, 12, .2);
    ellipse(c, fp.x, fp.y, 25, 12.5, "#e6dcc4", "rgba(170,145,100,.5)", 2);
    ellipse(c, fp.x, fp.y - 2, 19, 9.5, "#63cdf0");
    line(c, { x: fp.x, y: fp.y - 2 }, { x: fp.x, y: fp.y - 22 }, "#c9bda2", 6);
    ellipse(c, fp.x, fp.y - 23, 10, 5, "#e6dcc4");
  }
  if (L.bay) {
    /* 喷泉花园与轴线之间的低花带 + 泳池露台南缘花带（都不挡步道） */
    flowers(c, X(.7), Y(6.55), 3.4, .5, p.id * 13, 7);
    bush(c, X(.75), Y(4.15), 9); bush(c, X(2.75), Y(4.0), 9);
    flowers(c, X(L.poolU - 1.8), Y(11.55), 3.6, .4, p.id * 17, 6);
    flowers(c, X(.7), Y(10.1), 3.6, 1.2, p.id * 19, 7);   // 西南草坪低花丛
  } else {
    /* 泳池与喷泉之间的花坛衔接（沿庭院轴线） */
    const midU0 = Math.min(L.poolU, L.fountU) + 2.75, midU1 = Math.max(L.poolU, L.fountU) - 1.35;
    if (midU1 > midU0) {
      flowers(c, X(midU0), Y(L.poolV - .55), midU1 - midU0, 1.1, p.id * 13, 8);
      bush(c, X((midU0 + midU1) / 2), Y(L.poolV - 1.05), 10);
      bush(c, X((midU0 + midU1) / 2), Y(L.poolV + 1.05), 10);
    }
  }
  /* 入户汀步：院门 -> 房门前（轴线对齐，不穿泳池/喷泉，最后画完整露出） */
  if (L.east) {
    steppingStones(c, X(p.w - .75), Y(L.gateV), X(L.doorU + .85), Y(L.doorV), 4, 1.25);
  } else if (L.bay) {
    steppingStones(c, X(.45), Y(L.gateV), X(L.doorU), Y(L.gateV), 7, 1.5);
  } else {
    steppingStones(c, X(.75), Y(L.gateV), X(L.doorU), Y(L.gateV), 6, 1.38);
  }
}

/* ---------------- 公共场所 ---------------- */
function drawVenue(c, v, time) {
  const cx = v.x + v.w / 2, cy = v.y + v.h / 2;
  if (v.reserved) {                                    // 预留空地：石板垫 + 低花篱边 + 告示牌
    stoneSlab(c, v.x + 1.0, v.y + 1.0, v.w - 2.0, v.h - 2.2);
    drawTree(c, { x: v.x + v.w - 1.15, y: v.y + 1.25, type: "round", s: .66 }, time);
    flowers(c, v.x + .6, v.y + .9, v.w - 1.2, v.h - 1.8, v.x * 3, 4);
    isoCrate(c, v.x + 1.25, v.y + 1.5, .58, "#c98d54");
    isoCrate(c, v.x + 1.25, v.y + 1.5, .4, "#e0aa6e");
    for (let i = 0; i < v.w; i++) {
      if (Math.abs(v.x + i + .5 - v.gate.gx) < 1.1) continue;
      bush(c, v.x + i + .5, v.y + v.h - .42, 9);
    }
    for (let i = 0; i < v.h; i++) bush(c, v.x + .42, v.y + i + .5, 9);
    walkStrip(c, v.gate.gx, v.gate.gy - .15, cx, cy + .4, 25);
    steppingStones(c, v.gate.gx, v.gate.gy - .55, cx, cy + .4, 2);
    drawSign(c, cx - 1.5, v.y + v.h - 1.05, "敬请期待", "#fff8ea", "#8a6a35");
    return;
  }
  if (v.key === "petpark") {
    drawTree(c, { x: v.x + 1.05, y: v.y + 4.55, type: "round", s: .66 }, time);
    // 宠物公园是草坪场景精灵，不垫石板地基，足迹中心对准地块中心
    walkStrip(c, v.gate.gx - .15, v.gate.gy, cx - .4, cy + .9, 25);
    if (!drawBuildingSprite(c, "venue-petpark", v, 284))
      isoFallbackHouse(c, v, "#ffe3c2", "#e2725b");
    flowers(c, v.x + .5, v.y + v.h - 1.15, 4.4, .7, 77, 6);
    const hp = P(v.x + 4.7, v.y + 4.9);
    shadow(c, v.x + 4.7, v.y + 4.9, 22, 9, .18);
    c.strokeStyle = "#ff8fab"; c.lineWidth = 4.6;
    c.beginPath(); c.arc(hp.x, hp.y - 18, 16, 0, 7); c.stroke();
    c.strokeStyle = "#ffffff"; c.lineWidth = 4.6;
    c.beginPath(); c.arc(hp.x, hp.y - 18, 16, -.5, .5); c.stroke();
    line(c, { x: hp.x - 11, y: hp.y - 6 }, { x: hp.x - 11, y: hp.y + 2 }, "#a8a29a", 3.8);
    line(c, { x: hp.x + 11, y: hp.y - 6 }, { x: hp.x + 11, y: hp.y + 2 }, "#a8a29a", 3.8);
    const bp2 = P(v.x + 2.2, v.y + 4.6);
    c.fillStyle = "#ffd166"; c.beginPath(); c.arc(bp2.x, bp2.y - 7, 8, 0, 7); c.fill();
    c.fillStyle = "#ff7b6b"; c.beginPath(); c.arc(bp2.x - 2.5, bp2.y - 9.5, 3.6, 0, 7); c.fill();
    drawSprite(c, "fox", v.x + 5.55, v.y + 4.65, 34, { shadowAlpha: .25 });
    return;
  }
  const sprite = { cafe: "venue-cafe", shop: "venue-shop", learn: "venue-learn", arena: "venue-arena" }[v.key];
  drawFoundation(c, sprite, cx, cy - .25, 268, false, .45);   // 地基与建筑足迹同中心同比例
  walkStrip(c, v.gate.gx - v.gate.dx * .15, v.gate.gy - v.gate.dy * .15, cx, cy + 1.9, 29);
  steppingStones(c, v.gate.gx - v.gate.dx * .55, v.gate.gy - v.gate.dy * .55, cx, cy + 1.9, 2, 1.15);
  if (!drawBuildingSprite(c, sprite, v, 268, { oy: -.25 }))
    isoFallbackHouse(c, v, "#fff3d6", v.roof);
  frontGreenery(c, v, v.x + v.y);
}

/* ---------------- 树 / 路灯 / 传送门 / 喷泉 ---------------- */
function drawTree(c, t, time) {
  const s0 = t.s || 1;
  const treeSprite = { round: "tree-round", pine: "tree-pine", cherry: "tree-cherry", palm: "tree-palm" }[t.type];
  if (treeSprite && clayReady(treeSprite)) {
    const w = (t.type === "pine" ? 80 : t.type === "palm" ? 86 : 92) * s0;
    if (t.type === "palm") { const bp = P(t.x, t.y);
      ellipse(c, bp.x, bp.y + 2, 21 * s0, 9.5 * s0, "#e9dcbc", "rgba(180,150,105,.55)", 1.8); }
    drawSprite(c, treeSprite, t.x, t.y, w,
      { rot: REDUCED ? 0 : Math.sin(time * .9 + t.x * 1.7 + t.y) * .012, shadowAlpha: .28,
        flip: hash(t.x, t.y, 47) > .5 });
    if (t.type === "cherry") { /* 飘落花瓣 */
      const base = P(t.x, t.y), ds = depthScale(t.y);
      for (let i = 0; i < 6; i++) {
        const fall = (time * 15 + i * 31 + hash(t.x, i, 94) * 44) % 92;
        const fx = base.x + (hash(t.x, i, 93) - .5) * 110 * s0 * ds + Math.sin(time * 1.6 + i * 2.2) * 9 * ds;
        c.fillStyle = "rgba(255,183,213," + (.9 - fall / 150) + ")"; c.beginPath();
        c.ellipse(fx, base.y - 100 * s0 * ds + fall * ds, 4.4 * ds, 2.8 * ds, time + i, 0, 7); c.fill();
      }
    }
    return;
  }
  scaled(c, t.x, t.y, (p) => {
    const s = s0, sway = Math.sin(time * .9 + t.x * 1.7 + t.y) * 2;
    shadow(c, t.x, t.y, 38 * s, 17 * s, .26);
    if (t.type === "pine") {
      c.fillStyle = "#8a5a3b"; c.beginPath();
      c.moveTo(p.x - 7 * s, p.y); c.quadraticCurveTo(p.x - 5 * s, p.y - 26 * s, p.x - 3.5 * s, p.y - 34 * s);
      c.lineTo(p.x + 3.5 * s, p.y - 34 * s);
      c.quadraticCurveTo(p.x + 5 * s, p.y - 26 * s, p.x + 7 * s, p.y); c.closePath(); c.fill();
      [[46, 30, "#2f8a4c"], [37, 58, "#379e55"], [27, 84, "#43b364"], [16, 106, "#52c476"]].forEach(([w, yOff, col], i) => {
        c.fillStyle = col; c.beginPath();
        c.moveTo(p.x - w * s + sway * i * .3, p.y - yOff * s);
        c.quadraticCurveTo(p.x - w * .55 * s + sway, p.y - (yOff + 30) * s, p.x + sway, p.y - (yOff + 38) * s);
        c.quadraticCurveTo(p.x + w * .55 * s + sway, p.y - (yOff + 30) * s, p.x + w * s + sway * i * .3, p.y - yOff * s);
        c.quadraticCurveTo(p.x, p.y - (yOff - 13) * s, p.x - w * s + sway * i * .3, p.y - yOff * s);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath();
        c.ellipse(p.x - w * .32 * s + sway, p.y - (yOff + 17) * s, w * .3 * s, 7 * s, -.5, 0, 7); c.fill();
      });
      if (hash(t.x, t.y, 99) > .5) for (let i = 0; i < 5; i++) {
        c.fillStyle = "#a8743f"; c.beginPath();
        c.ellipse(p.x + (hash(i, t.x, 98) - .5) * 52 * s, p.y - (42 + hash(t.y, i, 97) * 52) * s, 3.6 * s, 5 * s, .3, 0, 7); c.fill(); }
    } else if (t.type === "palm") {
      ellipse(c, p.x, p.y, 21 * s, 9 * s, "#e9dcbc", "rgba(180,150,105,.5)", 1.8);
      c.strokeStyle = "#b07f4b"; c.lineWidth = 10 * s; c.lineCap = "round";
      c.beginPath(); c.moveTo(p.x, p.y - 2);
      c.quadraticCurveTo(p.x + 7 * s, p.y - 52 * s, p.x + 21 * s, p.y - 88 * s); c.stroke();
      c.strokeStyle = "rgba(130,85,45,.55)"; c.lineWidth = 2.2 * s;
      for (let i = 1; i < 5; i++) {
        const ty = p.y - i * 18 * s, tx = p.x + i * i * 1.1 * s;
        c.beginPath(); c.moveTo(tx - 5 * s, ty); c.quadraticCurveTo(tx, ty + 3 * s, tx + 5 * s, ty); c.stroke();
      }
      const tx = p.x + 21 * s + sway, ty = p.y - 88 * s;
      c.strokeStyle = "#3da35d"; c.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (0.02 + i * .135);
        c.lineWidth = 6.5 * s;
        c.beginPath(); c.moveTo(tx, ty);
        c.quadraticCurveTo(tx + Math.cos(a) * 40 * s, ty - Math.sin(a) * 36 * s - 8 * s,
          tx + Math.cos(a) * 57 * s, ty - Math.sin(a) * 30 * s + 19 * s); c.stroke();
      }
      c.fillStyle = "#8a5a3b";
      c.beginPath(); c.arc(tx - 5 * s, ty + 6 * s, 5.5 * s, 0, 7); c.fill();
      c.beginPath(); c.arc(tx + 6 * s, ty + 7 * s, 5 * s, 0, 7); c.fill();
    } else {
      const cherry = t.type === "cherry";
      /* 短粗树干 */
      c.fillStyle = cherry ? "#7a5240" : "#8a5a3b"; c.beginPath();
      c.moveTo(p.x - 9 * s, p.y);
      c.quadraticCurveTo(p.x - 6 * s, p.y - 30 * s, p.x - 4 * s + sway * .3, p.y - 44 * s);
      c.lineTo(p.x + 5 * s + sway * .3, p.y - 44 * s);
      c.quadraticCurveTo(p.x + 7 * s, p.y - 28 * s, p.x + 10 * s, p.y);
      c.quadraticCurveTo(p.x, p.y + 4 * s, p.x - 9 * s, p.y); c.fill();
      c.strokeStyle = cherry ? "#7a5240" : "#8a5a3b"; c.lineWidth = 6 * s; c.lineCap = "round";
      c.beginPath(); c.moveTo(p.x, p.y - 32 * s);
      c.quadraticCurveTo(p.x - 14 * s, p.y - 44 * s, p.x - 22 * s + sway * .6, p.y - 54 * s); c.stroke();
      c.beginPath(); c.moveTo(p.x + 2 * s, p.y - 34 * s);
      c.quadraticCurveTo(p.x + 15 * s, p.y - 46 * s, p.x + 23 * s + sway * .6, p.y - 56 * s); c.stroke();
      /* 蓬松圆球树冠 */
      const cols = cherry ? ["#ffb7d5", "#ffc9de", "#ff9ec4", "#ffd9e8"]
                          : ["#4eaa52", "#5cb85f", "#43a047", "#6cc46e"];
      const blobs = [[0, -78, 37], [-30, -60, 27], [30, -60, 27], [-16, -92, 26], [17, -90, 25], [0, -58, 28]];
      blobs.forEach(([dx, dy, r], i) => {
        c.fillStyle = cols[i % 4]; c.beginPath();
        c.arc(p.x + dx * s + sway, p.y + dy * s, r * s, 0, 7); c.fill(); });
      c.fillStyle = cherry ? "rgba(255,255,255,.42)" : "rgba(255,255,235,.2)";
      c.beginPath(); c.arc(p.x - 15 * s + sway, p.y - 94 * s, 12 * s, 0, 7); c.fill();
      c.beginPath(); c.arc(p.x + 20 * s + sway, p.y - 72 * s, 7.5 * s, 0, 7); c.fill();
      if (cherry) {
        c.fillStyle = "#fff0f6";
        for (let i = 0; i < 7; i++) { c.beginPath();
          c.arc(p.x + (hash(t.x, i, 96) - .5) * 74 * s + sway, p.y - (52 + hash(i, t.y, 95) * 52) * s, 3.4 * s, 0, 7); c.fill(); }
        for (let i = 0; i < 6; i++) { /* 飘落花瓣 */
          const fall = (time * 13 + i * 29 + hash(t.x, i, 94) * 40) % 88;
          const fx = p.x + (hash(t.x, i, 93) - .5) * 84 * s + Math.sin(time * 1.6 + i * 2.2) * 9;
          c.fillStyle = "rgba(255,183,213," + (.9 - fall / 130) + ")"; c.beginPath();
          c.ellipse(fx, p.y - 96 * s + fall * s, 4 * s, 2.6 * s, time + i, 0, 7); c.fill(); }
      } else if (hash(t.x, t.y, 92) > .45) { /* 果子 */
        const fruit = hash(t.y, t.x, 91) > .5 ? "#ff7b6b" : "#ffb03a";
        for (let i = 0; i < 6; i++) {
          const fx = p.x + (hash(i, t.x, 90) - .5) * 62 * s + sway;
          const fy = p.y - (54 + hash(t.y, i, 89) * 48) * s;
          c.fillStyle = fruit; c.beginPath(); c.arc(fx, fy, 4.6 * s, 0, 7); c.fill();
          c.fillStyle = "rgba(255,255,255,.65)"; c.beginPath(); c.arc(fx - 1.5 * s, fy - 1.5 * s, 1.5 * s, 0, 7); c.fill(); }
      }
    }
  });
}
function drawLamp(c, l) {
  if (clayReady("lamp")) {
    drawSprite(c, "lamp", l.x, l.y, 26, { shadowAlpha: .24 });
    const q = P(l.x, l.y);
    const g = c.createRadialGradient(q.x, q.y - 72, 2, q.x, q.y - 72, 30);
    g.addColorStop(0, "rgba(255,226,150,.34)"); g.addColorStop(1, "rgba(255,226,150,0)");
    c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y - 72, 30, 0, 7); c.fill();
    return;
  }
  scaled(c, l.x, l.y, p => {
    shadow(c, l.x, l.y, 17, 8, .24);
    ellipse(c, p.x, p.y, 10, 5, "#4a6a72");
    line(c, { x: p.x, y: p.y - 2 }, { x: p.x, y: p.y - 64 }, "#4a6a72", 5.5);
    const g = c.createRadialGradient(p.x, p.y - 74, 3, p.x, p.y - 74, 34);
    g.addColorStop(0, "rgba(255,220,140,.55)"); g.addColorStop(1, "rgba(255,220,140,0)");
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y - 74, 34, 0, 7); c.fill();
    c.fillStyle = "#fff0bc"; c.strokeStyle = "#4a6a72"; c.lineWidth = 2.6;
    c.beginPath(); c.arc(p.x, p.y - 74, 12.5, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(p.x - 4, p.y - 79, 3.6, 0, 7); c.fill();
    c.fillStyle = "#4a6a72"; c.beginPath();
    c.moveTo(p.x - 14, p.y - 82); c.quadraticCurveTo(p.x, p.y - 97, p.x + 14, p.y - 82);
    c.quadraticCurveTo(p.x, p.y - 87, p.x - 14, p.y - 82); c.fill();
  });
}
function drawBench(c, x, y) {
  if (drawSprite(c, "yard-bench", x, y + .42, 100, { shadowAlpha: .2 })) return;
  shadow(c, x, y + .22, 38, 15, .2);
  [-.68, .68].forEach(off => { const q = P(x + off, y + .16);
    line(c, { x: q.x, y: q.y - 11 }, q, "#7a5230", 6.5); });
  groundPatch(c, x - .95, y - .3, 1.9, .62, .16, "#c99a63", "rgba(130,90,50,.55)", 1.8);
  groundPatch(c, x - .95, y - .08, 1.9, .16, .07, "rgba(130,90,50,.35)");
  const a = P(x - .95, y - .36), b = P(x + .95, y - .36);
  line(c, { x: a.x, y: a.y - 22 }, { x: b.x, y: b.y - 22 }, "#b98a58", 7.5);
  line(c, { x: a.x, y: a.y - 12 }, { x: b.x, y: b.y - 12 }, "#c99a63", 6);
  [-.8, .8].forEach(off => { const q = P(x + off, y - .36);
    line(c, { x: q.x, y: q.y - 24 }, { x: q.x, y: q.y - 2 }, "#8a5a3b", 5.5); });
}
function drawPlanter(c, x, y) {
  if (drawSprite(c, "prop-planter", x, y + .42, 108, { shadowAlpha: .2 })) return;
  shadow(c, x, y + .3, 34, 14, .18);
  groundPatch(c, x - .85, y - .5, 1.7, 1.0, .2, "#b98a58", "rgba(130,90,50,.6)", 2);
  groundPatch(c, x - .72, y - .38, 1.44, .76, .16, "#6d4a2f");
  bush(c, x - .4, y - .02, 12, "#4e9e52");
  bush(c, x + .4, y - .02, 12, "#57ab5e");
  flowers(c, x - .62, y - .34, 1.24, .5, x * 3 + y, 5);
}
function drawDecor(c, d) {
  const p = P(d.x, d.y);
  if (d.kind === "fox") drawSprite(c, "fox", d.x, d.y, 42, { shadowAlpha: .25 });
  else if (d.kind === "bush") bush(c, d.x, d.y, 11 + (d.s || 1) * 5, "#57ab5e");
  else if (d.kind === "planter") drawPlanter(c, d.x, d.y);
  else if (d.kind === "picnic") {
    if (drawSprite(c, "yard-picnic", d.x, d.y + .55, 142, { shadowAlpha: .18 })) {
      bush(c, d.x - 1.3, d.y + .68, 10, "#57ab5e"); return;
    }
    shadow(c, d.x, d.y + .3, 44, 18, .16);
    groundPatch(c, d.x - 1.05, d.y - .75, 2.1, 1.5, .16, "#fff3f8", "rgba(240,170,195,.9)", 2.4);
    for (let i = -1; i <= 1; i++)
      groundPatch(c, d.x + i * .68 - .17, d.y - .72, .34, 1.44, .06, "rgba(255,158,196,.26)");
    isoCrate(c, d.x + .82, d.y + .5, .4, "#c98d54");
    const bp = P(d.x - .35, d.y + .1);
    ellipse(c, bp.x, bp.y, 10, 5, "#ffffff", "rgba(200,170,150,.6)", 1.4);
    ellipse(c, bp.x, bp.y - 1, 5.5, 2.8, "#ffd9e8");
    const cp = P(d.x + .3, d.y - .25);
    ellipse(c, cp.x, cp.y, 8, 4, "#ffffff", "rgba(200,170,150,.6)", 1.4);
    c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(cp.x, cp.y - 2.5, 3, 0, 7); c.fill();
    bush(c, d.x - 1.3, d.y + .68, 10, "#57ab5e");
  } else if (d.kind === "stall") {
    /* 黏土市集摊位精灵：粉白条纹棚、木柜台、果蔬花罐；
       摊位名写在柜台前空白木牌上（沿东南立面斜向）。 */
    const W = 140, H = W * 633 / 640;
    drawFoundation(c, "market-stall", d.x, d.y, W, false, .34);
    if (drawSprite(c, "market-stall", d.x, d.y, W,
          { dx: -7, dy: 24, shadowAlpha: .22, filter: spriteFilter("market-stall") })) {
      if (d.label) {
        c.save();
        c.translate(p.x - 7 + (.638 - .5) * W, p.y + 24 - (1 - .801) * H);
        c.rotate(-.46);
        c.fillStyle = "#8a5a2a"; c.font = "800 15px 'PingFang SC','Microsoft YaHei',sans-serif";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(d.label, 0, 1);
        c.restore();
      }
    } else {                                          // 精灵未就绪兜底
      shadow(c, d.x, d.y + .25, 40, 16, .22);
      isoCrate(c, d.x, d.y + .1, .82, "#e0aa6e");
    }
  } else if (d.kind === "umbrella") {                 // 广场遮阳伞 + 小圆桌
    if (drawSprite(c, "prop-umbrella", d.x, d.y + .35, 126, { shadowAlpha: .2 })) return;
    shadow(c, d.x, d.y + .15, 40, 16, .2);
    const tp = P(d.x, d.y);
    ellipse(c, tp.x, tp.y - 16, 19, 9, "#ffffff", "rgba(190,165,140,.65)", 1.8);
    line(c, { x: tp.x, y: tp.y - 14 }, { x: tp.x, y: tp.y }, "#a8a29a", 4);
    line(c, { x: tp.x, y: tp.y - 16 }, { x: tp.x, y: tp.y - 58 }, "#e8ddc8", 4);
    c.fillStyle = d.color || "#5cc8ee"; c.beginPath();
    c.moveTo(tp.x - 38, tp.y - 49); c.quadraticCurveTo(tp.x, tp.y - 82, tp.x + 38, tp.y - 49);
    c.quadraticCurveTo(tp.x + 19, tp.y - 41, tp.x, tp.y - 49);
    c.quadraticCurveTo(tp.x - 19, tp.y - 41, tp.x - 38, tp.y - 49); c.fill();
    c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath();
    c.moveTo(tp.x - 12.5, tp.y - 52); c.quadraticCurveTo(tp.x, tp.y - 78, tp.x + 12.5, tp.y - 52);
    c.quadraticCurveTo(tp.x, tp.y - 46, tp.x - 12.5, tp.y - 52); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(tp.x, tp.y - 71, 3.4, 0, 7); c.fill();
  }
}
function drawPortalPost(c, gx, gy, outX, outY) {
  const p = P(gx, gy);
  shadow(c, gx, gy, 24, 11, .26);
  ellipse(c, p.x, p.y + 2, 17, 8, "#e9dcbc", "rgba(180,150,105,.55)", 1.8);
  c.fillStyle = "#a8743f"; c.strokeStyle = "#8a5a3b"; c.lineWidth = 2;
  c.beginPath(); c.roundRect(p.x - 7.5, p.y - 96, 15, 98, 7); c.fill(); c.stroke();
  c.strokeStyle = "rgba(130,85,45,.5)"; c.lineWidth = 2;
  line(c, { x: p.x - 2.5, y: p.y - 88 }, { x: p.x - 2.5, y: p.y - 10 }, "rgba(130,85,45,.45)", 2);
  c.fillStyle = "#c98d54"; c.beginPath(); c.arc(p.x, p.y - 99, 9.5, 0, 7); c.fill();
  c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.arc(p.x - 3, p.y - 102, 3.2, 0, 7); c.fill();
  [[-8, -78], [8, -58], [-8, -36], [8, -18]].forEach(([dx, dy], i) => {
    c.fillStyle = i % 2 ? "#ff9ec4" : "#ffb7d5";
    c.beginPath(); c.arc(p.x + dx, p.y + dy, 5, 0, 7); c.fill();
    c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(p.x + dx, p.y + dy, 1.9, 0, 7); c.fill();
    c.fillStyle = "#57ab5e"; c.beginPath();
    c.ellipse(p.x + dx * 1.5, p.y + dy + 6, 5.5, 3, dx > 0 ? .6 : -.6, 0, 7); c.fill();
  });
  bush(c, gx + outX * .62, gy + outY * .62, 9);
}
function drawPortalBeam(c, po) {
  const [a, b] = portalPosts(po).map(([gx, gy]) => P(gx, gy));
  const topA = { x: a.x, y: a.y - 94 }, topB = { x: b.x, y: b.y - 94 };
  const mid = { x: (topA.x + topB.x) / 2, y: (topA.y + topB.y) / 2 };
  const ctrl = { x: mid.x, y: mid.y - 30 };
  c.strokeStyle = "#8a5a3b"; c.lineCap = "round"; c.lineWidth = 14;
  c.beginPath(); c.moveTo(topA.x, topA.y);
  c.quadraticCurveTo(ctrl.x, ctrl.y, topB.x, topB.y); c.stroke();
  c.strokeStyle = "#b98a58"; c.lineWidth = 8;
  c.beginPath(); c.moveTo(topA.x, topA.y - 2);
  c.quadraticCurveTo(ctrl.x, ctrl.y - 2, topB.x, topB.y - 2); c.stroke();
  for (let i = 0; i <= 6; i++) {                       // 拱梁花藤
    const t = i / 6, u = 1 - t;
    const fx = u * u * topA.x + 2 * u * t * ctrl.x + t * t * topB.x;
    const fy = u * u * topA.y + 2 * u * t * ctrl.y + t * t * topB.y;
    c.fillStyle = i % 2 ? "#57ab5e" : "#ff9ec4";
    c.beginPath(); c.arc(fx, fy - 6, i % 2 ? 6 : 5, 0, 7); c.fill();
    if (!(i % 2)) { c.fillStyle = "#fff3b0";
      c.beginPath(); c.arc(fx, fy - 6, 1.9, 0, 7); c.fill(); }
  }
  /* 方向铭牌吊在拱心正下方，不挡路、不悬空 */
  const signY = mid.y + 22;
  line(c, { x: mid.x - 34, y: mid.y - 12 }, { x: mid.x - 34, y: signY - 17 }, "#6d4a2f", 3);
  line(c, { x: mid.x + 34, y: mid.y - 12 }, { x: mid.x + 34, y: signY - 17 }, "#6d4a2f", 3);
  c.save();
  const signG = c.createLinearGradient(mid.x, signY - 18, mid.x, signY + 18);
  signG.addColorStop(0, "#d29a5f"); signG.addColorStop(1, "#a8743f");
  c.fillStyle = signG; c.strokeStyle = "#8a5a3b"; c.lineWidth = 2.6;
  c.beginPath(); c.roundRect(mid.x - 62, signY - 18, 124, 36, 13); c.fill(); c.stroke();
  c.restore();
  c.strokeStyle = "rgba(255,240,210,.65)"; c.lineWidth = 1.6;
  c.beginPath(); c.roundRect(mid.x - 56, signY - 13, 112, 26, 9); c.stroke();
  c.fillStyle = "#fff6e6"; c.font = "800 17px 'PingFang SC','Microsoft YaHei',sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(po.label, mid.x, signY + 1);
}
function drawPortal(c, po) {
  portalPosts(po).forEach(([gx, gy]) => {
    const out = po.axis === "gx" ? [0, Math.sign(gy - po.y)] : [Math.sign(gx - po.x), 0];
    drawPortalPost(c, gx, gy, out[0], out[1]);
  });
  drawPortalBeam(c, po);
}
function portalEntities(po) {          // 远柱 / 拱梁铭牌 / 近柱分开排序，人物可从拱下穿过
  const ents = portalPosts(po).map(([gx, gy]) => ({
    d: gx + gy,
    draw: c => {
      const out = po.axis === "gx" ? [0, Math.sign(gy - po.y)] : [Math.sign(gx - po.x), 0];
      drawPortalPost(c, gx, gy, out[0], out[1]);
    }
  }));
  ents.push({ d: po.x + po.y + .05, draw: c => drawPortalBeam(c, po) });
  return ents;
}
/* ---------------- 小镇中心建筑（等距黏土精灵，立面与道路平行） ----------------
   车站/舞台/市集摊位/公告栏与住宅同一套黏土微缩精灵（assets/clay-iso）：
   圆润边角、颗粒质感、暖色统一光影；每栋落在自己的石板基座上，
   与月台/台面/广场统一制作。 */
const up = (q, h) => ({ x: q.x, y: q.y - h });
function drawStation(c, time) {
  /* 黏土微缩站房精灵（与住宅同一套材料/光影）：奶油墙、陶土瓦顶、
     青绿月台雨棚与拱门、吊钟、空白站名牌。精灵为严格等距角向
     （转角居中、两立面等宽），再经仿射校准把两立面底边精确落在
     26.565° 网格轴上，与月台边、轨道、地基边严格平行。
     落位：足迹中心 (11, 7.54)，与站前石板坪/月台/轨道同中心线；
     地基四周均匀留 .45 格边距，南边与月台北边（gy=11）齐平；
     正门在临月台立面上，门前石板步道沿 gx=10.56 轴线直通月台，
     月台上同轴候车带接到轨道边。 */
  const p = { x: 6, y: 4.54, w: 10, h: 6 }, W = 410;
  drawFoundation(c, "station", 11, 7.54, W, false, .45);  // 地基与站房足迹同中心同轴向
  stoneSlab(c, 9.86, 10.48, 1.4, .57);                    // 正门步道：门阶 -> 月台
  groundPatch(c, 9.92, 11.08, 1.28, 1.84, .18,            // 月台候车带（与步道同轴）
    "rgba(255,244,214,.32)", "rgba(190,160,105,.4)", 1.6);
  if (!drawBuildingSprite(c, "station", p, W)) {
    isoFallbackHouse(c, p, "#fff3d6", "#d96f52"); return;
  }
  /* 与 drawBuildingSprite 同一锚点数学，把站名写进精灵的空白椭圆牌 */
  const at = (fx, fy) => buildingPoint("station", 11, 7.54, W, false, fx, fy);
  const sign = at(.255, .525);
  c.fillStyle = "#1d5a60"; c.font = "800 11px 'PingFang SC','Microsoft YaHei',sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("小镇车站", sign.x, sign.y + .5);
  /* 烟囱炊烟（柔和圆团，与黏土质感一致） */
  const chTop = at(.705, .05);
  if (!REDUCED) for (let i = 0; i < 3; i++) {
    const ph = (time * .22 + i / 3) % 1;
    c.fillStyle = "rgba(255,255,255," + (.5 * (1 - ph)) + ")";
    c.beginPath(); c.arc(chTop.x + ph * 24, chTop.y - ph * 40, 5.5 + ph * 10, 0, 7); c.fill();
  }
  /* 月台行李箱 + 花丛收口 */
  if (!drawSprite(c, "prop-crate", 8.05, 12.85, 92, { shadowAlpha: .2 })) {
    isoCrate(c, 7.7, 12.55, .42, "#e2725b");
    isoCrate(c, 8.35, 12.7, .34, "#5b8dd9");
  }
  bush(c, 6.35, 11.35, 10); bush(c, 15.65, 11.35, 10);
}
function drawStage(c, time) {
  /* 黏土微缩露天舞台精灵：木台面、酒红幕布 L 形背幕、金星牌、
     彩旗串、麦克风与音箱；台口朝南观众草坪，石板基座与广场统一。 */
  const p = { x: 25, y: 6, w: 8, h: 5 }, W = 404;
  drawFoundation(c, "stage", 29, 8.4, W, false, .45);     // 地基与舞台足迹同中心同比例
  if (!drawBuildingSprite(c, "stage", p, W, { oy: -.1 })) {
    isoFallbackHouse(c, p, "#f6d9c9", "#a83a5a"); return;
  }
  if (!REDUCED) {                                     // 追光轻扫（克制）
    const at = (fx, fy) => buildingPoint("stage", 29, 8.4, W, false, fx, fy);
    const rug = at(.494, .651), sway = Math.sin(time * .8) * 24;
    [at(.047, .205), at(.954, .205)].forEach(q =>
      poly(c, [q, { x: rug.x + sway - 42, y: rug.y + 8 }, { x: rug.x + sway + 42, y: rug.y + 8 }],
           "rgba(255,236,170,.12)"));
  }
}
function drawWishingTree(c, time) {
  if (drawSprite(c, "yard-wishtree", 28.5, 26.9, 302, { shadowAlpha: .22 })) {
    flowers(c, 26.6, 28.2, 3.8, .8, 88, 5);
    bush(c, 26.7, 27.6, 12); bush(c, 30.3, 27.6, 12);
    return;
  }
  drawTree(c, { x: 28.5, y: 26.5, type: "round", s: 2.35 }, time);
  const ctr = up(P(28.5, 26.5), 168);
  const cols = ["#ff8fab", "#ffd166", "#7ed957", "#5cc8ee", "#ffb7d5", "#fff3b0"];
  for (let i = 0; i < 12; i++) {                                      // 许愿签
    const a = i / 12 * Math.PI * 2 + .3;
    const sway = REDUCED ? 0 : Math.sin(time * 1.3 + i * 1.7) * 3;
    const tx = ctr.x + Math.cos(a) * 102 + sway, ty = ctr.y + Math.sin(a) * 52 + 34;
    line(c, { x: ctr.x + Math.cos(a) * 62, y: ctr.y + Math.sin(a) * 30 }, { x: tx, y: ty },
         "rgba(160,60,60,.65)", 1.8);
    c.save(); c.translate(tx, ty + 9); c.rotate(Math.sin(a) * .28);
    c.fillStyle = cols[i % 6]; c.strokeStyle = "rgba(140,90,40,.5)"; c.lineWidth = 1.2;
    c.beginPath(); c.roundRect(-8, -11, 16, 22, 4); c.fill(); c.stroke();
    c.fillStyle = "rgba(120,60,30,.75)"; c.beginPath(); c.arc(0, -6, 2.2, 0, 7); c.fill();
    c.restore();
  }
  flowers(c, 26.6, 28.2, 3.8, .8, 88, 5);
}
function drawNoticeBoard(c, gx, gy) {
  /* 黏土公告栏精灵：青绿瓦盖、空白标题带、彩色便签、石坪花盆；
     标题字写进精灵的空白带上。 */
  const p = P(gx, gy), W = 122, H = W * 776 / 640;
  ellipse(c, p.x, p.y + 3, 62, 24, "rgba(43,84,40,.14)");
  ellipse(c, p.x, p.y, 60, 23, "#e7d8b4", "rgba(170,138,92,.62)", 2.4);
  const nPad = groundPatch(c, gx - 1.55, gy - .75, 3.1, 1.5, .3, null);
  fillPatternPath(c, nPad, "tex-plaza", 2.6, .5, [gx - 1.55, gy - .75, 3.1, 1.5]);
  ellipse(c, p.x, p.y, 50, 18, null, "rgba(170,138,92,.45)", 1.8);
  if (!drawSprite(c, "notice-board", gx, gy, W,
        { dy: 16, shadowAlpha: .22, filter: spriteFilter("notice-board") })) {
    drawSign(c, gx, gy, "公告栏", "#2f7f86", "#fff6e6"); return;
  }
  c.fillStyle = "#fff6e6"; c.font = "800 15px 'PingFang SC','Microsoft YaHei',sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("公 告 栏", p.x - 1, p.y + 16 - (1 - .245) * H);
  bush(c, gx - 1.15, gy + .55, 9); bush(c, gx + 1.15, gy + .55, 9);
}
function drawSignpost(c, gx, gy) {
  const p = P(gx, gy);
  if (drawSprite(c, "prop-signpost", gx, gy + .18, 150, { shadowAlpha: .22 })) {
    const labels = [["海景湾 →", 1, -252, "#2f9be8"], ["← 中心商业街", -1, -208, "#e2725b"],
                    ["森林溪谷 →", 1, -164, "#3d8a4c"], ["← 山顶花园", -1, -120, "#e05a8a"]];
    c.font = "800 12.5px 'PingFang SC','Microsoft YaHei',sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    labels.forEach(([text, dir, dy, bg]) => {
      const tw = c.measureText(text).width + 18;
      const lx = dir > 0 ? p.x + 12 + tw / 2 : p.x - 12 - tw / 2;
      const ly = p.y + dy;
      c.fillStyle = bg; c.beginPath(); c.roundRect(lx - tw / 2, ly - 11, tw, 22, 11); c.fill();
      c.fillStyle = "#fffaf0"; c.fillText(text, lx, ly + .5);
    });
    return;
  }
  shadow(c, gx, gy + .25, 30, 13, .24);
  ellipse(c, p.x, p.y + 3, 20, 9, "#e9dcbc", "rgba(180,150,105,.55)", 1.8);
  line(c, p, { x: p.x, y: p.y - 124 }, "#8a5a3b", 8);
  c.fillStyle = "#ffd76a"; c.beginPath(); c.arc(p.x, p.y - 130, 8, 0, 7); c.fill();
  const boards = [["海景湾", 1, "#2f9be8"], ["中心商业街", -1, "#e2725b"],
                  ["森林溪谷", 1, "#3d8a4c"], ["山顶花园", -1, "#e05a8a"]];
  boards.forEach(([text, sgn, col], i) => {
    const by = p.y - 112 + i * 27, bw = text.length > 4 ? 118 : 92;
    const x0 = sgn > 0 ? p.x - 6 : p.x + 6 - bw;
    c.save();
    c.fillStyle = col; c.beginPath();
    if (sgn > 0) { c.moveTo(x0, by - 11); c.lineTo(x0 + bw - 14, by - 11);
      c.lineTo(x0 + bw, by); c.lineTo(x0 + bw - 14, by + 11); c.lineTo(x0, by + 11); }
    else { c.moveTo(x0 + bw, by - 11); c.lineTo(x0 + 14, by - 11);
      c.lineTo(x0, by); c.lineTo(x0 + 14, by + 11); c.lineTo(x0 + bw, by + 11); }
    c.closePath(); c.fill(); c.restore();
    c.fillStyle = "#fff"; c.font = "800 15px 'PingFang SC','Microsoft YaHei',sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(text, x0 + bw / 2 + (sgn > 0 ? -5 : 5), by + .5);
  });
}
function drawPhotoArch(c, gx, gy) {
  const p = P(gx, gy);
  const archPad = groundPatch(c, gx - 1.7, gy - .45, 3.4, 2.05, .32,
    "rgba(255,217,232,.5)", "rgba(225,150,180,.75)", 2.2);
  fillPatternPath(c, archPad, "tex-lawn", 3, .36, [gx - 1.7, gy - .45, 3.4, 2.05]);
  if (drawSprite(c, "prop-photoarch", gx, gy + .72, 176, { shadowAlpha: .2 })) {
    bush(c, gx - 1.85, gy + .9, 11); bush(c, gx + 1.85, gy + .9, 11);
    return;
  }
  shadow(c, gx, gy + .5, 72, 28, .18);
  groundPatch(c, gx - 1.5, gy - .4, 3, 1.9, .3, "rgba(255,217,232,.55)", "rgba(240,170,195,.8)", 2);
  [-56, 56].forEach(dx => {
    line(c, { x: p.x + dx, y: p.y + 16 }, { x: p.x + dx, y: p.y - 66 }, "#fff3f8", 9);
    line(c, { x: p.x + dx, y: p.y + 16 }, { x: p.x + dx, y: p.y - 66 }, "rgba(240,170,195,.8)", 3);
  });
  c.strokeStyle = "#fff3f8"; c.lineWidth = 11; c.lineCap = "round";
  c.beginPath(); c.arc(p.x, p.y - 62, 56, Math.PI, 0); c.stroke();
  c.strokeStyle = "rgba(240,170,195,.85)"; c.lineWidth = 4;
  c.beginPath(); c.arc(p.x, p.y - 62, 56, Math.PI, 0); c.stroke();
  const cols = ["#ff8fab", "#ffb7d5", "#ffd166", "#ffffff"];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + i / 10 * Math.PI;
    const fx = p.x + Math.cos(a) * 56, fy = p.y - 62 + Math.sin(a) * 56;
    c.fillStyle = cols[i % 4]; c.beginPath(); c.arc(fx, fy, 8.5, 0, 7); c.fill();
    c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(fx, fy, 3.2, 0, 7); c.fill();
  }
  const heart = { x: p.x, y: p.y - 128 };
  c.fillStyle = "#ff7eb0"; c.beginPath();
  c.moveTo(heart.x, heart.y + 15);
  c.bezierCurveTo(heart.x - 24, heart.y - 4, heart.x - 13, heart.y - 22, heart.x, heart.y - 9);
  c.bezierCurveTo(heart.x + 13, heart.y - 22, heart.x + 24, heart.y - 4, heart.x, heart.y + 15);
  c.fill();
  bush(c, gx - 1.7, gy + .8, 10); bush(c, gx + 1.7, gy + .8, 10);
}
function drawBoat(c, time) {
  const bob = REDUCED ? 0 : Math.sin(time * 1.4) * 3;
  const p = up(P(9.3, 31.6), -bob);
  ellipse(c, p.x, p.y + 14, 62, 17, "rgba(30,110,140,.28)");
  c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(p.x, p.y + 15, 70 + Math.sin(time * 1.4) * 4, 19, 0, Math.PI * .15, Math.PI * .85); c.stroke();
  if (drawSprite(c, "prop-boat", 9.3, 31.6, 154,
      { dy: 18 - bob, shadow: false, rot: REDUCED ? 0 : Math.sin(time * 1.4) * .018 })) return;
  poly(c, [{ x: p.x - 56, y: p.y - 8 }, { x: p.x + 58, y: p.y - 8 },
           { x: p.x + 38, y: p.y + 15 }, { x: p.x - 36, y: p.y + 15 }], "#e2725b");
  poly(c, [{ x: p.x - 56, y: p.y - 8 }, { x: p.x + 58, y: p.y - 8 },
           { x: p.x + 50, y: p.y + 1 }, { x: p.x - 48, y: p.y + 1 }], "#fff3d6");
  line(c, { x: p.x, y: p.y - 8 }, { x: p.x, y: p.y - 82 }, "#8a5a3b", 5);
  poly(c, [{ x: p.x + 4, y: p.y - 80 }, { x: p.x + 4, y: p.y - 14 }, { x: p.x + 44, y: p.y - 14 }], "#ffffff");
  poly(c, [{ x: p.x - 4, y: p.y - 72 }, { x: p.x - 4, y: p.y - 14 }, { x: p.x - 34, y: p.y - 14 }], "#ffd9e8");
  poly(c, [{ x: p.x, y: p.y - 84 }, { x: p.x + 20, y: p.y - 78 }, { x: p.x, y: p.y - 71 }], "#ffd76a");
}
function drawDucks(c, time) {
  [[11.2, 27.2, "#ffffff"], [7.4, 29.2, "#ffe9a3"], [12.2, 33.1, "#ffffff"]].forEach(([cx, cy, col], i) => {
    const a = (REDUCED ? i * 2.1 : time * .16 + i * 2.1);
    const gx = cx + Math.cos(a) * .75, gy = cy + Math.sin(a) * .75;
    const p = P(gx, gy), dir = Math.cos(a) > 0 ? 1 : -1;
    ellipse(c, p.x, p.y + 4, 17, 6.5, "rgba(30,110,140,.25)");
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2;
    c.beginPath(); c.ellipse(p.x - dir * 12, p.y + 4, 13, 5, 0, Math.PI * .2, Math.PI * .8); c.stroke();
    if (drawSprite(c, "prop-duck", gx, gy, 34,
        { flip: dir < 0, dy: 15 + (REDUCED ? 0 : Math.sin(time * 2 + i) * 2), shadow: false })) return;
    ellipse(c, p.x, p.y, 15, 9.5, col);
    c.fillStyle = col; c.beginPath(); c.arc(p.x + dir * 12, p.y - 9, 7.5, 0, 7); c.fill();
    poly(c, [{ x: p.x + dir * 17, y: p.y - 10 }, { x: p.x + dir * 25, y: p.y - 7 },
             { x: p.x + dir * 17, y: p.y - 5 }], "#ffb03a");
    c.fillStyle = "#33303a"; c.beginPath(); c.arc(p.x + dir * 13.5, p.y - 10.5, 1.7, 0, 7); c.fill();
    ellipse(c, p.x - dir * 3, p.y - 2, 8, 4.6, "rgba(190,200,205,.55)");
  });
}
function drawKite(c, time) {
  const anchor = P(31.8, 24.6);
  const sway = REDUCED ? 0 : Math.sin(time * .9) * 16;
  const k = { x: P(33.2, 22.8).x + sway, y: P(33.2, 22.8).y - 282 + Math.cos(time * 1.2) * 8 };
  c.strokeStyle = "rgba(90,90,90,.55)"; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(anchor.x, anchor.y - 8);
  c.quadraticCurveTo((anchor.x + k.x) / 2 + 26, (anchor.y + k.y) / 2, k.x, k.y + 16); c.stroke();
  if (drawSprite(c, "prop-kite", 33.2, 22.8, 104,
      { dx: sway, dy: -252 + Math.cos(time * 1.2) * 8, shadow: false,
        rot: REDUCED ? 0 : Math.sin(time * .9) * .06 })) return;
  poly(c, [{ x: k.x, y: k.y - 30 }, { x: k.x + 24, y: k.y }, { x: k.x, y: k.y + 34 }, { x: k.x - 24, y: k.y }], "#ff8fab");
  poly(c, [{ x: k.x, y: k.y - 30 }, { x: k.x + 24, y: k.y }, { x: k.x, y: k.y }], "#5cc8ee");
  poly(c, [{ x: k.x, y: k.y }, { x: k.x - 24, y: k.y }, { x: k.x, y: k.y + 34 }], "#ffd166");
  const cols = ["#ff8fab", "#7ed957", "#5cc8ee", "#ffd166"];
  for (let i = 1; i <= 4; i++) {
    const tx = k.x + Math.sin(time * 2 + i * 1.4) * 7 - i * 3, ty = k.y + 34 + i * 17;
    poly(c, [{ x: tx - 8, y: ty }, { x: tx + 8, y: ty }, { x: tx, y: ty + 9 }], cols[i % 4]);
  }
}
function drawFishingSpot(c, time) {
  const p = P(11.9, 29.6);
  if (!drawSprite(c, "prop-crate", 12.9, 30.8, 72, { shadowAlpha: .2 }))
    isoCrate(c, 12.9, 30.55, .36, "#5b8dd9");          // 水桶/渔获箱
  line(c, { x: p.x, y: p.y - 4 }, { x: p.x - 58, y: p.y - 74 }, "#8a5a3b", 3.6);
  const bobY = p.y - 8 + (REDUCED ? 0 : Math.sin(time * 2.2) * 2.4);
  line(c, { x: p.x - 58, y: p.y - 74 }, { x: p.x - 62, y: bobY }, "rgba(255,255,255,.8)", 1.6);
  c.fillStyle = "#e63946"; c.beginPath(); c.arc(p.x - 62, bobY, 4.6, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(p.x - 62, bobY - 2.4, 2.4, 0, 7); c.fill();
  c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 2;
  c.beginPath(); c.ellipse(p.x - 62, bobY + 4, 13, 5, 0, 0, 7); c.stroke();
  [[5.6, 27.5], [14.2, 31.5], [7.2, 34.1]].forEach(([rx, ry]) => {   // 芦苇
    const q = P(rx, ry);
    for (let i = -2; i <= 2; i++) {
      line(c, { x: q.x + i * 5, y: q.y }, { x: q.x + i * 7, y: q.y - 34 - Math.abs(i) * -4 },
           "rgba(61,138,76,.85)", 3);
      if (i % 2 === 0) { c.fillStyle = "#8a5a3b"; c.beginPath();
        c.ellipse(q.x + i * 7, q.y - 38, 3.4, 7, .2, 0, 7); c.fill(); }
    }
  });
}
function drawFountain(c, time, gx, gy, wdt) {
  /* 中央三层喷泉：等距黏土精灵（奶油石 + 金边，与周围公建同一套美术语言），
     默认锚定商业街广场中心 20,20；小镇中心草坪复用小一号许愿喷泉。 */
  gx = gx == null ? 20 : gx; gy = gy == null ? 20 : gy;
  if (clayReady("fountain")) {
    const w = wdt || 238, h = w * clayImg["fountain"].naturalHeight / clayImg["fountain"].naturalWidth;
    drawSprite(c, "fountain", gx, gy, w, { dy: h * .28, shadowAlpha: .2, filter: spriteFilter("fountain") });
    return;
  }
  const p = P(gx, gy + .4);
  shadow(c, gx, gy + .4, 104, 46, .3);
  ellipse(c, p.x, p.y - 6, 102, 51, "#d8cdb4");
  ellipse(c, p.x, p.y - 13, 102, 51, "#efe4cb", "rgba(170,145,100,.55)", 2.4);
  ellipse(c, p.x, p.y - 16, 86, 42, "#4fb8dd");
  ellipse(c, p.x, p.y - 19, 72, 34, "#6fd3f0");
  line(c, { x: p.x, y: p.y - 20 }, { x: p.x, y: p.y - 66 }, "#d8cdb4", 13);
  ellipse(c, p.x, p.y - 68, 42, 20, "#efe4cb", "rgba(170,145,100,.5)", 2);
  ellipse(c, p.x, p.y - 71, 32, 15, "#6fd3f0");
  line(c, { x: p.x, y: p.y - 71 }, { x: p.x, y: p.y - 100 }, "#d8cdb4", 10);
  ellipse(c, p.x, p.y - 102, 24, 11, "#efe4cb", "rgba(170,145,100,.5)", 2);
  c.fillStyle = "#8fdcf5"; c.beginPath(); c.arc(p.x, p.y - 116, 7.5, 0, 7); c.fill();
  c.strokeStyle = "rgba(175,230,252,.95)"; c.lineWidth = 3; c.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const dx = (i - 2.5) / 2.5;
    c.beginPath(); c.moveTo(p.x, p.y - 114);
    c.quadraticCurveTo(p.x + dx * 27, p.y - 120, p.x + dx * 38, p.y - 74); c.stroke();
    c.beginPath(); c.moveTo(p.x + dx * 30, p.y - 70);
    c.quadraticCurveTo(p.x + dx * 62, p.y - 78, p.x + dx * 86, p.y - 26); c.stroke();
  }
}
function drawRail(c, x0, y0, x1, y1, color) {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 1.6));
  const tops = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, gx = lerp(x0, x1, t), gy = lerp(y0, y1, t);
    const p = P(gx, gy), s = depthScale(gy);
    const arch = Math.sin(t * Math.PI) * 7 * s;
    tops.push({ x: p.x, y: p.y - 38 * s - arch, s });
    c.fillStyle = color; c.beginPath();
    c.roundRect(p.x - 3.6 * s, p.y - 38 * s - arch, 7.2 * s, 38 * s + arch, 3 * s); c.fill();
    c.fillStyle = shade(color, 1.2); c.beginPath(); c.arc(p.x, p.y - 40 * s - arch, 5 * s, 0, 7); c.fill();
  }
  c.strokeStyle = shade(color, 1.12); c.lineCap = "round";
  [0, 15].forEach(off => {
    c.lineWidth = (off ? 4.4 : 6) * tops[0].s;
    c.beginPath();
    tops.forEach((tp, i) => i ? c.lineTo(tp.x, tp.y + off * tp.s) : c.moveTo(tp.x, tp.y + off * tp.s));
    c.stroke();
  });
}

/* ---------------- 人物（大头小身 Q 版） ---------------- */
const actorAnim = new Map();
const extImgCache = new Map();
function getExtImg(url) {
  if (!url) return null;
  let rec = extImgCache.get(url);
  if (rec) return rec;
  const img = new Image();
  rec = { img, ok: false, err: false };
  img.onload = () => { rec.ok = img.naturalWidth > 0; };
  img.onerror = () => { rec.err = true; };
  img.src = url;
  extImgCache.set(url, rec);
  return rec;
}
function chatLayerUrls(o) {
  if (!o || (o.gender !== "f" && o.gender !== "m")) return null;
  const g = o.gender;
  const base = (window.CR_ASSET_BASE || "cr/") + "layers_s/";
  const isDress = typeof o.top === "string" && o.top.indexOf("dr_") === 0;
  const urls = [base + g + "_body.webp"];
  if (!isDress && o.bot) urls.push(base + g + "_bot_" + o.bot + ".webp");
  if (o.shoe && o.shoe !== "none") urls.push(base + g + "_shoe_" + o.shoe + ".webp");
  if (o.top) urls.push(base + g + "_top_" + o.top + ".webp");
  if (o.hair && !(g === "m" && o.hair === "buzz")) urls.push(base + g + "_hair_" + o.hair + ".webp");
  const acc = o.acc;
  if (acc && acc !== "none" && /^[a-z0-9_]{1,30}$/.test(acc)) { if (acc === 'angelwings' || acc === 'butterflywings' || acc === 'royalcape') urls.unshift(base + g + "_acc_" + acc + ".webp"); else urls.push(base + g + "_acc_" + acc + ".webp"); }
  return urls;
}
function drawTrailingPet(c, pl, a, time) {
  if (state.scene !== "town") return;
  if (!pl.pet || !pl.pet.src) return;
  const rec = getExtImg(pl.pet.src);
  if (!rec || !rec.ok) return;
  if (typeof a.petX !== "number" || Math.hypot(a.petX - pl.x, a.petY - pl.y) > 4.5) {
    a.petX = pl.x - (a.dir < 0 ? -.68 : .68);
    a.petY = pl.y + .36;
  } else {
    const tx = pl.x - (a.dir < 0 ? -.68 : .68);
    const ty = pl.y + .36;
    const dist = Math.hypot(tx - a.petX, ty - a.petY);
    if (dist > .06) {
      const sp = Math.min(1, .11 + dist * .08);
      a.petX += (tx - a.petX) * sp;
      a.petY += (ty - a.petY) * sp;
    }
  }
  const p = P(a.petX, a.petY);
  const petBob = a.moving ? Math.abs(Math.sin(a.phase * 1.15 + .8)) * 5.2
    : (REDUCED ? 0 : Math.sin(time * 2.8 + pl.x) * 1.6);
  const h = 44;
  const w = h * (rec.img.naturalWidth / Math.max(1, rec.img.naturalHeight));
  shadow(c, a.petX, a.petY, Math.max(15, w * .38), Math.max(7, w * .17), .26);
  c.save();
  c.translate(p.x, p.y - petBob);
  if (a.dir < 0) c.scale(-1, 1);
  c.drawImage(rec.img, -w / 2, -h + 4, w, h);
  c.restore();
}
function drawCharacter(c, pl, time) {
  const a = actorAnim.get(pl.id) || { moving: false, dir: 1, phase: 0 };
  if (!actorAnim.has(pl.id)) actorAnim.set(pl.id, a);
  drawTrailingPet(c, pl, a, time);

  let fallbackOutfit = pl.chatOutfit || { gender: "f", hair: "bob", top: "dr_plaid", bot: "jeans", shoe: "white" };
  if (fallbackOutfit && fallbackOutfit.gender === "f" && fallbackOutfit.top === "tee" && (fallbackOutfit.bot === "khaki" || fallbackOutfit.bot === "dshorts")) {
    fallbackOutfit = Object.assign({}, fallbackOutfit, { top: "dr_plaid", bot: "jeans", shoe: fallbackOutfit.shoe && fallbackOutfit.shoe !== "none" ? fallbackOutfit.shoe : "white" });
  }
  const chatUrls = chatLayerUrls(fallbackOutfit);
  if (chatUrls && chatUrls.length) {
    const recs = chatUrls.map(getExtImg);
    const allSettled = recs.every(r => r && (r.ok || r.err));
    const clothesOk = recs[0] && recs[0].ok && (recs.length === 1 || recs.slice(1).some(r => r && r.ok));
    if (allSettled && clothesOk) a.lastReadyRecs = recs;
    const drawRecs = (allSettled && clothesOk) ? recs : a.lastReadyRecs;
    if (drawRecs && drawRecs[0] && drawRecs[0].ok) {
      const p = P(pl.x, pl.y);
      const bob = a.moving ? Math.abs(Math.sin(a.phase)) * 5.8
        : (REDUCED ? 0 : Math.sin(time * 2.2 + pl.x * 2) * 1.4);
      const h = 88;
      const w = h * (drawRecs[0].img.naturalWidth / Math.max(1, drawRecs[0].img.naturalHeight));
      shadow(c, pl.x, pl.y, 20, 9, .3);
      c.save();
      c.translate(p.x, p.y - bob);
      if (a.moving) c.rotate(Math.sin(a.phase) * .035);
      if (a.dir < 0) c.scale(-1, 1);
      drawRecs.forEach(r => { if (r && r.ok) c.drawImage(r.img, -w / 2, -h + 5, w, h); });
      c.restore();
      return;
    }
  }
  if (!pl.outfit) pl.outfit = "#58b368";
  if (!pl.hair) pl.hair = "#4a3322";
  if (!pl.skin) pl.skin = "#f9d6b8";
  scaled(c, pl.x, pl.y, p => {
    const bob = a.moving ? Math.abs(Math.sin(a.phase)) * 5.5 : Math.sin(time * 2.2 + pl.x * 2) * 1.4;
    const swing = a.moving ? Math.sin(a.phase) : 0;
    shadow(c, pl.x, pl.y, 21, 9.5, .3);
    c.lineCap = "round";
    /* 腿 + 鞋 */
    [[-7, swing], [7, -swing]].forEach(([dx, sw]) => {
      line(c, { x: p.x + dx, y: p.y - 19 - bob }, { x: p.x + dx + sw * 7, y: p.y - 3 },
        shade(pl.outfit, .6), 8.5);
      c.fillStyle = "#ffffff"; c.strokeStyle = "rgba(160,130,100,.4)"; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(p.x + dx + sw * 7 + a.dir * 3, p.y - 2.5, 7.5, 4.4, 0, 0, 7);
      c.fill(); c.stroke();
      c.fillStyle = shade(pl.outfit, 1.05);
      c.beginPath(); c.ellipse(p.x + dx + sw * 7 + a.dir * 6.5, p.y - 3, 3.4, 3.6, 0, 0, 7); c.fill();
    });
    /* 小身体：圆润上衣（长发先画在身后） */
    const by = p.y - 18 - bob;
    if (pl.hairStyle === 1) {
      c.fillStyle = pl.hair; c.beginPath();
      c.roundRect(p.x - 21, by - 67, 42, 52, 19); c.fill();
    }
    const bodyGrad = c.createLinearGradient(p.x - 16, by - 30, p.x + 16, by);
    bodyGrad.addColorStop(0, shade(pl.outfit, 1.14)); bodyGrad.addColorStop(1, pl.outfit);
    c.fillStyle = bodyGrad; c.beginPath();
    c.moveTo(p.x - 15, by);
    c.quadraticCurveTo(p.x - 17.5, by - 25, p.x - 10, by - 30);
    c.quadraticCurveTo(p.x, by - 34, p.x + 10, by - 30);
    c.quadraticCurveTo(p.x + 17.5, by - 25, p.x + 15, by);
    c.quadraticCurveTo(p.x, by + 5, p.x - 15, by); c.fill();
    c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath();
    c.moveTo(p.x - 6, by - 31); c.lineTo(p.x + 6, by - 31); c.lineTo(p.x, by - 21);
    c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.55)";
    c.beginPath(); c.arc(p.x, by - 13, 3.4, 0, 7); c.fill();
    /* 手臂摆动 */
    [[-14.5, -swing], [14.5, swing]].forEach(([dx, sw]) => {
      const hx = p.x + dx * 1.22 + sw * 6, hy2 = by - 7 + Math.abs(sw) * 2;
      line(c, { x: p.x + dx, y: by - 26 }, { x: hx, y: hy2 }, pl.outfit, 8.5);
      c.fillStyle = pl.skin; c.beginPath(); c.arc(hx, hy2 + 1.5, 5, 0, 7); c.fill();
    });
    /* 大头圆脸 */
    const hy = by - 52;
    c.fillStyle = pl.skin; c.beginPath(); c.arc(p.x, hy, 19.5, 0, 7); c.fill();
    /* 耳朵 */
    c.beginPath(); c.arc(p.x - 19, hy + 2, 4.6, 0, 7); c.fill();
    c.beginPath(); c.arc(p.x + 19, hy + 2, 4.6, 0, 7); c.fill();
    /* 刘海 */
    c.fillStyle = pl.hair; c.beginPath();
    c.arc(p.x, hy - 3, 20, Math.PI * 1.0, Math.PI * 2.0);
    c.quadraticCurveTo(p.x + 13, hy - 13, p.x + 6, hy - 10);
    c.quadraticCurveTo(p.x + 1, hy - 16, p.x - 5, hy - 10.5);
    c.quadraticCurveTo(p.x - 13, hy - 14, p.x - 20, hy - 3); c.fill();
    if (pl.hairStyle === 2) { /* 丸子头 */
      c.beginPath(); c.arc(p.x + 13, hy - 19, 8.5, 0, 7); c.fill();
      c.fillStyle = "#ffd166"; c.beginPath(); c.arc(p.x + 13, hy - 19, 3.4, 0, 7); c.fill();
      c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(p.x - 15, hy - 13, 4.4, 0, 7); c.fill();
    }
    if (pl.hairStyle === 0) { /* 棒球帽 */
      c.fillStyle = shade(pl.outfit, 1.12); c.beginPath();
      c.ellipse(p.x + a.dir * 2, hy - 15, 20.5, 9.5, a.dir * .05, Math.PI, 0); c.fill();
      c.beginPath(); c.ellipse(p.x + a.dir * 18, hy - 13.5, 10.5, 4.2, a.dir * .16, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath();
      c.arc(p.x + a.dir * 2, hy - 23.5, 3.6, 0, 7); c.fill();
    }
    const ex = a.dir * 2.6;
    /* 眼睛（眨眼） */
    const blink = (time * .45 + pl.x * .37) % 1 > .965 ? .15 : 1;
    c.fillStyle = "#33303a";
    c.beginPath(); c.ellipse(p.x - 6.8 + ex, hy + 2, 2.5, 3.6 * blink, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(p.x + 6.8 + ex, hy + 2, 2.5, 3.6 * blink, 0, 0, 7); c.fill();
    if (blink > .5) { c.fillStyle = "#fff";
      c.beginPath(); c.arc(p.x - 6 + ex, hy + .6, 1, 0, 7); c.fill();
      c.beginPath(); c.arc(p.x + 7.6 + ex, hy + .6, 1, 0, 7); c.fill(); }
    /* 眉毛 / 鼻子 / 嘴 */
    c.strokeStyle = "rgba(120,80,55,.75)"; c.lineWidth = 1.9;
    c.beginPath(); c.arc(p.x - 6.8 + ex, hy - 3.4, 3.6, Math.PI * 1.15, Math.PI * 1.75); c.stroke();
    c.beginPath(); c.arc(p.x + 6.8 + ex, hy - 3.4, 3.6, Math.PI * 1.25, Math.PI * 1.85); c.stroke();
    c.fillStyle = "rgba(230,160,120,.8)"; c.beginPath();
    c.ellipse(p.x + ex, hy + 6.4, 1.7, 1.3, 0, 0, 7); c.fill();
    c.strokeStyle = "#b5654a"; c.lineWidth = 2.3;
    c.beginPath(); c.arc(p.x + ex, hy + 8, 5.4, Math.PI * .16, Math.PI * .84); c.stroke();
    /* 腮红 */
    c.fillStyle = "rgba(255,135,155,.55)";
    c.beginPath(); c.ellipse(p.x - 12.5 + ex, hy + 8, 4.6, 3, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(p.x + 12.5 + ex, hy + 8, 4.6, 3, 0, 0, 7); c.fill();
  });
}

/* ---------------- 寻路（A*，只走道路类地块） ---------------- */
function walkableAt(zone, tx, ty) {
  return tx >= 0 && ty >= 0 && tx < GRID && ty < GRID &&
    WALKABLE.has(zone.tiles[ty][tx]) && !zone.blocked.has(tx + "," + ty);
}
function nearestWalkable(zone, gx, gy, maxR) {
  let best = null, bestD = 1e9;
  const cx = Math.floor(gx), cy = Math.floor(gy);
  for (let r = 0; r <= (maxR || 4); r++)
    for (let ty = cy - r; ty <= cy + r; ty++)
      for (let tx = cx - r; tx <= cx + r; tx++) {
        if (!walkableAt(zone, tx, ty)) continue;
        const d = Math.hypot(tx + .5 - gx, ty + .5 - gy);
        if (d < bestD) { bestD = d; best = { x: tx + .5, y: ty + .5, tx, ty }; }
      }
  return best;
}
function findPath(zone, sx, sy, tx, ty) {
  const start = { x: Math.floor(sx), y: Math.floor(sy) };
  if (!walkableAt(zone, start.x, start.y)) {
    const n = nearestWalkable(zone, sx, sy, 3); if (!n) return null;
    start.x = n.tx; start.y = n.ty;
  }
  const goal = { x: Math.floor(tx), y: Math.floor(ty) };
  if (!walkableAt(zone, goal.x, goal.y)) {
    const n = nearestWalkable(zone, tx, ty, 4); if (!n) return null;
    goal.x = n.tx; goal.y = n.ty;
  }
  const key = (x, y) => x + "," + y;
  const open = [{ ...start, g: 0, f: 0, parent: null }];
  const seen = new Map([[key(start.x, start.y), open[0]]]);
  const heur = n => Math.abs(n.x - goal.x) + Math.abs(n.y - goal.y);
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const cur = open.splice(bi, 1)[0];
    if (cur.x === goal.x && cur.y === goal.y) {
      const path = []; let n = cur;
      while (n.parent) { path.unshift({ x: n.x + .5, y: n.y + .5 }); n = n.parent; }
      return path;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!walkableAt(zone, nx, ny)) continue;
      const g = cur.g + 1, k = key(nx, ny), old = seen.get(k);
      if (old && old.g <= g) continue;
      const node = { x: nx, y: ny, g, f: g + heur({ x: nx, y: ny }), parent: cur };
      seen.set(k, node); open.push(node);
    }
  }
  return null;
}

/* ---------------- 家园绘制：菜地 / 宠物 / 室内 ---------------- */
function plotRemainingSec(pl) {
  return pl.status === "growing" && pl.readyAt ? Math.max(0, Math.ceil((pl.readyAt - Date.now()) / 1000)) : 0;
}
function t254cRemain(sec) {
  sec = Math.max(0, Math.ceil(+sec || 0));
  if (sec >= 3600) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    return h + "小时" + (m ? m + "分钟" : "");
  }
  return fmtRemain(sec);
}
function t254cRipe(pl) {
  if (!pl) return "";
  if (pl.status === "mature" || (pl.readyAt && pl.readyAt <= Date.now())) return "已成熟，可以收获";
  if (!pl.readyAt) return "生长中";
  const seed = SEEDS[pl.seedKey] || SEEDS.strawberry;
  const remain = pl._remaining ? 0 : plotRemainingSec(pl);
  if (seed.overnight) {
    const at = new Intl.DateTimeFormat("zh-CN", { timeZone: "Pacific/Auckland", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(pl.readyAt)).replace(",", "");
    return seed.cn + " · " + at.replace(/\//g, "/") + "成熟";
  }
  return seed.cn + " · 还剩" + t254cRemain(remain);
}
function fmtRemain(sec) {
  return sec >= 60 ? Math.floor(sec / 60) + "分" + String(sec % 60).padStart(2, "0") + "秒" : sec + "秒";
}
function drawCropPlant(c, gx, gy, seed, stage, idx) {
  const sprite = seed.customArt ? "crop-" + seed.word + (stage === 2 ? "" : "-stage" + stage) : stage === 0 ? "crop-seedling" : "crop-" + (seed.sprite || seed.word);
  if (clayReady(sprite)) {
    const w = stage === 2 ? 46 : stage === 1 ? 38 : 29;
    drawSprite(c, sprite, gx, gy + .08, w,
      { flip: idx % 2 === 1, shadowAlpha: .18,
        filter: stage === 1 ? "saturate(.78) brightness(1.02)" : spriteFilter(sprite) });
    return;
  }
  const p = P(gx, gy), s = stage === 2 ? 1 : stage === 1 ? .72 : .45;
  c.strokeStyle = seed.leaf; c.lineCap = "round"; c.lineWidth = 3.4 * s;
  line(c, p, { x: p.x, y: p.y - 17 * s }, seed.leaf, 3.4 * s);
  [[-10, -13], [10, -15], [-6, -22], [7, -24], [0, -28]].forEach(([dx, dy], i) => {
    c.fillStyle = i % 2 ? seed.leaf : shade(seed.leaf, 1.16);
    c.beginPath(); c.ellipse(p.x + dx * s, p.y + dy * s, 8.5 * s, 5.2 * s, dx > 0 ? -.55 : .55, 0, 7); c.fill();
  });
  if (stage === 2) {
    [[-8, -18], [7, -21], [0, -12]].forEach(([dx, dy]) => {
      c.fillStyle = seed.color; c.beginPath(); c.arc(p.x + dx * s, p.y + dy * s, 5.6, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.65)"; c.beginPath();
      c.arc(p.x + dx * s - 1.8, p.y + dy * s - 1.8, 1.7, 0, 7); c.fill();
    });
  } else if (stage === 1 && idx % 2 === 0) {
    c.fillStyle = seed.color; c.beginPath(); c.arc(p.x + 6, p.y - 15, 3.4, 0, 7); c.fill();
  }
}
/* ---------------- 院子物品绘制（黏土风，与地面对齐） ----------------
   每件物品先画占地垫（石板/木台/草垫，菱形边与网格平行），再画本体，
   接触阴影贴地；旋转时占地 w/d 互换，本体沿另一轴向绘制。 */
function itemPad(c, it, fill, stroke) {
  groundPatch(c, it.x + .06, it.y + .06, it.w - .12, it.d - .12, .18,
              fill || "rgba(255,248,225,.35)", stroke || "rgba(205,180,130,.55)", 2);
}
function drawYardItem(c, it, time) {
  const cx = it.x + it.w / 2, cy = it.y + it.d / 2, q = P(cx, cy);
  const axisX = !it.rot;   // true: 长边沿 gx；false: 沿 gy
  if (state.home.decorateMode && state.home.selectedItem &&
      state.home.selectedItem.type === "yard" && state.home.selectedItem.id === it.id)
    groundPatch(c, it.x - .14, it.y - .14, it.w + .28, it.d + .28, .2, null, "#ffb03a", 3.6);
  /* 特殊物品：房子/菜地/留言牌/邮箱/稻草人/树木，和设施一样可移动 */
  if (it.kind === "house") { drawHomeHouseItem(c, it, time); return; }
  if (it.kind === "farmplot") { drawFarmPlot(c, it.plotIndex, time); return; }
  if (it.kind === "board") { drawMessageBoard(c, time, it); return; }
  if (it.kind === "mailbox") { drawHomeMailbox(c, it); return; }
  if (it.kind === "membermailbox" || it.kind === "memberwreath") { drawSprite(c, "yard-" + it.kind, cx, cy + it.d * .3, it.kind === "membermailbox" ? 92 : 104, { shadowAlpha: .2 }); return; }
  if (it.kind === "scarecrow") { drawScarecrow(c, cx, cy, time); return; }
  if (it.kind.startsWith("tree-")) {
    const pad = groundPatch(c, it.x + .15, it.y + .15, it.w - .3, it.d - .3, .3,
      "rgba(190,230,160,.4)", "rgba(105,165,80,.5)", 2.2);
    fillPatternPath(c, pad, "tex-lawn", 2.8, .42, [it.x, it.y, it.w, it.d]);
    drawTree(c, { x: cx, y: cy, type: it.kind.slice(5), s: 1.05 }, time);
    flowers(c, it.x + .25, it.y + it.d - .5, it.w - .5, .35, it.x * 7 + it.y, 4);
    return;
  }
  /* 统一黏土套件优先：设施本体与房子同材质同光影，占地垫与地面同石材/草坪 */
  const kitKind = { bench:["yard-bench",108], swing:["yard-swing",158], picnic:["yard-picnic",150],
    hammock:["yard-hammock",158], bbq:["yard-bbq",104], gazebo:["yard-gazebo",218],
    flowerbed:["yard-flowerbed",122], arch:["yard-arch",122], yardlamp:["yard-yardlamp",62],
    lights:["yard-lights",164], pethouse:["yard-pethouse",122], snowman:["yard-snowman",92],
    pumpkin:["yard-pumpkin",88], wishtree:["yard-wishtree",150], planter:["yard-planter",122],
    teaset:["yard-teaset",150], eggchair:["yard-eggchair",120], tent:["yard-tent",160],
    firepit:["yard-firepit",160], flowercart:["yard-flowercart",140], birdbath:["yard-birdbath",90],
    windmill:["yard-windmill",120], stonelantern:["yard-stonelantern",70],
    greenhouse:["yard-greenhouse",210], hottub:["yard-hottub",175], marblefountain:["yard-marblefountain",165],
    gardenbar:["yard-gardenbar",175], cabana:["yard-cabana",175], goldlamp:["yard-goldlamp",85],
    sakurabench:["yard-sakurabench",170], carousel:["yard-carousel",230], lanternpath:["yard-lanternpath",200],
    wishingwell:["yard-wishingwell",140], koipond:["yard-koipond",190], parasolset:["yard-parasolset",185],
    roseswing:["yard-roseswing",190] }[it.kind];
  if (kitKind && clayReady(kitKind[0])) {
    const stoneKinds = ["gazebo","bbq","pethouse","bench","arch","firepit","stonelantern",
      "marblefountain","hottub","goldlamp"];
    const pad = groundPatch(c, it.x + .04, it.y + .04, it.w - .08, it.d - .08, .2,
      stoneKinds.includes(it.kind) ? "rgba(231,216,180,.72)" : "rgba(190,230,160,.34)",
      stoneKinds.includes(it.kind) ? "rgba(170,138,92,.58)" : "rgba(105,165,80,.42)", 2.2);
    fillPatternPath(c, pad, stoneKinds.includes(it.kind) ? "tex-plaza" : "tex-lawn",
      2.8, stoneKinds.includes(it.kind) ? .5 : .42, [it.x, it.y, it.w, it.d]);
    const sway = REDUCED ? 0 : (it.kind === "swing" ? Math.sin(time * 1.5) * .018 :
      it.kind === "hammock" ? Math.sin(time * 1.3) * .014 : 0);
    const tubRot = it.kind === "hottub" && !!it.rot;
    drawKitItem(c, tubRot ? "yard-hottub-rot" : kitKind[0], cx, cy, it.w, it.d, kitKind[1],
      { flip: tubRot ? false : !!it.rot, rot: sway, dy: tubRot ? 80 * kitKind[1] / 440 : 0,
        anchor: it.kind === "picnic" || it.kind === "flowerbed" ? .12 : .2 });
    if (it.kind === "lights" && !REDUCED) {          // 灯串暖光晕（克制，不抢本体）
      const lp = P(cx, cy);
      c.save(); c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) {
        const lx = lp.x + (i - 2) * 34, ly = lp.y - 92 + Math.abs(i - 2) * 7;
        const lg = c.createRadialGradient(lx, ly, 1, lx, ly, 17);
        lg.addColorStop(0, "rgba(255,214,130,.34)"); lg.addColorStop(1, "rgba(255,214,130,0)");
        c.fillStyle = lg; c.beginPath(); c.arc(lx, ly, 17, 0, 7); c.fill();
      }
      c.restore();
    }
    if (it.kind === "bbq" && !REDUCED) {             // 烧烤烟气：柔和黏土小云团
      const bp = P(cx, cy);
      for (let i = 0; i < 3; i++) {
        const t = (time * .45 + i / 3) % 1;
        ellipse(c, bp.x + 18 + Math.sin(time * 2 + i) * 4, bp.y - 112 - t * 34,
                7 + t * 9, 5 + t * 6, "rgba(255,252,246," + (.34 * (1 - t)).toFixed(3) + ")");
      }
    }
    return;
  }
  switch (it.kind) {
    case "pool": {
      drawFoundation(c, "pool", cx, cy, 238, it.rot, .3);
      if (clayReady("pool")) {
        const w = 238, h = w * clayImg["pool"].naturalHeight / clayImg["pool"].naturalWidth;
        drawSprite(c, "pool", cx, cy, w, { dy: h * .425, dx: (it.rot ? 1 : -1) * w * .015,
          flip: !!it.rot, sx: .95, sy: 1.05, shadowAlpha: .16, filter: spriteFilter("pool") });
        if (!REDUCED) for (let i = 0; i < 3; i++) {
          c.strokeStyle = "rgba(255,255,255," + (.16 + .1 * Math.sin(time * 1.6 + i * 2.1)).toFixed(3) + ")";
          c.lineWidth = 2; c.lineCap = "round";
          c.beginPath(); c.arc(q.x + (i - 1) * 40, q.y - 28 + (i % 2) * 15, 12,
                               Math.PI * 1.15, Math.PI * 1.65); c.stroke();
        }
      } else {
        groundPatch(c, it.x + .25, it.y + .25, it.w - .5, it.d - .5, .3, "#5ec8e8");
        groundPatch(c, it.x + .5, it.y + .5, it.w - 1, it.d - 1, .24, "#7fd8f2");
      }
      /* 池边遮阳伞 + 救生圈：黏土套件，与池体同材质 */
      if (drawSprite(c, "yard-umbrella", it.x + .72, it.y + it.d - .28, 88, { shadowAlpha: .2 })) break;
      const uq = P(it.x + .55, it.y + it.d - .45);
      line(c, uq, { x: uq.x, y: uq.y - 52 }, "#e8ddc8", 4.4);
      c.fillStyle = "#ff8fab"; c.beginPath();
      c.moveTo(uq.x - 36, uq.y - 44); c.quadraticCurveTo(uq.x, uq.y - 76, uq.x + 36, uq.y - 44);
      c.quadraticCurveTo(uq.x + 18, uq.y - 37, uq.x, uq.y - 44);
      c.quadraticCurveTo(uq.x - 18, uq.y - 37, uq.x - 36, uq.y - 44); c.fill();
      c.fillStyle = "rgba(255,255,255,.65)"; c.beginPath();
      c.moveTo(uq.x - 12, uq.y - 47); c.quadraticCurveTo(uq.x, uq.y - 72, uq.x + 12, uq.y - 47);
      c.quadraticCurveTo(uq.x, uq.y - 42, uq.x - 12, uq.y - 47); c.fill();
      const rq = P(it.x + it.w - .5, it.y + .55);
      c.fillStyle = "#ffffff"; c.strokeStyle = "rgba(180,150,120,.7)"; c.lineWidth = 1.6;
      c.beginPath(); c.arc(rq.x, rq.y - 12, 12, 0, 7); c.fill(); c.stroke();
      c.fillStyle = "#ff7b6b";
      [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2 + .4;
        c.beginPath(); c.arc(rq.x + Math.cos(a) * 9.5, rq.y - 12 + Math.sin(a) * 9.5, 4.4, 0, 7); c.fill(); });
      c.fillStyle = "#cfeef8"; c.beginPath(); c.arc(rq.x, rq.y - 12, 5.4, 0, 7); c.fill();
      break;
    }
    case "fountain": {
      ellipse(c, q.x, q.y + 4, 62, 31, "rgba(43,84,40,.12)");
      ellipse(c, q.x, q.y, 60, 30, "#e7d8b4", "rgba(170,138,92,.62)", 2.4);
      const fPad = groundPatch(c, it.x + .08, it.y + .08, it.w - .16, it.d - .16, .3, null);
      fillPatternPath(c, fPad, "tex-plaza", 2.6, .5, [it.x, it.y, it.w, it.d]);
      ellipse(c, q.x, q.y, 47, 23.5, null, "rgba(170,138,92,.45)", 1.8);
      if (clayReady("fountain")) {
        const w = 128, h = w * clayImg["fountain"].naturalHeight / clayImg["fountain"].naturalWidth;
        drawSprite(c, "fountain", cx, cy, w, { dy: h * .19, shadowAlpha: .15, filter: spriteFilter("fountain") });
      } else {
        ellipse(c, q.x, q.y, 30, 15, "#e6dcc4", "rgba(170,145,100,.5)", 2);
        ellipse(c, q.x, q.y - 2, 23, 11.5, "#63cdf0");
        line(c, { x: q.x, y: q.y - 2 }, { x: q.x, y: q.y - 28 }, "#c9bda2", 7);
        ellipse(c, q.x, q.y - 30, 12, 6, "#e6dcc4");
      }
      flowers(c, it.x + .15, it.y + it.d - .55, it.w - .3, .4, 77, 5);
      break;
    }
    case "bench":
      itemPad(c, it);
      if (axisX) drawBench(c, cx, cy);
      else {  /* 沿 gy 的长椅：座面/靠背换轴 */
        shadow(c, cx, cy + .22, 30, 34, .2);
        groundPatch(c, cx - .31, cy - .95, .62, 1.9, .16, "#c99a63", "rgba(130,90,50,.55)", 1.8);
        const a = P(cx - .36, cy - .95), b = P(cx - .36, cy + .95);
        line(c, { x: a.x, y: a.y - 22 }, { x: b.x, y: b.y - 22 }, "#b98a58", 7.5);
        line(c, { x: a.x, y: a.y - 12 }, { x: b.x, y: b.y - 12 }, "#c99a63", 6);
      }
      break;
    case "swing": {
      itemPad(c, it, "rgba(255,243,248,.4)", "rgba(240,170,195,.6)");
      const sway = REDUCED ? 0 : Math.sin(time * 1.5) * 4;
      const ends = axisX ? [[it.x + .35, cy], [it.x + it.w - .35, cy]]
                         : [[cx, it.y + .35], [cx, it.y + it.d - .35]];
      const tops = ends.map(([gx, gy]) => {
        const base = P(gx, gy);
        const spread = axisX ? [[gx, gy - .55], [gx, gy + .55]] : [[gx - .55, gy], [gx + .55, gy]];
        spread.forEach(([sx, sy]) => {
          const sq = P(sx, sy);
          line(c, sq, { x: base.x, y: base.y - 74 }, "#a8743f", 6);
        });
        return { x: base.x, y: base.y - 76 };
      });
      line(c, tops[0], tops[1], "#b98a58", 7);
      [-.28, .28].forEach(off => {
        const t = .5 + off;
        const hx = lerp(tops[0].x, tops[1].x, t), hy = lerp(tops[0].y, tops[1].y, t);
        line(c, { x: hx - 13, y: hy }, { x: hx - 13 + sway, y: hy + 42 }, "#8a6a45", 2.6);
        line(c, { x: hx + 13, y: hy }, { x: hx + 13 + sway, y: hy + 42 }, "#8a6a45", 2.6);
        c.fillStyle = off < 0 ? "#ff8fab" : "#5cc8ee";
        c.beginPath(); c.roundRect(hx - 19 + sway, hy + 42, 38, 10, 5); c.fill();
        c.fillStyle = "rgba(255,255,255,.5)";
        c.beginPath(); c.roundRect(hx - 19 + sway, hy + 42, 38, 4, 2); c.fill();
      });
      break;
    }
    case "hammock": {
      itemPad(c, it, "rgba(220,242,248,.4)", "rgba(140,190,215,.6)");
      const ends = axisX ? [[it.x + .3, cy], [it.x + it.w - .3, cy]]
                         : [[cx, it.y + .3], [cx, it.y + it.d - .3]];
      const tops = ends.map(([gx, gy]) => {
        const base = P(gx, gy);
        line(c, base, { x: base.x, y: base.y - 58 }, "#8a5a3b", 7);
        c.fillStyle = "#c98d54"; c.beginPath(); c.arc(base.x, base.y - 60, 5, 0, 7); c.fill();
        return { x: base.x, y: base.y - 56 };
      });
      const sag = REDUCED ? 26 : 26 + Math.sin(time * 1.3) * 2.5;
      c.fillStyle = it.color; c.beginPath();
      c.moveTo(tops[0].x, tops[0].y);
      c.quadraticCurveTo((tops[0].x + tops[1].x) / 2, (tops[0].y + tops[1].y) / 2 + sag * 2, tops[1].x, tops[1].y);
      c.quadraticCurveTo((tops[0].x + tops[1].x) / 2, (tops[0].y + tops[1].y) / 2 + sag * 2 - 17, tops[0].x, tops[0].y);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tops[0].x, tops[0].y + 3);
      c.quadraticCurveTo((tops[0].x + tops[1].x) / 2, (tops[0].y + tops[1].y) / 2 + sag * 2 - 8, tops[1].x, tops[1].y + 3);
      c.stroke();
      break;
    }
    case "picnic": {
      shadow(c, cx, cy + .3, 52, 22, .16);
      groundPatch(c, it.x + .15, it.y + .2, it.w - .3, it.d - .4, .16, "#fff3f8", "rgba(240,170,195,.9)", 2.4);
      for (let i = 0; i < 3; i++)
        groundPatch(c, it.x + .35 + i * (it.w - .7) / 3, it.y + .24, (it.w - .7) / 6, it.d - .48, .05, "rgba(255,158,196,.26)");
      isoCrate(c, it.x + it.w - .45, it.y + it.d - .5, .42, "#c98d54");
      const bp = P(cx - .4, cy);
      ellipse(c, bp.x, bp.y, 11, 5.5, "#ffffff", "rgba(200,170,150,.6)", 1.4);
      ellipse(c, bp.x, bp.y - 1, 6, 3, "#ffd9e8");
      const cp = P(cx + .35, cy - .3);
      ellipse(c, cp.x, cp.y, 8.5, 4.2, "#ffffff", "rgba(200,170,150,.6)", 1.4);
      c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(cp.x, cp.y - 2.5, 3.2, 0, 7); c.fill();
      break;
    }
    case "gazebo": {
      groundPatch(c, it.x + .1, it.y + .1, it.w - .2, it.d - .2, .3, "#e7d8b4", "rgba(190,160,105,.6)", 2.2);
      groundPatch(c, it.x + .45, it.y + .45, it.w - .9, it.d - .9, .24, "#d9c096");
      const corners = [[it.x + .45, it.y + .45], [it.x + it.w - .45, it.y + .45],
                       [it.x + it.w - .45, it.y + it.d - .45], [it.x + .45, it.y + it.d - .45]];
      corners.forEach(([gx, gy]) => {
        const base = P(gx, gy);
        shadow(c, gx, gy, 13, 6, .2);
        line(c, base, { x: base.x, y: base.y - 78 }, "#a8743f", 7);
        c.fillStyle = "#c98d54"; c.beginPath(); c.arc(base.x, base.y - 80, 5, 0, 7); c.fill();
        bush(c, gx, gy + .18, 9, "#57ab5e");
      });
      /* 栏杆（南/东两面，中间留口） */
      [[corners[3], corners[2]], [corners[2], corners[1]]].forEach(([a, b]) => {
        const pa = P(a[0], a[1]), pb = P(b[0], b[1]);
        line(c, { x: pa.x, y: pa.y - 30 }, { x: pb.x, y: pb.y - 30 }, "#c99a63", 5);
        line(c, { x: pa.x, y: pa.y - 16 }, { x: pb.x, y: pb.y - 16 }, "#d9b078", 4);
      });
      drawBench(c, cx, cy + .55);
      const apex = { x: q.x, y: q.y - 112 };
      const roofPts = corners.map(([gx, gy]) => { const p0 = P(gx, gy); return { x: p0.x, y: p0.y - 82 }; });
      poly(c, [roofPts[3], roofPts[2], apex], "#d96a52");
      poly(c, [roofPts[2], roofPts[1], apex], "#c9553e");
      poly(c, [roofPts[1], roofPts[0], apex], "#d96a52");
      poly(c, [roofPts[0], roofPts[3], apex], "#e07a5f");
      c.strokeStyle = "rgba(255,240,214,.65)"; c.lineWidth = 2.4;
      roofPts.forEach(p0 => line(c, p0, apex, "rgba(255,240,214,.55)", 2.2));
      c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(apex.x, apex.y - 4, 6, 0, 7); c.fill();
      /* 亭内吊灯 */
      const g = c.createRadialGradient(q.x, q.y - 88, 3, q.x, q.y - 88, 44);
      g.addColorStop(0, "rgba(255,226,150,.5)"); g.addColorStop(1, "rgba(255,226,150,0)");
      c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y - 88, 44, 0, 7); c.fill();
      line(c, { x: q.x, y: q.y - 112 }, { x: q.x, y: q.y - 96 }, "#8a6a45", 2.6);
      c.fillStyle = "#ffe9a3"; c.beginPath(); c.arc(q.x, q.y - 88, 8, 0, 7); c.fill();
      break;
    }
    case "pethouse": {
      itemPad(c, it, "rgba(255,243,230,.45)", "rgba(220,180,140,.6)");
      isoBox(c, it.x + .2, it.y + .35, it.w - .4, it.d - .55, 44,
             "#fff3d6", "#f7e3c2", "#ecd2ac");
      const roofA = P(it.x + .05, it.y + it.d - .1), roofB = P(it.x + it.w - .05, it.y + it.d - .1);
      const roofC = P(it.x + it.w - .05, it.y + .2), roofD = P(it.x + .05, it.y + .2);
      const ridgeA = { x: (roofA.x + roofD.x) / 2, y: (roofA.y + roofD.y) / 2 - 82 };
      const ridgeB = { x: (roofB.x + roofC.x) / 2, y: (roofB.y + roofC.y) / 2 - 82 };
      poly(c, [{ x: roofA.x, y: roofA.y - 42 }, { x: roofB.x, y: roofB.y - 42 }, ridgeB, ridgeA], "#e2725b");
      poly(c, [{ x: roofB.x, y: roofB.y - 42 }, { x: roofC.x, y: roofC.y - 42 }, ridgeB], "#c9553e");
      line(c, ridgeA, ridgeB, "#a83e2e", 5);
      const doorQ = P(cx + .28, it.y + it.d - .22);
      c.fillStyle = "#6d4a2f"; c.beginPath();
      c.ellipse(doorQ.x, doorQ.y - 20, 15, 21, .46, 0, 7); c.fill();
      c.fillStyle = "#8a5a3b"; c.beginPath();
      c.ellipse(doorQ.x - 2, doorQ.y - 22, 11, 17, .46, 0, 7); c.fill();
      const bowlQ = P(cx - .62, it.y + it.d - .1);
      ellipse(c, bowlQ.x, bowlQ.y, 12, 6, "#5cc8ee", "rgba(47,155,232,.6)", 1.8);
      ellipse(c, bowlQ.x, bowlQ.y - 2, 8, 4, "#bfe9f7");
      c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(q.x + 24, q.y - 66, 5, 0, 7); c.fill();
      [[-7, 5], [0, 8], [7, 5]].forEach(([dx, dy]) => {
        c.beginPath(); c.arc(q.x + 24 + dx, q.y - 66 + dy, 2.8, 0, 7); c.fill(); });
      break;
    }
    case "bbq": {
      itemPad(c, it, "rgba(255,240,220,.4)", "rgba(220,180,140,.55)");
      [[-.55, -.35], [.55, -.35], [-.55, .4], [.55, .4]].forEach(([dx, dy]) => {
        const legQ = P(cx + dx, cy + dy);
        line(c, legQ, { x: legQ.x, y: legQ.y - 30 }, "#6d6d75", 5);
      });
      isoBox(c, it.x + .28, it.y + .28, it.w - .56, it.d - .56, 34, "#7a7a84", "#5f5f6a", "#4c4c56");
      const grillQ = P(cx, cy);
      ellipse(c, grillQ.x, grillQ.y - 37, 30, 14, "#3a3a42");
      [[-18, -3, "#e85d4a"], [2, -7, "#f28c28"], [18, -2, "#58b368"], [-6, 3, "#ffd166"]].forEach(([dx, dy, col]) => {
        c.fillStyle = col; c.beginPath(); c.ellipse(grillQ.x + dx, grillQ.y - 39 + dy, 9, 5, .4, 0, 7); c.fill();
      });
      if (!REDUCED) for (let i = 0; i < 3; i++) {
        const ph = (time * .35 + i * .33) % 1;
        c.fillStyle = "rgba(255,255,255," + (.45 * (1 - ph)) + ")";
        c.beginPath(); c.arc(grillQ.x + Math.sin(time * 2 + i * 2) * 6 + ph * 14,
                             grillQ.y - 50 - ph * 44, 5 + ph * 9, 0, 7); c.fill();
      }
      break;
    }
    case "flowerbed": {
      groundPatch(c, it.x + .05, it.y + .05, it.w - .1, it.d - .1, .18, "#8a5f3d", "rgba(110,75,45,.7)", 2);
      groundPatch(c, it.x + .18, it.y + .16, it.w - .36, it.d - .32, .14, "#6d4a2f");
      const n = Math.max(2, Math.round(it.w));
      for (let i = 0; i < n; i++) {
        const bx = it.x + .45 + i * (it.w - .9) / Math.max(1, n - 1);
        bush(c, bx, cy + .08, 12, i % 2 ? "#57ab5e" : "#4e9e52");
      }
      flowers(c, it.x + .2, it.y + .12, it.w - .4, it.d - .24, it.x * 7 + it.y, 9);
      break;
    }
    case "wishtree": {
      ellipse(c, q.x, q.y + 3, 40, 19, "rgba(43,84,40,.14)");
      ellipse(c, q.x, q.y, 38, 18, "#e7d8b4", "rgba(190,160,105,.55)", 2);
      drawTree(c, { x: cx, y: cy, type: "cherry", s: .95 }, time);
      [[-34, -86, "#ff8fab"], [28, -96, "#ffd166"], [-12, -66, "#5cc8ee"], [36, -70, "#ff9ec4"]].forEach(([dx, dy, col], i) => {
        const sway = REDUCED ? 0 : Math.sin(time * 2 + i * 1.6) * 2.5;
        line(c, { x: q.x + dx, y: q.y + dy - 12 }, { x: q.x + dx + sway, y: q.y + dy }, "rgba(160,120,80,.7)", 1.8);
        c.fillStyle = col; c.beginPath();
        c.roundRect(q.x + dx - 6 + sway, q.y + dy, 12, 17, 3); c.fill();
        c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(q.x + dx - 6 + sway, q.y + dy + 3, 12, 3);
      });
      break;
    }
    case "arch": {
      const ends = axisX ? [[it.x + .3, cy], [it.x + it.w - .3, cy]]
                         : [[cx, it.y + .3], [cx, it.y + it.d - .3]];
      const tops = ends.map(([gx, gy]) => {
        const base = P(gx, gy);
        shadow(c, gx, gy, 15, 7, .2);
        line(c, base, { x: base.x, y: base.y - 84 }, "#f3e2c2", 8);
        line(c, base, { x: base.x, y: base.y - 84 }, "rgba(190,160,105,.5)", 3);
        bush(c, gx, gy + .22, 11, "#57ab5e");
        return { x: base.x, y: base.y - 86 };
      });
      c.strokeStyle = "#f3e2c2"; c.lineWidth = 8; c.lineCap = "round";
      c.beginPath(); c.moveTo(tops[0].x, tops[0].y);
      c.quadraticCurveTo((tops[0].x + tops[1].x) / 2, Math.min(tops[0].y, tops[1].y) - 34, tops[1].x, tops[1].y);
      c.stroke();
      for (let i = 0; i <= 6; i++) {
        const t = i / 6, u = 1 - t;
        const fx = u * u * tops[0].x + 2 * u * t * (tops[0].x + tops[1].x) / 2 + t * t * tops[1].x;
        const fy = u * u * tops[0].y + 2 * u * t * (Math.min(tops[0].y, tops[1].y) - 34) + t * t * tops[1].y;
        c.fillStyle = i % 2 ? "#57ab5e" : "#ff9ec4";
        c.beginPath(); c.arc(fx, fy - 4, i % 2 ? 7 : 5.6, 0, 7); c.fill();
        if (!(i % 2)) { c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(fx, fy - 4, 2, 0, 7); c.fill(); }
      }
      break;
    }
    case "yardlamp":
      drawLamp(c, { x: cx, y: cy });
      break;
    case "lights": {
      const ends = axisX ? [[it.x + .25, cy], [it.x + it.w - .25, cy]]
                         : [[cx, it.y + .25], [cx, it.y + it.d - .25]];
      const tops = ends.map(([gx, gy]) => {
        const base = P(gx, gy);
        shadow(c, gx, gy, 13, 6, .2);
        line(c, base, { x: base.x, y: base.y - 70 }, "#8a5a3b", 5.5);
        return { x: base.x, y: base.y - 72 };
      });
      drawStringLights(c, tops[0], tops[1], 26, time);
      break;
    }
    case "snowman": {
      itemPad(c, it, "rgba(240,250,255,.55)", "rgba(180,215,235,.7)");
      shadow(c, cx, cy, 30, 13, .18);
      c.fillStyle = "#ffffff"; c.strokeStyle = "rgba(170,205,225,.8)"; c.lineWidth = 2;
      c.beginPath(); c.arc(q.x, q.y - 24, 27, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.arc(q.x, q.y - 62, 19, 0, 7); c.fill(); c.stroke();
      c.fillStyle = "#33303a";
      c.beginPath(); c.arc(q.x - 6, q.y - 66, 2.4, 0, 7); c.fill();
      c.beginPath(); c.arc(q.x + 6, q.y - 66, 2.4, 0, 7); c.fill();
      c.fillStyle = "#f28c28"; c.beginPath();
      c.moveTo(q.x, q.y - 61); c.lineTo(q.x + 17, q.y - 58); c.lineTo(q.x, q.y - 56); c.closePath(); c.fill();
      c.strokeStyle = "#e85d6a"; c.lineWidth = 7; c.lineCap = "round";
      c.beginPath(); c.arc(q.x, q.y - 46, 15, Math.PI * .15, Math.PI * .85); c.stroke();
      line(c, { x: q.x - 24, y: q.y - 34 }, { x: q.x - 44, y: q.y - 52 }, "#8a5a3b", 4.5);
      line(c, { x: q.x + 24, y: q.y - 34 }, { x: q.x + 42, y: q.y - 56 }, "#8a5a3b", 4.5);
      break;
    }
    case "pumpkin": {
      itemPad(c, it, "rgba(255,240,220,.4)", "rgba(220,180,140,.55)");
      shadow(c, cx, cy, 30, 13, .2);
      c.fillStyle = "#f28c28"; c.beginPath(); c.ellipse(q.x, q.y - 24, 28, 24, 0, 0, 7); c.fill();
      c.strokeStyle = "rgba(190,100,30,.55)"; c.lineWidth = 2.4;
      [-16, 0, 16].forEach(dx => {
        c.beginPath(); c.ellipse(q.x + dx, q.y - 24, 11, 23, 0, 0, 7); c.stroke(); });
      line(c, { x: q.x, y: q.y - 46 }, { x: q.x + 4, y: q.y - 58 }, "#4e9e52", 6);
      const g = c.createRadialGradient(q.x, q.y - 24, 3, q.x, q.y - 24, 40);
      g.addColorStop(0, "rgba(255,200,90,.5)"); g.addColorStop(1, "rgba(255,200,90,0)");
      c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y - 24, 40, 0, 7); c.fill();
      c.fillStyle = "#ffe9a3";
      [[-11, -30], [11, -30]].forEach(([dx, dy]) => {
        c.beginPath(); c.moveTo(q.x + dx - 6, q.y + dy + 5); c.lineTo(q.x + dx, q.y + dy - 6);
        c.lineTo(q.x + dx + 6, q.y + dy + 5); c.closePath(); c.fill(); });
      c.beginPath(); c.arc(q.x, q.y - 16, 13, Math.PI * .12, Math.PI * .88); c.lineTo(q.x, q.y - 22); c.fill();
      break;
    }
    default:
      itemPad(c, it);
      isoBox(c, it.x + .2, it.y + .2, it.w - .4, it.d - .4, 42,
             shade(it.color, 1.12), it.color, shade(it.color, .82));
  }
}
function drawStringLights(c, a, b, sag, time) {
  const ctrl = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + sag * 2 };
  c.strokeStyle = "rgba(90,70,50,.75)"; c.lineWidth = 2.2; c.lineCap = "round";
  c.beginPath(); c.moveTo(a.x, a.y);
  c.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y); c.stroke();
  const cols = ["#ffd166", "#ff8fab", "#5cc8ee", "#7ed6a5", "#ffb03a"];
  for (let i = 1; i < 8; i++) {
    const t = i / 8, u = 1 - t;
    const fx = u * u * a.x + 2 * u * t * ctrl.x + t * t * b.x;
    const fy = u * u * a.y + 2 * u * t * ctrl.y + t * t * b.y;
    const tw = REDUCED ? 1 : .75 + .25 * Math.sin(time * 3 + i * 1.7);
    const g = c.createRadialGradient(fx, fy + 8, 1, fx, fy + 8, 17);
    g.addColorStop(0, "rgba(255,226,150," + (.55 * tw) + ")"); g.addColorStop(1, "rgba(255,226,150,0)");
    c.fillStyle = g; c.beginPath(); c.arc(fx, fy + 8, 17, 0, 7); c.fill();
    line(c, { x: fx, y: fy }, { x: fx, y: fy + 5 }, "#8a6a45", 2);
    c.fillStyle = cols[i % cols.length];
    c.beginPath(); c.arc(fx, fy + 9, 4.6, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,.8)";
    c.beginPath(); c.arc(fx - 1.5, fy + 7.4, 1.5, 0, 7); c.fill();
  }
}
/* 留言牌 / 邮箱 / 脚印 / 菜园稻草人：院子热闹感的小物 */
function drawMessageBoard(c, time, item) {
  const gx = item ? item.x + item.w / 2 : yardSpec().yard.x + 1;
  const gy = item ? item.y + item.d / 2 : yardSpec().walkY - 3;
  const q = P(gx, gy);
  if (drawSprite(c, "prop-message", gx, gy + .12, 98, { shadowAlpha: .22 })) {
    c.fillStyle = "rgba(255,246,230,.96)"; c.strokeStyle = "rgba(150,100,60,.55)"; c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(q.x - 34, q.y - 100, 68, 22, 9); c.fill(); c.stroke();
    c.fillStyle = "#7a4a2b"; c.font = "900 13px 'PingFang SC','Microsoft YaHei',sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("访客留言", q.x, q.y - 88.5);
    if (state.home.visitors.some(v => v.unread)) {
      const pulse = REDUCED ? 1 : 1 + Math.sin(time * 4) * .14;
      c.fillStyle = "#e63946"; c.strokeStyle = "#fff"; c.lineWidth = 2.4;
      c.beginPath(); c.arc(q.x + 44, q.y - 96, 10 * pulse, 0, 7); c.fill(); c.stroke();
      c.fillStyle = "#fff"; c.font = "900 11px sans-serif";
      c.fillText(String(state.home.visitors.filter(v => v.unread).length), q.x + 44, q.y - 95.5);
    }
    bush(c, gx - .82, gy + .3, 10); bush(c, gx + .82, gy + .3, 10);
    return;
  }
  shadow(c, gx, gy, 26, 12, .22);
  [-.42, .42].forEach(off => {
    const pq = P(gx + off, gy);
    line(c, pq, { x: pq.x, y: pq.y - 62 }, "#8a5a3b", 6);
  });
  c.save();
  c.fillStyle = "#b97f4a"; c.strokeStyle = "#8a5a3b"; c.lineWidth = 2.4;
  c.beginPath(); c.roundRect(q.x - 42, q.y - 96, 84, 52, 12); c.fill(); c.stroke();
  c.restore();
  poly(c, [{ x: q.x - 48, y: q.y - 94 }, { x: q.x + 48, y: q.y - 94 },
           { x: q.x + 34, y: q.y - 112 }, { x: q.x - 34, y: q.y - 112 }], "#2f9aa0");
  c.fillStyle = "#fff6e6"; c.font = "900 14px 'PingFang SC','Microsoft YaHei',sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("访客留言", q.x, q.y - 84);
  [[-24, "#ffd9e8"], [0, "#ffffff"], [24, "#d9f2e4"]].forEach(([dx, col], i) => {
    c.save(); c.translate(q.x + dx, q.y - 60); c.rotate((i - 1) * .09);
    c.fillStyle = col; c.beginPath(); c.roundRect(-11, -9, 22, 18, 3); c.fill();
    c.strokeStyle = "rgba(160,120,80,.55)"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-11, -9); c.lineTo(0, 1); c.lineTo(11, -9); c.stroke();
    c.restore();
  });
  if (state.home.visitors.some(v => v.unread)) {
    const pulse = REDUCED ? 1 : 1 + Math.sin(time * 4) * .14;
    c.fillStyle = "#e63946"; c.strokeStyle = "#fff"; c.lineWidth = 2.4;
    c.beginPath(); c.arc(q.x + 42, q.y - 96, 9 * pulse, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.font = "900 11px sans-serif";
    c.fillText(String(state.home.visitors.filter(v => v.unread).length), q.x + 42, q.y - 95.5);
  }
  bush(c, gx - .75, gy + .3, 10); bush(c, gx + .75, gy + .3, 10);
}
function drawHomeMailbox(c, item) {
  const gx = item ? item.x + item.w / 2 : yardSpec().yard.x + .8;
  const gy = item ? item.y + item.d / 2 : yardSpec().walkY + 1.4;
  const q = P(gx, gy);
  if (drawSprite(c, "prop-mailbox", gx, gy + .1, 54, { shadowAlpha: .2 })) {
    flowers(c, gx - .45, gy + .18, .9, .35, 55, 3);
    return;
  }
  shadow(c, gx, gy, 15, 7, .2);
  line(c, q, { x: q.x, y: q.y - 30 }, "#8a5a3b", 5);
  c.fillStyle = isMemberYard() ? "#e8b13c" : "#e2725b";
  c.strokeStyle = "rgba(120,90,50,.55)"; c.lineWidth = 1.6;
  c.beginPath(); c.roundRect(q.x - 13, q.y - 50, 26, 21, 8); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,.94)";
  c.beginPath(); c.roundRect(q.x - 8, q.y - 44, 16, 9, 2); c.fill();
  line(c, { x: q.x - 8, y: q.y - 44 }, { x: q.x, y: q.y - 38 }, "rgba(180,140,100,.85)", 1.5);
  line(c, { x: q.x + 8, y: q.y - 44 }, { x: q.x, y: q.y - 38 }, "rgba(180,140,100,.85)", 1.5);
  c.fillStyle = "#ffd166"; c.beginPath(); c.arc(q.x + 12, q.y - 53, 3.6, 0, 7); c.fill();
  flowers(c, gx - .45, gy + .18, .9, .35, 55, 3);
}
function drawFootprints(c) {
  return;   // T244c: 别人的院子也不画脚印
  const spec = yardSpec();
  for (let i = 0; i < 5; i++) {
    const gx = spec.yard.x + .9 + i * .72, gy = spec.walkY + (i % 2 ? .34 : -.3);
    const q = P(gx, gy);
    c.fillStyle = "rgba(140,105,65,.34)";
    c.beginPath(); c.ellipse(q.x, q.y, 5.4, 3, .46, 0, 7); c.fill();
    c.beginPath(); c.ellipse(q.x + 4, q.y - 3.4, 2.6, 1.7, .46, 0, 7); c.fill();
  }
}
function drawScarecrow(c, gx, gy, time) {
  const q = P(gx, gy);
  if (drawSprite(c, "prop-scarecrow", gx, gy + .1, 70,
      { shadowAlpha: .2, rot: REDUCED ? 0 : Math.sin(time * 1.8) * .025 })) return;
  shadow(c, gx, gy, 18, 8, .2);
  line(c, q, { x: q.x, y: q.y - 66 }, "#8a5a3b", 6);
  const sway = REDUCED ? 0 : Math.sin(time * 1.8) * 2;
  line(c, { x: q.x - 30, y: q.y - 52 + sway }, { x: q.x + 30, y: q.y - 56 - sway }, "#8a5a3b", 5);
  c.fillStyle = "#5cc8ee"; c.beginPath();
  c.moveTo(q.x - 15, q.y - 58); c.lineTo(q.x + 15, q.y - 58);
  c.lineTo(q.x + 11, q.y - 24); c.lineTo(q.x - 11, q.y - 24); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(q.x - 15, q.y - 46, 30, 5);
  c.fillStyle = "#ffe0c2"; c.beginPath(); c.arc(q.x, q.y - 70, 13, 0, 7); c.fill();
  c.fillStyle = "#33303a";
  c.beginPath(); c.arc(q.x - 4.5, q.y - 72, 1.9, 0, 7); c.fill();
  c.beginPath(); c.arc(q.x + 4.5, q.y - 72, 1.9, 0, 7); c.fill();
  c.strokeStyle = "#b5654a"; c.lineWidth = 2;
  c.beginPath(); c.arc(q.x, q.y - 66, 5, Math.PI * .15, Math.PI * .85); c.stroke();
  ellipse(c, q.x, q.y - 81, 21, 6.5, "#f2d492", "rgba(190,150,80,.6)", 1.6);
  c.fillStyle = "#e8c87a"; c.beginPath();
  c.moveTo(q.x - 11, q.y - 81); c.quadraticCurveTo(q.x, q.y - 99, q.x + 11, q.y - 81);
  c.closePath(); c.fill();
  c.strokeStyle = "#e8c87a"; c.lineWidth = 3.4; c.lineCap = "round";
  [[-30, -52], [30, -56]].forEach(([dx, dy]) => {
    for (let k = -1; k <= 1; k++)
      line(c, { x: q.x + dx, y: q.y + dy }, { x: q.x + dx + k * 5, y: q.y + dy + 11 }, "#e8c87a", 3);
  });
}
function drawFarmPlot(c, i, time) {
  const pl = state.home.plots[i], r = farmPlotRect(i);
  if (!pl || !r) return;                 // 菜地还在仓库/未解锁时不在院里画
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  shadow(c, cx, cy + .18, 46, 19, .16);
  const locked = pl.status === "locked", invite = pl.status === "invite";
  groundPatch(c, r.x, r.y, r.w, r.h, .18,
    locked ? "#a8b89a" : invite ? "#ffe3ee" : "#8a5f3d",
    locked ? "rgba(110,130,95,.7)" : invite ? "#e85d8a" : "rgba(110,75,45,.75)", invite ? 3 : 2.4);
  const soilPath = groundPatch(c, r.x + .13, r.y + .13, r.w - .26, r.h - .26, .14,
    locked ? "rgba(255,255,255,.16)" : invite ? "rgba(255,255,255,.22)" : "#6d4a2f");
  fillPatternPath(c, soilPath, locked || invite ? "tex-lawn" : "tex-soil", 2.2,
    locked || invite ? .34 : .66, [r.x, r.y, r.w, r.h]);
  /* 木框四边：厚边 + 高光，菜畦像钉在院子地面上 */
  [[r.x, r.y, r.x + r.w, r.y], [r.x + r.w, r.y, r.x + r.w, r.y + r.h],
   [r.x + r.w, r.y + r.h, r.x, r.y + r.h], [r.x, r.y + r.h, r.x, r.y]].forEach(([x0, y0, x1, y1]) => {
    line(c, P(x0, y0), P(x1, y1), "#8a5a3b", 7);
    const a = P(x0, y0), b = P(x1, y1);
    line(c, { x: a.x, y: a.y - 2.4 }, { x: b.x, y: b.y - 2.4 }, "#c99a63", 2.6);
  });
  if (!locked && !invite) {
    for (let k = 1; k < 4; k++) {
      line(c, P(r.x + .18, r.y + k * r.h / 4), P(r.x + r.w - .18, r.y + k * r.h / 4),
           "rgba(50,32,18,.34)", 3);
      line(c, P(r.x + k * r.w / 4, r.y + .18), P(r.x + k * r.w / 4, r.y + r.h - .18),
           "rgba(255,230,190,.14)", 2);
    }
  }
  /* 木桩边框：四角与边中点，菜畦像钉在网格上 */
  [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h],
   [cx, r.y], [cx, r.y + r.h], [r.x, cy], [r.x + r.w, cy]].forEach(([gx, gy]) => {
    const q = P(gx, gy);
    c.fillStyle = "#a8743f"; c.beginPath(); c.roundRect(q.x - 3.5, q.y - 11, 7, 12, 3); c.fill();
    c.fillStyle = "#c99a63"; c.beginPath(); c.arc(q.x, q.y - 11, 3.8, 0, 7); c.fill();
  });
  if (locked) {
    grassTuft(c, cx - .55, cy + .35, i * 7); grassTuft(c, cx + .55, cy - .3, i * 11);
    if (drawSprite(c, "prop-lock", cx, cy + .42, 66, { shadowAlpha: .2 })) return;
    const q = P(cx, cy);
    c.strokeStyle = "#6d7f63"; c.lineWidth = 4.5; c.lineCap = "round";
    c.beginPath(); c.arc(q.x, q.y - 25, 10, Math.PI, 0); c.stroke();
    c.fillStyle = "#8a9a7d"; c.strokeStyle = "#62755a"; c.lineWidth = 2;
    c.beginPath(); c.roundRect(q.x - 15, q.y - 27, 30, 25, 7); c.fill(); c.stroke();
    c.fillStyle = "#fff6e6"; c.beginPath(); c.arc(q.x, q.y - 16, 4.2, 0, 7); c.fill();
    line(c, { x: q.x, y: q.y - 13 }, { x: q.x, y: q.y - 7 }, "#fff6e6", 3.4);
    return;
  }
  if (invite) {
    /* 邀请地：粉色黏土邀请牌 + 进度点，一眼看出要邀好友 */
    const q = P(cx, cy);
    if (drawSprite(c, "prop-invite", cx, cy + .42, 70, { shadowAlpha: .2 })) {
      const need0 = pl.requiredInvites || 1;
      for (let k = 0; k < need0; k++) {
        c.fillStyle = k < state.home.invitedFriends ? "#58b368" : "rgba(255,255,255,.94)";
        c.strokeStyle = "#e85d8a"; c.lineWidth = 1.8;
        c.beginPath(); c.arc(q.x + (k - (need0 - 1) / 2) * 15, q.y + 8, 5.4, 0, 7); c.fill(); c.stroke();
      }
      return;
    }
    const ready = state.home.invitedFriends >= (pl.requiredInvites || 1);
    [[-17, "#ff7eb0"], [17, "#2f9be8"]].forEach(([dx, col]) => {
      c.fillStyle = col; c.beginPath(); c.arc(q.x + dx, q.y - 30, 10, 0, 7); c.fill();
      c.fillStyle = "#ffe0c2"; c.beginPath(); c.arc(q.x + dx, q.y - 35, 7, 0, 7); c.fill();
    });
    c.fillStyle = ready ? "#ffb03a" : "#e85d8a";
    c.strokeStyle = "#fff"; c.lineWidth = 2.4;
    c.beginPath(); c.arc(q.x, q.y - 38, 11, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.font = "900 15px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(ready ? "✓" : "+", q.x, q.y - 37);
    const need = pl.requiredInvites || 1;
    for (let k = 0; k < need; k++) {
      c.fillStyle = k < state.home.invitedFriends ? "#58b368" : "rgba(255,255,255,.9)";
      c.strokeStyle = "#e85d8a"; c.lineWidth = 1.6;
      c.beginPath(); c.arc(q.x + (k - (need - 1) / 2) * 13, q.y - 12, 4.6, 0, 7); c.fill(); c.stroke();
    }
    return;
  }
  if (pl.status === "empty") {
    /* 空菜地只画土坑，不放洒水壶，避免看起来像已经长了小苗 */
    for (let k = 0; k < 6; k++) {
      const q = P(r.x + r.w * (.24 + (k % 3) * .26), r.y + r.h * (.3 + Math.floor(k / 3) * .4));
      ellipse(c, q.x, q.y, 4.6, 2.4, "rgba(255,236,190,.75)");
    }
    return;
  }
  const seed = SEEDS[pl.seedKey] || SEEDS.strawberry;
  const stage = pl.status === "mature" ? 2 : plotRemainingSec(pl) < seed.growSec * .45 ? 1 : 0;
  [[.26, .3], [.55, .24], [.82, .32], [.34, .68], [.66, .62], [.86, .72]]
    .forEach(([fx, fy], k) => drawCropPlant(c, r.x + r.w * fx, r.y + r.h * fy, seed, stage, k));
  if (pl.thirsty && pl.status === "growing") {
    drawSprite(c, "prop-watering", cx + .58, cy + .42, 42, { shadowAlpha: .18 });
    const q = P(cx + .48, cy - .48);
    c.fillStyle = "#5cc8ee"; c.beginPath();
    c.moveTo(q.x, q.y - 34); c.quadraticCurveTo(q.x + 10, q.y - 16, q.x + 7, q.y - 8);
    c.quadraticCurveTo(q.x, q.y - 1, q.x - 7, q.y - 8);
    c.quadraticCurveTo(q.x - 10, q.y - 16, q.x, q.y - 34); c.fill();
    c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(q.x - 3, q.y - 14, 2.4, 0, 7); c.fill();
  }
  if (pl.status === "mature" && !REDUCED) {
    for (let k = 0; k < 4; k++) {
      const q = P(r.x + .25 + hash(i, k, 401) * (r.w - .5), r.y + .25 + hash(k, i, 402) * (r.h - .5));
      const tw = .55 + .45 * Math.sin(time * 3.4 + k * 1.7 + i);
      c.fillStyle = "rgba(255,220,110," + (.85 * tw) + ")";
      c.beginPath();
      c.moveTo(q.x, q.y - 34 - 7 * tw); c.lineTo(q.x + 3.4 * tw, q.y - 27);
      c.lineTo(q.x, q.y - 20 - 3 * tw); c.lineTo(q.x - 3.4 * tw, q.y - 27);
      c.closePath(); c.fill();
    }
  }
}
const hasYardPet = () => !!(state.home.pet && state.home.pet.adopted && state.home.pet.name);
function drawPet(c, time) {
  if (!hasYardPet()) return;
  const pet = state.home.pet, p = P(pet.x, pet.y);
  const moving = Math.hypot(pet.tx - pet.x, pet.ty - pet.y) > .08;
  const bob = moving && !REDUCED ? Math.abs(Math.sin(time * 10)) * 4 : REDUCED ? 0 : Math.sin(time * 2.4) * 1.4;
  shadow(c, pet.x, pet.y, 27, 11, .26);
  const dir = pet.dir || 1;
  if (pet.src) {
    const rec = getExtImg(pet.src);
    if (rec && rec.ok) {
      const h = 64;
      const w = h * (rec.img.naturalWidth / Math.max(1, rec.img.naturalHeight));
      c.save();
      c.translate(p.x, p.y - bob);
      if (dir < 0) c.scale(-1, 1);
      c.drawImage(rec.img, -w / 2, -h + 6, w, h);
      c.restore();
      if (pet.satiety < 50) {
        const q = { x: p.x + 36, y: p.y - 76 + Math.sin(time * 3) * 2.5 };
        c.fillStyle = "rgba(255,250,235,.97)"; c.strokeStyle = "rgba(205,170,120,.9)"; c.lineWidth = 1.8;
        c.beginPath(); c.arc(q.x, q.y, 16, 0, 7); c.fill(); c.stroke();
        drawSprite(c, "prop-basket", pet.x, pet.y, 28, { shadow: false, dx: 36, dy: -60 + Math.sin(time * 3) * 2.5 });
      }
      return;
    }
  }
  if (drawSprite(c, "prop-cat", pet.x, pet.y + .08, 66,
      { flip: dir < 0, dy: -bob, shadow: false })) {
    if (pet.satiety < 50) {
      const q = { x: p.x + 38, y: p.y - 82 + Math.sin(time * 3) * 2.5 };
      c.fillStyle = "rgba(255,250,235,.97)"; c.strokeStyle = "rgba(205,170,120,.9)"; c.lineWidth = 1.8;
      c.beginPath(); c.arc(q.x, q.y, 17, 0, 7); c.fill(); c.stroke();
      drawSprite(c, "prop-basket", pet.x, pet.y, 30, { shadow: false, dx: 38, dy: -64 + Math.sin(time * 3) * 2.5 });
    }
    return;
  }
  c.save(); c.translate(p.x, p.y - bob); c.scale(dir, 1);
  /* 尾巴 */
  c.strokeStyle = "#e8e2d8"; c.lineWidth = 8; c.lineCap = "round";
  c.beginPath(); c.moveTo(-19, -15);
  c.quadraticCurveTo(-34, -24 + Math.sin(time * 5) * 4, -31, -40 + Math.sin(time * 5 + 1) * 5); c.stroke();
  c.strokeStyle = "#c9bda8"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-31, -40 + Math.sin(time * 5 + 1) * 5);
  c.lineTo(-28, -34 + Math.sin(time * 5) * 4); c.stroke();
  /* 身体 + 腿 */
  const body = c.createLinearGradient(0, -42, 0, -4);
  body.addColorStop(0, "#ffffff"); body.addColorStop(1, "#e9e1d2");
  c.fillStyle = body; c.beginPath(); c.ellipse(0, -20, 25, 18, 0, 0, 7); c.fill();
  c.fillStyle = "#d8cbb4"; c.beginPath(); c.ellipse(-7, -27, 11, 8, -.35, 0, 7); c.fill();
  [[-15, moving ? Math.sin(time * 10) * 4 : 0], [13, moving ? -Math.sin(time * 10) * 4 : 0]].forEach(([dx, sw]) => {
    c.fillStyle = "#f4eee2"; c.beginPath(); c.ellipse(dx + sw, -4, 7.5, 5, 0, 0, 7); c.fill();
  });
  /* 头 + 耳朵 */
  c.fillStyle = "#ffffff";
  [[8, -48], [27, -47]].forEach(([dx, dy]) => {
    c.beginPath(); c.moveTo(dx - 7, dy + 8); c.lineTo(dx, dy - 7); c.lineTo(dx + 8, dy + 8);
    c.closePath(); c.fill();
    c.fillStyle = "#ffb7c9"; c.beginPath();
    c.moveTo(dx - 3.5, dy + 5); c.lineTo(dx, dy - 2); c.lineTo(dx + 4, dy + 5); c.closePath(); c.fill();
    c.fillStyle = "#ffffff";
  });
  c.beginPath(); c.arc(18, -36, 19, 0, 7); c.fill();
  c.fillStyle = "#d8cbb4"; c.beginPath(); c.ellipse(9, -45, 9, 7, -.4, 0, 7); c.fill();
  const blink = (time * .4 + .2) % 1 > .965 ? .15 : 1;
  c.fillStyle = "#33303a";
  c.beginPath(); c.ellipse(13, -37, 2.6, 3.8 * blink, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(25, -37, 2.6, 3.8 * blink, 0, 0, 7); c.fill();
  if (blink > .5) { c.fillStyle = "#fff";
    c.beginPath(); c.arc(13.8, -38.4, 1, 0, 7); c.fill();
    c.beginPath(); c.arc(25.8, -38.4, 1, 0, 7); c.fill(); }
  c.fillStyle = "#ff8fab"; c.beginPath(); c.ellipse(19.5, -31, 3.2, 2.3, 0, 0, 7); c.fill();
  c.strokeStyle = "#b5654a"; c.lineWidth = 2;
  c.beginPath(); c.arc(19.5, -28.5, 4.6, Math.PI * .15, Math.PI * .85); c.stroke();
  c.fillStyle = "rgba(255,135,155,.5)";
  c.beginPath(); c.ellipse(5, -29, 4.6, 3, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(33, -29, 4.6, 3, 0, 0, 7); c.fill();
  /* 红项圈 + 金铃铛 */
  c.strokeStyle = "#e85d6a"; c.lineWidth = 5;
  c.beginPath(); c.arc(13, -22, 13, Math.PI * .12, Math.PI * .78); c.stroke();
  c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(15, -9, 4.6, 0, 7); c.fill();
  c.restore();
  if (pet.satiety < 50) {
    const q = { x: p.x + 34, y: p.y - 66 + Math.sin(time * 3) * 2.5 };
    c.fillStyle = "rgba(255,255,255,.96)"; c.strokeStyle = "rgba(220,190,145,.9)"; c.lineWidth = 1.6;
    c.beginPath(); c.arc(q.x, q.y, 15, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#5cc8ee"; c.beginPath(); c.ellipse(q.x - 2, q.y, 8.5, 4.8, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(q.x + 5, q.y); c.lineTo(q.x + 12, q.y - 5); c.lineTo(q.x + 12, q.y + 5);
    c.closePath(); c.fill();
    c.fillStyle = "#17323e"; c.beginPath(); c.arc(q.x - 6, q.y - 1.4, 1.4, 0, 7); c.fill();
  }
}
function isoBox(c, x, y, w, d, h, top, left, right) {
  const a = P(x, y + d), b = P(x + w, y + d), e = P(x + w, y), n = P(x, y);
  const up = q => ({ x: q.x, y: q.y - h });
  poly(c, [a, b, up(b), up(a)], left);
  poly(c, [b, e, up(e), up(b)], right);
  poly(c, [up(n), up(e), up(b), up(a)], top);
  c.lineCap = "round";
  line(c, up(a), up(b), "rgba(255,250,235,.55)", 2.4);
  line(c, up(b), up(e), "rgba(255,250,235,.38)", 2.2);
  line(c, b, up(b), "rgba(90,58,30,.28)", 2.2);
  line(c, a, b, "rgba(90,58,30,.2)", 2);
  line(c, b, e, "rgba(90,58,30,.24)", 2);
  return { a, b, e, n, ua: up(a), ub: up(b), ue: up(e), un: up(n) };
}
/* 海浪地毯精灵：图内菱形中心偏左，按实测角点对齐到占地菱形，避免看起来偏到右下、穿墙 */
function drawRugSprite(c, f, cx, cy) {
  const name = "furn-rug";
  if (!clayReady(name)) return false;
  const img = clayImg[name];
  const iw = img.naturalWidth || 559, ih = img.naturalHeight || 249;
  const contentW = 434, contentH = 236;
  const footW = (f.w + f.d) * TW / 2;
  const footH = (f.w + f.d) * TH / 2;
  const scale = Math.min(footW / contentW, footH / contentH);
  const dw = iw * scale;
  const contentCx = 235, contentCy = 124;
  const dx = -((contentCx - iw / 2) * scale) * (f.rot ? -1 : 1);
  const dy = (ih - contentCy) * scale;
  const gy = cy;
  return drawSprite(c, name, cx, gy, dw, { flip: !!f.rot, anchor: 0, dx, dy, shadow: false });
}
function drawFurniture(c, f, time) {
  const cx = f.x + f.w / 2, cy = f.y + f.d / 2;
  if (f.kind === "rug") {
    if (drawRugSprite(c, f, cx, cy)) return;
    const rugPath = groundPatch(c, f.x, f.y, f.w, f.d, .35, f.color, "rgba(90,150,175,.55)", 2.4);
    fillPatternPath(c, rugPath, "tex-rug", 4.6, .62, [f.x, f.y, f.w, f.d]);
    groundPatch(c, f.x + .35, f.y + .35, f.w - .7, f.d - .7, .3, null, "rgba(255,255,255,.65)", 2.4);
    for (let i = 0; i < 4; i++)
      line(c, P(f.x + .55, f.y + .75 + i * .72), P(f.x + f.w - .55, f.y + .75 + i * .72),
           "rgba(255,255,255,.42)", 3);
    return;
  }
  const furnKit = { sofa:["furn-sofa",176], tv:["furn-tv",154], table:["furn-table",108],
    dining:["furn-dining",158], kitchen:["furn-kitchen",170], bed:["furn-bed",182],
    wardrobe:["furn-wardrobe",136], mirror:["furn-mirror",98], bookshelf:["furn-bookshelf",122],
    desk:["furn-desk",122], chair:["furn-chair",82], piano:["furn-piano",190],
    plant:["furn-plant",76], lamp:["furn-lamp",60], cattree:["furn-cattree",100],
    toybox:["furn-toybox",94], cushion:["furn-cushion",92], sidetable:["furn-sidetable",82],
    shelf:["furn-shelf",122], canopybed:["furn-canopybed",190], fireplace:["furn-fireplace",140],
    aquarium:["furn-aquarium",130], harp:["furn-harp",96], grandbookcase:["furn-grandbookcase",150],
    chandelier:["furn-chandelier",90], gamingdesk:["furn-gamingdesk",170], throne:["furn-throne",100] }[f.kind];
  if (furnKit && clayReady(furnKit[0])) {
    shadow(c, cx, cy, Math.max(26, (f.w + f.d) * 13), Math.max(11, (f.w + f.d) * 5.5), .18);
    drawKitItem(c, furnKit[0], cx, cy, f.w, f.d, furnKit[1],
      { flip: !!f.rot, anchor: .18, shadow: false });
    if (f.kind === "lamp" && !REDUCED) {
      const lp = P(cx, cy);
      const lg = c.createRadialGradient(lp.x, lp.y - 78, 2, lp.x, lp.y - 78, 48);
      lg.addColorStop(0, "rgba(255,214,130,.32)"); lg.addColorStop(1, "rgba(255,214,130,0)");
      c.fillStyle = lg; c.beginPath(); c.arc(lp.x, lp.y - 78, 48, 0, 7); c.fill();
    }
    return;
  }
  shadow(c, cx, cy + .25, Math.max(34, (f.w + f.d) * 15), Math.max(14, (f.w + f.d) * 6.5), .2);
  if (f.kind === "sofa") {
    isoBox(c, f.x, f.y + .35, f.w, f.d - .35, 34, shade(f.color, 1.12), f.color, shade(f.color, .86));
    isoBox(c, f.x, f.y, f.w, .42, 66, shade(f.color, 1.05), shade(f.color, .94), shade(f.color, .8));
    isoBox(c, f.x, f.y + .3, .42, f.d - .3, 52, shade(f.color, 1.08), f.color, shade(f.color, .84));
    isoBox(c, f.x + f.w - .42, f.y + .3, .42, f.d - .3, 52, shade(f.color, 1.08), f.color, shade(f.color, .84));
    [.75, 1.6, 2.45].forEach(off => {
      const q = P(f.x + off, f.y + .78);
      c.fillStyle = "rgba(255,255,255,.38)"; c.beginPath();
      c.ellipse(q.x, q.y - 43, 20, 11, .46, 0, 7); c.fill();
    });
    const q = P(cx - .55, cy + .18);
    c.fillStyle = "#ffd166"; c.beginPath(); c.roundRect(q.x - 13, q.y - 58, 26, 26, 8); c.fill();
  } else if (f.kind === "bookshelf") {
    const box = isoBox(c, f.x, f.y, f.w, f.d, 118, shade(f.color, 1.1), f.color, shade(f.color, .78));
    const cols = ["#e85d4a", "#2f9be8", "#58b368", "#ffc93c", "#9b6dd6", "#ff7eb0"];
    for (let shelf = 0; shelf < 3; shelf++) {
      const yOff = 28 + shelf * 34;
      line(c, { x: box.a.x, y: box.a.y - yOff }, { x: box.b.x, y: box.b.y - yOff }, "rgba(90,58,30,.55)", 4);
      for (let i = 0; i < 7; i++) {
        const t = .08 + i * .125;
        const bx = lerp(box.a.x, box.b.x, t), by = lerp(box.a.y, box.b.y, t) - yOff;
        c.save(); c.translate(bx, by); c.rotate(.46);
        c.fillStyle = cols[(i + shelf * 2) % cols.length];
        c.beginPath(); c.roundRect(-4.5, -25, 9, 25, 2.5); c.fill(); c.restore();
      }
    }
  } else if (f.kind === "table") {
    [[.18, .18], [f.w - .18, .18], [.18, f.d - .18], [f.w - .18, f.d - .18]].forEach(([dx, dy]) => {
      const q = P(f.x + dx, f.y + dy); line(c, q, { x: q.x, y: q.y - 34 }, "#8a5a3b", 6);
    });
    isoBox(c, f.x, f.y, f.w, f.d, 40, shade(f.color, 1.14), f.color, shade(f.color, .82));
    const q = P(cx, cy);
    ellipse(c, q.x, q.y - 43, 17, 8.5, "#ffffff", "rgba(190,165,140,.6)", 1.6);
    c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(q.x, q.y - 47, 5, 0, 7); c.fill();
    c.fillStyle = "#58b368"; c.beginPath(); c.ellipse(q.x + 7, q.y - 50, 6, 3, -.5, 0, 7); c.fill();
  } else if (f.kind === "desk") {
    isoBox(c, f.x, f.y, f.w, f.d, 46, shade(f.color, 1.14), f.color, shade(f.color, .8));
    const q = P(cx - .35, cy);
    c.fillStyle = "#33586b"; c.beginPath(); c.roundRect(q.x - 22, q.y - 82, 44, 30, 5); c.fill();
    c.fillStyle = "#bfe9f7"; c.beginPath(); c.roundRect(q.x - 18, q.y - 78, 36, 22, 3); c.fill();
    c.fillStyle = "#2f9be8"; c.font = "900 11px sans-serif"; c.textAlign = "center";
    c.fillText("EN", q.x, q.y - 63);
    const b = P(cx + .62, cy + .18);
    c.fillStyle = "#fff8ea"; c.beginPath(); c.roundRect(b.x - 15, b.y - 55, 30, 10, 3); c.fill();
    c.fillStyle = "#e85d4a"; c.fillRect(b.x - 15, b.y - 55, 7, 10);
  } else if (f.kind === "bed") {
    isoBox(c, f.x, f.y, f.w, f.d, 30, "#fff8ea", "#e8dcc8", "#d8c8ac");
    isoBox(c, f.x, f.y, .5, f.d, 76, shade(f.color, 1.08), f.color, shade(f.color, .82));
    isoBox(c, f.x + 1.05, f.y + .12, f.w - 1.05, f.d - .24, 39,
           shade(f.color, 1.12), f.color, shade(f.color, .86));
    const q = P(f.x + .78, cy);
    c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(q.x, q.y - 42, 24, 12, .46, 0, 7); c.fill();
  } else if (f.kind === "plant") {
    const q = P(cx, cy);
    c.fillStyle = "#e2725b"; c.beginPath();
    c.moveTo(q.x - 17, q.y - 30); c.lineTo(q.x + 17, q.y - 30);
    c.lineTo(q.x + 12, q.y); c.lineTo(q.x - 12, q.y); c.closePath(); c.fill();
    c.fillStyle = "#c9553e"; c.beginPath(); c.roundRect(q.x - 19, q.y - 37, 38, 10, 5); c.fill();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * .42;
      c.strokeStyle = shade(f.color, .9); c.lineWidth = 4; c.lineCap = "round";
      c.beginPath(); c.moveTo(q.x, q.y - 34);
      c.quadraticCurveTo(q.x + Math.cos(a) * 22, q.y - 58, q.x + Math.cos(a) * 36, q.y - 72 + Math.abs(i - 3) * 6);
      c.stroke();
      c.fillStyle = i % 2 ? f.color : shade(f.color, 1.18);
      c.beginPath(); c.ellipse(q.x + Math.cos(a) * 38, q.y - 74 + Math.abs(i - 3) * 6,
                                13, 7.5, a + .5, 0, 7); c.fill();
    }
  } else if (f.kind === "lamp") {
    const q = P(cx, cy);
    ellipse(c, q.x, q.y, 15, 7, "#8a6a45");
    line(c, q, { x: q.x, y: q.y - 76 }, "#8a6a45", 5.5);
    const g = c.createRadialGradient(q.x, q.y - 92, 4, q.x, q.y - 92, 58);
    g.addColorStop(0, "rgba(255,226,150,.5)"); g.addColorStop(1, "rgba(255,226,150,0)");
    c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y - 92, 58, 0, 7); c.fill();
    c.fillStyle = "#ffe9a3"; c.strokeStyle = "#d9a441"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(q.x - 15, q.y - 76); c.lineTo(q.x - 10, q.y - 106);
    c.lineTo(q.x + 10, q.y - 106); c.lineTo(q.x + 15, q.y - 76); c.closePath(); c.fill(); c.stroke();
  } else if (f.kind === "cattree") {
    const q = P(cx, cy);
    isoBox(c, f.x, f.y, f.w, f.d, 16, shade(f.color, 1.1), f.color, shade(f.color, .84));
    line(c, { x: q.x, y: q.y - 14 }, { x: q.x, y: q.y - 88 }, "#c9a58a", 13);
    ellipse(c, q.x, q.y - 92, 34, 16, shade(f.color, 1.08), "rgba(180,130,150,.55)", 2);
    ellipse(c, q.x - 24, q.y - 58, 24, 11, f.color, "rgba(180,130,150,.5)", 2);
    c.strokeStyle = "#b5654a"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(q.x + 24, q.y - 88); c.lineTo(q.x + 24, q.y - 62 + Math.sin(time * 3) * 3); c.stroke();
    c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(q.x + 24, q.y - 58 + Math.sin(time * 3) * 3, 6, 0, 7); c.fill();
  } else if (f.kind === "tv") {
    isoBox(c, f.x, f.y + .25, f.w, f.d - .25, 30, shade("#b98a58", 1.1), "#b98a58", "#96703f");
    const a = P(f.x + .25, f.y + .42), b = P(f.x + f.w - .25, f.y + .42);
    poly(c, [{ x: a.x, y: a.y - 34 }, { x: b.x, y: b.y - 34 },
             { x: b.x, y: b.y - 104 }, { x: a.x, y: a.y - 104 }], "#22303c");
    const a2 = P(f.x + .42, f.y + .44), b2 = P(f.x + f.w - .42, f.y + .44);
    poly(c, [{ x: a2.x, y: a2.y - 40 }, { x: b2.x, y: b2.y - 40 },
             { x: b2.x, y: b2.y - 98 }, { x: a2.x, y: a2.y - 98 }], "#7fd8f2");
    const sq = P(cx + .55, f.y + .44);
    c.fillStyle = "#ffd76a"; c.beginPath(); c.arc(sq.x, sq.y - 82, 11, 0, 7); c.fill();
    c.fillStyle = "#58b368"; c.beginPath();
    c.ellipse(sq.x - 42, sq.y - 44, 34, 11, .46, 0, 7); c.fill();
    c.fillStyle = "#ffffff"; c.font = "900 13px sans-serif"; c.textAlign = "center";
    c.fillText("EN", sq.x - 52, sq.y - 76);
  } else if (f.kind === "kitchen") {
    isoBox(c, f.x, f.y, f.w, f.d, 52, "#fff8ea", shade(f.color, .92), shade(f.color, .78));
    isoBox(c, f.x, f.y, f.w, 1.1, 92, shade(f.color, 1.05), f.color, shade(f.color, .82));
    const sinkQ = P(cx, f.y + 1.9);
    ellipse(c, sinkQ.x, sinkQ.y - 54, 17, 8.5, "#bfe9f7", "rgba(120,160,180,.7)", 2);
    line(c, { x: sinkQ.x - 12, y: sinkQ.y - 54 }, { x: sinkQ.x - 12, y: sinkQ.y - 74 }, "#8fa5a8", 4.4);
    line(c, { x: sinkQ.x - 12, y: sinkQ.y - 74 }, { x: sinkQ.x - 2, y: sinkQ.y - 74 }, "#8fa5a8", 4.4);
    const stoveQ = P(cx, f.y + 3.1);
    [[-11, -3], [11, -6], [-4, 6], [13, 3]].forEach(([dx, dy]) => {
      ellipse(c, stoveQ.x + dx, stoveQ.y - 54 + dy, 8.5, 4.4, "#3a3a42");
      ellipse(c, stoveQ.x + dx, stoveQ.y - 55 + dy, 4.4, 2.3, "#e85d4a");
    });
    const potQ = P(cx + .18, f.y + 3.0);
    c.fillStyle = "#e2725b"; c.beginPath(); c.roundRect(potQ.x - 13, potQ.y - 76, 26, 17, 5); c.fill();
    ellipse(c, potQ.x, potQ.y - 76, 13, 6, "#f49a82");
    if (!REDUCED) for (let i = 0; i < 2; i++) {
      const ph = (time * .4 + i * .5) % 1;
      c.fillStyle = "rgba(255,255,255," + (.5 * (1 - ph)) + ")";
      c.beginPath(); c.arc(potQ.x + Math.sin(time * 2.4 + i * 3) * 4, potQ.y - 84 - ph * 26, 4 + ph * 6, 0, 7); c.fill();
    }
  } else if (f.kind === "dining") {
    [[-.95, 0], [.95, 0], [0, -.85], [0, .85]].forEach(([dx, dy]) => {
      isoBox(c, cx + dx - .32, cy + dy - .32, .64, .64, 30,
             shade("#e8b4c8", 1.1), "#e8b4c8", "#c98aa4");
    });
    isoBox(c, f.x + .35, f.y + .35, f.w - .7, f.d - .7, 44,
           shade(f.color, 1.14), f.color, shade(f.color, .82));
    const q = P(cx, cy);
    ellipse(c, q.x, q.y - 48, 20, 10, "#ffffff", "rgba(190,165,140,.6)", 1.6);
    c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(q.x - 6, q.y - 52, 5, 0, 7); c.fill();
    c.fillStyle = "#58b368"; c.beginPath(); c.arc(q.x + 7, q.y - 50, 4.6, 0, 7); c.fill();
    c.fillStyle = "#ffd166"; c.beginPath(); c.arc(q.x + 1, q.y - 57, 4.2, 0, 7); c.fill();
  } else if (f.kind === "wardrobe") {
    const box = isoBox(c, f.x, f.y, f.w, f.d, 132, shade(f.color, 1.1), f.color, shade(f.color, .76));
    [.33, .66].forEach(t => {
      const bx = lerp(box.a.x, box.b.x, t), by = lerp(box.a.y, box.b.y, t);
      line(c, { x: bx, y: by - 8 }, { x: bx, y: by - 124 }, "rgba(90,58,30,.5)", 3);
    });
    [.28, .38, .61, .71].forEach(t => {
      const bx = lerp(box.a.x, box.b.x, t), by = lerp(box.a.y, box.b.y, t);
      c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(bx, by - 62, 3.6, 0, 7); c.fill();
    });
    const mq = P(cx - .75, f.y + f.d);
    poly(c, [{ x: mq.x - 13, y: mq.y - 118 }, { x: mq.x + 13, y: mq.y - 105 },
             { x: mq.x + 13, y: mq.y - 66 }, { x: mq.x - 13, y: mq.y - 79 }], "rgba(191,233,247,.85)");
  } else if (f.kind === "mirror") {
    const a = P(f.x + .5, f.y + .25), b = P(f.x + .5, f.y + f.d - .25);
    poly(c, [{ x: a.x, y: a.y - 8 }, { x: b.x, y: b.y - 8 },
             { x: b.x, y: b.y - 118 }, { x: a.x, y: a.y - 118 }], "#c98d54");
    const a2 = P(f.x + .52, f.y + .42), b2 = P(f.x + .52, f.y + f.d - .42);
    poly(c, [{ x: a2.x, y: a2.y - 16 }, { x: b2.x, y: b2.y - 16 },
             { x: b2.x, y: b2.y - 110 }, { x: a2.x, y: a2.y - 110 }], "#d9f2fb");
    line(c, { x: lerp(a2.x, b2.x, .3), y: lerp(a2.y, b2.y, .3) - 104 },
            { x: lerp(a2.x, b2.x, .62), y: lerp(a2.y, b2.y, .62) - 30 },
         "rgba(255,255,255,.85)", 5);
  } else if (f.kind === "piano") {
    isoBox(c, f.x, f.y, f.w, f.d, 46, "#4a4a56", f.color, "#2b2b33");
    isoBox(c, f.x + .15, f.y + f.d - .72, f.w - .3, .58, 52, "#fff8ea", "#e8dcc8", "#cbb894");
    for (let i = 0; i < 9; i++) {
      const kq = P(f.x + .45 + i * (f.w - .9) / 8, f.y + f.d - .42);
      line(c, { x: kq.x, y: kq.y - 53 }, { x: kq.x + 7, y: kq.y - 49 }, "rgba(60,60,70,.55)", 2);
    }
    const lidA = P(f.x + .3, f.y + .35), lidB = P(f.x + f.w - .5, f.y + .35);
    poly(c, [{ x: lidA.x, y: lidA.y - 48 }, { x: lidB.x, y: lidB.y - 48 },
             { x: lidB.x - 26, y: lidB.y - 118 }, { x: lidA.x - 26, y: lidA.y - 118 }], "#3a3a44");
    poly(c, [{ x: lidA.x, y: lidA.y - 48 }, { x: lidB.x, y: lidB.y - 48 },
             { x: lidB.x - 26, y: lidB.y - 118 }, { x: lidA.x - 26, y: lidA.y - 118 }],
         null, "rgba(255,220,150,.5)", 2);
    const mq = P(cx - .4, f.y + .8);
    c.fillStyle = "#fff8ea"; c.save(); c.translate(mq.x, mq.y - 78); c.rotate(-.46);
    c.beginPath(); c.roundRect(-17, -13, 34, 26, 3); c.fill(); c.restore();
    c.fillStyle = "#33586b"; c.font = "900 11px sans-serif"; c.textAlign = "center";
    c.fillText("♪", mq.x, mq.y - 74);
  } else if (f.kind === "chair") {
    isoBox(c, f.x + .15, f.y + .3, f.w - .3, f.d - .45, 32,
           shade(f.color, 1.12), f.color, shade(f.color, .84));
    isoBox(c, f.x + .15, f.y + .08, f.w - .3, .34, 68,
           shade(f.color, 1.06), shade(f.color, .95), shade(f.color, .8));
    const q = P(cx, cy + .18);
    c.fillStyle = "#ffd166"; c.beginPath(); c.roundRect(q.x - 11, q.y - 52, 22, 22, 7); c.fill();
  } else if (f.kind === "toybox") {
    isoBox(c, f.x, f.y, f.w, f.d, 38, shade(f.color, 1.12), f.color, shade(f.color, .82));
    const q = P(cx, cy);
    c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(q.x - 18, q.y - 46, 11, 0, 7); c.fill();
    c.fillStyle = "#5cc8ee"; c.beginPath(); c.arc(q.x + 4, q.y - 52, 12, 0, 7); c.fill();
    c.fillStyle = "#7ed6a5"; c.beginPath(); c.arc(q.x + 24, q.y - 44, 10, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,.7)";
    c.beginPath(); c.arc(q.x, q.y - 57, 4, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.font = "900 13.5px sans-serif"; c.textAlign = "center";
    c.fillText("PET", q.x, q.y - 18);
  } else {
    isoBox(c, f.x, f.y, f.w, f.d, 48, shade(f.color, 1.12), f.color, shade(f.color, .82));
  }
  if (state.home.decorateMode && state.home.selectedItem &&
      state.home.selectedItem.type === "furniture" && state.home.selectedItem.id === f.id) {
    groundPatch(c, f.x - .14, f.y - .14, f.w + .28, f.d + .28, .2, null, "#ffb03a", 3.4);
  }
}
function c2bunting(c, a, b, time) {
  const ctrl = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 44 };
  c.strokeStyle = "rgba(140,100,70,.7)"; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(a.x, a.y);
  c.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y); c.stroke();
  const cols = ["#ff8fab", "#ffd166", "#5cc8ee", "#7ed6a5", "#c39bd3"];
  for (let i = 0; i < 9; i++) {
    const t = (i + .5) / 9, u = 1 - t;
    const fx = u * u * a.x + 2 * u * t * ctrl.x + t * t * b.x;
    const fy = u * u * a.y + 2 * u * t * ctrl.y + t * t * b.y;
    const sway = REDUCED ? 0 : Math.sin(time * 2.2 + i * 1.3) * 2;
    const fg = c.createLinearGradient(fx, fy, fx, fy + 22);
    fg.addColorStop(0, shade(cols[i % cols.length], 1.14)); fg.addColorStop(1, shade(cols[i % cols.length], .88));
    c.fillStyle = fg; c.strokeStyle = "rgba(120,85,50,.35)"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(fx - 11, fy); c.lineTo(fx + 11, fy); c.lineTo(fx + sway, fy + 21);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.arc(fx - 4, fy + 5, 2.2, 0, 7); c.fill();
  }
}
/* 拐角小楼梯：窄梯段沿两面后墙走 L 形，转角平台在北拐角，
   内侧扶手 + 圆头立柱 + 青色地毯条，精致黏土感，不占房间中心。
   一楼上行、二楼下行是同一座楼梯，楼梯口位置两层同步在拐角。 */
function drawStairs(c, time) {
  const s = stairRect(), x0 = s.x, y0 = s.y;
  /* L 形梯脚垫 */
  [[x0 - .09, y0 - .09, 1.28, 3.78], [x0 - .09, y0 - .09, 3.78, 1.28]].forEach(([px, py, pw, ph]) => {
    const pad = groundPatch(c, px, py, pw, ph, .18,
      "rgba(255,248,225,.5)", "rgba(170,138,92,.6)", 2.2);
    fillPatternPath(c, pad, "tex-boardwalk", 2.2, .4, [px, py, pw, ph]);
  });
  const runnerTop = (x, y, w, d, h) => {
    const q = [P(x, y + d), P(x + w, y + d), P(x + w, y), P(x, y)]
      .map(pt => ({ x: pt.x, y: pt.y - h }));
    poly(c, q, "#9fd4c8", "rgba(78,148,140,.55)", 1.4);
  };
  const tread = (x, y, w, d, h, i, runner) => {
    isoBox(c, x, y, w, d, h, i % 2 ? "#eac894" : "#e3bb83", "#c99a63", "#a87a4c");
    if (runner === "a") runnerTop(x + .32, y + .05, .41, d - .1, h + 2.5);
    else if (runner === "b") runnerTop(x + .05, y + .32, w - .1, .41, h + 2.5);
  };
  /* 下行梯段：沿西北墙由南向北上行（5 级窄梯，与墙面留出安全间距防穿墙） */
  for (let i = 0; i < 5; i++)
    tread(x0, y0 + 3.3 - (i + 1) * .42, 1.0, .46, 14 + i * 9, i, "a");
  /* 转角平台 */
  isoBox(c, x0, y0, 1.2, 1.2, 58, "#f0d2a0", "#c99a63", "#a87a4c");
  runnerTop(x0 + .28, y0 + .28, .64, .64, 60.5);
  /* 上行梯段：沿东北墙由西向东上行到二楼（5 级窄梯，高度低于墙顶不撞墙） */
  for (let i = 0; i < 5; i++)
    tread(x0 + 1.2 + i * .42, y0, .46, 1.0, 66 + i * 7, i, "b");
  /* 内侧扶手：圆头立柱 + 双层扶手杆，沿 L 形内边走 */
  const rail = pts => {
    pts.forEach(([gx, gy, baseH, topH]) => {
      const q = P(gx, gy);
      line(c, { x: q.x, y: q.y - baseH }, { x: q.x, y: q.y - topH }, "#a8743f", 4.6);
      c.fillStyle = "#c98d54"; c.beginPath(); c.arc(q.x, q.y - topH - 2, 4.6, 0, 7); c.fill();
      c.fillStyle = "rgba(255,248,234,.85)";
      c.beginPath(); c.arc(q.x - 1.4, q.y - topH - 3.6, 1.5, 0, 7); c.fill();
    });
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = P(pts[i][0], pts[i][1]), b = P(pts[i + 1][0], pts[i + 1][1]);
      const at = { x: a.x, y: a.y - pts[i][3] - 4 }, bt = { x: b.x, y: b.y - pts[i + 1][3] - 4 };
      line(c, at, bt, "#8a5a3b", 5.6);
      line(c, { x: at.x, y: at.y - 2.2 }, { x: bt.x, y: bt.y - 2.2 },
           "rgba(255,240,210,.65)", 1.8);
      const am = { x: a.x, y: a.y - (pts[i][2] + pts[i][3]) / 2 };
      const bm = { x: b.x, y: b.y - (pts[i + 1][2] + pts[i + 1][3]) / 2 };
      line(c, am, bm, "rgba(168,116,63,.75)", 3);
    }
  };
  rail([[x0 + 1.05, y0 + 3.55, 14, 52], [x0 + 1.05, y0 + 2.45, 36, 74],
        [x0 + 1.05, y0 + 1.32, 58, 96]]);
  rail([[x0 + 1.34, y0 + 1.05, 72, 110], [x0 + 2.45, y0 + 1.05, 94, 132],
        [x0 + 3.55, y0 + 1.05, 114, 152]]);
  /* 转角立柱 + 金色圆头 */
  const cq = P(x0 + 1.05, y0 + 1.05);
  line(c, { x: cq.x, y: cq.y - 66 }, { x: cq.x, y: cq.y - 106 }, "#8a5a3b", 5.6);
  c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(cq.x, cq.y - 110, 6, 0, 7); c.fill();
  c.fillStyle = "rgba(255,255,255,.85)";
  c.beginPath(); c.arc(cq.x - 2, cq.y - 112, 2, 0, 7); c.fill();
  /* 二楼未开放时转角平台挂小锁牌；开放后是暖光小灯 */
  const unlocked = floor2State().unlocked;
  if (state.home.floor === 1 && !unlocked) {
    if (!drawSprite(c, "prop-lock", x0 + .62, y0 + .62, 44, { shadow: false, dy: -78 })) {
      c.fillStyle = "#8a9a7d"; c.strokeStyle = "#62755a"; c.lineWidth = 2.2;
      const lq = P(x0 + .62, y0 + .62);
      c.beginPath(); c.roundRect(lq.x - 13, lq.y - 96, 26, 22, 7); c.fill(); c.stroke();
      c.strokeStyle = "#62755a"; c.lineWidth = 4;
      c.beginPath(); c.arc(lq.x, lq.y - 96, 8, Math.PI, 0); c.stroke();
      c.fillStyle = "#fff6e6"; c.beginPath(); c.arc(lq.x, lq.y - 86, 3.6, 0, 7); c.fill();
    }
  } else {
    const g = c.createRadialGradient(cq.x, cq.y - 122, 2, cq.x, cq.y - 122, 34);
    g.addColorStop(0, "rgba(255,226,150,.55)"); g.addColorStop(1, "rgba(255,226,150,0)");
    c.fillStyle = g; c.beginPath(); c.arc(cq.x, cq.y - 122, 34, 0, 7); c.fill();
    c.fillStyle = "#ffe9a3"; c.beginPath(); c.arc(cq.x, cq.y - 122, 6.5, 0, 7); c.fill();
  }
}
/* 室内锁定半区（只在房子里面显示）：东+南 L 形雾面地板 + 金色虚线
   边界；墙面对应段同雾面；内边界低围挡（立柱+金绳）+ 锁牌。
   普通可用 15×15 不变，会员无此层、整间全开。 */
function roomLockedPath(room) {
  const U = room.usable;
  return ptsPath([[U.x + U.w, room.y], [room.x + room.w, room.y],
    [room.x + room.w, room.y + room.h], [room.x, room.y + room.h],
    [room.x, U.y + U.h], [U.x + U.w, U.y + U.h]].map(([gx, gy]) => P(gx, gy)));
}
function drawRoomLockedFloor(c, room, time) {
  if (!room.lockedRects.length) return;
  const U = room.usable, path = roomLockedPath(room);
  c.fillStyle = "rgba(185,212,224,.5)"; c.fill(path);
  c.save(); c.clip(path);
  for (let i = 0; i < 22; i++) {
    const r = room.lockedRects[i % 2];
    const q = P(r.x + .7 + hash(i, 21, 941) * (r.w - 1.4),
                r.y + .7 + hash(21, i, 942) * (r.h - 1.4));
    c.fillStyle = "rgba(255,255,255,.34)";
    c.beginPath(); c.ellipse(q.x, q.y, 46 + hash(i, 22, 943) * 44, 16, -.46, 0, 7); c.fill();
  }
  c.restore();
  c.setLineDash([11, 8]); c.strokeStyle = "rgba(183,127,0,.92)"; c.lineWidth = 3.6;
  c.stroke(path); c.setLineDash([]);
  /* 内边界（可用/锁定分界）加粗金线，一眼分清哪半能用 */
  line(c, P(U.x + U.w, room.y), P(U.x + U.w, U.y + U.h), "rgba(183,127,0,.95)", 4.4);
  line(c, P(room.x, U.y + U.h), P(U.x + U.w, U.y + U.h), "rgba(183,127,0,.95)", 4.4);
  void time;
}
function drawRoomLockedFence(c, room, time) {
  if (!room.lockedRects.length) return;
  const U = room.usable;
  const pal = ["#d9a868", "#b97f4a", "#ffc93c"];
  const ropeRun = (x0, y0, x1, y1) => {
    const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / 2.1));
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const gx = lerp(x0, x1, i / n), gy = lerp(y0, y1, i / n);
      woodPost(c, gx, gy, 40, pal);
      const q = P(gx, gy), top = { x: q.x, y: q.y - 37 };
      if (prev) {
        c.strokeStyle = "rgba(183,127,0,.88)"; c.lineWidth = 3.4; c.lineCap = "round";
        c.beginPath(); c.moveTo(prev.x, prev.y);
        c.quadraticCurveTo((prev.x + top.x) / 2, (prev.y + top.y) / 2 + 12, top.x, top.y);
        c.stroke();
      }
      c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(q.x, q.y - 45, 5.2, 0, 7); c.fill();
      prev = top;
    }
  };
  ropeRun(U.x + U.w, room.y + .5, U.x + U.w, U.y + U.h);
  ropeRun(room.x + .5, U.y + U.h, U.x + U.w, U.y + U.h);
  /* 分界拐角大立柱 + 两块锁牌（东半、南半各一） */
  woodPost(c, U.x + U.w, U.y + U.h, 56, pal);
  const cq = P(U.x + U.w, U.y + U.h);
  c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(cq.x, cq.y - 62, 7, 0, 7); c.fill();
  drawSprite(c, "prop-lock", U.x + U.w + (room.w - U.w) / 2, room.y + room.h / 2 + .8,
             92, { shadowAlpha: .24 });
  drawSprite(c, "prop-lock", room.x + U.w / 2, U.y + U.h + (room.h - U.h) / 2 + .5,
             72, { shadowAlpha: .22 });
  void time;
}
const interiorWallDecor = {};
function drawCozyWallClock(c, x, y, time) {
  c.save();
  c.transform(1.05, -.525, 0, 1.05, x, y);
  c.lineJoin = "round"; c.lineCap = "round";
  const rr = (x, y, w, h, rad, fill, stroke, lw) => {
    c.beginPath(); c.roundRect(x, y, w, h, rad);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.5; c.stroke(); }
  };
  const el = (x, y, rx, ry, fill, stroke, lw) => ellipse(c, x, y, rx, ry, fill, stroke, lw);
  rr(-27, -22, 58, 58, 16, "rgba(104,70,39,.16)");
  // Wooden pendulum.
  const swing = REDUCED || lowFx ? 0 : Math.sin((time || 0) * 2.4) * 3;
  c.beginPath(); c.moveTo(0, 24); c.lineTo(swing, 43);
  c.strokeStyle = "#8b5d38"; c.lineWidth = 3.5; c.stroke();
  el(swing, 45, 8, 8, "#e9bd68", "#8b5d38", 2.4);
  el(swing - 2, 43, 2.5, 2.5, "#fff0c4");

  rr(-31, -26, 62, 58, 13, "#c99158", "#865735", 3);
  c.beginPath(); c.moveTo(-30, -24); c.lineTo(0, -47); c.lineTo(30, -24); c.closePath();
  c.fillStyle = "#dca96d"; c.fill(); c.strokeStyle = "#865735"; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(-39, -22); c.lineTo(-2, -54); c.lineTo(3, -54); c.lineTo(39, -22);
  c.strokeStyle = "#7c9960"; c.lineWidth = 0;
  c.beginPath();
  c.moveTo(-39, -23); c.quadraticCurveTo(-20, -37, 0, -56);
  c.quadraticCurveTo(20, -37, 39, -23); c.quadraticCurveTo(36, -17, 31, -20);
  c.lineTo(0, -46); c.lineTo(-31, -20); c.quadraticCurveTo(-37, -17, -39, -23);
  c.fillStyle = "#d98265"; c.fill(); c.strokeStyle = "#8c5539"; c.lineWidth = 2.7; c.stroke();

  // Little bird peeking from the upper window.
  c.beginPath(); c.moveTo(-7, -27); c.lineTo(-7, -32); c.arc(0, -32, 7, Math.PI, 0); c.lineTo(7, -27); c.closePath();
  c.fillStyle = "#805638"; c.fill();
  el(0, -31, 5.5, 5, "#8fc3b5", "#805638", 1.4);
  el(2, -32.5, 1.1, 1.1, "#4e392a");
  c.beginPath(); c.moveTo(4, -30); c.lineTo(9, -29); c.lineTo(4, -27.5); c.closePath();
  c.fillStyle = "#f3c65c"; c.fill();

  el(0, 3, 25, 25, "#fff9e9", "#8c5c37", 3);
  el(0, 3, 21.5, 21.5, null, "#e8d6b2", 1.5);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const r0 = i % 3 === 0 ? 16 : 18;
    c.beginPath();
    c.moveTo(Math.sin(a) * r0, 3 - Math.cos(a) * r0);
    c.lineTo(Math.sin(a) * 19.5, 3 - Math.cos(a) * 19.5);
    c.strokeStyle = i % 3 === 0 ? "#785438" : "#b99b72";
    c.lineWidth = i % 3 === 0 ? 2.5 : 1.5; c.stroke();
  }
  const now = new Date();
  const minute = now.getMinutes() + now.getSeconds() / 60;
  const hour = (now.getHours() % 12) + minute / 60;
  [[hour / 12, 11, 3.4], [minute / 60, 16.5, 2.5]].forEach(([v, len, lw]) => {
    const a = v * Math.PI * 2;
    c.beginPath(); c.moveTo(0, 3); c.lineTo(Math.sin(a) * len, 3 - Math.cos(a) * len);
    c.strokeStyle = "#684b36"; c.lineWidth = lw; c.stroke();
  });
  el(0, 3, 3, 3, "#d98265", "#805638", 1.2);
  [[-30, 26], [30, 26]].forEach(([fx, fy]) => {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - Math.PI / 2;
      el(fx + Math.cos(a) * 3.6, fy + Math.sin(a) * 3.6, 3.2, 3.2, "#fff0dc", "#d9b28c", .8);
    }
    el(fx, fy, 2.6, 2.6, "#edbd58");
  });
  c.restore();
}

function renderCottage(time) {
  const floor2 = state.home.floor === 2;
  const room = roomRect(), U = room.usable, member = isMemberYard();
  const sky = ctx.createLinearGradient(0, 0, 0, view.h);
  if (floor2) { sky.addColorStop(0, "#d9ecf7"); sky.addColorStop(.55, "#fdeef2"); sky.addColorStop(1, "#f7dcc0"); }
  else { sky.addColorStop(0, "#ffe8c9"); sky.addColorStop(.55, "#fff3da"); sky.addColorStop(1, "#f7dcc0"); }
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, view.w, view.h);
  ctx.save();
  ctx.translate(view.w / 2, view.h * .5); ctx.scale(view.zoom, view.zoom);
  /* 房间浮岛底座（总轮廓普通/会员同为 21.2×21.2） */
  const bx0 = room.x - .8, by0 = room.y - .8, bx1 = room.x + room.w + .8, by1 = room.y + room.h + .8;
  const base = [P(bx0, by1), P(bx1, by1), P(bx1, by0), P(bx0, by0)];
  poly(ctx, base.map(q => ({ x: q.x, y: q.y + 46 })), "#b98a58");
  poly(ctx, [base[0], base[1], { x: base[1].x, y: base[1].y + 46 }, { x: base[0].x, y: base[0].y + 46 }], "#c99a63");
  poly(ctx, [base[1], base[2], { x: base[2].x, y: base[2].y + 46 }, { x: base[1].x, y: base[1].y + 46 }], "#a87a4c");
  fillPatternPath(ctx, ptsPath([base[0], base[1], { x: base[1].x, y: base[1].y + 46 }, { x: base[0].x, y: base[0].y + 46 }]),
    "tex-boardwalk", 3.4, .34, [bx0, room.y + room.h - 4, room.w + 1.6, 5]);
  fillPatternPath(ctx, ptsPath([base[1], base[2], { x: base[2].x, y: base[2].y + 46 }, { x: base[1].x, y: base[1].y + 46 }]),
    "tex-soil", 3.4, .26, [room.x + room.w - 4, by0, 5, room.h + 1.6]);
  /* 木地板：总轮廓整间铺满；普通可用 15×15 不变，另一半锁定雾面罩住 */
  const roomPath = rectPath(room.x, room.y, room.w, room.h);
  ctx.fillStyle = "#dfb982"; ctx.fill(roomPath);
  ctx.save(); ctx.clip(roomPath);
  for (let y = Math.floor(room.y); y < room.y + room.h; y++)
    for (let x = Math.floor(room.x); x < room.x + room.w; x++)
      tileQuad(ctx, x, y, -.015, (x + y) % 2 ? "#dcb57f" : "#e2bc87");
  ctx.restore();
  fillPatternPath(ctx, roomPath, "tex-floor", 3.2, .68, [room.x, room.y, room.w, room.h]);
  ctx.save(); ctx.clip(roomPath);
  for (let i = Math.ceil(room.x); i < room.x + room.w; i++)
    line(ctx, P(i, room.y), P(i, room.y + room.h), "rgba(150,105,60,.2)", 1.6);
  for (let i = Math.ceil(room.y); i < room.y + room.h; i++)
    line(ctx, P(room.x, i), P(room.x + room.w, i), "rgba(150,105,60,.15)", 1.4);
  ctx.restore();
  drawRoomLockedFloor(ctx, room, time);   // 普通：锁定半区雾面（只在室内）
  /* 两面后墙：西北墙 + 东北墙，墙脚与地板边严格重合 */
  const wallH = 178;
  const n = P(room.x, room.y), e = P(room.x + room.w, room.y), w = P(room.x, room.y + room.h);
  const up = q => ({ x: q.x, y: q.y - wallH });
  const wallE = ptsPath([n, e, up(e), up(n)]), wallW = ptsPath([w, n, up(n), up(w)]);
  poly(ctx, [n, e, up(e), up(n)], floor2 ? "#f3e2ee" : "#f7e3c2");
  poly(ctx, [w, n, up(n), up(w)], floor2 ? "#ecd6e4" : "#f1d7b4");
  fillPatternPath(ctx, wallE, floor2 ? "tex-wallpink" : "tex-wall", 4.2, .58,
    [room.x, room.y - 5, room.w, 5]);
  fillPatternPath(ctx, wallW, floor2 ? "tex-wallpink" : "tex-wall", 4.2, .5,
    [room.x - 5, room.y, 5, room.h]);
  poly(ctx, [n, e, { x: e.x, y: e.y - 34 }, { x: n.x, y: n.y - 34 }], "rgba(255,250,235,.42)");
  poly(ctx, [w, n, { x: n.x, y: n.y - 34 }, { x: w.x, y: w.y - 34 }], "rgba(255,250,235,.34)");
  line(ctx, { x: n.x, y: n.y - 34 }, { x: e.x, y: e.y - 34 }, "rgba(190,150,100,.55)", 3);
  line(ctx, { x: w.x, y: w.y - 34 }, { x: n.x, y: n.y - 34 }, "rgba(190,150,100,.5)", 3);
  line(ctx, up(n), up(e), "#d9b078", 9); line(ctx, up(w), up(n), "#cfa96e", 9);
  line(ctx, { x: up(n).x, y: up(n).y - 3 }, { x: up(e).x, y: up(e).y - 3 }, "rgba(255,250,235,.7)", 2.4);
  line(ctx, n, e, "#c99a63", 7); line(ctx, w, n, "#b98a58", 7);
  line(ctx, { x: n.x, y: n.y - 3 }, { x: e.x, y: e.y - 3 }, "rgba(255,250,235,.65)", 2);
  /* 窗户（东北墙东段 + 西北墙拐角梯上方） */
  const win = (t0, t1, y0, y1, wall) => {
    const a = wall === "e" ? P(lerp(room.x, room.x + room.w, t0), room.y)
                           : P(room.x, lerp(room.y, room.y + room.h, t0));
    const b = wall === "e" ? P(lerp(room.x, room.x + room.w, t1), room.y)
                           : P(room.x, lerp(room.y, room.y + room.h, t1));
    poly(ctx, [{ x: a.x, y: a.y - y0 }, { x: b.x, y: b.y - y0 },
               { x: b.x, y: b.y - y1 }, { x: a.x, y: a.y - y1 }], "#bfe9f7");
    poly(ctx, [{ x: a.x, y: a.y - y0 }, { x: b.x, y: b.y - y0 },
               { x: b.x, y: b.y - y1 }, { x: a.x, y: a.y - y1 }], null, "#a8743f", 5);
    const m0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - y0 };
    const m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - y1 };
    line(ctx, m0, m1, "#a8743f", 3.4);
    line(ctx, { x: a.x, y: a.y - (y0 + y1) / 2 }, { x: b.x, y: b.y - (y0 + y1) / 2 }, "#a8743f", 3.4);
    const sunQ = { x: lerp(a.x, b.x, .72), y: lerp(a.y, b.y, .72) - y1 + 24 };
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(sunQ.x, sunQ.y, 11, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.beginPath(); ctx.ellipse(lerp(a.x, b.x, .3), lerp(a.y, b.y, .3) - y0 - 18, 20, 8, -.46, 0, 7); ctx.fill();
    [.06, .94].forEach(t => {
      const cxp = lerp(a.x, b.x, t), cyp = lerp(a.y, b.y, t);
      poly(ctx, [{ x: cxp - 9, y: cyp - y1 }, { x: cxp + 9, y: cyp - y1 },
                 { x: cxp + 5, y: cyp - y0 - 8 }, { x: cxp - 5, y: cyp - y0 - 8 }],
           floor2 ? "#f2a9c4" : "#7fc8bc");
    });
    line(ctx, { x: a.x - 4, y: a.y - y0 + 3 }, { x: b.x + 4, y: b.y - y0 + 3 }, "#c99a63", 7);
    line(ctx, { x: a.x - 4, y: a.y - y0 }, { x: b.x + 4, y: b.y - y0 }, "rgba(255,250,235,.7)", 2.2);
  };
  win(.68, .9, 72, 148, "e");
  win(.1, .3, 92, 146, "w");
  if (floor2) {
    const fa = P(room.x + 1.2, room.y), fb = P(room.x + room.w - 1.2, room.y);
    c2bunting(ctx, { x: fa.x, y: fa.y - 164 }, { x: fb.x, y: fb.y - 164 }, time);
    [[.24, 118], [.44, 96], [.8, 122]].forEach(([t, hh]) => {
      const sq = P(room.x + room.w * t, room.y);
      ctx.fillStyle = "#ffd76a"; ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 5.5 : 12;
        const px2 = sq.x + Math.cos(a) * rr, py2 = sq.y - hh + Math.sin(a) * rr;
        k ? ctx.lineTo(px2, py2) : ctx.moveTo(px2, py2);
      }
      ctx.closePath(); ctx.fill();
    });
  } else {
  }
  const clockQ = P(U.x, U.y + U.h * .58);
  drawCozyWallClock(ctx, clockQ.x, clockQ.y - (floor2 ? 116 : 108), time);
  if (!floor2 && interiorWallDecor.drawMemberCard) interiorWallDecor.drawMemberCard();
  /* 锁定半区墙面雾面：  /* 锁定半区墙面雾面：东北墙东段 + 西北墙南段与地板锁定区对齐 */
  if (room.lockedRects.length) {
    const ne0 = P(U.x + U.w, room.y), ne1 = P(room.x + room.w, room.y);
    poly(ctx, [ne0, ne1, up(ne1), up(ne0)], "rgba(185,212,224,.42)");
    const nw0 = P(room.x, U.y + U.h), nw1 = P(room.x, room.y + room.h);
    poly(ctx, [nw1, nw0, up(nw0), up(nw1)], "rgba(185,212,224,.42)");
    ctx.setLineDash([9, 7]); ctx.strokeStyle = "rgba(183,127,0,.9)"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(ne0.x, ne0.y); ctx.lineTo(ne0.x, ne0.y - wallH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(nw0.x, nw0.y); ctx.lineTo(nw0.x, nw0.y - wallH); ctx.stroke();
    ctx.setLineDash([]);
  }
  /* 房门（可用区西北墙南端）：点门回院子。只在一楼画，二楼只走拐角楼梯 */
  const d0 = P(U.x, U.y + U.h - 2.8), d1 = P(U.x, U.y + U.h - .6);
  if (state.home.floor !== 2) {
  poly(ctx, [d0, d1, { x: d1.x, y: d1.y - 118 }, { x: d0.x, y: d0.y - 118 }], "#b97f4a");
  poly(ctx, [d0, d1, { x: d1.x, y: d1.y - 118 }, { x: d0.x, y: d0.y - 118 }], null, "#8a5a3b", 5);
  [.22, .5, .78].forEach(t => {
    const gx = lerp(d0.x, d1.x, t), gy = lerp(d0.y, d1.y, t);
    line(ctx, { x: gx, y: gy - 8 }, { x: gx, y: gy - 110 }, "rgba(120,78,42,.42)", 2.2);
  });
  [[18, 58], [66, 108]].forEach(([y0, y1]) => {
    const inset = t => ({ x: lerp(d0.x, d1.x, t), y: lerp(d0.y, d1.y, t) });
    const a = inset(.16), b = inset(.84);
    poly(ctx, [{ x: a.x, y: a.y - y0 }, { x: b.x, y: b.y - y0 },
               { x: b.x, y: b.y - y1 }, { x: a.x, y: a.y - y1 }], null, "rgba(255,235,200,.55)", 2.4);
  });
  const wreath = { x: lerp(d0.x, d1.x, .5), y: lerp(d0.y, d1.y, .5) - 88 };
  ctx.strokeStyle = "#4e9e52"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(wreath.x, wreath.y, 13, 0, 7); ctx.stroke();
  flowers(ctx, U.x + .05, U.y + U.h - 1.85, .15, .3, 88, 3);
  const knob = { x: lerp(d0.x, d1.x, .82), y: lerp(d0.y, d1.y, .82) - 58 };
  ctx.fillStyle = "#ffc93c"; ctx.beginPath(); ctx.arc(knob.x, knob.y, 5, 0, 7); ctx.fill();
  }
  /* 实体按地面接触点排序：地毯最先，拐角楼梯靠北先画，家具/宠物/人物 2.5D 遮挡 */
  const ents = [];
  const sr = stairRect();
  ents.push({ d: sr.x + sr.y + 2.4, draw: c => drawStairs(c, time) });
  if (room.lockedRects.length)
    ents.push({ d: U.x + U.w + U.y + U.h + .6,
      draw: c => drawRoomLockedFence(c, room, time) });
  state.home.furniture.filter(f => f.floor === state.home.floor).forEach(f => ents.push({
    d: f.kind === "rug" ? -1 : f.x + f.w / 2 + f.y + f.d / 2,
    draw: c => drawFurniture(c, f, time) }));
  const pet = state.home.pet;
  if (hasYardPet()) ents.push({ d: pet.x + pet.y, draw: c => drawPet(c, time) });
  const me = state.myPlayer;
  ents.push({ d: me.x + me.y + .01, draw: c => drawCharacter(c, me, time) });
  townPerf.drawnEntities = ents.length;
  townPerf.culledEntities = 0;
  ents.sort((a, b) => a.d - b.d).forEach(en => en.draw(ctx));
  ctx.restore();
  /* 标签层 */
  const label = (gx, gy, z, text, bg) => {
    const q = project(gx, gy, z);
    if (q.x < -30 || q.x > view.w + 30 || q.y < 40 || q.y > view.h - 30) return;
    pill(ctx, clamp(q.x, 58, view.w - 58), q.y, [{ text, color: "#17323e" }],
         { bg: bg || "rgba(255,248,234,.95)", border: "rgba(220,190,145,.85)", size: 11.5 });
  };
  if (state.home.floor !== 2) label(U.x - .5, U.y + U.h - 2.3, 5.6, "房门 · 回院子");
  const f2 = floor2State();
  label(sr.x + .6, sr.y + .4, 6.4,
        state.home.floor === 1
          ? (f2.unlocked ? "拐角楼梯上二楼" : "二楼差" + f2.need + "分")
          : "拐角楼梯回一楼",
        f2.unlocked || state.home.floor === 2 ? "rgba(255,248,234,.96)" : "#e8e2d8");
  const floorLabelQ = project(room.x + room.w / 2, room.y + .4, 6.6);
  if (floorLabelQ.x >= -30 && floorLabelQ.x <= view.w + 30 && floorLabelQ.y > 40 && floorLabelQ.y <= view.h - 30) {
    pill(ctx, clamp(floorLabelQ.x, 58, view.w - 58), floor2 ? floorLabelQ.y : floorLabelQ.y - 22,
         [{ text: (floor2 ? "二楼" : "一楼") + (member ? " · 会员面积×2 · 全开" : " · 另一半锁定"), color: "#17323e" }],
         { bg: "rgba(255,248,234,.95)", border: "rgba(220,190,145,.85)", size: 11.5 });
  }  if (!member)
    label(room.x + U.w / 2, U.y + U.h + (room.h - U.h) / 2, 3.2,
          "开通会员解锁更大面积", "#ffe9a3");
  if (hasYardPet()) label(pet.x, pet.y, 3.25, pet.name + (pet.satiety < 50 ? " · 饿了" : ""));
  const mq = project(me.x, me.y, 2.48);
  pill(ctx, mq.x, mq.y, [{ text: me.name, color: "#17323e" }],
       { size: 12, weight: 800, bg: "rgba(255,248,234,.96)", border: "#3db6e8" });
  const b = bubbles.get("me");
  if (b && time < b.until) drawBubble(ctx, mq.x, mq.y - 46, b.text);
  const vg = ctx.createRadialGradient(view.w / 2, view.h * .42, Math.min(view.w, view.h) * .45,
    view.w / 2, view.h / 2, Math.max(view.w, view.h) * .85);
  vg.addColorStop(0, "rgba(255,214,140,0)"); vg.addColorStop(1, "rgba(200,130,70,.16)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, view.w, view.h);
}

/* ---------------- 渲染主循环 ---------------- */
const bubbles = new Map();       // playerId -> { text, until }
let destMarker = null, badMarker = null;
function normTier(v) {
  if (v === "y" || v === "SVIP") return "y";
  if (v === "q" || v === "VIP+") return "q";
  if (v === "m" || v === "VIP") return "m";
  return "";
}
function siteBadgeHtml(v) {
  const tr = normTier(v);
  if (!tr) return "";
  if (typeof window.tlMemberBadgeFor === "function") {
    try { return window.tlMemberBadgeFor(tr) || ""; } catch (_) {}
  }
  return "";
}
function drawSiteBadge(c, cx, cy, tier, h) {
  const tr = normTier(tier) || "m";
  const label = tr === "y" ? "SVIP" : tr === "q" ? "VIP+" : "VIP";
  const bh = h || 16;
  const bw = bh * (tr === "m" ? 1.52 : 1.75);
  const x0 = cx - bw / 2, y0 = cy - bh / 2;
  c.save();
  let stroke = "#B8780A", txt = "#5E3700";
  const sx = bw / 26, sy = bh / 18;
  c.translate(x0, y0);
  const g = c.createLinearGradient(0, 0, tr === "m" ? 0 : bw, bh);
  if (tr === "y") {
    g.addColorStop(0, "#F3E8FF"); g.addColorStop(.35, "#C4A1FF"); g.addColorStop(.7, "#8B5CF6"); g.addColorStop(1, "#5B21B6");
    stroke = "#5B21B6"; txt = "#FFFFFF";
  } else if (tr === "q") {
    g.addColorStop(0, "#FFE6DD"); g.addColorStop(.5, "#F3B5A3"); g.addColorStop(1, "#C97A62");
    stroke = "#B0644E"; txt = "#5A281A";
  } else {
    g.addColorStop(0, "#FFF1A8"); g.addColorStop(.5, "#FFD34D"); g.addColorStop(1, "#E39A0C");
    stroke = "#B8780A"; txt = "#5E3700";
  }
  c.beginPath();
  c.moveTo(2 * sx, 1.5 * sy);
  c.lineTo(24 * sx, 1.5 * sy);
  c.lineTo(22.8 * sx, 10.7 * sy);
  c.bezierCurveTo(22.4 * sx, 13.5 * sy, 19.5 * sx, 15 * sy, 13 * sx, 17.3 * sy);
  c.bezierCurveTo(6.5 * sx, 15 * sy, 3.6 * sx, 13.5 * sy, 3.2 * sx, 10.7 * sy);
  c.closePath();
  c.fillStyle = g; c.fill();
  c.strokeStyle = stroke; c.lineWidth = 1.1; c.stroke();
  c.beginPath(); c.moveTo(4 * sx, 3 * sy); c.lineTo(22 * sx, 3 * sy);
  c.strokeStyle = "rgba(255,255,255,.78)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = txt;
  c.font = "900 " + Math.max(8, Math.round(bh * .52)) + "px 'PingFang SC',system-ui,sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(label, bw / 2, bh * .5);
  c.restore();
  return bw;
}
function segWidth(c, s, size) {
  if (s.onlineDot) return 12;
  if (s.badgeTier) {
    const bh = (size || 12) + 4;
    return bh * (normTier(s.badgeTier) === "m" ? 1.52 : 1.75) + 4;
  }
  return c.measureText(s.text || "").width;
}
function pill(c, x, y, segments, opts) {
  opts = opts || {};
  const size = opts.size || 12;
  c.font = (opts.weight || 700) + " " + size + "px 'PingFang SC','Microsoft YaHei',sans-serif";
  const widths = segments.map(s => segWidth(c, s, size));
  const padX = opts.noBg ? 4 : 9;
  const w = widths.reduce((a, b) => a + b, 0) + padX * 2, h = size + (opts.noBg ? 6 : 11);
  if (!opts.noBg) {
    c.fillStyle = "rgba(94,64,35,.16)";
    c.beginPath(); c.roundRect(x - w / 2, y - h / 2 + 2.5, w, h, h / 2); c.fill();
    c.fillStyle = opts.bg || "rgba(255,248,230,.96)";
    c.strokeStyle = opts.border || "rgba(205,170,120,.85)"; c.lineWidth = 1.7;
    c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.6; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - w / 2 + 10, y - h / 2 + 3); c.lineTo(x + w / 2 - 10, y - h / 2 + 3); c.stroke();
  }
  c.textAlign = "left"; c.textBaseline = "middle";
  let cx = x - w / 2 + padX;
  segments.forEach((s, i) => {
    if (s.onlineDot) {
      c.save();
      c.beginPath(); c.arc(cx + 4.5, y + .5, 4.2, 0, Math.PI * 2);
      c.fillStyle = "#fff"; c.fill();
      c.beginPath(); c.arc(cx + 4.5, y + .5, 3.1, 0, Math.PI * 2);
      c.fillStyle = "#2ecc71"; c.fill();
      c.restore();
    } else if (s.badgeTier) {
      drawSiteBadge(c, cx + widths[i] / 2, y, s.badgeTier, size + 4);
      c.font = (opts.weight || 700) + " " + size + "px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.textAlign = "left"; c.textBaseline = "middle";
    } else if (opts.noBg) {
      c.save();
      c.lineJoin = "round";
      c.lineWidth = 3.8;
      c.strokeStyle = "rgba(255,255,255,.95)";
      c.strokeText(s.text, cx, y + .5);
      c.fillStyle = s.color || "#17323e";
      c.fillText(s.text, cx, y + .5);
      c.restore();
    } else {
      c.fillStyle = s.color || "#22485c";
      c.fillText(s.text, cx, y + .5);
    }
    cx += widths[i];
  });
  return w;
}
function pillWidth(c, segments, size, weight) {
  c.font = (weight || 700) + " " + (size || 12) + "px 'PingFang SC','Microsoft YaHei',sans-serif";
  return segments.reduce((a, seg) => a + segWidth(c, seg, size || 12), 0) + 18;
}
function drawBubble(c, x, y, text) {
  const size = 13, maxChars = 15, lines = [];
  for (let i = 0; i < text.length && lines.length < 3; i += maxChars)
    lines.push(text.slice(i, i + maxChars));
  c.font = "700 " + size + "px 'PingFang SC','Microsoft YaHei',sans-serif";
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 22;
  const h = lines.length * 19 + 13;
  const bx = clamp(x, w / 2 + 6, view.w - w / 2 - 6), by = y - h / 2;
  c.fillStyle = "rgba(20,50,66,.15)";
  c.beginPath(); c.roundRect(bx - w / 2, by - h / 2 + 3, w, h, 14); c.fill();
  c.fillStyle = "rgba(255,255,255,.98)"; c.strokeStyle = "rgba(220,190,145,.9)"; c.lineWidth = 1.4;
  c.beginPath(); c.roundRect(bx - w / 2, by - h / 2, w, h, 14); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,.98)"; c.beginPath();
  c.moveTo(x - 6, by + h / 2 - 2); c.lineTo(x + 6, by + h / 2 - 2); c.lineTo(x, by + h / 2 + 8);
  c.closePath(); c.fill();
  c.fillStyle = "#17323e"; c.textAlign = "center"; c.textBaseline = "middle";
  lines.forEach((l, i) => c.fillText(l, bx, by - (lines.length - 1) * 9.5 + i * 19 + .5));
}
/* ---------------- 庭院风格融合：整套装饰落进院子 ----------------
   地面材质/步道/围栏在 drawThemeGround + woodFenceRun，植物与装饰小物
   在这里按风格排布（普通只落可用半区，会员整院）；与房子同黏土材质。 */
function themeDecorLayout() {
  if (!state.home.theme || state.home.theme === "chinese") return [];
  const D = (kind, x, y, s, w, d) => ({ kind, x, y, s: s || 1, w, d });
  const layouts = {
    chinese: {
      west: [],
      east: []
    },
    seaside: {
      west: [D("tree-palm",5,5,1),D("tree-palm",17.8,5,1),D("tree-palm",5,34.5,1),D("tree-palm",17.8,34.5,1),
        D("umbrella",14.8,27.6),D("picnic",11.4,30.6),D("pond",16.4,31.8,1,3.6,2.5),
        D("shell",6,31),D("shell",9,33.2),D("shell",17,24),D("starfish",7,28.6),
        D("lifebuoy",4.3,17.2),D("lifebuoy",4.3,22.8),D("bush",5,12),D("bush",17.8,12)],
      east: [D("tree-palm",24,5,1),D("tree-palm",34.5,5,1),D("tree-palm",34.5,34.5,1),D("tree-palm",24,34.5,1),
        D("umbrella",27.5,23.5),D("picnic",24.5,30),D("pond",30.5,29,1,5.2,3.5),
        D("shell",22,31),D("starfish",33,20),D("shell",29,15)]
    },
    sakura: {
      west: [D("tree-cherry",5,5,1),D("tree-cherry",17.8,5,1),D("tree-cherry",5,34.5,1),D("tree-cherry",17.8,34.5,1),
        D("arch",15.8,24.5),D("picnic",11.8,30.2),D("pond",16.2,31.4,1,3.8,2.6),
        D("pink-lantern",4.3,17.2),D("pink-lantern",4.3,22.8),D("bush",5,12),D("bush",17.8,12),
        D("redbush",7.3,5.3),D("redbush",15.5,33.7)],
      east: [D("tree-cherry",24,5,1),D("tree-cherry",34.5,5,1),D("tree-cherry",34.5,34.5,1),D("tree-cherry",24,34.5,1),
        D("arch",28,18),D("picnic",26.5,29.5),D("pond",31.5,31,1,4.6,3.1),
        D("pink-lantern",21.2,17.2),D("pink-lantern",21.2,22.8)]
    },
    forest: {
      west: [D("tree-pine",5,5,1.05),D("tree-pine",10,4.6,.9),D("tree-pine",17.8,5,1.05),
        D("tree-pine",5,12,.9),D("tree-pine",5,28,.95),D("tree-pine",5,34.5,1.05),D("tree-pine",17.8,34.5,1.05),
        D("tree-pine",17.8,17,.85),D("mushroom",7,15.5),D("mushroom",16,22),D("mushroom",8,31.5),
        D("log",14.8,26.8),D("rock",6,26.2),D("pond",16,30.8,1,4,2.8),D("bush",12,33.8)],
      east: [D("tree-pine",24,5,1.05),D("tree-pine",29,4.6,.9),D("tree-pine",34.5,5,1.05),
        D("tree-pine",34.5,17,.95),D("tree-pine",34.5,34.5,1.05),D("tree-pine",24,34.5,1.05),
        D("mushroom",26,22),D("mushroom",32,27),D("log",27,26.5),D("rock",22.5,31),
        D("pond",30.5,30.5,1,4.8,3.3)]
    }
  };
  const set = layouts[state.home.theme] || layouts.chinese;
  const rawList = isMemberYard() ? set.west.concat(set.east) : set.west.filter(d => d.x < 19.4);
  const placed = yardItems();
  const dSizes = { "tree-pine":[2.4,2.4], "tree-palm":[2.4,2.4], "tree-cherry":[2.4,2.4],
    redbush:[1.8,1.5], bush:[1.6,1.4], "stone-lantern":[1.2,1.2], "red-lantern":[1.1,1.1],
    "pink-lantern":[1.1,1.1], lifebuoy:[1.1,1.1], umbrella:[2.4,2.4], arch:[3.0,1.6],
    picnic:[2.4,2.2], mushroom:[1.0,1.0], log:[2.4,1.3], rock:[1.5,1.3], shell:[1,1], starfish:[1,1] };
  return rawList.filter(d => {
    const [dw, dh] = d.kind === "pond" ? [(d.w || 4) + 1.4, (d.d || 3) + 1.4] : (dSizes[d.kind] || [1.6, 1.6]);
    const dr = { x: d.x - dw / 2, y: d.y - dh / 2, w: dw, h: dh };
    return !placed.some(it => rectsOverlap(dr, { x: it.x, y: it.y, w: it.w, h: it.d }, it.kind === "farmplot" ? 1.0 : 0.6));
  });
}
function themeDecorBlockers() {
  const sizes = { "tree-pine":[1.8,1.8], "tree-palm":[1.8,1.8], "tree-cherry":[1.8,1.8],
    redbush:[1.5,1.2], bush:[1.4,1.1], "stone-lantern":[.9,.9], "red-lantern":[.8,.8],
    "pink-lantern":[.8,.8], lifebuoy:[.8,.8], umbrella:[2,2], arch:[2.6,1],
    mushroom:[.8,.8], log:[2.1,1], rock:[1.2,1] };
  return themeDecorLayout().filter(d => d.kind !== "picnic" && d.kind !== "shell" && d.kind !== "starfish")
    .map(d => {
      const [w, h] = d.kind === "pond" ? [d.w || 4, d.d || 3] : (sizes[d.kind] || [1, 1]);
      return { x: d.x - w / 2, y: d.y - h / 2, w, h };
    });
}
function drawPond(c, d, time) {
  const w = d.w || 4, h = d.d || 3, q = P(d.x, d.y);
  const rx = (w + h) * 16, ry = rx / 2;
  ellipse(c, q.x, q.y + 5, rx + 9, ry + 5, "rgba(90,80,55,.22)");
  ellipse(c, q.x, q.y, rx + 7, ry + 4, "#d8c9a6", "rgba(150,125,85,.65)", 2.4);
  const wg = c.createRadialGradient(q.x - rx * .3, q.y - ry * .4, 4, q.x, q.y, rx);
  wg.addColorStop(0, "#9fe3f2"); wg.addColorStop(.6, "#4fc3e8"); wg.addColorStop(1, "#2f9bc4");
  ellipse(c, q.x, q.y, rx, ry, wg);
  const pondPath = new Path2D(); pondPath.ellipse(q.x, q.y, rx, ry, 0, 0, 7);
  fillPatternPath(c, pondPath, "tex-sea", 2.6, .34, [d.x - w / 2, d.y - h / 2, w, h]);
  for (let i = 0; i < 9; i++) {        // 池边石
    const a = i / 9 * Math.PI * 2;
    ellipse(c, q.x + Math.cos(a) * (rx + 4), q.y + Math.sin(a) * (ry + 2),
            9 + hash(i, d.x, 821) * 6, 5.5, i % 2 ? "#c9bda2" : "#b8a888");
  }
  if (!REDUCED) for (let i = 0; i < 3; i++) {
    c.strokeStyle = "rgba(255,255,255," + (.28 + .16 * Math.sin(time * 1.8 + i * 2)) + ")";
    c.lineWidth = 2.2; c.lineCap = "round";
    c.beginPath(); c.ellipse(q.x + (i - 1) * rx * .42, q.y + (i % 2 ? 7 : -6),
      rx * .22, ry * .22, 0, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
  }
  const theme = state.home.theme;
  if (theme === "chinese" || theme === "forest") {   // 荷叶
    [[-.42,-.15],[.3,.22],[.05,-.42]].forEach(([fx, fy], i) => {
      ellipse(c, q.x + fx * rx, q.y + fy * ry, 17 - i * 3, 8.5 - i * 1.4, "#4e9e52");
      ellipse(c, q.x + fx * rx - 4, q.y + fy * ry - 2, 7, 3.4, "rgba(255,255,255,.35)");
    });
    c.fillStyle = "#ff8fab"; c.beginPath(); c.arc(q.x - rx * .4, q.y - ry * .28, 6, 0, 7); c.fill();
  } else if (theme === "sakura") {
    for (let i = 0; i < 10; i++)
      ellipse(c, q.x + (hash(i, d.y, 822) - .5) * rx * 1.5,
              q.y + (hash(d.x, i, 823) - .5) * ry * 1.4, 5.5, 3, "rgba(255,183,213,.9)");
  }
  if (theme === "seaside") {
    drawSprite(c, "prop-boat", d.x + w * .14, d.y + .1, 48, { shadowAlpha: .16 });
  } else if (d.x < 22) {
    drawSprite(c, "prop-duck", d.x + w * .14, d.y + .05, 26, { shadowAlpha: .14 });
  }
}
function drawThemeDecor(c, d, time) {
  const q = P(d.x, d.y);
  if (d.kind.startsWith("tree-")) { drawTree(c, { x: d.x, y: d.y, type: d.kind.slice(5), s: d.s }, time); return; }
  if (d.kind === "pond") { drawPond(c, d, time); return; }
  if (d.kind === "bush") { bush(c, d.x, d.y, 13); return; }
  if (d.kind === "redbush") {
    bush(c, d.x, d.y, 14);
    c.fillStyle = "#e63950";
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.arc(q.x + (hash(i, d.x, 831) - .5) * 42, q.y - 12 - hash(d.y, i, 832) * 24, 4.4, 0, 7); c.fill();
    }
    return;
  }
  if (d.kind === "stone-lantern") {
    shadow(c, d.x, d.y, 17, 8, .22);
    isoBox(c, d.x - .32, d.y - .32, .64, .64, 20, "#d8d2c4", "#b8b0a0", "#9a9284");
    line(c, { x: q.x, y: q.y - 18 }, { x: q.x, y: q.y - 42 }, "#a8a094", 9);
    const g = c.createRadialGradient(q.x, q.y - 54, 3, q.x, q.y - 54, 34);
    g.addColorStop(0, "rgba(255,226,150,.55)"); g.addColorStop(1, "rgba(255,226,150,0)");
    c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y - 54, 34, 0, 7); c.fill();
    c.fillStyle = "#ffe9a3"; c.strokeStyle = "#8a8474"; c.lineWidth = 2.4;
    c.beginPath(); c.roundRect(q.x - 13, q.y - 66, 26, 24, 6); c.fill(); c.stroke();
    poly(c, [{ x: q.x - 21, y: q.y - 66 }, { x: q.x + 21, y: q.y - 66 },
             { x: q.x + 8, y: q.y - 82 }, { x: q.x - 8, y: q.y - 82 }], "#6d7f72");
    c.fillStyle = "#c94f3d"; c.beginPath(); c.arc(q.x, q.y - 86, 4.6, 0, 7); c.fill();
    return;
  }
  if (d.kind === "red-lantern" || d.kind === "pink-lantern") {
    const col = d.kind === "red-lantern" ? "#e63950" : "#ff8fab";
    shadow(c, d.x, d.y, 13, 6, .2);
    line(c, q, { x: q.x, y: q.y - 72 }, "#6d4a2f", 5.5);
    line(c, { x: q.x, y: q.y - 72 }, { x: q.x + 17, y: q.y - 72 }, "#6d4a2f", 4.5);
    const sway = REDUCED ? 0 : Math.sin(time * 1.7 + d.x + d.y) * 2.4;
    const lx = q.x + 17 + sway, ly = q.y - 50;
    line(c, { x: q.x + 17, y: q.y - 72 }, { x: lx, y: ly - 14 }, "#8a6a45", 2);
    const g = c.createRadialGradient(lx, ly, 3, lx, ly, 34);
    g.addColorStop(0, "rgba(255,190,120,.5)"); g.addColorStop(1, "rgba(255,190,120,0)");
    c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 34, 0, 7); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(lx, ly, 15, 17, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,220,150,.75)"; c.lineWidth = 1.6;
    [-8, 0, 8].forEach(off => { c.beginPath();
      c.ellipse(lx + off * .45, ly, Math.max(3, 13 - Math.abs(off)), 16, 0, 0, 7); c.stroke(); });
    c.fillStyle = "#ffd166"; c.fillRect(lx - 7, ly - 19, 14, 5); c.fillRect(lx - 7, ly + 14, 14, 5);
    line(c, { x: lx, y: ly + 19 }, { x: lx + sway * .5, y: ly + 31 }, "#ffd166", 3);
    return;
  }
  if (d.kind === "umbrella") {
    if (drawKitItem(c, "yard-umbrella", d.x, d.y, 2, 2, 150, { anchor: .18 })) return;
    shadow(c, d.x, d.y, 34, 15, .2);
    line(c, q, { x: q.x + 8, y: q.y - 74 }, "#fff3dc", 5);
    c.fillStyle = "#ff8fab"; c.beginPath();
    c.moveTo(q.x - 52, q.y - 62); c.quadraticCurveTo(q.x + 8, q.y - 112, q.x + 68, q.y - 62);
    c.quadraticCurveTo(q.x + 38, q.y - 50, q.x + 8, q.y - 62);
    c.quadraticCurveTo(q.x - 22, q.y - 50, q.x - 52, q.y - 62); c.fill();
    return;
  }
  if (d.kind === "picnic") {
    if (drawKitItem(c, "yard-picnic", d.x, d.y, 2.6, 2, 150, { anchor: .12 })) return;
    groundPatch(c, d.x - 1.1, d.y - .8, 2.2, 1.6, .16, "#fff3f8", "rgba(240,170,195,.9)", 2.4);
    return;
  }
  if (d.kind === "arch") {
    if (drawKitItem(c, "yard-arch", d.x, d.y, 2.6, 1, 132, { anchor: .2 })) return;
    shadow(c, d.x, d.y, 40, 16, .2);
    c.strokeStyle = "#b97f4a"; c.lineWidth = 8; c.lineCap = "round";
    c.beginPath(); c.arc(q.x, q.y - 34, 42, Math.PI, 0); c.stroke();
    c.fillStyle = "#ffb7d5";
    for (let i = 0; i < 8; i++) { const a = Math.PI + i / 7 * Math.PI;
      c.beginPath(); c.arc(q.x + Math.cos(a) * 42, q.y - 34 + Math.sin(a) * 42, 7, 0, 7); c.fill(); }
    return;
  }
  if (d.kind === "mushroom") {
    shadow(c, d.x, d.y, 20, 9, .2);
    [[0,0,17],[-19,4,12],[19,5,13]].forEach(([dx, dy, r], i) => {
      c.fillStyle = "#fff3dc"; c.beginPath();
      c.moveTo(q.x + dx - r * .42, q.y + dy); c.lineTo(q.x + dx - r * .3, q.y + dy - r);
      c.lineTo(q.x + dx + r * .3, q.y + dy - r); c.lineTo(q.x + dx + r * .42, q.y + dy);
      c.closePath(); c.fill();
      c.fillStyle = i ? "#e8762d" : "#e63950"; c.beginPath();
      c.ellipse(q.x + dx, q.y + dy - r, r, r * .62, 0, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = "#fff";
      [[-.4,-.25],[.25,-.45],[.55,-.1]].forEach(([fx, fy]) => {
        c.beginPath(); c.arc(q.x + dx + fx * r, q.y + dy - r + fy * r, 2.6, 0, 7); c.fill(); });
    });
    return;
  }
  if (d.kind === "log") {
    shadow(c, d.x, d.y + .2, 44, 17, .2);
    const a = P(d.x - .95, d.y), b = P(d.x + .95, d.y);
    line(c, { x: a.x, y: a.y - 13 }, { x: b.x, y: b.y - 13 }, "#8a5a3b", 25);
    line(c, { x: a.x, y: a.y - 20 }, { x: b.x, y: b.y - 20 }, "#a8743f", 9);
    ellipse(c, a.x, a.y - 13, 12, 13, "#e8c491", "#8a5a3b", 2.4);
    ellipse(c, a.x, a.y - 13, 6.5, 7, null, "rgba(138,90,59,.65)", 2);
    bush(c, d.x + .55, d.y - .35, 9);
    return;
  }
  if (d.kind === "rock") {
    shadow(c, d.x, d.y, 25, 11, .2);
    ellipse(c, q.x, q.y - 8, 25, 15, "#a8b5b0");
    ellipse(c, q.x - 8, q.y - 17, 16, 10, "#bcc8c2");
    ellipse(c, q.x + 12, q.y - 5, 13, 8, "#93a39d");
    c.fillStyle = "rgba(95,170,95,.8)"; c.beginPath();
    c.ellipse(q.x - 9, q.y - 24, 8, 4, -.35, 0, 7); c.fill();
    return;
  }
  if (d.kind === "shell") {
    c.fillStyle = "#ffd9e8"; c.strokeStyle = "#e89ec0"; c.lineWidth = 1.8;
    c.beginPath(); c.arc(q.x, q.y, 11, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    for (let k = -2; k <= 2; k++)
      line(c, q, { x: q.x + k * 4.6, y: q.y - 9.5 }, "rgba(232,158,192,.75)", 1.6);
    return;
  }
  if (d.kind === "starfish") {
    c.fillStyle = "#ffb03a"; c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 6 : 13;
      const px = q.x + Math.cos(a) * r, py = q.y + Math.sin(a) * r * .62;
      k ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
    c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(q.x, q.y, 2.6, 0, 7); c.fill();
    return;
  }
  if (d.kind === "lifebuoy") {
    shadow(c, d.x, d.y, 13, 6, .18);
    line(c, q, { x: q.x, y: q.y - 48 }, "#7fc8bc", 5);
    c.fillStyle = "#ffffff"; c.strokeStyle = "rgba(180,150,120,.7)"; c.lineWidth = 1.8;
    c.beginPath(); c.arc(q.x, q.y - 60, 14, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#ff7b6b";
    [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2 + .4;
      c.beginPath(); c.arc(q.x + Math.cos(a) * 11.5, q.y - 60 + Math.sin(a) * 11.5, 5.2, 0, 7); c.fill(); });
    c.fillStyle = "#cfeef8"; c.beginPath(); c.arc(q.x, q.y - 60, 6.4, 0, 7); c.fill();
  }
}
function drawThemeGround(c, time) {
  return;   // T244c: 别人的院子也保持整片干净草地
  const spec = yardSpec(), U = spec.usable, theme = HOME_THEMES[state.home.theme] || HOME_THEMES.chinese;
  const usablePath = rectPath(U.x, U.y, U.w, U.h);
  c.save(); c.clip(usablePath);
  c.fillStyle = theme.tint; c.fill(usablePath);
  const strip = (x, y, w, h, col, tex, alpha) => {
    const rp = groundPatch(c, x, y, w, h, .18, col, "rgba(255,248,225,.42)", 1.8);
    if (tex) fillPatternPath(c, rp, tex, 2.4, alpha || .42, [x, y, w, h]);
  };
  if (state.home.theme === "chinese") {          // 青石板边框 + 池边石坪
    strip(U.x + .55, U.y + .55, U.w - 1.1, 1.05, "rgba(157,184,164,.72)", "tex-plaza", .5);
    strip(U.x + .55, U.y + U.h - 1.6, U.w - 1.1, 1.05, "rgba(157,184,164,.72)", "tex-plaza", .5);
    strip(U.x + .55, U.y + .55, 1.05, U.h - 1.1, "rgba(157,184,164,.55)", "tex-plaza", .42);
    strip(U.x + U.w - 1.6, U.y + .55, 1.05, U.h - 1.1, "rgba(157,184,164,.55)", "tex-plaza", .42);
  } else if (state.home.theme === "seaside") {   // 沙滩南缘 + 木栈道东缘
    strip(U.x + .4, U.y + U.h - 4.1, U.w - .8, 3.7, "rgba(242,223,174,.88)", "tex-sand", .62);
    strip(U.x + U.w - 1.75, U.y + .5, 1.25, U.h - 1, "rgba(192,141,88,.82)", "tex-boardwalk", .55);
  } else if (state.home.theme === "sakura") {    // 落樱毯 + 粉色小路边
    strip(U.x + .55, U.y + .55, U.w - 1.1, 1.0, "rgba(255,217,232,.72)", "tex-lawn", .4);
    strip(U.x + .55, U.y + U.h - 1.55, U.w - 1.1, 1.0, "rgba(255,217,232,.72)", "tex-lawn", .4);
    themeDecorLayout().filter(d => d.kind === "tree-cherry").forEach(d => {
      const q = P(d.x, d.y);
      ellipse(c, q.x, q.y + 4, 58, 27, "rgba(255,183,213,.34)");
      for (let i = 0; i < 14; i++)
        ellipse(c, q.x + (hash(i, d.x, 841) - .5) * 96, q.y + (hash(d.y, i, 842) - .5) * 42,
                5.5, 3, "rgba(255,158,196,.72)");
    });
  } else {                                       // 森林落叶层 + 木头小路东缘
    strip(U.x + U.w - 1.75, U.y + .5, 1.25, U.h - 1, "rgba(168,116,63,.78)", "tex-boardwalk", .5);
    for (let i = 0; i < 42; i++) {
      const gx = U.x + .8 + hash(i, 7, 851) * (U.w - 1.6);
      const gy = U.y + .8 + hash(7, i, 852) * (U.h - 1.6);
      const q = P(gx, gy);
      ellipse(c, q.x, q.y, 17 + hash(i, 9, 853) * 20, 8 + hash(9, i, 854) * 8,
              i % 3 ? "rgba(45,110,62,.20)" : "rgba(150,105,55,.20)");
    }
  }
  c.restore();
}
/* 自铺石头路：青石板 / 汀步 / 木栈道，逐格与草地衔接 */
function drawPavedPaths(c) {
  Object.entries(pathTiles()).map(([key, mat]) => {
    const [x, y] = key.split(",").map(Number);
    return { x, y, mat };
  }).filter(t => Number.isFinite(t.x) && Number.isFinite(t.y))
    .sort((a, b) => (a.x + a.y) - (b.x + b.y)).forEach(({ x, y, mat }) => {
      if (mat === "slab") {
        const rp = groundPatch(c, x + .07, y + .07, .86, .86, .14,
          "#aebfb6", "rgba(105,130,118,.72)", 2.2);
        fillPatternPath(c, rp, "tex-plaza", 1.7, .52, [x, y, 1, 1]);
        line(c, P(x + .5, y + .12), P(x + .5, y + .88), "rgba(105,130,118,.42)", 1.7);
        line(c, P(x + .12, y + .5), P(x + .88, y + .5), "rgba(105,130,118,.36)", 1.7);
        const q = P(x + .32, y + .3);
        ellipse(c, q.x, q.y, 7, 3.4, "rgba(255,255,255,.42)");
      } else if (mat === "boardwalk") {
        const rp = groundPatch(c, x + .05, y + .05, .9, .9, .13,
          "#c08d58", "rgba(130,90,50,.68)", 2.2);
        fillPatternPath(c, rp, "tex-boardwalk", 1.8, .56, [x, y, 1, 1]);
        for (let k = 1; k < 4; k++)
          line(c, P(x + .1, y + k / 4), P(x + .9, y + k / 4), "rgba(110,72,38,.5)", 2.1);
        line(c, P(x + .14, y + .1), P(x + .14, y + .9), "rgba(255,240,210,.5)", 2);
      } else {                                   // stepping 汀步
        [[.3,.34,15],[.68,.58,17],[.38,.78,13]].forEach(([fx, fy, r], i) => {
          const q = P(x + fx, y + fy);
          ellipse(c, q.x, q.y + 2.4, r, r * .52, "rgba(90,80,55,.26)");
          const sg = c.createRadialGradient(q.x - 4, q.y - 3, 1, q.x, q.y, r);
          sg.addColorStop(0, "#fff3d2"); sg.addColorStop(.65, "#e7d8b4"); sg.addColorStop(1, "#cdb488");
          ellipse(c, q.x, q.y, r, r * .52, sg, "rgba(160,130,85,.62)", 1.8);
          ellipse(c, q.x - r * .28, q.y - r * .16, r * .42, r * .2, "rgba(255,255,255,.5)");
        });
      }
    });
}
/* 普通锁定半区：雾面 + 金色虚线边界 + 锁牌（点击弹会员权益） */
function drawLockedYard(c, time) {
  const r = lockedYardRect();
  if (!r) return;
  const fogPath = rectPath(r.x, r.y, r.w, r.h);
  c.fillStyle = "rgba(185,212,224,.44)"; c.fill(fogPath);
  c.save(); c.clip(fogPath);
  for (let i = 0; i < 26; i++) {
    const q = P(r.x + .8 + hash(i, 4, 861) * (r.w - 1.6),
                r.y + .9 + hash(4, i, 862) * (r.h - 1.8));
    c.fillStyle = "rgba(255,255,255,.32)";
    c.beginPath(); c.ellipse(q.x, q.y, 58 + hash(i, 6, 863) * 52, 19, -.46, 0, 7); c.fill();
  }
  c.restore();
  c.setLineDash([11, 8]); c.strokeStyle = "rgba(183,127,0,.92)"; c.lineWidth = 3.6;
  c.stroke(fogPath); c.setLineDash([]);
  const pal = (HOME_THEMES[state.home.theme] || HOME_THEMES.chinese).fence;
  let prev = null;
  for (let gy = r.y + 1; gy <= r.y + r.h - .5; gy += 4.25) {
    woodPost(c, r.x, gy, 46, pal);
    const q = P(r.x, gy), top = { x: q.x, y: q.y - 42 };
    if (prev) {
      c.strokeStyle = "rgba(183,127,0,.78)"; c.lineWidth = 3.2; c.lineCap = "round";
      c.beginPath(); c.moveTo(prev.x, prev.y);
      c.quadraticCurveTo((prev.x + top.x) / 2, (prev.y + top.y) / 2 + 13, top.x, top.y); c.stroke();
    }
    c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(q.x, q.y - 51, 5.6, 0, 7); c.fill();
    prev = top;
  }
  drawSprite(c, "prop-lock", r.x + r.w / 2, r.y + r.h / 2 + .9, 104, { shadowAlpha: .24 });
  drawSprite(c, "prop-lock", r.x + 2.2, r.y + 5.2, 56, { shadowAlpha: .2 });
  drawSprite(c, "prop-lock", r.x + r.w - 2.2, r.y + r.h - 4.2, 56, { shadowAlpha: .2 });
}
/* 初始青草地：剪草条纹 + 草纹 + 野花点缀，干净但好看；
   院门到房门的汀步随房子位置走（L 形网格对齐） */
let yardGroundCache = { key: "", cv: null };
function drawYardGrass(c, time) {
  const door = houseDoor();
  const pt = (state.home.pathTiles && state.home.pathTiles[state.home.membership]) || {};
  const ptKeys = Object.keys(pt);
  let ptSig = ptKeys.length + ":";
  for (let i = 0; i < ptKeys.length; i++) ptSig += ptKeys[i] + "=" + pt[ptKeys[i]] + ";";
  const key = state.home.theme + "|" + state.home.membership + "|" + texReadyCount + "|" +
    (door ? door[0].toFixed(2) + "," + door[1].toFixed(2) : "none") + "|" + ptSig;
  if (yardGroundCache.key !== key || !yardGroundCache.cv) {
    const cv = yardGroundCache.cv || document.createElement("canvas");
    cv.width = 2600; cv.height = 1300;
    const g = cv.getContext("2d");
    g.clearRect(0, 0, cv.width, cv.height);
    g.save();
    g.translate(1300, 650);
    const saved = [view.camGX, view.camGY, view.panGX, view.panGY];
    view.camGX = 17; view.camGY = 17; view.panGX = 0; view.panGY = 0;
    drawYardGrassStatic(g, 0);
    [view.camGX, view.camGY, view.panGX, view.panGY] = saved;
    g.restore();
    yardGroundCache = { key, cv };
  }
  const dx = camX() - 17, dy = camY() - 17;
  const ox = -1300 - (dx - dy) * TW / 2, oy = -650 - (dx + dy) * TH / 2;
  const halfW = view.w / (2 * view.zoom) + 4, halfH = view.h / (2 * view.zoom) + 4;
  const sx = Math.max(0, Math.floor(-halfW - ox)), sy = Math.max(0, Math.floor(-halfH - oy));
  const ex = Math.min(yardGroundCache.cv.width, Math.ceil(halfW - ox)), ey = Math.min(yardGroundCache.cv.height, Math.ceil(halfH - oy));
  if (ex > sx && ey > sy) c.drawImage(yardGroundCache.cv, sx, sy, ex - sx, ey - sy, ox + sx, oy + sy, ex - sx, ey - sy);
  drawFootprints(c);
}
function drawYardGrassStatic(c, time) {
  const Y = HOME_YARD, spec = yardSpec();
  const yardPath = groundPatch(c, Y.x + .05, Y.y + .05, Y.w - .1, Y.h - .1, .25,
              "rgba(255,255,240,.06)", "rgba(255,255,240,.5)", 2.4);
  fillPatternPath(c, yardPath, "tex-lawn", 3.8, .36, [Y.x, Y.y, Y.w, Y.h]);
  c.save(); c.clip(yardPath);
  for (let x = Y.x; x < Y.x + Y.w; x += 2) {          // 剪草条纹（沿 gx）
    const a = P(x, Y.y), b = P(x + 1, Y.y), d = P(x + 1, Y.y + Y.h), e = P(x, Y.y + Y.h);
    poly(c, [a, b, d, e], ((x - Y.x) / 2) % 2 ? "rgba(255,255,255,.055)" : "rgba(43,110,45,.05)");
  }
  c.restore();
  drawThemeGround(c, time);              // 风格地面整套落院（只在可用区）
  /* 草丛 + 野花（确定性散布，避开院门通道；不散进院子锁定半区） */
  for (let gy = Y.y + .6; false && gy < Y.y + Y.h - .4; gy += 1.35)   // T244c: 别人的院子也不撒草丛野花
    for (let gx = Y.x + .6; gx < spec.usable.x + spec.usable.w - .4; gx += 1.35) {
      const h1 = hash(Math.round(gx * 2), Math.round(gy * 2), 701);
      if (Math.abs(gy - spec.walkY) < .8 && gx < Y.x + 3) continue;
      if (h1 > .42) grassTuft(c, gx + (h1 - .5) * .7, gy + (hash(gy, gx, 702) - .5) * .7, gx * 13 + gy);
      if (h1 > .86) flowers(c, gx - .3, gy - .2, .6, .4, gx * 17 + gy * 7, 3);
    }
  /* 院门到房门不再预置步道，保持整片草地；用户自铺的石头路照常显示 */
  drawPavedPaths(c);                     // 自铺石头路盖在主题步道之上，一眼可见
}
function render(time) {
  townPerf.scene = state.scene === "town" ? ("town:" + state.zone) : state.scene;
  if (state.scene === "cottage") { renderCottage(time); return; }
  const zone = activeZone();
  const gKey = state.scene + "|" + state.zone + "|" + state.home.theme + "|" + view.w + "x" + view.h + "|" + (lowFx ? 1 : 0);
  if (screenGradCache.key !== gKey) {
    const bgCv = screenGradCache.bgCv || document.createElement("canvas");
    bgCv.width = Math.max(1, Math.round(view.w * .5));
    bgCv.height = Math.max(1, Math.round(view.h * .5));
    const bg = bgCv.getContext("2d");
    bg.setTransform(.5, 0, 0, .5, 0, 0);
    const sky = bg.createLinearGradient(0, 0, 0, view.h);
    if (state.scene === "home" && state.home.theme === "sakura") { sky.addColorStop(0, "#a8dcf2"); sky.addColorStop(.55, "#ffeef2"); sky.addColorStop(1, "#fff3da"); }
    else if (state.scene === "home" && state.home.theme === "forest") { sky.addColorStop(0, "#9fdcf0"); sky.addColorStop(.6, "#dcf2e4"); sky.addColorStop(1, "#fdf3da"); }
    else if (state.scene === "home" && state.home.theme === "seaside") { sky.addColorStop(0, "#8ad4ee"); sky.addColorStop(.24, "#5ec4e4"); sky.addColorStop(.58, "#41b4d8"); sky.addColorStop(1, "#339ec4"); }
    else if (state.scene === "home" && state.home.theme === "chinese") { sky.addColorStop(0, "#a9d8e8"); sky.addColorStop(.58, "#e6f0dc"); sky.addColorStop(1, "#fff3da"); }
    else if (state.zone === "hill") { sky.addColorStop(0, "#a8dcf2"); sky.addColorStop(.55, "#e2f2f7"); sky.addColorStop(1, "#ffeef2"); }
    else if (state.zone === "forest") { sky.addColorStop(0, "#9fdcf0"); sky.addColorStop(.6, "#dcf2e4"); sky.addColorStop(1, "#fdf3da"); }
    else { sky.addColorStop(0, "#8fd8f2"); sky.addColorStop(.55, "#cdeef8"); sky.addColorStop(1, "#fff3da"); }
    bg.fillStyle = sky; bg.fillRect(0, 0, view.w, view.h);
    if (state.scene === "home" && state.home.theme === "seaside" && clayReady("tex-sea")) {
      bg.save();
      const pat = bg.createPattern(clayImg["tex-sea"], "repeat");
      if (pat) { bg.globalAlpha = .18; bg.fillStyle = pat; bg.fillRect(0, view.h * .12, view.w, view.h * .88); }
      bg.restore();
    }
    if (!lowFx) {
      const sun = bg.createRadialGradient(view.w * .85, view.h * .05, 8, view.w * .85, view.h * .05, view.w * .6);
      sun.addColorStop(0, "rgba(255,244,190,.9)"); sun.addColorStop(.25, "rgba(255,240,190,.35)");
      sun.addColorStop(1, "rgba(255,240,190,0)");
      bg.fillStyle = sun; bg.fillRect(0, 0, view.w, view.h);
      bg.fillStyle = "#fff6c9"; bg.beginPath(); bg.arc(view.w * .85, view.h * .07, 30, 0, 7); bg.fill();
    }
    const islR = Math.min(view.w * .72, 620);
    bg.save(); bg.translate(view.w / 2, view.h * .66); bg.scale(1, .34);
    const isl = bg.createRadialGradient(0, 0, 40, 0, 0, islR);
    isl.addColorStop(0, "rgba(31,90,120,.20)"); isl.addColorStop(1, "rgba(31,90,120,0)");
    bg.fillStyle = isl; bg.beginPath(); bg.arc(0, 0, islR, 0, 7); bg.fill();
    bg.restore();
    screenGradCache = { key: gKey, bgCv };
  }
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.drawImage(screenGradCache.bgCv, 0, 0, view.w, view.h);
  if (!lowFx) {
    /* 蓬松云朵 */
    ctx.fillStyle = "rgba(255,255,255,.88)";
    for (let i = 0; i < 5; i++) {
      const cx = (((REDUCED ? 40 : time) * (9 + i * 3) + i * view.w * .31) % (view.w + 340)) - 170;
      const cy = view.h * (.05 + (i % 3) * .075), s = .75 + (i % 3) * .3;
      [[0, 0, 34], [-32, 7, 24], [32, 7, 26], [-12, -13, 24], [15, -11, 22]].forEach(([dx, dy, r]) => {
        ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); ctx.fill(); });
      ctx.beginPath(); ctx.ellipse(cx, cy + 12 * s, 52 * s, 15 * s, 0, 0, 7); ctx.fill();
    }
    /* 远处海鸟（轻微，不抢画面） */
    if (!REDUCED) {
      ctx.strokeStyle = "rgba(70,110,130,.55)"; ctx.lineWidth = 2; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const bx = ((time * (14 + i * 4) + i * view.w * .37) % (view.w + 160)) - 80;
        const by = view.h * (.1 + i * .055) + Math.sin(time * 1.4 + i * 2) * 5;
        const flap = Math.sin(time * 6 + i * 1.8) * 3.4;
        ctx.beginPath();
        ctx.moveTo(bx - 9, by + flap); ctx.quadraticCurveTo(bx - 3, by - 3.4, bx, by);
        ctx.quadraticCurveTo(bx + 3, by - 3.4, bx + 9, by + flap); ctx.stroke();
      }
    }
  }
  ctx.save();
  ctx.translate(view.w / 2, view.h * .5); ctx.scale(view.zoom, view.zoom);
  drawGround(ctx, zone, time);
  if (state.scene === "home") drawYardGrass(ctx, time);
  if (destMarker) {
    const p = P(destMarker.x, destMarker.y);
    const age = time - (destMarker.t0 || time);
    for (let i = 0; i < 2; i++) {
      const ph = ((age * .9 + i * .5) % 1);
      const r = 8 + ph * 22;
      ctx.strokeStyle = "rgba(255,176,58," + (.85 * (1 - ph)) + ")"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * .5, 0, 0, 7); ctx.stroke();
    }
    const bounce = Math.abs(Math.sin(time * 4.6)) * 7;
    ctx.fillStyle = "#ffb03a"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(p.x, p.y - 13 - bounce, 6.4, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x - 4.6, p.y - 8 - bounce);
    ctx.lineTo(p.x + 4.6, p.y - 8 - bounce); ctx.lineTo(p.x, p.y - 1 - bounce);
    ctx.closePath(); ctx.fill();
  }
  if (badMarker && time < badMarker.until) {
    const p = P(badMarker.x, badMarker.y);
    const left = badMarker.until - time, alpha = clamp(left / .5, 0, 1);
    ctx.strokeStyle = "rgba(230,57,70," + (.75 * alpha) + ")"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 19 - left * 5, (19 - left * 5) * .5, 0, 0, 7); ctx.stroke();
    line(ctx, { x: p.x - 8, y: p.y - 4.5 }, { x: p.x + 8, y: p.y + 4.5 }, "rgba(230,57,70," + (.9 * alpha) + ")", 3.6);
    line(ctx, { x: p.x + 8, y: p.y - 4.5 }, { x: p.x - 8, y: p.y + 4.5 }, "rgba(230,57,70," + (.9 * alpha) + ")", 3.6);
  }
  /* ---- 实体：按地面接触点 (gx+gy) 做 2.5D 排序 ----
     人物在建筑北侧（gx+gy 小）先画、被屋顶遮挡；南侧后画、在建筑前方。 */
  const ents = [];
  let culledCount = 0;
  const onScreen = (gx, gy, m) => {
    const q = project(gx, gy), pad = m || 240;
    const ok = q.x > -pad && q.x < view.w + pad && q.y > -pad && q.y < view.h + pad;
    if (!ok) culledCount++;
    return ok;
  };
  if (state.scene === "home") {
    fenceEntities(HOME_YARD, []).forEach(e => ents.push(e));   // 整圈风格围栏
    themeDecorLayout().forEach(d => {
      if (!onScreen(d.x, d.y, 240)) return;
      ents.push({ d: d.x + d.y + (d.kind === "pond" ? -1.2 : 0), draw: c => drawThemeDecor(c, d, time) });
    });
    yardItems().forEach(it => {
      if (!onScreen(it.x + it.w / 2, it.y + it.d / 2, it.kind === "house" ? 420 : 240)) return;
      ents.push({ d: it.x + it.w / 2 + it.y + it.d / 2 + (it.kind === "house" ? 1.05 : .04), draw: c => drawYardItem(c, it, time) });
    });
    const visitor = homeVisitor();
    if (visitor) ents.push({ d: visitor.x + visitor.y, draw: c => drawCharacter(c, visitor, time) });
    const door = houseDoor();
    if (false && door && visitState) ents.push({ d: door[0] + 1.9 + door[1] + .5,   // T243: 自己的院子不放门边狐狸
      draw: c => drawSprite(c, "fox", door[0] + 1.9, door[1] + .5, 38, { shadowAlpha: .25 }) });
    /* 屋檐灯串：房子 -> 凉亭/庭院灯（摆了才有，初始草地保持干净） */
    const house = houseItem();
    const target = yardItems().find(it => it.kind === "gazebo") ||
                   yardItems().find(it => it.kind === "yardlamp");
    if (house && target) ents.push({ d: 900, draw: c => {
      const a0 = P(house.x + house.w / 2 + 1.6, house.y + house.d / 2 + 1.4);
      const b0 = P(target.x + target.w / 2, target.y + target.d / 2);
      drawStringLights(c, { x: a0.x, y: a0.y - 168 },
                       { x: b0.x, y: b0.y - (target.kind === "gazebo" ? 146 : 78) },
                       30, time);
    } });
    const pet = state.home.pet;
    if (hasYardPet()) ents.push({ d: pet.x + pet.y, draw: c => drawPet(c, time) });
  } else {
    zone.plots.forEach(p => {
      if (!onScreen(p.x + p.w / 2, p.y + p.h / 2, 420)) return;
      fenceEntities(p, zone.plots).forEach(e => ents.push(e));
      const hd = p.vip && p.occupied ? p.x + vipLayout(p).hu + p.y + vipLayout(p).hv + 1.05
                                     : p.x + p.w / 2 + p.y + p.h / 2 + 1.05;
      ents.push({ d: hd, draw: c => drawHouse(c, p, time) });
    });
    zone.venues.forEach(v => {
      if (!onScreen(v.x + v.w / 2, v.y + v.h / 2, 420)) return;
      ents.push({ d: v.x + v.w / 2 + v.y + v.h / 2 + 1.05, draw: c => drawVenue(c, v, time) });
    });
  }
  zone.trees.forEach(t => { if (onScreen(t.x, t.y, 220)) ents.push({ d: t.x + t.y, draw: c => drawTree(c, t, time) }); });
  zone.lamps.forEach(l => { if (onScreen(l.x, l.y, 180)) ents.push({ d: l.x + l.y, draw: c => drawLamp(c, l) }); });
  zone.decor.forEach(d => { if (onScreen(d.x, d.y, 220)) ents.push({ d: d.x + d.y, draw: c => drawDecor(c, d) }); });
  zone.portals.forEach(po => portalEntities(po).forEach(e => ents.push(e)));
  if (state.scene === "town" && state.zone === "center") {
    if (onScreen(11, 11, 360)) ents.push({ d: 11 + 11, draw: c => drawStation(c, time) });
    if (onScreen(29, 11, 360)) ents.push({ d: 29 + 11, draw: c => drawStage(c, time) });
    if (onScreen(28.5, 26.5, 280)) ents.push({ d: 28.5 + 26.5, draw: c => drawWishingTree(c, time) });
    if (onScreen(24.5, 31.5, 260)) ents.push({ d: 24.5 + 31.5 + .6, draw: c => drawFountain(c, time, 24.5, 31.5, 152) });
    if (onScreen(16.8, 16.4, 220)) ents.push({ d: 16.8 + 16.4, draw: c => drawNoticeBoard(c, 16.8, 16.4) });
    if (onScreen(22.6, 16.6, 220)) ents.push({ d: 22.6 + 16.6, draw: c => drawSignpost(c, 22.6, 16.6) });
    if (onScreen(32.3, 31.9, 240)) ents.push({ d: 32.3 + 31.9, draw: c => drawPhotoArch(c, 32.3, 31.9) });
    if (onScreen(9.3, 31.6, 240)) ents.push({ d: 9.3 + 31.6, draw: c => drawBoat(c, time) });
    if (onScreen(10, 30, 200)) ents.push({ d: 10 + 30, draw: c => drawDucks(c, time) });
    if (onScreen(12, 30.2, 200)) ents.push({ d: 12 + 30.2, draw: c => drawFishingSpot(c, time) });
    // Kite removed (its long diagonal string cut across Town Center)
  }
  if (state.scene === "town" && state.zone === "market") {
    ents.push({ d: 40.6, draw: c => drawFountain(c, time) });
  }
  if (state.scene === "town" && state.zone === "forest") {
    ents.push({ d: 17 + 18.12 + 3, draw: c => drawRail(c, 17, 18.12, 23, 18.12, "#a8743f") });
    ents.push({ d: 17 + 21.88 + 3, draw: c => drawRail(c, 17, 21.88, 23, 21.88, "#a8743f") });
    for (let i = 0; i < 9; i++) {
      const rx = 18.35 + hash(i, 2, 61) * 2.3, ry = 2.5 + i * 4.3;
      if (ry > 16.5 && ry < 23.5) continue;
      ents.push({ d: rx + ry, draw: c => {
        const p = P(rx, ry);
        shadow(c, rx, ry, 16, 7.5, .18);
        ellipse(c, p.x, p.y - 3, 13.5, 8, "#9fb2b5");
        ellipse(c, p.x - 3.5, p.y - 7.5, 8.5, 5.4, "#bccdd0");
        ellipse(c, p.x + 6, p.y - 2, 6.5, 4.2, "#8fa5a8");
        c.fillStyle = "rgba(95,170,95,.75)"; c.beginPath();
        c.ellipse(p.x - 5, p.y - 10.5, 4.6, 2.4, -.35, 0, 7); c.fill();
        c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 2;
        c.beginPath(); c.arc(p.x, p.y + 3.5, 16, Math.PI * .18, Math.PI * .82); c.stroke();
      } });
    }
  }
  if (state.scene === "town" && state.zone === "bay") {
    [[32.72, 6.5], [32.72, 24.5], [32.72, 33.5]].forEach(([lx, ly]) => {
      ents.push({ d: lx + ly, draw: c => {
        const q = P(lx, ly);
        c.fillStyle = "#ffffff"; c.strokeStyle = "rgba(180,150,120,.7)"; c.lineWidth = 1.6;
        c.beginPath(); c.arc(q.x, q.y - 24, 11.5, 0, 7); c.fill(); c.stroke();
        c.fillStyle = "#ff7b6b";
        [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2 + .4;
          c.beginPath(); c.arc(q.x + Math.cos(a) * 9.5, q.y - 24 + Math.sin(a) * 9.5, 4.4, 0, 7); c.fill(); });
        c.fillStyle = "#cfeef8"; c.beginPath(); c.arc(q.x, q.y - 24, 5.2, 0, 7); c.fill();
      } });
    });
    [12.5, 29.5].forEach(by => {
      ents.push({ d: 32.35 + by, draw: c => {
        shadow(c, 32.35, by + .2, 30, 34, .18);
        groundPatch(c, 31.85, by - .95, .62, 1.9, .16, "#c99a63", "rgba(130,90,50,.55)", 1.8);
        const a = P(32.52, by - .95), b = P(32.52, by + .95);
        line(c, { x: a.x, y: a.y - 21 }, { x: b.x, y: b.y - 21 }, "#b98a58", 7);
        line(c, { x: a.x, y: a.y - 11.5 }, { x: b.x, y: b.y - 11.5 }, "#c99a63", 5.6);
        [-.78, .78].forEach(off => { const q = P(32.52, by + off);
          line(c, { x: q.x, y: q.y - 23 }, { x: q.x, y: q.y - 2 }, "#8a5a3b", 5.2); });
      } });
    });
    /* 栈道边小物：贝壳 / 海星 */
    [[32.55, 9.5], [32.55, 15.5], [32.55, 27.5], [32.55, 35.5]].forEach(([sx, sy], i) => {
      ents.push({ d: sx + sy, draw: c => {
        const p = P(sx, sy);
        if (i % 2 === 0) {
          c.fillStyle = "#ffb03a"; c.beginPath();
          for (let k = 0; k < 10; k++) {
            const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 5.5 : 12;
            const px2 = p.x + Math.cos(a) * r, py2 = p.y + Math.sin(a) * r * .62;
            k ? c.lineTo(px2, py2) : c.moveTo(px2, py2);
          }
          c.closePath(); c.fill();
          c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(p.x, p.y, 2.4, 0, 7); c.fill();
        } else {
          c.fillStyle = "#ffd9e8"; c.strokeStyle = "#e89ec0"; c.lineWidth = 1.8;
          c.beginPath(); c.arc(p.x, p.y, 10.5, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
          for (let k = -2; k <= 2; k++)
            line(c, p, { x: p.x + k * 4.4, y: p.y - 9 }, "rgba(232,158,192,.7)", 1.6);
        }
      } });
    });
  }
  if (state.scene === "town") state.players.filter(pl => pl.zone === state.zone && !liveNpcHidden(pl))
    .forEach(pl => ents.push({ d: pl.x + pl.y, draw: c => drawCharacter(c, pl, time) }));
  if (state.scene === "town") remotePlayers().forEach(pl => ents.push({ d: pl.x + pl.y, draw: c => drawCharacter(c, pl, time) }));   // T247 实时在线玩家
  const me = state.myPlayer;
  ents.push({ d: me.x + me.y + .01, draw: c => drawCharacter(c, me, time) });
  ents.sort((a, b) => a.d - b.d).forEach(e => e.draw(ctx));
  if (state.scene === "home") drawLockedYard(ctx, time);   // 锁定半区雾面罩住东半院
  if (!REDUCED) for (let i = 0; i < 3; i++) {          // 蝴蝶
    const seed = state.zone.length * 13 + i * 29;
    const gx = 8 + hash(seed, 1, 66) * 24 + Math.sin(time * .32 + i * 2.4) * 3.2;
    const gy = 8 + hash(1, seed, 67) * 24 + Math.cos(time * .27 + i * 1.9) * 3.2;
    const q = P(gx, gy), lift = 46 + Math.sin(time * 1.7 + i * 2.1) * 9;
    const flap = Math.abs(Math.sin(time * 11 + i * 2.6)) * .75 + .25;
    ctx.fillStyle = ["#ff9ec4", "#ffd166", "#9ecbff"][i];
    [-1, 1].forEach(sgn => { ctx.beginPath();
      ctx.ellipse(q.x + sgn * 5.4 * flap, q.y - lift, 6 * flap, 4.2, sgn * .55, 0, 7); ctx.fill(); });
    ctx.fillStyle = "#6d4a2f"; ctx.beginPath();
    ctx.ellipse(q.x, q.y - lift, 1.7, 4.6, 0, 0, 7); ctx.fill();
  }
  ctx.restore();

  /* ---- 标签层（屏幕空间）：人物 > 场所 > 门牌，自动避让不重叠 ---- */
  const inView = q => q.x > -26 && q.x < view.w + 26 && q.y > 34 && q.y < view.h - 28;
  const labelJobs = [];
  const addLabel = (x, y, segments, opts, prio, tagId) => {
    if (!inView({ x, y })) return;
    labelJobs.push({ x, y, segments, opts, prio, tagId: tagId || null, noAvoid: !!(opts && opts.noAvoid),
      w: pillWidth(ctx, segments, opts.size || 12, opts.weight) - (opts && opts.noBg ? 10 : 0),
      h: (opts.size || 12) + (opts && opts.noBg ? 6 : 11) });
  };
  if (state.scene === "town") zone.plots.forEach(p => {
    const q = project(p.gate.gx + p.gate.dx * .62, p.gate.gy + p.gate.dy * .62, 0);
    const code = plotCode(p);
    if (p.vip) addLabel(q.x, q.y + 15, [
      { badgeTier: (p.occupied && p.ownerTier) ? p.ownerTier : (p.annualVip ? "y" : "m") },
      { text: " " + code + " ", color: "#8a5a00" },
      { text: p.occupied ? p.owner : (p.annualVip ? "年费VIP专用" : "会员大庄园"), color: "#6d4500" }]
      .concat(p.annualVip && p.occupied ? [{ text: " · SVIP专享", color: "#8a5a00" }] : []),
      { bg: "#ffd76a", border: "#e79b00", size: 11.5, weight: 800 }, 2);
    else if (p.occupied) addLabel(q.x, q.y + 15, [
      { text: code + " · ", color: "#9a7a55" }, { text: p.owner, color: "#17323e" }]
      .concat(p.ownerTier ? [{ text: " ", color: "#17323e" }, { badgeTier: p.ownerTier }] : []),
      { bg: "rgba(255,248,234,.94)", border: "rgba(220,190,145,.8)", size: 11 }, 1);
    else if (pickMode && !state.myPlotId) addLabel(q.x, q.y + 15, [
      { text: code + " · 可安家", color: "#0f6b3a" }],
      { bg: "#e3fbe9", border: "#22b35e", size: 12, weight: 800 }, 3);
    else addLabel(q.x, q.y + 15, [
      { text: code + " · 待入住", color: "#7d95a3" }],
      { bg: "rgba(255,255,255,.82)", size: 11 }, 1);
  });
  if (state.scene === "town") zone.venues.forEach(v => {
    if (v.reserved) return;                    // 院内已有「敬请期待」木牌，不再叠标签
    const labelZ = v.key === "petpark" ? 5.0
      : ({ cafe: 7.5, shop: 7.2, learn: 9.0, arena: 6.4 }[v.key] || 7.2);
    const q = project(v.x + v.w / 2, v.y + v.h / 2, labelZ);
    addLabel(q.x, q.y, [{ text: "● ", color: v.color }, { text: v.name, color: "#17323e" }],
      { bg: "rgba(255,248,234,.95)", border: "rgba(220,190,145,.85)", size: 12 }, 2);
  });
  if (state.scene === "town") zone.features.forEach(f => {
    if (!f.label) return;
    const q = project(f.labelAt[0], f.labelAt[1], f.labelZ || 4);
    addLabel(q.x, q.y, [{ text: "● ", color: f.key === "station" ? "#2f9aa0" : "#e2725b" },
                        { text: f.label, color: "#17323e" }],
      { bg: "rgba(255,248,234,.95)", border: "rgba(220,190,145,.85)", size: 12 }, 2);
  });
  if (state.scene === "home") {
    const door = houseDoor();
    if (door) {
      const doorQ = project(door[0], door[1], 4.3);
      addLabel(doorQ.x, doorQ.y, [{ text: "房门 · 进屋", color: "#17323e" }],
        { bg: "rgba(255,248,234,.95)", border: "rgba(220,190,145,.85)", size: 11 }, 2);
    }
    const firstLocked = state.home.plots.findIndex(p => p.status === "locked");
    const firstInvite = state.home.plots.findIndex(p => p.status === "invite");
    state.home.plots.forEach((pl, i) => {
      if (pl.status === "empty") return;
      if (pl.status === "locked" && i !== firstLocked) return;
      if (pl.status === "invite" && i !== firstInvite &&
          state.home.invitedFriends < (pl.requiredInvites || 1)) return;
      if (pl.status === "growing" && !pl.readyAt && !pl.thirsty && plotRemainingSec(pl) > 45) return;
      const r = farmPlotRect(i);
      if (!r) return;                    // 菜地还在仓库/未解锁，不在院里贴标签
      const q = project(r.x + r.w / 2, r.y + r.h / 2, 1.7);
      let text, bg = "rgba(255,248,234,.94)", ink = "#33586b";
      if (pl.status === "mature") { text = (SEEDS[pl.seedKey] || SEEDS.strawberry).cn + "熟了"; bg = "#ffd76a"; ink = "#6d4500"; }
      else if (pl.status === "growing") text = t254cRipe(pl) + (pl.thirsty ? " · 可浇水" : "");
      else if (pl.status === "locked") {
        const need = Math.max(0, (pl.requiredStars || 0) - state.home.stars);
        text = need ? "差" + need + "星" : "可解锁"; ink = "#62755a";
      } else {
        const need = pl.requiredInvites || 1;
        text = state.home.invitedFriends >= need ? "可开地" : "邀请" + state.home.invitedFriends + "/" + need;
        bg = "#ffe3ee"; ink = "#a83a63";
      }
      addLabel(q.x, q.y + ((i % 4) % 2 ? 11 : -11), [{ text, color: ink }],
        { bg, border: "rgba(220,190,145,.8)", size: 9.5 }, pl.status === "mature" ? 2 : 1);
    });
    const lockedR = lockedYardRect();
    if (lockedR) {
      const lq = project(lockedR.x + lockedR.w / 2, lockedR.y + lockedR.h / 2, 3.2);
      addLabel(lq.x, lq.y, [{ text: "开通会员解锁另一半", color: "#7a5200" }],
        { bg: "#ffe9a3", border: "#e8b13c", size: 12.5, weight: 900 }, 4);
    }
    const visitor = homeVisitor();
    if (visitor) {
      const vq = project(visitor.x, visitor.y, 3.05);
      addLabel(vq.x, vq.y, [{ text: visitor.name + " 来串门", color: "#17323e" }],
        { noBg: true, size: 11, weight: 800 }, 3);
    }
    if (hasYardPet()) {
      const pet = state.home.pet, pq = project(pet.x, pet.y, 3.35);
      addLabel(pq.x, pq.y - 18, [{ text: pet.name + (pet.satiety < 50 ? " · 饿了" : ""), color: "#17323e" }],
        { bg: "rgba(255,248,234,.96)", border: "#ffb7c9", size: 11.5 }, 4);
    }
  }
  const nameJobs = [];
  const addName = pl => {
    const q = project(pl.x, pl.y, 2.48);
    if (!inView(q)) return;
    const segs = pl.remote ? [{ onlineDot: true }, { text: pl.name, color: "#17323e" }] : [{ text: pl.name, color: pl.id === "me" ? "#0d5575" : "#17323e" }];
    const bTier = normTier(pl.tier || pl.badge);
    if (bTier) { segs.push({ text: " ", color: "#17323e" }); segs.push({ badgeTier: bTier }); }
    addLabel(q.x, q.y, segs, { size: 12, weight: 800, noBg: true }, 5, "pl:" + pl.id);
    nameJobs.push({ pl, x: q.x, y: q.y });
  };
  if (state.scene === "town") state.players.filter(pl => pl.zone === state.zone && !liveNpcHidden(pl)).forEach(addName);
  if (state.scene === "town") remotePlayers().forEach(addName);
  addName(me);
  labelJobs.sort((a, b) => b.prio - a.prio);
  const placed = [];
  /* t269b F11: the mobile action bar covers plot labels such as 溪#18 */
  try {
    const quick = document.getElementById("quick");
    const canvas = document.querySelector("#tlTown canvas");
    if (quick && canvas && quick.classList.contains("show")) {
      const qr = quick.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
      if (qr.width > 0 && qr.height > 0) placed.push({ x: qr.left - cr.left, y: qr.top - cr.top, w: qr.width, h: qr.height });
    }
  } catch (_) {}

  const placedByTag = new Map();
  const CANDS = [[0, 0], [0, -22], [0, 22], [-44, -14], [44, -14], [-44, 14], [44, 14],
                 [0, -44], [0, 44], [-72, 0], [72, 0], [0, -66], [0, 66]];
  const overlapArea = (a, b) => {
    const ox = Math.max(0, Math.min(a.x + a.w + 4, b.x + b.w + 4) - Math.max(a.x, b.x));
    const oy = Math.max(0, Math.min(a.y + a.h + 4, b.y + b.h + 4) - Math.max(a.y, b.y));
    return ox * oy;
  };
  labelJobs.forEach(job => {
    if (job.noAvoid) {
      const x = clamp(job.x, job.w / 2 + 6, view.w - job.w / 2 - 6);
      const y = clamp(job.y, 70, view.h - 92);
      placed.push({ x: x - job.w / 2, y: y - job.h / 2, w: job.w, h: job.h });
      pill(ctx, x, y, job.segments, job.opts);
      return;
    }
    let chosen = null, bestOverlap = Infinity;
    for (const [dx, dy] of CANDS) {
      const x = clamp(job.x + dx, job.w / 2 + 9, view.w - job.w / 2 - 9);
      const y = clamp(job.y + dy, 74, view.h - 96);
      const rect = { x: x - job.w / 2, y: y - job.h / 2, w: job.w, h: job.h };
      let ov = 0;
      for (const r of placed) ov += overlapArea(rect, r);
      if (ov === 0) { chosen = { x, y, rect }; break; }
      if (ov < bestOverlap) { bestOverlap = ov; chosen = { x, y, rect }; }
    }
    placed.push(chosen.rect);
    if (job.tagId) placedByTag.set(job.tagId, chosen);
    pill(ctx, chosen.x, chosen.y, job.segments, job.opts);
  });
  nameJobs.forEach(({ pl, x, y }) => {
    const b = bubbles.get(pl.id);
    if (b && time < b.until) {
      const pos = placedByTag.get("pl:" + pl.id);
      drawBubble(ctx, pos ? pos.x : x, (pos ? pos.y : y) - 24, b.text);
    }
  });
  /* 阳光暖罩 + 远景微雾 */
  /* 后处理全屏渐变已合并进天空底图缓存，节省 3 次全屏像素混合 */
}

/* ---------------- 移动与镜头跟随 ---------------- */
/* ---------------- T247 实时在线玩家（数据来自 town-presence.js） ---------------- */
function remotePlayers() {
  try {
    const P = window.TLTownPresence;
    return P && typeof P.list === "function" ? P.list() : [];
  } catch (_) { return []; }
}
function liveNpcHidden(pl) {           // 静态居民若对应真实用户当前在线，则隐藏静态形象避免重复
  if (!pl || !pl.userId) return false;
  try {
    const P = window.TLTownPresence;
    return !!(P && typeof P.liveUserIds === "function" && P.liveUserIds().has(String(pl.userId)));
  } catch (_) { return false; }
}
function stepRemote(pl, dt) {
  const a = animOf(pl);
  const gx = Number.isFinite(pl.rx) ? pl.rx : pl.tx, gy = Number.isFinite(pl.ry) ? pl.ry : pl.ty;
  let tx = Number.isFinite(pl.tx) ? pl.tx : gx, ty = Number.isFinite(pl.ty) ? pl.ty : gy;
  // 先追发送方当前坐标；已追上且对方仍在走，则继续朝其目的地前进，画面更连贯
  let dx = gx - pl.x, dy = gy - pl.y, dist = Math.hypot(dx, dy);
  if (dist < .08) { dx = tx - pl.x; dy = ty - pl.y; dist = Math.hypot(dx, dy); }
  if (dist > 9) { pl.x = gx; pl.y = gy; a.moving = false; return; }
  if (dist < .03) { a.moving = false; return; }
  const speed = Math.max(3.4, Math.min(7, dist * 2.5));
  const step = speed * dt;
  a.moving = true; a.phase += dt * 11;
  if (Math.abs(dx - dy) > .01) a.dir = dx - dy > 0 ? 1 : -1;
  else if (pl.dir) a.dir = pl.dir < 0 ? -1 : 1;
  if (dist <= step) { pl.x += dx; pl.y += dy; }
  else { pl.x += dx / dist * step; pl.y += dy / dist * step; }
}
function animOf(pl) {
  if (!actorAnim.has(pl.id)) actorAnim.set(pl.id, { moving: false, dir: 1, phase: 0, path: [], thinkAt: 0 });
  return actorAnim.get(pl.id);
}
function stepActor(pl, dt, speed, time) {
  const a = animOf(pl);
  if (!a || !Array.isArray(a.path) || !a.path.length) { if (a) { a.path = []; a.moving = false; } return; }
  const target = a.path[0];
  const dx = target.x - pl.x, dy = target.y - pl.y, dist = Math.hypot(dx, dy);
  const step = speed * dt;
  a.moving = true; a.phase += dt * 11;
  if (Math.abs(dx - dy) > .01) a.dir = dx - dy > 0 ? 1 : -1;
  if (dist <= step) { pl.x = target.x; pl.y = target.y; a.path.shift(); }
  else { pl.x += dx / dist * step; pl.y += dy / dist * step; }
  if (!a.path.length) { a.moving = false; if (pl.id === "me") destMarker = null; }
}
function walkTo(gx, gy, quiet) {
  const zone = activeZone(), me = state.myPlayer;
  const path = findPath(zone, me.x, me.y, gx, gy);
  if (!path) { if (!quiet) toast("这条路走不通，换个小路的位置试试"); return false; }
  animOf(me).path = path;
  destMarker = path.length ? Object.assign({ t0: performance.now() / 1000 }, path[path.length - 1]) : null;
  view.panVX = view.panVY = 0; view.following = true;
  hideHint();
  return true;
}
function walkNear(gx, gy) {
  const n = nearestWalkable(activeZone(), gx, gy, 5);
  return n ? walkTo(n.x, n.y, true) : false;
}
let lastT = performance.now(), lastRenderT = 0, activeLoop = false, externalPaused = false, loopGen = 0, rafId = 0;
function isModalBlocking() {
  if (externalPaused || document.hidden) return true;
  if (rootEl.querySelector(".overlay.open")) return true;
  const d = document.getElementById("crDress");
  if (d && !d.hidden) return true;
  return false;
}
function wakeLoop() {
  if (!activeLoop || isModalBlocking()) return;
  if (!rafId) {
    lastT = performance.now();
    const g = ++loopGen;
    rafId = requestAnimationFrame(() => loop(g));
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    townPerf.paused = true;
  } else {
    townPerf.paused = false;
    wakeLoop();
  }
});
function loop(gen) {
  rafId = 0;
  if (gen == null) gen = loopGen;
  if (!activeLoop || gen !== loopGen) return;
  if (isModalBlocking()) {
    townPerf.paused = true;
    return;
  }
  townPerf.paused = false;
  const now = performance.now();
  if (lowFx && lastRenderT && (now - lastRenderT) < 31) {
    rafId = requestAnimationFrame(() => loop(gen));
    return;
  }
  const frameDelta = lastRenderT ? (now - lastRenderT) : 16.7;
  lastRenderT = now;
  const dt = Math.min((now - lastT) / 1000, .05);
  lastT = now;
  const time = now / 1000, me = state.myPlayer, zone = activeZone();
  stepActor(me, dt, 3.4, time);
  if (state.scene === "town") remotePlayers().forEach(pl => stepRemote(pl, dt));
  if (state.scene === "town") state.players.forEach(pl => {
    if (pl.zone !== state.zone) return;
    const a = animOf(pl);
    stepActor(pl, dt, 1.5, time);
    if (!a.path.length && time > a.thinkAt) {
      a.thinkAt = time + 3 + Math.random() * 4.5;
      const nearMe = Math.hypot(pl.x - me.x, pl.y - me.y) < 2.6;
      if (!nearMe && Math.random() < .72) {
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort(() => Math.random() - .5);
        for (const [dx, dy] of dirs) {
          const tx = Math.floor(pl.x) + dx * (2 + (Math.random() * 3 | 0));
          const ty = Math.floor(pl.y) + dy * (2 + (Math.random() * 3 | 0));
          if (!walkableAt(zone, tx, ty)) continue;
          const gx2 = tx + .5, gy2 = ty + .5;
          if (Math.hypot(gx2 - me.x, gy2 - me.y) < 2.2) continue;              // 不贴玩家
          if (pl.home && Math.hypot(gx2 - pl.home[0], gy2 - pl.home[1]) > 5.5) continue;  // 聚集锚点
          if ([...zone.plots, ...zone.venues].some(q =>
            Math.hypot(q.gate.gx - gx2, q.gate.gy - gy2) < 2.1)) continue;    // 不堵院门
          if (zone.portals.some(po => Math.hypot(po.x - gx2, po.y - gy2) < 2.4)) continue;
          const path = findPath(zone, pl.x, pl.y, gx2, gy2);
          if (path && path.length) { a.path = path; break; }
        }
      }
    }
  });
  if (state.scene !== "town") {
    const pet = state.home.pet;
    const pdx = pet.tx - pet.x, pdy = pet.ty - pet.y, pdist = Math.hypot(pdx, pdy);
    if (pdist > .06) {
      const step = Math.min(pdist, dt * 1.15);
      pet.x += pdx / pdist * step; pet.y += pdy / pdist * step;
      if (Math.abs(pdx - pdy) > .02) pet.dir = pdx - pdy > 0 ? 1 : -1;
    } else if (time > pet.thinkAt) {
      pet.thinkAt = time + 3.5 + Math.random() * 4;
      const anchors = state.scene === "home"
        ? yardSpec().petAnchors
        : cottagePetAnchors();
      const a = anchors[Math.random() * anchors.length | 0];
      pet.tx = a[0]; pet.ty = a[1];
    }
    let matured = false;
    state.home.plots.forEach(pl => {
      if (pl.status === "growing" && pl.readyAt && pl.readyAt <= Date.now()) {
        pl.status = "mature"; pl.thirsty = false; matured = true;
      }
    });
    if (matured && state.scene === "home") { refreshHomeUI(); toast("有作物成熟啦，点菜地收获吧"); }
  }
  const k = 1 - Math.exp(-dt * 5.2);
  const camTarget = state.scene === "home" ? state.home.focus
    : state.scene === "cottage" ? roomCenter() : [me.x, me.y];
  view.camGX = lerp(view.camGX, clamp(camTarget[0], 0, GRID), k);
  view.camGY = lerp(view.camGY, clamp(camTarget[1], 0, GRID), k);
  view.zoom = lerp(view.zoom, view.targetZoom, 1 - Math.exp(-dt * 9));
  if (view.following) {                                // 跟随时平滑回到构图偏移，不跳切
    const pk = 1 - Math.exp(-dt * 3.4);
    const [ptx, pty] = panTarget();
    view.panGX = lerp(view.panGX, ptx, pk);
    view.panGY = lerp(view.panGY, pty, pk);
  } else if (!pointers.size && (Math.abs(view.panVX) > .02 || Math.abs(view.panVY) > .02)) {
    view.panGX = clamp(view.panGX + view.panVX * dt, -16, 16);
    view.panGY = clamp(view.panGY + view.panVY * dt, -16, 16);
    const decay = Math.exp(-dt * 4.2);
    view.panVX *= decay; view.panVY *= decay;
  }
  render(time);
  updateQuick();
  if (!townPerf._firstFrame) {
    townPerf._firstFrame = true;
    townPerf.entryMs = Math.round(performance.now() - perfStartT);
  }
  if (frameDelta > 0 && frameDelta < 2000) {
    townPerf._samples.push(frameDelta);
    if (townPerf._samples.length > 60) townPerf._samples.shift();
    let s = 0; for (let i = 0; i < townPerf._samples.length; i++) s += townPerf._samples[i];
    const avg = s / townPerf._samples.length;
    townPerf.avgFrameMs = +avg.toFixed(2);
    townPerf.fps = avg > 0 ? +(1000 / avg).toFixed(1) : 0;
  }
  if (activeLoop && gen === loopGen && !isModalBlocking()) rafId = requestAnimationFrame(() => loop(gen));
}
/* ---------------- UI 基础 ---------------- */
const $ = id => rootEl.querySelector("#" + id);
let toastTimer = 0;
function clearToast() {
  clearTimeout(toastTimer); toastTimer = 0;
  const el = $("toast");
  if (el) el.classList.remove("show");
}
function toast(msg) {
  const el = $("toast"); if (!el) return;
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  console.log("[TownApp]", msg);
}
let hintHidden = false;
function hideHint() { if (!hintHidden) { hintHidden = true; $("hint").style.opacity = "0"; } }
setTimeout(hideHint, 11000);
function sayBubble(id, text, secs) {
  bubbles.set(id, { text, until: performance.now() / 1000 + (secs || 5) });
}
let unhomedDismissed = false, pickMode = false;
function updateUnhomedBanner() {
  const b = $("unhomedBanner");
  if (!b) return;
  const shouldShow = state.scene === "town" && !state.myPlotId && !unhomedDismissed && (state.showUnhomedPrompt === true);
  b.hidden = !shouldShow;
}
function pickFreePlot() {
  if (state.scene !== "town") exitHome();
  const curPlots = (ZONES[state.zone] && ZONES[state.zone].plots) ? ZONES[state.zone].plots : [];
  const isFree = p => !p.occupied;
  let zoneId = state.zone;
  if (!curPlots.some(isFree)) {
    zoneId = ["bay", "market", "forest", "hill"].find(z => ZONES[z].plots.some(isFree)) || "bay";
  }
  if (!ALL_PLOTS.some(isFree)) { toast("当前街区空地已满，可看看其他街区"); return; }
  pickMode = true;
  const msg = "点击任意发光的空地即可免费安家";
  if (state.zone !== zoneId) switchZone(zoneId, { spawn: ZONE_META[zoneId].arrival || ZONE_META[zoneId].spawn, then: () => toast(msg) });
  else toast(msg);
}
function openOverlay(id) {
  try { if (typeof render === "function") render(performance.now() / 1000); } catch (_) {}
  $(id).classList.add("open");
}
function closeOverlay(id) { $(id).classList.remove("open"); wakeLoop(); }
rootEl.querySelectorAll("[data-close]").forEach(b =>
  b.addEventListener("click", () => closeOverlay(b.dataset.close)));
rootEl.querySelectorAll(".overlay").forEach(o =>
  o.addEventListener("pointerdown", e => { if (e.target === o) { o.classList.remove("open"); wakeLoop(); } }));
window.addEventListener("keydown", e => {
  if (e.key === "Escape") { rootEl.querySelectorAll(".overlay.open").forEach(o => o.classList.remove("open")); wakeLoop(); }
});

/* ---------------- 街区切换 ---------------- */
let switching = false;
const isVisiting = () => !!visitState;
function refreshZoneUI() {
  updateUnhomedBanner();
  document.body.dataset.scene = state.scene;
  const meta = ZONE_META[state.zone];
  const setZoneTitle = (full, short) => {
    const el = $("zoneName");
    el.innerHTML = "";
    const a = document.createElement("span");
    a.className = "znFull";
    a.textContent = full;
    const b = document.createElement("span");
    b.className = "znShort";
    b.textContent = short;
    el.append(a, b);
  };
  if (state.scene === "home" && visitState) {
    setZoneTitle("参观中 · " + visitState.name + " 的院子", "参观中 · " + visitState.name + " 的院子");
  } else if (state.scene === "cottage" && visitState) {
    const vt = "参观中 · " + visitState.name + " 的" + (state.home.floor === 2 ? "小屋二楼" : "小屋");
    setZoneTitle(vt, vt);
  } else if (state.scene === "home") {
    const hp = homeTownPlot();
    setZoneTitle(
      "院子 · " + (HOME_THEMES[state.home.theme] || HOME_THEMES.chinese).name + " " + plotCode(hp),
      "院子"
    );
  } else if (state.scene === "cottage") {
    setZoneTitle(
      (state.home.floor === 2 ? "室内 · 二楼" : "室内 · 一楼") +
        (isMemberYard() ? "（会员大户型）" : ""),
      state.home.floor === 2 ? "二楼" : "一楼"
    );
  } else {
    $("zoneName").innerHTML = (meta.tag ? "<small>" + meta.tag + "</small>" : "") + meta.name;
  }
  $("coinNum").textContent = state.coins.toLocaleString("en-NZ");
  refreshVisitChrome();
  if (state.scene === "town") {
    $("hint").textContent = state.zone === "center"
      ? "点车站去各街区 · 点小路走动 · 拖动逛小镇"
      : "点小路走动 · 点自己院门进家园 · 拖动逛街区";
    if (!hintHidden) $("hint").style.opacity = "1";
  }
  if (typeof refreshHomeUI === "function") refreshHomeUI();
}
const panTarget = () => state.scene === "home" ? (view.w > 760 ? [-.4, -1.6] : [-.8, -4.2])
  : state.scene === "cottage" ? [0, view.w > 760 ? -2.2 : -2.6]
  : state.zone === "center" ? [-.4, -2.4] : [-1.6, -1.6];
function snapCamera() {
  const target = state.scene === "home" ? state.home.focus
    : state.scene === "cottage" ? roomCenter()
    : [state.myPlayer.x, state.myPlayer.y];
  view.camGX = target[0]; view.camGY = target[1];
  const [px, py] = panTarget();
  view.panGX = px; view.panGY = py;       // 人物略低于中心，多看北侧街区
  view.panVX = view.panVY = 0; view.following = true;
}
function switchZone(zoneId, opts) {
  opts = opts || {};
  if (!ZONES[zoneId]) return;
  if (state.scene !== "town") { exitHomeTo(zoneId, opts); return; }
  if (zoneId === state.zone && !opts.force) {
    snapCamera();
    try { if (typeof render === "function") render(performance.now() / 1000); } catch (_) {}
    wakeLoop();
    toast("已经在" + ZONE_META[zoneId].name + "啦");
    return;
  }
  rootEl.querySelectorAll(".overlay.open").forEach(o => o.classList.remove("open"));
  switching = true;
  const fade = $("fade"); if (fade) fade.style.opacity = "1";
  setTimeout(() => {
    state.scene = "town"; state.zone = zoneId;
    const me = state.myPlayer;
    me.zone = zoneId;
    const spawn = opts.spawn || ZONE_META[zoneId].spawn;
    me.x = spawn[0]; me.y = spawn[1];
    animOf(me).path = []; destMarker = null;
    view.zoom = view.targetZoom = view.w > 760 ? .8 : .52;
    snapCamera(); refreshZoneUI(); setBottomNav("town");
    try { if (typeof render === "function") render(performance.now() / 1000); } catch (_) {}
    if (fade) fade.style.opacity = "0";
    switching = false;
    wakeLoop();
    window.TownApp.onSwitchZone(zoneId);
    if (opts.then) setTimeout(opts.then, 380);
  }, 220);
}

/* ---------------- 信息卡（地块 / 场所） ---------------- */
let infoActionFn = null;
function showInfo(title, sub, actionText, fn) {
  $("infoTitle").textContent = title; $("infoSub").textContent = sub;
  $("infoAction").textContent = actionText; infoActionFn = fn;
  openOverlay("infoOverlay");
}
$("infoAction").addEventListener("click", () => {
  closeOverlay("infoOverlay");
  if (infoActionFn) infoActionFn();
});
function openPlotInfo(p) {
  walkNear(p.gate.gx + p.gate.dx * .5, p.gate.gy + p.gate.dy * .5);
  const zoneName = ZONE_META[p.zone].name;
  const code = plotCode(p);
  if (p.id === state.myHome.plotId) {
    showInfo("♛ " + code + " · " + state.myPlayer.name + " 的家",
      zoneName + " · 这就是你在小镇的院子，菜地" + (hasYardPet() ? "、" + state.home.pet.name : "") + "和小屋都在里面",
      "进入家园", () => enterHome());
    return;
  }
  if (p.vip) showInfo("♛ " + code + " · " + (p.occupied ? p.owner + " 的庄园" : (p.annualVip ? "年费 VIP 专用地块（SVIP）" : "VIP 大庄园")),
    zoneName + (p.annualVip ? " · 年费 VIP 专用地块（SVIP）" : "") + " · 私人庭院 / 泳池 / 喷泉 / 石质拱门" + (p.occupied ? "" : " · 待入住"),
    p.occupied ? "进院参观" : "申请入住庄园",
    () => window.TownApp.onEnterPlot(p.id));
  else if (p.occupied) showInfo(code + " · " + p.owner + " 的小屋",
    zoneName + " · 已入住，敲敲门打个招呼吧", "进院看看",
    () => window.TownApp.onEnterPlot(p.id));
  else showInfo(code + " · 待入住空地",
    zoneName + " · 白栅栏小院，搬进来做邻居吧", "申请入住",
    () => window.TownApp.onEnterPlot(p.id));
}
function openVenueInfo(v) {
  walkNear(v.gate.gx + v.gate.dx * .5, v.gate.gy + v.gate.dy * .5);
  showInfo(v.name, v.desc, v.reserved ? "知道了" : "进入" + v.name.replace("Qiqi 语言", ""),
    () => window.TownApp.onOpenVenue(v.key));
}

/* ---------------- 小镇车站（传送点） ----------------
   只有点车站建筑打开面板：回家 + 四个区域直达。中心方向牌只作装饰指示。
   回家目标由 state.myHome {zoneId, plotId} 决定（setState 可注入）。 */
const ZONE_ICONS = {
  home:   { bg: "linear-gradient(160deg,#ffb03a,#e2725b)", svg: '<path d="m4 11 8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/>' },
  bay:    { bg: "linear-gradient(160deg,#5cc8ee,#2f9be8)", svg: '<path d="M3 15c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 3-1.6 3-1.6"/><path d="M3 19c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 3-1.6 3-1.6"/><circle cx="17.5" cy="6.5" r="2.8"/>' },
  market: { bg: "linear-gradient(160deg,#ffb03a,#e2725b)", svg: '<path d="M4 9.5 5.5 4h13L20 9.5a3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-6.4 0A3.2 3.2 0 0 1 4 9.5Z"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M9.5 20v-4.5h5V20"/>' },
  forest: { bg: "linear-gradient(160deg,#58b368,#2f8a4c)", svg: '<path d="M12 3 6.5 10h3L5 16h5v5h4v-5h5l-4.5-6h3L12 3Z"/>' },
  hill:   { bg: "linear-gradient(160deg,#ff9ec4,#e05a8a)", svg: '<circle cx="12" cy="12" r="2.6"/><path d="M12 9.4c-1.8-2.6-1.4-5.4 0-6.9 1.4 1.5 1.8 4.3 0 6.9ZM14.5 13.2c3-.7 5.6.5 6.5 2.3-1.9.9-4.7.4-6.5-2.3ZM9.5 13.2c-3-.7-5.6.5-6.5 2.3 1.9.9 4.7.4 6.5-2.3Z"/>' }
};
function stationRow(iconKey, title, sub, btnText, onClick, cls) {
  const row = document.createElement("button");
  row.className = "stationRow" + (cls ? " " + cls : "");
  const icon = document.createElement("span"); icon.className = "zoneIcon";
  icon.style.background = ZONE_ICONS[iconKey].bg;
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    ZONE_ICONS[iconKey].svg + "</svg>";
  const grow = document.createElement("span"); grow.className = "grow";
  const b = document.createElement("b"); b.textContent = title;
  const s = document.createElement("span"); s.textContent = sub;
  grow.append(b, s);
  const go = document.createElement("span"); go.className = "goBtn"; go.textContent = btnText;
  row.append(icon, grow, go);
  row.addEventListener("click", onClick);
  return row;
}
function openStation() {
  const body = $("stationBody"); body.innerHTML = "";
  const home = ALL_PLOTS.find(p => p.id === state.myHome.plotId);
  const homeZone = home ? home.zone : state.myHome.zoneId;
  if (state.myPlotId && home) {
    body.appendChild(stationRow("home", "回家",
      plotCode(home) + " · " + ZONE_META[homeZone].name +
        (home.owner ? " · " + home.owner + " 的家" : ""),
      "直达", () => { closeOverlay("stationOverlay"); goHome(); }, "home"));
  } else {
    body.appendChild(stationRow("home", "选个房子安家",
      "还没入住小镇 · 免费选一块空地安家",
      "去选地", () => { closeOverlay("stationOverlay"); if (typeof window.TownApp.onNeedHome === "function") window.TownApp.onNeedHome(); else pickFreePlot(); }, "home"));
  }
  const sep = document.createElement("div"); sep.className = "stationSep";
  sep.textContent = "四个街区直达";
  body.appendChild(sep);
  ["bay", "market", "forest", "hill"].forEach(zid => {
    body.appendChild(stationRow(zid, ZONE_META[zid].name, ZONE_META[zid].desc, "直达", () => {
      closeOverlay("stationOverlay");
      switchZone(zid, { spawn: ZONE_META[zid].arrival });
    }));
  });
  openOverlay("stationOverlay");
  window.TownApp.onOpenStation();
}
/* 装饰功能统一入口：先走近，再触发 onOpenFeature(featureKey) 接口 */
function openFeature(f) {
  walkNear(f.walk[0], f.walk[1]);
  window.TownApp.onOpenFeature(f.key);
}

/* ---------------- 靠近快捷胶囊 ---------------- */
let quickCtx = { npc: null, plot: null, venue: null, feature: null }, quickKey = "";
function updateQuick() {
  if (state.scene !== "town") { $("quick").classList.remove("show"); return; }
  const me = state.myPlayer, zone = ZONES[state.zone];
  const walking = animOf(me).path.length > 0;
  let npc = null, nd = walking ? 1.7 : 3.1;
  state.players.forEach(pl => {
    if (pl.zone !== state.zone) return;
    const d = Math.hypot(pl.x - me.x, pl.y - me.y);
    if (d < nd) { nd = d; npc = pl; }
  });
  let plot = null, pd = walking ? 1.35 : 2.25;
  zone.plots.forEach(p => {
    const d = Math.hypot(p.gate.gx - me.x, p.gate.gy - me.y);
    if (d < pd) { pd = d; plot = p; }
  });
  let venue = null, vd = walking ? 1.5 : 2.45;
  zone.venues.forEach(v => {
    const d = Math.hypot(v.gate.gx - me.x, v.gate.gy - me.y);
    if (d < vd) { vd = d; venue = v; }
  });
  let feature = null, fd = walking ? 1.6 : 2.6;
  zone.features.forEach(f => {
    const d = Math.hypot(f.walk[0] - me.x, f.walk[1] - me.y);
    if (d < fd) { fd = d; feature = f; }
  });
  quickCtx = { npc, plot, venue, feature };
  const key = (npc ? npc.id : "") + "|" + (plot ? plot.id : "") + "|" + (venue ? venue.key : "") +
    "|" + (feature ? feature.key + feature.walk.join(",") : "");
  if (key === quickKey) return;
  quickKey = key;
  const show = !!(npc || plot || venue || feature);
  $("quick").classList.toggle("show", show);
  if (show) {
    $("hint").style.opacity = "0";
    $("qEnterText").textContent = plot ? (plot.id === state.myHome.plotId ? "进家园" : "进院 #" + plot.id)
      : venue ? (venue.reserved ? "看看" : "进入")
      : feature ? (feature.key === "station" ? "去车站" : "看看") : "进院";
  } else if (!hintHidden) $("hint").style.opacity = "1";
}
const GREET_REPLIES = ["你好呀！今天小镇天气真好", "Hi! 一起去咖啡馆坐坐？", "你好！我刚练完今天的英语", "Hello! 这边风景超棒的"];
$("qGreet").addEventListener("click", () => {
  const npc = quickCtx.npc;
  if (!npc) { toast("附近没有邻居，走近一点再打招呼吧"); return; }
  sayBubble("me", "你好，" + npc.name + "！");
  window.TownApp.onGreet(npc.id);
  setTimeout(() => sayBubble(npc.id, GREET_REPLIES[Math.random() * GREET_REPLIES.length | 0], 7), 750);
});
$("qSay").addEventListener("click", () => {
  $("sayBar").classList.add("show");
  setTimeout(() => $("sayInput").focus(), 60);
});
$("qEnter").addEventListener("click", () => {
  if (quickCtx.plot && quickCtx.plot.id === state.myHome.plotId) enterHome();
  else if (quickCtx.plot) window.TownApp.onEnterPlot(quickCtx.plot.id);
  else if (quickCtx.venue) window.TownApp.onOpenVenue(quickCtx.venue.key);
  else if (quickCtx.feature) {
    if (quickCtx.feature.key === "station") openStation();
    else openFeature(quickCtx.feature);
  }
  else toast("先走到一户人家的大门前吧");
});
$("sayBar").addEventListener("submit", e => {
  e.preventDefault();
  const text = $("sayInput").value.trim();
  if (!text) return;
  $("sayInput").value = ""; $("sayBar").classList.remove("show");
  sayBubble("me", text, 8);
  window.TownApp.onSay(text);
  const npc = quickCtx.npc;
  if (npc) setTimeout(() => sayBubble(npc.id, "说得好！我们去英语擂台练练？", 7), 1100);
});

/* ---------------- 小地图 ---------------- */
const MINI_COLORS = { grass: "#7cc24e", lawn: "#8fd45e", flowerbed: "#5da843", petgrass: "#86cc58",
  road: "#dcc9a4", plaza: "#e6d5ae", sidewalk: "#ead9b8", path: "#e4d2a8", driveway: "#cfc4ae",
  apron: "#e0cfa9", steps: "#dcc9a4", terrace: "#e2d0aa", boardwalk: "#c08d58", bridge: "#bd8a54",
  seawall: "#a8b0b4", bank: "#cdbb92", sand: "#f2dfae", water: "#3fb6d9", stream: "#46bfae",
  pool: "#4fc3e8", reserved: "#d8c9a6", parkgrass: "#8fd45e", track: "#b8a888" };
function buildMinimap() {
  const grid = $("mapGrid"); grid.innerHTML = "";
  Object.keys(ZONE_META).forEach(zid => {
    const zone = ZONES[zid];
    const card = document.createElement("button");
    card.className = "mapCard" + (zid === "center" ? " wide" : "") + (zid === state.zone ? " current" : "");
    const cv = document.createElement("canvas");
    cv.width = zid === "center" ? 528 : 264; cv.height = zid === "center" ? 168 : 148;
    const c = cv.getContext("2d"), sc = zid === "center" ? 3.55 : 3.05;
    const pt = (gx, gy) => [cv.width / 2 + (gx - gy) * sc, 8 + (gx + gy) * sc / 2];
    const diamond = (x, y, w, h, fill, stroke) => {
      const q = [pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)];
      c.beginPath(); q.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py));
      c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.3; c.stroke(); }
    };
    diamond(-1.6, -1.6, GRID + 3.2, GRID + 3.2, "#f2dfae");
    for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++)
      diamond(x - .03, y - .03, 1.06, 1.06, MINI_COLORS[zone.tiles[y][x]] || "#7cc24e");
    zone.plots.forEach((p, pi) => {
      diamond(p.x + .15, p.y + .15, p.w - .3, p.h - .3,
        p.vip ? "#ffc93c" : p.occupied ? "#f4a259" : "rgba(255,255,255,.9)",
        p.vip ? "#b57f00" : "rgba(120,80,40,.55)");
      const [lx0, ly0] = pt(p.x + p.w / 2, p.y + p.h / 2);
      const lx = lx0 + (p.vip ? 0 : (pi % 2 ? 7 : -7)), ly = ly0 + (p.vip ? 0 : (pi % 2 ? -4 : 4));
      c.font = "800 11px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3;
      c.strokeText("#" + p.id, lx, ly);
      c.fillStyle = "#5a3d14"; c.fillText("#" + p.id, lx, ly);
    });
    zone.venues.forEach(v => {
      diamond(v.x + .15, v.y + .15, v.w - .3, v.h - .3,
        v.reserved ? "#d8c9a6" : "#b388e6", "#fff");
      if (!v.reserved) { const [vx2, vy2] = pt(v.x + v.w / 2, v.y + v.h / 2);
        c.fillStyle = "#fff"; c.beginPath(); c.arc(vx2, vy2, 3.2, 0, 7); c.fill(); }
    });
    if (zid === "market") { const [fx, fy] = pt(20, 20);
      c.fillStyle = "#4fb8dd"; c.strokeStyle = "#fff"; c.lineWidth = 2;
      c.beginPath(); c.ellipse(fx, fy, 10, 5.5, 0, 0, 7); c.fill(); c.stroke(); }
    if (zid === "center") {                              // 车站 / 舞台 / 许愿大树标记
      [[11, 8, "#2f9aa0", "车站"], [29, 8.5, "#c94f6d", "舞台"], [28.5, 26.5, "#57ab5e", "大树"]]
        .forEach(([fx, fy, col, txt]) => {
          const [px, py] = pt(fx, fy);
          c.fillStyle = col; c.strokeStyle = "#fff"; c.lineWidth = 2.2;
          c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill(); c.stroke();
          c.font = "800 12px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
          c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 3.4;
          c.strokeText(txt, px, py - 15); c.fillStyle = "#33586b"; c.fillText(txt, px, py - 15);
        });
    }
    zone.portals.forEach(po => { const [px, py] = pt(po.x, po.y);
      c.fillStyle = "#8a5a3b"; c.strokeStyle = "#fff"; c.lineWidth = 2;
      c.beginPath(); c.arc(px, py, 4.4, 0, 7); c.fill(); c.stroke(); });
    if (zid === state.zone) {
      const me = state.myPlayer, [mx, my] = pt(me.x, me.y);
      c.fillStyle = "rgba(230,57,70,.3)"; c.beginPath(); c.arc(mx, my, 11, 0, 7); c.fill();
      c.fillStyle = "#e63946"; c.strokeStyle = "#fff"; c.lineWidth = 2.6;
      c.beginPath(); c.arc(mx, my, 6, 0, 7); c.fill(); c.stroke();
    }
    const vipCount = zone.plots.filter(p => p.vip).length;
    card.appendChild(cv);
    const mz = document.createElement("div"); mz.className = "mz";
    mz.innerHTML = "<b>" + ZONE_META[zid].name + "</b><span>" + ZONE_META[zid].desc +
      (vipCount ? " · VIP×" + vipCount : "") +
      (zone.venues.length ? " · 场所×" + zone.venues.filter(v => !v.reserved).length : "") +
      (zid === state.zone ? " · 当前所在" : "") + "</span>";
    card.appendChild(mz);
    card.addEventListener("click", () => { closeOverlay("mapOverlay"); switchZone(zid); });
    grid.appendChild(card);
  });
}
$("mapBtn").addEventListener("click", () => { buildMinimap(); openOverlay("mapOverlay"); });

/* ---------------- 换装 ---------------- */
const OUTFITS = ["#2f9be8", "#ff7eb0", "#ffb03a", "#58b368", "#9b6dd6", "#e85d4a", "#3fc1c9", "#f4f1ea"];
const HAIR_STYLES = ["棒球帽", "长发", "丸子头"];
function buildOutfit() {
  const sw = $("outfitSwatches"); sw.innerHTML = "";
  OUTFITS.forEach(col => {
    const b = document.createElement("button");
    b.className = "swatch" + (state.myPlayer.outfit === col ? " sel" : "");
    b.style.background = "linear-gradient(160deg," + shade(col, 1.18) + "," + col + ")";
    b.setAttribute("aria-label", "上衣颜色 " + col);
    b.addEventListener("click", () => { state.myPlayer.outfit = col; buildOutfit(); toast("换好啦，新衣服很精神"); });
    sw.appendChild(b);
  });
  const hr = $("hairRow"); hr.innerHTML = "";
  HAIR_STYLES.forEach((name, i) => {
    const b = document.createElement("button");
    b.className = "hairBtn" + (state.myPlayer.hairStyle === i ? " sel" : "");
    b.textContent = name;
    b.addEventListener("click", () => { state.myPlayer.hairStyle = i; buildOutfit(); });
    hr.appendChild(b);
  });
}
$("outfitBtn").addEventListener("click", () => {
  if (window.TownApp && typeof window.TownApp.onOpenOutfit === "function" && window.TownApp.onOpenOutfit() === true) return;
  buildOutfit(); openOverlay("outfitOverlay");
});

/* ---------------- 家园 UI 与玩法 ---------------- */
const basketCount = () => state.home.basket.reduce((a, b) => a + b.count, 0);
function basketValue() {
  const base = state.home.basket.reduce((a, b) => a + (SEEDS[b.seedKey] ? SEEDS[b.seedKey].sell * b.count : 0), 0);
  return basketCount() >= 3 ? Math.round(base * 1.1) : base;
}
function homeValueParts() {
  const member = isMemberYard();
  const furniture = [...state.home.furniture, ...state.home.furnitureWarehouse]
    .reduce((a, f) => a + (f.value || 0), 0);
  const yard = [...yardItems(), ...state.home.yardWarehouse]
    .reduce((a, it) => a + (it.value || 0), 0);
  const farm = state.home.plots.filter(p => p.status !== "locked" && p.status !== "invite").length * 60;
  const base = member ? 900 : 450, house = member ? 650 : 380,
        theme = state.home.theme === "chinese" ? 120 : 180;
  return { base, house, furniture, yard, farm, theme,
           total: base + house + furniture + yard + farm + theme };
}
const homeValue = () => homeValueParts().total;
/* 二楼：家园值积分达标开放（setState.home.floor2Unlocked 可直接指定） */
function floor2State() {
  const required = state.home.floor2RequiredPoints || 4500;
  const points = homeValue();
  const unlocked = state.home.floor2Unlocked === true || points >= required;
  return { required, points, unlocked, need: Math.max(0, required - points),
           progress: Math.min(1, points / required) };
}
function checkFloor2Unlock(before) {
  const f2 = floor2State();
  if (!before && f2.unlocked && state.home.floor2Unlocked !== true) {
    state.home.floor2Unlocked = true;
    toast("家园值达标，二楼开放啦！点室内楼梯上去看看");
    window.TownApp.onUnlockFloor2(f2.points);
  }
  return f2;
}
const farmCenter = () => { const r = farmGardenRect();
  return r ? [r.x + r.w / 2, r.y + r.h / 2] : yardSpec().focus.slice(); };
function todayTasks() {
  const mature = state.home.plots.map((p, i) => ({ p, i }))
    .filter(x => x.p.status === "mature" && farmPlotItem(x.i));
  const warehouseFarm = state.home.yardWarehouse.filter(it => it.kind === "farmplot").length;
  const emptyPlaced = state.home.plots.findIndex((p, i) => p.status === "empty" && farmPlotItem(i));
  const unread = state.home.visitors.filter(v => v.unread).length;
  const pet = state.home.pet;
  const claimable = state.home.plots.findIndex(p => p.status === "invite" &&
    state.home.invitedFriends >= (p.requiredInvites || 1));
  const farmTask = mature.length
    ? { key: "harvest", done: false, icon: "果",
        text: (SEEDS[mature[0].p.seedKey] || SEEDS.strawberry).cn + "成熟了，可以收获" +
          (mature.length > 1 ? "（共 " + mature.length + " 块）" : ""),
        action: "去收获" + (SEEDS[mature[0].p.seedKey] || SEEDS.strawberry).cn,
        run: () => { const c = farmCenter(); focusHome(c[0], c[1]); harvestPlot(mature[0].i); } }
    : warehouseFarm
    ? { key: "harvest", done: false, icon: "果",
        text: "仓库里有 " + warehouseFarm + " 块菜地，摆进院子就能种单词种子",
        action: "去布置菜地", run: () => openDecorate("arrange") }
    : emptyPlaced >= 0
    ? { key: "harvest", done: false, icon: "果",
        text: "菜地空着，种一颗单词种子吧",
        action: "去种菜", run: () => openSeedPanel(emptyPlaced) }
    : { key: "harvest", done: true, icon: "果",
        text: "菜地暂时没有成熟作物", action: "", run: () => {} };
  const tasks = [
    farmTask,
    { key: "visitors", done: !unread, icon: "客",
      text: unread ? unread + " 位访客来过，留了话给你" : "访客留言都看完了",
      action: unread ? "看访客留言" : "", run: () => openVisitors("visitors") },
    ...(hasYardPet() ? [{ key: "pet", done: pet.satiety >= 50, icon: "宠",
      text: pet.satiety < 50 ? pet.name + "饿了，饱食度 " + pet.satiety + "%" : pet.name + "吃饱了，正在院里玩",
      action: pet.satiety < 50 ? "喂" + pet.name : "",
      run: () => { focusHome(pet.x, pet.y); feedPet(); } }] : [])
  ];
  if (claimable >= 0) tasks.push({
    key: "invite", done: false, icon: "邀",
    text: "好友已加入，可以开一块邀请菜地（开好进仓库，自己摆位置）",
    action: "去开邀请菜地", run: () => claimInvitePlot(claimable)
  });
  return tasks;
}
function renderToday() {
  const card = $("todayCard"), list = $("todayList");
  const showToday = state.scene === "home" && !state.home.todayDismissed && !visitState;
  card.classList.toggle("show", showToday);
  if (showToday) {
    if (view.w <= 640 && state.home.todayMobileCollapsed == null) state.home.todayMobileCollapsed = true;
    card.classList.toggle("mCollapsed", view.w <= 640 && !!state.home.todayMobileCollapsed);
    if (!card._mBind) {
      card._mBind = true;
      const h2 = card.querySelector("h2");
      if (h2) h2.addEventListener("click", () => {
        if (view.w > 640) return;
        state.home.todayMobileCollapsed = !state.home.todayMobileCollapsed;
        card.classList.toggle("mCollapsed", !!state.home.todayMobileCollapsed);
      });
    }
  }
  list.innerHTML = "";
  const tasks = todayTasks();
  tasks.forEach(t => {
    const row = document.createElement("div");
    row.className = "todayItem" + (t.done ? " done" : "");
    const dot = document.createElement("span"); dot.className = "dot";
    if (t.done) dot.textContent = "✓";
    else {
      const iconMap = { harvest:"prop-basket", visitors:"prop-message", pet:"prop-cat", invite:"prop-invite" };
      const iconImg = document.createElement("img");
      iconImg.src = kitSrc(iconMap[t.key] || "prop-basket"); iconImg.alt = "";
      dot.appendChild(iconImg);
    }
    const txt = document.createElement("span"); txt.textContent = t.text;
    row.append(dot, txt); list.appendChild(row);
  });
  const next = tasks.find(t => !t.done);
  const btn = $("todayAction");
  btn.textContent = next ? next.action : "今天都处理好了，逛逛院子吧";
  btn.onclick = () => { if (next) next.run(); else { state.home.todayDismissed = true; renderToday(); } };
}
function selectedOwnedItem() {
  const sel = state.home.selectedItem;
  if (!sel) return null;
  const list = sel.type === "yard" ? yardItems() : state.home.furniture;
  return list.find(it => it.id === sel.id) || null;
}
function selectOwnedItem(type, item) {
  state.home.selectedItem = item ? { type, id: item.id } : null;
  state.home.selectedFurniture = type === "furniture" && item ? item.id : null;
}
function refreshHomeUI() {
  $("starNum").textContent = state.home.stars;
  $("homeCoinNum").textContent = state.coins.toLocaleString("en-NZ");
  const pill = $("basketPill");
  if (state.scene === "cottage") {
    pill.className = "resPill value glass"; pill.title = "家园值（积分）";
    pill.innerHTML = '<span class="ric"><img src="town/assets/clay-kit/furn-sofa.webp" alt=""></span><span id="basketNum">' + homeValue().toLocaleString("en-NZ") + "</span>";
  } else {
    pill.className = "resPill basket glass"; pill.title = "菜篮";
    pill.innerHTML = '<span class="ric"><img src="town/assets/clay-kit/prop-basket.webp" alt=""></span><span id="basketNum">' + basketCount() + "</span>";
  }
  rootEl.querySelectorAll("#yardToggle button").forEach(b =>
    b.classList.toggle("active", b.dataset.yard === state.home.membership));
  document.body.classList.toggle("arranging", !!state.home.decorateMode);
  document.body.classList.toggle("paving", !!state.home.paveMode);
  const bar = $("arrangeBar"), sel = selectedOwnedItem();
  bar.classList.toggle("show", !!state.home.decorateMode && !state.home.paveMode &&
    (state.scene === "home" || state.scene === "cottage"));
  const apBtn = $("arrangePave");
  if (apBtn) apBtn.style.display = state.scene === "cottage" ? "none" : "";
  $("arrangeSelName").textContent = sel ? sel.name : "布置模式 · 点一件物品";
  const paveBar = $("paveBar");
  paveBar.classList.toggle("show", !!state.home.paveMode && state.scene === "home");
  paveBar.querySelectorAll("[data-pave]").forEach(b =>
    b.classList.toggle("active", b.dataset.pave === state.home.paveTool));
  renderToday();
  if (state.scene === "home" && visitState) {
    $("hint").textContent = "参观中 · 点草地走动 · 点房门进屋 · 点院门返回小镇";
    $("hint").style.opacity = "1";
  } else if (state.scene === "cottage" && visitState) {
    $("hint").textContent = state.home.floor === 2 ? "参观中 · 点拐角楼梯回一楼" : "参观中 · 点地板走动 · 点拐角楼梯上下楼 · 点房门回院子";
    $("hint").style.opacity = "1";
  } else if (state.scene === "home") {
    $("hint").textContent = state.home.paveMode
      ? "铺路模式：选材质后点按或拖动格子铺设，擦除恢复草地"
      : state.home.decorateMode
      ? "布置模式：房子、菜地、设施都能拖动，点选后可旋转/收回/铺路"
      : isMemberYard()
        ? "会员地基全开 · 布置移动房子 · 铺石头路 · 点房门进屋"
        : "普通地基锁半区 · 点锁定区看会员权益 · 点房门进屋";
    $("hint").style.opacity = "1";
  } else if (state.scene === "cottage") {
    $("hint").textContent = state.home.decorateMode
      ? "布置模式：拖动家具摆放，点选后可旋转/收回"
      : isMemberYard()
        ? (state.home.floor === 2
          ? "会员大户型面积×2 · 点拐角楼梯回一楼"
          : "会员大户型面积×2 · 拐角楼梯上下楼 · 点房门回院子")
        : (state.home.floor === 2
          ? "普通可用一半 · 另一半锁定 · 点拐角楼梯回一楼"
          : "普通可用一半 · 另一半锁定 · 点锁定区看会员权益");
    $("hint").style.opacity = "1";
  }
}
function focusHome(x, y) {
  state.home.focus = [x, y];
  view.following = true; view.panVX = view.panVY = 0;
}
function sceneFade(apply) {
  if (switching) return false;
  switching = true;
  const fade = $("fade"); fade.style.opacity = "1";
  setTimeout(() => {
    apply();
    rootEl.querySelectorAll(".overlay.open").forEach(o => o.classList.remove("open"));
    $("quick").classList.remove("show"); $("sayBar").classList.remove("show");
    snapCamera(); refreshZoneUI();
    try { render(performance.now() / 1000); } catch (_) {}
    wakeLoop();
    fade.style.opacity = "0"; switching = false;
  }, 320);
  return true;
}
function homeZoom() {
  const spec = yardSpec();
  return view.w > 760 ? spec.zoomDesktop : spec.zoomMobile;
}
function enterHome() { clearToast();
  preloadSceneAssets("home");
  if (state.scene === "home") { toast("已经在家啦"); return; }
  if (state.scene === "cottage") { exitCottage(); return; }
  sceneFade(() => {
    state.scene = "home";
    HOME_ZONE = makeHomeZone();
    const spec = yardSpec(), me = state.myPlayer;
    me.x = spec.spawn[0]; me.y = spec.spawn[1]; animOf(me).path = []; destMarker = null;
    const pet = state.home.pet;
    pet.x = pet.tx = spec.petHome[0]; pet.y = pet.ty = spec.petHome[1];
    state.home.focus = spec.focus.slice(); state.home.todayDismissed = false;
    state.home.decorateMode = false; state.home.paveMode = false; selectOwnedItem(null, null);
    view.targetZoom = homeZoom();
    setBottomNav("home", null);
    sayBubble("me", "回家啦！", 4);
    window.TownApp.onEnterHome(homeTownPlot().id);
  });
}
function exitHomeTo(zoneId, opts) { clearToast();
  if (visitState) { leaveVisit("town"); return; }
  opts = opts || {};
  const hp = homeTownPlot();
  const targetZone = ZONES[zoneId] ? zoneId : hp.zone;
  sceneFade(() => {
    state.scene = "town"; state.zone = targetZone;
    state.home.decorateMode = false; state.home.paveMode = false; selectOwnedItem(null, null);
    const me = state.myPlayer; me.zone = targetZone;
    const spawn = opts.spawn || (targetZone === hp.zone
      ? [hp.gate.gx + hp.gate.dx * 1.2, hp.gate.gy + hp.gate.dy * 1.2]
      : ZONE_META[targetZone].arrival);
    me.x = spawn[0]; me.y = spawn[1]; animOf(me).path = []; destMarker = null;
    view.targetZoom = view.w > 760 ? .8 : .52;
    setBottomNav("town", "home");
    window.TownApp.onExitHome(targetZone);
    if (opts.then) setTimeout(opts.then, 380);
  });
}
function exitHome() { exitHomeTo(homeTownPlot().zone); }
function enterCottage(floor) {
  preloadSceneAssets("cottage");
  if (state.scene === "cottage") { if (floor) enterFloor(floor); return; }
  if (state.scene !== "home") { enterHome(); return; }
  if (!houseItem()) {
    toast("房子还在仓库里，先在布置页把房子摆进院子");
    openDecorate("arrange"); return;
  }
  const targetFloor = floor === 2 ? 2 : 1;
  if (targetFloor === 2 && !floor2State().unlocked) { showFloor2Locked(); return; }
  sceneFade(() => {
    state.scene = "cottage";
    state.home.floor = targetFloor;
    state.home.decorateMode = false; state.home.paveMode = false; selectOwnedItem(null, null);
    refreshCottageBlocked();
    const me = state.myPlayer;
    const spawn = cottageSpawn(), petHome = cottagePetHome();
    me.x = spawn[0]; me.y = spawn[1]; animOf(me).path = []; destMarker = null;
    const pet = state.home.pet;
    pet.x = pet.tx = petHome[0]; pet.y = pet.ty = petHome[1];
    view.targetZoom = cottageZoom();
    setBottomNav("cottage", null);
    sayBubble("me", targetFloor === 2 ? "二楼到啦" : "进屋啦", 3.5);
    window.TownApp.onEnterCottage();
    window.TownApp.onEnterFloor(targetFloor);
  });
}
function exitCottage() {
  if (state.scene !== "cottage") return;
  sceneFade(() => {
    state.scene = "home"; state.home.decorateMode = false; state.home.paveMode = false; selectOwnedItem(null, null);
    HOME_ZONE = makeHomeZone();
    const spec = yardSpec(), me = state.myPlayer;
    const door = houseDoor() || spec.spawn;
    me.x = door[0]; me.y = door[1]; animOf(me).path = []; destMarker = null;
    const pet = state.home.pet;
    pet.x = pet.tx = spec.petHome[0]; pet.y = pet.ty = spec.petHome[1];
    state.home.focus = spec.focus.slice();
    view.targetZoom = homeZoom();
    setBottomNav("home", null);
    window.TownApp.onExitCottage();
  });
}
/* 上下楼：二楼由家园值积分开放，未达标显示进度与赚积分方法 */
function enterFloor(floor) {
  if (state.scene !== "cottage") { enterCottage(floor); return; }
  if (floor === state.home.floor) {
    toast(floor === 2 ? "已经在二楼啦" : "已经在一楼啦"); return;
  }
  if (floor === 2 && !floor2State().unlocked) { showFloor2Locked(); return; }
  sceneFade(() => {
    state.home.floor = floor;
    state.home.decorateMode = false; state.home.paveMode = false; selectOwnedItem(null, null);
    refreshCottageBlocked();
    const me = state.myPlayer, exit = stairExitPos(), petHome = cottagePetHome();
    me.x = exit[0]; me.y = exit[1]; animOf(me).path = []; destMarker = null;
    const pet = state.home.pet;
    pet.x = pet.tx = petHome[0]; pet.y = pet.ty = petHome[1];
    setBottomNav("cottage", null);
    sayBubble("me", floor === 2 ? "二楼到啦" : "回一楼", 3.5);
    window.TownApp.onEnterFloor(floor);
  });
}
function showFloor2Locked() {
  if (visitState) { toast("TA 的二楼还没有开放"); return; }
  const f2 = floor2State();
  showInfo("二楼还差 " + f2.need + " 家园值",
    "家园值 " + f2.points.toLocaleString("en-NZ") + " / " + f2.required.toLocaleString("en-NZ") +
    "。买家具和院子设施、解锁菜地都能涨家园值，达标后二楼自动开放。",
    "去商店涨家园值", () => openDecorate(state.scene === "cottage" ? "furnitureShop" : "yardShop"));
  window.TownApp.onEnterFloor(2);
}
/* 切换规格时，已解锁菜地若只摆在另一规格布局里，在当前布局补一份位置
   （作物状态共享），保证两种院子都能种菜；房子两种规格各有一栋。 */
function syncFarmOnSwitch() {
  const otherKey = isMemberYard() ? "normal" : "member";
  const other = state.home.yardLayouts[otherKey] || [];
  state.home.plots.forEach((pl, i) => {
    if (pl.status === "locked" || pl.status === "invite") return;
    if (farmPlotItem(i)) return;
    if (state.home.yardWarehouse.some(it => it.kind === "farmplot" && it.plotIndex === i)) return;
    const src = other.find(it => it.kind === "farmplot" && it.plotIndex === i);
    /* T244: 只把另一规格里已经拥有的菜地同步过来，不凭空生成菜地 */
    if (!src) return;
    const item = enrichYardItem({ id: "farm-" + i, kind: "farmplot", plotIndex: i,
      x: src ? src.x : 0, y: src ? src.y : 0, rot: src ? src.rot : 0 });
    const spot = yardRectValid(item, item.x, item.y, item.id)
      ? [item.x, item.y] : findYardSpot(item);
    if (spot) { item.x = spot[0]; item.y = spot[1]; yardItems().push(item); }
    else state.home.yardWarehouse.push(item);
  });
}
/* 规格预览切换：地基同为 34×34，普通锁半区 + 默认中式小院 + 室内锁定
   一半（只在屋里显示），会员全开 + 室内面积×2全开 + 风格可选；布局各存一份 */
function switchMembership(membership) {
  if (!["normal", "member"].includes(membership)) return;
  if (state.home.membership === membership) {
    toast(membership === "member"
      ? "这就是会员地基 34×34，整块全开，室内面积是普通 2 倍"
      : "这就是普通地基 34×34，另一半锁定，屋里另一半也锁定");
    return;
  }
  const apply = () => {
    state.home.membership = membership;
    state.home.decorateMode = false; state.home.paveMode = false; selectOwnedItem(null, null);
    normalizeOwnedItems();               // 同步当前规格的院子/家具布局
    syncFarmOnSwitch();                  // 已摆菜地在另一规格也有一份位置
    HOME_ZONE = makeHomeZone();
    refreshCottageBlocked();
    const spec = yardSpec(), me = state.myPlayer;
    if (state.scene === "home") {
      me.x = spec.spawn[0]; me.y = spec.spawn[1]; animOf(me).path = []; destMarker = null;
      const pet = state.home.pet;
      pet.x = pet.tx = spec.petHome[0]; pet.y = pet.ty = spec.petHome[1];
      state.home.focus = spec.focus.slice();
      view.targetZoom = homeZoom();
      snapCamera();
    } else if (state.scene === "cottage") {
      const spawn = cottageSpawn(), petHome = cottagePetHome();
      me.x = spawn[0]; me.y = spawn[1]; animOf(me).path = []; destMarker = null;
      const pet = state.home.pet;
      pet.x = pet.tx = petHome[0]; pet.y = pet.ty = petHome[1];
      view.targetZoom = cottageZoom();
      snapCamera();
    }
    refreshZoneUI();
    toast(membership === "member"
      ? "会员地基全开，室内面积×2全部开放"
      : "普通地基同为 34×34，另一半锁定，屋里可用一半、另一半锁定");
    window.TownApp.onSwitchMembershipPreview(membership);
  };
  if (state.scene === "home" || state.scene === "cottage") sceneFade(apply); else apply();
}
function feedPetWith(foodKey) {
  const pet = state.home.pet;
  if (pet.satiety >= 90) { toast(pet.name + "已经吃得很饱啦"); return; }
  let label = "宠物零食", gain = 30;
  if (foodKey && foodKey !== "snack") {
    const item = state.home.basket.find(b => b.seedKey === foodKey && b.count > 0);
    const seed = SEEDS[foodKey];
    if (item && seed) {
      item.count--;
      if (!item.count) state.home.basket = state.home.basket.filter(b => b.count > 0);
      label = seed.cn;
      gain = foodKey === "strawberry" ? 45 : 35;
    }
  }
  pet.satiety = Math.min(100, pet.satiety + gain);
  pet.tx = state.myPlayer.x + .8; pet.ty = state.myPlayer.y + .8;
  if (state.scene === "cottage") { const ph = cottagePetHome(); pet.tx = ph[0]; pet.ty = ph[1]; }
  refreshHomeUI();
  toast("喂了" + pet.name + "一份" + label + "，饱食度 " + pet.satiety + "%");
  window.TownApp.onFeedPet(pet.satiety);
}
function feedPet(foodKey) {
  const pet = state.home.pet;
  if (pet.satiety >= 90) { toast(pet.name + "已经吃得很饱啦"); return; }
  if (typeof foodKey === "string" && foodKey) { feedPetWith(foodKey); return; }
  const crops = state.home.basket.filter(b => b.count > 0 && SEEDS[b.seedKey]);
  if (!crops.length) { feedPetWith("snack"); return; }
  /* Show food choice modal when user has harvested crops so they can pick what to feed */
  const ov = $("infoOverlay");
  if (!ov) { feedPetWith(crops[0].seedKey); return; }
  $("infoTitle").textContent = "选择喂给" + pet.name + "的食物";
  const body = $("infoBody");
  body.innerHTML = "";
  const p = document.createElement("p");
  p.textContent = pet.name + "当前饱食度 " + pet.satiety + "%，选一种食物喂它吧：";
  body.appendChild(p);
  const row = document.createElement("div");
  row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-top:10px";
  crops.forEach(b => {
    const s = SEEDS[b.seedKey];
    const gain = b.seedKey === "strawberry" ? 45 : 35;
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "btn primary";
    btn.textContent = s.cn + " ×" + b.count + " (+" + gain + "%)";
    btn.onclick = () => { closeOverlay("infoOverlay"); feedPetWith(b.seedKey); };
    row.appendChild(btn);
  });
  const snackBtn = document.createElement("button");
  snackBtn.type = "button"; snackBtn.className = "btn";
  snackBtn.textContent = "宠物零食 (+30%)";
  snackBtn.onclick = () => { closeOverlay("infoOverlay"); feedPetWith("snack"); };
  row.appendChild(snackBtn);
  body.appendChild(row);
  const act = $("infoAct");
  if (act) { act.textContent = "取消"; act.onclick = () => closeOverlay("infoOverlay"); }
  openOverlay("infoOverlay");
}
function harvestPlot(i) {
  const pl = state.home.plots[i];
  if (!pl || pl.status !== "mature") return;
  const seed = SEEDS[pl.seedKey] || SEEDS.strawberry;
  const finish = r => {
    if (r && Array.isArray(r.basket)) state.home.basket = r.basket;
    else {
      const item = state.home.basket.find(b => b.seedKey === pl.seedKey);
      if (item) item.count += seed.yield;
      else state.home.basket.push({ seedKey: pl.seedKey, count: seed.yield });
    }
    state.home.plots[i] = { status: "empty" };
    state.home.stars += 1;
    refreshHomeUI();
    const got = (r && r.qty_gained) || seed.yield;
    toast("收获 " + seed.word + " ×" + got + "，进菜篮啦 · 星星 +1");
    sayBubble("me", seed.word + "!", 4);
    window.TownApp.onHarvest(i, pl.seedKey);
  };
  if (typeof window.TownApp.onYardHarvest === "function") {
    window.TownApp.onYardHarvest(i, finish, () => refreshHomeUI());
    return;
  }
  finish(null);
}
function waterPlot(i) {
  const pl = state.home.plots[i];
  if (!pl || pl.status !== "growing") return;
  pl.thirsty = false;
  pl.readyAt = Math.max(Date.now() + 3000, (pl.readyAt || Date.now()) - 20000);
  refreshHomeUI();
  toast("浇好啦，" + (SEEDS[pl.seedKey] || SEEDS.strawberry).cn + "长得更快了");
  window.TownApp.onWater(i);
}
function checkCoinsNotBlocked() {
  if (state.pointsBlocked) {
    toast("该账号金币受限，暂时不能使用金币");
    return false;
  }
  return true;
}
function plantSeed(seedKey) {
  const i = state.home.seedPlotIndex;
  const seed = SEEDS[seedKey];
  if (i == null || !seed || state.home.plots[i].status !== "empty") {
    toast("先点一块空地，再选种子种下"); return;
  }
  if (!checkCoinsNotBlocked()) return;
  if (seed.member && !isMemberYard()) { openMembership("member-crop"); return; }
  const freeUsable = !seed.member && t254bFreeSeeds > 0;
  if (state.coins < seed.price && !((freeUsable || t259OwnedSeed(seedKey) > 0) && typeof window.TownApp.onYardPlant === "function")) { toast("金币不够啦，先卖菜篮或去学习赚金币"); return; }
  const finish = r => {
    t254bSetFreeSeeds(r);
    if (r && r.points != null && Number.isFinite(+r.points)) state.coins = +r.points;
    else state.coins = Math.max(0, state.coins - seed.price);
    const readyMs = (r && r.ready_at) ? Date.parse(r.ready_at) : (Date.now() + seed.growSec * 1000);
    state.home.plots[i] = { status: "growing", seedKey, thirsty: false, readyAt: readyMs };
    closeOverlay("seedOverlay");
    const fc = farmCenter(); focusHome(fc[0], fc[1]); refreshZoneUI();
    toast("种下 " + seed.word + "（" + seed.cn + "），" + t254cRemain(seed.growSec) + "后成熟" + (r && r.price === 0 && r.used_seed_inventory ? " · 已使用种子袋里的种子" : r && r.price === 0 && r.free_seeds != null ? " · 已使用免费种子包" : ""));
    sayBubble("me", seed.word, 4);
    window.TownApp.onPlant(seedKey, i);
  };
  if (typeof window.TownApp.onYardPlant === "function") {
    window.TownApp.onYardPlant(i, seedKey, finish, () => refreshZoneUI());
    return;
  }
  finish(null);
}
function sellBasket() {
  if (!basketCount()) { toast("菜篮是空的，先收获一点作物吧"); return; }
  if (!checkCoinsNotBlocked()) return;
  if (typeof window.TownApp.onYardSellBasket === "function") {
    window.TownApp.onYardSellBasket(r => {
      if (r && r.points != null && Number.isFinite(+r.points)) state.coins = +r.points;
      state.home.basket = [];
      refreshZoneUI(); buildSeedPanel();
      toast("卖出 " + ((r && r.sold_count) || 0) + " 份作物，金币 +" + ((r && r.earned) || 0));
      window.TownApp.onSellBasket((r && r.earned) || 0, (r && r.sold_count) || 0);
    }, () => { refreshZoneUI(); buildSeedPanel(); });
    return;
  }
  const value = basketValue(), count = basketCount();
  state.coins += value; state.home.basket = [];
  refreshZoneUI(); buildSeedPanel();
  toast("卖出 " + count + " 份作物，金币 +" + value);
  window.TownApp.onSellBasket(value, count);
}
function unlockPlot(i) {
  const pl = state.home.plots[i];
  if (!pl || pl.status !== "locked") return;
  if (state.home.stars < pl.requiredStars) {
    showInfo("这块地还差 " + (pl.requiredStars - state.home.stars) + " 星",
      "现在 " + state.home.stars + " 星 / 需要 " + pl.requiredStars + " 星。收获作物 +1 星，去学习中心完成练习、回访邻居也能赚星。",
      "知道了", () => {});
    return;
  }
  const before = floor2State().unlocked;
  state.home.plots[i] = { status: "empty" };
  ensureFarmWarehouse();
  refreshHomeBlocked(); refreshHomeUI(); checkFloor2Unlock(before);
  toast("新菜地解锁啦，已进仓库，去布置页摆进院子任意位置");
  window.TownApp.onUnlockPlot(i);
}
function claimInvitePlot(i) {
  const pl = state.home.plots[i];
  if (!pl || pl.status !== "invite") return;
  if (state.home.invitedFriends < (pl.requiredInvites || 1)) { openInvite(i); return; }
  const before = floor2State().unlocked;
  state.home.plots[i] = { status: "empty" };
  ensureFarmWarehouse();
  refreshHomeBlocked(); refreshHomeUI(); checkFloor2Unlock(before);
  toast("邀请菜地开好啦，已进仓库，去布置页摆进院子任意位置");
  window.TownApp.onClaimInvitePlot(i);
}
function homePlotAction(i, fromCanvas) {
  const pl = state.home.plots[i], r = farmPlotRect(i);
  if (!r) {                              // 还在仓库/未解锁：去布置页摆放或解锁
    if (pl.status === "locked") unlockPlot(i);
    else if (pl.status === "invite") {
      if (state.home.invitedFriends >= (pl.requiredInvites || 1)) claimInvitePlot(i);
      else openInvite(i);
    } else { toast("这块菜地在仓库里，先摆进院子再种菜"); openDecorate("arrange"); }
    return;
  }
  if (!fromCanvas) focusHome(r.x + r.w / 2, r.y + r.h / 2);
  walkNear(r.x + r.w / 2, r.y + r.h + .8);
  if (pl.status === "mature") harvestPlot(i);
  else if (pl.status === "growing") {
    if (pl.thirsty) waterPlot(i);
    else toast((SEEDS[pl.seedKey] || SEEDS.strawberry).word + " 生长中，还剩 " + t254cRemain(plotRemainingSec(pl)));
  } else if (pl.status === "empty") openSeedPanel(i);
  else if (pl.status === "locked") unlockPlot(i);
  else if (pl.status === "invite") {
    if (state.home.invitedFriends >= (pl.requiredInvites || 1)) claimInvitePlot(i);
    else { openInvite(i); window.TownApp.onInviteExpand(i); }
  }
}
function speakWord(word) {
  if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = "en-NZ"; u.rate = .82;
    window.speechSynthesis.speak(u);
  } else toast("发音：" + word + "（真实音频待接入）");
  window.TownApp.onPronounce(word);
}
var t254bFreeSeeds = 0;
var t259Seeds = {};
var t259SeedUser = null;
function t259OwnedSeed(key) {
  const u = window.appState && window.appState.currentUser;
  return u && t259SeedUser === u.id ? Math.max(0, +t259Seeds[key] || 0) : 0;
}
window.t254bSetFreeSeeds = t254bSetFreeSeeds;
function t254bSetFreeSeeds(d) {
  if (d && d.ok !== false && d.free_seeds != null) t254bFreeSeeds = Math.max(0, +d.free_seeds || 0);
  if (d && d.ok !== false && d.seed_inventory) {
    const u = window.appState && window.appState.currentUser;
    t259SeedUser = u ? u.id : null;
    t259Seeds = d.seed_inventory;
  }
}
function buildSeedPanel() {
  const bar = $("basketBar"); bar.innerHTML = "";
  const wrap = document.createElement("div"); wrap.className = "basketBar";
  const grow = document.createElement("div"); grow.className = "grow";
  const b = document.createElement("b");
  b.textContent = "菜篮 " + basketCount() + " 份" + (basketCount() ? " · 可卖 " + basketValue() + " 金币" : "");
  const s = document.createElement("span");
  s.textContent = state.home.basket.length
    ? state.home.basket.map(x => (SEEDS[x.seedKey] || {}).cn + "×" + x.count).join("、") +
      (basketCount() >= 3 ? " · 已含 +10% 新鲜奖励" : " · 满 3 份 +10%")
    : "收获的作物会放进这里，一键卖出换金币";
  grow.append(b, s);
  const sell = document.createElement("button");
  sell.className = "sellBtn"; sell.textContent = "一键卖出"; sell.disabled = !basketCount();
  sell.addEventListener("click", sellBasket);
  wrap.append(grow, sell); bar.appendChild(wrap);
  const ownedSeeds = Object.keys(SEEDS).filter(k => t259OwnedSeed(k) > 0);
  if (ownedSeeds.length && window.appState && window.appState.currentUser) {
    const seedBag = document.createElement("div");
    seedBag.id = "t259SeedBag";
    seedBag.style.cssText = "padding:6px 0;font-size:13px;font-weight:600";
    seedBag.textContent = "种子袋：" + ownedSeeds.map(k => (SEEDS[k] || {}).cn + " ×" + t259OwnedSeed(k)).join("、");
    bar.appendChild(seedBag);
  }
  const grid = $("seedGrid"); grid.innerHTML = "";
  const seedEntries = Object.entries(SEEDS).sort((x, y) => (x[1].member ? 1 : 0) - (y[1].member ? 1 : 0) || x[1].growSec - y[1].growSec);
  const seedSection = (text, cls) => { const h = document.createElement("div"); h.className = "seedSection " + cls; h.textContent = text; grid.appendChild(h); };
  seedSection("普通作物", "regular");
  seedEntries.forEach(([key, seed], idx) => {
    if (seed.member && idx > 0 && !seedEntries[idx - 1][1].member) seedSection("会员作物 · 会员专享，收获金币更高", "member");
    const locked = !!seed.member && !isMemberYard();
    const card = document.createElement("div"); card.className = "seedCard" + (seed.member ? " memberSeed" : "") + (locked ? " locked" : "");
    card.dataset.seed = key;
    card.setAttribute("role", "button"); card.tabIndex = 0;
    const pron = document.createElement("button");
    pron.className = "pronBtn"; pron.title = "听发音";
    pron.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
    pron.setAttribute("aria-label", "听 " + seed.word + " 发音");
    pron.addEventListener("click", e => { e.stopPropagation(); speakWord(seed.word); });
    const fruit = document.createElement("div"); fruit.className = "seedFruit";
    const fruitImg = document.createElement("img");
    fruitImg.src = kitSrc("crop-" + (seed.sprite || key) + (seed.customArt ? "-seed" : "")); fruitImg.alt = seed.cn; fruitImg.loading = "lazy";
    fruit.appendChild(fruitImg);
    const word = document.createElement("span"); word.className = "word"; word.textContent = seed.word;
    const cn = document.createElement("span"); cn.className = "cn"; cn.textContent = seed.cn;
    if (seed.member) { const badge = document.createElement("span"); badge.className = "memberBadge"; badge.textContent = "会员"; cn.after(badge); }
    const meta = document.createElement("div"); meta.className = "meta";
    meta.textContent = "生长 " + t254cRemain(seed.growSec) + " · 收获 ×" + seed.yield + " · 卖价 " + seed.sell + "/份" + (seed.overnight ? " · 隔夜作物，晚收也不枯萎" : "");
    const price = document.createElement("div"); price.className = "price";
    const freeOk = !seed.member && t254bFreeSeeds > 0;
    const costText = locked ? "🔒 会员作物 · 开通会员解锁"
      : t259OwnedSeed(key) > 0 && typeof window.TownApp.onYardPlant === "function"
      ? "使用种子袋 · 已有 " + t259OwnedSeed(key) + " 颗"
      : freeOk && typeof window.TownApp.onYardPlant === "function"
      ? "免费 · 种子包剩 " + t254bFreeSeeds + " 次" : (t250Price("seed", key) == null ? "价格读取中…" : t250Price("seed", key) + " 金币");
    price.textContent = state.home.seedPlotIndex == null ? "点空地后选种 · " + costText
      : "种下 · " + costText;
    card.append(pron, fruit, word, cn, meta, price);
    card.addEventListener("click", () => locked ? openMembership("member-crop") : plantSeed(key));
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") (locked ? openMembership("member-crop") : plantSeed(key)); });
    grid.appendChild(card);
  });
}
function openSeedPanel(plotIndex) {
  t250LoadAndRender();
  exitPaveMode(false);
  state.home.seedPlotIndex = plotIndex == null ? null : plotIndex;
  $("seedTitle").textContent = plotIndex == null ? "菜篮与单词种子" : "选一颗单词种子种下";
  buildSeedPanel(); openOverlay("seedOverlay");
  window.TownApp.onOpenSeedPanel(state.home.seedPlotIndex);
  const seedSb = window.sb || window.supabaseClient;
  if (window.appState && window.appState.currentUser && window.appState.currentUser.id && seedSb && typeof seedSb.rpc === "function") {
    Promise.resolve(seedSb.rpc("town_yard_signin_status", {})).then(r => {
      if (!r || r.error) return;
      const d = r.data;
      t254bSetFreeSeeds(d);
      const ov = $("seedOverlay");
      if (ov && ov.classList.contains("open")) buildSeedPanel();
    }).catch(() => {});
  }
}
function buildVisitors() {
  rootEl.querySelectorAll("#visitorTabs button").forEach(b =>
    b.classList.toggle("active", b.dataset.vtab === state.home.visitorTab));
  const body = $("visitorBody"); body.innerHTML = "";
  if (state.home.visitorTab === "visitors") {
    if (!state.home.visitors.length) {
      body.innerHTML = '<p class="ruleNote">还没有访客来过，去小镇中心打个招呼吧。</p>'; return;
    }
    state.home.visitors.forEach(v => {
      const vName = (v.name && String(v.name).trim()) || "邻居";
      body.appendChild(listRow(vName[0], v.outfit || "#58b368",
        vName + (v.unread ? " · 新留言" : ""), v.badge || "",
        v.time + " · " + v.message, "回访", () => {
          closeOverlay("visitorOverlay");
          const pl = state.players.find(p => p.id === v.id);
          const zoneId = pl ? pl.zone : v.zone;
          exitHomeTo(zoneId, { then: () => {
            if (pl) walkNear(pl.x, pl.y);
            toast("去回访 " + v.name + " 啦");
          } });
          window.TownApp.onVisitBack(v.id);
        }, charSpriteSrc(v.outfit)));
    });
  } else {
    const tip = document.createElement("p"); tip.className = "ruleNote";
    tip.style.margin = "0 2px 11px";
    tip.textContent = "邀请好友来小镇安家，你们各得一块新菜地 + 200 金币。已邀请 " +
      state.home.invitedFriends + " 位好友。";
    body.appendChild(tip);
    body.appendChild(listRow("邀", "#e85d8a", "邀请好友开菜地", "",
      "菜园里有 4 块邀请地，邀得越多开得越多", "去邀请", () => {
        closeOverlay("visitorOverlay"); openInvite(null);
      }, kitSrc("prop-invite")));
    state.players.forEach(pl => {
      body.appendChild(listRow(pl.name[0] || "?", pl.outfit, pl.name, pl.badge,
        "在" + (ZONE_META[pl.zone] ? ZONE_META[pl.zone].name : "小镇") + "逛街", "去找他", () => {
          closeOverlay("visitorOverlay");
          exitHomeTo(pl.zone, { then: () => { walkNear(pl.x, pl.y); toast("去和 " + pl.name + " 打个招呼吧"); } });
        }, charSpriteSrc(pl.outfit)));
    });
  }
}
function openVisitors(tab) {
  exitPaveMode(false);
  state.home.visitorTab = tab || "visitors";
  buildVisitors(); openOverlay("visitorOverlay");
  if (state.home.visitorTab === "visitors") {
    state.home.visitors.forEach(v => v.unread = false);
    renderToday();
  }
  window.TownApp.onOpenVisitors(state.home.visitorTab);
}
/* ---------------- 布置 / 商店 / 市场 / 邀请 ---------------- */
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};
const rectsOverlap = (a, b, pad) => {
  const p = pad || 0;
  return a.x < b.x + b.w + p && a.x + a.w + p > b.x &&
         a.y < b.y + b.h + p && a.y + a.h + p > b.y;
};
function yardRectValid(it, x, y, ignoreId) {
  const spec = yardSpec(), Y = spec.yard, U = spec.usable;
  const rect = { x, y, w: it.w, h: it.d };
  /* 普通只能摆可用半区，会员整块地基全开 */
  if (x < U.x + .25 || y < U.y + .25 || x + it.w > U.x + U.w - .25 || y + it.d > U.y + U.h - .25)
    return false;
  /* 院门通道保持畅通：门内一小块不摆东西 */
  if (rectsOverlap(rect, { x: Y.x, y: spec.walkY - .85, w: 1.7, h: 1.7 }, 0)) return false;
  /* 风格装饰（树/池塘/灯笼等）是院子的一部分，不与布置物品重叠 */
  if (themeDecorBlockers().some(r => rectsOverlap(rect, r, .04))) return false;
  return !yardItems().some(other => other.id !== ignoreId &&
    it.kind !== "picnic" && it.kind !== "lights" &&
    other.kind !== "picnic" && other.kind !== "lights" &&
    rectsOverlap(rect, { x: other.x, y: other.y, w: other.w, h: other.d }, .08));
}
function yardRectReason(it, x, y, ignoreId) {
  const spec = yardSpec(), Y = spec.yard, U = spec.usable;
  const rect = { x, y, w: it.w, h: it.d };
  if (x < U.x + .25 || y < U.y + .25 || x + it.w > U.x + U.w - .25 || y + it.d > U.y + U.h - .25)
    return "超出院子可用范围，往里面挪一点吧";
  if (rectsOverlap(rect, { x: Y.x, y: spec.walkY - .85, w: 1.7, h: 1.7 }, 0))
    return "院门通道不能挡住，换个位置吧";
  if (themeDecorBlockers().some(r => rectsOverlap(rect, r, .04)))
    return "这里有风格装饰（树/水景等），换个空位吧";
  const hit = yardItems().find(other => other.id !== ignoreId &&
    it.kind !== "picnic" && it.kind !== "lights" &&
    other.kind !== "picnic" && other.kind !== "lights" &&
    rectsOverlap(rect, { x: other.x, y: other.y, w: other.w, h: other.d }, .08));
  if (hit) return "这里被「" + (hit.name || "其他设施") + "」挡住了，换个位置吧";
  return null;
}
function furnitureRectReason(f, x, y, floor, ignoreId) {
  const room = roomRect(), rect = { x, y, w: f.w, h: f.d }, U = room.usable;
  const backPad = f.kind === "rug" ? 0.9 : 1.45;
  if (x < U.x + backPad || y < U.y + backPad || x + f.w > U.x + U.w - .7 || y + f.d > U.y + U.h - .7)
    return "离墙边太近了，往房间里面挪一点吧";
  if (rectsOverlap(rect, stairRect(), f.kind === "rug" ? 1.4 : .55))
    return "楼梯附近不能放家具，换个位置吧";
  if (f.kind !== "rug" && rectsOverlap(rect, { x: U.x, y: U.y + U.h - 4.8, w: 4.8, h: 4.8 }, 0))
    return "房门通道不能挡住，换个位置吧";
  const hit = state.home.furniture.find(other => other.id !== ignoreId &&
    other.floor === floor && f.kind !== "rug" && other.kind !== "rug" &&
    rectsOverlap(rect, { x: other.x, y: other.y, w: other.w, h: other.d }, .35));
  if (hit) return "这里被「" + (hit.name || "其他家具") + "」挡住了，换个位置吧";
  return null;
}
function furnitureRectValid(f, x, y, floor, ignoreId) {
  return !furnitureRectReason(f, x, y, floor, ignoreId);
}

/* 旧存档里自动摆放留下的重叠：加载时把后放的一件挪到最近空位 */
function repairYardOverlaps() {
  const layouts = state.home.yardLayouts || {};
  const current = state.home.membership;
  Object.keys(layouts).forEach(key => {
    const list = layouts[key];
    if (!Array.isArray(list)) return;
    state.home.membership = key;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (!it || it.kind === "house" || it.kind === "farmplot") continue;
      const hit = list.some((o, j) => j < i && o && o.kind !== "house" && o.kind !== "farmplot" &&
        rectsOverlap({ x: it.x, y: it.y, w: it.w, h: it.d }, { x: o.x, y: o.y, w: o.w, h: o.d }, 1.2));
      if (!hit) continue;
      const spot = findYardSpot(it);
      if (spot) { it.x = spot[0]; it.y = spot[1]; }
    }
  });
  state.home.membership = current;
}
function repairFurnitureOnActors() {
  const layouts = state.home.furnitureLayouts || {};
  const spawn = cottageSpawn();
  Object.values(layouts).forEach(list => {
    if (!Array.isArray(list)) return;
    list.forEach((f, i) => {
      if (!f || f.kind === "rug") return;
      const floor = f.floor === 2 ? 2 : 1;
      /* t251i: 读取存档时只挪真正重叠的家具。之前按「离人物一格内」和精灵外接框（含透明边角）判断，
         而且加载时场景还在小镇、人物坐标不是小屋里的位置，导致没重叠的沙发/钢琴每次刷新都被挪走。 */
      const rect = { x: f.x, y: f.y, w: f.w, h: f.d };
      const hitOther = list.some((o, j) => j < i && o && o.kind !== "rug" && (o.floor === 2 ? 2 : 1) === floor &&
        rectsOverlap(rect, { x: o.x, y: o.y, w: o.w, h: o.d }, 0));
      const spawn = cottageSpawn();
      const onSpawn = spawn[0] > f.x && spawn[0] < f.x + f.w && spawn[1] > f.y && spawn[1] < f.y + f.d;
      if (!hitOther && !onSpawn) return;
      const spot = findFurnitureSpot(f, floor);
      if (spot) { f.x = spot[0]; f.y = spot[1]; }
    });
  });
}

function findYardSpot(it) {
  const U = yardSpec().usable;
  const tx = U.x + U.w / 2 - it.w / 2, ty = U.y + U.h / 2 + 1.5 - it.d / 2;
  const others = yardItems().filter(o => o.id !== it.id);
  for (const pad of [2.2, 1.4, .85, .35]) {
    let best = null, bestScore = Infinity;
    for (let y = U.y + .5; y + it.d <= U.y + U.h - .3; y += .5)
      for (let x = U.x + .5; x + it.w <= U.x + U.w - .3; x += .5) {
        if (!yardRectValid(it, x, y, it.id)) continue;
        const rect = { x, y, w: it.w, h: it.d };
        if (others.some(o => rectsOverlap(rect, { x: o.x, y: o.y, w: o.w, h: o.d }, Math.max(pad, 1.6)))) continue;
        const score = Math.hypot(x - tx, y - ty);
        if (score < bestScore) { bestScore = score; best = [x, y]; }
      }
    if (best) return best;
  }
  return null;
}

/* t251h: 自动摆放按精灵可视范围判断，不只看占地。钢琴掀开的琴盖会向上伸出占地。 */
const FURN_DRAW_W = { sofa:176, tv:154, table:108, dining:158, kitchen:170, bed:182, wardrobe:136, mirror:98, bookshelf:122, desk:122, chair:82, piano:190, plant:76, lamp:60, cattree:100, toybox:94, cushion:92, sidetable:82, shelf:122 };
const FURN_DRAW_RATIO = { sofa:355/376, tv:406/322, table:289/319, dining:402/366, kitchen:375/377, bed:349/387, wardrobe:440/315, mirror:417/263, bookshelf:440/281, desk:435/360, chair:369/356, piano:440/368, plant:397/273, lamp:415/190, cattree:423/317, toybox:300/374, cushion:286/358, sidetable:407/245, shelf:412/336 };
function screenBoxesOverlap(a, b, gap) {
  const g = gap || 0;
  return a.l < b.r + g && a.r + g > b.l && a.t < b.b + g && a.b + g > b.t;
}
function furnitureScreenBox(f, x, y) {
  const w = f.w, d = f.d;
  const cx = x + w / 2, cy = y + d / 2;
  const width = FURN_DRAW_W[f.kind];
  if (!width) {
    const pts = [P(x, y), P(x + w, y), P(x, y + d), P(x + w, y + d)];
    return { l: Math.min(...pts.map(p => p.x)), r: Math.max(...pts.map(p => p.x)), t: Math.min(...pts.map(p => p.y)), b: Math.max(...pts.map(p => p.y)) };
  }
  const name = "furn-" + f.kind;
  const img = clayImg[name];
  const ratio = (img && img.naturalWidth) ? img.naturalHeight / img.naturalWidth : (FURN_DRAW_RATIO[f.kind] || 1);
  const h = width * ratio;
  const gy = cy + (w + d) * 0.18;
  const p = P(cx, gy);
  return { l: p.x - width / 2, r: p.x + width / 2, t: p.y - h, b: p.y + 4 };
}
function actorScreenBox(x, y, halfW, up) {
  const p = P(x, y);
  return { l: p.x - halfW, r: p.x + halfW, t: p.y - up, b: p.y + 8 };
}
function furnitureTooCloseToActors(f, x, y) {
  if (f.kind === "rug") return false;
  const box = furnitureScreenBox(f, x, y);
  const spawn = cottageSpawn();
  const me = state.myPlayer;
  const px = (state.scene === "cottage" && me && Number.isFinite(me.x)) ? me.x : spawn[0];
  const py = (state.scene === "cottage" && me && Number.isFinite(me.y)) ? me.y : spawn[1];
  const gap = 36; /* 约一格 */
  if (screenBoxesOverlap(box, actorScreenBox(px, py, 30, 86), gap)) return true;
  if (screenBoxesOverlap(box, actorScreenBox(spawn[0], spawn[1], 30, 86), gap)) return true;
  const petNow = state.home.pet;
  if (hasYardPet() && petNow && Number.isFinite(petNow.x) && screenBoxesOverlap(box, actorScreenBox(petNow.x, petNow.y, 26, 64), 28)) return true;
  const petHome = cottagePetHome();
  if (hasYardPet() && screenBoxesOverlap(box, actorScreenBox(petHome[0], petHome[1], 26, 64), 28)) return true;
  return false;
}
function furnitureVisualHitsOther(f, x, y, floor) {
  if (f.kind === "rug") return false;
  const box = furnitureScreenBox(f, x, y);
  return state.home.furniture.some(o => o.id !== f.id && o.floor === floor && o.kind !== "rug" &&
    screenBoxesOverlap(box, furnitureScreenBox(o, o.x, o.y), 6));
}

function findFurnitureSpot(f, floor) {
  const U = roomRect().usable;
  const others = state.home.furniture.filter(o => o.id !== f.id && o.floor === floor);
  const cxTarget = U.x + U.w * .55, cyTarget = U.y + U.h * .55;
  for (const pad of [1.2, .55, .12]) {
    let best = null, bestScore = -Infinity;
    for (let y = U.y + 1.0; y + f.d <= U.y + U.h - .7; y += .5)
      for (let x = U.x + 1.0; x + f.w <= U.x + U.w - .7; x += .5) {
        if (!furnitureRectValid(f, x, y, floor, f.id)) continue;
        const rect = { x, y, w: f.w, h: f.d };
        if (others.some(o => o.kind !== "rug" && f.kind !== "rug" && rectsOverlap(rect, { x: o.x, y: o.y, w: o.w, h: o.d }, Math.max(pad, .45)))) continue;
        if (furnitureVisualHitsOther(f, x, y, floor)) continue;
        if (furnitureTooCloseToActors(f, x, y)) continue;
        let minDist = 99;
        others.forEach(o => {
          const d = Math.hypot((x + f.w / 2) - (o.x + o.w / 2), (y + f.d / 2) - (o.y + o.d / 2));
          if (d < minDist) minDist = d;
        });
        const distCenter = Math.hypot((x + f.w / 2) - cxTarget, (y + f.d / 2) - cyTarget);
        const score = minDist * 3 - distCenter * .35;
        if (score > bestScore) { bestScore = score; best = [x, y]; }
      }
    if (best) return best;
  }
  return null;
}
function enterArrangeMode(type, item) {
  state.home.paveMode = false;
  state.home.decorateMode = true;
  if (item) selectOwnedItem(type, item);
  closeOverlay("decorateOverlay");
  refreshHomeUI();
  toast(item ? "已选中「" + item.name + "」，拖动它换位置"
             : state.scene === "cottage" ? "布置模式：拖动家具摆放，点选后可旋转/收回"
             : "布置模式：房子、菜地、设施、树木都能拖动，点选后可旋转/收回");
  window.TownApp.onDecorate("arrange-start", item || null);
}
function exitArrangeMode() {
  state.home.decorateMode = false;
  selectOwnedItem(null, null);
  refreshHomeBlocked(); refreshCottageBlocked(); refreshHomeUI();
  toast(state.scene === "cottage" ? "布置完成，房间按你的想法摆好啦" : "布置完成，院子按你的想法摆好啦");
  window.TownApp.onDecorate("arrange-end", null);
}
const SYMMETRIC_ROT_KINDS = new Set([
  "hottub", "yardlamp", "goldlamp", "stonelantern", "marblefountain",
  "firepit", "birdbath", "flowerbed", "plant", "lamp", "cattree",
  "snowman", "pumpkin", "wishtree", "table", "umbrella"
]);
function rotateSelected() {
  const sel = state.home.selectedItem, item = selectedOwnedItem();
  if (!item) { toast("先点选一件物品再旋转"); return; }
  if (SYMMETRIC_ROT_KINDS.has(item.kind) && Math.abs((item.w || 1) - (item.d || 1)) < 0.05) {
    toast("「" + item.name + "」四面朝向一致，无需旋转");
    return;
  }
  const cx = item.x + item.w / 2, cy = item.y + item.d / 2;
  const oldRot = item.rot;
  item.rot = oldRot ? 0 : 1;
  if (sel.type === "yard") enrichYardItem(item); else enrichFurniture(item);
  const nx = Math.round((cx - item.w / 2) * 2) / 2, ny = Math.round((cy - item.d / 2) * 2) / 2;
  const ok = sel.type === "yard" ? yardRectValid(item, nx, ny, item.id)
    : furnitureRectValid(item, nx, ny, item.floor, item.id);
  if (!ok) {
    item.rot = oldRot;
    if (sel.type === "yard") enrichYardItem(item); else enrichFurniture(item);
    toast("这里转不开，换个位置再试"); return;
  }
  item.x = nx; item.y = ny;
  refreshHomeBlocked(); refreshCottageBlocked(); refreshHomeUI();
  toast("「" + item.name + "」转好啦");
  if (sel.type === "yard") {
    window.TownApp.onRotateYardItem(item);
    window.TownApp.onMoveItem(item.id, item.x, item.y, item.rot, item);
  } else window.TownApp.onRotateFurniture(item);
  window.TownApp.onDecorate("rotate", item);
}
function storeSelected() {
  const sel = state.home.selectedItem, item = selectedOwnedItem();
  if (!item) { toast("先点选一件物品再收回"); return; }
  if (sel.type === "yard") {
    state.home.yardLayouts[state.home.membership] =
      yardItems().filter(it => it.id !== item.id);
    state.home.yardWarehouse.push(item);
    refreshHomeBlocked();
    window.TownApp.onStoreYardItem(item);
  } else {
    state.home.furnitureLayouts[state.home.membership] =
      state.home.furniture.filter(f => f.id !== item.id);
    syncFurnitureLayout();
    state.home.furnitureWarehouse.push(item);
    refreshCottageBlocked();
    window.TownApp.onStoreFurniture(item);
  }
  selectOwnedItem(null, null);
  refreshHomeUI();
  toast("「" + item.name + "」收回仓库啦");
  window.TownApp.onDecorate("store", item);
}
function t268Price(type, item) {
  const p = t250Price(type, item.kind);
  return p == null && item.memberOnly ? item.price : p;
}
function buyYardItem(catItem) {
  if (catItem.memberOnly && !isMemberYard()) { openMembership("yard-item:" + catItem.kind); return; }
  if (!checkCoinsNotBlocked()) return;
  const currentPrice = t268Price("yard", catItem);
  if (currentPrice == null) { toast("商店价格尚未读取，请稍后重试"); t250LoadAndRender(); return; }
  catItem.price = currentPrice;
  if (state.coins < catItem.price) { toast("金币不够啦，先卖菜篮或去市场卖点东西"); return; }
  const finish = r => {
    if (r && r.points != null && Number.isFinite(+r.points)) state.coins = +r.points;
    else state.coins = Math.max(0, state.coins - catItem.price);
    const before = floor2State().unlocked;
    const item = enrichYardItem({ id: (r && r.item_id) || ("y-" + Date.now()), kind: catItem.kind });
    state.home.yardWarehouse.push(item);
    refreshZoneUI(); buildDecorate(); checkFloor2Unlock(before);
    toast("买下「" + item.name + "」进仓库，家园值 +" + item.value + "，去布置页摆放吧");
    window.TownApp.onBuyYardItem(item);
  };
  if (typeof window.TownApp.onYardBuyCatalog === "function") {
    window.TownApp.onYardBuyCatalog("yard", catItem.kind, finish, () => refreshZoneUI());
    return;
  }
  finish(null);
}
function buyFurniture(catItem) {
  if (catItem.memberOnly && !isMemberYard()) { openMembership("furniture-item:" + catItem.kind); return; }
  if (!checkCoinsNotBlocked()) return;
  const currentPrice = t268Price("furniture", catItem);
  if (currentPrice == null) { toast("商店价格尚未读取，请稍后重试"); t250LoadAndRender(); return; }
  catItem.price = currentPrice;
  if (state.coins < catItem.price) { toast("金币不够啦，先卖菜篮或去市场卖点东西"); return; }
  const finish = r => {
    if (r && r.points != null && Number.isFinite(+r.points)) state.coins = +r.points;
    else state.coins = Math.max(0, state.coins - catItem.price);
    const before = floor2State().unlocked;
    const item = enrichFurniture({ id: (r && r.item_id) || ("f-" + Date.now()), kind: catItem.kind,
                                   floor: state.scene === "cottage" ? state.home.floor : 1 });
    state.home.furnitureWarehouse.push(item);
    refreshZoneUI(); buildDecorate(); checkFloor2Unlock(before);
    toast("买下「" + item.name + "」进仓库，家园值 +" + item.value + "，去布置页摆放吧");
    window.TownApp.onBuyFurniture(item);
    window.TownApp.onDecorate("buy", item);
  };
  if (typeof window.TownApp.onYardBuyCatalog === "function") {
    window.TownApp.onYardBuyCatalog("furniture", catItem.kind, finish, () => refreshZoneUI());
    return;
  }
  finish(null);
}
function placeYardFromWarehouse(id) {
  const idx = state.home.yardWarehouse.findIndex(it => it.id === id);
  if (idx < 0) return;
  const item = enrichYardItem(state.home.yardWarehouse[idx]);
  if (item.kind === "house" && houseItem()) {
    toast("院子里已经有房子啦，先把那栋收回仓库"); return;
  }
  if (item.kind === "farmplot" && farmPlotItem(item.plotIndex)) {
    toast("这块菜地已经摆在院子里啦"); return;
  }
  if (state.scene !== "home") { toast("先回院子再摆放院子设施"); return; }
  const spot = findYardSpot(item);
  if (!spot) { toast("院子摆不下啦，先收回一件设施"); return; }
  state.home.yardWarehouse.splice(idx, 1);
  item.x = spot[0]; item.y = spot[1];
  if (item.kind === "farmplot") {
    const pi = Math.max(0, Math.min(11, Math.floor(+item.plotIndex) || 0));
    item.plotIndex = pi;
    if (!state.home.plots[pi] || state.home.plots[pi].status === "locked" || state.home.plots[pi].status === "invite") {
      state.home.plots[pi] = { status: "empty" };
    }
  }
  yardItems().push(item);
  refreshHomeBlocked();
  focusHome(item.x + item.w / 2, item.y + item.d / 2);
  enterArrangeMode("yard", item);
  toast("「" + item.name + "」摆进院子啦，拖到喜欢的位置");
  window.TownApp.onPlaceYardItem(item);
  window.TownApp.onMoveItem(item.id, item.x, item.y, item.rot, item);
}
function placeFurnitureFromWarehouse(id) {
  const idx = state.home.furnitureWarehouse.findIndex(f => f.id === id);
  if (idx < 0) return;
  const item = state.home.furnitureWarehouse[idx];
  if (state.scene !== "cottage") { toast("先点房门进屋，再摆放家具"); return; }
  const floor = state.home.floor;
  const spot = findFurnitureSpot(item, floor);
  if (!spot) { toast("这一层摆不下啦，先收回一件家具"); return; }
  state.home.furnitureWarehouse.splice(idx, 1);
  item.x = spot[0]; item.y = spot[1]; item.floor = floor;
  state.home.furniture.push(item);
  refreshCottageBlocked();
  enterArrangeMode("furniture", item);
  toast("「" + item.name + "」摆到" + (floor === 2 ? "二楼" : "一楼") + "啦，拖到喜欢的位置");
  window.TownApp.onPlaceFurniture(item);
  window.TownApp.onDecorate("place", item);
}
/* ---- 市场：上架自己的物品 / 买邻居的 / 成交通知 ---- */
function marketSources() {
  const sources = [];
  /* 房子/菜地/留言牌/邮箱/稻草人是家园固定物品，不能上架出售 */
  state.home.yardWarehouse.filter(it => !isSpecialYard(it.kind)).forEach(it => sources.push({
    key: "yardWarehouse:" + it.id, type: "yard", item: it, where: "院子仓库" }));
  state.home.furnitureWarehouse.forEach(f => sources.push({
    key: "furnitureWarehouse:" + f.id, type: "furniture", item: f, where: "家具仓库" }));
  state.home.basket.forEach(b => {
    const seed = SEEDS[b.seedKey];
    if (!seed) return;
    sources.push({ key: "crop:" + b.seedKey, type: "crop", seedKey: b.seedKey,
      item: { id: "crop-" + b.seedKey, kind: b.seedKey, seedKey: b.seedKey, name: seed.cn + " ×" + b.count,
              count: b.count, price: seed.sell * b.count,
              value: 0, color: seed.color },
      where: "菜篮" });
  });
  const pre = state.home.marketPreselect;
  if (pre) sources.sort((a, b) => (b.key === pre) - (a.key === pre));
  return sources;
}
function removeMarketSource(source) {
  const id = source.item.id;
  if (source.key.startsWith("yardWarehouse:"))
    state.home.yardWarehouse = state.home.yardWarehouse.filter(it => it.id !== id);
  else if (source.key.startsWith("yard:"))
    state.home.yardLayouts[state.home.membership] = yardItems().filter(it => it.id !== id);
  else if (source.key.startsWith("furnitureWarehouse:"))
    state.home.furnitureWarehouse = state.home.furnitureWarehouse.filter(f => f.id !== id);
  else if (source.key.startsWith("furniture:")) {
    state.home.furnitureLayouts[state.home.membership] =
      state.home.furniture.filter(f => f.id !== id);
    syncFurnitureLayout();
  }
  else if (source.type === "crop")
    state.home.basket = state.home.basket.filter(b => b.seedKey !== source.seedKey);
  refreshHomeBlocked(); refreshCottageBlocked();
}
function restoreMarketListing(listing) {
  if (listing.type === "yard") state.home.yardWarehouse.push(enrichYardItem(listing.item));
  else if (listing.type === "furniture") state.home.furnitureWarehouse.push(enrichFurniture(listing.item));
  else if (listing.type === "crop") {
    const found = state.home.basket.find(b => b.seedKey === listing.seedKey);
    if (found) found.count += listing.count;
    else state.home.basket.push({ seedKey: listing.seedKey, count: listing.count });
  }
}
const MAX_MARKET_PRICE = 100000;
function listMarketItem(source, price) {
  const listedIndex = Math.max(0, marketSources().findIndex(s => s.key === source.key));
  if (!checkCoinsNotBlocked()) return;
  const rawPrice = Number(price);
  if (!Number.isFinite(rawPrice) || rawPrice < 1) {
    toast("请输入大于 0 的有效价格（至少 1 金币）");
    return;
  }
  if (rawPrice > MAX_MARKET_PRICE) {
    toast("挂单价格不能超过 " + MAX_MARKET_PRICE.toLocaleString("en-NZ") + " 金币");
    return;
  }
  price = Math.round(rawPrice);
  const finish = r => {
    removeMarketSource(source);
    const listing = { id: (r && r.listing_id) || ("my-" + Date.now()), seller: state.myPlayer.name,
      type: source.type, kind: source.item.kind, name: source.item.name,
      seedKey: source.seedKey || null, count: source.item.count || 1,
      price, originalPrice: source.item.price || price,
      value: source.item.value || 0, color: source.item.color,
      item: Object.assign({}, source.item) };
    state.home.market.myListings.push(listing);
    if (!state.home._marketHold) state.home._marketHold = [];
    const holdIdx = listedIndex;
    state.home._marketHold.push({
      key: source.key, listingId: listing.id, index: holdIdx,
      name: source.item.name, sprite: itemSpriteSrc(source.item), price,
      type: source.type, where: source.where, itemPrice: source.item.price
    });
    state.home.marketPreselect = null;
    selectOwnedItem(null, null);
    const dbBefore = $("decorateBody");
    const keepScroll = dbBefore ? dbBefore.scrollTop : 0;
    refreshZoneUI(); buildDecorate();
    try {
      const db = $("decorateBody");
      if (db) {
        db.scrollTop = keepScroll;
        db.querySelectorAll(".priceRow .sellBtn").forEach(b => { b.disabled = true; });
        setTimeout(() => { db.querySelectorAll(".priceRow .sellBtn").forEach(b => { b.disabled = false; }); }, 450);
      }
    } catch (_) {}
    toast("「" + listing.name + "」上架市场啦，标价 " + price + " 金币（售出后金币自动到账）");
    window.TownApp.onListMarketItem(listing);
  };
  if (typeof window.TownApp.onYardMarketList === "function") {
    const k = source.type === "crop" ? source.seedKey : source.item.kind;
    window.TownApp.onYardMarketList(source.type, k, price, source.item.count || 1, finish, () => refreshZoneUI());
    return;
  }
  finish(null);
}
function buyMarketItem(listing) {
  if (!checkCoinsNotBlocked()) return;
  if (state.coins < listing.price) { toast("金币不够啦，先卖点自己的东西"); return; }
  const finish = r => {
    if (r && r.points != null && Number.isFinite(+r.points)) state.coins = +r.points;
    else state.coins = Math.max(0, state.coins - listing.price);
    const before = floor2State().unlocked;
    state.home.market.listings = state.home.market.listings.filter(l => l.id !== listing.id);
    if (listing.type === "yard")
      state.home.yardWarehouse.push(enrichYardItem({ id: "y-" + Date.now(), kind: listing.kind }));
    else if (listing.type === "furniture")
      state.home.furnitureWarehouse.push(enrichFurniture({ id: "f-" + Date.now(), kind: listing.kind }));
    else if (listing.type === "crop") {
      const found = state.home.basket.find(b => b.seedKey === listing.seedKey);
      if (found) found.count += listing.count || 1;
      else state.home.basket.push({ seedKey: listing.seedKey, count: listing.count || 1 });
    }
    refreshZoneUI(); buildDecorate(); checkFloor2Unlock(before);
    toast("买下 " + listing.seller + " 的「" + listing.name + "」，已进" +
          (listing.type === "crop" ? "菜篮" : "仓库"));
    window.TownApp.onBuyMarketItem(listing);
  };
  if (typeof window.TownApp.onYardMarketBuy === "function") {
    window.TownApp.onYardMarketBuy(listing.id, finish, () => refreshZoneUI());
    return;
  }
  finish(null);
}
/* ---- 邀请好友开菜地 ---- */
function openInvite(plotIndex) {
  exitPaveMode(false);
  const body = $("inviteBody"); body.innerHTML = "";
  const invited = state.home.invitedFriends;
  const invitePlots = state.home.plots.map((p, i) => ({ p, i })).filter(x => x.p.status === "invite");
  const next = invitePlots.find(x => invited < (x.p.requiredInvites || 1));
  const codeBox = el("div", "inviteCode");
  const grow = el("div", "grow");
  grow.append(el("b", null, "邀请码 " + state.myPlayer.name.toUpperCase() + "-HOME"),
              el("span", null, "发给好友，好友来小镇安家后，你们各得一块新菜地 + 200 金币"));
  const copyBtn = el("button", "sellBtn", "复制邀请");
  copyBtn.addEventListener("click", copyInvite);
  codeBox.append(grow, copyBtn);
  body.appendChild(codeBox);
  const vb = el("div", "valueBox");
  vb.appendChild(el("b", null, "已邀请 " + invited + " 位好友"));
  const prog = el("div", "progress");
  const fill = el("i");
  fill.style.width = Math.min(100, invited / 4 * 100) + "%";
  prog.appendChild(fill);
  vb.appendChild(prog);
  vb.appendChild(el("div", null, invitePlots.length
    ? "菜园里还有 " + invitePlots.length + " 块邀请地" +
      (next ? "，开好后进仓库自己摆位置；下一块需要邀请 " + (next.p.requiredInvites || 1) + " 位（还差 " +
        Math.max(0, (next.p.requiredInvites || 1) - invited) + " 位）" : "，已达标，可以直接点下方「开地」啦")
    : "邀请菜地都开完啦，菜园满员"));
  body.appendChild(vb);
  invitePlots.forEach(({ p, i }) => {
    const need = p.requiredInvites || 1, ready = invited >= need;
    body.appendChild(listRow("邀", "#e85d8a", "邀请菜地 " + (i - 7), "",
      ready ? "好友已达标，可以开地啦" : "已邀请 " + invited + " / 需要 " + need + " 位好友",
      ready ? "开地" : "待邀请", () => {
        if (ready) { closeOverlay("inviteOverlay"); claimInvitePlot(i); }
        else toast("再邀请 " + (need - invited) + " 位好友就能开这块地");
      }, kitSrc("prop-invite")));
  });
  if (window.TownApp && window.TownApp.isDemoMode === true) {
    const simBtn = el("button", "bigAction warm", "模拟一位好友加入（演示）");
    simBtn.addEventListener("click", simulateFriendJoin);
    body.appendChild(simBtn);
  }
  body.appendChild(el("p", "ruleNote",
    "规则：邀请地共 4 块，分别需要邀请 1/2/3/4 位好友；好友安家后双方各得一块地 + 200 金币。星星地和邀请地分开，拉新和学习两条线都能扩菜园。"));
  openOverlay("inviteOverlay");
  window.TownApp.onInviteExpand(plotIndex == null ? null : plotIndex);
}
function copyInvite() {
  const text = "来 TeamLingua 小镇和我做邻居吧！邀请码 " +
    state.myPlayer.name.toUpperCase() + "-HOME，安家后我们各得一块新菜地。";
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => toast("邀请文案复制好啦，发给好友吧"),
      () => toast(text));
  } else toast(text);
  window.TownApp.onCopyInvite(text);
}
function simulateFriendJoin() {
  toast("邀请奖励需好友通过真实邀请链接注册并达标后由系统自动发放");
  return;
  state.home.invitedFriends += 1;
  const names = ["小雨", "阿杰", "Nora", "Ben", "Ruby"];
  const friend = names[(state.home.invitedFriends - 1) % names.length];
  refreshZoneUI();
  if ($("inviteOverlay").classList.contains("open")) openInvite(null);
  const claimable = state.home.plots.findIndex(p => p.status === "invite" &&
    state.home.invitedFriends >= (p.requiredInvites || 1));
  toast(friend + " 来小镇安家啦！金币 +200" +
        (claimable >= 0 ? "，有一块邀请菜地可以开了" : ""));
  sayBubble("me", "新邻居来啦！", 4);
  window.TownApp.onInviteFriend(state.home.invitedFriends);
}
/* ---- 商店面板 ---- */
function itemSpriteSrc(item) {
  if (!item) return kitSrc("prop-basket");
  if (item.seedKey) return kitSrc("crop-" + item.seedKey);
  if (item.kind === "house") return "town/assets/clay-iso/house-estate.webp";
  if (item.kind === "farmplot") return kitSrc("prop-veggiebed");
  if (item.kind === "board") return kitSrc("prop-message");
  if (item.kind === "mailbox") return kitSrc("prop-mailbox");
  if (item.kind === "membermailbox" || item.kind === "memberwreath") return kitSrc("yard-" + item.kind);
  if (item.kind === "scarecrow") return kitSrc("prop-scarecrow");
  if (item.kind && item.kind.startsWith("tree-")) return "town/assets/clay/" + item.kind + ".webp";
  if (item.kind === "pool") return "town/assets/clay-iso/pool.webp";
  if (item.kind === "fountain") return "town/assets/clay-iso/fountain.webp";
  if (item.kind === "planter") return kitSrc("yard-planter");
  if (yardCatalogItem(item.kind)) return kitSrc("yard-" + item.kind);
  if (furnitureCatalogItem(item.kind)) return kitSrc("furn-" + item.kind);
  if (item.type === "crop") return kitSrc("prop-basket");
  return kitSrc("prop-crate");
}
function charSpriteSrc() { return ""; }
function shopCard(item, metaText, btnText, onClick) {
  const card = el("button", "shopCard");
  const stage = el("div", "itemStage" + (furnitureCatalogItem(item.kind) ? " indoor" : ""));
  const img = document.createElement("img");
  img.src = itemSpriteSrc(item); img.alt = item.name; img.loading = "lazy";
  stage.appendChild(img);
  const b = el("b", null, item.name);
  if (item.memberOnly) b.appendChild(el("span", "memberTag", "👑 会员专属"));
  const t268Locked = !!item.memberOnly && !isMemberYard();
  if (t268Locked) {
    card.classList.add("t268Locked");
    stage.appendChild(el("span", "t268Lock", "🔒"));
  }
  card.append(stage, b, el("div", "meta", metaText),
              el("div", "price", t268Locked ? "🔒 开通会员解锁" : btnText));
  if (t268Locked) card.appendChild(el("div", "t268Hint", "会员专属 · 开通会员后可用金币购买"));
  card.addEventListener("click", onClick);
  return card;
}
function catChips(cats, current, onPick) {
  const row = el("div", "catChips");
  cats.forEach(cat => {
    const btn = el("button", cat === current ? "active" : "", cat);
    btn.addEventListener("click", () => onPick(cat));
    row.appendChild(btn);
  });
  return row;
}
function buildDecorate() {
  // Shared catalog prices are applied before rendering yard and furniture shops.
  if (window.tlShopPricesData) t250ApplyShopPrices(window.tlShopPricesData);
  rootEl.querySelectorAll("#decorateTabs button").forEach(b =>
    b.classList.toggle("active", b.dataset.dtab === state.home.decorateTab));
  const titles = { arrange: ["布置", state.scene === "cottage"
      ? (isMemberYard() ? "会员大户型面积×2全开，拖动家具摆放" : "普通可用一半，锁定半区不可布置，拖动家具摆放")
      : isMemberYard()
        ? "会员地基全开：房子、菜地、设施都能拖动，还能自铺石头路"
        : "普通地基锁半区：可用区里移动房子设施"],
    yardShop: ["院子商店", "买下进仓库，再去布置页摆进院子"],
    furnitureShop: ["家具店", "买下进仓库，再去布置页摆进一楼/二楼"],
    market: ["市场", "上架自己的物品，也能买邻居的"] };
  const [title, sub] = titles[state.home.decorateTab] || titles.arrange;
  $("decorateTitle").textContent = title;
  $("decorateSub").textContent = sub;
  const parts = homeValueParts(), f2 = floor2State(), box = $("homeValueBox");
  box.innerHTML = "";
  const vb = el("div", "valueBox");
  vb.appendChild(el("b", null, "家园值 " + parts.total.toLocaleString("en-NZ") +
    (f2.unlocked ? " · 二楼已开放" : " · 二楼还差 " + f2.need + " 家园值")));
  const prog = el("div", "progress");
  const fill = el("i"); fill.style.width = Math.round(f2.progress * 100) + "%";
  prog.appendChild(fill);
  vb.appendChild(prog);
  vb.appendChild(el("div", null,
    "来源：庭院 " + parts.base + " + 房子 " + parts.house + " + 家具 " + parts.furniture +
    " + 院子设施 " + parts.yard + " + 菜地 " + parts.farm + " + 风格 " + parts.theme +
    "。二楼需要 " + f2.required.toLocaleString("en-NZ") + " 家园值。"));
  box.appendChild(vb);
  const body = $("decorateBody"); body.innerHTML = "";
  const tab = state.home.decorateTab;
  if (tab === "arrange") {
    const inCottage = state.scene === "cottage";
    const btn = el("button", "sellBtn",
      state.home.decorateMode ? "退出布置模式" : "进入布置模式 · 拖动摆放");
    btn.style.flex = "1";
    btn.addEventListener("click", () => {
      if (state.home.decorateMode) { exitArrangeMode(); buildDecorate(); }
      else enterArrangeMode(null, null);
    });
    const modeRow = el("div"); modeRow.style.display = "flex"; modeRow.style.gap = "8px";
    modeRow.style.marginBottom = "11px"; modeRow.appendChild(btn);
    if (!inCottage) {
      const paveBtn = el("button", "sellBtn", "铺石头路");
      paveBtn.style.flex = "1";
      paveBtn.style.background = "linear-gradient(180deg,#8fb8a8,#4e8a72)";
      paveBtn.addEventListener("click", () => enterPaveMode(state.home.paveTool));
      modeRow.appendChild(paveBtn);
    }
    body.appendChild(modeRow);
    if (inCottage) {
      body.appendChild(el("div", "sectionTitle",
        "仓库家具（摆到" + (state.home.floor === 2 ? "二楼" : "一楼") + "）"));
      if (!state.home.furnitureWarehouse.length)
        body.appendChild(el("p", "ruleNote", "仓库是空的，去家具店逛逛吧。"));
      state.home.furnitureWarehouse.forEach(f => {
        body.appendChild(listRow(f.name[0], f.color, f.name, "",
          f.cat + " · 家园值 +" + f.value, "摆放", () => placeFurnitureFromWarehouse(f.id), itemSpriteSrc(f)));
      });
      body.appendChild(el("div", "sectionTitle",
        (state.home.floor === 2 ? "二楼" : "一楼") + "已摆家具"));
      state.home.furniture.filter(f => f.floor === state.home.floor).forEach(f => {
        body.appendChild(listRow(f.name[0], f.color, f.name, "",
          "家园值 +" + f.value + " · 点选后拖动/旋转/收回", "选中",
          () => enterArrangeMode("furniture", f), itemSpriteSrc(f)));
      });
    } else {
      body.appendChild(el("div", "sectionTitle",
        (isMemberYard() ? "会员地基 34×34 · 全开" : "普通地基 34×34 · 可用半区") +
        "已摆物品（房子也能移动）"));
      yardItems().forEach(it => {
        body.appendChild(listRow(it.name[0], it.color, it.name, "",
          (it.value ? "家园值 +" + it.value + " · " : "") + "点选后拖动/旋转/收回", "选中",
          () => enterArrangeMode("yard", it), itemSpriteSrc(it)));
      });
      body.appendChild(el("div", "sectionTitle", "仓库物品（摆进院子可用区）"));
      if (!state.home.yardWarehouse.length)
        body.appendChild(el("p", "ruleNote", "仓库是空的，去院子商店逛逛吧。"));
      state.home.yardWarehouse.forEach(it => {
        body.appendChild(listRow(it.name[0], it.color, it.name, "",
          it.cat + " · 占地 " + it.w + "×" + it.d +
            (it.value ? " · 家园值 +" + it.value : "") +
            (it.memberOnly ? " · 会员院子专属" : ""),
          "摆放", () => placeYardFromWarehouse(it.id), itemSpriteSrc(it)));
      });
      /* 菜地权限：星星地/邀请地解锁后进仓库，再摆到院里任意位置 */
      const lockedPlots = state.home.plots.map((pl, i) => ({ pl, i }))
        .filter(x => x.pl.status === "locked" || x.pl.status === "invite");
      if (lockedPlots.length) {
        body.appendChild(el("div", "sectionTitle", "待解锁菜地（解锁后进仓库摆放）"));
        lockedPlots.forEach(({ pl, i }) => {
          if (pl.status === "locked") {
            const need = Math.max(0, pl.requiredStars - state.home.stars);
            body.appendChild(listRow("地", "#8a9a7d", "菜地 " + (i + 1) + " · 星星地", "",
              "需要 " + pl.requiredStars + " 星，现在 " + state.home.stars + " 星" +
                (need ? "，还差 " + need + " 星" : "，可以解锁"),
              need ? "差" + need + "星" : "解锁",
              () => { unlockPlot(i); buildDecorate(); }, kitSrc("prop-lock")));
          } else {
            const needInv = pl.requiredInvites || 1;
            const ready = state.home.invitedFriends >= needInv;
            body.appendChild(listRow("邀", "#e85d8a", "菜地 " + (i + 1) + " · 邀请地", "",
              "邀请 " + needInv + " 位好友安家，已邀请 " + state.home.invitedFriends + " 位",
              ready ? "开地" : "去邀请",
              () => { if (ready) { claimInvitePlot(i); buildDecorate(); } else openInvite(i); },
              kitSrc("prop-invite")));
          }
        });
      }
    }
  } else if (tab === "yardShop") {
    body.appendChild(catChips(YARD_CATS, state.home.yardCat, cat => {
      state.home.yardCat = cat; buildDecorate();
    }));
    const grid = el("div", "shopGrid");
    YARD_CATALOG.filter(it => state.home.yardCat === "全部" || it.cat === state.home.yardCat)
      .forEach(item => grid.appendChild(shopCard(item,
        item.cat + " · 占地 " + item.w + "×" + item.d + " · 家园值 +" + item.value,
        (t268Price("yard", item) == null ? "价格读取中…" : "买下 · " + t268Price("yard", item) + " 金币"), () => {
          if (item.memberOnly && !isMemberYard()) { openMembership("yard-item:" + item.kind); return; }
          const price = t268Price("yard", item);
          if (price == null) { toast("商店价格尚未读取，请稍后重试"); t250LoadAndRender(); return; }
          showInfo("确认购买「" + item.name + "」？",
          "将花费 " + price + " 金币，买下后进入院子仓库（家园值 +" + item.value + "）。",
          "确认买下 · " + price + " 金币", () => buyYardItem(item));
        })));
    body.appendChild(grid);
    body.appendChild(el("p", "ruleNote",
      "买下先进仓库，在布置页摆进院子；摆好后可拖动、旋转、收回。泳池/喷泉/凉亭/许愿树和奢华会员家具是会员专属，普通院子只能摆可用半区。"));
  } else if (tab === "furnitureShop") {
    body.appendChild(catChips(FURNITURE_CATS, state.home.furnitureCat, cat => {
      state.home.furnitureCat = cat; buildDecorate();
    }));
    const grid = el("div", "shopGrid");
    FURNITURE_CATALOG.filter(it => state.home.furnitureCat === "全部" || it.cat === state.home.furnitureCat)
      .forEach(item => grid.appendChild(shopCard(item,
        item.cat + " · 家园值 +" + item.value,
        (t268Price("furniture", item) == null ? "价格读取中…" : "买下 · " + t268Price("furniture", item) + " 金币"), () => {
          if (item.memberOnly && !isMemberYard()) { openMembership("furniture-item:" + item.kind); return; }
          const price = t268Price("furniture", item);
          if (price == null) { toast("商店价格尚未读取，请稍后重试"); t250LoadAndRender(); return; }
          showInfo("确认购买「" + item.name + "」？",
          "将花费 " + price + " 金币，买下后进入家具仓库（家园值 +" + item.value + "）。",
          "确认买下 · " + price + " 金币", () => buyFurniture(item));
        })));
    body.appendChild(grid);
    body.appendChild(el("p", "ruleNote",
      "买下先进仓库，进屋后在布置页摆到一楼或二楼；摆好后可拖动、旋转、收回。"));
  } else if (tab === "market") {
    body.appendChild(el("div", "sectionTitle", "出售自己的物品"));
    const holds = Array.isArray(state.home._marketHold) ? state.home._marketHold.slice() : [];
    const sellRows = marketSources().map(source => ({ kind: "src", source }));
    holds.sort((a, b) => a.index - b.index).forEach(h => {
      const at = Math.max(0, Math.min(sellRows.length, h.index));
      sellRows.splice(at, 0, { kind: "hold", hold: h });
    });
    sellRows.forEach(entry => {
      if (entry.kind === "hold") {
        const h = entry.hold;
        const row = el("div", "listRow");
        const av = el("span", "thumb");
        const avImg = document.createElement("img");
        avImg.src = h.sprite; avImg.alt = h.name; avImg.loading = "lazy";
        av.appendChild(avImg);
        const grow = el("span", "grow");
        grow.append(el("b", null, h.name), el("span", null, "已标价 " + h.price + " 金币上架"));
        const doneBtn = el("button", "sellBtn", "✓ 已上架");
        doneBtn.disabled = true; doneBtn.style.opacity = "0.55";
        row.append(av, grow, doneBtn);
        body.appendChild(row);
        return;
      }
      const source = entry.source;
      const suggested = source.type === "crop"
        ? Math.max(1, Math.round(source.item.price || 1))
        : Math.max(1, Math.round((source.item.price || 100) * .6));
      const row = el("div", "listRow");
      const av = el("span", "thumb");
      const avImg = document.createElement("img");
      avImg.src = itemSpriteSrc(source.item); avImg.alt = source.item.name; avImg.loading = "lazy";
      av.appendChild(avImg);
      const grow = el("span", "grow");
      const subSpan = el("span", null, source.type === "crop"
        ? source.where + " · 菜篮收购价 " + (source.item.price || suggested) + " 金币 · 建议价 " + suggested + " "
        : source.where + " · 原价 " + (source.item.price || suggested) + " · 建议价 " + suggested + " ");
      const pct = el("span", "nowrap", source.type === "crop" ? "（同收购价）" : "（原价60%）");
      subSpan.appendChild(pct);
      grow.append(el("b", null, source.item.name), subSpan);
      const priceRow = el("div", "priceRow");
      const input = el("input");
      input.type = "number"; input.min = "1"; input.max = "100000"; input.value = suggested;
      input.setAttribute("aria-label", source.item.name + "定价");
      const sellBtn = el("button", "sellBtn", "上架");
      sellBtn.addEventListener("click", () => listMarketItem(source, input.value));
      priceRow.append(input, el("span", "unit", "金币"), sellBtn);
      row.append(av, grow, priceRow);
      body.appendChild(row);
    });
    body.appendChild(el("div", "sectionTitle", "我的上架"));
    if (!state.home.market.myListings.length)
      body.appendChild(el("p", "ruleNote", "还没有上架的物品，从上面挑一件卖吧。"));
    state.home.market.myListings.forEach(listing => {
      const lname = listing.name || (listing.type === "crop" && SEEDS[listing.seedKey] ? SEEDS[listing.seedKey].cn + " ×" + (listing.count || 1) : listing.kind);
      body.appendChild(listRow((lname || "物")[0], listing.color || "#58b368", lname, "",
        "标价 " + listing.price + " 金币 · 等邻居来买", "下架", () => {
          const doCancel = () => {
            state.home.market.myListings =
              state.home.market.myListings.filter(l => l.id !== listing.id);
            if (Array.isArray(state.home._marketHold))
              state.home._marketHold = state.home._marketHold.filter(h => h.listingId !== listing.id);
            restoreMarketListing(listing);
            refreshZoneUI(); buildDecorate();
            toast("「" + lname + "」下架啦，已回到仓库/菜篮");
          };
          if (typeof window.TownApp.onYardMarketCancel === "function") {
            window.TownApp.onYardMarketCancel(listing.id, doCancel, () => refreshZoneUI());
          } else doCancel();
        }, itemSpriteSrc(listing)));
    });
    body.appendChild(el("div", "sectionTitle", "邻居在卖"));
    if (!state.home.market.listings.length)
      body.appendChild(el("p", "ruleNote", "邻居的摊位卖完啦，过会儿再来看看。"));
    state.home.market.listings.forEach(listing => {
      body.appendChild(listRow(listing.name[0], listing.color, listing.name, "",
        listing.seller + " · 原价 " + listing.originalPrice +
        (listing.value ? " · 家园值 +" + listing.value : ""),
        "买 " + listing.price, () => buyMarketItem(listing), itemSpriteSrc(listing)));
    });
    body.appendChild(el("p", "ruleNote",
      "上架后邻居会来看，成交后金币直接到账并通知你。"));
  }
}
function t250ApplyShopPrices(d) {
  if (!d || !Array.isArray(d.catalog)) return;
  d.catalog.forEach(function (x) {
    const price = Number(x.price);
    if (!Number.isFinite(price)) return;
    const item = x.type === "seed" ? SEEDS[x.key] : x.type === "furniture" ? furnitureCatalogItem(x.key) : yardCatalogItem(x.key);
    if (item) {
      item.price = price;
      if (x.type === "seed") {
        if (x.growSec != null) item.growSec = Number(x.growSec);
        if (x.sell != null) item.sell = Number(x.sell);
        if (x.yield != null) item.yield = Number(x.yield);
      }
    }
  });
}
function t250RefreshShopPrices() {
  if (typeof window.tlLoadShopPrices !== "function") return;
  window.tlLoadShopPrices(true).then(function (d) {
    t250ApplyShopPrices(d);
    // Update displayed catalog values in place, preserving the current panel.
    document.querySelectorAll("[data-t250-catalog]").forEach(function (n) {
      const type = n.getAttribute("data-t250-catalog");
      const key = n.getAttribute("data-t250-key");
      const x = d.catalog.find(c => c.type === type && c.key === key);
      if (x) n.textContent = x.price + " 金币";
    });
    document.querySelectorAll("[data-t250-buy]").forEach(function (n) {
      const type = n.getAttribute("data-t250-buy");
      const key = n.getAttribute("data-t250-key");
      const x = d.catalog.find(c => c.type === type && c.key === key);
      n.textContent = x ? "买下 · " + x.price + " 金币" : "价格暂不可用";
    });
  }).catch(function () {});
}
function t250LoadAndRender() {
  if (typeof window.tlLoadShopPrices !== "function") return;
  window.tlLoadShopPrices(true).then(function (d) {
    t250ApplyShopPrices(d);
    const dec = $("decorateOverlay"), seeds = $("seedOverlay");
    if (dec && dec.classList.contains("open") && (state.home.decorateTab === "yardShop" || state.home.decorateTab === "furnitureShop")) buildDecorate();
    if (seeds && seeds.classList.contains("open")) buildSeedPanel();
  }).catch(function () { toast("商店价格读取失败，请稍后重试"); });
}
window.addEventListener("tl-shop-prices", function (e) { if (e.detail) t250ApplyShopPrices(e.detail); });
function t250LoadInitialShopPrices(attempt) {
  if (typeof window.tlLoadShopPrices !== "function") return;
  window.tlLoadShopPrices(false).then(t250ApplyShopPrices).catch(function () {
    if (attempt < 8) setTimeout(function () { t250LoadInitialShopPrices(attempt + 1); }, 1000);
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { t250LoadInitialShopPrices(0); });
else setTimeout(function () { t250LoadInitialShopPrices(0); }, 0);
function t250Price(type, key) {
  const d = window.tlShopPricesData;
  const x = d && d.catalog.find(c => c.type === type && c.key === key);
  return x ? Number(x.price) : null;
}
function openDecorate(tab) {
  if (window.tlShopPricesData) t250ApplyShopPrices(window.tlShopPricesData);
  state.home._marketHold = [];
  state.home.decorateTab = tab || "arrange";
  buildDecorate(); openOverlay("decorateOverlay");
  window.TownApp.onDecorate("open", null);
  t250LoadAndRender();
}
/* ---- 会员权益面板：院子锁定半区 / 室内锁定半区 / 会员风格 / 会员设施共用 ---- */
function openMembership(reason) {
  reason = reason || "yard";
  $("membershipSub").textContent =
    reason === "yard" ? "普通地基另一半已锁定，开通会员整块解锁"
    : reason === "house-expansion" || reason === "cottage"
      ? "屋里另一半已锁定，开通会员解锁更大面积，室内扩大一倍"
    : reason === "member-crop" ? "会员作物仅限会员种植，开通会员即可解锁" : "会员专享内容，开通后立即解锁";
  const body = $("membershipBody"); body.innerHTML = "";
  const hero = el("div", "memberHero");
  const img = document.createElement("img");
  img.src = kitSrc("prop-lock"); img.alt = "";
  hero.append(img, el("b", null, "会员家园 · 整块地基全开"),
              el("span", null, "地基整块全开，屋里锁定的一半解锁，室内面积翻倍"));
  body.appendChild(hero);
  const grid = el("div", "benefitGrid");
  [["地基另一半解锁", "34×34 整院都能布置、走动和铺路，房子想摆哪就摆哪"],
   ["室内扩大一倍", "普通可用一半不变、另一半锁定，会员一楼二楼整间全开，多出餐厨/阅读/宠物分区"],
   ["会员设施", "泳池、喷泉、凉亭、许愿树都能摆进院子"]].forEach(([t, d]) => {
    const card = el("div", "benefitCard");
    card.append(el("b", null, t), el("span", null, d));
    grid.appendChild(card);
  });
  body.appendChild(grid);
  const upgrade = el("button", "bigAction warm",
    isMemberYard() ? "已是会员，全部权益已解锁" : "开通会员，立即解锁全部权益");
  upgrade.addEventListener("click", () => {
    closeOverlay("membershipOverlay");
    if (!isMemberYard() && window.TownApp && typeof window.TownApp.onOpenMembership === "function") {
      window.TownApp.onOpenMembership(reason);
    }
  });
  body.appendChild(upgrade);
  const stay = el("button", "bigAction", "先逛逛普通院子");
  stay.style.background = "linear-gradient(180deg,#a8c8b8,#6d9a82)";
  stay.addEventListener("click", () => closeOverlay("membershipOverlay"));
  body.appendChild(stay);
  body.appendChild(el("p", "ruleNote",
    "开通月卡 / 季卡 / 年卡会员后，院子与室内空间立即解锁，无需刷新页面。"));
  openOverlay("membershipOverlay");
}
/* ---- 自铺石头路：青石板 / 汀步 / 木栈道 / 擦除，点按或拖动刷格子 ---- */
const PAVE_NAMES = { slab: "青石板", stepping: "汀步", boardwalk: "木栈道", erase: "擦除" };
function enterPaveMode(tool) {
  if (state.scene !== "home") { toast("先回院子再铺石头路"); return; }
  state.home.decorateMode = false; selectOwnedItem(null, null);
  state.home.paveMode = true;
  if (PAVE_NAMES[tool]) state.home.paveTool = tool;
  closeOverlay("decorateOverlay");
  refreshHomeUI();
  toast("铺路模式：选" + PAVE_NAMES[state.home.paveTool] + "，点按或拖动格子铺设");
  window.TownApp.onDecorate("pave-start", null);
}
function exitPaveMode(announce) {
  if (!state.home.paveMode) return;
  state.home.paveMode = false;
  refreshHomeUI();
  if (announce !== false) toast("石头路铺好啦，院子按你的路线走");
  window.TownApp.onDecorate("pave-end", null);
}
function paintPathAt(gx, gy, stroke) {
  const x = Math.floor(gx), y = Math.floor(gy), spec = yardSpec(), U = spec.usable;
  if (inLockedYard(gx, gy)) {
    if (stroke && !stroke.lockedShown) {
      stroke.lockedShown = true;
      openMembership("yard");
    }
    return false;
  }
  if (x < U.x || y < U.y || x >= U.x + U.w || y >= U.y + U.h) return false;
  const cell = { x, y, w: 1, h: 1 };
  const blockedByItem = yardItems().some(it =>
    it.kind !== "picnic" && it.kind !== "lights" &&
    rectsOverlap(cell, { x: it.x, y: it.y, w: it.w, h: it.d }, -.08));
  const blockedByDecor = themeDecorBlockers().some(r => rectsOverlap(cell, r, -.08));
  if (blockedByItem || blockedByDecor) return false;   // 不铺到房子/设施/池塘底下
  const tiles = state.home.pathTiles[state.home.membership] ||
    (state.home.pathTiles[state.home.membership] = {});
  const key = x + "," + y, tool = state.home.paveTool;
  if (tool === "erase") {
    if (!tiles[key]) return false;
    delete tiles[key];
  } else {
    if (tiles[key] === tool) return false;
    tiles[key] = tool;
  }
  if (stroke) stroke.cells.push({ x, y, material: tool === "erase" ? null : tool });
  return true;
}
$("todayClose").addEventListener("click", () => { state.home.todayDismissed = true; renderToday(); });
$("starPill").addEventListener("click", () => {
  const nextIdx = state.home.plots.findIndex(p => p.status === "locked");
  const next = nextIdx >= 0 ? state.home.plots[nextIdx] : null;
  const canUnlock = next && state.home.stars >= next.requiredStars;
  showInfo("星星 " + state.home.stars,
    next ? "下一块菜地需要 " + next.requiredStars + " 星" +
      (canUnlock ? "，已经够啦，解锁后进仓库自己摆位置。" :
        "，还差 " + (next.requiredStars - state.home.stars) + " 星。收获作物 +1 星，学习和回访邻居也能赚星。")
      : "星星菜地都解锁啦，继续收获攒星星吧。",
    canUnlock ? "解锁菜地" : "知道了",
    canUnlock ? () => unlockPlot(nextIdx) : () => {});
});
$("homeCoinPill").addEventListener("click", () => toast("金币 " + state.coins.toLocaleString("en-NZ") + " · 卖菜篮、学习都能赚"));
$("basketPill").addEventListener("click", () => {
  if (state.scene === "cottage") openDecorate("arrange");
  else openSeedPanel(null);
});
rootEl.querySelectorAll("#visitorTabs button").forEach(b =>
  b.addEventListener("click", () => openVisitors(b.dataset.vtab)));
rootEl.querySelectorAll("#decorateTabs button").forEach(b =>
  b.addEventListener("click", () => { state.home.decorateTab = b.dataset.dtab; buildDecorate(); }));
rootEl.querySelectorAll("#yardToggle button").forEach(b =>
  b.addEventListener("click", () => switchMembership(b.dataset.yard)));
$("arrangePave").addEventListener("click", () => enterPaveMode(state.home.paveTool));
$("paveDone").addEventListener("click", () => exitPaveMode(true));
rootEl.querySelectorAll("#paveBar [data-pave]").forEach(b =>
  b.addEventListener("click", () => {
    state.home.paveTool = b.dataset.pave;
    refreshHomeUI();
    toast(b.dataset.pave === "erase" ? "擦除：点按或拖动恢复草地"
      : "选好" + PAVE_NAMES[b.dataset.pave] + "，点按或拖动格子铺设");
  }));
$("arrangeRotate").addEventListener("click", rotateSelected);
$("arrangeStore").addEventListener("click", storeSelected);
$("arrangeDone").addEventListener("click", exitArrangeMode);
$("arrangeList").addEventListener("click", () => {
  const sel = state.home.selectedItem, item = selectedOwnedItem();
  if (!item) { toast("先点选一件物品再上架"); return; }
  if (sel.type === "yard" && isSpecialYard(item.kind)) {
    toast("「" + item.name + "」是家园固定物品，不能上架出售"); return;
  }
  state.home.marketPreselect = sel.type + ":" + item.id;
  openDecorate("market");
  toast("给「" + item.name + "」定个价，建议原价60%");
});

/* ---------------- 底部栏（小镇 / 家园 / 室内三套单行栏） ---------------- */
const NAV_ICONS = {
  pet: '<circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="5.5" r="2"/><circle cx="14.5" cy="5.5" r="2"/><circle cx="18.5" cy="10" r="2"/><path d="M8 17c0-3 2-6 4-6s4 3 4 6c0 3-3 2-4 1-1 1-4 2-4-1Z"/>',
  zone: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z"/><path d="M9 4v14M15 6v14"/>',
  home: '<path d="m4 11 8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/>',
  friends: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.8a3.2 3.2 0 0 1 0 5.9M17.8 15.4c1.6.7 2.5 2.2 2.9 4.6"/>',
  study: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 18V5.5M20 18H6.5A2.5 2.5 0 0 0 4 20.5"/>',
  farm: '<path d="M12 21v-8"/><path d="M12 13c0-3.5-2.8-6-7-6 0 4.2 2.5 7 7 6Zm0 0c0-3.5 2.8-6 7-6 0 4.2-2.5 7-7 6Z"/><path d="M4 21h16"/>',
  cottage: '<path d="m4 11 8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/>',
  visitors: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.8a3.2 3.2 0 0 1 0 5.9M17.8 15.4c1.6.7 2.5 2.2 2.9 4.6"/>',
  town: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6"/><path d="M2.5 21h19"/>',
  yard: '<path d="M5 12 3 10l9-7 9 7-2 2"/><path d="M7 10v10h10V10"/><path d="M3 21h18"/>',
  decorate: '<path d="M4 20h16"/><path d="M6 20v-6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6"/><path d="M8 12V7a4 4 0 0 1 8 0v5"/>',
  shop: '<path d="M4 7 5.5 3.5h13L20 7"/><path d="M4 7v13h16V7"/><path d="M4 7a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M9.5 20v-6h5v6"/>',
  floor: '<path d="M3 20h6v-4h5v-4h7"/><path d="M14 5h7v7"/><path d="m21 5-6.5 6.5"/>',
  mine: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/>'
};
const NAV_SETS = {
  town: [["zone", "街区"], ["home", "我家"], ["friends", "好友"], ["study", "学习"]],
  home: [["decorate", "布置"], ["shop", "商店"], ["farm", "菜地"], ["pet", "宠物"], ["town", "回小镇"]],
  cottage: [["yard", "回院子"], ["decorate", "布置"], ["shop", "商店"], ["floor", "二楼"], ["town", "回小镇"]],
  visitHome: [["cottage", "小屋"], ["mine", "回我家"]],
  visitCottage: [["yard", "回院子"], ["floor", "二楼"], ["mine", "回我家"]]
};
function navSets() {
  if (visitState) {
    return {
      town: NAV_SETS.town, home: NAV_SETS.visitHome,
      cottage: NAV_SETS.visitCottage.map(([tab, label]) =>
        tab === "floor" ? [tab, state.home.floor === 2 ? "一楼" : "二楼"] : [tab, label]),
      visitHome: NAV_SETS.visitHome, visitCottage: NAV_SETS.visitCottage
    };
  }
  return {
    town: NAV_SETS.town, home: NAV_SETS.home,
    cottage: NAV_SETS.cottage.map(([tab, label]) =>
      tab === "floor" ? [tab, state.home.floor === 2 ? "一楼" : "二楼"] : [tab, label])
  };
}
function t254cOpenFarm() {
  let ov = document.getElementById("t254cFarmOverlay");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "t254cFarmOverlay";
    ov.className = "overlay";
    ov.innerHTML = '<div class="sheet glass" role="dialog"><div class="sheetHead"><div><h2>我的菜地</h2><p class="sub"></p></div><button class="closeBtn" type="button" aria-label="关闭">✕</button></div><div class="t252Body"></div></div>';
    ov.querySelector(".closeBtn").addEventListener("click", () => ov.classList.remove("open"));
    ov.addEventListener("click", e => { if (e.target === ov) ov.classList.remove("open"); });
    (rootEl || document.body).appendChild(ov);
  }
  const body = ov.querySelector(".t252Body");
  body.innerHTML = "";
  const placed = state.home.plots.map((pl, i) => ({ pl, i })).filter(x => x.pl && farmPlotItem(x.i));
  const stored = (state.home.yardWarehouse || []).filter(it => it.kind === "farmplot").length;
  ov.querySelector(".sub").textContent = "院子里已摆放 " + placed.length + " 块菜地" + (stored ? " · 仓库另有 " + stored + " 块" : "");
  placed.forEach(({ pl, i }) => {
    const row = document.createElement("div");
    row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #e5d6bd";
    const info = document.createElement("span");
    const mature = pl.status === "mature" || (pl.status === "growing" && pl.readyAt && pl.readyAt <= Date.now());
    info.textContent = "菜地 " + (i + 1) + "：" + (pl.status === "empty" ? "空地，可以种植" : mature ? (SEEDS[pl.seedKey] || SEEDS.strawberry).cn + " · 已成熟" : t254cRipe(pl));
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bigAction";
    b.style.cssText = "width:auto;padding:6px 12px;flex:none";
    b.textContent = mature ? "收获" : "查看";
    b.addEventListener("click", () => { ov.classList.remove("open"); homePlotAction(i, false); });
    row.append(info, b);
    body.appendChild(row);
  });
  ov.classList.add("open");
}
function setBottomNav(setKey, activeKey) {
  const nav = $("bottomNav"); nav.innerHTML = "";
  nav.setAttribute("aria-label", setKey === "town" ? "小镇菜单" : setKey === "home" ? "家园菜单" : "小屋菜单");
  navSets()[setKey].forEach(([tab, label]) => {
    const btn = document.createElement("button");
    btn.dataset.tab = tab;
    if (tab === activeKey) btn.className = "active";
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      NAV_ICONS[tab] + "</svg>" + label;
    btn.addEventListener("click", () => {
      rootEl.querySelectorAll(".overlay.open").forEach(o => o.classList.remove("open"));
      if (tab !== "decorate") exitPaveMode(false);
      nav.querySelectorAll("button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      window.TownApp.onNavTab(tab);
      if (tab === "zone") { buildMinimap(); openOverlay("mapOverlay"); }
      else if (tab === "home") goHome();
      else if (tab === "friends") { if (window.TownApp.onOpenFriends && window.TownApp.onOpenFriends.__tl) window.TownApp.onOpenFriends(); else openFriends(); }
      else if (tab === "study") openStudy();
      else if (tab === "farm") {
        if (state.home.plots.some((p, i) => p && farmPlotItem(i))) {
          const c = farmCenter(); focusHome(c[0], c[1]);
          t254cOpenFarm();
        } else if (state.home.yardWarehouse.some(it => it.kind === "farmplot")) {
          toast("菜地在仓库里，先摆进院子任意位置再种菜");
          openDecorate("arrange");
        } else openSeedPanel(null);
      }
      else if (tab === "pet") { const petBtn = document.getElementById("tlPetEntryBtn"); if (petBtn) petBtn.click(); }
      else if (tab === "cottage") enterCottage();
      else if (tab === "visitors") openVisitors("visitors");
      else if (tab === "town") exitHome();
      else if (tab === "yard") exitCottage();
      else if (tab === "decorate") openDecorate("arrange");
      else if (tab === "shop") openDecorate(state.scene === "cottage" ? "furnitureShop" : "yardShop");
      else if (tab === "floor") enterFloor(state.home.floor === 2 ? 1 : 2);
      else if (tab === "mine") leaveVisit("mine");
    });
    nav.appendChild(btn);
  });
}
function goHome() {
  if (!state.myPlotId && !isVisiting()) {
    if (typeof window.TownApp.onNeedHome === "function") { window.TownApp.onNeedHome(); return; }
    if (state.showUnhomedPrompt === true) { pickFreePlot(); return; }
  }
  window.TownApp.onGoHome();
  enterHome();
}
const safeColor = v => /^#[0-9a-fA-F]{6}$/.test(v || "") ? v : "#58b368";
const safeBadge = v => (v === "SVIP" || v === "VIP") ? v : "";
function listRow(avatarText, avatarColor, title, badge, sub, btnText, onClick, imgSrc) {
  const row = document.createElement("button"); row.className = "listRow";
  const av = document.createElement("span");
  if (imgSrc) {
    av.className = "thumb";
    const img = document.createElement("img");
    img.src = imgSrc; img.alt = title; img.loading = "lazy";
    av.appendChild(img);
  } else {
    av.className = "avatar";
    av.style.background = safeColor(avatarColor); av.textContent = avatarText;
  }
  const grow = document.createElement("span"); grow.className = "grow";
  const b = document.createElement("b"); b.textContent = title;
  const bTier = normTier(badge);
  if (bTier) {
    const html = siteBadgeHtml(bTier);
    if (html) {
      const wrap = document.createElement("span");
      wrap.innerHTML = html;
      b.appendChild(wrap);
    } else {
      const bd = document.createElement("span");
      bd.className = "badge " + (bTier === "y" ? "svip" : "vip");
      bd.textContent = bTier === "y" ? "SVIP" : bTier === "q" ? "VIP+" : "VIP";
      b.appendChild(bd);
    }
  }
  const subEl = document.createElement("span"); subEl.textContent = sub;
  grow.append(b, subEl);
  const go = document.createElement("span"); go.className = "goBtn"; go.textContent = btnText;
  row.append(av, grow, go);
  row.addEventListener("click", onClick);
  return row;
}
function openFriends() {
  $("listTitle").textContent = "好友";
  $("listSub").textContent = "点一位邻居，去他所在的街区找他";
  const body = $("listBody"); body.innerHTML = "";
  state.players.forEach(pl => {
    body.appendChild(listRow(pl.name[0] || "?", pl.outfit, pl.name, pl.badge,
      "在" + (ZONE_META[pl.zone] ? ZONE_META[pl.zone].name : "小镇") + "逛街", "去找他", () => {
        closeOverlay("listOverlay");
        const go = () => { walkNear(pl.x, pl.y); toast("去和 " + pl.name + " 打个招呼吧"); };
        if (state.zone !== pl.zone && ZONES[pl.zone]) switchZone(pl.zone, { then: go }); else go();
      }, charSpriteSrc(pl.outfit)));
  });
  openOverlay("listOverlay");
}
function openStudy() {
  $("listTitle").textContent = "学习";
  $("listSub").textContent = "中心商业街的公共场所，点一个过去";
  const body = $("listBody"); body.innerHTML = "";
  ZONES.market.venues.filter(v => !v.reserved).forEach(v => {
    body.appendChild(listRow(v.name[0], v.color, v.name, "", v.desc, "前往", () => {
      closeOverlay("listOverlay");
      const go = () => openVenueInfo(v);
      if (state.zone !== "market") switchZone("market", { then: go }); else go();
    }, "town/assets/clay-iso/venue-" + v.key + ".webp"));
  });
  openOverlay("listOverlay");
}
$("zoomIn").addEventListener("click", () => view.targetZoom = clamp(view.targetZoom * 1.2, .2, 1.6));
$("zoomOut").addEventListener("click", () => view.targetZoom = clamp(view.targetZoom / 1.2, .2, 1.6));
$("recenter").addEventListener("click", () => { view.panVX = view.panVY = 0; view.following = true; });

/* ---------------- 画布点击 / 拖动 / 缩放 ---------------- */
const pointers = new Map();
let dragStart = null, pinchDist = 0, moved = false, dragItem = null, paintStroke = null;
canvas.addEventListener("pointerdown", e => {
  view.panVX = view.panVY = 0;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) {
    dragStart = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = false;
    if (state.home.paveMode && state.scene === "home") {
      moved = true;                       // 铺路拖刷不触发点击/平移
      paintStroke = { material: state.home.paveTool, cells: [], lockedShown: false, lastX: null, lastY: null };
      const w = screenToWorld(e.clientX, e.clientY);
      paintStroke.lastX = w.gx; paintStroke.lastY = w.gy;
      paintPathAt(w.gx, w.gy, paintStroke);
    } else if (state.home.decorateMode && (state.scene === "home" || state.scene === "cottage")) {
      const type = state.scene === "home" ? "yard" : "furniture";
      const item = type === "yard" ? yardItemAt(e.clientX, e.clientY)
                                   : furnitureAt(e.clientX, e.clientY);
      if (item) {
        const w = screenToWorld(e.clientX, e.clientY);
        dragItem = { type, item, dx: w.gx - item.x, dy: w.gy - item.y,
                     origX: item.x, origY: item.y };
        selectOwnedItem(type, item);
        refreshHomeUI();
      }
    }
  }
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchDist = Math.hypot(a.x - b.x, a.y - b.y); moved = true;
  }
});
canvas.addEventListener("pointermove", e => {
  if (!pointers.has(e.pointerId)) return;
  const prev = pointers.get(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchDist > 0) view.targetZoom = clamp(view.targetZoom * d / pinchDist, .2, 1.6);
    pinchDist = d; return;
  }
  if (dragStart && Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 7) moved = true;
  if (paintStroke) {
    const w = screenToWorld(e.clientX, e.clientY);
    const lx = paintStroke.lastX == null ? w.gx : paintStroke.lastX;
    const ly = paintStroke.lastY == null ? w.gy : paintStroke.lastY;
    const dist = Math.hypot(w.gx - lx, w.gy - ly);
    const steps = Math.max(1, Math.ceil(dist / .35));
    for (let k = 1; k <= steps; k++) {
      paintPathAt(lx + (w.gx - lx) * k / steps, ly + (w.gy - ly) * k / steps, paintStroke);
    }
    paintStroke.lastX = w.gx; paintStroke.lastY = w.gy;
    return;
  }
  if (dragItem && moved) {
    /* 网格吸附 0.5 格，物品始终与地面对齐 */
    const w = screenToWorld(e.clientX, e.clientY), item = dragItem.item;
    item.x = Math.round((w.gx - dragItem.dx) * 2) / 2;
    item.y = Math.round((w.gy - dragItem.dy) * 2) / 2;
    return;
  }
  if (moved) {
    const ddx = (e.clientX - prev.x) / (TW / 2 * view.zoom);
    const ddy = (e.clientY - prev.y) / (TH / 2 * view.zoom);
    const mx = -(ddx + ddy) / 2, my = -(ddy - ddx) / 2;
    view.panGX = clamp(view.panGX + mx, -16, 16);
    view.panGY = clamp(view.panGY + my, -16, 16);
    view.panVX = mx * 14; view.panVY = my * 14;      // 松手惯性
    view.following = false;
  }
});
function endPointer(e) {
  const wasClick = pointers.size === 1 && dragStart && !moved &&
    performance.now() - dragStart.t < 600;
  pointers.delete(e.pointerId);
  if (pointers.size === 0) dragStart = null;
  if (paintStroke) {
    if (paintStroke.cells.length) {
      window.TownApp.onPavePath(paintStroke.cells, paintStroke.material,
        Object.assign({}, pathTiles()));
      toast(paintStroke.material === "erase"
        ? "擦掉 " + paintStroke.cells.length + " 格，恢复青草地"
        : PAVE_NAMES[paintStroke.material] + "铺好 " + paintStroke.cells.length + " 格");
    }
    paintStroke = null;
    refreshHomeUI();
  }
  if (dragItem && moved) {
    const { type, item, origX, origY } = dragItem;
    const ok = type === "yard" ? yardRectValid(item, item.x, item.y, item.id)
      : furnitureRectValid(item, item.x, item.y, item.floor, item.id);
    if (!ok) {
      const intoLocked = type === "yard" && lockedYardRect() &&
        rectsOverlap({ x: item.x, y: item.y, w: item.w, h: item.d }, lockedYardRect(), 0);
      const intoRoomLocked = type === "furniture" && roomRect().lockedRects.some(r =>
        rectsOverlap({ x: item.x, y: item.y, w: item.w, h: item.d }, r, 0));
      const dropX = item.x, dropY = item.y;
      item.x = origX; item.y = origY;
      const why = type === "yard"
        ? yardRectReason(item, dropX, dropY, item.id)
        : furnitureRectReason(item, dropX, dropY, item.floor, item.id);
      toast(intoRoomLocked
        ? "屋里另一半已锁定，开通会员解锁更大面积"
        : intoLocked
        ? "普通院子只能摆在可用半区，开通会员解锁另一半"
        : (why || "这里放不下「" + item.name + "」，换个位置试试"));
    } else {
      toast("「" + item.name + "」放好啦");
      if (type === "yard") {
        window.TownApp.onPlaceYardItem(item);
        window.TownApp.onMoveItem(item.id, item.x, item.y, item.rot, item);
      } else window.TownApp.onPlaceFurniture(item);
      window.TownApp.onDecorate("move", item);
    }
    refreshHomeBlocked(); refreshCottageBlocked(); refreshHomeUI();
  }
  dragItem = null;
  if (wasClick) handleClick(e.clientX, e.clientY);
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", e => {
  if (dragItem) { dragItem.item.x = dragItem.origX; dragItem.item.y = dragItem.origY; }
  if (paintStroke && paintStroke.cells.length)
    window.TownApp.onPavePath(paintStroke.cells, paintStroke.material,
      Object.assign({}, pathTiles()));
  pointers.delete(e.pointerId); dragStart = null; dragItem = null; paintStroke = null;
});
canvas.addEventListener("wheel", e => {
  e.preventDefault();
  view.targetZoom = clamp(view.targetZoom * (e.deltaY < 0 ? 1.1 : .91), .2, 1.6);
}, { passive: false });

function furnitureAt(sx, sy) {
  const w = screenToWorld(sx, sy);
  const sorted = state.home.furniture.filter(f => f.floor === state.home.floor)
    .sort((a, b) => (b.x + b.y) - (a.x + a.y));
  for (const f of sorted) {
    if (f.kind === "rug") continue;
    const ctr = project(f.x + f.w / 2, f.y + f.d / 2, 1.5);
    const inRect = w.gx >= f.x - .25 && w.gx < f.x + f.w + .25 &&
                   w.gy >= f.y - .25 && w.gy < f.y + f.d + .25;
    if (inRect || Math.hypot(ctr.x - sx, ctr.y - sy) < 52 * view.zoom + 16) return f;
  }
  for (const f of sorted) {
    if (f.kind !== "rug") continue;
    if (w.gx >= f.x - .3 && w.gx < f.x + f.w + .3 && w.gy >= f.y - .3 && w.gy < f.y + f.d + .3) return f;
  }
  return null;
}
function yardItemAt(sx, sy) {
  const w = screenToWorld(sx, sy);
  const items = yardItems().filter(it => it.kind !== "house");
  let bestIn = null, bestInDist = Infinity;
  for (const it of items) {
    if (w.gx >= it.x - .25 && w.gx < it.x + it.w + .25 && w.gy >= it.y - .25 && w.gy < it.y + it.d + .25) {
      const d = Math.hypot(w.gx - (it.x + it.w / 2), w.gy - (it.y + it.d / 2));
      if (d < bestInDist) { bestInDist = d; bestIn = it; }
    }
  }
  if (bestIn) return bestIn;
  let bestNear = null, bestNearDist = Infinity;
  const maxR = 44 * view.zoom + 12;
  for (const it of items) {
    const z = (it.kind === "farmplot" || it.kind === "picnic" || it.kind === "pond") ? 0.25 : 1.4;
    const ctr = project(it.x + it.w / 2, it.y + it.d / 2, z);
    const d = Math.hypot(ctr.x - sx, ctr.y - sy);
    if (d < maxR && d < bestNearDist) { bestNearDist = d; bestNear = it; }
  }
  if (bestNear) return bestNear;
  const house = houseItem();
  if (house) {
    const ctr = project(house.x + house.w / 2, house.y + house.d / 2);
    const hw = yardSpec().houseW * view.zoom;
    if (Math.abs(sx - ctr.x) < hw / 2 && sy > ctr.y - hw * 1.12 && sy < ctr.y + 90 * view.zoom)
      return house;
  }
  return null;
}
function handleHomeClick(sx, sy) {
  const w = screenToWorld(sx, sy), pet = state.home.pet, spec = yardSpec();
  if (state.home.paveMode) return;       // 铺路已在 pointerdown/move 处理
  if (inLockedYard(w.gx, w.gy)) { if (visitState) { toast("这里是 TA 还没开放的半区"); return; } openMembership("yard"); return; }
  if (state.home.decorateMode) {
    const item = yardItemAt(sx, sy);
    if (item) {
      selectOwnedItem("yard", item); refreshHomeUI();
      toast("「" + item.name + "」· 拖动摆放，或用下方工具旋转/收回/上架");
    } else { selectOwnedItem(null, null); refreshHomeUI(); }
    return;
  }
  const petQ = project(pet.x, pet.y, 1.4);
  if (hasYardPet() && Math.hypot(petQ.x - sx, petQ.y - sy) < 44) {
    if (visitState) { toast(pet.name + "好奇地看着你"); return; }
    walkNear(pet.x, pet.y);
    if (pet.satiety < 50) feedPet();
    else { toast(pet.name + "蹭了蹭你，饱食度 " + pet.satiety + "%"); sayBubble("me", pet.name + "!", 3); }
    return;
  }
  const visitor = visitState ? null : homeVisitor();
  if (visitor) { const vQ = project(visitor.x, visitor.y, 1.7); if (Math.hypot(vQ.x - sx, vQ.y - sy) < 42) { openVisitors("visitors"); return; } }
  if (false) { openVisitors("visitors"); return; }
  if (Math.hypot(HOME_YARD.gate.gx - w.gx, HOME_YARD.gate.gy - w.gy) < 1.6) {
    exitHome(); return;
  }
  const item = yardItemAt(sx, sy);
  if (item) {
    if (item.kind === "house") {
      const door = houseDoor(item);
      walkNear(door[0], door[1]); enterCottage(); return;
    }
    if (item.kind === "farmplot") { if (visitState) { toast("参观中，只能看看哦"); return; } homePlotAction(item.plotIndex, true); return; }
    if (item.kind === "board" || item.kind === "mailbox") { if (visitState) { toast("参观中，只能看看哦"); return; } openVisitors("visitors"); return; }
    selectOwnedItem("yard", item);
    if (!visitState) toast("「" + item.name + "」" + (item.value ? " · 家园值 +" + item.value : "") +
          "，点底部「布置」可拖动");
    return;
  }
  const tx = Math.floor(w.gx), ty = Math.floor(w.gy);
  if (walkableAt(HOME_ZONE, tx, ty)) {
    focusHome(clamp(w.gx, spec.usable.x + 2, spec.usable.x + spec.usable.w - 2),
              clamp(w.gy, spec.usable.y + 2, spec.usable.y + spec.usable.h - 2));
    walkTo(tx + .5, ty + .5); return;
  }
  badMarker = { x: w.gx, y: w.gy, until: performance.now() / 1000 + 1.1 };
  toast("点青草地走动，点底部「布置」移动房子设施，或在布置页铺石头路");
}
function handleCottageClick(sx, sy) {
  const w = screenToWorld(sx, sy), pet = state.home.pet, room = roomRect();
  if (inRoomLocked(w.gx, w.gy)) { if (visitState) { toast("这里是 TA 还没开放的半区"); return; } openMembership("cottage"); return; }
  if (state.home.decorateMode) {
    const f = furnitureAt(sx, sy);
    if (f) {
      selectOwnedItem("furniture", f); refreshHomeUI();
      toast("「" + f.name + "」· 拖动摆放，或用下方工具旋转/收回/上架");
    } else { selectOwnedItem(null, null); refreshHomeUI(); }
    return;
  }
  const roomU0 = room.usable;
  const doorQ = project(roomU0.x, roomU0.y + roomU0.h - 1.7, 2);
  if (state.home.floor !== 2 && (Math.hypot(doorQ.x - sx, doorQ.y - sy) < 62 ||
      (w.gx < roomU0.x + 1 && w.gy > roomU0.y + roomU0.h - 3.4 && w.gy < roomU0.y + roomU0.h))) {
    exitCottage(); return;
  }
  const stair = stairRect();
  const stairQ = project(stair.x + 1.8, stair.y + 1.8, 3.4);
  if (stairBlockRects().some(r => w.gx >= r.x - .3 && w.gx < r.x + r.w + .3 &&
       w.gy >= r.y - .3 && w.gy < r.y + r.h + .3) ||
      Math.hypot(stairQ.x - sx, stairQ.y - sy) < 58) {
    enterFloor(state.home.floor === 2 ? 1 : 2); return;
  }
  const petQ = project(pet.x, pet.y, 1.4);
  if (hasYardPet() && Math.hypot(petQ.x - sx, petQ.y - sy) < 44) {
    if (visitState) { toast(pet.name + "好奇地看着你"); return; }
    if (pet.satiety < 50) feedPet();
    else toast(pet.name + "在屋里打滚，饱食度 " + pet.satiety + "%");
    return;
  }
  const f = furnitureAt(sx, sy);
  if (f) {
    selectOwnedItem("furniture", f);
    toast("「" + f.name + "」· 家园值 +" + f.value + "，点底部「布置」可拖动");
    return;
  }
  const tx = Math.floor(w.gx), ty = Math.floor(w.gy);
  const roomU = roomRect().usable;
  if (tx >= roomU.x && tx < roomU.x + roomU.w && ty >= roomU.y && ty < roomU.y + roomU.h &&
      walkableAt(COTTAGE_ZONE, tx, ty)) {
    walkTo(tx + .5, ty + .5); return;
  }
  toast(state.home.floor === 2 ? "点地板走动，点拐角楼梯回一楼" : "点地板走动，点拐角楼梯上下楼，点房门回院子");
}
function isEnLang() { try { var l = (window.getLang && window.getLang()) || localStorage.getItem("tl_lang") || document.documentElement.lang || "zh"; return String(l).toLowerCase().indexOf("en") === 0; } catch (_) { return false; } }
const townSpriteAlphaCache = new Map();
function handleClick(sx, sy) {
  if (state.scene === "home") { handleHomeClick(sx, sy); return; }
  if (state.scene === "cottage") { handleCottageClick(sx, sy); return; }
  const zone = ZONES[state.zone];
  const w = screenToWorld(sx, sy);
  const tx0 = Math.floor(w.gx), ty0 = Math.floor(w.gy);
  const clickedRoad = walkableAt(zone, tx0, ty0);
  /* 人物（最高优先：覆盖身体、头部与名牌，点击立刻触发对话气泡） */
  const NPC_LINES = {
    hana:  ["Hi! Welcome to town! 今天也要一起练英语哦～", "你好呀！去咖啡馆点杯拿铁聊两句吧 ☕", "Nice to see you! 今天的目标完成了吗？"],
    sofia: ["Hello! 集市这边有咖啡馆、商店和英语擂台～", "你好呀！刚逛完小镇商店，新家具超好看 ✨", "Hey! 要不要一起去语言咖啡馆练口语？"],
    lucas: ["Hi! 舞台晚上有活动，记得来看看！", "今天练了几道题？一起冲榜吧！"],
    ruby:  ["你好呀！今天小镇的阳光真舒服 ☀️", "Hi there! 喜欢我的新穿搭吗？"],
    emma:  ["草坪好舒服～刚背完今天的单词！", "Hi! 一起去宠物公园看看小家伙吧 🐾"],
    ben:   ["Hey! 刚打完一局擂台，超刺激！", "你好呀！沿着小路逛逛小镇吧～"],
    mia:   ["海风好舒服！欢迎来海湾街区做客 🌊", "Hi! 海边的落日超美哦～"],
    ken:   ["森林溪谷好安静，适合练听力 🌲", "你好！听着溪水声背单词很放松～"],
    ava:   ["山顶花园的樱花开啦 🌸 欢迎来玩！", "Hi! 从山顶看整个小镇超好看～"],
    anan:  ["你好呀！要不要去集市逛逛？", "Hi! 今天的每日任务别忘了做哦～"]
  };
  for (const pl of remotePlayers()) {          // T247 实时在线玩家：点击打开资料卡
    const sBody = project(pl.x, pl.y, 1.25);
    const sHead = project(pl.x, pl.y, 2.2);
    const sTag  = project(pl.x, pl.y, 2.65);
    if (Math.hypot(sBody.x - sx, sBody.y - sy) < 42 ||
        Math.hypot(sHead.x - sx, sHead.y - sy) < 38 ||
        Math.hypot(sTag.x - sx, sTag.y - sy) < 34) {
      try { if (window.TLTownPresence && window.TLTownPresence.openCard) window.TLTownPresence.openCard(pl); } catch (_) {}
      return;
    }
  }
  for (const pl of state.players) {
    if (pl.zone !== state.zone || liveNpcHidden(pl)) continue;
    const sBody = project(pl.x, pl.y, 1.25);
    const sHead = project(pl.x, pl.y, 2.2);
    const sTag  = project(pl.x, pl.y, 2.65);
    if (Math.hypot(sBody.x - sx, sBody.y - sy) < 42 ||
        Math.hypot(sHead.x - sx, sHead.y - sy) < 38 ||
        Math.hypot(sTag.x - sx, sTag.y - sy) < 34) {
      walkNear(pl.x, pl.y);
      const pool = NPC_LINES[pl.id] || GREET_REPLIES;
      const idx = (pl._dlgIdx || 0) % pool.length;
      pl._dlgIdx = idx + 1;
      const line = pool[idx];
      sayBubble(pl.id, line, 8);
      toast(pl.name + "：「" + line + "」");
      try { window.TownApp.onGreet(pl.id); } catch (_) {}
      return;
    }
  }
  /* 传送门 */
  for (const po of zone.portals) {
    const sign = project(po.x, po.y, 2.6);
    if (Math.hypot(po.x - w.gx, po.y - w.gy) < 1.5 ||
        Math.hypot(sign.x - sx, sign.y - sy) < 56 * view.zoom + 14) { switchZone(po.to); return; }
  }
  /* 小镇中心四区方向牌：点击显示各区方向导览提示 */
  if (state.zone === "center") {
    const sp = project(22.6, 16.6);
    if (Math.abs(sx - sp.x) < 64 * view.zoom &&
        sy > sp.y - 140 * view.zoom && sy < sp.y + 10 * view.zoom) {
      toast(isEnLang()
        ? "🧭 Town Signpost: N Hilltop Garden · W Seaview Bay · E Market Street · S Forest Valley"
        : "🧭 小镇中心路标：北去山顶花园 · 西去海景湾 · 东去中心商业街 · 南去森林溪谷");
      return;
    }
  }
  /* 中心广场与街区装饰地标（喷泉、野餐垫、花坛、迎客 Qiqi、摊位等）点击有友好互动反馈 */
  const DECOR_INFO = {
    fountain: ["⛲ 中心许愿喷泉：听着水声背单词，今天也会好运满满！", "⛲ Central Wishing Fountain: Take a breather and make a wish!"],
    picnic:   ["🧺 草坪野餐垫：阳光正好，坐下来歇一会儿吧～", "🧺 Picnic Blanket: Sunny spot to relax between practice sessions!"],
    planter:  ["🌸 街区花坛：小镇居民一起打理的四季花坛。", "🌸 Town Flowerbed: Seasonal blooms cared for by town neighbors."],
    fox:      ["🦊 奇奇在这里迎客：欢迎来到 TeamLingua 小镇！", "🦊 Qiqi welcomes you to TeamLingua Town!"],
    stall:    ["🎪 集市小摊：逛逛小镇集市，每天都有新鲜好物。", "🎪 Market Stall: Browse the town market for daily surprises!"]
  };
  for (const d of (zone.decor || [])) {
    const info = DECOR_INFO[d.kind];
    if (!info) continue;
    const dp = project(d.x, d.y);
    const hitR = (d.kind === "fountain" || d.kind === "stall") ? 56 * view.zoom : 40 * view.zoom;
    if (Math.hypot(sx - dp.x, sy - (dp.y - 18 * view.zoom)) < hitR || Math.hypot(w.gx - d.x, w.gy - d.y) < 1.35) {
      walkNear(d.x, d.y);
      toast(isEnLang() ? info[1] : info[0]);
      return;
    }
  }
  /* 小镇中心：车站传送点 + 装饰功能（靠南的优先，避免误吞前方小路） */
  const featureHits = [...zone.features].sort((a, b) => (b.y + b.h) - (a.y + a.h));
  for (const f of featureHits) {
    const ctr = project(f.x + f.w / 2, f.y + f.h / 2);
    const bw = (f.w + f.h) * 28 * view.zoom;
    const tall = f.key === "station" ? 195 : f.key === "stage" ? 175 :
                 f.key === "wishing-tree" ? 210 : 105;
    const inRect = w.gx >= f.x && w.gx <= f.x + f.w && w.gy >= f.y && w.gy <= f.y + f.h;
    let onSprite = false;
    if (f.key === "station") onSprite = hitsBuildingSprite("station", { x: 6, y: 4.54, w: 10, h: 6 }, 410);
    else if (f.key === "stage") onSprite = hitsBuildingSprite("stage", { x: 25, y: 6, w: 8, h: 5 }, 404, { oy: -.1 });
    if ((inRect || onSprite) && !outsidePropHit(f.x, f.y, f.w, f.h)) {
      if (f.key === "station") { walkNear(f.walk[0], f.walk[1]); openStation(); }
      else openFeature(f);
      return;
    }
  }
  /* 点击只认地面等距占地，以及建筑精灵的不透明像素。
     旧逻辑用屏幕轴对齐大矩形，旁边的路灯、马路、灌木也会弹出地块/房屋信息。 */
  const inGroundRect = (x, y, rw, rh) =>
    w.gx >= x && w.gx <= x + rw && w.gy >= y && w.gy <= y + rh;
  
  function spriteAlphaAt(name, ix, iy) {
    let data = townSpriteAlphaCache.get(name);
    const img = clayImg[name];
    if (!img || !img.complete || !img.naturalWidth) return 0;
    if (!data) {
      try {
        const off = document.createElement("canvas");
        off.width = img.naturalWidth; off.height = img.naturalHeight;
        const og = off.getContext("2d", { willReadFrequently: true });
        og.drawImage(img, 0, 0);
        data = og.getImageData(0, 0, off.width, off.height);
        townSpriteAlphaCache.set(name, data);
      } catch (_) { return 0; }
    }
    const px = Math.floor(ix), py = Math.floor(iy);
    if (px < 0 || py < 0 || px >= data.width || py >= data.height) return 0;
    return data.data[(py * data.width + px) * 4 + 3];
  }
  function hitsBuildingSprite(name, rect, width, opts) {
    if (!name || !clayReady(name)) return false;
    opts = opts || {};
    const img = clayImg[name];
    const cx = rect.x + rect.w / 2 + (opts.ox || 0);
    const cy = rect.y + rect.h / 2 + (opts.oy || 0);
    const ctr = P(cx, cy);
    const g = footprintGeom(name, width, opts.flip);
    const offX = (g.fcx - .5) * width, offY = (g.fcy - 1) * g.h;
    const anchorX = ctr.x - (g.m[0] * offX + g.m[2] * offY);
    const anchorY = ctr.y - (g.m[1] * offX + g.m[3] * offY);
    let x = (sx - view.w / 2) / view.zoom - anchorX;
    let y = (sy - view.h * .5) / view.zoom - anchorY;
    if (opts.flip) x = -x;
    const m = g.m;
    const det = m[0] * m[3] - m[2] * m[1];
    if (!det) return false;
    const u = (m[3] * x - m[2] * y) / det;
    const v = (-m[1] * x + m[0] * y) / det;
    if (u < -width / 2 || u > width / 2 || v < -g.h || v > 0) return false;
    const ix = (u + width / 2) / width * img.naturalWidth;
    const iy = (v + g.h) / g.h * img.naturalHeight;
    return spriteAlphaAt(name, ix, iy) > 36;
  }
  function hitsPropSprite(name, gx, gy, width) {
    if (!name || !clayReady(name)) return false;
    const img = clayImg[name];
    const h = width * img.naturalHeight / img.naturalWidth;
    const base = P(gx, gy);
    const x = (sx - view.w / 2) / view.zoom - base.x;
    const y = (sy - view.h * .5) / view.zoom - base.y;
    if (x < -width / 2 || x > width / 2 || y < -h || y > 0) return false;
    const ix = (x + width / 2) / width * img.naturalWidth;
    const iy = (y + h) / h * img.naturalHeight;
    return spriteAlphaAt(name, ix, iy) > 36;
  }
  function propBlocks(gx, gy, front) {
    return (gx + gy) > front - 0.15;
  }
  function outsidePropHit(x, y, rw, rh) {
    const front = x + rw + y + rh;
    for (const l of zone.lamps) {
      if (l.x >= x && l.x <= x + rw && l.y >= y && l.y <= y + rh) continue;
      
      if (hitsPropSprite("lamp", l.x, l.y, 26)) return true;
    }
    for (const t of zone.trees) {
      if (t.x >= x && t.x <= x + rw && t.y >= y && t.y <= y + rh) continue;
      if (!propBlocks(t.x, t.y, front)) continue;
      const s0 = t.s || 1;
      const width = (t.type === "pine" ? 80 : t.type === "palm" ? 86 : 92) * s0;
      const name = { round: "tree-round", pine: "tree-pine", cherry: "tree-cherry", palm: "tree-palm" }[t.type];
      if (hitsPropSprite(name, t.x, t.y, width)) return true;
    }
    return false;
  }
  function houseSpriteHit(o) {
    if (!(o.occupied || o.id === state.myHome.plotId)) return false;
    if (o.vip) {
      const L = vipLayout(o);
      const sprite = o.id === 1 ? "house-sea" : o.zone === "hill" ? "house-hill" : "house-estate";
      return hitsBuildingSprite(sprite, o, L.width, {
        flip: L.east, ox: L.hu - o.w / 2, oy: L.hv - o.h / 2
      });
    }
    const sprite = HOUSE_SPRITES[(o.variant + o.id) % 3];
    const width = o.h >= 6 ? 238 : 216;
    const oy = o.h >= 6 ? -.32 : -.2;
    return hitsBuildingSprite(sprite, o, width, { flip: o.gateSide === "E", oy });
  }
  function venueSpriteHit(v) {
    if (v.reserved) return false;
    if (v.key === "petpark") return hitsBuildingSprite("venue-petpark", v, 284);
    const sprite = { cafe: "venue-cafe", shop: "venue-shop", learn: "venue-learn", arena: "venue-arena" }[v.key];
    return hitsBuildingSprite(sprite, v, 268, { oy: -.25 });
  }
  /* 公共场所：占地菱形内，或点在建筑不透明像素上 */
  const venueHits = [...zone.venues].sort((a, b) => (b.x + b.y) - (a.x + a.y));
  for (const v of venueHits) {
    if ((inGroundRect(v.x, v.y, v.w, v.h) || venueSpriteHit(v)) && !outsidePropHit(v.x, v.y, v.w, v.h)) {
      openVenueInfo(v);
      return;
    }
  }
  /* 住宅：院子占地内，或点在房屋不透明像素上（选空地模式下扩大命中范围并支持点「可安家」标签） */
  const hits = zone.plots
    .map(p => ({ p, d: p.x + p.y }))
    .sort((a, b) => b.d - a.d);
  for (const hit of hits) {
    const o = hit.p;
    const labelHit = pickMode && !state.myPlotId && !o.occupied && (() => {
      const lq = project(o.x + o.w / 2, o.y + o.h / 2, 0);
      return Math.abs(sx - lq.x) < 72 && Math.abs(sy - (lq.y + 15)) < 26;
    })();
    const pickHit = pickMode && !state.myPlotId && !o.occupied && (inGroundRect(o.x - .9, o.y - .9, o.w + 1.8, o.h + 1.8) || labelHit);
    if (pickHit || ((inGroundRect(o.x, o.y, o.w, o.h) || houseSpriteHit(o)) && !outsidePropHit(o.x, o.y, o.w, o.h))) {
      openPlotInfo(o);
      return;
    }
  }
  /* 道路行走 */
  const tx = Math.floor(w.gx), ty = Math.floor(w.gy);
  if (walkableAt(zone, tx, ty)) { walkTo(tx + .5, ty + .5); return; }
  badMarker = { x: w.gx, y: w.gy, until: performance.now() / 1000 + 1.1 };
  const t = (tx >= 0 && ty >= 0 && tx < GRID && ty < GRID) ? zone.tiles[ty][tx] : "";
  toast(t === "water" || t === "stream" ? "水面不能走哦，沿着小路和木栈道逛吧" : "草地不能踩，点小路走过去吧");
}

/* =====================================================================
   对外接口 window.TownApp
   真实业务对接：直接覆盖 onXxx 回调即可（壳子内部已完成切区/行走/弹窗，
   回调在动作发生时被调用）；用 setState 注入真实地块与玩家数据。
   ===================================================================== */

/* ---------------- T233 参观别人的新版家园（只读） ---------------- */
const cloneJson = v => JSON.parse(JSON.stringify(v));
function defaultVisitHome(info) {
  /* T244c: 别人的院子默认也只有草地、房子和一圈栏杆，不预置摆件、菜地和石头路 */
  const h = cloneJson(DEFAULT_HOME_T233);
  const member = info.membership === "member";
  h.membership = member ? "member" : "normal";
  h.theme = "chinese";
  h.visitors = [];
  h.stars = 0;
  h.floor2Unlocked = null;
  h.pet = Object.assign({}, h.pet, { adopted: false, name: "", satiety: 80, src: "" });
  h.yardLayouts.member = [{ id: "house", kind: "house", x: 9, y: 9 }];
  h.yardLayouts.normal = [{ id: "house", kind: "house", x: 8, y: 9 }];
  h.pathTiles.member = {};
  h.pathTiles.normal = {};
  return h;
}
function savedVisitHome(ownerId) {
  if (!ownerId || String(ownerId).indexOf("sim-") === 0 || ownerId === "local-me") return null;
  try {
    const raw = localStorage.getItem("tl_home_v3_" + ownerId);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v === "object" ? v : null;
  } catch (_) { return null; }
}
function refreshVisitChrome() {
  const on = !!visitState;
  document.body.classList.toggle("tl-visiting", on);
  const back = $("backHomeBtn");
  if (back) {
    const span = back.querySelector("span");
    if (on) {
      if (!back.hasAttribute("data-visit-label") && span) back.setAttribute("data-visit-label", span.textContent);
      if (span && span.textContent !== "返回小镇") span.textContent = "返回小镇";
    } else if (back.hasAttribute("data-visit-label")) {
      if (span) span.textContent = back.getAttribute("data-visit-label") || "首页";
      back.removeAttribute("data-visit-label");
    }
  }
  let mine = $("visitMineBtn");
  if (on && !mine) {
    mine = document.createElement("button");
    mine.type = "button"; mine.id = "visitMineBtn"; mine.className = "glass";
    mine.textContent = "↩ 回我家";
    mine.addEventListener("click", () => leaveVisit("mine"));
    const stage = $("stage"); if (stage) stage.appendChild(mine);
  }
  if (mine) mine.hidden = true;
  let badge = $("visitBadge");
  if (on && !badge) {
    badge = document.createElement("div");
    badge.id = "visitBadge"; badge.className = "glass";
    const stage = $("stage"); if (stage) stage.appendChild(badge);
  }
  /* T244: 参观别人院子时不再显示「参观中 · 只看不改」 */
  if (badge) badge.hidden = true;
}
function visitHome(info) {
  info = info || {};
  if (visitState) restoreVisit(false);
  let raw = null;
  try { raw = window.TownApp.__ownHomeKey ? localStorage.getItem(window.TownApp.__ownHomeKey()) : null; } catch (_) {}
  visitState = null;
  const snap = {
    home: cloneJson(state.home),
    myHome: cloneJson(state.myHome),
    scene: state.scene, zone: state.zone,
    px: state.myPlayer.x, py: state.myPlayer.y,
    raw
  };
  const plotId = Number.isFinite(+info.plotId) && +info.plotId > 0 ? +info.plotId : null;
  const plot = plotId ? ALL_PLOTS.find(p => p.id === plotId) : null;
  const zone = plot ? plot.zone : (info.zone || "bay");
  const saved = info.home && typeof info.home === "object" ? info.home : savedVisitHome(info.ownerId);
  let home;
  if (saved) {
    home = Object.assign(defaultVisitHome({ membership: info.membership, zone }), cloneJson(saved));
    if (!saved.yardLayouts && !saved.layout && !saved.yardItems) home.yardLayouts = defaultVisitHome({ membership: home.membership || info.membership, zone }).yardLayouts;
    if (!saved.furnitureLayouts && !saved.furniture) home.furnitureLayouts = cloneJson(DEFAULT_HOME_T233.furnitureLayouts);
    // Visiting starts empty unless the visitor entry supplied the owner's server-side pet.
    home.pet = info.pet && info.pet.adopted === true && info.pet.name
      ? Object.assign({}, home.pet || {}, info.pet)
      : Object.assign({}, home.pet || {}, { adopted: false, name: "", src: "" });
  } else {
    home = defaultVisitHome({ membership: info.membership, zone });
  }
  home.theme = "chinese";
  home.visitors = [];
  home.floor = 1;
  delete home.furniture;            // 初始 furniture 是空数组，传进去会把当前规格的室内家具清空
  if (plot) state.myHome = { zoneId: plot.zone, plotId: plot.id };
  else state.myHome = { zoneId: zone, plotId: null };
  window.TownApp.setState({ silent: true, home });
  visitState = { name: String(info.name || "邻居").slice(0, 24), ownerId: info.ownerId || null,
                 plotId, zone, snap, fromScene: snap.scene };
  state.home.decorateMode = false; state.home.paveMode = false; selectOwnedItem(null, null);
  state.home.todayDismissed = false;
  const enter = () => {
    state.scene = "home";
    HOME_ZONE = makeHomeZone();
    const spec = yardSpec(), me = state.myPlayer;
    me.x = spec.spawn[0]; me.y = spec.spawn[1]; animOf(me).path = []; destMarker = null;
    const pet = state.home.pet;
    pet.x = pet.tx = spec.petHome[0]; pet.y = pet.ty = spec.petHome[1];
    state.home.focus = spec.focus.slice();
    view.targetZoom = homeZoom();
    setBottomNav("home", null);
    refreshVisitChrome();
  };
  if (!sceneFade(enter)) { enter(); snapCamera(); refreshZoneUI(); }
  return true;
}
function restoreVisit(keepScene) {
  if (!visitState) return null;
  const v = visitState, snap = v.snap;
  visitState = null;
  state.home = state.home; 
  const restored = cloneJson(snap.home);
  Object.keys(state.home).forEach(k => { if (!(k in restored)) delete state.home[k]; });
  Object.assign(state.home, restored);
  state.myHome = cloneJson(snap.myHome);
  state.home.decorateMode = false; state.home.paveMode = false; selectOwnedItem(null, null);
  syncFurnitureLayout();
  normalizeOwnedItems();
  refreshCottageBlocked();
  HOME_ZONE = makeHomeZone();
  document.body.classList.remove("tl-visiting");
  refreshVisitChrome();
  try {
    if (window.TownApp.__ownHomeKey) {
      const key = window.TownApp.__ownHomeKey();
      const now = localStorage.getItem(key);
      if (snap.raw == null) { if (now != null) localStorage.removeItem(key); }
      else if (now !== snap.raw) localStorage.setItem(key, snap.raw);
    }
  } catch (_) {}
  return { v, snap };
}
function leaveVisit(dest) {
  if (!visitState) return;
  const r = restoreVisit(false);
  const snap = r.snap;
  sceneFade(() => {
    const me = state.myPlayer;
    animOf(me).path = []; destMarker = null;
    if (dest === "mine") {
      state.scene = "home";
      HOME_ZONE = makeHomeZone();
      const spec = yardSpec();
      me.x = spec.spawn[0]; me.y = spec.spawn[1];
      const pet = state.home.pet;
      pet.x = pet.tx = spec.petHome[0]; pet.y = pet.ty = spec.petHome[1];
      state.home.focus = spec.focus.slice();
      view.targetZoom = homeZoom();
      setBottomNav("home", null);
    } else {
      state.scene = "town";
      const zoneId = ZONES[r.v.zone] ? r.v.zone : snap.zone;
      state.zone = zoneId; me.zone = zoneId;
      const plot = r.v.plotId ? ALL_PLOTS.find(p => p.id === r.v.plotId) : null;
      const spawn = plot && plot.gate ? [plot.gate.gx + plot.gate.dx * 1.2, plot.gate.gy + plot.gate.dy * 1.2]
        : (snap.scene === "town" && snap.zone === zoneId ? [snap.px, snap.py] : ZONE_META[zoneId].arrival);
      me.x = spawn[0]; me.y = spawn[1];
      view.targetZoom = view.w > 760 ? .8 : .52;
      setBottomNav("town", "home");
      window.TownApp.onExitHome(zoneId);
    }
    refreshVisitChrome();
  });
}

window.TownApp = {
  version: "2.0.0",
  onSwitchZone(zoneId) { toast("已来到" + ZONE_META[zoneId].name); },
  onOpenStation() { console.log("[TownApp] onOpenStation"); },
  onGoHome() { console.log("[TownApp] onGoHome", state.myHome); },
  /* 装饰功能接口：'wishing-tree'|'fishing'|'stage'|'market-stall'|'notice-board'|'photo-spot'
     目前只做装饰，真实功能想好后覆盖此回调接入即可。 */
  onOpenFeature(featureKey) {
    toast("「" + (FEATURE_NAMES[featureKey] || featureKey) + "」功能即将开放，先逛逛吧");
    console.log("[TownApp] onOpenFeature", featureKey);
  },
  onEnterPlot(plotId) {
    const p = ALL_PLOTS.find(q => q.id === plotId);
    if (!p) return;
    if (p.occupied) toast("进入 #" + plotId + " " + p.owner + " 的院子（演示：真实院子场景待接入）");
    else toast("已为你预留 #" + plotId + " 空地（演示：入住流程待接入）");
    sayBubble("me", p.occupied ? "串门啦！" : "这块地不错！");
  },
  onOpenVenue(venueKey) {
    const v = VENUE_DEFS.find(q => q.key === venueKey);
    if (!v) return;
    toast(v.reserved ? v.name + "筹备中，敬请期待" : "打开「" + v.name + "」（演示：真实功能待接入）");
  },
  onOpenOutfit() { console.log("[TownApp] onOpenOutfit"); },
  /* 家园回调：壳子内已完成场景/种菜/收获/卖出/布置，覆盖即可接真实数据 */
  onEnterHome(plotId) { console.log("[TownApp] onEnterHome", plotId); },
  onExitHome(zoneId) { console.log("[TownApp] onExitHome", zoneId); },
  onPlant(seedKey, plotIndex) { console.log("[TownApp] onPlant", seedKey, plotIndex); },
  onHarvest(plotIndex, seedKey) { console.log("[TownApp] onHarvest", plotIndex, seedKey); },
  onWater(plotIndex) { console.log("[TownApp] onWater", plotIndex); },
  onSellBasket(value, count) { console.log("[TownApp] onSellBasket", value, count); },
  onUnlockPlot(plotIndex) { console.log("[TownApp] onUnlockPlot", plotIndex); },
  onInviteExpand(plotIndex) { console.log("[TownApp] onInviteExpand", plotIndex); },
  onOpenVisitors(tab) { console.log("[TownApp] onOpenVisitors", tab); },
  onVisitBack(playerId) { console.log("[TownApp] onVisitBack", playerId); },
  onEnterCottage() { console.log("[TownApp] onEnterCottage"); },
  onExitCottage() { console.log("[TownApp] onExitCottage"); },
  onDecorate(action, item) { console.log("[TownApp] onDecorate", action, item && item.id); },
  /* 院子布置 / 商店 / 市场 / 邀请 / 二楼回调 */
  onSwitchMembershipPreview(membership) { console.log("[TownApp] onSwitchMembershipPreview", membership); },
  onBuyYardItem(item) { console.log("[TownApp] onBuyYardItem", item && item.kind); },
  onPlaceYardItem(item) { console.log("[TownApp] onPlaceYardItem", item && item.id, item && item.x, item && item.y); },
  /* 院内任意物品移动（含房子 id='house'、菜地 farmplot）：拖动落位/旋转/从仓库摆出时调用 */
  onMoveItem(itemId, x, y, rot, item) {
    console.log("[TownApp] onMoveItem", itemId, x, y, rot, item && item.kind);
  },
  onRotateYardItem(item) { console.log("[TownApp] onRotateYardItem", item && item.id); },
  onStoreYardItem(item) { console.log("[TownApp] onStoreYardItem", item && item.id); },
  onBuyFurniture(item) { console.log("[TownApp] onBuyFurniture", item && item.kind); },
  onPlaceFurniture(item) { console.log("[TownApp] onPlaceFurniture", item && item.id, item && item.floor); },
  onRotateFurniture(item) { console.log("[TownApp] onRotateFurniture", item && item.id); },
  onStoreFurniture(item) { console.log("[TownApp] onStoreFurniture", item && item.id); },
  onListMarketItem(listing) { console.log("[TownApp] onListMarketItem", listing && listing.name, listing && listing.price); },
  onBuyMarketItem(listing) { console.log("[TownApp] onBuyMarketItem", listing && listing.name, listing && listing.price); },
  onMarketSold(listing, buyer) { console.log("[TownApp] onMarketSold", listing && listing.name, buyer); },
  onInviteFriend(invitedFriends) { console.log("[TownApp] onInviteFriend", invitedFriends); },
  onCopyInvite(text) { console.log("[TownApp] onCopyInvite", text); },
  onClaimInvitePlot(plotIndex) { console.log("[TownApp] onClaimInvitePlot", plotIndex); },
  onEnterFloor(floor) { console.log("[TownApp] onEnterFloor", floor); },
  onUnlockFloor2(points) { console.log("[TownApp] onUnlockFloor2", points); },
  onFeedPet(satiety) { console.log("[TownApp] onFeedPet", satiety); },
  /* 自铺石头路：一次点按/拖刷松手后调用，cells=[{x,y,material|null(擦除)}]，
     material='slab'|'stepping'|'boardwalk'|'erase'，paths 为当前规格全部自铺路 */
  onPavePath(cells, material, paths) {
    console.log("[TownApp] onPavePath", material, cells && cells.length, paths);
  },
  /* 点院子锁定半区/室内锁定半区/会员风格时调用，
     reason='yard'|'cottage'|'theme:<key>'|...；
     覆盖此回调接平台真实会员开通流程（壳子内同时弹权益面板） */
  onOpenMembership(reason) { console.log("[TownApp] onOpenMembership", reason); },
  onOpenSeedPanel(plotIndex) { console.log("[TownApp] onOpenSeedPanel", plotIndex); },
  onPronounce(word) { console.log("[TownApp] onPronounce", word); },
  onNavTab(tabKey) { console.log("[TownApp] onNavTab", tabKey); },
  onSay(text) { console.log("[TownApp] onSay", text); },
  onGreet(playerId) { console.log("[TownApp] onGreet", playerId); },
  /* 外部注入：plots = [{id, occupied, owner, variant}] 或 {id: {...}}；
     players = [{id,name,badge,zone,x,y,outfit,hair,hairStyle,skin}]；
     myPlayer = {name,badge,coins,outfit,hair,hairStyle,zone,x,y}；
     myHome = {zoneId, plotId}（决定车站「回家」目标，plotId 优先推导街区）；
     home = {membership:'normal'|'member'（地基同为34×34，normal锁半区+默认中式小院
             +室内可用一半/另一半锁定（只在屋里显示，院外房子外观与会员一致），
             member全开+室内面积×2全开+风格可选）, theme, stars, invitedFriends,
             basket:[{seedKey,count}], pet:{name,satiety},
             plots:[{status,seedKey,remainingSec,thirsty,requiredStars,requiredInvites}]（12 块）,
             visitors:[{id,name,badge,zone,outfit,time,message,unread}],
             layout:[{id,kind,x,y,rot,plotIndex}]（当前规格布局，含
               house/farmplot/board/mailbox/scarecrow 与设施；yardItems 同义）,
             yardLayouts:{normal:[...],member:[...]},
             yardWarehouse:[{id,kind,plotIndex}], furnitureWarehouse:[{id,kind}],
             pathTiles:{normal:{'x,y':'slab'|'stepping'|'boardwalk'},member:{...}},
             furnitureLayouts:{normal:[...],member:[...]},
             furniture:[{id,kind,x,y,rot,floor}]（当前规格室内布局）,
             market:{listings:[...],myListings:[...]},
             floor:1|2, floor2Unlocked, floor2RequiredPoints} */
  setState(data) {
    if (!data) return;
    if (Number.isFinite(+data.districtNo)) state.districtNo = +data.districtNo;
    if (visitState && data.home) { data = Object.assign({}, data); delete data.home; delete data.myHome; }
    if ("myPlotId" in data) {
      state.myPlotId = data.myPlotId ? +data.myPlotId : null;
      if (state.myPlotId) pickMode = false;
    }
    if ("showUnhomedPrompt" in data) state.showUnhomedPrompt = !!data.showUnhomedPrompt;
    if (data.plots) {
      const list = Array.isArray(data.plots) ? data.plots
        : Object.entries(data.plots).map(([id, v]) => Object.assign({ id: +id }, v));
      list.forEach(item => {
        const p = ALL_PLOTS.find(q => q.id === item.id);
        if (!p) return;
        if ("occupied" in item) p.occupied = !!item.occupied;
        if ("owner" in item) p.owner = item.owner ? String(item.owner).slice(0, 24) : null;
        if ("ownerTier" in item) p.ownerTier = item.ownerTier ? String(item.ownerTier) : "";
        if ("variant" in item) p.variant = [0, 1, 2].includes(item.variant) ? item.variant : p.variant;
        if (p.occupied && !p.owner) p.owner = "邻居";
      });
    }
    if (Array.isArray(data.players)) {
      state.players = data.players.map(pl => {
        const clean = Object.assign(
          { badge: "", outfit: "#58b368", hair: "#3a2a20", hairStyle: 0, skin: "#ffd9b3" }, pl);
        clean.name = String(clean.name || "邻居").slice(0, 24);
        clean.badge = safeBadge(clean.badge);
        clean.outfit = safeColor(clean.outfit);
        clean.hair = safeColor(clean.hair); clean.skin = safeColor(clean.skin);
        clean.hairStyle = [0, 1, 2].includes(clean.hairStyle) ? clean.hairStyle : 0;
        if (!ZONES[clean.zone]) clean.zone = state.zone;
        const spawn = ZONE_META[clean.zone].spawn;
        clean.x = Number.isFinite(+clean.x) ? clamp(+clean.x, 1, GRID - 1) : spawn[0];
        clean.y = Number.isFinite(+clean.y) ? clamp(+clean.y, 1, GRID - 1) : spawn[1];
        clean.id = String(clean.id || clean.name);
        return clean;
      });
    }
    if (data.myPlayer) {
      const mp = data.myPlayer;
      if (mp.coins != null && Number.isFinite(+mp.coins)) state.coins = +mp.coins;
      if (mp.pointsBlocked != null) state.pointsBlocked = !!mp.pointsBlocked;
      Object.assign(state.myPlayer, mp);
      state.myPlayer.x = Number.isFinite(+state.myPlayer.x)
        ? clamp(+state.myPlayer.x, 1, GRID - 1) : ZONE_META[state.zone].spawn[0];
      state.myPlayer.y = Number.isFinite(+state.myPlayer.y)
        ? clamp(+state.myPlayer.y, 1, GRID - 1) : ZONE_META[state.zone].spawn[1];
      if ([0, 1, 2].includes(mp.hairStyle)) state.myPlayer.hairStyle = mp.hairStyle;
      state.myPlayer.name = String(state.myPlayer.name || "WeiWei").slice(0, 24);
      state.myPlayer.badge = safeBadge(state.myPlayer.badge);
      state.myPlayer.outfit = safeColor(state.myPlayer.outfit);
      state.myPlayer.hair = safeColor(state.myPlayer.hair);
      state.myPlayer.skin = safeColor(state.myPlayer.skin);
      if (mp.zone && ZONES[mp.zone] && mp.zone !== state.zone) {
        state.zone = mp.zone; animOf(state.myPlayer).path = []; snapCamera();
      }
    }
    if (data.myHome) {
      const mh = data.myHome;
      const plot = ALL_PLOTS.find(p => p.id === +mh.plotId);
      if (plot) state.myHome = { zoneId: plot.zone, plotId: plot.id };
      else if (mh.zoneId && ZONES[mh.zoneId] && mh.zoneId !== "center")
        state.myHome = { zoneId: mh.zoneId, plotId: null };
    }
    if (data.home) {
      const h = data.home;
      const prevMem = state.home.membership;
      if (["normal", "member"].includes(h.membership)) state.home.membership = h.membership;
      else if (h.membership === "vip" || h.membership === "svip") state.home.membership = "member";
      const memChanged = prevMem !== state.home.membership;
      state.home.theme = "chinese";
      if (Number.isFinite(+h.stars)) state.home.stars = Math.max(0, +h.stars);
      if (Number.isFinite(+h.invitedFriends))
        state.home.invitedFriends = Math.max(0, Math.floor(+h.invitedFriends));
      if (h.floor === 1 || h.floor === 2) state.home.floor = h.floor;
      if ("floor2Unlocked" in h) state.home.floor2Unlocked = h.floor2Unlocked == null ? null : !!h.floor2Unlocked;
      if (Number.isFinite(+h.floor2RequiredPoints) && +h.floor2RequiredPoints > 0)
        state.home.floor2RequiredPoints = Math.floor(+h.floor2RequiredPoints);
      if (Array.isArray(h.basket)) state.home.basket = h.basket
        .filter(b => b && SEEDS[b.seedKey] && +b.count > 0)
        .map(b => ({ seedKey: b.seedKey, count: Math.floor(+b.count) }));
      if (h.pet) {
        if ("adopted" in h.pet) state.home.pet.adopted = h.pet.adopted === true;
        else if ("name" in h.pet || "src" in h.pet) state.home.pet.adopted = false; // legacy save without adoption flag
        if ("name" in h.pet) state.home.pet.name = h.pet.name ? String(h.pet.name).slice(0, 12) : "";
        if (!state.home.pet.adopted) { state.home.pet.name = ""; state.home.pet.src = ""; }
        if ("src" in h.pet && state.home.pet.adopted) state.home.pet.src = h.pet.src ? String(h.pet.src) : "";
        if (Number.isFinite(+h.pet.satiety))
          state.home.pet.satiety = clamp(+h.pet.satiety, 0, 100);
      }
      if (Array.isArray(h.plots)) {
        state.home.plots = h.plots.slice(0, 12).map(pl => {
          const status = ["mature", "growing", "empty", "locked", "invite"].includes(pl.status)
            ? pl.status : "empty";
          const out = { status };
          if (SEEDS[pl.seedKey]) out.seedKey = pl.seedKey;
          if (status === "growing") {
            out.remainingSec = Math.max(1, +pl.remainingSec || 30);
            out.thirsty = !!pl.thirsty;
            /* t269b N3: keep the absolute ripen time so reloads and later setState calls do not restart the countdown */
            var t269ready = typeof pl.readyAt === "number" ? pl.readyAt : (typeof pl.readyAt === "string" ? Date.parse(pl.readyAt) : NaN);
            if (Number.isFinite(t269ready) && t269ready > 0) out.readyAt = t269ready;
          }
          if (status === "locked") out.requiredStars = Math.max(0, +pl.requiredStars || 20);
          if (status === "invite") out.requiredInvites = Math.max(1, +pl.requiredInvites || 1);
          return out;
        });
        normalizeHomePlots();
      }
      if (Array.isArray(h.visitors)) state.home.visitors = h.visitors.slice(0, 30).map(v => ({
        id: String(v.id || v.name || "visitor"), name: String(v.name || "邻居").slice(0, 24),
        badge: safeBadge(v.badge), zone: ZONES[v.zone] ? v.zone : "center",
        outfit: safeColor(v.outfit), time: String(v.time || "").slice(0, 24),
        message: String(v.message || "").slice(0, 120), unread: !!v.unread
      }));
      const cleanYard = (list, placed, membership) => {
        const seen = new Set();
        return (Array.isArray(list) ? list.slice(0, 80) : [])
          .filter(it => it && yardItemDef(it.kind))
          .filter(it => {                  // 房子/每块菜地只保留一份
            const key = it.kind === "house" ? "house"
              : it.kind === "farmplot" ? "farm-" + (Math.floor(+it.plotIndex) || 0) : null;
            if (!key) return true;
            if (seen.has(key)) return false;
            seen.add(key); return true;
          })
          .map((it, i) => enrichYardItem({ id: String(it.id || "y-" + i), kind: it.kind,
            plotIndex: it.plotIndex,
            x: placed && Number.isFinite(+it.x) ? +it.x : 0,
            y: placed && Number.isFinite(+it.y) ? +it.y : 0,
            rot: it.rot ? 1 : 0,
            price: Number.isFinite(+it.price) ? +it.price : undefined,
            value: Number.isFinite(+it.value) ? +it.value : undefined,
            color: safeColor(it.color) }, membership));
      };
      const cleanFurniture = (list, placed, membership) => {
        const mem = membership || state.home.membership;
        const rm = roomRect(mem).usable;
        const st = { x: rm.x + .55, y: rm.y + .55, w: 3.3, h: 3.3 };
        const items = (Array.isArray(list) ? list.slice(0, 60) : [])
          .filter(f => f && furnitureCatalogItem(f.kind))
          .map((f, i) => enrichFurniture({ id: String(f.id || "f-" + i), kind: f.kind,
            x: placed && Number.isFinite(+f.x) ? clamp(+f.x, rm.x + (f.kind === "rug" ? 0.9 : 1.45), rm.x + rm.w - 1) : rm.x + rm.w / 2,
            y: placed && Number.isFinite(+f.y) ? clamp(+f.y, rm.y + (f.kind === "rug" ? 0.9 : 1.45), rm.y + rm.h - 1) : rm.y + rm.h / 2,
            rot: f.rot ? 1 : 0, floor: f.floor === 2 ? 2 : 1,
            price: Number.isFinite(+f.price) ? +f.price : undefined,
            value: Number.isFinite(+f.value) ? +f.value : undefined,
            color: safeColor(f.color) }));
        if (!placed) return items;
        const accepted = [];
        const isSpotOk = (it, x, y) => {
          const backPad = it.kind === "rug" ? 0.9 : 1.45;
          if (x < rm.x + backPad || y < rm.y + backPad || x + it.w > rm.x + rm.w - .7 || y + it.d > rm.y + rm.h - .7) return false;
          const rect = { x, y, w: it.w, h: it.d };
          if (rectsOverlap(rect, st, it.kind === "rug" ? 1.4 : .55)) return false;
          if (it.kind !== "rug" && rectsOverlap(rect, { x: rm.x, y: rm.y + rm.h - 4.8, w: 4.8, h: 4.8 }, 0)) return false;
          return !accepted.some(o => o.floor === it.floor && it.kind !== "rug" && o.kind !== "rug" &&
            rectsOverlap(rect, { x: o.x, y: o.y, w: o.w, h: o.d }, .35));
        };
        items.forEach(it => {
          if (!isSpotOk(it, it.x, it.y)) {
            let best = null, bestD = Infinity;
            for (let yy = rm.y + 1.0; yy + it.d <= rm.y + rm.h - .7; yy += .5) {
              for (let xx = rm.x + 1.0; xx + it.w <= rm.x + rm.w - .7; xx += .5) {
                if (!isSpotOk(it, xx, yy)) continue;
                const d = Math.hypot(xx - it.x, yy - it.y);
                if (d < bestD) { bestD = d; best = [xx, yy]; }
              }
            }
            if (best) { it.x = best[0]; it.y = best[1]; }
          }
          accepted.push(it);
        });
        return accepted;
      };
      if (Array.isArray(h.layout))
        state.home.yardLayouts[state.home.membership] =
          cleanYard(h.layout, true, state.home.membership);
      if (Array.isArray(h.yardItems))
        state.home.yardLayouts[state.home.membership] =
          cleanYard(h.yardItems, true, state.home.membership);
      if (h.yardLayouts && typeof h.yardLayouts === "object") {
        if (Array.isArray(h.yardLayouts.normal))
          state.home.yardLayouts.normal = cleanYard(h.yardLayouts.normal, true, "normal");
        if (Array.isArray(h.yardLayouts.member))
          state.home.yardLayouts.member = cleanYard(h.yardLayouts.member, true, "member");
      }
      if (Array.isArray(h.yardWarehouse)) state.home.yardWarehouse = cleanYard(h.yardWarehouse, false);
      if (h.pathTiles && typeof h.pathTiles === "object") {
        ["normal", "member"].forEach(m => {
          const src = h.pathTiles[m];
          if (!src || typeof src !== "object") return;
          const out = {};
          Object.entries(src).slice(0, 1200).forEach(([key, mat]) => {
            const [x, y] = key.split(",").map(Number);
            if (Number.isInteger(x) && Number.isInteger(y) &&
                x >= 3 && x < 37 && y >= 3 && y < 37 &&
                (m === "member" || x < 20) &&
                ["slab", "stepping", "boardwalk"].includes(mat))
              out[x + "," + y] = mat;
          });
          state.home.pathTiles[m] = out;
        });
        /* T243: 旧存档里原样保存的初始预置石头路（用户没改过）一并清掉 */
        const legacy = { "6,23": "slab", "7,23": "slab", "8,23": "slab", "8,24": "slab", "8,25": "stepping" };
        const pn = state.home.pathTiles.normal || {};
        const pk = Object.keys(pn);
        if (!visitState && pk.length === 5 && pk.every(k => legacy[k] === pn[k])) state.home.pathTiles.normal = {};
      }
      if (h.furnitureLayouts && typeof h.furnitureLayouts === "object") {
        if (Array.isArray(h.furnitureLayouts.normal))
          state.home.furnitureLayouts.normal = cleanFurniture(h.furnitureLayouts.normal, true, "normal");
        if (Array.isArray(h.furnitureLayouts.member))
          state.home.furnitureLayouts.member = cleanFurniture(h.furnitureLayouts.member, true, "member");
      }
      if (Array.isArray(h.furniture))
        state.home.furnitureLayouts[state.home.membership] = cleanFurniture(h.furniture, true);
      syncFurnitureLayout();
      if (Array.isArray(h.furnitureWarehouse))
        state.home.furnitureWarehouse = cleanFurniture(h.furnitureWarehouse, false);
      if (h.market && typeof h.market === "object") {
        const cleanListing = (l, i) => {
          const type = ["yard", "furniture", "crop"].includes(l.type) ? l.type : "furniture";
          const seedKey = SEEDS[l.seedKey] ? l.seedKey : (type === "crop" && SEEDS[l.kind] ? l.kind : null);
          const count = Math.max(1, Math.floor(+l.count) || 1);
          const kind = String(l.kind || seedKey || "plant");
          const cat = type === "yard" ? yardCatalogItem(kind) : type === "furniture" ? furnitureCatalogItem(kind) : null;
          const seed = seedKey ? SEEDS[seedKey] : null;
          const resolvedName = (l.name && l.name !== "物品") ? String(l.name).slice(0, 24)
            : (seed ? seed.cn + " ×" + count : (cat ? cat.name : kind));
          const origPrice = Math.max(1, Math.round(+l.originalPrice) || (seed ? seed.sell * count : (cat ? cat.price : Math.round(+l.price) || 1)));
          const synthItem = l.item && typeof l.item === "object" ? l.item
            : (type === "crop" && seed ? { id: "crop-" + seedKey, kind: seedKey, seedKey, name: resolvedName, count, price: origPrice, value: 0, color: seed.color }
              : type === "yard" ? enrichYardItem({ id: "y-" + (l.id || i), kind })
              : enrichFurniture({ id: "f-" + (l.id || i), kind, floor: 1 }));
          return {
            id: String(l.id || "m-" + i), seller: String(l.seller || "邻居").slice(0, 24),
            type, kind, name: resolvedName, seedKey, count,
            price: Math.max(1, Math.round(+l.price) || 1),
            originalPrice: origPrice,
            value: Math.max(0, +l.value || (cat ? cat.value : 0)),
            color: safeColor(l.color || (seed && seed.color) || (cat && cat.color)),
            item: synthItem
          };
        };
        if (Array.isArray(h.market.listings))
          state.home.market.listings = h.market.listings.slice(0, 40).map(cleanListing);
        if (Array.isArray(h.market.myListings))
          state.home.market.myListings = h.market.myListings.slice(0, 40).map(cleanListing);
      }
      if (memChanged && !h.yardLayouts && !h.layout && !h.yardItems) syncFarmOnSwitch();
      /* T244: 读取存档时不自动把菜地补进院子仓库 */
      normalizeOwnedItems();           // 同步两套规格布局与物品属性
      repairYardOverlaps();
      repairFurnitureOnActors();
      refreshCottageBlocked();
      HOME_ZONE = makeHomeZone();
      if (state.scene === "home") {
        const spec = yardSpec();
        state.home.focus = spec.focus.slice();
        view.targetZoom = homeZoom();
      }
    }
    if (data.myHome || data.myPlayer) HOME_ZONE = makeHomeZone();
    const liveIds = new Set(["me", ...state.players.map(pl => pl.id)]);
    [...actorAnim.keys()].forEach(id => { if (!liveIds.has(id)) actorAnim.delete(id); });
    [...bubbles.keys()].forEach(id => { if (!liveIds.has(id)) bubbles.delete(id); });
    quickKey = "";
    refreshZoneUI();
    if ($("mapOverlay").classList.contains("open")) buildMinimap();
    if (!data.silent) toast("小镇数据已更新");
    return this.getState();
  },
  getState() {
    return {
      scene: state.scene, zone: state.zone, coins: state.coins,
      myHome: Object.assign({}, state.myHome),
      plots: ALL_PLOTS.map(p => ({ id: p.id, zone: p.zone, vip: p.vip, occupied: p.occupied, owner: p.owner })),
      players: state.players.map(pl => Object.assign({}, pl)),
      myPlayer: Object.assign({}, state.myPlayer),
      home: {
        membership: state.home.membership,
        theme: state.home.theme, stars: state.home.stars,
        invitedFriends: state.home.invitedFriends,
        homeValue: homeValue(), homeValueParts: homeValueParts(),
        floor: state.home.floor, floor2: floor2State(),
        basket: state.home.basket.map(b => Object.assign({}, b)),
        pet: Object.assign({}, state.home.pet),
        plots: state.home.plots.map(pl => Object.assign({}, pl,
          { remainingSec: plotRemainingSec(pl) })),
        visitors: state.home.visitors.map(v => Object.assign({}, v)),
        layout: yardItems().map(it => Object.assign({}, it)),
        yardItems: yardItems().map(it => Object.assign({}, it)),
        yardLayouts: { normal: state.home.yardLayouts.normal.map(it => Object.assign({}, it)),
                       member: state.home.yardLayouts.member.map(it => Object.assign({}, it)) },
        yardWarehouse: state.home.yardWarehouse.map(it => Object.assign({}, it)),
        yard: { foundation: Object.assign({}, yardSpec().yard),
                usable: Object.assign({}, yardSpec().usable),
                locked: lockedYardRect() },
        pathTiles: { normal: Object.assign({}, state.home.pathTiles.normal),
                     member: Object.assign({}, state.home.pathTiles.member) },
        paveMode: state.home.paveMode, paveTool: state.home.paveTool,
        room: { rect: { x: roomRect().x, y: roomRect().y, w: roomRect().w, h: roomRect().h },
                usable: Object.assign({}, roomRect().usable),
                locked: roomRect().lockedRects.map(r => Object.assign({}, r)),
                area: roomRect().area, totalArea: roomRect().totalArea,
                stair: stairRect() },
        furniture: state.home.furniture.map(f => Object.assign({}, f)),
        furnitureLayouts: {
          normal: state.home.furnitureLayouts.normal.map(f => Object.assign({}, f)),
          member: state.home.furnitureLayouts.member.map(f => Object.assign({}, f)) },
        furnitureWarehouse: state.home.furnitureWarehouse.map(f => Object.assign({}, f)),
        market: { listings: state.home.market.listings.map(l => Object.assign({}, l)),
                  myListings: state.home.market.myListings.map(l => Object.assign({}, l)) }
      }
    };
  },
  switchZone, walkTo, walkNear, openStation, goHome,
  wake() { try { wakeLoop(); } catch (_) {} },
  presenceSnapshot() {
    const me = state.myPlayer, a = actorAnim.get(me.id);
    const path = a && Array.isArray(a.path) ? a.path : [];
    const end = path.length ? path[path.length - 1] : null;
    return {
      scene: state.scene, zone: state.zone, district: state.districtNo || 1, visiting: !!visitState,
      me: { x: me.x, y: me.y, tx: end ? end.x : me.x, ty: end ? end.y : me.y,
            dir: a && a.dir < 0 ? -1 : 1, moving: !!(a && a.moving),
            name: me.name, tier: me.tier || me.badge || "", chatOutfit: me.chatOutfit || null }
    };
  },
  enterHome, exitHome, enterCottage, exitCottage, enterFloor, switchMembership,
  visitHome, leaveVisit, isVisiting,
  openCheckinPlanting() {
    const idx = state.home.plots.findIndex((p, i) => p.status === "empty" && farmPlotItem(i));
    if (state.home.plots.some((p, i) => farmPlotItem(i))) {
      const c = farmCenter(); focusHome(c[0], c[1]);
      openSeedPanel(idx >= 0 ? idx : null);
    } else if (state.home.yardWarehouse.some(it => it.kind === "farmplot")) {
      toast("菜地在仓库里，先摆进院子任意位置再种菜");
      openDecorate("arrange");
    } else openSeedPanel(null);
  },
  openVisitors, openSeedPanel, openDecorate, openInvite, sellBasket,
  harvestPlot, waterPlot, plantSeed, unlockPlot, claimInvitePlot,
  feedPet, feedPetWith, clearToast, homeValue, floor2State,
  openMembership, enterPaveMode, exitPaveMode,
  toast, sayBubble, pickFreePlot,
  closeOverlays() { rootEl.querySelectorAll(".overlay.open").forEach(o => o.classList.remove("open")); wakeLoop(); },
  setPaused(p) {
    externalPaused = !!p;
    if (externalPaused) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      townPerf.paused = true;
    } else {
      wakeLoop();
    }
  },
  openMinimap() { buildMinimap(); openOverlay("mapOverlay"); },
  walkToPlot(plotId) {
    const p = ALL_PLOTS.find(q => +q.id === +plotId);
    if (!p || !p.gate) return false;
    const go = () => walkNear(p.gate.gx + p.gate.dx * .5, p.gate.gy + p.gate.dy * .5);
    if (state.scene !== "town" || state.zone !== p.zone) switchZone(p.zone, { then: go }); else go();
    return true;
  },
  openList(title, sub, rows) {
    $("listTitle").textContent = title;
    $("listSub").textContent = sub || "";
    const body = $("listBody"); body.innerHTML = "";
    (rows || []).forEach(r => {
      body.appendChild(listRow(r.avatar || "•", r.color || "#3db6e8", r.name || "", r.badge || "", r.sub || "", r.action || "查看", r.onClick || (() => {})));
    });
    openOverlay("listOverlay");
  },
  setActive(on) {
    if (on) {
      resize();
      snapCamera();
      try { if (typeof render === "function") render(performance.now() / 1000); } catch (_) {}
      if (!activeLoop) {
        activeLoop = true;
        lastT = performance.now();
        const g = ++loopGen;
        rafId = requestAnimationFrame(() => loop(g));
      }
    } else {
      activeLoop = false;
      loopGen++;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }
  }
};
const uhPickBtn = $("uhPickBtn");
if (uhPickBtn) uhPickBtn.addEventListener("click", pickFreePlot);
const uhCloseBtn = $("uhCloseBtn");
if (uhCloseBtn) uhCloseBtn.addEventListener("click", () => { unhomedDismissed = true; updateUnhomedBanner(); });
const lowFxBtn = $("lowFxBtn");
if (lowFxBtn) {
  if (lowFx) lowFxBtn.classList.add("on");
  lowFxBtn.addEventListener("click", () => {
    lowFx = !lowFx;
    townPerf.lowFx = lowFx;
    try { localStorage.setItem("tl_town_low_fx", lowFx ? "1" : "0"); } catch (_) {}
    lowFxBtn.classList.toggle("on", lowFx);
    resize();
    toast(lowFx ? "已开启低特效省电模式（30fps）" : "已恢复标准画质");
  });
}
const backHomeBtn = $("backHomeBtn");
if (backHomeBtn) backHomeBtn.addEventListener("click", () => {
  if (visitState) { leaveVisit("town"); return; }
  if (state.scene !== "town") { exitHome(); return; }
  if (window.TownApp && typeof window.TownApp.onExitTown === "function") window.TownApp.onExitTown();
});

/* ---------------- 素材预加载 ---------------- */
(function preload() {
  const finish = () => {
    const el = $("loading");
    if (el) el.classList.add("done");
    try { if (typeof render === "function") render(performance.now() / 1000); } catch (_) {}
  };
  /* T236: progressive render — never block island behind loading curtain */
  requestAnimationFrame(finish);
  setTimeout(finish, 180);
})();

/* 初始化（支持预览定位：?zone=hill / ?scene=home&yard=normal|member&theme=chinese|seaside|sakura|forest /
   ?scene=cottage&yard=normal|member&floor=1|2 /
   ?scene=home&panel=yardShop|furnitureShop|market|arrange|invite|pave|theme|membership） */
(function init() {
  const q = new URLSearchParams(location.search);
  const z = q.get("zone");
  if (z && ZONES[z]) {
    state.zone = z; state.myPlayer.zone = z;
    const spawn = ZONE_META[z].spawn;
    state.myPlayer.x = parseFloat(q.get("x")) || spawn[0];
    state.myPlayer.y = parseFloat(q.get("y")) || spawn[1];
  }
  const yardQ = q.get("yard");
  if (yardQ === "normal" || yardQ === "member") state.home.membership = yardQ;
  state.home.theme = "chinese";
  normalizeOwnedItems();
  HOME_ZONE = makeHomeZone();
  const sceneQ = q.get("scene");
  if (sceneQ === "home" || sceneQ === "cottage") {
    state.scene = sceneQ;
    state.zone = homeTownPlot().zone; state.myPlayer.zone = state.zone;
    if (sceneQ === "home") {
      const spec = yardSpec();
      state.myPlayer.x = spec.spawn[0]; state.myPlayer.y = spec.spawn[1];
      state.home.pet.x = state.home.pet.tx = spec.petHome[0];
      state.home.pet.y = state.home.pet.ty = spec.petHome[1];
      state.home.focus = spec.focus.slice();
      view.zoom = view.targetZoom = homeZoom();
      setBottomNav("home", null);
    } else {
      state.home.floor = q.get("floor") === "2" ? 2 : 1;
      refreshCottageBlocked();
      const spawn = cottageSpawn(), petHome = cottagePetHome();
      state.myPlayer.x = spawn[0]; state.myPlayer.y = spawn[1];
      state.home.pet.x = state.home.pet.tx = petHome[0];
      state.home.pet.y = state.home.pet.ty = petHome[1];
      view.zoom = view.targetZoom = cottageZoom();
      setBottomNav("cottage", null);
    }
  } else setBottomNav("town", "zone");
  const zoomQ = parseFloat(q.get("zoom"));
  if (zoomQ) view.zoom = view.targetZoom = clamp(zoomQ, .2, 1.6);
  snapCamera(); refreshZoneUI(); buildMinimap(); buildOutfit();
  const panelQ = q.get("panel");
  if (panelQ === "invite") openInvite(null);
  else if (["arrange", "yardShop", "furnitureShop", "market"].includes(panelQ))
    openDecorate(panelQ);
  else if (panelQ === "pave" && state.scene === "home")
    enterPaveMode(q.get("tool") || "slab");
  else if (panelQ === "membership") openMembership(q.get("reason") || "yard");
  if (q.get("preview") === "1") {
    const yt = $("yardToggle");
    if (yt) yt.classList.remove("tl-hide-preview");
  }
  if (state.scene === "town" && state.zone === "center") {                       // 进镇第一眼就有人打招呼
    sayBubble("hana", "Welcome to town", 9);
    sayBubble("emma", "草坪好舒服", 9);
    sayBubble("lucas", "舞台晚上有活动哦", 9);
  }

/* ================= t252: 每日邻居订单 + 会员卡 + 会员每月装饰 ================= */
const T252_DECOR = {
  membermailbox: { kind: "membermailbox", name: "会员鎏金信箱", cat: "会员", price: 0, value: 120, color: "#d4a84b", w: 1.4, d: 1.4, memberOnly: true },
  memberwreath:  { kind: "memberwreath",  name: "会员玫瑰花环座", cat: "会员", price: 0, value: 120, color: "#ffb7d5", w: 1.5, d: 1.5, memberOnly: true }
};
Object.assign(SPECIAL_YARD, T252_DECOR);
const T252_CROP_CN = { strawberry: "草莓", lettuce: "生菜", carrot: "胡萝卜", tomato: "番茄", corn: "玉米", sunflower: "向日葵", pea: "豌豆", onion: "洋葱", blueberry: "蓝莓", potato: "土豆", cucumber: "黄瓜", grape: "葡萄", eggplant: "茄子", pumpkin: "南瓜", chili: "辣椒", cabbage: "白菜", watermelon: "西瓜", mushroom: "蘑菇", nightpea: "夜豌豆", pineapple: "菠萝", cherry: "樱桃", peach: "桃子", moonmelon: "月瓜", starberry: "星光莓", kumquat: "金桔", dragonfruit: "火龙果", crystalberry: "水晶莓", rainbowfruit: "彩虹果", auroralotus: "星辉莲" };
let t252Lookup = null;
const T252_ZH = { send: "发送；寄", half: "一半", warm: "温暖的", ratios: "比例", buses: "公交车", not: "不；没有", weekly: "每周的", cereal: "麦片", screen: "屏幕", team: "团队", outdoor: "户外的", your: "你的", customer: "顾客", thursday: "星期四", use: "使用", pool: "游泳池", write: "写", easier: "更容易的", "i'm": "我是", public: "公共的", my: "我的", closed: "关闭的", optometrist: "验光师", just: "刚刚；只是", brief: "简短的", weather: "天气", here: "这里", city: "城市", road: "道路", tuesday: "星期二", unless: "除非", doctor: "医生", book: "书；预订", recommends: "推荐", "check-out": "退房；结账", numbers: "数字", would: "会；愿意", if: "如果", our: "我们的", be: "是；在", track: "轨道；追踪", at: "在", to: "到；向", online: "在线的", wearing: "穿着", revised: "修订的", closes: "关闭", of: "……的", will: "将要", appointment: "预约", rural: "乡村的", walk: "步行", today: "今天", do: "做", mailbox: "邮箱", dairy: "乳制品", on: "在……上", and: "和", the: "这；那", stays: "停留", new: "新的", "thank you": "谢谢", could: "可以；能够", it: "它", frequent: "频繁的", hello: "你好", facilities: "设施", "i'll": "我将", apple: "苹果", share: "分享", contrast: "对比", this: "这个" };
function t252WordMeaning(word) {
  if (!t252Lookup) {
    t252Lookup = fetch("words/data/lookup.json").then(r => r.json()).catch(() => ({}));
  }
  return t252Lookup.then(L => {
    const k = String(word || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const hit = L && (L[k] || L[String(word || "").toLowerCase()]);
    if (hit) return hit[1];
    return T252_ZH[String(word || "").toLowerCase()] || "" ;
  });
}
function t252Rpc(name, args) {
  const sb = window.sb || window.supabaseClient;
  if (!sb || typeof sb.rpc !== "function") return Promise.reject(new Error("no_supabase"));
  return Promise.resolve(sb.rpc(name, args || {})).then(r => {
    if (r && r.error) throw r.error;
    return r ? r.data : null;
  });
}
function t252LoggedIn() {
  try { return !!(window.appState && window.appState.currentUser && window.appState.currentUser.id); } catch (_) { return false; }
}
function t252Esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}
function t252Panel(id, title) {
  let ov = document.getElementById(id);
  if (!ov) {
    ov = document.createElement("div");
    ov.id = id;
    ov.className = "overlay";
    ov.innerHTML = '<div class="sheet glass" role="dialog"><div class="sheetHead"><div><h2></h2><p class="sub"></p></div>' +
      '<button class="closeBtn" type="button" aria-label="关闭">✕</button></div><div class="t252Body"></div></div>';
    ov.querySelector(".closeBtn").addEventListener("click", () => ov.classList.remove("open"));
    ov.addEventListener("click", e => { if (e.target === ov) ov.classList.remove("open"); });
    (rootEl || document.body).appendChild(ov);
  }
  ov.querySelector("h2").textContent = title;
  return ov;
}
function t252ApplyPoints(pts) {
  if (pts == null || !Number.isFinite(+pts)) return;
  state.coins = +pts;
  if (window.appState && window.appState.currentUser) window.appState.currentUser.points = +pts;
  const fmt = (+pts).toLocaleString("en-NZ");
  ["coinNum", "homeCoinNum"].forEach(id => { const e = $(id); if (e) e.textContent = fmt; });
}
window.t252ApplyPoints = t252ApplyPoints;

/* ---- 邻居订单 ---- */
function t252AddOrderButton() {
  const bar = $("basketBar");
  if (!bar || !t252LoggedIn()) return;
  const wrap = bar.querySelector(".basketBar") || bar;
  if (wrap.querySelector(".t252OrderBtn")) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "sellBtn t252OrderBtn";
  b.textContent = "邻居订单";
  b.style.marginLeft = "6px";
  b.addEventListener("click", () => {
    const seed = $("seedOverlay");
    if (seed) seed.classList.remove("open");
    openNeighborOrders();
  });
  wrap.appendChild(b);
}
const _t252BuildSeedPanel = buildSeedPanel;
buildSeedPanel = function () {
  const r = _t252BuildSeedPanel.apply(this, arguments);
  try { t252AddOrderButton(); } catch (_) {}
  return r;
};

function openNeighborOrders() {
  const ov = t252Panel("t252OrdersOverlay", "邻居订单");
  ov.querySelector(".sub").textContent = "每天最多 3 单 · 订单价 = 正常卖价 × 1.5 · 每天额外奖励最多 30 金币";
  const body = ov.querySelector(".t252Body");
  body.innerHTML = '<p>加载中…</p>';
  ov.classList.add("open");
  t252Rpc("town_neighbor_orders").then(d => renderNeighborOrders(d)).catch(() => { body.innerHTML = "<p>订单加载失败，请稍后再试</p>"; });
}
function renderNeighborOrders(d) {
  const ov = document.getElementById("t252OrdersOverlay");
  if (!ov) return;
  const body = ov.querySelector(".t252Body");
  if (!d || d.ok === false) { body.innerHTML = "<p>请先登录</p>"; return; }
  body.innerHTML = "";
  const sum = document.createElement("p");
  sum.className = "t252Summary";
  sum.textContent = "今日订单额外奖励 " + (+d.bonus_used || 0) + " / 30 金币" + ((+d.bonus_left || 0) <= 0 ? " · 已达上限，之后订单按正常卖价结算" : "");
  body.appendChild(sum);
  (d.orders || []).forEach(o => {
    const card = document.createElement("div");
    card.className = "t252Order";
    card.dataset.slot = o.slot;
    card.style.cssText = "border:1.5px solid rgba(190,160,105,.55);border-radius:14px;padding:10px 12px;margin:8px 0;background:#fffaf0";
    const base = +o.base || 0;
    const left = +d.bonus_left || 0;
    const bonus = Math.min(base * 0.5, left);
    const pay = Math.round(base + bonus);
    const cn = T252_CROP_CN[o.seedKey] || o.seedKey;
    let html = '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>' + t252Esc(o.neighbor) + ' 的订单</b>' +
      '<span>' + (o.fulfilled ? "已交付" : "可获 " + pay + " 金币") + '</span></div>' +
      '<div style="margin-top:4px">需要 ' + t252Esc(cn) + ' ×' + o.qty + ' · 正常卖价 ' + base + ' 金币' +
      (o.fulfilled
        ? ' · 实付 ' + (o.paid != null ? o.paid : pay) + ' 金币 · 额外奖励 ' + (o.paid != null ? Math.max(0, (+o.paid) - base) : bonus) + ' 金币'
        : (bonus < base * 0.5 ? ' · 额外奖励只剩 ' + bonus + ' 金币' : ' · 订单加价 +' + bonus + ' 金币')) + '</div>' +
      '<div style="font-size:12px;opacity:.8">菜篮里有 ' + t252Esc(cn) + ' ×' + (+o.have || 0) + '</div>';
    if (o.wrongWord) {
      html += '<div class="t252Word" style="margin-top:6px;padding:6px 8px;border-radius:10px;background:#eef7ff">📝 复习错词：<b>' + t252Esc(o.wrongWord) + '</b> <span class="t252Meaning"></span> <button type="button" class="t253Practice" style="margin-left:6px">练一下这个词</button></div>';
    }
    card.innerHTML = html;
    if (!o.fulfilled) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bigAction warm t252Fulfil";
      btn.style.marginTop = "8px";
      btn.textContent = "交付订单";
      btn.disabled = (+o.have || 0) < o.qty || !!d.points_blocked;
      if (d.points_blocked) btn.textContent = "暂时不能获得金币";
      else if ((+o.have || 0) < o.qty) btn.textContent = "菜篮还差 " + (o.qty - (+o.have || 0)) + " 份";
      btn.addEventListener("click", () => fulfilNeighborOrder(o.slot, btn));
      card.appendChild(btn);
    }
    if (d.points_blocked && !o.fulfilled) {
      const why = document.createElement("p");
      why.className = "t253Blocked";
      why.style.cssText = "font-size:12px;line-height:1.5;margin:6px 0 0;color:#8a4b12";
      why.textContent = "这个账号暂时不能获得金币（同一设备多账号保护），交单不会扣菜。卖菜篮同样不能获得金币。如需处理，请联系客服微信 TeamLingua。";
      card.appendChild(why);
    }
    body.appendChild(card);
    const prac = card.querySelector(".t253Practice");
    if (prac) prac.addEventListener("click", () => t254OpenWordPractice(o.wrongWord));
    if (o.wrongWord) {
      t252WordMeaning(o.wrongWord).then(m => {
        const s = card.querySelector(".t252Meaning");
        if (s) s.textContent = m ? "— " + m : "";
      });
    }
  });
  const orders = d.orders || [];
  if (orders.length && orders.every(o => o.fulfilled)) {
    const done = document.createElement("p");
    done.className = "t253Done";
    done.style.cssText = "margin:8px 0;padding:8px 10px;border-radius:12px;background:#fff3d6;font-weight:800";
    done.textContent = "明天再来 · 订单将在新西兰时间明天 0:00 刷新（" + t253NextMidnightLabel() + "）";
    body.appendChild(done);
  }
}
function fulfilNeighborOrder(slot, btn) {
  if (state.pointsBlocked) { toast("这个账号暂时不能获得金币（同一设备多账号保护），交单不会扣菜。请联系客服微信 TeamLingua。"); return; }
  if (btn) btn.disabled = true;
  t252Rpc("town_neighbor_order_fulfil", { p_slot: slot }).then(r => {
    if (!r || r.ok === false) {
      const e = r && r.error;
      toast(e === "not_enough_crops" ? "菜篮里的作物不够交付这单" :
        e === "already_fulfilled" ? "这单已经交付过了" :
        e === "points_blocked" ? "这个账号暂时不能获得金币（同一设备多账号保护），交单不会扣菜。请联系客服微信 TeamLingua。" : "交付失败，请稍后再试");
      return t252Rpc("town_neighbor_orders").then(renderNeighborOrders);
    }
    t252ApplyPoints(r.points);
    if (Array.isArray(r.basket)) state.home.basket = r.basket;
    refreshZoneUI();
    try { buildSeedPanel(); } catch (_) {}
    toast("订单交付成功，金币 +" + r.paid + (Number(r.bonus) > 0 ? "（含额外奖励 " + (+r.bonus) + "）" : ""));
    return t252Rpc("town_neighbor_orders").then(renderNeighborOrders);
  }).catch(() => { toast("网络开小差了，请稍后再试"); if (btn) btn.disabled = false; });
}

/* ---- 会员卡 ---- */
function t252MemberCardPos() {
  // East wall, midway between the corner stairs and the window.
  const room = roomRect();
  const scale = Math.max(view.zoom, .46);
  const half = 56 * scale / (TW / 2 || 32) / Math.max(view.zoom, .01);
  const furniture = state.home.furniture.filter(f => f.floor === 1 && f.kind !== "rug");
  const blocked = gx => furniture.some(f => {
    const x = gx - room.x;
    if (f.x + f.w < gx - half || f.x > gx + half) return false;
    const depth = f.y - room.y;
    const fw = FURN_DRAW_W[f.kind] || 120;
    const ratio = FURN_DRAW_RATIO[f.kind] || 1;
    const height = fw / ratio;
    const top = height - depth * TH / 2;
    void x;
    return depth < 8 && top > 58;
  });
  const candidates = room.member ? [9.7, 6.8, 12.1, 5.6, 8.2, 11] : [9.4, 6.8, 11.8, 5.6, 8.2, 10.8];
  const chosen = candidates.find(t => !blocked(room.x + t));
  const q = project(room.x + (chosen == null ? candidates[0] : chosen), room.y);
  return { x: q.x, y: q.y - 104 * view.zoom };
}
function drawMemberCardOnWall() {
  if (state.scene !== "cottage" || state.home.floor === 2) return;
  const room = roomRect();
  // Use the same chosen position as the click target.
  const p = t252MemberCardPos();
  const x = (p.x - view.w / 2) / view.zoom;
  const y = (p.y - view.h * .5) / view.zoom;
  const member = isMemberYard();
  let tier = "";
  if (member) {
    if (!visitState && window.tlTown && typeof window.tlTown.myTier === "function") tier = window.tlTown.myTier();
    tier = normTier(tier) || (visitState ? "" : normTier(state.myPlayer.tier || state.myPlayer.badge));
  }
  const tierText = { m: "月度会员 · VIP", q: "季度会员 · VIP+", y: "年度会员 · SVIP" }[tier] || (member ? "家园会员" : "欢迎来到我的家");
  const c = ctx;
  const scale = Math.max(1, .46 / view.zoom);
  c.save();
  c.transform(scale, .5 * scale, 0, scale, x, y);
  c.lineJoin = "round"; c.lineCap = "round";
  const rr = (x,y,w,h,r,fill,stroke,lw) => {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||2;c.stroke();}
  };
  c.beginPath(); c.moveTo(-32,-29); c.lineTo(0,-48); c.lineTo(32,-29);
  c.strokeStyle="#96704a"; c.lineWidth=2.5; c.stroke();
  ellipse(c,0,-48,3.5,3.5,"#8c5c37");
  rr(-51,-27,108,68,11,"rgba(104,70,39,.16)");
  rr(-54,-31,108,68,10,"#c8955b","#825535",3);
  rr(-47,-24,94,54,6,"#fff8e7","#e5c291",2);
  c.setLineDash([3,4]);
  rr(-43,-20,86,46,4,null,"#d8bd91",1.3);
  c.setLineDash([]);

  // Botanical sprigs and a small pink flower.
  [-1,1].forEach(side=>{
    c.save(); c.scale(side,1);
    c.beginPath(); c.moveTo(48,-29); c.quadraticCurveTo(58,-20,52,-8);
    c.strokeStyle="#78985a";c.lineWidth=2;c.stroke();
    [[51,-30,-.7],[55,-21,.5],[53,-12,-.5]].forEach(([lx,ly,a])=>{
      c.beginPath();c.ellipse(lx,ly,6,3.2,a,0,Math.PI*2);
      c.fillStyle="#91b56c";c.fill();c.strokeStyle="#6d8e4e";c.lineWidth=1;c.stroke();
    });
    c.restore();
  });
  for(let k=0;k<5;k++){
    const a=k*Math.PI*2/5-Math.PI/2;
    ellipse(c,Math.cos(a)*4,-28+Math.sin(a)*4,3.5,3.5,"#efa7a0","#d58c80",.8);
  }
  ellipse(c,0,-28,2.7,2.7,"#f2cd70");

  c.textAlign="center";c.textBaseline="middle";
  c.fillStyle="#755031";
  c.font="800 18px 'PingFang SC','Microsoft YaHei',sans-serif";
  c.fillText(member?"会员卡":"成为会员",0,-7,78);
  c.fillStyle=member?"#9a713e":"#65866c";
  c.font="700 11px 'PingFang SC','Microsoft YaHei',sans-serif";
  c.fillText(tierText,0,15,80);
  // Wax seal at the bottom corner.
  ellipse(c,38,32,8.5,8.5,member?"#d98770":"#86aa78","#9e6348",1.6);
  c.beginPath();c.moveTo(38,36);
  c.bezierCurveTo(31,31,35,26,38,30);
  c.bezierCurveTo(41,26,45,31,38,36);
  c.fillStyle="#fff5df";c.fill();
  c.restore();
}
interiorWallDecor.drawMemberCard = drawMemberCardOnWall;
const _t252HandleCottageClick = handleCottageClick;
handleCottageClick = function (sx, sy) {
  if (state.home.floor !== 2 && !state.home.decorateMode && t252LoggedIn() && !visitState) {
    const p = t252MemberCardPos();
    const scale = Math.max(view.zoom, .46);
    const lx = (sx - p.x) / scale;
    const ly = (sy - p.y - .5 * (sx - p.x)) / scale;
    if (Math.abs(lx) < Math.max(58, 22 / scale) && ly > -Math.max(50, 30 / scale) && ly < Math.max(43, 30 / scale)) {
      openMemberCard(); return;
    }
  }
  return _t252HandleCottageClick(sx, sy);
};

let t252Decor = null;
function t252SyncDecor(st) {
  if (!st || !st.ok || !Array.isArray(st.owned)) return;
  let changed = false;
  st.owned.forEach(kind => {
    if (!T252_DECOR[kind]) return;
    const id = "member-" + kind;
    const inWh = state.home.yardWarehouse.some(it => it.id === id || it.kind === kind);
    const placed = Object.values(state.home.yardLayouts || {}).some(list => Array.isArray(list) && list.some(it => it && (it.id === id || it.kind === kind)));
    if (!inWh && !placed) {
      state.home.yardWarehouse.push(enrichYardItem({ id, kind }));
      changed = true;
    }
  });
  if (changed) { refreshZoneUI(); try { if (window.TownApp && typeof window.TownApp.saveLocalHome === 'function') window.TownApp.saveLocalHome(); } catch (_) {} }
}
function openMemberCard() {
  const ov = t252Panel("t252MemberOverlay", "会员卡");
  const body = ov.querySelector(".t252Body");
  body.innerHTML = "<p>加载中…</p>";
  ov.classList.add("open");
  Promise.all([
    t252Rpc("my_membership_status").catch(() => null),
    t252Rpc("town_member_decor_status").catch(() => null)
  ]).then(([m, st]) => {
    t252Decor = st;
    t252SyncDecor(st);
    renderMemberCard(m, st);
  });
}
function renderMemberCard(m, st) {
  const ov = document.getElementById("t252MemberOverlay");
  if (!ov) return;
  const body = ov.querySelector(".t252Body");
  const member = !!(m && m.ok && m.is_member);
  ov.querySelector("h2").textContent = member ? "会员卡" : "成为会员";
  ov.querySelector(".sub").textContent = member ? "你的会员权益与到期日" : "开通会员，解锁更多家园权益";
  const perks = [
    "地基另一半解锁，整块院子都能布置",
    "室内扩大一倍，一楼二楼整间全开",
    "泳池、喷泉、凉亭等会员设施",
    "每月免费领取 1 件会员专属装饰"
  ];
  let html = '<ul style="margin:6px 0 10px 18px;line-height:1.7">' + perks.map(p => "<li>" + p + "</li>").join("") + "</ul>";
  if (member) {
    const classes = +(m.classes_per_month || 0);
    if (classes > 0) html += '<p>套餐含每月 ' + classes + ' 节外教口语课</p>';
    html += '<p class="t252Expiry"><b>到期日：</b>' + t252Esc(m.expires_day || "") + (m.days_left != null ? "（还剩 " + m.days_left + " 天）" : "") + "</p>";
    body.innerHTML = html;
    const box = document.createElement("div");
    box.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-top:8px";
    const claimed = !!(st && st.claimed_this_month);
    [["membermailbox", "会员鎏金信箱"], ["memberwreath", "会员玫瑰花环座"]].forEach(([kind, name]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "bigAction" + (claimed ? "" : " warm");
      b.dataset.kind = kind;
      b.style.flex = "1 1 140px";
      const owned = st && Array.isArray(st.owned) && st.owned.includes(kind);
      b.textContent = claimed ? (st.claimed_kind === kind ? "本月已领取" : "本月已领过") : (owned ? "再次领取 · " + name : "免费领取 · " + name);
      b.disabled = claimed;
      b.addEventListener("click", () => claimMemberDecor(kind));
      box.appendChild(b);
    });
    body.appendChild(box);
    const note = document.createElement("p");
    note.style.cssText = "font-size:12px;opacity:.8;margin-top:6px";
    note.textContent = "每月可免费领 1 件，不消耗金币。领到的装饰在院子「布置」仓库里。";
    body.appendChild(note);
  } else {
    html += '<p>成为会员后，每月可免费领取 1 件会员专属装饰。</p>';
    body.innerHTML = html;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bigAction warm t252Join";
    b.textContent = "成为会员";
    b.addEventListener("click", () => {
      ov.classList.remove("open");
      if (typeof window.qq499Open === "function") { window.qq499Open(); return; }
      if (typeof window.r99OpenSub === "function") { window.r99OpenSub(); return; }
      if (window.TownApp && typeof window.TownApp.onOpenMembership === "function") window.TownApp.onOpenMembership("member-card");
    });
    body.appendChild(b);
  }
}
function claimMemberDecor(kind) {
  t252Rpc("town_member_decor_claim", { p_kind: kind }).then(r => {
    if (!r || r.ok === false) {
      const e = r && r.error;
      toast(e === "already_claimed" ? "本月已经领取过会员装饰了" : e === "members_only" ? "会员装饰仅限会员领取" : "领取失败，请稍后再试");
    } else {
      toast("领取成功：「" + (T252_DECOR[kind] ? T252_DECOR[kind].name : kind) + "」已放进院子仓库");
    }
    return t252Rpc("town_member_decor_status").then(st => {
      t252Decor = st; t252SyncDecor(st);
      return t252Rpc("my_membership_status").then(m => renderMemberCard(m, st));
    });
  }).catch(() => toast("网络开小差了，请稍后再试"));
}
function t253NextMidnightLabel() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = t => parts.find(x => x.type === t).value;
  const today = get("year") + "-" + get("month") + "-" + get("day");
  const next = new Date(today + "T00:00:00Z");
  next.setUTCDate(next.getUTCDate() + 1);
  const y = next.getUTCFullYear(), m = String(next.getUTCMonth() + 1).padStart(2, "0"), d = String(next.getUTCDate()).padStart(2, "0");
  return y + "-" + m + "-" + d + " 00:00";
}
function t254OpenWordPractice(word) {
  const w = String(word || "").trim();
  const ov = t252Panel("t254PracticeOverlay", "练一下这个词");
  ov.querySelector(".sub").textContent = "只练这一个词，不奖励金币";
  const body = ov.querySelector(".t252Body");
  ov.classList.add("open");
  if (!w) { body.innerHTML = "<p>没有要练的词</p>"; return; }
  body.innerHTML = "<p>加载中…</p>";
  t252WordMeaning(w).then(m => {
    const meaning = m || "（暂无释义）";
    const pool = Object.keys(T252_ZH).filter(k => k !== w.toLowerCase() && T252_ZH[k] && T252_ZH[k] !== meaning);
    const picks = [];
    while (picks.length < 2 && pool.length) picks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    const opts = [meaning].concat(picks.map(k => T252_ZH[k]));
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    let answered = false;
    body.innerHTML = '<p style="margin-top:10px">选出这个词的意思</p>' +
      '<p style="font-size:28px;font-weight:900;margin:8px 0">' + t252Esc(w) + '</p>' +
      '<div class="t254Choices" style="display:flex;flex-direction:column;gap:6px;margin:8px 0"></div>' +
      '<p class="t254PracticeMsg" style="min-height:1.4em;margin-top:8px"></p>' +
      '<button type="button" class="bigAction warm t254Next" hidden>下一题：拼写</button>';
    const box = body.querySelector(".t254Choices");
    const msg = body.querySelector(".t254PracticeMsg");
    const next = body.querySelector(".t254Next");
    opts.forEach(opt => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = opt;
      b.style.cssText = "border:1.5px solid rgba(190,160,105,.7);border-radius:12px;padding:8px 10px;background:#fffaf0;text-align:left;cursor:pointer";
      b.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        box.querySelectorAll("button").forEach(x => { x.disabled = true; });
        msg.textContent = opt === meaning ? "选对了：" + w + " 是「" + meaning + "」" : "正确意思是「" + meaning + "」";
        next.hidden = false;
      });
      box.appendChild(b);
    });
    next.addEventListener("click", () => {
      body.innerHTML = '<p>根据意思拼写这个词</p>' +
        '<p style="font-size:24px;font-weight:900;margin:8px 0">' + t252Esc(meaning) + '</p>' +
        '<p style="font-size:12px">共 ' + Array.from(w).length + ' 个字符</p>' +
        '<input class="t254Spell" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="拼写单词" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1.5px solid rgba(190,160,105,.7)">' +
        '<button type="button" class="bigAction warm t254SpellBtn" style="margin-top:8px">检查拼写</button>' +
        '<p class="t254PracticeMsg" style="min-height:1.4em;margin-top:8px"></p>';
      const input = body.querySelector(".t254Spell");
      const check = body.querySelector(".t254SpellBtn");
      const submit = () => {
        if (check.disabled) return;
        const typed = String(input.value || "").trim().toLowerCase();
        if (!typed) { input.focus(); return; }
        check.disabled = true;
        input.readOnly = true;
        body.querySelector(".t254PracticeMsg").textContent =
          (typed === w.toLowerCase() ? "拼写正确：" : "拼写不对，正确答案：") + w + " — " + meaning;
      };
      check.addEventListener("click", submit);
      input.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
      input.focus();
    });
  }).catch(() => { body.innerHTML = "<p>练习加载失败，请稍后再试</p>"; });
}
function t253OpenWrongReview() {
  try { if (window.tlTown && typeof window.tlTown.close === "function") window.tlTown.close(); } catch (_) {}
  try {
    if (typeof window.openWrongBook === "function") window.openWrongBook();
    else location.href = "./?src=yard-wrong";
  } catch (_) {}
}
const T253_SOURCE = {
  neighbor_order: "邻居订单",
  seed_buy: "购买种子",
  basket_sale: "卖菜篮",
  yard_water: "好友浇水",
  farm_sell: "卖菜",
  question: "答题",
  question_review: "复习",
  chat_msg: "聊天",
  chat_topic: "聊天话题",
  chat_like: "聊天点赞",
  wordbook_daily: "单词本",
  daily_surprise: "每日惊喜",
  checkin_room: "打卡",
  spend_shop: "商店消费",
  spend_dress_outfit: "换装消费",
  spend_farm_plot: "菜地消费",
  spend_floor2: "二楼解锁",
  yard_buy: "院子购买",
  r98_welcome_back: "回归奖励",
  daily_tasks_all_bonus: "每日任务",
  more_practice_chest: "练习宝箱",
  checkin_deposit_debit: "打卡押金",
  checkin_deposit_refund: "打卡押金退回",
  checkin_makeup: "补卡",
  checkin_team_bonus: "全队完成加成",
  checkin_streak_bonus: "连续打卡奖励",
  daily_goal_20: "每日完成 20 题",
  roll_call_goal: "点名督促奖励",
  team_challenge_reward: "组队挑战奖励",
  admin_grant_owner: "管理员发放",
  bind_email: "绑定邮箱",
  r93_test_credit: "测试金币",
  r98_streak_3: "连续 3 天奖励",
  referral_invitee: "受邀奖励",
  referral_inviter: "邀请好友奖励",
  town_cafe_practice: "咖啡馆练习",
  king_decree_complete: "国王令奖励",
  king_decree_king: "国王令奖励",
  skill_answer: "技能答题奖励",
  award: "金币奖励"
};
function t253SourceName(src) {
  src = String(src || "");
  if (Object.prototype.hasOwnProperty.call(T253_SOURCE, src)) return T253_SOURCE[src];
  if (/[\u3400-\u9fff]/.test(src) && !/[A-Za-z]+_[A-Za-z_]+/.test(src)) return src;
  if (src.indexOf("spend_") === 0) return "商店消费";
  return "其他金币变动";
}
function t253FmtTime(iso) {
  try {
    return new Intl.DateTimeFormat("zh-CN", { timeZone: "Pacific/Auckland", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
  } catch (_) { return iso || ""; }
}
function openCoinHistory() {
  const ov = t252Panel("t253HistoryOverlay", "金币记录");
  ov.querySelector(".sub").textContent = "最近的金币变动：时间、来源、数量、余额";
  const body = ov.querySelector(".t252Body");
  body.innerHTML = "<p>加载中…</p>";
  ov.classList.add("open");
  t252Rpc("town_coin_history").then(d => {
    if (!d || d.ok === false) { body.innerHTML = "<p>请先登录</p>"; return; }
    const rows = (d.rows || []).slice().sort((a, b) => {
      const ta = Date.parse(a.at) || 0, tb = Date.parse(b.at) || 0;
      if (ta !== tb) return tb - ta;
      const frac = v => ((String(v || "").match(/\.(\d+)/) || [])[1] || "").padEnd(6, "0").slice(3, 6);
      const fa = frac(a.at), fb = frac(b.at);
      if (fa !== fb) return fa < fb ? 1 : -1;
      for (const k of ["id", "kind"]) {
        const x = String(a[k] || ""), y = String(b[k] || "");
        if (x !== y) return x < y ? 1 : -1;
      }
      return 0;
    });
    if (!rows.length) { body.innerHTML = "<p>暂无金币记录</p>"; return; }
    let html = '<p style="font-size:12px;opacity:.8">当前金币 ' + (+d.points || 0) + '。每一笔余额在记录时保存，不会随之后的金币变动而改变。</p>';
    html += '<div style="display:grid;grid-template-columns:1.1fr 1.2fr .7fr .7fr;gap:4px 8px;font-size:13px">';
    html += '<b>时间</b><b>来源</b><b>数量</b><b>余额</b>';
    rows.forEach(r => {
      const amt = +r.amount || 0;
      html += '<span>' + t252Esc(t253FmtTime(r.at)) + '</span><span>' + t252Esc(t253SourceName(r.source)) + '</span><span>' + (amt > 0 ? '+' : '') + amt + '</span><span>' + (r.balance == null ? "" : String(r.balance)) + '</span>';
    });
    html += '</div>';
    body.innerHTML = html;
  }).catch(() => { body.innerHTML = "<p>记录加载失败，请稍后再试</p>"; });
}
function openRewardMailbox() {
  const ov = t252Panel("t253MailboxOverlay", "奖励邮箱");
  ov.querySelector(".sub").textContent = "没有送到的奖励";
  const body = ov.querySelector(".t252Body");
  body.innerHTML = "<p>加载中…</p>";
  ov.classList.add("open");
  t252Rpc("town_reward_mailbox").then(d => {
    const pending = d && Array.isArray(d.pending) ? d.pending : [];
    if (!pending.length) {
      body.innerHTML = '<p>暂无待领奖励</p><p style="font-size:12px;opacity:.8">这里只放服务器确认仍欠玩家、可以补领的奖励。目前没有这类待领记录。</p>';
      return;
    }
    body.innerHTML = "<p>暂无待领奖励</p>";
  }).catch(() => { body.innerHTML = "<p>邮箱加载失败，请稍后再试</p>"; });
}
function t254Err(code) {
  return ({
    already_signed: "今天已经签到过了",
    makeup_used: "本月的补签卡已经用过了",
    no_missed_day: "昨天没有漏签",
    not_friends: "只能给好友的院子浇水",
    already_watered: "今天已经给这位好友浇过水了",
    daily_limit: "今天已经给 5 位好友浇过水了",
    own_yard: "不能给自己的院子投票",
    already_voted: "本周已经投过票了",
    not_winner: "上周没有进入前三名",
    already_claimed: "上周的装饰已经领过了",
    bad_friend: "不能给自己浇水"
  })[code] || "操作失败，请稍后再试";
}
function t254cCalendar(d) {
  const wrap = document.createElement("div");
  wrap.className = "t254cCalendar";
  const today = String(d.day || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) return wrap;
  const [y, m] = today.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const signed = new Map((d.calendar || []).map(x => [String(x.day).slice(0, 10), x]));
  const seeds = new Map();
  (d.seed_rewards || []).forEach(x => {
    const k = String(x.day).slice(0, 10);
    seeds.set(k, (seeds.get(k) || 0) + 1);
  });
  let html = '<div style="font-weight:800;margin:10px 0 6px">' + y + '年' + m + '月签到日历（新西兰时间）</div>';
  html += '<div class="t254cCalGrid">' + ["一","二","三","四","五","六","日"].map(x => '<b>' + x + '</b>').join("");
  for (let i = 0; i < offset; i++) html += "<span></span>";
  for (let i = 1; i <= days; i++) {
    const k = today.slice(0, 8) + String(i).padStart(2, "0");
    const rec = signed.get(k), seed = seeds.get(k) || 0;
    const past = k < today;
    const label = rec ? (rec.makeup ? "补签" : "已签到") : past ? "未签到" : k === today ? "今天未签到" : "未来";
    html += '<span data-day="' + k + '" title="' + k + " " + label + (seed ? "，获得种子包" : "") + '" class="t254cDay' +
      (rec ? " signed" : "") + (k === today ? " today" : "") + '"><span>' + i + '</span><small>' +
      (seed ? "🌱" : rec ? (rec.makeup ? "补" : "✓") : "") + '</small></span>';
  }
  html += '</div><div style="font-size:12px;margin-top:5px">✓ 已签到　补 补签　🌱 获得种子包</div>';
  const seedCount = (d.seed_rewards || []).length;
  html += '<div style="font-size:12px;margin-top:3px">累计获得种子包：' + seedCount + (seedCount ? '（' + (d.seed_rewards || []).slice(-5).map(x => t252Esc(String(x.day).slice(5))).join("、") + '）' : '') + '</div>';
  wrap.innerHTML = html;
  return wrap;
}
function openYardSignin() {
  const ov = t252Panel("t254SigninOverlay", "院子签到");
  ov.querySelector(".sub").textContent = "每天签到 1 次 · 连续 3 天种子包 · 7 天装饰 · 30 天稀有装饰 · 不送金币";
  const body = ov.querySelector(".t252Body");
  body.innerHTML = "<p>加载中…</p>";
  ov.classList.add("open");
  t252Rpc("town_yard_signin_status").then(d => {
    if (!d || d.ok === false) { body.innerHTML = "<p>请先登录</p>"; return; }
    body.innerHTML = "";
    t254bSetFreeSeeds(d);
    const p = document.createElement("p");
    p.textContent = "院子连续签到 " + (+d.streak || 0) + " 天" + (d.signed_today ? " · 今天已签到" : "") + "（和主站、打卡站的连续学习天数分开计算）";
    body.appendChild(p);
    const free = document.createElement("p");
    free.className = "t254bFreeSeeds";
    free.textContent = "可用免费种子包：" + t254bFreeSeeds + "。每个种子包可免费种任意一种作物 1 次，下次播种时自动使用。";
    body.appendChild(free);
    body.appendChild(t254cCalendar(d));
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bigAction warm";
    b.textContent = d.signed_today ? "今天已签到" : "今日签到";
    b.disabled = !!d.signed_today;
    b.addEventListener("click", () => {
      t252Rpc("town_yard_signin").then(r => {
        if (!r || r.ok === false) toast(t254Err(r && r.error));
        else toast("签到成功，连续 " + r.streak + " 天" + ((r.granted && r.granted.length) ? "，获得奖励" : ""));
        openYardSignin();
      });
    });
    body.appendChild(b);
    const m = document.createElement("button");
    m.type = "button";
    m.className = "bigAction";
    m.style.marginLeft = "8px";
    m.textContent = d.makeup_used ? "本月补签卡已用" : "使用本月补签卡";
    m.disabled = !!d.makeup_used;
    m.addEventListener("click", () => {
      t252Rpc("town_yard_signin_makeup").then(r => {
        if (!r || r.ok === false) toast(t254Err(r && r.error));
        else toast("已补签 " + r.filled);
        openYardSignin();
      });
    });
    body.appendChild(m);
    const note = document.createElement("p");
    note.style.cssText = "font-size:12px;opacity:.8;margin-top:8px";
    note.textContent = "每个自然月 1 张免费补签卡，可补上昨天漏掉的一天。奖励不包含金币。";
    body.appendChild(note);
  }).catch(() => { body.innerHTML = "<p>签到加载失败</p>"; });
}
const T254C_AWARD_NAMES = { picnic: "野餐垫", flowerbed: "花坛", birdbath: "鸟浴池" };
function t254cSyncAwards(awards) {
  if (!Array.isArray(awards) || !state.home || visitState) return;
  let changed = false;
  awards.forEach(a => {
    if (!a || !T254C_AWARD_NAMES[a.kind]) return;
    const id = "contest-" + String(a.week_start) + "-" + String((window.appState.currentUser || {}).id || "");
    const inWh = (state.home.yardWarehouse || []).some(it => it && it.id === id);
    const placed = Object.values(state.home.yardLayouts || {}).some(list => Array.isArray(list) && list.some(it => it && it.id === id));
    if (!inWh && !placed) {
      const it = enrichYardItem({ id, kind: a.kind });
      it.price = 0;
      state.home.yardWarehouse.push(it);
      changed = true;
    }
  });
  if (changed) {
    refreshZoneUI();
    try { if (window.TownApp && typeof window.TownApp.saveLocalHome === "function") window.TownApp.saveLocalHome(); } catch (_) {}
  }
}
function openYardContest() {
  const ov = t252Panel("t254ContestOverlay", "每周院子评选");
  ov.querySelector(".sub").textContent = "每位访客每周 1 票，不能投自己的院子。前三名获得装饰，不送金币。";
  const body = ov.querySelector(".t252Body");
  body.innerHTML = "<p>加载中…</p>";
  ov.classList.add("open");
  t252Rpc("town_yard_contest_status").then(d => {
    if (!d || d.ok === false) { body.innerHTML = "<p>请先登录</p>"; return; }
    t254cSyncAwards(d.awards);
    let html = "<p>本周开始：" + t252Esc(d.week_start || "") + "</p>";
    const board = d.board || [];
    if (!board.length) html += "<p>本周还没有投票</p>";
    board.forEach((row, i) => {
      const name = row.name || "邻居";
      html += '<div class="t254cRank"><span>' + (i + 1) + ". " + t252Esc(name) + " 的院子" + (row.is_me ? "（我）" : "") + '</span><b>' + (+row.votes || 0) + " 票</b></div>";
    });
    const prevEnd = d.next_week ? d.week_start : "";
    let expiry = "";
    if (d.next_week) {
      const dt = new Date(String(d.next_week) + "T00:00:00Z");
      dt.setUTCDate(dt.getUTCDate() + 7);
      expiry = dt.toISOString().slice(0, 10);
    }
    html += '<p class="t254cContestInfo">第 1 名：野餐垫；第 2 名：花坛；第 3 名：鸟浴池。<br>' +
      "本周前三名从 <b>" + t252Esc(d.next_week || "") + " 00:00</b>（新西兰时间周一）起，到这个页面点击「领取上周前三装饰」手动领取，请在 " + t252Esc(expiry) + " 00:00 前领取。<br>" +
      "领取后，装饰会放入你的院子仓库，在「布置」中摆放。</p>";
    const rank = +d.prev_rank || 0;
    if (d.claimed_prev) html += "<p>你已领取上周奖励。</p>";
    else if (rank >= 1 && rank <= 3) html += "<p><b>你上周排名第 " + rank + "，现在可以领取。</b></p>";
    else html += "<p>你上周没有进入前三名，本周暂无可领取的评选奖励。</p>";
    body.innerHTML = html;
    if (visitState && visitState.ownerId) {
      const v = document.createElement("button");
      v.type = "button";
      v.className = "bigAction warm";
      v.textContent = d.voted_owner ? "本周已投票" : "给这个院子投票";
      v.disabled = !!d.voted_owner;
      v.addEventListener("click", () => {
        t252Rpc("town_yard_contest_vote", { p_owner: visitState.ownerId }).then(r => {
          toast(!r || r.ok === false ? t254Err(r && r.error) : "投票成功");
          openYardContest();
        });
      });
      body.appendChild(v);
    }
    const c = document.createElement("button");
    c.type = "button";
    c.className = "bigAction";
    c.style.marginLeft = "8px";
    c.textContent = d.claimed_prev ? "上周奖励已领" : "领取上周前三装饰";
    c.disabled = !!d.claimed_prev;
    c.addEventListener("click", () => {
      t252Rpc("town_yard_contest_claim").then(r => {
          if (!r || r.ok === false) toast(t254Err(r && r.error));
          else {
            t254cSyncAwards([{ week_start: r.week_start, rank: r.rank, kind: r.kind }]);
            toast("领取成功，" + (T254C_AWARD_NAMES[r.kind] || "装饰") + "已放入院子仓库");
          }
          openYardContest();
      });
    });
    body.appendChild(c);
  }).catch(() => { body.innerHTML = "<p>评选加载失败</p>"; });
}
function t254WaterFriend() {
  if (!visitState || !visitState.ownerId) { toast("先去好友的院子"); return; }
  const owner = visitState.ownerId;
  const ov = t252Panel("t254cWaterOverlay", "给好友浇水");
  ov.querySelector(".sub").textContent = "每位好友每天可浇水 1 次";
  const body = ov.querySelector(".t252Body");
  body.innerHTML = "<p>加载中…</p>";
  ov.classList.add("open");
  t252Rpc("town_yard_water_status", { p_owner: owner }).then(d => {
    if (!d || d.ok === false) { body.innerHTML = "<p>" + t252Esc(t254Err(d && d.error)) + "</p>"; return; }
    body.innerHTML =
      '<p class="t254cWaterRemaining">今天还剩 <b>' + (+d.remaining || 0) + '</b> 次浇水（每天最多 5 次，已用 ' + (+d.watered_today || 0) + ' 次）</p>' +
      '<p style="font-size:12px">每人每天浇水最多获得 10 金币。你今天已获得 ' + (+d.earned_today || 0) + ' 金币。</p>' +
      '<p>本次预计获得：你 +' + (+d.waterer_coins || 0) + ' 金币，好友 +' + (+d.owner_coins || 0) + ' 金币</p>';
    if (d.blocked) {
      const note = document.createElement("p");
      note.style.cssText = "font-size:12px;color:#8a4b12";
      note.textContent = "这个账号暂时不能获得金币（同一设备多账号保护）。";
      body.appendChild(note);
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bigAction warm t254cWaterConfirm";
    b.textContent = d.already_watered ? "今天已经浇过水了" :
      (+d.remaining || 0) <= 0 ? "今天浇水次数已用完" :
      !d.is_friend ? "只能给好友的院子浇水" : "确认浇水";
    b.disabled = !!d.already_watered || (+d.remaining || 0) <= 0 || !d.is_friend;
    b.addEventListener("click", () => {
      if (b.disabled) return;
      b.disabled = true;
      t252Rpc("town_yard_water_friend", { p_owner: owner }).then(r => {
        if (!r || r.ok === false) { toast(t254Err(r && r.error)); ov.classList.remove("open"); return; }
        if (r.points != null) t252ApplyPoints(r.points);
        toast("浇水完成，你获得 " + (+r.waterer_coins || 0) + " 金币，对方获得 " + (+r.owner_coins || 0) + " 金币");
        ov.classList.remove("open");
      }).catch(() => { b.disabled = false; toast("网络开小差了，请稍后再试"); });
    });
    body.appendChild(b);
  }).catch(() => { body.innerHTML = "<p>浇水信息加载失败，请稍后再试</p>"; });
}

/* ================= t255: 精简院子按钮 ================= */
const t255Daily = { sign: null, orders: null, contest: null };
let t255FetchedAt = 0, t255FetchedDay = "", t255Loading = false, t255User = "";
function t255Day() {
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
  catch (_) { return new Date().toDateString(); }
}
let t255InitialScene = "", t255SeenInitialScene = false;
let t255Return = (() => {
  if (window.tlCheckinReturn) return window.tlCheckinReturn;
  try {
    const q = new URLSearchParams(location.search);
    for (const key of ["next", "return", "returnTo", "return_to"]) {
      const raw = q.get(key);
      if (!raw || raw[0] !== "/" || raw[1] === "/" || raw.includes("\\")) continue;
      const u = new URL(raw, location.origin);
      if (u.origin === location.origin && (u.pathname === "/checkin" || u.pathname.startsWith("/checkin/")))
        return u.pathname + u.search + u.hash;
    }
  } catch (_) {}
  return "";
})();

function t255Track(name, d) {
  if (!d || d.ok === false) return;
  if (name === "town_yard_signin_status") t255Daily.sign = !d.signed_today;
  else if (name === "town_neighbor_orders") t255Daily.orders = (d.orders || []).some(o => !o.fulfilled);
  else if (name === "town_yard_contest_status") {
    const rank = +d.prev_rank || 0;
    t255Daily.contest = (!d.claimed_prev && rank >= 1 && rank <= 3);
  } else return;
  t255RenderDot();
}
function t255Fetch(force) {
  if (!t252LoggedIn() || state.scene !== "home" || visitState) return;
  const user = String(window.appState.currentUser.id);
  const day = t255Day();
  if (t255Loading && user === t255User) return;
  if (!force && user === t255User && day === t255FetchedDay && Date.now() - t255FetchedAt < 60000) return;
  if (user !== t255User || day !== t255FetchedDay) {
    t255Daily.sign = t255Daily.orders = t255Daily.contest = null;
  }
  t255User = user; t255FetchedDay = day; t255FetchedAt = Date.now(); t255Loading = true;
  Promise.allSettled([
    t252Rpc("town_yard_signin_status"),
    t252Rpc("town_neighbor_orders"),
    t252Rpc("town_yard_contest_status")
  ]).finally(() => { t255Loading = false; t255RenderDot(); });
}
function t255RenderDot() {
  const dot = $("t255TodayDot");
  if (!dot) return;
  let todo = false;
  try { todo = state.scene === "home" && !visitState && todayTasks().some(t => !t.done); } catch (_) {}
  const logged = t252LoggedIn();
  const pending = todo || (logged && !!(t255Daily.sign || t255Daily.orders || t255Daily.contest));
  dot.hidden = !pending;
  const button = $("t255TodayBtn");
  if (button) button.setAttribute("aria-label", pending ? "今日，还有未完成事项" : "今日");
}
function t255CloseMenus() {
  const today = $("t255TodayOverlay"), more = $("t255MoreMenu"), btn = $("t255MoreBtn");
  if (today) today.classList.remove("open");
  if (more) more.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}
function t255SyncBack() {
  const back = $("backHomeBtn");
  if (!back) return;
  const townVisible = !rootEl.hidden && rootEl.getClientRects().length > 0 &&
    getComputedStyle(rootEl).display !== "none" && getComputedStyle(rootEl).visibility !== "hidden";
  const enabled = !!t255Return;
  const active = enabled && townVisible;
  const span = back.querySelector("span");
  if (enabled) {
    back.classList.add("t255CheckinBack");
    if (span && span.textContent !== "返回组队打卡") span.textContent = "返回组队打卡";
    if (back.title !== "返回组队打卡") back.title = "返回组队打卡";
    if (back.getAttribute("aria-label") !== "返回组队打卡") back.setAttribute("aria-label", "返回组队打卡");
  } else if (back.classList.contains("t255CheckinBack")) {
    back.classList.remove("t255CheckinBack");
    if (span) span.textContent = visitState ? "返回小镇" : "首页";
    back.title = "返回 TeamLingua 首页";
    back.setAttribute("aria-label", "返回首页");
  }
  if (document.body.classList.contains("t255-integrated-return") !== active)
    document.body.classList.toggle("t255-integrated-return", active);
}
function t255ClearReturn() {
  t255Return = "";
  if (typeof window.tlClearCheckinReturn === "function") window.tlClearCheckinReturn();
  try {
    const u = new URL(location.href);
    ["next", "return", "returnTo", "return_to"].forEach(k => {
      const v = u.searchParams.get(k);
      if (v && v.indexOf("/checkin") === 0) u.searchParams.delete(k);
    });
    u.searchParams.delete("fromCheckin");
    history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  } catch (_) {}
  t255SyncBack();
}
function t255Ensure() {
  if ($("t255TodayBtn")) return;
  const stage = $("stage"), topbar = $("topbar"), resources = $("homeResources");

  const todayBtn = document.createElement("button");
  todayBtn.type = "button"; todayBtn.id = "t255TodayBtn"; todayBtn.hidden = true;
  todayBtn.setAttribute("aria-haspopup", "dialog");
  todayBtn.innerHTML = '<span>今日</span><span id="t255TodayDot" hidden aria-hidden="true"></span>';
  topbar.appendChild(todayBtn);

  const moreBtn = document.createElement("button");
  moreBtn.type = "button"; moreBtn.id = "t255MoreBtn"; moreBtn.className = "glass"; moreBtn.hidden = true;
  moreBtn.textContent = "≡ 更多";
  moreBtn.setAttribute("aria-haspopup", "menu");
  moreBtn.setAttribute("aria-expanded", "false");
  moreBtn.setAttribute("aria-controls", "t255MoreMenu");
  resources.appendChild(moreBtn);

  const panel = t252Panel("t255TodayOverlay", "今日");
  panel.classList.add("t255TodayOverlay");
  const body = panel.querySelector(".t252Body");
  const grid = document.createElement("div"); grid.className = "t255DailyGrid";
  body.appendChild(grid);
  const card = $("todayCard");
  body.appendChild(card);

  const more = document.createElement("div");
  more.id = "t255MoreMenu"; more.hidden = true; more.className = "glass";
  more.setAttribute("role", "menu"); more.setAttribute("aria-label", "更多");
  stage.appendChild(more);

  // Reuse the original buttons and their click handlers.
  const old = $("t253YardEntries");
  [...old.querySelectorAll("button")].forEach(b => {
    b.removeAttribute("style");
    b.className = "t255Item";
    if (["邻居订单", "院子签到", "院子评选"].includes(b.textContent)) grid.appendChild(b);
    else { b.setAttribute("role", "menuitem"); more.appendChild(b); }
  });
  // Daily order: sign-in, neighbor orders, contest.
  ["院子签到", "邻居订单", "院子评选"].forEach(label => {
    const b = [...grid.children].find(x => x.textContent === label);
    if (b) grid.appendChild(b);
  });
  const visitors = document.createElement("button");
  visitors.type = "button"; visitors.id = "t255VisitorsBtn"; visitors.className = "t255Item";
  visitors.textContent = "访客"; visitors.setAttribute("role", "menuitem");
  visitors.addEventListener("click", () => {
    rootEl.querySelectorAll(".overlay.open").forEach(o => o.classList.remove("open"));
    exitPaveMode(false);
    window.TownApp.onNavTab("visitors");
    openVisitors("visitors");
  });
  more.appendChild(visitors);

  const fx = document.createElement("button");
  fx.type = "button"; fx.id = "t255LowFxBtn"; fx.className = "t255Item";
  fx.setAttribute("role", "menuitemcheckbox");
  const syncFx = () => {
    fx.textContent = "⚡ 低特效省电模式：" + (lowFx ? "开" : "关");
    fx.setAttribute("aria-checked", String(!!lowFx));
    fx.classList.toggle("on", !!lowFx);
  };
  fx.addEventListener("click", () => { $("lowFxBtn").click(); syncFx(); });
  more.appendChild(fx);

  [grid, more].forEach(container => container.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    t255CloseMenus();
  }, true));
  panel.addEventListener("click", e => {
    if (e.target.closest("#todayAction")) t255CloseMenus();
  });

  todayBtn.addEventListener("click", () => {
    t255CloseMenus();
    state.home.todayMobileCollapsed = false;
    renderToday();
    panel.classList.add("open");
    t255Fetch(false);
  });
  moreBtn.addEventListener("click", e => {
    e.stopPropagation();
    const open = more.hidden;
    t255CloseMenus();
    if (open) {
      syncFx();
      const r = moreBtn.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      more.style.top = Math.round(r.bottom - sr.top + 8) + "px";
      more.style.right = Math.max(8, Math.round(sr.right - r.right)) + "px";
      more.hidden = false;
      moreBtn.setAttribute("aria-expanded", "true");
    }
  });
  document.addEventListener("pointerdown", e => {
    if (!more.hidden && !more.contains(e.target) && !moreBtn.contains(e.target)) {
      more.hidden = true; moreBtn.setAttribute("aria-expanded", "false");
    }
  });
  window.addEventListener("keydown", e => { if (e.key === "Escape") t255CloseMenus(); });

  if (t255Return) {
    const back = $("backHomeBtn");
    back.addEventListener("click", e => {
      // Pet park uses a programmatic click to leave the town; preserve that behavior.
      if (!e.isTrusted || !t255Return) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (typeof window.tlGoBackToCheckin === "function") { window.tlGoBackToCheckin(); return; }
      const dest = t255Return;
      t255Return = "";
      location.assign(dest);
    }, true);
    window.addEventListener("tl-checkin-return-cleared", () => {
      t255Return = "";
      t255SyncBack();
    });
    const observer = new MutationObserver(() => t255SyncBack());
    observer.observe(rootEl, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class", "data-scene"] });
    observer.observe(back, { childList: true, subtree: true, characterData: true });
  }
}

function t253YardEntries() {
  let box = document.getElementById("t253YardEntries");
  if (!box) {
    box = document.createElement("div");
    box.id = "t253YardEntries";
    box.style.display = "none";
    const mk = (label, fn) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", fn);
      box.appendChild(b);
    };
    mk("邻居订单", openNeighborOrders);
    mk("会员卡", openMemberCard);
    mk("金币记录", openCoinHistory);
    mk("奖励邮箱", openRewardMailbox);
    mk("院子签到", openYardSignin);
    mk("院子评选", openYardContest);
    (rootEl || document.body).appendChild(box);
  }
  let visitBox = document.getElementById("t254VisitEntries");
  if (!visitBox) {
    visitBox = document.createElement("div");
    visitBox.id = "t254VisitEntries";
    visitBox.style.cssText = "position:absolute;right:68px;bottom:78px;z-index:22;display:none;flex-direction:column;gap:6px;align-items:flex-end";
    const mk2 = (label, fn) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.style.cssText = "border:0;border-radius:999px;padding:7px 12px;background:#fff8ea;color:#6a4a22;font-weight:800;box-shadow:0 2px 0 rgba(140,100,50,.25);cursor:pointer";
      b.addEventListener("click", fn);
      visitBox.appendChild(b);
    };
    mk2("给好友浇水 +2", t254WaterFriend);
    mk2("给这个院子投票", openYardContest);
    (rootEl || document.body).appendChild(visitBox);
  }
  t255Ensure();
  const home = state.scene === "home" && !visitState;
  const show = home && t252LoggedIn();
  const wasHome = document.body.classList.contains("t255-yard");
  document.body.classList.toggle("t255-yard", home);
  // The check-in return belongs to the page initially opened from check-in.
  if (t255Return) {
    if (!t255InitialScene) {
      const initialTown = new URLSearchParams(location.search).get("town");
      t255InitialScene = initialTown === "yard" ? "home" : initialTown === "1" ? "town" : state.scene;
    }
    if (t255InitialScene === "home" || t255InitialScene === "cottage") {
      if (state.scene === "home" || state.scene === "cottage") t255SeenInitialScene = true;
      else if (t255SeenInitialScene && state.scene === "town") t255ClearReturn();
    } else if (t255InitialScene === "town" && state.scene !== "town") {
      t255ClearReturn();
    }
  }
  box.style.display = "none";
  $("t255TodayBtn").hidden = !home || !!state.home.decorateMode || !!state.home.paveMode;
  $("t255MoreBtn").hidden = !home;
  document.querySelectorAll("#t255TodayOverlay .t255DailyGrid, #t255MoreMenu > .t255Item").forEach(el => {
    if (el.id === "t255VisitorsBtn" || el.id === "t255LowFxBtn") return;
    el.hidden = !show;
  });
  if (wasHome && !home) t255CloseMenus();
  visitBox.style.display = (state.scene === "home" && t252LoggedIn() && visitState && visitState.ownerId) ? "flex" : "none";
  t255SyncBack();
  if (show) t255Fetch(home && !wasHome);
  t255RenderDot();
}
const _t253RefreshZoneUI = refreshZoneUI;
refreshZoneUI = function () {
  const r = _t253RefreshZoneUI.apply(this, arguments);
  try { t253YardEntries(); } catch (e) { console.error(e); }
  return r;
};
const _t255RefreshHomeUI = refreshHomeUI;
refreshHomeUI = function () {
  const r = _t255RefreshHomeUI.apply(this, arguments);
  try { if ($("t255TodayBtn")) t253YardEntries(); } catch (e) { console.error(e); }
  return r;
};
const _t252RpcForDailyStatus = t252Rpc;
t252Rpc = function (name, args) {
  return _t252RpcForDailyStatus(name, args).then(d => { t255Track(name, d); return d; });
};
setInterval(() => {
  if (document.hidden || state.scene !== "home" || visitState || !$("t255TodayBtn")) return;
  t255Fetch(false); t255RenderDot();
}, 30000);
t253YardEntries();

function t252LoadDecor() {
  if (!t252LoggedIn()) return;
  t252Rpc("town_yard_contest_status").then(d => { if (d && d.ok) t254cSyncAwards(d.awards); }).catch(() => {});
  t252Rpc("town_member_decor_status").then(st => { t252Decor = st; t252SyncDecor(st); }).catch(() => {});
}
setTimeout(t252LoadDecor, 4000);
setTimeout(t252LoadDecor, 9000);

})();
    return window.TownApp;
  }


  window.TLMiaTown = { mount };
})();

try { if (window.TownApp) window.TownApp.refreshSeedPanel = function () { try { buildSeedPanel(); } catch (_) {} }; } catch (_) {}
window.t254bSetFreeSeeds = t254bSetFreeSeeds;
