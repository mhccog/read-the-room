/* Read the Room · Play · Watch & listen: practise listening and watching real people in short clips.
   Clips play from their original home on the Internet Archive (never re-hosted). Watch at normal speed,
   answer four questions (what was said, how it was said, body language, change from baseline),
   get feedback with the moment to replay, then a short reveal with a line you could say next.
   Progress is saved on this device only (localStorage rtr.play.live.v1). Needs a connection for the clips.
   Deep links: #play-live (clip list), #play-live-<clip>. Works beside the written scenes, which are unchanged. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP=window.HUB_APP||{}, L=window.RTR_LIVE, sec=$('#tab-play');
if(!sec||!L||!L.clips)return;
const CL=Object.fromEntries(L.clips.map(c=>[c.id,c]));
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const K='rtr.play.live.v1';
let ST=Object.assign({done:{},notes:{},f:'all'},get(K,{}));
ST.done=ST.done||{};ST.notes=ST.notes||{};
const save=()=>put(K,ST);
const DIFFN={easy:'Easy',medium:'Medium',hard:'Hard'};
const KN={said:'What was said',voice:'How it was said',body:'Body language',change:'Change from baseline'};
const ETHOS='These are real people sharing their own stories. Watch them with respect. What you notice is a hunch to check, never a verdict about someone, and never a way to tell if someone is lying.';
let mode='scenes', cur=null, V=null, busy=false;

const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const rel=(c,t)=>fmt(t-c.start);
const online=()=>navigator.onLine!==false;
function setHash(h,push){if(location.hash===h)return;try{push?history.pushState(null,'',h):history.replaceState(null,'',h)}catch(e){}}
function rng(key){let h=2166136261;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619)>>>0;return()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function order(n,key){const r=rng(key),a=[...Array(n).keys()];for(let i=0;i<n-1+1&&i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

const chev='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
const back='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';

function switcher(active){
  return '<div class="lv-switch" role="tablist" aria-label="Play mode">'+
    '<button type="button" role="tab" class="lv-sw'+(active==='scenes'?' on':'')+'" data-lv-mode="scenes" aria-selected="'+(active==='scenes')+'">📝 Written scenes</button>'+
    '<button type="button" role="tab" class="lv-sw'+(active==='live'?' on':'')+'" data-lv-mode="live" aria-selected="'+(active==='live')+'">🎬 Watch &amp; listen</button></div>';
}
function injectSwitch(){
  if(mode!=='scenes')return;
  const hero=$('.hm.pl > .hm-hero',sec);
  if(hero&&!$('.lv-switch',sec))hero.insertAdjacentHTML('afterend',switcher('scenes'));
}

/* ---------- List ---------- */
function stats(){const ids=Object.keys(ST.done);const pts=ids.reduce((a,k)=>a+(ST.done[k].b||0),0);return {played:ids.length,pts}}
function listView(){
  const s=stats(), n=L.clips.length;
  const F=[['all','All clips'],['easy','Easy'],['medium','Medium'],['hard','Hard'],['fresh','Not played yet']];
  const list=L.clips.filter(c=>ST.f==='all'||(ST.f==='fresh'?!ST.done[c.id]:c.diff===ST.f));
  return '<div class="hm pl lv">'+
  '<header class="hm-hero"><div class="hm-kicker">Read · Practice</div><h2 class="hm-title">Play</h2>'+
  '<p class="hm-lede">Watch and hear real people talk. Notice the words, the voice, the body, and what changes.</p></header>'+
  switcher('live')+
  '<p class="pl-ethos"><span aria-hidden="true">🤝</span> '+esc(ETHOS)+'</p>'+
  '<div class="pl-stats lv-stats" role="group" aria-label="Your Watch &amp; listen progress"><div><b>'+s.pts+'</b><small>Points</small></div><div><b>'+s.played+'<span>/'+n+'</span></b><small>Clips played</small></div><div><b>'+n+'</b><small>Clips</small></div></div>'+
  (online()?'':'<p class="lv-off" role="status">You’re offline. Clips play from their original site, so they need a connection. The written scenes still work offline.</p>')+
  '<section class="hm-sec"><h3 class="hm-h">Clips</h3><div class="hm-chips pl-chips" role="group" aria-label="Level">'+
  F.map(([v,l])=>'<button type="button" class="hm-chip'+(ST.f===v?' on':'')+'" data-lv-f="'+v+'" aria-pressed="'+(ST.f===v)+'">'+l+'</button>').join('')+'</div>'+
  '<p class="pl-count">'+list.length+' of '+n+' clips</p>'+
  (list.length?'<ul class="hm-list pl-list">'+list.map(c=>{const d=ST.done[c.id];return '<li class="lv-row"><button type="button" class="pl-rowbtn" data-lv-open="'+c.id+'"><span class="pl-em" aria-hidden="true">'+c.em+'</span><span class="pl-rt"><b>'+esc(c.t)+'</b><small>'+esc(c.who)+' · '+fmt(c.end-c.start)+'</small><span class="pl-tags"><i class="pl-d pl-d-'+c.diff+'">'+DIFFN[c.diff]+'</i><i>'+esc(c.set)+'</i>'+(d?'<i class="pl-ok">✓ Best '+d.b+'/'+d.m+'</i>':'')+'</span></span><span class="hm-chev">'+chev+'</span></button></li>'}).join('')+'</ul>':'<p class="caveat">No clips match.</p>')+'</section>'+
  '<details class="pl-how"><summary>How Watch &amp; listen works</summary>'+
  '<p>Play the clip once at normal speed, like a real conversation. Then answer four short questions: <b>what was said</b>, <b>how it was said</b> (pace, pauses, pitch), <b>body language</b>, and <b>what changed</b> from how they started.</p>'+
  '<p>Each answer gets feedback and the moment to replay. At the end you see your score and a line you could say next.</p>'+
  '<p>Every clip plays from its original source and is credited with its licence. Progress stays on this device.</p>'+
  '<p><button type="button" class="link" data-lv-reset>Reset my Watch &amp; listen progress</button></p></details></div>';
}

