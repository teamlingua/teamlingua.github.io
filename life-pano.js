/* TeamLingua T-212: Logged-in Homepage V2 + Life Panorama + Chat Qiqi + Trial Exchange */
(function () {
  'use strict';

  var LS_STATE = 'tl212_life_state_v1';
  var LS_LEVEL = 'tl212_en_level_v1';
  var LS_LEVEL_DONE = 'tl212_level_done_v1';
  var LS_TRIAL_MONTH = 'tl212_trial_redeemed_ym';
  var LS_DAILY_TASKS = 'tl212_daily_tasks_v1';

  var LEVELS = [
    { lv: 0, name: '入门', code: 'A0', desc: '零基础起步，常用词与短句' },
    { lv: 1, name: '基础', code: 'A1', desc: '基础日常沟通与简单句' },
    { lv: 2, name: '日常', code: 'A2', desc: '生活场景自由应对' },
    { lv: 3, name: '进阶', code: 'B1', desc: '租房、求职与职场表达' },
    { lv: 4, name: '熟练', code: 'B2', desc: '自然谈判、面试与讨论' },
    { lv: 5, name: '流利', code: 'C1', desc: '地道细微表达与复杂沟通' }
  ];

  var DAILY_EXPRS = [
    { en: "I'm running late.", zh: '我要迟到了' },
    { en: "Let's agree to disagree.", zh: '求同存异；各持己见' },
    { en: 'Could we meet halfway?', zh: '我们能各退一步吗？' },
    { en: 'Just a quick heads-up.', zh: '提前给你说一声。' },
    { en: 'That works for me.', zh: '我这边没问题。' },
    { en: 'Let me sleep on it.', zh: '让我考虑一晚再答复。' }
  ];

  /* First-visit 3-line level exchange on Arrival scene (p2) */
  var LEVEL_EXCHANGES = [
    {
      speaker: '奇奇 · 先聊 3 句',
      quote: '司机问：“Where are you heading?”',
      sub: '你怎么告诉他去哪？选一句最像你会说的。',
      choices: [
        { k: 'A', text: 'City, please.', score: 0 },
        { k: 'B', text: 'To the city centre, please.', score: 1 },
        { k: 'C', text: "Could you drop me at this address? I'm staying near the university.", score: 2 }
      ]
    },
    {
      speaker: '奇奇 · 先聊 3 句',
      quote: '司机又问：“Is this your first time here?”',
      sub: '他随口聊起来，你平时会怎么接？',
      choices: [
        { k: 'A', text: 'Yes, first time.', score: 0 },
        { k: 'B', text: 'Yes, I just arrived this morning.', score: 1 },
        { k: 'C', text: "Yes, I landed an hour ago and I'm still getting used to the time difference.", score: 2 }
      ]
    },
    {
      speaker: '奇奇 · 先聊 3 句',
      quote: '快到住处了，司机说：“I can drop you by the side gate if you like.”',
      sub: '最后一句，选最顺口的一句回他。',
      choices: [
        { k: 'A', text: 'Okay, thank you.', score: 0 },
        { k: 'B', text: "That's great, right by the gate is fine.", score: 1 },
        { k: 'C', text: 'That would be super helpful—I have two heavy suitcases, so closer to the gate is much easier.', score: 2 }
      ]
    }
  ];

  /* All 5 Life Panorama Stages — same stage keeps same place, events change people & state */
  var STAGES = [
    {
      id: 'arrival',
      name: '落地',
      day: 1,
      bg: 'img/life/life-arrival.jpg',
      bgPos: 'center 25%',
      cats: ['Travel Listening', 'Travel Reading', 'Civic Listening', 'Daily Listening'],
      events: [
        {
          id: 'arr_taxi',
          title: '机场外和司机对话',
          cardSub: '落地章节 · 刚出机场',
          who: '奇奇',
          quote: '司机问：“Do you want the motorway or the scenic route?”',
          zh: '刚落地坐上出租车，司机问走高速还是看风景的路线。你怎么回？',
          cardCta: '帮 Qiqi 回司机',
          choices: [
            { k: 'A', text: 'The motorway is fine, whichever is faster.', ok: true, tip: '自然地道：说明走高速、怎么快怎么来。' },
            { k: 'B', text: 'I\'m not sure. Which way do you recommend?', ok: false, soft: true, tip: '能接上话，但没说清想走哪条；直接说走高速更干脆。' },
            { k: 'C', text: 'Either is fine. Is it far from here?', ok: false, soft: true, tip: '礼貌，但没有回答走哪条路线；先选一条再问距离更好。' }
          ],
          doneTag: '主线完成 · 顺利出发',
          doneTitle: '司机笑着走了最快的高速。',
          nextHint: '办张本地电话卡和公交卡'
        },
        {
          id: 'arr_sim',
          title: '机场柜台办电话卡',
          cardSub: '落地章节 · 柜台排队',
          who: '奇奇',
          quote: '店员问：“How much data do you think you’ll need this month?”',
          zh: '办手机卡，店员问你这个月大概要多少流量。你怎么回？',
          cardCta: '帮 Qiqi 选套餐',
          choices: [
            { k: 'A', text: 'Around 10GB should be plenty for maps and messages.', ok: true, tip: '清晰说出流量需求和用途，非常实用。' },
            { k: 'B', text: 'I\'m not sure. What do most people get?', ok: false, soft: true, tip: '可以这样问，但没有说出自己的需求；直接说出流量需求更清楚。' },
            { k: 'C', text: 'Do you have a plan with unlimited calls?', ok: false, tip: '问的是通话，没有回答店员问的流量。' }
          ],
          doneTag: '主线完成 · 手机连上网了',
          doneTitle: '电话卡装好，地图和消息都能用了。',
          nextHint: '开始找房子，联系房东看房'
        }
      ]
    },
    {
      id: 'rent',
      name: '租房',
      day: 3,
      bg: 'img/life/life-scene.jpg',
      bgPos: 'center 18%',
      cats: ['NZ Life Listening', 'NZ Life Reading', 'Daily Listening', 'Daily Reading', 'Civic Reading'],
      events: [
        {
          id: 'rent_bond',
          title: '回房东押金',
          cardSub: '租房章节 · 房东刚回消息',
          who: '奇奇',
          quote: '房东说：“Bond is 4 weeks. Take it or leave it.”',
          zh: '押金要四周，还不让谈。你怎么回他？',
          cardCta: '帮 Qiqi 回房东',
          choices: [
            { k: 'A', text: 'Could we do two weeks instead?', ok: true, tip: '礼貌又有商量余地，用 Could we... 缓和语气。' },
            { k: 'B', text: "I'll think about it and let you know.", ok: true, tip: '先留出思考空间，不仓促答应，也很得体。' },
            { k: 'C', text: 'That\'s a lot. Could I pay two weeks now and the rest later?', ok: false, soft: true, tip: '押金一般要一次付清，这样谈不太容易被接受；商量少押几周或先考虑一下更合适。' }
          ],
          doneTag: '主线完成 · 押金谈成了',
          doneTitle: '房东同意押金改成两周。',
          nextHint: '确认交房租方式和水电网'
        },
        {
          id: 'rent_pay',
          title: '确认交房租与账单',
          cardSub: '租房章节 · 签合同前',
          who: '奇奇',
          quote: '房东说：“Rent is due every Monday. Power and internet are split.”',
          zh: '房东说每周一交房租，水电网平摊。你想确认大概多少钱，怎么问？',
          cardCta: '帮 Qiqi 问账单',
          choices: [
            { k: 'A', text: 'Roughly how much are the bills per week?', ok: true, tip: 'Roughly how much... 问大概费用最地道。' },
            { k: 'B', text: 'Okay, Monday is fine.', ok: false, soft: true, tip: '只答应了交租日，没有问到你想确认的账单费用。' },
            { k: 'C', text: 'Does the rent include power and internet?', ok: false, soft: true, tip: '相关，但房东已经说了要平摊，问每周大概多少更直接。' }
          ],
          doneTag: '主线完成 · 账单问清楚了',
          doneTitle: '房东发来了上个月的水电网明细。',
          nextHint: '住进去后，热水器出了点小毛病'
        },
        {
          id: 'rent_repair',
          title: '联系房东报修热水器',
          cardSub: '租房章节 · 报修',
          who: '奇奇',
          quote: '房东回：“Is it completely cold or just lukewarm?”',
          zh: '浴室热水器不热了，房东问是完全凉的还是温吞的。你怎么回？',
          cardCta: '帮 Qiqi 报修',
          choices: [
            { k: 'A', text: "It's completely cold since last night. Could someone take a look?", ok: true, tip: '说清现象、开始时间，并礼貌请求安排人来看。' },
            { k: 'B', text: 'It\'s just lukewarm, but it never gets properly hot.', ok: false, soft: true, tip: '能接上话，但前后说法矛盾；说清楚“完全是凉的”房东才好判断。' },
            { k: 'C', text: 'I\'m not sure, I haven\'t tried it yet.', ok: false, tip: '是你报修的，这样回答会让房东没法判断问题。' }
          ],
          doneTag: '主线完成 · 维修师傅约好了',
          doneTitle: '房东约了明天上午的维修师傅。',
          nextHint: '房东通知下周例行查房'
        },
        {
          id: 'rent_inspect',
          title: '应对房东例行检查',
          cardSub: '租房章节 · 查房通知',
          who: '奇奇',
          quote: '物业发消息：“We’d like to do a routine inspection this Thursday at 2pm.”',
          zh: '物业约周四下午两点例行查房，但你那会儿在外面，怎么礼貌回复？',
          cardCta: '帮 Qiqi 回物业',
          choices: [
            { k: 'A', text: "Thursday at 2pm is fine—I'll be out, so feel free to use the spare key.", ok: true, tip: '清晰确认时间，并告知可以用备用钥匙。' },
            { k: 'B', text: 'Thursday doesn\'t work for me. Can we do another day?', ok: false, soft: true, tip: '可以，但你周四不在家其实正好方便查房，直接确认时间并说明可以用备用钥匙更省事也更礼貌。' },
            { k: 'C', text: 'Okay, thanks for letting me know.', ok: false, soft: true, tip: '礼貌，但没说明你不在家、可以用备用钥匙，物业可能进不去。' }
          ],
          doneTag: '主线完成 · 查房顺利通过',
          doneTitle: '房子收拾得整整齐齐，查房一次通过。',
          nextHint: '安顿好了，开始准备找工作'
        },
        {
          id: 'rent_renew',
          title: '和房东谈续租',
          cardSub: '租房章节 · 租期快到',
          who: '奇奇',
          quote: '房东问：“Your fixed term ends next month. Would you like to renew?”',
          zh: '合同下个月到期，房东问要不要续租，你想问房租涨不涨。',
          cardCta: '帮 Qiqi 谈续租',
          choices: [
            { k: 'A', text: "I'd love to stay on—will the rent stay the same?", ok: true, tip: '先表达续租意愿，再自然确认房租。' },
            { k: 'B', text: 'I\'m not sure yet. Can I let you know next week?', ok: false, soft: true, tip: '可以，但没有问到你关心的房租会不会变。' },
            { k: 'C', text: 'Yes, I will renew. Thank you.', ok: false, soft: true, tip: '直接答应了，但没问房租是否保持不变。' }
          ],
          doneTag: '主线完成 · 续租谈妥',
          doneTitle: '房东答应维持原价再续半年。',
          nextHint: '如果以后换城市，还要会礼貌退租搬走'
        },
        {
          id: 'rent_moveout',
          title: '准备退租搬走',
          cardSub: '租房章节 · 退租交接',
          who: '奇奇',
          quote: '房东问：“When can we do the final walk-through for the bond refund?”',
          zh: '准备搬走退租，房东问什么时候一起做最后检查好退押金。',
          cardCta: '帮 Qiqi 约交接',
          choices: [
            { k: 'A', text: 'Friday morning after 10am works well—the place will be cleaned.', ok: true, tip: '给出明确时间并说明会打扫干净，退押金更顺利。' },
            { k: 'B', text: 'I\'m not sure yet. Can I confirm the day tomorrow?', ok: false, soft: true, tip: '可以，但直接给一个时间会更快约好。' },
            { k: 'C', text: 'Any time is fine, you can go in without me.', ok: false, soft: true, tip: '退租检查最好双方在场，方便当场确认押金。' }
          ],
          doneTag: '主线完成 · 租房全流程通关',
          doneTitle: '押金顺利退回，租房这一课你拿捏住了。',
          nextHint: '进入找工作阶段，投出第一份简历'
        }
      ]
    },
    {
      id: 'job',
      name: '找工作',
      day: 8,
      bg: 'img/life/life-job.jpg',
      bgPos: 'center 22%',
      cats: ['Business Listening', 'Business Reading', 'Workplace Listening', 'Workplace Reading'],
      events: [
        {
          id: 'job_call',
          title: '接到招聘方初筛电话',
          cardSub: '找工作章节 · HR 来电',
          who: '奇奇',
          quote: 'HR 问：“Are you available for a quick 15-minute chat tomorrow?”',
          zh: '投完简历，招聘方打来电话问明天能不能聊 15 分钟。你怎么回？',
          cardCta: '帮 Qiqi 回 HR',
          choices: [
            { k: 'A', text: "Yes, I'm free after 10am tomorrow. Does 10:30 work for you?", ok: true, tip: '给出明确时段并反问确认，高效专业。' },
            { k: 'B', text: 'Sorry, tomorrow is a bit busy. Would later this week work?', ok: false, soft: true, tip: '礼貌，但对方约的是明天，能约就尽量答应，免得错过机会。' },
            { k: 'C', text: 'Yes, sure. What is the chat about?', ok: false, soft: true, tip: '可以，但没有给出明天方便的时间，给出具体时间更清楚。' }
          ],
          doneTag: '主线完成 · 约上初筛了',
          doneTitle: 'HR 发来了明天 10:30 的日程邀请。',
          nextHint: '去咖啡馆请教前辈内推建议'
        },
        {
          id: 'job_coffee',
          title: '咖啡馆聊行业与内推',
          cardSub: '找工作章节 · 咖啡馆交流',
          who: '奇奇',
          quote: '前辈问：“What kind of role are you focusing on right now?”',
          zh: '约了行业前辈喝咖啡，对方问你现在主要看什么岗位。',
          cardCta: '帮 Qiqi 聊求职',
          choices: [
            { k: 'A', text: "I'm mainly looking at operations and project coordinator roles.", ok: true, tip: '直接说清目标方向，方便对方帮你留意机会。' },
            { k: 'B', text: 'I\'m still exploring, so I\'m open to a few different roles.', ok: false, soft: true, tip: '诚实，但比较笼统；说出具体方向更容易得到有用建议。' },
            { k: 'C', text: 'I\'m looking for something with good growth opportunities.', ok: false, tip: '说的是期望，没有回答你在看哪类岗位。' }
          ],
          doneTag: '主线完成 · 拿到内推线索',
          doneTitle: '前辈帮你把简历转给了团队负责人，很快收到面试通知！',
          nextHint: '进入面试阶段，准备自我介绍'
        }
      ]
    },
    {
      id: 'interview',
      name: '面试',
      day: 12,
      bg: 'img/life/life-interview.jpg',
      bgPos: 'center 20%',
      cats: ['Workplace Listening', 'Workplace Reading', 'Business Listening', 'Business Reading'],
      events: [
        {
          id: 'int_intro',
          title: '面试开场自我介绍',
          cardSub: '面试章节 · 会议室里',
          who: '奇奇',
          quote: '面试官说：“Tell me a bit about yourself and why this role interests you.”',
          zh: '面试刚开始，面试官让你简单介绍自己和为什么想做这个岗位。',
          cardCta: '帮 Qiqi 答面试官',
          choices: [
            { k: 'A', text: "I have three years in operations, and I'd love to bring that experience to your growing team.", ok: true, tip: '简明讲经历 + 结合对方团队需求，开头很加分。' },
            { k: 'B', text: 'I\'ve worked in a few different jobs, and this one seems interesting.', ok: false, soft: true, tip: '没错，但太笼统；说出年限和相关经验更有说服力。' },
            { k: 'C', text: 'I\'m interested because I\'m looking for a new job.', ok: false, soft: true, tip: '只说了自己的需要，没有说明为什么是这个岗位。' }
          ],
          doneTag: '主线完成 · 开场稳住了',
          doneTitle: '面试官频频点头，顺着你的经历继续往下聊。',
          nextHint: '到了反问面试官环节'
        },
        {
          id: 'int_ask',
          title: '反问面试官与谈期待',
          cardSub: '面试章节 · 最后一轮提问',
          who: '奇奇',
          quote: '面试官问：“Do you have any questions for us before we wrap up?”',
          zh: '面试快结束了，面试官问你还有什么想问的。怎么问最显专业？',
          cardCta: '帮 Qiqi 提问',
          choices: [
            { k: 'A', text: 'What does success look like in the first 90 days for this role?', ok: true, tip: '非常经典的加分问题，展示你关注产出与上手速度。' },
            { k: 'B', text: 'No, I think you have covered everything. Thank you.', ok: false, soft: true, tip: '礼貌，但错过了展示主动性的机会；问一个有深度的问题更好。' },
            { k: 'C', text: 'When will I hear back from you?', ok: false, soft: true, tip: '可以问，但偏流程；问岗位本身的问题更能体现专业度。' }
          ],
          doneTag: '主线完成 · 拿到 Offer 了！',
          doneTitle: '第二天就收到了录用邮件，准备入职上班！',
          nextHint: '进入上班阶段，迎接第一天'
        }
      ]
    },
    {
      id: 'work',
      name: '上班',
      day: 18,
      bg: 'img/life/life-work.jpg',
      bgPos: 'center 22%',
      cats: ['Workplace Listening', 'Workplace Reading', 'Tech Listening', 'Tech Reading', 'Business Reading'],
      events: [
        {
          id: 'work_standup',
          title: '晨会同步今天进度',
          cardSub: '上班章节 · 团队站会',
          who: '奇奇',
          quote: '主管问：“Could you give us a quick update on the client report?”',
          zh: '早会轮到你发言，主管让你简短同步一下客户报告的进度。',
          cardCta: '帮 Qiqi 做汇报',
          choices: [
            { k: 'A', text: "I've finished the data section and I'll share the full draft by 3pm.", ok: true, tip: '先说已完成，再给明确交付时间，职场最受用。' },
            { k: 'B', text: 'It\'s going okay. I\'ll send it when it\'s done.', ok: false, soft: true, tip: '太笼统，没有说进度和交付时间。' },
            { k: 'C', text: 'I haven\'t finished it yet, but I\'m working on it.', ok: false, soft: true, tip: '诚实，但没说完成了哪部分、什么时候能交。' }
          ],
          doneTag: '主线完成 · 站会表现很稳',
          doneTitle: '主管说很清楚，同事也在群里给你点了个赞。',
          nextHint: '午休时，房东突然发来续租消息'
        },
        {
          id: 'work_landlord_return',
          title: '上班中途：房东发来续租消息',
          cardSub: '上班章节 · 租房话题回来了',
          who: '奇奇',
          quote: '房东发来微信：“Hi, the lease is up next month—are you keen to extend another 6 months?”',
          zh: '刚上班没多久，房东又找来了，问下个月要不要再续租半年。生活里的事总是连着的，你怎么回？',
          cardCta: '帮 Qiqi 回房东',
          choices: [
            { k: 'A', text: "Yes, I'm keen! Could we keep the current rent and confirm by Friday?", ok: true, tip: '上班再忙也能干净利落回房东：表态 + 确认价格 + 给节点。' },
            { k: 'B', text: 'Thanks for asking. Can I get back to you by the weekend?', ok: false, soft: true, tip: '礼貌，但没有表明态度；直接表明态度更明确。' },
            { k: 'C', text: 'Maybe. I need to think about where I want to live.', ok: false, soft: true, tip: '含糊，房东不知道你是否愿意续租。' }
          ],
          doneTag: '主线完成 · 工作生活两不误',
          doneTitle: '房东很快回了个赞。工作稳了，住处也稳了。',
          nextHint: '继续在上班阶段练更多真实场景'
        }
      ]
    }
  ];

  /* ---------------- Helpers ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getApp() { return window.appState || window.__TL_APP || {}; }
  function getUser() {
    var a = getApp();
    return a.currentUser || a.user || null;
  }
  function isLoggedIn() {
    return (document.body.classList.contains('tl69') && !document.body.classList.contains('tl69-landing')) || !!getUser();
  }

  function getLevel() {
    var a = getApp();
    if (typeof a.currentLevel === 'number' && a.currentLevel >= 0 && a.currentLevel <= 5) return a.currentLevel;
    var v = null;
    try { v = localStorage.getItem(LS_LEVEL); } catch (_) {}
    if (v != null && v !== '') {
      var n = parseInt(v, 10);
      if (!isNaN(n) && n >= 0 && n <= 5) return n;
    }
    return 3; /* default 进阶 */
  }
  function setLevel(lv) {
    lv = Math.max(0, Math.min(5, parseInt(lv, 10) || 0));
    try { localStorage.setItem(LS_LEVEL, String(lv)); } catch (_) {}
    var a = getApp();
    if (a) a.currentLevel = lv;
    renderAllHome();
  }
  function levelObj(lv) { return LEVELS[lv] || LEVELS[3]; }

  function loadState() {
    try {
      var s = JSON.parse(localStorage.getItem(LS_STATE) || 'null');
      if (s && typeof s.stageIdx === 'number' && typeof s.eventIdx === 'number') return s;
    } catch (_) {}
    return { stageIdx: 0, eventIdx: 0, completed: [] }; /* T-214: no saved progress starts at 落地 (was 租房, which skipped 落地) */
  }
  function saveState(st) {
    try { localStorage.setItem(LS_STATE, JSON.stringify(st)); } catch (_) {}
  }
  function getCurStageEvent() {
    var st = loadState();
    var s = STAGES[st.stageIdx] || STAGES[0];
    var e = s.events[st.eventIdx] || s.events[0];
    var done = Array.isArray(st.completed) ? st.completed : [];
    var guard = 0;
    while (e && done.indexOf(e.id) >= 0 && guard < 40) {
      guard++;
      var nextEv = (st.eventIdx || 0) + 1;
      var nextSt = st.stageIdx || 0;
      if (nextEv >= s.events.length) { nextSt = (nextSt + 1) % STAGES.length; nextEv = 0; }
      st.stageIdx = nextSt; st.eventIdx = nextEv;
      s = STAGES[st.stageIdx] || STAGES[0];
      e = s.events[st.eventIdx] || s.events[0];
    }
    if (guard) saveState(st);
    return { st: st, stage: s, event: e };
  }

  function refreshWallet(pts) {
    try {
      if (typeof pts === 'number' && typeof window.t252ApplyPoints === 'function') window.t252ApplyPoints(pts);
      var el = document.getElementById('tl69Pts');
      var uu = getUser();
      if (el && uu && typeof uu.points === 'number') el.textContent = '⭐ ' + uu.points + '分';
      if (typeof window.syncCurrentUserToUI === 'function') window.syncCurrentUserToUI();
    } catch (_) {}
  }

  function getCoins() {
    var a = getApp(), u = getUser();
    if (u && typeof u.points === 'number') return u.points;
    if (typeof a.userPoints === 'number') return a.userPoints;
    var el = $('tl69Pts');
    if (el) {
      var m = (el.textContent || '').match(/\d+/);
      if (m) return parseInt(m[0], 10);
    }
    return 0;
  }
  function getStreak() {
    var u = getUser(), a = getApp();
    try {
      if (u && typeof window.tlStudyStreak === 'function') return window.tlStudyStreak(u) || 0;
    } catch (_) {}
    if (u && typeof u.streak === 'number') return u.streak;
    if (typeof a.streak === 'number') return a.streak;
    var el = $('tl69Streak');
    if (el) {
      var m = (el.textContent || '').match(/\d+/);
      if (m) return parseInt(m[0], 10);
    }
    return 0;
  }
  function wrongTaskLabel(wrong) {
    var reviewed = serverDailyState && typeof serverDailyState.wrong_reviewed === 'number' ? serverDailyState.wrong_reviewed : 0;
    var need = serverDailyState && typeof serverDailyState.wrong_need === 'number' ? serverDailyState.wrong_need : Math.min(5, Math.max(wrong, 0));
    if (!need && wrong <= 0) return '今日暂无待复习错题';
    if (!need) need = Math.min(5, wrong);
    return '复习 ' + need + ' 道错题（已复习 ' + reviewed + '/' + need + '）';
  }

  function getWrongCount() {
    var b = $('wrongBookDueBadge');
    if (b && !b.classList.contains('hidden')) {
      var n = parseInt((b.textContent || '').trim(), 10);
      if (!isNaN(n) && n >= 0) return n;
    }
    var a = getApp();
    if (Array.isArray(a.wrongBook)) return a.wrongBook.length;
    return 0;
  }
  function getHarvestCount() {
    try {
      if (window.tlFarm && typeof window.tlFarm.readyCount === 'function') {
        var c = window.tlFarm.readyCount();
        if (typeof c === 'number' && c >= 0) return c;
      }
      if (window.tlFarm && window.tlFarm.state && Array.isArray(window.tlFarm.state.plots)) {
        return window.tlFarm.state.plots.filter(function (p) { return p && p.state === 'ready'; }).length;
      }
    } catch (_) {}
    return 0;
  }

  /* ---------------- Daily Tasks Tracking & +50 Coins Bonus (1x/day NZ time) ---------------- */
  function aucklandTodayStr() {
    try {
      var parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Pacific/Auckland',
        year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      var y = '', m = '', d = '';
      parts.forEach(function (p) {
        if (p.type === 'year') y = p.value;
        if (p.type === 'month') m = p.value;
        if (p.type === 'day') d = p.value;
      });
      if (y && m && d) return y + '-' + m + '-' + d;
    } catch (_) {}
    var dt = new Date();
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }

  function dailyTaskStorageKey() {
    var u = getUser();
    var uid = (u && u.id) ? String(u.id) : 'anon';
    return LS_DAILY_TASKS + ':' + uid;
  }

  function loadDailyTasks() {
    var day = aucklandTodayStr();
    try {
      var raw = JSON.parse(localStorage.getItem(dailyTaskStorageKey()) || 'null');
      if (raw && raw.day === day && raw.done) {
        return {
          day: day,
          done: {
            main: !!raw.done.main,
            farm: !!raw.done.farm,
            pet: !!raw.done.pet,
            wrong: !!raw.done.wrong
          },
          bonusClaimed: !!raw.bonusClaimed,
          bonusError: ''
        };
      }
    } catch (_) {}
    return {
      day: day,
      done: { main: false, farm: false, pet: false, wrong: false },
      bonusClaimed: false,
      bonusError: ''
    };
  }

  function saveDailyTasks(dt) {
    try {
      localStorage.setItem(dailyTaskStorageKey(), JSON.stringify({
        day: dt.day,
        done: dt.done,
        bonusClaimed: !!dt.bonusClaimed
      }));
    } catch (_) {}
  }

  var bonusClaimInFlight = false;
  var bonusLastErr = '';
  var serverDailyState = null;
  var serverDailyFetchedAt = 0;
  var serverDailyInFlight = false;

  // Only a server pet row (created by adopt_pet) counts. Local yard saves never prove adoption.
  function adoptedPetRecord() {
    try {
      var u = window.appState && window.appState.currentUser;
      if (!u || !u.id) return null;
      var rec = (typeof window.currentPetRecord === 'function' ? window.currentPetRecord() : null) ||
        (window.appState && window.appState.petStatus && window.appState.petStatus.pet) || null;
      if (rec && rec.id && rec.created_at && String(rec.user_id || '') === String(u.id) && rec.adopted !== false) return rec;
    } catch (_) {}
    return null;
  }

  function trustedTownPet() {
    try {
      var u = window.appState && window.appState.currentUser;
      if (!u || !u.id) return null;
      // Once the main pet status is loaded, it is authoritative, including "no pet".
      if (window.appState.petStatus && window.appState.petStatus.ok) return null;
      if (window.TownApp && typeof window.TownApp.getState === 'function') {
        if (typeof window.TownApp.isVisiting === 'function' && window.TownApp.isVisiting()) return null;
        var tst = window.TownApp.getState();
        var pet = tst && tst.home && tst.home.pet;
        if (pet && pet.adopted === true && pet.name) return pet;
      }
    } catch (_) {}
    return null;
  }

  function getPetDisplayName() {
    var pet = adoptedPetRecord() || trustedTownPet();
    if (pet && pet.name && String(pet.name).trim()) return String(pet.name).trim();
    return '宠物';
  }

  function hasAdoptedPetForTask() {
    return !!(adoptedPetRecord() || trustedTownPet());
  }

  function markLocalDailyTask(taskKey) {
    if (!taskKey) return;
    var day = aucklandTodayStr();
    if (taskKey === 'town') {
      try { localStorage.setItem('tl_town_daily_done_' + day, 'true'); } catch (_) {}
    } else {
      var dt = loadDailyTasks();
      dt.done[taskKey] = true;
      saveDailyTasks(dt);
    }
    renderAllHome();
  }

  function getEffectiveDailyState() {
    var wrong = getWrongCount();
    var localDt = loadDailyTasks();
    var ld = (localDt && localDt.done) || {};
    var townLocal = false;
    try { townLocal = JSON.parse(localStorage.getItem('tl_town_daily_done_' + aucklandTodayStr()) || 'false') === true; } catch (_) {}
    if (serverDailyState && serverDailyState.day === aucklandTodayStr()) {
      var eff = {
        main: !!serverDailyState.main || !!ld.main,
        farm: !!serverDailyState.farm || !!ld.farm,
        pet: !!serverDailyState.pet || !!ld.pet,
        wrong: !!serverDailyState.wrong,
        town: !!serverDailyState.town || townLocal
      };
      var count = (eff.main ? 1 : 0) + (eff.farm ? 1 : 0) + (eff.pet ? 1 : 0) + (eff.wrong ? 1 : 0) + (eff.town ? 1 : 0);
      return {
        eff: eff,
        count: count,
        allDone: !!serverDailyState.all_done || count >= 5,
        claimed: !!serverDailyState.claimed
      };
    }
    var eff0 = {
      main: !!ld.main,
      farm: !!ld.farm,
      pet: !!ld.pet,
      wrong: !!ld.wrong && wrong === 0,
      town: townLocal
    };
    var count0 = (eff0.main ? 1 : 0) + (eff0.farm ? 1 : 0) + (eff0.pet ? 1 : 0) + (eff0.wrong ? 1 : 0) + (eff0.town ? 1 : 0);
    return {
      eff: eff0,
      count: count0,
      allDone: count0 >= 5,
      claimed: !!localDt.bonusClaimed
    };
  }

  async function refreshServerDailyStatus(force) {
    if (!window.sb || !window.sb.rpc || !getUser()) return;
    var now = Date.now();
    if (!force && document.hidden) return; /* T-257: no background polling */
    if (!force && (serverDailyInFlight || now - serverDailyFetchedAt < 60000)) return; /* T-257: 8s -> 60s */
    serverDailyInFlight = true;
    try {
      var res = await window.sb.rpc('get_daily_tasks_status');
      if (res && !res.error && res.data && res.data.ok) {
        serverDailyState = res.data;
        serverDailyFetchedAt = Date.now();
        bonusLastErr = '';
        renderAllHome();
      }
    } catch (_) {
    } finally {
      serverDailyInFlight = false;
    }
  }

  async function claimDailyTasksBonus() {
    var st = getEffectiveDailyState();
    if (!st.allDone || st.claimed || bonusClaimInFlight) return;
    bonusClaimInFlight = true;
    bonusLastErr = '';
    renderAllHome();
    try {
      if (!window.sb || !window.sb.rpc) throw new Error('no_sb');
      var res = await window.sb.rpc('claim_daily_tasks_all_bonus');
      if (res && res.error) {
        bonusLastErr = '领取失败，请稍后重试';
        return;
      }
      var data = (res && res.data) || {};
      if (data.ok || data.already_claimed) {
        if (serverDailyState) serverDailyState.claimed = true;
        if (typeof data.points === 'number') {
          var u = getUser(), a = getApp();
          if (u) u.points = data.points;
          if (a) a.userPoints = data.points;
        }
        if (typeof data.points === 'number') refreshWallet(data.points);
        if (data.ok && data.awarded === 0) {
          bonusLastErr = '奖励这次没有入账，金币没有增加';
        } else if (data.ok && typeof window.showToast === 'function') {
          window.showToast('🎉 今日任务全部完成，额外奖励 +50 金币！', 'success');
        }
      } else if (data.reason === 'tasks_incomplete') {
        var miss = Array.isArray(data.missing) ? data.missing : [];
        var names = { main: '主线剧情', farm: '农场种植', pet: '喂宠物', wrong: '错题复习', town: '小镇咖啡馆' };
        var labels = miss.map(function (k) { return names[k] || k; }).filter(Boolean);
        bonusLastErr = labels.length ? ('还差：' + labels.join('、')) : '请先完成全部今日任务后再领取';
        refreshServerDailyStatus(true);
      } else {
        bonusLastErr = '领取失败，请稍后重试';
      }
    } catch (_) {
      bonusLastErr = '领取失败，请稍后重试';
    } finally {
      bonusClaimInFlight = false;
      renderAllHome();
    }
  }

  function formatDateZh() {
    var d = new Date();
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · 星期' + '日一二三四五六'[d.getDay()];
  }

  function getTodayExpr() {
    try {
      if (typeof window.tlTodayExpr === 'function') {
        var it = window.tlTodayExpr();
        if (it && it.en) return it;
      }
    } catch (_) {}
    var idx = new Date().getDate() % DAILY_EXPRS.length;
    return DAILY_EXPRS[idx];
  }

  /* ---------------- Reusable Question Bank Picker ---------------- */
  function pickBankQuestions(stage, lv, count) {
    try { if (typeof window.tlEnsureBanks === 'function') window.tlEnsureBanks(); } catch (_) {}
    var banks = window.__TL_LAZY_BANKS_DATA;
    if (!banks) return [];
    var pool = [];
    Object.keys(banks).forEach(function (k) {
      var arr = banks[k];
      if (!Array.isArray(arr)) return;
      for (var i = 0; i < arr.length; i++) {
        var q = arr[i];
        if (!q || !Array.isArray(q.options) || q.options.length < 2 || typeof q.answerIndex !== 'number') continue;
        pool.push(q);
      }
    });
    if (!pool.length) return [];
    /* Filter by level first (exact match, or lv===0 -> ZERO bank, else nearest) */
    var lvPool = pool.filter(function (q) { return Number(q.level) === lv; });
    if (lvPool.length < count) {
      lvPool = pool.filter(function (q) { return Math.abs(Number(q.level) - lv) <= 1; });
    }
    if (!lvPool.length) lvPool = pool;

    /* Prefer categories matching the stage */
    var cats = stage.cats || [];
    var catPool = lvPool.filter(function (q) {
      var c = String(q.category || '');
      for (var i = 0; i < cats.length; i++) {
        if (c.indexOf(cats[i]) >= 0) return true;
      }
      return false;
    });
    var src = catPool.length >= count ? catPool : lvPool;

    /* Deterministic-ish shuffle by day + stage so questions vary without jarring jumps */
    var seed = (new Date().getDate() * 31 + stage.day * 7 + lv * 13) % src.length;
    var out = [];
    var step = Math.max(1, Math.floor(src.length / Math.max(count + 1, 3)));
    for (var j = 0; j < src.length && out.length < count; j++) {
      var cand = src[(seed + j * step) % src.length];
      if (out.indexOf(cand) < 0) out.push(cand);
    }
    return out;
  }

  /* ---------------- 1. HOMEPAGE V2 RENDERER ---------------- */
  function buildBrandBarHTML() {
    var u = getUser();
    var uname = (u && u.name) ? String(u.name) : '学习者';
    var uid = (u && u.id) ? String(u.id) : '';
    var initial = uname.trim().charAt(0).toUpperCase() || 'T';
    var badges = '';
    try {
      if (uid && typeof window.tlMemberBadge === 'function') badges += window.tlMemberBadge(uid) || '';
    } catch (_) {}
    try {
      if (u && typeof window.tlRankBadge === 'function') badges += window.tlRankBadge(u) || '';
    } catch (_) {}
    return (
      '<div class="tl212-brandbar">' +
        '<div class="tl212-brand">' +
          '<span class="m"><img src="img/life/pet-kiwi.webp" alt=""></span>' +
          '<span class="w">Team<em>Lingua</em></span>' +
        '</div>' +
        '<div class="tl212-user">' +
          '<span class="av">' + esc(initial) + '</span>' +
          '<span class="un">' + esc(uname) + '</span>' +
          badges +
        '</div>' +
      '</div>'
    );
  }

  function buildQiqiCardHTML(stage, ev) {
    var ds = getEffectiveDailyState();
    var st = loadState();
    var mainDone = !!(ds.eff && ds.eff.main) || (Array.isArray(st.completed) && st.completed.indexOf(ev.id) >= 0);
    return (
      '<div class="tl212-qiqi-card' + (mainDone ? ' is-done' : '') + '" data-tl212="open-pano" role="button" tabindex="0">' +
        '<div class="tl212-qiqi-head">' +
          '<div class="tl212-qiqi-av"><img src="img/life/qiqi-avatar.png" alt="Qiqi"></div>' +
          '<div class="tl212-qiqi-meta">' +
            '<div class="tl212-qiqi-title">' + (mainDone ? 'Qiqi 主线已推进' : 'Qiqi 急找你') + '</div>' +
            '<div class="tl212-qiqi-sub">' + esc(ev.cardSub || (stage.name + '章节')) + '</div>' +
          '</div>' +
          '<span class="tl212-qiqi-badge' + (mainDone ? ' done' : '') + '" style="' + (mainDone ? 'background:#DCFCE7;color:#166534;border-color:#86EFAC' : '') + '">' + (mainDone ? '✓ 已完成' : '待处理') + '</span>' +
        '</div>' +
        '<div class="tl212-qiqi-bubble">' +
          '<div class="en">' + esc(ev.quote) + '</div>' +
          '<div class="zh">' + esc(ev.zh) + '</div>' +
        '</div>' +
        '<button type="button" class="tl212-qiqi-cta" data-tl212="open-pano">' +
          esc(mainDone ? '继续下一段主线 · 进入我的人生' : (ev.cardCta || '帮 Qiqi 处理 · 进入我的人生')) + ' ›' +
        '</button>' +
      '</div>'
    );
  }

  function buildTasksHTML(stage, ev) {
    var harvest = getHarvestCount();
    var wrong = getWrongCount();
    var ds = getEffectiveDailyState();
    var bonusHtml = '';
    var en = tl212IsEn();
    if (ds.claimed) {
      bonusHtml = '<div class="tl212-bonus-bar claimed"><span style="display:inline-flex;align-items:center;gap:6px"><span>🎉</span><span>' + (en ? 'All daily tasks done! Bonus claimed: <b>+50 Coins</b>' : '今日任务全部完成，已额外奖励 <b>+50 金币</b>') + '</span></span></div>';
    } else if (ds.allDone) {
      bonusHtml =
        '<div class="tl212-bonus-bar">' +
          '<span>' + esc(bonusClaimInFlight ? (en ? 'Sending +50 Coins…' : '正在发放 +50 金币…') : (bonusLastErr || (en ? 'All daily tasks done! Claim +50 Coins' : '今日任务已全部完成，额外奖励 +50 金币'))) + '</span>' +
          '<button type="button" class="tl212-bonus-btn" data-tl212="claim-daily-bonus"' + (bonusClaimInFlight ? ' disabled' : '') + '>' +
            (bonusClaimInFlight ? (en ? 'Claiming…' : '发放中…') : (en ? 'Claim +50 Coins' : '领取 +50 金币')) +
          '</button>' +
        '</div>';
    } else {
      bonusHtml =
        '<div class="tl212-bonus-bar">' +
          '<span style="display:inline-flex;align-items:center;gap:6px"><span style="flex:none;line-height:1">🪙</span><span>' + (en ? 'Finish all for bonus <b>+50 Coins</b> (1×/day)' : '全部完成额外奖励 <b>+50 金币</b>（每日 1 次）') + '</span></span>' +
          '<span>' + ds.count + '/5</span>' +
        '</div>';
    }
    var html = (
      '<div class="tl212-sec" id="tl253Tasks">' +
        '<div class="tl212-sec-h tl253-task-head">' +
          '<b>' + (en ? 'Today ' : '今日任务 ') + ds.count + '/5</b>' +
          '<span class="tl253-task-sep">·</span>' +
          (ds.allDone && !ds.claimed
            ? '<button type="button" class="tl253-head-claim" data-tl212="claim-daily-bonus"' + (bonusClaimInFlight ? ' disabled' : '') + ' title="' + esc(bonusLastErr || '') + '">' +
                (bonusClaimInFlight ? (en ? 'Claiming…' : '正在发放…') : (bonusLastErr ? (en ? 'Retry +50' : '重试领取 +50') : (en ? 'Claim +50' : '领取奖励 +50'))) +
              '</button>'
            : '<span class="tl253-task-bonus">' + (ds.claimed ? (en ? 'Bonus claimed +50' : '已领取奖励 +50') : (en ? 'Finish all +50' : '全部完成 +50')) + '</span>') +
        '</div>' +
        '<button type="button" class="tl212-task' + (ds.eff.main ? ' done' : '') + '" data-tl212="open-pano">' +
          '<div class="tl212-ico">🏠</div>' +
          '<div class="tl212-t"><b>' + esc(ev.title) + '</b><small>' + esc(stage.name) + '章节 · 主线</small></div>' +
          (ds.eff.main ? '<span class="tl212-tag done">✓ 已完成</span>' : '<span class="tl212-tag main">主线</span>') +
        '</button>' +
        '<button type="button" class="tl212-task' + (ds.eff.farm ? ' done' : '') + '" data-tl212="go-farm">' +
          '<div class="tl212-ico">🌱</div>' +
          '<div class="tl212-t"><b>' + (harvest > 0 ? ('菜地有 ' + harvest + ' 块可以收') : '去家园看看菜地') + '</b><small>去家园收菜、再种上</small></div>' +
          (ds.eff.farm ? '<span class="tl212-tag done">✓ 已完成</span>' : '<span class="tl212-tag side">支线</span>') +
        '</button>' +
        '<button type="button" class="tl212-task' + (ds.eff.pet ? ' done' : '') + '" data-tl212="go-pet">' +
          '<div class="tl212-ico"><img src="img/life/pet-kiwi.webp" alt="' + esc(getPetDisplayName()) + '"></div>' +
          '<div class="tl212-t"><b>' + (hasAdoptedPetForTask() ? ('去喂一下' + esc(getPetDisplayName())) : '去领养一只宠物') + '</b><small>家园 · 宠物</small></div>' +
          (ds.eff.pet ? '<span class="tl212-tag done">✓ 已完成</span>' : '<span class="tl212-tag side">支线</span>') +
        '</button>' +
        '<button type="button" class="tl212-task' + (ds.eff.wrong ? ' done' : '') + '" data-tl212="go-wrong">' +
          '<div class="tl212-ico">📒</div>' +
          '<div class="tl212-t"><b>' + wrongTaskLabel(wrong) + '</b><small>错题复习</small></div>' +
          (ds.eff.wrong ? '<span class="tl212-tag done">✓ 已完成</span>' : '<span class="tl212-tag side">支线</span>') +
        '</button>' +
        '<button type="button" class="tl212-task' + (ds.eff.town ? ' done' : '') + '" data-tl212="go-town">' +
          '<div class="tl212-ico">☕</div>' +
          '<div class="tl212-t"><b>去小镇咖啡馆完成 1 次英语对话</b><small>小镇每日任务</small></div>' +
          (ds.eff.town ? '<span class="tl212-tag done">✓ 已完成</span>' : '<span class="tl212-tag side">支线</span>') +
        '</button>' +
        bonusHtml +
        '<button type="button" class="tl253-tasks-toggle" id="tlHomeTasksToggle" aria-expanded="false" aria-controls="tl253Tasks">查看全部</button>' +
      '</div>'
    );
    var template = document.createElement('template');
    template.innerHTML = html;
    syncHomeTaskToggle(template.content);
    return template.innerHTML;
  }

  function ivCopy() {
    var l = 'zh';
    try { l = String((window.getLang && window.getLang()) || localStorage.getItem('tl_lang') || 'zh').slice(0, 2).toLowerCase(); } catch (_) {}
    return ({
      zh: ['AI 英语面试官', '免费试练 1 题'],
      en: ['AI English Interviewer', 'Try 1 question free'],
      ja: ['AI 英語面接官', '1問無料で体験'],
      es: ['Entrevistador de inglés con IA', 'Prueba 1 pregunta gratis'],
      vi: ['Người phỏng vấn tiếng Anh AI', 'Thử miễn phí 1 câu'],
      ko: ['AI 영어 면접관', '1문제 무료 체험'],
      th: ['ผู้สัมภาษณ์ภาษาอังกฤษ AI', 'ลองฟรี 1 ข้อ']
    })[l] || ['AI English Interviewer', 'Try 1 question free'];
  }

  function buildInterviewHTML() {
    return (
      '<div class="tl212-sec tl212-iv-sec">' +
        '<a class="tl212-task tl212-iv-link" href="https://teamlingua.app/interview/?src=home_app_mid" title="已上线 · 真实英文面试模拟">' +
          '<div class="tl212-ico">🎙️</div>' +
          '<div class="tl212-t"><b>' + ivCopy()[0] + '</b></div>' +
          '<span class="tl212-tag main">' + ivCopy()[1] + '</span>' +
        '</a>' +
      '</div>'
    );
  }

  function buildPillsHTML() {
    return (
      '<div class="tl212-pills">' +
        '<span class="tl212-pill">🔥 ' + getStreak() + '天</span>' +
        '<span class="tl212-pill">🪙 ' + getCoins() + ' 金币</span>' +
      '</div>'
    );
  }

  function buildArenaHTML() {
    return (
      '<a class="tl212-arena" href="/pk/?src=home_card">' +
        '<img src="img/life/pet-kiwi.webp" alt="奇奇 Boss">' +
        '<div class="t"><b>单词擂台</b><small>本周奇奇 Boss 全站一起打</small></div>' +
        '<span class="btn">进入</span>' +
      '</a>'
    );
  }

  var lastHomeHtml = '';
  var lastRailHtml = '';
  var preloadedBg = '';
  var homeTasksExpanded = false;
  var homeModesMarker = null;

  function restoreHomeModes() {
    var modes = $('tl69Modes');
    if (homeModesMarker && homeModesMarker.parentNode) {
      var parent = homeModesMarker.parentNode;
      if (modes && $('tl212Home') && $('tl212Home').contains(modes)) {
        parent.insertBefore(modes, homeModesMarker);
        var home = $('tl212Home');
        var ov = home.querySelector(':scope > #r104Overall');
        if (ov) parent.insertBefore(ov, modes);
        var entries = home.querySelector(':scope > .tl99-entries');
        if (entries) modes.insertAdjacentElement('afterend', entries);
      }
      parent.removeChild(homeModesMarker);
    }
    homeModesMarker = null;
  }

  var HOME_TASK_KEYS = {
    'open-pano': 'main', 'go-farm': 'farm', 'go-pet': 'pet', 'go-wrong': 'wrong', 'go-town': 'town'
  };
  function syncHomeTaskToggle(box) {
    var sec = box && box.querySelector('#tl253Tasks');
    if (!sec) return;
    var original = ['open-pano', 'go-farm', 'go-pet', 'go-wrong', 'go-town'];
    var eff = getEffectiveDailyState().eff;
    var tasks = Array.prototype.filter.call(sec.children, function (child) {
      return child.matches('.tl212-task') && !child.matches('.tl213-more-entry, .tl212-iv-link');
    });
    function isDone(el) {
      var key = HOME_TASK_KEYS[el.getAttribute('data-tl212')];
      if (key) return !!eff[key];
      return el.classList.contains('done') || !!el.querySelector('.tl212-tag.done');
    }
    tasks.forEach(function (el, i) {
      el._tlTaskDone = isDone(el);
      var idx = original.indexOf(el.getAttribute('data-tl212'));
      el._tlTaskIndex = idx >= 0 ? idx : original.length + i;
      if (el.classList.contains('done') !== el._tlTaskDone) el.classList.toggle('done', el._tlTaskDone);
    });
    var sorted = tasks.slice().sort(function (a, b) {
      if (a._tlTaskDone !== b._tlTaskDone) return a._tlTaskDone ? 1 : -1;
      return a._tlTaskIndex - b._tlTaskIndex;
    });
    var bonus = sec.querySelector(':scope > .tl212-bonus-bar');
    var toggle = sec.querySelector('#tlHomeTasksToggle');
    var unfinished = sorted.filter(function (el) { return !el._tlTaskDone; });
    var completed = sorted.filter(function (el) { return el._tlTaskDone; });
    var middle = Array.prototype.filter.call(sec.children, function (el) {
      return !el.matches('.tl253-task-head, .tl212-bonus-bar') && el !== toggle && tasks.indexOf(el) < 0;
    });
    var head = sec.querySelector(':scope > .tl253-task-head');
    var desired = [];
    if (head) desired.push(head);
    desired = desired.concat(unfinished);
    if (bonus) desired.push(bonus);
    desired = desired.concat(middle, completed);
    if (toggle) desired.push(toggle);
    desired.forEach(function (el, i) {
      if (sec.children[i] !== el) sec.insertBefore(el, sec.children[i] || null);
    });
    sorted.forEach(function (child) {
      var hide = child._tlTaskDone || unfinished.indexOf(child) >= 3;
      if (child.classList.contains('tl253-extra') !== hide) child.classList.toggle('tl253-extra', hide);
    });
    if (sec.classList.contains('tl253-expanded') !== homeTasksExpanded) sec.classList.toggle('tl253-expanded', homeTasksExpanded);
    if (toggle) {
      var en = tl212IsEn();
      var label = homeTasksExpanded ? (en ? 'Show less' : '收起') : (en ? 'View all' : '查看全部');
      var expanded = homeTasksExpanded ? 'true' : 'false';
      if (toggle.getAttribute('aria-expanded') !== expanded) toggle.setAttribute('aria-expanded', expanded);
      if (toggle.textContent !== label) toggle.textContent = label;
    }
  }

  var homeTaskObserver = null;
  var homeTaskObservedBox = null;
  function watchHomeTasks(box) {
    if (!window.MutationObserver || homeTaskObservedBox === box) return;
    if (homeTaskObserver) homeTaskObserver.disconnect();
    homeTaskObservedBox = box;
    homeTaskObserver = new MutationObserver(function (mutations) {
      var relevant = mutations.some(function (m) {
        var el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        if (!el) return false;
        if (el.closest && el.closest('#tl253Tasks')) return true;
        return Array.prototype.some.call(m.addedNodes || [], function (n) {
          return n.nodeType === 1 && (n.id === 'tl253Tasks' || (n.querySelector && n.querySelector('#tl253Tasks')));
        });
      });
      if (relevant) syncHomeTaskToggle(box);
    });
    homeTaskObserver.observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  function placeHomeModes(homeHost, box) {
    var modes = $('tl69Modes');
    var story = box.querySelector('.tl212-qiqi-card');
    var cl = document.body.classList;
    var active = cl.contains('tl69') && cl.contains('tl69-tab-learn') && !cl.contains('tl69-focus') && !cl.contains('tl69-landing') && !cl.contains('tl213-more');
    if (!modes || !story || !active) {
      restoreHomeModes();
      return;
    }
    if (story.nextElementSibling === modes) return;
    if (modes.parentNode === homeHost) {
      if (homeModesMarker && homeModesMarker.parentNode) homeModesMarker.parentNode.removeChild(homeModesMarker);
      homeModesMarker = document.createElement('div');
      homeModesMarker.id = 'tl253ModesAnchor';
      homeModesMarker.hidden = true;
      homeHost.insertBefore(homeModesMarker, modes);
    }
    story.insertAdjacentElement('afterend', modes);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest || !t.closest('#tlHomeTasksToggle')) return;
    homeTasksExpanded = !homeTasksExpanded;
    syncHomeTaskToggle($('tl212Home'));
  });

  function renderAllHome() {
    var homeHost = $('tl69Home');
    if (!homeHost) return;
    var cur = getCurStageEvent();
    var expr = getTodayExpr();

    if (cur.stage && cur.stage.bg && preloadedBg !== cur.stage.bg) {
      preloadedBg = cur.stage.bg;
      try { var img = new Image(); img.src = cur.stage.bg; } catch (_) {}
    }

    var box = $('tl212Home');
    if (!box) {
      box = document.createElement('div');
      box.id = 'tl212Home';
      homeHost.insertBefore(box, homeHost.firstChild);
      lastHomeHtml = '';
    }
    var homeHtml =
      buildBrandBarHTML() +
      '<div class="tl212-top"><span>' + esc(formatDateZh()) + '</span>' + buildPillsHTML() + '</div>' +
      buildQiqiCardHTML(cur.stage, cur.event) +
      buildTasksHTML(cur.stage, cur.event) +
      buildInterviewHTML() +
      '<div class="tl212-mobile-only tl253-duo">' +
        '<div class="tl212-expr"><div class="k">今日一句地道表达</div><div class="en">' + esc(expr.en) + '</div><div class="zh">' + esc(expr.zh) + '</div></div>' +
        buildArenaHTML() +
      '</div>';
    if (homeHtml !== lastHomeHtml) {
      lastHomeHtml = homeHtml;
      restoreHomeModes();
      box.innerHTML = homeHtml;
    }
    try {
      placeHomeModes(homeHost, box);
    } finally {
      watchHomeTasks(box);
      syncHomeTaskToggle(box);
    }

    var railHost = $('tl69Rail');
    if (railHost) {
      var rail = $('tl212Rail');
      if (!rail) {
        rail = document.createElement('div');
        rail.id = 'tl212Rail';
        railHost.insertBefore(rail, railHost.firstChild);
        lastRailHtml = '';
      }
      var railHtml =
        buildPillsHTML() +
        '<div class="tl212-expr"><div class="k">今日一句地道表达</div><div class="en">' + esc(expr.en) + '</div><div class="zh">' + esc(expr.zh) + '</div></div>' +
        buildArenaHTML();
      if (railHtml !== lastRailHtml) {
        lastRailHtml = railHtml;
        rail.innerHTML = railHtml;
      }
    }
  }

  /* ---------------- Level Picker Modal ---------------- */
  function openLevelModal() {
    var m = $('tl212LevelModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'tl212LevelModal';
      m.hidden = true;
      document.body.appendChild(m);
      m.addEventListener('click', function (e) {
        if (e.target === m) { m.hidden = true; return; }
        var b = e.target.closest && e.target.closest('[data-lv]');
        if (b) { setLevel(b.getAttribute('data-lv')); m.hidden = true; return; }
        if (e.target.closest && e.target.closest('[data-lv-act="retest"]')) {
          m.hidden = true;
          openPanorama({ mode: 'level_exchange' });
          return;
        }
        if (e.target.closest && e.target.closest('[data-lv-act="close"]')) {
          m.hidden = true;
        }
      });
    }
    var cur = getLevel();
    m.innerHTML =
      '<div class="tl212-lvbox" role="dialog" aria-modal="true">' +
        '<h3>英语等级 · 题目按等级出</h3>' +
        '<p>不管什么英语基础，我的人生都会为你匹配合适的题。</p>' +
        '<div class="tl212-lvlist">' +
          LEVELS.map(function (x) {
            return '<button type="button" class="tl212-lvopt' + (x.lv === cur ? ' on' : '') + '" data-lv="' + x.lv + '">' +
              '<div><b>' + esc(x.name) + '（' + esc(x.code) + '）</b><br><small>' + esc(x.desc) + '</small></div>' +
              '<span>' + (x.lv === cur ? '✓' : '') + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="tl212-lvfoot">' +
          '<button type="button" class="retest" data-lv-act="retest">重新聊 3 句测等级</button>' +
          '<button type="button" class="close" data-lv-act="close">完成</button>' +
        '</div>' +
      '</div>';
    m.hidden = false;
  }

  /* ---------------- 2. LIFE PANORAMA ENGINE ---------------- */
  var P = {
    open: false,
    mode: 'scene', /* 'level_exchange' | 'scene' | 'done' */
    stageIdx: 0,
    eventIdx: 0,
    exchangeStep: 0,
    exchangeScore: 0,
    roundQuestions: [],
    qIdx: 0,
    answered: false,
    lastChoiceOk: false,
    lastTip: '',
    wrongNotes: [],
    roundId: null,
    roundChoices: [],
    returnAfterFarm: false
  };

  function ensurePanoEl() {
    var el = $('tlLifePano');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'tlLifePano';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML =
      '<div class="tlp-screen">' +
        '<img class="tlp-bg" id="tlpBg" alt="">' +
        '<img class="tlp-fg" id="tlpFg" alt="" hidden>' +
        '<div class="tlp-topshade"></div>' +
        '<div class="tlp-shade"></div>' +
        '<button type="button" class="tlp-back" data-pano="home"><i>‹</i>主页</button>' +
        '<div class="tlp-stage" id="tlpStage"></div>' +
        '<div class="tlp-panel" id="tlpPanel"></div>' +
      '</div>';
    document.body.appendChild(el);

    el.addEventListener('click', function (e) {
      var actEl = e.target.closest && e.target.closest('[data-pano]');
      if (!actEl) return;
      var act = actEl.getAttribute('data-pano');
      if (act === 'home') { closePanorama(); return; }
      if (act === 'ex-choice') {
        var sc = parseInt(actEl.getAttribute('data-score') || '0', 10);
        handleExchangeChoice(sc);
        return;
      }
      if (act === 'q-choice') {
        var idx = parseInt(actEl.getAttribute('data-idx') || '0', 10);
        handleQuestionChoice(idx);
        return;
      }
      if (act === 'next-q') {
        advanceRound();
        return;
      }
      if (act === 'go-farm') {
        goFarmFromPano('farm');
        return;
      }
      if (act === 'go-pet') {
        goFarmFromPano('pet');
        return;
      }
      if (act === 'continue-main') {
        advanceNextEvent();
        return;
      }
      if (act === 'open-mem') {
        closePanorama();
        openSubscribeModal();
        return;
      }
    });
    return el;
  }

  function ensureReturnBar() {
    var bar = $('tlPanoReturnBar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'tlPanoReturnBar';
    bar.hidden = true;
    bar.innerHTML =
      '<span>处理完家里的事，随时回去继续主线</span>' +
      '<button type="button" data-ret="back">‹ 回到我的人生</button>' +
      '<button type="button" class="x" data-ret="dismiss" aria-label="关闭">✕</button>';
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-ret]');
      if (!b) return;
      var r = b.getAttribute('data-ret');
      bar.hidden = true;
      if (r === 'back') {
        openPanorama({ resume: true });
      }
    });
    return bar;
  }

  function openHomeFarm(kind) {
    if (typeof window.tlFarmOpen === 'function') {
      try { window.tlFarmOpen(); } catch (_) {
        if (typeof window.tl69SetTab === 'function') window.tl69SetTab('pet');
      }
    } else if (typeof window.tl69SetTab === 'function') {
      window.tl69SetTab('pet');
    }
    /* T-212c: 「喂宠物」 opens the pet house (house view with 喂食); the farm task stays on the garden. */
    function petHouse(on) {
      try {
        if (window.tlFarm && typeof window.tlFarm.house === 'function') { window.tlFarm.house(!!on); return true; }
      } catch (_) {}
      return false;
    }
    if (kind === 'farm') {
      markLocalDailyTask('farm');
      setTimeout(function () {
        try { if (window.tlTown && window.tlTown.enterYard) window.tlTown.enterYard(null, { zone: 'bay', owner_name: '' }); } catch (_) {}
      }, 280);
    }
    if (kind === 'pet') {
      if (!petHouse(true)) {
        setTimeout(function () { petHouse(true); }, 250);
      }
      /* 喂食 sits below the yard on phones: bring it into view once the pet house has loaded. */
      var tries = 0;
      (function showFeed() {
        tries++;
        var btn = document.querySelector('#tl69PetView [data-tl69-act="feed"]');
        var loading = !!document.querySelector('#tl69PetView .bf91-wait');
        if (btn && btn.offsetParent !== null && !loading) {
          var rc = btn.getBoundingClientRect();
          if (rc.top < 0 || rc.bottom > window.innerHeight) {
            try { btn.scrollIntoView({ block: 'center' }); } catch (_) {}
          }
          /* the yard finishes rendering after the first paint and can push 喂食 down: keep checking briefly */
          if (tries >= 15) return;
        }
        if (tries < 25) setTimeout(showFeed, 200);
      })();
    } else {
      petHouse(false);
    }
  }

  function goFarmFromPano(kind) {
    closePanorama(true);
    var bar = ensureReturnBar();
    bar.hidden = false;
    openHomeFarm(kind);
  }

  /* T-212 review: follow-up lines are scene replies written per event.
     qbank-data.js items are listening/reading comprehension questions, so their options are
     answers about a text, not replies to the person in the scene. The bank itself is unchanged.
     Each follow-up has a short version for 入门/基础 (lv <= 1) and a fuller version otherwise. */
  var FOLLOWUPS = {
    arr_taxi: [
      { who: '司机', q: 'Great. It should take about 25 minutes. Where are you staying?', zh: '司机确认走高速，问你住在哪里。',
        lo: [['A', "I'm staying near the university.", 1], ['B', 'Yes, 25 minutes is fine.', 0], ['C', 'I am staying for three months.', 0]],
        hi: [['A', "I'm staying at a place near the university. Here's the address.", 1], ['B', "That's fine, I'm not in a hurry.", 0], ['C', 'Could you tell me where the airport is?', 0]] },
      { who: '司机', q: 'Would you like me to help with your bags when we arrive?', zh: '快到了，司机问要不要帮你拿行李。',
        lo: [['A', 'Yes, please. Thank you!', 1], ['B', 'No, the bags are heavy.', 0], ['C', 'Yes, please help me with the taxi.', 0]],
        hi: [['A', "That would be great, thank you. I've got two heavy suitcases.", 1], ['B', "No thanks, I'll manage. Could you open the boot?", 1], ['C', 'Yes, I have arrived already.', 0]] }
    ],
    arr_sim: [
      { who: '店员', q: 'Would you like a prepaid plan or a monthly plan?', zh: '店员问你要预付费还是月付套餐。',
        lo: [['A', 'Prepaid, please.', 1], ['B', 'A monthly plan has more data.', 0], ['C', 'I need about 10GB this month.', 0]],
        hi: [['A', "Prepaid, please. I'd rather not sign up for a contract.", 1], ['B', "What's the difference between the two?", 1], ['C', 'Monthly is fine, but I only need a map.', 0]] },
      { who: '店员', q: 'Can I see your passport, please?', zh: '店员要看你的护照。',
        lo: [['A', 'Sure, here you are.', 1], ['B', 'Sure, I need a SIM card.', 0], ['C', 'Sorry, I left my passport at home.', 0]],
        hi: [['A', 'Of course, here it is.', 1], ['B', 'Is a photo of my passport okay, or do you need the original?', 1], ['C', 'Sure. Can I have a bigger data plan?', 0]] }
    ],
    rent_bond: [
      { who: '房东', q: 'The bond is held by Tenancy Services, not by me.', zh: '房东解释押金由租赁服务机构保管。',
        lo: [['A', 'Okay, I understand. Thank you.', 1], ['B', 'Okay, so I pay the bond to you directly?', 0], ['C', 'Okay, and when do I get the bond back?', 0]],
        hi: [['A', "Okay, that makes sense. Will I get a receipt when I pay it?", 1], ['B', "Good to know. I'll transfer it before I move in.", 1], ['C', 'Okay, so the bond is part of the rent?', 0]] },
      { who: '房东', q: 'When would you like to move in?', zh: '房东问你想什么时候搬进来。',
        lo: [['A', 'This Saturday, if possible.', 1], ['B', 'Yes, the room is nice.', 0], ['C', 'I moved out last Saturday.', 0]],
        hi: [['A', 'This Saturday would be ideal, if that works for you.', 1], ['B', 'Could I move in at the start of next month?', 1], ['C', 'I would like to move out soon.', 0]] }
    ],
    rent_pay: [
      { who: '房东', q: 'Bills are usually about $30 a week, depending on usage.', zh: '房东说账单每周大约 30 纽币，看用量。',
        lo: [['A', 'Okay, thanks. How do I pay?', 1], ['B', 'Okay, I will pay on Monday.', 0], ['C', 'Okay, that is less than the rent.', 0]],
        hi: [['A', "Thanks. Should I pay the bills to you, or set up my own accounts?", 1], ['B', 'Got it. Is internet included in that, or separate?', 1], ['C', 'Okay, so the bond is $30?', 0]] },
      { who: '房东', q: 'You can pay the rent by bank transfer.', zh: '房东说房租可以银行转账。',
        lo: [['A', 'Okay. Can I have your bank account number?', 1], ['B', 'Okay, I can pay by card.', 0], ['C', 'No, I pay the bond by transfer.', 0]],
        hi: [['A', 'Sounds good. Could you send me the account details?', 1], ['B', 'Sure. Should I use my name as the reference?', 1], ['C', 'Okay, I will pay the bond to the bank.', 0]] }
    ],
    rent_repair: [
      { who: '房东', q: 'Thanks for letting me know. A plumber can come on Wednesday morning.', zh: '房东说周三上午可以请水管工来修。',
        lo: [['A', 'Wednesday morning is fine. Thank you.', 1], ['B', 'Yes, the water is still cold.', 0], ['C', 'No, Wednesday is too soon for me.', 0]],
        hi: [['A', "Wednesday morning works. I'll be home to let them in.", 1], ['B', 'Could someone come sooner? Cold showers are pretty tough.', 1], ['C', 'Wednesday is fine, but the water is hot now.', 0]] },
      { who: '房东', q: 'Will someone be home to let the plumber in?', zh: '房东问到时候有没有人在家给水管工开门。',
        lo: [['A', 'Yes, I will be home.', 1], ['B', 'Yes, the plumber can come.', 0], ['C', 'No, the plumber can let himself in.', 0]],
        hi: [['A', "Yes, I'll be home all morning.", 1], ['B', "I'll be at work, but I can leave a key with my flatmate.", 1], ['C', 'Yes, the plumber can fix it himself.', 0]] }
    ],
    rent_inspect: [
      { who: '物业', q: 'Great. Please make sure the smoke alarms are working.', zh: '物业请你确认烟雾报警器能正常工作。',
        lo: [['A', 'Okay, I will check them.', 1], ['B', 'Okay, I will be out on Thursday.', 0], ['C', 'Okay, please use the spare key.', 0]],
        hi: [['A', "Will do. I'll test them before Thursday.", 1], ['B', 'Sure. Is there anything else I should prepare?', 1], ['C', 'Okay, I will use the spare key.', 0]] },
      { who: '物业', q: 'Would you like us to send the inspection report afterwards?', zh: '物业问查房后要不要把检查报告发给你。',
        lo: [['A', 'Yes, please send it to me.', 1], ['B', 'Yes, please come on Thursday.', 0], ['C', 'No, thank you. I will be there.', 0]],
        hi: [['A', 'Yes, please. Email is best for me.', 1], ['B', "That would be helpful, thank you.", 1], ['C', 'Yes, please inspect on Friday.', 0]] }
    ],
    rent_renew: [
      { who: '房东', q: 'The rent will go up by $15 a week if you renew.', zh: '房东说续租的话每周涨 15 纽币。',
        lo: [['A', 'Okay. Can I think about it?', 1], ['B', 'Okay, I will renew.', 0], ['C', 'Okay, $15 is fine for the bond.', 0]],
        hi: [['A', 'I see. Is there any room to keep it closer to the current rent?', 1], ['B', "Thanks for letting me know. I'll think it over and reply by Friday.", 1], ['C', 'Okay, so my bond will go up?', 0]] },
      { who: '房东', q: 'Let me know by the end of the month.', zh: '房东请你月底前答复。',
        lo: [['A', 'Okay, I will tell you before then.', 1], ['B', 'Okay, I will renew next month.', 0], ['C', 'Yes, I will move out at the end of the month.', 0]],
        hi: [['A', "Sure, I'll let you know well before the end of the month.", 1], ['B', 'No problem. Could you send me the new agreement to look over?', 1], ['C', 'Sure, I will move out next month.', 0]] }
    ],
    rent_moveout: [
      { who: '房东', q: 'Friday at 10 works. Please leave the place clean.', zh: '房东同意周五 10 点，请你把房子打扫干净。',
        lo: [['A', 'Okay, I will clean it before Friday.', 1], ['B', 'Okay, I will clean it next month.', 0], ['C', 'Okay, I will leave the keys on Friday.', 0]],
        hi: [['A', "Will do. I'll have everything cleaned and cleared out by then.", 1], ['B', 'Sure. Should I leave the keys with you at the inspection?', 1], ['C', 'Okay, I will clean it after I move in.', 0]] },
      { who: '房东', q: 'Which account should we refund the bond to?', zh: '房东问押金退到哪个账户。',
        lo: [['A', 'To my bank account, please.', 1], ['B', 'Yes, Friday at 10 is good.', 0], ['C', 'To the landlord, please.', 0]],
        hi: [['A', "Please refund it to my bank account. I'll send you the details.", 1], ['B', 'The same account I paid the bond from, please.', 1], ['C', 'Please refund it on Friday at 10.', 0]] }
    ],
    job_call: [
      { who: 'HR', q: 'Great, 10:30 tomorrow works. Is this number the best way to reach you?', zh: 'HR 确认明天 10:30，问这个号码是不是联系你的最佳方式。',
        lo: [['A', 'Yes, this number is fine.', 1], ['B', 'Yes, 10:30 tomorrow is fine.', 0], ['C', 'No, please call me in the morning.', 0]],
        hi: [['A', 'Yes, this number is best. Feel free to call me then.', 1], ['B', 'Yes, or you can email me if you need to reschedule.', 1], ['C', 'Yes, I sent my CV yesterday.', 0]] },
      { who: 'HR', q: 'Perfect. Do you have any questions before tomorrow?', zh: 'HR 问你明天之前有没有什么想问的。',
        lo: [['A', 'No, thank you. See you tomorrow.', 1], ['B', 'Yes, I am free at 10:30.', 0], ['C', 'No, I will call you tomorrow.', 0]],
        hi: [['A', 'Will it be a phone call or a video call?', 1], ['B', "No, that's all clear. Thanks for calling.", 1], ['C', 'Yes, what time is it now?', 0]] }
    ],
    job_coffee: [
      { who: '前辈', q: 'Operations is a good area. Have you applied anywhere yet?', zh: '前辈说运营方向不错，问你有没有投过简历。',
        lo: [['A', 'Yes, I applied to two companies.', 1], ['B', 'Yes, I am looking at operations.', 0], ['C', 'No, I have not decided on a role yet.', 0]],
        hi: [['A', "Yes, I've applied to a couple of coordinator roles this week.", 1], ['B', "Not yet. I'm still polishing my CV.", 1], ['C', 'Yes, I am focusing on operations.', 0]] },
      { who: '前辈', q: 'Would you like me to look over your CV?', zh: '前辈问要不要帮你看看简历。',
        lo: [['A', 'Yes, please. That would help a lot.', 1], ['B', 'Yes, I have a CV.', 0], ['C', 'No, thank you. I already sent it.', 0]],
        hi: [['A', "That would be really helpful, thank you. I'll email it to you.", 1], ['B', 'Yes, please. Any feedback on the experience section would be great.', 1], ['C', 'Yes, I have applied already.', 0]] }
    ],
    int_intro: [
      { who: '面试官', q: 'Thanks. What would you say is your biggest strength?', zh: '面试官接着问你最大的优势是什么。',
        lo: [['A', 'I am good at planning and working with people.', 1], ['B', 'I have three years of experience.', 0], ['C', 'My biggest strength is this company.', 0]],
        hi: [['A', "I'm very organised, and I stay calm when priorities change.", 1], ['B', "I'm a strong communicator and I work well across teams.", 1], ['C', 'My biggest strength is that I want this job.', 0]] },
      { who: '面试官', q: 'Why are you leaving your current job?', zh: '面试官问你为什么离开现在的工作。',
        lo: [['A', 'I want to learn new things and grow.', 1], ['B', 'I want to leave because this job is new.', 0], ['C', 'I am leaving my current job next year.', 0]],
        hi: [['A', "I've learned a lot there, and I'm ready for a bigger challenge.", 1], ['B', "I'm looking for a role where I can take on more responsibility.", 1], ['C', 'Because this role interests me and I have three years.', 0]] }
    ],
    int_ask: [
      { who: '面试官', q: "Success means settling in quickly and owning a project by month three.", zh: '面试官回答了前 90 天怎样算成功。',
        lo: [['A', 'That sounds great. Thank you.', 1], ['B', 'Yes, that is what success means.', 0], ['C', 'That sounds great, but I have no questions.', 0]],
        hi: [['A', "That's helpful, thank you. I'd enjoy taking ownership of a project early.", 1], ['B', 'Good to know. What support do new team members usually get?', 1], ['C', 'Thank you. I have no projects.', 0]] },
      { who: '面试官', q: "We'll be in touch by the end of next week.", zh: '面试官说下周末前会联系你。',
        lo: [['A', 'Thank you. I look forward to hearing from you.', 1], ['B', 'Thank you. See you next week for the job.', 0], ['C', 'Yes, I will be in touch next week.', 0]],
        hi: [['A', 'Thank you for your time. I look forward to hearing from you.', 1], ['B', 'Great, thanks. Should I follow up by email if I have more questions?', 1], ['C', 'Thank you, I will contact you for the interview.', 0]] }
    ],
    work_standup: [
      { who: '主管', q: 'Thanks. Is anything blocking you?', zh: '主管问有没有什么卡住你的地方。',
        lo: [['A', 'No, everything is on track.', 1], ['B', 'Yes, I will share the draft by 3pm.', 0], ['C', 'No, I am blocked by the meeting.', 0]],
        hi: [['A', "No blockers at the moment. I'm on track for 3pm.", 1], ['B', "I'm waiting on the sales numbers, but I've followed up.", 1], ['C', 'Yes, I finished the data section.', 0]] },
      { who: '主管', q: 'Could you share the draft with the team as well?', zh: '主管问能不能也把草稿发给团队。',
        lo: [['A', 'Sure, I will send it to everyone.', 1], ['B', 'Sure, I will send the draft by 3pm.', 0], ['C', 'No, I will share it with the client.', 0]],
        hi: [['A', "Of course. I'll copy the team in when I send it.", 1], ['B', 'Sure. Would you like their feedback before the final version?', 1], ['C', 'Sure, I will share it with the client.', 0]] }
    ],
    work_landlord_return: [
      { who: '房东', q: 'Yes, the rent can stay the same. Can you confirm by Friday?', zh: '房东同意房租不变，问你能不能周五前确认。',
        lo: [['A', 'Yes, I will confirm by Friday.', 1], ['B', 'Yes, the rent can stay the same.', 0], ['C', 'No, I cannot confirm the rent.', 0]],
        hi: [['A', "Great, thanks. I'll confirm by Friday.", 1], ['B', 'Perfect. Could you send me the renewal agreement to check?', 1], ['C', 'Yes, I will extend for six weeks.', 0]] },
      { who: '房东', q: 'Do you need anything fixed before you decide?', zh: '房东问你决定之前有没有需要修的东西。',
        lo: [['A', 'No, everything is fine. Thanks.', 1], ['B', 'Yes, I will confirm by Friday.', 0], ['C', 'No, the rent is fine.', 0]],
        hi: [['A', 'Thanks for asking. The kitchen tap has been dripping a little.', 1], ['B', "Nothing urgent, thanks. I'll let you know about the lease by Friday.", 1], ['C', 'Yes, please fix the rent.', 0]] }
    ]
  };

  function followupChoices(f, lv) {
    var arr = lv <= 1 ? f.lo : f.hi;
    return arr.map(function (c) {
      return {
        k: c[0], text: c[1], ok: !!c[2], oi: arr.indexOf(c),
        tip: c[2] ? '很自然，接住了对方的话。' : '语法没问题，但没有很好回应' + f.who + '刚才说的话，换成更贴合的回答更好。'
      };
    });
  }

  /* T-214: story reply choices are shuffled once per round; grading stays on the choice itself (ok / soft). */
  function shuffleChoices(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a.map(function (c, i) { var n = {}; for (var k in c) n[k] = c[k]; n.k = 'ABCD'[i] || String(i + 1); return n; });
  }

  function buildRoundQuestions(stage, ev) {
    var qs = [];
    /* Question 1: the iconic stage event prompt */
    qs.push({
      isStory: true,
      who: ev.who || '奇奇',
      quote: ev.quote,
      sub: ev.zh,
      choices: shuffleChoices(ev.choices.map(function (c, i) { return { k: c.k, text: c.text, ok: !!c.ok, soft: !!c.soft, oi: i, tip: c.tip }; }))
    });
    /* Questions 2-3: scene follow-ups for this event, worded for the user's level */
    var lv = getLevel();
    (FOLLOWUPS[ev.id] || []).slice(0, 2).forEach(function (f) {
      qs.push({
        isStory: true,
        who: '奇奇',
        quote: f.who + (f.who === '物业' || f.who === '房东' ? '回复' : '说') + '：“' + f.q + '”',
        sub: f.zh + '你怎么回？',
        choices: shuffleChoices(followupChoices(f, lv))
      });
    });
    return qs;
  }

  function startServerMainRound(eventId) {
    P.roundId = null;
    if (!window.sb || !window.sb.rpc || !eventId) return;
    window.sb.rpc('start_life_main_round', { p_event_id: eventId }).then(function (res) {
      if (res && !res.error && res.data && res.data.round_id) {
        P.roundId = res.data.round_id;
      }
    }).catch(function () {});
  }

  function completeServerMainRound() {
    if (!window.sb || !window.sb.rpc || !P.roundId) return;
    var rid = P.roundId;
    var choices = Array.isArray(P.roundChoices) ? P.roundChoices.slice(0, 3) : [];
    P.roundId = null;
    if (choices.length !== 3) return;
    var earned = Math.max(1, Math.min(3, P.pendingStoryCoins || P.lastEarnedCoins || 1));
    window.sb.rpc('complete_life_main_round', { p_round_id: rid, p_choices: choices }).then(function (res) {
      if (res && !res.error && res.data && res.data.ok) {
        refreshServerDailyStatus(true);
        return window.sb.rpc('award_life_main_round_coins', { p_round_id: rid, p_earned: earned });
      }
    }).then(function (res) {
      var data = res && res.data;
      if (data && typeof data.points === 'number') {
        var u = getUser(), a = getApp();
        if (u) u.points = data.points;
        if (a) a.userPoints = data.points;
        refreshWallet(data.points);
      }
    }).catch(function () {});
  }

  function openPanorama(opts) {
    opts = opts || {};
    var el = ensurePanoEl();
    var retBar = $('tlPanoReturnBar');
    if (retBar) retBar.hidden = true;

    var levelDone = false;
    try { levelDone = localStorage.getItem(LS_LEVEL_DONE) === '1'; } catch (_) {}

    if (opts.stage) {
      var found = STAGES.findIndex(function (s) { return s.id === opts.stage; });
      if (found >= 0) {
        P.stageIdx = found;
        P.eventIdx = typeof opts.eventIdx === 'number' ? opts.eventIdx : 0;
        var st = loadState();
        st.stageIdx = P.stageIdx; st.eventIdx = P.eventIdx;
        saveState(st);
      }
    } else if (!opts.resume) {
      var curSt = loadState();
      P.stageIdx = curSt.stageIdx;
      P.eventIdx = curSt.eventIdx;
    }

    if (opts.mode === 'level_exchange' || (!opts.stage && !opts.mode && !opts.resume && !levelDone)) {
      P.mode = 'level_exchange';
      P.exchangeStep = 0;
      P.exchangeScore = 0;
    } else if (opts.mode === 'done') {
      P.mode = 'done';
    } else if (!opts.resume) {
      var stage = STAGES[P.stageIdx] || STAGES[0];
      var ev = stage.events[P.eventIdx] || stage.events[0];
      P.mode = 'scene';
      P.roundQuestions = buildRoundQuestions(stage, ev);
      P.qIdx = 0;
      P.answered = false;
      P.wrongNotes = [];
      P.stepResults = [];
      P.lastEarnedCoins = 0;
      P.roundChoices = [];
      startServerMainRound(ev.id);
    }

    P.open = true;
    el.hidden = false;
    renderPanorama();
  }

  function closePanorama(keepState) {
    var el = $('tlLifePano');
    if (el) el.hidden = true;
    P.open = false;
    if (!keepState) renderAllHome();
  }

  function handleExchangeChoice(score) {
    P.exchangeScore += score;
    P.exchangeStep += 1;
    if (P.exchangeStep >= LEVEL_EXCHANGES.length) {
      /* Map score 0..6 -> English level 0..5 */
      var mapped = Math.min(5, Math.max(0, Math.round(P.exchangeScore * 5 / 6)));
      try { localStorage.setItem(LS_LEVEL_DONE, '1'); } catch (_) {}
      setLevel(mapped);
      /* Enter arrival stage scene right away */
      P.stageIdx = 0;
      P.eventIdx = 0;
      saveState({ stageIdx: 0, eventIdx: 0, completed: [] });
      var stage = STAGES[0], ev = stage.events[0];
      P.mode = 'scene';
      P.roundQuestions = buildRoundQuestions(stage, ev);
      P.qIdx = 0;
      P.answered = false;
      P.wrongNotes = [];
      P.roundChoices = [];
      startServerMainRound(ev.id);
      renderPanorama();
      return;
    }
    renderPanorama();
  }

  function handleQuestionChoice(idx) {
    if (P.answered) return;
    var q = P.roundQuestions[P.qIdx];
    if (!q) return;
    var ch = q.choices[idx];
    if (!ch) return;
    P.answered = true;
    P.lastChoiceIdx = idx;
    if (!Array.isArray(P.roundChoices)) P.roundChoices = [];
    P.roundChoices[P.qIdx] = idx;
    P.lastChoiceOk = !!ch.ok;
    P.lastChoiceSoft = !ch.ok && !!ch.soft;
    P.lastTip = ch.tip || '';
    if (!ch.ok && !ch.soft) {
      P.wrongNotes.push({ quote: q.quote, chosen: ch.text, tip: ch.tip });
    }
    renderPanorama();
  }

  function awardMainNodeCoins(stage, ev) {
    var results = Array.isArray(P.stepResults) ? P.stepResults : [];
    var correctSteps = 0;
    for (var i = 0; i < results.length; i++) if (results[i]) correctSteps++;
    if (!results.length) {
      var total = (P.roundQuestions && P.roundQuestions.length) || 3;
      correctSteps = Math.max(0, total - (P.wrongNotes ? P.wrongNotes.length : 0));
    }
    /* Every main-story node awards at least +1 coin (1–3 coins by accuracy), never 0 coins */
    var earned = Math.max(1, Math.min(3, correctSteps || 1));
    P.lastEarnedCoins = earned;
    try {
      var u = getUser(), a = getApp();
      P.pendingStoryCoins = earned;
      if (u && typeof u.points === 'number') u.points += earned;
      if (a && typeof a.userPoints === 'number') a.userPoints += earned;
      refreshWallet();
    } catch (_) {}
    try {
      var st = loadState();
      if (!Array.isArray(st.completed)) st.completed = [];
      if (ev && ev.id && st.completed.indexOf(ev.id) < 0) st.completed.push(ev.id);
      saveState(st);
    } catch (_) {}
    markLocalDailyTask('main');
  }

  function advanceRound() {
    P.answered = false;
    if (P.qIdx + 1 < P.roundQuestions.length) {
      P.qIdx += 1;
      renderPanorama();
    } else {
      var s = STAGES[P.stageIdx] || STAGES[0];
      var ev = (s && s.events && s.events[P.eventIdx]) || null;
      P.mode = 'done';
      awardMainNodeCoins(s, ev);
      completeServerMainRound();
      renderPanorama();
    }
  }

  function advanceNextEvent() {
    var s = STAGES[P.stageIdx] || STAGES[0];
    var nextEv = P.eventIdx + 1;
    var nextSt = P.stageIdx;
    if (nextEv >= s.events.length) {
      nextSt = (P.stageIdx + 1) % STAGES.length;
      nextEv = 0;
    }
    P.stageIdx = nextSt;
    P.eventIdx = nextEv;
    var st = loadState();
    st.stageIdx = nextSt; st.eventIdx = nextEv;
    saveState(st);
    var ns = STAGES[nextSt], ne = ns.events[nextEv];
    P.mode = 'scene';
    P.roundQuestions = buildRoundQuestions(ns, ne);
    P.qIdx = 0;
    P.answered = false;
    P.wrongNotes = [];
    P.stepResults = [];
    P.lastEarnedCoins = 0;
    P.roundChoices = [];
    startServerMainRound(ne.id);
    renderAllHome();
    renderPanorama();
  }

  function isUserMemberCached() {
    try {
      if (window.__TL_PW1_MEMBER_MOCK === true) return true;
      var u = getUser();
      if (u && u.id && typeof window.tlMemberTier === 'function' && window.tlMemberTier(u.id)) return true;
      var st = window.__tlMemST;
      if (st && st.data && (st.data.is_member === true || st.data.active === true || st.data.plan)) return true;
      if (window.__MEMITEMS && typeof window.__MEMITEMS.isMember === 'function' && window.__MEMITEMS.isMember() === true) return true;
      if (window.TLPW1 && window.TLPW1.state && window.TLPW1.state.is_member === true) return true;
    } catch (_) {}
    return false;
  }

  /* T-212 review: letterboxed scenes (interview, work) are cropped to the picture area.
     Those are shown whole (width-fit, top area) over a blurred fill so no character is cut off. */
  var LETTERBOX_FIXED = { interview: 1, work: 1 };
  function setPanoBg(stage) {
    var bg = $('tlpBg'), fg = $('tlpFg');
    if (!bg) return;
    bg.src = stage.bg;
    bg.style.objectPosition = stage.bgPos || 'center 20%';
    var fill = !!LETTERBOX_FIXED[stage.id];
    bg.classList.toggle('tlp-bg-blur', fill);
    if (fg) { fg.hidden = !fill; if (fill) fg.src = stage.bg; }
  }

  function renderPanorama() {
    var bg = $('tlpBg'), stgEl = $('tlpStage'), panel = $('tlpPanel');
    if (!bg || !stgEl || !panel) return;

    if (P.mode === 'level_exchange') {
      var arrStage = STAGES[0];
      var ex = LEVEL_EXCHANGES[P.exchangeStep] || LEVEL_EXCHANGES[0];
      setPanoBg(arrStage);
      stgEl.textContent = '落地 · 先聊 3 句';
      var bars = LEVEL_EXCHANGES.map(function (_, i) { return '<i class="' + (i <= P.exchangeStep ? 'on' : '') + '"></i>'; }).join('');
      panel.innerHTML =
        '<div class="tlp-who">' + esc(ex.speaker) + '</div>' +
        '<div class="tlp-prog">' + bars + '</div>' +
        '<div class="tlp-say" style="margin-top:8px">' + esc(ex.quote) + '<small>' + esc(ex.sub) + '</small></div>' +
        '<div class="tlp-choices">' +
          ex.choices.map(function (c) {
            return '<button type="button" class="tlp-choice" data-pano="ex-choice" data-score="' + c.score + '"><b>' + esc(c.k) + '</b><span>' + esc(c.text) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="tl212-pnote">3 句从易到难，按回答定起始等级，之后题目跟着等级变。</div>';
      return;
    }

    var stage = STAGES[P.stageIdx] || STAGES[1];
    var ev = stage.events[P.eventIdx] || stage.events[0];
    setPanoBg(stage);
    /* T-214: show stage + event progress instead of the fixed, jumping 「第几天」 */
    stgEl.textContent = stage.name + ' · 第 ' + ((stage.events.indexOf(ev) >= 0 ? stage.events.indexOf(ev) : P.eventIdx) + 1) + ' 件 / 共 ' + stage.events.length + ' 件';

    var harvest = getHarvestCount();

    if (P.mode === 'done') {
      var mem = isUserMemberCached();
      var memRow = mem
        ? '<div class="tlp-mem-note"><span>✨ 会员纠错小结：本段 ' + (P.wrongNotes.length ? (P.wrongNotes.length + ' 处可更地道') : '表达全部过关！') + '</span></div>'
        : '<div class="tlp-mem-note"><span>✨ 完整奇奇追问与练后纠错小结为会员专享</span><button type="button" data-pano="open-mem">查看会员 ›</button></div>';

      var coinNote = '🪙 本段奖励 +' + Math.max(1, P.lastEarnedCoins || 1) + ' 金币';
      panel.innerHTML =
        '<div class="tlp-who">' + esc(ev.doneTag || ('主线完成 · ' + ev.title)) + ' · ' + coinNote + '</div>' +
        '<div class="tlp-say">' + esc(ev.doneTitle) + '<small>趁下一件事来之前，家里还有两件事。</small></div>' +
        '<div class="tlp-rows">' +
          '<button type="button" class="tlp-row" data-pano="go-farm">' +
            '<img src="img/life/farm-crop.png" style="object-position:center 80%" alt="菜地">' +
            '<div class="t"><b>去家园收菜</b><small>' + (harvest > 0 ? (harvest + ' 块地可以收，收完再种上') : '去家园看看菜地，收完再种上') + '</small></div>' +
            '<div class="go">去 ›</div>' +
          '</button>' +
          '<button type="button" class="tlp-row" data-pano="go-pet">' +
            '<img src="img/life/pet-kiwi.webp" style="object-fit:contain;background:rgba(255,255,255,.14)" alt="' + esc(getPetDisplayName()) + '">' +
            '<div class="t"><b>' + (hasAdoptedPetForTask() ? ('去喂' + esc(getPetDisplayName())) : '去领养一只宠物') + '</b><small>' + (hasAdoptedPetForTask() ? '喂完回到这里' : '领养后可以喂它') + '</small></div>' +
            '<div class="go">去 ›</div>' +
          '</button>' +
          '<button type="button" class="tlp-row" data-pano="continue-main">' +
            '<div class="em">🏠</div>' +
            '<div class="t"><b>继续主线</b><small>' + esc(ev.nextHint || '进入下一件事') + '</small></div>' +
            '<div class="go">继续 ›</div>' +
          '</button>' +
        '</div>' +
        memRow;
      return;
    }

    /* Scene question mode (p1) */
    var q = P.roundQuestions[P.qIdx] || P.roundQuestions[0];
    var fbHtml = '';
    if (P.answered) {
      fbHtml =
        '<div class="tlp-fb">' +
          '<div>' + (P.lastChoiceOk ? '✓ ' : (P.lastChoiceSoft ? '△ 可以，但还有更好的说法。' : '• ')) + esc(P.lastTip) + '</div>' +
          '<div class="tlp-fb-act">' +
            '<span style="font-size:12px;color:#e6d8e8">第 ' + (P.qIdx + 1) + ' / ' + P.roundQuestions.length + ' 句</span>' +
            '<button type="button" class="tlp-next-btn" data-pano="next-q">' + (P.qIdx + 1 < P.roundQuestions.length ? '继续下一句 ›' : '完成本段主线 ›') + '</button>' +
          '</div>' +
        '</div>';
    }

    panel.innerHTML =
      '<div class="tlp-who">' + esc(q.who) + '</div>' +
      '<div class="tlp-say">' + esc(q.quote) + '<small>' + esc(q.sub) + '</small></div>' +
      '<div class="tlp-choices">' +
        q.choices.map(function (c, i) {
          var cls = 'tlp-choice';
          if (P.answered) {
            if (c.ok) cls += ' ok';
            else if (i === P.lastChoiceIdx) cls += c.soft ? ' soft' : ' no';
          }
          return '<button type="button" class="' + cls + '" data-pano="q-choice" data-idx="' + i + '"><b>' + esc(c.k) + '</b><span>' + esc(c.text) + '</span></button>';
        }).join('') +
      '</div>' +
      fbHtml +
      '<div class="tlp-quest">' +
        '<button type="button" data-pano="go-farm"><b>支线</b>' + (harvest > 0 ? ('菜地有 ' + harvest + ' 块可以收 ›') : '去家园收菜 ›') + '</button>' +
        '<button type="button" data-pano="go-pet"><b>支线</b>' + (hasAdoptedPetForTask() ? (esc(getPetDisplayName()) + '在等你喂 ›') : '去领养一只宠物 ›') + '</button>' +
      '</div>';
  }

  /* ---------------- 3. CHAT ROOM: MOVE 「和奇奇聊英语」 HERE ---------------- */
  function openQiqiChat() {
    if (window.TLPW1 && typeof window.TLPW1.open === 'function') {
      window.TLPW1.open();
      return;
    }
    location.hash = '#qiqi';
  }

  function mountQiqiInChatRoom() {
    var lobby = $('crLobby');
    if (lobby) {
      var lin = lobby.querySelector('.cr-lin');
      if (lin && !lin.querySelector('.cr-qiqi-card')) {
        var card = document.createElement('div');
        card.className = 'cr-qiqi-card';
        card.innerHTML =
          '<div class="ic"><img src="img/life/qiqi-avatar.png" alt="奇奇"></div>' +
          '<div class="tx">' +
            '<div class="nm">和奇奇聊英语 <span class="vb">会员</span></div>' +
            '<div class="sb">一对一英文私聊，随时纠错与追问（保持现有会员规则）</div>' +
          '</div>' +
          '<button type="button" class="go" data-cr-qiqi="open">开始聊 ›</button>';
        card.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          openQiqiChat();
        });
        var sec = lin.querySelector('.cr-lsec');
        if (sec) lin.insertBefore(card, sec);
        else lin.appendChild(card);
      }
    }
    var hbtns = document.querySelector('#crPage .cr-hbtns');
    if (hbtns && !hbtns.querySelector('[data-cr-qiqi]')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cr-pill';
      btn.setAttribute('data-cr-qiqi', 'open');
      btn.textContent = '🥝 和奇奇聊英语';
      btn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        openQiqiChat();
      });
      hbtns.insertBefore(btn, hbtns.firstChild);
    }
  }

  function tl212IsEn() {
    try {
      var l = (document.documentElement && document.documentElement.lang) || localStorage.getItem('tl_lang') || (window.getLang && window.getLang()) || 'zh';
      return String(l).toLowerCase().indexOf('en') === 0;
    } catch (_) { return false; }
  }
  /* ---------------- 4. 300 金币 -> 3-DAY TRIAL MEMBERSHIP ---------------- */
  function openSubscribeModal() {
    var ov = $('qq499Ov');
    if (ov) { ov.hidden = false; mountTrialExchange(); return; }
    location.hash = '#subscribe';
  }

  function currentYM() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  async function redeemTrialMembership(btn, noteEl) {
    var isMem = isUserMemberCached();
    if (window.TLPW1 && typeof window.TLPW1.checkMember === 'function') {
      try { isMem = await window.TLPW1.checkMember(); } catch (_) {}
    }
    if (isMem) {
      if (noteEl) noteEl.textContent = '你已是会员，无需兑换 3 天体验会员。';
      return;
    }
    var coins = getCoins();
    if (coins < 300) {
      if (noteEl) noteEl.textContent = '当前 ' + coins + ' 金币，还差 ' + (300 - coins) + ' 金币即可兑换。';
      return;
    }
    var ym = currentYM();
    var localDone = null;
    try { localDone = localStorage.getItem(LS_TRIAL_MONTH); } catch (_) {}
    if (localDone === ym) {
      if (noteEl) noteEl.textContent = '本月已兑换过 1 次，下个月 1 号可再次兑换。';
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = '兑换中…'; }
    try {
      if (!window.sb || !window.sb.rpc) throw new Error('no_sb');
      var res = await window.sb.rpc('redeem_trial_membership');
      if (res && res.error) {
        var msg = String(res.error.message || '');
        if (msg.indexOf('already_member') >= 0) {
          if (noteEl) noteEl.textContent = '你已是会员，无法兑换体验会员。';
        } else if (msg.indexOf('already_redeemed_this_month') >= 0) {
          if (noteEl) noteEl.textContent = '每人每月限兑换 1 次，本月已兑换过。';
        } else if (msg.indexOf('insufficient_coins') >= 0) {
          if (noteEl) noteEl.textContent = '金币不足 300，暂无法兑换。';
        } else if (msg.indexOf('not_authenticated') >= 0) {
          if (noteEl) noteEl.textContent = '请先登录后再兑换。';
        } else {
          if (noteEl) noteEl.textContent = '兑换失败，请稍后重试（金币未扣除）。';
        }
        return;
      }
      var data = (res && res.data) || {};
      if (typeof data.points === 'number') {
        var u = getUser(), a = getApp();
        if (u) u.points = data.points;
        if (a) a.userPoints = data.points;
      }
      try { localStorage.setItem(LS_TRIAL_MONTH, ym); } catch (_) {}
      if (window.TLPW1 && typeof window.TLPW1.checkMember === 'function') {
        try { await window.TLPW1.checkMember(true); } catch (_) {}
      }
      renderAllHome();
      if (noteEl) noteEl.textContent = '🎉 兑换成功！已开通 3 天体验会员（不自动续费）。';
      if (btn) { btn.disabled = true; btn.textContent = '本月已兑换'; return; }
    } catch (_) {
      if (noteEl) noteEl.textContent = '兑换失败，请稍后重试（金币未扣除）。';
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '立即兑换（当前 ' + getCoins() + ' 金币）'; }
    }
  }

  function buildTrialBox() {
    var isMem = isUserMemberCached();
    var coins = getCoins();
    var en = tl212IsEn();
    var tl = 'zh';
    try { tl = String((window.getLang && window.getLang()) || localStorage.getItem('tl_lang') || 'zh').slice(0, 2).toLowerCase(); } catch (_) {}
    var TR = {
      ja: { t: '300コインで3日間のお試し会員', s: '月1回まで · 3日間のお試しのみ（自動更新なし） · 会員は交換できません', m: 'すでに会員のため、交換は不要です（現在 ' + coins + ' コイン）', n: 'コインが足りません。あと ' + (300 - coins) + ' コイン（現在 ' + coins + ' / 300）', r: '今すぐ交換（現在 ' + coins + ' コイン）' },
      es: { t: 'Canjea 300 monedas por 3 días de membresía de prueba', s: '1 vez al mes · solo 3 días de prueba (sin renovación automática) · no disponible para miembros activos', m: 'Ya eres miembro · no hace falta canjear (' + coins + ' monedas)', n: 'Faltan ' + (300 - coins) + ' monedas (' + coins + ' / 300)', r: 'Canjear ahora (' + coins + ' monedas)' },
      vi: { t: 'Đổi 300 xu lấy 3 ngày hội viên dùng thử', s: 'Mỗi tháng 1 lần · chỉ dùng thử 3 ngày (không tự gia hạn) · hội viên hiện tại không đổi được', m: 'Bạn đã là hội viên · không cần đổi (hiện có ' + coins + ' xu)', n: 'Còn thiếu ' + (300 - coins) + ' xu (' + coins + ' / 300)', r: 'Đổi ngay (' + coins + ' xu)' },
      ko: { t: '코인 300개로 3일 체험 멤버십 교환', s: '월 1회 · 3일 체험만 (자동 갱신 없음) · 기존 회원은 교환 불가', m: '이미 회원이라 교환이 필요 없습니다 (현재 ' + coins + ' 코인)', n: '코인이 부족합니다. ' + (300 - coins) + ' 코인 더 필요 (현재 ' + coins + ' / 300)', r: '지금 교환 (현재 ' + coins + ' 코인)' },
      th: { t: 'แลก 300 เหรียญเป็นสมาชิกทดลอง 3 วัน', s: 'เดือนละ 1 ครั้ง · ทดลอง 3 วันเท่านั้น (ไม่ต่ออายุอัตโนมัติ) · สมาชิกปัจจุบันแลกไม่ได้', m: 'คุณเป็นสมาชิกอยู่แล้ว ไม่ต้องแลก (ตอนนี้ ' + coins + ' เหรียญ)', n: 'เหรียญไม่พอ ขาดอีก ' + (300 - coins) + ' เหรียญ (ตอนนี้ ' + coins + ' / 300)', r: 'แลกเลย (ตอนนี้ ' + coins + ' เหรียญ)' }
    }[tl];
    var wrap = document.createElement('div');
    wrap.className = 'tl212-trial-box' + (isMem ? ' is-member' : '');
    wrap.innerHTML =
      '<div class="th" style="display:inline-flex;align-items:center;gap:6px"><span>🪙</span><span>' + (TR ? TR.t : en ? 'Redeem 300 Coins for 3-Day Trial VIP' : '300 金币兑换 3 天体验会员') + '</span></div>' +
      '<div class="ts">' + (TR ? TR.s : en ? 'Limit 1×/month · 3-day trial only (no auto-renewal) · Not available to active members' : '每人每月限 1 次 · 仅 3 天体验（非整月，不自动续费）· 现有会员不可兑换') + '</div>' +
      '<button type="button" class="tb"' + (isMem || coins < 300 ? ' style="opacity:.52;cursor:not-allowed;filter:grayscale(.6)"' : '') + (isMem ? ' disabled' : '') + '>' +
        (isMem
          ? (TR ? TR.m : en ? 'Active member · No redemption needed (' + coins + ' coins)' : '已是会员，暂无需兑换（当前 ' + coins + ' 金币）')
          : coins < 300
          ? (TR ? TR.n : en ? 'Need ' + (300 - coins) + ' more coins (' + coins + ' / 300)' : '金币不足，还差 ' + (300 - coins) + ' 金币（当前 ' + coins + ' / 300）')
          : (TR ? TR.r : en ? 'Redeem now (' + coins + ' coins)' : '立即兑换（当前 ' + coins + ' 金币）')) +
      '</button>' +
      '<div class="ts tl212-trial-msg"></div>';
    var btn = wrap.querySelector('.tb');
    var msg = wrap.querySelector('.tl212-trial-msg');
    if (btn && !isMem) {
      btn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        redeemTrialMembership(btn, msg);
      });
    }
    return wrap;
  }

  function mountTrialExchange() {
    var subCard = document.querySelector('#qq499Ov .qq499-card');
    if (subCard) {
      var old1 = subCard.querySelector('.tl212-trial-box');
      if (old1) old1.remove();
      subCard.appendChild(buildTrialBox());
    }
    var pw1Mem = $('pw1Mem');
    if (pw1Mem) {
      var old2 = pw1Mem.querySelector('.tl212-trial-box');
      if (old2) old2.remove();
      pw1Mem.appendChild(buildTrialBox());
    }
  }
  window.tl212RefreshTrialBox = mountTrialExchange;

  /* ---------------- 5. COINS TERMINOLOGY: 积分 -> 金币 (SAFE USER-FACING ONLY) ---------------- */
  function replaceCoinsText(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var v = node.nodeValue;
      if (!v || v.indexOf('积分') < 0) continue;
      /* Keep 偷积分 intact per rules */
      if (v.indexOf('偷积分') >= 0) continue;
      node.nodeValue = v.replace(/积分/g, '金币');
    }
  }

  function syncCoinLabels() {
    ['tl69Pts', 'crPtsPill', 'crLbPts', 'crLobby', 'crRules', 'qq499Ov', 'pw1Mem', 'tl69MeView'].forEach(function (id) {
      var el = $(id);
      if (el) replaceCoinsText(el);
    });
  }

  /* ---------------- Global Click Delegation ---------------- */
  document.addEventListener('click', function (e) {
    var actEl = e.target.closest && e.target.closest('[data-tl212]');
    if (!actEl) return;
    var act = actEl.getAttribute('data-tl212');
    if (act === 'open-pano') {
      e.preventDefault();
      openPanorama();
    } else if (act === 'go-farm') {
      e.preventDefault();
      openHomeFarm('farm');
    } else if (act === 'go-pet') {
      e.preventDefault();
      openHomeFarm('pet');
    } else if (act === 'go-wrong') {
      e.preventDefault();
      if (typeof window.tl69SetFocus === 'function') window.tl69SetFocus(true);
      if (typeof window.openWrongBook === 'function') window.openWrongBook();
      else if (typeof window.setPracticeTab === 'function') window.setPracticeTab('wrongbook');
    } else if (act === 'go-town') {
      e.preventDefault();
      try { if (typeof window.tlTownOpen === 'function') window.tlTownOpen(); } catch (_) {}
    } else if (act === 'claim-daily-bonus') {
      e.preventDefault();
      claimDailyTasksBonus();
    } else if (act === 'pick-level') {
      e.preventDefault();
      if (typeof window.r105OpenLevelPage === 'function') window.r105OpenLevelPage();
      else openLevelModal();
    }
  });

  /* ---------------- Boot & Sync ---------------- */
  function syncAll() {
    if (!isLoggedIn()) restoreHomeModes();
    if (isLoggedIn()) {
      renderAllHome();
      mountQiqiInChatRoom();
      mountTrialExchange();
      syncCoinLabels();
      refreshServerDailyStatus(false);
    }
  }

  var tmr = 0;
  function scheduleSync() {
    if (tmr) return;
    tmr = setTimeout(function () { tmr = 0; syncAll(); }, 180);
  }

  function isOwnMutation(muts) {
    if (!muts || !muts.length) return false;
    for (var i = 0; i < muts.length; i++) {
      var t = muts[i].target;
      if (!t) continue;
      var el = t.nodeType === 1 ? t : t.parentElement;
      if (!el) continue;
      if (el.closest && el.closest('#tl212Home, #tl212Rail, #tlLifePano, #tl212LevelModal, #tlPanoReturnBar')) {
        continue;
      }
      return false;
    }
    return true;
  }

  function boot() {
    syncAll();
    if (window.MutationObserver) {
      new MutationObserver(function (muts) {
        if (isOwnMutation(muts)) return;
        scheduleSync();
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    setInterval(syncAll, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(syncAll, 400); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshServerDailyStatus(false); }); /* T-257 */

  window.tlLifePano = {
    open: openPanorama,
    close: closePanorama,
    stages: STAGES,
    setLevel: setLevel,
    getLevel: getLevel,
    /* T-213: hooks for life-extra.js (mixed main-line steps + 再练一会) */
    _p: P,
    _buildRound: buildRoundQuestions,
    _render: renderPanorama,
    _followups: FOLLOWUPS,
    _followupChoices: followupChoices,
    sync: syncAll,
    refreshDaily: function () { refreshServerDailyStatus(true); renderAllHome(); },
    markDaily: markLocalDailyTask,
    getPetName: getPetDisplayName,
    openLevelModal: openLevelModal
  };
})();
