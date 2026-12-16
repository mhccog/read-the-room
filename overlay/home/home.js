/* Read the Room · Home: Start here, the learning path, topic hubs, daily review, weekly practice,
   progress, saved items, recently viewed, the area bar (breadcrumbs + back) and hash routing.
   Everything is saved on this device only (localStorage rtr.home.v1, rtr.nav.v1, rtr.review.v1) and works offline. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP=window.HUB_APP||{}, D=window.RTR_HOME;
const sec=$('#tab-home'), nav=$('nav.tabs'), main=$('main');
if(!sec||!D||!APP.show)return;
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const HK='rtr.home.v1', NK='rtr.nav.v1', RK='rtr.review.v1';
let H=Object.assign({learned:{},saved:[],notes:{},pdone:{}},get(HK,{}));
let N=Object.assign({recent:[],pos:{}},get(NK,{}));
const saveH=()=>put(HK,H), saveN=()=>put(NK,N);
const TOPICS=window.RTR_RESEARCH||[], BYSLUG=Object.fromEntries(TOPICS.map(t=>[t.slug,t]));
const RUI=()=>window.RTR_RESEARCH_UI||{};
const toast=m=>{APP.toast&&APP.toast(m)};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const weekN=()=>Math.floor((dayN()+3)/7);

/* ---------- Areas: which tab belongs where ---------- */
const AREA={};D.areas.forEach(a=>a.tabs.forEach(t=>AREA[t]=a));
const areaOf=id=>id==='hands'?AREA.cues:id&&id.startsWith('r-')?AREA.research:AREA[id];
const tabLabel=id=>{if(id==='hands')return 'Hands';if(id==='home')return 'Home';if(id&&id.startsWith('r-')){const t=BYSLUG[id.slice(2)];return t?t.short:id}
  const b=$(`button[data-tab="${id}"]`,nav);return b?b.textContent.trim():id};
const pageKey=id=>id.startsWith('r-')?'r:'+id.slice(2):'tab:'+id;
const pageLabel=id=>id.startsWith('r-')?'Research · '+tabLabel(id):tabLabel(id);

/* ---------- Link kinds: label, detail and how to open each one ---------- */
const GEN=m=>m==='blend'?window.GEN_BLEND:window.GEN_HUGHES;
const genType=(m,id)=>{const g=GEN(m);return g&&(g.types||[]).find(t=>t.id===id)};
const genSit=(m,id)=>{const g=GEN(m);return g&&(g.sits||[]).find(t=>t.id===id)};
const LT=()=>{const L=window.LEARN_DATA;return L?Object.fromEntries(L.topics.map(t=>[t.id,t])):{}};
const LEARN_NAMES={openers:'Openers & small talk',deeper:'Going deeper',listening:'Listening',warmth:'Warmth & liking',groups:'Names, groups & friends',presence:'Confidence & presence',voice:'Voice & delivery',body:'Body & face',stories:'Stories & humour',tough:'Tough moments',needs:'The six needs',ideas:'Big ideas',brain:'How people work',practice:'Practice & habits',teachers:'Meet the teachers'};
const WATCH={impressions:'First impressions',needs:'Needs & approval',face:'Face & expressions',eyes:'Eyes & gaze',body:'Hands & gestures',posture:'Posture, walk & movement',voice:'Voice & tone',words:'Pronouns & words',stress:'Stress cues',emotion:'Emotion',deception:'Deception cues',clusters:'Clusters',baseline:'Baseline',rapport:'Rapport & conversation',conflict:'Conflict & defensiveness',influence:'Spotting influence',personality:'Personality & decision style',background:'Age, origin & background',appearance:'Appearance & grooming',care:'Wellbeing & care signs'};
const SCROLLN={needsGuide:'The six needs',groups:'Six-minute read',needList:'By need',decList:'By decision style',valList:'By life value',goalList:'By goal',animalList:'Conflict styles'};
const SAYSIT={opener:'Opener',rapport:'Rapport',disagree:'Disagree',close:'Close',all:'Any moment'};
function info(k){
  const [kind,...r]=k.split(':');const a=r.join(':');
  switch(kind){
    case 'r':{const t=BYSLUG[a];return t?{g:'Research',l:t.title,m:`${t.n||0} points · ${Object.keys(t.sources).length} sources`,ok:1}:{g:'Research',l:a,m:'',ok:0}}
    case 'learn':{const L=window.LEARN_DATA;const n=L?L.cards.filter(c=>c.tp===a).length:0;return {g:'Learn cards',l:LEARN_NAMES[a]||a,m:n?n+' cards':'Cards from all three teachers',ok:1}}
    case 'tab':return {g:'Section',l:pageLabel(a),m:(areaOf(a)||{}).name||'',ok:1};
    case 'scroll':{const [t,id]=a.split(':');return {g:'Section',l:tabLabel(t)+' · '+(SCROLLN[id]||id),m:'',ok:1}}
    case 'cues':{const n=(window.BO&&BO.cues||[]).filter(c=>c.r===a).length;return {g:'Body cues',l:a,m:n+' cues',ok:1}}
    case 'watch':return {g:'Watch',l:WATCH[a]||a,m:'Real examples, analysts reading people',ok:1};
    case 'ap':return {g:'Watch',l:'Appearance & clothes',m:'Teachers, outside sources and research',ok:1};
    case 'talk':{const s=$('#'+a+' summary');return {g:'Talk',l:s?s.textContent.trim().replace(/^\W+\s*/u,''):a,m:'Step-by-step moves',ok:!!s}}
    case 'gen':{const [m,ty,si]=a.split(':');const T=genType(m,ty),S=genSit(m,si);return {g:'Generator',l:(m==='blend'?'Blend · ':'Hughes only · ')+(T?T.label:'Lines')+(S?' · '+S.label:''),m:'Connected lines with how to say each one',ok:1}}
    case 'say':{const [need,sit]=a.split(':');return {g:'Say',l:'One line'+(sit&&sit!=='all'?' · '+(SAYSIT[sit]||sit):''),m:'A word to start with and a line to say now',ok:1}}
    case 'say-needs':return {g:'Say',l:'The six needs panel',m:'Listening prompts, never labels',ok:1};
    case 'fw':return {g:'Guide',l:'The listening framework',m:'Opens its own page',ok:1};
    case 'home':return {g:'Practice',l:a==='review'?'Daily review':'Practise this week',m:'',ok:1};
    case 'play':{const P=window.PLAY_UI;const s=a&&P&&P.scene(a);if(a&&!s)return {g:'',l:k,m:'',ok:0};return s?{g:'Play',l:'Play · '+s.t,m:s.who+' · '+P.meta(s),ok:1}:{g:'Play',l:'Play · Practise reading people',m:'Everyday scenes to read, with a reveal',ok:1}}
  }
  return {g:'',l:k,m:'',ok:0};
}
function whenReady(test,fn,n){n=n==null?40:n;if(test())return fn();if(n<=0)return;setTimeout(()=>whenReady(test,fn,n-1),100)}
function scrollToEl(el){if(!el)return;let d=el;if(el.tagName==='DETAILS')el.open=true;while((d=d.parentElement)){if(d.tagName==='DETAILS')d.open=true}
  setTimeout(()=>{const y=el.getBoundingClientRect().top+scrollY-120;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})},60)}
