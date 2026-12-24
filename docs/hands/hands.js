/* Read the Room · Hands: what people do with their hands, and what it means.
   Six segments: Catalogue (78 cards), Settings (10 places), Crowds, Culture, Your hands, Quiz (26 scenarios).
   Data: hands/hands-cards.json, hands/hands-quiz.json, hands/hands-guide.json (built by tools/hands/build.py).
   Lives under Body (Body · Hands switch), so the tab bar stays uncluttered. Links: #hands, #hands-<segment>,
   #hands-settings-<setting>, #hands-card-<id>. Quiz progress is saved on this device only (rtr.hands.quiz.v1).
   Every cue is a possibility to listen for and test, never a label. Hands show stress, effort and engagement, not lies. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP=window.HUB_APP||{};
/* card text is plain today, but if it ever carries **bold** or *italic*, render it (after escaping) */
const md=s=>{let t=esc(s);t=t.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');t=t.replace(/(^|[^*\w])\*(?!\s)([^*]+?)(?<!\s)\*(?![*\w])/g,'$1<i>$2</i>');return t.replace(/\*\*/g,'')};
const sec=$('#tab-hands'), body=$('#tab-cues');
if(!sec||!body)return;
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const QK='rtr.hands.quiz.v1', SK='rtr.hands.seg.v1';
const BANNER='Hands show stress, effort and engagement, not lies.';
const SEGS=[['catalogue','Catalogue'],['settings','Settings'],['crowds','Crowds'],['culture','Culture'],['yours','Your hands'],['quiz','Quiz']];
const CONF={strong:'Strong',moderate:'Moderate',weak:'Weak'};
let D=null, loading=null, failed=false;
let seg='catalogue';try{const s=localStorage.getItem(SK);if(SEGS.some(x=>x[0]===s))seg=s}catch(e){}
let F={q:'',group:'',setting:'',conf:''};
let openSetting=null, cultQ='';
let QZ=Object.assign({i:0,ans:{}},get(QK,{}));QZ.ans=QZ.ans||{};
const saveQ=()=>put(QK,QZ);

/* ---------- data ---------- */
function load(){
  if(D)return Promise.resolve(D);
  if(loading)return loading;
  const j=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
  loading=Promise.all([j('hands/hands-cards.json'),j('hands/hands-quiz.json'),j('hands/hands-guide.json')]).then(([c,q,g])=>{
    D={cards:c.cards,byId:Object.fromEntries(c.cards.map(x=>[x.id,x])),settingsMap:c.settings,scale:c.confidence_scale,quiz:q.questions,g};
    D.groups=[...new Set(c.cards.map(x=>x.category))];
    failed=false;return D;
  }).catch(e=>{loading=null;failed=true;throw e});
  return loading;
}

/* ---------- Body · Hands switch (on both pages) ---------- */
const SW=on=>'<div class="hn-switch" role="tablist" aria-label="Body or Hands"><button type="button" role="tab" data-hn-go="cues" class="'+(on==='cues'?'on':'')+'" aria-selected="'+(on==='cues')+'">Body cues</button><button type="button" role="tab" data-hn-go="hands" class="'+(on==='hands'?'on':'')+'" aria-selected="'+(on==='hands')+'">✋ Hands</button></div>';
function mountBody(){
  if($('.hn-switch',body))return;
  const w=document.createElement('div');w.className='hn-bodytop';
  w.innerHTML=SW('cues')+'<button type="button" class="hn-entry" data-hn-go="hands"><span class="hn-entry-ico" aria-hidden="true">✋</span><span class="hn-entry-t"><b>Hands: a closer look</b><small>78 hand behaviours with a Say first word, 10 settings, crowds, culture, your own hands, and a 26-question quiz.</small></span><span class="hn-chev" aria-hidden="true">›</span></button>';
  body.insertBefore(w,body.firstChild);
}
mountBody();

function setHash(h,push){if(location.hash===h)return;try{push?history.pushState(null,'',h):history.replaceState(null,'',h)}catch(e){}}
function markNav(){$$('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.tab==='cues'))}
function showHands(){
  if(!sec.classList.contains('active'))APP.show('hands');
  markNav();
}
function hashFor(){
  if(seg==='settings'&&openSetting)return '#hands-settings-'+openSetting;
  return seg==='catalogue'?'#hands':'#hands-'+seg;
}

/* ---------- cards ---------- */
function confDot(c){return '<span class="hn-conf hn-c-'+esc(c)+'"><i aria-hidden="true"></i>'+esc(CONF[c]||c)+'</span>'}
/* photo: a real video still or photo, on every card (no empty frame if one is ever missing) */
function tsShort(t){t=String(t||'');const m=t.match(/^(?:(\d+):)?(\d+):(\d+)(?:\.(\d+))?$/);if(!m)return t;
  const h=m[1]?+m[1]:0, mi=+m[2], se=+m[3];return (h?h+':'+String(mi).padStart(2,'0'):String(mi))+':'+String(se).padStart(2,'0')}
function photoHTML(c){
  if(!c.image)return '';
  const s=c.image_source||{};
  const w=+c.image_w||800, h=+c.image_h||450;
  const cap=c.image_caption||'';
  const ts=tsShort(s.timestamp);
  let link=s.video_url?'<a class="hn-vid" href="'+esc(s.video_url)+'" target="_blank" rel="noopener" aria-label="Watch the video'+(ts?' from '+esc(ts):'')+'">\u25b6 From video'+(ts?' at '+esc(ts):'')+' \u2197</a>':'';
  if(!link&&s.source_url)link='<a class="hn-vid hn-src" href="'+esc(s.source_url)+'" target="_blank" rel="noopener" aria-label="See the photo source'+(s.site?' on '+esc(s.site):'')+'">Photo source'+(s.site?' on '+esc(s.site):'')+' \u2197</a>';
  return '<figure class="hn-photo">'+(
    '<div class="hn-photo-box'+(h>w?' is-tall':'')+'"><img src="'+esc(c.image)+'" alt="'+esc(c.name+(cap?'. '+cap:''))+'" width="'+w+'" height="'+h+'" loading="lazy" decoding="async"></div>')+
    ((cap||link)?'<figcaption>'+(cap?'<span class="hn-cap">'+esc(cap)+'</span>':'')+link+'</figcaption>':'')+'</figure>';
}
function cardHTML(c){
  const sets=c.settings.map(s=>'<span class="hn-tag">'+esc(D.settingsMap[s]||s)+'</span>').join('');
  const src=(c.sources||[]).map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.label)+'</a> <span class="hn-rate hn-r-'+esc(String(s.rating).toLowerCase())+'">'+esc(s.rating)+'</span></li>').join('');
  return '<article class="hn-card" id="hn-card-'+esc(c.id)+'" data-lsn>'+
  '<div class="hn-say"><span class="hn-say-k">Say first</span><span class="hn-say-w">'+esc(c.say_first)+'</span></div>'+
  '<h3 class="hn-name">'+esc(c.name)+'</h3>'+
  '<div class="hn-meta"><span class="hn-grp">'+esc(c.category)+'</span>'+confDot(c.confidence)+'</div>'+
  photoHTML(c)+
  '<dl class="hn-dl">'+
    '<dt>Looks like</dt><dd>'+md(c.looks_like)+'</dd>'+
    '<dt>Signals</dt><dd>'+md(c.signals)+' <span class="hn-poss">A possibility to check by listening, not a label.</span></dd>'+
    '<dt>Respond</dt><dd>'+md(c.respond)+'</dd>'+
  '</dl>'+
  '<details class="hn-more"><summary>Settings &amp; sources</summary><div class="hn-tags">'+sets+'</div>'+(src?'<ul class="hn-srcs">'+src+'</ul>':'<p class="hn-small">No source listed.</p>')+'</details>'+
  (c.body?'<button type="button" class="hn-link hn-bodylink" data-hn-body="'+esc(c.body.cue)+'" data-hn-bodyq="'+esc(c.body.name)+'">Also in Body: '+esc(c.body.name)+' →</button>':'')+
  '</article>';
}
function match(c){
  if(F.group&&c.category!==F.group)return false;
  if(F.setting&&!c.settings.includes(F.setting))return false;
  if(F.conf&&c.confidence!==F.conf)return false;
  const q=F.q.trim().toLowerCase();
  if(q){const hay=[c.name,c.category,c.looks_like,c.signals,c.respond,c.say_first].concat(c.settings.map(s=>D.settingsMap[s]||s)).join(' ').toLowerCase();
    if(!q.split(/\s+/).every(w=>hay.includes(w)))return false}
  return true;
}
function chips(kind,items,cur,allLabel){
  return '<div class="hn-chips" role="group" aria-label="'+esc(kind)+'"><button type="button" class="hn-chip '+(!cur?'on':'')+'" data-hn-f="'+kind+'" data-v="">'+esc(allLabel)+'</button>'+items.map(x=>'<button type="button" class="hn-chip '+(cur===x[0]?'on':'')+'" data-hn-f="'+kind+'" data-v="'+esc(x[0])+'">'+esc(x[1])+'</button>').join('')+'</div>';
}
/* ---------- learning voice (16 Dec 2026): Start here, Say it better, Words to own ---------- */
let startOpen=false;
function startHere(){
  const S=D.g.start_here; if(!S) return '';
  return '<details class="hn-start" id="hnStart"'+(startOpen?' open':'')+'><summary><span class="hn-start-ico" aria-hidden="true">\u25b6</span><span class="hn-start-t"><b>'+esc(S.title)+'</b><small>'+S.intro+'</small></span></summary>'+
  '<div class="hn-start-b" data-lsn><ol class="hn-start-steps">'+S.steps.map((st,i)=>'<li><span class="hn-sn" aria-hidden="true">'+(i+1)+'</span><div><b>'+st.title+'</b> '+st.html+'</div></li>').join('')+'</ol>'+
  (S.note?'<p class="hn-start-note">'+S.note+'</p>':'')+
  '<button type="button" class="hn-start-link" data-hn-sayjump>Say it better &amp; Words to own \u2192</button></div></details>';
}
function point(t){return t?'<p class="hn-point" data-lsn><b>The point:</b> '+t+'</p>':''}
function sayBetter(){
  const B=D.g.say_it_better, W=D.g.words_to_own||[];
  if(!B&&!W.length) return '';
  return '<section class="hn-say-sec" id="hnSayBetter">'+
  (B?'<h3 class="hn-h3">Say it better <small>talking about hands</small></h3>'+point(B.point)+
    '<div class="hn-sibs">'+B.boxes.map(b=>'<div class="hn-sib" data-lsn><p class="hn-sib-k">Say it better</p>'+
      '<p class="hn-sib-q"><span>Quick version</span>'+b.quick+'</p>'+
      '<p class="hn-sib-c"><span>Clearer version</span>'+b.clearer+'</p>'+
      '<p class="hn-sib-w"><b>Why:</b> '+b.why+'</p></div>').join('')+'</div>':'')+
  (W.length?'<h3 class="hn-h3" id="hnWords">Words to own <small>'+W.length+' words</small></h3>'+
    '<div class="hn-words">'+W.map(w=>'<div class="hn-word" data-lsn><b class="hn-word-t">'+w.term+'</b><p class="hn-word-m">'+w.meaning+'</p><p class="hn-word-s"><span>Say it</span>\u201c'+w.say+'\u201d</p></div>').join('')+'</div>':'')+
  '</section>';
}
function banner(){return '<p class="hn-banner" role="note"><span aria-hidden="true">✋</span> <b>'+esc(BANNER)+'</b></p>'}

function catalogue(){
  const list=D.cards.filter(match);
  const anyF=F.q||F.group||F.setting||F.conf;
  const setOpts=Object.entries(D.settingsMap);
  const g=D.g;
  return banner()+startHere()+
  '<div class="hn-search"><input id="hnQ" type="search" placeholder="Search hands… e.g. neck, handshake, wave" aria-label="Search hand behaviours" autocomplete="off" value="'+esc(F.q)+'"></div>'+
  '<p class="hn-lbl">Group</p>'+chips('group',D.groups.map(x=>[x,x+' · '+D.cards.filter(c=>c.category===x).length]),F.group,'All groups')+
  '<p class="hn-lbl">Setting</p>'+chips('setting',setOpts,F.setting,'All settings')+
  '<p class="hn-lbl">Confidence</p>'+chips('conf',[['strong','🟢 Strong'],['moderate','🟡 Moderate'],['weak','🔴 Weak']],F.conf,'Any confidence')+
  '<p class="hn-count" id="hnCount">'+list.length+' of '+D.cards.length+' behaviours'+(anyF?' · <button type="button" class="hn-clear" data-hn-clear>Clear filters</button>':'')+'</p>'+
  '<div class="hn-cards" id="hnCards">'+(list.length?list.map(cardHTML).join(''):'<p class="hn-empty">No hands match. Try another word or clear the filters.</p>')+'</div>'+
  '<details class="hn-about"><summary>Why hands matter, and the gesture families</summary>'+
    '<div class="hn-prose">'+(g.rule?'<p class="hn-rule"><b>The one rule.</b> '+g.rule+'</p>':'')+g.why.map(b=>'<p>'+b.h+'</p>').join('')+
    '<h4>The gesture families</h4>'+g.families.intro.map(b=>'<p>'+b.h+'</p>').join('')+
    '<div class="hn-tablewrap"><table class="hn-table"><thead><tr>'+g.families.head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+g.families.rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></div>'+
  '</details>'+
  '<p class="hn-foot">Confidence: <b>strong</b> = '+esc(D.scale.strong)+'; <b>moderate</b> = '+esc(D.scale.moderate)+'; <b>weak</b> = '+esc(D.scale.weak)+'.</p>';
}
sec.addEventListener('toggle',e=>{if(e.target&&e.target.id==='hnStart')startOpen=e.target.open},true);
function refreshCards(){
  const box=$('#hnCards');if(!box)return;
  const list=D.cards.filter(match);
  box.innerHTML=list.length?list.map(cardHTML).join(''):'<p class="hn-empty">No hands match. Try another word or clear the filters.</p>';
  const anyF=F.q||F.group||F.setting||F.conf;
  $('#hnCount').innerHTML=list.length+' of '+D.cards.length+' behaviours'+(anyF?' · <button type="button" class="hn-clear" data-hn-clear>Clear filters</button>':'');
  $$('[data-hn-f]',sec).forEach(b=>b.classList.toggle('on',(F[b.dataset.hnF]||'')===b.dataset.v));
}

function settingsView(){
  const S=D.g.settings;
  if(openSetting){
    const s=S.find(x=>x.id===openSetting);
    if(s){
      const list=D.cards.filter(c=>c.settings.includes(s.id));
      const best=s.best.map(id=>D.byId[id]).filter(Boolean);
      return '<button type="button" class="hn-back" data-hn-setback>‹ All settings</button>'+
      '<div class="hn-sethead"><span class="hn-tile-e" aria-hidden="true">'+s.emoji+'</span><h2>'+esc(s.title)+'</h2></div>'+
      '<div class="hn-prose hn-settext" data-lsn><p>'+s.html+'</p></div>'+
      (best.length?'<p class="hn-lbl">Best cards for this setting</p><div class="hn-best">'+best.map(bestBtn).join('')+'</div>':'')+
      '<p class="hn-lbl">'+list.length+' cards for '+esc(s.tile.toLowerCase())+'</p>'+
      '<div class="hn-cards">'+list.map(cardHTML).join('')+'</div>';
    }
  }
  return '<h2 class="hn-h">Hands by setting</h2>'+point(D.g.settings_point)+'<p class="hn-sub">Tap a place to see what to watch for there, and the cards that fit it.</p>'+
  '<div class="hn-tiles">'+S.map(s=>'<button type="button" class="hn-tile" data-hn-set="'+esc(s.id)+'"><span class="hn-tile-e" aria-hidden="true">'+s.emoji+'</span><b>'+esc(s.tile)+'</b><small>'+s.n+' cards</small></button>').join('')+'</div>';
}
function bestBtn(c){return '<button type="button" class="hn-bestbtn" data-hn-card="'+esc(c.id)+'"><b>'+esc(c.say_first)+'</b><span>'+esc(c.name)+'</span></button>'}
function blocks(bs){let out='',inList=false;bs.forEach(b=>{if(b.t==='li'){if(!inList){out+='<ul>';inList=true}out+='<li>'+b.h+'</li>'}else{if(inList){out+='</ul>';inList=false}out+='<p>'+b.h+'</p>'}});if(inList)out+='</ul>';return out}
function crowds(){
  const C=D.g.crowds, list=C.cards.map(id=>D.byId[id]).filter(Boolean);
  const items=C.audience.filter(b=>b.t==='li'), paras=C.audience.filter(b=>b.t!=='li');
  const TITLE={'Applause':'Applause contagion','Raised hands':'Raised hands','Waving and the Mexican wave':'Waves and synchrony','Protest gestures':'Protest gestures','Sport':'Sport','Leaders working a crowd':'Leaders working a crowd'};
  return '<h2 class="hn-h">Hands in groups and crowds</h2>'+point(C.point)+
  '<div class="hn-prose hn-block" data-lsn><h3>Pairs</h3>'+blocks(C.pairs)+'</div>'+
  '<div class="hn-prose hn-block" data-lsn><h3>Small groups (3–10)</h3>'+blocks(C.small)+'</div>'+
  '<h3 class="hn-h3">Audiences and crowds</h3>'+
  (paras.length?'<div class="hn-prose">'+blocks(paras)+'</div>':'')+
  items.map(b=>'<div class="hn-prose hn-block" data-lsn><h4>'+esc(TITLE[b.k]||b.k||'Crowds')+'</h4><p>'+b.h.replace(/^<b>[^<]*<\/b>\s*/,'')+'</p>'+(b.k==='Applause'?'<p class="hn-tip"><b>Claptrap timing tip:</b> applause often follows a contrast (“not X, but Y”) or a list of three. Pause after it and look up, so the room has its cue.</p>':'')+'</div>').join('')+
  '<h3 class="hn-h3">Crowd &amp; group cards <small>'+list.length+'</small></h3>'+
  '<div class="hn-cards">'+list.map(cardHTML).join('')+'</div>';
}
function cultureRows(){
  const q=cultQ.trim().toLowerCase();
  return D.g.culture.rows.filter(r=>!q||q.split(/\s+/).every(w=>r.q.includes(w)));
}
function cultureTable(){
  const rows=cultureRows(), C=D.g.culture;
  if(!rows.length)return '<p class="hn-empty">No gesture or country matches.</p>';
  return '<div class="hn-cult">'+rows.map(r=>'<div class="hn-crow" data-lsn><b class="hn-cg">'+esc(r.gesture)+'</b><div class="hn-cc"><span class="hn-ck">'+esc(C.head[1]||'Means here')+'</span><span>'+r.here+'</span></div><div class="hn-cc hn-cc2"><span class="hn-ck">'+esc(C.head[2]||'Means there')+'</span><span>'+r.there+'</span></div></div>').join('')+'</div>';
}
function culture(){
  const C=D.g.culture;
  return '<h2 class="hn-h">Same hands, different meanings</h2>'+
  '<div class="hn-prose">'+C.intro.map(b=>'<p>'+b.h+'</p>').join('')+'</div>'+
  '<div class="hn-search"><input id="hnCQ" type="search" placeholder="Filter by gesture or country… e.g. thumbs, Greece" aria-label="Filter the culture table by gesture or country" autocomplete="off" value="'+esc(cultQ)+'"></div>'+
  '<p class="hn-count" id="hnCCount">'+cultureRows().length+' of '+C.rows.length+' gestures</p>'+
  '<div id="hnCult">'+cultureTable()+'</div>'+
  (C.rule?'<p class="hn-tip" data-lsn>'+C.rule+'</p>':'');
}
function confLabel(c){
  if(!c)return '<span class="hn-conf hn-c-none">Not rated in the guide</span>';
  const k=c.toLowerCase();
  const cls=k.startsWith('strong')?'strong':k.startsWith('moderate')?'moderate':'weak';
  return '<span class="hn-conf hn-c-'+cls+'"><i aria-hidden="true"></i>'+esc(c.charAt(0).toUpperCase()+c.slice(1))+'</span>';
}
function yours(){
  const Y=D.g.yours;
  return '<h2 class="hn-h">Using your own hands</h2>'+point(Y.point)+'<p class="hn-sub">Ten rules, each with how solid the evidence is.</p>'+
  '<ol class="hn-rules">'+Y.rules.map(r=>'<li class="hn-rule-i" data-lsn><span class="hn-rn">'+r.n+'</span><div><b>'+r.title+'</b> <span class="hn-rtext">'+r.html+'</span><div class="hn-rconf">'+confLabel(r.conf)+'</div></div></li>').join('')+'</ol>'+
  '<div class="hn-hughes" data-lsn><p class="hn-hk">Chase Hughes’ view <span>(his view, not tested research)</span></p><p>'+Y.hughes+'</p></div>'+
  '<h3 class="hn-h3">Myths and misreads</h3>'+point(D.g.myths_point)+
  '<div class="hn-myths">'+D.g.myths.map(m=>'<div class="hn-myth" data-lsn><p class="hn-m">Myth: '+m.myth+'</p><p class="hn-re"><b>Reality:</b> '+m.reality+'</p></div>').join('')+'</div>'+
  sayBetter();
}

/* ---------- quiz ---------- */
function qStats(){const done=D.quiz.filter(q=>QZ.ans[q.id]!=null);return {done:done.length,right:done.filter(q=>QZ.ans[q.id]===q.answer).length,total:D.quiz.length}}
function quiz(){
  const n=D.quiz.length;QZ.i=Math.max(0,Math.min(n-1,QZ.i|0));
  const q=D.quiz[QZ.i], picked=QZ.ans[q.id], answered=picked!=null, st=qStats();
  const setL=D.settingsMap[q.setting]||q.setting;
  return banner()+
  '<div class="hn-qtop"><span class="hn-qscore" id="hnQScore"><b>'+st.right+'</b> right · '+st.done+'/'+st.total+' answered</span><button type="button" class="hn-clear" data-hn-qreset>Reset</button></div>'+
  '<div class="hn-qbar" aria-hidden="true"><i style="width:'+Math.round(st.done/st.total*100)+'%"></i></div>'+
  '<div class="hn-q" data-lsn>'+
    '<p class="hn-qn">Question '+(QZ.i+1)+' of '+n+' <span class="hn-tag">'+esc(setL)+'</span></p>'+
    '<p class="hn-qscen">'+esc(q.scenario)+'</p>'+
    '<p class="hn-qq">'+esc(q.question)+'</p>'+
    '<div class="hn-qopts">'+q.options.map((o,i)=>{let cls='';if(answered){if(i===q.answer)cls=' is-right';else if(i===picked)cls=' is-wrong'}
      return '<button type="button" class="hn-qopt'+cls+'" data-hn-qpick="'+i+'" '+(answered?'disabled':'')+'><span>'+esc(o)+'</span>'+(answered&&i===q.answer?'<em>Right</em>':answered&&i===picked?'<em>Your pick</em>':'')+'</button>'}).join('')+'</div>'+
    (answered?'<div class="hn-qfb '+(picked===q.answer?'ok':'no')+'" role="status"><b>'+(picked===q.answer?'Right.':'Not quite.')+'</b> '+esc(q.explanation)+
      (q.card_ids.length?'<div class="hn-qcards"><span>Related cards:</span>'+q.card_ids.map(id=>D.byId[id]?bestBtn(D.byId[id]):'').join('')+'</div>':'')+'</div>':'')+
  '</div>'+
  '<div class="hn-qnav"><button type="button" class="ghost" data-hn-qprev '+(QZ.i===0?'disabled':'')+'>‹ Previous</button><button type="button" class="primary" data-hn-qnext '+(QZ.i===n-1?'disabled':'')+'>'+(answered?'Next ›':'Skip ›')+'</button></div>'+
  (st.done===st.total?'<p class="hn-tip">You answered all '+st.total+': <b>'+st.right+' right</b>. Go back over any you missed with the numbers below, or Reset to try again.</p>':'')+
  '<div class="hn-qdots" aria-label="Jump to a question">'+D.quiz.map((x,i)=>{const a=QZ.ans[x.id];const c=a==null?'':a===x.answer?' ok':' no';return '<button type="button" class="hn-qdot'+c+(i===QZ.i?' cur':'')+'" data-hn-qgo="'+i+'" aria-label="Question '+(i+1)+'">'+(i+1)+'</button>'}).join('')+'</div>';
}

/* ---------- render ---------- */
function render(){
  if(!D){
    sec.innerHTML=SW('hands')+(failed?'<p class="hn-empty">Hands couldn’t load. If you’re offline, open Hands once while online and it will be saved.</p>':'<p class="hn-empty">Loading Hands…</p>');
    if(!failed)load().then(render).catch(render);
    return;
  }
  const views={catalogue:catalogue,settings:settingsView,crowds:crowds,culture:culture,yours:yours,quiz:quiz};
  sec.innerHTML=SW('hands')+
  '<header class="hn-head"><h2>Hands</h2><p>What people do with their hands, what it can suggest, and what to say. Possibilities to listen for, never labels.</p></header>'+
  '<nav class="hn-segs" role="tablist" aria-label="Hands sections">'+SEGS.map(x=>'<button type="button" role="tab" data-hn-seg="'+x[0]+'" class="'+(seg===x[0]?'on':'')+'" aria-selected="'+(seg===x[0])+'">'+x[1]+'</button>').join('')+'</nav>'+
  '<div class="hn-view" id="hnView">'+views[seg]()+'</div>';
  const on=$('.hn-segs .on',sec);if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'nearest'});
}
function goSeg(k){if(!SEGS.some(x=>x[0]===k))k='catalogue';seg=k;if(k!=='settings')openSetting=null;try{localStorage.setItem(SK,seg)}catch(e){}
  showHands();render();setHash(hashFor(),true);window.scrollTo(0,0)}