/* ---------- Clip ---------- */
function videoBox(c){
  if(!online())return '<div class="lv-off lv-offbox" role="status"><b>You’re offline.</b> This clip plays from its original site, so it needs a connection. You can still read the questions, or come back when you’re online.</div>';
  const len=c.end-c.start;
  return '<div class="lv-vwrap"><video class="lv-video" id="lvVideo" playsinline disablepictureinpicture disableremoteplayback controlslist="nodownload nofullscreen noremoteplayback" aria-label="'+esc(c.t)+'" preload="metadata" src="'+esc(c.src)+'#t='+c.start+','+c.end+'"></video></div>'+
  '<div class="lv-progress"><input type="range" class="lv-seek" id="lvSeek" min="0" max="'+len+'" step="0.1" value="0" aria-label="Position in this clip" aria-valuetext="0:00 of '+fmt(len)+'" style="--lv-p:0%"><span class="lv-time" id="lvTime">0:00 / '+fmt(len)+'</span></div>'+
  '<div class="lv-vctl"><button type="button" class="primary" data-lv-play aria-label="Play the clip">▶ Play the clip</button><button type="button" class="ghost" data-lv-replay>↺ Replay clip</button><span class="lv-len">Normal speed</span></div>'+
  '<p class="lv-verr" id="lvErr" hidden>The clip didn’t load. Check your connection, or <a href="'+esc(c.page)+'" target="_blank" rel="noopener">watch it at the source</a>.</p>';
}
function credit(c){
  return '<p class="lv-credit">Source: <a href="'+esc(c.page)+'" target="_blank" rel="noopener">'+esc(c.credit)+'</a> · '+
    '<a href="'+esc(c.licenceUrl)+'" target="_blank" rel="noopener">'+esc(c.licence)+'</a> · played unedited from the Internet Archive, '+fmt(c.start)+'–'+fmt(c.end)+'.</p>';
}
function stepCard(c,j){
  const q=c.qs[j], pick=V.picks[j], done=pick!=null;
  const ord=order(q.opts.length,c.id+':'+j);
  let fb='';
  if(done){const ok=q.opts[pick].s===2, best=q.opts.find(o=>o.s===2);
    fb='<div class="pl-fb pl-fb-'+(ok?2:0)+'" role="status"><b>'+(ok?'✓ Good spot':'✗ Not quite')+'</b>'+
      (ok?'':'<p>Best answer: '+esc(best.t)+'</p>')+
      '<p>'+esc(q.why)+'</p><button type="button" class="lv-moment" data-lv-at="'+q.at+'">▶ Replay this moment · '+rel(c,q.at)+'</button></div>';
  }
  const last=j===c.qs.length-1;
  return '<section class="pl-card pl-step'+(done?' is-done':'')+'" id="lv-step-'+j+'">'+
    '<div class="pl-q"><div class="pl-sk">Question '+(j+1)+' of '+c.qs.length+' · '+KN[q.k]+'</div><h3 class="pl-qt">'+esc(q.q)+'</h3></div>'+
    '<div class="pl-opts" role="group" aria-label="'+esc(q.q)+'">'+ord.map(i=>{const o=q.opts[i];let cl='';if(done){if(i===pick)cl=' is-pick g'+(o.s===2?2:0);else if(o.s===2)cl=' is-best'}
      return '<button type="button" class="pl-opt'+cl+'" data-lv-pick="'+j+'" data-i="'+i+'"'+(done?' disabled':'')+'><span>'+esc(o.t)+'</span></button>'}).join('')+'</div>'+
    fb+(done&&V.n===j?'<button type="button" class="primary pl-next" data-lv-next>'+(last?'See the reveal':'Next question')+'</button>':'')+'</section>';
}
function reveal(c){
  const p=c.qs.reduce((a,q,j)=>a+(V.picks[j]!=null&&q.opts[V.picks[j]].s===2?1:0),0), m=c.qs.length;
  const verdict=p===m?'Sharp eyes and ears':p>=m-1?'Solid watching':p>=m/2?'Good start':'Worth another watch';
  return '<section class="pl-card pl-reveal" id="lvReveal"><div class="pl-score"><div class="pl-big">'+p+'<span>/'+m+'</span></div><div><b>'+verdict+'</b><small>Watch &amp; listen · '+esc(c.t)+'</small></div></div>'+
    '<ul class="pl-sum">'+c.qs.map((q,j)=>{const ok=q.opts[V.picks[j]]&&q.opts[V.picks[j]].s===2;return '<li class="g'+(ok?2:0)+'"><span>'+(ok?'✓':'✗')+'</span>'+KN[q.k]+'</li>'}).join('')+'</ul></section>'+
  '<section class="pl-card"><h3 class="pl-h">What to notice</h3><ul class="pl-cl">'+c.qs.map(q=>'<li><span class="pl-ck pl-ck-'+(q.k==='said'?'words':q.k==='voice'?'voice':q.k==='body'?'body':'context')+'">'+KN[q.k].split(' ')[0]+'</span><span>'+esc(q.why)+' <button type="button" class="lv-moment lv-inline" data-lv-at="'+q.at+'">▶ '+rel(c,q.at)+'</button></span></li>').join('')+'</ul>'+
    '<p class="pl-hint">These are observations to practise with, not proof of what they felt. People show feelings in different ways.</p></section>'+
  '<section class="pl-card pl-say"><h3 class="pl-h">What you could say next</h3><p class="pl-line">'+esc(c.say)+'</p><p class="pl-small"><b>How to say it:</b> '+esc(c.how)+'</p></section>'+
  '<section class="pl-card"><h3 class="pl-h">Your notes <small>optional, saved on this device</small></h3><textarea class="lv-note" id="lvNote" rows="3" placeholder="Anything else you noticed?">'+esc(ST.notes[c.id]||'')+'</textarea></section>'+
  '<section class="pl-card lv-src"><h3 class="pl-h">About this clip</h3><p>'+esc(c.about)+'</p>'+credit(c)+'</section>'+
  '<div class="pl-acts"><button type="button" class="primary" data-lv-nextclip>🎬 Next clip</button><button type="button" class="ghost" data-lv-again>Play again</button><button type="button" class="ghost" data-lv-list>All clips</button></div>';
}
function clipView(){
  const c=cur, i=L.clips.indexOf(c);
  const total=c.qs.length;
  const shown=V.started?c.qs.slice(0,Math.min(V.n+1,total)).map((_,j)=>j):[];
  const allDone=V.started&&V.n>=total;
  return '<div class="hm pl pl-scene lv lv-clip">'+
  '<div class="pl-bar"><button type="button" class="pl-back" data-lv-list>'+back+'All clips</button><span class="pl-dots" aria-label="Progress">'+c.qs.map((q,j)=>'<i class="'+(V.picks[j]!=null?'on g'+(q.opts[V.picks[j]].s===2?2:0):j===V.n&&V.started?'cur':'')+'"></i>').join('')+'</span></div>'+
  '<header class="pl-head"><div class="hm-kicker">'+c.em+' '+DIFFN[c.diff]+' · Clip '+(i+1)+' of '+L.clips.length+'</div><h2 class="hm-title">'+esc(c.t)+'</h2><p class="pl-who">'+esc(c.who)+' · '+esc(c.set)+'</p></header>'+
  '<article class="pl-card lv-player" data-lv-clip="'+esc(c.id)+'"><p class="lv-about">'+esc(c.about)+'</p>'+videoBox(c)+credit(c)+'</article>'+
  (V.started?'':'<button type="button" class="primary lv-ready" data-lv-ready>I’ve watched it · start the questions</button><p class="lv-tip">Watch once at normal speed first. You can replay any moment later.</p>')+
  shown.map(j=>stepCard(c,j)).join('')+
  (allDone?reveal(c):'')+'</div>';
}

