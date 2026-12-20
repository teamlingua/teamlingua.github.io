/* TeamLingua T-213 preview: extra practice paths
   1) 「想多练」 under 今天的任务 -> existing 听说读写听写 practice with skill filter, no question limit.
   2) Main-line round: step 1 听 (hear the scene line, choose a reply), step 2 说 (say a reply),
      step 3 读 or 写 (existing bank question that fits the event).
   3) 「再练一会」 on the end screen: same scene, existing listening/speaking/reading/writing questions.
   Coins: no new rewards. Practice keeps the existing server rule (+1 coin per correct answer).
   Does not change answer order, answer marking, 「第几天」 labels, prices or the 300-coin exchange. */
(function () {
  'use strict';

  var SKILLS = [['all', '全部'], ['listening', '🎧 听力'], ['speaking', '🗣️ 口语'], ['reading', '📖 阅读'], ['writing', '✍️ 写作'], ['dictation', '📝 听写']];
  var KIND_LABEL = { listen: '🎧 听', speak: '🗣️ 说', read: '📖 读', write: '✍️ 写', choice: '💬 回复' };

  /* Existing bank questions (qbank-data.js, unchanged) grouped by life event. */
  var EVENT_BANK = {
    arr_taxi:  { listening: ['qb_l_271', 'qb_l_155', 'r81_l_010'], speaking: ['qb_s_262'], reading: ['qb_r_228', 'qb_r_140'], writing: ['qb_w_232', 'qb_w_155'], step3: 'reading' },
    arr_sim:   { listening: ['qb_l_254', 'qb_l_269'], speaking: ['qb_s_277'], reading: ['qb_r_387'], writing: ['qb_w_234'], step3: 'writing' },
    rent_bond: { listening: ['qb_l_412'], speaking: ['qb_s_319'], reading: ['r81_r_072', 'qb_r_216'], writing: ['qb_w_349'], step3: 'reading' },
    rent_pay:  { listening: ['qb_l_248', 'r81_l_031', 'qb_l_210'], speaking: ['qb_s_309'], reading: ['qb_r_282'], writing: ['qb_w_276'], step3: 'writing' },
    rent_repair: { listening: ['qb_l_406', 'qb_l_169', 'qb_l_490'], speaking: ['qb_s_243', 'qb_s_210'], reading: ['r81_r_057', 'qb_r_169'], writing: ['qb_w_344', 'r81_w_049'], step3: 'reading' },
    rent_inspect: { listening: ['qb_l_253', 'qb_l_339', 'qb_l_212'], speaking: ['qb_s_317'], reading: ['qb_r_358', 'qb_r_148'], writing: ['qb_w_401'], step3: 'writing' },
    rent_renew: { listening: ['r81_l_054', 'qb_l_416'], speaking: ['qb_s_387'], reading: ['qb_r_278'], writing: ['r81_w_078'], step3: 'reading' },
    rent_moveout: { listening: ['qb_l_510'], speaking: ['r81_s_073'], reading: ['qb_r_345'], writing: ['qb_w_216'], step3: 'writing' },
    job_call:  { listening: ['r81_l_060'], speaking: ['qb_s_437'], reading: ['r81_r_063'], writing: ['qb_w_382'], step3: 'reading' },
    job_coffee: { listening: ['qb_l_462', 'r81_l_060'], speaking: ['r81_s_081'], reading: ['qb_r_196', 'r81_r_063'], writing: ['qb_w_382'], step3: 'writing' },
    int_intro: { listening: ['qb_l_133'], speaking: ['qb_s_409'], reading: ['r81_r_059'], writing: ['r81_w_054'], step3: 'reading' },
    int_ask:   { listening: ['qb_l_133'], speaking: ['qb_s_437', 'qb_s_409'], reading: ['r81_r_059'], writing: ['r81_w_054'], step3: 'writing' },
    work_standup: { listening: ['qb_l_136'], speaking: ['r81_s_041'], reading: ['qb_r_143'], writing: ['qb_w_136'], step3: 'writing' },
    work_landlord_return: { listening: ['r81_l_054'], speaking: ['qb_s_387'], reading: ['qb_r_278'], writing: ['r81_w_078'], step3: 'reading' }
  };
  var STAGE_EVENTS = {
    arrival: ['arr_taxi', 'arr_sim'],
    rent: ['rent_bond', 'rent_pay', 'rent_repair', 'rent_inspect', 'rent_renew', 'rent_moveout'],
    job: ['job_call', 'job_coffee'],
    interview: ['int_intro', 'int_ask'],
    work: ['work_standup', 'work_landlord_return']
  };
  var EXTRA_ORDER = ['listening', 'speaking', 'reading', 'writing'];

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function L() { return window.tlLifePano; }
  function P() { var l = L(); return l && l._p; }
  function stages() { var l = L(); return (l && l.stages) || []; }
  function level() {
    try { return L().getLevel(); } catch (_) { return 3; }
  }
  function bankMap() {
    try { if (typeof window.tlEnsureBanks === 'function') window.tlEnsureBanks(); } catch (_) {}
    if (window.__tl213BankMap) return window.__tl213BankMap;
    var b = window.__TL_LAZY_BANKS_DATA;
    if (!b) return null;
    var m = {};
    Object.keys(b).forEach(function (k) { (b[k] || []).forEach(function (q) { if (q && q.id) m[q.id] = q; }); });
    window.__tl213BankMap = m;
    return m;
  }
  function pickFrom(ids, lv, salt) {
    var m = bankMap();
    if (!m || !ids || !ids.length) return null;
    var list = ids.map(function (id) { return m[id]; }).filter(Boolean);
    if (!list.length) return null;
    var best = Infinity;
    list.forEach(function (q) { best = Math.min(best, Math.abs(Number(q.level) - lv)); });
    var near = list.filter(function (q) { return Math.abs(Number(q.level) - lv) === best; });
    return near[(salt || 0) % near.length];
  }
  function curStageEvent() {
    var p = P(), st = stages();
    var stage = st[p.stageIdx] || st[1] || {};
    var ev = (stage.events || [])[p.eventIdx] || (stage.events || [])[0] || {};
    return { stage: stage, ev: ev };
  }
  function speak(text) {
    if (!text) return;
    try {
      if (typeof window.speakEnglishText === 'function') { window.speakEnglishText(text, 0.92); return; }
      if ('speechSynthesis' in window) {
        var u = new SpeechSynthesisUtterance(String(text));
        u.lang = 'en-US'; u.rate = 0.92;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }
  function normWords(s) {
    return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
  }
  function overlap(target, said) {
    var T = normWords(target), S = normWords(said);
    if (!T.length) return 0;
    var bag = {};
    S.forEach(function (w) { bag[w] = (bag[w] || 0) + 1; });
    var hit = 0;
    T.forEach(function (w) { if (bag[w]) { hit++; bag[w]--; } });
    return hit / T.length;
  }
  function quotedEnglish(quote) {
    var m = String(quote || '').match(/[“"]([^”"]+)[”"]/);
    return m ? m[1] : String(quote || '');
  }
  function letter(i) { return 'ABCD'[i] || String(i + 1); }

  function bankStep(q) {
    if (q.skill === 'listening') {
      return { kind: 'listen', bank: true, audio: q.audioText || '', lead: '听录音，选出正确答案。', sub: q.prompt || '',
        choices: (q.options || []).map(function (o, i) { return { k: letter(i), text: o, ok: i === q.answerIndex }; }),
        explain: q.explanation || '' };
    }
    if (q.skill === 'reading') {
      return { kind: 'read', context: q.context || '', sub: q.prompt || '读一读，选出正确答案。',
        choices: (q.options || []).map(function (o, i) { return { k: letter(i), text: o, ok: i === q.answerIndex }; }),
        explain: q.explanation || '' };
    }
    if (q.skill === 'speaking') {
      return { kind: 'speak', choices: [], situation: q.prompt || '', prompt: '', target: q.targetSpeech || '', explain: q.explanation || '' };
    }
    return { kind: 'write', choices: [], prompt: q.prompt || '', minWords: Number(q.minWords) || 5, keywords: q.keywords || [],
      sample: q.sampleAnswer || '', explain: q.explanation || '' };
  }

  /* ---------------- 2. mixed main-line round ---------------- */
  function buildMixedRound(stage, ev, base) {
    var lv = level();
    var cfg = EVENT_BANK[ev.id] || {};
    var steps = [];
    var q1 = base[0] || {};
    steps.push({
      kind: 'listen', scene: true,
      audio: quotedEnglish(q1.quote),
      lead: q1.quote,
      sub: q1.sub,
      choices: q1.choices || []
    });
    var f = base[1] || base[0] || {};
    var best = (f.choices || []).filter(function (c) { return c.ok; })[0] || (f.choices || [])[0] || { text: '' };
    steps.push({
      kind: 'speak', choices: [],
      situation: f.sub || '',
      prompt: f === q1 ? '' : (f.quote || ''),
      target: best.text
    });
    var k3 = cfg.step3 || 'reading';
    var bq = pickFrom(cfg[k3], lv, 0) || pickFrom(cfg[k3 === 'reading' ? 'writing' : 'reading'], lv, 0);
    if (bq) steps.push(bankStep(bq));
    else if (base[2]) steps.push({ kind: 'choice', quote: base[2].quote, sub: base[2].sub, choices: base[2].choices });
    return steps;
  }

  var X = { active: false, steps: [], idx: 0, n: 0, answered: false, result: null, heard: false, typed: false, listening: false, said: '' };
  window.__tl213 = X;

  function resetStepUi() {
    X.answered = false; X.result = null; X.heard = false; X.typed = false; X.said = '';
    stopRec();
  }

  function ensureMixed() {
    var p = P();
    if (!p || !p.open || p.mode !== 'scene') return;
    var rq = p.roundQuestions;
    if (!rq || !rq.length || rq.__tl213) return;
    var c = curStageEvent();
    var mixed = buildMixedRound(c.stage, c.ev, rq);
    mixed.__tl213 = true;
    p.roundQuestions = mixed;
    p.qIdx = 0;
    p.answered = false;
    p.roundChoices = [];
    resetStepUi();
  }

  function isCustomMain() {
    var p = P();
    if (!p || !p.open || p.mode !== 'scene') return false;
    var q = p.roundQuestions && p.roundQuestions[p.qIdx];
    return !!(p.roundQuestions && p.roundQuestions.__tl213 && q && q.kind && q.kind !== 'choice');
  }

  function recordMain(code) {
    var p = P();
    if (!Array.isArray(p.roundChoices)) p.roundChoices = [];
    p.roundChoices[p.qIdx] = Math.max(0, Math.min(2, code | 0));
  }

  function progressHTML(steps, idx) {
    return '<div class="tlx-prog">' + steps.map(function (s, i) {
      return '<span class="' + (i < idx ? 'done' : (i === idx ? 'on' : '')) + '">' + esc(KIND_LABEL[s.kind] || '') + '</span>';
    }).join('') + '</div>';
  }

  function choicesHTML(q, answered, chosen, attr) {
    return '<div class="tlp-choices">' + q.choices.map(function (c, i) {
      var cls = 'tlp-choice';
      if (answered) {
        if (c.ok) cls += ' ok';
        else if (i === chosen) cls += ' no';
      }
      return '<button type="button" class="' + cls + '" ' + attr + '="' + i + '"><b>' + esc(c.k) + '</b><span>' + esc(c.text) + '</span></button>';
    }).join('') + '</div>';
  }

  function listenHTML(q) {
    var shown = X.heard || X.answered;
    var transcript = q.scene ? q.lead : q.audio;
    return (
      '<div class="tlx-listen">' +
        '<button type="button" class="tlx-play" data-tlx="play">🔊 ' + (X.heard ? '再听一遍' : (q.scene ? '听对方说' : '播放录音')) + '</button>' +
        (shown
          ? '<div class="tlx-script">' + esc(transcript) + '</div>'
          : '<button type="button" class="tlx-link" data-tlx="show-text">听不到？显示文字</button>') +
      '</div>' +
      '<div class="tlp-say tlx-sub">' + (q.scene ? '<small>' + esc(q.sub) + '</small>' : esc(q.sub)) + '</div>'
    );
  }

  function speakHTML(q) {
    var r = X.result;
    var h = '<div class="tlp-say tlx-sub">' +
      (q.prompt ? esc(q.prompt) : '') +
      (q.situation ? '<small>' + esc(q.situation) + '</small>' : '') +
      '</div>' +
      '<div class="tlx-target"><span class="k">请用英语说出这句</span><div class="en">' + esc(q.target) + '</div>' +
      '<button type="button" class="tlx-link" data-tlx="play-target">🔊 听示范</button></div>';
    if (!X.answered) {
      h += '<div class="tlx-speak-act">' +
        '<button type="button" class="tlx-mic' + (X.listening ? ' on' : '') + '" data-tlx="mic">' + (X.listening ? '● 正在听，请说…' : '🎙️ 点一下开始说') + '</button>' +
        '<button type="button" class="tlx-link" data-tlx="type-toggle">' + (X.typed ? '收起输入' : '不能用麦克风？打字代替') + '</button>' +
        '</div>';
      if (X.typed) {
        h += '<div class="tlx-type"><input type="text" id="tlxSpeakInput" autocomplete="off" autocapitalize="off" placeholder="把你说的英文打出来" value="' + esc(X.said) + '">' +
          '<button type="button" data-tlx="type-submit">提交</button></div>';
      }
      if (r && r.retry) h += '<div class="tlx-note">' + esc(r.msg) + '</div>';
    }
    return h;
  }

  function writeHTML(q) {
    var h = '<div class="tlx-write-prompt">' + esc(q.prompt) + '</div>';
    if (!X.answered) {
      h += '<textarea id="tlxWriteInput" rows="3" placeholder="在这里用英文写（至少 ' + Math.max(3, Math.min(q.minWords, 8)) + ' 个词）">' + esc(X.said) + '</textarea>' +
        '<div class="tlx-speak-act"><button type="button" class="tlx-mic" data-tlx="write-submit">提交</button></div>';
      if (X.result && X.result.retry) h += '<div class="tlx-note">' + esc(X.result.msg) + '</div>';
    }
    return h;
  }

  function readHTML(q) {
    return '<div class="tlx-read">' + esc(q.context) + '</div><div class="tlp-say tlx-sub">' + esc(q.sub) + '</div>';
  }

  function feedbackHTML(nextLabel, counter) {
    var r = X.result || {};
    return '<div class="tlp-fb">' +
      '<div>' + (r.ok ? '✓ ' : '• ') + esc(r.msg || '') + '</div>' +
      (r.detail ? '<div class="tlx-detail">' + esc(r.detail) + '</div>' : '') +
      '<div class="tlp-fb-act"><span style="font-size:12px;color:#e6d8e8">' + esc(counter) + '</span>' +
      '<button type="button" class="tlp-next-btn" data-tlx="next">' + esc(nextLabel) + '</button></div>' +
    '</div>';
  }

  function stepHTML(q, steps, idx, nextLabel, counter, headLabel) {
    var h = '<div class="tlp-who">' + esc(headLabel) + '</div>' + progressHTML(steps, idx);
    if (q.kind === 'listen') {
      h += listenHTML(q);
      if (X.heard || X.answered) h += choicesHTML(q, X.answered, X.result && X.result.chosen, 'data-tlx-choice');
      else h += '<div class="tlx-note">先听，再选择。</div>';
    } else if (q.kind === 'read') {
      h += readHTML(q) + choicesHTML(q, X.answered, X.result && X.result.chosen, 'data-tlx-choice');
    } else if (q.kind === 'speak') {
      h += speakHTML(q);
    } else if (q.kind === 'write') {
      h += writeHTML(q);
    }
    if (X.answered) h += feedbackHTML(nextLabel, counter);
    return h;
  }

  function renderMainCustom() {
    var p = P(), panel = $('tlpPanel');
    if (!panel) return;
    var steps = p.roundQuestions, idx = p.qIdx, q = steps[idx];
    var last = idx + 1 >= steps.length;
    panel.classList.add('tlx-scroll');
    panel.innerHTML = stepHTML(q, steps, idx, last ? '完成本段主线 ›' : '继续下一步 ›', '第 ' + (idx + 1) + ' / ' + steps.length + ' 步', KIND_LABEL[q.kind] + ' · 第 ' + (idx + 1) + ' 步');
  }

  function renderExtra() {
    var panel = $('tlpPanel');
    if (!panel) return;
    var c = curStageEvent();
    panel.classList.add('tlx-scroll');
    if (X.finished) {
      panel.innerHTML =
        '<div class="tlp-who">再练一会 · ' + esc(c.stage.name || '') + '</div>' +
        '<div class="tlp-say">这一轮练了 ' + X.n + ' 题<small>答对 ' + X.correct + ' 题</small></div>' +
        '<div class="tlp-rows">' +
          '<button type="button" class="tlp-row" data-tlx="extra-more"><div class="em">🔁</div><div class="t"><b>继续练</b><small>还是这个场景，换听说读写的题</small></div><div class="go">继续 ›</div></button>' +
          '<button type="button" class="tlp-row" data-tlx="extra-back"><div class="em">🏠</div><div class="t"><b>回到主线结果</b><small>收菜、喂奇奇或继续主线</small></div><div class="go">返回 ›</div></button>' +
        '</div>';
      return;
    }
    var q = X.steps[X.idx];
    var h = stepHTML(q, X.steps, X.idx, X.idx + 1 >= X.steps.length ? '看这一轮结果 ›' : '下一题 ›', '第 ' + (X.idx + 1) + ' / ' + X.steps.length + ' 题', '再练一会 · ' + (KIND_LABEL[q.kind] || ''));
    h += '<div class="tlx-extra-foot"><button type="button" class="tlx-link" data-tlx="extra-back">‹ 回到主线结果</button></div>';
    panel.innerHTML = h;
  }

  function buildExtraSteps() {
    var c = curStageEvent();
    var lv = level();
    var evIds = (STAGE_EVENTS[c.stage.id] || []).slice();
    /* current event first, then the other events of the same stage */
    evIds = [c.ev.id].concat(evIds.filter(function (id) { return id !== c.ev.id; }));
    var steps = [];
    EXTRA_ORDER.forEach(function (skill, i) {
      var ids = [];
      evIds.forEach(function (id) { ((EVENT_BANK[id] || {})[skill] || []).forEach(function (x) { if (ids.indexOf(x) < 0) ids.push(x); }); });
      var q = pickFrom(ids, lv, X.n + X.rounds);
      if (q) steps.push(bankStep(q));
    });
    return steps;
  }

  function startExtra() {
    X.active = true;
    X.rounds = (X.rounds || 0) + 1;
    X.steps = buildExtraSteps();
    X.idx = 0; X.n = 0; X.correct = 0; X.finished = false;
    resetStepUi();
    var p = P();
    p.mode = 'extra';
    L()._render();
  }

  function curStep() {
    var p = P();
    if (p.mode === 'extra') return X.steps[X.idx];
    return p.roundQuestions[p.qIdx];
  }

  function rerender() { L()._render(); }

  function answerChoice(i) {
    if (X.answered) return;
    var q = curStep();
    if (!q || !q.choices || !q.choices[i]) return;
    var c = q.choices[i];
    X.answered = true;
    var msg;
    if (q.kind === 'listen' && q.scene) msg = c.tip || (c.ok ? '很自然，接住了对方的话。' : '');
    else msg = (c.ok ? '答对了。' : '正确答案：' + (q.choices.filter(function (x) { return x.ok; })[0] || {}).text) + (q.explain ? ' ' + q.explain : '');
    X.result = { ok: !!c.ok, chosen: i, msg: msg };
    var p = P();
    if (p.mode === 'extra') { X.n++; if (c.ok) X.correct++; }
    else {
      recordMain(i);
      if (!c.ok && q.scene) p.wrongNotes.push({ quote: q.lead, chosen: c.text, tip: c.tip });
    }
    rerender();
  }

  function finishSpeak(said, typed) {
    var q = curStep();
    var score = overlap(q.target, said);
    X.said = said;
    if (score >= 0.6) {
      X.answered = true;
      X.result = { ok: true, msg: '说得不错，听得出这句。' + (typed ? '（打字代替）' : '') + (q.explain ? ' ' + q.explain : '') };
    } else {
      X.tries = (X.tries || 0) + 1;
      if (X.tries >= 2 || typed) {
        X.answered = true;
        X.result = { ok: false, msg: '这次没太对上。参考说法：' + q.target, detail: said ? ('识别到：' + said) : '' };
      } else {
        X.result = { retry: true, msg: '没太听清或和原句差别较大，再试一次。' + (said ? '（识别到：' + said + '）' : '') };
      }
    }
    if (X.answered) {
      X.tries = 0;
      var p = P();
      if (p.mode === 'extra') { X.n++; if (X.result.ok) X.correct++; }
      else recordMain(0);
    }
    rerender();
  }

  var rec = null;
  function stopRec() {
    if (rec) { try { rec.stop(); } catch (_) {} rec = null; }
    X.listening = false;
  }
  function startRec() {
    var Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      X.typed = true;
      X.result = { retry: true, msg: '这个浏览器不能用麦克风，可以打字代替。' };
      rerender();
      return;
    }
    if (X.listening) { stopRec(); rerender(); return; }
    try {
      rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      var got = false;
      rec.onresult = function (e) {
        got = true;
        var t = '';
        try { t = e.results[0][0].transcript || ''; } catch (_) {}
        X.listening = false; rec = null;
        finishSpeak(t, false);
      };
      rec.onerror = function () {
        X.listening = false; rec = null;
        if (!got) { X.typed = true; X.result = { retry: true, msg: '麦克风没有识别到，可以再试，或打字代替。' }; rerender(); }
      };
      rec.onend = function () {
        if (X.listening) {
          X.listening = false; rec = null;
          if (!got) { X.result = { retry: true, msg: '没有听到声音，再试一次。' }; rerender(); }
        }
      };
      X.listening = true;
      rec.start();
      rerender();
    } catch (_) {
      X.listening = false;
      X.typed = true;
      rerender();
    }
  }

  function submitWrite() {
    var q = curStep();
    var el = $('tlxWriteInput');
    var text = el ? el.value.trim() : '';
    X.said = text;
    var words = normWords(text);
    var need = Math.max(3, Math.min(q.minWords || 5, 8));
    var low = ' ' + words.join(' ') + ' ';
    var kwHit = !(q.keywords && q.keywords.length) || q.keywords.some(function (k) { return low.indexOf(' ' + String(k).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim()) >= 0 || low.indexOf(String(k).toLowerCase()) >= 0; });
    if (words.length < need) {
      X.result = { retry: true, msg: '再写长一点，至少 ' + need + ' 个英文词。' };
      rerender();
      return;
    }
    X.answered = true;
    X.result = {
      ok: kwHit,
      msg: (kwHit ? '写好了。' : '写好了，可以对照参考答案看看有没有漏掉要点。') + (q.sample ? ' 参考：' + q.sample : '')
    };
    var p = P();
    if (p.mode === 'extra') { X.n++; if (kwHit) X.correct++; }
    else recordMain(0);
    rerender();
  }

  function nextStep() {
    var p = P();
    stopRec();
    if (p.mode === 'extra') {
      if (X.idx + 1 < X.steps.length) { X.idx++; resetStepUi(); }
      else { X.finished = true; }
      rerender();
      return;
    }
    resetStepUi();
    p.answered = false;
    if (p.qIdx + 1 < p.roundQuestions.length) {
      /* reuse original advance by marking answered; original advanceRound increments */
      p.answered = true;
      var btn = document.createElement('button');
      /* call original flow: simulate next by direct state change */
      p.qIdx += 1;
      p.answered = false;
      rerender();
    } else {
      p.answered = true;
      /* original advanceRound ends the round and records it on the server */
      p.qIdx = p.roundQuestions.length - 1;
      var tmp = p.roundQuestions.length;
      p.roundQuestions = p.roundQuestions.slice();
      p.roundQuestions.__tl213 = true;
      /* trigger original end: set qIdx to last and call advance through a click */
      var fake = document.querySelector('#tlpPanel [data-tlx="next"]');
      endMainRound();
    }
  }

  function endMainRound() {
    var p = P();
    p.qIdx = p.roundQuestions.length; /* advanceRound sees no next question */
    p.answered = true;
    /* Use the original next button path: temporarily append a hidden next button */
    var panel = $('tlpPanel');
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-pano', 'next-q');
    b.hidden = true;
    panel.appendChild(b);
    b.click();
  }

  function onPanelClick(e) {
    var t = e.target;
    var ch = t.closest && t.closest('[data-tlx-choice]');
    if (ch) { e.preventDefault(); answerChoice(parseInt(ch.getAttribute('data-tlx-choice') || '0', 10)); return; }
    var b = t.closest && t.closest('[data-tlx]');
    if (!b) return;
    e.preventDefault();
    var a = b.getAttribute('data-tlx');
    var q = curStep() || {};
    if (a === 'play') { X.heard = true; speak(q.audio); rerenderKeepHeard(); return; }
    if (a === 'show-text') { X.heard = true; rerender(); return; }
    if (a === 'play-target') { speak(q.target); return; }
    if (a === 'mic') { startRec(); return; }
    if (a === 'type-toggle') { X.typed = !X.typed; rerender(); return; }
    if (a === 'type-submit') { var inp = $('tlxSpeakInput'); finishSpeak(inp ? inp.value : '', true); return; }
    if (a === 'write-submit') { submitWrite(); return; }
    if (a === 'next') { nextStep(); return; }
    if (a === 'extra-more') { X.finished = false; X.rounds = (X.rounds || 0) + 1; X.steps = buildExtraSteps(); X.idx = 0; resetStepUi(); rerender(); return; }
    if (a === 'extra-back') { X.active = false; stopRec(); P().mode = 'done'; rerender(); return; }
  }
  function rerenderKeepHeard() {
    var h = X.heard;
    rerender();
    X.heard = h;
  }

  function addExtraButton() {
    var p = P();
    if (!p || p.mode !== 'done') return;
    var rows = document.querySelector('#tlpPanel .tlp-rows');
    if (!rows || rows.querySelector('[data-tlx="extra-start"]')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tlp-row';
    btn.setAttribute('data-tlx', 'extra-start');
    btn.innerHTML = '<div class="em">📚</div><div class="t"><b>再练一会</b><small>还是这个场景，练听力、口语、阅读、写作</small></div><div class="go">去练 ›</div>';
    var cont = rows.querySelector('[data-pano="continue-main"]');
    if (cont) rows.insertBefore(btn, cont); else rows.appendChild(btn);
  }

  function afterRender() {
    var p = P();
    if (!p || !p.open) return;
    var panel = $('tlpPanel');
    if (panel) panel.classList.remove('tlx-scroll');
    if (p.mode === 'extra') { renderExtra(); return; }
    ensureMixed();
    if (isCustomMain()) { renderMainCustom(); return; }
    if (p.mode === 'scene' && p.roundQuestions && p.roundQuestions.__tl213) {
      /* fallback choice step: show progress labels */
      var q = p.roundQuestions[p.qIdx];
      if (panel && q) panel.insertAdjacentHTML('afterbegin', progressHTML(p.roundQuestions, p.qIdx));
    }
    if (p.mode === 'done') addExtraButton();
  }

  /* ---------------- 1. 想多练 ---------------- */
  function morePracticeOpen() { return document.body.classList.contains('tl213-more'); }
  function ensureMoreBar() {
    var bar = $('tl213MoreBar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'tl213MoreBar';
    bar.innerHTML =
      '<div class="tl213-more-top"><button type="button" data-tl213="more-back">‹ 返回主页</button><b>想多练</b></div>' +
      '<div class="tl213-more-bonus" id="tl213MoreBonus"></div>' +
      '<div class="tl213-more-skills">' + SKILLS.map(function (s) {
        return '<button type="button" data-tl213-skill="' + s[0] + '">' + esc(s[1]) + '</button>';
      }).join('') + '</div>';
    var cp = $('colPractice');
    if (cp) cp.insertBefore(bar, cp.firstChild); else document.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b) return;
      if (b.getAttribute('data-tl213') === 'more-back') { closeMorePractice(); return; }
      if (b.getAttribute('data-tl213') === 'open-chest') { openChest(); return; }
      var sk = b.getAttribute('data-tl213-skill');
      if (sk) {
        try {
          if (window.appState && window.appState.reviewMode && typeof window.exitWrongBookReview === 'function') window.exitWrongBookReview();
          if (typeof window.setPracticeTab === 'function') window.setPracticeTab(sk === 'all' ? 'practice' : 'practice', { noLoad: true });
          if (typeof window.setSkillFilter === 'function') window.setSkillFilter(sk);
          if (typeof window.loadNextAdaptiveQuestion === 'function') window.loadNextAdaptiveQuestion();
        } catch (_) {}
        paintSkill(sk);
      }
    });
    return bar;
  }
  function paintSkill(sk) {
    document.querySelectorAll('#tl213MoreBar [data-tl213-skill]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tl213-skill') === sk);
    });
  }
  function openMorePractice() {
    try { if (typeof window.tl69SetTab === 'function') window.tl69SetTab('learn'); } catch (_) {}
    try {
      if (window.appState && window.appState.reviewMode && typeof window.exitWrongBookReview === 'function') window.exitWrongBookReview();
      if (typeof window.setPracticeTab === 'function') window.setPracticeTab('practice');
      if (typeof window.setSkillFilter === 'function') window.setSkillFilter('all');
    } catch (_) {}
    document.body.classList.add('tl213-more');
    try { if (typeof window.tl69SetFocus === 'function') window.tl69SetFocus(true); } catch (_) {}
    ensureMoreBar();
    paintSkill('all');
    paintBonus();
    refreshBonus();
    try { window.scrollTo(0, 0); } catch (_) {}
  }
  function closeMorePractice() {
    document.body.classList.remove('tl213-more');
    try { if (typeof window.tl69SetFocus === 'function') window.tl69SetFocus(false); } catch (_) {}
    try { if (typeof window.tl69SetTab === 'function') window.tl69SetTab('learn'); } catch (_) {}
    try { if (L() && L().sync) L().sync(); } catch (_) {}
    try { window.scrollTo(0, 0); } catch (_) {}
  }

  function ensureMoreEntry() {
    var tasks = document.querySelector('#tl212Home .tl212-sec');
    if (!tasks || tasks.querySelector('[data-tl212="more-practice"]')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tl212-task tl213-more-entry';
    btn.setAttribute('data-tl212', 'more-practice');
    btn.innerHTML =
      '<div class="tl212-ico">📚</div>' +
      '<div class="tl212-t"><b>想多练</b><small>听力、口语、阅读、写作、听写 · 不限题数</small><small class="tl213-bonus-line">每答满 5 题掉落 1 个金币宝箱</small></div>' +
      '<span class="tl212-tag side">›</span>';
    tasks.appendChild(btn);
    ensureTierBar();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-tl212="more-practice"]')) { e.preventDefault(); openMorePractice(); return; }
    if (t.closest('[data-tlx="extra-start"]')) { e.preventDefault(); startExtra(); return; }
    if (t.closest('#tlpPanel')) onPanelClick(e);
    /* leaving the practice view through the bottom tabs or the old back button closes 想多练 */
    if (morePracticeOpen() && (t.closest('#tl69Tabs [data-tl69-tab]') || t.closest('#tl69Side [data-tl69-tab]') || t.closest('#tl69Back'))) {
      document.body.classList.remove('tl213-more');
    }
  }, true);


  /* ---------------- T-213 chest tier (display only): tier by which set of 5 the chest comes from ---------------- */
  /* Chest no. 1 (1st set of 5) = 铁, 2 = 铜, 3 = 银, 4 = 金, 5 and later = 铂金. No rewards are tied to tiers; every chest stays 3–10 coins. */
  var TIERS = [
    { name: '铁', color: '#8d8f96' },
    { name: '铜', color: '#c47a3d' },
    { name: '银', color: '#a9b4c2' },
    { name: '金', color: '#e0a526' },
    { name: '铂金', color: '#5fb8c9' }
  ];
  var SET_SIZE = 5;
  var tierLoaded = false;
  function tierOfChest(no) {
    var k = Math.max(1, no || 1);
    return TIERS[Math.min(TIERS.length - 1, k - 1)];
  }
  function chestName(no) { return tierOfChest(no).name + '宝箱'; }
  function openedCount(st) {
    if (!st) return 0;
    if (typeof st.chests_opened === 'number') return st.chests_opened;
    if (typeof st.chests_total === 'number' && typeof st.chests_unopened === 'number') return Math.max(0, st.chests_total - st.chests_unopened);
    return 0;
  }
  /* Chests open oldest first, so the oldest unopened chest is opened_count + 1. */
  function nextUnopenedNo(st) { return openedCount(st) + 1; }
  /* Current tier = tier of the set of 5 in progress (the chest that set will drop). */
  function currentSetNo(st) {
    if (!st) return 1;
    if (typeof st.chests_total === 'number') return st.chests_total + 1;
    if (typeof st.answered === 'number') return Math.floor(st.answered / SET_SIZE) + 1;
    return 1;
  }
  function ensureTierBar() {
    var entry = document.querySelector('#tl212Home .tl212-sec [data-tl212="more-practice"]');
    if (!entry) return;
    var el = $('tl213TierBar');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tl213TierBar';
      el.className = 'tl213-tier';
      el.setAttribute('aria-label', '宝箱等级进度');
    }
    if (el.previousElementSibling !== entry) entry.insertAdjacentElement('afterend', el);
    paintTier();
    if (!tierLoaded) { tierLoaded = true; refreshBonus(); }
  }
  function paintTier() {
    var el = $('tl213TierBar');
    if (!el) return;
    var st = bonusState;
    var setNo = currentSetNo(st);
    var tier = tierOfChest(setNo);
    var prog = st && typeof st.progress === 'number' ? Math.max(0, Math.min(SET_SIZE, st.progress)) : 0;
    var pct = Math.round(prog / SET_SIZE * 100);
    var unopened = st && st.chests_unopened > 0 ? st.chests_unopened : 0;
    var html =
      '<span class="tl213-tier-mark" style="--tc:' + tier.color + '" aria-hidden="true"></span>' +
      '<span class="tl213-tier-name">' + esc(chestName(setNo)) + '</span>' +
      '<span class="tl213-tier-track"><i style="width:' + pct + '%;background:' + tier.color + '"></i></span>' +
      '<span class="tl213-tier-count">' + prog + '/' + SET_SIZE + ' 题</span>' +
      (unopened ? '<span class="tl213-tier-unopened">待开 ' + unopened + '</span>' : '');
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  /* ---------------- T-213 chest: 在「想多练」每答满 5 题掉落 1 个金币宝箱，打开得 3–10 金币 (server-checked) ---------------- */
  var bonusState = null;
  var chestBusy = false;
  var chestResult = '';
  var CHEST_TEXT = '每答满 5 题，掉落 1 个金币宝箱（打开得 3–10 金币）';
  function paintBonus() {
    var el = $('tl213MoreBonus');
    if (!el) return;
    var st = bonusState;
    var line = CHEST_TEXT;
    if (st && typeof st.answered === 'number') line += ' · 已答 ' + (st.progress || 0) + '/5 题';
    var unopened = st && st.chests_unopened > 0 ? st.chests_unopened : 0;
    var waitName = unopened ? chestName(nextUnopenedNo(st)) : '';
    if (unopened) line += ' · 待开：' + waitName + (unopened > 1 ? ' 等 ' + unopened + ' 个' : '');
    try { paintTier(); } catch (_) {}
    el.innerHTML =
      '<div class="tl213-chest-line"><span>🎁 ' + esc(line) + '</span>' +
      (unopened
        ? '<button type="button" class="tl213-chest-btn" data-tl213="open-chest"' + (chestBusy ? ' disabled' : '') + '>🎁 打开' + esc(waitName) + (unopened > 1 ? '（' + unopened + ' 个）' : '') + '</button>'
        : '') +
      '</div>' +
      (chestResult ? '<div class="tl213-chest-result">' + esc(chestResult) + '</div>' : '');
  }
  function refreshBonus() {
    try {
      if (!window.sb || !window.sb.rpc) return;
      window.sb.rpc('tl213_more_practice_bonus_status').then(function (res) {
        if (res && !res.error && res.data) { bonusState = res.data; paintBonus(); paintTier(); }
      }).catch(function () {});
    } catch (_) {}
  }
  function openChest() {
    if (chestBusy || !window.sb || !window.sb.rpc) return;
    chestBusy = true;
    chestResult = '';
    paintBonus();
    window.sb.rpc('tl213_more_practice_open_chest').then(function (res) {
      chestBusy = false;
      var d = res && !res.error && res.data;
      if (d && d.ok) {
        bonusState = d;
        var openedName = chestName(d.chest_no);
        chestResult = d.awarded > 0 ? ('🎉 ' + openedName + '打开了，获得 ' + d.amount + ' 金币！') : (openedName + '打开了，但这次没有发放金币。');
        if (typeof d.points === 'number') {
          var u = window.appState && window.appState.currentUser;
          if (u) u.points = d.points;
          var a = window.appState;
          if (a && typeof a.userPoints === 'number') a.userPoints = d.points;
        }
      } else if (d && d.reason === 'no_chest') {
        bonusState = d;
        chestResult = '现在没有可以打开的宝箱。';
      } else {
        chestResult = '宝箱暂时打不开，请稍后再试。';
      }
      paintBonus();
    }).catch(function () {
      chestBusy = false;
      chestResult = '宝箱暂时打不开，请稍后再试。';
      paintBonus();
    });
  }
  function installRpcHook() {
    var sb = window.sb;
    if (!sb || typeof sb.rpc !== 'function' || sb.__tl213Hooked) return !!sb;
    var orig = sb.rpc;
    sb.rpc = function (fn, args, opts) {
      var tagged = false;
      try {
        if (fn === 'tl85_answer_question' && args && typeof args === 'object' && morePracticeOpen() && !args.p_is_review) {
          args = Object.assign({}, args, { p_source: 'more_practice' });
          tagged = true;
        }
      } catch (_) {}
      var out = orig.call(this, fn, args, opts);
      if (!tagged || !out || typeof out.then !== 'function') return out;
      /* If the server does not know p_source yet (migration not applied), resend the original call so scoring is unchanged. */
      var plain = function () { var a = Object.assign({}, args); delete a.p_source; return orig.call(sb, fn, a, opts); };
      return out.then(function (res) {
        if (res && res.error && /p_source|Could not find the function/i.test(String(res.error.message || '') + String(res.error.details || ''))) return plain();
        try {
          var mp = res && res.data && res.data.more_practice;
          if (mp) {
            var before = bonusState && bonusState.chests_total || 0;
            bonusState = mp;
            if ((mp.chests_total || 0) > before && mp.chests_unopened > 0) var dropped = mp.chests_total - before;
            var dropName = chestName(mp.chests_total);
            chestResult = '🎁 答满 5 题，掉落了 1 个' + dropName + '！点「打开' + chestName(nextUnopenedNo(mp)) + '」看看有多少金币。';
            paintBonus();
          }
        } catch (_) {}
        return res;
      });
    };
    sb.__tl213Hooked = true;
    return true;
  }
  if (!installRpcHook()) {
    var hookTries = 0;
    var hookIv = setInterval(function () { hookTries++; if (installRpcHook() || hookTries > 150) clearInterval(hookIv); }, 200);
  }

  /* Keep the entry and custom panels in place after homepage/panorama re-renders. */
  var pending = false;
  function tick() {
    pending = false;
    try { ensureMoreEntry(); } catch (_) {}
    try { ensureTierBar(); } catch (_) {}
    try {
      var p = P();
      if (p && p.open) {
        if (p.mode === 'scene' && p.roundQuestions && !p.roundQuestions.__tl213) { ensureMixed(); L()._render(); return; }
        if (p.mode === 'done') addExtraButton();
      }
    } catch (_) {}
  }
  function schedule() { if (pending) return; pending = true; setTimeout(tick, 30); }

  function install() {
    var l = L();
    if (!l || !l._render || l.__tl213Wrapped) return false;
    l.__tl213Wrapped = true;
    var orig = l._render;
    l._render = function () {
      try { ensureMixed(); } catch (_) {}
      var r = orig.apply(this, arguments);
      try { afterRender(); } catch (e) { try { console.warn('[t213]', e); } catch (_) {} }
      return r;
    };
    if (window.MutationObserver) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    schedule();
    return true;
  }
  if (!install()) {
    var tries = 0;
    var iv = setInterval(function () { tries++; if (install() || tries > 100) clearInterval(iv); }, 100);
  }
  window.tl213 = { openMore: openMorePractice, closeMore: closeMorePractice, startExtra: startExtra, buildExtraSteps: buildExtraSteps, EVENT_BANK: EVENT_BANK, X: X };
})();
