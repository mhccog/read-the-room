/* Read the Room · Play · Picture rounds: a third Play mode beside Written scenes and Watch & listen.
   The picture is the puzzle: tap a spot, pick an answer, or pick several details. Instant feedback.
   Sessions are short (5 rounds). Progress is saved on this device only (localStorage rtr.play.visual.v1).
   Deep links: #play-visual (start), #play-visual-<round id> (one round). Works offline. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP=window.HUB_APP||{}, D=window.RTR_VISUAL, sec=$('#tab-play');
if(!sec||!D||!D.rounds)return;
const R=D.rounds, BY=Object.fromEntries(R.map(r=>[r.id,r]));
const N=5;
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const K='rtr.play.visual.v1';
let ST=Object.assign({seen:{},sessions:0,best:0},get(K,{})); ST.seen=ST.seen||{};
const save=()=>put(K,ST);
let on=false, S=null; // S: {ids, i, score, answers, single}
const IMG=f=>'visual/img/'+f+'.webp';

function setHash(h){if(location.hash===h)return;try{history.replaceState(null,'',h)}catch(e){}}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function switcher(active){
  return '<div class="lv-switch vd-switch" role="tablist" aria-label="Play mode">'+
    '<button type="button" role="tab" class="lv-sw'+(active==='scenes'?' on':'')+'" data-vd-mode="scenes" aria-selected="'+(active==='scenes')+'">📝 Written scenes</button>'+
    '<button type="button" role="tab" class="lv-sw'+(active==='live'?' on':'')+'" data-vd-mode="live" aria-selected="'+(active==='live')+'">🎬 Watch &amp; listen</button>'+
    '<button type="button" role="tab" class="lv-sw'+(active==='visual'?' on':'')+'" data-vd-mode="visual" aria-selected="'+(active==='visual')+'">🖼️ Picture rounds</button></div>';
}
/* Add the third button to the existing switchers without changing their own code. */
function addButton(){
  if(on)return;
  $$('.lv-switch',sec).forEach(sw=>{
    if($('[data-vd-mode="visual"]',sw))return;
    const live=$('[data-lv-mode="live"]',sw);
    const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.className='lv-sw';b.dataset.vdMode='visual';b.setAttribute('aria-selected','false');b.textContent='🖼️ Picture rounds';
    if(live)live.after(b);else sw.appendChild(b);
    $$('[data-lv-mode]',sw).forEach(x=>{x.dataset.vdMode=x.dataset.lvMode});
  });
}

function credit(r){
  if(r.kind==='created')return '<span class="vd-badge vd-created">Created scene</span>';
  const c=D.credits.find(c=>c.f===r.img[0]);
  return '<span class="vd-badge vd-real">Real photo</span>'+(c?'<span class="vd-credit">Photo: <a href="'+esc(c.src)+'" target="_blank" rel="noopener">'+esc(c.by)+'</a> · <a href="'+esc(c.licUrl)+'" target="_blank" rel="noopener">'+esc(c.lic)+'</a></span>':'');
}
function pics(r,marks){
  const two=r.img.length>1;
  return '<div class="vd-pics'+(two?' vd-two':'')+'">'+r.img.map((f,k)=>
    '<figure class="vd-fig"><div class="vd-pic" data-vd-pic="'+k+'"><img src="'+IMG(f)+'" alt="'+(two?(r.labels?r.labels[k]+' picture':'Picture '+(k+1)):'Picture for this round')+'" decoding="async">'+(marks&&k===0?marks:'')+'</div>'+
    (two&&r.labels?'<figcaption class="vd-lab">'+esc(r.labels[k])+'</figcaption>':'')+'</figure>').join('')+'</div>';
}

