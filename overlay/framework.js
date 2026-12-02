/* Listening framework library. Data: framework-data.js (generated).
   Standalone page: videos open in place from YouTube, or on YouTube itself.
   This file is never read by Learn, Ask or the Hughes KB. */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TOPICS=[
  ['all','All'],
  ['gender','Gender-linked words'],
  ['job','Job and world cues'],
  ['age','Age and generation'],
  ['region','Region and background'],
  ['mood','Mood'],
  ['personality','Personality'],
  ['status','Confidence and status'],
  ['thinking','How they think'],
  ['needs','What they talk about'],
  ['pitch','Pitch'],
  ['volume','Volume'],
  ['melody','Melody'],
  ['pace','Pace and pauses'],
  ['baseline','Changes from their normal'],
  ['match','Voice and body together'],
  ['clusters','Putting it together']
];
const HOLISTIC=['age','region','mood','personality','status','thinking'];
const LINES=['gender','job','holistic','needs','pitch','volume','melody','pace','baseline','match','clusters'];
const LINE_HEAD={
  gender:'communication',job:'communication',holistic:'communication',needs:'communication',
  pitch:'behaviour',volume:'behaviour',melody:'behaviour',pace:'behaviour',baseline:'behaviour',
  match:'body',clusters:'profiling'
};
const WHO={hughes:'Chase Hughes',vve:'Vanessa Van Edwards',vg:'Vinh Giang'};
const TYPE={research:'Research',practitioner:'Practitioner',health:'Health guidance',media:'News & explainer',tool:'Tool or data'};
const FMT={video:'Video',written:'Written',interactive:'Interactive',code:'Code & data',point:'Evidence point'};
const FRANK={point:0,video:1,written:2,interactive:3,code:4};
const TEACH={hughes:0,vve:1,vg:2};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
let topic='all',person='all',heading='all',stream='both',fmt='any',q='',ready=false;

const items=()=>(window.FW_LIB&&window.FW_LIB.items)||[];
function rank(v){return [v.teacher?0:1,v.teacher?TEACH[v.teacher]:0,FRANK[v.fmt]??9]}
function sorted(a){return a.map((v,i)=>[v,i,rank(v)]).sort((x,y)=>{for(let k=0;k<3;k++){if(x[2][k]!==y[2][k])return x[2][k]-y[2][k]}return x[1]-y[1]}).map(x=>x[0])}
function pass(v){
  if(person!=='all'&&!(v.pc||[]).includes(person))return false;
  if(heading!=='all'&&v.heading!==heading)return false;
  if(stream!=='both'&&v.stream!==stream)return false;
  if(fmt!=='any'&&v.fmt!==fmt)return false;
  if(topic!=='all'&&!(v.topics||[]).includes(topic)&&v.primary!==topic)return false;
  if(q){const t=(v.title+' '+(v.get||'')+' '+(v.who||'')+' '+(v.outlet||'')).toLowerCase();if(!q.split(/\s+/).every(w=>t.includes(w)))return false}
  return true;
}
function badges(v){
  const b=[];
  b.push(v.stream==='main'?'<span class="ap-b ap-main">Mainstream</span>':'<span class="ap-b ap-non">Non-mainstream</span>');
  if(v.fmt==='point'&&v.strength)b.push(`<span class="ap-b ap-s-${esc(v.strength)}">${esc(v.strength[0].toUpperCase()+v.strength.slice(1))}</span>`);
  if(v.fmt!=='point')b.push(v.teacher?`<span class="ap-b ap-teach">Teacher · ${esc(WHO[v.teacher]||v.teacher)}</span>`:'<span class="ap-b ap-out">Outside source</span>');
  if(v.type&&v.fmt!=='point')b.push(`<span class="ap-b ap-type">${esc(TYPE[v.type]||v.type)}</span>`);
  if(v.fmt!=='video'&&v.fmt!=='point')b.push(`<span class="ap-b ap-type">${esc(FMT[v.fmt])}</span>`);
  if(v.care)b.push('<span class="ap-b ap-care">When to suggest a GP / be concerned</span>');
  return `<div class="vtags ap-tags">${b.join('')}</div>`;
}
function meta(v){
  const bits=[];
  if(v.fmt!=='video'&&v.fmt!=='point')bits.push(FMT[v.fmt]);
  if(v.who)bits.push(v.who);if(v.outlet)bits.push(v.outlet);
  if(v.date){const [y,m]=String(v.date).split('-');bits.push(m?MON[+m-1]+' '+y:y)}
  return bits.join(' · ');
}
const warn=v=>v.note?`<p class="ap-warn${v.care?' ap-care-note':''}">${v.care?'':'⚠︎ '}${esc(v.note)}</p>`:'';
function card(v){
  if(v.fmt==='point'){
    const src=(v.sources||[]).map(s=>`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)} ↗</a>`).join('');
    return `<article class="vcard ap-card ap-point${v.care?' is-care':''}" id="fw-${esc(v.id)}"><div class="vbody">
      <div class="vsrc">${v.care?'When to suggest a GP / be concerned':'If you hear…'}</div>
      <h3>${esc(v.title)}</h3><p class="vsum">${esc(v.get)}</p>${warn(v)}
      ${badges(v)}<div class="ap-src">${src}</div>${v.rtr?`<a class="vext rs-back" href="index.html#r-${esc(v.rtr)}">Read more in Research · ${esc(v.rtrLabel||v.rtr)} →</a>`:''}</div></article>`;
  }
  const href=v.kind==='yt'?'https://www.youtube.com/watch?v='+encodeURIComponent(v.id):v.url;
  let media='';
  if(v.kind==='yt'){
    media=`<div class="vframe" data-yt="${esc(v.id)}">
      <img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="Thumbnail: ${esc(v.title)}" onerror="this.parentNode.classList.add('noimg');this.remove()">
      <button class="vplay" type="button" aria-label="Play ${esc(v.title)}"><span>▶</span></button>
      <span class="vdur">${esc(v.dur||'')}</span></div>`;
  }else if(v.fmt==='code'||v.fmt==='interactive'){
    media=`<a class="ap-web" href="${esc(v.url)}" target="_blank" rel="noopener" aria-label="Open ${esc(v.title)}"><span class="ap-webic">${v.fmt==='interactive'?'◉':'</>'}</span><span class="ap-webt">${v.fmt==='interactive'?'Try it':'Code & data'}</span></a>`;
  }
  const label=v.kind==='yt'?'Open on YouTube ↗':v.fmt==='code'?'Open on '+esc(v.host||'the web')+' ↗':'Read on '+esc(v.host||'the web')+' ↗';
  return `<article class="vcard ap-card${media?'':' ap-text'}" id="fw-${esc(v.id)}">${media}
    <div class="vbody">
      <div class="vsrc">${esc(meta(v))}</div>
      <h3>${esc(v.title)}</h3>
      <p class="vsum">${esc(v.get)}</p>${warn(v)}
      ${badges(v)}
      <a class="vext" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>
    </div></article>`;
}
function lineOf(v){return HOLISTIC.includes(v.primary)?'holistic':v.primary}
function filteredOn(){return topic!=='all'||heading!=='all'||stream!=='both'||fmt!=='any'||!!q}

