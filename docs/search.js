/* Read the Room: site-wide search. Index is built at compile time (search-index.json);
   anything not in the index (saved People, the current Say line) is scanned from the page. */
(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP=window.HUB_APP||{};

/* ---------- index ---------- */
let INDEX=null, loading=null, cur=[], active=-1, q='';
function load(){
  if(INDEX)return Promise.resolve(INDEX);
  if(loading)return loading;
  loading=fetch('search-index.json',{cache:'force-cache'}).then(r=>{
    if(!r.ok)throw new Error('search-index '+r.status);
    return r.json();
  }).then(d=>{
    const items=d.items||[];
    items.forEach(it=>{
      it._title=norm(it.title||'');
      it._hay=norm((it.title||'')+' '+(it.s||'')+' '+(it.q||''));
    });
    INDEX=items;
    return INDEX;
  }).catch(err=>{console.warn('Search index failed to load',err);INDEX=[];return INDEX});
  return loading;
}

function norm(s){
  try{s=String(s||'').normalize('NFD').replace(/\p{M}+/gu,'')}catch(e){s=String(s||'')}
  return s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9']+/g,' ').trim();
}
function tokens(s){return norm(s).split(' ').filter(Boolean)}

function scoreItem(it, terms){
  // Every term must be a prefix of a hay token, or appear as a substring (for mid-word).
  const hay=it._hay, title=it._title;
  if(!terms.length)return 0;
  for(let i=0;i<terms.length;i++){
    const t=terms[i];
    if(!t)continue;
    if(!((' '+hay).includes(' '+t) || hay.includes(t)))return 0;
  }
  let sc=0;
  const allTitle=terms.every(t=>title.split(' ').some(w=>w.startsWith(t)));
  const anyTitle=terms.some(t=>title.includes(t));
  if(allTitle){
    const exact=title===terms.join(' ');
    sc=exact?200:120;
  }else if(anyTitle)sc=70;
  else sc=40;
  const pos=title.indexOf(terms[0]);
  if(pos>=0)sc+=Math.max(0,24-pos);
  // Prefer the field-guide pages over glossary stubs and Ask aliases
  const tab=it.tab||'';
  const boost={say:26,profile:24,cues:22,talk:20,learn:12,watch:8,research:8};
  if(boost[tab])sc+=boost[tab];
  if(tab.startsWith('r-'))sc+=8;
  if(it.go&&it.go.gloss)sc-=28;
  if((it.s||'').indexOf('Glossary')===0)sc-=28;
  return sc;
}

function highlight(text, terms){
  const raw=String(text||'');
  if(!terms.length)return esc(raw);
  const n=norm(raw);
  // map normalized offsets back roughly by walking both
  // Simpler: wrap case-insensitive regex of each term on the original (accent-tolerant via already-normalized display? keep original)
  const parts=terms.filter(t=>t.length>1||terms.length===1).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  if(!parts.length)return esc(raw);
  const re=new RegExp('('+parts.join('|')+')','ig');
  let out='', last=0, m;
  const src=raw;
  // match against a fold that keeps length? NFD may change length. Fall back to lowercase only.
  const low=src.toLowerCase();
  re.lastIndex=0;
  const re2=new RegExp('('+parts.join('|')+')','ig');
  let mm;
  while((mm=re2.exec(low))){
    out+=esc(src.slice(last,mm.index))+'<mark>'+esc(src.slice(mm.index,mm.index+mm[0].length))+'</mark>';
    last=mm.index+mm[0].length;
    if(mm[0].length===0)re2.lastIndex++;
  }
  return out+esc(src.slice(last));
}

function search(query, items){
  q=query;
  const terms=tokens(query);
  if(!terms.length)return [];
  const hits=[];
  for(let i=0;i<items.length;i++){
    const sc=scoreItem(items[i], terms);
    if(sc)hits.push({it:items[i], sc});
  }
  hits.sort((a,b)=>b.sc-a.sc || a.it.area.localeCompare(b.it.area) || a.it.title.localeCompare(b.it.title));
  return hits.slice(0, 60);
}

function domHits(query, already){
  const terms=tokens(query);
  if(!terms.length)return [];
  const have=new Set(already.map(h=>norm(h.it.title)));
  const out=[];
  const nodes=$$('#peopleList .person, #sayApp article.result, #cardBody');
  nodes.forEach(el=>{
    const text=tidyText(el);
    if(text.length<8)return;
    const hay=norm(text);
    if(!terms.every(t=>hay.includes(t)))return;
    const title=(el.querySelector('h3,b,.name')||el).textContent.trim().split('\n')[0].slice(0,90);
    if(have.has(norm(title)))return;
    have.add(norm(title));
    const area=el.closest('#peopleList')?'People':el.closest('#sayApp')?'Say':el.closest('#card')?'Profile':'On this page';
    const tab=el.closest('#peopleList')?'people':el.closest('#sayApp')?'say':'profile';
    out.push({it:{id:'dom-'+out.length,tab,area,title,s:snip(text),_el:el,go:{tab,dom:true}},sc:55});
  });
  return out;
}
function tidyText(el){return (el.textContent||'').replace(/\s+/g,' ').trim()}
function snip(s,n=180){s=s.replace(/\s+/g,' ').trim();return s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'')+'…'}

