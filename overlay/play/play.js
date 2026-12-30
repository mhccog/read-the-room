/* Read the Room · Play: practise reading people with everyday scenes.
   Read the moment, make your calls step by step (their need, what changed, their state, what to say),
   then a reveal: the clues that mattered, why other reads were tempting, how to test the hunch,
   and the line to say with how to say it. Optional follow-up twist teaches updating a read.
   Data: play/scenes.js (window.RTR_PLAY, built by tools/play/build.py). Score, streak and filters
   are saved on this device only (localStorage rtr.play.v1). Works offline. No AI. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP=window.HUB_APP||{}, D=window.RTR_PLAY;
const sec=$('#tab-play');
if(!sec||!D)return;
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const K='rtr.play.v1';
let ST=Object.assign({done:{},pts:0,played:0,streak:0,best:0,f:{set:'all',diff:'all',fresh:false}},get(K,{}));
ST.f=Object.assign({set:'all',diff:'all',fresh:false},ST.f||{});
const save=()=>put(K,ST);
const by=(a,k)=>Object.fromEntries(a.map(x=>[x[k||'id'],x]));
const NEED=by(D.needs),SET=by(D.settings),DIFF=by(D.diffs),STATE=by(D.states),SC=by(D.scenes);
const TEACH={v:'Vanessa Van Edwards',c:'Chase Hughes',g:'Vinh Giang'};
const ETHOS='Read people to connect, never to get leverage. Every read is a hunch you test by listening, never a label, and every line should be one you’d be happy for them to know exactly why you said.';
const toast=m=>{APP.toast&&APP.toast(m)};
const dayN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function rng(key){let h=2166136261;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619)>>>0;return()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function order(n,key){const r=rng(key),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const DAILY_ORDER=order(D.scenes.length,'rtr-play-daily');
const daily=()=>D.scenes[DAILY_ORDER[dayN()%D.scenes.length]];
const needName=id=>NEED[id]?NEED[id].e+' '+NEED[id].n:id;
const needPlain=id=>NEED[id]?NEED[id].n:id;
const listNames=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' or '+a[a.length-1];

/* ---------- Steps ---------- */
function steps(s){const a=['need','change','state','line'];if(s.twist)a.push('twist');return a}
const STEPNAME={need:'Their need',change:'What changed',state:'Their state',line:'What to say',twist:'Follow-up'};
function q(s,k){
  if(k==='need')return {q:'Which need might they be leaning on right now?',sub:'A hunch to test by listening, never a label. Pick the best fit.'};
  if(k==='change')return {q:'What changed from their baseline?',sub:'Compare with how they normally are, and notice when it changed.'};
  if(k==='state')return {q:'How are they doing right now?',sub:'Look for several changes together, plus a likely cause.'};
  if(k==='line')return {q:'What’s the best thing to say next?',sub:'Choose the line that meets them sincerely.'};
  return {q:'Watch for a follow-up. How do you update your read?',sub:'Good readers change their minds when they hear something new.'};
}
function opts(s,k){
  if(k==='need')return D.needs.map((n,i)=>({i,t:n.e+' '+n.n,sm:n.q,id:n.id}));
  if(k==='state')return D.states.map((x,i)=>({i,t:x.n,sm:x.s,id:x.id}));
  const src=k==='change'?s.change.opts:k==='line'?s.line.map(x=>x.t):s.twist.opts;
  return order(src.length,s.id+':'+k).map(i=>({i,t:src[i]}));
}
// points: 2 = best, 1 = close, 0 = miss
function grade(s,k,i){
  if(k==='need'){const id=D.needs[i].id;return s.need.best.includes(id)?2:s.need.ok.includes(id)?1:0}
  if(k==='state'){const id=D.states[i].id;return id===s.state.a?2:s.state.ok.includes(id)?1:0}
  if(k==='change')return i===s.change.a?2:0;
  if(k==='line')return s.line[i].s;
  return i===s.twist.a?2:0;
}
const MAXP=s=>steps(s).length*2;
function feedback(s,k,i){
  const g=grade(s,k,i),lab=g===2?'Good read':g===1?'Close':'Not quite';
  let t='';
  if(k==='need'){const b=listNames(s.need.best.map(needPlain));t=g===2?b+' fits best.':g===1?needPlain(D.needs[i].id)+' is a fair second read. The best fit is '+b+'.':'The best fit is '+b+'. The reveal shows why.'}
  else if(k==='change'){t=(g===2?'':'The change to notice: '+s.change.opts[s.change.a]+'. ')+s.change.why}
  else if(k==='state'){t=(g===2?'':'Best read: '+STATE[s.state.a].n+'. ')+s.state.why}
  else if(k==='line'){t=s.line[i].w;if(g<2){const b=s.line.find(x=>x.s===2);t+=' A stronger line: '+b.t}}
  else{t=(g===2?'':'Better update: '+s.twist.opts[s.twist.a]+'. ')+s.twist.why}
  return {g,lab,t};
}

