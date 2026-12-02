/* Watch > Appearance & movement: a third view on the Watch tab.
   Video cards reuse the Watch card markup, so ui.js plays them. Data: watch/appearance-data.js (generated). */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TOPICS=[['all','All'],['cr','Clothes research'],['talks','Talks'],['clothes','Clothes'],['acc','Accessories'],['hair','Hair & grooming'],['ink','Tattoos & piercings'],['shoes','Shoes'],['posture','Posture'],['walk','Walk'],['gaze','Gaze'],['body','Body language'],['mind','Mind & behaviour'],['smell','Smell'],['colour','Colour'],['impressions','First impressions'],['face','Face reading']];
const HEAD=Object.fromEntries(TOPICS.filter(t=>t[0]!=='all'&&t[0]!=='cr'));
const WHO={hughes:'Chase Hughes',vve:'Vanessa Van Edwards',vg:'Vinh Giang'};
const TYPE={research:'Research',practitioner:'Practitioner',health:'Health guidance',media:'News & explainer',tool:'Tool or data'};
const FMT={video:'Video',written:'Written',interactive:'Interactive',code:'Code & data',point:'Evidence point'};
const FRANK={point:0,video:1,written:2,interactive:3,code:4};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const TEACH={hughes:0,vve:1,vg:2};
const PER=6;
let topic='all',person='all',stream='both',fmt='any',kind='any',q='',ready=false,loading=null;
function load(){
  if(ready)return Promise.resolve();if(loading)return loading;
  loading=new Promise((res,rej)=>{if(window.WATCH_AP)return res();const s=document.createElement('script');s.src='watch/appearance-data.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})
    .then(()=>{ready=true;render()}).catch(()=>{loading=null;$('#apList').innerHTML='<p class="caveat">Couldn’t load this list. Check your connection and reopen this tab.</p>'});
  return loading;
}
const items=()=>(window.WATCH_AP&&window.WATCH_AP.items)||[];
// Hughes first, then Vanessa, then Vinh, then everyone else; evidence points before videos, then written, interactive, code
function rank(v){return [v.teacher?0:1,v.teacher?TEACH[v.teacher]:0,v.teacher?0:FRANK[v.fmt]]}
function sorted(a){return a.map((v,i)=>[v,i,rank(v)]).sort((x,y)=>{for(let k=0;k<3;k++){if(x[2][k]!==y[2][k])return x[2][k]-y[2][k]}return x[1]-y[1]}).map(x=>x[0])}
function pass(v){
  if(person!=='all'&&!(v.pc||[]).includes(person))return false;
  if(stream!=='both'&&v.stream!==stream)return false;
  if(fmt!=='any'&&v.fmt!==fmt)return false;
  if(kind==='teachers'&&!v.teacher)return false;
  if(kind==='outside'&&v.teacher)return false;
  if(kind==='research'&&v.type!=='research')return false;
  if(kind==='practitioner'&&v.type!=='practitioner')return false;
  if(kind==='health'&&!v.care&&v.type!=='health')return false;
  if(q){const t=(v.title+' '+(v.get||'')+' '+(v.who||'')+' '+(v.outlet||'')).toLowerCase();if(!q.split(/\s+/).every(w=>t.includes(w)))return false}
  return true;
}
function badges(v){
  const b=[];
  b.push(v.stream==='main'?'<span class="ap-b ap-main">Mainstream</span>':'<span class="ap-b ap-non">Non-mainstream</span>');
  if(v.fmt==='point'&&v.strength==='none')b.push('<span class="ap-b ap-s-none">No study found</span>');
  else if(v.fmt==='point'&&v.strength)b.push(`<span class="ap-b ap-s-${esc(v.strength)}">${esc(v.strength[0].toUpperCase()+v.strength.slice(1))}</span>`);
  if(v.fmt==='point'&&!v.strength)b.push('<span class="ap-b ap-s-none">Not rated</span>');
  if(v.fmt!=='point')b.push(v.teacher?`<span class="ap-b ap-teach">Teacher · ${esc(WHO[v.teacher])}</span>`:'<span class="ap-b ap-out">Outside source</span>');
  if(v.type&&v.fmt!=='point')b.push(`<span class="ap-b ap-type">${esc(TYPE[v.type]||v.type)}</span>`);
  if(v.fmt!=='video'&&v.fmt!=='point')b.push(`<span class="ap-b ap-type">${esc(FMT[v.fmt])}</span>`);
  if(v.care)b.push('<span class="ap-b ap-care">When to suggest a GP / be concerned</span>');
  return `<div class="vtags ap-tags">${b.join('')}</div>`;
}
function meta(v){
  const bits=[];
  if(v.fmt!=='video'&&v.fmt!=='point')bits.push(FMT[v.fmt]);
  if(v.who)bits.push(v.who);if(v.outlet)bits.push(v.outlet);
  if(v.date){const [y,m]=v.date.split('-');bits.push(m?MON[+m-1]+' '+y:y)}
  return bits.join(' · ');
}
const warn=v=>v.note?`<p class="ap-warn${v.care?' ap-care-note':''}">${v.care?'':'⚠︎ '}${esc(v.note)}</p>`:'';
function card(v){
  if(v.fmt==='point'){
    const src=v.sources.map(s=>`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)} ↗</a>`).join('');
    return `<article class="vcard ap-card ap-point${v.care?' is-care':''}" id="ap-${esc(v.id)}"><div class="vbody">
      <div class="vsrc">${v.care?'When to suggest a GP / be concerned':'If you see…'}</div>
      <h3>${esc(v.title)}</h3><p class="vsum">${esc(v.get)}</p>${warn(v)}
      ${badges(v)}<div class="ap-src">${src}</div>${v.rtr?`<a class="vext rs-back" href="#r-${esc(v.rtr)}" data-goto="r-${esc(v.rtr)}">Read more in Research · ${esc(v.rtrLabel||v.rtr)} →</a>`:''}</div></article>`;
  }
  const href=v.kind==='yt'?'https://www.youtube.com/watch?v='+v.id:v.url;
  let media='';
  if(v.kind==='yt'){
    media=`<div class="vframe" data-yt="${esc(v.id)}">
      <img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="Thumbnail: ${esc(v.title)}" onerror="this.parentNode.classList.add('noimg');this.remove()">
      <button class="vplay" data-seek="0" aria-label="Play ${esc(v.title)}"><span>▶</span></button>
      <span class="vdur">${esc(v.dur)}</span></div>`;
  }else if(v.id==='bbc'||v.id==='cnn'){
    media=`<a class="ap-web" href="${esc(v.url)}" target="_blank" rel="noopener" aria-label="Open ${esc(v.title)} on ${esc(v.host)}"><span class="ap-webic">↗</span><span class="ap-webt">Opens on ${esc(v.host)}</span></a>`;
  }else if(v.fmt==='interactive'){
    media=`<a class="ap-web" href="${esc(v.url)}" target="_blank" rel="noopener" aria-label="Open ${esc(v.title)}"><span class="ap-webic">◉</span><span class="ap-webt">Try it</span></a>`;
  }
  const label=v.kind==='yt'?'Open on YouTube ↗':v.fmt==='interactive'?'Open the interactive ↗':v.fmt==='code'||v.fmt==='video'?'Open on '+esc(v.host)+' ↗':'Read on '+esc(v.host)+' ↗';
  return `<article class="vcard ap-card${media?'':' ap-text'}" id="ap-${esc(v.id)}">${media}
    <div class="vbody">
      <div class="vsrc">${esc(meta(v))}</div>
      <h3>${esc(v.title)}</h3>
      <p class="vsum">${esc(v.get)}</p>${warn(v)}
      ${badges(v)}
      <a class="vext" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>
    </div></article>`;
}

// ---- Clothes research: the research file's Part 1 points, in the file's own order ----
const CARE_NOTE={gp:'Worth suggesting a GP if you’re concerned. A prompt to ask kindly, never a diagnosis.',be:'Worth being concerned and following your safeguarding route if it fits. A prompt to ask kindly, never a verdict.'};
const research=()=>(window.WATCH_AP&&window.WATCH_AP.research)||null;
function rpass(p){
  if(person!=='all'&&!(p.pc||[]).includes(person))return false;
  if(stream!=='both'&&p.stream!==stream)return false;
  if(q){const t=(p.text+' '+p.sources.map(s=>s.t).join(' ')).toLowerCase();if(!q.split(/\s+/).every(w=>t.includes(w)))return false}
  return true;
}
function rcard(p){
  const b=[];
  b.push(p.stream==='main'?'<span class="ap-b ap-main">Mainstream</span>':'<span class="ap-b ap-non">Non-mainstream</span>');
  b.push(p.strength?`<span class="ap-b ap-s-${esc(p.strength)}">${esc(p.strength[0].toUpperCase()+p.strength.slice(1))}</span>`:'<span class="ap-b ap-s-none">'+(/no study/i.test(p.text)?'No study found':'Not rated')+'</span>');
  if(p.care)b.push('<span class="ap-b ap-care">When to suggest a GP / be concerned</span>');
  const src=p.sources.map(x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)} ↗</a>`).join('');
  return `<article class="vcard ap-card ap-point ap-rp${p.care?' is-care':''}" id="ap-${esc(p.id)}"><div class="vbody">
    ${p.care?'<div class="vsrc">When to suggest a GP / be concerned</div>':''}
    <p class="vsum ap-rtext">${esc(p.text)}</p>${p.care?`<p class="ap-warn ap-care-note">${esc(CARE_NOTE[p.care])}</p>`:''}
    <div class="vtags ap-tags">${b.join('')}</div>${src?`<div class="ap-src">${src}</div>`:''}</div></article>`;
}
function srcList(a){return '<ul class="ap-sl">'+a.map(x=>`<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)} ↗</a>${x.sub?` <span class="ap-sub">${esc(x.sub)}</span>`:''}</li>`).join('')+'</ul>'}
function renderResearch(){
  const R=research();if(!R)return {html:'<p class="caveat">Couldn’t load the clothes research. Reopen this tab.</p>',n:0};
  const secs=R.sections.map(s=>({id:s.id,title:s.title,ps:s.points.filter(rpass)}));
  const ext=R.extras.points.filter(rpass);
  const total=secs.reduce((a,s)=>a+s.ps.length,0);
  const nav='<div class="ap-jump" role="navigation" aria-label="Jump to a heading">'+secs.map(s=>s.ps.length?`<button data-ap-j="rs-${s.id}">${esc(s.title.split(',')[0])} <span class="apn">${s.ps.length}</span></button>`:'').join('')+'<button data-ap-j="rs-src">Sources &amp; gaps</button></div>';
  let h=`<p class="caveat ap-rintro">${esc(R.intro)}</p>`+nav;
  secs.forEach(s=>{if(!s.ps.length)return;
    h+=`<h3 class="ap-h" id="rs-${s.id}">${esc(s.title)} <span class="count">${s.ps.length}</span></h3>`+s.ps.map(rcard).join('');
    if(s.id==='related'){
      h+=`<p class="caveat ap-pointer">${esc(R.pointer.text)} `+R.pointer.topics.map(([k,l])=>`<button class="ghost ap-pl" data-ap-t="${k}">${esc(l)}</button>`).join('')+'</p>';
      if(ext.length)h+=`<h4 class="ap-h2">${esc(R.extras.title)} <span class="count">${ext.length}</span></h4>`+ext.map(rcard).join('');
    }
  });
  h+=`<h3 class="ap-h" id="rs-src">Sources and gaps</h3><div class="vcard ap-card"><div class="vbody"><p class="vsum">${esc(R.check)}</p>
    <h4 class="ap-h2">Gaps</h4><ul class="ap-gl">${R.gaps.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div></div>
    <details class="ap-legend ap-srcd"><summary>A. Journal articles and papers <span class="count">${R.srcA.length}</span></summary>${srcList(R.srcA)}</details>
    <details class="ap-legend ap-srcd"><summary>B. Web pages <span class="count">${R.srcB.length}</span></summary>${srcList(R.srcB)}</details>
    <details class="ap-legend ap-srcd"><summary>C. Extra sources from the earlier notes <span class="count">${R.srcC.length}</span></summary>${srcList(R.srcC)}</details>`;
  return {html:h,n:total+ext.length,total,ext:ext.length};
}
function render(){
  if(!ready)return;
  const all=items(),shown=all.filter(pass);
  const PL=(window.WATCH_AP.people||[]),pb=$('#apPeople');
  if(pb){const sv=person;person='all';const base=all.filter(pass);const R0=research();const rps=R0?R0.sections.flatMap(x=>x.points).concat(R0.extras.points).filter(rpass):[];person=sv;
    const pool=topic==='cr'?rps:base;const cnt=k=>k==='all'?pool.length:pool.filter(v=>(v.pc||[]).includes(k)).length;const mn=k=>{const L=pool.filter(v=>(v.pc||[]).includes(k));const m=L.filter(v=>v.stream==='main').length;return ` <span class="wmn">${m} Mainstream · ${L.length-m} Non-mainstream</span>`};
    pb.innerHTML=[{k:'all',l:'Everyone'}].concat(PL).filter(c=>c.k==='all'||cnt(c.k)||c.k===person).map(c=>`<button class="${c.k===person?'on':''}" data-ap-p="${esc(c.k)}" title="${esc(c.d||'')}">${esc(c.l)} <span class="apn">${cnt(c.k)}</span></button>`).join('');
    const pd=PL.find(c=>c.k===person),h=$('#apPHint');if(h){h.hidden=!pd;h.innerHTML=pd?`<b>${esc(pd.l)}:</b> ${esc(pd.d)}`+mn(pd.k):''}}
  $('#apTopics').innerHTML=TOPICS.map(([k,l])=>{const R=research(),n=k==='all'?shown.length:k==='cr'?(R?R.sections.reduce((a,x)=>a+x.points.filter(rpass).length,0)+R.extras.points.filter(rpass).length:0):shown.filter(v=>v.topics.includes(k)).length;return `<button class="${k===topic?'on':''}${k==='cr'?' ap-chip-cr':''}" data-ap-t="${k}" ${n?'':'data-empty="1"'}>${l} <span class="apn">${n}</span></button>`}).join('');
  const body=[];let total=0,crInfo=null;
  const pane=$('#apPane');if(pane)pane.classList.toggle('cr-on',topic==='cr');
  if(topic==='cr'){const r=renderResearch();body.push(r.html);total=r.n;crInfo=r}
  else if(topic==='all'){
    Object.keys(HEAD).forEach(k=>{const vs=sorted(shown.filter(v=>v.primary===k));if(!vs.length)return;total+=vs.length;
      body.push(`<h3 class="ap-h">${HEAD[k]} <span class="count">${vs.length}</span></h3>`+vs.slice(0,PER).map(card).join('')+(vs.length>PER?`<button class="ghost ap-more" data-ap-t="${k}">Show all ${vs.length} in ${HEAD[k]}</button>`:''));
    });
  }else{
    const vs=sorted(shown.filter(v=>v.topics.includes(topic)));total=vs.length;body.push(vs.map(card).join(''));
  }
  $('#apCount').textContent=topic==='cr'?crInfo.total+(crInfo.total===1?' point':' points')+' in file order'+(crInfo.ext?' · '+crInfo.ext+' from earlier notes':''):total+(total===1?' item':' items');
  $('#apList').innerHTML=(total||topic==='cr')?body.join(''):'<p class="caveat">Nothing matches those filters. Try “Both” for mainstream and non-mainstream, or clear the search.</p>';
  const off=$('#apOffline');if(off)off.hidden=navigator.onLine!==false;
  const g=$('#apGaps');if(g&&window.WATCH_AP&&window.WATCH_AP.gaps)g.innerHTML='<summary>Gaps in the evidence <span class="count">'+window.WATCH_AP.gaps.length+'</span></summary><ul>'+window.WATCH_AP.gaps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
}
function setOn(on){
  const root=$('#tab-watch'),seg=$('#watchSeg');if(!root||!seg)return;
  root.classList.toggle('ap-on',on);seg.classList.toggle('ap',on);
  const b=seg.querySelector('[data-ap]');b.classList.toggle('on',on);b.setAttribute('aria-selected',on);
  if(on){seg.querySelectorAll('[data-g]').forEach(x=>x.setAttribute('aria-selected','false'));load()}
}
function init(){
  const root=$('#tab-watch');if(!root||!$('#apPane'))return;
  root.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.ap!=null){setOn(true);return}
    if(b.dataset.g){setOn(false);return}          // ui.js handles the Hughes / Other analysts switch itself
    if(b.dataset.apJ){const e=document.getElementById(b.dataset.apJ);if(e)e.scrollIntoView({behavior:'smooth',block:'start'});return}
    if(b.dataset.apP){person=b.dataset.apP;render();return}
    if(b.dataset.apT){topic=b.dataset.apT;render();if(b.classList.contains('ap-more'))$('#apTopics').scrollIntoView({block:'nearest'});return}
  });
  const sel=(id,f)=>$(id).addEventListener('change',e=>{f(e.target.value);render()});
  sel('#apStream',v=>stream=v);sel('#apFmt',v=>fmt=v);sel('#apKind',v=>kind=v);
  $('#apSearch').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();render()});
  try{if(new URLSearchParams(location.search).get('view')==='clothes-research'&&location.hash==='#watch'){topic='cr';setOn(true)}}catch(e){}
  window.addEventListener('online',render);window.addEventListener('offline',render);
}
window.WATCH_AP_UI={load};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
