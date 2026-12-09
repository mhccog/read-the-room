# Site structure and listening (RTR-14, RTR-16, 9 Dec 2026)

## Plan
1. **Home is the front door** (`#home`, the default): Start here, search, continue where you left off, today (daily review + this week's practice), the learning path, topic hubs, saved, recently viewed, and a map of every section.
2. **Three areas, not nine loose tabs**: Speak (Say, Generator, Talk) · Read (Profile, Body, People) · Study (Learn, Research, Watch). The tab bar keeps every tab (Arrange still moves, pins, hides, deletes and restores) but shows a thin divider between areas.
3. **Area bar on every page**: Back, Home › area (› Research), sibling sections, and Listen / Save / Mark as learned.
4. **Learning path**: 7 levels (Foundations → Listen for needs → Read the body → Hear the voice → Talk and words → People and context → Put it together). Each level: intro, key ideas, steps that open existing sections, tick-to-learn, a reflection note.
5. **Topic hubs** (12): everything on one topic from every tab (research, Learn topics, Body regions, Talk cards, Generator types per mode, Say, Watch). Hughes-only and Blend Generator links stay separate.
6. **Daily review**: Learn cards on a spaced schedule (1, 3, 7, 14, 30, 60 days), new cards drawn from the current level. **Practise this week**: 12 rotating real-world challenges with a sincerity note, three day ticks and a reflection.
7. **Routing**: hash changes are handled, so the phone's back gesture works. Old links (#ask, #generator, #r-*, tab names) still work; new ones: #home, #path-m1…m7, #hub-<id>, #review, #practise, #saved.
8. **Listening** (listen/listen.js): ▶ on every card, research point, Talk card, need, cue, Watch card, Generator line (read with its delivery notes), Learn card, Say line and Home item; ▶ on research parts/angles and Talk groups; Listen in the area bar for the whole page; playlists for each level, hub and hub link. Mini-player: back, play/pause, skip, speed, voice, scroll-to-follow; remembers position; Media Session for lock-screen controls.
9. **Recorded voice for the 7 levels** (tools/audio_build.py, Piper en_GB cori, CC BY 4.0): 202 clips, 6.4 MB, about 35 minutes. Cached on demand ("Save for offline" per level) in its own cache, not on install. Items whose text changes fall back to on-device speech until the tool is run again.

## Storage (this device only)
`rtr.home.v1` (learned, saved, notes, practice ticks) · `rtr.nav.v1` (recent, scroll positions) · `rtr.review.v1` (spaced review) · `rtr.listen.v1` (speed, voice, position) · existing `rtr.layout.v1` (Arrange).

## Known limits
- On-device speech: iPhone/iPad Safari may pause speech when the screen locks or the app is in the background; the recorded levels play through a real audio element and keep going. Android Chrome usually keeps reading.
- Voices depend on the device. Some listed voices are online-only (marked “online”).
- framework.html is a separate page and has no play buttons.