/* ---------- UI ---------- */
function mountBtn(){
  if($('#searchBtn'))return $('#searchBtn');
  const hdr=$('header.top'); if(!hdr)return null;
  const btn=document.createElement('button');
  btn.id='searchBtn'; btn.className='icon-btn'; btn.type='button';
  btn.setAttribute('aria-label','Search the site');
  btn.setAttribute('aria-haspopup','dialog');
  btn.title='Search  (/ or ⌘K)';
  btn.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.25"/><path d="m15.2 15.2 5 5"/></svg>';
  const acts=$('.top-acts');
  if(acts)acts.insertBefore(btn, acts.firstChild);
  else{
    const info=$('#infoBtn');
    if(info)hdr.insertBefore(btn,info); else hdr.appendChild(btn);
  }
  btn.addEventListener('click', openSearch);
  return btn;
}

function mountDlg(){
  let d=$('#rtrSearch');
  if(d)return d;
  d=document.createElement('dialog');
  d.id='rtrSearch'; d.className='rtr-sheet rtr-search';
  d.setAttribute('aria-label','Search the site');
  d.innerHTML=`
    <div class="rtr-s-top">
      <div class="rtr-s-row">
        <label class="rtr-s-field">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.25"/><path d="m15.2 15.2 5 5"/></svg>
          <input id="rtrSearchInput" type="search" placeholder="Search the site" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" aria-label="Search the site" aria-controls="rtrSearchResults">
          <button type="button" class="rtr-s-clear" id="rtrSearchClear" hidden aria-label="Clear search"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </label>
        <button type="button" class="rtr-s-done" id="rtrSearchDone">Cancel</button>
      </div>
      <p class="rtr-s-hint" id="rtrSearchHint">Press <kbd>/</kbd> or <kbd>⌘K</kbd> anytime</p>
    </div>
    <div class="rtr-s-body" id="rtrSearchResults" role="listbox" aria-label="Search results"></div>`;
  document.body.appendChild(d);
  const input=$('#rtrSearchInput');
  let t=0;
  input.addEventListener('input',()=>{
    $('#rtrSearchClear').hidden=!input.value;
    clearTimeout(t); t=setTimeout(()=>draw(input.value), 40);
  });
  $('#rtrSearchClear').addEventListener('click',()=>{input.value='';input.focus();$('#rtrSearchClear').hidden=true;draw('')});
  $('#rtrSearchDone').addEventListener('click', closeSearch);
  d.addEventListener('click',e=>{
    const b=e.target.closest('[data-s-i]');
    if(b){e.preventDefault();go(cur[+b.dataset.sI]);return}
  });
  d.addEventListener('cancel', e=>{e.preventDefault();closeSearch()});
  d.addEventListener('keydown', onDlgKey);
  return d;
}

function openSearch(){
  load();
  const d=mountDlg();
  if(d.open){$('#rtrSearchInput').focus();return}
  if(d.showModal)d.showModal(); else d.setAttribute('open','');
  const input=$('#rtrSearchInput');
  input.value=q; $('#rtrSearchClear').hidden=!q;
  draw(q);
  requestAnimationFrame(()=>{input.focus(); input.select&&q&&input.select()});
}
function closeSearch(){
  const d=$('#rtrSearch'); if(!d||!d.open)return;
  if(d.close)d.close(); else d.removeAttribute('open');
  const b=$('#searchBtn'); b&&b.focus({preventScroll:true});
}

