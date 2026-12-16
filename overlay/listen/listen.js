/* Read the Room · Listen: every card, section and research point can be read aloud where it sits.
   - Small ▶ on each card (and ☆ to save it), "Listen" in the area bar for the whole page, ▶ on research parts,
     and playlists for each learning-path level and topic hub.
   - Slim mini-player: back, play/pause, skip, speed, voice. The spoken item is highlighted and kept in view.
   - On-device speech (Web Speech API), so it works offline. A near-silent audio loop plus the Media Session API
     keep lock-screen controls and background play going where the browser allows.
   - Position, speed and voice are remembered on this device (localStorage rtr.listen.v1). */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP=window.HUB_APP||{};
const LK='rtr.listen.v1';
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const SS=window.speechSynthesis;
const HAS=!!(SS&&window.SpeechSynthesisUtterance);
let ST=Object.assign({rate:1,voice:'',follow:true},get(LK,{}));
const saveST=()=>put(LK,ST);
const HOME=()=>window.RTR_HOME_UI||{};
const ICON_PLAY='<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="currentColor"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>';

/* ---------- 1. Turning a card into speech ---------- */
const DROP='svg,script,style,input,select,textarea,.lsn-ctl,.lsn-pl,.vtags,.ap-tags,.rs-pcs,.rs-srcs,.ap-src,.rs-subsrc,.gen-chips,.gen-built,.gen-src,.vframe,.lx-actions,.lx-pills,.lx-check,.rtr-seealso,.cue-acts,.cue-photo,figure,.ref,.rs-sectools,.rs-hubctl,.count,.chev,.hm-chev,.hm-x,.hm-check,.gen-actions,.saved-btn,.gen-n,.gen-dl-k i,.actions';
const BLOCK='p,li,div,h1,h2,h3,h4,h5,h6,summary,dt,dd,section,article,header,ul,ol,figcaption,blockquote,tr';
function clean(s){
  return String(s||'')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{2190}-\u{21FF}\u{25A0}-\u{25FF}\u{3030}\u{FE0F}\u{200D}◎]/gu,'')
    .replace(/\bpp?\.\s?\d+[\d\s,–-]*/g,'')
    .replace(/[→›»]/g,' to ').replace(/≠/g,' is not ').replace(/[·•|]/g,', ').replace(/&/g,' and ').replace(/×/g,' times ')
    .replace(/\s*\n\s*/g,'\n').replace(/[ \t]+/g,' ').replace(/ ,/g,',').replace(/,\s*,/g,',').trim();
}
function textOf(el){
  if(!el)return '';
  if(el.dataset&&el.dataset.lsnText)return clean(el.dataset.lsnText);
  const c=el.cloneNode(true);
  $$(DROP,c).forEach(x=>x.remove());
  $$('button',c).forEach(b=>{if(!b.closest('summary')&&!b.classList.contains('rs-hubopen'))b.remove()});
  $$('.gen-how > summary > span:first-child,.say-first .word,.lx-lbl,.gen-dl-k,.gen-lbl,.gen-slot,.say-label,.hm-g,.rs-kicker,.vsrc,.kicker,.gen-kicker',c).forEach(x=>x.append(document.createTextNode('. ')));
  $$(BLOCK,c).forEach(x=>x.append(document.createTextNode('\n')));
  $$('br',c).forEach(x=>x.replaceWith('\n'));
  const lines=clean(c.textContent).split('\n').map(s=>s.trim().replace(/^[,.;:]\s*/,'')).filter(s=>s&&/[A-Za-z0-9]/.test(s));
  return lines.map(s=>/[.!?:;…”"’)]$/.test(s)?s:s+'.').join(' ').replace(/\.\s*\./g,'.').replace(/\s+/g,' ').trim();
}

// stable key for a piece of text: recorded audio (audio/manifest.js) is matched by this, so edited text falls back to speech
function hkey(t){const s=clean(t);let a=0x811c9dc5,b=0x9e3779b9;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=Math.imul(b^c,2246822519)>>>0}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0')}
const REC=()=>window.RTR_AUDIO&&window.RTR_AUDIO.items||{};
const recOf=it=>{if(!it||ST.rec===false)return null;const k=it.key||(it.key=hkey(it.text));return REC()[k]||null};

/* ---------- 2. Which things get a play button ---------- */
const RULES=[
  {s:'.rs-item',host:'.vbody',at:'start',save:1,g:'Research'},
  {s:'.rs-hubcard',host:'.rs-hubctl',at:'start',g:'Research',text:el=>{const b=$('.rs-hubopen',el);return b?$('b',b).textContent+'. '+$('small',b).textContent:''}},
  {s:'#tab-cues .cue',at:'start',save:1,g:'Body cue'},
  {s:'#tab-talk details.acc',host:'summary',at:'end',save:1,g:'Talk'},
  {s:'details.need-card',host:'summary',at:'end',save:1,g:'The six needs'},
  {s:'details.say-need',host:'summary',at:'end',g:'The six needs'},
  {s:'#tab-profile .howto, #drill',at:'start',g:'Profile'},
  {s:'#tab-watch article.vcard',host:'.vbody',at:'start',save:1,g:'Watch'},
  {s:'.gen-for',at:'start',g:'Generator'},
  {s:'.gen-first',at:'start',g:'Generator'},
  {s:'.gen-line',host:'.gen-line-top',at:'end',g:'Generator'},
  {s:'#askLog .msg.bot, #blLog .msg.bot',host:'.bub',at:'start',g:'Ask'},
  {s:'#lxCard',host:'.lx-pills',at:'end',g:'Learn'},
  {s:'#sayApp .say-first, #sayApp .result',at:'start',g:'Say'},
  {s:'#tab-play [data-lsn]',at:'start',g:'Play'},
  {s:'#tab-home .hm-card[data-lsn]',at:'start',g:'Home'},
  {s:'#tab-home [data-lsn]',at:'end',g:'Home'}
];
const SEL=RULES.map(r=>r.s).join(',');
function ruleFor(el){return RULES.find(r=>el.matches(r.s))}
function labelOf(el,r){
  r=r||ruleFor(el)||{};
  const h=$('.gen-text,.gen-first-w,.line,.word,.lx-title,h3,h2,.rs-pt,summary,b,.vsum',el);
  let t=h?h.textContent:el.textContent;t=clean(t).replace(/\n/g,' ').slice(0,90);
  if(el.classList.contains('rs-item')){const s=el.closest('section.rs');const tp=s&&(window.RTR_RESEARCH||[]).find(x=>x.slug===s.dataset.slug);t=(tp?tp.short+' · ':'')+t}
  return t||r.g||'Item';
}
let uid=0;
function decorate(root){
  $$(SEL,root||document).forEach(el=>{
    if(el.dataset.lsnDone)return;
    const r=ruleFor(el);if(!r)return;el.dataset.lsnDone='1';
    const host=r.host?$(r.host,el):el;if(!host)return;
    const box=document.createElement('span');box.className='lsn-ctl lsn-at-'+r.at;
    const canSave=r.save&&el.id&&HOME().toggleSave;
    box.innerHTML=`<button type="button" class="lsn-b" data-lsn-one aria-label="Listen" title="Listen">${ICON_PLAY}</button>${canSave?`<button type="button" class="lsn-b lsn-s${HOME().isSaved('el:'+el.id)?' on':''}" data-lsn-save aria-label="Save" title="Save">${HOME().isSaved('el:'+el.id)?'★':'☆'}</button>`:''}`;
    if(r.host==='summary'){box.addEventListener('click',e=>e.preventDefault())}
    if(r.at==='start')host.insertBefore(box,host.firstChild);else{const ch=$('.hm-chev',host);if(ch)host.insertBefore(box,ch);else host.appendChild(box)}
    if(!el.id)el.dataset.lsnUid=String(++uid);
  });
  // section-level playlists
  $$('section.rs .rs-sectools').forEach(t=>{if(t.querySelector('[data-lsn-pl]'))return;const s=t.closest('section.rs');const b=document.createElement('button');b.type='button';b.className='primary lsn-pl';b.dataset.lsnPl='page:'+s.id.replace(/^tab-/,'');b.innerHTML=ICON_PLAY+' Listen to this topic';t.insertBefore(b,t.firstChild)});
  $$('details.rs-part > summary, details.rs-sub > summary').forEach(sm=>{if(sm.querySelector('.lsn-pl'))return;const d=sm.parentElement;if(!d.id)return;const b=document.createElement('button');b.type='button';b.className='lsn-b lsn-pl';b.dataset.lsnPl='in:'+d.id;b.setAttribute('aria-label','Listen to this part');b.title='Listen to this part';b.innerHTML=ICON_PLAY;b.addEventListener('click',e=>e.preventDefault());const ch=$('.chev',sm);ch?sm.insertBefore(b,ch):sm.appendChild(b)});
  $$('#tab-talk h2.sec').forEach(h=>{if(h.querySelector('.lsn-pl'))return;const n=h.nextElementSibling;if(!n||!n.id)return;const b=document.createElement('button');b.type='button';b.className='lsn-b lsn-pl';b.dataset.lsnPl='in:'+n.id;b.setAttribute('aria-label','Listen to '+h.textContent);b.innerHTML=ICON_PLAY;h.appendChild(b)});
  markNow();
}
let decT=0;
new MutationObserver(()=>{clearTimeout(decT);decT=setTimeout(()=>decorate(),60)}).observe(document.querySelector('main'),{childList:true,subtree:true});

/* ---------- 3. Playlists ---------- */
function visible(el){for(let d=el;d&&d!==document.body;d=d.parentElement){if(d.hidden)return false;if(d.tagName!=='DETAILS'&&d.parentElement&&d.parentElement.tagName==='DETAILS'&&d.tagName!=='SUMMARY'){}const cs=getComputedStyle(d);if(cs.display==='none'&&!(d.parentElement&&d.parentElement.tagName==='DETAILS'))return false}return true}
function collect(root){
  if(!root)return [];
  decorate(root);
  const els=$$(SEL,root).filter(el=>!el.parentElement.closest(SEL)||el.matches('.rs-item')).filter(el=>{if(el.closest('.tab')&&!el.closest('.tab').classList.contains('active'))return false;return visible(el)});
  return els.map(el=>({label:labelOf(el),text:(ruleFor(el).text||textOf)(el),el,elId:el.id||''})).filter(x=>x.text);
}
const tabOf=el=>{const t=el&&el.closest('main > .tab');return t?t.id.replace(/^tab-/,''):''};
function learnPlaylist(){
  const L=window.LEARN_DATA;if(!L)return null;const S=get('rtr.learn.v1',{});
  const cards=L.cards.filter(c=>(!S.teacher||S.teacher==='all'||c.t===S.teacher)&&(!S.topic||S.topic==='all'||c.tp===S.topic));
  const T=Object.fromEntries(L.topics.map(t=>[t.id,t]));
  return {id:'page:learn',title:'Learn · '+(S.topic&&S.topic!=='all'?(T[S.topic]||{}).name:'All topics')+(S.teacher&&S.teacher!=='all'?' · '+L.teachers[S.teacher]:''),
    items:cards.map(c=>({label:c.ti,text:clean(c.ti+'. The move: '+c.mv+' Try it: '+c.tr+(c.w?' Watch out: '+c.w:'')),cardId:c.id}))};
}
async function resolve(id){
  const [kind,...r]=id.split(':');const a=r.join(':');
  if(kind==='path')return HOME().pathPlaylist&&HOME().pathPlaylist(a);
  if(kind==='hub')return HOME().hubPlaylist&&HOME().hubPlaylist(a);
  if(kind==='link')return HOME().linkPlaylist&&HOME().linkPlaylist(a);
  if(kind==='page'){
    if(/^(hub|path)-/.test(a)){const [k,...x]=a.split('-');return resolve(k+':'+x.join('-'))}
    if(['home','review','practise','saved'].includes(a)){const root=$('#tab-home');return {id,title:a==='home'?'Home':'Home · '+a[0].toUpperCase()+a.slice(1),items:collect(root)}}
    if(a==='learn')return learnPlaylist()||{id,title:'Learn',items:collect($('#tab-learn'))};
    const sec=document.getElementById('tab-'+a);if(!sec)return null;
    if(!sec.classList.contains('active')){APP.show(a);await wait(450)}
    const lab=(window.RTR_HOME_UI&&a.startsWith('r-'))?'Research · '+((window.RTR_RESEARCH||[]).find(t=>'r-'+t.slug===a)||{}).short:(($(`nav.tabs button[data-tab="${a}"]`)||{}).textContent||a).trim();
    let items=collect(sec);
    if(a==='ask'){const blend=!$('#blendPane').hidden,lines=!$(blend?'#genBlend':'#genHughes').hidden;items=collect($(blend?(lines?'#genBlend':'#blendChat'):(lines?'#genHughes':'#askHughesChat')));if(!items.length)items=collect(sec)}
    return {id,title:lab,items};
  }
  if(kind==='in'){const el=document.getElementById(a);if(!el)return null;const t=tabOf(el);if(t&&!el.closest('.tab').classList.contains('active')){APP.show(t);await wait(450)}
    if(el.tagName==='DETAILS')el.open=true;
    const sm=$('summary',el);const title=clean((sm?($('.rs-pt',sm)||sm):el.previousElementSibling||el).textContent).replace(/\n/g,' ').slice(0,80);
    return {id,title,items:collect(el)}}
  if(kind==='el'){const el=document.getElementById(a)||$(`[data-lsn-uid="${a}"]`);if(!el)return null;return {id,title:labelOf(el),items:[{label:labelOf(el),text:(ruleFor(el)&&ruleFor(el).text||textOf)(el),el,elId:el.id}]}}
  return null;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- 4. The speech engine ---------- */
let Q=null, I=0, CH=[], CI=0, playing=false, token=0, voices=[], keep=null, startedAt=0;
function loadVoices(){if(!HAS)return;voices=SS.getVoices().filter(v=>/^en/i.test(v.lang));voices.sort((a,b)=>(/en-GB/i.test(b.lang)-/en-GB/i.test(a.lang))||(b.localService-a.localService)||a.name.localeCompare(b.name))}
if(HAS){loadVoices();try{if(SS.addEventListener)SS.addEventListener('voiceschanged',loadVoices);else SS.onvoiceschanged=loadVoices}catch(e){}[400,1500,4000].forEach(t=>setTimeout(()=>{if(!voices.length)loadVoices()},t))}
const pickVoice=()=>voices.find(v=>v.voiceURI===ST.voice)||voices.find(v=>/en-GB/i.test(v.lang)&&v.localService)||voices.find(v=>/en-GB/i.test(v.lang))||voices[0]||null;
function chunks(t){const out=[];String(t).split(/(?<=[.!?…])\s+/).forEach(s=>{while(s.length>170){let k=s.lastIndexOf(', ',170);if(k<70)k=s.lastIndexOf(' ',170);if(k<40)k=170;out.push(s.slice(0,k+1));s=s.slice(k+1).trim()}if(s.trim())out.push(s.trim())});return out}
const U=[];
let spoke=0;
function speakChunk(noRec){
  const my=++token;
  if(rec&&!rec.paused)rec.pause();
  const r=!noRec&&Q&&recOf(Q.items[I]);
  if(r){playRec(r,my);return}
  keepAlive(true);
  if(!HAS){setTimeout(()=>{if(my===token)afterChunk()},900);return}
  const text=CH[CI]||'';
  const u=new SpeechSynthesisUtterance(text);const v=pickVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';
  u.rate=ST.rate;let began=false,tries=0;
  u.onstart=()=>{began=true;spoke=Date.now()};
  u.onend=()=>{began=true;if(my===token&&playing)afterChunk()};
  u.onerror=e=>{if(my!==token||!playing)return;const er=e&&e.error;if(er==='interrupted'||er==='canceled')return;
    // the browser refused to speak (it wants a fresh tap): stop here and say so, rather than racing through every card in silence
    if(er==='not-allowed'||er==='audio-busy'||er==='audio-hardware'){pause();toast('Tap play to start the voice');return}
    setTimeout(()=>{if(my===token&&playing)afterChunk()},250)};
  U.push(u);if(U.length>8)U.shift();startedAt=Date.now();
  const go=()=>{if(my!==token||!playing)return;try{if(SS.paused)SS.resume();SS.speak(u)}catch(e){setTimeout(()=>{if(my===token)afterChunk()},300)}};
  // iPhone and some desktop browsers drop a speak() that comes straight after cancel(): wait a beat when something is still queued
  let busy=false;try{busy=SS.speaking||SS.pending||SS.paused}catch(e){}
  if(busy){try{SS.cancel()}catch(e){}setTimeout(go,90)}else go();
  // if nothing has started after a few seconds, try once more; then tell the user instead of staying silent
  setTimeout(()=>{if(my!==token||!playing||began||SS.speaking)return;if(tries++<1){try{SS.cancel()}catch(e){}setTimeout(()=>{if(my===token&&playing)try{SS.speak(u)}catch(e){}},120);
    setTimeout(()=>{if(my===token&&playing&&!began&&!SS.speaking){pause();toast('No sound? Check the volume and the silent switch, then tap play')}},3500)}},2800);
}
function afterChunk(){if(CI+1<CH.length){CI++;speakChunk()}else next(true)}
function startItem(i){
  if(!Q)return;if(i<0)i=0;
  if(i>=Q.items.length){stop(true);return}
  I=i;const it=Q.items[I];CH=chunks(it.text);CI=0;
  ST.pl={id:Q.id,title:Q.title};ST.i=I;ST.n=Q.items.length;saveST();
  markNow(true);paint();meta();
  if(playing)speakChunk();
}
/* recorded audio (pre-rendered for the learning-path levels): plays through a real audio element, so it keeps going
   with the screen locked on phones that pause speech in the background */
let rec=null;
function recPlayer(){if(!rec){rec=new Audio();rec.setAttribute('playsinline','');rec.preload='auto';
  rec.addEventListener('ended',()=>{if(playing&&rec.dataset.tok==String(token))next(true)});
  rec.addEventListener('error',()=>{if(playing&&rec.dataset.tok==String(token)){rec.dataset.bad='1';speakChunk(true)}})}return rec}
// recordings are fetched whole and played from a blob (no range requests through the service worker), and the next one is fetched
// ahead of time so it can start the instant one ends, even with the screen locked
const RBU=new Map(),RBP=new Map();
function recBlob(f){if(RBP.has(f))return RBP.get(f);
  const p=fetch(f).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.blob()}).then(b=>{const u=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));RBU.set(f,u);return u});
  RBP.set(f,p);p.catch(()=>{RBP.delete(f)});
  if(RBU.size>5){for(const [k,u] of RBU){if(k!==(rec&&rec.dataset.f)&&RBU.size>5){RBU.delete(k);RBP.delete(k);try{URL.revokeObjectURL(u)}catch(e){}}}}
  return p}