function draw(){
  // Keep the same player while answering questions, so the clip doesn't reload.
  const old=vid&&vid.isConnected?vid.closest('.lv-player'):null;
  const keep=!!(old&&cur&&old.dataset.lvClip===cur.id&&online());
  if(keep){try{vid.pause()}catch(e){}}else stopVideo();
  busy=true;sec.innerHTML=cur?clipView():listView();
  const next=cur?$('.lv-player',sec):null;
  if(keep&&next){const tmp=$('video',next);if(tmp){tmp.removeAttribute('src');try{tmp.load()}catch(e){}}next.replaceWith(old);}
  else{if(keep)stopVideo();if(cur)wireVideo()}
  busy=false;
}
function showList(push){mode='live';cur=null;V=null;stopVideo();draw();setHash('#play-live',!!push);window.scrollTo(0,0)}
function openClip(id,push){const c=CL[id];if(!c)return showList();mode='live';cur=c;V={picks:{},n:0,started:false,scored:false};if(!sec.classList.contains('active'))APP.show('play');draw();if(vid&&vid._lv)vid._lv.reset();setHash('#play-'+id,!!push);window.scrollTo(0,0);fitOpen(true)}
function toScenes(){mode='scenes';cur=null;V=null;stopVideo();setHash('#play',false);if(window.PLAY_UI)window.PLAY_UI.list();injectSwitch();window.scrollTo(0,0)}