function go(k){
  const [kind,...r]=k.split(':');const a=r.join(':');
  switch(kind){
    case 'r':(RUI().open||(s=>APP.show('r-'+s)))(a);return;
    case 'learn':APP.show('learn');whenReady(()=>$('[data-topic-select]'),()=>{const s=$('[data-topic-select]');if(s.value!==a){s.value=a;s.dispatchEvent(new Event('change',{bubbles:true}))}});return;
    case 'tab':APP.show(a);return;
    case 'scroll':{const [t,id]=a.split(':');APP.show(t);setTimeout(()=>scrollToEl(document.getElementById(id)),150);return}
    case 'cues':APP.show('cues');setTimeout(()=>{const b=$(`#regions [data-r="${CSS.escape(a)}"]`);b&&b.click()},60);return;
    case 'watch':APP.show('watch');setTimeout(()=>{const seg=$('#watchSeg [data-g="hughes"]');if(seg&&!seg.classList.contains('on'))seg.click();setTimeout(()=>{const b=$(`#watchConcepts [data-c="${a}"]`);b&&b.click();const l=$('#watchList');l&&scrollToEl(l)},120)},60);return;
    case 'ap':APP.show('watch');setTimeout(()=>{const seg=$('#watchSeg [data-ap]');seg&&seg.click()},60);return;
    case 'talk':APP.show('talk');setTimeout(()=>scrollToEl(document.getElementById(a)),150);return;
    case 'gen':{const [m,ty,si]=a.split(':');APP.show('ask');window.HUB&&HUB.askMode&&HUB.askMode(m,'lines');if(ty&&window.GEN_UI)setTimeout(()=>GEN_UI.open(m,ty,si||'',''),60);return}
    case 'say':{const [need,sit]=a.split(':');if(window.SAY)SAY.preset({need:need||'any',sit:sit||'all'});APP.show('say');return}
    case 'say-needs':APP.show('say');setTimeout(()=>{const b=$('#needsBtn');if(b&&b.getAttribute('aria-expanded')!=='true')b.click()},80);return;
    case 'fw':location.href='framework.html';return;
    case 'home':view(a);return;
    case 'play':if(window.PLAY_UI){a?PLAY_UI.open(a):PLAY_UI.list()}else APP.show('play');return;
    case 'hub':view('hub-'+a);return;
    case 'path':view('path-'+a);return;
  }
}

/* ---------- Learned, saved, progress ---------- */
const isL=k=>!!H.learned[k];
function setL(k,on){if(on)H.learned[k]=today();else delete H.learned[k];saveH();paintCrumbs();if(cur().startsWith('path-')||cur()==='home')render()}
const allSteps=()=>D.path.flatMap(m=>m.steps.map(s=>s.k));
const modDone=m=>m.steps.filter(s=>isL(s.k)).length;
const curMod=()=>D.path.find(m=>modDone(m)<m.steps.length)||D.path[D.path.length-1];
function isSaved(k){return H.saved.some(x=>x.k===k)}
function toggleSave(item){const i=H.saved.findIndex(x=>x.k===item.k);if(i>=0){H.saved.splice(i,1);toast('Removed from Saved')}else{H.saved.unshift(Object.assign({at:Date.now()},item));toast('Saved on this device')}saveH();paintCrumbs();return i<0}
function openSaved(x){
  if(x.go){go(x.go);}else if(x.tab){APP.show(x.tab)}
  if(x.el)setTimeout(()=>{const el=document.getElementById(x.el);if(el)scrollToEl(el),flash(el)},x.tab&&x.tab.startsWith('r-')?400:220);
}
function flash(el){el.classList.remove('rs-flash');void el.offsetWidth;el.classList.add('rs-flash')}

/* ---------- Recently viewed + continue where you left off ---------- */
function record(key,label,go){if(!key)return;N.recent=N.recent.filter(x=>x.k!==key);N.recent.unshift({k:key,l:label,go,at:Date.now()});N.recent=N.recent.slice(0,12);N.last=key;saveN()}
let posT=0;
addEventListener('scroll',()=>{clearTimeout(posT);posT=setTimeout(()=>{const k=curKey();if(!k||k==='home')return;N.pos[k]=Math.round(scrollY);saveN()},400)},{passive:true});
function resume(x){go(x.go);const y=N.pos[x.k];if(y)setTimeout(()=>window.scrollTo({top:y}),x.go.startsWith('r:')?450:250)}

/* ---------- Daily review: spaced repetition over Learn cards ---------- */
const BOX=[0,1,3,7,14,30,60];
let R=Object.assign({c:{},day:'',done:0,streak:0,last:''},get(RK,{}));
const saveR=()=>put(RK,R);
function loadLearn(){if(window.LEARN_DATA)return Promise.resolve();return new Promise((res,rej)=>{let s=$('script[src="learn/cards.js"]');if(s){whenReady(()=>window.LEARN_DATA,res,100);return}
  s=document.createElement('script');s.src='learn/cards.js';s.onload=()=>res();s.onerror=rej;document.head.appendChild(s)})}
