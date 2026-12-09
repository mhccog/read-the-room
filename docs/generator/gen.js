/* Read the Room · Generator: connected lines for different people, with how to say each one.
   Rule-based and offline. Two strictly separate data files: generator/hughes.js (window.GEN_HUGHES,
   Hughes Ask KB only) and generator/blend.js (window.GEN_BLEND, Blend Ask KB only). This file holds no
   content: it only arranges whichever one data file the current mode points at, so the modes never mix.
   Public API (window.GEN_UI): render(mode), open(mode, typeId, sitId, lineId), state(mode). */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='rtr.gen.v1';
const DATA={hughes:()=>window.GEN_HUGHES,blend:()=>window.GEN_BLEND};
const ROOT={hughes:'#genHughes',blend:'#genBlend'};
let ST={};try{ST=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){ST={}}
function st(m){ST[m]=ST[m]||{type:'',sit:'',seed:0,more:false};return ST[m]}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
const FIELD_LABEL={body:'Body',tone:'Tone',melody:'Melody',pitch:'Pitch',pace:'Pace',volume:'Volume',pause:'Pause'};
const FIELD_ICON={body:'🧍',tone:'🙂',melody:'〰',pitch:'↕',pace:'⏱',volume:'🔉',pause:'⏸'};
const SLOT_LABEL={first:'Say first',open:'Opener',follow:'Follow-up',bridge:'Bridge',close:'Close'};
const PATH={rise:'M3 14 C16 14 27 12 41 4',fall:'M3 5 C16 5 27 7 41 14',risefall:'M3 12 C11 12 15 3 21 3 C27 3 31 14 41 14',
  lowfall:'M3 11 C16 11 28 13 41 16',level:'M3 9 L29 9 C34 9 37 10 41 12',ask:'M3 12 C18 12 30 11 41 6'};
const END={rise:[41,4],fall:[41,14],risefall:[41,14],lowfall:[41,16],level:[41,12],ask:[41,6]};
function contour(c,label){const p=PATH[c]||PATH.level,e=END[c]||END.level;
  return `<span class="gen-ct gen-ct-${esc(c)}" role="img" aria-label="Pitch: ${esc(label)}" title="Pitch: ${esc(label)}"><svg viewBox="0 0 44 18" width="44" height="18" aria-hidden="true"><path d="M3 17H41" class="gen-ct-base"/><path d="${p}" class="gen-ct-line"/><circle cx="${e[0]}" cy="${e[1]}" r="2.4" class="gen-ct-dot"/></svg></span>`}
function mark(t,k){if(!k)return esc(t);const i=t.toLowerCase().indexOf(k.toLowerCase());if(i<0)return esc(t);
  return esc(t.slice(0,i))+'<b class="gen-key">'+esc(t.slice(i,i+k.length))+'</b>'+esc(t.slice(i+k.length))}
function srcChips(D,ids,cls){return (ids||[]).filter(k=>D.srcs[k]).map(k=>`<button type="button" class="gen-src ${cls||''}" data-gen-src="${esc(k)}" title="Open this note in Ask">${esc(D.srcs[k])}</button>`).join('')}
function typeOf(D,id){return D.types.find(t=>t.id===id)}
function sitOf(D,id){return D.sits.find(s=>s.id===id)}
function pick(list,seed,pin){if(!list||!list.length)return null;if(pin){const f=list.find(x=>x.id===pin);if(f)return f}return list[((seed%list.length)+list.length)%list.length]}
/* The connected set: opener → follow-up → bridge → follow-up → bridge → close. A situation swaps in its own
   opener and close and adds one follow-up and one bridge, so the set still reads as one conversation. */