function draw(query){
  const box=$('#rtrSearchResults'); if(!box)return;
  const hint=$('#rtrSearchHint');
  if(!String(query||'').trim()){
    cur=[]; active=-1;
    box.innerHTML='<div class="rtr-s-empty"><b>Search the whole site</b>Lines, cues, Learn cards, Generator lines and Ask notes, Watch clips, research — type a word to jump to it.</div>';
    if(hint)hint.hidden=false;
    return;
  }
  if(hint)hint.hidden=true;
  const run=items=>{
    const hits=search(query, items).concat(domHits(query, []));
    // de-dupe after concat: prefer index hits, keep first
    const seen=new Set(), list=[];
    hits.sort((a,b)=>b.sc-a.sc);
    hits.forEach(h=>{
      const k=h.it.id||norm(h.it.area+'|'+h.it.title);
      if(seen.has(k))return; seen.add(k); list.push(h);
    });
    cur=list.slice(0,60); active=cur.length?0:-1;
    if(!cur.length){
      box.innerHTML=`<div class="rtr-s-empty"><b>No matches</b>Nothing on the site matched “${esc(query.trim())}”.</div>`;
      return;
    }
    const terms=tokens(query);
    const groups=[]; const map=new Map();
    cur.forEach((h,i)=>{
      const a=h.it.area||'Site';
      if(!map.has(a)){map.set(a,[]);groups.push(a)}
      map.get(a).push({h,i});
    });
    box.innerHTML=groups.map(a=>{
      const rows=map.get(a).map(({h,i})=>{
        const on=i===active?' is-on':'';
        return `<li><button type="button" class="rtr-s-item${on}" role="option" id="rtr-s-${i}" data-s-i="${i}" aria-selected="${i===active?'true':'false'}">
          <b>${highlight(h.it.title,terms)}</b>
          ${h.it.s&&h.it.s!==h.it.title?`<small>${highlight(h.it.s,terms)}</small>`:''}
        </button></li>`;
      }).join('');
      return `<section class="rtr-s-group"><h2 class="rtr-s-glab">${esc(a)} <span class="count">${map.get(a).length}</span></h2><ul class="rtr-s-list">${rows}</ul></section>`;
    }).join('');
    revealActive();
  };
  if(INDEX)run(INDEX);
  else{
    box.innerHTML='<div class="rtr-s-empty">Loading…</div>';
    load().then(()=>run(INDEX||[]));
  }
}

function revealActive(){
  $$('#rtrSearchResults .rtr-s-item').forEach((b,i)=>{
    const on=i===active; b.classList.toggle('is-on',on); b.setAttribute('aria-selected',on?'true':'false');
  });
  const el=$('#rtr-s-'+active);
  if(el)el.scrollIntoView({block:'nearest'});
  const input=$('#rtrSearchInput');
  if(input){if(active>=0)input.setAttribute('aria-activedescendant','rtr-s-'+active); else input.removeAttribute('aria-activedescendant')}
}

function onDlgKey(e){
  if(e.key==='Escape'){e.preventDefault();closeSearch();return}
  if(e.key==='ArrowDown'){e.preventDefault();if(!cur.length)return;active=Math.min(cur.length-1,active+1);revealActive();return}
  if(e.key==='ArrowUp'){e.preventDefault();if(!cur.length)return;active=Math.max(0,active-1);revealActive();return}
  if(e.key==='Home'&&cur.length){e.preventDefault();active=0;revealActive();return}
  if(e.key==='End'&&cur.length){e.preventDefault();active=cur.length-1;revealActive();return}
  if(e.key==='Enter'){
    if(active>=0&&cur[active]){e.preventDefault();go(cur[active]);}
  }
}

