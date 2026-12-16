# Play: practise reading people (RTR-19, 16 Dec 2026)

Cyrus asked for "a play area where you give me scenarios to profile people, make it as real as possible without making it creepy".

## What it is
- A new **Play** tab in the **Read** area (Profile · Body · People · Play), linked from Home ("Play a scene": today's scene + all scenes), from Level 7 of the learning path, and from 8 topic hubs (first impressions, needs, voice, stress, rapport, conflict, personality, care).
- 34 everyday scenes. Settings: Out & about 6, Work 9, Family 5, Friends & social 6, Dating 3, Community 5. Difficulty: Easy 10, Medium 15, Hard 9. 8 have a follow-up twist.
- Each scene: a short moment (baseline, then a change), "What you notice" clues grouped as Words / Voice / Body / Context, with red herrings and ambiguous clues mixed in.
- Four calls (five with a twist): their likely need (the six needs), what changed from baseline, their state (comfortable / mildly uneasy / clearly stressed / too early to tell), and the best line (one best, one OK, two weaker). Instant feedback per step, then a reveal: the likely need and why the other reads were tempting, the clues that mattered and the red herrings, "Say it" with tone, melody, pace and body, how to test the hunch, a care note where relevant (only ever "worth gently suggesting a GP"), three lenses (Van Edwards, Hughes, Giang) in our own words, and "Go deeper" links.
- Score: 2 points for a best call, 1 for a close one. Streak counts scenes at 75% or better. Filters by setting, difficulty and "Not played yet". Today's scene rotates daily. Saved on the device only: `rtr.play.v1`.
- Links: `#play` (list), `#play-<scene id>` (a scene; the phone's back gesture returns to the list). Home link kind `play:` / `play:<id>`. Search indexes the tab and every scene. Listening: ▶ on every Play card (moment, clues, each question with its options, feedback, every reveal section), plus "Listen to the scene".

## Rules it keeps
- Only ordinary, consensual, face-to-face or call situations you're part of. No following people, private digging, social media, recording, or reading strangers to exploit them.
- Every read is a hunch to test by listening, never a label or diagnosis. Every best line passes the sincerity test. Ethos note at the top of the tab.
- Not added to the Hughes-only knowledge base or the Generator's Hughes-only mode. No book text or quotes. Nothing from sections 07–09 or H44–H83 / V91.

## Files
- `tools/play/model.py` (needs, settings, states, the S() helper), `tools/play/scenes_a.py` and `scenes_b.py` (the scenes), `tools/play/build.py` (checks every scene: valid needs/states, one best line, links exist, no manipulative wording, health notes only suggest a GP; writes `docs/play/scenes.js`). Called from tools/build.py step 5c2.
- `overlay/play/play.js` + `play.css` (the player). Hooks in overlay/index.html, home/data.js, home/home.js, listen/listen.js, search.js and tools/search_build.py.

## Adding a scene
Copy an `S(...)` block in scenes_b.py, give it a new id, run `python3 tools/play/build.py /tmp/x` to check it, then rebuild the site.

## Test
`/workspace/rc-hub/venv/bin/python /workspace/rtr19/play_test.py <url> <tag>`: plays scenes end to end at 390×844 (Home tiles, filters, feedback, reveal, perfect run with twist, back gesture, search, listening, deep link, offline). Screenshots in /workspace/rtr19/shots/.
