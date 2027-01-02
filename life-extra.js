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
  /* T-214: 我的人生 plays pre-generated neural voice clips (audio/life/, Microsoft Ava neural voice,
     same voice family as the main-site listening audio). Not a human recording.
     Falls back to the previous path (speakEnglishText / speechSynthesis) if a clip is missing or fails. */
  var VOICE = {"Where are you heading?":"audio/life/d2317759ab.mp3","Is this your first time here?":"audio/life/c3b06229aa.mp3","I can drop you by the side gate if you like.":"audio/life/fcbb0241e3.mp3","Do you want the motorway or the scenic route?":"audio/life/8389d33775.mp3","How much data do you think you’ll need this month?":"audio/life/cc85b9dd0c.mp3","Bond is 4 weeks. Take it or leave it.":"audio/life/55e9aace98.mp3","Rent is due every Monday. Power and internet are split.":"audio/life/10a41b989c.mp3","Is it completely cold or just lukewarm?":"audio/life/6f5f1d09c6.mp3","We’d like to do a routine inspection this Thursday at 2pm.":"audio/life/b2b78d4290.mp3","Your fixed term ends next month. Would you like to renew?":"audio/life/f4b53e92d4.mp3","When can we do the final walk-through for the bond refund?":"audio/life/c2d3cf2590.mp3","Are you available for a quick 15-minute chat tomorrow?":"audio/life/a845990c55.mp3","What kind of role are you focusing on right now?":"audio/life/6c5710e32d.mp3","Tell me a bit about yourself and why this role interests you.":"audio/life/1c61820701.mp3","Do you have any questions for us before we wrap up?":"audio/life/95662ef2e4.mp3","Could you give us a quick update on the client report?":"audio/life/6dbceea519.mp3","Hi, the lease is up next month—are you keen to extend another 6 months?":"audio/life/6e06ff1641.mp3","Great. It should take about 25 minutes. Where are you staying?":"audio/life/9b50cf7417.mp3","Would you like me to help with your bags when we arrive?":"audio/life/f3e9a47221.mp3","I'm staying near the university.":"audio/life/ff5fd86f70.mp3","I'm staying at a place near the university. Here's the address.":"audio/life/0dd9256cb0.mp3","Would you like a prepaid plan or a monthly plan?":"audio/life/28855eb717.mp3","Can I see your passport, please?":"audio/life/e2fa698886.mp3","Prepaid, please.":"audio/life/58a9193ed0.mp3","Prepaid, please. I'd rather not sign up for a contract.":"audio/life/f6141589d5.mp3","The bond is held by Tenancy Services, not by me.":"audio/life/33a162844e.mp3","When would you like to move in?":"audio/life/ba34ba7e31.mp3","Okay, I understand. Thank you.":"audio/life/bd2411aadd.mp3","Okay, that makes sense. Will I get a receipt when I pay it?":"audio/life/43533d0917.mp3","Bills are usually about $30 a week, depending on usage.":"audio/life/ea00b9a5cd.mp3","You can pay the rent by bank transfer.":"audio/life/502b20355b.mp3","Okay, thanks. How do I pay?":"audio/life/5e8546a800.mp3","Thanks. Should I pay the bills to you, or set up my own accounts?":"audio/life/92329424bb.mp3","Thanks for letting me know. A plumber can come on Wednesday morning.":"audio/life/33039dde06.mp3","Will someone be home to let the plumber in?":"audio/life/aad4208486.mp3","Wednesday morning is fine. Thank you.":"audio/life/b7488e73ba.mp3","Wednesday morning works. I'll be home to let them in.":"audio/life/080c4f7953.mp3","Great. Please make sure the smoke alarms are working.":"audio/life/b0b4e4e136.mp3","Would you like us to send the inspection report afterwards?":"audio/life/70abb642ef.mp3","Okay, I will check them.":"audio/life/76b63f6ef5.mp3","Will do. I'll test them before Thursday.":"audio/life/630ef0f382.mp3","The rent will go up by $15 a week if you renew.":"audio/life/3957b62bbb.mp3","Let me know by the end of the month.":"audio/life/ca2c733f0c.mp3","Okay. Can I think about it?":"audio/life/e27e063226.mp3","I see. Is there any room to keep it closer to the current rent?":"audio/life/4f85832e0b.mp3","Friday at 10 works. Please leave the place clean.":"audio/life/ed90f5db19.mp3","Which account should we refund the bond to?":"audio/life/94de812810.mp3","Okay, I will clean it before Friday.":"audio/life/582b0c0138.mp3","Will do. I'll have everything cleaned and cleared out by then.":"audio/life/0713485e9c.mp3","Great, 10:30 tomorrow works. Is this number the best way to reach you?":"audio/life/74fe2c3ad4.mp3","Perfect. Do you have any questions before tomorrow?":"audio/life/37d5961a60.mp3","Yes, this number is fine.":"audio/life/27fe5e38ab.mp3","Yes, this number is best. Feel free to call me then.":"audio/life/fa97f0a743.mp3","Operations is a good area. Have you applied anywhere yet?":"audio/life/8036a9c9ef.mp3","Would you like me to look over your CV?":"audio/life/84ad6803cd.mp3","Yes, I applied to two companies.":"audio/life/491cb8d91c.mp3","Yes, I've applied to a couple of coordinator roles this week.":"audio/life/3c4c49b9b7.mp3","Thanks. What would you say is your biggest strength?":"audio/life/157cfa2291.mp3","Why are you leaving your current job?":"audio/life/163679ed32.mp3","I am good at planning and working with people.":"audio/life/d2e91f1a27.mp3","I'm very organised, and I stay calm when priorities change.":"audio/life/6ba94f87fc.mp3","Success means settling in quickly and owning a project by month three.":"audio/life/dbf83762dc.mp3","We'll be in touch by the end of next week.":"audio/life/fb4a641b58.mp3","That sounds great. Thank you.":"audio/life/225e69f6d5.mp3","That's helpful, thank you. I'd enjoy taking ownership of a project early.":"audio/life/1f5c06f9e4.mp3","Thanks. Is anything blocking you?":"audio/life/a1ca10f3fe.mp3","Could you share the draft with the team as well?":"audio/life/80e6db053d.mp3","No, everything is on track.":"audio/life/54a6cde690.mp3","No blockers at the moment. I'm on track for 3pm.":"audio/life/0ef1a177a6.mp3","Yes, the rent can stay the same. Can you confirm by Friday?":"audio/life/63e0c66463.mp3","Do you need anything fixed before you decide?":"audio/life/b01f9ddaff.mp3","Yes, I will confirm by Friday.":"audio/life/84909bb0fc.mp3","Great, thanks. I'll confirm by Friday.":"audio/life/3d2c8dc793.mp3","You can catch the airport shuttle bus directly outside the domestic arrivals terminal door.":"audio/life/5f98a50d12.mp3","In the morning traffic, the taxi to the airport usually takes about forty-five minutes, so leave home before seven.":"audio/life/a85eaeabaa.mp3","This is Maria from the front desk. Your taxi has arrived outside the main door.":"audio/life/06aff0957f.mp3","Could you take me to the ferry terminal, please? I need to be there before half past nine.":"audio/life/489f7d6492.mp3","You can top up your bus card at the machine inside the train station before boarding.":"audio/life/02e6974c11.mp3","Remember to tag your bus card when you get on the bus and again when you get off.":"audio/life/2328f7e26a.mp3","Does this phone plan include free calls to Australia, or would those cost extra?":"audio/life/cab43cf0cb.mp3","The rental market is busy, so the agent suggests applying for the flat today. You will need two references and proof of income, but a credit check can be done after the viewing.":"audio/life/fd7fe0708a.mp3","Before I apply, could you tell me whether pets are allowed, and whether the rent includes water? I would also like to know when the flat is available.":"audio/life/fa93adc111.mp3","Our flatmate is paying the electricity bill this week, so please transfer your share to her account.":"audio/life/c2756d5f32.mp3","My flatmate and I are going to split the electricity bill. It's one hundred and twenty dollars this month.":"audio/life/d20a8e8a1b.mp3","Hey, the winter power bill just arrived and it is two hundred and forty dollars in total. Since there are four of us in the flat, that works out to sixty dollars each, though you already paid twenty dollars towards the internet, so just transfer forty dollars when you can.":"audio/life/cda3da81d3.mp3","The power bill was much higher this month because of the cold weather. Would you mind if we split it based on who uses the heater more?":"audio/life/3e1e417504.mp3","Our hot water cylinder is leaking, and the plumber cannot come until Wednesday. Until then, keep showers short and turn the cylinder off at night to reduce the leak.":"audio/life/1c28e438e2.mp3","The plumber will arrive sometime between one and three. Someone needs to be at home for the whole window, and please call before midday if you need to change the time.":"audio/life/b0ea58348d.mp3","Thanks for calling the property management office. If you are reporting an urgent plumbing leak, please press one to reach our after hours maintenance team.":"audio/life/19fa3f8255.mp3","The kitchen tap has been dripping for a week. Could someone please come and have a look at it?":"audio/life/f09369479b.mp3","The kitchen tap has been dripping steadily since yesterday evening, even when we turn the handle tightly. Could you please organise a plumber to take a look before the water bill goes up?":"audio/life/0c55c60c13.mp3","The landlord is coming on Friday morning to inspect the smoke alarms in every bedroom.":"audio/life/fa4cf6314e.mp3","Our flat inspection is on Tuesday, and the property manager wants to see the inside of the oven.":"audio/life/1e2a0b56c0.mp3","Hi there, this is your property manager calling about the routine flat inspection. We normally inspect on the first Monday of the month, but because I am out of town next week, I have scheduled yours for Thursday the twelfth between ten and eleven in the morning. You do not need to be home as I have the spare key.":"audio/life/7681741347.mp3","The bathroom fan stopped working last week, and now there is mould on the ceiling. Could someone come and fix it before it gets worse?":"audio/life/5150e8b99b.mp3","If you're a renter, your landlord must give you at least twenty-one days' notice before raising the rent, and it must be in writing.":"audio/life/5a18b73c8d.mp3","Our landlord has agreed to install a heat pump before winter. Workers will come on Thursday, and they need access to the outside wall, so please move the bikes from the side of the house.":"audio/life/9051426a92.mp3","We would love to renew the lease for another twelve months, provided the broken heat pump in the lounge is repaired before winter sets in.":"audio/life/3b39a8d7fb.mp3","Before we lodge your tenancy bond refund form, we need to complete a final walk through inspection to confirm the carpets have been professionally cleaned.":"audio/life/b350ca4024.mp3","There's a damp patch on the bedroom ceiling that seems to be spreading. Could you arrange for someone to inspect it this week before it gets worse?":"audio/life/bbc17b411c.mp3","We're not hiring anyone full-time right now, but we do have a three-month contract available if you're interested in getting some experience.":"audio/life/748f65890e.mp3","Early in my previous role, I rushed a weekly stock order and missed an item, which taught me to always use a final verification checklist before submitting urgent tasks.":"audio/life/a81f1d1a9b.mp3","We are opening a second shop in the city in April. Staff from this shop can apply to move there, but we will also hire four new people for the opening.":"audio/life/a6b4d5181d.mp3","There's a strong case for hiring externally, given the skills gap, but we shouldn't overlook the benefits of promoting from within, particularly for morale and retention.":"audio/life/f8b88275ff.mp3","Meeting room B is already booked until four, so let us use the small room next to the kitchen.":"audio/life/c3fae5319c.mp3","Good morning, my name is Sam Chen and I am here for a ten o'clock interview with the operations manager.":"audio/life/f829c84326.mp3","Tomorrow's stand-up has been moved from nine to half past nine, because the client call overran today and a few people need to finish follow-up emails first.":"audio/life/5c98f9292f.mp3","Yesterday I finished the first version of the dashboard, and today I'm testing it. I don't have any blockers at the moment.":"audio/life/6da16ae608.mp3","Around 10GB should be plenty for maps and messages.":"audio/life/ac5d035cf3.mp3","Could I move in at the start of next month?":"audio/life/97013f43c1.mp3","Could someone come sooner? Cold showers are pretty tough.":"audio/life/07f88ff9d6.mp3","Could we do two weeks instead?":"audio/life/b8a172fd19.mp3","Friday morning after 10am works well—the place will be cleaned.":"audio/life/23419a9e2a.mp3","Good to know. What support do new team members usually get?":"audio/life/12d2ae9418.mp3","Got it. Is internet included in that, or separate?":"audio/life/20e04ec7b1.mp3","Great, thanks. Should I follow up by email if I have more questions?":"audio/life/9738cc6c90.mp3","I want to learn new things and grow.":"audio/life/c6e95b44bc.mp3","Is a photo of my passport okay, or do you need the original?":"audio/life/cf997b4ce1.mp3","No problem. Could you send me the new agreement to look over?":"audio/life/23188f08e6.mp3","No, everything is fine. Thanks.":"audio/life/79e2872790.mp3","No, thank you. See you tomorrow.":"audio/life/cfc36d701e.mp3","Of course, here it is.":"audio/life/f39a0a5359.mp3","Okay, I will tell you before then.":"audio/life/c407f3f435.mp3","Okay. Can I have your bank account number?":"audio/life/05f81364c1.mp3","Perfect. Could you send me the renewal agreement to check?":"audio/life/61a31a36df.mp3","Roughly how much are the bills per week?":"audio/life/adb9057a68.mp3","Sounds good. Could you send me the account details?":"audio/life/bce87c1b28.mp3","Sure, I will send it to everyone.":"audio/life/350801f0c2.mp3","Sure, here you are.":"audio/life/69dc162611.mp3","Sure. Is there anything else I should prepare?":"audio/life/11b80c53f4.mp3","Sure. Should I leave the keys with you at the inspection?":"audio/life/352f9d26a7.mp3","Sure. Should I use my name as the reference?":"audio/life/4eabeea6d9.mp3","Sure. Would you like their feedback before the final version?":"audio/life/0876482f64.mp3","Thank you for your time. I look forward to hearing from you.":"audio/life/54963d0932.mp3","Thank you. I look forward to hearing from you.":"audio/life/a7f0cd4f4e.mp3","Thanks for asking. The kitchen tap has been dripping a little.":"audio/life/7c4cf94959.mp3","The motorway is fine, whichever is faster.":"audio/life/5c3d1e1ed9.mp3","The same account I paid the bond from, please.":"audio/life/4a9defeaef.mp3","This Saturday would be ideal, if that works for you.":"audio/life/72d1e8c98f.mp3","This Saturday, if possible.":"audio/life/1067f57788.mp3","To my bank account, please.":"audio/life/099f9fb1c1.mp3","What does success look like in the first 90 days for this role?":"audio/life/77403c4069.mp3","Will it be a phone call or a video call?":"audio/life/99ab03a21e.mp3","Yes, I will be home.":"audio/life/6a3f23f0a3.mp3","Yes, or you can email me if you need to reschedule.":"audio/life/711df13a56.mp3","Yes, please send it to me.":"audio/life/73148c667c.mp3","Yes, please. Any feedback on the experience section would be great.":"audio/life/fa1e382f76.mp3","Yes, please. Email is best for me.":"audio/life/3d694db713.mp3","Yes, please. Thank you!":"audio/life/663a7ad11f.mp3","Yes, please. That would help a lot.":"audio/life/41226f11f1.mp3"};
  var voiceEl = null, voiceSeq = 0;
  window.__tl214Voice = { last: null, map: VOICE };
  function normVoiceKey(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
  function voiceSrc(text) {
    var k = normVoiceKey(text);
    if (VOICE[k]) return VOICE[k];
    var alt = k.replace(/[’‘]/g, "'");
    for (var key in VOICE) { if (key.replace(/[’‘]/g, "'") === alt) return VOICE[key]; }
    return null;
  }
  function speakFallback(text) {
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
  function speak(text) {
    if (!text) return;
    var src = null;
    try { src = voiceSrc(text); } catch (_) {}
    if (!src) { window.__tl214Voice.last = { source: 'fallback', text: text }; speakFallback(text); return; }
    var seq = ++voiceSeq;
    try {
      if (!voiceEl) { voiceEl = new Audio(); voiceEl.preload = 'auto'; voiceEl.setAttribute('playsinline', ''); }
      try { voiceEl.pause(); } catch (_) {}
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (_) {}
      try { if (typeof window.stopPracticeSprite === 'function') window.stopPracticeSprite(); } catch (_) {}
      voiceEl.src = src;
      voiceEl.playbackRate = 1;
      window.__tl214Voice.last = { source: 'clip', src: src, text: text };
      var pr = voiceEl.play();
      if (pr && pr.catch) pr.catch(function () {
        if (seq !== voiceSeq) return;
        window.__tl214Voice.last = { source: 'fallback', text: text };
        speakFallback(text);
      });
      voiceEl.onerror = function () {
        if (seq !== voiceSeq) return;
        window.__tl214Voice.last = { source: 'fallback', text: text };
        speakFallback(text);
      };
    } catch (_) {
      window.__tl214Voice.last = { source: 'fallback', text: text };
      speakFallback(text);
    }
  }
  var SPEAK_CONTRACT = {
    im: 'i am', ive: 'i have', id: 'i would', ill: 'i will', youre: 'you are', youve: 'you have',
    dont: 'do not', doesnt: 'does not', didnt: 'did not', cant: 'can not', couldnt: 'could not',
    wont: 'will not', wouldnt: 'would not', isnt: 'is not', arent: 'are not', its: 'it is',
    thats: 'that is', theres: 'there is', whats: 'what is', were: 'we are', weve: 'we have',
    lets: 'let us', hes: 'he is', shes: 'she is', theyre: 'they are'
  };
  var SPEAK_NUMS = {
    '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven',
    '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve', '13': 'thirteen', '14': 'fourteen',
    '15': 'fifteen', '16': 'sixteen', '17': 'seventeen', '18': 'eighteen', '19': 'nineteen', '20': 'twenty'
  };
  var SPEAK_STOP = { a:1, an:1, the:1, to:1, of:1, and:1, or:1, in:1, on:1, for:1, at:1, is:1, are:1, am:1, be:1, i:1, you:1, it:1, my:1, me:1, we:1, our:1, your:1, this:1, that:1, very:1, just:1, really:1, please:1, hi:1, hello:1, hey:1, well:1, so:1 };
  var SPEAK_SYN_GROUPS = [
    ['available', 'free', 'open', 'ready'],
    ['tomorrow', 'next'],
    ['quick', 'short', 'brief', 'fast'],
    ['chat', 'call', 'talk', 'conversation', 'speak', 'phone'],
    ['help', 'assist', 'support', 'hand'],
    ['check', 'look', 'see', 'review', 'inspect'],
    ['great', 'good', 'fine', 'sure', 'awesome', 'perfect', 'sounds', 'works', 'ok', 'okay', 'yes', 'yeah', 'yep'],
    ['problem', 'issue', 'trouble', 'matter'],
    ['fix', 'repair', 'sort', 'handle', 'resolve'],
    ['thanks', 'thank', 'appreciate', 'grateful'],
    ['sorry', 'apologise', 'apologize', 'pardon'],
    ['need', 'want', 'require', 'looking', 'would'],
    ['stay', 'live', 'living', 'staying', 'located'],
    ['near', 'close', 'around', 'by', 'beside'],
    ['confirm', 'sure', 'verify', 'make'],
    ['schedule', 'book', 'arrange', 'set', 'plan'],
    ['reschedule', 'move', 'change', 'shift', 'postpone'],
    ['email', 'message', 'note', 'mail', 'text'],
    ['send', 'forward', 'share', 'pass', 'give'],
    ['role', 'position', 'job', 'opening', 'opportunity'],
    ['experience', 'background', 'skills', 'work'],
    ['happy', 'glad', 'pleased', 'excited', 'delighted'],
    ['completely', 'totally', 'fully', 'very', 'all'],
    ['cold', 'freezing', 'chilly'],
    ['mainly', 'mostly', 'primarily', 'focused'],
    ['reach', 'contact', 'call', 'get'],
    ['best', 'good', 'right', 'main'],
    ['number', 'phone', 'mobile', 'cell'],
    ['questions', 'ask', 'queries', 'anything'],
    ['bags', 'luggage', 'suitcases', 'suitcase'],
    ['university', 'campus', 'uni', 'college'],
    ['weeks', 'week', 'fortnight'],
    ['bond', 'deposit']
  ];
  var SPEAK_SYN_MAP = {};
  SPEAK_SYN_GROUPS.forEach(function (g, gi) {
    var tag = '__syn_' + gi;
    g.forEach(function (w) { (SPEAK_SYN_MAP[w] = SPEAK_SYN_MAP[w] || []).push(tag); });
  });
  function stemWord(w) {
    if (w.length <= 3) return w;
    if (w.slice(-3) === 'ing' && w.length > 5) return w.slice(0, -3);
    if (w.slice(-2) === 'ed' && w.length > 4) return w.slice(0, -2);
    if (w.slice(-2) === 'es' && w.length > 4) return w.slice(0, -2);
    if (w.slice(-1) === 's' && w.length > 3 && w.slice(-2) !== 'ss') return w.slice(0, -1);
    return w;
  }
  function normWords(s) {
    var raw = String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
    var out = [];
    raw.forEach(function (w) {
      if (SPEAK_NUMS[w]) w = SPEAK_NUMS[w];
      if (SPEAK_CONTRACT[w]) SPEAK_CONTRACT[w].split(' ').forEach(function (p) { out.push(p); });
      else out.push(w);
    });
    return out;
  }
  function wordTags(w) {
    var st = stemWord(w);
    var tags = [w, st];
    var g1 = SPEAK_SYN_MAP[w] || SPEAK_SYN_MAP[st];
    if (g1) g1.forEach(function (t) { tags.push(t); });
    return tags;
  }
  function overlap(target, said) {
    var T = normWords(target), S = normWords(said);
    if (!T.length || !S.length) return 0;
    var sSet = {};
    S.forEach(function (w) { wordTags(w).forEach(function (t) { sSet[t] = true; }); });
    var allHit = 0;
    var contentTotal = 0, contentHit = 0;
    T.forEach(function (w) {
      var matched = wordTags(w).some(function (t) { return !!sSet[t]; });
      if (matched) allHit++;
      if (!SPEAK_STOP[w]) {
        contentTotal++;
        if (matched) contentHit++;
      }
    });
    var rawScore = allHit / T.length;
    var contentScore = contentTotal > 0 ? (contentHit / contentTotal) : rawScore;
    return Math.max(rawScore, contentScore);
  }
  function quotedEnglish(quote) {
    var m = String(quote || '').match(/[“"]([^”"]+)[”"]/);
    return m ? m[1] : String(quote || '');
  }
  function letter(i) { return 'ABCD'[i] || String(i + 1); }

  function bankStep(q) {
    if (q.skill === 'listening') {
      return { qid: q.id, kind: 'listen', bank: true, audio: q.audioText || '', lead: '听录音，选出正确答案。', sub: q.prompt || '',
        choices: (q.options || []).map(function (o, i) { return { k: letter(i), text: o, ok: i === q.answerIndex }; }),
        explain: q.explanation || '' };
    }
    if (q.skill === 'reading') {
      return { qid: q.id, kind: 'read', context: q.context || '', sub: q.prompt || '读一读，选出正确答案。',
        choices: (q.options || []).map(function (o, i) { return { k: letter(i), text: o, ok: i === q.answerIndex }; }),
        explain: q.explanation || '' };
    }
    if (q.skill === 'speaking') {
      return { qid: q.id, kind: 'speak', choices: [], situation: q.prompt || '', prompt: '', target: q.targetSpeech || '', explain: q.explanation || '' };
    }
    return { qid: q.id, kind: 'write', choices: [], prompt: q.prompt || '', minWords: Number(q.minWords) || 5, keywords: q.keywords || [],
      sample: q.sampleAnswer || '', explain: q.explanation || '' };
  }

  /* ---------------- 2. mixed main-line round ---------------- */
  /* T-237: scene-matched step 3 overrides so job_call / job_coffee never jump to unrelated November emails or barista paragraphs */
  var SCENE_STEP3 = {
    job_call: {
      kind: 'read',
      context: 'Calendar invite from HR: "Hi! Thanks for confirming. Our 15-minute phone screen is booked for tomorrow at 10:30 AM. Please make sure your phone number is reachable and feel free to prepare 1–2 questions about the role."',
      sub: '读一下 HR 刚发来的日程邮件，明天 10:30 的通话需要准备什么？',
      choices: [
        { k: 'A', text: 'Keep your phone reachable at 10:30 AM tomorrow and prepare 1–2 questions.', ok: true },
        { k: 'B', text: 'Go to the office in person at 10:30 AM tomorrow.', ok: false },
        { k: 'C', text: 'Submit a new application email from November.', ok: false }
      ],
      explain: 'HR 确认了明天上午 10:30 的 15 分钟电话初面，提醒保持电话畅通并可准备 1–2 个问题。'
    },
    job_coffee: {
      kind: 'write',
      choices: [],
      prompt: '喝完咖啡后给前辈发一条简短的英文感谢消息，感谢对方的建议，并提到你对运营/项目协调员（coordinator）岗位很感兴趣。',
      minWords: 8,
      keywords: ['thank', 'thanks', 'coffee', 'advice', 'coordinator', 'role', 'roles', 'chat', 'time'],
      sample: 'Thanks so much for meeting me for coffee today. I really appreciate your advice on project coordinator roles, and I will keep you updated!',
      explain: '礼貌致谢并自然回扣刚才聊到的 coordinator 岗位方向。'
    }
  };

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
    /* T-214: choices are shuffled for display; the示范 sentence stays the original best (first ok in original order). */
    var okList = (f.choices || []).filter(function (c) { return c.ok; });
    okList.sort(function (a, b) { return (typeof a.oi === 'number' ? a.oi : 0) - (typeof b.oi === 'number' ? b.oi : 0); });
    var best = okList[0] || (f.choices || [])[0] || { text: '' };
    steps.push({
      kind: 'speak', choices: [],
      situation: f.sub || '',
      prompt: f === q1 ? '' : (f.quote || ''),
      target: best.text
    });
    if (SCENE_STEP3[ev.id]) {
      steps.push(JSON.parse(JSON.stringify(SCENE_STEP3[ev.id])));
    } else {
      var k3 = cfg.step3 || 'reading';
      var bq = pickFrom(cfg[k3], lv, 0) || pickFrom(cfg[k3 === 'reading' ? 'writing' : 'reading'], lv, 0);
      if (bq) steps.push(bankStep(bq));
      else if (base[2]) steps.push({ kind: 'choice', quote: base[2].quote, sub: base[2].sub, choices: base[2].choices });
    }
    return steps;
  }

  var X = { active: false, steps: [], idx: 0, n: 0, answered: false, result: null, heard: false, showText: false, typed: false, listening: false, said: '' };
  window.__tl213 = X;

  function resetStepUi() {
    X.answered = false; X.result = null; X.heard = false; X.showText = false; X.typed = false; X.said = '';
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
        else if (i === chosen) cls += (q.scene && c.soft) ? ' soft' : ' no';
      }
      return '<button type="button" class="' + cls + '" ' + attr + '="' + i + '"><b>' + esc(c.k) + '</b><span>' + esc(c.text) + '</span></button>';
    }).join('') + '</div>';
  }

  function listenHTML(q) {
    var shown = !!X.showText || X.answered;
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
      '<div>' + (r.ok ? '✓ ' : (r.soft ? '△ ' : '• ')) + esc(r.msg || '') + '</div>' +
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
          '<button type="button" class="tlp-row" data-tlx="extra-back"><div class="em">🏠</div><div class="t"><b>回到主线结果</b><small>收菜、喂宠物或继续主线</small></div><div class="go">返回 ›</div></button>' +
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
      var used = {};
      try {
        var rq = (P() && P().roundQuestions) || [];
        rq.forEach(function (st) { if (st && st.qid) used[st.qid] = true; });
      } catch (_) {}
      var fresh = ids.filter(function (id) { return !used[id]; });
      var q = pickFrom(fresh.length ? fresh : ids, lv, X.n + X.rounds);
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
    X.answered = true; try { if (typeof window.tl81BumpToday === "function") window.tl81BumpToday(); } catch (_) {}
    var msg;
    if (q.kind === 'listen' && q.scene) msg = (!c.ok && c.soft ? '可以，但还有更好的说法。' : '') + (c.tip || (c.ok ? '很自然，接住了对方的话。' : ''));
    else msg = (c.ok ? '答对了。' : '正确答案：' + (q.choices.filter(function (x) { return x.ok; })[0] || {}).text) + (q.explain ? ' ' + q.explain : '');
    X.result = { ok: !!c.ok, soft: !c.ok && !!q.scene && !!c.soft, chosen: i, msg: msg };
    var p = P();
    if (p.mode === 'extra') { X.n++; if (c.ok) X.correct++; }
    else {
      recordMain(i);
      if (!Array.isArray(p.stepResults)) p.stepResults = [];
      p.stepResults[p.qIdx] = !!c.ok;
      if (!c.ok && !c.soft) {
        p.wrongNotes.push({ quote: q.lead || q.sub || q.context || '', chosen: c.text, tip: c.tip || q.explain || '' });
      }
    }
    rerender();
  }

  function finishSpeak(said, typed) {
    var q = curStep();
    var score = overlap(q.target, said);
    X.said = said;
    if (score >= 0.5) {
      X.answered = true; try { if (typeof window.tl81BumpToday === "function") window.tl81BumpToday(); } catch (_) {}
      X.result = { ok: true, msg: '说得不错，意思很自然！' + (typed ? '（打字代替）' : '') + (q.explain ? ' ' + q.explain : '') };
    } else {
      X.tries = (X.tries || 0) + 1;
      if (X.tries >= 2 || typed) {
        X.answered = true; try { if (typeof window.tl81BumpToday === "function") window.tl81BumpToday(); } catch (_) {}
        X.result = { ok: false, msg: '这次没太对上。参考说法：' + q.target, detail: said ? ('识别到：' + said) : '' };
      } else {
        X.result = { retry: true, msg: '没太听清或和原句差别较大，再试一次。' + (said ? '（识别到：' + said + '）' : '') };
      }
    }
    if (X.answered) {
      X.tries = 0;
      var p = P();
      if (p.mode === 'extra') { X.n++; if (X.result.ok) X.correct++; }
      else {
        recordMain(0);
        if (!Array.isArray(p.stepResults)) p.stepResults = [];
        p.stepResults[p.qIdx] = !!X.result.ok;
        if (!X.result.ok) {
          p.wrongNotes.push({ quote: q.target || q.prompt || '', chosen: said || '', tip: '参考说法：' + (q.target || '') });
        }
      }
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
    X.answered = true; try { if (typeof window.tl81BumpToday === "function") window.tl81BumpToday(); } catch (_) {}
    X.result = {
      ok: kwHit,
      msg: (kwHit ? '写好了。' : '写好了，可以对照参考答案看看有没有漏掉要点。') + (q.sample ? ' 参考：' + q.sample : '')
    };
    var p = P();
    if (p.mode === 'extra') { X.n++; if (kwHit) X.correct++; }
    else {
      recordMain(0);
      if (!Array.isArray(p.stepResults)) p.stepResults = [];
      p.stepResults[p.qIdx] = !!kwHit;
      if (!kwHit) {
        p.wrongNotes.push({ quote: q.prompt || '', chosen: text, tip: q.sample ? ('参考：' + q.sample) : '注意包含关键要点' });
      }
    }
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
    if (a === 'show-text') { X.showText = true; rerender(); return; }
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
        document.body.classList.add('tl69-focus', 'tl213-more');
        var activeQuiz = $('quizCard');
        if (activeQuiz) activeQuiz.classList.remove('hidden');
        if (window.appState && !window.appState.reviewMode && window.appState.practiceTab === 'practice' &&
            window.appState.skillFilter === sk && activeQuiz && getComputedStyle(activeQuiz).display !== 'none') {
          paintSkill(sk);
          return;
        }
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
  window.tlOpenCheckinSkillPractice = function (skill) {
    openMorePractice();
    if (typeof window.setSkillFilter === 'function') window.setSkillFilter(skill);
    paintSkill(skill);
  };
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
    /* t261: name the chest the player will open next (oldest unopened), so the home bar matches 「想多练」 */
    var setNo = (st && st.chests_unopened > 0) ? nextUnopenedNo(st) : currentSetNo(st);
    var tier = tierOfChest(setNo);
    var prog = st && typeof st.progress === 'number' ? Math.max(0, Math.min(SET_SIZE, st.progress)) : 0;
    var pct = Math.round(prog / SET_SIZE * 100);
    var unopened = st && st.chests_unopened > 0 ? st.chests_unopened : 0;
    var html =
      '<span class="tl213-tier-mark" style="--tc:' + tier.color + '" aria-hidden="true"></span>' +
      '<span class="tl213-tier-name">答题' + esc(chestName(setNo)) + '</span>' +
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
  function mergeBonusState(next) {
    if (!next || typeof next !== 'object') return;
    /* T-237: prevent stale out-of-order responses from jumping progress backwards (e.g. 2/5 -> 0/5 -> 1/5) */
    if (bonusState && typeof bonusState.answered === 'number' && typeof next.answered === 'number') {
      var sameDay = !bonusState.day || !next.day || bonusState.day === next.day;
      if (sameDay && next.answered < bonusState.answered) return;
    }
    var copy = Object.assign({}, next);
    if (typeof copy.answered === 'number') {
      copy.progress = typeof copy.progress === 'number' ? Math.max(0, Math.min(SET_SIZE - 1, copy.progress)) : (copy.answered % SET_SIZE);
    }
    bonusState = copy;
  }
  function hasAuthSession() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) return true;
      }
    } catch (_) {}
    return !!(window.appState && window.appState.currentUser);
  }
  function refreshBonus() {
    try {
      if (!window.sb || !window.sb.rpc) return;
      if (!hasAuthSession()) return;
      window.sb.rpc('tl213_more_practice_bonus_status').then(function (res) {
        if (res && !res.error && res.data) { mergeBonusState(res.data); paintBonus(); paintTier(); }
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
        try { if (typeof window.syncCurrentUserToUI === 'function') window.syncCurrentUserToUI(); } catch (_) {}
        try { if (typeof window.tlq1SyncChestOpened === 'function') window.tlq1SyncChestOpened(d); } catch (_) {}
        try { if (window.tlLifePano && typeof window.tlLifePano.refreshDaily === 'function') window.tlLifePano.refreshDaily(); } catch (_) {}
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
            var hadBefore = !!bonusState;
            var before = bonusState && bonusState.chests_total || 0;
            mergeBonusState(mp);
            var dropped = hadBefore && (mp.chests_total || 0) > before && (mp.chests_unopened || 0) > 0;
            if (dropped) {
              var dropName = chestName(mp.chests_total);
              var openNo = nextUnopenedNo(mp);
              var openName = chestName(openNo);
              chestResult = openNo === mp.chests_total
                ? ('🎁 答满 5 题，掉落了 1 个' + dropName + '！点「打开' + openName + '」看看有多少金币。')
                : ('🎁 答满 5 题，掉落了 1 个' + dropName + '！你还有更早的' + openName + '待开，先点「打开' + openName + '」领取金币。');
            }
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
