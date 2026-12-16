"""Play: scene model. Every scene is written in my own words, blending the lenses of
Vanessa Van Edwards, Chase Hughes and Vinh Giang. No book text, no quotes, no coercive or covert technique.
Every read is a hunch to test by listening; health signs only ever say "worth gently suggesting a GP"."""

NEEDS = [
    {'id': 'sig', 'e': '\U0001F451', 'n': 'Significance', 'q': 'Do I matter and make an impact?'},
    {'id': 'app', 'e': '\U0001F91D', 'n': 'Approval', 'q': 'Am I doing OK?'},
    {'id': 'acc', 'e': '\U0001FAC2', 'n': 'Acceptance', 'q': 'Do I belong?'},
    {'id': 'int', 'e': '\U0001F9E0', 'n': 'Intelligence', 'q': 'Do people see I\u2019m smart?'},
    {'id': 'pity', 'e': '\U0001F327\uFE0F', 'n': 'Pity', 'q': 'Does anyone see how hard it\u2019s been?'},
    {'id': 'pow', 'e': '\U0001F981', 'n': 'Strength / Power', 'q': 'Do people see I\u2019m strong?'},
]
SETTINGS = [
    {'id': 'out', 'n': 'Out & about', 'e': '\u2615'},
    {'id': 'work', 'n': 'Work', 'e': '\U0001F4BC'},
    {'id': 'family', 'n': 'Family', 'e': '\U0001F3E1'},
    {'id': 'social', 'n': 'Friends & social', 'e': '\U0001F942'},
    {'id': 'love', 'n': 'Dating', 'e': '\U0001F377'},
    {'id': 'community', 'n': 'Community', 'e': '\U0001F3D8\uFE0F'},
]
DIFFS = [{'id': 'easy', 'n': 'Easy'}, {'id': 'medium', 'n': 'Medium'}, {'id': 'hard', 'n': 'Hard'}]
STATES = [
    {'id': 'comfort', 'n': 'Comfortable', 's': 'Relaxed and open, at or near their normal'},
    {'id': 'uneasy', 'n': 'Mildly uneasy', 's': 'One or two small changes, still engaged'},
    {'id': 'stress', 'n': 'Clearly stressed', 's': 'Several changes together, with a likely cause'},
    {'id': 'unclear', 'n': 'Too early to tell', 's': 'Not enough of a baseline to say'},
]
CLUE_KINDS = {'words': 'Words', 'voice': 'Voice', 'body': 'Body', 'context': 'Context'}

SCENES = []

def S(id, t, set, diff, em, who, moment, clues, need, change, state, line, how, test, lens,
      twist=None, care=None, links=()):
    best, ok, why, tempt = need
    copts, cans, cwhy = change
    sa, sok, swhy = state
    sc = {
        'id': id, 't': t, 'set': set, 'diff': diff, 'em': em, 'who': who, 'moment': list(moment),
        'clues': [{'k': k, 't': tx, 'm': m} for (k, tx, m) in clues],
        'need': {'best': list(best), 'ok': list(ok), 'why': why, 'tempt': tempt},
        'change': {'opts': list(copts), 'a': cans, 'why': cwhy},
        'state': {'a': sa, 'ok': list(sok), 'why': swhy},
        'line': [{'t': lt, 's': ls, 'w': lw} for (lt, ls, lw) in line],
        'how': dict(how), 'test': test,
        'lens': {'v': lens[0], 'c': lens[1], 'g': lens[2]},
        'links': list(links),
    }
    if twist:
        tt, topts, tans, twhy = twist
        sc['twist'] = {'t': tt, 'opts': list(topts), 'a': tans, 'why': twhy}
    if care:
        sc['care'] = care
    SCENES.append(sc)
    return sc
