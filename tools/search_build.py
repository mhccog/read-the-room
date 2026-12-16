#!/usr/bin/env python3
"""Site-wide search index: docs/* -> docs/search-index.json.

Called from tools/build.py after the rest of the site is in OUT, so new research
sections and sweep answers are picked up automatically. Snippets are short
paraphrases already on the site — never book text or long quotes.
"""
import json, os, re, subprocess, sys

SNIP = 180
HAY = 500

def rd(p):
    return open(p, encoding='utf-8').read()

def load_json_js(path, assign):
    s = rd(path)
    i = s.find(assign)
    assert i >= 0, f'{assign} missing in {path}'
    s = s[i + len(assign):].strip()
    # cut a following top-level assignment if present
    nxt = re.search(r'\nwindow\.\w+\s*=', s)
    if nxt:
        s = s[:nxt.start()]
    s = s.strip()
    if s.endswith(';'):
        s = s[:-1].strip()
    return json.loads(s)

def load_bo(path):
    script = r"""
const fs=require('fs'), vm=require('vm');
const ctx={};
ctx.window=ctx;
vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8'), ctx);
if(!ctx.BO) process.exit(2);
process.stdout.write(JSON.stringify(ctx.BO));
"""
    r = subprocess.run(['node', '-e', script, path], capture_output=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr.decode('utf-8', 'replace'))
        raise SystemExit(f'failed to parse {path}')
    return json.loads(r.stdout.decode('utf-8'))

def slug(s):
    s = re.sub(r'[^a-z0-9]+', '-', (s or '').lower()).strip('-')
    return s or 'item'

def tidy(s):
    return re.sub(r'\s+', ' ', (s or '').replace('\u00a0', ' ')).strip()

def snip(s, n=SNIP):
    s = tidy(s)
    if len(s) <= n:
        return s
    cut = s[:n].rsplit(' ', 1)[0]
    return (cut or s[:n]).rstrip('.,;:') + '…'

def hay(*parts, limit=HAY):
    seen, out = set(), []
    for p in parts:
        if p is None:
            continue
        if isinstance(p, (list, tuple)):
            t = tidy(' '.join(str(x) for x in p if x))
        else:
            t = tidy(str(p))
        if not t:
            continue
        k = t.lower()
        if k in seen:
            continue
        seen.add(k)
        out.append(t)
    t = ' '.join(out)
    return t if len(t) <= limit else t[:limit].rsplit(' ', 1)[0]

def add(items, counts, section, *, id, tab, area, title, text='', extra='', go=None):
    title = tidy(title)
    if not title:
        return
    s = snip(text or extra or title)
    # q holds only leftover searchable words, so we do not repeat the title and snippet
    cover = (title + ' ' + s).lower()
    rest = tidy(text or '')
    cut = s.rstrip('…')
    if cut and rest.startswith(cut):
        rest = rest[len(cut):].strip()
    elif cut and cut in rest:
        rest = rest.split(cut, 1)[1].strip()
    elif rest == s or rest.lower() in cover:
        rest = ''
    q = hay(rest, extra, limit=240)
    if not q or q.lower() in cover:
        q = ''
    rec = {'id': id, 'tab': tab, 'area': area, 'title': title, 's': s, 'go': go or {'tab': tab}}
    if q:
        rec['q'] = q
    items.append(rec)
    counts[section] = counts.get(section, 0) + 1