function prefetchRec(){if(!Q)return;for(let j=I+1;j<=I+2&&j<Q.items.length;j++){const r=recOf(Q.items[j]);if(r)recBlob(r.f).catch(()=>{})}}
async function playRec(r,my){
  const a=recPlayer();a.dataset.tok=String(my);
  try{
    if(a.dataset.f!==r.f){let url=RBU.get(r.f);if(!url){url=await recBlob(r.f);if(my!==token)return}a.loop=false;a.src=url;a.dataset.f=r.f}
    a.playbackRate=ST.rate;a.defaultPlaybackRate=ST.rate;
    if(CI===0&&a.currentTime>0&&a.dataset.resume!=='1')a.currentTime=0;a.dataset.resume='';
    keepAlive(false);const p=a.play();if(p)await p;
    if(my===token)prefetchRec();
  }catch(e){if(my===token&&!(e&&e.name==='AbortError'))speakChunk(true)}
}
function play(){if(!Q)return;playing=true;paint();if(!CH.length)startItem(I);else speakChunk()}
function pause(){playing=false;token++;try{HAS&&SS.cancel()}catch(e){}if(rec&&!rec.paused){rec.pause();rec.dataset.resume='1'}keepAlive(false);paint()}
function toggle(){playing?pause():play()}
function next(auto){if(!Q)return;if(I+1>=Q.items.length){if(auto){stop(true);return}return}startItem(I+1)}
function prev(){if(!Q)return;if(rec&&!rec.paused&&rec.currentTime>3){rec.currentTime=0;return}if(CI>0&&Date.now()-startedAt>2500){CI=0;if(playing)speakChunk();return}startItem(Math.max(0,I-1))}
function stop(finished){playing=false;token++;try{HAS&&SS.cancel()}catch(e){}if(rec){rec.pause();rec.dataset.f='';rec.removeAttribute('src');try{rec.load()}catch(e){}}keepAlive(false);clearNow();
  if(finished){ST.pl=null;ST.i=0;saveST();toast('Finished: '+(Q?Q.title:''))}
  Q=null;paint();try{navigator.mediaSession&&(navigator.mediaSession.playbackState='none')}catch(e){}}
