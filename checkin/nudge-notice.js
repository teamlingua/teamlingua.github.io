(function () {
  'use strict';
  if (window.top !== window) return;
  var BASE = 'https://abcwiryhsqenehhrvojs.supabase.co';
  var KEY = 'sb_publishable_2AsdeQ-AiXXTCmBOIm8XMA_7X8THyv8';
  var STORE = 'sb-abcwiryhsqenehhrvojs-auth-token';
  var currentUser = null, currentToken = null, busy = false, banner = null, shown = [];

  function session() {
    try {
      var s = JSON.parse(localStorage.getItem(STORE) || 'null');
      return s && s.access_token && s.user && s.user.id ? s : null;
    } catch (_) { return null; }
  }
  function today() {
    var parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Pacific/Auckland', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
    var o = {}; parts.forEach(function(p){o[p.type]=p.value;});
    return o.year + '-' + o.month + '-' + o.day;
  }
  function unique(a) { return a.filter(function(v,i){return a.indexOf(v)===i;}); }
  function list(a) { return encodeURIComponent('in.(' + unique(a).join(',') + ')'); }
  function req(s, path, opts) {
    opts = opts || {};
    var h = {apikey:KEY, Authorization:'Bearer ' + s.access_token};
    if (opts.body) { h['Content-Type']='application/json'; h.Prefer='return=representation'; }
    return fetch(BASE + '/rest/v1/' + path, {method:opts.method || 'GET', headers:h, body:opts.body}).then(function(r){
      if (!r.ok) throw new Error('nudge notice HTTP ' + r.status);
      return r.json();
    });
  }
  function clear() {
    if (banner) banner.remove();
    banner = null; shown = [];
  }
  function same(s) {
    var n=session();
    return !!n && n.user.id===s.user.id;
  }
  function go(roomId) {
    clear();
    if (/^\/checkin\/(index\.html)?$/.test(location.pathname)) {
      var e=new CustomEvent('tl:nudge-checkin', {detail:roomId, cancelable:true});
      if (!window.dispatchEvent(e)) return;
    }
    location.assign('/checkin/?tab=today&checkin=1&room=' + encodeURIComponent(roomId));
  }
  function render(items) {
    shown=shown.concat(items);
    if (banner) banner.remove();
    banner=document.createElement('aside');
    banner.id='tlNudgeNotice';
    banner.setAttribute('role','status');
    banner.setAttribute('aria-label','打卡提醒');
    banner.style.cssText='position:fixed;z-index:100000;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top,0px));max-width:460px;max-height:55vh;overflow:auto;margin:0 auto;padding:12px 12px;box-sizing:border-box;background:#fff;color:#064e3b;border:1px solid #fecdd3;border-radius:18px;box-shadow:0 10px 35px rgba(0,0,0,.22);font-family:inherit;line-height:1.4;text-align:left;';
    var close=document.createElement('button');
    close.type='button';close.textContent='×';close.setAttribute('aria-label','关闭打卡提醒');
    close.style.cssText='position:absolute;right:3px;top:8px;border:0;background:transparent;color:#475569;font-size:22px;line-height:28px;width:28px;height:28px;padding:0;cursor:pointer;';
    close.onclick=clear;
    banner.appendChild(close);
    shown.forEach(function(n,i){
      var row=document.createElement('div');
      row.style.cssText='display:flex;align-items:center;gap:8px;padding:3px 22px 3px 0;'+(i?'margin-top:8px;padding-top:10px;border-top:1px solid #ffe4e6;':'');
      var info=document.createElement('div');info.style.cssText='flex:1;min-width:0;overflow-wrap:anywhere;';
      var title=document.createElement('div');title.textContent=n.sender+' 催你打卡啦';title.style.cssText='font-size:15px;font-weight:700;';
      var sub=document.createElement('div');sub.textContent=n.room;sub.style.cssText='font-size:13px;color:#475569;margin-top:2px;';
      info.appendChild(title);info.appendChild(sub);
      var btn=document.createElement('button');btn.type='button';btn.textContent='去打卡';
      btn.style.cssText='flex-shrink:0;border:0;border-radius:999px;background:#059669;color:#fff;padding:9px 12px;font-size:14px;font-weight:700;cursor:pointer;';
      btn.onclick=function(){go(n.room_id);};
      row.appendChild(info);row.appendChild(btn);banner.appendChild(row);
    });
    document.body.appendChild(banner);
  }

  async function check() {
    var s=session();
    var uid=s ? s.user.id : null;
    if(uid!==currentUser){clear();currentUser=uid;currentToken=null;}
    if(!s||busy||document.visibilityState==='hidden')return;
    if(s.expires_at && s.expires_at*1000<=Date.now())return;
    busy=true;currentToken=s.access_token;
    try {
      var day=today();
      var rows=await req(s,'ci_nudges?select=id,room_id,from_user_id&to_user_id=eq.'+encodeURIComponent(uid)+'&day=eq.'+day+'&read_at=is.null&order=created_at.desc&limit=20');
      if(!rows.length||!same(s))return;
      var rooms=rows.map(function(r){return r.room_id;});
      var result=await Promise.all([
        req(s,'profiles?select=id,display_name,username&id='+list(rows.map(function(r){return r.from_user_id;}))),
        req(s,'ci_rooms?select=id,title,status&id='+list(rooms)),
        req(s,'ci_checkins?select=room_id&user_id=eq.'+encodeURIComponent(uid)+'&day=eq.'+day+'&room_id='+list(rooms))
      ]);
      if(!same(s)||document.visibilityState==='hidden')return;
      var profiles={}, roomMap={}, done={};
      result[0].forEach(function(p){profiles[p.id]=p.display_name||p.username||'学习伙伴';});
      result[1].forEach(function(r){roomMap[r.id]=r;});
      result[2].forEach(function(c){done[c.room_id]=true;});
      // Claim atomically so concurrent tabs display each reminder only once.
      var claimed=await req(s,'ci_nudges?id='+list(rows.map(function(r){return r.id;}))+'&to_user_id=eq.'+encodeURIComponent(uid)+'&read_at=is.null&select=id',{
        method:'PATCH',body:JSON.stringify({read_at:new Date().toISOString()})
      });
      if(!same(s))return;
      var ids={};claimed.forEach(function(c){ids[c.id]=true;});
      var items=rows.filter(function(r){return ids[r.id]&&roomMap[r.room_id]&&roomMap[r.room_id].status==='active'&&!done[r.room_id];}).map(function(r){
        return {room_id:r.room_id,sender:profiles[r.from_user_id]||'学习伙伴',room:roomMap[r.room_id].title};
      });
      if(items.length)render(items);
    } catch(e) {
      console.warn('[nudge notice]',e && e.message ? e.message : e);
    } finally {busy=false;}
  }
  function init(){
    check();
    window.addEventListener('storage',function(){check();});
    window.addEventListener('focus',check);
    window.addEventListener('pageshow',function(e){if(e.persisted)check();});
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')check();});
    setInterval(function(){
      var s=session(),uid=s?s.user.id:null;
      if(uid!==currentUser || (s && s.access_token!==currentToken))check();
    },1500);
    setInterval(function(){if(document.visibilityState==='visible')check();},30000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
