#!/usr/bin/env python3
"""Research sections: overlay/research/<slug>.json -> docs/research/data.js (window.RTR_RESEARCH).

Each JSON file is one research topic, rendered by overlay/research/research.js as its own tab.
Adding a topic = adding a JSON file here (see /home/box/shared/combined-site/README.md, "Research sections").
Called from tools/build.py. Every check asserts, so a bad file stops the build loudly.
"""
import json, os, glob, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from people import KEYS, people_list

STREAMS = {'main', 'non'}
STRENGTH = {'strong', 'moderate', 'weak', 'clinical', 'practice', 'none'}
CARE = {'', 'gp', 'urgent'}
KINDS = {'clinical', 'study', 'review', 'practitioner', 'teacher', 'web'}
CORE_TABS = {'say', 'learn', 'profile', 'cues', 'talk', 'ask', 'watch', 'people'}

def std_background(over):
    """The reusable Background & development part: overlay/research/_background.json (not a topic, so skipped by load)."""
    b = json.load(open(os.path.join(over, 'research', '_background.json'), encoding='utf-8'))
    assert b.get('id') == 'background' and b.get('subs'), '_background.json: needs id background and subs'
    ids = [x['id'] for x in b['subs']]
    assert len(ids) == len(set(ids)) and all(x.get('title') and x.get('ask') for x in b['subs']), '_background.json: each sub needs id, title, ask'
    return b

def check_item(w, d, i, it, ids, bg=False):
    assert i and i not in ids, f'{w}: missing or duplicate item id {i}'; ids.add(i)
    assert it.get('text'), f'{w}:{i} needs text'
    assert it.get('stream') in STREAMS, f'{w}:{i} stream must be main or non'
    assert it.get('strength', 'none') in STRENGTH, f'{w}:{i} bad strength'
    assert it.get('care', '') in CARE, f'{w}:{i} bad care'
    bad = [k for k in it.get('pc', []) if k not in KEYS]; assert not bad, f'{w}:{i} unknown people category {bad}'
    for s in it.get('src', []): assert s in d['sources'], f'{w}:{i} unknown source {s}'
    if bg:   # Background & development items always carry a For-reading-people note, people tags and sources
        assert it.get('tie') and it.get('pc') and it.get('src'), f'{w}:{i} background items need tie, pc and src'

def load(over):
    topics = []
    BG = std_background(over)
    for p in sorted(glob.glob(os.path.join(over, 'research', '[!_]*.json'))):
        d = json.load(open(p, encoding='utf-8'))
        w = os.path.basename(p)
        for k in ('slug', 'short', 'title', 'summary', 'parts', 'sources'):
            assert d.get(k), f'{w}: missing {k}'
        assert d['slug'].replace('-', '').isalnum() and d['slug'] == os.path.splitext(w)[0], f'{w}: slug must match file name'
        ids = set()
        for part in d['parts']:
            if part.get('id') == 'background':
                # reusable part: every topic needs it, with every standard sub-part (an empty one must say why in "gap")
                assert part.get('title'), f'{w}: background part needs a title'
                subs = part.get('subs'); assert subs, f'{w}: background part needs subs (see _background.json and the README)'
                assert part['id'] not in ids, f'{w}: duplicate id background'; ids.add('background')
                have = {x.get('id'): x for x in subs}
                missing = [x['id'] for x in BG['subs'] if x['id'] not in have]; assert not missing, f'{w}: background is missing sub-parts {missing}'
                std = {x['id']: x for x in BG['subs']}
                order = [x['id'] for x in BG['subs']] + [x['id'] for x in subs if x['id'] not in std]
                part['subs'] = [have[k] for k in order]
                for sub in part['subs']:
                    sid = sub['id']; assert sid not in ids, f'{w}: duplicate id {sid}'; ids.add(sid)
                    sub.setdefault('title', std[sid]['title'] if sid in std else sid)
                    sub.setdefault('items', []); sub.setdefault('short', std[sid].get('short', sub['title']) if sid in std else sub['title'])
                    if not sub['items']: assert sub.get('gap'), f'{w}:{sid} has no items, so it needs a "gap" line saying what was searched and not found'
                    else:
                        assert sub.get('read') and sub.get('strength', 'none') in STRENGTH and sub.get('strength'), f'{w}:{sid} needs a "read" (For reading people) note and an overall "strength"'
                    for it in sub['items']: check_item(w, d, it.get('id'), it, ids, bg=True)
                    sub['pc'] = sorted({k for it in sub['items'] for k in it.get('pc', [])}, key=KEYS.index)
                    seen = []
                    for it in sub['items']:
                        for k in it.get('src', []):
                            if k not in seen: seen.append(k)
                    sub['src'] = seen
                continue
            assert part.get('id') and part.get('title') and part.get('items'), f'{w}: part needs id, title, items'
            assert part['id'] not in ids, f'{w}: duplicate id {part["id"]}'; ids.add(part['id'])
            for it in part['items']: check_item(w, d, it.get('id'), it, ids)
        assert 'background' in ids, f'{w}: every topic needs the Background & development part (copy it from _background.json, see README)'
        for k, s in d['sources'].items():
            assert s.get('t') and s.get('u') and s.get('kind') in KINDS, f'{w}: source {k} needs t, u and a known kind'
        for x in d.get('crossLinks', []):
            assert x.get('id') and x.get('label') and x.get('mode') in ('content', 'link') and x.get('go'), f'{w}: bad crossLink {x}'
        d['n'] = sum(len(p['items']) if 'items' in p else sum(len(x['items']) for x in p['subs']) for p in d['parts'])
        topics.append(d)
    slugs = [t['slug'] for t in topics]
    assert len(slugs) == len(set(slugs))
    assert not ({'r-' + s for s in slugs} & CORE_TABS)
    topics.sort(key=lambda t: (t.get('order', 100), t.get('added', ''), t['slug']))
    return topics

def build(over, out):
    topics = load(over)
    js = ('/* Research sections. Generated by tools/research_build.py from overlay/research/*.json. Do not hand-edit. */\n'
          'window.RTR_RESEARCH=' + json.dumps(topics, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'window.RTR_RESEARCH_PEOPLE=' + json.dumps(people_list(), ensure_ascii=False, separators=(',', ':')) + ';\n')
    os.makedirs(os.path.join(out, 'research'), exist_ok=True)
    for p in glob.glob(os.path.join(out, 'research', '*.json')): os.remove(p)   # sources stay in overlay only
    open(os.path.join(out, 'research', 'data.js'), 'w', encoding='utf-8').write(js)
    return {'topics': len(topics), 'items': sum(t['n'] for t in topics)}

if __name__ == '__main__':
    print(load(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'overlay')).__len__(), 'topics OK')
