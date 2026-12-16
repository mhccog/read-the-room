/* Read the Room · Home data: the learning path, topic hubs and weekly practice.
   Everything is written in my own words. Steps only point at sections that already exist on the site.
   Step / hub link kinds: r:<slug> research topic · learn:<topic> Learn topic · tab:<id> a tab ·
   scroll:<tab>:<element id> a part of a tab · cues:<region> Body region · watch:<concept> Watch category ·
   ap:<topic> Appearance view · talk:<details id> a Talk card · gen:<mode>:<type>:<sit> Generator ·
   say:<need>:<sit> Say preset · say-needs Say's needs panel · fw the listening framework page ·
   home:<view> a Home view (review, practise). */
window.RTR_HOME = {
areas: [
  {id:'home', name:'Home', tabs:['home']},
  {id:'speak', name:'Speak', blurb:'What to say and how to say it', tabs:['say','ask','talk']},
  {id:'read', name:'Read', blurb:'Notice and understand people', tabs:['profile','cues','people','play']},
  {id:'study', name:'Study', blurb:'Cards, research and real examples', tabs:['learn','research','watch']}
],
path: [
 {id:'m1', n:1, title:'Foundations', sub:'Read the room honestly',
  intro:'Before any technique, three habits. Learn how someone normally is before you read anything into a change. Look for several signs together, never one. And always ask what just happened, because context explains most of what you see. The whole site rests on one more rule: only say what you actually mean.',
  keys:['Baseline first: notice someone’s normal before you judge a change.','Clusters, not single cues: one gesture never proves anything.','Context: what was just said, the room, the culture, the cold.','The sincerity test: if you wouldn’t mean it, don’t say it.'],
  steps:[
   {k:'fw', t:'The listening framework', why:'How word choice, voice and body fit together, written as things to listen for, never labels.'},
   {k:'r:baseline', t:'Research · Baselines', why:'Why a person’s normal matters more than any single cue.'},
   {k:'r:deception', t:'Research · Credibility', why:'What research says about spotting lies, and why confidence is the trap.'},
   {k:'learn:ideas', t:'Learn · Big ideas', why:'The core ideas from all three teachers, a card at a time.'}
  ]},
 {id:'m2', n:2, title:'Listen for needs', sub:'The six needs as listening prompts',
  intro:'People often lean on one or two needs: to matter, to know they’re doing OK, to belong, to be seen as capable, to have their hardship seen, or to feel in control. These are hunches you test by listening and by how people respond. They are never labels, and you never tell someone which one you think they have.',
  keys:['Listen for what someone keeps coming back to.','Treat a need as a question, not a verdict.','Answer the need sincerely, or not at all.'],
  steps:[
   {k:'scroll:profile:needsGuide', t:'Profile · The six needs', why:'What each need can sound like, how to meet it, and what to avoid.'},
   {k:'r:six-needs', t:'Research · Needs', why:'Where the six needs come from, and what mainstream research does and doesn’t support.'},
   {k:'learn:needs', t:'Learn · The six needs', why:'Short cards to make the six needs stick.'},
   {k:'scroll:talk:needList', t:'Talk · By need', why:'How the conversation changes for each lean.'}
  ]},
 {id:'m3', n:3, title:'Read the body', sub:'Face, eyes, hands and stress',
  intro:'The body shows change more than meaning. Look at the face and eyes, then the hands, shoulders, torso and feet. Stress shows up as a cluster of changes against someone’s normal. Stress is not lying: people get stressed for many honest reasons.',
  keys:['Watch for change against their normal.','Stress is not lying.','Feet and hands often change before the face does.'],
  steps:[
   {k:'tab:cues', t:'Body · All cues', why:'Over a hundred cues by body region, with 3D figures and real photos.'},
   {k:'r:face-eyes', t:'Research · Face & eyes', why:'Expressions, eye contact and blinking, with the evidence for each.'},
   {k:'r:body-movement', t:'Research · Body & movement', why:'Posture, gesture and walk, and how reliable each one is.'},
   {k:'r:stress-emotion', t:'Research · Stress & emotion', why:'What stress and emotion look like, and what they don’t prove.'},
   {k:'learn:body', t:'Learn · Body & face', why:'Practical cards on reading and using body language.'},
   {k:'tab:watch', t:'Watch · Real examples', why:'Analysts reading real interviews, linked back to the cues.'}
  ]},
 {id:'m4', n:4, title:'Hear the voice', sub:'Pitch, melody, pace and pauses',
  intro:'Voice carries as much as words. Notice pitch, melody, pace, volume and pauses, and how they change. For your own voice: let statements fall at the end, slow down and pause when it matters, and let warmth reach your face so it reaches your voice.',
  keys:['Statements fall at the end; real questions rise.','A pause gives weight and lets people think.','Warmth in the face carries into the voice.'],
  steps:[
   {k:'r:voice', t:'Research · Voice', why:'What a voice can and can’t tell you about someone.'},
   {k:'r:prosody', t:'Research · Pitch & melody', why:'How to say it: pitch, rising and falling endings, pace and pauses.'},
   {k:'learn:voice', t:'Learn · Voice & delivery', why:'Cards on tone, melody, pace and volume.'},
   {k:'r:lisp', t:'Research · Lisps', why:'Speech differences, and when it’s worth gently suggesting a GP.'}
  ]},
 {id:'m5', n:5, title:'Talk and words', sub:'Openers, listening and hard moments',
  intro:'Good conversation is mostly listening. Open lightly, follow their energy, ask one more question than feels natural, and reflect back what you hear. Words carry clues too: pronouns, the senses people use, and what they repeat. When things get tense, slow down and summarise their view before giving yours.',
  keys:['Ask one more follow-up than feels natural.','Reflect the feeling before you try to fix anything.','In conflict, summarise their view until they agree with your summary.'],
  steps:[
   {k:'tab:talk', t:'Talk · By goal', why:'Step-by-step moves for rapport, opening up, calming things down and more.'},
   {k:'learn:openers', t:'Learn · Openers & small talk', why:'Ways to start that don’t feel scripted.'},
   {k:'learn:listening', t:'Learn · Listening', why:'How to make someone feel heard.'},
   {k:'r:words', t:'Research · Words', why:'What word choice, pronouns and sensory words can suggest.'},
   {k:'r:rapport', t:'Research · Rapport', why:'What builds trust and liking, according to the research.'},
   {k:'r:conflict', t:'Research · Conflict', why:'What helps in disagreements, and what makes them worse.'}
  ]},
 {id:'m6', n:6, title:'People and context', sub:'Personality, background and care',
  intro:'Put a read together slowly. Notice first impressions, then check them. Personality, age, background, family and appearance all shape how people come across, and every one of those is a prompt to ask, not a verdict. If you notice signs that someone isn’t well, it’s worth gently suggesting a GP, never a diagnosis.',
  keys:['First impressions are hypotheses to check.','Background and appearance are prompts, not verdicts.','Health signs: worth gently suggesting a GP, never diagnosing.'],
  steps:[
   {k:'scroll:profile:groups', t:'Profile · Six-minute read', why:'Tap what you notice and build a read you can test.'},
   {k:'r:impressions', t:'Research · First impressions', why:'How fast impressions form and how often they’re wrong.'},
   {k:'r:personality', t:'Research · Personality', why:'Personality traits, and what you can and can’t read from outside.'},
   {k:'r:background-cues', t:'Research · Age & origin', why:'What age, accent and background can suggest, and the stereotypes to avoid.'},
   {k:'r:appearance', t:'Research · Appearance', why:'Clothes, grooming and style as prompts, not proof.'},
   {k:'r:parents', t:'Research · Parents', why:'How children resemble their parents, and how much is upbringing.'},
   {k:'r:wellbeing', t:'Research · Wellbeing & care', why:'Signs that someone may not be OK, and how to respond kindly.'},
   {k:'tab:people', t:'People · Your saved reads', why:'Keep notes on people you know, saved on this device only.'}
  ]},
 {id:'m7', n:7, title:'Put it together', sub:'Generate, practise and review',
  intro:'Now use it. The Generator gives you connected lines for a type of person, each with how to say it. Say gives you a single line for the moment. Practise one real-world challenge a week, reflect briefly, and keep the ideas fresh with a few minutes of daily review. Learn to spot pressure tactics so you can protect yourself and others.',
  keys:['Practise one small thing a week, with real people.','Reflect in a sentence or two afterwards.','A few minutes of review a day beats an hour once a month.'],
  steps:[
   {k:'gen:hughes::', t:'Generator · Lines', why:'Connected lines with body, tone, melody, pitch, pace and pause notes.'},
   {k:'tab:say', t:'Say · One line', why:'A word to start with and a line you can say right now.'},
   {k:'play:', t:'Play · Read a scene', why:'Everyday scenes to practise on: make your calls, then see which clues mattered and what to say.'},
   {k:'r:influence', t:'Research · Influence (defensive)', why:'How to spot pressure and manipulation, so you can protect people.'},
   {k:'learn:practice', t:'Learn · Practice & habits', why:'Ways to turn ideas into habits.'},
   {k:'home:practise', t:'Practise this week', why:'One small real-world challenge, with a short reflection.'},
   {k:'home:review', t:'Daily review', why:'A few cards a day, spaced so they stick.'}
  ]}
],
hubs: [
 {id:'first', emoji:'👋', title:'First impressions & openers', sub:'Meeting someone new',
  intro:'Everything on meeting someone for the first time: how impressions form, how to open, and lines for a first meeting.',
  links:['r:impressions','learn:openers','learn:warmth','talk:talk-goal-rapport','gen:hughes:c-impressions:first','gen:blend:c-impressions:first','say:any:opener','watch:impressions','play:platform-chat']},
 {id:'needs', emoji:'👑', title:'Needs & motivation', sub:'The six needs as listening prompts',
  intro:'What people may be looking for in a conversation, always as a hunch you test by listening, never a label.',
  links:['scroll:profile:needsGuide','r:six-needs','learn:needs','scroll:talk:needList','say-needs','gen:hughes:n-sig:','gen:blend:n-sig:','watch:needs','play:']},
 {id:'face', emoji:'👀', title:'Face & eyes', sub:'Expressions, gaze and blinking',
  intro:'Reading the face and eyes, with the evidence for each cue and real examples.',
  links:['r:face-eyes','cues:Eyes','cues:Face','learn:body','watch:face','watch:eyes']},
 {id:'body', emoji:'🙌', title:'Body & movement', sub:'Hands, posture and feet',
  intro:'Hands, shoulders, torso, legs and feet: what changes, and what it might mean in context.',
  links:['r:body-movement','cues:Arms & hands','cues:Neck & shoulders','cues:Torso & breathing','cues:Legs & feet','cues:Objects','watch:body','watch:posture']},
 {id:'voice', emoji:'🎙️', title:'Voice, pitch & words', sub:'How things are said',
  intro:'Pitch, melody, pace and pauses, what words can suggest, and how to use your own voice well.',
  links:['r:voice','r:prosody','r:words','r:lisp','learn:voice','cues:Voice & words','gen:hughes:c-voice:','gen:blend:c-voice:','watch:voice','watch:words','play:client-call']},
 {id:'stress', emoji:'🌡️', title:'Stress, emotion & honesty', sub:'Change, clusters and credibility',
  intro:'How stress and emotion show, why they aren’t proof of lying, and what research says about credibility.',
  links:['r:baseline','r:stress-emotion','r:deception','talk:talk-goal-truth','gen:hughes:c-stress:','gen:blend:c-stress:','watch:stress','watch:emotion','watch:deception','watch:clusters','play:meeting-quiet']},
 {id:'rapport', emoji:'🤝', title:'Rapport & conversation', sub:'Listening, warmth and going deeper',
  intro:'Building trust and liking: listening, warmth, stories and going a level deeper.',
  links:['r:rapport','learn:listening','learn:deeper','learn:warmth','learn:groups','learn:stories','talk:talk-goal-rapport','talk:talk-goal-open','gen:hughes:c-rapport:','gen:blend:c-rapport:','say:any:rapport','watch:rapport','play:first-date']},
 {id:'conflict', emoji:'🛟', title:'Conflict & tough moments', sub:'Disagreeing, calming and pressure',
  intro:'Staying calm, disagreeing well, and spotting pressure tactics so you can protect yourself and others.',
  links:['r:conflict','r:influence','learn:tough','talk:talk-goal-calm','talk:talk-goal-argue','talk:talk-goal-challenge','gen:hughes:c-conflict:disagree','gen:blend:c-conflict:disagree','say:any:disagree','watch:conflict','watch:influence','play:kettle-return']},
 {id:'people', emoji:'🧩', title:'Personality & background', sub:'Who someone is',
  intro:'Personality, decision style, values, age, origin and family, all as prompts to ask about.',
  links:['r:personality','r:background-cues','r:parents','scroll:talk:decList','scroll:talk:valList','scroll:profile:groups','gen:hughes:c-personality:','gen:blend:c-personality:','watch:personality','watch:background','tab:people','play:interview-we']},
 {id:'appearance', emoji:'👔', title:'Appearance', sub:'Clothes, grooming and style',
  intro:'What clothes, grooming and style can suggest, and the limits of reading them.',
  links:['r:appearance','ap:all','gen:hughes:c-appearance:','gen:blend:c-appearance:','watch:appearance']},
 {id:'presence', emoji:'🧭', title:'Your presence', sub:'Confidence, voice and habits',
  intro:'How you come across: confidence, presence, voice and the habits that build them.',
  links:['learn:presence','learn:practice','r:prosody','gen:hughes:n-pow:lead','gen:blend:n-pow:lead','home:practise']},
 {id:'care', emoji:'💚', title:'Wellbeing & care', sub:'When someone may not be OK',
  intro:'Signs someone may be struggling, and how to respond with care. It’s always worth gently suggesting a GP, never a diagnosis.',
  links:['r:wellbeing','r:lisp','gen:hughes:c-care:comfort','gen:blend:c-care:comfort','watch:care','play:night-shift']}
],
practise: [
 {id:'p1', t:'Baseline three people', do:'In three ordinary chats this week, notice how each person normally sits, speaks and moves before you read anything into it.', why:'You can only see a change if you know their normal.', reflect:'What changed when the topic changed?'},
 {id:'p2', t:'One more question', do:'In one conversation a day, ask one more follow-up than feels natural before you share anything of your own.', why:'People feel interesting when you stay curious about them.', reflect:'What did you learn that you’d otherwise have missed?'},
 {id:'p3', t:'Name the feeling, then pause', do:'When someone tells you something hard, say what it sounds like (“That sounds exhausting”) and then stop talking for a moment.', why:'Feeling heard comes before any fix.', reflect:'What did they say after the pause?'},
 {id:'p4', t:'Let statements land', do:'In one meeting or call, let your statements fall at the end instead of rising like a question.', why:'Falling endings sound settled; rising endings invite doubt.', reflect:'Did people respond differently?'},
 {id:'p5', t:'Listen for a need, quietly', do:'Pick one person. Listen for what they keep coming back to: impact, doing OK, belonging, being capable, hardship or control. Keep it as a hunch and never tell them.', why:'It trains you to listen for what matters to someone.', reflect:'How did they respond when you met that need sincerely?'},
 {id:'p6', t:'Pause before answering', do:'Three times a day, take a breath before you answer a question.', why:'A pause makes you calmer and your answer clearer.', reflect:'Did anything you said come out better?'},
 {id:'p7', t:'Specific, true credit', do:'Once a day, thank or praise someone for something specific they did, and only if you mean it.', why:'Specific credit is believable; vague praise isn’t.', reflect:'How did they react?'},
 {id:'p8', t:'Greet like you mean it', do:'For a week, greet people with a real smile, eye contact and their name.', why:'The first seconds set the tone for what follows.', reflect:'Which greeting felt most natural?'},
 {id:'p9', t:'Summarise before you disagree', do:'In one disagreement, summarise their view until they say “yes, that’s it”, then give yours.', why:'People listen once they feel understood.', reflect:'Did the conversation change after your summary?'},
 {id:'p10', t:'Sound off, then on', do:'Watch two minutes of an interview with the sound off and note what changes. Then watch again with sound.', why:'It trains your eye for clusters and change.', reflect:'What did the voice add or contradict?'},
 {id:'p11', t:'Ask plainly, make no easy', do:'Ask someone for a small favour in plain words, and make it easy for them to say no.', why:'A request that respects a no builds trust.', reflect:'How did asking feel?'},
 {id:'p12', t:'Stay for the second answer', do:'Ask someone how they really are, and stay for the answer after “fine”.', why:'The second answer is often the real one.', reflect:'What did you hear the second time?'}
]
};
