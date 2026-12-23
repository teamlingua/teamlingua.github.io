/* TeamLingua 45° isometric modular town engine.
 * Unified isoToScreen / screenToIso, painter depth (gx+gy), HiDPI canvas.
 */
(function (global) {
  'use strict';

  var TILE_W = 56;
  var TILE_H = 28;
  var HW = TILE_W / 2;
  var HH = TILE_H / 2;
  var MAP_W = 26;
  var MAP_H = 26;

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
    setT(tiles, L.gateGx, L.gateGy, T.PATH);
    setT(tiles, L.approachGx, L.approachGy, T.ROAD);
  }

  function buildBay() {
    var tiles = makeGrid(T.GRASS);
    fillRect(tiles, 0, 0, MAP_W - 1, 3, T.WATER);
    fillRect(tiles, 0, 4, MAP_W - 1, 4, T.BOARD);
    fillRect(tiles, 0, 5, MAP_W - 1, 5, T.SAND);
    fillRect(tiles, 11, 5, 14, 25, T.ROAD);
    fillRect(tiles, 10, 5, 10, 25, T.CURB);
    fillRect(tiles, 15, 5, 15, 25, T.CURB);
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
    fillRect(tiles, 11, 23, 14, 25, T.ROAD);
    var props = [];
    for (var i = 0; i < 8; i++) props.push({ type: 'palm', gx: 1 + (i % 2), gy: 5 + i * 2.4 });
    props.push({ type: 'lamp', gx: 10.2, gy: 7 }, { type: 'lamp', gx: 15.2, gy: 7 });
    props.push({ type: 'lamp', gx: 10.2, gy: 13 }, { type: 'lamp', gx: 15.2, gy: 13 });
    props.push({ type: 'lamp', gx: 10.2, gy: 19 }, { type: 'lamp', gx: 15.2, gy: 19 });
    props.push({ type: 'tree', gx: 9.2, gy: 12 }, { type: 'tree', gx: 16.2, gy: 18 });
    props.push({ type: 'bench', gx: 10.4, gy: 16.4 });
    return {
      key: 'bay', tiles: tiles, lots: lots, props: props, slots: [],
      portals: [{ gx: 12.5, gy: 24.2, to: 'market', ax: 12.5, ay: 3.4, zh: '前往 中心商业街', en: 'To Market Street' }],
      spawn: { gx: 12.5, gy: 18.5 },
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
      { type: 'planter', gx: 9.2, gy: 12.2 }, { type: 'planter', gx: 15.8, gy: 12.2 },
      { type: 'bench', gx: 11.2, gy: 14.4 }, { type: 'bench', gx: 13.8, gy: 14.4 },
      { type: 'tree', gx: 8.6, gy: 17.4 }, { type: 'tree', gx: 16.6, gy: 17.4 }
    ];
    return {
      key: 'market', tiles: tiles, lots: lots, props: props, slots: slots,
      portals: [
        { gx: 12.5, gy: 1.4, to: 'bay', ax: 12.5, ay: 22.4, zh: '前往 海景湾', en: 'To Ocean Bay' },
        { gx: 12.5, gy: 24.2, to: 'forest', ax: 12.5, ay: 3.4, zh: '前往 森林溪谷', en: 'To Forest Valley' }
      ],
      spawn: { gx: 12.5, gy: 18.2 },
      obstacles: [
        { gx: 12.5, gy: 12.2, r: 1.15 },
        { gx: 9.2, gy: 12.2, r: 0.45 },
        { gx: 15.8, gy: 12.2, r: 0.45 }
      ],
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
    var pines = [[1, 2], [9, 2], [16, 2], [24, 3], [1, 10], [9, 11], [16, 11], [24, 10],
      [1, 15], [9, 15], [16, 15], [24, 15], [1, 22], [9, 23], [16, 23], [24, 22],
      [5, 23], [20, 23], [0, 18], [25, 18]];
    pines.forEach(function (p) { props.push({ type: 'pine', gx: p[0], gy: p[1] }); });
    props.push({ type: 'birch', gx: 9.4, gy: 5 }, { type: 'birch', gx: 16.2, gy: 19 });
    props.push({ type: 'lamp', gx: 10.2, gy: 6 }, { type: 'lamp', gx: 15.2, gy: 20 });
    return {
      key: 'forest', tiles: tiles, lots: lots, props: props, slots: [],
      portals: [
        { gx: 12.5, gy: 1.4, to: 'market', ax: 12.5, ay: 22.4, zh: '前往 中心商业街', en: 'To Market Street' },
        { gx: 12.5, gy: 24.2, to: 'hill', ax: 12.5, ay: 3.4, zh: '前往 山顶花园', en: 'To Hill Garden' }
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
      { type: 'rail', gx: 12.5, gy: 2.4 },
      { type: 'lamp', gx: 10.2, gy: 7 }, { type: 'lamp', gx: 15.2, gy: 13 },
      { type: 'lamp', gx: 10.2, gy: 19 }, { type: 'bench', gx: 12.5, gy: 4.2 }
    ];
    return {
      key: 'hill', tiles: tiles, lots: lots, props: props, slots: [],
      portals: [{ gx: 12.5, gy: 24.2, to: 'forest', ax: 12.5, ay: 22.4, zh: '前往 森林溪谷', en: 'To Forest Valley' }],
      spawn: { gx: 12.5, gy: 6.5 },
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

  function fillDiamond(ctx, x, y, color) {
    diamond(ctx, x, y, TILE_W, TILE_H);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function tileColor(type, zone, gx, gy, tnow) {
    if (type === T.WATER) {
      var spark = 0.10 * Math.sin(tnow * 2.2 + gx * 0.7 + gy * 0.5);
      return 'rgb(' + Math.round(28 + spark * 30) + ',' + Math.round(156 + spark * 28) + ',' + Math.round(184 + spark * 18) + ')';
    }
    if (type === T.BOARD) return (gx + gy) % 2 ? '#d2ae74' : '#c49a5e';
    if (type === T.ROAD) return (gx + gy) % 2 ? '#d2b89a' : '#c4a888';
    if (type === T.CURB) return '#e4d2b6';
    if (type === T.PLAZA) return (gx + gy) % 2 ? '#dcc8ae' : '#d0b898';
    if (type === T.PATH) return '#cbb89a';
    if (type === T.BRIDGE) return '#a67c4a';
    if (type === T.TERRACE) return (gx + gy) % 2 ? '#8fbf78' : '#84b56e';
    if (type === T.LOT) return (gx + gy) % 2 ? '#7fbe6a' : '#74b460';
    if (type === T.SAND) return '#e6d3a3';
    if (type === T.WALL) return '#b7b1a4';
    if (type === T.DIRT) return '#c2a57a';
    if (zone === 'forest') return (gx + gy) % 2 ? '#5fa85a' : '#569e52';
    if (zone === 'hill') return (gx + gy) % 2 ? '#86c072' : '#7bb868';
    return (gx + gy) % 2 ? '#78c46a' : '#6eb860';
  }

  function drawTile(ctx, zone, gx, gy, tnow) {
    var p = gridToWorld(gx, gy);
    var type = mapOf(zone).tiles[gy][gx];
    fillDiamond(ctx, p.x, p.y, tileColor(type, zone, gx, gy, tnow));
    if (type === T.ROAD || type === T.PLAZA) {
      ctx.save();
      diamond(ctx, p.x, p.y, TILE_W - 2, TILE_H - 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(120,96,70,.22)';
      ctx.beginPath();
      ctx.ellipse(p.x - 9, p.y - 2, 6, 2.6, 0.4, 0, Math.PI * 2);
      ctx.ellipse(p.x + 8, p.y + 3, 5, 2.3, -0.3, 0, Math.PI * 2);
      ctx.ellipse(p.x + 1, p.y - 4, 4, 1.8, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,248,230,.28)';
      diamond(ctx, p.x, p.y, TILE_W - 6, TILE_H - 4);
      ctx.stroke();
    }
    if (type === T.WATER) {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.10 + 0.08 * Math.sin(tnow * 2.6 + gx + gy)) + ')';
      ctx.beginPath();
      ctx.ellipse(p.x + 4, p.y - 1, 8, 2.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (type === T.WATER) {
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.18 + 0.12 * Math.sin(tnow * 3 + gx)) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x - 10, p.y);
      ctx.quadraticCurveTo(p.x, p.y - 4, p.x + 10, p.y);
      ctx.stroke();
    }
    if (type === T.BOARD) {
      ctx.strokeStyle = 'rgba(90,60,30,.28)';
      ctx.beginPath();
      ctx.moveTo(p.x - 12, p.y);
      ctx.lineTo(p.x + 12, p.y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    diamond(ctx, p.x, p.y, TILE_W, TILE_H);
    ctx.stroke();
  }

  function shadow(ctx, x, y, rx, ry) {
    ctx.fillStyle = 'rgba(62,42,18,.22)';
    ctx.beginPath();
    ctx.ellipse(x + 10, y + 8, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function isoBox(ctx, gx, gy, w, d, h, left, right, top) {
    var a = gridToWorld(gx, gy);
    var b = gridToWorld(gx + w, gy);
    var c = gridToWorld(gx + w, gy + d);
    var e = gridToWorld(gx, gy + d);
    ctx.fillStyle = left;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y); ctx.lineTo(c.x, c.y); ctx.lineTo(c.x, c.y - h); ctx.lineTo(e.x, e.y - h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = right;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x, b.y - h); ctx.lineTo(c.x, c.y - h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - h); ctx.lineTo(b.x, b.y - h); ctx.lineTo(c.x, c.y - h); ctx.lineTo(e.x, e.y - h);
    ctx.closePath(); ctx.fill();
  }

  function roof(ctx, gx, gy, w, d, h, rise, color) {
    var a = gridToWorld(gx, gy);
    var b = gridToWorld(gx + w, gy);
    var c = gridToWorld(gx + w, gy + d);
    var e = gridToWorld(gx, gy + d);
    var peakL = gridToWorld(gx, gy + d / 2);
    var peakR = gridToWorld(gx + w, gy + d / 2);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - h); ctx.lineTo(c.x, c.y - h); ctx.lineTo(peakR.x, peakR.y - h - rise); ctx.lineTo(peakL.x, peakL.y - h - rise);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(color, -18);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - h); ctx.lineTo(b.x, b.y - h); ctx.lineTo(peakR.x, peakR.y - h - rise); ctx.lineTo(peakL.x, peakL.y - h - rise);
    ctx.closePath(); ctx.fill();
  }

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function drawFence(ctx, L) {
    ctx.strokeStyle = '#d8c7a4';
    ctx.lineWidth = 2;
    var pts = [
      gridToWorld(L.x0, L.y0), gridToWorld(L.x1, L.y0),
      gridToWorld(L.x1, L.y1), gridToWorld(L.x0, L.y1)
    ];
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y - 10);
    for (var i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y - 10);
    ctx.closePath();
    ctx.stroke();
  }

  function drawHouse(ctx, L, plot, zone, tnow) {
    var owned = !!(plot && plot.owner_id);
    var vip = !!(L.vip || (plot && plot.vip_prime));
    var cx = L.gx, cy = L.gy;
    var base = gridToWorld(cx, cy);
    shadow(ctx, base.x, base.y + 8, vip ? 52 : 38, vip ? 18 : 13);
    drawFence(ctx, L);
    var step = gridToWorld(L.gateGx, L.gateGy);
    fillDiamond(ctx, step.x, step.y, '#e2d0ae');
    isoBox(ctx, L.gateGx - 0.35, L.gateGy - 0.15, 0.7, 0.45, 4, '#cbb892', '#e8d7b4', '#f3e6cc');

    if (!owned) {
      if (vip) {
        isoBox(ctx, L.x0 + 1.3, L.y0 + 1.2, 2.8, 2.3, 16, '#f0dfb8', '#fff4dc', '#fffaf0');
        roof(ctx, L.x0 + 1.2, L.y0 + 1.1, 3.0, 2.5, 16, 12, '#d4a017');
        ctx.fillStyle = 'rgba(245,196,81,' + (0.14 + 0.1 * Math.sin(tnow * 3)) + ')';
        ctx.beginPath();
        ctx.ellipse(base.x, base.y - 8, 40, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        isoBox(ctx, L.x0 + 1.8, L.y0 + 1.6, 1.6, 1.4, 5, '#cbb892', '#e6d3ae', '#f0e2c4');
      }
      ctx.strokeStyle = 'rgba(90,70,40,.35)';
      ctx.setLineDash([4, 3]);
      var bp = gridToWorld(L.gx, L.gy);
      ctx.strokeRect(bp.x - 16, bp.y - 22, 32, 18);
      ctx.setLineDash([]);
      var sign = gridToWorld(L.gateGx, L.gateGy);
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(sign.x - 2, sign.y - 30, 4, 24);
      ctx.fillStyle = '#f6e7c1';
      ctx.fillRect(sign.x - 18, sign.y - 44, 36, 16);
      ctx.strokeStyle = '#8a5a2b';
      ctx.strokeRect(sign.x - 18, sign.y - 44, 36, 16);
      ctx.fillStyle = '#6b4423';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('待入住', sign.x, sign.y - 33);
      flower(ctx, L.x0 + 0.8, L.y1 - 0.6, '#f472b6');
      flower(ctx, L.x1 - 0.7, L.y1 - 0.8, '#fbbf24');
      benchMini(ctx, L.x0 + 1.2, L.y1 - 1.2);
      return;
    }

    var wallL = vip ? '#f4e4c4' : (zone === 'forest' ? '#c9a36e' : '#f3e2c8');
    var wallR = vip ? '#fff8ea' : (zone === 'forest' ? '#ddb984' : '#fff8ee');
    var roofC = vip ? '#c45138' : (zone === 'hill' ? '#b4533a' : zone === 'forest' ? '#8a5a32' : '#c96542');
    var hx = L.x0 + 1.15, hy = L.y0 + 1.05;
    var hw = vip ? 3.7 : 2.8, hd = vip ? 3.0 : 2.35;
    var h1 = vip ? 34 : 26;
    isoBox(ctx, hx, hy, hw, hd, h1, wallL, wallR, '#f7efe2');
    if (vip) {
      isoBox(ctx, hx + 0.28, hy + 0.22, hw - 0.56, hd - 0.44, h1 + 26, shade(wallL, -10), wallR, '#fffaf0');
      roof(ctx, hx + 0.12, hy + 0.08, hw - 0.24, hd - 0.16, h1 + 26, 18, roofC);
      var chim = gridToWorld(hx + hw * 0.75, hy + 0.4);
      ctx.fillStyle = '#b08968';
      ctx.fillRect(chim.x - 3, chim.y - h1 - 40, 7, 14);
      var gate = gridToWorld(L.gateGx, L.gateGy);
      ctx.strokeStyle = '#e0b84a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(gate.x, gate.y - 20, 14, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#e0b84a';
      ctx.fillRect(gate.x - 16, gate.y - 20, 3, 18);
      ctx.fillRect(gate.x + 13, gate.y - 20, 3, 18);
      ctx.fillStyle = 'rgba(245,196,81,' + (0.16 + 0.12 * Math.sin(tnow * 3)) + ')';
      ctx.beginPath();
      ctx.ellipse(base.x, base.y - 10, 46, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      fountainMini(ctx, L.x0 + 0.8, L.y1 - 0.9, tnow);
      drawTree(ctx, L.x1 - 0.7, L.y0 + 0.6, zone === 'hill' ? 'blossom' : 'palm');
    } else {
      roof(ctx, hx - 0.12, hy - 0.12, hw + 0.24, hd + 0.24, h1, 16, roofC);
      var chim2 = gridToWorld(hx + hw * 0.7, hy + 0.35);
      ctx.fillStyle = '#a67c52';
      ctx.fillRect(chim2.x - 3, chim2.y - h1 - 22, 6, 12);
    }
    var door = gridToWorld(hx + hw * 0.48, hy + hd);
    ctx.fillStyle = '#6b3f24';
    ctx.fillRect(door.x - 5, door.y - 18, 10, 16);
    ctx.fillStyle = '#f6e7c1';
    ctx.fillRect(door.x - 1, door.y - 10, 2, 2);
    ctx.fillStyle = '#7dd3fc';
    var win = gridToWorld(hx + hw, hy + hd * 0.42);
    ctx.fillRect(win.x - 6, win.y - h1 + 8, 8, 8);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(win.x - 6, win.y - h1 + 8, 8, 8);
    var win2 = gridToWorld(hx + 0.3, hy + hd * 0.55);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(win2.x - 4, win2.y - h1 + 10, 7, 7);
    flower(ctx, L.x0 + 0.6, L.y1 - 0.5, '#fb7185');
    flower(ctx, L.x1 - 0.6, L.y1 - 0.7, '#fbbf24');
    benchMini(ctx, L.x0 + 1.1, L.y1 - 1.1);
  }

  function flower(ctx, gx, gy, color) {
    var p = gridToWorld(gx, gy);
    ctx.fillStyle = '#3f8f3a';
    ctx.fillRect(p.x - 1, p.y - 8, 2, 8);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(p.x, p.y - 10, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  function benchMini(ctx, gx, gy) {
    var p = gridToWorld(gx, gy);
    ctx.fillStyle = '#8a5a32';
    ctx.fillRect(p.x - 8, p.y - 8, 16, 3);
    ctx.fillRect(p.x - 7, p.y - 5, 2, 5);
    ctx.fillRect(p.x + 5, p.y - 5, 2, 5);
  }
  function fountainMini(ctx, gx, gy, tnow) {
    var p = gridToWorld(gx, gy);
    ctx.fillStyle = '#d6d3cd';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#67d4ea';
    ctx.beginPath(); ctx.ellipse(p.x, p.y - 1, 7, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(186,230,253,.9)';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 2);
    ctx.quadraticCurveTo(p.x + 4, p.y - 14 - Math.sin(tnow * 6) * 2, p.x, p.y - 16);
    ctx.stroke();
  }

  function drawTree(ctx, gx, gy, kind) {
    var p = gridToWorld(gx, gy);
    shadow(ctx, p.x, p.y, 14, 6);
    ctx.fillStyle = '#7a4e28';
    ctx.fillRect(p.x - 2, p.y - 18, 4, 18);
    if (kind === 'pine') {
      ctx.fillStyle = '#2f7a45';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 46); ctx.lineTo(p.x + 14, p.y - 18); ctx.lineTo(p.x - 14, p.y - 18); ctx.fill();
      ctx.fillStyle = '#3b8f52';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 36); ctx.lineTo(p.x + 12, p.y - 14); ctx.lineTo(p.x - 12, p.y - 14); ctx.fill();
    } else if (kind === 'palm') {
      ctx.strokeStyle = '#2f9e62';
      ctx.lineWidth = 3;
      for (var i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 22);
        ctx.quadraticCurveTo(p.x + Math.cos(i) * 16, p.y - 30, p.x + Math.cos(i * 1.3) * 20, p.y - 16);
        ctx.stroke();
      }
    } else if (kind === 'blossom') {
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath(); ctx.arc(p.x, p.y - 26, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.arc(p.x - 6, p.y - 22, 8, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'cypress') {
      ctx.fillStyle = '#2f6b45';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 48); ctx.lineTo(p.x + 8, p.y - 8); ctx.lineTo(p.x - 8, p.y - 8); ctx.fill();
    } else if (kind === 'birch') {
      ctx.fillStyle = '#e8e4d8';
      ctx.fillRect(p.x - 2, p.y - 22, 4, 22);
      ctx.fillStyle = '#86c56a';
      ctx.beginPath(); ctx.arc(p.x, p.y - 28, 12, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#3f9a4a';
      ctx.beginPath(); ctx.arc(p.x, p.y - 26, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#57b35c';
      ctx.beginPath(); ctx.arc(p.x - 6, p.y - 22, 9, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawLamp(ctx, gx, gy) {
    var p = gridToWorld(gx, gy);
    shadow(ctx, p.x, p.y, 8, 3);
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(p.x - 1.5, p.y - 28, 3, 28);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(p.x, p.y - 30, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(253,230,138,.25)';
    ctx.beginPath(); ctx.arc(p.x, p.y - 30, 10, 0, Math.PI * 2); ctx.fill();
  }

  function drawFountain(ctx, gx, gy, tnow) {
    var p = gridToWorld(gx, gy);
    shadow(ctx, p.x, p.y + 4, 28, 12);
    ctx.fillStyle = '#d6d3cd';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#67d4ea';
    ctx.beginPath(); ctx.ellipse(p.x, p.y - 2, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e7e5e4';
    ctx.fillRect(p.x - 3, p.y - 22, 6, 18);
    ctx.strokeStyle = 'rgba(224,242,254,.95)';
    ctx.lineWidth = 2;
    var jet = 16 + Math.sin(tnow * 5) * 3;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 22);
    ctx.quadraticCurveTo(p.x + 8, p.y - 22 - jet, p.x + 2, p.y - 8);
    ctx.moveTo(p.x, p.y - 22);
    ctx.quadraticCurveTo(p.x - 8, p.y - 22 - jet, p.x - 2, p.y - 8);
    ctx.stroke();
  }

  function drawPublic(ctx, slot) {
    var p = gridToWorld(slot.gx, slot.gy);
    shadow(ctx, p.x, p.y, 28, 12);
    if (slot.soon) {
      isoBox(ctx, slot.gx - 1.2, slot.gy - 1.0, 2.4, 2.0, 10, '#c4b49a', '#ddd0b8', '#efe6d4');
      ctx.strokeStyle = '#a16207';
      ctx.strokeRect(p.x - 16, p.y - 28, 32, 18);
      return;
    }
    var roofC = slot.k === 'cafe' ? '#b4533a' : slot.k === 'shop' ? '#c2410c' : slot.k === 'learn' ? '#1d4ed8' : slot.k === 'arena' ? '#7c3aed' : '#15803d';
    isoBox(ctx, slot.gx - 1.6, slot.gy - 1.3, 3.2, 2.6, 30, '#efe4d0', '#fff7ea', '#f8f1e4');
    roof(ctx, slot.gx - 1.75, slot.gy - 1.45, 3.5, 2.9, 30, 14, roofC);
    var door = gridToWorld(slot.gx, slot.gy + 1.1);
    ctx.fillStyle = '#6b3f24';
    ctx.fillRect(door.x - 5, door.y - 16, 10, 14);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(door.x - 16, door.y - 26, 8, 8);
    ctx.fillRect(door.x + 8, door.y - 26, 8, 8);
  }

  function drawPortal(ctx, pt, tnow) {
    var p = gridToWorld(pt.gx, pt.gy);
    var pulse = 0.7 + 0.3 * Math.sin(tnow * 3.2);
    ctx.strokeStyle = 'rgba(125,211,252,' + pulse + ')';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 22, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 30, 15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(186,230,253,.55)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  var imgCache = {};
  function img(src) {
    if (!imgCache[src]) {
      var im = new Image();
      im.src = src;
      imgCache[src] = im;
    }
    return imgCache[src];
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
    var w = 52, h = 70;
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
      ctx.beginPath(); ctx.arc(p.x, p.y - 52, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = person.me ? '#38bdf8' : '#fb7185';
      ctx.fillRect(p.x - 8, p.y - 44, 16, 22);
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

  function drawProp(ctx, prop, tnow) {
    if (prop.type === 'lamp') drawLamp(ctx, prop.gx, prop.gy);
    else if (prop.type === 'fountain') drawFountain(ctx, prop.gx, prop.gy, tnow);
    else if (prop.type === 'bench') benchMini(ctx, prop.gx, prop.gy);
    else if (prop.type === 'planter') flower(ctx, prop.gx, prop.gy, '#fb7185');
    else if (prop.type === 'rail') {
      var p = gridToWorld(prop.gx, prop.gy);
      ctx.strokeStyle = '#d6d3cd';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p.x - 40, p.y - 10); ctx.lineTo(p.x + 40, p.y - 10); ctx.stroke();
    } else drawTree(ctx, prop.gx, prop.gy, prop.type);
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
    var zone = view.zone || 'bay';
    var map = mapOf(zone);
    var tnow = view.time || 0;
    ctx.fillStyle = map.sky;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(-view.camX, -view.camY);

    var gy, gx;
    for (gy = 0; gy < MAP_H; gy++) {
      for (gx = 0; gx < MAP_W; gx++) drawTile(ctx, zone, gx, gy, tnow);
    }

    var drawables = [];
    map.lots.forEach(function (L) {
      var plot = (view.plots || []).filter(function (p) { return p.plot_no === L.plot; })[0] || { plot_no: L.plot };
      drawables.push({ d: L.gx + L.gy + 0.2, kind: 'lot', L: L, plot: plot });
    });
    (map.slots || []).forEach(function (s) {
      drawables.push({ d: s.gx + s.gy, kind: 'slot', slot: s });
    });
    (map.props || []).forEach(function (pr) {
      drawables.push({ d: pr.gx + pr.gy, kind: 'prop', prop: pr });
    });
    (map.portals || []).forEach(function (pt) {
      drawables.push({ d: pt.gx + pt.gy - 0.4, kind: 'portal', pt: pt });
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

    ctx.fillStyle = 'rgba(255,214,140,.10)';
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

  global.TLIso = {
    TILE_W: TILE_W, TILE_H: TILE_H, MAP_W: MAP_W, MAP_H: MAP_H, T: T,
    MAPS: MAPS, mapOf: mapOf,
    isoToScreen: isoToScreen, screenToIso: screenToIso,
    gridToWorld: gridToWorld, worldToGrid: worldToGrid,
    worldOrigin: worldOrigin, worldSize: worldSize,
    isWalkable: isWalkable, nearestWalkable: nearestWalkable, astar: astar,
    tileAt: tileAt, hitTest: hitTest, lotByPlot: lotByPlot,
    render: render
  };
})(window);