/* ---------- jump ---------- */
function whenReady(test,fn,tries){
  tries=tries||50;
  if(test())return fn();
  if(tries<=0)return fn();
  setTimeout(()=>whenReady(test,fn,tries-1),80);
}
function openAncestors(el){
  if(!el)return;
  if(el.tagName==='DETAILS')el.open=true;
  let d=el.parentElement;
  while(d){if(d.tagName==='DETAILS')d.open=true;d=d.parentElement}
}
function flash(el){
  if(!el)return;
  $$('.rtr-flash').forEach(x=>x.classList.remove('rtr-flash'));
  openAncestors(el);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const beh=reduce?'auto':'smooth';
  el.scrollIntoView({behavior:beh,block:'start'});
  const header=($('header.top')?.getBoundingClientRect().bottom)||72;
  const y=el.getBoundingClientRect().top+scrollY-header-10;
  window.scrollTo({top:Math.max(0,y),behavior:beh});
  void el.offsetWidth;
  el.classList.add('rtr-flash');
}

function go(hit){
  if(!hit)return;
  const it=hit.it||hit, g=it.go||{};
  closeSearch();
  // Give the dialog a tick to close so showModal doesn't block focus / hash
  setTimeout(()=>jump(it,g), 40);
}

function jump(it,g){
  $$('.rtr-flash').forEach(x=>x.classList.remove('rtr-flash'));
  if(g.about){const b=$('#infoBtn'); b&&b.click();return}
  if(g.href){location.href=g.href;return}
  if(it._el){APP.show&&APP.show(g.tab||'people');setTimeout(()=>flash(it._el),80);return}
  if(g.home){const H=window.RTR_HOME_UI;if(H)H.view(g.home);else APP.show&&APP.show('home');return}
  if(g.play!=null){const P=window.PLAY_UI;if(P)P.open(g.play);else APP.show&&APP.show('play');return}

  if(g.learn){
    if(APP.show)APP.show('learn');
    whenReady(()=>window.LEARN&&typeof LEARN.open==='function',()=>{
      LEARN.open(g.learn);
      whenReady(()=>$('#lxSheet')&&!$('#lxSheet').hidden,()=>flash($('#lxSheet .lx-sheet')||$('#lxSheetTitle')||$('#lxSheet')));
    });
    return;
  }

  if(g.gen){
    if(APP.show)APP.show('ask');
    if(window.HUB&&HUB.askMode)HUB.askMode(g.gen==='blend'?'blend':'hughes','lines');
    setTimeout(()=>{const el=window.GEN_UI&&GEN_UI.open(g.gen==='blend'?'blend':'hughes',g.type||'',g.sit!=null?g.sit:null,g.line||'');el&&flash(el)},120);
    return;
  }

  if(g.ask){
    if(APP.show)APP.show('ask');
    if(window.HUB&&HUB.askMode)HUB.askMode(g.ask==='blend'?'blend':'hughes');
    setTimeout(()=>{
      const ui=g.ask==='blend'?window.ASK_UI_BLEND:window.ASK_UI;
      if(ui&&ui.ask)ui.ask('',g.entry);
      setTimeout(()=>{const last=document.querySelector(g.ask==='blend'?'#blLog .msg.bot:last-child':'#askLog .msg.bot:last-child');last&&flash(last)},400);
    },120);
    return;
  }

  if(g.rs){
    const api=window.RTR_RESEARCH_UI;
    if(api&&api.openItem)api.openItem(g.rs,g.item,g.part,g.sub);
    else if(APP.show)APP.show(g.tab||('r-'+g.rs));
    const sid=g.scroll||(g.item?('rs-'+g.rs+'-'+g.item):'');
    whenReady(()=>sid&&document.getElementById(sid),()=>flash(document.getElementById(sid)));
    return;
  }

  if(g.ap||g.wgroup){goWatch(g);return}

  if(g.cue){
    if(APP.show)APP.show('cues');
    const all=document.querySelector('#regions button[data-r="All"]');
    if(all)all.click();
    const s=$('#cueSearch');
    if(s){s.value=g.cue;s.dispatchEvent(new Event('input',{bubbles:true}));if(s.oninput)s.oninput()}
    whenReady(()=>document.getElementById(g.scroll),()=>flash(document.getElementById(g.scroll)));
    return;
  }

  if(g.sayNeed||g.line||g.word||g.kind==='line'||g.kind==='word'){
    if(APP.show)APP.show('say');
    if(window.SAY&&SAY.preset&&(g.need||g.feeling||g.sit)){
      const o={}; if(g.need&&g.need!=='any')o.need=g.need; if(g.feeling)o.feeling=g.feeling; if(g.sit)o.sit=g.sit;
      if(Object.keys(o).length)SAY.preset(o);
    }
    if(g.line||g.word||g.kind==='line'||g.kind==='word'){
      const kind=(g.line||g.kind==='line')?'line':'starter';
      const text=g.line||g.word||it.title;
      const delivery=g.delivery||it.s||'';
      const box=$('#sayFrom');
      if(box)box.innerHTML=`<div class="from-card search-hit"><span>Found ${kind}: <b>${esc(text)}</b>${delivery?'<br>'+esc(delivery):''}</span><button class="link" data-reset-say>Clear</button></div>`;
    }
    if(g.sayNeed){
      const btn=$('#needsBtn'), panel=$('#sayNeedsPanel');
      if(btn&&panel&&panel.hidden)btn.click();
      whenReady(()=>document.getElementById('say-need-'+g.sayNeed),()=>{
        const el=document.getElementById('say-need-'+g.sayNeed); if(el){el.open=true;flash(el)}
      });
      return;
    }
    if(g.line||g.word||g.kind==='line'||g.kind==='word'){
      setTimeout(()=>{const el=document.querySelector('#sayFrom .from-card')||document.querySelector('#sayApp .result')||document.querySelector('#sayApp .say-first');el&&flash(el)},160);
    }
    return;
  }

  if(APP.show&&g.tab)APP.show(g.tab);
  setTimeout(()=>{
    if(g.chip){
      const chip=document.getElementById('chip-'+g.chip)||document.querySelector('[data-chip="'+g.chip+'"]');
      if(chip){openAncestors(chip);flash(chip);return}
    }
    const el=g.scroll&&document.getElementById(g.scroll);
    if(el){if(g.open){el.open=true;openAncestors(el)}flash(el)}
  },120);
}

