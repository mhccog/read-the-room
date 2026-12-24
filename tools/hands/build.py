#!/usr/bin/env python3
"""Hands section data (Friday's research package, 16 Dec 2026).

Reads tools/hands/hands-cards.json, hands-quiz.json and hands-guide.md, checks them,
turns the guide's settings / crowds / culture / own-hands / myths parts into
structured hands-guide.json, links cards to matching Body cues, and writes
docs/hands/{hands-cards.json,hands-quiz.json,hands-guide.json}.
Called from tools/build.py. Every check fails loudly.
"""
import os, re, json, html, shutil

HERE = os.path.dirname(os.path.abspath(__file__))

SETTING_TILES = [  # the 10 tiles, in order
    ('one-to-one', 'One-to-one', 'One-to-one conversation', '🤝'),
    ('first-meetings', 'First meetings', 'First meetings', '👋'),
    ('dates', 'Dates', 'Dates', '💬'),
    ('sales-negotiation', 'Sales', 'Sales and negotiation', '📈'),
    ('interviews', 'Interviews', 'Job interviews', '🗂️'),
    ('meetings', 'Meetings', 'Meetings and teams', '🧑‍🤝‍🧑'),
    ('video-calls', 'Video calls', 'Phone and video calls', '💻'),
    ('presenting', 'Presenting', 'Presenting and public speaking', '🎤'),
    ('teaching', 'Teaching', 'Teaching', '🍎'),
    ('conflict', 'Conflict', 'Conflict', '🕊️'),
]
GROUPS = ['Open hands & palms', 'Illustrators', 'Regulators', 'Self-touch & adaptors', 'Power & display',
          'Touch', 'Objects', 'Emblems', 'Crowd & group']

# Hands card -> existing Body cue with the same meaning (Body cue names exactly as on the Body tab)
BODY_MATCH = {
    'palm-up-open': 'Palms open', 'palm-down': 'Palms turn down', 'shrug-palms': 'Both shoulders shrug',
    'self-point-chest': 'Hand to chest', 'face-touch': 'Hushing (mouth cover, cough, nose scratch)',
    'hand-to-mouth': 'Hushing (mouth cover, cough, nose scratch)', 'hand-to-neck': 'Back of neck rub',
    'fidget-fingers': 'Fidgeting / tapping', 'self-hug': 'Self-hug (palms on body)',
    'crossed-arms': 'Arms crossed (relaxed fingers)', 'steepling': 'Steepled fingers',
    'hands-behind-head': 'Hands behind head', 'hands-behind-back': 'Hands behind back',
    'cup-barrier': 'Arm or object as a barrier', 'cuff-watch': 'Jewellery or cuff play',
    'hair-touch': 'Grooming (hair, lint, straighten up)', 'beats': 'Gestures land on the key words',
}


def jpeg_size(fp):
    """Width and height from a JPEG header (no Pillow needed)."""
    import struct
    with open(fp, 'rb') as f: d = f.read()
    i = 2
    while i < len(d):
        if d[i] != 0xFF: i += 1; continue
        m = d[i + 1]
        if m in (0xD8, 0x01) or 0xD0 <= m <= 0xD7: i += 2; continue
        ln = struct.unpack('>H', d[i + 2:i + 4])[0]
        if m in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
            h, w = struct.unpack('>HH', d[i + 5:i + 9]); return w, h
        i += 2 + ln
    raise AssertionError('no JPEG size in ' + fp)


def rd(p): return open(p, encoding='utf-8').read()


def inline(s):
    """Markdown inline -> safe HTML, with citation links kept."""
    s = html.escape(s.strip(), quote=False)
    s = re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+)\)',
               lambda m: '<a href="%s" target="_blank" rel="noopener">%s</a>' % (html.escape(m.group(2), quote=True), m.group(1)), s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    for _ in range(2):
        s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r'<i>\1</i>', s)
    return s


def plain(s):
    s = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
    return re.sub(r'[*_]', '', s).strip()


def section(md, title):
    m = re.search(r'^## ' + re.escape(title) + r'.*?$', md, re.M)
    assert m, 'guide section missing: ' + title
    rest = md[m.end():]
    n = re.search(r'^## ', rest, re.M)
    return rest[:n.start()] if n else rest


def table(block):
    rows = [l for l in block.splitlines() if l.strip().startswith('|')]
    out = []
    for l in rows:
        cells = [c.strip() for c in l.strip().strip('|').split('|')]
        if all(re.fullmatch(r':?-+:?', c) for c in cells): continue
        out.append(cells)
    return out


