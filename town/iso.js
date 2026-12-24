/* TeamLingua 45° isometric modular town engine.
 * Unified isoToScreen / screenToIso, painter depth (gx+gy), HiDPI canvas.
 * Ground uses seamless WebP patterns; buildings and props use anchored sprites.
 * Every structure owns an exclusive tile footprint on a 40×40 occupancy grid.
 */
(function (global) {
  'use strict';

  var TILE_W = 56;
  var TILE_H = 28;
  var HW = TILE_W / 2;
  var HH = TILE_H / 2;
  var MAP_W = 40;
  var MAP_H = 40;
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

  var LAMP_SCALE = 0.196;
  var TREE_SCALE = 0.26;
  var PALM_SCALE = 0.24;
  var FOUNTAIN_SCALE = 0.34;
  var PORTAL_SCALE = 0.26;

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
    if (x0 > x1) { var tx = x0; x0 = x1; x1 = tx; }
    if (y0 > y1) { var ty = y0; y0 = y1; y1 = ty; }
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (inMap(x, y)) g[y][x] = v;
  }
  function setT(g, x, y, v) { if (inMap(x, y)) g[y][x] = v; }

  function lot(plot, x0, y0, x1, y1, gateGx, gateGy, apGx, apGy, vip, row) {
    return {
      plot: plot, x0: x0, y0: y0, x1: x1, y1: y1,
      w: x1 - x0 + 1, h: y1 - y0 + 1,
      gx: (x0 + x1) / 2, gy: (y0 + y1) / 2,
      gateGx: gateGx, gateGy: gateGy,
      approachGx: apGx, approachGy: apGy,
      vip: !!vip, row: row || ''
    };
  }

  function ribbon(kind, x0, y0, x1, y1) {
    return { kind: kind, x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  function carveLot(tiles, L) {
    fillRect(tiles, L.x0, L.y0, L.x1, L.y1, T.LOT);
  }

  function paintDrive(tiles, x0, y0, x1, y1) {
    fillRect(tiles, x0, y0, x1, y1, T.PATH);
  }

  function occupy(occ, x0, y0, x1, y1, id, errors) {
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        if (!inMap(x, y)) {
          errors.push(id + ' out of map at ' + x + ',' + y);
          continue;
        }
        if (occ[y][x] && occ[y][x] !== id) {
          errors.push(id + ' overlaps ' + occ[y][x] + ' at ' + x + ',' + y);
        }
        occ[y][x] = id;
      }
    }
  }

  function occupyPoint(occ, gx, gy, id, errors) {
    occupy(occ, Math.round(gx), Math.round(gy), Math.round(gx), Math.round(gy), id, errors);
  }

  function rectsGap(a, b) {
    var dx = 0, dy = 0;
    if (a.x1 < b.x0) dx = b.x0 - a.x1 - 1;
    else if (b.x1 < a.x0) dx = a.x0 - b.x1 - 1;
    else dx = -1;
    if (a.y1 < b.y0) dy = b.y0 - a.y1 - 1;
    else if (b.y1 < a.y0) dy = a.y0 - b.y1 - 1;
    else dy = -1;
    if (dx < 0 && dy < 0) return -1;
    if (dx < 0) return dy;
    if (dy < 0) return dx;
    return Math.max(dx, dy);
  }

  function finishMap(map) {
    var errors = [];
    var occ = makeGrid(null);
    var structs = [];
    var tiles = map.tiles;
    var i, L, s, pr, pt, x, y;

    (map.lots || []).forEach(function (lotItem) {
      var id = 'lot-' + lotItem.plot;
      occupy(occ, lotItem.x0, lotItem.y0, lotItem.x1, lotItem.y1, id, errors);
      structs.push({ id: id, kind: 'lot', x0: lotItem.x0, y0: lotItem.y0, x1: lotItem.x1, y1: lotItem.y1, gx: lotItem.gx, gy: lotItem.gy, vip: !!lotItem.vip, row: lotItem.row || '' });
      for (y = lotItem.y0; y <= lotItem.y1; y++) {
        for (x = lotItem.x0; x <= lotItem.x1; x++) {
          if (!inMap(x, y)) continue;
          var tt = tiles[y][x];
          if (tt === T.WATER || tt === T.BOARD) errors.push(id + ' overhangs water/promenade at ' + x + ',' + y);
        }
      }
      if (lotItem.x0 < 1 || lotItem.y0 < 1 || lotItem.x1 > MAP_W - 2 || lotItem.y1 > MAP_H - 2) {
        errors.push(id + ' too close to island edge');
      }
    });

    (map.slots || []).forEach(function (slot) {
      var id = 'slot-' + slot.k;
      occupy(occ, slot.x0, slot.y0, slot.x1, slot.y1, id, errors);
      structs.push({ id: id, kind: 'slot', x0: slot.x0, y0: slot.y0, x1: slot.x1, y1: slot.y1, gx: slot.gx, gy: slot.gy });
    });

    (map.props || []).forEach(function (prop, idx) {
      var id = prop.type + '-' + idx;
      var px = Math.round(prop.gx), py = Math.round(prop.gy);
      occupyPoint(occ, px, py, id, errors);
      structs.push({ id: id, kind: prop.type === 'fountain' ? 'fountain' : (prop.type === 'lamp' ? 'lamp' : 'tree'), x0: px, y0: py, x1: px, y1: py, gx: prop.gx, gy: prop.gy });
      if (inMap(px, py)) {
        var ground = tiles[py][px];
        if (ground === T.WATER) errors.push(id + ' sits on water');
        if (prop.type === 'lamp' && ground !== T.CURB && ground !== T.ROAD && ground !== T.PLAZA && ground !== T.PATH && ground !== T.BOARD) {
          errors.push(id + ' is not on a sidewalk curb');
        }
        if (prop.type !== 'lamp' && prop.type !== 'fountain' && (ground === T.ROAD || ground === T.PLAZA || ground === T.PATH || ground === T.LOT || ground === T.BRIDGE)) {
          errors.push(id + ' sits on road/lot');
        }
      }
    });

    (map.portals || []).forEach(function (portal, idx) {
      var id = 'portal-' + idx;
      var px = Math.round(portal.gx), py = Math.round(portal.gy);
      occupy(occ, px - 1, py, px + 1, py, id, errors);
      structs.push({ id: id, kind: 'portal', x0: px - 1, y0: py, x1: px + 1, y1: py, gx: portal.gx, gy: portal.gy });
    });

    var hard = structs.filter(function (st) {
      return st.kind === 'lot' || st.kind === 'slot' || st.kind === 'fountain' || st.kind === 'portal';
    });
    for (i = 0; i < hard.length; i++) {
      for (var j = i + 1; j < hard.length; j++) {
        var gap = rectsGap(hard[i], hard[j]);
        var rowTouch = hard[i].kind === 'lot' && hard[j].kind === 'lot' && !hard[i].vip && !hard[j].vip && hard[i].row && hard[i].row === hard[j].row && gap === 0;
        if (gap < 1 && !rowTouch) errors.push(hard[i].id + ' needs 1-tile buffer from ' + hard[j].id + ' (gap ' + gap + ')');
      }
    }

    structs.forEach(function (st) {
      if (st.kind !== 'lamp' && st.kind !== 'tree') return;
      hard.forEach(function (h) {
        if (st.x0 >= h.x0 && st.x0 <= h.x1 && st.y0 >= h.y0 && st.y0 <= h.y1) {
          errors.push(st.id + ' sits inside ' + h.id);
        }
      });
    });

    map.occ = occ;
    map.structs = structs;
    map.layoutErrors = errors;
    if (errors.length && global.console) console.warn('[town layout ' + map.key + ']', errors);
    return map;
  }

  function buildBay() {
    var tiles = makeGrid(T.WATER);
    fillRect(tiles, 2, 2, 37, 37, T.GRASS);
    fillRect(tiles, 2, 2, 37, 2, T.BOARD);
    fillRect(tiles, 2, 37, 37, 37, T.BOARD);
    fillRect(tiles, 2, 2, 2, 37, T.BOARD);
    fillRect(tiles, 37, 2, 37, 37, T.BOARD);
    fillRect(tiles, 3, 3, 36, 3, T.WALL);
    fillRect(tiles, 3, 36, 36, 36, T.WALL);
    fillRect(tiles, 3, 4, 3, 35, T.WALL);
    fillRect(tiles, 36, 4, 36, 35, T.WALL);
    fillRect(tiles, 4, 5, 35, 6, T.ROAD);
    fillRect(tiles, 4, 7, 35, 7, T.CURB);
    fillRect(tiles, 4, 8, 15, 8, T.BOARD);
    fillRect(tiles, 23, 8, 34, 8, T.BOARD);
    fillRect(tiles, 18, 5, 20, 35, T.ROAD);
    fillRect(tiles, 17, 7, 17, 35, T.CURB);
    fillRect(tiles, 21, 7, 21, 35, T.CURB);
    fillRect(tiles, 4, 20, 35, 20, T.ROAD);
    fillRect(tiles, 4, 21, 16, 21, T.CURB);
    fillRect(tiles, 22, 21, 35, 21, T.CURB);
    fillRect(tiles, 4, 35, 35, 35, T.ROAD);
    fillRect(tiles, 4, 34, 16, 34, T.CURB);
    fillRect(tiles, 22, 34, 35, 34, T.CURB);

    var lots = [
      lot(1, 4, 9, 15, 17, 9.5, 9, 9.5, 7, true),
      lot(2, 23, 9, 34, 17, 28.5, 9, 28.5, 7, true),
      lot(3, 10, 22, 15, 27, 15, 24.5, 17, 24.5, false, 'bay-west'),
      lot(5, 10, 28, 15, 33, 15, 30.5, 17, 30.5, false, 'bay-west'),
      lot(4, 23, 22, 28, 27, 23, 24.5, 21, 24.5, false, 'bay-east'),
      lot(6, 23, 28, 28, 33, 23, 30.5, 21, 30.5, false, 'bay-east')
    ];
    lots.forEach(function (L) { carveLot(tiles, L); });
    paintDrive(tiles, 9, 8, 10, 8);
    paintDrive(tiles, 28, 8, 29, 8);
    paintDrive(tiles, 16, 22, 17, 33);
    paintDrive(tiles, 21, 22, 22, 33);
    setT(tiles, 9, 7, T.PATH); setT(tiles, 10, 7, T.PATH);
    setT(tiles, 28, 7, T.PATH); setT(tiles, 29, 7, T.PATH);

    var ribbons = [
      ribbon('board', 2, 2, 37, 2), ribbon('board', 2, 37, 37, 37),
      ribbon('board', 2, 2, 2, 37), ribbon('board', 37, 2, 37, 37),
      ribbon('wall', 3, 3, 36, 3), ribbon('wall', 3, 36, 36, 36),
      ribbon('wall', 3, 4, 3, 35), ribbon('wall', 36, 4, 36, 35),
      ribbon('curb', 4, 4, 35, 7), ribbon('road', 4, 5, 35, 6),
      ribbon('board', 4, 8, 15, 8), ribbon('board', 23, 8, 34, 8),
      ribbon('curb', 17, 7, 21, 35), ribbon('road', 18, 7, 20, 35),
      ribbon('road', 4, 20, 35, 20), ribbon('curb', 4, 21, 16, 21), ribbon('curb', 22, 21, 35, 21),
      ribbon('road', 4, 35, 35, 35), ribbon('curb', 4, 34, 16, 34), ribbon('curb', 22, 34, 35, 34),
      ribbon('path', 9, 7, 10, 8), ribbon('path', 28, 7, 29, 8),
      ribbon('path', 16, 22, 17, 33), ribbon('path', 21, 22, 22, 33)
    ];

    var props = [];
    [[6.2, 3.4], [12.4, 3.4], [18.8, 3.4], [25.2, 3.4], [31.6, 3.4],
      [3.4, 12.2], [3.4, 24.4], [36.4, 12.2], [36.4, 24.4],
      [6.4, 36.4], [14.2, 36.4], [25.4, 36.4], [33.2, 36.4]].forEach(function (p) {
      props.push({ type: 'palm', gx: p[0], gy: p[1] });
    });
    [[16.2, 18.6], [22.6, 18.6], [7.4, 31.6], [32.4, 31.6]].forEach(function (p) {
      props.push({ type: 'cypress', gx: p[0], gy: p[1] });
    });
    [[17, 18], [17, 19], [17, 34], [21, 34], [17, 35], [21, 35]].forEach(function (p) {
      props.push({ type: 'lamp', gx: p[0], gy: p[1] });
    });

    return finishMap({
      key: 'bay', tiles: tiles, lots: lots, props: props, slots: [], ribbons: ribbons,
      portals: [{ gx: 19, gy: 33.4, to: 'market', ax: 19, ay: 4.4, zh: '中心商业街', en: 'Market Street' }],
      spawn: { gx: 19, gy: 14.2 },
      obstacles: [],
      sky: '#7ec8e3', sea: true,
      island: { x0: 2, y0: 2, x1: 37, y1: 37 }
    });
  }

  function buildMarket() {
    var tiles = makeGrid(T.GRASS);
    fillRect(tiles, 18, 2, 20, 37, T.ROAD);
    fillRect(tiles, 17, 2, 17, 37, T.CURB);
    fillRect(tiles, 21, 2, 21, 37, T.CURB);
    fillRect(tiles, 11, 3, 12, 36, T.ROAD);
    fillRect(tiles, 10, 3, 10, 36, T.CURB);
    fillRect(tiles, 13, 3, 13, 36, T.CURB);
    fillRect(tiles, 27, 3, 28, 36, T.ROAD);
    fillRect(tiles, 26, 3, 26, 36, T.CURB);
    fillRect(tiles, 29, 3, 29, 36, T.CURB);
    fillRect(tiles, 11, 16, 28, 17, T.ROAD);
    fillRect(tiles, 11, 26, 28, 27, T.ROAD);
    fillRect(tiles, 18, 19, 22, 24, T.PLAZA);
    fillRect(tiles, 17, 19, 17, 24, T.CURB);
    fillRect(tiles, 23, 19, 23, 24, T.CURB);

    var lots = [
      lot(7, 3, 3, 8, 8, 8, 5.5, 11, 5.5, false, 'mkt-west'),
      lot(9, 3, 9, 8, 14, 8, 11.5, 11, 11.5, false, 'mkt-west'),
      lot(11, 3, 29, 8, 35, 8, 32, 11, 32, false, 'mkt-west2'),
      lot(8, 31, 3, 36, 8, 31, 5.5, 28, 5.5, false, 'mkt-east'),
      lot(10, 31, 9, 36, 14, 31, 11.5, 28, 11.5, false, 'mkt-east'),
      lot(12, 31, 29, 36, 35, 31, 32, 28, 32, false, 'mkt-east2')
    ];
    lots.forEach(function (L) { carveLot(tiles, L); });
    paintDrive(tiles, 9, 3, 10, 14);
    paintDrive(tiles, 9, 31, 10, 32);
    paintDrive(tiles, 29, 3, 30, 14);
    paintDrive(tiles, 29, 31, 30, 32);

    var slots = [
      { k: 'learn', zh: '职业学习中心', x0: 22, y0: 4, x1: 25, y1: 10, gx: 23.5, gy: 7.1, agx: 21, agy: 7.1 },
      { k: 'cafe', zh: 'Qiqi 语言咖啡馆', x0: 14, y0: 19, x1: 16, y1: 23, gx: 15, gy: 21.1, agx: 12, agy: 21 },
      { k: 'shop', zh: '小镇商店', x0: 23, y0: 19, x1: 25, y1: 23, gx: 24, gy: 21.1, agx: 27, agy: 21 },
      { k: 'arena', zh: '英语擂台', x0: 14, y0: 29, x1: 15, y1: 33, gx: 14.5, gy: 31.1, agx: 12, agy: 31 },
      { k: 'park', zh: '宠物公园', x0: 24, y0: 29, x1: 25, y1: 33, gx: 24.5, gy: 31.1, agx: 27, agy: 31 },
      { k: 'reserve_a', zh: '预留地块', x0: 22, y0: 29, x1: 22, y1: 34, gx: 22, gy: 31.6, agx: 21, agy: 31.2, soon: true }
    ];
    slots.forEach(function (s) { fillRect(tiles, s.x0, s.y0, s.x1, s.y1, T.LOT); });
    paintDrive(tiles, 21, 7, 21, 7);
    paintDrive(tiles, 13, 21, 13, 21);
    paintDrive(tiles, 26, 21, 26, 21);
    paintDrive(tiles, 13, 31, 13, 31);
    paintDrive(tiles, 26, 31, 26, 31);
    paintDrive(tiles, 19, 27, 19, 28);

    var ribbons = [
      ribbon('curb', 17, 2, 21, 37), ribbon('road', 18, 2, 20, 37),
      ribbon('curb', 10, 3, 13, 36), ribbon('road', 11, 3, 12, 36),
      ribbon('curb', 26, 3, 29, 36), ribbon('road', 27, 3, 28, 36),
      ribbon('road', 11, 16, 28, 17), ribbon('road', 11, 26, 28, 27),
      ribbon('curb', 17, 19, 23, 24), ribbon('plaza', 18, 19, 22, 24),
      ribbon('path', 21, 7, 21, 7), ribbon('path', 19, 27, 19, 28),
      ribbon('path', 9, 3, 10, 14), ribbon('path', 9, 31, 10, 32),
      ribbon('path', 29, 3, 30, 14), ribbon('path', 29, 31, 30, 32)
    ];

    var props = [
      { type: 'fountain', gx: 19, gy: 21.4 },
      { type: 'lamp', gx: 17, gy: 12 }, { type: 'lamp', gx: 21, gy: 12 },
      { type: 'lamp', gx: 17, gy: 15 }, { type: 'lamp', gx: 21, gy: 14 },
      { type: 'lamp', gx: 10, gy: 16 }, { type: 'lamp', gx: 29, gy: 16 },
      { type: 'lamp', gx: 17, gy: 35 }, { type: 'lamp', gx: 21, gy: 35 },
      { type: 'lamp', gx: 10, gy: 36.4 }, { type: 'lamp', gx: 29, gy: 36.4 },
      { type: 'cypress', gx: 1.4, gy: 2.2 }, { type: 'cypress', gx: 38.4, gy: 2.2 },
      { type: 'cypress', gx: 1.4, gy: 36.6 }, { type: 'cypress', gx: 38.4, gy: 36.6 },
      { type: 'blossom', gx: 14.4, gy: 12.4 }, { type: 'blossom', gx: 24.6, gy: 12.4 },
      { type: 'blossom', gx: 14.4, gy: 35.4 }, { type: 'blossom', gx: 24.6, gy: 35.4 },
      { type: 'cypress', gx: 14.6, gy: 14.6 }, { type: 'cypress', gx: 24.4, gy: 14.6 }
    ];

    return finishMap({
      key: 'market', tiles: tiles, lots: lots, props: props, slots: slots, ribbons: ribbons,
      portals: [
        { gx: 19, gy: 2.4, to: 'bay', ax: 19, ay: 31.6, zh: '海景湾', en: 'Ocean Bay' },
        { gx: 19, gy: 36.4, to: 'forest', ax: 19, ay: 4.4, zh: '森林溪谷', en: 'Forest Valley' }
      ],
      spawn: { gx: 19, gy: 18.2 },
      obstacles: [{ gx: 19, gy: 21.4, r: 1.2 }],
      sky: '#8ecae0', sea: false,
      island: { x0: 0, y0: 0, x1: 39, y1: 39 }
    });
  }

  function buildForest() {
    var tiles = makeGrid(T.GRASS);
    fillRect(tiles, 18, 2, 20, 37, T.ROAD);
    fillRect(tiles, 17, 2, 17, 37, T.CURB);
    fillRect(tiles, 21, 2, 21, 37, T.CURB);
    fillRect(tiles, 3, 19, 36, 21, T.WATER);
    fillRect(tiles, 3, 18, 36, 18, T.SAND);
    fillRect(tiles, 3, 22, 36, 22, T.SAND);
    fillRect(tiles, 17, 18, 21, 22, T.BRIDGE);
    fillRect(tiles, 18, 19, 20, 21, T.BRIDGE);

    var lots = [
      lot(13, 10, 4, 15, 9, 15, 6.5, 17, 6.5, false, 'fst-west'),
      lot(15, 10, 10, 15, 15, 15, 12.5, 17, 12.5, false, 'fst-west'),
      lot(17, 10, 25, 15, 31, 15, 28, 17, 28, false, 'fst-west2'),
      lot(14, 23, 4, 28, 9, 23, 6.5, 21, 6.5, false, 'fst-east'),
      lot(16, 23, 10, 28, 15, 23, 12.5, 21, 12.5, false, 'fst-east'),
      lot(18, 23, 25, 28, 31, 23, 28, 21, 28, false, 'fst-east2')
    ];
    lots.forEach(function (L) { carveLot(tiles, L); });
    paintDrive(tiles, 16, 4, 17, 15);
    paintDrive(tiles, 21, 4, 22, 15);
    paintDrive(tiles, 16, 28, 17, 29);
    paintDrive(tiles, 21, 28, 22, 29);

    var ribbons = [
      ribbon('curb', 17, 2, 21, 37), ribbon('road', 18, 2, 20, 37),
      ribbon('bank', 3, 18, 36, 18), ribbon('water', 3, 19, 36, 21), ribbon('bank', 3, 22, 36, 22),
      ribbon('bridge', 17, 18, 21, 22),
      ribbon('path', 16, 4, 17, 15), ribbon('path', 21, 4, 22, 15),
      ribbon('path', 16, 28, 17, 29), ribbon('path', 21, 28, 22, 29)
    ];

    var props = [];
    [[2.2, 2.4], [6.4, 3.2], [32.6, 3.2], [37.4, 2.6],
      [2.4, 12.2], [6.6, 16.4], [32.4, 16.4], [37.2, 12.4],
      [2.4, 23.6], [6.6, 23.8], [32.4, 23.8], [37.2, 23.6],
      [2.2, 34.4], [6.4, 35.2], [32.6, 35.2], [37.4, 34.4],
      [3.4, 8.2], [36.2, 8.2], [3.4, 28.4], [36.2, 28.4],
      [7.2, 17.2], [31.6, 17.2], [7.2, 23.4], [31.6, 23.4]].forEach(function (p) {
      props.push({ type: 'pine', gx: p[0], gy: p[1] });
    });
    props.push({ type: 'lamp', gx: 17, gy: 16 }, { type: 'lamp', gx: 17, gy: 17 });
    props.push({ type: 'lamp', gx: 21, gy: 17 }, { type: 'lamp', gx: 17, gy: 33 });
    props.push({ type: 'lamp', gx: 17, gy: 34 }, { type: 'lamp', gx: 21, gy: 34 });

    return finishMap({
      key: 'forest', tiles: tiles, lots: lots, props: props, slots: [], ribbons: ribbons,
      portals: [
        { gx: 19, gy: 2.4, to: 'market', ax: 19, ay: 34.6, zh: '中心商业街', en: 'Market Street' },
        { gx: 19, gy: 36.4, to: 'hill', ax: 19, ay: 34.4, zh: '山顶花园', en: 'Hill Garden' }
      ],
      spawn: { gx: 19, gy: 14.2 },
      obstacles: [],
      sky: '#7fb7a4', sea: false,
      island: { x0: 0, y0: 0, x1: 39, y1: 39 },
      brook: { x0: 3, y0: 19, x1: 36, y1: 21 }
    });
  }

  function buildHill() {
    var tiles = makeGrid(T.TERRACE);
    fillRect(tiles, 0, 0, MAP_W - 1, 1, T.WALL);
    fillRect(tiles, 0, 38, MAP_W - 1, 39, T.WALL);
    fillRect(tiles, 0, 2, 1, 37, T.WALL);
    fillRect(tiles, 38, 2, 39, 37, T.WALL);
    fillRect(tiles, 18, 2, 20, 37, T.ROAD);
    fillRect(tiles, 17, 2, 17, 37, T.CURB);
    fillRect(tiles, 21, 2, 21, 37, T.CURB);
    fillRect(tiles, 4, 16, 35, 16, T.ROAD);
    fillRect(tiles, 4, 17, 16, 17, T.CURB);
    fillRect(tiles, 22, 17, 35, 17, T.CURB);
    fillRect(tiles, 4, 32, 35, 32, T.ROAD);
    fillRect(tiles, 4, 31, 16, 31, T.CURB);
    fillRect(tiles, 22, 31, 35, 31, T.CURB);

    var lots = [
      lot(23, 3, 3, 15, 13, 15, 8, 17, 8, true),
      lot(24, 23, 3, 35, 13, 23, 8, 21, 8, true),
      lot(19, 10, 18, 15, 23, 15, 20.5, 17, 20.5, false, 'hill-west'),
      lot(21, 10, 24, 15, 29, 15, 26.5, 17, 26.5, false, 'hill-west'),
      lot(20, 23, 18, 28, 23, 23, 20.5, 21, 20.5, false, 'hill-east'),
      lot(22, 23, 24, 28, 29, 23, 26.5, 21, 26.5, false, 'hill-east')
    ];
    lots.forEach(function (L) { carveLot(tiles, L); });
    paintDrive(tiles, 16, 8, 17, 8);
    paintDrive(tiles, 21, 8, 22, 8);
    paintDrive(tiles, 16, 18, 17, 29);
    paintDrive(tiles, 21, 18, 22, 29);

    var ribbons = [
      ribbon('wall', 0, 0, 39, 1), ribbon('wall', 0, 38, 39, 39),
      ribbon('wall', 0, 2, 1, 37), ribbon('wall', 38, 2, 39, 37),
      ribbon('curb', 17, 2, 21, 37), ribbon('road', 18, 2, 20, 37),
      ribbon('road', 4, 16, 35, 16), ribbon('curb', 4, 17, 16, 17), ribbon('curb', 22, 17, 35, 17),
      ribbon('road', 4, 32, 35, 32), ribbon('curb', 4, 31, 16, 31), ribbon('curb', 22, 31, 35, 31),
      ribbon('path', 16, 8, 17, 8), ribbon('path', 21, 8, 22, 8),
      ribbon('path', 16, 18, 17, 29), ribbon('path', 21, 18, 22, 29)
    ];

    var props = [];
    [[16.2, 14.6], [22.6, 14.6], [8.2, 26.4], [31.6, 26.4],
      [16.2, 34.4], [22.6, 34.4], [2.4, 15.2], [37.4, 15.2],
      [2.4, 26.2], [37.4, 26.2], [2.4, 34.4], [37.4, 34.4],
      [8.2, 35.4], [31.4, 35.4], [2.5, 2.4], [37.4, 2.4]].forEach(function (p) {
      props.push({ type: 'blossom', gx: p[0], gy: p[1] });
    });
    [[2.4, 20.2], [37.4, 20.2], [2.4, 29.2], [37.4, 29.2],
      [12.4, 35.4], [27.4, 35.4]].forEach(function (p) {
      props.push({ type: 'cypress', gx: p[0], gy: p[1] });
    });
    props.push({ type: 'lamp', gx: 17, gy: 14 }, { type: 'lamp', gx: 17, gy: 16 });
    props.push({ type: 'lamp', gx: 17, gy: 33 }, { type: 'lamp', gx: 21, gy: 33 });
    props.push({ type: 'lamp', gx: 17, gy: 35 }, { type: 'lamp', gx: 21, gy: 35 });

    return finishMap({
      key: 'hill', tiles: tiles, lots: lots, props: props, slots: [], ribbons: ribbons,
      portals: [{ gx: 19, gy: 36.4, to: 'forest', ax: 19, ay: 34.6, zh: '森林溪谷', en: 'Forest Valley' }],
      spawn: { gx: 19, gy: 18.2 },
      obstacles: [],
      sky: '#9ec9e8', sea: false,
      island: { x0: 0, y0: 0, x1: 39, y1: 39 }
    });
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
    for (var r = 1; r <= 20; r++) {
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

  function isoRectPath(ctx, x0, y0, x1, y1, pad) {
    pad = pad || 0;
    var n = gridToWorld(x0 - 0.5 - pad, y0 - 0.5 - pad);
    var e = gridToWorld(x1 + 0.5 + pad, y0 - 0.5 - pad);
    var s = gridToWorld(x1 + 0.5 + pad, y1 + 0.5 + pad);
    var w = gridToWorld(x0 - 0.5 - pad, y1 + 0.5 + pad);
    ctx.beginPath();
    ctx.moveTo(n.x, n.y);
    ctx.lineTo(e.x, e.y);
    ctx.lineTo(s.x, s.y);
    ctx.lineTo(w.x, w.y);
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

  function measureFence(im) {
    var w = im.naturalWidth || im.width;
    var h = im.naturalHeight || im.height;
    if (!w || !h) return null;
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');
    var px;
    try {
      ctx.drawImage(im, 0, 0);
      px = ctx.getImageData(0, 0, w, h).data;
    } catch (_) {
      return null;
    }
    var bestW = 0, eqY = 0, eqL = 0, eqR = 0, botY = 0;
    for (var y = 0; y < h; y++) {
      var minx = w, maxx = -1;
      for (var x = 0; x < w; x++) {
        if (px[(y * w + x) * 4 + 3] < 24) continue;
        if (x < minx) minx = x;
        if (x > maxx) maxx = x;
      }
      if (maxx < 0) continue;
      var rw = maxx - minx + 1;
      if (rw >= 8) botY = y;
      if (rw > bestW) {
        bestW = rw;
        eqY = y;
        eqL = minx;
        eqR = maxx;
      }
    }
    if (bestW < 8) return null;
    var half = Math.max(8, botY - eqY);
    return {
      cx: (eqL + eqR) / 2,
      cy: eqY,
      w: bestW,
      h: half * 2,
      top: Math.max(0, eqY - half),
      bot: botY
    };
  }

  function tintEmptyPlot(im) {
    var c = document.createElement('canvas');
    c.width = im.naturalWidth;
    c.height = im.naturalHeight;
    var x = c.getContext('2d');
    x.drawImage(im, 0, 0);
    try {
      var data = x.getImageData(0, 0, c.width, c.height);
      var px = data.data;
      for (var i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 18) continue;
        var r = px[i], g = px[i + 1], b = px[i + 2];
        if (g > r + 12 && g > b + 8) {
          px[i] = Math.round(r * 0.70 + 34);
          px[i + 1] = Math.round(g * 0.74 + 22);
          px[i + 2] = Math.round(b * 0.62 + 10);
        }
      }
      x.putImageData(data, 0, 0);
    } catch (_) {}
    return c;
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
          assetImages[a.name] = a.name === 'plot-empty' ? tintEmptyPlot(im) : im;
          if (a.category === 'residential') assetMeta[a.name].fence = measureFence(assetImages[a.name]);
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

  function ensurePatterns(ctx) {
    if (patterns.cobble) return;
    function pat(name, scale) {
      var im = assetImages[name];
      if (!im) return null;
      var p = ctx.createPattern(im, 'repeat');
      if (p && p.setTransform && global.DOMMatrix) p._tlScale = scale;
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

  function fillRibbon(ctx, rb, pattern, tnow, water, tint) {
    ctx.save();
    isoRectPath(ctx, rb.x0, rb.y0, rb.x1, rb.y1, rb.pad || 0);
    ctx.clip();
    if (applyPattern(ctx, pattern, tnow, !!water)) {
      var a = gridToWorld(rb.x0 - 2, rb.y0 - 2);
      var b = gridToWorld(rb.x1 + 2, rb.y1 + 2);
      ctx.fillRect(Math.min(a.x, b.x) - 80, Math.min(a.y, b.y) - 80, Math.abs(b.x - a.x) + 200, Math.abs(b.y - a.y) + 200);
    } else {
      ctx.fillStyle = water ? '#3aa0c8' : '#cbb892';
      ctx.fill();
    }
    if (tint) {
      ctx.fillStyle = tint;
      isoRectPath(ctx, rb.x0, rb.y0, rb.x1, rb.y1, rb.pad || 0);
      ctx.fill();
    }
    ctx.restore();
  }

  function strokeRibbon(ctx, rb, color, width, pad) {
    ctx.save();
    isoRectPath(ctx, rb.x0, rb.y0, rb.x1, rb.y1, pad || 0);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawAO(ctx, x0, y0, x1, y1) {
    ctx.save();
    isoRectPath(ctx, x0, y0, x1, y1, 0.18);
    ctx.fillStyle = 'rgba(62,42,18,.16)';
    ctx.fill();
    ctx.restore();
  }

  function drawRowBlocks(ctx, map, tnow) {
    var groups = {};
    (map.lots || []).forEach(function (L) {
      if (!L.row || L.vip) return;
      var g = groups[L.row];
      if (!g) groups[L.row] = { x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1, n: 1 };
      else {
        g.x0 = Math.min(g.x0, L.x0); g.y0 = Math.min(g.y0, L.y0);
        g.x1 = Math.max(g.x1, L.x1); g.y1 = Math.max(g.y1, L.y1);
        g.n += 1;
      }
    });
    Object.keys(groups).forEach(function (key) {
      var g = groups[key];
      if (g.n < 2) return;
      ctx.save();
      isoRectPath(ctx, g.x0, g.y0, g.x1, g.y1, 0.02);
      ctx.clip();
      if (applyPattern(ctx, patterns.grass, tnow, false)) {
        var p = gridToWorld((g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2);
        ctx.fillRect(p.x - 280, p.y - 180, 560, 360);
      }
      ctx.fillStyle = 'rgba(86,122,52,.16)';
      ctx.fill();
      ctx.restore();
      ctx.save();
      isoRectPath(ctx, g.x0, g.y0, g.x1, g.y1, 0.04);
      ctx.strokeStyle = 'rgba(236,232,214,.55)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawLandscaping(ctx, zone) {
    var spots = {
      bay: [[12.2, 8.2], [18.6, 8.2], [12.2, 15.4], [18.6, 15.4], [12.2, 22.4], [18.6, 22.4], [6.2, 15.4], [24.6, 15.4]],
      market: [[11.2, 10.4], [19.6, 10.4], [11.2, 18.4], [19.6, 18.4], [11.2, 26.4], [19.6, 26.4], [6.2, 10.2], [25.6, 10.2]],
      forest: [[11.4, 9.2], [19.4, 9.2], [11.4, 14.2], [19.4, 14.2], [11.4, 19.4], [19.4, 19.4], [11.4, 26.4], [19.4, 26.4]],
      hill: [[12.2, 10.6], [18.8, 10.6], [12.2, 17.6], [18.8, 17.6], [12.2, 24.6], [18.8, 24.6], [6.4, 10.6], [25.2, 10.6]]
    };
    (spots[zone] || []).forEach(function (p, i) {
      if (tileAt(zone, p[0], p[1]) === T.LOT || tileAt(zone, p[0], p[1]) === T.ROAD) return;
      var w = gridToWorld(p[0], p[1]);
      ctx.fillStyle = i % 2 ? 'rgba(214,92,122,.55)' : 'rgba(232,196,74,.55)';
      ctx.beginPath();
      ctx.ellipse(w.x, w.y, 7, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(72,112,52,.45)';
      ctx.beginPath();
      ctx.ellipse(w.x + 8, w.y + 2, 9, 3.4, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawGround(ctx, zone, tnow, view) {
    var map = mapOf(zone);
    var island = map.island || { x0: 0, y0: 0, x1: MAP_W - 1, y1: MAP_H - 1 };
    ctx.save();
    isoRectPath(ctx, island.x0, island.y0, island.x1, island.y1, 0);
    ctx.clip();
    if (applyPattern(ctx, patterns.grass, tnow, false)) {
      ctx.fillRect(view.camX - 48, view.camY - 48, view.w + 96, view.h + 96);
    }
    ctx.fillStyle = zone === 'hill' ? 'rgba(168,132,72,.10)' : 'rgba(92,118,48,.16)';
    ctx.fillRect(view.camX - 48, view.camY - 48, view.w + 96, view.h + 96);
    ctx.restore();

    (map.ribbons || []).forEach(function (rb) {
      if (rb.kind === 'bank') {
        fillRibbon(ctx, { x0: rb.x0, y0: rb.y0 - 0.18, x1: rb.x1, y1: rb.y1 + 0.18 }, patterns.grass, tnow, false, 'rgba(62,96,52,.62)');
        strokeRibbon(ctx, rb, 'rgba(74,98,58,.62)', 3.0, 0);
      }
    });
    (map.ribbons || []).forEach(function (rb) {
      if (rb.kind === 'water') {
        ctx.save();
        isoRectPath(ctx, rb.x0, rb.y0, rb.x1, rb.y1, 0);
        ctx.fillStyle = '#245862';
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = 0.38;
        fillRibbon(ctx, rb, patterns.brook || patterns.water, tnow, true, 'rgba(12,42,50,.55)');
        ctx.restore();
        strokeRibbon(ctx, rb, 'rgba(78,108,64,.72)', 3.6, 0);
      }
    });
    (map.ribbons || []).forEach(function (rb) {
      if (rb.kind === 'wall') {
        fillRibbon(ctx, rb, patterns.cobble, tnow, false, 'rgba(150,124,86,.28)');
        strokeRibbon(ctx, rb, 'rgba(120,96,64,.55)', 2.0, 0);
      }
    });
    (map.ribbons || []).forEach(function (rb) {
      if (rb.kind === 'board') {
        fillRibbon(ctx, { x0: rb.x0, y0: rb.y0, x1: rb.x1, y1: rb.y1, pad: 0.08 }, patterns.board, tnow, false, null);
        strokeRibbon(ctx, rb, 'rgba(120,86,48,.55)', 2.2, 0);
      }
    });
    (map.ribbons || []).forEach(function (rb) {
      if (rb.kind === 'curb') {
        fillRibbon(ctx, rb, patterns.cobble, tnow, false, 'rgba(232,214,176,.28)');
        strokeRibbon(ctx, rb, 'rgba(214,186,138,.82)', 2.4, 0);
      }
    });
    (map.ribbons || []).forEach(function (rb) {
      if (rb.kind === 'road' || rb.kind === 'plaza' || rb.kind === 'path') {
        fillRibbon(ctx, rb, patterns.cobble, tnow, false, rb.kind === 'plaza' ? 'rgba(255,236,190,.10)' : null);
        strokeRibbon(ctx, rb, 'rgba(255,244,220,.28)', 1.2, 0);
      }
    });
    (map.ribbons || []).forEach(function (rb) {
      if (rb.kind === 'bridge') {
        fillRibbon(ctx, { x0: rb.x0, y0: rb.y0, x1: rb.x1, y1: rb.y1, pad: 0.12 }, patterns.board, tnow, false, 'rgba(120,82,42,.18)');
        strokeRibbon(ctx, rb, 'rgba(120,86,48,.72)', 2.6, 0);
      }
    });
    if (zone === 'forest') drawBridgeRails(ctx, map);

    drawRowBlocks(ctx, map, tnow);
    (map.lots || []).forEach(function (L) {
      drawAO(ctx, L.x0, L.y0, L.x1, L.y1);
      ctx.save();
      isoRectPath(ctx, L.x0, L.y0, L.x1, L.y1, -0.08);
      ctx.clip();
      if (applyPattern(ctx, patterns.grass, tnow, false)) {
        var p = gridToWorld(L.gx, L.gy);
        ctx.fillRect(p.x - 220, p.y - 140, 440, 280);
      }
      ctx.fillStyle = 'rgba(92,118,48,.18)';
      ctx.fill();
      ctx.restore();
    });
    (map.slots || []).forEach(function (s) { drawAO(ctx, s.x0, s.y0, s.x1, s.y1); });
    drawLandscaping(ctx, zone);
  }

  function drawBridgeRails(ctx, map) {
    var brook = map.brook || { y0: 19, y1: 21 };
    var a = gridToWorld(17.1, brook.y0 - 0.2);
    var b = gridToWorld(21.1, brook.y0 - 0.2);
    var c = gridToWorld(17.1, brook.y1 + 0.2);
    var d = gridToWorld(21.1, brook.y1 + 0.2);
    ctx.save();
    ctx.strokeStyle = 'rgba(120,82,42,.95)';
    ctx.lineWidth = 5.4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y - 8); ctx.lineTo(b.x, b.y - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c.x, c.y - 8); ctx.lineTo(d.x, d.y - 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(168,122,70,.9)';
    ctx.lineWidth = 2;
    for (var i = 0; i <= 4; i++) {
      var t = i / 4;
      ctx.beginPath();
      ctx.moveTo(a.x + (b.x - a.x) * t, a.y - 8 + (b.y - a.y) * t);
      ctx.lineTo(a.x + (b.x - a.x) * t, a.y + 2 + (b.y - a.y) * t);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(c.x + (d.x - c.x) * t, c.y - 8 + (d.y - c.y) * t);
      ctx.lineTo(c.x + (d.x - c.x) * t, c.y + 2 + (d.y - c.y) * t);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWaterRegion(ctx, zone, tnow, view) {
    var map = mapOf(zone);
    if (zone === 'bay') {
      ctx.save();
      if (applyPattern(ctx, patterns.water, tnow, true)) {
        ctx.fillRect(view.camX - 40, view.camY - 40, view.w + 80, view.h + 80);
      }
      ctx.restore();
      ctx.save();
      isoRectPath(ctx, 2, 2, 37, 37, 0.02);
      ctx.clip();
      drawGround(ctx, zone, tnow, view);
      ctx.restore();
      strokeRibbon(ctx, { x0: 2, y0: 2, x1: 37, y1: 37 }, 'rgba(236,252,255,.35)', 2.2, 0.02);
      return;
    }
    if (zone !== 'forest') return;
    var brook = map.brook;
    if (!brook) return;
    ctx.save();
    for (var gx = brook.x0; gx <= brook.x1; gx += 2) {
      var p = gridToWorld(gx, (brook.y0 + brook.y1) / 2);
      var shimmer = 0.06 + 0.05 * Math.sin(tnow * 2.4 + gx * 0.7);
      ctx.fillStyle = 'rgba(214,236,232,' + shimmer + ')';
      ctx.beginPath();
      ctx.ellipse(p.x + Math.sin(tnow * 1.4 + gx) * 6, p.y - 1, 14, 3.2, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function shadow(ctx, x, y, rx, ry) {
    ctx.fillStyle = 'rgba(62,42,18,.30)';
    ctx.beginPath();
    ctx.ellipse(x + 6, y + 5, rx, ry, 0.18, 0, Math.PI * 2);
    ctx.fill();
  }

  function lotScreenWidth(L) {
    var pts = [
      gridToWorld(L.x0 - 0.5, L.y0 - 0.5), gridToWorld(L.x1 + 0.5, L.y0 - 0.5),
      gridToWorld(L.x1 + 0.5, L.y1 + 0.5), gridToWorld(L.x0 - 0.5, L.y1 + 0.5)
    ];
    var minX = pts[0].x, maxX = pts[0].x;
    for (var i = 1; i < 4; i++) {
      if (pts[i].x < minX) minX = pts[i].x;
      if (pts[i].x > maxX) maxX = pts[i].x;
    }
    return maxX - minX;
  }

  function slotScreenWidth(s) {
    var pts = [
      gridToWorld(s.x0, s.y0), gridToWorld(s.x1, s.y0),
      gridToWorld(s.x1, s.y1), gridToWorld(s.x0, s.y1)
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
    if (!im || !meta || !(im.naturalWidth || im.width)) return null;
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

  function fenceWidth(name, fallback) {
    var meta = assetMeta[name] || {};
    return (meta.fence && meta.fence.w) || meta.width || fallback;
  }

  function houseSprite(L, plot, zone) {
    var owned = !!(plot && plot.owner_id);
    var vip = !!(L.vip || (plot && plot.vip_prime));
    var width = lotScreenWidth(L);
    var name, scale;
    if (vip) {
      name = zone === 'hill' ? 'house-vip-hill' : 'house-vip-bay';
      scale = (width * 0.98) / fenceWidth(name, 648);
    } else if (!owned) {
      name = 'plot-empty';
      scale = (width * (L.row ? 1.22 : 1.04)) / fenceWidth(name, 520);
    } else {
      name = cottageName(plot, zone);
      scale = (width * (L.row ? 1.06 : 1.02)) / fenceWidth(name, 520);
    }
    return { name: name, scale: scale, vip: vip, owned: owned };
  }

  function drawLotSprite(ctx, name, L, scale) {
    var im = assetImages[name];
    var meta = assetMeta[name];
    if (!im || !meta || !(im.naturalWidth || im.width)) return null;
    var fence = meta.fence;
    var p = gridToWorld(L.gx, L.gy);
    var dw = (meta.width || im.naturalWidth || im.width) * scale;
    var dh = (meta.height || im.naturalHeight || im.height) * scale;
    var ax = fence ? fence.cx / (meta.width || dw / scale) : (meta.anchorX == null ? 0.5 : meta.anchorX);
    var ay = fence ? fence.cy / (meta.height || dh / scale) : (meta.anchorY == null ? 0.84 : meta.anchorY);
    shadow(ctx, p.x, p.y + dh * 0.18, dw * 0.28, dh * 0.07);
    ctx.drawImage(im, p.x - dw * ax, p.y - dh * ay, dw, dh);
    return { x: p.x, y: p.y, w: dw, h: dh, top: p.y - dh * ay };
  }

  function lotWorldBox(L, spec) {
    var meta = assetMeta[spec.name] || {};
    var im = assetImages[spec.name];
    var w = ((im && (im.naturalWidth || im.width)) || meta.width || 520) * spec.scale;
    var h = ((im && (im.naturalHeight || im.height)) || meta.height || 400) * spec.scale;
    var fence = meta.fence;
    var ax = fence ? fence.cx / (meta.width || 520) : (meta.anchorX == null ? 0.5 : meta.anchorX);
    var ay = fence ? fence.cy / (meta.height || 400) : (meta.anchorY == null ? 0.84 : meta.anchorY);
    var p = gridToWorld(L.gx, L.gy);
    return {
      left: p.x - w * ax,
      right: p.x + w * (1 - ax),
      top: p.y - h * ay,
      bottom: p.y + h * (1 - ay)
    };
  }

  function publicSprite(slot) {
    if (slot.k === 'cafe') return 'bldg-cafe';
    if (slot.k === 'shop') return 'bldg-shop';
    if (slot.k === 'learn') return 'bldg-learn';
    if (slot.k === 'arena') return 'bldg-arena';
    if (slot.k === 'park') return 'bldg-park';
    return 'bldg-reserved';
  }

  function publicScale(slot) {
    var name = publicSprite(slot);
    var width = slotScreenWidth(slot);
    return (width * 0.92) / ((assetMeta[name] && assetMeta[name].width) || 520);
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
    var spec = houseSprite(L, plot, zone);
    if (!spec.owned && !spec.vip) {
      var p = gridToWorld(L.gx, L.gy);
      shadow(ctx, p.x, p.y, lotScreenWidth(L) * 0.28, 10);
    }
    var drawn = drawLotSprite(ctx, spec.name, L, spec.scale);
    if (spec.vip && drawn) drawGoldShimmer(ctx, drawn.x, drawn.y, tnow);
  }

  function drawPublic(ctx, slot) {
    drawSprite(ctx, publicSprite(slot), slot.gx, slot.gy, publicScale(slot));
  }

  function treeSprite(kind) {
    if (kind === 'palm') return 'prop-tree-palm';
    if (kind === 'pine') return 'prop-tree-pine';
    if (kind === 'blossom') return 'prop-tree-blossom';
    return 'prop-tree-cypress';
  }

  function drawProp(ctx, prop, tnow) {
    if (prop.type === 'lamp') {
      drawSprite(ctx, 'prop-lamp', prop.gx, prop.gy, LAMP_SCALE);
      return;
    }
    if (prop.type === 'fountain') {
      drawSprite(ctx, 'prop-fountain', prop.gx, prop.gy, FOUNTAIN_SCALE);
      var p = gridToWorld(prop.gx, prop.gy);
      ctx.strokeStyle = 'rgba(186,230,253,' + (0.35 + 0.2 * Math.sin(tnow * 5)) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 46);
      ctx.quadraticCurveTo(p.x + 7, p.y - 58 - Math.sin(tnow * 6) * 2, p.x + 1, p.y - 28);
      ctx.stroke();
      return;
    }
    drawSprite(ctx, treeSprite(prop.type), prop.gx, prop.gy, prop.type === 'palm' ? PALM_SCALE : TREE_SCALE);
  }

  function drawPortal(ctx, pt) {
    drawSprite(ctx, 'prop-portal', pt.gx, pt.gy, PORTAL_SCALE, { shadow: true });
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

  function groundDepth(gx, gy) { return gx + gy; }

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
    if (map.sea) drawWaterRegion(ctx, zone, tnow, view);
    else {
      if (applyPattern(ctx, patterns.grass, tnow, false)) {
        ctx.fillRect(view.camX - 40, view.camY - 40, w + 80, h + 80);
      }
      drawGround(ctx, zone, tnow, view);
      drawWaterRegion(ctx, zone, tnow, view);
    }

    var drawables = [];
    map.lots.forEach(function (L) {
      var plot = (view.plots || []).filter(function (p) { return p.plot_no === L.plot; })[0] || { plot_no: L.plot };
      drawables.push({ d: groundDepth(L.gx, L.y1), kind: 'lot', L: L, plot: plot });
    });
    (map.slots || []).forEach(function (s) {
      drawables.push({ d: groundDepth(s.gx, s.y1), kind: 'slot', slot: s });
    });
    (map.props || []).forEach(function (pr) {
      drawables.push({ d: groundDepth(pr.gx, pr.gy), kind: 'prop', prop: pr });
    });
    (map.portals || []).forEach(function (pt) {
      drawables.push({ d: groundDepth(pt.gx, pt.gy), kind: 'portal', pt: pt });
    });
    (view.people || []).forEach(function (pe) {
      drawables.push({ d: groundDepth(pe.gx, pe.gy) + 0.04, kind: 'person', person: pe });
    });
    drawables.sort(function (a, b) { return a.d - b.d; });
    drawables.forEach(function (item) {
      if (item.kind === 'lot') drawHouse(ctx, item.L, item.plot, zone, tnow);
      else if (item.kind === 'slot') drawPublic(ctx, item.slot);
      else if (item.kind === 'prop') drawProp(ctx, item.prop, tnow);
      else if (item.kind === 'portal') drawPortal(ctx, item.pt);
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
      if (gx >= s.x0 - 0.3 && gx <= s.x1 + 0.3 && gy >= s.y0 - 0.3 && gy <= s.y1 + 0.4) {
        return { type: 'slot', k: s.k, approachGx: s.agx, approachGy: s.agy, slot: s };
      }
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
    var w = ((im && (im.naturalWidth || im.width)) || meta.width || 520) * scale;
    var h = ((im && (im.naturalHeight || im.height)) || meta.height || 400) * scale;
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
      var spec = houseSprite(L, plot, zone);
      var box = lotWorldBox(L, spec);
      box.kind = 'lot';
      box.plot = L.plot;
      box.vip = spec.vip;
      box.empty = !spec.owned;
      if (spec.vip) box.top -= 18;
      boxes.push(box);
    });
    (map.slots || []).forEach(function (s) {
      var box = spriteWorldBox(publicSprite(s), s.gx, s.gy, publicScale(s));
      box.kind = 'slot';
      box.slot = s.k;
      boxes.push(box);
    });
    (map.props || []).forEach(function (pr) {
      if (pr.type !== 'fountain') return;
      var box = spriteWorldBox('prop-fountain', pr.gx, pr.gy, FOUNTAIN_SCALE);
      box.kind = 'fountain';
      boxes.push(box);
    });
    (map.portals || []).forEach(function (pt) {
      var box = spriteWorldBox('prop-portal', pt.gx, pt.gy, PORTAL_SCALE);
      box.kind = 'portal';
      box.top -= 28;
      boxes.push(box);
    });
    return boxes;
  }

  function boxesOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function layoutAudit(zone, plots) {
    var map = mapOf(zone);
    var errors = (map.layoutErrors || []).slice();
    plots = plots || [];
    if (assetsReady) {
      var houses = [];
      map.lots.forEach(function (L) {
        var plot = plots.filter(function (p) { return p.plot_no === L.plot; })[0] || { plot_no: L.plot };
        var spec = houseSprite(L, plot, zone);
        var box = lotWorldBox(L, spec);
        box.id = 'lot-' + L.plot;
        box.front = L.gx + L.y1;
        houses.push(box);
      });
      (map.slots || []).forEach(function (s) {
        var box = spriteWorldBox(publicSprite(s), s.gx, s.gy, publicScale(s));
        box.id = 'slot-' + s.k;
        box.front = s.gx + s.y1;
        houses.push(box);
      });
      (map.portals || []).forEach(function (pt, idx) {
        var pbox = spriteWorldBox('prop-portal', pt.gx, pt.gy, PORTAL_SCALE);
        (map.slots || []).forEach(function (s) {
          var foot = { x: s.x0, y: s.y0, w: s.x1 - s.x0 + 1, h: s.y1 - s.y0 + 1 };
          if (boxesOverlap(pbox, foot)) errors.push('portal-' + idx + ' overlaps slot-' + s.k);
        });
      });
      (map.props || []).forEach(function (pr, idx) {
        if (pr.type !== 'lamp' && pr.type !== 'palm' && pr.type !== 'pine' && pr.type !== 'blossom' && pr.type !== 'cypress') return;
        var scale = pr.type === 'lamp' ? LAMP_SCALE : (pr.type === 'palm' ? PALM_SCALE : TREE_SCALE);
        var name = pr.type === 'lamp' ? 'prop-lamp' : treeSprite(pr.type);
        var box = spriteWorldBox(name, pr.gx, pr.gy, scale);
        var base = gridToWorld(pr.gx, pr.gy);
        houses.forEach(function (h) {
          var behind = (pr.gx + pr.gy) < h.front - 0.15;
          var roofBand = h.top + (h.bottom - h.top) * 0.38;
          var piercesRoof = behind && box.left < h.right - 8 && box.right > h.left + 8 && box.top < roofBand && box.bottom > h.top + 8 && pr.type === 'lamp';
          if (piercesRoof) errors.push(pr.type + '-' + idx + ' pierces roof of ' + h.id);
        });
      });
    }
    return { zone: zone, ok: errors.length === 0, errors: errors };
  }

  function auditAll(plots) {
    return ['bay', 'market', 'forest', 'hill'].map(function (z) { return layoutAudit(z, plots); });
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
    layoutAudit: layoutAudit, auditAll: auditAll,
    render: render, preload: preload,
    assetsReady: function () { return assetsReady; },
    failedAssets: function () { return failedAssets.slice(); }
  };

  preload();
})(window);
