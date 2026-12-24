/* TeamLingua 45° isometric modular town engine.
 * Unified isoToScreen / screenToIso, painter depth (gx+gy), HiDPI canvas.
 * Ground uses seamless WebP patterns; buildings and props use anchored sprites.
 */
(function (global) {
  'use strict';

  var TILE_W = 56;
  var TILE_H = 28;
  var HW = TILE_W / 2;
  var HH = TILE_H / 2;
  var MAP_W = 26;
  var MAP_H = 26;
  var ASSET_BASE = 'town/assets/';

  var T = {
    GRASS: 0, ROAD: 1, CURB: 2, WATER: 3, BOARD: 4, PLAZA: 5,
    PATH: 6, BRIDGE: 7, TERRACE: 8, LOT: 9, SAND: 10, WALL: 11, DIRT: 12
  };

  var WALK = {};
  WALK[T.ROAD] = 1;
  WALK[T.PLAZA] = 1;
  WALK[T.BOARD] = 1;
  WALK[T.BRIDGE] = 1;
  WALK[T.PATH] = 1;
  WALK[T.CURB] = 1;

  function isoToScreen(gx, gy) {
    return { x: (gx - gy) * HW, y: (gx + gy) * HH };
  }
  function screenToIso(sx, sy) {
    var a = sx / HW;
    var b = sy / HH;
    return { gx: (a + b) / 2, gy: (b - a) / 2 };
  }

  function makeGrid(fill) {
    var g = new Array(MAP_H);
    for (var y = 0; y < MAP_H; y++) {
      g[y] = new Array(MAP_W);
      for (var x = 0; x < MAP_W; x++) g[y][x] = fill;
    }
    return g;
  }
  function inMap(gx, gy) {
    return gx >= 0 && gy >= 0 && gx < MAP_W && gy < MAP_H;
  }
  function fillRect(g, x0, y0, x1, y1, v) {
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (inMap(x, y)) g[y][x] = v;
  }
  function setT(g, x, y, v) { if (inMap(x, y)) g[y][x] = v; }

  function lot(plot, x0, y0, x1, y1, gateGx, gateGy, apGx, apGy, vip) {
    return {
      plot: plot, x0: x0, y0: y0, x1: x1, y1: y1,
      gx: (x0 + x1) / 2, gy: (y0 + y1) / 2,
      gateGx: gateGx, gateGy: gateGy,
      approachGx: apGx, approachGy: apGy,
      vip: !!vip
    };
  }

  function carveLot(tiles, L) {
    fillRect(tiles, L.x0, L.y0, L.x1, L.y1, T.LOT);
    setT(tiles, L.approachGx, L.approachGy, T.ROAD);
  }

  function buildBay() {
    var tiles = makeGrid(T.GRASS);
    fillRect(tiles, 0, 0, MAP_W - 1, 3, T.WATER);
    fillRect(tiles, 0, 4, MAP_W - 1, 4, T.BOARD);
    fillRect(tiles, 0, 5, MAP_W - 1, 5, T.SAND);
    fillRect(tiles, 11, 5, 14, 25, T.ROAD);
    fillRect(tiles, 10, 5, 10, 22, T.CURB);
    fillRect(tiles, 15, 5, 15, 22, T.CURB);
    fillRect(tiles, 4, 8, 21, 9, T.ROAD);
    fillRect(tiles, 4, 14, 21, 15, T.ROAD);
    fillRect(tiles, 4, 20, 21, 21, T.ROAD);
    var lots = [
      lot(1, 2, 6, 8, 10, 8, 8, 10, 8, true),
      lot(2, 17, 6, 23, 10, 17, 8, 15, 8, true),
      lot(3, 2, 11, 8, 16, 8, 14, 10, 14, false),
      lot(4, 17, 11, 23, 16, 17, 14, 15, 14, false),
      lot(5, 2, 17, 8, 22, 8, 20, 10, 20, false),
      lot(6, 17, 17, 23, 22, 17, 20, 15, 20, false)
    ];
    lots.forEach(function (L) { carveLot(tiles, L); });
    fillRect(tiles, 11, 22, 14, 23, T.ROAD);
    fillRect(tiles, 0, 23, MAP_W - 1, 23, T.SAND);
    fillRect(tiles, 0, 24, MAP_W - 1, 24, T.BOARD);
    fillRect(tiles, 0, 25, MAP_W - 1, 25, T.WATER);
    fillRect(tiles, 11, 23, 14, 23, T.ROAD);
    var props = [];
    var palms = [[2.2, 5.6], [23.4, 5.7], [2.0, 8.8], [23.6, 9.2], [2.1, 13.2], [23.5, 13.6],
      [2.2, 18.0], [23.4, 18.4], [2.4, 21.6], [23.2, 21.8], [4.2, 5.6], [21.6, 5.7],
      [2.4, 11.4], [23.2, 11.6], [2.6, 20.4], [23.0, 20.6], [5.2, 22.2], [20.6, 22.3],
      [6.4, 5.5], [19.4, 5.6], [8.6, 22.4], [17.2, 22.5]];
    palms.forEach(function (p) { props.push({ type: 'palm', gx: p[0], gy: p[1] }); });
    var cypress = [[9.3, 6.4], [16.4, 6.5], [9.2, 12.2], [16.5, 12.4], [9.3, 18.3], [16.4, 18.5],
      [9.4, 21.6], [16.3, 21.5], [4.2, 22.0], [21.6, 22.1], [7.2, 22.4], [18.6, 22.3]];
    cypress.forEach(function (p) { props.push({ type: 'cypress', gx: p[0], gy: p[1] }); });
    props.push({ type: 'lamp', gx: 10.2, gy: 7 }, { type: 'lamp', gx: 15.2, gy: 7 });
    props.push({ type: 'lamp', gx: 10.2, gy: 13 }, { type: 'lamp', gx: 15.2, gy: 13 });
    props.push({ type: 'lamp', gx: 10.2, gy: 19 }, { type: 'lamp', gx: 15.2, gy: 19 });
    props.push({ type: 'lamp', gx: 10.2, gy: 21.6 }, { type: 'lamp', gx: 15.2, gy: 21.6 });
    return {
      key: 'bay', tiles: tiles, lots: lots, props: props, slots: [],
      portals: [{ gx: 12.5, gy: 21.6, to: 'market', ax: 12.5, ay: 5.0, zh: '中心商业街', en: 'Market Street' }],
      spawn: { gx: 12.5, gy: 12.6 },
      obstacles: [{ gx: 12.5, gy: 16.2, r: 0.55 }],
      sky: '#7ec8e3', sea: true
    };
  }

  function buildMarket() {
    var tiles = makeGrid(T.GRASS);
    fillRect(tiles, 11, 0, 14, 25, T.ROAD);
    fillRect(tiles, 10, 0, 10, 25, T.CURB);
    fillRect(tiles, 15, 0, 15, 25, T.CURB);
    fillRect(tiles, 6, 8, 19, 16, T.PLAZA);
    fillRect(tiles, 4, 11, 21, 13, T.ROAD);
    fillRect(tiles, 3, 18, 10, 19, T.ROAD);
    fillRect(tiles, 15, 18, 22, 19, T.ROAD);
    var lots = [
      lot(7, 1, 2, 7, 6, 7, 5, 10, 5, false),
      lot(8, 18, 2, 24, 6, 18, 5, 15, 5, false),
      lot(9, 1, 19, 7, 23, 7, 20, 10, 19, false),
      lot(10, 18, 19, 24, 23, 18, 20, 15, 19, false),
      lot(11, 1, 8, 5, 11, 5, 10, 10, 11, false),
      lot(12, 20, 8, 24, 11, 20, 10, 15, 11, false)
    ];
    lots.forEach(function (L) { carveLot(tiles, L); });
    var slots = [
      { k: 'cafe', zh: 'Qiqi 语言咖啡馆', gx: 7.2, gy: 9.2, agx: 9.2, agy: 11.2 },
      { k: 'shop', zh: '小镇商店', gx: 18.2, gy: 9.2, agx: 16.2, agy: 11.2 },
      { k: 'learn', zh: '职业学习中心', gx: 12.5, gy: 7.2, agx: 12.5, agy: 9.4 },
      { k: 'arena', zh: '英语擂台', gx: 7.4, gy: 15.2, agx: 9.4, agy: 13.4 },
      { k: 'park', zh: '宠物公园', gx: 18.0, gy: 15.2, agx: 16.0, agy: 13.4 },
      { k: 'reserve_a', zh: '建设中', gx: 4.2, gy: 15.6, agx: 6.2, agy: 13.6, soon: true },
      { k: 'reserve_b', zh: '建设中', gx: 21.2, gy: 15.6, agx: 19.2, agy: 13.6, soon: true }
    ];
    var props = [
      { type: 'fountain', gx: 12.5, gy: 12.2 },
      { type: 'lamp', gx: 10.2, gy: 8.2 }, { type: 'lamp', gx: 15.2, gy: 8.2 },
      { type: 'lamp', gx: 10.2, gy: 16.4 }, { type: 'lamp', gx: 15.2, gy: 16.4 },
      { type: 'lamp', gx: 10.2, gy: 4.2 }, { type: 'lamp', gx: 15.2, gy: 21.4 },
      { type: 'cypress', gx: 8.6, gy: 17.4 }, { type: 'cypress', gx: 16.6, gy: 17.4 },
      { type: 'cypress', gx: 2.2, gy: 1.4 }, { type: 'cypress', gx: 23.4, gy: 1.5 },
      { type: 'cypress', gx: 1.4, gy: 13.6 }, { type: 'cypress', gx: 24.2, gy: 13.8 },
      { type: 'cypress', gx: 8.8, gy: 24.2 }, { type: 'cypress', gx: 16.8, gy: 24.1 },
      { type: 'cypress', gx: 9.1, gy: 1.6 }, { type: 'cypress', gx: 16.6, gy: 1.7 },
      { type: 'cypress', gx: 3.2, gy: 16.6 }, { type: 'cypress', gx: 22.6, gy: 16.7 },
      { type: 'cypress', gx: 5.4, gy: 24.4 }, { type: 'cypress', gx: 20.4, gy: 24.3 },
      { type: 'blossom', gx: 3.4, gy: 24.3 }, { type: 'blossom', gx: 22.4, gy: 24.2 },
      { type: 'blossom', gx: 1.6, gy: 7.2 }, { type: 'blossom', gx: 24.2, gy: 7.3 }
    ];
    return {
      key: 'market', tiles: tiles, lots: lots, props: props, slots: slots,
      portals: [
        { gx: 12.5, gy: 3.0, to: 'bay', ax: 12.5, ay: 19.8, zh: '海景湾', en: 'Ocean Bay' },
        { gx: 12.5, gy: 22.8, to: 'forest', ax: 12.5, ay: 5.0, zh: '森林溪谷', en: 'Forest Valley' }
      ],
      spawn: { gx: 12.5, gy: 18.2 },
      obstacles: [{ gx: 12.5, gy: 12.2, r: 1.15 }],
      sky: '#8ecae0', sea: false
    };
  }

  function buildForest() {
    var tiles = makeGrid(T.GRASS);
    fillRect(tiles, 11, 0, 14, 25, T.ROAD);
    fillRect(tiles, 10, 0, 10, 25, T.CURB);
    fillRect(tiles, 15, 0, 15, 25, T.CURB);
    fillRect(tiles, 3, 12, 22, 13, T.WATER);
    fillRect(tiles, 11, 12, 14, 13, T.BRIDGE);
    for (var bx = 3; bx <= 22; bx++) {
      if (tiles[11][bx] === T.GRASS) tiles[11][bx] = T.SAND;
      if (tiles[14][bx] === T.GRASS) tiles[14][bx] = T.SAND;
    }
    fillRect(tiles, 4, 8, 10, 9, T.PATH);
    fillRect(tiles, 15, 8, 21, 9, T.PATH);
    fillRect(tiles, 4, 16, 10, 17, T.PATH);
    fillRect(tiles, 15, 16, 21, 17, T.PATH);
    var lots = [
      lot(13, 2, 3, 8, 7, 8, 6, 10, 8, false),
      lot(14, 17, 3, 23, 7, 17, 6, 15, 8, false),
      lot(15, 2, 8, 8, 11, 8, 9, 10, 9, false),
      lot(16, 17, 8, 23, 11, 17, 9, 15, 9, false),
      lot(17, 2, 16, 8, 21, 8, 18, 10, 17, false),
      lot(18, 17, 16, 23, 21, 17, 18, 15, 17, false)
    ];
    lots.forEach(function (L) { carveLot(tiles, L); });
    var props = [];
    var pines = [[1.8, 2.2], [9, 2], [16, 2], [23.4, 3], [1.8, 10], [9, 11], [16, 11], [23.4, 10],
      [1.8, 15], [9, 15], [16, 15], [23.4, 15], [1.8, 21.6], [9, 22.4], [16, 22.4], [23.2, 21.6],
      [5, 22.6], [20, 22.6], [1.8, 18], [23.6, 18], [1.8, 6], [23.6, 6], [4.2, 1.8], [21.4, 1.8],
      [2.2, 23.2], [23.2, 23.2], [9.4, 5], [16.2, 19], [3.2, 14.4], [22.4, 14.6],
      [6.2, 23.2], [19.4, 23.2], [3.6, 22.8], [22.2, 22.8], [8.4, 21.6], [17.6, 21.8],
      [2.0, 12.6], [23.6, 12.8], [4.8, 14.8], [21.2, 14.9]];
    pines.forEach(function (p) { props.push({ type: 'pine', gx: p[0], gy: p[1] }); });
    props.push({ type: 'lamp', gx: 10.2, gy: 6 }, { type: 'lamp', gx: 15.2, gy: 20 });
    props.push({ type: 'lamp', gx: 10.2, gy: 10.4 }, { type: 'lamp', gx: 15.2, gy: 15.6 });
    return {
      key: 'forest', tiles: tiles, lots: lots, props: props, slots: [],
      portals: [
        { gx: 12.5, gy: 3.0, to: 'market', ax: 12.5, ay: 20.8, zh: '中心商业街', en: 'Market Street' },
        { gx: 12.5, gy: 22.8, to: 'hill', ax: 12.5, ay: 5.2, zh: '山顶花园', en: 'Hill Garden' }
      ],
      spawn: { gx: 12.5, gy: 10.4 },
      obstacles: [],
      sky: '#7fb7a4', sea: false
    };
  }

  function buildHill() {
    var tiles = makeGrid(T.TERRACE);
    fillRect(tiles, 0, 0, MAP_W - 1, 2, T.WALL);
    fillRect(tiles, 11, 2, 14, 25, T.ROAD);
    fillRect(tiles, 10, 2, 10, 25, T.CURB);
    fillRect(tiles, 15, 2, 15, 25, T.CURB);
    fillRect(tiles, 4, 8, 21, 9, T.ROAD);
    fillRect(tiles, 4, 14, 21, 15, T.ROAD);
    fillRect(tiles, 4, 20, 21, 21, T.ROAD);
    fillRect(tiles, 0, 3, 2, 24, T.WALL);
    fillRect(tiles, 23, 3, 25, 24, T.WALL);
    var lots = [
      lot(19, 3, 4, 8, 8, 8, 7, 10, 8, false),
      lot(20, 17, 4, 22, 8, 17, 7, 15, 8, false),
      lot(21, 3, 10, 8, 14, 8, 13, 10, 14, false),
      lot(22, 17, 10, 22, 14, 17, 13, 15, 14, false),
      lot(23, 3, 16, 9, 22, 9, 19, 10, 20, true),
      lot(24, 16, 16, 22, 22, 16, 19, 15, 20, true)
    ];
    lots.forEach(function (L) { carveLot(tiles, L); });
    var props = [
      { type: 'blossom', gx: 2.2, gy: 6 }, { type: 'blossom', gx: 23.4, gy: 6 },
      { type: 'cypress', gx: 2.4, gy: 12 }, { type: 'cypress', gx: 23.2, gy: 12 },
      { type: 'blossom', gx: 2.2, gy: 18 }, { type: 'blossom', gx: 23.4, gy: 18 },
      { type: 'blossom', gx: 2.4, gy: 23.2 }, { type: 'blossom', gx: 23.2, gy: 23.1 },
      { type: 'cypress', gx: 9.3, gy: 4.4 }, { type: 'cypress', gx: 16.4, gy: 4.5 },
      { type: 'blossom', gx: 9.2, gy: 11.2 }, { type: 'blossom', gx: 16.5, gy: 11.3 },
      { type: 'cypress', gx: 9.3, gy: 23.4 }, { type: 'cypress', gx: 16.4, gy: 23.3 },
      { type: 'blossom', gx: 4.6, gy: 24.3 }, { type: 'blossom', gx: 21.2, gy: 24.2 },
      { type: 'cypress', gx: 6.8, gy: 3.4 }, { type: 'cypress', gx: 19.2, gy: 3.5 },
      { type: 'blossom', gx: 8.6, gy: 16.4 }, { type: 'blossom', gx: 17.2, gy: 16.5 },
      { type: 'blossom', gx: 4.4, gy: 3.1 }, { type: 'blossom', gx: 21.4, gy: 3.2 },
      { type: 'cypress', gx: 1.6, gy: 8.8 }, { type: 'cypress', gx: 24.2, gy: 9.0 },
      { type: 'blossom', gx: 1.5, gy: 15.2 }, { type: 'blossom', gx: 24.3, gy: 15.4 },
      { type: 'cypress', gx: 8.2, gy: 2.8 }, { type: 'cypress', gx: 17.6, gy: 2.9 },
      { type: 'blossom', gx: 5.2, gy: 24.6 }, { type: 'blossom', gx: 20.6, gy: 24.5 },
      { type: 'lamp', gx: 10.2, gy: 7 }, { type: 'lamp', gx: 15.2, gy: 13 },
      { type: 'lamp', gx: 10.2, gy: 19 }, { type: 'lamp', gx: 15.2, gy: 7 },
      { type: 'lamp', gx: 10.2, gy: 13 }
    ];
    return {
      key: 'hill', tiles: tiles, lots: lots, props: props, slots: [],
      portals: [{ gx: 12.5, gy: 22.8, to: 'forest', ax: 12.5, ay: 20.8, zh: '森林溪谷', en: 'Forest Valley' }],
      spawn: { gx: 12.5, gy: 11.2 },
      obstacles: [],
      sky: '#9ec9e8', sea: false
    };
  }

  var MAPS = { bay: buildBay(), market: buildMarket(), forest: buildForest(), hill: buildHill() };

  function mapOf(zone) { return MAPS[zone] || MAPS.bay; }

  function tileAt(zone, gx, gy) {
    var m = mapOf(zone);
    var x = Math.round(gx), y = Math.round(gy);
    if (!inMap(x, y)) return T.GRASS;
    return m.tiles[y][x];
  }

  function blockedByObstacle(zone, gx, gy) {
    var obs = mapOf(zone).obstacles || [];
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i];
      if (Math.hypot(gx - o.gx, gy - o.gy) < o.r) return true;
    }
    return false;
  }

  function isWalkable(zone, gx, gy) {
    var x = Math.round(gx), y = Math.round(gy);
    if (!inMap(x, y)) return false;
    var t = mapOf(zone).tiles[y][x];
    if (!WALK[t]) return false;
    if (blockedByObstacle(zone, x, y)) return false;
    return true;
  }

  function nearestWalkable(zone, gx, gy) {
    var x = Math.max(0, Math.min(MAP_W - 1, gx));
    var y = Math.max(0, Math.min(MAP_H - 1, gy));
    if (isWalkable(zone, x, y)) return { gx: Math.round(x), gy: Math.round(y) };
    var best = null, bestD = 1e9;
    for (var r = 1; r <= 18; r++) {
      for (var dy = -r; dy <= r; dy++) {
        for (var dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          var nx = Math.round(x) + dx, ny = Math.round(y) + dy;
          if (!isWalkable(zone, nx, ny)) continue;
          var d = dx * dx + dy * dy;
          if (d < bestD) { bestD = d; best = { gx: nx, gy: ny }; }
        }
      }
      if (best) return best;
    }
    var sp = mapOf(zone).spawn;
    return { gx: Math.round(sp.gx), gy: Math.round(sp.gy) };
  }

  function astar(zone, sx, sy, gx, gy) {
    sx = Math.round(sx); sy = Math.round(sy); gx = Math.round(gx); gy = Math.round(gy);
    var start = nearestWalkable(zone, sx, sy);
    var goal = nearestWalkable(zone, gx, gy);
    sx = start.gx; sy = start.gy; gx = goal.gx; gy = goal.gy;
    var key = function (x, y) { return y * MAP_W + x; };
    var open = [{ x: sx, y: sy, g: 0, f: 0 }];
    var came = {};
    var gScore = {};
    gScore[key(sx, sy)] = 0;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    var guard = 0;
    while (open.length && guard++ < 8000) {
      var bi = 0;
      for (var i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
      var cur = open.splice(bi, 1)[0];
      if (cur.x === gx && cur.y === gy) {
        var path = [{ gx: gx, gy: gy }];
        var k = key(gx, gy);
        while (came[k]) {
          path.push({ gx: came[k].x, gy: came[k].y });
          k = key(came[k].x, came[k].y);
        }
        return path.reverse();
      }
      for (var d = 0; d < dirs.length; d++) {
        var nx = cur.x + dirs[d][0], ny = cur.y + dirs[d][1];
        if (!isWalkable(zone, nx, ny)) continue;
        if (dirs[d][0] && dirs[d][1] && (!isWalkable(zone, cur.x + dirs[d][0], cur.y) || !isWalkable(zone, cur.x, cur.y + dirs[d][1]))) continue;
        var step = (dirs[d][0] && dirs[d][1]) ? 1.414 : 1;
        var nk = key(nx, ny);
        var ng = cur.g + step;
        if (gScore[nk] != null && ng >= gScore[nk]) continue;
        gScore[nk] = ng;
        came[nk] = { x: cur.x, y: cur.y };
        open.push({ x: nx, y: ny, g: ng, f: ng + Math.hypot(gx - nx, gy - ny) });
      }
    }
    return [start, goal];
  }

  function worldOrigin() {
    return { x: MAP_H * HW, y: 96 };
  }
  function worldSize() {
    return { w: (MAP_W + MAP_H) * HW, h: (MAP_W + MAP_H) * HH + 180 };
  }
  function gridToWorld(gx, gy) {
    var p = isoToScreen(gx, gy);
    var o = worldOrigin();
    return { x: p.x + o.x, y: p.y + o.y };
  }
  function worldToGrid(wx, wy) {
    var o = worldOrigin();
    return screenToIso(wx - o.x, wy - o.y);
  }

  function diamond(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x, y - h / 2);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x, y + h / 2);
    ctx.lineTo(x - w / 2, y);
    ctx.closePath();
  }

  var imgCache = {};
  var assetMeta = {};
  var assetImages = {};
  var patterns = {};
  var assetsReady = false;
  var preloadPromise = null;
  var failedAssets = [];

  function img(src) {
    if (!imgCache[src]) {
      var im = new Image();
      im.src = src;
      imgCache[src] = im;
    }
    return imgCache[src];
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.decoding = 'async';
      im.onload = function () {
        if (im.decode) {
          im.decode().then(function () { resolve(im); }).catch(function () { resolve(im); });
        } else resolve(im);
      };
      im.onerror = function () { reject(new Error('asset ' + src)); };
      im.src = src;
    });
  }

  function preload() {
    if (preloadPromise) return preloadPromise;
    preloadPromise = fetch(ASSET_BASE + 'manifest.json', { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('manifest ' + r.status);
      return r.json();
    }).then(function (man) {
      var list = (man && man.assets) || [];
      return Promise.all(list.map(function (a) {
        return loadImage(ASSET_BASE + a.file).then(function (im) {
          assetMeta[a.name] = a;
          assetImages[a.name] = im;
        }).catch(function () {
          failedAssets.push(a.file);
        });
      })).then(function () {
        assetsReady = failedAssets.length === 0 && Object.keys(assetImages).length >= 23;
        return { ok: assetsReady, failed: failedAssets.slice(), count: Object.keys(assetImages).length };
      });
    });
    return preloadPromise;
  }

  function spriteReady(name) {
    var im = assetImages[name];
    return !!(im && im.naturalWidth);
  }

  function ensurePatterns(ctx) {
    if (patterns.cobble) return;
    function pat(name, scale) {
      var im = assetImages[name];
      if (!im) return null;
      var p = ctx.createPattern(im, 'repeat');
      if (p && p.setTransform && global.DOMMatrix) {
        p._tlScale = scale;
      }
      return p;
    }
    patterns.cobble = pat('tile-cobble', 0.56);
    patterns.grass = pat('tile-grass', 0.52);
    patterns.board = pat('tile-boardwalk', 0.42);
    patterns.water = pat('tile-water', 0.92);
    patterns.brook = pat('tile-water', 0.62);
  }

  function applyPattern(ctx, pattern, tnow, water) {
    if (!pattern) return false;
    if (pattern.setTransform && global.DOMMatrix) {
      var s = pattern._tlScale || 0.45;
      var ox = water ? Math.sin(tnow * 0.35) * 10 : 0;
      var oy = water ? Math.cos(tnow * 0.28) * 8 : 0;
      pattern.setTransform(new DOMMatrix([s, 0, 0, s, ox, oy]));
    }
    ctx.fillStyle = pattern;
    return true;
  }

  function neighborType(zone, gx, gy) {
    if (!inMap(gx, gy)) return -1;
    return mapOf(zone).tiles[gy][gx];
  }

  function isSoftGround(type) {
    return type === T.GRASS || type === T.LOT || type === T.TERRACE || type === T.DIRT;
  }
  function isHardGround(type) {
    return type === T.ROAD || type === T.PLAZA || type === T.PATH || type === T.CURB || type === T.BOARD || type === T.SAND;
  }

  function isCobbleType(type) {
    return type === T.ROAD || type === T.PLAZA || type === T.PATH || type === T.CURB || type === T.WALL;
  }
  function isBoardType(type) {
    return type === T.BOARD || type === T.BRIDGE;
  }
  function isGrassType(type) {
    return type === T.GRASS || type === T.LOT || type === T.TERRACE || type === T.DIRT;
  }

  var maskCv = null;
  var maskCx = null;
  var layerCv = null;
  var layerCx = null;

  function ensureLayers(pw, ph) {
    if (!maskCv) {
      maskCv = document.createElement('canvas');
      layerCv = document.createElement('canvas');
      maskCx = maskCv.getContext('2d');
      layerCx = layerCv.getContext('2d');
    }
    if (maskCv.width !== pw || maskCv.height !== ph) {
      maskCv.width = pw;
      maskCv.height = ph;
      layerCv.width = pw;
      layerCv.height = ph;
    }
  }

  function fillDiamond(ctx, gx, gy, pad) {
    var p = gridToWorld(gx, gy);
    var w = TILE_W + pad;
    var h = TILE_H + pad * 0.5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - h / 2);
    ctx.lineTo(p.x + w / 2, p.y);
    ctx.lineTo(p.x, p.y + h / 2);
    ctx.lineTo(p.x - w / 2, p.y);
    ctx.closePath();
    ctx.fill();
  }

  function paintMasked(ctx, zone, match, pattern, tnow, water, tint, view) {
    var dpr = Math.max(1, global.devicePixelRatio || 1);
    var pw = ctx.canvas.width;
    var ph = ctx.canvas.height;
    ensureLayers(pw, ph);
    var map = mapOf(zone);
    var any = false;
    var pad = water ? 8.4 : 4.2;
    maskCx.setTransform(1, 0, 0, 1, 0, 0);
    maskCx.clearRect(0, 0, pw, ph);
    maskCx.setTransform(dpr, 0, 0, dpr, 0, 0);
    maskCx.translate(-view.camX, -view.camY);
    maskCx.fillStyle = '#fff';
    maskCx.imageSmoothingEnabled = false;
    for (var gy = 0; gy < MAP_H; gy++) {
      for (var gx = 0; gx < MAP_W; gx++) {
        if (!match(map.tiles[gy][gx])) continue;
        fillDiamond(maskCx, gx, gy, pad);
        any = true;
      }
    }
    maskCx.imageSmoothingEnabled = true;
    if (!any) return;

    layerCx.setTransform(1, 0, 0, 1, 0, 0);
    layerCx.globalCompositeOperation = 'source-over';
    layerCx.clearRect(0, 0, pw, ph);
    layerCx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layerCx.translate(-view.camX, -view.camY);
    layerCx.imageSmoothingEnabled = true;
    if (applyPattern(layerCx, pattern, tnow, !!water)) {
      layerCx.fillRect(view.camX - 48, view.camY - 48, view.w + 96, view.h + 96);
    }
    if (tint) {
      layerCx.fillStyle = tint;
      layerCx.fillRect(view.camX - 48, view.camY - 48, view.w + 96, view.h + 96);
    }
    layerCx.setTransform(1, 0, 0, 1, 0, 0);
    layerCx.globalCompositeOperation = 'destination-in';
    layerCx.drawImage(maskCv, 0, 0);
    layerCx.globalCompositeOperation = 'source-over';

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layerCv, 0, 0);
    ctx.restore();
  }

  function strokeEdge(ctx, p, dx, dy) {
    ctx.beginPath();
    if (dx === 1) { ctx.moveTo(p.x, p.y + HH); ctx.lineTo(p.x + HW, p.y); }
    else if (dx === -1) { ctx.moveTo(p.x - HW, p.y); ctx.lineTo(p.x, p.y - HH); }
    else if (dy === 1) { ctx.moveTo(p.x - HW, p.y); ctx.lineTo(p.x, p.y + HH); }
    else { ctx.moveTo(p.x, p.y - HH); ctx.lineTo(p.x + HW, p.y); }
    ctx.stroke();
  }

  function drawCurbs(ctx, zone) {
    var nbsDir = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var gy = 0; gy < MAP_H; gy++) {
      for (var gx = 0; gx < MAP_W; gx++) {
        var type = mapOf(zone).tiles[gy][gx];
        var p = gridToWorld(gx, gy);
        if (isHardGround(type) || type === T.WALL) {
          for (var i = 0; i < 4; i++) {
            var nt = neighborType(zone, gx + nbsDir[i][0], gy + nbsDir[i][1]);
            if (!isSoftGround(nt)) continue;
            ctx.save();
            diamond(ctx, p.x, p.y, TILE_W, TILE_H);
            ctx.clip();
            ctx.strokeStyle = 'rgba(214,186,138,.88)';
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            strokeEdge(ctx, p, nbsDir[i][0], nbsDir[i][1]);
            ctx.strokeStyle = 'rgba(255,244,220,.48)';
            ctx.lineWidth = 1.1;
            strokeEdge(ctx, p, nbsDir[i][0], nbsDir[i][1]);
            ctx.restore();
          }
        }
        if (zone === 'hill' && type === T.WALL) {
          for (var w = 0; w < 4; w++) {
            var wt = neighborType(zone, gx + nbsDir[w][0], gy + nbsDir[w][1]);
            if (wt === T.WALL) continue;
            ctx.strokeStyle = 'rgba(168,138,96,.70)';
            ctx.lineWidth = 2.1;
            strokeEdge(ctx, p, nbsDir[w][0], nbsDir[w][1]);
          }
        }
      }
    }
  }

  function drawPlazaTrim(ctx, zone) {
    if (zone !== 'market' && zone !== 'hill') return;
    var nbsDir = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var want = zone === 'market' ? T.PLAZA : T.WALL;
    ctx.save();
    ctx.strokeStyle = zone === 'market' ? 'rgba(255,236,196,.55)' : 'rgba(176,146,102,.62)';
    ctx.lineWidth = zone === 'market' ? 1.6 : 2.2;
    ctx.lineCap = 'round';
    for (var gy = 0; gy < MAP_H; gy++) {
      for (var gx = 0; gx < MAP_W; gx++) {
        if (mapOf(zone).tiles[gy][gx] !== want) continue;
        var p = gridToWorld(gx, gy);
        for (var i = 0; i < 4; i++) {
          var nt = neighborType(zone, gx + nbsDir[i][0], gy + nbsDir[i][1]);
          if (nt === want) continue;
          strokeEdge(ctx, p, nbsDir[i][0], nbsDir[i][1]);
        }
      }
    }
    ctx.restore();
  }

  function drawGround(ctx, zone, tnow, view) {
    paintMasked(ctx, zone, isGrassType, patterns.grass, tnow, false, zone === 'hill' ? 'rgba(255,228,170,.08)' : null, view);
    paintMasked(ctx, zone, isCobbleType, patterns.cobble, tnow, false, null, view);
    paintMasked(ctx, zone, function (t) { return t === T.SAND; }, patterns.grass, tnow, false, zone === 'forest' ? 'rgba(214,176,96,.46)' : 'rgba(232,206,150,.36)', view);
    paintMasked(ctx, zone, function (t) { return t === T.CURB; }, patterns.cobble, tnow, false, 'rgba(232,214,176,.22)', view);
    if (zone === 'market') paintMasked(ctx, zone, function (t) { return t === T.PLAZA; }, patterns.cobble, tnow, false, 'rgba(255,236,190,.10)', view);
    if (zone === 'hill') paintMasked(ctx, zone, function (t) { return t === T.WALL; }, patterns.cobble, tnow, false, 'rgba(120,96,64,.16)', view);
    paintMasked(ctx, zone, isBoardType, patterns.board, tnow, false, null, view);
    drawCurbs(ctx, zone);
    drawPlazaTrim(ctx, zone);
  }

  function drawWaterRegion(ctx, zone, tnow, view) {
    var map = mapOf(zone);
    var tiles = [];
    var gy, gx, p;
    for (gy = 0; gy < MAP_H; gy++) {
      for (gx = 0; gx < MAP_W; gx++) {
        if (map.tiles[gy][gx] === T.WATER) tiles.push([gx, gy]);
      }
    }
    if (!tiles.length) return;
    if (zone !== 'bay') {
      paintMasked(ctx, zone, function (t) { return t === T.WATER; }, patterns.brook || patterns.water, tnow, true, null, view);
    }

    var brook = zone === 'forest';
    ctx.save();
    for (var i = 0; i < tiles.length; i += brook ? 1 : 3) {
      gx = tiles[i][0];
      gy = tiles[i][1];
      p = gridToWorld(gx, gy);
      var shimmer = (brook ? 0.16 : 0.07) + 0.10 * Math.sin(tnow * 2.4 + gx * 0.7 + gy * 0.5);
      ctx.fillStyle = 'rgba(255,255,255,' + shimmer + ')';
      ctx.beginPath();
      ctx.ellipse(p.x + Math.sin(tnow * 1.4 + gx) * 6, p.y - 1, brook ? 14 : 16, brook ? 3.2 : 2.6, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,.28)';
    ctx.shadowBlur = brook ? 4 : 4;
    ctx.strokeStyle = 'rgba(236,252,255,' + ((brook ? 0.34 : 0.22) + 0.10 * Math.sin(tnow * 2.8)) + ')';
    ctx.lineWidth = brook ? 1.8 : 1.7;
    ctx.lineCap = 'round';
    var nbs;
    for (var j = 0; j < tiles.length; j++) {
      gx = tiles[j][0];
      gy = tiles[j][1];
      p = gridToWorld(gx, gy);
      nbs = [[gx + 1, gy, 1, 0], [gx - 1, gy, -1, 0], [gx, gy + 1, 0, 1], [gx, gy - 1, 0, -1]];
      for (var s = 0; s < 4; s++) {
        var st = neighborType(zone, nbs[s][0], nbs[s][1]);
        if (st === T.WATER) continue;
        if (st === -1 && zone !== 'bay') continue;
        strokeEdge(ctx, p, nbs[s][2], nbs[s][3]);
      }
    }
    if (zone === 'bay') {
      for (gy = 0; gy < MAP_H; gy++) {
        for (gx = 0; gx < MAP_W; gx++) {
          var land = map.tiles[gy][gx];
          if (land === T.WATER) continue;
          p = gridToWorld(gx, gy);
          nbs = [[gx + 1, gy, 1, 0], [gx - 1, gy, -1, 0], [gx, gy + 1, 0, 1], [gx, gy - 1, 0, -1]];
          for (s = 0; s < 4; s++) {
            if (neighborType(zone, nbs[s][0], nbs[s][1]) !== -1) continue;
            strokeEdge(ctx, p, nbs[s][2], nbs[s][3]);
          }
        }
      }
    }
    ctx.restore();
  }

  function shadow(ctx, x, y, rx, ry) {
    ctx.fillStyle = 'rgba(62,42,18,.28)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 6, rx, ry, 0.18, 0, Math.PI * 2);
    ctx.fill();
  }

  function lotScreenWidth(L) {
    var pts = [
      gridToWorld(L.x0, L.y0), gridToWorld(L.x1, L.y0),
      gridToWorld(L.x1, L.y1), gridToWorld(L.x0, L.y1)
    ];
    var minX = pts[0].x, maxX = pts[0].x;
    for (var i = 1; i < 4; i++) {
      if (pts[i].x < minX) minX = pts[i].x;
      if (pts[i].x > maxX) maxX = pts[i].x;
    }
    return maxX - minX;
  }

  function drawSprite(ctx, name, gx, gy, scale, extra) {
    extra = extra || {};
    var im = assetImages[name];
    var meta = assetMeta[name];
    if (!im || !meta || !im.naturalWidth) return null;
    var p = gridToWorld(gx, gy);
    var dw = meta.width * scale;
    var dh = meta.height * scale;
    var ax = meta.anchorX == null ? 0.5 : meta.anchorX;
    var ay = meta.anchorY == null ? 0.84 : meta.anchorY;
    if (extra.shadow !== false) shadow(ctx, p.x, p.y, dw * 0.28, dh * 0.07);
    ctx.drawImage(im, p.x - dw * ax, p.y - dh * ay, dw, dh);
    return { x: p.x, y: p.y, w: dw, h: dh, top: p.y - dh * ay };
  }

  function cottageName(plot, zone) {
    var n = (plot && plot.plot_no) || 1;
    var styles = ['house-cottage-1', 'house-cottage-2', 'house-cottage-3'];
    if (zone === 'forest') return styles[(n + 2) % 3];
    if (zone === 'hill') return styles[(n + 1) % 3];
    if (zone === 'market') return styles[n % 3];
    return styles[(n + 1) % 3];
  }

  function drawGoldShimmer(ctx, x, y, tnow) {
    for (var i = 0; i < 7; i++) {
      var a = tnow * 1.4 + i * 0.9;
      var px = x + Math.cos(a) * (18 + (i % 3) * 8);
      var py = y - 28 - (i % 4) * 10 + Math.sin(a * 1.3) * 6;
      ctx.fillStyle = 'rgba(255,220,120,' + (0.28 + 0.22 * Math.sin(a * 2)) + ')';
      ctx.beginPath();
      ctx.arc(px, py, 1.6 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHouse(ctx, L, plot, zone, tnow) {
    var owned = !!(plot && plot.owner_id);
    var vip = !!(L.vip || (plot && plot.vip_prime));
    var width = lotScreenWidth(L);
    var name;
    var scale;
    if (vip) {
      name = zone === 'hill' ? 'house-vip-hill' : 'house-vip-bay';
      scale = (width * 1.16) / ((assetMeta[name] && assetMeta[name].width) || 648);
    } else if (!owned) {
      name = 'plot-empty';
      scale = (width * 1.02) / ((assetMeta[name] && assetMeta[name].width) || 520);
    } else {
      name = cottageName(plot, zone);
      scale = (width * 1.04) / ((assetMeta[name] && assetMeta[name].width) || 520);
    }
    var drawn = drawSprite(ctx, name, L.gx, L.gy + 0.15, scale);
    if (vip && drawn) drawGoldShimmer(ctx, drawn.x, drawn.y, tnow);
  }

  function publicSprite(slot) {
    if (slot.k === 'cafe') return 'bldg-cafe';
    if (slot.k === 'shop') return 'bldg-shop';
    if (slot.k === 'learn') return 'bldg-learn';
    if (slot.k === 'arena') return 'bldg-arena';
    if (slot.k === 'park') return 'bldg-park';
    return 'bldg-reserved';
  }

  function drawPublic(ctx, slot) {
    var name = publicSprite(slot);
    var scale = slot.soon ? 0.34 : (slot.k === 'learn' ? 0.40 : 0.38);
    drawSprite(ctx, name, slot.gx, slot.gy, scale);
  }

  function treeSprite(kind) {
    if (kind === 'palm') return 'prop-tree-palm';
    if (kind === 'pine') return 'prop-tree-pine';
    if (kind === 'blossom') return 'prop-tree-blossom';
    return 'prop-tree-cypress';
  }

  function drawProp(ctx, prop, tnow) {
    if (prop.type === 'lamp') {
      drawSprite(ctx, 'prop-lamp', prop.gx, prop.gy, 0.28);
      return;
    }
    if (prop.type === 'fountain') {
      drawSprite(ctx, 'prop-fountain', prop.gx, prop.gy, 0.36);
      var p = gridToWorld(prop.gx, prop.gy);
      ctx.strokeStyle = 'rgba(186,230,253,' + (0.35 + 0.2 * Math.sin(tnow * 5)) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 46);
      ctx.quadraticCurveTo(p.x + 7, p.y - 58 - Math.sin(tnow * 6) * 2, p.x + 1, p.y - 28);
      ctx.stroke();
      return;
    }
    drawSprite(ctx, treeSprite(prop.type), prop.gx, prop.gy, prop.type === 'palm' ? 0.30 : 0.32);
  }

  function drawPortal(ctx, pt, tnow) {
    var pulse = 1 + 0.03 * Math.sin(tnow * 3.2);
    drawSprite(ctx, 'prop-portal', pt.gx, pt.gy, 0.42 * pulse, { shadow: true });
    var p = gridToWorld(pt.gx, pt.gy);
    ctx.save();
    ctx.globalAlpha = 0.28 + 0.16 * Math.sin(tnow * 3.2);
    ctx.strokeStyle = 'rgba(125,211,252,.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 1, 36, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function outfitParts(o) {
    o = o || {};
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
    return parts;
  }

  function drawPerson(ctx, person) {
    var p = gridToWorld(person.gx, person.gy);
    shadow(ctx, p.x, p.y, 16, 6);
    var w = 58, h = 78;
    var x = p.x - w / 2, y = p.y - h + 4;
    ctx.save();
    if (person.facing < 0) {
      ctx.translate(p.x, 0);
      ctx.scale(-1, 1);
      ctx.translate(-p.x, 0);
    }
    var parts = outfitParts(person.outfit);
    var drew = false;
    for (var i = 0; i < parts.length; i++) {
      var im = img(parts[i]);
      if (im && im.complete && im.naturalWidth) {
        ctx.drawImage(im, x, y, w, h);
        drew = true;
      }
    }
    if (!drew) {
      ctx.fillStyle = '#f2c7a5';
      ctx.beginPath(); ctx.arc(p.x, p.y - 56, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = person.me ? '#38bdf8' : '#fb7185';
      ctx.fillRect(p.x - 8, p.y - 48, 16, 22);
    }
    ctx.restore();
    var label = person.name || '';
    var tier = person.tier || (person.vip ? 'm' : '');
    var tok = tier === 'y' ? 'SVIP' : tier === 'q' ? 'VIP+' : tier === 'm' ? 'VIP' : '';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = tok ? '#ffe08a' : '#fff';
    ctx.strokeStyle = 'rgba(0,0,0,.45)';
    ctx.lineWidth = 3;
    var nameY = p.y - h - 2;
    ctx.strokeText(label, p.x, nameY);
    ctx.fillText(label, p.x, nameY);
    if (tok) {
      var tw = ctx.measureText(label).width;
      var bx = p.x + tw / 2 + 4;
      var bw = tok.length > 3 ? 28 : 22;
      ctx.fillStyle = tier === 'y' ? '#7c3aed' : tier === 'q' ? '#c9785f' : '#e0b84a';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, nameY - 9, bw, 12, 6) : ctx.rect(bx, nameY - 9, bw, 12);
      ctx.fill();
      ctx.fillStyle = tier === 'y' ? '#fff' : '#6B3E00';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(tok, bx + 3, nameY);
    }
  }

  function drawSky(ctx, map, w, h) {
    var g = ctx.createLinearGradient(0, 0, 0, h);
    if (map.sea) {
      g.addColorStop(0, '#8fd0ea');
      g.addColorStop(0.35, '#7ec8e3');
      g.addColorStop(1, '#6bb7a0');
    } else if (map.key === 'forest') {
      g.addColorStop(0, '#9fd0c0');
      g.addColorStop(1, '#6fa888');
    } else if (map.key === 'hill') {
      g.addColorStop(0, '#b7d8f0');
      g.addColorStop(1, '#8fbf86');
    } else {
      g.addColorStop(0, '#9fd4ea');
      g.addColorStop(1, '#86c072');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function render(canvas, view) {
    if (!canvas) return;
    var dpr = Math.max(1, global.devicePixelRatio || 1);
    var w = view.w, h = view.h;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = 'high';
    var zone = view.zone || 'bay';
    var map = mapOf(zone);
    var tnow = view.time || 0;
    drawSky(ctx, map, w, h);
    if (!assetsReady) return;
    ensurePatterns(ctx);
    ctx.save();
    ctx.translate(-view.camX, -view.camY);
    if (map.sea && applyPattern(ctx, patterns.water, tnow, true)) {
      ctx.fillRect(view.camX - 40, view.camY - 40, w + 80, h + 80);
    } else if (applyPattern(ctx, patterns.grass, tnow, false)) {
      ctx.fillRect(view.camX - 40, view.camY - 40, w + 80, h + 80);
    }

    drawGround(ctx, zone, tnow, view);
    drawWaterRegion(ctx, zone, tnow, view);

    var drawables = [];
    map.lots.forEach(function (L) {
      var plot = (view.plots || []).filter(function (p) { return p.plot_no === L.plot; })[0] || { plot_no: L.plot };
      drawables.push({ d: L.x1 + L.y1, kind: 'lot', L: L, plot: plot });
    });
    (map.slots || []).forEach(function (s) {
      drawables.push({ d: s.gx + s.gy + 0.4, kind: 'slot', slot: s });
    });
    (map.props || []).forEach(function (pr) {
      drawables.push({ d: pr.gx + pr.gy, kind: 'prop', prop: pr });
    });
    (map.portals || []).forEach(function (pt) {
      drawables.push({ d: pt.gx + pt.gy - 0.2, kind: 'portal', pt: pt });
    });
    (view.people || []).forEach(function (pe) {
      drawables.push({ d: pe.gx + pe.gy + 0.05, kind: 'person', person: pe });
    });
    drawables.sort(function (a, b) { return a.d - b.d; });
    drawables.forEach(function (item) {
      if (item.kind === 'lot') drawHouse(ctx, item.L, item.plot, zone, tnow);
      else if (item.kind === 'slot') drawPublic(ctx, item.slot);
      else if (item.kind === 'prop') drawProp(ctx, item.prop, tnow);
      else if (item.kind === 'portal') drawPortal(ctx, item.pt, tnow);
      else if (item.kind === 'person') drawPerson(ctx, item.person);
    });

    if (view.ripple) {
      var rp = gridToWorld(view.ripple.gx, view.ripple.gy);
      var age = Math.max(0, (view.timeMs - view.ripple.t) / 900);
      if (age < 1) {
        ctx.strokeStyle = 'rgba(186,230,253,' + (1 - age) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, 10 + age * 22, 5 + age * 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    var sun = ctx.createLinearGradient(0, 0, w, h);
    sun.addColorStop(0, 'rgba(255,214,140,.12)');
    sun.addColorStop(0.55, 'rgba(255,236,190,.04)');
    sun.addColorStop(1, 'rgba(80,120,70,.06)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
  }

  function hitTest(zone, gx, gy) {
    var map = mapOf(zone);
    var i, L, s, pt;
    for (i = 0; i < map.lots.length; i++) {
      L = map.lots[i];
      if (gx >= L.x0 - 0.4 && gx <= L.x1 + 0.4 && gy >= L.y0 - 0.4 && gy <= L.y1 + 0.6) {
        return { type: 'lot', plot: L.plot, approachGx: L.approachGx, approachGy: L.approachGy, lot: L };
      }
    }
    for (i = 0; i < (map.slots || []).length; i++) {
      s = map.slots[i];
      if (Math.hypot(gx - s.gx, gy - s.gy) < 1.8) return { type: 'slot', k: s.k, approachGx: s.agx, approachGy: s.agy, slot: s };
    }
    for (i = 0; i < (map.portals || []).length; i++) {
      pt = map.portals[i];
      if (Math.hypot(gx - pt.gx, gy - pt.gy) < 1.3) return { type: 'portal', i: i, approachGx: pt.gx, approachGy: pt.gy, portal: pt };
    }
    return { type: 'ground' };
  }

  function lotByPlot(zone, plotNo) {
    var lots = mapOf(zone).lots;
    for (var i = 0; i < lots.length; i++) if (lots[i].plot === +plotNo) return lots[i];
    return null;
  }

  function spriteWorldBox(name, gx, gy, scale) {
    var meta = assetMeta[name] || {};
    var im = assetImages[name];
    var w = ((im && im.naturalWidth) || meta.width || 520) * scale;
    var h = ((im && im.naturalHeight) || meta.height || 400) * scale;
    var ax = meta.anchorX == null ? 0.5 : meta.anchorX;
    var ay = meta.anchorY == null ? 0.84 : meta.anchorY;
    var p = gridToWorld(gx, gy);
    return {
      left: p.x - w * ax,
      right: p.x + w * (1 - ax),
      top: p.y - h * ay,
      bottom: p.y + h * (1 - ay)
    };
  }

  function overlayOccluders(zone, plots) {
    var map = mapOf(zone);
    var boxes = [];
    map.lots.forEach(function (L) {
      var plot = (plots || []).filter(function (p) { return p.plot_no === L.plot; })[0] || { plot_no: L.plot };
      var owned = !!(plot && plot.owner_id);
      var vip = !!(L.vip || plot.vip_prime);
      var width = lotScreenWidth(L);
      var name;
      var scale;
      if (vip) {
        name = zone === 'hill' ? 'house-vip-hill' : 'house-vip-bay';
        scale = (width * 1.16) / ((assetMeta[name] && assetMeta[name].width) || 648);
      } else if (!owned) {
        name = 'plot-empty';
        scale = (width * 1.02) / ((assetMeta[name] && assetMeta[name].width) || 520);
      } else {
        name = cottageName(plot, zone);
        scale = (width * 1.04) / ((assetMeta[name] && assetMeta[name].width) || 520);
      }
      var box = spriteWorldBox(name, L.gx, L.gy + 0.15, scale);
      box.kind = 'lot';
      box.plot = L.plot;
      box.vip = vip;
      box.empty = !owned;
      if (vip) box.top -= 18;
      boxes.push(box);
    });
    (map.slots || []).forEach(function (s) {
      var name = publicSprite(s);
      var scale = s.soon ? 0.34 : (s.k === 'learn' ? 0.40 : 0.38);
      var box = spriteWorldBox(name, s.gx, s.gy, scale);
      box.kind = 'slot';
      box.slot = s.k;
      boxes.push(box);
    });
    (map.props || []).forEach(function (pr) {
      if (pr.type !== 'fountain') return;
      var box = spriteWorldBox('prop-fountain', pr.gx, pr.gy, 0.36);
      box.kind = 'fountain';
      boxes.push(box);
    });
    (map.portals || []).forEach(function (pt) {
      var box = spriteWorldBox('prop-portal', pt.gx, pt.gy, 0.42);
      box.kind = 'portal';
      box.top -= 28;
      boxes.push(box);
    });
    return boxes;
  }

  global.TLIso = {
    TILE_W: TILE_W, TILE_H: TILE_H, MAP_W: MAP_W, MAP_H: MAP_H, T: T,
    MAPS: MAPS, mapOf: mapOf,
    isoToScreen: isoToScreen, screenToIso: screenToIso,
    gridToWorld: gridToWorld, worldToGrid: worldToGrid,
    worldOrigin: worldOrigin, worldSize: worldSize,
    isWalkable: isWalkable, nearestWalkable: nearestWalkable, astar: astar,
    tileAt: tileAt, hitTest: hitTest, lotByPlot: lotByPlot,
    overlayOccluders: overlayOccluders,
    render: render, preload: preload,
    assetsReady: function () { return assetsReady; },
    failedAssets: function () { return failedAssets.slice(); }
  };

  preload();
})(window);
