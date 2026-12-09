/* Read the Room: Research sections + the page organiser (Arrange).
   - Every topic in research/data.js (built from overlay/research/<slug>.json) becomes its own tab: #r-<slug>.
   - Arrange (header button) lets you reorder, show/hide every section, delete/restore research sections, reset.
   - Your layout lives only on this device (localStorage rtr.layout.v1); each research page keeps its own
     view settings (rtr.research.<slug>.v1). Works offline: everything is precached by sw.js. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP=window.HUB_APP||{};
const TOPICS=(window.RTR_RESEARCH||[]).slice();
const PEOPLE=window.RTR_RESEARCH_PEOPLE||[];
const LK='rtr.layout.v1';
const nav=$('nav.tabs'), main=$('main');
if(!nav||!main||!APP.show)return;
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const TID=s=>'r-'+s, BYSLUG=Object.fromEntries(TOPICS.map(t=>[t.slug,t]));
const ICON_R='<span class="tico"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g class="o"><path d="M6.25 3.75h7.25l4.25 4.25v12.25H6.25Z"/><path d="M13.5 3.75V8h4.25"/><circle cx="11.25" cy="13.6" r="2.55"/><path d="m13.1 15.45 2.15 2.15"/></g><g class="f"><path class="fl" d="M6.25 3.75h7.25l4.25 4.25v12.25H6.25Z"/><circle class="kf" cx="11.25" cy="13.6" r="2.55"/><path class="kn" d="m13.1 15.45 2.15 2.15"/></g></svg></span>';
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const day=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(d||'');return m?(+m[3])+' '+MON[+m[2]-1]+' '+m[1]:''};

/* ---------- toast with an optional action (Undo / Restore) ---------- */
let toastT=0;
function toast(msg,act,fn){
  let t=$('#rtrToast');
  if(!t){t=document.createElement('div');t.id='rtrToast';t.className='rtr-toast';t.setAttribute('role','status')}
  const host=(typeof dlg!=='undefined'&&dlg.open)?dlg:document.body;if(t.parentNode!==host)host.appendChild(t);   // a modal dialog makes the page inert, so the toast lives inside it while Arrange is open
  t.innerHTML=`<span>${esc(msg)}</span>${act?`<button type="button">${esc(act)}</button>`:''}`;
  if(act)t.querySelector('button').onclick=()=>{t.classList.remove('on');fn&&fn()};
  t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),act?9000:3200);
}

/* ---------- 1. Research tabs: nav buttons + empty sections (rendered on first open) ---------- */
TOPICS.forEach(t=>{
  const b=document.createElement('button');b.dataset.tab=TID(t.slug);b.className='rs-navbtn';
  b.innerHTML=ICON_R+esc(t.short);b.title='Research · '+t.title;b.onclick=()=>APP.show(TID(t.slug));
  nav.appendChild(b);
  const s=document.createElement('section');s.id='tab-'+TID(t.slug);s.className='tab rs';s.dataset.slug=t.slug;
  s.setAttribute('aria-label','Research: '+t.title);main.appendChild(s);
});
/* Research hub: one tab that lists every topic, so 30+ topics never swamp the tab bar.
   Topics live in the hub; each can also be pinned to the tab bar (Arrange switch or Pin button). */
const CORE=$$('button[data-tab]',nav).filter(b=>!b.classList.contains('rs-navbtn')).map(b=>b.dataset.tab);
if(TOPICS.length){
  const hb=document.createElement('button');hb.dataset.tab='research';hb.className='rs-hubbtn';
  hb.innerHTML=ICON_R+'Research';hb.title='Research: every topic';hb.onclick=()=>APP.show('research');
  const first=$('.rs-navbtn',nav);nav.insertBefore(hb,first);
  const hs=document.createElement('section');hs.id='tab-research';hs.className='tab rs-hub';hs.setAttribute('aria-label','Research topics');main.appendChild(hs);
  CORE.push('research');
}
const LABEL=id=>{const b=$(`button[data-tab="${id}"]`,nav);return b?b.textContent.trim():id};
const DEFAULT=CORE.concat(TOPICS.map(t=>TID(t.slug)));
const isR=id=>id.startsWith('r-')&&BYSLUG[id.slice(2)];

/* ---------- 2. Layout: order, hidden, deleted (this device only) ---------- */
function layout(){
  const L=get(LK,{});const order=(L.order||[]).filter(id=>DEFAULT.includes(id));
  DEFAULT.forEach((id,i)=>{if(order.includes(id))return;   // new sections land at their default spot
    const prev=DEFAULT.slice(0,i).reverse().find(x=>order.includes(x));order.splice(prev?order.indexOf(prev)+1:0,0,id)});
  // research topics you haven't seen before start in the Research hub only (not pinned to the tab bar)
  const known=new Set(L.known||L.order||[]);const hidden=(L.hidden||[]).filter(id=>DEFAULT.includes(id));
  DEFAULT.forEach(id=>{if(isR(id)&&!known.has(id)&&!hidden.includes(id)&&!BYSLUG[id.slice(2)].pin)hidden.push(id)});
  return {order,hidden,deleted:(L.deleted||[]).filter(s=>BYSLUG[s])};
}
let LAY=layout();
function save(){put(LK,{v:2,order:LAY.order,hidden:LAY.hidden,deleted:LAY.deleted,known:DEFAULT.slice()})}
const deleted=s=>LAY.deleted.includes(s);
const visibleIds=()=>LAY.order.filter(id=>!LAY.hidden.includes(id)&&!(isR(id)&&deleted(id.slice(2))));
function apply(){
  LAY.order.forEach(id=>{const b=$(`button[data-tab="${id}"]`,nav);if(b)nav.appendChild(b)});
  const vis=visibleIds();
  $$('button[data-tab]',nav).forEach(b=>{b.hidden=!vis.includes(b.dataset.tab)});
  nav.style.setProperty('--n',vis.length);nav.classList.toggle('many',vis.length>9);
  seeAlso();
  if(arrOpen())drawArrange();
  const hs=$('#tab-research');if(hs&&hs.classList.contains('active'))renderHub();
  markHub();
}
function snapshot(){return JSON.parse(JSON.stringify(LAY))}
function restoreSnap(s){LAY=s;save();apply();}

function move(id,d){const o=LAY.order,i=o.indexOf(id),j=i+d;if(i<0||j<0||j>=o.length)return;
  // skip over deleted research so a move is always visible
  let k=j;while(k>=0&&k<o.length&&isR(o[k])&&deleted(o[k].slice(2)))k+=d;if(k<0||k>=o.length)return;
  o.splice(i,1);o.splice(k,0,id);save();apply()}