/* ---------- State of the current scene ---------- */
let V={id:null,picks:{},n:0,scored:false};
function start(id,keepHash){const s=SC[id];if(!s)return list();V={id,picks:{},n:0,scored:false};render();if(!keepHash)setHash('#play-'+id,true);window.scrollTo(0,0)}
function setHash(h,push){if(location.hash===h)return;try{push?history.pushState(null,'',h):history.replaceState(null,'',h)}catch(e){}}
function finish(s){
  if(V.scored)return;V.scored=true;
  const p=steps(s).reduce((a,k)=>a+grade(s,k,V.picks[k]),0),m=MAXP(s);
  const d=ST.done[s.id]||{b:0,n:0};
  ST.done[s.id]={b:Math.max(d.b||0,p),m,n:(d.n||0)+1,at:new Date().toISOString().slice(0,10)};
  ST.pts+=p;ST.played+=1;
  if(p/m>=0.75){ST.streak+=1;ST.best=Math.max(ST.best,ST.streak)}else ST.streak=0;
  save();V.score=p;V.max=m;
}

/* ---------- Views ---------- */
const chev='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
function filtered(){return D.scenes.filter(s=>(ST.f.set==='all'||s.set===ST.f.set)&&(ST.f.diff==='all'||s.diff===ST.f.diff)&&(!ST.f.fresh||!ST.done[s.id]))}
function meta(s){return (SET[s.set]||{}).n+' · '+(DIFF[s.diff]||{}).n}
function row(s){const d=ST.done[s.id];
  return '<li class="pl-row" data-lsn data-lsn-text="'+esc(s.t+'. '+s.who+'. '+meta(s)+'.')+'"><button type="button" class="pl-rowbtn" data-pl-open="'+s.id+'"><span class="pl-em" aria-hidden="true">'+s.em+'</span><span class="pl-rt"><b>'+esc(s.t)+'</b><small>'+esc(s.who)+'</small><span class="pl-tags"><i class="pl-d pl-d-'+s.diff+'">'+esc(DIFF[s.diff].n)+'</i><i>'+esc(SET[s.set].n)+'</i>'+(s.twist?'<i>Follow-up</i>':'')+(d?'<i class="pl-ok">✓ Best '+d.b+'/'+d.m+'</i>':'')+'</span></span><span class="hm-chev">'+chev+'</span></button></li>'}