def index_bo(items, counts, bo):
    # Six needs: Profile cards + Talk copies + Say panel (same ideas, different jump)
    for k, x in bo.get('needs', {}).items():
        text = hay(x.get('q'), x.get('fear'), x.get('give'), x.get('ask'),
                   x.get('signs'), x.get('say'), x.get('avoid'))
        add(items, counts, 'profile', id=f'need-{k}', tab='profile', area='Profile',
            title=f"{x.get('emoji', '')} {x['name']}".strip(),
            text=text, go={'tab': 'profile', 'scroll': f'need-{k}', 'open': True})
        add(items, counts, 'say', id=f'say-need-{k}', tab='say', area='Say',
            title=f"The six needs · {x['name']}",
            text=text, go={'tab': 'say', 'scroll': f'say-need-{k}', 'open': True, 'sayNeed': k})
        add(items, counts, 'talk', id=f'talk-need-{k}', tab='talk', area='Talk',
            title=f"Talk by need · {x['name']}",
            text=text, go={'tab': 'talk', 'scroll': f'talk-need-{k}', 'open': True})

    for k, x in bo.get('decisions', {}).items():
        text = hay(x.get('q'), x.get('frame'), x.get('signs'), x.get('lines'))
        add(items, counts, 'talk', id=f'talk-dec-{k}', tab='talk', area='Talk',
            title=f"Decision style · {x['name']}",
            text=text, go={'tab': 'talk', 'scroll': f'talk-dec-{k}', 'open': True})

    for k, x in bo.get('values', {}).items():
        text = hay(x.get('hear'), x.get('tie'))
        add(items, counts, 'talk', id=f'talk-val-{k}', tab='talk', area='Talk',
            title=f"Life value · {x['name']}",
            text=text, go={'tab': 'talk', 'scroll': f'talk-val-{k}', 'open': True})

    for k, x in bo.get('sensory', {}).items():
        add(items, counts, 'profile', id=f'sensory-{k}', tab='profile', area='Profile',
            title=f"Sensory language · {x['name']}",
            text=hay(x.get('words'), x.get('open')),
            go={'tab': 'profile', 'scroll': 'needsGuide'})

    for k, x in bo.get('pronouns', {}).items():
        add(items, counts, 'profile', id=f'pronoun-{k}', tab='profile', area='Profile',
            title=f"Pronouns · {x['name']}",
            text=x.get('frame', ''), go={'tab': 'profile', 'scroll': 'groups'})

    for g in bo.get('profileGroups', []):
        add(items, counts, 'profile', id=f'pg-{g["id"]}', tab='profile', area='Profile',
            title=g['title'], text=g.get('hint', ''),
            go={'tab': 'profile', 'scroll': f'pg-{g["id"]}', 'open': True})
        for c in g.get('chips', []):
            add(items, counts, 'profile', id=f'chip-{c["id"]}', tab='profile', area='Profile',
                title=c['l'], text=g['title'],
                go={'tab': 'profile', 'scroll': f'chip-{c["id"]}', 'open': True, 'chip': c['id']})

    for c in bo.get('cues', []):
        sid = 'cue-' + slug(c['n'])
        add(items, counts, 'cues', id=sid, tab='cues', area='Body',
            title=c['n'], text=hay(c.get('m'), c.get('r')),
            go={'tab': 'cues', 'scroll': sid, 'cue': c['n'], 'region': c.get('r')})

    for g in bo.get('goals', []):
        add(items, counts, 'talk', id=f'talk-goal-{g["id"]}', tab='talk', area='Talk',
            title=g['t'], text=hay(g.get('steps')),
            go={'tab': 'talk', 'scroll': f'talk-goal-{g["id"]}', 'open': True})

    add(items, counts, 'talk', id='talk-animals', tab='talk', area='Talk',
        title='The 8 conflict animals',
        text=hay(*(f"{a.get('n')}: {a.get('m')}" for a in bo.get('animals', []))),
        go={'tab': 'talk', 'scroll': 'talk-animals', 'open': True})
    for a in bo.get('animals', []):
        add(items, counts, 'talk', id=f'talk-animal-{slug(a["n"])}', tab='talk', area='Talk',
            title=f"Conflict style · {a['n']}", text=a.get('m', ''),
            go={'tab': 'talk', 'scroll': 'talk-animals', 'open': True})

    add(items, counts, 'profile', id='drills', tab='profile', area='Profile',
        title="Today's drill", text=hay(*bo.get('drills', [])),
        go={'tab': 'profile', 'scroll': 'drill'})


