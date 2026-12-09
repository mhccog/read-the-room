"""Build the Generator data files: overlay/generator/hughes.js and overlay/generator/blend.js.
usage: python3 tools/generator/build.py <docs dir with ask/kb.js and blend/kb.js>
Checks: every source id exists in that mode's own knowledge base (Hughes KB for Hughes only, Blend KB for
Blend), no left-out or coercive notes behind a line, sincerity wording checks, and the modes never share a file."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import hughes, blend, rules
from people import CATS
OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'overlay', 'generator')
NEEDS = [('n-sig', 'Significance', 'They talk about wins and what they built'), ('n-app', 'Approval', 'They check they’re doing it right'),
         ('n-acc', 'Acceptance', 'They want to fit in and be included'), ('n-int', 'Intelligence', 'They like ideas, facts and being sharp'),
         ('n-pit', 'Hardship', 'They mention how hard things have been'), ('n-pow', 'Power', 'They want control and the final say')]
CAT_LABEL = {'baseline': 'Not their usual self', 'clusters': 'Sending mixed signals', 'face': 'Their face just changed',
  'eyes': 'Avoiding eye contact', 'body': 'Fidgety or self-soothing', 'posture': 'Slumped or closed off', 'voice': 'Voice gone quiet or tight',
  'words': 'Choosing words carefully', 'stress': 'Stressed or under pressure', 'emotion': 'Upset or emotional',
  'deception': 'Their story doesn’t add up', 'needs': 'Hard to tell what they want', 'personality': 'Quiet or reserved',
  'background': 'From a different background', 'impressions': 'Someone you’ve just met', 'appearance': 'Looking tired or worn out',
  'rapport': 'Someone you’re close to', 'conflict': 'Defensive or at odds with you', 'influence': 'Pressuring you', 'care': 'Might be struggling'}
SITS = [('first', 'First meeting'), ('disagree', 'Disagreement'), ('favour', 'Asking a favour'), ('comfort', 'Comforting'), ('lead', 'Leading')]
SAY_SIT = {'first': 'opener', 'disagree': 'disagree', 'favour': 'all', 'comfort': 'rapport', 'lead': 'all'}
SAY_NEED = {'n-sig': 'significance', 'n-app': 'approval', 'n-acc': 'acceptance', 'n-int': 'intelligence', 'n-pit': 'pity', 'n-pow': 'power'}
# Hughes notes from the coercive and covert parts of his work never sit behind a line (Read the Room leaves them out).
H_BANNED = set('pace-reality archetypes presupposition double-bind embedded-commands hypnotic-language confusion-awareness scarcity physical-contact behavioural-entrainment consistency-hack social-vacuum nodding now-gesture gestural-referencing identity-agreement identity-belief yt-identity-naming yt-reversal-question pod-make-them-clever situational-pacing third-party-authority social-proof windows factors-suggestibility hypnosis negative-dissociation elicitation elicitation-levers eliciting-complaints needs-drills decision-drills values-drills interrogation-overview avery-note tactical-formulas-note regression-note past-event-recall grief-objections sales-objections-5s'.split())
H_OK_INFLUENCE = {'pauses-tonality', 'yt-thats-right', 'yt-avoid-why', 'pod-argument-common-ground', 'm-value-not-convince',
                  'yt-connection-not-compliance', 'conversational-threads', 'pod-sales-deficiency', 'speak-directly'}
BAD = re.compile(r"\byou should\b|trust me|act now|only today|last chance|everyone else is|most people (?:would|don’t)|imagine yourself|don’t you think|, right\?$|you’re an? (?:significance|approval|acceptance|intelligence|pity|hardship|power)\b|calm down", re.I)

def load(path):
    s = open(path, encoding='utf-8').read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])

def build(docs):
    out = {}
    for mod, rl, kbf, title, kicker in [(hughes, rules.H, 'ask/kb.js', 'Generator · Hughes only', 'Hughes only'),
                                         (blend, rules.B, 'blend/kb.js', 'Generator · Blend', 'Blend · Van Edwards, Hughes, Vinh Giang')]:
        kb = {e['i']: e for e in load(os.path.join(docs, kbf))['entries']}
        used = set(); n_lines = 0; probs = []
        def chk(ids, where, line=True):
            for k in ids:
                if k not in kb: probs.append(f'{where}: unknown {k}')
                elif mod.MODE == 'hughes' and (k in H_BANNED or (kb[k]['c'] == 'influence' and k not in H_OK_INFLUENCE)): probs.append(f'{where}: coercive {k}')
                elif mod.MODE == 'blend' and line and k.startswith('lo-'): probs.append(f'{where}: left-out note behind a line {k}')
                used.add(k)
        def L(t, slot, n, tid):
            text, key, intent, src = t
            assert intent in rl, (tid, intent); assert key.lower() in text.lower(), (tid, text, key)
            if BAD.search(text): probs.append(f'{tid}: sincerity wording “{text}”')
            if len(text) > 96: probs.append(f'{tid}: too long')
            chk(src, tid)
            return {'id': f'{mod.MODE[0]}-{tid}-{slot}{n}', 't': text, 'k': key, 'i': intent, 's': src}
        types = []
        for tid, label, hint in NEEDS:
            types.append({'id': tid, 'g': 'need', 'label': label, 'hint': hint, 'say': SAY_NEED[tid]})
        for key, short, desc in CATS:
            types.append({'id': 'c-' + key, 'g': 'cat', 'label': CAT_LABEL[key], 'hint': short})
        for ty in types:
            d = mod.TYPES[ty['id']]
            ty['listen'] = d['listen']; chk(d['src'], ty['id'], line=False); ty['src'] = d['src']
            w, wi, ws = d['say']; ty['first'] = {'id': f"{mod.MODE[0]}-{ty['id']}-w", 't': w, 'k': w.strip('.!?’ '), 'i': wi, 's': ws}; chk(ws, ty['id']); n_lines += 1
            for slot in ['open', 'follow', 'bridge', 'close']:
                ty[slot] = [L(t, slot, i + 1, ty['id']) for i, t in enumerate(d[slot])]; n_lines += len(ty[slot])
            if d.get('care'): ty['care'] = 1
        sits = []
        for sid, label in SITS:
            d = mod.SITS[sid]; chk(d['src'], 's-' + sid, line=False)
            s = {'id': sid, 'label': label, 'note': d['note'], 'src': d['src'], 'say': SAY_SIT[sid]}
            for slot in ['open', 'follow', 'bridge', 'close']:
                s[slot] = [L(t, slot, i + 1, 's-' + sid) for i, t in enumerate(d[slot])]; n_lines += len(s[slot])
            sits.append(s)
        rr = {}
        for intent, r in rl.items():
            rr[intent] = {'c': r['contour']}
            for f in rules.FIELDS:
                txt, src = r[f]; chk(src, 'rule ' + intent); rr[intent][f] = [txt, src]
        assert set(mod.TYPES) == {t['id'] for t in types} and set(mod.SITS) == {s[0] for s in SITS}
        if probs: raise SystemExit('\n'.join(probs))
        WHO = {'vve': 'Van Edwards', 'vg': 'Vinh Giang', 'ch': 'Hughes', 'all': 'All three', 'ra': 'Read the Room'}
        srcs = {k: (kb[k]['t'] if mod.MODE == 'hughes' else ' & '.join(WHO.get(w, w) for w in kb[k].get('w', [])) + ': ' + kb[k]['t']) for k in sorted(used)}
        data = {'mode': mod.MODE, 'title': title, 'kicker': kicker, 'types': types, 'sits': sits, 'rules': rr,
                'fields': rules.FIELDS, 'contours': rules.CONTOUR, 'srcs': srcs, 'lines': n_lines}
        var = 'GEN_HUGHES' if mod.MODE == 'hughes' else 'GEN_BLEND'
        os.makedirs(OUT, exist_ok=True)
        hdr = ('/* Generator data, Hughes only: lines and delivery notes in my own words, each built on a note in the Hughes Ask KB. Generated by tools/generator/build.py. */\n'
               if mod.MODE == 'hughes' else
               '/* Generator data, Blend (Van Edwards, Hughes, Vinh Giang): lines and delivery notes in my own words, each built on a note in the Blend Ask KB. Generated by tools/generator/build.py. */\n')
        open(os.path.join(OUT, mod.MODE + '.js'), 'w', encoding='utf-8').write(hdr + f'window.{var}=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
        out[mod.MODE] = {'types': len(types), 'sits': len(sits), 'lines': n_lines, 'sources': len(srcs)}
    return out

if __name__ == '__main__':
    print(build(sys.argv[1] if len(sys.argv) > 1 else 'docs'))