function reviewQueue(){
  const L=window.LEARN_DATA;if(!L)return [];
  const d=dayN(),due=Object.entries(R.c).filter(([id,x])=>x.due<=d).sort((a,b)=>a[1].due-b[1].due).map(([id])=>id).slice(0,8);
  if(R.day!==today()){R.day=today();R.done=0;saveR()}
  const want=Math.max(0,3-Math.max(0,R.done-due.length));
  const topics=[...new Set(D.path.slice(0,D.path.indexOf(curMod())+1).flatMap(m=>m.steps.filter(s=>s.k.startsWith('learn:')).map(s=>s.k.slice(6))))];
  const pool=L.cards.filter(c=>!R.c[c.id]&&(topics.includes(c.tp)));
  const fresh=[];for(let i=0;i<pool.length&&fresh.length<want;i++){const c=pool[(i*7+d)%pool.length];if(!fresh.includes(c.id))fresh.push(c.id)}
  return due.concat(fresh).filter(id=>L.cards.some(c=>c.id===id));
}
function rate(id,g){const x=R.c[id]||{b:0};const b=g==='again'?0:Math.min(BOX.length-1,(x.b||0)+(g==='easy'?2:1));R.c[id]={b,due:dayN()+(g==='again'?0:BOX[b])};
  if(g!=='again'){R.done=(R.done||0)+1;if(R.last!==today()){const y=new Date(Date.now()-864e5);const ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');R.streak=R.last===ys?(R.streak||0)+1:1;R.last=today()}}
  saveR()}
let RV={q:null,i:0,shown:false};

/* ---------- Practise this week ---------- */
const thisWeek=()=>D.practise[weekN()%D.practise.length];

/* ---------- Views ---------- */
let VIEW='home';
const cur=()=>VIEW;
function view(v){VIEW=v||'home';pushStack('home:'+VIEW);if(!$('#tab-home').classList.contains('active'))APP.show('home');const h='#'+(VIEW==='home'?'home':VIEW);if(location.hash!==h)try{history.pushState(null,'',h)}catch(e){}render();window.scrollTo(0,0);
  if(VIEW.startsWith('hub-')){const hb=D.hubs.find(x=>'hub-'+x.id===VIEW);hb&&record('hub:'+hb.id,'Hub · '+hb.title,'hub:'+hb.id)}
  if(VIEW.startsWith('path-')){const m=D.path.find(x=>'path-'+x.id===VIEW);m&&record('path:'+m.id,'Level '+m.n+' · '+m.title,'path:'+m.id)}
  paintCrumbs()}
const ring=(p,size)=>`<svg class="hm-ring" viewBox="0 0 36 36" width="${size||44}" height="${size||44}" aria-hidden="true"><circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="3.2"/><circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--acc,#0071e3)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${(p*97.4).toFixed(1)} 97.4"${p>0?'':' stroke-opacity="0"'} transform="rotate(-90 18 18)"/></svg>`;
const chev='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
function linkRow(k,opt){opt=opt||{};const x=info(k);if(!x.ok)return '';const done=isL(k);
  return `<li class="hm-link${done?' is-done':''}" data-lsn-k="${esc(k)}">
    ${opt.check?`<button type="button" class="hm-check${done?' on':''}" data-hm-learn="${esc(k)}" aria-pressed="${done}" aria-label="${done?'Learned. Tap to unmark':'Mark as learned'}"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`:''}
    <button type="button" class="hm-go" data-hm-go="${esc(k)}"><span class="hm-g">${esc(x.g)}</span><b>${esc(opt.t||x.l)}</b>${opt.why?`<small>${esc(opt.why)}</small>`:x.m?`<small>${esc(x.m)}</small>`:''}</button><button type="button" class="lsn-b hm-lsn" data-lsn-pl="link:${esc(k)}" aria-label="Listen to ${esc(opt.t||x.l)}" title="Listen"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg></button><span class="hm-chev">${chev}</span></li>`}
function homeView(){
  const steps=allSteps(),done=steps.filter(isL).length,m=curMod(),p=done/steps.length;
  const last=N.recent.find(x=>x.k!=='home');
  const LS=get('rtr.listen.v1',null);
  const due=window.LEARN_DATA?reviewQueue().length:null;
  const w=thisWeek(),wd=(H.pdone[weekN()]||[]).length;
  const areas=D.areas.filter(a=>a.id!=='home');
  return `<div class="hm">
  <header class="hm-hero">
    <div class="hm-kicker">Start here</div>
    <h2 class="hm-title">Learn to read the room</h2>
    <p class="hm-lede">A step-by-step path from the basics to real conversations. Everything is saved on this device and works offline.</p>
    <button type="button" class="hm-search" data-hm-search><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><span>Search everything</span><kbd>/</kbd></button>
  </header>
  ${last||(LS&&LS.pl)?`<section class="hm-sec hm-cont"><h3 class="hm-h">Pick up where you left off</h3><div class="hm-row2">
    ${last?`<button type="button" class="hm-tile" data-hm-resume="${esc(last.k)}"><span class="hm-g">Continue reading</span><b>${esc(last.l)}</b></button>`:''}
    ${LS&&LS.pl?`<button type="button" class="hm-tile hm-tile-l" data-hm-relisten><span class="hm-g">▶ Continue listening</span><b>${esc(LS.pl.title||'Listening')}</b><small>${LS.n?`Item ${Math.min(LS.i+1,LS.n)} of ${LS.n}`:''}</small></button>`:''}
  </div></section>`:''}
  <section class="hm-sec"><h3 class="hm-h">Today</h3><div class="hm-row2">
    <button type="button" class="hm-tile hm-today" data-hm-view="review"><span class="hm-g">Daily review</span><b>${due==null?'A few cards, spaced to stick':due?due+' card'+(due===1?'':'s')+' ready':'All done for today'}</b><small>${R.streak?R.streak+'-day streak · ':''}About 3 minutes</small></button>
    <button type="button" class="hm-tile hm-today" data-hm-view="practise"><span class="hm-g">Practise this week</span><b>${esc(w.t)}</b><small>${wd?wd+' of 3 days done':'One small real-world challenge'}</small></button>
  </div></section>
  ${playTiles()}
  <section class="hm-sec"><div class="hm-hrow"><h3 class="hm-h">Your learning path</h3><button type="button" class="hm-play" data-lsn-pl="path:${m.id}" aria-label="Listen to level ${m.n}">▶ Listen to level ${m.n}</button></div>
    <div class="hm-prog">${ring(p,52)}<div><b>${done} of ${steps.length} steps</b><small>${done?`Next: Level ${m.n} · ${esc(m.title)}`:'Start with Level 1 · Foundations'}</small></div></div>
    <ol class="hm-path">${D.path.map(x=>{const n=modDone(x),all=x.steps.length,on=x===m;return `<li class="hm-mod${n===all?' is-done':''}${on?' is-cur':''}"><button type="button" data-hm-view="path-${x.id}"><span class="hm-n">${n===all?'✓':x.n}</span><span class="hm-mt"><b>${esc(x.title)}</b><small>${esc(x.sub)}</small><i class="hm-bar"><i style="width:${Math.round(n/all*100)}%"></i></i></span><span class="hm-chev">${chev}</span></button></li>`}).join('')}</ol>
  </section>
  <section class="hm-sec"><h3 class="hm-h">Topic hubs</h3><p class="hm-sub">Everything on one topic from every part of the site, for a deep dive.</p>
    <div class="hm-hubs">${D.hubs.map(h=>`<button type="button" class="hm-hub" data-hm-view="hub-${h.id}"><span class="hm-e" aria-hidden="true">${h.emoji}</span><b>${esc(h.title)}</b><small>${esc(h.sub)}</small>${isL('hub:'+h.id)?'<span class="hm-done">✓</span>':''}</button>`).join('')}</div>
  </section>
  ${H.saved.length?`<section class="hm-sec"><div class="hm-hrow"><h3 class="hm-h">Saved <span class="count">${H.saved.length}</span></h3>${H.saved.length>4?'<button type="button" class="link" data-hm-view="saved">See all</button>':''}</div><ul class="hm-list">${H.saved.slice(0,4).map(savedRow).join('')}</ul></section>`:''}
  ${N.recent.length?`<section class="hm-sec"><h3 class="hm-h">Recently viewed</h3><div class="hm-chips">${N.recent.slice(0,8).map(x=>`<button type="button" class="hm-chip" data-hm-resume="${esc(x.k)}">${esc(x.l)}</button>`).join('')}</div></section>`:''}
  <section class="hm-sec"><h3 class="hm-h">Everything on the site</h3>
    <div class="hm-areas">${areas.map(a=>`<div class="hm-area"><b>${esc(a.name)}</b><small>${esc(a.blurb)}</small><div class="hm-chips">${a.tabs.map(t=>`<button type="button" class="hm-chip" data-hm-go="tab:${t}">${esc(tabLabel(t))}</button>`).join('')}${a.id==='study'?TOPICS.map(t=>`<button type="button" class="hm-chip hm-chip-r" data-hm-go="r:${t.slug}">${esc(t.short)}</button>`).join(''):''}</div></div>`).join('')}</div>
  </section>
  <p class="caveat hm-foot">Progress, saved items, notes and listening position stay in this browser only. <button type="button" class="link" data-hm-reset>Reset progress</button></p>
  </div>`;
}
function playTiles(){const P=window.PLAY_UI;if(!P)return '';const d=P.daily(),st=P.stats();
  return `<section class="hm-sec hm-playsec"><div class="hm-hrow"><h3 class="hm-h">Play a scene</h3><button type="button" class="link" data-hm-go="play:">All ${st.total}</button></div><div class="hm-row2">
    <button type="button" class="hm-tile hm-today" data-hm-go="play:${esc(d.id)}"><span class="hm-g">Today’s scene</span><b>${d.em} ${esc(d.t)}</b><small>${esc(P.meta(d))}${P.isPlayed(d.id)?' · ✓ played':''}</small></button>
    <button type="button" class="hm-tile" data-hm-go="play:"><span class="hm-g">Practise reading people</span><b>${st.played?st.played+' of '+st.total+' scenes played':'Everyday scenes, real clues'}</b><small>${st.streak?st.streak+'-scene streak · ':''}${st.pts?st.pts+' points':'Make your calls, then see what mattered'}</small></button>
  </div></section>`}
function savedRow(x){return `<li class="hm-link" data-lsn data-lsn-text="${esc(x.l+'. '+(x.s||''))}"><button type="button" class="hm-go" data-hm-saved="${esc(x.k)}"><span class="hm-g">${esc(x.g||'Saved')}</span><b>${esc(x.l)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}</button><button type="button" class="hm-x" data-hm-unsave="${esc(x.k)}" aria-label="Remove from Saved">×</button></li>`}
const backBtn='';
function pathView(m){
  const n=modDone(m),i=D.path.indexOf(m),nx=D.path[i+1],pv=D.path[i-1];
  return `<div class="hm">${backBtn}
  <header class="hm-mhead"><div class="hm-kicker">Level ${m.n} of ${D.path.length}</div><h2 class="hm-title">${esc(m.title)}</h2><p class="hm-lede">${esc(m.sub)}</p>
    <div class="hm-prog">${ring(n/m.steps.length,44)}<div><b>${n} of ${m.steps.length} steps learned</b><small>Tick a step when it’s sunk in</small></div></div>
    <button type="button" class="primary hm-playbig" data-lsn-pl="path:${m.id}">▶ Listen to this level</button>${audioRow(m)}</header>
  <section class="hm-card" data-lsn data-lsn-k="intro:${m.id}" data-lsn-text="${esc(m.title+'. '+m.intro)}"><p>${esc(m.intro)}</p></section>
  <section class="hm-card hm-keys" data-lsn data-lsn-k="keys:${m.id}" data-lsn-text="${esc('Key ideas. '+m.keys.join(' '))}"><h3 class="hm-h">Key ideas</h3><ul>${m.keys.map(k=>`<li>${esc(k)}</li>`).join('')}</ul></section>
  <h3 class="hm-h">Steps</h3><ol class="hm-list hm-steps">${m.steps.map(s=>linkRow(s.k,{check:1,t:s.t,why:s.why})).join('')}</ol>
  <section class="hm-card hm-reflect"><h3 class="hm-h">Reflect</h3><p>After this level, what will you do differently in your next conversation? One sentence is enough.</p>
    <textarea class="hm-note" data-hm-note="${esc(m.id)}" rows="3" placeholder="Saved on this device only">${esc(H.notes[m.id]||'')}</textarea></section>
  <div class="hm-pn">${pv?`<button type="button" class="ghost" data-hm-view="path-${pv.id}">‹ Level ${pv.n}</button>`:'<span></span>'}${nx?`<button type="button" class="ghost" data-hm-view="path-${nx.id}">Level ${nx.n} ›</button>`:'<span></span>'}</div>
  </div>`;
}
/* recorded audio for a level: size, length and Save for offline (kept in its own cache, so app updates don't wipe it) */
const AC='rtr-audio';
function audioFiles(m){const A=window.RTR_AUDIO;if(!A||!A.levels||!A.levels[m.id])return [];return [...new Set(A.levels[m.id])].map(k=>A.items[k]).filter(Boolean)}
function audioRow(m){const fs=audioFiles(m);if(!fs.length||!('caches' in window))return '';const mb=fs.reduce((a,x)=>a+x.b,0)/1e6,min=Math.round(fs.reduce((a,x)=>a+x.d,0)/60);
  setTimeout(()=>audioState(m),0);
  return `<p class="hm-audio"><span>Recorded voice · ${min} min · ${mb.toFixed(1)} MB</span><button type="button" class="link" data-hm-saveaudio="${m.id}">Save for offline</button></p>`}
async function audioState(m){try{const c=await caches.open(AC);const fs=audioFiles(m);let n=0;for(const x of fs)if(await c.match(new URL(x.f,location.href).href))n++;
  const b=$(`[data-hm-saveaudio="${m.id}"]`);if(!b)return;if(n===fs.length){b.textContent='✓ Saved for offline';b.disabled=true}else if(n)b.textContent=`Save the rest for offline (${n} of ${fs.length} saved)`}catch(e){}}
async function saveAudio(id){const m=D.path.find(x=>x.id===id);const b=$(`[data-hm-saveaudio="${id}"]`);const fs=audioFiles(m);if(!fs.length)return;
  try{const c=await caches.open(AC);let i=0;for(const x of fs){const u=new URL(x.f,location.href).href;if(!(await c.match(u)))await c.add(u);i++;if(b)b.textContent=`Saving… ${i} of ${fs.length}`}toast('Level '+m.n+' saved for offline listening');audioState(m)}
  catch(e){toast('Couldn’t save the audio. Check your connection and try again.');if(b)b.textContent='Save for offline'}}
function hubView(h){
  const groups={};h.links.forEach(k=>{const x=info(k);if(!x.ok)return;(groups[x.g]=groups[x.g]||[]).push(k)});
  return `<div class="hm">${backBtn}
  <header class="hm-mhead"><div class="hm-kicker">Topic hub</div><h2 class="hm-title"><span aria-hidden="true">${h.emoji}</span> ${esc(h.title)}</h2><p class="hm-lede">${esc(h.intro)}</p>
    <div class="hm-acts"><button type="button" class="primary" data-lsn-pl="hub:${h.id}">▶ Listen to this hub</button>
    <button type="button" class="ghost${isL('hub:'+h.id)?' on':''}" data-hm-learn="hub:${h.id}" aria-pressed="${isL('hub:'+h.id)}">${isL('hub:'+h.id)?'✓ Learned':'Mark as learned'}</button>
    <button type="button" class="ghost${isSaved('hub:'+h.id)?' on':''}" data-hm-savehub="${h.id}" aria-pressed="${isSaved('hub:'+h.id)}">${isSaved('hub:'+h.id)?'★ Saved':'☆ Save'}</button></div></header>
  ${Object.entries(groups).map(([g,ks])=>`<h3 class="hm-h">${esc(g)}</h3><ul class="hm-list">${ks.map(k=>linkRow(k)).join('')}</ul>`).join('')}
  <p class="caveat">Hughes-only and Blend lines stay separate: each Generator link opens one mode only.</p>
  </div>`;
}
function reviewView(){
  const L=window.LEARN_DATA;
  if(!L){loadLearn().then(()=>{if(VIEW==='review')render()});return `<div class="hm">${backBtn}<p class="caveat">Loading cards…</p></div>`}
  if(!RV.q){RV.q=reviewQueue();RV.i=0;RV.shown=false}
  const id=RV.q[RV.i],c=id&&L.cards.find(x=>x.id===id);
  const T=Object.fromEntries(L.topics.map(t=>[t.id,t]));
  if(!c)return `<div class="hm">${backBtn}<header class="hm-mhead"><div class="hm-kicker">Daily review</div><h2 class="hm-title">All done for today</h2>
    <p class="hm-lede">${R.done?`You reviewed ${R.done} card${R.done===1?'':'s'} today.`:'Nothing is due yet.'} ${R.streak?R.streak+'-day streak.':''} Cards come back on a spaced schedule: 1, 3, 7, 14, 30 and 60 days.</p>
    <div class="hm-acts"><button type="button" class="ghost" data-hm-more>Add 3 more cards</button><button type="button" class="ghost" data-hm-go="tab:learn">Open Learn</button></div></header></div>`;
  const box=(R.c[id]||{}).b||0;
  return `<div class="hm">${backBtn}
  <header class="hm-mhead"><div class="hm-kicker">Daily review · ${RV.i+1} of ${RV.q.length}</div><h2 class="hm-title">${esc(c.ti)}</h2>
    <p class="hm-lede">${esc((T[c.tp]||{}).emoji||'')} ${esc((T[c.tp]||{}).name||'')} · ${esc(L.teachers[c.t]||'')}${R.c[id]?' · box '+(box+1):' · new'}</p></header>
  <section class="hm-card hm-rv" data-lsn data-lsn-text="${esc(c.ti+'. '+(c.q||'What is the move?'))}"><h3 class="hm-h">Recall</h3><p>${esc(c.q||'What’s the move, and how would you try it?')}</p></section>
  ${RV.shown?`<section class="hm-card hm-rv" data-lsn data-lsn-text="${esc('The move. '+c.mv+' Try it. '+c.tr)}"><h3 class="hm-h">The move</h3><p>${esc(c.mv)}</p><h3 class="hm-h">Try it</h3><p>${esc(c.tr)}</p>${c.w?`<h3 class="hm-h">Watch out</h3><p>${esc(c.w)}</p>`:''}</section>
    <div class="hm-rate"><button type="button" class="ghost" data-hm-rate="again">Again<small>today</small></button><button type="button" class="primary" data-hm-rate="good">Good<small>${BOX[Math.min(BOX.length-1,box+1)]} day${BOX[Math.min(BOX.length-1,box+1)]===1?'':'s'}</small></button><button type="button" class="ghost" data-hm-rate="easy">Easy<small>${BOX[Math.min(BOX.length-1,box+2)]} days</small></button></div>`
   :`<button type="button" class="primary hm-reveal" data-hm-reveal>Show the answer</button>`}
  </div>`;
}
function practiseView(){
  const w=thisWeek(),wk=weekN(),dd=H.pdone[wk]||[];
  return `<div class="hm">${backBtn}
  <header class="hm-mhead"><div class="hm-kicker">Practise this week</div><h2 class="hm-title">${esc(w.t)}</h2></header>
  <section class="hm-card" data-lsn data-lsn-text="${esc(w.t+'. '+w.do+' Why: '+w.why)}"><h3 class="hm-h">Do</h3><p>${esc(w.do)}</p><h3 class="hm-h">Why</h3><p>${esc(w.why)}</p>
    <p class="caveat">The sincerity test: only say what you actually mean. This is for connecting with people, never for getting one over on them.</p></section>
  <section class="hm-card"><h3 class="hm-h">Days you tried it</h3><div class="hm-days">${[0,1,2].map(i=>`<button type="button" class="hm-day${dd[i]?' on':''}" data-hm-day="${i}" aria-pressed="${!!dd[i]}">${dd[i]?'✓':i+1}</button>`).join('')}</div><small class="caveat">Aim for three days this week.</small></section>
  <section class="hm-card hm-reflect" data-lsn data-lsn-text="${esc('Reflect. '+w.reflect)}"><h3 class="hm-h">Reflect</h3><p>${esc(w.reflect)}</p>
    <textarea class="hm-note" data-hm-note="w${wk}" rows="3" placeholder="A sentence or two. Saved on this device only">${esc(H.notes['w'+wk]||'')}</textarea></section>
  <h3 class="hm-h">Other challenges</h3><ul class="hm-list">${D.practise.filter(x=>x!==w).map(x=>`<li class="hm-link" data-lsn data-lsn-text="${esc(x.t+'. '+x.do)}"><div class="hm-go hm-static"><b>${esc(x.t)}</b><small>${esc(x.do)}</small></div></li>`).join('')}</ul>
  </div>`;
}
function savedView(){return `<div class="hm">${backBtn}<header class="hm-mhead"><div class="hm-kicker">On this device</div><h2 class="hm-title">Saved</h2></header>${H.saved.length?`<ul class="hm-list">${H.saved.map(savedRow).join('')}</ul>`:'<p class="caveat">Nothing saved yet. Tap ☆ on a card, or Save in the bar at the top of any page.</p>'}</div>`}
function render(){
  const v=VIEW;let h;
  if(v.startsWith('path-')){const m=D.path.find(x=>'path-'+x.id===v);h=m?pathView(m):homeView()}
  else if(v.startsWith('hub-')){const x=D.hubs.find(y=>'hub-'+y.id===v);h=x?hubView(x):homeView();if(x&&!window.LEARN_DATA&&x.links.some(k=>k.startsWith('learn:')))loadLearn().then(()=>{if(VIEW===v)render()})}
  else if(v==='review')h=reviewView();else if(v==='practise')h=practiseView();else if(v==='saved')h=savedView();else{VIEW='home';h=homeView();if(!window.LEARN_DATA)loadLearn().then(()=>{if(VIEW==='home'&&$('#tab-home').classList.contains('active'))render()}).catch(()=>{})}
  sec.innerHTML=h;
  document.dispatchEvent(new CustomEvent('rtr:rendered',{detail:'home'}));
}
sec.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!sec.contains(b))return;
  const d=b.dataset;
  if(d.hmView){view(d.hmView);return}
  if(d.hmSaveaudio){saveAudio(d.hmSaveaudio);return}
  if(d.hmGo){go(d.hmGo);return}
  if('hmSearch' in d){window.RTR_SEARCH&&RTR_SEARCH.open();return}
  if(d.hmLearn){setL(d.hmLearn,!isL(d.hmLearn));if(VIEW.startsWith('hub-'))render();return}
  if(d.hmSavehub){const x=D.hubs.find(y=>y.id===d.hmSavehub);toggleSave({k:'hub:'+x.id,g:'Topic hub',l:x.title,s:x.sub,go:'hub:'+x.id});render();return}
  if(d.hmResume){const x=N.recent.find(y=>y.k===d.hmResume);if(x)resume(x);return}
  if('hmRelisten' in d){window.RTR_LISTEN&&RTR_LISTEN.resume();return}
  if(d.hmSaved){const x=H.saved.find(y=>y.k===d.hmSaved);x&&openSaved(x);return}
  if(d.hmUnsave){H.saved=H.saved.filter(y=>y.k!==d.hmUnsave);saveH();render();return}
  if('hmReveal' in d){RV.shown=true;render();return}
  if(d.hmRate){rate(RV.q[RV.i],d.hmRate);if(d.hmRate==='again')RV.q.push(RV.q[RV.i]);RV.i++;RV.shown=false;render();return}
  if('hmMore' in d){const L=window.LEARN_DATA;const pool=L.cards.filter(c=>!R.c[c.id]);const add=[];for(let i=0;i<pool.length&&add.length<3;i++)add.push(pool[(i*13+dayN())%pool.length].id);RV.q=add;RV.i=0;RV.shown=false;render();return}
  if(d.hmDay!=null){const wk=weekN(),a=H.pdone[wk]||[];a[+d.hmDay]=a[+d.hmDay]?0:1;H.pdone[wk]=a;saveH();render();return}
  if('hmReset' in d){if(confirm('Reset your learning path, review schedule and practice ticks? Saved items and notes stay.')){H.learned={};H.pdone={};R={c:{},day:'',done:0,streak:0,last:''};saveH();saveR();render()}return}
});
sec.addEventListener('input',e=>{const t=e.target.closest('[data-hm-note]');if(!t)return;H.notes[t.dataset.hmNote]=t.value;saveH()});