function startView(){
  const seen=Object.keys(ST.seen).length, nc=R.filter(r=>r.kind==='created').length;
  sec.innerHTML='<div class="hm pl vd">'+
   '<header class="hm-hero"><div class="hm-kicker">Read · Practice</div><h2 class="hm-title">Play</h2>'+
   '<p class="hm-lede">Picture rounds: the picture is the puzzle. Look closely, make your call, and see straight away.</p></header>'+
   switcher('visual')+
   '<div class="vd-hero"><img src="'+IMG('c-open-hall')+'" alt="Four people standing in a bright hall, talking"><span class="vd-badge vd-created">Created scene</span></div>'+
   '<ul class="vd-keys"><li><b>Look</b> before you decide.</li><li><b>Compare</b> with how they were before.</li><li><b>Check the setting</b>: cold, noise, crowds.</li><li><b>Say what you see</b>, not what you guess.</li></ul>'+
   '<div class="pl-stats" role="group" aria-label="Your picture round progress"><div><b>'+seen+'<span>/'+R.length+'</span></b><small>Rounds seen</small></div><div><b>'+ST.sessions+'</b><small>Sessions</small></div><div><b>'+ST.best+'<span>/'+N+'</span></b><small>Best session</small></div></div>'+
   '<button type="button" class="primary vd-start" data-vd-start>Start a session · '+N+' rounds</button>'+
   '<details class="vd-fold"><summary>How picture rounds work</summary><div class="vd-foldb">'+
     '<p>Each session has '+N+' rounds, picked from '+R.length+' ('+nc+' created scenes and '+(R.length-nc)+' real photos). Some ask you to tap a spot, some to pick an answer, and some to tap several details.</p>'+
     '<p>A few rounds have no change, or no way to tell. Saying so is a good read.</p>'+
     '<p>🤝 Every read is a hunch you check by listening, never a label. One cue never proves what someone feels, and no cue shows whether someone is honest.</p></div></details>'+
   '<details class="vd-fold"><summary>Picture credits</summary><div class="vd-foldb"><p>Created scenes were made for Read the Room. They are not real people.</p><ul class="vd-credits">'+
     D.credits.map(c=>'<li><a href="'+esc(c.src)+'" target="_blank" rel="noopener">'+esc(c.title)+'</a> by '+esc(c.by)+' · <a href="'+esc(c.licUrl)+'" target="_blank" rel="noopener">'+esc(c.lic)+'</a></li>').join('')+'</ul></div></details>'+
   '</div>';
}

function pickSession(){
  const unseen=shuffle(R.filter(r=>!ST.seen[r.id])), seen=shuffle(R.filter(r=>ST.seen[r.id]));
  let pool=unseen.concat(seen).slice(0,N);
  // keep a mix: at least one real photo when possible
  if(!pool.some(r=>r.kind==='real')){const real=shuffle(R.filter(r=>r.kind==='real'))[0];if(real)pool[pool.length-1]=real}
  return shuffle(pool).map(r=>r.id);
}
function startSession(){S={ids:pickSession(),i:0,score:0,answers:[],single:false};draw();window.scrollTo(0,0)}
function openRound(id){S={ids:[id],i:0,score:0,answers:[],single:true};draw();setHash('#play-visual-'+id);window.scrollTo(0,0)}