async function start(id,at){
  const pl=await resolve(id);
  if(!pl||!pl.items||!pl.items.length){toast('Nothing to read here yet.');return}
  if(!HAS)toast('This browser has no built-in speech. Try Safari or Chrome.');
  Q=pl;CH=[];playing=true;keepAlive(true);startItem(Math.min(at||0,pl.items.length-1));
}
function toast(m){APP.toast&&APP.toast(m)}

/* ---------- 5. Highlight the item being read and keep it in view ---------- */
function clearNow(){$$('.lsn-now').forEach(x=>x.classList.remove('lsn-now'));$$('.lsn-b.is-on').forEach(b=>{b.classList.remove('is-on');b.innerHTML=ICON_PLAY;b.setAttribute('aria-label','Listen')})}
function itemEl(it){
  if(!it)return null;
  if(it.el&&it.el.isConnected)return it.el;
  if(it.elId){const e=document.getElementById(it.elId);if(e){it.el=e;return e}}
  if(it.cardId){const c=$('#lxCard');if(c&&c.dataset.id===it.cardId)return c}
  if(it.lsnK){const e=$(`#tab-home [data-lsn-k="${CSS.escape(it.lsnK)}"]`);if(e)return e}
  return null;
}
function markNow(scroll){
  clearNow();if(!Q)return;const el=itemEl(Q.items[I]);if(!el)return;
  el.classList.add('lsn-now');const b=$('.lsn-ctl .lsn-b[data-lsn-one]',el);if(b&&playing){b.classList.add('is-on');b.innerHTML=ICON_PAUSE;b.setAttribute('aria-label','Pause')}
  if(scroll&&ST.follow&&document.visibilityState==='visible'&&el.closest('main > .tab.active')){
    let d=el;while((d=d.parentElement)){if(d.tagName==='DETAILS'&&!d.open)d.open=true}
    const r=el.getBoundingClientRect(),vh=innerHeight;if(r.top<90||r.bottom>vh-150)window.scrollTo({top:Math.max(0,scrollY+r.top-Math.max(100,(vh-r.height)/2.6)),behavior:'smooth'});
  }
}