function listView(){
  const L=filtered(),dl=daily(),dd=ST.done[dl.id],n=D.scenes.length,played=Object.keys(ST.done).length;
  const chip=(k,v,l)=>'<button type="button" class="hm-chip'+(ST.f[k]===v?' on':'')+'" data-pl-f="'+k+'" data-v="'+v+'" aria-pressed="'+(ST.f[k]===v)+'">'+l+'</button>';
  return '<div class="hm pl">'+
  '<header class="hm-hero"><div class="hm-kicker">Read · Practice</div><h2 class="hm-title">Play</h2>'+
  '<p class="hm-lede">Everyday scenes to practise reading people. Read the moment, make your calls, then see which clues mattered and what to say.</p></header>'+
  '<p class="pl-ethos" data-lsn data-lsn-text="'+esc(ETHOS)+'"><span aria-hidden="true">🤝</span> '+esc(ETHOS)+'</p>'+
  '<div class="pl-stats" role="group" aria-label="Your score"><div><b>'+ST.pts+'</b><small>Points</small></div><div><b>'+played+'<span>/'+n+'</span></b><small>Scenes played</small></div><div><b>'+ST.streak+'</b><small>Streak</small></div><div><b>'+ST.best+'</b><small>Best streak</small></div></div>'+
  '<div class="hm-row2 pl-top2"><button type="button" class="hm-tile hm-today" data-pl-open="'+dl.id+'"><span class="hm-g">Today’s scene</span><b>'+dl.em+' '+esc(dl.t)+'</b><small>'+esc(meta(dl))+(dd?' · ✓ played':'')+'</small></button>'+
  '<button type="button" class="hm-tile" data-pl-random><span class="hm-g">Surprise me</span><b>🎲 Another scene</b><small>A random scene from your filters</small></button></div>'+
  '<section class="hm-sec"><h3 class="hm-h">Scenes</h3>'+
  '<div class="hm-chips pl-chips" role="group" aria-label="Setting">'+chip('set','all','All settings')+D.settings.map(x=>chip('set',x.id,x.e+' '+esc(x.n))).join('')+'</div>'+
  '<div class="hm-chips pl-chips" role="group" aria-label="Difficulty">'+chip('diff','all','Any level')+D.diffs.map(x=>chip('diff',x.id,esc(x.n))).join('')+
  '<button type="button" class="hm-chip'+(ST.f.fresh?' on':'')+'" data-pl-fresh aria-pressed="'+ST.f.fresh+'">Not played yet</button></div>'+
  '<p class="pl-count">'+L.length+' of '+n+' scenes</p>'+
  (L.length?'<ul class="hm-list pl-list">'+L.map(row).join('')+'</ul>':'<p class="caveat">No scenes match. <button type="button" class="link" data-pl-clear>Clear filters</button></p>')+'</section>'+
  '<details class="pl-how" data-lsn data-lsn-text="How Play works. Each scene is an ordinary moment you’re part of. Read the clues: words, voice, body and context, compared with the person’s normal. Some clues matter, and some are red herrings. Make four calls: their likely need, what changed, how they’re doing, and the best thing to say. Some scenes add a follow-up, so you practise updating your read. Then the reveal shows what mattered, why other reads were tempting, how to test your hunch, and how to say the line. Two points for a best call, one for a close one. Three out of four or better keeps your streak going."><summary>How Play works</summary>'+
  '<p>Each scene is an ordinary moment you’re part of. Read the clues (words, voice, body and context) against the person’s normal. Some clues matter; some are red herrings.</p>'+
  '<p>Make four calls: their likely <b>need</b>, <b>what changed</b>, <b>how they’re doing</b>, and the <b>best thing to say</b>. Some scenes add a <b>follow-up</b>, so you practise updating your read instead of locking in a first impression.</p>'+
  '<p>Scoring: 2 points for a best call, 1 for a close one. Three-quarters or better keeps your streak going. Everything stays on this device.</p>'+
  '<p>The six needs come from Chase Hughes; the scenes, lines and lenses are written in our own words, blending Vanessa Van Edwards, Chase Hughes and Vinh Giang. Health-type signs only ever mean it’s worth gently suggesting a GP.</p>'+
  '<p><button type="button" class="link" data-pl-reset>Reset my Play score</button></p></details>'+
  '</div>';
}
function clueBox(s){
  const g={};s.clues.forEach(c=>{(g[c.k]=g[c.k]||[]).push(c.t)});
  const ks=Object.keys(D.kinds).filter(k=>g[k]);
  const txt='What you notice. '+ks.map(k=>D.kinds[k]+': '+g[k].join('; ')+'.').join(' ');
  return '<article class="pl-card pl-clues" data-lsn data-lsn-text="'+esc(txt)+'"><h3 class="pl-h">What you notice</h3>'+
    ks.map(k=>'<div class="pl-cg"><span class="pl-ck pl-ck-'+k+'">'+esc(D.kinds[k])+'</span><ul>'+g[k].map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>').join('')+
    '<p class="pl-hint">Not every clue matters, and one or two may mislead you.</p></article>';
}
function stepCard(s,k,idx,total){
  const Q=q(s,k),O=opts(s,k),pick=V.picks[k],done=pick!=null;
  const tw=k==='twist'?'<div class="pl-twist" data-lsn data-lsn-text="'+esc('Follow-up. '+s.twist.t)+'"><span class="pl-tk">Follow-up</span><p>'+esc(s.twist.t)+'</p></div>':'';
  const spoken=Q.q+' Options: '+O.map((o,j)=>(j+1)+'. '+o.t+(/[.!?”)]$/.test(o.t)?'':'.')).join(' ');
  let fb='';
  if(done){const f=feedback(s,k,pick);fb='<div class="pl-fb pl-fb-'+f.g+'" role="status" data-lsn data-lsn-text="'+esc(f.lab+'. '+f.t)+'"><b>'+(f.g===2?'✓ ':f.g===1?'≈ ':'✗ ')+f.lab+'</b> <span class="pl-pts">+'+f.g+'</span><p>'+esc(f.t)+'</p></div>'}
  return '<section class="pl-card pl-step'+(done?' is-done':'')+'" id="pl-step-'+k+'">'+tw+
    '<div class="pl-q" data-lsn data-lsn-text="'+esc(spoken)+'"><div class="pl-sk">Step '+(idx+1)+' of '+total+' · '+STEPNAME[k]+'</div><h3 class="pl-qt">'+esc(Q.q)+'</h3><p class="pl-qs">'+esc(Q.sub)+'</p></div>'+
    '<div class="pl-opts'+(k==='need'||k==='state'?' pl-grid':'')+(k==='line'?' pl-lines':'')+'" role="group" aria-label="'+esc(Q.q)+'">'+O.map(o=>{
      let c='';if(done){const g=grade(s,k,o.i);if(o.i===pick)c=' is-pick g'+g;else if(g===2)c=' is-best';}
      return '<button type="button" class="pl-opt'+c+'" data-pl-pick="'+k+'" data-i="'+o.i+'"'+(done?' disabled':'')+'><span>'+esc(o.t)+'</span>'+(o.sm?'<small>'+esc(o.sm)+'</small>':'')+'</button>'}).join('')+'</div>'+
    fb+(done&&idx<total-1&&V.n===idx?'<button type="button" class="primary pl-next" data-pl-next>Next</button>':'')+(done&&idx===total-1&&V.n===idx?'<button type="button" class="primary pl-next" data-pl-next>See the reveal</button>':'')+
  '</section>';
}
function linkLabel(k){const [kind,a]=k.split(':');
  if(kind==='r'){const t=(window.RTR_RESEARCH||[]).find(x=>x.slug===a);return t?'Research · '+t.short:''}
  if(kind==='hub'){const h=((window.RTR_HOME||{}).hubs||[]).find(x=>x.id===a);return h?'Hub · '+h.title:''}
  return ''}
