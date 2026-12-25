/* TeamLingua Town — Mia 3D Clay Isometric Engine v2 (Town Center + 4 Zones, wrapped for TeamLingua) */
(function () {
  "use strict";
  const STAGE_HTML = "<div id=\"stage\">\n  <canvas id=\"game\" aria-label=\"小镇场景，点击小路走动\"></canvas>\n\n  <div id=\"topbar\">\n    <div id=\"topLeftWrap\" class=\"glass\">\n      <button type=\"button\" id=\"backHomeBtn\" title=\"返回 TeamLingua 首页\" aria-label=\"返回首页\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 18l-6-6 6-6\"/></svg>\n        <span>首页</span>\n      </button>\n      <span class=\"topSep\" aria-hidden=\"true\"></span>\n      <div id=\"zoneCapsule\">\n        <span id=\"zoneName\">小镇中心</span>\n        <button class=\"iconBtn\" id=\"mapBtn\" title=\"小地图\" aria-label=\"小地图\">\n          <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z\"/><path d=\"M9 4v14M15 6v14\"/></svg>\n        </button>\n        <button class=\"iconBtn\" id=\"outfitBtn\" title=\"换装\" aria-label=\"换装\">\n          <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8.5 4.5 3 8l2.5 3L8 9.5V20h8V9.5l2.5 1.5L21 8l-5.5-3.5a3.5 3.5 0 0 1-7 0Z\"/></svg>\n        </button>\n      </div>\n    </div>\n    <div id=\"coinCapsule\" class=\"glass\"><span class=\"coinDot\">金</span><span id=\"coinNum\">12,580</span></div>\n  </div>\n\n  <div id=\"unhomedBanner\" class=\"glass\" hidden>\n    <span class=\"uhText\">🏠 还没安家？免费选一块空地吧</span>\n    <button type=\"button\" id=\"uhPickBtn\">选空地</button>\n    <button type=\"button\" id=\"uhCloseBtn\" aria-label=\"关闭\">×</button>\n  </div>\n\n  <div id=\"sideTools\" class=\"glass\">\n    <button id=\"zoomIn\" aria-label=\"放大\">+</button>\n    <button id=\"zoomOut\" aria-label=\"缩小\">−</button>\n    <button id=\"recenter\" aria-label=\"回到我身边\" title=\"回到我身边\">\n      <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3\"/></svg>\n    </button>\n  </div>\n\n  <div id=\"toast\" class=\"glass\" role=\"status\"></div>\n  <div id=\"hint\" class=\"glass\">点车站去各街区 · 点小路走动 · 拖动逛小镇</div>\n\n  <div id=\"quick\" class=\"glass\">\n    <button id=\"qGreet\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 11.5V21H4a1 1 0 0 1-1-1v-7.5A1.5 1.5 0 0 1 4.5 11H7Zm0 0 4.2-6.6A1.8 1.8 0 0 1 14.6 6L13.4 9.5H19a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 17.8 19.5H7\"/></svg>打招呼</button>\n    <span class=\"sep\"></span>\n    <button id=\"qSay\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12Z\"/><path d=\"M8.5 11h.01M12 11h.01M15.5 11h.01\"/></svg>说话</button>\n    <span class=\"sep\"></span>\n    <button id=\"qEnter\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5\"/><path d=\"M3 12h11M10.5 7.5 15 12l-4.5 4.5\"/></svg><span id=\"qEnterText\">进院</span></button>\n  </div>\n\n  <form id=\"sayBar\" class=\"glass\">\n    <input id=\"sayInput\" maxlength=\"40\" placeholder=\"说点什么…\" autocomplete=\"off\" aria-label=\"说话内容\">\n    <button id=\"saySend\" type=\"submit\">发送</button>\n  </form>\n\n  <nav id=\"bottomNav\" class=\"glass\" aria-label=\"小镇菜单\">\n    <button data-tab=\"zone\" class=\"active\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z\"/><path d=\"M9 4v14M15 6v14\"/></svg>街区</button>\n    <button data-tab=\"home\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m4 11 8-7 8 7\"/><path d=\"M6.5 9.5V20h11V9.5\"/><path d=\"M10 20v-5h4v5\"/></svg>我家</button>\n    <button data-tab=\"friends\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8.5\" r=\"3.2\"/><path d=\"M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5\"/><path d=\"M15.5 5.8a3.2 3.2 0 0 1 0 5.9M17.8 15.4c1.6.7 2.5 2.2 2.9 4.6\"/></svg>好友</button>\n    <button data-tab=\"study\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z\"/><path d=\"M4 18V5.5M20 18H6.5A2.5 2.5 0 0 0 4 20.5\"/></svg>学习</button>\n  </nav>\n\n  <!-- minimap -->\n  <div class=\"overlay\" id=\"mapOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"小地图\">\n      <div class=\"sheetHead\"><div><h2>小镇地图</h2><p class=\"sub\">小镇中心在中间，点任意街区直接过去逛逛</p></div>\n      <button class=\"closeBtn\" data-close=\"mapOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"mapGrid\"></div>\n      <div class=\"mapLegend\">\n        <span><i style=\"background:#ffc93c\"></i>VIP 庄园</span>\n        <span><i style=\"background:#9b6dd6\"></i>公共场所</span>\n        <span><i style=\"background:#f4a259\"></i>住宅地</span>\n        <span><i style=\"background:#e63946;border-radius:50%\"></i>我在这里</span>\n      </div>\n    </div>\n  </div>\n\n  <!-- station travel panel -->\n  <div class=\"overlay\" id=\"stationOverlay\">\n    <div class=\"sheet glass\" id=\"stationSheet\" role=\"dialog\" aria-label=\"小镇车站\">\n      <div class=\"sheetHead\"><div><h2>小镇车站</h2><p class=\"sub\">回家，或者直达四个街区</p></div>\n      <button class=\"closeBtn\" data-close=\"stationOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"stationBody\"></div>\n    </div>\n  </div>\n\n  <!-- outfit -->\n  <div class=\"overlay\" id=\"outfitOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\" aria-label=\"换装\">\n      <div class=\"sheetHead\"><div><h2>换装</h2><p class=\"sub\">挑一套今天逛小镇的衣服</p></div>\n      <button class=\"closeBtn\" data-close=\"outfitOverlay\" aria-label=\"关闭\">✕</button></div>\n      <p class=\"sub\" style=\"margin-bottom:6px;font-weight:700;color:#33586b\">上衣颜色</p>\n      <div class=\"swatches\" id=\"outfitSwatches\"></div>\n      <p class=\"sub\" style=\"margin:16px 0 6px;font-weight:700;color:#33586b\">发型</p>\n      <div class=\"hairRow\" id=\"hairRow\"></div>\n    </div>\n  </div>\n\n  <!-- generic list sheet (friends / study) -->\n  <div class=\"overlay\" id=\"listOverlay\">\n    <div class=\"sheet glass\" role=\"dialog\">\n      <div class=\"sheetHead\"><div><h2 id=\"listTitle\"></h2><p class=\"sub\" id=\"listSub\"></p></div>\n      <button class=\"closeBtn\" data-close=\"listOverlay\" aria-label=\"关闭\">✕</button></div>\n      <div id=\"listBody\"></div>\n    </div>\n  </div>\n\n  <!-- plot / venue info -->\n  <div class=\"overlay\" id=\"infoOverlay\">\n    <div class=\"sheet glass\" id=\"infoSheet\" role=\"dialog\">\n      <div class=\"sheetHead\"><div><h2 id=\"infoTitle\"></h2><p class=\"sub\" id=\"infoSub\" style=\"margin-bottom:0\"></p></div>\n      <button class=\"closeBtn\" data-close=\"infoOverlay\" aria-label=\"关闭\">✕</button></div>\n      <button class=\"bigBtn\" id=\"infoAction\">进去看看</button>\n    </div>\n  </div>\n\n  <div id=\"fade\"></div>\n  <div id=\"loading\" aria-hidden=\"true\"><div><div class=\"spin\"></div>小镇加载中…</div></div>\n</div>";
  let mounted = false;

  function mount(rootEl) {
    if (mounted) return window.TownApp;
    mounted = true;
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
   ===================================================================== */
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
  grass: ["#7cc24e", "#78bc4a"], lawn: ["#8fd45e", "#8bcf5a"], petgrass: ["#86cc58", "#82c854"],
  road: ["#d2b98d", "#cdb287"], plaza: ["#ecd9ae", "#e7d2a6"], sidewalk: ["#f0e2c0", "#ebdab6"],
  path: ["#e4d2a8", "#e0cda2"], driveway: ["#c0ae8d", "#b9a482"], apron: ["#e6d3ab", "#e1cda4"],
  steps: ["#d3ba8f", "#ceb589"], terrace: ["#e2d0aa", "#dec9a2"],
  boardwalk: ["#c08d58", "#bb8854"], bridge: ["#bd8a54", "#b88550"],
  seawall: ["#a8b0b4", "#a2aaae"], bank: ["#e0d0a4", "#dbc99e"],
  sand: ["#f2dfae", "#eed9a6"], water: ["#45bade", "#42b6d8"], stream: ["#46bfae", "#42b8a7"],
  pool: ["#4fc3e8", "#4bbde4"], flowerbed: ["#65ad42", "#61a73f"], reserved: ["#d8c9a6", "#d3c39c"],
  parkgrass: ["#8fd45e", "#8bcf5a"], track: ["#c9b18c", "#c2a982"]
};

/* ---------------- Mock 数据 ---------------- */
const ZONE_META = {
  center: { name: "小镇中心",   desc: "车站 · 草坪 · 湖畔 · 舞台市集", spawn: [20.5, 19.5], arrival: [20.5, 19.5], tag: "" },
  bay:    { name: "海景湾",     desc: "临海庄园 · 木栈道", spawn: [16.5, 15.5], arrival: [26.5, 20.5], tag: "第1区 · " },
  market: { name: "中心商业街", desc: "广场喷泉 · 公共场所", spawn: [19.5, 25.5], arrival: [20.5, 5.5], tag: "第1区 · " },
  forest: { name: "森林溪谷",   desc: "松林 · 小溪木桥", spawn: [14.5, 19.5], arrival: [35.5, 20.5], tag: "第1区 · " },
  hill:   { name: "山顶花园",   desc: "樱花大道 · 山顶庄园", spawn: [19.5, 15.5], arrival: [20.5, 34.5], tag: "第1区 · " }
};
const FEATURE_NAMES = { "wishing-tree": "许愿大树", "fishing": "湖畔钓鱼点", "stage": "露天舞台",
  "market-stall": "市集摊位", "notice-board": "公告栏", "photo-spot": "合影点" };
const ZONE_SHORT = { bay: "海", market: "商", forest: "溪", hill: "山" };
const plotCode = p => (p && ZONE_SHORT[p.zone] ? ZONE_SHORT[p.zone] : "") + "#" + (p ? p.id : "");
const PLOT_OWNERS = { 1:"WeiWei", 2:"Sofia", 3:"Mia", 4:"Lily", 5:"Ken", 7:"林小雨", 9:"Amy", 10:"Tom", 11:"Grace", 12:"Yuki",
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
    p.gate = gateOf(p);
    if (p.vip && gateSide === "W") {                   // 院门南移：与房门步道同轴
      const gateV = Math.floor(h / 2) + 2.5;
      p.gate.gy = y + gateV; p.gate.inY = y + Math.floor(gateV); p.gate.outY = p.gate.inY;
    }
    if (p.vip && gateSide === "E") {                   // #23 院门北移：正对东南立面房门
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
    z.decor.push({ kind: "bench", x: x + w - 3.4, y: y + 3.4 });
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
    decorAt("bench", 14.5, 24.5); decorAt("bench", 25.5, 24.5);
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
    decorAt("bench", 8.5, 12.4); decorAt("bench", 13.5, 12.4);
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
    decorAt("bench", 26.5, 13.2); decorAt("bench", 31.5, 13.2);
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
    decorAt("bench", 8.5, 23.4); decorAt("bench", 16.9, 26.5);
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
    decorAt("bench", 26.4, 27.6); decorAt("bench", 30.6, 27.6);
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
       住宅组团在西：#3#4 / #5#6 两组（9×6）院门朝滨海大道。 */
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
    [[3, 3], [4, 10], [5, 25], [6, 32]].forEach(([pid, y]) => {
      const p = plot(pid, 2, y, 9, 6, "E"); pathTo(p, 3);
    });
    garden(2, 9, 9, 1); garden(2, 31, 9, 1);
    decorAt("bench", 24.5, 14.5); decorAt("bench", 24.5, 23.5);
    decorAt("planter", 12.5, 15.5); decorAt("planter", 12.5, 23.5);
    z.portals.push({ x: 28.5, y: 20, axis: "gx", to: "market", label: "中心商业街" });
    lampsAt([[19.5, 4.5], [19.5, 13.5], [19.5, 27.5], [19.5, 37.5],
             [14.5, 8.5], [14.5, 29.5], [7.5, 17.5], [10.5, 22.5]]);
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
    decorAt("planter", 11.5, 11.5); decorAt("bench", 13.5, 14.5);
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
    decorAt("bench", 14.5, 15.5); decorAt("bench", 25.5, 15.5);
    decorAt("planter", 14.5, 1.5); decorAt("planter", 25.5, 1.5);
    housingSouth([13, 14, 15, 16, 17, 18], 3);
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
    decorAt("bench", 8.5, 14.5); decorAt("bench", 31.5, 14.5);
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
const state = {
  zone: "center", coins: 12580,
  districtNo: 1,
  myPlotId: null,
  showUnhomedPrompt: false,
  myHome: { zoneId: "bay", plotId: null },               // 回家目标（setState 可注入）
  myPlayer: { id: "me", name: "WeiWei", badge: "SVIP", zone: "center", x: 20.5, y: 19.5,
              outfit: "#2f9be8", hair: "#3a2a20", hairStyle: 0, skin: "#ffd9b3", tier: "", chatOutfit: null, pet: null },
  players: [
    /* 小镇中心聚集的邻居（home 为活动锚点，闲逛不离开聚集区） */
    { id: "hana",  name: "Hana",   badge: "",    zone: "center", x: 18.5, y: 15.5, home: [18.5, 15.5], outfit: "#ff7eb0", hair: "#5a3a26", hairStyle: 1, skin: "#ffe0c2" },
    { id: "lucas", name: "Lucas",  badge: "VIP", zone: "center", x: 29.5, y: 13.5, home: [29.5, 13.5], outfit: "#2f9be8", hair: "#22252a", hairStyle: 0, skin: "#f2c894" },
    { id: "ruby",  name: "Ruby",   badge: "",    zone: "center", x: 27.5, y: 17.5, home: [27.5, 17.5], outfit: "#e85d4a", hair: "#8a5a2a", hairStyle: 2, skin: "#ffd9b3" },
    { id: "emma",  name: "Emma",   badge: "",    zone: "center", x: 25.5, y: 28.5, home: [25.5, 28.5], outfit: "#58b368", hair: "#c94f6d", hairStyle: 1, skin: "#ffe0c2" },
    { id: "ben",   name: "Ben",    badge: "",    zone: "center", x: 13.5, y: 29.5, home: [13.5, 29.5], outfit: "#58b368", hair: "#3a2a20", hairStyle: 0, skin: "#f2c894", chatOutfit: { gender: "m", hair: "crop", top: "hoodie_mint", bot: "jeans", shoe: "white" } },
    { id: "mia",   name: "Mia",    badge: "VIP", zone: "bay",    x: 17.5, y: 6.5, outfit: "#ff7eb0", hair: "#5a3a26", hairStyle: 1, skin: "#ffe0c2" },
    { id: "sofia", name: "Sofia",  badge: "",    zone: "market", x: 16.5, y: 22.5, outfit: "#ffb03a", hair: "#8a5a2a", hairStyle: 1, skin: "#ffd9b3" },
    { id: "ken",   name: "Ken",    badge: "VIP", zone: "forest", x: 20.5, y: 20.5, outfit: "#58b368", hair: "#22252a", hairStyle: 0, skin: "#f2c894" },
    { id: "ava",   name: "Ava",    badge: "SVIP",zone: "hill",   x: 21.5, y: 24.5, outfit: "#9b6dd6", hair: "#c94f6d", hairStyle: 2, skin: "#ffe0c2" },
    { id: "anan",  name: "陈安安", badge: "",    zone: "market", x: 23.5, y: 17.5, outfit: "#3fc1c9", hair: "#2a2a32", hairStyle: 1, skin: "#ffd9b3" }
  ]
};
/* ---------------- Canvas / 镜头：45° 等距投影 ----------------
   gx 向东南（屏幕右下），gy 向西南（屏幕左下），北在上方。
   tile 菱形 64×32（2:1，倾角 26.565°），镜头平滑跟随人物，可拖动/缩放。 */
const canvas = rootEl.querySelector("#game");
const ctx = canvas.getContext("2d");
const view = { w: 0, h: 0, dpr: 1, zoom: .9, targetZoom: .9, camGX: 20.5, camGY: 19.5,
  panGX: 0, panGY: 0, panVX: 0, panVY: 0, following: true };
function resize() {
  view.dpr = Math.min(window.devicePixelRatio || 1, 2);
  view.w = window.innerWidth; view.h = window.innerHeight;
  canvas.width = view.w * view.dpr; canvas.height = view.h * view.dpr;
}
window.addEventListener("resize", resize); resize();
view.zoom = view.targetZoom = view.w > 760 ? .8 : .52;
const camX = () => view.camGX + view.panGX;
const camY = () => view.camGY + view.panGY;
function clampPan() {
  const minG = 5, maxG = GRID - 5;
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
  c.save(); c.translate(p.x + rx * .18, p.y + ry * .35); c.scale(rx, ry);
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
const CLAY_NAMES = ["tree-round","tree-pine","tree-cherry","tree-palm","bush","lamp","fox",
  "char-blue","char-pink","char-purple","char-green",
  "tex-grass","tex-stepping","tex-plaza","tex-sand","tex-sea","tex-wood"];
const ISO_NAMES = ["house-sea","house-coral","house-sage","house-lavender","house-estate","house-hill",
  "venue-cafe","venue-shop","venue-learn","venue-arena","venue-petpark","fountain","pool",
  "station","stage","market-stall","notice-board"];
const clayImg = {};
CLAY_NAMES.forEach(n => { const im = new Image(); im.src = "town/assets/clay/" + n + ".webp"; clayImg[n] = im; });
ISO_NAMES.forEach(n => { const im = new Image(); im.src = "town/assets/clay-iso/" + n + ".webp"; clayImg[n] = im; });
const clayReady = n => clayImg[n] && clayImg[n].complete && clayImg[n].naturalWidth > 0;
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
  if (opts.filter) c.filter = opts.filter;
  else if (name.startsWith("char-")) c.filter = spriteFilter(name);
  c.drawImage(img, -ww / 2, -h, ww, h);
  c.restore();
  return true;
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
  c.save(); c.translate(ctr.x + 6, ctr.y + 4); c.scale(1, .5);
  const grad = c.createRadialGradient(0, 0, rx * .3, 0, 0, rx);
  grad.addColorStop(0, "rgba(43,84,40,.20)"); grad.addColorStop(1, "rgba(43,84,40,0)");
  c.fillStyle = grad; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore();
  /* 平移使足迹中心与地基中心重合（不是图心、不是图底边） */
  const offX = (g.fcx - .5) * width, offY = (g.fcy - 1) * g.h;
  const anchorX = ctr.x - (g.m[0] * offX + g.m[2] * offY);  // 镜像时 fcx 已取镜像值，公式不变
  const anchorY = ctr.y - (g.m[1] * offX + g.m[3] * offY);
  c.save(); c.translate(anchorX, anchorY);
  if (opts.flip) c.scale(-1, 1);              // 院门在东侧时镜像，门朝东南立面
  c.transform(g.m[0], g.m[1], g.m[2], g.m[3], 0, 0);  // 立面底边校正到 26.565° 网格轴
  c.filter = spriteFilter(name);
  c.drawImage(img, -width / 2, -g.h, width, g.h);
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
function drawGround(c, zone, time) {
  const tileAt = (x, y) => (x >= 0 && y >= 0 && x < GRID && y < GRID) ? zone.tiles[y][x] : null;
  const M = 2.1;                                   // 岛屿外扩（主题 rim）
  /* ---- 黏土微缩底座收边：圆角轮廓 + 主题 rim + 草坡唇边/绿篱点缀 +
         带波浪地层的岛身侧面，不再是生硬切边的平面图 ---- */
  const rimTheme = {
    center: { rim: "#a9d96e", tex: "tex-grass", alpha: .3,  face: ["#c69a68", "#ac7f52", "#8c6640"],
              bumps: ["#6db344", "#79c24f", "#ffb7d5"] },
    bay:    { rim: "#cfe39a", tex: "tex-grass", alpha: .3,  face: ["#cfa06e", "#b98a58", "#9a7148"],
              bumps: ["#5da33e", "#6db344", "#79c24f"] },
    market: { rim: "#e8d5ac", tex: "tex-plaza", alpha: .34, face: ["#c2b096", "#ab9878", "#8f7c5e"],
              bumps: ["#4e9e52", "#57ab5e", "#4e9e52"] },
    forest: { rim: "#8fae57", tex: "tex-grass", alpha: .3,  face: ["#a87f52", "#8f6a42", "#745334"],
              bumps: ["#3f7d44", "#478f4b", "#356b3a"] },
    hill:   { rim: "#a9d96e", tex: "tex-grass", alpha: .3,  face: ["#c69a68", "#ac7f52", "#8c6640"],
              bumps: ["#6db344", "#79c24f", "#5da33e"] }
  }[zone.id];
  /* 圆角矩形轮廓（网格坐标，顺时针）；faceStart/faceEnd 为南向侧面范围 */
  const islandPts = (m, r) => {
    const pts = [], lo = -m, hi = GRID + m;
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
  const outline = islandPts(M, 3.4);
  const grassOutline = islandPts(.9, 2.6);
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
    const se = P(GRID, GRID);
    const shadeG = c.createLinearGradient(0, se.y - 160, 0, se.y + THICK);
    shadeG.addColorStop(0, "rgba(255,242,214,.16)");
    shadeG.addColorStop(1, "rgba(62,42,22,.24)");
    const facePoly = facePts.concat(facePts.map((q, i) =>
      ({ x: q.x, y: q.y + THICK * taper(i) })).reverse());
    c.fillStyle = shadeG; c.fill(ptsPath(facePoly));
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
  fillPatternPath(c, islandPath, rimTheme.tex, 4.2, rimTheme.alpha, [-M, -M, GRID + M * 2, GRID + M * 2]);
  /* 草地顶面（内缩一圈，露出 rim） */
  const grassPath = pathOf(grassOutline);
  c.fillStyle = "#79c24f"; c.fill(grassPath);
  fillPatternPath(c, grassPath, "tex-grass", 3.6, .26, [-.9, -.9, GRID + 1.8, GRID + 1.8]);
  /* 边缘收口（地面画完后调用）：草坡唇边 + 绿篱/花丛点缀 + 轮廓描边，
     道路/水面出口处自动留口，不压院门与传送门 */
  const drawIslandTrim = () => {
    const opening = (gx, gy) => {
      const t = tileAt(clamp(Math.floor(gx), 0, GRID - 1), clamp(Math.floor(gy), 0, GRID - 1));
      return PATH_TILES.has(t) || ["water", "stream", "seawall", "bridge"].includes(t);
    };
    const gPts = grassOutline.pts;
    c.lineCap = "round";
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
    if (zone.id === "forest") {                         // 溪流南出口小瀑布
      for (let gx = 18.45; gx <= 20.6; gx += .54) {
        const q = P(gx, GRID + M - .06);
        const sway = REDUCED ? 0 : Math.sin(time * 3 + gx * 2.4) * 1.8;
        line(c, { x: q.x, y: q.y + 2 }, { x: q.x + sway, y: q.y + THICK - 4 },
             "rgba(196,242,236,.78)", 5);
      }
      const base = P(19.5, GRID + M);
      ellipse(c, base.x, base.y + THICK - 2, 48, 12, "rgba(255,255,255,.75)");
      ellipse(c, base.x - 22, base.y + THICK - 8, 17, 7, "rgba(255,255,255,.55)");
      ellipse(c, base.x + 24, base.y + THICK - 9, 15, 6.5, "rgba(255,255,255,.5)");
    }
    if (zone.id === "bay") {                            // 海水贴岛身的泡沫边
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
    ext.push([31, -2.1, 2, GRID + 4.2, "#c08d58", "tex-wood", 1.8, .42]);    // 木栈道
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
    const t = zone.tiles[y][x], cols = TILE_COLORS[t] || TILE_COLORS.grass;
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
  overlayTiles(["grass","lawn","petgrass","flowerbed","parkgrass"], "tex-grass", 3.6, .24);
  overlayTiles(["road","plaza","apron","sidewalk","steps","terrace","driveway","seawall"], "tex-plaza", 2.2, .34);
  overlayTiles(["path"], "tex-stepping", 1.6, .45);
  overlayTiles(["boardwalk","bridge"], "tex-wood", 1.8, .42);
  overlayTiles(["water","stream"], "tex-sea", 3.2, .3);
  overlayTiles(["sand","bank","reserved","track"], "tex-sand", 3, .35);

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
  zone.plots.filter(p => p.vip).forEach(p => {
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
    /* 轨道：枕木 + 双钢轨（平交道口处断开，木板铺面在上） */
    for (let gx = 5.3; gx < 17; gx += .55) {
      if ((gx > 4.9 && gx < 7.1) || (gx > 14.9 && gx < 17.1)) continue;
      line(c, P(gx, 13.18), P(gx, 14.82), "rgba(122,82,48,.75)", 5);
    }
    [13.45, 14.55].forEach(gy => {
      line(c, P(5, gy), P(17, gy), "#8f9aa0", 3.4);
      line(c, P(5, gy - .07), P(17, gy - .07), "rgba(255,255,255,.65)", 1.4);
    });
    [5, 15].forEach(cx2 => {                             // 平交道口木板
      for (let gy = 13.1; gy < 15; gy += .38)
        line(c, P(cx2 + .06, gy), P(cx2 + 1.94, gy), "rgba(110,70,35,.45)", 2.4);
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

  /* 海景湾：木栈道木板缝 + 海侧栏杆柱绳 + 护堤石缝 + 海浪泡沫 */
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
  const p = P(gx, gy), w = 6;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(p.x - w / 2, p.y); c.lineTo(p.x - w / 2, p.y - hgt + w / 2);
  c.quadraticCurveTo(p.x - w / 2, p.y - hgt, p.x, p.y - hgt);
  c.quadraticCurveTo(p.x + w / 2, p.y - hgt, p.x + w / 2, p.y - hgt + w / 2);
  c.lineTo(p.x + w / 2, p.y); c.closePath(); c.fill();
  c.fillStyle = "rgba(160,120,70,.2)"; c.fillRect(p.x + w * .16, p.y - hgt + 3, w * .34, hgt - 3);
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
      if (prev && !inGate(t) && !inGate(prev.t))
        line(c, prev, cur, vip ? "#478f4b" : "#f3e2c2", vip ? 8 : 4.6);
      prev = Object.assign(cur, { t });
    });
  });
  pts.forEach(([gx, gy, t], i) => {
    if (inGate(t)) return;
    if (vip) {                                          // 绿篱团（大小交错，不像一串珠子）
      const p = P(gx, gy), rr = (i % 2 ? 13.5 : 15) * (lowHedge ? .52 : 1);
      c.fillStyle = i % 2 ? "#57ab5e" : "#4e9e52";
      c.beginPath(); c.arc(p.x, p.y - rr - 1, rr, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.24)";
      c.beginPath(); c.arc(p.x - 5, p.y - rr - 8, 5.4, 0, 7); c.fill();
      if (hash(gx * 3, gy, 95) > .62) { c.fillStyle = "#ffb7d5";
        c.beginPath(); c.arc(p.x + 6, p.y - 21, 2.8, 0, 7); c.fill(); }
    } else picket(c, gx, gy, 36, "#fff8ea");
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
        c.fillStyle = "#efe4cb"; c.strokeStyle = "rgba(170,145,100,.65)"; c.lineWidth = 1.8;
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
        c.fillStyle = "#4e9e52"; c.beginPath(); c.arc(q.x, q.y - 15, 15, 0, 7); c.fill();
        c.fillStyle = "rgba(255,255,255,.24)";
        c.beginPath(); c.arc(q.x - 5, q.y - 22, 5.6, 0, 7); c.fill();
      });
      const a = { x: posts[0].p.x, y: posts[0].p.y - 74 };
      const b = { x: posts[1].p.x, y: posts[1].p.y - 74 };
      line(c, a, b, "rgba(170,145,100,.85)", 15);
      line(c, a, b, "#f4ecd9", 10);
      line(c, { x: a.x, y: a.y - 5.5 }, { x: b.x, y: b.y - 5.5 }, "#e8b13c", 2.6);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      drawSiteBadge(c, mx, my, "m", 20);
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
        draw: c => fenceRun(c, sx0, sy0, sx1, sy1, gateT, p.vip, lowHedge)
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
    ellipse(c, p.x, p.y + 1.5 * sz, 11 * sz, 5.6 * sz, "rgba(120,95,60,.22)");
    ellipse(c, p.x, p.y, 10.5 * sz, 5.4 * sz, "#e9d9b4", "rgba(180,150,105,.5)", 1.5);
    ellipse(c, p.x - 2.5 * sz, p.y - 1.6 * sz, 5 * sz, 2.4 * sz, "rgba(255,255,255,.45)");
  }
}
/* 门前石板步道带：院门到房门的连续铺装（与基座露台同石材），
   房子/围栏/步道/地块连成一个整体，不再是汀步浮在草地上 */
function walkStrip(c, x0, y0, x1, y1, widthPx) {
  const a = P(x0, y0), b = P(x1, y1), w = widthPx || 27;
  c.lineCap = "round";
  line(c, a, b, "rgba(190,160,105,.55)", w + 5);
  line(c, a, b, "#e7d8b4", w);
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
  c.fillStyle = board || "#c98d54"; c.strokeStyle = "#8a5a3b"; c.lineWidth = 2;
  c.save(); c.shadowColor = "rgba(90,60,30,.3)"; c.shadowBlur = 5; c.shadowOffsetY = 3;
  c.beginPath(); c.roundRect(p.x - 28, p.y - 53, 56, 28, 9); c.fill(); c.stroke(); c.restore();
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
  const s = east ? -1 : 1;
  /* 房子尺寸与地块协调：足迹约 5.7 格见方（校正后菱形宽约 362px），
     四周留边距，不再挤压木栈道/绿篱；#1 灯塔屋精灵足迹窄，宽度放大补齐 */
  const width = p.id === 1 ? 380 : bay ? 340 : 350;
  const half = p.id === 1 ? 2.76 : bay ? 2.83 : 2.87;   // 足迹半边（格）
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
function drawHouse(c, p, time) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (!p.occupied) {                                   // 待入住花园空地（温馨草坪+长椅+花丛+可安家木牌）
    groundPatch(c, cx - 2.6, cy - 1.7, 5.2, 3.4, .3,
                "rgba(154,214,104,.38)", "rgba(182,155,104,.55)", 2);
    groundPatch(c, cx - 1.5, cy - 1.05, 3.0, 2.1, .26,
                "rgba(248,236,204,.62)", "rgba(210,180,128,.55)", 1.6);
    drawTree(c, { x: p.x + 1.25, y: p.y + 1.15, type: p.id % 2 ? "cherry" : "round", s: .72 }, time);
    drawTree(c, { x: p.x + p.w - 1.35, y: p.y + 1.1, type: "round", s: .54 }, time);
    walkStrip(c, p.gate.gx - p.gate.dx * .15, p.gate.gy - p.gate.dy * .15, cx, cy + .25, 25);
    steppingStones(c, p.gate.gx - p.gate.dx * .6, p.gate.gy - p.gate.dy * .6, cx, cy + .25, 3);
    drawBench(c, cx - .15, cy - .35);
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
  groundPatch(c, x, y, w, h, .22, "#e7d8b4", "rgba(190,160,105,.55)", 2.2);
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
  else if (d.kind === "bench") drawBench(c, d.x, d.y);
  else if (d.kind === "planter") drawPlanter(c, d.x, d.y);
  else if (d.kind === "picnic") {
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
  c.save(); c.shadowColor = "rgba(90,55,25,.35)"; c.shadowBlur = 6; c.shadowOffsetY = 3;
  c.fillStyle = "#b97f4a"; c.strokeStyle = "#8a5a3b"; c.lineWidth = 2.4;
  c.beginPath(); c.roundRect(mid.x - 62, signY - 18, 124, 36, 12); c.fill(); c.stroke();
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
  isoCrate(c, 7.7, 12.55, .42, "#e2725b");
  isoCrate(c, 8.35, 12.7, .34, "#5b8dd9");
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
  ellipse(c, p.x, p.y, 60, 23, "#e7d8b4", "rgba(190,160,105,.55)", 2.2);
  ellipse(c, p.x, p.y, 50, 18, null, "rgba(190,160,105,.4)", 1.6);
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
  shadow(c, gx, gy + .25, 30, 13, .24);
  ellipse(c, p.x, p.y + 3, 20, 9, "#e9dcbc", "rgba(180,150,105,.55)", 1.8);
  line(c, p, { x: p.x, y: p.y - 124 }, "#8a5a3b", 8);
  c.fillStyle = "#ffd76a"; c.beginPath(); c.arc(p.x, p.y - 130, 8, 0, 7); c.fill();
  const boards = [["海景湾", 1, "#2f9be8"], ["中心商业街", -1, "#e2725b"],
                  ["森林溪谷", 1, "#3d8a4c"], ["山顶花园", -1, "#e05a8a"]];
  boards.forEach(([text, sgn, col], i) => {
    const by = p.y - 112 + i * 27, bw = text.length > 4 ? 118 : 92;
    const x0 = sgn > 0 ? p.x - 6 : p.x + 6 - bw;
    c.save(); c.shadowColor = "rgba(90,60,30,.3)"; c.shadowBlur = 5; c.shadowOffsetY = 2.5;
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
  const k = { x: P(33.2, 22.8).x + sway, y: P(33.2, 22.8).y - 205 + Math.cos(time * 1.2) * 8 };
  c.strokeStyle = "rgba(90,90,90,.55)"; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(anchor.x, anchor.y - 8);
  c.quadraticCurveTo((anchor.x + k.x) / 2 + 26, (anchor.y + k.y) / 2, k.x, k.y + 16); c.stroke();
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
  isoCrate(c, 12.9, 30.55, .36, "#5b8dd9");            // 水桶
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

/* ---------------- 人物（聊天室形象 + 跟随宠物） ---------------- */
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
  return urls;
}
function drawTrailingPet(c, pl, a, time) {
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

  const chatUrls = pl.chatOutfit ? chatLayerUrls(pl.chatOutfit) : null;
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

  const byOutfit = { "#2f9be8": "char-blue", "#ff7eb0": "char-pink", "#9b6dd6": "char-purple",
    "#58b368": "char-green", "#3fc1c9": "char-blue", "#ffb03a": "char-green", "#e85d4a": "char-pink" };
  const charSprite = pl.id === "me"
    ? (byOutfit[pl.outfit] || ["char-blue", "char-pink", "char-purple"][pl.hairStyle] || "char-blue")
    : (byOutfit[pl.outfit] || "char-green");
  if (clayReady(charSprite)) {
    const bob = a.moving ? Math.abs(Math.sin(a.phase)) * 6.5
      : (REDUCED ? 0 : Math.sin(time * 2.2 + pl.x * 2) * 1.5);
    drawSprite(c, charSprite, pl.x, pl.y, 0, { h: 82, dy: -bob,
      rot: a.moving ? Math.sin(a.phase) * .04 : 0, flip: a.dir < 0, shadowAlpha: .3,
      squash: a.moving ? 1 + Math.sin(a.phase * 2) * .022 : 1 });
    return;
  }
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
    c.save();
    c.shadowColor = "rgba(20,50,66,.28)"; c.shadowBlur = 7; c.shadowOffsetY = 2.5;
    c.fillStyle = opts.bg || "rgba(255,255,255,.92)";
    c.strokeStyle = opts.border || "rgba(255,255,255,.95)"; c.lineWidth = 1.4;
    c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
    c.restore();
  }
  c.textAlign = "left"; c.textBaseline = "middle";
  let cx = x - w / 2 + padX;
  segments.forEach((s, i) => {
    if (s.badgeTier) {
      drawSiteBadge(c, cx + widths[i] / 2, y, s.badgeTier, size + 4);
      c.font = (opts.weight || 700) + " " + size + "px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.textAlign = "left"; c.textBaseline = "middle";
    } else if (opts.noBg) {
      c.save();
      c.lineJoin = "round";
      c.lineWidth = 3.8;
      c.strokeStyle = "rgba(255,255,255,.95)";
      c.strokeText(s.text, cx, y + .5);
      c.shadowColor = "rgba(15,35,48,.28)"; c.shadowBlur = 3; c.shadowOffsetY = 1;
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
  c.font = (weight || 700) + " " + size + "px 'PingFang SC','Microsoft YaHei',sans-serif";
  return segments.reduce((a, seg) => a + segWidth(c, seg, size), 0) + 18;
}
function drawBubble(c, x, y, text) {
  const size = 13, maxChars = 15, lines = [];
  for (let i = 0; i < text.length && lines.length < 3; i += maxChars)
    lines.push(text.slice(i, i + maxChars));
  c.font = "700 " + size + "px 'PingFang SC','Microsoft YaHei',sans-serif";
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 22;
  const h = lines.length * 19 + 13;
  const bx = clamp(x, w / 2 + 6, view.w - w / 2 - 6), by = y - h / 2;
  c.save();
  c.shadowColor = "rgba(20,50,66,.26)"; c.shadowBlur = 8; c.shadowOffsetY = 3;
  c.fillStyle = "rgba(255,255,255,.98)"; c.strokeStyle = "rgba(220,190,145,.9)"; c.lineWidth = 1.4;
  c.beginPath(); c.roundRect(bx - w / 2, by - h / 2, w, h, 14); c.fill(); c.stroke();
  c.restore();
  c.fillStyle = "rgba(255,255,255,.98)"; c.beginPath();
  c.moveTo(x - 6, by + h / 2 - 2); c.lineTo(x + 6, by + h / 2 - 2); c.lineTo(x, by + h / 2 + 8);
  c.closePath(); c.fill();
  c.fillStyle = "#17323e"; c.textAlign = "center"; c.textBaseline = "middle";
  lines.forEach((l, i) => c.fillText(l, bx, by - (lines.length - 1) * 9.5 + i * 19 + .5));
}
function render(time) {
  const zone = ZONES[state.zone];
  /* 天空 + 阳光 + 云（屏幕空间，浮岛之后） */
  const sky = ctx.createLinearGradient(0, 0, 0, view.h);
  if (state.zone === "hill") { sky.addColorStop(0, "#a8dcf2"); sky.addColorStop(.55, "#e2f2f7"); sky.addColorStop(1, "#ffeef2"); }
  else if (state.zone === "forest") { sky.addColorStop(0, "#9fdcf0"); sky.addColorStop(.6, "#dcf2e4"); sky.addColorStop(1, "#fdf3da"); }
  else { sky.addColorStop(0, "#8fd8f2"); sky.addColorStop(.55, "#cdeef8"); sky.addColorStop(1, "#fff3da"); }
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, view.w, view.h);
  const sun = ctx.createRadialGradient(view.w * .85, view.h * .05, 8, view.w * .85, view.h * .05, view.w * .6);
  sun.addColorStop(0, "rgba(255,244,190,.9)"); sun.addColorStop(.25, "rgba(255,240,190,.35)");
  sun.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = sun; ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = "#fff6c9"; ctx.beginPath(); ctx.arc(view.w * .85, view.h * .07, 30, 0, 7); ctx.fill();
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
  /* 浮岛在云海上的柔和投影 */
  ctx.save(); ctx.translate(view.w / 2, view.h * .66); ctx.scale(1, .34);
  const isl = ctx.createRadialGradient(0, 0, 40, 0, 0, Math.min(view.w * .72, 620));
  isl.addColorStop(0, "rgba(31,90,120,.20)"); isl.addColorStop(1, "rgba(31,90,120,0)");
  ctx.fillStyle = isl; ctx.beginPath(); ctx.arc(0, 0, Math.min(view.w * .72, 620), 0, 7); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(view.w / 2, view.h * .5); ctx.scale(view.zoom, view.zoom);
  drawGround(ctx, zone, time);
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
  const onScreen = (gx, gy, m) => {
    const q = project(gx, gy);
    return q.x > -(m || 340) && q.x < view.w + (m || 340) && q.y > -(m || 340) && q.y < view.h + (m || 340);
  };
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
  zone.trees.forEach(t => { if (onScreen(t.x, t.y, 220)) ents.push({ d: t.x + t.y, draw: c => drawTree(c, t, time) }); });
  zone.lamps.forEach(l => { if (onScreen(l.x, l.y, 180)) ents.push({ d: l.x + l.y, draw: c => drawLamp(c, l) }); });
  zone.decor.forEach(d => { if (onScreen(d.x, d.y, 220)) ents.push({ d: d.x + d.y, draw: c => drawDecor(c, d) }); });
  zone.portals.forEach(po => portalEntities(po).forEach(e => ents.push(e)));
  if (state.zone === "center") {
    ents.push({ d: 11 + 11, draw: c => drawStation(c, time) });
    ents.push({ d: 29 + 11, draw: c => drawStage(c, time) });
    ents.push({ d: 28.5 + 26.5, draw: c => drawWishingTree(c, time) });
    ents.push({ d: 24.5 + 31.5 + .6, draw: c => drawFountain(c, time, 24.5, 31.5, 152) });
    ents.push({ d: 16.8 + 16.4, draw: c => drawNoticeBoard(c, 16.8, 16.4) });
    ents.push({ d: 22.6 + 16.6, draw: c => drawSignpost(c, 22.6, 16.6) });
    ents.push({ d: 32.3 + 31.9, draw: c => drawPhotoArch(c, 32.3, 31.9) });
    ents.push({ d: 9.3 + 31.6, draw: c => drawBoat(c, time) });
    ents.push({ d: 10 + 30, draw: c => drawDucks(c, time) });
    ents.push({ d: 12 + 30.2, draw: c => drawFishingSpot(c, time) });
    ents.push({ d: 999, draw: c => drawKite(c, time) });
  }
  if (state.zone === "market") {
    ents.push({ d: 40.6, draw: c => drawFountain(c, time) });
    [[16.6, 20.2], [23.4, 20.2]].forEach(([bx, by]) => {
      ents.push({ d: bx + by, draw: c => drawBench(c, bx, by) });
    });
  }
  if (state.zone === "forest") {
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
  if (state.zone === "bay") {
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
  state.players.filter(pl => pl.zone === state.zone)
    .forEach(pl => ents.push({ d: pl.x + pl.y, draw: c => drawCharacter(c, pl, time) }));
  const me = state.myPlayer;
  ents.push({ d: me.x + me.y + .01, draw: c => drawCharacter(c, me, time) });
  ents.sort((a, b) => a.d - b.d).forEach(e => e.draw(ctx));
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
    labelJobs.push({ x, y, segments, opts, prio, tagId: tagId || null,
      w: pillWidth(ctx, segments, opts.size || 12, opts.weight) - (opts.noBg ? 10 : 0),
      h: (opts.size || 12) + (opts.noBg ? 6 : 11) });
  };
  zone.plots.forEach(p => {
    const q = project(p.gate.gx + p.gate.dx * .62, p.gate.gy + p.gate.dy * .62, 0);
    const code = plotCode(p);
    if (p.vip) addLabel(q.x, q.y + 15, [
      { badgeTier: (p.occupied && p.ownerTier) ? p.ownerTier : "m" },
      { text: " " + code + " ", color: "#8a5a00" },
      { text: p.occupied ? p.owner : "待入住", color: "#6d4500" }],
      { bg: "#fff4d2", border: "#e79b00", size: 11.5 }, 1);
    else if (p.occupied) addLabel(q.x, q.y + 15, [
      { text: code + " · ", color: "#9a7a55" }, { text: p.owner, color: "#17323e" }]
      .concat(p.ownerTier ? [{ text: " ", color: "#17323e" }, { badgeTier: p.ownerTier }] : []),
      { bg: "rgba(255,248,234,.94)", border: "rgba(220,190,145,.8)", size: 11 }, 1);
    else if (pickMode && !state.myPlotId) addLabel(q.x, q.y + 15, [
      { text: code + " · 可安家", color: "#0f6b3a" }],
      { bg: "#e3fbe9", border: "#22b35e", size: 12, weight: 800 }, 3);
    else addLabel(q.x, q.y + 15, [
      { text: code + " · 可安家", color: "#5f7d6e" }],
      { bg: "rgba(255,255,255,.82)", size: 11 }, 1);
  });
  zone.venues.forEach(v => {
    if (v.reserved) return;                    // 院内已有「敬请期待」木牌，不再叠标签
    const labelZ = v.key === "petpark" ? 5.0
      : ({ cafe: 7.5, shop: 7.2, learn: 9.0, arena: 6.4 }[v.key] || 7.2);
    const q = project(v.x + v.w / 2, v.y + v.h / 2, labelZ);
    addLabel(q.x, q.y, [{ text: "● ", color: v.color }, { text: v.name, color: "#17323e" }],
      { bg: "rgba(255,248,234,.95)", border: "rgba(220,190,145,.85)", size: 12 }, 2);
  });
  zone.features.forEach(f => {
    if (!f.label) return;
    const q = project(f.labelAt[0], f.labelAt[1], f.labelZ || 4);
    addLabel(q.x, q.y, [{ text: "● ", color: f.key === "station" ? "#2f9aa0" : "#e2725b" },
                        { text: f.label, color: "#17323e" }],
      { bg: "rgba(255,248,234,.95)", border: "rgba(220,190,145,.85)", size: 12 }, 2);
  });
  const nameJobs = [];
  const addName = pl => {
    const q = project(pl.x, pl.y, 3.05);
    if (!inView(q)) return;
    const segs = [{ text: pl.name, color: pl.id === "me" ? "#0b5b7a" : "#17323e" }];
    const bTier = normTier(pl.tier || pl.badge);
    if (bTier) { segs.push({ text: " ", color: "#17323e" }); segs.push({ badgeTier: bTier }); }
    addLabel(q.x, q.y, segs, { size: 12.5, weight: 800, noBg: true }, pl.id === "me" ? 4 : 3, "pl:" + pl.id);
    nameJobs.push({ pl, x: q.x, y: q.y });
  };
  state.players.filter(pl => pl.zone === state.zone).forEach(addName);
  addName(me);
  labelJobs.sort((a, b) => b.prio - a.prio);
  const placed = [];
  const placedByTag = new Map();
  const CANDS = [[0, 0], [0, -22], [0, 22], [-44, -14], [44, -14], [-44, 14], [44, 14],
                 [0, -44], [0, 44], [-72, 0], [72, 0], [0, -66], [0, 66]];
  const overlapArea = (a, b) => {
    const ox = Math.max(0, Math.min(a.x + a.w + 4, b.x + b.w + 4) - Math.max(a.x, b.x));
    const oy = Math.max(0, Math.min(a.y + a.h + 4, b.y + b.h + 4) - Math.max(a.y, b.y));
    return ox * oy;
  };
  labelJobs.forEach(job => {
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
  const vg = ctx.createRadialGradient(view.w / 2, view.h * .42, Math.min(view.w, view.h) * .45,
    view.w / 2, view.h / 2, Math.max(view.w, view.h) * .82);
  vg.addColorStop(0, "rgba(255,214,140,0)"); vg.addColorStop(1, "rgba(255,170,90,.16)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, view.w, view.h);
  const haze = ctx.createLinearGradient(0, 0, 0, view.h * .34);
  haze.addColorStop(0, "rgba(220,242,248,.34)"); haze.addColorStop(1, "rgba(220,242,248,0)");
  ctx.fillStyle = haze; ctx.fillRect(0, 0, view.w, view.h * .34);
  const fore = ctx.createLinearGradient(0, view.h * .8, 0, view.h);
  fore.addColorStop(0, "rgba(90,140,60,0)"); fore.addColorStop(1, "rgba(90,140,60,.14)");
  ctx.fillStyle = fore; ctx.fillRect(0, view.h * .8, view.w, view.h * .2);
}

/* ---------------- 移动与镜头跟随 ---------------- */
function animOf(pl) {
  if (!actorAnim.has(pl.id)) actorAnim.set(pl.id, { moving: false, dir: 1, phase: 0, path: [], thinkAt: 0 });
  return actorAnim.get(pl.id);
}
function stepActor(pl, dt, speed, time) {
  const a = animOf(pl);
  if (!a.path.length) { a.moving = false; return; }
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
  const zone = ZONES[state.zone], me = state.myPlayer;
  const path = findPath(zone, me.x, me.y, gx, gy);
  if (!path) { if (!quiet) toast("这条路走不通，换个小路的位置试试"); return false; }
  animOf(me).path = path;
  destMarker = path.length ? Object.assign({ t0: performance.now() / 1000 }, path[path.length - 1]) : null;
  view.panVX = view.panVY = 0; view.following = true;
  hideHint();
  return true;
}
function walkNear(gx, gy) {
  const n = nearestWalkable(ZONES[state.zone], gx, gy, 5);
  return n ? walkTo(n.x, n.y, true) : false;
}
let lastT = performance.now(), activeLoop = false, rafId = 0;
let loopGen = 0;
function loop(gen) {
  if (gen == null) gen = loopGen;
  if (!activeLoop || gen !== loopGen) return;
  const now = performance.now();              // 与 sayBubble/标记的 performance.now() 同一时钟
  const dt = Math.min((now - lastT) / 1000, .05); lastT = now;
  const time = now / 1000, me = state.myPlayer, zone = ZONES[state.zone];
  stepActor(me, dt, 3.4, time);
  state.players.forEach(pl => {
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
  const k = 1 - Math.exp(-dt * 5.2);
  view.camGX = lerp(view.camGX, clamp(me.x, 0, GRID), k);
  view.camGY = lerp(view.camGY, clamp(me.y, 0, GRID), k);
  view.zoom = lerp(view.zoom, view.targetZoom, 1 - Math.exp(-dt * 9));
  if (view.following) {                                // 跟随时平滑回到构图偏移，不跳切
    const pk = 1 - Math.exp(-dt * 3.4);
    const [ptx, pty] = panTarget();
    view.panGX = lerp(view.panGX, ptx, pk);
    view.panGY = lerp(view.panGY, pty, pk);
  } else if (!pointers.size && (Math.abs(view.panVX) > .02 || Math.abs(view.panVY) > .02)) {
    view.panGX += view.panVX * dt;
    view.panGY += view.panVY * dt;
    clampPan();
    const decay = Math.exp(-dt * 4.2);
    view.panVX *= decay; view.panVY *= decay;
  }
  render(time);
  updateQuick();
  if (activeLoop && gen === loopGen) rafId = requestAnimationFrame(() => loop(gen));
}
/* ---------------- UI 基础 ---------------- */
const $ = id => rootEl.querySelector("#" + id);
let toastTimer = 0;
function toast(msg) {
  const el = $("toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  console.log("[TownApp]", msg);
}
let hintHidden = false;
function hideHint() { if (!hintHidden) { hintHidden = true; $("hint").style.opacity = "0"; } }
setTimeout(hideHint, 11000);
function sayBubble(id, text, secs) {
  bubbles.set(id, { text, until: performance.now() / 1000 + (secs || 5) });
}
function openOverlay(id) { $(id).classList.add("open"); }
function closeOverlay(id) { $(id).classList.remove("open"); }
rootEl.querySelectorAll("[data-close]").forEach(b =>
  b.addEventListener("click", () => closeOverlay(b.dataset.close)));
rootEl.querySelectorAll(".overlay").forEach(o =>
  o.addEventListener("pointerdown", e => { if (e.target === o) o.classList.remove("open"); }));
window.addEventListener("keydown", e => {
  if (e.key === "Escape") rootEl.querySelectorAll(".overlay.open").forEach(o => o.classList.remove("open"));
});

/* ---------------- 街区切换 ---------------- */
let switching = false;
function refreshZoneUI() {
  const meta = ZONE_META[state.zone];
  const tag = state.zone === "center" ? "" : ("第" + (state.districtNo || 1) + "区 · ");
  $("zoneName").innerHTML = (tag ? "<small>" + tag + "</small>" : "") + meta.name;
  $("coinNum").textContent = state.coins.toLocaleString("en-NZ");
  updateUnhomedBanner();
}
let unhomedDismissed = false;
function updateUnhomedBanner() {
  const b = $("unhomedBanner");
  if (!b) return;
  const shouldShow = !state.myPlotId && !unhomedDismissed && (state.showUnhomedPrompt !== false);
  b.hidden = !shouldShow;
}
let pickMode = false;
function pickFreePlot() {
  // T223: 不替用户挑地块，切到有空地的住宅街区并高亮空地，让用户自己点选
  const curPlots = (ZONES[state.zone] && ZONES[state.zone].plots) ? ZONES[state.zone].plots : [];
  const isFree = p => !p.occupied && (!p.vip || true);
  let zoneId = state.zone;
  if (!curPlots.some(isFree)) {
    zoneId = ["bay", "market", "forest", "hill"].find(z => ZONES[z].plots.some(isFree)) || "bay";
  }
  if (!ALL_PLOTS.some(isFree)) { toast("当前街区普通空地已满，可看看其他街区"); return; }
  pickMode = true;
  const msg = "点击任意发光的空地即可免费安家";
  if (state.zone !== zoneId) switchZone(zoneId, { spawn: ZONE_META[zoneId].arrival || ZONE_META[zoneId].spawn, then: () => toast(msg) });
  else toast(msg);
}
function pickFreePlot_unused() {
  const curPlots = (ZONES[state.zone] && ZONES[state.zone].plots) ? ZONES[state.zone].plots : [];
  let target = curPlots.find(p => !p.occupied && !p.vip);
  if (!target) target = ALL_PLOTS.find(p => !p.occupied && !p.vip);
  if (!target) { toast("当前街区普通空地已满，可看看其他街区"); return; }
  const openIt = () => openPlotInfo(target);
  if (state.zone !== target.zone) switchZone(target.zone, { spawn: ZONE_META[target.zone].arrival || ZONE_META[target.zone].spawn, then: openIt });
  else openIt();
}
const panTarget = () => state.zone === "center" ? [-.4, -2.4] : [-1.6, -1.6];
function snapCamera() {
  view.camGX = state.myPlayer.x; view.camGY = state.myPlayer.y;
  const [px, py] = panTarget();
  view.panGX = px; view.panGY = py;       // 人物略低于中心，多看北侧街区
}
function switchZone(zoneId, opts) {
  opts = opts || {};
  if (!ZONES[zoneId] || switching) return;
  if (zoneId === state.zone && !opts.force) { toast("已经在" + ZONE_META[zoneId].name + "啦"); return; }
  switching = true;
  const fade = $("fade"); fade.style.opacity = "1";
  setTimeout(() => {
    state.zone = zoneId;
    const me = state.myPlayer;
    me.zone = zoneId;
    const spawn = opts.spawn || ZONE_META[zoneId].spawn;
    me.x = spawn[0]; me.y = spawn[1];
    animOf(me).path = []; destMarker = null;
    snapCamera(); refreshZoneUI();
    fade.style.opacity = "0"; switching = false;
    window.TownApp.onSwitchZone(zoneId);
    if (opts.then) setTimeout(opts.then, 380);
  }, 340);
}

/* ---------------- 信息卡（地块 / 场所） ---------------- */
let infoActionFn = null;
function showInfo(title, sub, actionText, fn, opts) {
  if (opts && opts.titleHtml) $("infoTitle").innerHTML = opts.titleHtml;
  else $("infoTitle").textContent = title;
  $("infoSub").textContent = sub;
  $("infoAction").textContent = actionText; infoActionFn = fn;
  openOverlay("infoOverlay");
}
$("infoAction").addEventListener("click", () => {
  closeOverlay("infoOverlay");
  if (infoActionFn) infoActionFn();
});
function escHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}
function openPlotInfo(p) {
  walkNear(p.gate.gx + p.gate.dx * .5, p.gate.gy + p.gate.dy * .5);
  if (p.occupied && window.TownApp.onPlotProfile && window.TownApp.onPlotProfile(p.id)) return;
  const zoneName = ZONE_META[p.zone].name;
  const hasHome = !!state.myPlotId;
  if (p.vip) {
    const titleHtml = (siteBadgeHtml(p.occupied && p.ownerTier ? p.ownerTier : "m") || "VIP") + " #" + p.id + " · " + escHtml(p.occupied ? p.owner + " 的庄园" : "会员大庄园");
    showInfo("#" + p.id,
      zoneName + " · 会员专属庄园（仅限会员入住）" + (p.occupied ? "" : " · 待入住"),
      p.occupied ? "进院参观" : (hasHome ? "搬入会员庄园" : "申请入住庄园"),
      () => window.TownApp.onEnterPlot(p.id),
      { titleHtml });
  } else if (p.occupied) {
    showInfo("#" + p.id + " · " + p.owner + " 的小屋",
      zoneName + " · 已入住，敲敲门打个招呼吧", "进院看看",
      () => window.TownApp.onEnterPlot(p.id));
  } else {
    showInfo("#" + p.id + " · 待入住空地",
      zoneName + (hasHome ? " · 空置小院，可使用搬家券搬来这里" : " · 免费入住，零门槛选作你的小镇新家"),
      hasHome ? "搬家到这里" : "免费入住",
      () => window.TownApp.onEnterPlot(p.id));
  }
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
  const home = ALL_PLOTS.find(p => p.id === (state.myPlotId || state.myHome.plotId));
  const homeZone = home ? home.zone : (state.myHome.zoneId || "bay");
  body.appendChild(stationRow("home", home ? "回家" : "选个房子安家",
    home
      ? ("#" + home.id + " · " + ZONE_META[homeZone].name + (home.owner ? " · " + home.owner + " 的家" : ""))
      : "还没入住小镇 · 免费选一块空地安家",
    home ? "直达" : "去选地", () => { closeOverlay("stationOverlay"); if (home) goHome(); else pickFreePlot(); }, "home"));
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
  const me = state.myPlayer, zone = ZONES[state.zone];
  const walking = animOf(me).path.length > 0;
  let npc = null, nd = walking ? 3.5 : 4.6;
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
    $("qEnterText").textContent = plot ? "进院 " + plotCode(plot)
      : venue ? (venue.reserved ? "看看" : "进入")
      : feature ? (feature.key === "station" ? "去车站" : "看看") : "进院";
  } else if (!hintHidden) $("hint").style.opacity = "1";
}
const GREET_REPLIES = ["你好呀！今天小镇天气真好", "Hi! 一起去咖啡馆坐坐？", "你好！我刚练完今天的英语", "Hello! 这边风景超棒的"];
function findNearestNpc(maxDist) {
  const me = state.myPlayer;
  let best = null, bd = maxDist || 5.0;
  state.players.forEach(pl => {
    if (pl.zone !== state.zone) return;
    const d = Math.hypot(pl.x - me.x, pl.y - me.y);
    if (d < bd) { bd = d; best = pl; }
  });
  return best;
}
function doGreetNpc(npc) {
  if (!npc) return;
  sayBubble("me", "你好，" + npc.name + "！");
  window.TownApp.onGreet(npc.id);
  setTimeout(() => sayBubble(npc.id, GREET_REPLIES[Math.random() * GREET_REPLIES.length | 0], 7), 750);
}
$("qGreet").addEventListener("click", () => {
  const npc = quickCtx.npc || findNearestNpc(5.2);
  if (!npc) { toast("附近没有邻居，走近一点再打招呼吧"); return; }
  doGreetNpc(npc);
});
$("qSay").addEventListener("click", () => {
  $("sayBar").classList.add("show");
  setTimeout(() => $("sayInput").focus(), 60);
});
$("qEnter").addEventListener("click", () => {
  if (quickCtx.plot) window.TownApp.onEnterPlot(quickCtx.plot.id);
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
      c.fillStyle = "#5a3d14"; c.fillText(plotCode(p), lx, ly);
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
  if (window.TownApp.onOpenOutfit && window.TownApp.onOpenOutfit() === true) return;
  buildOutfit(); openOverlay("outfitOverlay");
});

/* ---------------- 底部栏 ---------------- */
function goHome() {
  const home = ALL_PLOTS.find(p => p.id === (state.myPlotId || state.myHome.plotId));
  if (!home) {
    if (window.TownApp.onNeedHome) { window.TownApp.onNeedHome(); return; }
    pickFreePlot();
    return;
  }
  const zoneId = home.zone;
  window.TownApp.onGoHome();
  const go = () => {
    walkNear(home.gate.gx + home.gate.dx * .8, home.gate.gy + home.gate.dy * .8);
    toast("到家啦，" + plotCode(home) + " · " + ZONE_META[home.zone].name);
  };
  if (state.zone !== zoneId) switchZone(zoneId, { spawn: ZONE_META[zoneId].arrival || ZONE_META[zoneId].spawn, then: go });
  else go();
}
const safeColor = v => /^#[0-9a-fA-F]{6}$/.test(v || "") ? v : "#58b368";
const safeBadge = v => normTier(v) ? (normTier(v) === "y" ? "SVIP" : normTier(v) === "q" ? "VIP+" : "VIP") : "";
function listRow(avatarText, avatarColor, title, badge, sub, btnText, onClick) {
  const row = document.createElement("button"); row.className = "listRow";
  const av = document.createElement("span"); av.className = "avatar";
  av.style.background = safeColor(avatarColor); av.textContent = avatarText;
  const grow = document.createElement("span"); grow.className = "grow";
  const b = document.createElement("b"); b.textContent = title;
  const bHtml = siteBadgeHtml(badge);
  if (bHtml) {
    b.insertAdjacentHTML("beforeend", bHtml);
  } else if (safeBadge(badge)) {
    const bd = document.createElement("span");
    bd.className = "badge " + safeBadge(badge).toLowerCase(); bd.textContent = safeBadge(badge);
    b.appendChild(bd);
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
      }));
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
    }));
  });
  openOverlay("listOverlay");
}
rootEl.querySelectorAll("#bottomNav button").forEach(btn => {
  btn.addEventListener("click", () => {
    rootEl.querySelectorAll("#bottomNav button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.dataset.tab;
    window.TownApp.onNavTab(tab);
    if (tab === "zone") { buildMinimap(); openOverlay("mapOverlay"); }
    else if (tab === "home") goHome();
    else if (tab === "friends") { if (window.TownApp.onOpenFriends) window.TownApp.onOpenFriends(); else openFriends(); }
    else if (tab === "study") openStudy();
  });
});
$("zoomIn").addEventListener("click", () => view.targetZoom = clamp(view.targetZoom * 1.2, .38, 1.6));
$("zoomOut").addEventListener("click", () => view.targetZoom = clamp(view.targetZoom / 1.2, .38, 1.6));
$("recenter").addEventListener("click", () => { view.panVX = view.panVY = 0; view.following = true; });

/* ---------------- 画布点击 / 拖动 / 缩放 ---------------- */
const pointers = new Map();
let dragStart = null, pinchDist = 0, moved = false;
canvas.addEventListener("pointerdown", e => {
  view.panVX = view.panVY = 0;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) { dragStart = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = false; }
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
    if (pinchDist > 0) view.targetZoom = clamp(view.targetZoom * d / pinchDist, .38, 1.6);
    pinchDist = d; return;
  }
  if (dragStart && Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 7) moved = true;
  if (moved) {
    const ddx = (e.clientX - prev.x) / (TW / 2 * view.zoom);
    const ddy = (e.clientY - prev.y) / (TH / 2 * view.zoom);
    const mx = -(ddx + ddy) / 2, my = -(ddy - ddx) / 2;
    view.panGX += mx;
    view.panGY += my;
    clampPan();
    view.panVX = mx * 14; view.panVY = my * 14;      // 松手惯性
    view.following = false;
  }
});
function endPointer(e) {
  const wasClick = pointers.size === 1 && dragStart && !moved &&
    performance.now() - dragStart.t < 600;
  pointers.delete(e.pointerId);
  if (pointers.size === 0) dragStart = null;
  if (wasClick) handleClick(e.clientX, e.clientY);
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", e => { pointers.delete(e.pointerId); dragStart = null; });
canvas.addEventListener("wheel", e => {
  e.preventDefault();
  view.targetZoom = clamp(view.targetZoom * (e.deltaY < 0 ? 1.1 : .91), .38, 1.6);
}, { passive: false });

function handleClick(sx, sy) {
  const zone = ZONES[state.zone];
  const w = screenToWorld(sx, sy);
  /* 人物（优先于建筑与车站命中） */
  for (const pl of state.players) {
    if (pl.zone !== state.zone) continue;
    const sBody = project(pl.x, pl.y, 1.3);
    const sHead = project(pl.x, pl.y, 2.3);
    if (Math.hypot(sBody.x - sx, sBody.y - sy) < 44 || Math.hypot(sHead.x - sx, sHead.y - sy) < 44) {
      const dist = Math.hypot(pl.x - state.myPlayer.x, pl.y - state.myPlayer.y);
      if (dist <= 5.0) {
        doGreetNpc(pl);
      } else {
        walkNear(pl.x, pl.y);
        toast(pl.name + (pl.badge ? " [" + pl.badge + "]" : "") + " · 走近了打个招呼吧");
      }
      return;
    }
  }
  /* 传送门 */
  for (const po of zone.portals) {
    const sign = project(po.x, po.y, 2.6);
    if (Math.hypot(po.x - w.gx, po.y - w.gy) < 1.9 ||
        Math.hypot(sign.x - sx, sign.y - sy) < 72 * view.zoom + 18) { switchZone(po.to); return; }
  }
  /* 小镇中心四区方向牌：纯装饰指示，点击不跳转、不弹面板、也不触发行走 */
  if (state.zone === "center") {
    const sp = project(22.6, 16.6);
    if (Math.abs(sx - sp.x) < 72 * view.zoom &&
        sy > sp.y - 145 * view.zoom && sy < sp.y + 16 * view.zoom) return;
  }
  /* 小镇中心：车站传送点（只有车站建筑）+ 装饰功能（靠南的优先，含建筑高度的屏幕命中） */
  const featureHits = [...zone.features].sort((a, b) => (b.y + b.h) - (a.y + a.h));
  for (const f of featureHits) {
    const ctr = project(f.x + f.w / 2, f.y + f.h / 2);
    const bw = (f.w + f.h) * 32 * view.zoom;
    const tall = f.key === "station" ? 210 : f.key === "stage" ? 190 :
                 f.key === "wishing-tree" ? 230 : 120;
    const inRect = w.gx >= f.x - .3 && w.gx < f.x + f.w + .3 &&
                   w.gy >= f.y - .3 && w.gy < f.y + f.h + .3;
    const inScreen = Math.abs(sx - ctr.x) < bw / 2 &&
                     sy > ctr.y - tall * view.zoom && sy < ctr.y + 26 * view.zoom;
    if (inRect || inScreen) {
      if (f.key === "station") { walkNear(f.walk[0], f.walk[1]); openStation(); }
      else openFeature(f);
      return;
    }
  }
  const tx = Math.floor(w.gx), ty = Math.floor(w.gy);
  const isRoad = walkableAt(zone, tx, ty);
  const hits = [...zone.venues.map(v => ({ v, d: v.x + v.y })),
                ...zone.plots.map(p => ({ p, d: p.x + p.y }))].sort((a, b) => b.d - a.d);

  if (isRoad) {
    /* 道路优先行走：仅当点中位于道路南侧（前景）建筑的高处屋顶时才打开建筑，避免站在门口点路误触房子 */
    for (const hit of hits) {
      const o = hit.v || hit.p;
      const oDepth = (o.x + o.w / 2) + (o.y + o.h / 2);
      if (oDepth <= (w.gx + w.gy) + 3.0) continue;
      const ctr = project(o.x + o.w / 2, o.y + o.h / 2);
      const bw = (hit.p && hit.p.vip ? 280 : hit.v ? 230 : 200) * view.zoom;
      const baseY = ctr.y + (bw / view.zoom / 4 - 14) * view.zoom;
      if (Math.abs(sx - ctr.x) < bw * .42 && sy > baseY - bw * 1.05 && sy < baseY - 22 * view.zoom) {
        if (hit.v) openVenueInfo(hit.v); else openPlotInfo(hit.p);
        return;
      }
    }
    walkTo(tx + .5, ty + .5);
    return;
  }

  /* 非道路区域：先判精准占地，再判屋顶投影 */
  for (const v of zone.venues) {
    if (w.gx >= v.x - .2 && w.gx < v.x + v.w + .2 && w.gy >= v.y - .2 && w.gy < v.y + v.h + .2) {
      openVenueInfo(v); return;
    }
  }
  for (const p of zone.plots) {
    if (w.gx >= p.x && w.gx < p.x + p.w && w.gy >= p.y && w.gy < p.y + p.h) {
      openPlotInfo(p); return;
    }
  }
  for (const hit of hits) {
    const o = hit.v || hit.p;
    const ctr = project(o.x + o.w / 2, o.y + o.h / 2);
    const bw = (hit.p && hit.p.vip ? 280 : hit.v ? 230 : 200) * view.zoom;
    const baseY = ctr.y + (bw / view.zoom / 4 - 14) * view.zoom;
    if (Math.abs(sx - ctr.x) < bw / 2 && sy > baseY - bw * 1.1 && sy < baseY + 6) {
      if (hit.v) openVenueInfo(hit.v); else openPlotInfo(hit.p);
      return;
    }
  }
  badMarker = { x: w.gx, y: w.gy, until: performance.now() / 1000 + 1.1 };
  const t = (tx >= 0 && ty >= 0 && tx < GRID && ty < GRID) ? zone.tiles[ty][tx] : "";
  toast(t === "water" || t === "stream" ? "水面不能走哦，沿着小路和木栈道逛吧" : "草地不能踩，点小路走过去吧");
}

/* =====================================================================
   对外接口 window.TownApp
   真实业务对接：直接覆盖 onXxx 回调即可（壳子内部已完成切区/行走/弹窗，
   回调在动作发生时被调用）；用 setState 注入真实地块与玩家数据。
   ===================================================================== */
window.TownApp = {
  version: "1.1.0",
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
  onOpenOutfit() { return false; },
  onPlotProfile: null,
  onExitTown() {},
  onNeedHome() {},
  onOutfitChange() {},
  onOpenFriends: null,
  onNavTab(tabKey) { console.log("[TownApp] onNavTab", tabKey); },
  onSay(text) { console.log("[TownApp] onSay", text); },
  onGreet(playerId) { console.log("[TownApp] onGreet", playerId); },
  /* 外部注入：plots = [{id, occupied, owner, variant}] 或 {id: {...}}；
     players = [{id,name,badge,zone,x,y,outfit,hair,hairStyle,skin}]；
     myPlayer = {name,badge,coins,outfit,hair,hairStyle,zone,x,y}；
     myHome = {zoneId, plotId}（决定车站「回家」目标，plotId 优先推导街区） */
  setState(data) {
    if (!data) return;
    if (data.plots) {
      const list = Array.isArray(data.plots) ? data.plots
        : Object.entries(data.plots).map(([id, v]) => Object.assign({ id: +id }, v));
      list.forEach(item => {
        const p = ALL_PLOTS.find(q => q.id === item.id);
        if (!p) return;
        if ("occupied" in item) p.occupied = !!item.occupied;
        if ("owner" in item) p.owner = item.owner ? String(item.owner).slice(0, 24) : null;
        if ("ownerTier" in item) p.ownerTier = normTier(item.ownerTier);
        if ("variant" in item) p.variant = [0, 1, 2].includes(item.variant) ? item.variant : p.variant;
        if (!p.occupied) { p.owner = null; p.ownerTier = ""; }
        else if (!p.owner) p.owner = "邻居";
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
      Object.assign(state.myPlayer, mp);
      state.myPlayer.x = Number.isFinite(+state.myPlayer.x)
        ? clamp(+state.myPlayer.x, 1, GRID - 1) : ZONE_META[state.zone].spawn[0];
      state.myPlayer.y = Number.isFinite(+state.myPlayer.y)
        ? clamp(+state.myPlayer.y, 1, GRID - 1) : ZONE_META[state.zone].spawn[1];
      if ([0, 1, 2].includes(mp.hairStyle)) state.myPlayer.hairStyle = mp.hairStyle;
      state.myPlayer.name = String(state.myPlayer.name || "WeiWei").slice(0, 24);
      if ("tier" in mp) state.myPlayer.tier = normTier(mp.tier);
      state.myPlayer.badge = safeBadge(mp.tier || state.myPlayer.badge);
      if ("chatOutfit" in mp) state.myPlayer.chatOutfit = mp.chatOutfit || null;
      if ("pet" in mp) state.myPlayer.pet = mp.pet || null;
      state.myPlayer.outfit = safeColor(state.myPlayer.outfit);
      state.myPlayer.hair = safeColor(state.myPlayer.hair);
      state.myPlayer.skin = safeColor(state.myPlayer.skin);
      if (mp.zone && ZONES[mp.zone] && mp.zone !== state.zone) {
        state.zone = mp.zone; animOf(state.myPlayer).path = []; snapCamera();
      }
    }
    if ("myPlotId" in data) {
      state.myPlotId = data.myPlotId ? +data.myPlotId : null;
      const pHome = state.myPlotId ? ALL_PLOTS.find(p => p.id === state.myPlotId) : null;
      state.myHome = pHome ? { zoneId: pHome.zone, plotId: pHome.id } : { zoneId: "bay", plotId: null };
    }
    if (data.myHome) {
      const mh = data.myHome;
      const plot = ALL_PLOTS.find(p => p.id === +mh.plotId);
      if (plot) { state.myHome = { zoneId: plot.zone, plotId: plot.id }; state.myPlotId = plot.id; }
      else if (mh.zoneId && ZONES[mh.zoneId] && mh.zoneId !== "center")
        state.myHome = { zoneId: mh.zoneId, plotId: null };
    }
    if ("showUnhomedPrompt" in data) state.showUnhomedPrompt = !!data.showUnhomedPrompt;
    if (data.districtNo && Number.isFinite(+data.districtNo)) state.districtNo = Math.max(1, +data.districtNo);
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
      zone: state.zone, coins: state.coins,
      districtNo: state.districtNo || 1,
      myPlotId: state.myPlotId || null,
      myHome: Object.assign({}, state.myHome),
      plots: ALL_PLOTS.map(p => ({ id: p.id, zone: p.zone, vip: p.vip, occupied: p.occupied, owner: p.owner, ownerTier: p.ownerTier || "" })),
      players: state.players.map(pl => Object.assign({}, pl)),
      myPlayer: Object.assign({}, state.myPlayer)
    };
  },
  switchZone, walkTo, walkNear, openStation, goHome, toast, sayBubble, pickFreePlot,
  openMinimap() { buildMinimap(); openOverlay("mapOverlay"); },
  openList(title, sub, rows) {
    $("listTitle").textContent = title;
    $("listSub").textContent = sub;
    const body = $("listBody"); body.innerHTML = "";
    (rows || []).forEach(r => {
      body.appendChild(listRow(r.avatarText || "?", r.avatarColor || "#58b368", r.title || "", r.badge || "", r.sub || "", r.btnText || "前往", () => {
        closeOverlay("listOverlay");
        if (r.onClick) r.onClick();
      }));
    });
    openOverlay("listOverlay");
  },
  closeOverlays() {
    ["mapOverlay", "stationOverlay", "outfitOverlay", "listOverlay", "infoOverlay"].forEach(closeOverlay);
  },
  resize() { resize(); },
  setActive(on) {
    if (on) {
      resize();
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
const backHomeBtn = $("backHomeBtn");
if (backHomeBtn) backHomeBtn.addEventListener("click", () => {
  if (window.TownApp && typeof window.TownApp.onExitTown === "function") window.TownApp.onExitTown();
});

/* ---------------- 素材预加载 ---------------- */
(function preload() {
  const imgs = Object.values(clayImg);
  let done = 0;
  const finish = () => { const el = $("loading"); if (el) el.classList.add("done"); };
  const tick = () => { if (++done >= imgs.length) finish(); };
  imgs.forEach(im => {
    if (im.complete) tick();
    else { im.addEventListener("load", tick); im.addEventListener("error", tick); }
  });
  setTimeout(finish, 3200);
})();

/* ---------------- 初始化（支持 ?zone=hill&x=20&y=20 预览定位） ---------------- */
(function init() {
  const q = new URLSearchParams(location.search);
  const z = q.get("zone");
  if (z && ZONES[z]) {
    state.zone = z; state.myPlayer.zone = z;
    const spawn = ZONE_META[z].spawn;
    state.myPlayer.x = parseFloat(q.get("x")) || spawn[0];
    state.myPlayer.y = parseFloat(q.get("y")) || spawn[1];
  }
  const zoomQ = parseFloat(q.get("zoom"));
  if (zoomQ) view.zoom = view.targetZoom = clamp(zoomQ, .38, 1.6);
  snapCamera(); refreshZoneUI(); buildMinimap(); buildOutfit();
  if (state.zone === "center") {                       // 进镇第一眼就有人打招呼
    sayBubble("hana", "Welcome to town", 9);
    sayBubble("emma", "草坪好舒服", 9);
    sayBubble("lucas", "舞台晚上有活动哦", 9);
  }
})();
    return window.TownApp;
  }

  window.TLMiaTown = { mount };
})();