function buildSet(D,s){
  const T=typeOf(D,s.type);if(!T)return null;const S=s.sit?sitOf(D,s.sit):null;const n=s.seed||0,pin=s.pin||'';
  const seq=[];
  seq.push(['open',pick(S?S.open:T.open,n,pin)]);
  seq.push(['follow',pick(T.follow,n,pin)]);
  seq.push(['bridge',pick(T.bridge,n,pin)]);
  seq.push(['follow',S?pick(S.follow,n,pin):pick(T.follow,n+1,pin)]);
  seq.push(['bridge',S?pick(S.bridge,n,pin):pick(T.bridge,n+1,pin)]);
  seq.push(['close',pick(S?S.close:T.close,n,pin)]);
  return {T,S,first:T.first,seq:seq.filter(x=>x[1])};
}
function delivery(D,line,S,open){
  const r=D.rules[line.i];if(!r)return '';
  const rows=D.fields.map(f=>`<li class="gen-dl-row"><span class="gen-dl-k"><i aria-hidden="true">${FIELD_ICON[f]}</i>${FIELD_LABEL[f]}</span><span class="gen-dl-v">${esc(r[f][0])}${f==='melody'?' '+contour(r.c,D.contours[r.c]):''} ${srcChips(D,r[f][1],'gen-src-s')}</span></li>`).join('');
  return `<details class="gen-how"${open?' open':''}><summary><span>How to say it</span><span class="gen-how-sum">${esc(D.contours[r.c])}</span></summary>
    <ul class="gen-dl">${rows}${S?`<li class="gen-dl-row gen-dl-sit"><span class="gen-dl-k"><i aria-hidden="true">◎</i>${esc(S.label)}</span><span class="gen-dl-v">${esc(S.note)} ${srcChips(D,S.src,'gen-src-s')}</span></li>`:''}</ul>
    <p class="gen-built">Stress <b>“${esc(line.k)}”</b>. Built on: ${srcChips(D,line.s)}</p></details>`;
}
function lineCard(D,slot,line,S,idx,open){
  const r=D.rules[line.i]||{c:'level'};
  return `<li class="gen-line gen-${slot}" data-line="${esc(line.id)}" id="gl-${esc(line.id)}">
    <div class="gen-line-top"><span class="gen-slot">${idx?'<span class="gen-n">'+idx+'</span>':''}${SLOT_LABEL[slot]}</span>${contour(r.c,D.contours[r.c])}</div>
    <p class="gen-text">${mark(line.t,line.k)}</p>
    ${delivery(D,line,S,open)}
  </li>`;
}
function chips(list,on,attr){return list.map(x=>`<button type="button" class="gen-chip${x.id===on?' on':''}" data-${attr}="${esc(x.id)}" aria-pressed="${x.id===on}">${esc(x.label)}${x.hint&&attr==='gen-type'&&x.g==='cat'?'':''}</button>`).join('')}
function render(m){
  const D=DATA[m]&&DATA[m]();const root=$(ROOT[m]+' .gen-body');if(!D||!root)return;
  const s=st(m);if(!s.type||!typeOf(D,s.type))s.type='c-impressions';
  const needs=D.types.filter(t=>t.g==='need'),cats=D.types.filter(t=>t.g==='cat');
  const sel=typeOf(D,s.type);const showAll=s.more||cats.indexOf(sel)>=8;
  const set=buildSet(D,s);
  root.innerHTML=`
  <div class="gen-head"><p class="gen-kicker">${esc(D.kicker)}</p><h2 class="gen-title">Generator</h2>
    <p class="gen-lede">Pick who you’re talking to. You get a connected set of lines (an opener, follow-ups, bridges and a close), each with how to say it: body, tone, melody, pitch, pace, volume and pauses.</p></div>
  <div class="gen-step"><p class="gen-lbl">The six needs <span>listening prompts, never labels</span></p><div class="gen-chips" role="group" aria-label="Six needs">${chips(needs,s.type,'gen-type')}</div></div>
  <div class="gen-step"><p class="gen-lbl">Or what you’ve noticed about them <span>20 people categories</span></p><div class="gen-chips${showAll?'':' gen-clip'}" role="group" aria-label="People categories">${chips(cats,s.type,'gen-type')}</div>
    ${showAll?'':`<button type="button" class="gen-more" data-gen-more="1">Show all 20</button>`}</div>
  <div class="gen-step"><p class="gen-lbl">Situation <span>optional</span></p><div class="gen-chips" role="group" aria-label="Situation">${chips([{id:'',label:'Any'}].concat(D.sits),s.sit||'','gen-sit')}</div></div>
  ${set?`<section class="gen-set" aria-live="polite">
    <div class="gen-for"><p class="gen-for-t">For: <b>${esc(set.T.label)}</b>${set.S?` · <b>${esc(set.S.label)}</b>`:''}</p>
      <p class="gen-listen">${esc(set.T.listen)} ${srcChips(D,set.T.src,'gen-src-s')}</p>
      ${set.T.care?'<p class="gen-care">Read the Room care note: if it has gone on a while, it may be worth gently suggesting a GP. A prompt to ask kindly, never a diagnosis.</p>':''}</div>
    <div class="gen-first"><span class="gen-slot">Say first</span><p class="gen-first-w">${esc(set.first.t)}</p>${contour((D.rules[set.first.i]||{}).c||'fall',D.contours[(D.rules[set.first.i]||{}).c||'fall'])}${delivery(D,set.first,null,false)}</div>
    <ol class="gen-flow">${set.seq.map(([slot,l],i)=>lineCard(D,slot,l,set.S,i+1,i===0)).join('')}</ol>
    <div class="gen-actions"><button type="button" class="gen-btn" data-gen-act="again">↻ Another set</button><button type="button" class="gen-btn" data-gen-act="copy">Copy lines</button><button type="button" class="gen-btn gen-btn-say" data-gen-act="say">Single lines in Say →</button></div>
  </section>`:''}`;
}
function renderAll(){Object.keys(DATA).forEach(render)}
function modeOf(el){const r=el.closest('.gen');return r?r.dataset.mode:''}
document.addEventListener('click',e=>{
  const t=e.target.closest('.gen [data-gen-type],.gen [data-gen-sit],.gen [data-gen-more],.gen [data-gen-act],.gen [data-gen-src]');if(!t)return;
  const m=modeOf(t);if(!m)return;const s=st(m);const D=DATA[m]();
  if(t.dataset.genType!=null){s.type=t.dataset.genType;s.seed=0;s.pin='';save();render(m);const set=$(ROOT[m]+' .gen-set');set&&set.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(t.dataset.genSit!=null){s.sit=t.dataset.genSit;s.seed=0;s.pin='';save();render(m);return}
  if(t.dataset.genMore){s.more=true;save();render(m);return}
  if(t.dataset.genSrc){const id=t.dataset.genSrc;const ui=m==='blend'?window.ASK_UI_BLEND:window.ASK_UI;
    if(window.HUB&&HUB.askMode)HUB.askMode(m,'ask');setTimeout(()=>{ui&&ui.ask&&ui.ask('',id)},60);return}
  const a=t.dataset.genAct;
  if(a==='again'){s.seed=(s.seed||0)+1;s.pin='';save();render(m);return}
  if(a==='copy'){const set=buildSet(D,s);if(!set)return;const txt=[set.first.t].concat(set.seq.map(([sl,l])=>SLOT_LABEL[sl]+': '+l.t)).join('\n');
    (navigator.clipboard&&navigator.clipboard.writeText(txt)||Promise.reject()).then(()=>toast('Lines copied.'),()=>toast('Couldn’t copy on this device.'));return}
  if(a==='say'){const T=typeOf(D,s.type),S=s.sit?sitOf(D,s.sit):null;
    if(window.SAY)SAY.preset({need:T&&T.say?T.say:'any',sit:S?S.say:'all'});const A=window.HUB_APP||{};A.show&&A.show('say');window.scrollTo({top:0});return}
});
function toast(msg){const A=window.HUB_APP||{};if(A.toast)A.toast(msg)}
function open(m,type,sit,line){
  const D=DATA[m]&&DATA[m]();if(!D)return;const s=st(m);
  if(type&&typeOf(D,type))s.type=type;
  if(sit!=null)s.sit=sit&&sitOf(D,sit)?sit:'';
  s.pin=line||'';s.seed=0;
  const T=typeOf(D,s.type);if(T&&D.types.filter(x=>x.g==='cat').indexOf(T)>=8)s.more=true;
  save();render(m);
  if(line){const el=document.getElementById('gl-'+line);if(el){const d=el.querySelector('details');if(d)d.open=true}return el}
  return $(ROOT[m]+' .gen-set');
}
document.addEventListener('DOMContentLoaded',renderAll);
if(document.readyState!=='loading')renderAll();
window.GEN_UI={render,open,state:st};
})();