/* If the whole video and the Play button don't both fit when a clip opens,
   scroll so the video sits just under the top bar. Re-check once the video size is known. */
let openFit=false, openTimer=0;
function fitOpen(start){
  if(start)openFit=true;
  const run=()=>{
    if(!openFit||!cur)return;
    const v=$('#lvVideo',sec), btn=$('.lv-vctl',sec); if(!v||!btn)return;
    const hd=document.querySelector('header.top'), tb=document.querySelector('.tabs');
    const top=(hd?hd.getBoundingClientRect().bottom:0)+8;
    const bot=(tb?tb.getBoundingClientRect().top:window.innerHeight)-2;
    const vr=v.getBoundingClientRect(), br=btn.getBoundingClientRect();
    if(vr.top>=top-1&&br.bottom<=bot)return;
    window.scrollTo(0,Math.max(0,scrollY+vr.top-top));
  };
  requestAnimationFrame(run); setTimeout(run,350);
  if(start){clearTimeout(openTimer); openTimer=setTimeout(()=>{openFit=false},20000)}
}

/* ---------- Video ---------- */
let vid=null;
const mediaTime=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');
const clock=s=>{s=Math.max(0,Math.floor(s+1e-6));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function stopVideo(){if(vid){try{vid.pause()}catch(e){}}vid=null}
function wireVideo(){
  vid=$('#lvVideo',sec);if(!vid||!cur)return;
  const v=vid,c=cur,len=c.end-c.start;
  const bar=$('#lvSeek',sec),time=$('#lvTime',sec),btn=$('[data-lv-play]',sec);
  let stopAt=c.end, frame=0, pos=c.start, initialized=v.readyState>=1;
  const raw=()=>mediaTime.get.call(v);
  const clamp=x=>Math.max(c.start,Math.min(c.end,Number.isFinite(+x)?+x:c.start));
  const setRaw=x=>{pos=clamp(x);if(initialized){try{mediaTime.set.call(v,pos)}catch(e){}}};
  const ui=()=>{
    if(initialized)pos=clamp(raw());
    const el=Math.max(0,Math.min(len,pos-c.start));
    bar.value=String(el);
    bar.style.setProperty('--lv-p',(len?el/len*100:0)+'%');
    const now=el>=len-0.01?fmt(len):clock(el);
    time.textContent=now+' / '+fmt(len);
    bar.setAttribute('aria-valuetext',now+' of '+fmt(len));
    const playing=!v.paused;
    btn.textContent=playing?'❚❚ Pause':'▶ Play the clip';
    btn.setAttribute('aria-label',playing?'Pause the clip':'Play the clip');
  };
  const check=()=>{
    if(!initialized){ui();return}
    const now=raw();
    if(now<c.start-0.05){
      setRaw(c.start);
    }else if(now>=stopAt){
      if(!v.paused||now>c.end){
        v.pause();
        const bound=Math.min(stopAt,c.end);
        if(Math.abs(now-bound)>0.001)setRaw(bound);
      }
    }
    ui();
  };
  const loop=()=>{frame=0;if(!v.isConnected)return;check();if(!v.paused)frame=requestAnimationFrame(loop)};
  const startLoop=()=>{if(!frame)frame=requestAnimationFrame(loop)};
  // All seeks, including keyboard and external media controls, stay inside this clip.
  Object.defineProperty(v,'currentTime',{
    configurable:true,
    get(){return raw()},
    set(x){
      const n=+x;
      if(!Number.isFinite(n))return;
      if(n<c.start){setRaw(c.start)}
      else if(n>=c.end){v.pause();setRaw(c.end)}
      else {stopAt=c.end;setRaw(n)}
      ui();
    }
  });
  v.controls=false;
  v.addEventListener('contextmenu',e=>e.preventDefault());
  v.addEventListener('loadedmetadata',()=>{initialized=true;setRaw(pos);ui()});
  if(v.readyState>=1){pos=raw()>=c.start&&raw()<=c.end?raw():c.start;setRaw(pos)}
  v.addEventListener('play',()=>{
    if(initialized){
      if(raw()>=c.end-0.05){stopAt=c.end;setRaw(c.start)}
      else if(raw()<c.start-0.05){setRaw(pos)}
    }
    ui();startLoop();
  });
  ['pause','playing','seeked','loadeddata','ended'].forEach(ev=>v.addEventListener(ev,check));
  v.addEventListener('seeking',()=>{
    if(!initialized)return;
    const now=raw();
    if(now<c.start-0.05)setRaw(c.start);
    else if(now>c.end+0.05){v.pause();setRaw(c.end)}
    ui();
  });
  v.addEventListener('timeupdate',check);
  v.addEventListener('ratechange',()=>{if(v.playbackRate!==1)v.playbackRate=1});
  v.addEventListener('error',()=>{const e=$('#lvErr',sec);if(e)e.hidden=false});
  const onSeek=()=>{
    const n=Math.max(0,Math.min(len,+bar.value||0));
    stopAt=c.end;
    if(n>=len){v.pause();setRaw(c.end)}
    else setRaw(c.start+n);
    ui();
  };
  bar.addEventListener('input',onSeek);
  bar.addEventListener('change',onSeek);
  const playAt=(t,until)=>{
    stopAt=Math.min(c.end,until==null?c.end:until);
    let at=clamp(t);
    if(at>=c.end-0.05)at=c.start;
    setRaw(at);
    const p=v.play();if(p&&p.catch)p.catch(()=>{});
    ui();
  };
  v._lv={
    playAt,
    reset(){v.pause();stopAt=c.end;setRaw(c.start);const e=$('#lvErr',sec);if(e)e.hidden=true;ui()},
    toggle(){
      if(!v.paused){v.pause();ui();return}
      let at=initialized?clamp(raw()):pos;
      if(at>=c.end-0.05)at=c.start;
      stopAt=c.end;
      setRaw(at);
      const p=v.play();if(p&&p.catch)p.catch(()=>{});
      ui();
    }
  };
  const fit=()=>{if(v.isConnected&&v.videoHeight>v.videoWidth)v.parentElement.classList.add('lv-portrait')};
  const fit2=()=>{fit();fitOpen()};if(v.readyState>=1)fit2();else v.addEventListener('loadedmetadata',fit2,{once:true});
  ui();
}
function playFrom(t,until){if(!vid||!vid._lv)return;vid._lv.playAt(t,until)}
function finish(c){
  if(V.scored)return;V.scored=true;
  const p=c.qs.reduce((a,q,j)=>a+(q.opts[V.picks[j]]&&q.opts[V.picks[j]].s===2?1:0),0), m=c.qs.length;
  const d=ST.done[c.id]||{b:0,n:0};
  ST.done[c.id]={b:Math.max(d.b||0,p),m,n:(d.n||0)+1,at:new Date().toISOString().slice(0,10)};save();
}
function scrollTo(el){if(el)setTimeout(()=>{const y=el.getBoundingClientRect().top+scrollY-110;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})},30)}