function roundView(){
  const r=BY[S.ids[S.i]], a=S.answers[S.i];
  const dots=S.single?'': '<div class="vd-dots" aria-label="Round '+(S.i+1)+' of '+S.ids.length+'">'+S.ids.map((_,k)=>'<span class="'+(k<S.i?'done':k===S.i?'now':'')+'"></span>').join('')+'</div>';
  let body='';
  if(r.type==='choice'){
    const ord=r._ord||(r._ord=shuffle(r.opts.map((_,k)=>k)));
    body='<div class="vd-opts" role="group" aria-label="Answers">'+ord.map(k=>{
      const o=r.opts[k];let cls='';
      if(a){if(o.ok)cls=' ok';else if(a.pick===k)cls=' bad'}
      return '<button type="button" class="vd-opt'+cls+'" data-vd-opt="'+k+'"'+(a?' disabled':'')+'>'+esc(o.t)+(a&&o.ok?' <span aria-label="correct">✓</span>':'')+(a&&a.pick===k&&!o.ok?' <span aria-label="your pick">✗</span>':'')+'</button>'}).join('')+'</div>';
  } else {
    const marks=a?marksHTML(r,a):'';
    body=pics(r,marks)+(r.type==='multi'&&!a?'<div class="vd-multi"><span class="vd-count" id="vdCount">'+((S.sel||[]).length)+' tapped</span><button type="button" class="primary" data-vd-check>Check</button><button type="button" class="vd-clear" data-vd-clear>Clear</button></div>':'');
    if(!a&&r.type==='tap')body+='<p class="vd-hint">Tap the picture.</p>';
    if(!a&&r.type==='multi')body='<div class="vd-tapmulti">'+body+'</div>';
  }
  const picFirst=r.type==='choice'?pics(r):'';
  return '<div class="hm pl vd vd-round">'+
    '<div class="vd-top"><button type="button" class="vd-back" data-vd-exit>‹ Picture rounds</button>'+(S.single?'':'<span class="vd-prog">Round '+(S.i+1)+' of '+S.ids.length+'</span>')+'</div>'+dots+
    '<h2 class="vd-q">'+esc(r.q)+'</h2>'+picFirst+body+
    '<p class="vd-meta">'+credit(r)+'</p>'+
    (a?feedback(r,a):'')+
    '</div>';
}
function marksHTML(r,a){
  let h='';
  (a.taps||[]).forEach(t=>{h+='<span class="vd-mark '+(t.ok?'ok':'bad')+'" style="left:'+t.x+'%;top:'+t.y+'%"></span>'});
  if(!a.right||r.type==='multi')r.spots.forEach(s=>{if(s.ok)h+='<span class="vd-ring" style="left:'+s.x+'%;top:'+s.y+'%;width:'+(s.r*2)+'%"></span>'});
  if(r.type==='multi')(a.taps||[]).forEach(()=>{});
  return h;
}
function feedback(r,a){
  const last=S.i>=S.ids.length-1;
  return '<div class="vd-fb '+(a.right?'good':'miss')+'" role="status" tabindex="-1" id="vdFb">'+
    '<p class="vd-fbh">'+(a.right?'✓ ':'✗ ')+esc(a.head)+'</p>'+
    '<p>'+esc(r.fb)+'</p>'+(r.tip?'<p class="vd-tip"><b>Remember:</b> '+esc(r.tip)+'</p>':'')+
    '<div class="vd-fbact">'+(S.single?'<button type="button" class="primary" data-vd-start>Play a session of '+N+'</button>':
      '<button type="button" class="primary" data-vd-next>'+(last?'See your session':'Next round')+'</button>')+'</div></div>';
}
function endView(){
  const n=S.ids.length;
  return '<div class="hm pl vd vd-end"><div class="vd-top"><button type="button" class="vd-back" data-vd-exit>‹ Picture rounds</button></div>'+
   '<h2 class="vd-q">Session done</h2>'+
   '<div class="vd-score"><b>'+S.score+'<span>/'+n+'</span></b><small>rounds read well</small></div>'+
   '<ul class="vd-review">'+S.ids.map((id,k)=>{const r=BY[id],a=S.answers[k];return '<li><span class="'+(a&&a.right?'ok':'bad')+'">'+(a&&a.right?'✓':'✗')+'</span> <a href="#play-visual-'+esc(id)+'" data-vd-round="'+esc(id)+'">'+esc(r.q)+'</a></li>'}).join('')+'</ul>'+
   '<p class="vd-note">Good reading is careful looking: clusters, change from baseline, context, and saying when you can\'t tell.</p>'+
   '<button type="button" class="primary vd-start" data-vd-start>Another session</button></div>';
}
function draw(){
  if(!S)startView();
  else if(S.i>=S.ids.length)endViewInto();
  else sec.innerHTML=roundView();
  if(S&&S.i>=S.ids.length)sec.innerHTML=endView();
}
function endViewInto(){}

function hit(r,x,y){
  let best=null,bd=1e9;
  r.spots.forEach((s,k)=>{const d=Math.hypot(s.x-x,(s.y-y));if(d<=s.r*1.35&&d<bd){bd=d;best=k}});
  return best;
}
function record(r,a){
  S.answers[S.i]=a; if(a.right)S.score++;
  const s=ST.seen[r.id]||{n:0,ok:0}; s.n++; if(a.right)s.ok++; ST.seen[r.id]=s; save();
}
function afterAnswer(){draw();const f=$('#vdFb',sec);if(f)setTimeout(()=>{const y=f.getBoundingClientRect().top+scrollY-120;window.scrollTo({top:Math.max(0,y),behavior:'smooth'});f.focus({preventScroll:true})},30)}

function onTapPic(pic,e){
  const r=BY[S.ids[S.i]]; if(S.answers[S.i])return;
  if(+pic.dataset.vdPic!==0)return;
  const b=pic.getBoundingClientRect();
  const x=Math.round((e.clientX-b.left)/b.width*1000)/10, y=Math.round((e.clientY-b.top)/b.height*1000)/10;
  const k=hit(r,x,y), s=k==null?null:r.spots[k];
  if(r.type==='tap'){
    const right=!!(s&&s.ok);
    record(r,{taps:[{x,y,ok:right}],right,head:right?'Yes, '+s.label+'.':(s?'That is '+s.label+'.':'Not quite.')});
    afterAnswer();
  } else if(r.type==='multi'){
    S.sel=S.sel||[];
    const j=S.sel.findIndex(t=>Math.hypot(t.x-x,t.y-y)<5);
    if(j>=0)S.sel.splice(j,1); else S.sel.push({x,y,k,ok:!!(s&&s.ok)});
    $$('.vd-mark.sel',pic).forEach(m=>m.remove());
    S.sel.forEach(t=>pic.insertAdjacentHTML('beforeend','<span class="vd-mark sel" style="left:'+t.x+'%;top:'+t.y+'%"></span>'));
    const c=$('#vdCount',sec); if(c)c.textContent=S.sel.length+' tapped';
  }
}
function checkMulti(){
  const r=BY[S.ids[S.i]]; if(S.answers[S.i])return;
  const sel=S.sel||[];
  const good=r.spots.filter(s=>s.ok).length;
  const found=new Set(sel.filter(t=>t.ok).map(t=>t.k)).size;
  const wrong=sel.filter(t=>!t.ok).length;
  const right=found===good&&wrong===0;
  record(r,{taps:sel,right,head:right?'Yes, all '+good+' details.':'You found '+found+' of '+good+(wrong?', and tapped '+wrong+' that '+(wrong>1?'don\'t':'doesn\'t')+' fit':'')+'.'});
  S.sel=null; afterAnswer();
}

