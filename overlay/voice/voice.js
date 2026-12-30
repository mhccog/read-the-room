/* Read the Room · Learning voice layer. Adds a compact "The point" line with a fold-out "Say it better" and
   "Words to own" card to each area (data: voice/voice-data.js). It never changes an area's own content.
   Skipped on the Generator (Hughes-only / Blend modes stay separate), on Hands (it has its own) and on topic hubs. */
(function(){
'use strict';
const V=window.RTR_VOICE; if(!V) return;
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TABS=['home','say','profile','cues','talk','watch','people','learn','play','research'];

function keyFor(id){
  if(id==='home'){
    const h=(location.hash||'').replace(/^#/,'');
    const m=h.match(/^path-(m\d+)$/); if(m) return V.path[m[1]]?'path:'+m[1]:'';
    return (!h||h==='home')?'home':'';
  }
  if(id==='r-acne'&&V.areas.researchAcne) return 'researchAcne';
  if(id==='r-reread'&&V.areas.researchReread) return 'researchReread';
  if(id==='r-feelings'&&V.areas.researchFeelings) return 'researchFeelings';
  if(id==='research'||/^r-/.test(id)) return 'research';
  if(id==='play'&&document.querySelector('#tab-play .lv')&&V.areas.playLive) return 'playLive';
  return V.areas[id]?id:'';
}
function sib(b){
  return '<div class="vx-sib"><p class="vx-k">Say it better</p>'+
    '<p class="vx-q"><span>Quick version</span>'+esc(b.q)+'</p>'+
    '<p class="vx-c"><span>Clearer version</span>'+esc(b.c)+'</p>'+
    '<p class="vx-w"><b>Why:</b> '+esc(b.w)+'</p></div>';
}
function boxHTML(key){
  const A=key.startsWith('path:')?V.path[key.slice(5)]:V.areas[key]; if(!A) return '';
  const says=Array.isArray(A.say)?A.say:(A.say?[A.say]:[]), words=A.words||[];
  return '<p class="vx-point"><b>The point:</b> '+esc(A.point)+'</p>'+
  ((says.length||words.length)?'<details class="vx-more"><summary><span>Say it better'+(words.length?' · Words to own':'')+'</span><small>'+says.length+' + '+words.length+'</small></summary>'+
    says.map(sib).join('')+
    (words.length?'<p class="vx-k vx-wk">Words to own</p><div class="vx-words">'+words.map(w=>'<div class="vx-word"><b>'+esc(w.t)+'</b><p>'+esc(w.m)+'</p><p class="vx-say"><span>Say it</span>\u201c'+esc(w.s)+'\u201d</p></div>').join('')+'</div>':'')+
  '</details>':'');
}
function place(sec,el,id){
  if(id==='home'){
    const hm=$(':scope > .hm',sec)||sec;
    const head=$(':scope > header',hm);
    if(head){head.after(el);return}
    hm.insertBefore(el,hm.firstElementChild&&hm.firstElementChild.matches('.hm-back,button')?hm.firstElementChild.nextSibling:hm.firstChild);return;
  }
  if(id==='cues'){const t=$(':scope > .hn-bodytop',sec);if(t){t.after(el);return}}
  const f=sec.firstElementChild;
  if(f&&f.matches('h2,.row-between')){f.after(el);return}
  sec.insertBefore(el,sec.firstChild);
}
const open={};
function ensure(id){
  const sec=document.getElementById('tab-'+id); if(!sec) return;
  const key=keyFor(id);
  let el=sec.querySelector('.vx');
  if(!key){if(el)el.remove();return}
  if(el&&el.dataset.vx===key&&el.isConnected) return;
  if(el) el.remove();
  const html=boxHTML(key); if(!html) return;
  el=document.createElement('aside');el.className='vx';el.dataset.vx=key;el.setAttribute('aria-label','The point, Say it better and Words to own');
  el.innerHTML=html;
  const d=el.querySelector('details');
  if(d){d.open=!!open[key];d.addEventListener('toggle',()=>{open[key]=d.open})}
  place(sec,el,id);
}
function activeIds(){const out=[];document.querySelectorAll('main > .tab.active').forEach(s=>out.push(s.id.replace(/^tab-/,'')));return out}
let q=0;
function sweep(){q=0;activeIds().forEach(id=>{if(TABS.includes(id)||/^r-/.test(id))ensure(id)})}
function soon(){if(!q)q=requestAnimationFrame(sweep)}
document.addEventListener('tabshow',soon);
document.addEventListener('rtr:rendered',soon);
addEventListener('hashchange',soon);
new MutationObserver(muts=>{for(const m of muts){if(m.target&&m.target.classList&&m.target.classList.contains('tab')&&m.target.classList.contains('active')){soon();return}
  if(m.target&&m.target.classList&&m.target.classList.contains('hm')){soon();return}}})
  .observe(document.querySelector('main')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
soon();
window.RTR_VOICE_UI={refresh:soon,keyFor};
})();