/* ---------- Events ---------- */
sec.addEventListener('click',()=>{openFit=false});
sec.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!sec.contains(b))return;const d=b.dataset;
  if(d.lvMode){if(d.lvMode==='live')showList(true);else if(mode==='live')toScenes();return}
  if(mode!=='live')return;
  if(d.lvOpen){openClip(d.lvOpen,true);return}
  if(d.lvF){ST.f=d.lvF;save();draw();return}
  if('lvList' in d){showList(false);return}
  if('lvReset' in d){if(confirm('Reset your Watch & listen progress on this device?')){ST.done={};ST.notes={};save();draw()}return}
  if(!cur)return;
  const c=cur;
  if('lvPlay' in d){if(vid&&vid._lv)vid._lv.toggle();return}
  if('lvReplay' in d){playFrom(c.start);return}
  if('lvReady' in d){V.started=true;if(vid)vid.pause();draw();scrollTo($('#lv-step-0',sec));return}
  if(d.lvAt){const t=+d.lvAt;playFrom(Math.max(c.start,t-1.5),Math.min(c.end,t+6));const w=$('.lv-player',sec);if(w)w.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(d.lvPick!=null){const j=+d.lvPick;if(V.picks[j]!=null)return;V.picks[j]=+d.i;draw();scrollTo($('#lv-step-'+j+' .pl-fb',sec));return}
  if('lvNext' in d){V.n+=1;if(V.n>=c.qs.length)finish(c);draw();scrollTo(V.n>=c.qs.length?$('#lvReveal',sec):$('#lv-step-'+V.n,sec));return}
  if('lvAgain' in d){openClip(c.id,false);return}
  if('lvNextclip' in d){const i=L.clips.indexOf(c);const nx=L.clips.slice(i+1).concat(L.clips.slice(0,i)).find(x=>!ST.done[x.id])||L.clips[(i+1)%L.clips.length];openClip(nx.id,true);return}
});
sec.addEventListener('input',e=>{if(e.target&&e.target.id==='lvNote'&&cur){ST.notes[cur.id]=e.target.value;save()}});

