(function () {
  'use strict';

  var SUPABASE_URL = 'https://abcwiryhsqenehhrvojs.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_2AsdeQ-AiXXTCmBOIm8XMA_7X8THyv8';
  var SYNTHETIC_EMAIL_DOMAIN = 'teamlingua.local';

  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  var state = {
    user: null,
    progress: null,
    goalFilter: 'all',
    modeFilter: 'all',
    search: '',
    offset: 0,
    total: 0,
    hasMore: false,
    rooms: [],
    activeRoomId: null,
    roomDetail: null,
    createGoal: 'vocab',
    createTpl: 'vocab_21',
    articles: [],
    readingLevel: 'A2',
    readingDay: 1,
    todayDayIndex: 1,
    readingAnswers: [null, null, null],
    lastGrade: null,
  };

  var GOAL_LABEL = {
    vocab: '背单词',
    practice: '刷题',
    reading: '阅读',
    early_rise: '早起',
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 3200);
  }

  async function usernameToEmail(name) {
    var raw = String(name || '').trim();
    if (raw.indexOf('@') !== -1) return raw.toLowerCase();
    var enc = new TextEncoder().encode('tl_email_v1_' + raw.toLowerCase());
    var buf = await window.crypto.subtle.digest('SHA-256', enc);
    var hex = Array.from(new Uint8Array(buf)).map(function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('').slice(0, 32);
    return 'u' + hex + '@' + SYNTHETIC_EMAIL_DOMAIN;
  }

  function formatRule(goalType, cfg) {
    cfg = cfg || {};
    if (goalType === 'early_rise') return '目标 ' + (cfg.target_time || '06:30') + '（±30 分钟）· +5 金币';
    if (goalType === 'vocab') return '每日 ≥ ' + (cfg.target_words || 10) + ' 词（自动同步）· +6 金币';
    if (goalType === 'practice') return '每日 ≥ ' + (cfg.target_count || 5) + ' 题或 1 局擂台 · +6 金币';
    if (goalType === 'reading') {
      var lv = cfg.level || 'A2';
      return '每日分级阅读（' + (lv === 'ANY' ? '自选' : lv) + '）+ AI 判分 · +6 金币';
    }
    return '';
  }

  function formatProof(goalType, proof) {
    if (!proof || typeof proof !== 'object') return '';
    if (proof.makeup_for) return '补卡（' + proof.makeup_for + '）';
    if (goalType === 'early_rise' && proof.local_time) return proof.local_time + ' 打卡';
    if (goalType === 'vocab' && proof.words_today != null) return '背词 ' + proof.words_today + ' 个';
    if (goalType === 'practice') {
      var parts = [];
      if (proof.practice_answers) parts.push('刷题 ' + proof.practice_answers + ' 道');
      if (proof.pk_games) parts.push('擂台 ' + proof.pk_games + ' 局');
      return parts.join(' · ') || '已达标';
    }
    if (goalType === 'reading' && proof.ai_score != null) {
      return '理解 ' + (proof.correct_count || 0) + '/3 · AI ' + proof.ai_score + ' 分';
    }
    return '';
  }

  function computeTodayDayIndex() {
    try {
      var fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit'
      });
      var parts = fmt.format(new Date()).split('-').map(Number);
      var todayUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
      var baseUtc = Date.UTC(2026, 11, 30);
      var diff = Math.floor((todayUtc - baseUtc) / 86400000);
      return ((diff % 14) + 14) % 14 + 1;
    } catch (_) { return 1; }
  }

  function showView(name) {
    $('lobbyView').classList.toggle('hidden', name !== 'lobby');
    $('roomDetailView').classList.toggle('hidden', name !== 'room');
    $('readingView').classList.toggle('hidden', name !== 'reading');
  }

  function renderAuthBar() {
    var bar = $('authBar');
    if (!state.user) {
      bar.innerHTML = '<button class="btn btn-primary btn-sm" id="openLoginBtn" type="button">登录</button>';
      $('openLoginBtn').addEventListener('click', function () { $('loginModal').classList.remove('hidden'); });
      return;
    }
    var p = state.progress || {};
    var name = p.display_name || '学习伙伴';
    var pts = p.points != null ? p.points : '…';
    bar.innerHTML =
      '<span class="pill gold">🪙 ' + esc(pts) + '</span>' +
      '<span class="pill">' + esc(name) + '</span>' +
      '<button class="btn btn-sm btn-ghost" id="logoutBtn" type="button">退出</button>';
    $('logoutBtn').addEventListener('click', async function () {
      await sb.auth.signOut();
      state.user = null;
      state.progress = null;
      renderAuthBar();
      loadLobby(0);
      showToast('已退出登录');
    });

    var hint = $('createQuotaHint');
    if (hint && p.room_limit != null) {
      hint.textContent = (p.is_member ? 'TeamLingua VIP+：' : '免费版：') +
        '已建 ' + (p.active_created_rooms || 0) + ' / ' + p.room_limit + ' 个活跃房间（单房上限 ' + (p.max_members_limit || 20) + ' 人）。';
      var maxIn = $('roomMaxMembers');
      if (maxIn) maxIn.max = String(p.max_members_limit || 20);
    }
  }

  async function refreshProgress() {
    if (!state.user) return;
    var res = await sb.rpc('ci_my_progress_today');
    if (!res.error && res.data && res.data.ok) {
      state.progress = res.data;
      renderAuthBar();
    }
  }

  // ===== LOBBY (5 rooms per batch, simple cards) =====
  async function loadLobby(newOffset) {
    if (typeof newOffset === 'number') state.offset = newOffset;
    var box = $('lobbyList');
    var res = await sb.rpc('ci_list_rooms', {
      p_goal_type: state.goalFilter === 'all' ? null : state.goalFilter,
      p_search: state.search || null,
      p_mode: state.modeFilter === 'all' ? null : state.modeFilter,
      p_offset: state.offset,
      p_limit: 5,
    });
    if (res.error || !res.data || !res.data.ok) {
      box.innerHTML = '<div class="empty">加载房间失败，请稍后重试</div>';
      return;
    }
    state.rooms = res.data.rooms || [];
    state.total = res.data.total || 0;
    state.hasMore = !!res.data.has_more;
    renderLobby();
  }

  function renderLobby() {
    var box = $('lobbyList');
    var hint = $('lobbyCountHint');
    var nextBtn = $('nextBatchBtn');

    if (!state.rooms.length) {
      box.innerHTML = '<div class="empty">当前分类暂无匹配房间，可以点击「+ 创建房间」开一间</div>';
      hint.textContent = '';
      nextBtn.classList.add('hidden');
      return;
    }

    // Simple card per Mia's spec: room name, spots left, elapsed days, join/enter button
    box.innerHTML = state.rooms.map(function (r) {
      var daysText = r.room_mode === 'habit'
        ? '长期习惯 · 第 ' + r.elapsed_days + ' 天'
        : '已进行 ' + r.elapsed_days + '/' + r.duration_days + ' 天';
      var spotsText = r.spots_left > 0 ? '还差 ' + r.spots_left + ' 人' : '已满员';
      var btnHtml = r.joined
        ? '<button class="btn btn-primary btn-sm" data-open-room="' + esc(r.id) + '" type="button">' + (r.my_checked_today ? '已打卡' : '进入') + '</button>'
        : '<button class="btn btn-green btn-sm" data-join-room="' + esc(r.id) + '" type="button">加入</button>';
      return (
        '<article class="lobby-item">' +
          '<div class="lobby-info">' +
            '<h3 class="lobby-title">' +
              '<span class="pill gold">' + esc(GOAL_LABEL[r.goal_type] || r.goal_type) + '</span>' +
              '<span>' + esc(r.title) + '</span>' +
            '</h3>' +
            '<div class="lobby-sub">' +
              '<span>' + esc(spotsText) + '</span>' +
              '<span>' + esc(daysText) + '</span>' +
            '</div>' +
          '</div>' +
          btnHtml +
        '</article>'
      );
    }).join('');

    hint.textContent = '为你推荐 ' + state.rooms.length + ' 个房间';
    nextBtn.classList.toggle('hidden', state.total <= 5);
  }

  // ===== ROOM DETAIL =====
  async function openRoom(roomId) {
    state.activeRoomId = roomId;
    history.replaceState(null, '', '#room=' + roomId);
    showView('room');
    var dv = $('roomDetailView');
    dv.innerHTML = '<div class="card"><div class="empty">正在加载房间…</div></div>';

    var res = await sb.rpc('ci_get_room_detail', { p_room_id: roomId });
    if (res.error || !res.data || !res.data.ok) {
      dv.innerHTML = '<div class="card"><div class="empty">无法查看该房间</div>' +
        '<div style="text-align:center"><button class="btn btn-sm" id="backToLobbyBtn" type="button">返回大厅</button></div></div>';
      $('backToLobbyBtn').addEventListener('click', goLobby);
      return;
    }
    state.roomDetail = res.data;
    renderRoomDetail();
  }

  function goLobby() {
    state.activeRoomId = null;
    state.roomDetail = null;
    history.replaceState(null, '', window.location.pathname);
    showView('lobby');
    loadLobby(0);
  }

  function renderRoomDetail() {
    var d = state.roomDetail;
    var r = d.room;
    var members = d.members || [];
    var myUid = state.user ? state.user.id : null;
    var myRow = myUid ? members.find(function (m) { return m.user_id === myUid; }) : null;
    var checked = members.filter(function (m) { return m.checked_today; });
    var pending = members.filter(function (m) { return !m.checked_today; });
    var board = members.slice().sort(function (a, b) {
      return (b.total_checkins - a.total_checkins) || (b.current_streak - a.current_streak);
    });

    var deepLink = '';
    if (r.goal_type === 'vocab') deepLink = '<a class="btn btn-sm" href="/words/">📖 去背单词</a>';
    else if (r.goal_type === 'practice') deepLink = '<a class="btn btn-sm" href="/">📝 去刷题</a> <a class="btn btn-sm" href="/pk/">⚔️ 去擂台</a>';
    else if (r.goal_type === 'reading') deepLink = '<button class="btn btn-sm" id="jumpReadingBtn" type="button">📰 去读今日短文</button>';

    var nudgeHtml = '';
    if (d.nudges_to_me && d.nudges_to_me.length && myRow && !myRow.checked_today) {
      var names = d.nudges_to_me.map(function (n) { return n.from_name; }).slice(0, 3).join('、');
      nudgeHtml = '<div class="nudge-banner">👋 ' + esc(names) + ' 今天催了你一下，快去打卡吧！</div>';
    }

    var p = state.progress || {};
    var capInfo = p.daily_coin_cap ? ('今日打卡金币 ' + (p.coins_earned_today || 0) + '/' + p.daily_coin_cap) : '';

    var checkinBoxHtml = '';
    if (!state.user) {
      checkinBoxHtml = '<div class="checkin-box"><strong>登录后即可加入并打卡</strong> ' +
        '<button class="btn btn-primary btn-sm" id="detailLoginBtn" type="button" style="margin-left:8px">登录</button></div>';
    } else if (!d.is_member) {
      checkinBoxHtml = '<div class="checkin-box"><strong>加入房间，与队友互相监督</strong> ' +
        '<button class="btn btn-green btn-sm" id="detailJoinBtn" type="button" style="margin-left:8px">立即加入</button></div>';
    } else if (myRow && myRow.checked_today) {
      var pf = formatProof(r.goal_type, myRow.checkin_proof);
      checkinBoxHtml =
        '<div class="checkin-box done">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<div><strong style="color:var(--green)">✅ 今日已打卡</strong>' +
            '<div style="font-size:12.5px;color:var(--ink-soft);margin-top:2px">连续 ' + myRow.current_streak + ' 天' +
            (pf ? ' · ' + esc(pf) : '') + (capInfo ? ' · ' + capInfo : '') + '</div></div>' +
            '<a class="btn btn-sm" href="/">🏡 去小镇花金币 →</a>' +
          '</div>' +
        '</div>';
    } else {
      var hint = '';
      if (r.goal_type === 'early_rise') {
        hint = '在本地时间 ' + (r.goal_config.target_time || '06:30') + ' 前后 30 分钟内点击打卡即可通过校验。';
      } else if (r.goal_type === 'vocab') {
        hint = '今日背词 ' + (p.vocab_words_today || 0) + ' / ' + (r.goal_config.target_words || 10) + ' 词，达标自动完成打卡。';
      } else if (r.goal_type === 'practice') {
        hint = '今日刷题 ' + (p.practice_answers_today || 0) + ' / ' + (r.goal_config.target_count || 5) + ' 题 · 擂台 ' + (p.pk_games_today || 0) + ' 局，任一达标即可打卡。';
      } else if (r.goal_type === 'reading') {
        hint = p.reading_passed_today ? '今日阅读已通过，可直接打卡！' : '请先完成「每日分级阅读」并通过 AI 判分。';
      }
      checkinBoxHtml =
        '<div class="checkin-box">' +
          '<div style="font-weight:900;font-size:14.5px">今日打卡' + (capInfo ? ' <span style="font-size:12px;color:var(--muted);font-weight:700">（' + capInfo + '）</span>' : '') + '</div>' +
          '<div style="font-size:12.5px;color:var(--ink-soft);margin-top:3px">' + esc(hint) + '</div>' +
          '<div class="checkin-row">' +
            '<input class="input" id="checkinNoteInput" type="text" maxlength="200" placeholder="打卡留言（选填）">' +
            '<button class="btn btn-primary btn-sm" id="doCheckinBtn" type="button">今日打卡</button>' +
            '<button class="btn btn-sm" id="doMakeupBtn" type="button" title="补昨日打卡，金币减半">补卡（半额）</button>' +
          '</div>' +
        '</div>';
    }

    var checkedHtml = checked.length ? checked.map(function (m) {
      var init = (m.display_name || '?').slice(0, 1).toUpperCase();
      var pf = formatProof(r.goal_type, m.checkin_proof);
      var badges = (m.badge_7 ? ' 🏅' : '') + (m.badge_21 ? ' 🏆' : '');
      var likeBtn = d.is_member && m.checkin_id
        ? '<button class="btn btn-sm ' + (m.liked_by_me ? 'btn-primary' : '') + '" data-like-id="' + esc(m.checkin_id) + '" data-liked="' + (m.liked_by_me ? '1' : '0') + '" type="button">👍 ' + m.like_count + '</button>'
        : '<span class="pill">👍 ' + m.like_count + '</span>';
      return (
        '<div class="member-row">' +
          '<div class="member-info"><div class="avatar">' + esc(init) + '</div><div>' +
            '<div class="member-name">' + esc(m.display_name) + badges + '</div>' +
            '<div class="member-sub">连续 ' + m.current_streak + ' 天' + (pf ? ' · ' + esc(pf) : '') + '</div>' +
          '</div></div>' +
          likeBtn +
          (m.checkin_note ? '<div class="member-note">“' + esc(m.checkin_note) + '”</div>' : '') +
        '</div>'
      );
    }).join('') : '<div class="empty" style="padding:12px">今天还没有人打卡</div>';

    var pendingHtml = pending.length ? pending.map(function (m) {
      var init = (m.display_name || '?').slice(0, 1).toUpperCase();
      var isMe = myUid && m.user_id === myUid;
      var nudgeBtn = d.is_member && !isMe
        ? (m.nudged_by_me ? '<span class="pill">已催</span>' : '<button class="btn btn-sm" data-nudge-uid="' + esc(m.user_id) + '" type="button">👋 催一催</button>')
        : '';
      return (
        '<div class="member-row">' +
          '<div class="member-info"><div class="avatar" style="background:var(--bg);border-color:var(--line);color:var(--muted)">' + esc(init) + '</div><div>' +
            '<div class="member-name">' + esc(m.display_name) + (isMe ? '（我）' : '') + '</div>' +
            '<div class="member-sub">累计 ' + m.total_checkins + ' 次</div>' +
          '</div></div>' +
          nudgeBtn +
        '</div>'
      );
    }).join('') : '<div class="empty" style="padding:12px">全员今日已打卡！</div>';

    var boardHtml = board.map(function (m, idx) {
      var medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '#' + (idx + 1);
      return (
        '<div class="member-row">' +
          '<div class="member-info"><span class="rank-badge">' + medal + '</span><div>' +
            '<div class="member-name">' + esc(m.display_name) + (m.badge_7 ? ' 🏅' : '') + (m.badge_21 ? ' 🏆' : '') + '</div>' +
            '<div class="member-sub">累计 ' + m.total_checkins + ' 次 · 最高连打 ' + m.best_streak + ' 天</div>' +
          '</div></div>' +
          '<span class="pill gold">🔥 ' + m.current_streak + ' 天</span>' +
        '</div>'
      );
    }).join('');

    var isCreator = myUid && r.creator_id === myUid;
    var manageBtn = isCreator
      ? '<button class="btn btn-sm btn-danger" id="deleteRoomBtn" type="button">删除房间</button>'
      : d.is_member ? '<button class="btn btn-sm" id="leaveRoomBtn" type="button">退出</button>' : '';

    $('roomDetailView').innerHTML =
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">' +
          '<button class="btn btn-sm" id="backToLobbyBtn" type="button">← 返回大厅</button>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            deepLink +
            (r.invite_code ? '<button class="btn btn-sm" id="copyCodeBtn" type="button">邀请码 ' + esc(r.invite_code) + '</button>' : '') +
            manageBtn +
          '</div>' +
        '</div>' +
        '<h2 style="margin:0 0 4px;font-size:18px;font-weight:900">' + esc(r.title) + '</h2>' +
        '<div style="font-size:12.5px;color:var(--ink-soft)">' + esc(formatRule(r.goal_type, r.goal_config)) + ' · 👥 ' + members.length + '/' + r.max_members + ' 人</div>' +
      '</div>' +
      nudgeHtml +
      checkinBoxHtml +
      '<div class="card"><h3 class="section-title"><span>今日已打卡</span><span class="pill green">' + checked.length + ' 人</span></h3><div class="member-list">' + checkedHtml + '</div></div>' +
      '<div class="card"><h3 class="section-title"><span>今日未打卡</span><span class="pill">' + pending.length + ' 人</span></h3><div class="member-list">' + pendingHtml + '</div></div>' +
      '<div class="card"><h3 class="section-title"><span>排行榜</span><span class="pill gold">7天🏅 / 21天🏆</span></h3><div class="member-list">' + boardHtml + '</div></div>';

    $('backToLobbyBtn').addEventListener('click', goLobby);
    if ($('detailLoginBtn')) $('detailLoginBtn').addEventListener('click', function () { $('loginModal').classList.remove('hidden'); });
    if ($('detailJoinBtn')) $('detailJoinBtn').addEventListener('click', function () { joinRoom(r.id); });
    if ($('jumpReadingBtn')) $('jumpReadingBtn').addEventListener('click', function () {
      if (r.goal_config && r.goal_config.level && r.goal_config.level !== 'ANY') state.readingLevel = r.goal_config.level;
      openReadingView();
    });
    if ($('copyCodeBtn')) $('copyCodeBtn').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(r.invite_code).catch(function () {});
      showToast('已复制邀请码：' + r.invite_code);
    });
    if ($('doCheckinBtn')) $('doCheckinBtn').addEventListener('click', function () { submitCheckin(false); });
    if ($('doMakeupBtn')) $('doMakeupBtn').addEventListener('click', function () { submitCheckin(true); });
    if ($('leaveRoomBtn')) $('leaveRoomBtn').addEventListener('click', async function () {
      if (!confirm('确定退出房间吗？')) return;
      var res = await sb.from('ci_room_members').delete().eq('room_id', r.id).eq('user_id', state.user.id);
      if (res.error) return showToast('退出失败');
      showToast('已退出房间');
      goLobby();
    });
    if ($('deleteRoomBtn')) $('deleteRoomBtn').addEventListener('click', async function () {
      if (!confirm('确定删除该房间吗？')) return;
      var res = await sb.from('ci_rooms').delete().eq('id', r.id);
      if (res.error) return showToast('删除失败');
      showToast('房间已删除');
      await refreshProgress();
      goLobby();
    });
  }

  async function joinRoom(roomId, inviteCode) {
    if (!state.user) { $('loginModal').classList.remove('hidden'); return; }
    var payload = inviteCode ? { p_invite_code: inviteCode } : { p_room_id: roomId };
    var res = await sb.rpc('ci_join_room', payload);
    if (res.error || !res.data || !res.data.ok) {
      var reason = (res.data && res.data.reason) || '';
      var map = {
        room_full: '房间已满员',
        room_ended: '房间已结束',
        season_locked: '21天赛季房第15天起已锁定，换一个房间吧',
        room_not_found: '未找到房间或邀请码无效',
      };
      return showToast(map[reason] || '加入失败');
    }
    showToast('已加入房间！');
    openRoom(res.data.room_id);
  }

  async function submitCheckin(isMakeup) {
    if (!state.activeRoomId) return;
    var btn = isMakeup ? $('doMakeupBtn') : $('doCheckinBtn');
    if (btn) btn.disabled = true;
    var note = ($('checkinNoteInput') && $('checkinNoteInput').value) || '';
    var res = await sb.rpc('ci_submit_checkin', {
      p_room_id: state.activeRoomId,
      p_note: note,
      p_tz_offset_min: new Date().getTimezoneOffset(),
      p_is_makeup: !!isMakeup,
    });
    if (btn) btn.disabled = false;
    if (res.error || !res.data) return showToast('打卡请求失败');
    var d = res.data;
    if (!d.ok) {
      if (d.reason === 'outside_window') showToast('当前本地时间 ' + d.local_time + '，不在目标 ' + d.target_time + ' ±30 分钟内');
      else if (d.reason === 'not_enough') {
        if (d.pk_games != null) showToast('今日刷题 ' + d.current + '/' + d.target + ' 道、擂台 ' + d.pk_games + ' 局，尚未达标');
        else showToast('今日已背 ' + d.current + '/' + d.target + ' 词，请先去背单词');
      } else if (d.reason === 'reading_not_done') showToast('请先完成今日分级阅读并通过 AI 判分');
      else if (d.reason === 'makeup_limit_reached') showToast('本周补卡次数已用完（上限 ' + d.limit + ' 次）');
      else if (d.reason === 'before_room_start') showToast('房间昨日尚未开始，无需补卡');
      else showToast('未通过验证：' + d.reason);
      return;
    }
    if (d.already) showToast(isMakeup ? '昨天已经打过卡啦' : '今天已经打过卡啦');
    else {
      var capTip = d.coins_awarded === 0 ? '（今日已达 30 金币上限或账号受限）' : '，+' + d.coins_awarded + ' 金币';
      showToast((isMakeup ? '补卡成功' : '打卡成功') + '！连续 ' + d.streak + ' 天' + capTip);
    }
    await Promise.all([refreshProgress(), openRoom(state.activeRoomId)]);
  }

  // ===== READING =====
  async function openReadingView() {
    showView('reading');
    if (!state.articles.length) {
      var res = await sb.from('ci_reading_articles').select('*').order('day_index', { ascending: true });
      if (!res.error) state.articles = res.data || [];
    }
    renderReading();
  }

  function renderReading() {
    $('levelChips').querySelectorAll('.chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-level') === state.readingLevel);
    });
    $('readingDayLabel').textContent = '第 ' + state.readingDay + ' 天' + (state.readingDay === state.todayDayIndex ? '（今日）' : '');
    var art = state.articles.find(function (a) { return a.level === state.readingLevel && a.day_index === state.readingDay; });
    if (!art) { $('readingBodyWrap').innerHTML = '<div class="empty">暂无短文</div>'; return; }

    var qs = Array.isArray(art.questions) ? art.questions : [];
    var qHtml = qs.map(function (q, qi) {
      var opts = (q.options || []).map(function (opt, oi) {
        var sel = state.readingAnswers[qi] === oi ? ' selected' : '';
        return '<button class="q-opt' + sel + '" data-qi="' + qi + '" data-oi="' + oi + '" type="button">' + String.fromCharCode(65 + oi) + '. ' + esc(opt) + '</button>';
      }).join('');
      return '<div class="q-block"><p class="q-title">' + (qi + 1) + '. ' + esc(q.q) + '</p><div class="q-opts">' + opts + '</div></div>';
    }).join('');

    var gradeHtml = '';
    if (state.lastGrade && state.lastGrade.article_id === art.id) {
      var g = state.lastGrade;
      gradeHtml =
        '<div class="grade-result' + (g.passed ? '' : ' fail') + '">' +
          '<strong>' + (g.passed ? '✅ 阅读通过！' : '还差一点，可修改后重交') + '</strong>' +
          '<div style="font-size:13px;margin-top:4px">理解 ' + g.correct_count + '/3 · AI 评分 ' + g.ai_score + '/100</div>' +
          '<div style="font-size:13px;margin-top:4px">' + esc(g.ai_feedback) + '</div>' +
        '</div>';
    }

    $('readingBodyWrap').innerHTML =
      '<div style="display:flex;gap:6px;align-items:center;margin-top:4px"><span class="pill gold">' + esc(art.level) + '</span><span class="pill">' + esc(art.topic) + '</span></div>' +
      '<h2 style="margin:8px 0 4px;font-size:19px;font-weight:900">' + esc(art.title) + '</h2>' +
      '<div class="reading-article">' + esc(art.body) + '</div>' +
      qHtml +
      '<div class="field"><label for="reflectionInput">用一句英文写下读后感（≥4 词，AI 判分）</label>' +
      '<textarea class="input" id="reflectionInput" rows="2" maxlength="400" placeholder="Example: Small daily habits are easier to keep than big plans."></textarea></div>' +
      '<button class="btn btn-primary btn-sm" id="submitReadingBtn" type="button">提交并由 AI 判分</button>' +
      gradeHtml;

    $('submitReadingBtn').addEventListener('click', function () { submitReading(art.id); });
  }

  async function submitReading(articleId) {
    if (!state.user) { $('loginModal').classList.remove('hidden'); return; }
    if (state.readingAnswers.some(function (a) { return a === null; })) return showToast('请先完成 3 道理解题');
    var reflection = ($('reflectionInput').value || '').trim();
    if (!reflection) return showToast('请写一句英文读后感');
    var btn = $('submitReadingBtn');
    btn.disabled = true; btn.textContent = '判分中…';
    var res = await sb.functions.invoke('checkin-reading', {
      body: { article_id: articleId, answers: state.readingAnswers, reflection: reflection }
    });
    btn.disabled = false; btn.textContent = '提交并由 AI 判分';
    if (res.error || !res.data || !res.data.ok) return showToast((res.data && res.data.message) || '判分失败');
    state.lastGrade = Object.assign({ article_id: articleId }, res.data);
    renderReading();
    if (res.data.passed) {
      await refreshProgress();
      showToast('今日阅读已通过！回到阅读房间点击即可打卡');
    }
  }

  // ===== CUSTOM REQUESTS =====
  async function renderMyRequests() {
    var box = $('myRequestsList');
    if (!state.user) { box.innerHTML = ''; return; }
    var res = await sb.from('ci_goal_requests').select('title, status').order('created_at', { ascending: false }).limit(8);
    var rows = (!res.error && res.data) || [];
    if (!rows.length) { box.innerHTML = ''; return; }
    var st = { pending: '待审核', approved: '已通过', rejected: '未通过' };
    box.innerHTML = '<div style="font-size:12.5px;font-weight:800;color:var(--muted);margin-bottom:6px">我的申请</div>' +
      rows.map(function (r) {
        return '<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line);font-size:13px"><span>' + esc(r.title) + '</span><span class="pill">' + (st[r.status] || r.status) + '</span></div>';
      }).join('');
  }

  // ===== EVENTS =====
  function bindEvents() {
    $('brandHome').addEventListener('click', function (e) { e.preventDefault(); goLobby(); });

    document.querySelectorAll('[data-close]').forEach(function (b) {
      b.addEventListener('click', function () { $(b.getAttribute('data-close')).classList.add('hidden'); });
    });

    $('catRow').addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      state.goalFilter = btn.getAttribute('data-goal');
      $('catRow').querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('active', c === btn); });
      loadLobby(0);
    });

    $('toggleFilterBtn').addEventListener('click', function () {
      $('filterPanel').classList.toggle('hidden');
    });

    $('filterPanel').addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      state.modeFilter = btn.getAttribute('data-mode');
      $('filterPanel').querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('active', c === btn); });
      loadLobby(0);
    });

    var searchTimer = null;
    $('searchInput').addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.search = ($('searchInput').value || '').trim();
        loadLobby(0);
      }, 280);
    });

    $('nextBatchBtn').addEventListener('click', function () {
      var nextOff = state.hasMore ? state.offset + 5 : 0;
      loadLobby(nextOff);
    });

    $('pickOneBtn').addEventListener('click', async function () {
      var res = await sb.rpc('ci_pick_one_room', {
        p_goal_type: state.goalFilter === 'all' ? null : state.goalFilter
      });
      if (res.error || !res.data || !res.data.ok) return showToast('暂时没有可匹配的新房间，试试自己建一个吧');
      showToast('为你匹配到：' + res.data.title);
      openRoom(res.data.room_id);
    });

    $('lobbyList').addEventListener('click', function (e) {
      var o = e.target.closest('[data-open-room]');
      if (o) return openRoom(o.getAttribute('data-open-room'));
      var j = e.target.closest('[data-join-room]');
      if (j) return joinRoom(j.getAttribute('data-join-room'));
    });

    $('roomDetailView').addEventListener('click', async function (e) {
      var lb = e.target.closest('[data-like-id]');
      if (lb && state.user) {
        var cid = lb.getAttribute('data-like-id');
        lb.disabled = true;
        if (lb.getAttribute('data-liked') === '1') {
          await sb.from('ci_checkin_likes').delete().eq('checkin_id', cid).eq('user_id', state.user.id);
        } else {
          await sb.from('ci_checkin_likes').insert({ checkin_id: cid, user_id: state.user.id });
        }
        return openRoom(state.activeRoomId);
      }
      var nb = e.target.closest('[data-nudge-uid]');
      if (nb && state.user && state.activeRoomId) {
        nb.disabled = true;
        var nr = await sb.from('ci_nudges').insert({
          room_id: state.activeRoomId,
          from_user_id: state.user.id,
          to_user_id: nb.getAttribute('data-nudge-uid'),
        });
        showToast(nr.error ? '今天已经催过啦' : '已催一催小伙伴 👋');
        return openRoom(state.activeRoomId);
      }
    });

    $('openCreateBtn').addEventListener('click', function () {
      if (!state.user) { $('loginModal').classList.remove('hidden'); return; }
      $('createModal').classList.remove('hidden');
    });
    $('openInviteBtn').addEventListener('click', function () {
      if (!state.user) { $('loginModal').classList.remove('hidden'); return; }
      $('inviteModal').classList.remove('hidden');
    });
    $('openReadingViewBtn').addEventListener('click', openReadingView);
    $('backFromReadingBtn').addEventListener('click', goLobby);
    $('openReqModalBtn').addEventListener('click', function () {
      if (!state.user) { $('loginModal').classList.remove('hidden'); return; }
      $('reqModal').classList.remove('hidden');
      renderMyRequests();
    });

    $('tplPicker').addEventListener('click', function (e) {
      var opt = e.target.closest('.tpl-opt');
      if (!opt) return;
      state.createGoal = opt.getAttribute('data-goal');
      state.createTpl = opt.getAttribute('data-tpl');
      $('tplPicker').querySelectorAll('.tpl-opt').forEach(function (o) { o.classList.toggle('active', o === opt); });
      $('cfgVocab').classList.toggle('hidden', state.createGoal !== 'vocab');
      $('cfgPractice').classList.toggle('hidden', state.createGoal !== 'practice');
      $('cfgReading').classList.toggle('hidden', state.createGoal !== 'reading');
      $('cfgEarlyRise').classList.toggle('hidden', state.createGoal !== 'early_rise');
    });

    $('createRoomForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = $('createSubmitBtn');
      btn.disabled = true; btn.textContent = '创建中…';
      var cfg = {};
      if (state.createGoal === 'vocab') cfg = { target_words: parseInt($('cfgTargetWords').value, 10) || 10 };
      else if (state.createGoal === 'practice') cfg = { target_count: parseInt($('cfgTargetCount').value, 10) || 5 };
      else if (state.createGoal === 'reading') cfg = { level: $('cfgLevel').value || 'A2' };
      else if (state.createGoal === 'early_rise') cfg = { target_time: $('cfgTargetTime').value || '06:30' };

      var mv = $('roomModeSelect').value;
      var roomMode = mv === 'habit' ? 'habit' : 'season';
      var dur = mv === 'season_7' ? 7 : mv === 'season_30' ? 30 : 21;

      var res = await sb.rpc('ci_create_room', {
        p_title: $('roomTitleInput').value.trim(),
        p_description: '',
        p_goal_type: state.createGoal,
        p_goal_config: cfg,
        p_duration_days: dur,
        p_max_members: parseInt($('roomMaxMembers').value, 10) || 12,
        p_is_public: $('roomPublic').value === 'true',
        p_template_id: state.createTpl,
        p_room_mode: roomMode,
      });
      btn.disabled = false; btn.textContent = '创建房间';
      if (res.error || !res.data || !res.data.ok) {
        var r = (res.data && res.data.reason) || '';
        return showToast(r === 'room_limit_reached' ? '已达活跃房间上限（免费 1 个，VIP+ 5 个）' : '创建失败：' + r);
      }
      $('createModal').classList.add('hidden');
      $('createRoomForm').reset();
      showToast('房间已创建！');
      await refreshProgress();
      openRoom(res.data.room.id);
    });

    $('inviteJoinForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var code = ($('inviteCodeInput').value || '').trim();
      if (!code) return;
      $('inviteModal').classList.add('hidden');
      $('inviteCodeInput').value = '';
      joinRoom(null, code);
    });

    $('loginForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = $('loginSubmitBtn');
      btn.disabled = true; btn.textContent = '登录中…';
      try {
        var email = await usernameToEmail($('loginUser').value);
        var res = await sb.auth.signInWithPassword({ email: email, password: $('loginPass').value });
        if (res.error || !res.data.session) {
          showToast('用户名或密码不正确');
        } else {
          state.user = res.data.session.user;
          $('loginModal').classList.add('hidden');
          $('loginForm').reset();
          showToast('登录成功！');
          await Promise.all([refreshProgress(), loadLobby(0)]);
          if (state.activeRoomId) openRoom(state.activeRoomId);
        }
      } finally {
        btn.disabled = false; btn.textContent = '登录';
      }
    });

    $('levelChips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.readingLevel = b.getAttribute('data-level');
      state.readingAnswers = [null, null, null];
      renderReading();
    });
    $('prevDayBtn').addEventListener('click', function () {
      state.readingDay = state.readingDay <= 1 ? 14 : state.readingDay - 1;
      state.readingAnswers = [null, null, null];
      renderReading();
    });
    $('nextDayBtn').addEventListener('click', function () {
      state.readingDay = state.readingDay >= 14 ? 1 : state.readingDay + 1;
      state.readingAnswers = [null, null, null];
      renderReading();
    });
    $('readingBodyWrap').addEventListener('click', function (e) {
      var o = e.target.closest('.q-opt');
      if (!o) return;
      state.readingAnswers[parseInt(o.getAttribute('data-qi'), 10)] = parseInt(o.getAttribute('data-oi'), 10);
      o.parentElement.querySelectorAll('.q-opt').forEach(function (b) { b.classList.toggle('selected', b === o); });
    });

    $('goalRequestForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = $('reqSubmitBtn');
      btn.disabled = true;
      var res = await sb.from('ci_goal_requests').insert({
        user_id: state.user.id,
        title: $('reqTitle').value.trim(),
        description: $('reqDesc').value.trim(),
        verify_idea: $('reqVerify').value.trim(),
        status: 'pending',
      });
      btn.disabled = false;
      if (res.error) return showToast('提交失败');
      $('goalRequestForm').reset();
      showToast('申请已提交！');
      renderMyRequests();
    });
  }

  async function init() {
    state.todayDayIndex = computeTodayDayIndex();
    state.readingDay = state.todayDayIndex;
    bindEvents();
    var sr = await sb.auth.getSession();
    if (sr.data && sr.data.session) state.user = sr.data.session.user;
    renderAuthBar();
    await Promise.all([refreshProgress(), loadLobby(0)]);
    var m = window.location.hash.match(/^#room=([0-9a-f-]{36})$/i);
    if (m) openRoom(m[1]);
  }

  init();
})();