function reveal(s){
  const p=V.score,m=V.max,r=p/m,best=s.line.find(x=>x.s===2);
  const verdict=r>=0.9?'Sharp read':r>=0.75?'Solid read':r>=0.5?'Good start':'Keep practising';
  const key=s.clues.filter(c=>c.m==='key'),her=s.clues.filter(c=>c.m==='herring');
  const bestNeeds=s.need.best.map(needName).join(' + ');
  const sum=steps(s).map(k=>{const g=grade(s,k,V.picks[k]);return '<li class="g'+g+'"><span>'+(g===2?'✓':g===1?'≈':'✗')+'</span>'+STEPNAME[k]+'<i>+'+g+'</i></li>'}).join('');
  const how=s.how,HL={tone:'Tone',melody:'Melody',pace:'Pace',body:'Body'};
  const lnk=s.links.map(k=>{const l=linkLabel(k);return l?'<button type="button" class="hm-chip" data-pl-link="'+esc(k)+'">'+esc(l)+'</button>':''}).join('');
  return '<section class="pl-card pl-reveal" id="plReveal" data-lsn data-lsn-text="'+esc('The reveal. You scored '+p+' out of '+m+'. '+verdict+'.'+(ST.streak?' Streak: '+ST.streak+'.':''))+'">'+
    '<div class="pl-score"><div class="pl-big">'+p+'<span>/'+m+'</span></div><div><b>'+verdict+'</b><small>'+(ST.streak?ST.streak+'-scene streak'+(ST.streak===ST.best&&ST.streak>1?' · your best':''):'Streak resets below three-quarters')+'</small></div></div><ul class="pl-sum">'+sum+'</ul></section>'+
  '<section class="pl-card" data-lsn data-lsn-text="'+esc('Most likely need: '+s.need.best.map(needPlain).join(' and ')+'. '+s.need.why+' Why other reads were tempting: '+s.need.tempt)+'"><h3 class="pl-h">The likely need: '+bestNeeds+'</h3><p>'+esc(s.need.why)+'</p><h4 class="pl-h4">Why the other reads were tempting</h4><p>'+esc(s.need.tempt)+'</p>'+(s.need.ok.length?'<p class="pl-small">Also a fair read: '+s.need.ok.map(needName).join(', ')+'.</p>':'')+'</section>'+
  '<section class="pl-card" data-lsn data-lsn-text="'+esc('Clues that mattered: '+key.map(c=>c.t).join('; ')+'.'+(her.length?' Red herrings: '+her.map(c=>c.t).join('; ')+'.':''))+'"><h3 class="pl-h">Clues that mattered</h3><ul class="pl-cl">'+key.map(c=>'<li><span class="pl-ck pl-ck-'+c.k+'">'+esc(D.kinds[c.k])+'</span>'+esc(c.t)+'</li>').join('')+'</ul>'+
    (her.length?'<h4 class="pl-h4">Red herrings</h4><ul class="pl-cl pl-her">'+her.map(c=>'<li><span class="pl-ck pl-ck-'+c.k+'">'+esc(D.kinds[c.k])+'</span>'+esc(c.t)+'</li>').join('')+'</ul>':'')+'</section>'+
  '<section class="pl-card pl-say" data-lsn data-lsn-text="'+esc('Say it: '+best.t+' How to say it. Tone: '+how.tone+' Melody: '+how.melody+' Pace: '+how.pace+' Body: '+how.body+' Why it works: '+best.w)+'"><h3 class="pl-h">Say it</h3><p class="pl-line">'+esc(best.t)+'</p>'+
    '<dl class="pl-howto">'+Object.keys(HL).map(x=>'<div><dt>'+HL[x]+'</dt><dd>'+esc(how[x])+'</dd></div>').join('')+'</dl><p class="pl-small"><b>Why it works:</b> '+esc(best.w)+'</p></section>'+
  '<section class="pl-card" data-lsn data-lsn-text="'+esc('Test your hunch: '+s.test)+'"><h3 class="pl-h">Test your hunch</h3><p>'+esc(s.test)+'</p></section>'+
  (s.care?'<section class="pl-card pl-care" data-lsn data-lsn-text="'+esc('Care note: '+s.care)+'"><h3 class="pl-h">💚 Care note</h3><p>'+esc(s.care)+'</p></section>':'')+
  '<section class="pl-card pl-lens" data-lsn data-lsn-text="'+esc('Three lenses, in our words. '+Object.keys(TEACH).map(t=>TEACH[t]+': '+s.lens[t]).join(' '))+'"><h3 class="pl-h">Three lenses <small>in our words</small></h3>'+Object.keys(TEACH).map(t=>'<p><b>'+TEACH[t]+'</b> '+esc(s.lens[t])+'</p>').join('')+'</section>'+
  (lnk?'<section class="pl-deeper"><h3 class="hm-h">Go deeper</h3><div class="hm-chips">'+lnk+'</div></section>':'')+
  '<div class="pl-acts"><button type="button" class="primary" data-pl-random>🎲 Another scene</button><button type="button" class="ghost" data-pl-again>Play again</button><button type="button" class="ghost" data-pl-list>All scenes</button></div>';
}
function sceneView(){
  const s=SC[V.id],ks=steps(s),i=D.scenes.indexOf(s);
  const shown=ks.slice(0,Math.min(V.n+1,ks.length));
  const allDone=ks.every(k=>V.picks[k]!=null)&&V.n>=ks.length;
  const mtxt=s.t+'. '+s.who+'. '+s.moment.join(' ');
  return '<div class="hm pl pl-scene">'+
  '<div class="pl-bar"><button type="button" class="pl-back" data-pl-list><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>All scenes</button><span class="pl-dots" aria-label="Progress">'+ks.map((k,j)=>'<i class="'+(V.picks[k]!=null?'on g'+grade(s,k,V.picks[k]):j===V.n?'cur':'')+'"></i>').join('')+'</span></div>'+
  '<header class="pl-head"><div class="hm-kicker">'+s.em+' '+esc(meta(s))+' · Scene '+(i+1)+' of '+D.scenes.length+'</div><h2 class="hm-title">'+esc(s.t)+'</h2><p class="pl-who">'+esc(s.who)+'</p>'+
  '<button type="button" class="hm-play" data-lsn-pl="in:plStage">▶ Listen to the scene</button></header>'+
  '<div id="plStage"><article class="pl-card pl-moment" data-lsn data-lsn-text="'+esc(mtxt)+'">'+s.moment.map(p=>'<p>'+esc(p)+'</p>').join('')+'</article>'+clueBox(s)+'</div>'+
  shown.map((k,j)=>stepCard(s,k,j,ks.length)).join('')+
  (allDone?reveal(s):'')+
  '</div>';
}
let LASTRENDER='';
function render(){sec.innerHTML=V.id&&SC[V.id]?sceneView():listView();LASTRENDER=V.id||'list'}
function list(push){V={id:null,picks:{},n:0,scored:false};render();if(push!==false)setHash('#play',false);}
function random(){
  let pool=filtered().filter(s=>s.id!==V.id&&!ST.done[s.id]);
  if(!pool.length)pool=filtered().filter(s=>s.id!==V.id);
  if(!pool.length)pool=D.scenes.filter(s=>s.id!==V.id);
  const s=pool[Math.floor(Math.random()*pool.length)];start(s.id);
}
function open(id){if(!sec.classList.contains('active'))APP.show('play');if(id&&SC[id])start(id);else list()}