def index_say(items, counts, out):
    phrases = json.loads(rd(os.path.join(out, 'say', 'phrases.json')))
    words = json.loads(rd(os.path.join(out, 'say', 'words.json')))
    for p in phrases:
        add(items, counts, 'say-lines', id=f"say-{p['id']}", tab='say', area='Say · Lines',
            title=p['text'], text=hay(p.get('delivery'), p.get('need'), p.get('feeling'), p.get('situation')),
            go={'tab': 'say', 'need': p.get('need'), 'feeling': p.get('feeling'), 'sit': p.get('situation'), 'kind': 'line'})
    for w in words:
        add(items, counts, 'say-words', id=f"say-{w['id']}", tab='say', area='Say · Starters',
            title=w['text'], text=hay(w.get('technique'), w.get('why'), w.get('delivery'), w.get('need')),
            go={'tab': 'say', 'need': w.get('need'), 'feeling': w.get('feeling'), 'sit': w.get('situation'), 'kind': 'word'})


def index_learn(items, counts, out):
    d = load_json_js(os.path.join(out, 'learn', 'cards.js'), 'window.LEARN_DATA=')
    teachers = d.get('teachers') or {}
    topics = {t['id']: t.get('name', t['id']) for t in d.get('topics', [])}
    for c in d.get('cards', []):
        deep = c.get('d') or {}
        steps = deep.get('steps') or []
        how = deep.get('how') or []
        text = hay(c.get('mv'), c.get('tr'), c.get('w'), steps, how)
        add(items, counts, 'learn', id=f"learn-{c['id']}", tab='learn', area='Learn',
            title=c['ti'], text=text,
            extra=hay(teachers.get(c.get('t'), ''), topics.get(c.get('tp'), ''), c.get('code')),
            go={'tab': 'learn', 'learn': c['id']})


def index_ask(items, counts, path, assign, prefix, area, mode, section):
    d = load_json_js(path, assign)
    for e in d.get('entries', []):
        eid = e.get('i') or e.get('id')
        title = e.get('t') or ''
        aliases = e.get('a') or e.get('k') or []
        if isinstance(aliases, str):
            aliases = [aliases]
        add(items, counts, section, id=f'{prefix}-{eid}', tab='ask', area=area,
            title=title, text=e.get('s') or '', extra=hay(*aliases, e.get('c')),
            go={'tab': 'ask', 'ask': mode, 'entry': eid})
    for g in d.get('glossary', []) or []:
        # glossary is [term, entryId] in both KBs
        if isinstance(g, (list, tuple)) and len(g) >= 2:
            term, eid = g[0], g[1]
            add(items, counts, section + '-gloss', id=f'{prefix}-gloss-{slug(term)}',
                tab='ask', area=area, title=term,
                text=f'Glossary · {area}',
                go={'tab': 'ask', 'ask': mode, 'entry': eid, 'gloss': True})


def index_generator(items, counts, out):
    """Generator: each person type and situation, and every line, per mode. The two modes are indexed apart."""
    for mode, var, area in (('hughes', 'window.GEN_HUGHES=', 'Generator · Hughes only'), ('blend', 'window.GEN_BLEND=', 'Generator · Blend')):
        d = load_json_js(os.path.join(out, 'generator', mode + '.js'), var)
        sec = 'gen-' + mode
        add(items, counts, sec, id=f'gen-{mode}', tab='ask', area=area, title='Generator',
            text='Connected lines for different people: opener, follow-ups, bridges and a close, with how to say each one.',
            extra=hay('generator', 'ask', 'what to say', 'lines', 'tone', 'pitch', 'melody', 'body language', 'voice'),
            go={'tab': 'ask', 'gen': mode})
        for t in d['types']:
            add(items, counts, sec, id=f"gen-{mode}-{t['id']}", tab='ask', area=area,
                title=f"Lines for: {t['label']}", text=t['listen'], extra=hay(t.get('hint'), t['first']['t']),
                go={'tab': 'ask', 'gen': mode, 'type': t['id']})
            for slot in ('open', 'follow', 'bridge', 'close'):
                for l in t[slot]:
                    r = d['rules'][l['i']]
                    add(items, counts, sec, id=f"gen-{l['id']}", tab='ask', area=area, title=l['t'],
                        text=f"{t['label']} · {r['pitch'][0]}", extra=hay(slot, r['melody'][0], r['body'][0]),
                        go={'tab': 'ask', 'gen': mode, 'type': t['id'], 'sit': '', 'line': l['id']})
        for s_ in d['sits']:
            add(items, counts, sec, id=f"gen-{mode}-s-{s_['id']}", tab='ask', area=area,
                title=f"Situation: {s_['label']}", text=s_['note'],
                go={'tab': 'ask', 'gen': mode, 'sit': s_['id']})
            for slot in ('open', 'follow', 'bridge', 'close'):
                for l in s_[slot]:
                    r = d['rules'][l['i']]
                    add(items, counts, sec, id=f"gen-{l['id']}", tab='ask', area=area, title=l['t'],
                        text=f"{s_['label']} · {r['pitch'][0]}", extra=hay(slot, r['melody'][0]),
                        go={'tab': 'ask', 'gen': mode, 'sit': s_['id'], 'line': l['id']})