function enter(){on=true}
function leaveTo(mode){
  on=false;S=null;
  if(mode==='live'&&window.PLAY_LIVE){window.PLAY_LIVE.list();return}
  setHash('#play'); if(window.PLAY_UI)window.PLAY_UI.list();
  setTimeout(addButton,0);
}
function showStart(push){enter();S=null;if(!sec.classList.contains('active')&&APP.show)APP.show('play');draw();setHash('#play-visual');window.scrollTo(0,0);void push}

sec.addEventListener('click',e=>{
  const pic=e.target.closest('.vd-pic');
  if(on&&S&&pic&&S.i<S.ids.length&&BY[S.ids[S.i]].type!=='choice'){onTapPic(pic,e);return}
  const b=e.target.closest('button, a');if(!b||!sec.contains(b))return;const d=b.dataset;
  if(d.vdMode){
    if(d.vdMode==='visual'){e.preventDefault();e.stopPropagation();showStart();return}
    if(on){e.preventDefault();e.stopPropagation();leaveTo(d.vdMode);return}
    return; /* not in picture rounds: let Written scenes / Watch & listen handle their own buttons */
  }
  if(!on)return;
  if('vdStart' in d){startSession();return}
  if('vdExit' in d){showStart();return}
  if(d.vdOpt!=null){const r=BY[S.ids[S.i]];if(S.answers[S.i])return;const k=+d.vdOpt;const right=!!r.opts[k].ok;record(r,{pick:k,right,head:right?'Yes.':'Not quite.'});afterAnswer();return}
  if('vdCheck' in d){checkMulti();return}
  if('vdClear' in d){S.sel=[];$$('.vd-mark.sel',sec).forEach(m=>m.remove());const c=$('#vdCount',sec);if(c)c.textContent='0 tapped';return}
  if('vdNext' in d){
    S.i++;
    if(S.i>=S.ids.length&&!S.single){ST.sessions++;ST.best=Math.max(ST.best,S.score);save()}
    draw();window.scrollTo(0,0);return}
  if(d.vdRound){e.preventDefault();openRound(d.vdRound);setHash('#play-visual-'+d.vdRound);return}
},true);

function route(h){
  h=(h||'').replace(/^#/,'');
  if(h==='play-visual'){showStart();return true}
  const m=h.match(/^play-visual-([a-z0-9-]+)$/);
  if(m&&BY[m[1]]){enter();if(!sec.classList.contains('active')&&APP.show)APP.show('play');openRound(m[1]);return true}
  if(on&&(h==='play'||/^play-/.test(h)||h==='')){
    on=false;S=null;
    if(h==='play'||h===''){setTimeout(()=>{const hh=location.hash.replace(/^#/,'');if(on||/^play-visual/.test(hh))return;if(hh==='play'||hh===''){if(window.PLAY_UI)window.PLAY_UI.list()}addButton()},0)}
    else setTimeout(addButton,0);
  }
  return false;
}
addEventListener('hashchange',()=>route(location.hash));
addEventListener('popstate',()=>route(location.hash));
document.addEventListener('tabshow',e=>{if(e.detail==='play'){if(on)draw();else setTimeout(addButton,0)}});
new MutationObserver(()=>{if(!on)addButton()}).observe(sec,{childList:true,subtree:true});
addButton();
const h0=(window.RTR_HASH0||location.hash||'').slice(1);
if(h0==='play-visual'||/^play-visual-/.test(h0))setTimeout(()=>route(h0),0);
window.PLAY_VISUAL={start:showStart,round:openRound,rounds:()=>R,state:()=>({on,S}),progress:()=>ST};
})();