/* ---------- Area bar: breadcrumbs, back, siblings, page actions ---------- */
const bar=document.createElement('div');bar.id='rtrCrumbs';bar.className='crumbs';bar.setAttribute('role','navigation');bar.setAttribute('aria-label','Where you are');
main.insertBefore(bar,main.firstChild);
let STACK=[];try{STACK=JSON.parse(sessionStorage.getItem('rtr.stack'))||[]}catch(e){}
const activeId=()=>{const a=$('main > .tab.active');return a?a.id.replace(/^tab-/,''):''};
function curKey(){const id=activeId();if(!id)return '';if(id==='home')return VIEW==='home'?'home':VIEW.replace(/^(hub|path)-/,'$1:');return pageKey(id)}
function paintCrumbs(){
  const id=activeId();if(!id){bar.hidden=true;return}
  if(id==='home'&&VIEW==='home'){bar.hidden=true;document.body.classList.remove('has-crumbs');return}
  bar.hidden=false;document.body.classList.add('has-crumbs');
  const a=areaOf(id)||{name:'',tabs:[]};
  const key=curKey(),isHome=id==='home';
  const sibs=isHome?[]:a.tabs;
  const here=isHome?(VIEW.startsWith('hub-')?'Topic hub':VIEW.startsWith('path-')?'Learning path':VIEW==='review'?'Daily review':VIEW==='practise'?'Practise':'Saved'):a.name;
  const learnKey=isHome?(VIEW.startsWith('hub-')?key:''):key;
  const saveable=!isHome;
  bar.innerHTML=`<div class="cr-row">
    <button type="button" class="cr-back" data-cr-back aria-label="Back"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>
    <nav class="cr-path" aria-label="Breadcrumb"><button type="button" class="cr-home" data-cr-home>Home</button><span class="cr-sep">›</span><span class="cr-here">${esc(here)}</span>${id.startsWith('r-')?`<span class="cr-sep">›</span><button type="button" class="cr-home" data-cr-tab="research">Research</button>`:''}</nav>
    <span class="cr-acts">
      <button type="button" class="cr-act" data-lsn-pl="page:${esc(isHome?VIEW:id)}" aria-label="Listen to this page" title="Listen to this page"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg><span>Listen</span></button>
      ${saveable?`<button type="button" class="cr-act${isSaved(key)?' on':''}" data-cr-save aria-pressed="${isSaved(key)}" aria-label="${isSaved(key)?'Saved':'Save this page'}" title="Save this page">${isSaved(key)?'★':'☆'}</button>`:''}
      ${learnKey?`<button type="button" class="cr-act${isL(learnKey)?' on':''}" data-cr-learn="${esc(learnKey)}" aria-pressed="${isL(learnKey)}" aria-label="${isL(learnKey)?'Learned':'Mark as learned'}" title="Mark as learned">✓</button>`:''}
    </span></div>
    ${sibs.length>1?`<div class="cr-sibs" role="group" aria-label="${esc(a.name)}">${sibs.map(t=>{const on=t===id||(t==='research'&&id.startsWith('r-'));return `<button type="button" class="${on?'on':''}" data-cr-tab="${t}" aria-current="${on?'page':'false'}">${esc(tabLabel(t))}</button>`}).join('')}</div>`:''}`;
}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('crBack' in d){back();return}
  if('crHome' in d){VIEW='home';APP.show('home');return}
  if(d.crTab){APP.show(d.crTab);return}
  if('crSave' in d){const id=activeId();const k=pageKey(id);toggleSave({k,g:(areaOf(id)||{}).name||'Page',l:pageLabel(id),s:id.startsWith('r-')&&BYSLUG[id.slice(2)]?BYSLUG[id.slice(2)].summary.slice(0,140):'',go:id.startsWith('r-')?'r:'+id.slice(2):'tab:'+id});return}
  if(d.crLearn){setL(d.crLearn,!isL(d.crLearn));toast(isL(d.crLearn)?'Marked as learned':'Unmarked');if(VIEW.startsWith('hub-'))render();return}
});
function pushStack(k){if(STACK[STACK.length-1]===k)return;STACK.push(k);STACK=STACK.slice(-40);try{sessionStorage.setItem('rtr.stack',JSON.stringify(STACK))}catch(e){}}
function back(){STACK.pop();const k=STACK.pop();try{sessionStorage.setItem('rtr.stack',JSON.stringify(STACK))}catch(e){}
  if(!k){VIEW='home';APP.show('home');return}
  if(k.startsWith('home:')){view(k.slice(5));return}APP.show(k)}