def index_home(items, counts, out):
    """Home: the learning path levels, topic hubs, daily review and weekly practice challenges."""
    import subprocess
    js = os.path.join(out, 'home', 'data.js')
    if not os.path.exists(js): return
    raw = subprocess.run(['node', '-e', 'global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.RTR_HOME))', os.path.abspath(js)], capture_output=True, text=True, check=True).stdout
    d = json.loads(raw)
    add(items, counts, 'home', id='home', tab='home', area='Home', title='Start here: your learning path',
        text='A step-by-step path in seven levels, topic hubs, daily review, practise this week, saved items and recently viewed.',
        extra=hay('home', 'start here', 'learning path', 'progress', 'continue', 'saved', 'bookmarks', 'recent', 'listen'), go={'tab': 'home', 'home': 'home'})
    for m in d['path']:
        add(items, counts, 'home', id='path-' + m['id'], tab='home', area='Home · Learning path', title=f"Level {m['n']} · {m['title']}",
            text=m['sub'] + '. ' + m['intro'], extra=hay(' '.join(m['keys']), ' '.join(s['t'] + ' ' + s['why'] for s in m['steps'])), go={'tab': 'home', 'home': 'path-' + m['id']})
    for h in d['hubs']:
        add(items, counts, 'home', id='hub-' + h['id'], tab='home', area='Home · Topic hub', title=h['title'],
            text=h['intro'], extra=hay(h['sub'], 'topic hub', 'deep dive'), go={'tab': 'home', 'home': 'hub-' + h['id']})
    add(items, counts, 'home', id='review', tab='home', area='Home', title='Daily review',
        text='A few Learn cards a day on a spaced schedule (1, 3, 7, 14, 30 and 60 days).', extra=hay('spaced repetition', 'flashcards', 'revise', 'review'), go={'tab': 'home', 'home': 'review'})
    for x in d['practise']:
        add(items, counts, 'home', id='practise-' + x['id'], tab='home', area='Home · Practise this week', title=x['t'],
            text=x['do'], extra=hay(x['why'], x['reflect'], 'challenge', 'practice', 'reflection'), go={'tab': 'home', 'home': 'practise'})