function setHidden(id,h){
  if(h&&visibleIds().filter(x=>x!==id).length<1){toast('Keep at least one section showing.');return false}
  LAY.hidden=LAY.hidden.filter(x=>x!==id);if(h)LAY.hidden.push(id);save();apply();return true}
function del(slug){
  const t=BYSLUG[slug];if(!t)return;
  if(!confirm(`Delete the research section “${t.title}”?\n\nIt disappears from your tabs and its “See also” links. You can bring it back any time from Arrange → Deleted research.`))return;
  const snap=snapshot();LAY.deleted.push(slug);save();
  const active=$('.tab.active');apply();
  if(active&&active.id==='tab-'+TID(slug))APP.show(visibleIds()[0]||'say');
  toast(`Deleted “${t.short}”.`,'Undo',()=>{restoreSnap(snap);toast(`“${t.short}” is back.`)});
}
function restore(slug){LAY.deleted=LAY.deleted.filter(s=>s!==slug);save();apply();toast(`Restored “${BYSLUG[slug].short}”.`,'Open',()=>APP.show(TID(slug)))}
function reset(){if(!confirm('Reset the layout to the default order, show every section and restore deleted research?'))return;
  const snap=snapshot();LAY={order:DEFAULT.slice(),hidden:[],deleted:[]};save();apply();toast('Layout reset.','Undo',()=>restoreSnap(snap))}