def blocks_of(lines):
    out = []
    for l in lines:
        s = l.strip()
        if not s or s == '---' or s.startswith('|'): continue
        if s.startswith('- '):
            body = s[2:]
            m = re.match(r'\*\*(.+?)[:.]?\*\*[:.]?\s*(.*)', body)
            out.append({'t': 'li', 'h': inline(body), 'k': plain(m.group(1)) if m else ''})
        else:
            out.append({'t': 'p', 'h': inline(s)})
    return out


def point_of(block):
    """The '**The point:** ...' lead line of a guide section (learning voice, 16 Dec 2026), or ''."""
    m = re.search(r'^\*\*The point:\*\*\s*(.+)$', block, re.M)
    return inline(m.group(1)) if m else ''


def unquote(text):
    """Lines with a leading blockquote '> ' removed."""
    return [re.sub(r'^>\s?', '', l).rstrip() for l in text.splitlines()]


def parse_start_here(md):
    ls = unquote(md)
    i = next((n for n, l in enumerate(ls) if l.startswith('**Start here')), None)
    assert i is not None, 'Start here box missing'
    m = re.match(r'\*\*(Start here[^*]*)\*\*\s*(.*)', ls[i])
    out = {'title': m.group(1).strip().rstrip('.'), 'intro': inline(m.group(2)), 'steps': [], 'note': ''}
    for l in ls[i + 1:]:
        if not l.strip(): continue
        if l.startswith('---') or l.startswith('## '): break
        sm = re.match(r'\d+\.\s+(.*)', l)
        if sm:
            t = sm.group(1)
            tm = re.match(r'\*\*(.+?)\*\*\s*(.*)', t)
            out['steps'].append({'title': inline(tm.group(1)) if tm else '', 'html': inline(tm.group(2) if tm else t)})
        else:
            out['note'] = (out['note'] + ' ' + inline(l)).strip()
    assert len(out['steps']) == 3, 'Start here should have 3 steps, got %d' % len(out['steps'])
    return out


def parse_say_better(md):
    sec = section(md, '11. Say it better')
    boxes = []
    keymap = {'Quick version': 'quick', 'Clearer version': 'clearer', 'Why': 'why'}
    for chunk in re.split(r'^> \*\*Say it better\*\*\s*$', sec, flags=re.M)[1:]:
        d = {}
        for l in unquote(chunk):
            if not l.strip():
                if d: break
                continue
            mm = re.match(r'\*\*(Quick version|Clearer version|Why):\*\*\s*(.*)', l)
            assert mm, 'unexpected line in a Say it better box: ' + l
            d[keymap[mm.group(1)]] = inline(mm.group(2))
        assert set(d) == {'quick', 'clearer', 'why'}, 'incomplete Say it better box: %r' % d
        boxes.append(d)
    assert len(boxes) >= 1, 'no Say it better boxes'
    words = []
    for l in section(md, 'Words to own').splitlines():
        l = l.strip()
        if not l.startswith('- '): continue
        wm = re.match(r'- \*\*(.+?):\*\*\s*(.+?)\s*\*Say it:\*\s*(.+)$', l)
        assert wm, 'unexpected Words to own line: ' + l
        say = wm.group(3).strip()
        if len(say) > 1 and say[0] in '"\u201c' and say[-1] in '"\u201d': say = say[1:-1]
        words.append({'term': inline(wm.group(1)), 'meaning': inline(wm.group(2)), 'say': inline(say)})
    assert len(words) >= 1, 'no Words to own'
    return {'point': point_of(sec), 'boxes': boxes}, words