def index_watch(items, counts, out):
    w = load_json_js(os.path.join(out, 'watch', 'videos.js'), 'window.WATCH=')
    for group, area in (('hughes', 'Watch · Hughes'), ('others', 'Watch · Other analysts')):
        for v in w.get(group) or []:
            moms = v.get('moments') or []
            extra = hay(v.get('who'), v.get('src'), v.get('by'), v.get('concepts'),
                        *(f"{m.get('label','')} {m.get('note','')} {m.get('cue','')}" for m in moms))
            add(items, counts, 'watch', id=f"watch-{v['id']}", tab='watch', area=area,
                title=v['title'], text=v.get('sum') or '', extra=extra,
                go={'tab': 'watch', 'wgroup': group, 'scroll': f"v-{v['id']}"})
    ap_path = os.path.join(out, 'watch', 'appearance-data.js')
    if not os.path.isfile(ap_path):
        return
    ap = load_json_js(ap_path, 'window.WATCH_AP=')
    for v in ap.get('items') or []:
        apt = v.get('primary') or ((v.get('topics') or ['all'])[0])
        add(items, counts, 'appearance', id=f"ap-{v['id']}", tab='watch', area='Watch · Appearance',
            title=v['title'], text=v.get('get') or '',
            extra=hay(v.get('who'), v.get('outlet')),
            go={'tab': 'watch', 'ap': True, 'apt': apt, 'scroll': f"ap-{v['id']}"})
    R = ap.get('research') or {}
    for sec in R.get('sections') or []:
        add(items, counts, 'appearance', id=f"ap-sec-{sec['id']}", tab='watch', area='Watch · Appearance',
            title=sec.get('title') or sec['id'], text='Clothes research',
            go={'tab': 'watch', 'ap': True, 'apt': 'cr', 'scroll': f"rs-{sec['id']}"})
        for p in sec.get('points') or []:
            add(items, counts, 'appearance', id=f"ap-{p['id']}", tab='watch', area='Watch · Appearance',
                title=snip(p.get('text') or p['id'], 90), text=p.get('text') or '',
                go={'tab': 'watch', 'ap': True, 'apt': 'cr', 'scroll': f"ap-{p['id']}"})


def index_research(items, counts, out):
    topics = load_json_js(os.path.join(out, 'research', 'data.js'), 'window.RTR_RESEARCH=')
    add(items, counts, 'research', id='research-hub', tab='research', area='Research',
        title='Research', text='Every research topic, in one place.',
        go={'tab': 'research'})
    for t in topics:
        tab = 'r-' + t['slug']
        area = 'Research · ' + t['short']
        add(items, counts, 'research', id=f"rs-{t['slug']}", tab=tab, area=area,
            title=t['title'], text=t.get('summary') or '',
            go={'tab': tab, 'rs': t['slug']})
        for part in t.get('parts') or []:
            add(items, counts, 'research', id=f"rs-{t['slug']}-p-{part['id']}", tab=tab, area=area,
                title=part.get('title') or part['id'], text=t['title'],
                go={'tab': tab, 'rs': t['slug'], 'part': part['id'],
                    'scroll': f"rs-{t['slug']}-p-{part['id']}", 'open': True})
            if part.get('subs'):
                for sb in part['subs']:
                    add(items, counts, 'research', id=f"rs-{t['slug']}-s-{sb['id']}", tab=tab, area=area,
                        title=sb.get('title') or sb['id'],
                        text=hay(sb.get('read'), sb.get('gap'), sb.get('short')),
                        go={'tab': tab, 'rs': t['slug'], 'part': part['id'], 'sub': sb['id'],
                            'scroll': f"rs-{t['slug']}-s-{sb['id']}", 'open': True})
                    for it in sb.get('items') or []:
                        src = ' '.join((t.get('sources') or {}).get(k, {}).get('t', '') for k in (it.get('src') or []))
                        add(items, counts, 'research', id=f"rs-{t['slug']}-{it['id']}", tab=tab, area=area,
                            title=snip(it.get('text') or it['id'], 90),
                            text=hay(it.get('text'), it.get('tie')), extra=src,
                            go={'tab': tab, 'rs': t['slug'], 'item': it['id'],
                                'part': part['id'], 'sub': sb['id'],
                                'scroll': f"rs-{t['slug']}-{it['id']}", 'open': True})
            else:
                for it in part.get('items') or []:
                    src = ' '.join((t.get('sources') or {}).get(k, {}).get('t', '') for k in (it.get('src') or []))
                    add(items, counts, 'research', id=f"rs-{t['slug']}-{it['id']}", tab=tab, area=area,
                        title=snip(it.get('text') or it['id'], 90),
                        text=hay(it.get('text'), it.get('tie')), extra=src,
                        go={'tab': tab, 'rs': t['slug'], 'item': it['id'], 'part': part['id'],
                            'scroll': f"rs-{t['slug']}-{it['id']}", 'open': True})