function render(){
  if(!ready)return;
  const all=items(), shown=sorted(all.filter(pass));
  const pb=$('#fwPeople'),PL=(window.FW_LIB.people||[]);
  if(pb){const sv=person;person='all';const base=all.filter(pass);person=sv;
    const cnt=k=>k==='all'?base.length:base.filter(v=>(v.pc||[]).includes(k)).length;const mn=k=>{const L=base.filter(v=>(v.pc||[]).includes(k));const m=L.filter(v=>v.stream==='main').length;return ` <span class="wmn">${m} Mainstream · ${L.length-m} Non-mainstream</span>`};
    pb.innerHTML=[{k:'all',l:'Everyone'}].concat(PL).filter(c=>c.k==='all'||cnt(c.k)||c.k===person).map(c=>`<button type="button" class="${c.k===person?'on':''}" data-fw-p="${esc(c.k)}" title="${esc(c.d||'')}">${esc(c.l)} <span class="apn">${cnt(c.k)}</span></button>`).join('');
    const pd=PL.find(c=>c.k===person),h=$('#fwPHint');if(h){h.hidden=!pd;h.innerHTML=pd?`<b>${esc(pd.l)}:</b> ${esc(pd.d)}`+mn(pd.k):''}}
  const topicBar=$('#fwTopics');
  if(topicBar){
    topicBar.innerHTML=TOPICS.map(([k,l])=>{
      const n=k==='all'?shown.length:shown.filter(v=>(v.topics||[]).includes(k)||v.primary===k).length;
      return `<button type="button" class="${k===topic?'on':''}" data-fw-t="${k}" ${n?'':'data-empty="1'}">${esc(l)} <span class="apn">${n}</span></button>`;
    }).join('');
  }
  const countEl=$('#fwCount');
  if(countEl)countEl.textContent=shown.length+(shown.length===1?' item':' items')+' in the library';
  const off=$('#fwOffline');if(off)off.hidden=navigator.onLine!==false;

  const used=new Set();
  const byLine={};
  LINES.forEach(line=>byLine[line]=[]);

  // When a topic chip is on, put matching items under that topic's line
  // (so a paper tagged gender + thinking shows under Gender-linked words).
  // Otherwise each item appears once, under its primary line.
  if(topic!=='all'){
    const line=HOLISTIC.includes(topic)?'holistic':topic;
    if(byLine[line]) shown.forEach(v=>byLine[line].push(v));
  }else{
    shown.forEach(v=>{
      const line=lineOf(v);
      if(byLine[line]&&!used.has(v.id)){byLine[line].push(v);used.add(v.id)}
    });
  }

  LINES.forEach(line=>{
    const box=$('#fw-lib-'+line);
    const block=box&&(box.closest('.fw-block')||box.previousElementSibling);
    if(!box)return;
    const list=sorted(byLine[line]||[]);
    if(line==='holistic'){
      const subs=topic!=='all'&&HOLISTIC.includes(topic)?[topic]:HOLISTIC;
      const blocks=[];
      const seen=new Set();
      subs.forEach(sub=>{
        const name=TOPICS.find(t=>t[0]===sub)[1];
        const unique=sorted(list.filter(v=>{
          if(seen.has(v.id))return false;
          if(topic!=='all') return v.primary===sub || (v.topics||[]).includes(sub);
          return v.primary===sub;
        }));
        unique.forEach(v=>seen.add(v.id));
        if(unique.length)blocks.push(`<h4 class="fw-sub">${esc(name)} <span class="count">${unique.length}</span></h4>`+unique.map(card).join(''));
      });
      box.innerHTML=blocks.length?blocks.join(''):(filteredOn()?'<p class="caveat fw-empty">Nothing in the library matches these filters for this line.</p>':'');
    }else{
      box.innerHTML=list.length?`<p class="fw-lib-count">${list.length} in the library</p>`+list.map(card).join(''):(filteredOn()?'<p class="caveat fw-empty">Nothing in the library matches these filters for this line.</p>':'');
    }
  });

  // Show or hide blocks and section headings to match the active filters.
  // Original framework text stays on the page when nothing is filtered.
  // A chosen heading or topic shows only matching lines; empty lines are
  // hidden unless that line is the one being viewed and nothing matches.
  $$('.fw-block').forEach(el=>{
    const line=el.dataset.line;
    const head=el.dataset.heading;
    const n=(byLine[line]||[]).length;
    const headOk=heading==='all'||head===heading;
    const topicOk=topic==='all'||line===topic||(line==='holistic'&&HOLISTIC.includes(topic));
    let visible;
    if(heading==='all'&&topic==='all'){
      visible = !filteredOn() || n>0;
    }else{
      visible = headOk && topicOk && (n>0 || (topic!=='all' && (line===topic || (line==='holistic'&&HOLISTIC.includes(topic)))));
    }
    el.hidden=!visible;
  });
  $$('h2.sec[data-heading]').forEach(h=>{
    const hd=h.dataset.heading;
    const any=$$('.fw-block[data-heading="'+hd+'"]').some(el=>!el.hidden);
    h.hidden=!any;
  });

  const g=$('#fwGaps');
  if(g&&window.FW_LIB&&window.FW_LIB.gaps){
    g.innerHTML='<summary>Gaps in the evidence <span class="count">'+window.FW_LIB.gaps.length+'</span></summary><ul>'+window.FW_LIB.gaps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  }
}
function play(frame,id){
  frame.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="YouTube video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
}
function init(){
  if(!$('#fwLibBar'))return;
  ready=true;
  $('#fwPeople')&&$('#fwPeople').addEventListener('click',ev=>{const b=ev.target.closest('button[data-fw-p]');if(!b)return;person=b.dataset.fwP;render()});
  $('#fwTopics')&&$('#fwTopics').addEventListener('click',ev=>{
    const b=ev.target.closest('button[data-fw-t]');if(!b)return;
    topic=b.dataset.fwT;render();
  });
  const sel=(id,f)=>{const el=$(id);if(el)el.addEventListener('change',e=>{f(e.target.value);render()})};
  sel('#fwHeading',v=>heading=v);
  sel('#fwStream',v=>stream=v);
  sel('#fwFmt',v=>fmt=v);
  const search=$('#fwSearch');
  if(search)search.addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();render()});
  try{const q0=new URLSearchParams(location.search).get('q');if(q0&&search){search.value=q0;q=q0.trim().toLowerCase()}}catch(e){}   // ?q= deep link (Research “Where else this lives”)
  document.addEventListener('click',ev=>{
    const btn=ev.target.closest('.vplay');if(!btn)return;
    const frame=btn.closest('[data-yt]');if(!frame)return;
    ev.preventDefault();play(frame,frame.dataset.yt);
  });
  window.addEventListener('online',render);
  window.addEventListener('offline',render);
  render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