function flash(el){if(!el)return;el.classList.remove('hn-flash');void el.offsetWidth;el.classList.add('hn-flash');setTimeout(()=>el.classList.remove('hn-flash'),2200)}
function stickyBottom(){let b=0;['header.top','#rtrCrumbs'].forEach(q=>{const e=$(q);if(!e||e.hidden)return;const cs=getComputedStyle(e);if(cs.position!=='sticky'&&cs.position!=='fixed')return;const r=e.getBoundingClientRect();if(r.height&&r.top<140)b=Math.max(b,r.bottom)});return b||56}
function scrollToEl(el,extra){if(!el)return;const y=el.getBoundingClientRect().top+scrollY-stickyBottom()-(extra||0)-8;window.scrollTo({top:Math.max(0,y),behavior:'instant'})}
function openCard(id){
  if(!D||!D.byId[id])return;
  seg='catalogue';F={q:'',group:'',setting:'',conf:''};try{localStorage.setItem(SK,seg)}catch(e){}
  showHands();render();setHash('#hands-card-'+id,true);
  setTimeout(()=>{const el=document.getElementById('hn-card-'+id);if(el){const bn=$('.hn-banner',sec);scrollToEl(el,bn?bn.offsetHeight+10:0);flash(el)}},40);
}
function openBodyCue(slug,name){
  APP.show&&APP.show('cues');
  const all=$('#regions button[data-r="All"]');if(all)all.click();
  const s=$('#cueSearch');if(s){s.value=name;s.dispatchEvent(new Event('input',{bubbles:true}));if(s.oninput)s.oninput()}
  setTimeout(()=>{const el=document.getElementById('cue-'+slug);if(el){scrollToEl(el);flash(el)}},80);
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-hn-sayjump],[data-hn-go],[data-hn-seg],[data-hn-f],[data-hn-clear],[data-hn-set],[data-hn-setback],[data-hn-card],[data-hn-body],[data-hn-qpick],[data-hn-qprev],[data-hn-qnext],[data-hn-qgo],[data-hn-qreset]');
  if(!t)return;
  const d=t.dataset;
  if(d.hnGo){if(d.hnGo==='hands'){showHands();render();setHash(hashFor(),true);window.scrollTo(0,0)}else{APP.show('cues');window.scrollTo(0,0)}return}
  if(!D)return;
  if('hnSayjump' in d){goSeg('yours');setTimeout(()=>scrollToEl($('#hnSayBetter',sec)),60);return}
  if(d.hnSeg){if(d.hnSeg==='settings')openSetting=null;goSeg(d.hnSeg);return}
  if(d.hnF){F[d.hnF]=F[d.hnF]===d.v?'':d.v;refreshCards();return}
  if('hnClear' in d){F={q:'',group:'',setting:'',conf:''};render();return}
  if(d.hnSet){openSetting=d.hnSet;seg='settings';render();setHash(hashFor(),true);window.scrollTo(0,0);return}
  if('hnSetback' in d){openSetting=null;render();setHash(hashFor(),false);window.scrollTo(0,0);return}
  if(d.hnCard){openCard(d.hnCard);return}
  if(d.hnBody){openBodyCue(d.hnBody,d.hnBodyq);return}
  if(d.hnQpick!=null){const q=D.quiz[QZ.i];if(QZ.ans[q.id]!=null)return;QZ.ans[q.id]=+d.hnQpick;saveQ();render();
    const fb=$('.hn-qfb',sec);if(fb)fb.scrollIntoView({behavior:'smooth',block:'nearest'});return}
  if('hnQprev' in d){QZ.i--;saveQ();render();scrollToEl($('.hn-qtop',sec));return}
  if('hnQnext' in d){QZ.i++;saveQ();render();scrollToEl($('.hn-qtop',sec));return}
  if(d.hnQgo!=null){QZ.i=+d.hnQgo;saveQ();render();scrollToEl($('.hn-qtop',sec));return}
  if('hnQreset' in d){if(confirm('Reset your Hands quiz answers and score on this device?')){QZ={i:0,ans:{}};saveQ();render()}return}
});
document.addEventListener('input',e=>{
  if(e.target.id==='hnQ'){F.q=e.target.value;refreshCards()}
  if(e.target.id==='hnCQ'){cultQ=e.target.value;const b=$('#hnCult');if(b)b.innerHTML=cultureTable();const c=$('#hnCCount');if(c)c.textContent=cultureRows().length+' of '+D.g.culture.rows.length+' gestures'}
});