/* ---------- 6. Mini-player ---------- */
const RATES=[0.8,1,1.15,1.3,1.5,1.75,2];
const bar=document.createElement('div');bar.id='lsnBar';bar.className='lsn-bar';bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','Listening');
bar.innerHTML=`<div class="lsn-prog"><i></i></div>
  <button type="button" class="lsn-where" data-lsn-a="where" aria-label="Show what’s being read"><small class="lsn-pt"></small><b class="lsn-it"></b></button>
  <button type="button" class="lsn-c" data-lsn-a="prev" aria-label="Back"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M7 6h2v12H7zM19 6.5v11L10.5 12z"/></svg></button>
  <button type="button" class="lsn-c lsn-pp" data-lsn-a="toggle" aria-label="Pause"></button>
  <button type="button" class="lsn-c" data-lsn-a="next" aria-label="Skip"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M15 6h2v12h-2zM5 6.5v11l8.5-5.5z"/></svg></button>
  <button type="button" class="lsn-c lsn-rate" data-lsn-a="rate" aria-label="Speed">1×</button>
  <button type="button" class="lsn-c" data-lsn-a="more" aria-label="Voice and settings"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></svg></button>
  <button type="button" class="lsn-c lsn-x" data-lsn-a="close" aria-label="Stop listening"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
document.body.appendChild(bar);
const sheet=document.createElement('dialog');sheet.id='lsnSheet';sheet.className='rtr-sheet lsn-sheet';sheet.setAttribute('aria-label','Listening settings');document.body.appendChild(sheet);
function paint(){
  const on=!!Q;bar.hidden=!on;document.body.classList.toggle('lsn-on',on);
  if(!on)return;
  $('.lsn-pt',bar).textContent=Q.title+' · '+(I+1)+' of '+Q.items.length;
  $('.lsn-it',bar).textContent=Q.items[I]?Q.items[I].label:'';
  $('.lsn-pp',bar).innerHTML=playing?'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>':'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  $('.lsn-pp',bar).setAttribute('aria-label',playing?'Pause':'Play');
  $('.lsn-rate',bar).textContent=(+ST.rate).toString().replace(/^0/,'')+'×';
  $('.lsn-prog i',bar).style.width=((I+1)/Q.items.length*100).toFixed(1)+'%';
  markNow(false);
  try{navigator.mediaSession&&(navigator.mediaSession.playbackState=playing?'playing':'paused')}catch(e){}
}
function drawSheet(){
  loadVoices();const v=pickVoice();
  sheet.innerHTML=`<div class="ar-in">
   <div class="ar-top"><div><div class="rs-kicker">Listening</div><h2>Voice and speed</h2></div><button type="button" class="primary" data-lsn-a="sheet-done">Done</button></div>
   <label class="lsn-fl"><span>Voice</span><select data-lsn-voice>${voices.length?voices.map(x=>`<option value="${esc(x.voiceURI)}" ${v&&x.voiceURI===v.voiceURI?'selected':''}>${esc(x.name)} (${esc(x.lang)})${x.localService?'':' · online'}</option>`).join(''):'<option>Your device’s default voice</option>'}</select></label>
   <div class="lsn-fl"><span>Speed</span><div class="regions lsn-rates">${RATES.map(r=>`<button type="button" class="${+ST.rate===r?'on':''}" data-lsn-rate="${r}">${String(r).replace(/^0/,'')}×</button>`).join('')}</div></div>
   ${Object.keys(REC()).length?`<label class="lsn-fl lsn-row"><input type="checkbox" data-lsn-rec ${ST.rec!==false?'checked':''}> <span>Use the recorded voice for learning-path levels (${esc((window.RTR_AUDIO||{}).voice||'')})</span></label>`:''}
   <label class="lsn-fl lsn-row"><input type="checkbox" data-lsn-follow ${ST.follow?'checked':''}> <span>Scroll to follow along</span></label>
   <p class="caveat">Speech uses your device’s own voices, so it works offline. The learning-path levels also have a recorded voice that plays like a podcast, including with the screen locked; save a level for offline from its page. Voices marked “online” need a connection. With the screen locked or the app in the background, Android Chrome usually keeps reading. iPhone and iPad may pause when the screen locks. If that happens, tap play on the lock screen or in the app. No sound on an iPhone? Check the volume and that the silent switch is off.</p>
  </div>`;
}
bar.addEventListener('click',e=>{const b=e.target.closest('[data-lsn-a]');if(!b)return;const a=b.dataset.lsnA;
  if(a==='toggle')toggle();else if(a==='next')next();else if(a==='prev')prev();else if(a==='close')stop();
  else if(a==='rate'){const i=RATES.indexOf(+ST.rate);ST.rate=RATES[(i+1)%RATES.length];saveST();paint();if(rec&&!rec.paused){rec.playbackRate=ST.rate}else if(playing)speakChunk()}
  else if(a==='more'){drawSheet();sheet.showModal?sheet.showModal():sheet.setAttribute('open','')}
  else if(a==='where'){const it=Q&&Q.items[I];const el=itemEl(it);if(el&&el.closest('main > .tab')){const t=tabOf(el);if(t&&!el.closest('.tab').classList.contains('active'))APP.show(t);setTimeout(()=>{markNow(true)},250)}else if(it&&it.go&&HOME().go){HOME().go(it.go);setTimeout(()=>markNow(true),500)}}
});
sheet.addEventListener('click',e=>{if(e.target===sheet){sheet.close();return}const b=e.target.closest('button');if(!b)return;
  if(b.dataset.lsnA==='sheet-done'){sheet.close();return}
  if(b.dataset.lsnRate){ST.rate=+b.dataset.lsnRate;saveST();drawSheet();paint();if(rec&&!rec.paused){rec.playbackRate=ST.rate}else if(playing)speakChunk()}});
sheet.addEventListener('change',e=>{const s=e.target.closest('[data-lsn-voice]');if(s){ST.voice=s.value;saveST();if(playing)speakChunk()}const f=e.target.closest('[data-lsn-follow]');if(f){ST.follow=f.checked;saveST()}const rc=e.target.closest('[data-lsn-rec]');if(rc){ST.rec=rc.checked;saveST()}});

/* ---------- 7. Lock screen and background: Media Session + a near-silent loop ---------- */
let keepURL='';
function silentWav(){const sr=8000,n=sr*10,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,(i&1)?1:-1,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function keepAlive(on){
  try{
    if(on){if(!keep){keepURL=keepURL||silentWav();keep=new Audio(keepURL);keep.loop=true;keep.setAttribute('playsinline','');keep.volume=0.01}const p=keep.play();p&&p.catch(()=>{})}
    else if(keep)keep.pause();
  }catch(e){}
}
/* iPhone/iPad only let speech and audio start from a tap. Our start-up has a few async steps in it, so the very first thing every
   listen tap does is "unlock" the voice and both audio players while it is still inside the tap. */
const LSN_TAP='[data-lsn-one],[data-lsn-pl],[data-lsn-a],[data-hm-relisten],[data-hm-lsn]';
let unlockedAt=0;
function unlock(){
  if(Date.now()-unlockedAt<1500)return;unlockedAt=Date.now();
  try{if(HAS){const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='en-GB';U.push(u);SS.speak(u)}}catch(e){}
  try{keepURL=keepURL||silentWav();
    if(!keep){keep=new Audio(keepURL);keep.loop=true;keep.setAttribute('playsinline','');keep.volume=0.01}
    const p=keep.play();p&&p.catch(()=>{});
    const a=recPlayer();if(!a.src){a.src=keepURL;a.dataset.f='';const q=a.play();q&&q.then(()=>{if(a.dataset.f==='')a.pause()},()=>{})}
  }catch(e){}
}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest(LSN_TAP))unlock()},true);
document.addEventListener('touchend',e=>{if(e.target.closest&&e.target.closest(LSN_TAP))unlock()},{capture:true,passive:true});
function meta(){
  if(!('mediaSession' in navigator)||!Q)return;
  try{navigator.mediaSession.metadata=new MediaMetadata({title:Q.items[I]?Q.items[I].label:Q.title,artist:'Read the Room',album:Q.title,artwork:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'}]})}catch(e){}
}
if('mediaSession' in navigator){const ms=navigator.mediaSession;const set=(a,f)=>{try{ms.setActionHandler(a,f)}catch(e){}};
  set('play',()=>play());set('pause',()=>pause());set('stop',()=>stop());set('nexttrack',()=>next());set('previoustrack',()=>prev());
  set('seekforward',()=>next());set('seekbackward',()=>prev());}
// some browsers silently stop speaking when the page is hidden; pick up again when it's visible
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&playing&&HAS&&!(rec&&!rec.paused)&&!SS.speaking&&!SS.pending&&Date.now()-startedAt>1500)speakChunk()});
setInterval(()=>{if(playing&&HAS&&!(rec&&!rec.paused)&&!(Q&&recOf(Q.items[I]))&&!SS.speaking&&!SS.pending&&Date.now()-startedAt>4000){const my=token;setTimeout(()=>{if(my===token&&playing&&!SS.speaking&&!SS.pending)afterChunk()},800)}},2000);

/* ---------- 8. Clicks: card ▶, ☆ save, playlist buttons ---------- */
document.addEventListener('click',e=>{
  const one=e.target.closest('[data-lsn-one]');
  if(one){e.preventDefault();e.stopPropagation();const el=one.closest('[data-lsn-done]');if(!el)return;
    if(Q&&Q.items[I]&&itemEl(Q.items[I])===el){toggle();return}
    // play this card, then carry on with the rest of the section it sits in
    const root=el.closest('details.rs-sub, details.rs-part, .gen-set, #goalList, #needList, #decList, #valList, #animalList, #cueList, #watchList, #apList, #needsCards, #tab-home .hm, main > .tab')||el.parentElement;
    const items=collect(root);let at=items.findIndex(x=>x.el===el);
    if(at<0){items.unshift({label:labelOf(el),text:(ruleFor(el).text||textOf)(el),el,elId:el.id});at=0}
    const id=root.id?(root.classList.contains('tab')?'page:'+root.id.replace(/^tab-/,''):'in:'+root.id):'el:'+(el.id||el.dataset.lsnUid);
    const title=root.classList.contains('tab')?((($(`nav.tabs button[data-tab="${root.id.replace(/^tab-/,'')}"]`)||{}).textContent||'This page').trim()):clean(($('summary .rs-pt',root)||$('summary',root)||root.previousElementSibling||{textContent:labelOf(el)}).textContent).replace(/\n/g,' ').slice(0,80);
    Q={id,title:title||'Listening',items};CH=[];playing=true;keepAlive(true);startItem(at);return}
  const sv=e.target.closest('[data-lsn-save]');
  if(sv){e.preventDefault();e.stopPropagation();const el=sv.closest('[data-lsn-done]');if(!el||!el.id||!HOME().toggleSave)return;const t=tabOf(el);
    const on=HOME().toggleSave({k:'el:'+el.id,g:(ruleFor(el)||{}).g||'Saved',l:labelOf(el),s:textOf(el).slice(0,150),tab:t,el:el.id,go:t.startsWith('r-')?'r:'+t.slice(2):'tab:'+t});
    sv.classList.toggle('on',on);sv.textContent=on?'★':'☆';return}
  const pl=e.target.closest('[data-lsn-pl]');
  if(pl){e.preventDefault();e.stopPropagation();const id=pl.dataset.lsnPl;if(Q&&Q.id===id){toggle();return}start(id,0);return}
},true);
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable]'))return;if(Q&&e.key==='k'&&!e.metaKey&&!e.ctrlKey){toggle()}});

/* ---------- 9. Resume where you stopped ---------- */
async function resume(){const s=get(LK,{});if(!s.pl)return;await start(s.pl.id,s.i||0)}
document.addEventListener('rtr:rendered',()=>decorate());
document.addEventListener('tabshow',()=>setTimeout(()=>decorate(),80));
decorate();
window.RTR_LISTEN={key:hkey,start,resume,pause,play,toggle,next,prev,stop,textOf,collect,state:()=>({id:Q&&Q.id,title:Q&&Q.title,i:I,n:Q?Q.items.length:0,playing,label:Q&&Q.items[I]&&Q.items[I].label,text:Q&&Q.items[I]&&Q.items[I].text,rate:ST.rate,voices:voices.length,has:HAS,rec:!!(rec&&!rec.paused),recSrc:rec&&rec.dataset.f||'',t:rec?+rec.currentTime.toFixed(2):0,keepOn:!!(keep&&!keep.paused),rerr:rec&&rec.error?rec.error.code:0})};
})();