def build(out_dir, bo_dir=None):
    cards_d = json.loads(rd(os.path.join(HERE, 'hands-cards.json')))
    quiz_d = json.loads(rd(os.path.join(HERE, 'hands-quiz.json')))
    md = rd(os.path.join(HERE, 'hands-guide.md'))
    cards = cards_d['cards']
    assert len(cards) == 78 == cards_d['count'], 'expected 78 cards'
    ids = {c['id'] for c in cards}
    assert len(ids) == 78, 'duplicate card ids'
    for c in cards:
        for k in ('id', 'name', 'category', 'settings', 'looks_like', 'signals', 'confidence', 'respond', 'say_first', 'sources'):
            assert k in c, 'card %s missing %s' % (c.get('id'), k)
        assert c['category'] in GROUPS, 'unknown group ' + c['category']
        assert c['confidence'] in ('strong', 'moderate', 'weak'), 'bad confidence ' + c['id']
    qs = quiz_d['questions']
    assert len(qs) == 26 == quiz_d['count'], 'expected 26 quiz questions'
    for q in qs:
        assert len(q['options']) == 4 and 0 <= q['answer'] < 4, 'bad quiz ' + q['id']
        for i in q['card_ids']: assert i in ids, 'quiz %s links missing card %s' % (q['id'], i)

    body = {}
    if bo_dir:
        dj = rd(os.path.join(bo_dir, 'data.js'))
        names = set(re.findall(r'\bn:"((?:[^"\\]|\\.)*)"', dj))
        for cid, cue in BODY_MATCH.items():
            assert cid in ids, 'body match for unknown card ' + cid
            if cue in names:
                slug = re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', cue.lower()))
                body[cid] = {'name': cue, 'cue': slug}
            else:
                print('hands: body cue not found, skipping link:', cue)

    rule_m = re.search(r'^> \*\*The one rule\.\*\*(.*)$', md, re.M)
    rule = inline(rule_m.group(1)) if rule_m else ''

    why = blocks_of(section(md, '1. Why hands matter').splitlines())
    fam_sec = section(md, '2. The gesture families')
    fam_rows = table(fam_sec)
    families = {'intro': [b for b in blocks_of(fam_sec.splitlines()) if b['t'] == 'p'],
                'head': [inline(x) for x in fam_rows[0]],
                'rows': [[inline(x) for x in r] for r in fam_rows[1:]]}

    sec4 = section(md, '4. By setting')
    paras = [p.strip() for p in re.split(r'\n\s*\n', sec4) if p.strip() and p.strip() != '---']
    settings = []
    for sid, tile, head, emoji in SETTING_TILES:
        p = next((x for x in paras if x.startswith('**' + head + '.**')), None)
        assert p, 'setting text missing: ' + head
        body_txt = p[len('**' + head + '.**'):].strip()
        best = []
        m = re.search(r'\*(?:Best c|C)ards:\*\s*(.+?)\.?\s*$', body_txt)
        if m:
            best = [x.strip() for x in m.group(1).split(',') if x.strip()]
            body_txt = body_txt[:m.start()].strip()
        for b in best: assert b in ids, 'setting %s names unknown card %s' % (sid, b)
        n = sum(1 for c in cards if sid in c['settings'])
        settings.append({'id': sid, 'tile': tile, 'title': head, 'emoji': emoji, 'html': inline(body_txt), 'best': best, 'n': n})

    settings_point = point_of(sec4)
    sec5 = section(md, '5. By group size')
    parts = re.split(r'^\*\*(Pairs\.|Small groups \(3–10\)\.|Audiences and crowds\.)\*\*\s*', sec5, flags=re.M)
    got = {parts[i]: parts[i + 1] for i in range(1, len(parts) - 1, 2)}
    assert len(got) == 3, 'crowd parts missing: ' + ', '.join(got)
    crowds = {
        'point': point_of(sec5),
        'pairs': blocks_of(got['Pairs.'].splitlines()),
        'small': blocks_of(got['Small groups (3–10).'].splitlines()),
        'audience': blocks_of(got['Audiences and crowds.'].splitlines()),
        'cards': [c['id'] for c in cards if c['category'] == 'Crowd & group'],
    }
    assert len(crowds['cards']) == 7

    sec6 = section(md, '6. Culture: same hands, different meanings')
    crows = table(sec6)
    b6 = blocks_of(sec6.splitlines())
    intro = [b for b in b6 if b['t'] == 'p' and not b['h'].startswith('<b>Rule of thumb')]
    rule6 = next((b['h'] for b in b6 if b['h'].startswith('<b>Rule of thumb')), '')
    culture = {'intro': intro, 'head': crows[0],
               'rows': [{'gesture': plain(r[0]), 'here': inline(r[1]), 'there': inline(r[2]),
                         'q': plain(' '.join(r)).lower()} for r in crows[1:]],
               'rule': rule6}
    assert len(culture['rows']) >= 12, 'culture table too short'

    sec7 = section(md, '7. Using your own hands')
    rules = []
    for m in re.finditer(r'^(\d+)\.\s+(.*)$', sec7, re.M):
        t = m.group(2).strip()
        tm = re.match(r'\*\*(.+?)\*\*\s*(.*)', t)
        title, rest = (tm.group(1), tm.group(2)) if tm else ('', t)
        conf = ''
        cm = re.search(r'\*([^*]+)\*\s*$', rest)
        if cm:
            conf = cm.group(1).strip().rstrip('.'); rest = rest[:cm.start()].strip()
        rules.append({'n': int(m.group(1)), 'title': inline(title), 'html': inline(rest), 'conf': conf})
    assert len(rules) == 10, 'expected 10 rules, got %d' % len(rules)
    hm = re.search(r"\*\*Chase Hughes' view \(labelled as his\)\.\*\*\s*(.+)$", sec7, re.M)
    assert hm, 'Hughes box missing'
    hughes = inline(hm.group(1))

    mrows = table(section(md, '8. Myths and misreads'))
    myths = [{'myth': inline(r[0]), 'reality': inline(r[1])} for r in mrows[1:]]
    assert len(myths) >= 10
    myths_point = point_of(section(md, '8. Myths and misreads'))
    yours = {'point': point_of(sec7), 'rules': rules, 'hughes': hughes}

    start_here = parse_start_here(md)
    say_it_better, words_to_own = parse_say_better(md)
    guide = {'version': cards_d.get('version'), 'rule': rule, 'start_here': start_here, 'why': why, 'families': families,
             'settings_point': settings_point, 'settings': settings, 'crowds': crowds, 'culture': culture,
             'yours': yours, 'myths_point': myths_point, 'myths': myths,
             'say_it_better': say_it_better, 'words_to_own': words_to_own}
    # no raw markdown may leak into the rendered guide
    leak = re.findall(r'"[^"]*[*][*]?[^"]*"', json.dumps(guide, ensure_ascii=False))
    assert not leak, 'raw markdown in guide json: %r' % leak[:3]

    for c in cards:
        if c['id'] in body: c['body'] = body[c['id']]

    # ---- photos: real video stills and photos, one per card (Friday, 16 Dec 2026; all 78 on 24 Dec 2026) ----
    # Card data stores 'images/<id>.jpg' (relative to the research folder). The site serves the page from
    # the site root, so the built JSON uses 'hands/images/<id>.jpg'. Captions come from images-manifest.json.
    man = json.loads(rd(os.path.join(HERE, 'images-manifest.json')))
    img_dir = os.path.join(HERE, 'images')
    used = []
    for c in cards:
        if not c.get('image'):
            assert not c.get('image_source'), 'image_source without image on ' + c['id']
            continue
        fn = os.path.basename(c['image'])
        assert fn == c['id'] + '.jpg', 'unexpected image name %s for %s' % (fn, c['id'])
        fp = os.path.join(img_dir, fn)
        assert os.path.isfile(fp), 'missing image ' + fn
        with open(fp, 'rb') as f:
            assert f.read(3) == b'\xff\xd8\xff', 'not a JPEG: ' + fn
        src = c.get('image_source') or {}
        # video stills link to the video at its timestamp; photo sources (Wikimedia, Flickr, Pexels) link to the photo's page
        assert src.get('video_url', '').startswith('https://') or src.get('source_url', '').startswith('https://'), 'bad source url on ' + c['id']
        m = man.get(c['id'])
        assert m and m['image'] == c['image'], 'manifest mismatch for ' + c['id']
        c['image'] = 'hands/images/' + fn
        c['image_caption'] = m.get('caption') or ''
        if m.get('source_channel'): c['image_source'] = dict(src, channel=m['source_channel'])
        c['image_w'], c['image_h'] = jpeg_size(fp)
        used.append(fn)
    assert len(used) == 78, 'expected 78 card photos, got %d' % len(used)
    extra = sorted(set(os.listdir(img_dir)) - set(used))
    assert not extra, 'unused images in tools/hands/images: ' + ', '.join(extra)
    dst = os.path.join(out_dir, 'hands'); os.makedirs(dst, exist_ok=True)
    dst_img = os.path.join(dst, 'images'); os.makedirs(dst_img, exist_ok=True)
    for f in os.listdir(dst_img):
        if f not in used: os.remove(os.path.join(dst_img, f))
    for fn in used: shutil.copyfile(os.path.join(img_dir, fn), os.path.join(dst_img, fn))
    for name, obj in (('hands-cards.json', cards_d), ('hands-quiz.json', quiz_d), ('hands-guide.json', guide)):
        with open(os.path.join(dst, name), 'w', encoding='utf-8') as f:
            json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    return '%d cards, %d questions, %d settings, %d culture rows, %d Body links, %d photos, %d Say it better, %d Words to own' % (
        len(cards), len(qs), len(settings), len(culture['rows']), len(body), len(used),
        len(say_it_better['boxes']), len(words_to_own))


if __name__ == '__main__':
    import sys
    print(build(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else '/workspace/behavior-ops/site'))