/* ---------- 3. Arrange sheet ---------- */
const hdr=$('header.top'),info=$('#infoBtn');
if(hdr){
  const box=document.createElement('div');box.className='top-acts';
  box.innerHTML='<button class="icon-btn arr-btn" id="arrangeBtn" type="button" aria-label="Arrange sections" title="Arrange sections"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7.5h9.5M18.5 7.5H20M4 16.5h3.5M12.5 16.5H20"/><circle cx="16" cy="7.5" r="2.3"/><circle cx="10" cy="16.5" r="2.3"/></svg><span>Arrange</span></button>';
  if(info){hdr.insertBefore(box,info);box.appendChild(info)}else hdr.appendChild(box);
}
const dlg=document.createElement('dialog');dlg.id='rtrArrange';dlg.className='rtr-sheet';dlg.setAttribute('aria-label','Arrange sections');
document.body.appendChild(dlg);
const arrOpen=()=>dlg.open;
function rowHTML(id,i,n){
  const r=isR(id),hid=LAY.hidden.includes(id),t=r?BYSLUG[id.slice(2)]:null;
  return `<li class="ar-row${hid?' is-off':''}" data-id="${esc(id)}">
    <button type="button" class="ar-handle" aria-label="Drag ${esc(LABEL(id))} to reorder" title="Drag to reorder"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button>
    <button type="button" class="ar-name" data-ar-open="${esc(id)}" title="Open ${esc(LABEL(id))}"><b>${esc(LABEL(id))}</b>${r?`<em class="ar-tag">Research</em><small>${esc(t.title)}</small>`:''}</button>
    <span class="ar-ctrl">
      <button type="button" class="ar-mv" data-ar-mv="-1" aria-label="Move ${esc(LABEL(id))} up" ${i===0?'disabled':''}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14.5 12 8.5l6 6"/></svg></button>
      <button type="button" class="ar-mv" data-ar-mv="1" aria-label="Move ${esc(LABEL(id))} down" ${i===n-1?'disabled':''}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg></button>
      <label class="ar-sw" title="${hid?'Hidden: tap to show':'Showing: tap to hide'}"><input type="checkbox" data-ar-show="${esc(id)}" ${hid?'':'checked'} aria-label="Show ${esc(LABEL(id))} in the tab bar"><i></i></label>
      ${r?`<button type="button" class="ar-del" data-ar-del="${esc(id.slice(2))}" aria-label="Delete research section ${esc(t.title)}" title="Delete"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15M9.5 7V4.75h5V7M6.5 7l.9 12.25h9.2L17.5 7M10.25 11v5M13.75 11v5"/></svg></button>`:'<span class="ar-del-sp" aria-hidden="true"></span>'}
    </span></li>`;
}
function drawArrange(){
  const ids=LAY.order.filter(id=>!(isR(id)&&deleted(id.slice(2))));
  const dels=LAY.deleted.map(s=>BYSLUG[s]).filter(Boolean);
  const vis=visibleIds().length;
  dlg.innerHTML=`<div class="ar-in">
    <div class="ar-top"><div><div class="rs-kicker">Organise the page</div><h2>Arrange sections</h2></div><button type="button" class="primary ar-done" data-ar-done>Done</button></div>
    <p class="caveat">Drag <span class="ar-k">⋮⋮</span> or use the arrows to change the tab order. The switch shows or hides a tab. Research sections can be deleted and restored. <b>${vis} of ${ids.length}</b> showing. Saved on this device only.</p>
    <ul class="ar-list" id="arList">${ids.map((id,i)=>rowHTML(id,i,ids.length)).join('')}</ul>
    ${dels.length?`<div class="ar-dels"><h3>Deleted research <span class="count">${dels.length}</span></h3>${dels.map(t=>`<div class="ar-drow"><span><b>${esc(t.short)}</b> <small>${esc(t.title)}</small></span><button type="button" class="ghost" data-ar-restore="${esc(t.slug)}">Restore</button></div>`).join('')}</div>`:''}
    <div class="ar-foot"><button type="button" class="ghost" data-ar-showall>Show all</button><button type="button" class="ghost" data-ar-reset>Reset to default</button></div>
    <p class="caveat ar-note">New research topics appear here automatically. They start in the Research tab only; switch one on to pin it to the tab bar.</p>
  </div>`;
}
function openArrange(){drawArrange();if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
$('#arrangeBtn')&&($('#arrangeBtn').onclick=openArrange);
dlg.addEventListener('click',e=>{
  if(e.target===dlg){dlg.close();return}
  const b=e.target.closest('button,input');if(!b)return;
  if(b.hasAttribute('data-ar-done')){dlg.close();return}
  if(b.dataset.arOpen){dlg.close();APP.show(b.dataset.arOpen);return}
  if(b.dataset.arMv){const id=b.closest('.ar-row').dataset.id;move(id,+b.dataset.arMv);const nb=$(`.ar-row[data-id="${id}"] [data-ar-mv="${b.dataset.arMv}"]`,dlg);nb&&!nb.disabled&&nb.focus();return}
  if(b.dataset.arDel){del(b.dataset.arDel);return}
  if(b.dataset.arRestore){restore(b.dataset.arRestore);return}
  if(b.hasAttribute('data-ar-showall')){LAY.hidden=[];save();apply();return}
  if(b.hasAttribute('data-ar-reset')){reset();return}
});
dlg.addEventListener('change',e=>{const c=e.target.closest('[data-ar-show]');if(!c)return;if(!setHidden(c.dataset.arShow,!c.checked))c.checked=true});
// drag to reorder (pointer events: mouse, touch and pen)
let drag=null;
dlg.addEventListener('pointerdown',e=>{
  const h=e.target.closest('.ar-handle');if(!h)return;
  const row=h.closest('.ar-row');e.preventDefault();
  drag={row,id:row.dataset.id,y:e.clientY};row.classList.add('dragging');h.setPointerCapture&&h.setPointerCapture(e.pointerId);
});
dlg.addEventListener('pointermove',e=>{
  if(!drag)return;e.preventDefault();
  const list=$('#arList',dlg);const rows=$$('.ar-row',list).filter(r=>r!==drag.row);
  let before=null;for(const r of rows){const bb=r.getBoundingClientRect();if(e.clientY<bb.top+bb.height/2){before=r;break}}
  if(before)list.insertBefore(drag.row,before);else list.appendChild(drag.row);
  const lb=list.getBoundingClientRect();if(e.clientY<lb.top+30)dlg.scrollBy(0,-12);else if(e.clientY>window.innerHeight-40)dlg.scrollBy(0,12);
});
function endDrag(){
  if(!drag)return;drag.row.classList.remove('dragging');
  const shown=$$('.ar-row',dlg).map(r=>r.dataset.id);
  const gone=LAY.order.filter(id=>!shown.includes(id));   // deleted research keeps its slot at the end
  LAY.order=shown.concat(gone);drag=null;save();apply();
}
dlg.addEventListener('pointerup',endDrag);dlg.addEventListener('pointercancel',endDrag);

/* ---------- 4. "See also" links placed in other sections ---------- */
function seeAlso(){
  $$('.rtr-seealso').forEach(x=>x.remove());
  const by={};
  TOPICS.filter(t=>!deleted(t.slug)).forEach(t=>(t.crossLinks||[]).filter(x=>(x.mode==='link'||(x.go&&x.go.rs))&&x.anchor).forEach(x=>{(by[x.anchor+'|'+(x.place||'after')]=by[x.anchor+'|'+(x.place||'after')]||[]).push([t,x])}));
  Object.entries(by).forEach(([k,list])=>{
    const [sel,place]=k.split('|');const a=$(sel);if(!a)return;
    const d=document.createElement('div');d.className='rtr-seealso';
    d.innerHTML='<span>See also</span>'+list.map(([t,x])=>`<button type="button" class="rs-chip" data-rs-go="${esc(t.slug)}" data-rs-x="${esc(x.id)}">Research · ${esc(t.short)} →</button>`).join('');
    if(place==='prepend')a.insertBefore(d,a.firstChild);else a.insertAdjacentElement('afterend',d);
  });
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-rs-go]');
  if(g){const s=g.dataset.rsGo;if(deleted(s)){offerRestore(s);return}APP.show(TID(s));const x=g.dataset.rsX;if(x)setTimeout(()=>{const p=document.getElementById('rs-'+s+'-where');p&&flash(p)},200);return}
  const back=e.target.closest('[data-goto^="r-"]');
  if(back){const s=back.dataset.goto.slice(2);if(deleted(s)){e.stopImmediatePropagation();offerRestore(s)}}
},true);
function offerRestore(s){const t=BYSLUG[s];if(!t)return;toast(`You deleted “${t.short}”.`,'Restore',()=>{restore(s);APP.show(TID(s))})}
function flash(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.remove('rs-flash');void el.offsetWidth;el.classList.add('rs-flash')}

/* ---------- 5. A research page ---------- */
const STRENGTH={strong:'Strong evidence',moderate:'Moderate evidence',weak:'Weak evidence',clinical:'Clinical guidance',practice:'Practitioner view',none:'Not rated'};
const SCLASS={strong:'ap-s-strong',moderate:'ap-s-moderate',weak:'ap-s-weak',clinical:'ap-s-strong',practice:'ap-s-none',none:'ap-s-none'};
const CARE={gp:'Worth gently suggesting a GP. A prompt to ask kindly, never a diagnosis.',urgent:'Act, don’t read: call 999 if speech suddenly slurs with face or arm weakness, even if it passes.'};
const KIND={clinical:'Clinical bodies and health services',review:'Reviews and meta-analyses',study:'Studies',practitioner:'Practitioners',web:'Other web pages',teacher:'Teacher notes on Read the Room (open in Ask, inside the Generator)'};
const PCL=Object.fromEntries(PEOPLE.map(p=>[p.k,p.l]));
const VS=new Map();   // per-topic view state
function vs(t){
  if(!VS.has(t.slug)){const s=get('rtr.research.'+t.slug+'.v1',{});
    VS.set(t.slug,{q:'',stream:s.stream||'both',person:'all',closed:s.closed||[],order:s.order||[],hidden:s.hidden||[],sopen:s.sopen||[],shidden:s.shidden||[],ties:s.ties!==false,what:s.what!=null?s.what:matchMedia('(min-width:760px)').matches,arrange:false})}
  return VS.get(t.slug);
}
function saveVS(t){const v=vs(t);put('rtr.research.'+t.slug+'.v1',{stream:v.stream,closed:v.closed,order:v.order,hidden:v.hidden,sopen:v.sopen,shidden:v.shidden,ties:v.ties,what:v.what})}
function partsOrdered(t){const v=vs(t),ids=t.parts.map(p=>p.id);const o=v.order.filter(id=>ids.includes(id));ids.forEach(id=>{if(!o.includes(id))o.push(id)});return o.map(id=>t.parts.find(p=>p.id===id))}
function partItems(p){return p.subs?p.subs.flatMap(x=>x.items):p.items}
function allSubIds(t){return t.parts.flatMap(p=>(p.subs||[]).map(x=>x.id))}
function srcNums(t){const n={};let i=0;Object.keys(t.sources).forEach(k=>{n[k]=++i});return n}
function pass(t,it){const v=vs(t);
  if(v.stream!=='both'&&it.stream!==v.stream)return false;
  if(v.person!=='all'&&!(it.pc||[]).includes(v.person))return false;
  if(v.q){const hay=(it.text+' '+(it.tie||'')+' '+(it.who||'')+' '+(it.src||[]).map(s=>t.sources[s].t).join(' ')+' '+(it.pc||[]).map(k=>PCL[k]).join(' ')).toLowerCase();if(!v.q.split(/\s+/).every(w=>hay.includes(w)))return false}
  return true}
function srcLink(t,k,n){const s=t.sources[k];const short=esc(s.t.split(':')[0]);
  if(s.u.startsWith('ask:'))return `<button type="button" class="rs-src rs-ask" data-rs-ask="${esc(s.u.slice(4))}" title="${esc(s.t)}">[${n}] ${short} · open in Ask (Generator)</button>`;
  return `<a class="rs-src" href="${esc(s.u)}" target="_blank" rel="noopener" title="${esc(s.t)}">[${n}] ${short} ↗</a>`}
function card(t,it,N){
  const v=vs(t),b=[];
  b.push(it.stream==='main'?'<span class="ap-b ap-main">Mainstream</span>':'<span class="ap-b ap-non">Non-mainstream</span>');
  b.push(`<span class="ap-b ${SCLASS[it.strength||'none']}">${STRENGTH[it.strength||'none']}</span>`);
  if(it.who)b.push(`<span class="ap-b ap-teach">${esc(it.who)}</span>`);
  if(it.care)b.push('<span class="ap-b ap-care">'+(it.care==='urgent'?'Urgent: call 999':'When to suggest a GP')+'</span>');
  return `<article class="vcard ap-card ap-point rs-item${it.care?' is-care':''}" id="rs-${esc(t.slug)}-${esc(it.id)}"><div class="vbody">
    ${it.care?`<div class="vsrc">${it.care==='urgent'?'Act, don’t read':'Wellbeing & care sign'}</div>`:''}
    <p class="vsum rs-text">${esc(it.text)}</p>
    ${it.tie&&v.ties?`<p class="rs-tie"><b>For reading people:</b> ${esc(it.tie)}</p>`:''}
    ${it.care?`<p class="ap-warn ap-care-note">${esc(CARE[it.care])}</p>`:''}
    <div class="vtags ap-tags">${b.join('')}</div>
    ${(it.pc||[]).length?`<div class="rs-pcs">${it.pc.map(k=>`<button type="button" class="rs-pc${v.person===k?' on':''}" data-rs-p="${esc(k)}">${esc(PCL[k]||k)}</button>`).join('')}</div>`:''}
    ${(it.src||[]).length?`<div class="ap-src rs-srcs">${it.src.map(k=>srcLink(t,k,N[k])).join('')}</div>`:''}
  </div></article>`;
}
function subsHtml(t,subs,N){
  const v=vs(t),slug=esc(t.slug);
  const chips=`<div class="rs-subbar" role="group" aria-label="Background angles: tap to show or hide">
    <span class="rs-sublab">Angles</span>${subs.map(({sb,on,items})=>`<button type="button" class="rs-chip rs-subchip${on?' on':''}" data-rs-sub="${esc(sb.id)}" aria-pressed="${on}">${esc(sb.short||sb.title)} <span class="apn">${sb.items.length?items.length:0}</span></button>`).join('')}
    <span class="rs-subbtns"><button type="button" class="rs-tg" data-rs-act="subs-all">All on</button><button type="button" class="rs-tg" data-rs-act="subs-none">All off</button><button type="button" class="rs-tg" data-rs-act="subs-open">Open all</button><button type="button" class="rs-tg" data-rs-act="subs-close">Close all</button></span></div>`;
  const flt=v.q||v.stream!=='both'||v.person!=='all';
  const on=subs.filter(x=>x.on&&(!flt||x.items.length||!x.sb.items.length));
  if(!on.length)return chips+'<p class="caveat">'+(subs.some(x=>x.on)?'No angle matches your filters.':'All angles are switched off. Turn some on above.')+'</p>';
  return chips+on.map(({sb,items})=>{
    const nm=sb.items.filter(i=>i.stream==='main').length,nn=sb.items.length-nm,open=v.q||v.sopen.includes(sb.id);
    return `<details class="rs-sub" id="rs-${slug}-s-${esc(sb.id)}" data-sub="${esc(sb.id)}" ${open?'open':''}>
      <summary><span class="rs-ph"><span class="rs-pt">${esc(sb.title)}</span><span class="count">${items.length}${items.length!==sb.items.length?' of '+sb.items.length:''}</span></span>
        <span class="chev" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg></span></summary>
      <div class="rs-subbody">
        ${sb.blurb?`<p class="caveat rs-blurb">${esc(sb.blurb)}</p>`:''}
        ${sb.items.length?`<div class="rs-subsum"><div class="vtags ap-tags">${nm?`<span class="ap-b ap-main">Mainstream ${nm}</span>`:''}${nn?`<span class="ap-b ap-non">Non-mainstream ${nn}</span>`:''}<span class="ap-b ${SCLASS[sb.strength||'none']}">${STRENGTH[sb.strength||'none']} overall</span></div>
          ${(sb.pc||[]).length?`<div class="rs-pcs">${sb.pc.map(k=>`<button type="button" class="rs-pc${v.person===k?' on':''}" data-rs-p="${esc(k)}">${esc(PCL[k]||k)}</button>`).join('')}</div>`:''}
          ${sb.read&&v.ties?`<p class="rs-tie rs-subread"><b>For reading people:</b> ${esc(sb.read)}</p>`:''}</div>`:`<p class="caveat rs-gap"><b>Nothing found.</b> ${esc(sb.gap||'')}</p>`}
        ${items.length?items.map(it=>card(t,it,N)).join(''):(sb.items.length?'<p class="caveat">Nothing in this angle matches your filters.</p>':'')}
        ${(sb.src||[]).length?`<details class="rs-subsrc"><summary>Sources for this angle <span class="count">${sb.src.length}</span></summary><div class="ap-src rs-srcs">${sb.src.map(k=>srcLink(t,k,N[k])).join('')}</div></details>`:''}
      </div></details>`}).join('')}
function render(t){
  const sec=document.getElementById('tab-'+TID(t.slug));if(!sec)return;
  const v=vs(t),N=srcNums(t),parts=partsOrdered(t);
  const all=t.parts.flatMap(partItems);
  const nMain=all.filter(i=>i.stream==='main').length;
  const shownParts=parts.filter(p=>!v.hidden.includes(p.id)).map(p=>{
    if(!p.subs)return{p,items:p.items.filter(it=>pass(t,it)),all:p.items.length};
    const subs=p.subs.map(sb=>({sb,on:!v.shidden.includes(sb.id),items:sb.items.filter(it=>pass(t,it))}));
    return{p,subs,items:subs.filter(x=>x.on).flatMap(x=>x.items),all:subs.filter(x=>x.on).reduce((a,x)=>a+x.sb.items.length,0)}});
  const total=shownParts.reduce((a,x)=>a+x.items.length,0);
  // people chips: counts within the current stream + search
  const sv=v.person;v.person='all';const base=all.filter(it=>pass(t,it));v.person=sv;
  const cnt=k=>k==='all'?base.length:base.filter(it=>(it.pc||[]).includes(k)).length;
  const sel=PEOPLE.find(p=>p.k===v.person);
  const isOpen=id=>!v.closed.includes(id);
  const where=(t.crossLinks||[]);
  const groups={};Object.entries(t.sources).forEach(([k,s])=>{(groups[s.kind]=groups[s.kind]||[]).push([k,s])});
  sec.innerHTML=`<div class="rs-wrap${v.arrange?' rs-arranging':''}">
  <header class="rs-head">
    <button type="button" class="link rs-back-hub" data-rs-act="hub">‹ All research</button><div class="rs-kicker">${esc(t.group||t.kicker||'Research')}${t.added?' · added '+esc(day(t.added)):''}${t.updated&&t.updated!==t.added?' · updated '+esc(day(t.updated)):''}</div>
    <h2 class="rs-title">${esc(t.title)}</h2>
    <p class="rs-lede">${esc(t.summary)}</p>
    <p class="rs-meta">${all.length} points · ${Object.keys(t.sources).length} sources · ${nMain} Mainstream · ${all.length-nMain} Non-mainstream</p>
    <div class="rs-sectools" role="group" aria-label="This section">
      <button type="button" class="ghost" data-rs-act="arrange-all">⇅ Arrange sections</button>
      <button type="button" class="ghost" data-rs-act="left" aria-label="Move this section earlier in the tab bar">← Earlier</button>
      <button type="button" class="ghost" data-rs-act="right" aria-label="Move this section later in the tab bar">Later →</button>
      <button type="button" class="ghost" data-rs-act="hide">${LAY.hidden.includes(TID(t.slug))?'Pin to tab bar':'Unpin from tab bar'}</button>
      <button type="button" class="ghost rs-danger" data-rs-act="delete">Delete section</button>
    </div>
  </header>
  <div class="rs-bar">
    <input type="search" class="rs-search" placeholder="Search this research… e.g. pause, braces, stereotype" aria-label="Search this research" value="${esc(v.q)}" autocomplete="off">
  </div>
  <div class="rs-ctl">
    <div class="regions rs-stream" role="group" aria-label="Mainstream or non-mainstream">${[['both','Both'],['main','Mainstream'],['non','Non-mainstream']].map(([k,l])=>`<button type="button" class="${v.stream===k?'on':''}" data-rs-stream="${k}" aria-pressed="${v.stream===k}">${l}</button>`).join('')}</div>
    <div class="rs-toggles">
      <button type="button" class="rs-tg" data-rs-act="expand">Expand all</button>
      <button type="button" class="rs-tg" data-rs-act="collapse">Collapse all</button>
      <button type="button" class="rs-tg${v.ties?' on':''}" data-rs-act="ties" aria-pressed="${v.ties}">“For reading people” notes</button>
      <button type="button" class="rs-tg${v.arrange?' on':''}" data-rs-act="parts" aria-pressed="${v.arrange}">Arrange parts</button>
    </div>
  </div>
  <details class="ap-legend rs-pcbox" id="rs-pc" ${v.person!=='all'?'open':''}><summary>What are you noticing about the person? <span class="count">${v.person==='all'?'20 categories':esc(PCL[v.person])}</span></summary>
    <div class="rs-pcgrid">${[{k:'all',l:'Everyone'}].concat(PEOPLE).map(c=>{const n=cnt(c.k);return `<button type="button" class="rs-pc${c.k===v.person?' on':''}" data-rs-p="${esc(c.k)}" ${n||c.k===v.person?'':'disabled'} title="${esc(c.d||'')}">${esc(c.l)} <span class="apn">${n}</span></button>`}).join('')}</div>
    ${sel?`<p class="caveat"><b>${esc(sel.l)}:</b> ${esc(sel.d)}</p>`:''}
  </details>
  <div class="ap-jump rs-toc" role="navigation" aria-label="Jump to a part">${shownParts.filter(x=>x.items.length).map(x=>`<button type="button" data-rs-j="rs-${esc(t.slug)}-p-${esc(x.p.id)}">${esc(x.p.title.split(':')[0])} <span class="apn">${x.items.length}</span></button>`).join('')}<button type="button" data-rs-j="rs-${esc(t.slug)}-where">Where else</button><button type="button" data-rs-j="rs-${esc(t.slug)}-src">Sources</button></div>
  <p class="caveat rs-count">${total===all.length?`Showing all ${total} points.`:`Showing ${total} of ${all.length} points.`}${v.q||v.stream!=='both'||v.person!=='all'?' <button type="button" class="link rs-clear" data-rs-act="clear">Clear filters</button>':''}</p>
  ${v.hidden.length?`<div class="rs-hiddenparts"><span>Hidden parts:</span>${v.hidden.map(id=>{const p=t.parts.find(x=>x.id===id);return p?`<button type="button" class="rs-chip" data-rs-unhide="${esc(id)}">${esc(p.title.split(':')[0])} · show</button>`:''}).join('')}</div>`:''}
  <section class="rs-where vcard${v.what?' show-what':''}" id="rs-${esc(t.slug)}-where"><div class="vbody">
    <div class="rs-whead"><div class="vsrc">Where else this lives <span class="apn">${where.length}</span></div><button type="button" class="rs-tg${v.what?' on':''}" data-rs-act="what" aria-pressed="${!!v.what}">${v.what?'Hide details':'What’s in each'}</button></div>
    <p class="vsum">Outside research never goes into the Hughes-only parts (Profile, Body, Talk, the Hughes-only Generator) or the teachers-only Blend Generator. Those get a “See also” link back here instead.</p>
    <div class="rs-wgrid">${where.map(x=>`<button type="button" class="rs-wbtn" data-rs-x="${esc(x.id)}"><b>${esc(x.label)}</b><span class="rs-wmode ${x.mode==='content'?'is-c':'is-l'}">${x.mode==='content'?'Content':'See-also link'}</span><small>${esc(x.what)}</small></button>`).join('')}</div>
  </div></section>
  ${shownParts.map(({p,items,subs,all:pall},i)=>`<details class="group rs-part" id="rs-${esc(t.slug)}-p-${esc(p.id)}" data-part="${esc(p.id)}" ${isOpen(p.id)||v.q?'open':''}>
    <summary><span class="rs-ph"><span class="rs-pt">${esc(p.title)}</span><span class="count">${items.length}${items.length!==pall?' of '+pall:''}</span></span>
      <span class="rs-pa"><button type="button" class="rs-pm" data-rs-pm="-1" aria-label="Move part up" ${i===0?'disabled':''}>↑</button><button type="button" class="rs-pm" data-rs-pm="1" aria-label="Move part down" ${i===shownParts.length-1?'disabled':''}>↓</button><button type="button" class="rs-pm rs-ph-hide" data-rs-ph="1" aria-label="Hide this part">Hide</button></span>
      <span class="chev" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg></span></summary>
    <div class="rs-pbody">${p.blurb?`<p class="caveat rs-blurb">${esc(p.blurb)}</p>`:''}${subs?subsHtml(t,subs,N):(items.length?items.map(it=>card(t,it,N)).join(''):'<p class="caveat">Nothing in this part matches your filters.</p>')}</div>
  </details>`).join('')}
  <section class="rs-tail">
    <h3 class="ap-h">Gaps in the evidence <span class="count">${(t.gaps||[]).length}</span></h3>
    <div class="vcard"><div class="vbody"><ul class="ap-gl rs-gaps">${(t.gaps||[]).map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div></div>
    <h3 class="ap-h" id="rs-${esc(t.slug)}-src">Sources <span class="count">${Object.keys(t.sources).length}</span></h3>
    <p class="caveat">Summaries are written in my own words. No long quotes. Links open the original.</p>
    ${Object.keys(KIND).filter(k=>groups[k]).map(k=>`<details class="ap-legend ap-srcd rs-srcd" ${k!=='teacher'?'open':''}><summary>${esc(KIND[k])} <span class="count">${groups[k].length}</span></summary><ol class="rs-sl">${groups[k].map(([key,s])=>`<li value="${N[key]}">${s.u.startsWith('ask:')?`<button type="button" class="link" data-rs-ask="${esc(s.u.slice(4))}">${esc(s.t)}</button>`:`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)} ↗</a>`}</li>`).join('')}</ol></details>`).join('')}
    <details class="ap-legend"><summary>What the tags mean</summary>
      <p><b>Mainstream</b>: research, clinical bodies (ASHA, RCSLT, NHS) and peer-reviewed studies. <b>Non-mainstream</b>: teacher or practitioner views (Hughes, Van Edwards, Giang, clinicians’ experience). Useful, but not tested evidence.</p>
      <p><b>Strong / Moderate / Weak evidence</b> is how solid the research is. <b>Clinical guidance</b> is what professional bodies advise. <b>Practitioner view</b> is a teacher’s or practitioner’s principle applied here.</p>
      <p><b>For reading people</b> notes tie each point back to Read the Room. They’re prompts to ask, never verdicts. The six needs are listening prompts, never labels. Every line passes the sincerity test.</p>
      <p><b>When to suggest a GP / Urgent</b> marks health items. They’re not for diagnosing anyone.</p>
    </details>
    ${t.asked?`<p class="caveat rs-asked">${esc(t.asked)}</p>`:''}
  </section>
  </div>`;
  sec.dataset.rendered='1';
  seeAlso();   // See-also chips anchored inside this research page (e.g. links from other research topics)
}
function rerender(t,keepFocus){
  const sec=document.getElementById('tab-'+TID(t.slug));const a=document.activeElement;const pos=a&&a.classList.contains('rs-search')?a.selectionStart:null;
  render(t);
  if(pos!=null){const s=$('.rs-search',sec);s.focus();try{s.setSelectionRange(pos,pos)}catch(e){}}
}
function topicOf(el){const s=el.closest('section.rs');return s&&BYSLUG[s.dataset.slug]}
main.addEventListener('input',e=>{const s=e.target.closest('.rs-search');if(!s||s.classList.contains('rs-hubsearch'))return;const t=topicOf(s);vs(t).q=s.value.trim().toLowerCase();rerender(t)});
main.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('rs-sub')){const t=topicOf(d),v=vs(t);if(v.q)return;const id=d.dataset.sub;v.sopen=v.sopen.filter(x=>x!==id);if(d.open)v.sopen.push(id);saveVS(t);return}
  if(!d.classList||!d.classList.contains('rs-part'))return;const t=topicOf(d),v=vs(t);if(v.q)return;
  const id=d.dataset.part;v.closed=v.closed.filter(x=>x!==id);if(!d.open)v.closed.push(id);saveVS(t)},true);
main.addEventListener('click',e=>{
  const sec=e.target.closest('section.rs');if(!sec)return;const t=BYSLUG[sec.dataset.slug],v=vs(t);
  const b=e.target.closest('button');if(!b)return;
  if(b.closest('summary')&&(b.dataset.rsPm||b.dataset.rsPh)){e.preventDefault();e.stopPropagation();
    const id=b.closest('.rs-part').dataset.part;
    if(b.dataset.rsPh){v.hidden.push(id);saveVS(t);rerender(t);toast('Part hidden.','Undo',()=>{v.hidden=v.hidden.filter(x=>x!==id);saveVS(t);rerender(t)});return}
    const o=partsOrdered(t).map(p=>p.id).filter(x=>!v.hidden.includes(x)).concat(v.hidden);const i=o.indexOf(id),j=i+(+b.dataset.rsPm);if(j<0||j>=o.length)return;
    o.splice(i,1);o.splice(j,0,id);v.order=o;saveVS(t);rerender(t);const nb=$(`[data-part="${id}"] [data-rs-pm="${b.dataset.rsPm}"]`,sec);nb&&!nb.disabled&&nb.focus();return}
  if(b.dataset.rsSub){const id=b.dataset.rsSub;v.shidden=v.shidden.includes(id)?v.shidden.filter(x=>x!==id):v.shidden.concat(id);if(!v.shidden.includes(id)&&!v.sopen.includes(id))v.sopen.push(id);saveVS(t);rerender(t);const nb=$(`[data-rs-sub="${id}"]`,sec);nb&&nb.focus();return}
  if(b.dataset.rsStream){v.stream=b.dataset.rsStream;saveVS(t);rerender(t);return}
  if(b.dataset.rsP){v.person=v.person===b.dataset.rsP&&b.dataset.rsP!=='all'?'all':b.dataset.rsP;rerender(t);const pc=$('#rs-pc',sec);if(b.closest('.rs-item'))pc&&pc.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(b.dataset.rsJ){const el=document.getElementById(b.dataset.rsJ);if(el){if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'})}return}
  if(b.dataset.rsUnhide){v.hidden=v.hidden.filter(x=>x!==b.dataset.rsUnhide);saveVS(t);rerender(t);return}
  if(b.dataset.rsAsk){openAsk(b.dataset.rsAsk);return}
  if(b.dataset.rsX){goCross(t,(t.crossLinks||[]).find(x=>x.id===b.dataset.rsX));return}
  const act=b.dataset.rsAct;if(!act)return;
  if(act==='expand'||act==='collapse'){v.closed=act==='collapse'?t.parts.map(p=>p.id):[];v.sopen=act==='expand'?allSubIds(t):[];saveVS(t);$$('.rs-part,.rs-sub',sec).forEach(d=>d.open=act==='expand');return}
  if(act==='subs-all'||act==='subs-none'){v.shidden=act==='subs-none'?allSubIds(t):[];saveVS(t);rerender(t);return}
  if(act==='subs-open'||act==='subs-close'){v.sopen=act==='subs-open'?allSubIds(t).filter(x=>!v.shidden.includes(x)):[];saveVS(t);rerender(t);return}
  if(act==='ties'){v.ties=!v.ties;saveVS(t);rerender(t);return}
  if(act==='what'){v.what=!v.what;saveVS(t);rerender(t);return}
  if(act==='parts'){v.arrange=!v.arrange;rerender(t);if(v.arrange)toast('Use ↑ ↓ and Hide on each part. Tap “Arrange parts” again when done.');return}
  if(act==='clear'){v.q='';v.stream='both';v.person='all';saveVS(t);rerender(t);return}
  if(act==='arrange-all'){openArrange();return}
  if(act==='hub'){APP.show('research');return}
  if(act==='left'||act==='right'){move(TID(t.slug),act==='left'?-1:1);const vis=visibleIds(),i=vis.indexOf(TID(t.slug));toast(i>=0?`Now tab ${i+1} of ${vis.length}.`:'Moved. It’s hidden from the tab bar, so open it from Arrange.');return}
  if(act==='hide'){const h=!LAY.hidden.includes(TID(t.slug));if(setHidden(TID(t.slug),h)){rerender(t);toast(h?'Unpinned from the tab bar. It stays in the Research tab.':'Pinned to the tab bar.',h?'Undo':'',()=>{setHidden(TID(t.slug),false);rerender(t)})}return}
  if(act==='delete'){del(t.slug);return}
});
function openAsk(id){APP.show('ask');if(window.HUB&&HUB.askMode)HUB.askMode('blend','ask');setTimeout(()=>{window.ASK_UI_BLEND&&ASK_UI_BLEND.ask('',id)},60)}
function whenReady(test,fn,tries){tries=tries||40;if(test())return fn();if(tries<=0)return;setTimeout(()=>whenReady(test,fn,tries-1),100)}
function goCross(t,x){
  if(!x)return;const g=x.go||{};
  if(g.rs){openItem(g.rs);return}
  if(g.href){location.href=g.href;return}
  if(g.scroll){const el=document.getElementById(g.scroll);if(el){if(el.tagName==='DETAILS')el.open=true;flash(el)}return}
  if(g.ask){APP.show('ask');window.HUB&&HUB.askMode&&HUB.askMode(g.ask,g.gen?'lines':'ask');setTimeout(()=>{const s=$(`.rtr-seealso [data-rs-go="${t.slug}"]`,$('#tab-ask'));s&&flash(s.parentNode)},200);return}
  if(g.ap||g.apt){APP.show('watch');const seg=$('#watchSeg [data-ap]');seg&&seg.click();
    whenReady(()=>$('#apTopics button[data-ap-t="all"]'),()=>{const tb=$(`#apTopics button[data-ap-t="${g.apt||'all'}"]`)||$('#apTopics button[data-ap-t="all"]');tb&&tb.click();const s=$('#apSearch');if(s){s.value=g.apt?'':g.ap;s.dispatchEvent(new Event('input',{bubbles:true}))}
      setTimeout(()=>{const l=$('#apList');l&&l.scrollIntoView({behavior:'smooth',block:'start'})},150)});return}
  if(g.tab){APP.show(g.tab);setTimeout(()=>{const s=$(`.rtr-seealso [data-rs-go="${t.slug}"]`,$('#tab-'+g.tab));if(s)flash(s.parentNode)},200)}
}
document.addEventListener('tabshow',e=>{const id=e.detail||'';if(!id.startsWith('r-'))return;const t=BYSLUG[id.slice(2)];if(t&&!document.getElementById('tab-'+id).dataset.rendered)render(t)});


