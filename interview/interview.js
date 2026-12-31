(function () {
  'use strict';

  var SUPABASE_URL = 'https://abcwiryhsqenehhrvojs.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_2AsdeQ-AiXXTCmBOIm8XMA_7X8THyv8';
  var EDGE_URL = SUPABASE_URL + '/functions/v1/interview-coach';
  var STRIPE_URL = 'https://buy.stripe.com/14AcN764wbTBfLO7EOcMM00';
  var PASS_STORAGE_KEY = 'tl_iv_pass_v1';
  var HISTORY_STORAGE_KEY = 'tl_iv_history_v1';
  var CLIENT_ID_KEY = 'tl_iv_cid_v1';

  var JOBS = [
    { id: 'hospitality', ico: '☕', zh: '咖啡馆/餐饮', en: 'Hospitality & Barista', prompt: 'Hospitality & Barista (咖啡馆/餐饮服务)' },
    { id: 'retail', ico: '🛍️', zh: '零售/客服', en: 'Retail & Service', prompt: 'Retail & Customer Service (零售与客服)' },
    { id: 'admin', ico: '📋', zh: '行政/文员', en: 'Office Admin', prompt: 'Office Administration & Reception (行政文员)' },
    { id: 'nursing', ico: '🩺', zh: '护理/医疗', en: 'Nursing & Care', prompt: 'Nursing, Healthcare & Aged Care (护理与医疗)' },
    { id: 'it', ico: '💻', zh: 'IT/软件开发', en: 'IT & Software', prompt: 'IT Support & Software Development (IT与软件开发)' },
    { id: 'accounting', ico: '📊', zh: '会计/财务', en: 'Accounting', prompt: 'Accounting & Finance (会计与财务)' },
    { id: 'warehouse', ico: '🚚', zh: '仓储/物流/司机', en: 'Warehouse & Driver', prompt: 'Warehouse, Logistics & Delivery Driver (仓储物流与司机)' },
    { id: 'general', ico: '🌿', zh: '通用英语面试', en: 'General NZ Job', prompt: 'General New Zealand Workplace Interview (新西兰通用岗位)' }
  ];

  var SRC = (function () {
    try { return (new URLSearchParams(window.location.search).get('src') || '').trim(); } catch (e) { return ''; }
  })();

  function getClientId() {
    try {
      var id = localStorage.getItem(CLIENT_ID_KEY);
      if (!id) {
        id = 'iv_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(CLIENT_ID_KEY, id);
      }
      return id;
    } catch (e) {
      return 'iv_anon';
    }
  }

  function getStripeHref() {
    var ref = (SRC || 'interview_product').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'interview_product';
    return STRIPE_URL + '?client_reference_id=' + encodeURIComponent(ref);
  }

  var state = {
    selectedJob: JOBS[0],
    level: 'standard',
    jd: '',
    pass: null, // { pass_token, email, expires_at, days_left }
    session: null, // { role, jd, level, qIndex, currentQuestion, qaList, lastEval, report }
    recognizing: false,
    recognition: null
  };

  var $ = function (id) { return document.getElementById(id); };

  function showToast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadSavedPass() {
    try {
      var raw = localStorage.getItem(PASS_STORAGE_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (obj && obj.pass_token && obj.expires_at && new Date(obj.expires_at).getTime() > Date.now()) {
        return obj;
      }
    } catch (e) {}
    return null;
  }

  function savePass(passObj) {
    state.pass = passObj;
    try {
      if (passObj) localStorage.setItem(PASS_STORAGE_KEY, JSON.stringify(passObj));
      else localStorage.removeItem(PASS_STORAGE_KEY);
    } catch (e) {}
    renderPassUI();
  }

  // t269: practice history is kept per TeamLingua account, so switching accounts never shows another account's records
  function siteUser() {
    try {
      var raw = localStorage.getItem('sb-abcwiryhsqenehhrvojs-auth-token');
      if (!raw) {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && /^sb-.*-auth-token$/.test(k)) { raw = localStorage.getItem(k); break; }
        }
      }
      if (!raw) return null;
      if (raw.indexOf('base64-') === 0) {
        try { raw = decodeURIComponent(escape(atob(raw.slice(7)))); } catch (e2) { raw = atob(raw.slice(7)); }
      }
      var obj = JSON.parse(raw);
      if (obj && obj.currentSession) obj = obj.currentSession;
      if (Array.isArray(obj)) obj = obj[0];
      var tok = obj && obj.access_token;
      if (!tok) return null;
      var part = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var claims = JSON.parse(decodeURIComponent(escape(atob(part))));
      var meta = claims.user_metadata || {};
      var name = meta.username || meta.display_name || (obj.user && obj.user.user_metadata && (obj.user.user_metadata.username || obj.user.user_metadata.display_name)) || '';
      if (!name && claims.email) name = String(claims.email).split('@')[0];
      return claims.sub ? { id: claims.sub, name: name } : null;
    } catch (e) { return null; }
  }

  function historyKey() {
    var u = siteUser();
    return HISTORY_STORAGE_KEY + ':' + (u ? u.id : 'guest');
  }

  function renderSiteAccount() {
    var pill = $('siteAccount');
    if (!pill) {
      var right = document.querySelector('.top-right');
      if (!right) return;
      pill = document.createElement('span');
      pill.id = 'siteAccount';
      pill.className = 'pass-pill';
      right.insertBefore(pill, right.firstChild);
    }
    var u = siteUser();
    pill.textContent = u ? ('当前账号：' + (u.name || '已登录')) : '未登录';
  }

  function loadHistory() {
    try {
      var raw = localStorage.getItem(historyKey());
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveHistoryItem(item) {
    var list = loadHistory();
    list.unshift(item);
    if (list.length > 20) list = list.slice(0, 20);
    try { localStorage.setItem(historyKey(), JSON.stringify(list)); } catch (e) {}
    renderHistory();
  }

  // T-242: read the teamlingua.app Supabase Auth session (logged-in user) from localStorage
  function getSiteAccessToken() {
    try {
      var raw = localStorage.getItem('sb-abcwiryhsqenehhrvojs-auth-token');
      if (!raw) {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && /^sb-.*-auth-token$/.test(k)) { raw = localStorage.getItem(k); break; }
        }
      }
      if (!raw) return '';
      if (raw.indexOf('base64-') === 0) {
        try { raw = decodeURIComponent(escape(atob(raw.slice(7)))); } catch (e2) { raw = atob(raw.slice(7)); }
      }
      var obj = JSON.parse(raw);
      if (obj && obj.currentSession) obj = obj.currentSession;
      if (Array.isArray(obj)) obj = obj[0];
      return (obj && typeof obj.access_token === 'string') ? obj.access_token : '';
    } catch (e) { return ''; }
  }

  function apiCall(payload, accessToken) {
    payload.client_id = getClientId();
    if (state.pass && state.pass.pass_token) payload.pass_token = state.pass.pass_token;
    var headers = {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY
    };
    if (accessToken) headers['Authorization'] = 'Bearer ' + accessToken;
    return fetch(EDGE_URL, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().then(function (data) {
        if (!r.ok || data.ok === false) {
          var err = new Error(data.message || data.error || ('HTTP ' + r.status));
          err.code = data.error || ('http_' + r.status);
          err.status = r.status;
          throw err;
        }
        return data;
      });
    });
  }

  /* ---- Speech Synthesis (en-NZ preferred) ---- */
  function speakEnglish(text, btnEl) {
    if (!text) return;
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
      showToast('当前浏览器不支持语音朗读，可直接阅读英文题目。');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = 'en-NZ';
      utter.rate = 0.95;
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var pick = voices.find(function (v) { return /^en-NZ/i.test(v.lang); }) ||
                 voices.find(function (v) { return /^en-AU/i.test(v.lang); }) ||
                 voices.find(function (v) { return /^en-GB/i.test(v.lang); }) ||
                 voices.find(function (v) { return /^en/i.test(v.lang); });
      if (pick) utter.voice = pick;
      if (btnEl) {
        var orig = btnEl.dataset.origLabel || btnEl.textContent;
        btnEl.dataset.origLabel = orig;
        btnEl.textContent = '🔊 朗读中…';
        utter.onend = utter.onerror = function () { btnEl.textContent = orig; };
      }
      window.speechSynthesis.speak(utter);
    } catch (e) {
      showToast('语音播放失败，请直接阅读文本。');
    }
  }

  /* ---- Speech Recognition (Voice Input) ---- */
  function toggleVoiceInput() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var micBtn = $('micBtn');
    var input = $('answerInput');
    if (!SR) {
      showToast('当前浏览器不支持语音转文字，请直接打字作答（建议使用 Chrome / Edge / Safari）。');
      return;
    }
    if (state.recognizing && state.recognition) {
      state.recognition.stop();
      return;
    }
    var rec = new SR();
    rec.lang = 'en-NZ';
    rec.continuous = true;
    rec.interimResults = true;
    var baseText = (input.value || '').trim();
    rec.onstart = function () {
      state.recognizing = true;
      state.recognition = rec;
      micBtn.classList.add('recording');
      micBtn.textContent = '⏹ 停止录音';
    };
    rec.onresult = function (e) {
      var transcript = '';
      for (var i = 0; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      input.value = (baseText ? baseText + ' ' : '') + transcript.trim();
      updateWordCount();
    };
    rec.onerror = function () {
      showToast('麦克风未能识别，请检查权限或直接打字作答。');
    };
    rec.onend = function () {
      state.recognizing = false;
      state.recognition = null;
      micBtn.classList.remove('recording');
      micBtn.textContent = '🎙️ 语音作答';
    };
    try {
      rec.start();
    } catch (e) {
      showToast('无法启动麦克风，请直接打字作答。');
    }
  }

  function updateWordCount() {
    var input = $('answerInput');
    var counter = $('wordCount');
    if (!input || !counter) return;
    var txt = (input.value || '').trim();
    var words = txt ? txt.split(/\s+/).length : 0;
    counter.textContent = words + ' 词';
  }

  /* ---- Render UI ---- */
  function renderJobs() {
    var grid = $('jobGrid');
    if (!grid) return;
    grid.innerHTML = JOBS.map(function (j) {
      var sel = state.selectedJob.id === j.id ? ' selected' : '';
      return '<button type="button" class="job-chip' + sel + '" data-job="' + j.id + '">' +
        '<span class="ico">' + j.ico + '</span>' +
        '<span class="zh">' + escHtml(j.zh) + '</span>' +
        '<span class="en">' + escHtml(j.en) + '</span>' +
      '</button>';
    }).join('');
    grid.querySelectorAll('.job-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var found = JOBS.find(function (x) { return x.id === btn.dataset.job; });
        if (found) {
          state.selectedJob = found;
          renderJobs();
        }
      });
    });
  }

  function renderPassUI() {
    var pill = $('passPill');
    var startBtn = $('startBtn');
    var buyBtn = $('setupBuyBtn');
    var sideBuy = $('sideBuyBtn');
    var paywallBuy = $('paywallBuyBtn');
    var href = getStripeHref();
    if (buyBtn) buyBtn.href = href;
    if (sideBuy) sideBuy.href = href;
    if (paywallBuy) paywallBuy.href = href;

    if (state.pass && state.pass.pass_token) {
      var days = state.pass.days_left != null ? state.pass.days_left : Math.max(1, Math.ceil((new Date(state.pass.expires_at).getTime() - Date.now()) / 86400000));
      if (pill) {
        pill.className = 'pass-pill active';
        pill.textContent = days > 3650 ? '✓ 永久畅练生效中' : ('✓ 30 天畅练生效中 · 剩 ' + days + ' 天');
      }
      if (startBtn) startBtn.textContent = '开始 5 题完整模拟面试';
      if (buyBtn) buyBtn.hidden = true;
      setRecoverVisible(false);
    } else {
      if (pill) {
        pill.className = 'pass-pill';
        pill.textContent = '免费体验 · 可试答第 1 题';
      }
      if (startBtn) startBtn.textContent = '免费试答第 1 题';
      if (buyBtn) buyBtn.hidden = false;
      setRecoverVisible(true);
    }
  }

  function setRecoverVisible(show) {
    var b = $('openRecoverBtn');
    if (b) b.hidden = !show;
  }

  function isPermanent(p) {
    return !!(p && p.days_left != null && p.days_left > 3650);
  }

  function applyPassResult(res) {
    savePass({
      pass_token: res.pass_token,
      email: res.email,
      starts_at: res.starts_at,
      expires_at: res.expires_at,
      days_left: res.days_left
    });
  }

  function renderStageBar(qIndex) {
    var bar = $('stageSteps');
    if (!bar) return;
    var html = '';
    for (var i = 1; i <= 5; i++) {
      var cls = i < qIndex ? 'done' : (i === qIndex ? 'now' : '');
      html += '<div class="stage-dot ' + cls + '"></div>';
    }
    bar.innerHTML = html;
    $('stageCounter').textContent = '第 ' + qIndex + ' / 5 题';
  }

  function renderQuestion(q, qIndex) {
    renderStageBar(qIndex);
    $('stageTitle').textContent = q.stage || ('第 ' + qIndex + ' 题');
    $('questionEn').textContent = q.question_en || '';
    $('questionZhHint').textContent = '中文意思：' + (q.question_zh_hint || '');
    $('questionTips').textContent = '答题提示：' + (q.tips_zh || '');
    $('hintBox').hidden = true;
    $('toggleHintBtn').textContent = '查看中文提示与思路';
    $('answerInput').value = '';
    $('answerInput').disabled = false;
    $('submitAnswerBtn').disabled = false;
    $('submitAnswerBtn').textContent = '提交回答，获取 AI 点评';
    $('answerErr').hidden = true;
    $('feedbackCard').hidden = true;
    $('paywallCard').hidden = true;
    $('reportCard').hidden = true;
    $('answerCard').hidden = false;
    updateWordCount();
  }

  function renderFeedback(evalData, qIndex, isPaid) {
    var ev = evalData.evaluation;
    $('scoreNum').textContent = ev.score;
    var dims = ev.dimensions || {};
    var dimDefs = [
      { k: 'relevance', label: '切题度' },
      { k: 'grammar', label: '语法准确' },
      { k: 'naturalness', label: '地道自然' },
      { k: 'structure', label: '表达结构' }
    ];
    $('dimGrid').innerHTML = dimDefs.map(function (d) {
      var val = dims[d.k] || 70;
      return '<div class="dim-item">' +
        '<div class="dim-row"><span>' + d.label + '</span><span>' + val + '</span></div>' +
        '<div class="dim-bar"><div class="dim-fill" style="width:' + val + '%"></div></div>' +
      '</div>';
    }).join('');

    $('strengthsList').innerHTML = (ev.strengths_zh || []).map(function (s) { return '<li>' + escHtml(s) + '</li>'; }).join('');
    $('issuesList').innerHTML = (ev.issues_zh || []).map(function (s) { return '<li>' + escHtml(s) + '</li>'; }).join('');
    $('modelEn').textContent = ev.model_answer_en || '';
    $('modelZh').textContent = ev.model_answer_zh || '';

    $('feedbackCard').hidden = false;

    if (!isPaid) {
      $('nextActionRow').hidden = true;
      $('paywallCard').hidden = false;
    } else {
      $('paywallCard').hidden = true;
      $('nextActionRow').hidden = false;
      var nextBtn = $('nextQuestionBtn');
      if (qIndex < 5 && ev.next_question) {
        nextBtn.textContent = '继续第 ' + (qIndex + 1) + ' / 5 题 ›';
        nextBtn.dataset.mode = 'next';
      } else {
        nextBtn.textContent = '生成 5 题完整复盘总评报告 ›';
        nextBtn.dataset.mode = 'summary';
      }
    }
    $('feedbackCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderReport(report) {
    $('reportScore').textContent = report.overall_score;
    $('reportLevel').textContent = report.readiness_level || '';
    $('reportSummary').textContent = report.summary_zh || '';
    $('reportStrengths').innerHTML = (report.top_strengths_zh || []).map(function (s) { return '<li>' + escHtml(s) + '</li>'; }).join('');
    $('reportFixes').innerHTML = (report.top_fixes_zh || []).map(function (s) { return '<li>' + escHtml(s) + '</li>'; }).join('');
    $('reportNextSteps').innerHTML = (report.next_steps_zh || []).map(function (s) { return '<li>' + escHtml(s) + '</li>'; }).join('');
    $('answerCard').hidden = true;
    $('feedbackCard').hidden = true;
    $('reportCard').hidden = false;
    $('reportCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderHistory() {
    var list = loadHistory();
    var box = $('historyList');
    var empty = $('historyEmpty');
    if (!box || !empty) return;
    if (!list.length) {
      box.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    box.innerHTML = list.slice(0, 6).map(function (h, idx) {
      var dt = new Date(h.at).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
      return '<div class="hist-item" data-hidx="' + idx + '">' +
        '<div class="hist-top"><span>' + escHtml(h.roleZh || h.role) + '</span><span style="color:var(--green)">' + escHtml(h.score) + ' 分</span></div>' +
        '<div class="hist-meta">' + escHtml(dt) + ' · 完成 ' + (h.count || 1) + ' 题</div>' +
      '</div>';
    }).join('');
  }

  /* ---- Actions ---- */
  function startInterview() {
    var btn = $('startBtn');
    var errEl = $('setupErr');
    errEl.hidden = true;
    btn.disabled = true;
    var origText = btn.textContent;
    btn.textContent = 'AI 面试官正在出题…';
    state.jd = ($('jdInput').value || '').trim();

    apiCall({
      action: 'start',
      role: state.selectedJob.prompt,
      jd: state.jd,
      level: state.level
    }).then(function (res) {
      state.session = {
        role: state.selectedJob.prompt,
        roleZh: state.selectedJob.zh,
        jd: state.jd,
        level: state.level,
        qIndex: 1,
        currentQuestion: res.question,
        qaList: [],
        lastEval: null,
        report: null
      };
      $('setupView').hidden = true;
      $('roomView').hidden = false;
      $('roomRoleBadge').textContent = state.selectedJob.ico + ' ' + state.selectedJob.zh;
      renderQuestion(res.question, 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }).catch(function (e) {
      errEl.textContent = e.message || '启动失败，请重试。';
      errEl.hidden = false;
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = origText;
    });
  }

  function submitAnswer() {
    if (!state.session) return;
    if (state.recognizing && state.recognition) state.recognition.stop();
    var answer = ($('answerInput').value || '').trim();
    var errEl = $('answerErr');
    errEl.hidden = true;
    if (answer.length < 3) {
      errEl.textContent = '请先用英文输入或语音说出你的回答（至少 3 个字符）。';
      errEl.hidden = false;
      return;
    }
    var btn = $('submitAnswerBtn');
    btn.disabled = true;
    btn.textContent = 'AI 面试官正在评分改写…';

    var curQ = state.session.currentQuestion;
    var qIndex = state.session.qIndex;

    apiCall({
      action: 'evaluate',
      role: state.session.role,
      jd: state.session.jd,
      level: state.session.level,
      question_en: curQ.question_en,
      stage: curQ.stage,
      answer: answer,
      history: state.session.qaList,
      questionIndex: qIndex
    }).then(function (res) {
      state.session.lastEval = res.evaluation;
      state.session.qaList.push({
        stage: curQ.stage,
        question_en: curQ.question_en,
        answer: answer,
        score: res.evaluation.score,
        model_answer_en: res.evaluation.model_answer_en
      });
      saveHistoryItem({
        at: new Date().toISOString(),
        role: state.session.role,
        roleZh: state.session.roleZh,
        score: res.evaluation.score,
        count: state.session.qaList.length
      });
      renderFeedback(res, qIndex, !!res.isPaid);
    }).catch(function (e) {
      errEl.textContent = e.message || '提交失败，请重试。';
      errEl.hidden = false;
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = '重新提交修改后的回答';
    });
  }

  function handleNextOrSummary() {
    if (!state.session || !state.session.lastEval) return;
    var btn = $('nextQuestionBtn');
    if (btn.dataset.mode === 'next' && state.session.lastEval.next_question) {
      state.session.qIndex += 1;
      state.session.currentQuestion = state.session.lastEval.next_question;
      state.session.lastEval = null;
      renderQuestion(state.session.currentQuestion, state.session.qIndex);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    btn.disabled = true;
    btn.textContent = '正在生成完整复盘报告…';
    apiCall({
      action: 'summary',
      role: state.session.role,
      jd: state.session.jd,
      level: state.session.level,
      qaList: state.session.qaList
    }).then(function (res) {
      state.session.report = res.report;
      saveHistoryItem({
        at: new Date().toISOString(),
        role: state.session.role,
        roleZh: state.session.roleZh + '（完整 5 题）',
        score: res.report.overall_score,
        count: state.session.qaList.length
      });
      renderReport(res.report);
    }).catch(function (e) {
      showToast(e.message || '报告生成失败，请重试。');
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = '生成 5 题完整复盘总评报告 ›';
    });
  }

  function backToSetup() {
    if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (e) {}
    if (state.recognizing && state.recognition) state.recognition.stop();
    $('roomView').hidden = true;
    $('setupView').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---- Pass Activation & Recovery ---- */
  function openRecoverModal(prefillNotice) {
    $('recoverModal').hidden = false;
    $('recoverErr').hidden = true;
    if (prefillNotice) $('recoverDesc').textContent = prefillNotice;
    setTimeout(function () { $('recoverEmailInput').focus(); }, 60);
  }

  function closeRecoverModal() {
    $('recoverModal').hidden = true;
  }

  function activateByEmail(e) {
    if (e) e.preventDefault();
    var email = ($('recoverEmailInput').value || '').trim().toLowerCase();
    var errEl = $('recoverErr');
    errEl.hidden = true;
    if (!email || email.indexOf('@') < 1) {
      errEl.textContent = '请输入正确的付款邮箱地址。';
      errEl.hidden = false;
      return;
    }
    var btn = $('recoverSubmitBtn');
    btn.disabled = true;
    btn.textContent = '正在核验付款记录…';
    apiCall({ action: 'activate_pass', email: email }).then(function (res) {
      savePass({
        pass_token: res.pass_token,
        email: res.email,
        starts_at: res.starts_at,
        expires_at: res.expires_at,
        days_left: res.days_left
      });
      closeRecoverModal();
      $('paidBanner').hidden = true;
      showToast(isPermanent(res) ? '✓ 永久畅练权限已开通！' : ('✓ 30 天畅练权限已开通（剩 ' + res.days_left + ' 天）！'));
      if (state.session && !$('paywallCard').hidden) {
        $('paywallCard').hidden = true;
        showToast('已解锁！可直接开始完整 5 题模拟面试。');
      }
    }).catch(function (err) {
      errEl.textContent = err.message || '未找到该邮箱的付款记录。';
      errEl.hidden = false;
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = '立即核验并解锁';
    });
  }

  function cleanPaidParams() {
    try {
      var u = new URL(window.location.href);
      u.searchParams.delete('session_id');
      u.searchParams.delete('paid');
      history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    } catch (e) {}
  }

  // T-242: logged-in members are unlocked automatically, no email recovery needed
  function unlockFromLogin() {
    var tok = getSiteAccessToken();
    if (!tok) return Promise.resolve(false);
    var payload = { action: 'verify_access' };
    if (state.pass && state.pass.pass_token) payload.pass_token = state.pass.pass_token;
    return apiCall(payload, tok).then(function (res) {
      if (res && res.active && res.pass_token) {
        applyPassResult(res);
        if ($('paidBanner')) $('paidBanner').hidden = true;
        return true;
      }
      return false;
    }).catch(function () { return false; });
  }

  function initPassFromUrlOrStorage() {
    var saved = loadSavedPass();
    if (saved) {
      state.pass = saved;
      renderPassUI();
      apiCall({ action: 'verify_access', pass_token: saved.pass_token }).then(function (res) {
        if (!res.active) {
          savePass(null);
          unlockFromLogin();
        } else {
          savePass(Object.assign({}, saved, { days_left: res.days_left, expires_at: res.expires_at, pass_token: res.pass_token || saved.pass_token }));
        }
      }).catch(function () {});
    } else {
      unlockFromLogin();
    }

    var params = new URLSearchParams(window.location.search);
    var sessionId = (params.get('session_id') || '').trim();
    var paid = params.get('paid') === '1';

    if (sessionId) {
      apiCall({ action: 'activate_pass', session_id: sessionId }).then(function (res) {
        applyPassResult(res);
        showToast(isPermanent(res) ? '🎉 付款确认成功！永久畅练权限已自动解锁。' : '🎉 付款确认成功！30 天畅练权限已自动解锁。');
        cleanPaidParams();
      }).catch(function () {
        // Payment may still be processing: retry once, then fall back to login check / email recovery
        setTimeout(function () {
          apiCall({ action: 'activate_pass', session_id: sessionId }).then(function (res) {
            applyPassResult(res);
            showToast('🎉 付款确认成功！30 天畅练权限已自动解锁。');
            cleanPaidParams();
          }).catch(function () {
            unlockFromLogin().then(function (ok) {
              if (!ok && !state.pass) $('paidBanner').hidden = false;
            });
          });
        }, 3000);
      });
    } else if (paid && !state.pass) {
      unlockFromLogin().then(function (ok) {
        if (!ok && !state.pass) $('paidBanner').hidden = false;
      });
    }
  }

  /* ---- Visit Analytics (preserved from existing /interview/ page) ---- */
  function logVisit() {
    try {
      if (window.__ivVisitLogged) return;
      window.__ivVisitLogged = true;
      var vh = String(location.hostname || '').toLowerCase();
      var vq = new URLSearchParams(location.search);
      var vs = String(SRC || vq.get('src') || '').toLowerCase();
      if (location.protocol === 'file:' || (vh !== 'teamlingua.app' && vh !== 'www.teamlingua.app') || vq.get('preview') === '1' || /^(zt|smoke)/.test(vs) || /(^|_)test/.test(vs)) return;
      var sent = false;
      function send() {
        if (sent) return true;
        if (!window.supabase || typeof window.supabase.createClient !== 'function') return false;
        sent = true;
        var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
        var bytes = new Uint8Array(12);
        try { crypto.getRandomValues(bytes); } catch (e) { for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256); }
        var key = Array.from(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('') + '-iv' + Date.now().toString(36);
        var src = String(SRC || 'direct').toLowerCase().replace(/[^a-z0-9_.:-]/g, '').slice(0, 64) || 'direct';
        sb.rpc('record_visit', { p_src: src, p_path: '/interview/', p_client_key: key }).then(function () {}, function () {});
        return true;
      }
      if (!send()) {
        var n = 0, t = setInterval(function () { n++; if (send() || n >= 20) clearInterval(t); }, 250);
      }
    } catch (e) {}
  }

  /* ---- Bind Events ---- */
  function init() {
    renderJobs();
    renderPassUI();
    renderSiteAccount();
    renderHistory();
    window.addEventListener('storage', function (e) {
      if (!e.key || /^sb-.*-auth-token$/.test(e.key)) { renderSiteAccount(); renderHistory(); }
    });
    window.addEventListener('pageshow', function () { renderSiteAccount(); renderHistory(); });
    initPassFromUrlOrStorage();
    logVisit();

    document.querySelectorAll('.diff-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.level = btn.dataset.level || 'standard';
        document.querySelectorAll('.diff-btn').forEach(function (b) {
          b.classList.toggle('selected', b === btn);
        });
      });
    });

    $('startBtn').addEventListener('click', startInterview);
    $('submitAnswerBtn').addEventListener('click', submitAnswer);
    $('nextQuestionBtn').addEventListener('click', handleNextOrSummary);
    $('backToSetupBtn').addEventListener('click', backToSetup);
    $('reportRestartBtn').addEventListener('click', backToSetup);
    $('tryAnotherJobBtn').addEventListener('click', backToSetup);
    $('micBtn').addEventListener('click', toggleVoiceInput);
    $('answerInput').addEventListener('input', updateWordCount);

    $('playQuestionBtn').addEventListener('click', function () {
      if (state.session && state.session.currentQuestion) {
        speakEnglish(state.session.currentQuestion.question_en, $('playQuestionBtn'));
      }
    });
    $('playModelBtn').addEventListener('click', function () {
      speakEnglish($('modelEn').textContent, $('playModelBtn'));
    });
    $('copyModelBtn').addEventListener('click', function () {
      var txt = $('modelEn').textContent || '';
      if (!txt) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { showToast('已复制英文参考回答'); }, function () { showToast('复制失败，请手动选中复制'); });
      } else {
        showToast('请手动选中上方英文复制');
      }
    });
    $('toggleHintBtn').addEventListener('click', function () {
      var box = $('hintBox');
      box.hidden = !box.hidden;
      $('toggleHintBtn').textContent = box.hidden ? '查看中文提示与思路' : '收起中文提示';
    });

    $('openRecoverBtn').addEventListener('click', function () { openRecoverModal(); });
    $('bannerRecoverBtn').addEventListener('click', function () { openRecoverModal('输入您刚才在 Stripe 结账时填写的邮箱，系统将立即为您开通 30 天不限次权限。'); });
    $('paywallRecoverBtn').addEventListener('click', function () { openRecoverModal(); });
    $('closeRecoverBtn').addEventListener('click', closeRecoverModal);
    $('recoverModal').addEventListener('click', function (e) { if (e.target === $('recoverModal')) closeRecoverModal(); });
    $('recoverForm').addEventListener('submit', activateByEmail);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