/* ---------- Events ---------- */
sec.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!sec.contains(b))return;const d=b.dataset;
  if(d.plOpen){start(d.plOpen);return}
  if('plRandom' in d){random();return}
  if('plList' in d){list();window.scrollTo(0,0);return}
  if('plAgain' in d){start(V.id,true);return}
  if(d.plF){ST.f[d.plF]=d.v;save();render();return}
  if('plFresh' in d){ST.f.fresh=!ST.f.fresh;save();render();return}
  if('plClear' in d){ST.f={set:'all',diff:'all',fresh:false};save();render();return}
  if('plReset' in d){if(confirm('Reset your Play points, streaks and played scenes on this device?')){ST.done={};ST.pts=0;ST.played=0;ST.streak=0;ST.best=0;save();render();toast('Play score reset')}return}
  if(d.plLink){const H=window.RTR_HOME_UI;if(H&&H.go)H.go(d.plLink);return}
  if(d.plPick){const s=SC[V.id];if(!s||V.picks[d.plPick]!=null)return;V.picks[d.plPick]=+d.i;render();
    const el=document.getElementById('pl-step-'+d.plPick);if(el){const fb=$('.pl-fb',el);fb&&fb.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
  if('plNext' in d){const s=SC[V.id];const ks=steps(s);V.n+=1;if(V.n>=ks.length)finish(s);render();
    const el=V.n>=ks.length?$('#plReveal'):document.getElementById('pl-step-'+ks[V.n]);
    if(el)setTimeout(()=>{const y=el.getBoundingClientRect().top+scrollY-110;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})},30);return}
});
function fromHash(){
  const h=location.hash.replace(/^#/,'');
  if(h==='play'){if(V.id&&sec.classList.contains('active'))list(false);return}
  const m=h.match(/^play-([a-z0-9-]+)$/);
  if(m&&SC[m[1]]){if(!sec.classList.contains('active'))APP.show('play');if(V.id!==m[1]){V={id:m[1],picks:{},n:0,scored:false};render()}setHash('#play-'+m[1],false)}
}
addEventListener('hashchange',fromHash);
document.addEventListener('tabshow',e=>{if(e.detail==='play'){render();if(V.id)setHash('#play-'+V.id,false)}});
// first load: #play or #play-<id>
const h0=(window.RTR_HASH0||'').slice(1);
if(h0==='play'||/^play-/.test(h0)){setTimeout(()=>{if(/^play-/.test(h0)&&SC[h0.slice(5)]){APP.show('play');start(h0.slice(5),true);setHash('#play-'+h0.slice(5),false)}else if(!/^play-(visual|live)(-|$)/.test(h0)){APP.show('play')}},0)} /* picture rounds and Watch & listen links open themselves */
render();

window.PLAY_UI={open,list:()=>open(''),random,daily,scene:id=>SC[id],stats:()=>({pts:ST.pts,played:Object.keys(ST.done).length,total:D.scenes.length,streak:ST.streak,best:ST.best}),
  meta,isPlayed:id=>!!ST.done[id]};
})();