/* ---------- Routing ---------- */
function route(h){
  h=(h||'').replace(/^#/,'');
  if(h==='play-live'){if(!sec.classList.contains('active'))APP.show('play');if(mode!=='live'||cur)showList(false);return true}
  const m=h.match(/^play-(live-[a-z0-9-]+)$/);
  if(m&&CL[m[1]]){if(!sec.classList.contains('active'))APP.show('play');if(cur!==CL[m[1]])openClip(m[1],false);return true}
  if(mode==='live'&&(h==='play'||/^play-/.test(h))){mode='scenes';cur=null;V=null;stopVideo();setTimeout(injectSwitch,0)}
  return false;
}
addEventListener('hashchange',()=>route(location.hash));
addEventListener('popstate',()=>route(location.hash));
document.addEventListener('tabshow',e=>{if(e.detail==='play'){if(mode==='live')draw();else injectSwitch()}});
addEventListener('online',()=>{if(mode==='live')draw()});
addEventListener('offline',()=>{if(mode==='live')draw()});
new MutationObserver(()=>{if(!busy&&mode==='scenes')injectSwitch()}).observe(sec,{childList:true});
injectSwitch();
const h0=(window.RTR_HASH0||location.hash||'').slice(1);
if(h0==='play-live'||/^play-live-/.test(h0))setTimeout(()=>route(h0),0);

window.PLAY_LIVE={open:id=>id?openClip(id,true):showList(true),list:()=>showList(false),clips:()=>L.clips,clip:id=>CL[id],state:()=>({mode,cur:cur&&cur.id,V}),progress:()=>ST};
})();