function goWatch(g){
  if(APP.show)APP.show('watch');
  const after=()=>{
    if(g.ap){
      const seg=$('#watchSeg [data-ap]'); if(seg)seg.click();
      whenReady(()=>$('#apTopics'),()=>{
        if(g.apt){const tb=$(`#apTopics button[data-ap-t="${CSS.escape?CSS.escape(g.apt):g.apt}"]`)||$(`#apTopics button[data-ap-t="${g.apt}"]`);tb&&tb.click()}
        const s=$('#apSearch'); if(s){s.value='';s.dispatchEvent(new Event('input',{bubbles:true}))}
        whenReady(()=>g.scroll&&document.getElementById(g.scroll),()=>{
          const el=document.getElementById(g.scroll);
          if(el)flash(el);
          else if(g.scroll){const s2=$('#apSearch');if(s2){/* leave empty */}}
        });
      });
      return;
    }
    const btn=$(`#watchSeg [data-g="${g.wgroup||'hughes'}"]`);
    if(btn)btn.click();
    const stream=$('#watchStream');
    if(stream&&stream.value!=='both'){stream.value='both';stream.dispatchEvent(new Event('change',{bubbles:true}))}
    whenReady(()=>g.scroll&&document.getElementById(g.scroll),()=>flash(document.getElementById(g.scroll)));
  };
  const p=(window.WATCH_UI&&WATCH_UI.load)?WATCH_UI.load():Promise.resolve();
  Promise.resolve(p).then(()=>setTimeout(after,60)).catch(after);
}

/* ---------- shortcuts ---------- */
function inField(el){
  if(!el)return false;
  const t=(el.tagName||'').toLowerCase();
  if(t==='input'||t==='textarea'||t==='select')return true;
  if(el.isContentEditable)return true;
  return false;
}
document.addEventListener('keydown',e=>{
  const d=$('#rtrSearch');
  if(d&&d.open)return; // handled on the dialog
  const mod=e.metaKey||e.ctrlKey;
  if((mod&&(e.key==='k'||e.key==='K')) || (e.key==='/'&&!mod&&!e.altKey&&!inField(e.target))){
    e.preventDefault();
    openSearch();
  }
});

mountBtn();
load();
window.RTR_SEARCH={open:openSearch,close:closeSearch};
})();
