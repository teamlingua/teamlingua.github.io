/* Shared 单词擂台 badge definitions for /pk/ and /checkin/. */
(function () {
'use strict';
var TIERS = [['青铜', 0, '🥉'], ['白银', 100, '🥈'], ['黄金', 250, '🏆'], ['铂金', 500, '💠'], ['钻石', 900, '💎'], ['王者', 1500, '👑']];
var RB_FILES = ['1_bronze', '2_silver', '3_gold', '4_plat', '5_diamond', '6_king'];
function rb(idx, cls) { idx = Math.max(0, Math.min(5, idx | 0)); return '<img class="rb' + (cls ? ' ' + cls : '') + '" src="badges/' + RB_FILES[idx] + '.svg?v=1" alt="' + TIERS[idx][0] + '" width="200" height="200" decoding="async">'; }
function rbTier(rating) { var t = tierOf(rating || 0); return rb(t.idx, 'in') + t.name; }
var ROMAN = ['Ⅲ', 'Ⅱ', 'Ⅰ'];
function tierOf(rating) {
  var k = 0; for (var i = 0; i < TIERS.length; i++) if (rating >= TIERS[i][1]) k = i;
  var lo = TIERS[k][1], hi = k < TIERS.length - 1 ? TIERS[k + 1][1] : lo + 900;
  var pct = Math.min(1, (rating - lo) / (hi - lo)), sub = Math.min(2, Math.floor(pct * 3));
  return { name: TIERS[k][0], icon: rb(k), idx: k, sub: k === 5 ? '' : ROMAN[sub], pct: pct, toNext: k === 5 ? 0 : hi - rating };
}
function list(me) {
  var t = tierOf(me.rating);
  var ranks = TIERS.map(function (x, k) {
    return { id: 'pk-rank-' + RB_FILES[k], name: x[0], icon: x[2], image: '/pk/badges/' + RB_FILES[k] + '.svg?v=1',
      condition: '擂台段位分达到 ' + x[1], earned: k <= t.idx, current: k === t.idx, kind: 'rank' };
  });
  var commemorative = (window.PK_SETS || []).map(function (s, i) {
    return { id: 'pk-set-' + (i + 1), name: s.name, icon: '🏅', image: '', condition: '在单词擂台集齐「' + s.name + '」整套单词卡',
      earned: (me.badges || []).indexOf(i + 1) >= 0, current: false, kind: 'set' };
  });
  return ranks.concat(commemorative);
}
window.TLArenaBadges = { TIERS: TIERS, RB_FILES: RB_FILES, ROMAN: ROMAN, rb: rb, rbTier: rbTier, tierOf: tierOf, list: list };
})();