/* ---------- Research hub page ---------- */
const HV={q:'',g:'all'};
function markHub(){const hb=$('.rs-hubbtn',nav);if(!hb)return;const a=$('.tab.active');const id=a?a.id.replace(/^tab-/,''):'';
  const on=id==='research'||(isR(id)&&!visibleIds().includes(id));hb.classList.toggle('active',on)}
function topicCount(t){return t.n||0}
function renderHub(){
  const sec=$('#tab-research');if(!sec)return;
  const live=LAY.order.filter(id=>isR(id)&&!deleted(id.slice(2))).map(id=>BYSLUG[id.slice(2)]);
  const groups=[...new Set(live.map(t=>t.group||'Topics'))];
  const q=HV.q.toLowerCase();
  const show=live.filter(t=>(HV.g==='all'||(t.group||'Topics')===HV.g)&&(!q||(t.title+' '+t.short+' '+t.summary+' '+(t.group||'')).toLowerCase().includes(q)));
  const dels=LAY.deleted.map(s=>BYSLUG[s]).filter(Boolean);
  const vis=visibleIds();
  sec.innerHTML=`<div class="rs-wrap">
  <header class="rs-head"><div class="rs-kicker">Research</div><h2 class="rs-title">All research topics</h2>
    <p class="rs-lede">Deep, sourced research for reading people, one topic per page. Every page has the same tools, a Background &amp; development part and a “Where else this lives” panel.</p>
    <p class="rs-meta">${live.length} topics · ${live.reduce((a,t)=>a+topicCount(t),0)} points · ${live.reduce((a,t)=>a+Object.keys(t.sources).length,0)} sources</p>
    <div class="rs-sectools"><button type="button" class="ghost" data-hub-act="arrange">⇅ Arrange sections</button></div></header>
  <div class="rs-bar"><input type="search" class="rs-search rs-hubsearch" placeholder="Search topics… e.g. needs, voice, lying" aria-label="Search research topics" value="${esc(HV.q)}" autocomplete="off"></div>
  ${groups.length>1?`<div class="regions rs-hubgroups" role="group" aria-label="Topic groups">${['all'].concat(groups).map(g=>`<button type="button" class="${HV.g===g?'on':''}" data-hub-g="${esc(g)}" aria-pressed="${HV.g===g}">${g==='all'?'All':esc(g)}</button>`).join('')}</div>`:''}
  <div class="rs-hublist">${show.map(t=>{const id=TID(t.slug),pinned=vis.includes(id),i=live.indexOf(t);return `<article class="vcard rs-hubcard" data-slug="${esc(t.slug)}"><div class="vbody">
    <button type="button" class="rs-hubopen" data-hub-open="${esc(t.slug)}"><span class="rs-kicker">${esc(t.group||'Topics')}</span><b>${esc(t.title)}</b><small>${esc(t.summary)}</small><span class="rs-hubn">${topicCount(t)} points · ${Object.keys(t.sources).length} sources${pinned?' · in tab bar':''}</span></button>
    <div class="rs-hubctl"><button type="button" class="rs-tg${pinned?' on':''}" data-hub-pin="${esc(t.slug)}" aria-pressed="${pinned}">${pinned?'Pinned to tab bar':'Pin to tab bar'}</button>
      <button type="button" class="rs-pm" data-hub-mv="-1" data-slug="${esc(t.slug)}" aria-label="Move ${esc(t.short)} earlier" ${i===0?'disabled':''}>↑</button><button type="button" class="rs-pm" data-hub-mv="1" data-slug="${esc(t.slug)}" aria-label="Move ${esc(t.short)} later" ${i===live.length-1?'disabled':''}>↓</button>
      <button type="button" class="rs-pm rs-ph-hide" data-hub-del="${esc(t.slug)}" aria-label="Delete ${esc(t.short)}">Delete</button></div>
  </div></article>`}).join('')||'<p class="caveat">No topic matches.</p>'}</div>
  ${dels.length?`<h3 class="ap-h">Deleted research <span class="count">${dels.length}</span></h3>${dels.map(t=>`<div class="ar-drow"><span><b>${esc(t.short)}</b> <small>${esc(t.title)}</small></span><button type="button" class="ghost" data-hub-restore="${esc(t.slug)}">Restore</button></div>`).join('')}`:''}
  <p class="caveat">Pinned topics also get their own tab. Order, pins and deletions are saved on this device only.</p>
  </div>`;
}
main.addEventListener('input',e=>{const s=e.target.closest('.rs-hubsearch');if(!s)return;HV.q=s.value.trim();const pos=s.selectionStart;renderHub();const n=$('.rs-hubsearch');n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}});
main.addEventListener('click',e=>{
  const sec=e.target.closest('#tab-research');if(!sec)return;const b=e.target.closest('button');if(!b)return;
  if(b.dataset.hubG){HV.g=b.dataset.hubG;renderHub();return}
  if(b.dataset.hubOpen){APP.show(TID(b.dataset.hubOpen));return}
  if(b.dataset.hubPin){const id=TID(b.dataset.hubPin),pin=LAY.hidden.includes(id);if(setHidden(id,!pin))toast(pin?'Pinned to the tab bar.':'Unpinned. It stays here in Research.');return}
  if(b.dataset.hubMv){const id=TID(b.dataset.slug),d=+b.dataset.hubMv;const live=LAY.order.filter(x=>isR(x)&&!deleted(x.slice(2)));const j=live.indexOf(id)+d;if(j<0||j>=live.length)return;
    const o=LAY.order,a=o.indexOf(id),c=o.indexOf(live[j]);o.splice(a,1);o.splice(c,0,id);save();apply();const nb=$(`[data-hub-mv="${d}"][data-slug="${b.dataset.slug}"]`,sec);nb&&!nb.disabled&&nb.focus();return}
  if(b.dataset.hubDel){del(b.dataset.hubDel);renderHub();return}
  if(b.dataset.hubRestore){restore(b.dataset.hubRestore);renderHub();return}
  if(b.dataset.hubAct==='arrange'){openArrange();return}
});
document.addEventListener('tabshow',e=>{const id=e.detail||'';if(id==='research')renderHub();setTimeout(markHub,0)});