def index_framework(items, counts, out):
    path = os.path.join(out, 'framework-data.js')
    if not os.path.isfile(path):
        return
    d = load_json_js(path, 'window.FW_LIB=')
    add(items, counts, 'framework', id='fw-page', tab='framework', area='Framework',
        title='Listening framework',
        text='Word choice, voice, body and how to put a read together.',
        go={'href': 'framework.html'})
    for v in d.get('items') or []:
        add(items, counts, 'framework', id=f"fw-{v['id']}", tab='framework', area='Framework',
            title=v['title'], text=v.get('get') or '',
            extra=hay(v.get('who'), v.get('outlet'), v.get('heading')),
            go={'href': f"framework.html#fw-{v['id']}"})


def index_static(items, counts):
    add(items, counts, 'meta', id='about', tab='say', area='About',
        title='About Read the Room',
        text='Say, Learn, Profile, Body, Talk, Watch, People, and the Generator (Hughes only or Blend, with Ask answers). Ethics, offline, no server.',
        go={'about': True})
    add(items, counts, 'profile', id='fw-enter', tab='profile', area='Profile',
        title='Listening framework',
        text='Word choice, voice, body and how to put a read together. Every line is something to listen for, never a label.',
        go={'href': 'framework.html'})
    add(items, counts, 'people', id='people-tab', tab='people', area='People',
        title='People',
        text='Saved profiles on this device. Export a backup now and then.',
        go={'tab': 'people'})


def index_play(items, counts, out):
    """Play: the tab itself and every scene (title, who, setting, difficulty, the likely need and what to listen for)."""
    js = os.path.join(out, 'play', 'scenes.js')
    if not os.path.exists(js): return
    d = load_json_js(js, 'window.RTR_PLAY=')
    sets = {s['id']: s['n'] for s in d['settings']}; diffs = {x['id']: x['n'] for x in d['diffs']}
    needs = {n['id']: n['n'] for n in d['needs']}
    add(items, counts, 'play', id='play', tab='play', area='Play', title='Play: practise reading people',
        text='Everyday scenes to profile: read the moment, make your calls (need, change, state, what to say), then see which clues mattered.',
        extra=hay('play', 'game', 'practice', 'practise', 'scenario', 'scenes', 'quiz', 'test yourself', 'profile', 'score', 'streak'), go={'tab': 'play', 'play': ''})
    for s in d['scenes']:
        add(items, counts, 'play', id='play-' + s['id'], tab='play', area='Play · ' + sets.get(s['set'], ''), title=s['t'],
            text=s['who'] + ' · ' + diffs.get(s['diff'], '') + '. ' + s['moment'][0],
            extra=hay('scene', 'play', sets.get(s['set'], ''), diffs.get(s['diff'], ''), ' '.join(needs.get(n, '') for n in s['need']['best']), s['test'], ' '.join(c['t'] for c in s['clues'])),
            go={'tab': 'play', 'play': s['id']})

def build(out, over=None):
    items, counts = [], {}
    bo = load_bo(os.path.join(out, 'data.js'))
    index_bo(items, counts, bo)
    index_say(items, counts, out)
    index_learn(items, counts, out)
    index_ask(items, counts, os.path.join(out, 'ask', 'kb.js'), 'window.ASK_KB=',
              'askh', 'Generator · Ask · Hughes only', 'hughes', 'ask-hughes')
    index_ask(items, counts, os.path.join(out, 'blend', 'kb.js'), 'window.ASK_KB_BLEND=',
              'askb', 'Generator · Ask · Blend', 'blend', 'ask-blend')
    index_generator(items, counts, out)
    index_watch(items, counts, out)
    index_home(items, counts, out)
    index_play(items, counts, out)
    index_research(items, counts, out)
    index_framework(items, counts, out)
    index_static(items, counts)

    # stable unique ids
    seen, clean = set(), []
    for it in items:
        if it['id'] in seen:
            continue
        seen.add(it['id'])
        clean.append(it)
    items = clean

    dest = os.path.join(out, 'search-index.json')
    payload = {'v': 1, 'n': len(items), 'items': items}
    with open(dest, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))
    return {'items': len(items), 'bytes': os.path.getsize(dest), 'by': counts}


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(here), 'docs')
    print(json.dumps(build(out), ensure_ascii=False, indent=2))