/* ---------- routing ---------- */
function parse(h){
  h=(h||'').replace(/^#/,'');
  if(h==='hands')return {seg:'catalogue'};
  if(h==='hands-say')return {seg:'yours',say:true};
  let m=h.match(/^hands-card-([a-z0-9-]+)$/);if(m)return {card:m[1]};
  m=h.match(/^hands-settings-([a-z0-9-]+)$/);if(m)return {seg:'settings',setting:m[1]};
  m=h.match(/^hands-([a-z]+)$/);if(m&&SEGS.some(x=>x[0]===m[1]))return {seg:m[1]};
  if(/^hands-/.test(h))return {seg:'catalogue'};
  return null;
}
function apply(r){
  const run=()=>{
    if(r.card){openCard(r.card);return}
    if(r.say){seg='yours';openSetting=null;showHands();render();setHash('#hands-say',false);setTimeout(()=>scrollToEl($('#hnSayBetter',sec)),60);return}
    if(r.setting){seg='settings';openSetting=r.setting}else{seg=r.seg;if(r.seg!=='settings')openSetting=null}
    showHands();render();
  };
  if(D)run();else load().then(run).catch(()=>{showHands();render()});
}
addEventListener('hashchange',()=>{const r=parse(location.hash);if(r)apply(r)});
document.addEventListener('tabshow',e=>{
  if(e.detail==='hands'){markNav();render();if(!parse(location.hash))setHash(hashFor(),false)}
});
// Tapping Body in the tab bar while on Hands goes back to the Body cues.
$$('.tabs button[data-tab="cues"]').forEach(b=>b.addEventListener('click',()=>{if(sec.classList.contains('active'))APP.show('cues')}));
const r0=parse((window.RTR_HASH0||'').slice(1));
if(r0)setTimeout(()=>apply(r0),0);
load().catch(()=>{});

window.HANDS_UI={open:k=>goSeg(k||'catalogue'),card:openCard,setting:id=>{openSetting=id;goSeg('settings')},
  data:()=>D,filter:f=>{F=Object.assign({q:'',group:'',setting:'',conf:''},f||{});seg='catalogue';render()}};
})();
