/* Read the Room · Visual layer. Each area and research topic opens with its title, then a picture-led lead:
   a picture (or a clean code-drawn diagram of the topic's idea), key points, and a quick check.
   The generic voice card ("The point" / Say it better) sits below the lead.
   Longer intros fold into expandable sections without removing anything; folded text stays inside <details>,
   which search and Listen already open.
   Future research topics get a lead automatically, with key points built from the topic's own summary.
   Left plain on purpose: the Generator (#tab-ask), so the Hughes-only and Blend modes stay separate and unmixed.
   No lead above an open Watch & listen clip or an open written scene. */
(function(){
'use strict';
const V=window.RTR_SITE_VISUAL; if(!V) return;
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FW=document.body.classList.contains('fw-page');
const IMG=f=>/\//.test(f)?f:'visual/img/'+f+'.webp';
const PLAIN={ask:'Generator: left plain so the Hughes-only and Blend modes stay separate and unmixed.'};
let busy=false;

/* ---------- credits ---------- */
function creditOf(d){
  if(d.created) return null;
  if(d.credit) return d.credit;
  return V.credits[d.img]||null;
}
function badge(d){
  if(d.created) return '<span class="vs-badge">Created scene</span>';
  const c=creditOf(d);
  let h='<span class="vs-badge vs-real">Real photo</span>';
  if(c) h+='<span class="vs-credit">Photo: '+(c.src?'<a href="'+esc(c.src)+'" target="_blank" rel="noopener">'+esc(c.by)+'</a>':esc(c.by))+' · '+(c.licUrl?'<a href="'+esc(c.licUrl)+'" target="_blank" rel="noopener">'+esc(c.lic)+'</a>':esc(c.lic))+'</span>';
  return h;
}

/* ---------- code-drawn diagrams (no invented data: each shows the topic's own idea) ---------- */
function diagram(kind){
  const box=(x,y,w,h,fill,stroke)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
  const t=(x,y,s,o)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(o&&o.a||'middle')+'" font-size="'+(o&&o.s||15)+'" font-weight="'+(o&&o.w||600)+'" fill="'+(o&&o.c||'#2b2826')+'">'+(o&&o.i?'<tspan font-style="italic">':'')+esc(s)+(o&&o.i?'</tspan>':'')+'</text>';
  const open=(label,h)=>'<svg class="vs-dg" viewBox="0 0 640 360" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="vsgrain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#d6c49f" opacity=".55"/></pattern></defs><rect width="640" height="360" fill="#f1e5cc"/><rect width="640" height="360" fill="url(#vsgrain)"/><rect x="7" y="7" width="626" height="346" fill="none" stroke="#f1e5cc" stroke-width="14"/>'+h+'</svg>';
  if(kind==='reread'){
    const RR=V.rereadDiagram;
      let h='<div class="rr-dg"><h3 data-rr-title>'+esc(RR.learn.title)+'</h3><div class="rr-modes" role="group" aria-label="Choose what is being read"><button type="button" data-rr-mode="learn" aria-pressed="true">Studying a text</button><button type="button" data-rr-mode="message" aria-pressed="false">Reading a message</button></div>';
      h+='<div class="rr-steps" role="group" aria-label="Choose a reading step">'+RR.learn.steps.map((s,i)=>'<button type="button" data-rr-step="'+i+'" aria-pressed="'+(i===0?'true':'false')+'"><span class="rr-num">'+(i+1)+'</span><span data-rr-label>'+esc(s.b)+'</span></button>').join('')+'</div>';
      h+='<div class="rr-scene"><svg viewBox="0 0 120 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g data-rr-book><path d="M10 27 Q34 17 59 29 Q84 17 110 27 V84 Q84 74 59 87 Q34 74 10 84Z" fill="#22304a"/><path d="M15 21 Q37 14 59 26 Q82 14 105 21 V77 Q82 70 59 81 Q37 70 15 77Z" fill="#fbf5e7" stroke="#22304a" stroke-width="2"/><path d="M59 26 V81" stroke="#22304a" stroke-width="2"/><path d="M24 34H49 M24 44H49 M24 54H49 M24 64H43 M69 34H95 M69 44H95 M69 54H95 M69 64H88" stroke="#8a816e" stroke-width="2.5" stroke-linecap="round"/><path d="M24 34H49" stroke="#b85c3e" stroke-width="3" stroke-linecap="round"/></g><g data-rr-message style="display:none"><path d="M12 15H91 Q101 15 101 25V55 Q101 65 91 65H35L20 77V65H12Q4 65 4 55V25Q4 15 12 15Z" fill="#fbf5e7" stroke="#22304a" stroke-width="2"/><path d="M17 33H84 M17 47H65" stroke="#8a816e" stroke-width="3" stroke-linecap="round"/><path d="M49 71H108Q115 71 115 78V87Q115 94 108 94H98V99L87 94H49Q42 94 42 87V78Q42 71 49 71Z" fill="#a9b49a" stroke="#22304a" stroke-width="2"/></g></svg><div class="rr-dots" aria-hidden="true"><span class="on"></span><span></span><span></span><span></span></div></div>';
      const s=RR.learn.steps[0];
      h+='<div class="rr-detail" aria-live="polite"><h4 data-rr-h>'+esc(s.h)+'</h4><p data-rr-p>'+esc(s.p)+'</p><p class="rr-foot" data-rr-f>'+esc(s.f)+'</p></div><p class="rr-hint">Tap a step to see what it can add.</p></div>';
      return h;
    }

  if(kind==='speech'){
    // lisp: the sound is one part of how someone speaks; the person is everything else
    let h=t(320,44,'Listen to the person, not the sound',{s:20,w:700});
    h+='<circle cx="200" cy="200" r="118" fill="#dfe3e6" stroke="#22304a" stroke-width="2"/>';
    h+='<circle cx="200" cy="200" r="40" fill="#efd9b0" stroke="#b85c3e" stroke-width="2"/>';
    h+=t(200,206,'lisp',{s:16,w:700,c:'#7a3b24'});
    h+=t(200,128,'How they speak',{s:15,c:'#22304a'});
    h+='<path d="M318 200 H372" stroke="#7a8a6e" stroke-width="2.5" marker-end="url(#vsa)"/>';
    h+='<defs><marker id="vsa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#7a8a6e"/></marker></defs>';
    h+=box(380,110,230,180,'#f8f1e0','#d2c2a2');
    h+=t(495,146,'What to listen for',{s:16,w:700});
    ['What they care about','What they have done','How they treat people'].forEach((s,i)=>{h+='<circle cx="404" cy="'+(180+i*36)+'" r="5" fill="#7a8a6e"/>'+t(418,185+i*36,s,{a:'start',s:15,w:500})});
    h+=t(320,344,'A lisp is part of someone\'s baseline, not a cue to their character.',{s:14,w:500,c:'#4a453f'});
    return open('Diagram: a lisp is one small part of how someone speaks; listen to the person',h);
  }
  if(kind==='background'){
    // parents: what leans on genes, what leans on learning, what is a mix (from the topic summary)
    let h=t(320,42,'What children take from their parents',{s:20,w:700});
    const cols=[['Leans on genes',['Faces','Height','Voice pitch'],'#22304a','#dfe3e6'],['Leans on learning',['Accent','Ways of speaking','Everyday habits'],'#a87c2c','#f2e2bd'],['A mix of both',['Personality','Temperament','Own experience'],'#5f7356','#e5e8da']];
    cols.forEach((c,i)=>{const x=24+i*204;h+=box(x,66,188,236,c[3],c[2]);h+=t(x+94,98,c[0],{s:16,w:700,c:c[2]});
      c[1].forEach((s,j)=>{h+=box(x+16,116+j*58,156,44,'#f8f1e0','#f8f1e0');h+=t(x+94,144+j*58,s,{s:15,w:500})});});
    h+=t(320,338,'Background, not destiny. Each person\'s own experience counts too.',{s:14,w:500,c:'#4a453f'});
    return open('Diagram: looks, voice pitch and height lean on genes; accent and habits lean on learning; personality is a mix',h);
  }
  if(kind==='words'){
    // words: small function words as prompts to ask about
    let h=t(320,42,'Small words, small signals',{s:20,w:700});
    const ws=[['I','attention on myself'],['we','attention on the group'],['you','attention on you'],['but','a turn in the point'],['maybe','a hedge, less sure']];
    ws.forEach((w,i)=>{const x=22+i*122;h+=box(x,76,108,150,'#f8f1e0','#d2c2a2');h+=t(x+54,146,w[0],{s:40,w:700,c:'#22304a',i:true});
      const parts=w[1].split(' ');const mid=Math.ceil(parts.length/2);
      h+=t(x+54,262,parts.slice(0,mid).join(' '),{s:13,w:500,c:'#4a453f'})+t(x+54,280,parts.slice(mid).join(' '),{s:13,w:500,c:'#4a453f'});});
    h+=t(320,326,'Across many people these carry small signals. In one conversation, they are prompts to listen,',{s:14,w:500,c:'#4a453f'});
    h+=t(320,346,'never proof.',{s:14,w:500,c:'#4a453f'});
    return open('Diagram: small words like I, we, you, but and maybe, each a prompt to listen',h);
  }
  if(kind==='voice'||kind==='prosody'){
    // voice: compare with their usual voice. prosody: how a line is said.
    const pros=kind==='prosody';
    let h=t(320,42,pros?'The same words, said differently':'Compare with their usual voice',{s:20,w:700});
    const wave=(y,amp,col,freq,dash)=>{
      let p='M40 '+y;for(let x=40;x<=600;x+=6){const e=Math.sin((x-40)/600*Math.PI);p+=' L'+x+' '+(y+Math.sin(x/freq)*amp*e).toFixed(1)}
      return '<path d="'+p+'" fill="none" stroke="'+col+'" stroke-width="3" stroke-linecap="round"'+(dash?' stroke-dasharray="7 6"':'')+'/>';
    };
    if(!pros){
      h+=wave(140,34,'#22304a',14)+wave(250,52,'#b85c3e',9,true);
      h+=t(48,104,'Their usual voice',{a:'start',s:15,c:'#22304a'});
      h+=t(48,318,'How they sound now',{a:'start',s:15,c:'#9a4c32'});
      h+=t(592,318,'A change is a prompt to ask, not a verdict.',{a:'end',s:14,w:500,c:'#4a453f'});
    } else {
      const line=(x0,y0,x1,y1,col)=>'<path d="M'+x0+' '+y0+' Q'+((x0+x1)/2)+' '+(y0+ (y1-y0)*0.2)+' '+x1+' '+y1+'" fill="none" stroke="'+col+'" stroke-width="4" stroke-linecap="round"/>';
      h+=box(30,70,280,230,'#f8f1e0','#d2c2a2')+box(330,70,280,230,'#f8f1e0','#d2c2a2');
      h+=t(170,104,'Falling ending',{s:16,w:700,c:'#22304a'})+line(80,150,260,215,'#22304a');
      h+=t(170,262,'Sounds settled and sure',{s:14,w:500,c:'#4a453f'});
      h+=t(470,104,'Rising ending',{s:16,w:700,c:'#a87c2c'})+line(380,215,560,150,'#c99a3e');
      h+=t(470,262,'Can sound like a question',{s:14,w:500,c:'#4a453f'});
      h+=t(320,338,'Listeners hear it this way on average. It is not a rule for every speaker.',{s:14,w:500,c:'#4a453f'});
    }
    return open(pros?'Diagram: a falling ending and a rising ending of the same line':'Diagram: a usual voice line compared with a changed voice line',h);
  }
  return '';
}

/* ---------- quick check ---------- */
/* two data shapes: [[text,1],...] or [text,text,correctIndex,text] */
function normOpts(opts){
  if(opts.every(o=>Array.isArray(o))) return opts;
  /* the number is the correct option's index, written just after it */
  const ok=opts.find(o=>typeof o==='number');
  return opts.filter(o=>typeof o==='string').map((t,i)=>[t,i===ok?1:0]);
}
function checkHTML(key,c){
  if(!c) return '';
  return '<div class="vs-check" data-vs-check="'+esc(key)+'"><p class="vs-cq"><span>Quick check</span>'+esc(c.q)+'</p><div class="vs-copts">'+
    normOpts(c.opts).map((o,i)=>'<button type="button" class="vs-copt" data-vs-opt="'+i+'"'+(o[1]?' data-ok="1"':'')+'>'+esc(o[0])+'</button>').join('')+'</div><p class="vs-cwhy" hidden>'+esc(c.why||'')+'</p></div>';
}

/* ---------- leads ---------- */
function leadHTML(key,d){
  const jumps=(d.jumps||[]).map(([l,sel])=>'<button type="button" class="vs-jump" data-vs-jump="'+esc(sel)+'">'+esc(l)+' ›</button>').join('');
  const fig=d.diagram?'<figure class="vs-fig vs-figdg">'+diagram(d.diagram)+'<figcaption class="vs-cap vs-capdg"><span class="vs-badge">Drawn diagram</span></figcaption></figure>'
    :'<figure class="vs-fig"><img src="'+IMG(d.img)+'" alt="'+esc(d.alt||'People talking')+'" loading="lazy" decoding="async"><figcaption class="vs-cap">'+badge(d)+'</figcaption></figure>';
  return '<section class="vs-lead'+(d.diagram?' vs-hasdg':'')+'" data-vs="'+esc(key)+'" aria-label="Picture and key points">'+fig+
    '<div class="vs-side"><ul class="vs-keys">'+(d.keys||[]).map(k=>'<li>'+esc(k)+'</li>').join('')+'</ul>'+
    checkHTML(key,d.check)+
    (jumps?'<div class="vs-jumps">'+jumps+'</div>':'')+'</div>'+
    (d.nav?navHTML():'')+
    '</section>';
}
const NAV=[['say','Say','c-men'],['ask','Generator','c-pair'],['talk','Talk','c-cafe-women'],['profile','Profile','c-profile'],['cues','Body','photos/head-tilt-1.webp'],['people','People','r-reception'],['play','Play','c-feet'],['learn','Learn','r-conference'],['watch','Watch','c-bar'],['hands','Hands','hands/images/beats.jpg'],['research','Research','r-circle']];
function navHTML(){
  return '<div class="vs-nav" aria-label="Go to a part of the site">'+NAV.map(([id,l,img])=>'<button type="button" class="vs-navb" data-vs-go="'+id+'"><img src="'+IMG(img)+'" alt="" loading="lazy" decoding="async"><span>'+esc(l)+'</span></button>').join('')+'</div>';
}

/* ---------- learning path: a visual path with progress ---------- */
function pathHTML(){
  const D=window.HOME_DATA||window.RTR_HOME; const P=D&&D.path; if(!P) return '';
  let H={}; try{H=JSON.parse(localStorage.getItem('rtr.home.v1'))||{}}catch(e){}
  const L=H.learned||{};
  const done=m=>m.steps.filter(s=>L[s.k]).length;
  const total=P.reduce((a,m)=>a+m.steps.length,0), got=P.reduce((a,m)=>a+done(m),0);
  const cur=P.find(m=>done(m)<m.steps.length)||P[P.length-1];
  return '<ol class="vs-path" aria-label="Your learning path">'+P.map(m=>{
    const n=done(m), all=m.steps.length, cls=n===all?'done':m===cur?'cur':'';
    return '<li class="vs-step '+cls+'"><button type="button" data-vs-path="path-'+esc(m.id)+'" aria-label="Level '+m.n+': '+esc(m.title)+', '+n+' of '+all+' steps learned">'+
      '<span class="vs-sn">'+(n===all?'✓':m.n)+'</span><span class="vs-st"><b>'+esc(m.title)+'</b><small>'+n+'/'+all+'</small></span>'+
      '<i class="vs-sbar"><i style="width:'+Math.round(n/all*100)+'%"></i></i></button></li>';
  }).join('')+'</ol><p class="vs-pnote">'+got+' of '+total+' steps learned · tap a level to open it</p>';
}

/* ---------- framework: tappable stages ---------- */
function stagesHTML(){
  const hs=$$('main.fw h2.sec[data-heading]'); if(!hs.length) return '';
  return '<ol class="vs-stages" aria-label="Framework stages">'+hs.map((h,i)=>{
    const txt=h.textContent.trim(); const [a,b]=txt.split(/:\s(.+)/);
    const n=$$('main.fw .fw-block').length;
    return '<li><button type="button" data-vs-stage="'+esc(h.dataset.heading)+'"><span class="vs-stn">'+(i+1)+'</span><b>'+esc(a)+'</b>'+(b?'<small>'+esc(b)+'</small>':'')+'</button></li>';
  }).join('')+'</ol>';
}

/* ---------- research hub tiles ---------- */
const ICON={needs:'◎',people:'☺',body:'◉',voice:'♪',talk:'❝',read:'◈',care:'♡'};
function groupIcon(g){
  g=(g||'').toLowerCase();
  if(/need/.test(g))return 'needs'; if(/people/.test(g))return 'people'; if(/body|face/.test(g))return 'body';
  if(/voice|word/.test(g))return 'voice'; if(/conversation/.test(g))return 'talk'; if(/care/.test(g))return 'care'; return 'read';
}
function tilesFor(sec){
  $$('.rs-hubcard',sec).forEach(card=>{
    if($('.vs-tile',card)) return;
    const slug=card.dataset.slug; const d=V.research[slug]||V.researchFallback;
    const btn=$('.rs-hubopen',card); if(!btn) return;
    const tile=document.createElement('span'); tile.className='vs-tile'; tile.setAttribute('aria-hidden','true');
    if(d.diagram){tile.classList.add('vs-tile-dg','g-'+groupIcon(($('.rs-kicker',card)||{}).textContent));tile.innerHTML='<span>'+ICON[groupIcon(($('.rs-kicker',card)||{}).textContent)]+'</span><small>Diagram</small>';}
    else tile.innerHTML='<img src="'+IMG(d.img)+'" alt="" loading="lazy" decoding="async">'+(d.created?'':'<small class="vs-tile-real">Real photo</small>');
    btn.insertBefore(tile,btn.firstChild); card.classList.add('vs-tiled');
  });
}

/* ---------- fallback for future topics ---------- */
function fallbackFor(sec,slug){
  const base=Object.assign({},V.researchFallback);
  const tp=(window.RTR_RESEARCH||[]).find(t=>t.slug===slug);
  const txt=(tp&&tp.summary)||(($('.rs-head .rs-lede, .rs-head > p:not(.rs-kicker)',sec)||{}).textContent)||'';
  const ss=String(txt).replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(s=>s.length>12);
  const pick=ss.filter(s=>/short answer/i.test(s)).concat(ss.filter(s=>!/short answer/i.test(s)));
  const keys=[];
  pick.forEach(s=>{ if(keys.length>=3) return; s=s.replace(/^The short answer:\s*/i,''); if(s.length>150) s=s.slice(0,147).replace(/\s+\S*$/,'')+'…'; keys.push(s.charAt(0).toUpperCase()+s.slice(1)); });
  if(keys.length) base.keys=keys;
  if(!base.check&&keys.length) base.reveal=keys;
  return base;
}

/* ---------- folding ---------- */
function fold(p,label){
  if(!p||p.closest('details')||p.dataset.vsFolded) return;
  if((p.textContent||'').trim().length<110) return;
  const d=document.createElement('details'); d.className='vs-fold';
  d.innerHTML='<summary>'+esc(label||'More about this page')+'</summary>';
  p.parentNode.insertBefore(d,p); d.appendChild(p); p.dataset.vsFolded='1';
}

/* ---------- placement: title first, then lead, then the voice card ---------- */
function anchorFor(sec,id){
  if(id==='home'){
    const hm=$(':scope > .hm',sec); if(!hm) return null;
    const hd=$(':scope > .hm-hero, :scope > .hm-mhead',hm)||$(':scope > header',hm);
    return hd?{parent:hm,after:hd}:null;
  }
  if(id==='hands'){const hd=$('.hn-head',sec); return hd?{parent:hd.parentNode,after:hd}:null}
  if(id==='cues'){const hd=$(':scope > .hn-bodytop',sec); return hd?{parent:sec,after:hd}:null}
  if(id==='profile'){const a=$(':scope > .fw-enter',sec); return a?{parent:sec,before:a}:null}
  if(id==='learn'||id==='say'){return {parent:sec,first:true}}
  const sels={talk:':scope > h2.sec',watch:':scope > h2.sec',people:':scope > .row-between',research:'.rs-head',play:'.hm-hero'}[id];
  let hd=sels?$(sels,sec):null;
  if(!hd&&/^r-/.test(id)) hd=$('.rs-head',sec);
  if(!hd) hd=$(':scope h1, :scope h2',sec);
  if(hd&&/^r-/.test(id)) return {parent:hd.parentNode,after:hd};
  if(id==='research'&&hd) return {parent:hd.parentNode,after:hd};
  if(id==='play'&&hd) return {parent:hd.parentNode,after:hd};
  return hd?{parent:sec,after:(hd.parentNode===sec?hd:hd.parentNode)}:null;
}
function place(sec,id,el){
  const a=anchorFor(sec,id);
  if(a&&a.before&&a.before.parentNode===a.parent) a.before.before(el);
  else if(a&&a.first) a.parent.insertBefore(el,a.parent.firstChild);
  else if(a&&a.after&&a.after.parentNode===a.parent) a.after.after(el); else sec.insertBefore(el,sec.firstChild);
  const vx=$(':scope > .vx',sec)||$('.vx',sec);
  if(vx&&vx!==el&&!el.contains(vx)) el.after(vx);
}
function ensure(sec,id,key,d,folds){
  if(!sec||!d) return null;
  let el=$('.vs-lead[data-vs="'+key+'"]',sec);
  $$('.vs-lead',sec).forEach(x=>{if(x!==el)x.remove()});
  if(!el){const t=document.createElement('template');t.innerHTML=leadHTML(key,d);el=t.content.firstElementChild;place(sec,id,el)}
  else{
    const a=anchorFor(sec,id);
    if(a&&((a.after&&el.previousElementSibling!==a.after)||(a.before&&el.nextElementSibling!==a.before)||(a.first&&el!==a.parent.firstElementChild))) place(sec,id,el);
    const vx=$('.vx',sec); if(vx&&el.nextElementSibling!==vx&&!vx.contains(el)) el.after(vx);
  }
  (folds||[]).forEach(([sel,label])=>fold($(sel,sec),label));
  return el;
}
function dropLeads(sec){$$('.vs-lead',sec).forEach(x=>x.remove())}
function playState(){
  const s=$('#tab-play'); if(!s) return 'scenes';
  if($('.vd',s)) return 'visual';
  if($('.lv-clip',s)||$('.pl-scene',s)) return 'open';
  return 'list';
}

function run(){
  if(busy) return; busy=true;
  try{
    if(FW){
      const m=$('main.fw'); if(!m) return;
      let el=$(':scope > .vs-lead',m);
      if(!el){const t=document.createElement('template');t.innerHTML=leadHTML('framework',V.areas.framework);el=t.content.firstElementChild;
        const st=stagesHTML(); if(st){const side=$('.vs-side',el); const j=$('.vs-jumps',side); if(j) j.remove(); side.insertAdjacentHTML('beforeend',st);}
        const h1=$('h1',m); if(h1) h1.after(el); else m.insertBefore(el,m.firstChild);}
      fold($(':scope > .fw-lede',m),'About this framework');
      return;
    }
    $$('main > .tab').forEach(sec=>{
      const id=sec.id.replace(/^tab-/,'');
      if(PLAIN[id]) return;
      if(/^r-/.test(id)){
        const slug=id.slice(2); const base=V.research[slug]||fallbackFor(sec,slug);
        const d=Object.assign({jumps:[['Sections','.rs-toc']]},base);
        ensure(sec,id,id,d,[['.rs-head > p:not(.rs-kicker)','About this topic'],['.rs-head .rs-lede','About this topic']]);
        return;
      }
      const d=V.areas[id]; if(!d) return;
      if(id==='home'){
        const h=(location.hash||'').replace(/^#/,'');
        if(h&&h!=='home'){
          const sub=/^path-/.test(h)?'path':/^hub-/.test(h)?'hub':(['review','practise','saved'].includes(h)?h:null);
          const sd=sub&&V.homeViews&&V.homeViews[sub];
          if(!sd){ dropLeads(sec); return; }
          const el=ensure(sec,'home','home-'+sub,sd);
          if(sub==='path'&&el){
            const ph=pathHTML(); let box=$('.vs-pathwrap',el);
            if(!box){box=document.createElement('div');box.className='vs-pathwrap';$('.vs-side',el).appendChild(box)}
            if(box.innerHTML!==ph) box.innerHTML=ph;
          }
          if(sub==='path') $$('.hm .card > p, .hm-card > p',sec).slice(0,1).forEach(pp=>fold(pp,'About this level'));
          return;
        }
        const el=ensure(sec,'home','home',d);
        if(el){const ph=pathHTML(); let box=$('.vs-pathwrap',el);
          if(ph&&!box){box=document.createElement('div');box.className='vs-pathwrap';$('.vs-side',el).appendChild(box)}
          if(box&&box.innerHTML!==ph) box.innerHTML=ph;}
        if(el&&d.nav){ /* nav stays */ }
        return;
      }
      if(id==='play'){
        const ps=playState();
        if(ps==='visual'||ps==='open'){ dropLeads(sec); return; }
      }
      const folds={
        say:[['#sayApp .app > p','About the line generator']],
        profile:[['#needsGuide > p.lede','About the six needs']],
        play:[['#tab-play .hm-hero > p.hm-lede','About Play'],['#tab-play .pl-ethos','How to use Play']],
        hands:[['#tab-hands .hn-head > p','About Hands']],
        research:[['#tab-research .rs-head > p','About research']],
        watch:[['#tab-watch > p.caveat','About Watch']],
        learn:[['#learnApp .lx-head > p','About Learn']]
      }[id]||[];
      ensure(sec,id,id,d,folds);
      if(id==='research') tilesFor(sec);
    });
  } finally { busy=false; }
}
/* Deep links that scroll to a spot inside a tab (e.g. #hands-say, #hands-card-…) can scroll
   before the picture lead above that spot is added. Once the lead is in and its picture has
   loaded, put the spot back where the tab meant it to be, unless the reader has scrolled. */
let touched=false; ['wheel','touchstart','keydown','pointerdown'].forEach(ev=>addEventListener(ev,()=>{touched=true},{passive:true,capture:true}));
const deepDone=new Set();
function stickyB(){let b=0;['header.top','#rtrCrumbs'].forEach(q=>{const e=$(q);if(!e||e.hidden)return;const cs=getComputedStyle(e);if(cs.position!=='sticky'&&cs.position!=='fixed')return;const r=e.getBoundingClientRect();if(r.height&&r.top<140)b=Math.max(b,r.bottom)});return b||56}
function deepFix(){
  const h=(location.hash||'').replace(/^#/,'');
  if(!h||deepDone.has(h)||touched) return;
  let el=null, extra=0;
  if(h==='hands-say') el=$('#hnSayBetter');
  else {const m=h.match(/^hands-card-([a-z0-9-]+)$/); if(m){el=document.getElementById('hn-card-'+m[1]); const bn=$('#tab-hands .hn-banner'); if(bn) extra=bn.offsetHeight+10;}}
  if(!el||!el.offsetParent) return;
  const sec=el.closest('.tab'); const lead=sec&&$('.vs-lead',sec);
  if(!lead||!(lead.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)) return;
  deepDone.add(h);
  const go=()=>{ if(touched||(location.hash||'').replace(/^#/,'')!==h) return;
    const y=el.getBoundingClientRect().top+scrollY-stickyB()-extra-8; window.scrollTo({top:Math.max(0,y),behavior:'instant'}); };
  const imgs=[...lead.querySelectorAll('img')].filter(i=>!i.complete);
  if(imgs.length){let n=imgs.length; imgs.forEach(i=>{const d=()=>{if(--n===0) setTimeout(go,30)}; i.addEventListener('load',d,{once:true}); i.addEventListener('error',d,{once:true});});}
  setTimeout(go,80);
}
let t=0; const soon=()=>{clearTimeout(t);t=setTimeout(()=>{run();deepFix()},60)};
setTimeout(deepFix,400);
new MutationObserver(soon).observe(document.body,{childList:true,subtree:true});
addEventListener('hashchange',soon); addEventListener('popstate',soon);
document.addEventListener('tabshow',soon);
run();

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-rr-mode],[data-rr-step]'); if(!b)return;
  const root=b.closest('.rr-dg'); if(!root)return;
  let mode=root.dataset.mode||'learn';
  let step=Number(root.dataset.step||0);
  if(b.hasAttribute('data-rr-mode'))mode=b.getAttribute('data-rr-mode');
  else step=Number(b.getAttribute('data-rr-step'));
  root.dataset.mode=mode;root.dataset.step=String(step);
  const d=V.rereadDiagram[mode],v=d.steps[step];
  root.querySelector('[data-rr-title]').textContent=d.title;
  root.querySelectorAll('[data-rr-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.getAttribute('data-rr-mode')===mode)));
  root.querySelectorAll('[data-rr-step]').forEach((x,i)=>{x.setAttribute('aria-pressed',String(i===step));x.querySelector('[data-rr-label]').textContent=d.steps[i].b;});
  root.querySelector('[data-rr-book]').style.display=mode==='learn'?'':'none';
  root.querySelector('[data-rr-message]').style.display=mode==='message'?'':'none';
  root.querySelectorAll('.rr-dots span').forEach((x,i)=>x.classList.toggle('on',i===step));
  root.querySelector('[data-rr-h]').textContent=v.h;
  root.querySelector('[data-rr-p]').textContent=v.p;
  root.querySelector('[data-rr-f]').textContent=v.f;
});
document.addEventListener('click',e=>{
  const o=e.target.closest('[data-vs-opt]');
  if(o){
    const box=o.closest('.vs-check'); if(box.dataset.done) return; box.dataset.done='1';
    $$('.vs-copt',box).forEach(b=>{b.disabled=true; if(b.dataset.ok) b.classList.add('ok');});
    if(!o.dataset.ok) o.classList.add('bad');
    const w=$('.vs-cwhy',box); w.hidden=false; w.insertAdjacentHTML('afterbegin','<b>'+(o.dataset.ok?'✓ Yes. ':'✗ Not quite. ')+'</b>');
    return;
  }
  const ps=e.target.closest('[data-vs-path]');
  if(ps){location.hash='#'+ps.dataset.vsPath;return}
  const sg=e.target.closest('[data-vs-stage]');
  if(sg){const h=$('main.fw h2.sec[data-heading="'+sg.dataset.vsStage+'"]'); if(h){const y=h.getBoundingClientRect().top+scrollY-80;window.scrollTo({top:Math.max(0,y),behavior:'smooth'});} return}
  const j=e.target.closest('[data-vs-jump]');
  if(j){
    const sel=j.dataset.vsJump;
    if(sel==='#play-visual'){location.hash='#play-visual';return}
    if(sel==='#hands'){location.hash='#hands';return}
    let el=null; try{el=document.querySelector(sel)}catch(x){}
    if(!el&&sel==='.rs-toc') el=document.querySelector('.tab.active .rs-part');
    if(el){let d=el.closest('details');while(d){d.open=true;d=d.parentElement.closest('details')}
      if(sel==='#needsBtn'&&$('#sayNeedsPanel')&&$('#sayNeedsPanel').hidden) el.click();
      const y=el.getBoundingClientRect().top+scrollY-100; window.scrollTo({top:Math.max(0,y),behavior:'smooth'});}
    return;
  }
  const n=e.target.closest('[data-vs-go]');
  if(n){const id=n.dataset.vsGo; if(id==='hands'){location.hash='#hands';return} if(window.HUB_APP)HUB_APP.show(id); location.hash='#'+(id==='ask'?'generator':id);}
});
window.RTR_VISUAL_LAYER={run,plain:PLAIN};
})();