function openItem(slug,itemId,partId,subId){
  if(!slug||!BYSLUG[slug])return;
  if(deleted(slug)){offerRestore(slug);return}
  const t=BYSLUG[slug], v=vs(t);
  v.q=''; v.stream='both'; v.person='all';
  if(partId){v.hidden=(v.hidden||[]).filter(id=>id!==partId);v.closed=(v.closed||[]).filter(id=>id!==partId)}
  if(subId){v.shidden=(v.shidden||[]).filter(id=>id!==subId);if(!(v.sopen||[]).includes(subId))v.sopen=(v.sopen||[]).concat(subId)}
  saveVS(t);
  APP.show(TID(slug));
  const go=()=>{
    render(t);
    const el=document.getElementById(itemId?('rs-'+slug+'-'+itemId):'')
      ||document.getElementById(subId?('rs-'+slug+'-s-'+subId):'')
      ||document.getElementById(partId?('rs-'+slug+'-p-'+partId):'')
      ||document.getElementById('tab-'+TID(slug));
    if(!el)return;
    let d=el; if(el.tagName==='DETAILS')el.open=true;
    while((d=d.parentElement)){if(d.tagName==='DETAILS')d.open=true}
    flash(el);
  };
  whenReady(()=>BYSLUG[slug], go);
}

/* ---------- 6. Boot: apply layout, honour #r-<slug> links ---------- */
apply();
const h0=(window.RTR_HASH0||'').slice(1);
if(h0==='research'&&TOPICS.length){APP.show('research')}else if(h0.startsWith('r-')&&BYSLUG[h0.slice(2)]){
  if(deleted(h0.slice(2)))offerRestore(h0.slice(2));else APP.show(h0);
}else{
  const cur=($('.tab.active')||{}).id||'';const id=cur.replace(/^tab-/,'');
  if(!h0&&id==='say'&&LAY.hidden.includes('say')){const f=visibleIds()[0];if(f)APP.show(f)}
}
window.RTR_RESEARCH_UI={open:s=>APP.show(TID(s)),openItem,arrange:openArrange,layout:()=>snapshot()};
})();