/* ---------- Tab bar: thin dividers between areas ---------- */
function groupNav(){const vis=$$('button[data-tab]',nav).filter(b=>!b.hidden);let prev=null;vis.forEach(b=>{const a=(areaOf(b.dataset.tab)||{}).id;b.classList.toggle('grp-start',!!prev&&a!==prev);b.dataset.area=a||'';prev=a})}
new MutationObserver(()=>{clearTimeout(groupNav.t);groupNav.t=setTimeout(groupNav,30)}).observe(nav,{childList:true,subtree:false,attributes:true,attributeFilter:['hidden']});
groupNav();
// keep the active tab visible when the tab bar scrolls sideways on a phone
function showActiveTab(){const b=nav.querySelector('button[data-tab].active');if(!b||nav.scrollWidth<=nav.clientWidth+2)return;const l=b.offsetLeft,r=l+b.offsetWidth;
  if(l<nav.scrollLeft+8||r>nav.scrollLeft+nav.clientWidth-8)nav.scrollTo({left:Math.max(0,l-(nav.clientWidth-b.offsetWidth)/2),behavior:'smooth'})}
document.addEventListener('tabshow',()=>setTimeout(showActiveTab,60));

const hb=$('button[data-tab="home"]',nav);if(hb)hb.addEventListener('click',()=>{VIEW='home'},true);
/* ---------- Routing: tab changes, hash links and the browser's back button ---------- */
document.addEventListener('tabshow',e=>{
  const id=e.detail||'';
  if(id==='home'){render();pushStack('home:'+VIEW);if(VIEW!=='home'){const h='#'+VIEW;if(location.hash!==h)try{history.replaceState(null,'',h)}catch(x){}}}
  else{pushStack(id);record(pageKey(id),pageLabel(id),id.startsWith('r-')?'r:'+id.slice(2):'tab:'+id)}
  paintCrumbs();
});
function route(h){
  h=(h||'').replace(/^#/,'');if(!h)return;
  if(h==='generator')h='ask';
  if(h==='home'||/^(hub|path)-/.test(h)||h==='review'||h==='practise'||h==='saved'){if(h==='home')h='home';
    if(VIEW!==h||activeId()!=='home')view(h);return}
  if(activeId()===h)return;
  if($('#tab-'+CSS.escape(h)))APP.show(h);
}
addEventListener('hashchange',()=>route(location.hash));
// first load: no hash -> Home (unless Home is hidden in Arrange); #home, #hub-*, #path-*, #review, #practise open their view
const h0=(window.RTR_HASH0||'').slice(1);
const homeHidden=()=>{const b=$('button[data-tab="home"]',nav);return b&&b.hidden};
if(/^(home|hub-|path-|review$|practise$|saved$)/.test(h0)){VIEW=h0==='home'?'home':h0;APP.show('home')}
else if(!h0&&homeHidden()){const f=$$('button[data-tab]',nav).find(b=>!b.hidden);if(f)APP.show(f.dataset.tab)}
if(activeId()==='home'){render();pushStack('home:'+VIEW);if(VIEW!=='home')try{history.replaceState(null,'','#'+VIEW)}catch(e){}}
paintCrumbs();

/* ---------- Listening: playlists for Home views (used by listen.js) ---------- */
function sp(s){return String(s||'').replace(/\s+/g,' ').trim()}
async function contentFor(k,deep){
  const [kind,...r]=k.split(':');const a=r.join(':');const x=info(k);const out=[];
  if(kind==='r'){const t=BYSLUG[a];if(!t)return out;out.push({label:'Research · '+t.short,text:t.title+'. '+t.summary});
    const p=t.parts.find(p=>p.items&&p.items.length);if(p)p.items.slice(0,deep?6:4).forEach((it,i)=>out.push({label:t.short+' · point '+(i+1),text:it.text,go:'r:'+a,elId:'rs-'+a+'-'+it.id}));return out}
  if(kind==='learn'){await loadLearn().catch(()=>{});const L=window.LEARN_DATA;out.push({label:'Learn · '+x.l,text:'Learn cards: '+x.l+'.'});if(L)L.cards.filter(c=>c.tp===a).slice(0,deep?5:3).forEach(c=>out.push({label:c.ti,text:c.ti+'. '+c.mv+' Try it: '+c.tr}));return out}
  if(kind==='cues'){out.push({label:'Body · '+a,text:'Body cues: '+a+'.'});(window.BO&&BO.cues||[]).filter(c=>c.r===a).slice(0,deep?12:8).forEach(c=>out.push({label:c.n,text:c.n+'. '+c.m}));return out}
  if(kind==='scroll'||kind==='talk'){const id=kind==='talk'?a:a.split(':')[1];const el=document.getElementById(id);out.push({label:x.l,text:x.l+'. '+(el&&window.RTR_LISTEN?RTR_LISTEN.textOf(el).slice(0,1600):''),go:k});return out}
  if(kind==='play'){const P=window.PLAY_UI;const s=a&&P&&P.scene(a);if(s){out.push({label:'Play · '+s.t,text:'Play a scene: '+s.t+'. '+s.who+'. '+s.moment.join(' ')+' Open it in Play to make your calls.',go:k})}else{out.push({label:'Play',text:'Play: everyday scenes to practise reading people. Read the moment, make four calls (their need, what changed, how they are doing, and what to say), then see which clues mattered.',go:k})}return out}
  if(kind==='tab'&&a==='cues'){out.push({label:'Body',text:'The Body section has over a hundred cues, sorted by region: eyes, face, neck and shoulders, arms and hands, torso, legs and feet, objects, and voice. Each one has a 3D figure, and many have real photos.'});return out}
  out.push({label:x.l,text:x.l+'. '+(x.m||'')});return out;
}
async function pathPlaylist(id){const m=D.path.find(x=>x.id===id);if(!m)return null;
  const items=[{label:'Level '+m.n+' · '+m.title,text:'Level '+m.n+'. '+m.title+'. '+m.sub+'. '+m.intro,go:'path:'+m.id,lsnK:'intro:'+m.id},{label:'Key ideas',text:'Key ideas. '+m.keys.join(' '),go:'path:'+m.id,lsnK:'keys:'+m.id}];
  for(const s of m.steps){items.push({label:s.t,text:'Step: '+s.t+'. '+s.why,go:'path:'+m.id,lsnK:s.k});(await contentFor(s.k,true)).slice(s.k.startsWith('r:')?0:1).forEach(i=>{i.lsnK=i.lsnK||(i.elId?'':s.k);items.push(i)})}
  if(m.id==='m7'){const w=thisWeek();items.push({label:'Practise this week',text:'This week’s practice: '+w.t+'. '+w.do+' Reflect: '+w.reflect})}
  return {id:'path:'+id,title:'Level '+m.n+' · '+m.title,items}}
async function hubPlaylist(id){const h=D.hubs.find(x=>x.id===id);if(!h)return null;
  const items=[{label:h.title,text:'Topic hub: '+h.title+'. '+h.intro,go:'hub:'+h.id}];
  for(const k of h.links){if(!info(k).ok)continue;(await contentFor(k,false)).forEach(i=>{i.lsnK=i.lsnK||k;items.push(i)})}
  return {id:'hub:'+id,title:'Hub · '+h.title,items}}
async function linkPlaylist(k){const x=info(k);if(!x.ok)return null;const items=(await contentFor(k,true)).map(i=>Object.assign({lsnK:k},i));return {id:'link:'+k,title:x.l,items}}
window.RTR_HOME_UI={go,linkPlaylist,view,isLearned:isL,setLearned:setL,isSaved,toggleSave,pathPlaylist,hubPlaylist,record,curKey,activeId,flash,
  homeViewId:()=>VIEW,areaOf:id=>(areaOf(id)||{}).name||''};
})();
