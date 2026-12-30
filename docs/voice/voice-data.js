/* Read the Room · Learning voice layer (16 Dec 2026).
   Cyrus's learning-and-articulation format: lead with the point, then a "Say it better" box (quick version in a natural,
   direct style, a clearer version, and why), and "Words to own" (plain meaning plus a line you could say out loud).
   Quick versions are illustrative lines, never quotes of anyone. Written in my own words; no teacher text or book quotes.
   This layer adds to each area and never rewrites its facts, links, data or recorded audio.
   Not shown on the Generator (its Hughes-only and Blend modes stay separate and untouched). */
window.RTR_VOICE = {
areas: {
 home: {
  point: 'Pick one level, do one step today, and come back tomorrow. Small and steady beats a big binge.',
  say: [
   {q:'just tell me what to learn', c:'Which one level should I start with this week, and what is the first step?', w:'One ask at a time. A single clear question gets a single clear next step.'}
  ],
  words: [
   {t:'Baseline', m:'how someone normally is, before you read anything into a change.', s:'I want to see his baseline first, so I\'m not reading too much into one moment.'},
   {t:'Cluster', m:'several signs together that point the same way.', s:'One cue means little. I\'m waiting for a cluster.'},
   {t:'Spaced practice', m:'short reviews spread over days, which helps things stick.', s:'Ten minutes a day works better for me than an hour once a week.'},
   {t:'Sincerity test', m:'only say a line if you actually mean it.', s:'I won\'t use that line unless it passes the sincerity test.'}
  ]
 },
 say: {
  point: 'Start with the one-word grabber, then use the line that fits the moment. Only say what you mean.',
  say: [
   {q:'say something nice to her', c:'I noticed how calm you kept that meeting. How did you manage it?', w:'Name the specific thing. Specific praise sounds real; general praise sounds like a script.'},
   {q:'he looks stressed, cheer him up', c:'You seem to have a lot on today. Want to talk it through, or would a break help more?', w:'Observation, then question. You offer, rather than decide for him.'}
  ],
  words: [
   {t:'Opener', m:'the first line that starts a conversation.', s:'I need an opener that\'s about them, not me.'},
   {t:'Validation', m:'showing you understand how someone feels, even if you don\'t agree.', s:'I wasn\'t agreeing with him, just validating that it was a rough week.'},
   {t:'Specific praise', m:'praise that names exactly what someone did well.', s:'Let me be specific: the way you handled that client was really good.'},
   {t:'Tone', m:'how a line sounds, not just what it says.', s:'Same words, but the tone made it land as warm, not sarcastic.'},
   {t:'Sincerity', m:'meaning what you say.', s:'If it fails the sincerity test, I don\'t say it.'}
  ]
 },
 profile: {
  point: 'The six needs are hunches you test by listening, never labels you put on someone.',
  say: [
   {q:'she\'s an approval type', c:'She often checks if she\'s doing OK, so I\'ll make it easy for her to say yes or no.', w:'Honest hedging. Describe what you heard and what you\'ll do, not what she "is".'}
  ],
  words: [
   {t:'Need', m:'something a person keeps reaching for, like mattering or belonging.', s:'I think belonging matters to him, but I\'ll keep listening.'},
   {t:'Listening prompt', m:'a question to keep in mind while you listen, not an answer.', s:'I use the six needs as listening prompts, not boxes.'},
   {t:'Hunch', m:'an early guess you still need to test.', s:'It\'s only a hunch. Let\'s see how she responds.'},
   {t:'Label', m:'a fixed verdict about who someone is.', s:'I\'d rather not label him. He might just be having a bad day.'},
   {t:'Rapport', m:'the easy, comfortable feeling of being in sync with someone.', s:'We built rapport quickly once I asked about her work.'}
  ]
 },
 cues: {
  point: 'Body cues show stress and comfort, not lies. Check the baseline, look for a cluster, then ask.',
  say: [
   {q:'he scratched his nose so he\'s lying', c:'He touched his face right after the price came up. I\'ll ask how he feels about the number.', w:'Observation, then question. A cue tells you where to ask, not what is true.'},
   {q:'her body language was off', c:'Her shoulders went up and she leaned back when we mentioned the deadline.', w:'Name the specific thing. Say which cue, and when, so others can check it.'}
  ],
  words: [
   {t:'Cue', m:'a small signal from the face, body or voice.', s:'That\'s one cue. I\'d want two or three more before I read anything into it.'},
   {t:'Baseline', m:'how someone normally moves and sounds.', s:'Fidgeting is his baseline, so it doesn\'t mean much.'},
   {t:'Cluster', m:'several cues together that point the same way.', s:'Arms in, voice up, short answers. That\'s a cluster.'},
   {t:'Pacifying', m:'a self-calming touch after something uncomfortable.', s:'She rubbed her neck, a pacifying move, so I slowed down.'},
   {t:'Context', m:'what\'s going on around the cue: the topic, the room, the cold.', s:'Context first. It\'s freezing in here, so crossed arms tell me nothing.'}
  ]
 },
 talk: {
  point: 'Pick the goal first, then the line. A good line answers what that person needs right now.',
  say: [
   {q:'how do i get him to agree', c:'What does he care about most here, and how can my idea help with that?', w:'Finish the "so". Start from his side of it, so the ask makes sense to him.'}
  ],
  words: [
   {t:'Goal', m:'what you want the conversation to achieve.', s:'My goal is to understand her worry, not to win the point.'},
   {t:'Decision style', m:'the way someone tends to make choices.', s:'He likes to decide for himself, so I\'ll give him the options.'},
   {t:'Frame', m:'how you set something up before you say it.', s:'Let me frame this: it\'s a question, not a complaint.'},
   {t:'Conflict style', m:'how someone tends to act when things get tense.', s:'She avoids conflict, so I\'ll keep this calm and private.'},
   {t:'Bottom line', m:'the one thing that matters most.', s:'Bottom line, can we hit Friday or not?'}
  ]
 },
 watch: {
  point: 'Watch real examples to train your eye. The analysts read stress and behaviour; they don\'t decide what\'s true.',
  say: [
   {q:'he was clearly guilty, look at him', c:'He showed a lot of stress at that question. That tells me it mattered to him, not why.', w:'Honest hedging. Say what you saw and how far it goes.'}
  ],
  words: [
   {t:'Indicator', m:'a sign that points somewhere, without proving anything.', s:'It\'s an indicator, not proof.'},
   {t:'Hotspot', m:'a moment where several cues show up at once.', s:'There\'s a hotspot right after the question about the money.'},
   {t:'Stress response', m:'how the body reacts under pressure.', s:'That\'s a stress response. It could be nerves, not guilt.'},
   {t:'Verdict', m:'a final decision about what happened.', s:'Courts give verdicts. I just notice behaviour.'}
  ]
 },
 people: {
  point: 'Keep short notes on what people care about, so the next conversation starts warmer.',
  say: [
   {q:'remember stuff about people', c:'After we talk, I\'ll note one thing they care about and one thing to ask next time.', w:'Name the specific thing. A clear habit is easier to keep than a vague one.'}
  ],
  words: [
   {t:'Follow-up', m:'coming back to something they told you before.', s:'How did your sister\'s wedding go? You mentioned it last time.'},
   {t:'Common ground', m:'something you both care about.', s:'We found common ground over cars straight away.'},
   {t:'Privacy', m:'keeping what people share safe and to yourself.', s:'These notes stay on my phone. They\'re just for me.'},
   {t:'Warmth', m:'showing people you\'re friendly and on their side.', s:'I lead with warmth, then get to business.'}
  ]
 },
 learn: {
  point: 'One card at a time. Read it, say the idea back in your own words, and try it once today.',
  say: [
   {q:'i read loads but forget it', c:'After each card, I\'ll say the idea out loud in one sentence and use it once that day.', w:'Name the specific thing. Turning "remember more" into one small action makes it doable.'}
  ],
  words: [
   {t:'Recall', m:'pulling an idea back out of your memory.', s:'I test my recall before I flip the card.'},
   {t:'Paraphrase', m:'saying an idea again in your own words.', s:'Let me paraphrase that to check I\'ve got it.'},
   {t:'Application', m:'actually using an idea in real life.', s:'Knowing it is one thing. Application is where it sticks.'},
   {t:'Evergreen', m:'an idea that stays useful for years.', s:'That one\'s evergreen. I\'ll keep coming back to it.'}
  ]
 },
 play: {
  point: 'Practise on made-up scenes first. Read the clues, make a careful call, then check what you missed.',
  say: [
   {q:'i think she\'s annoyed', c:'She went quiet and checked her phone after the joke, so my guess is she felt left out. I\'ll check by asking her opinion.', w:'Honest hedging. A guess, the clues behind it, and how you\'ll test it.'}
  ],
  words: [
   {t:'Red herring', m:'a clue that looks important but isn\'t.', s:'The yawning was a red herring. He was just tired.'},
   {t:'Read', m:'your best guess about what\'s going on for someone.', s:'My read is she wants to be asked first.'},
   {t:'Test', m:'a small, kind move that checks your read.', s:'I\'ll test it by asking for her take.'},
   {t:'Twist', m:'new information that changes the picture.', s:'The twist changed my read completely.'}
  ]
 },
 playLive: {
  point: 'Watch and listen to the whole person. Notice the words, the voice and the body, then compare with how they started.',
  say: [
   {q:'she looked down so she is hiding something', c:'Her eyes were lowered while she remembered. People often do that when they picture a memory, so it is a hunch I would check by listening.', w:'Honest hedging. Say what you noticed, then hold it as a possibility, not a verdict.'}
  ],
  words: [
   {t:'Baseline', m:'how someone looks and sounds at the start, before anything changes.', s:'Her hands were clasped at the start, so that is her baseline.'},
   {t:'Pace', m:'how fast someone speaks.', s:'His pace picked up in the middle, so I listened for what changed.'},
   {t:'Pause', m:'a short silence between words or sentences.', s:'There was a pause of about two seconds before she went on.'},
   {t:'Word choice', m:'the particular words someone picks.', s:'His word choice was warm. He called it pretty cool.'},
   {t:'Hunch', m:'a careful guess you check by listening, never a label.', s:'That is only a hunch. I would ask her about it.'}
  ]
 },
 researchAcne: {
  point: 'Acne mainly comes from hormones, genes and blocked oil glands. It says nothing about who someone is.',
  say: [
   {q:'his skin is bad, he must eat badly', c:'Acne is mostly driven by hormones and genes, so I can’t tell anything about his habits from his skin.', w:'Separate what you see from the story you might invent about it.'},
   {q:'have you tried washing more', c:'That sounds frustrating. Do you want to talk about it?', w:'If they raise it, respond to the feeling. Advice can wait until they ask.'}
  ],
  words: [
   {t:'Sebum', m:'the natural oil made by glands in the skin.', s:'Acne can start when too much sebum and dead skin cells block a follicle.'},
   {t:'Androgens', m:'hormones, such as testosterone, that increase oil production.', s:'Androgens rise during puberty, which is why acne often starts then.'},
   {t:'Comedone', m:'a blocked pore, seen as a blackhead or a whitehead.', s:'A blackhead is an open comedone, not trapped dirt.'},
   {t:'Inflammation', m:'the immune response that can make a spot swollen, tender or discoloured.', s:'Deeper inflammation is more likely to leave a scar.'},
   {t:'Acne mechanica', m:'acne triggered by pressure, rubbing, heat or covering the skin.', s:'Spots under a helmet strap could be acne mechanica.'},
   {t:'Non-comedogenic', m:'describes a product that is less likely to block pores.', s:'The NHS suggests non-comedogenic skin care and make-up for people with acne.'},
   {t:'Post-inflammatory hyperpigmentation', m:'a darker flat mark left after inflammation.', s:'The spot has gone, but post-inflammatory hyperpigmentation can remain for months.'},
   {t:'Association', m:'when two things occur together, without proving that one causes the other.', s:'Poor sleep has an association with acne, but that doesn’t prove it causes acne.'}
  ]
 },
 researchReread: {
 "point": "When you’re studying, a second read usually helps most. To remember for longer, leave a gap and try recalling without looking.",
 "say": [
  {
   "q": "i read it like ten times still dont get it",
   "c": "I’ve gone over your message several times. Could you explain the main point?",
   "w": "One ask at a time. Say exactly what would help."
  },
  {
   "q": "just read it again",
   "c": "Let’s go through the first part together, so we can find where it stopped making sense.",
   "w": "Finish the “so”. Offer help without suggesting the reader is at fault."
  }
 ],
 "words": [
  {
   "t": "Massed rereading",
   "m": "reading something again straight away.",
   "s": "Massed rereading can help on a test taken soon afterwards."
  },
  {
   "t": "Spaced rereading",
   "m": "leaving a gap between reads.",
   "s": "I used spaced rereading, reading the chapter on Monday and again on Friday."
  },
  {
   "t": "Retrieval practice",
   "m": "trying to remember something without looking.",
   "s": "I closed the book and tried retrieval practice to see what I remembered."
  },
  {
   "t": "Diminishing returns",
   "m": "getting less from each extra attempt.",
   "s": "There are diminishing returns when I reread the same page several times in one sitting."
  },
  {
   "t": "Fluency illusion",
   "m": "feeling that you know something because it seems familiar and easy.",
   "s": "The page felt familiar, but that may have been a fluency illusion."
  },
  {
   "t": "Regression",
   "m": "a backward eye movement while reading.",
   "s": "A regression is normal when a reader goes back to check a word."
  },
  {
   "t": "Rumination",
   "m": "going over the same upsetting thoughts again and again.",
   "s": "If thinking about that message turns into rumination, I’m happy to listen."
  }
 ]
},
 researchFeelings: {
  point: 'No single cue tells you how someone feels. Notice changes from their normal, then ask kindly.',
  say: [
   {q:'she is smiling so she is happy', c:'She’s smiling, and her voice sounds lively too. I think she’s pleased, but I’ll ask how her news went.', w:'Observation, then question. Treat clues as a hunch, and let her tell you.'},
   {q:'he seems upset, i will tell him it will be fine', c:'He seems disappointed rather than angry. I’ll say that sounds disappointing and give him room to talk.', w:'Name the specific thing. A precise feeling word, offered gently, shows you listened.'}
  ],
  words: [
   {t:'Valence', m:'whether a feeling is pleasant or unpleasant.', s:'The valence seemed positive: she sounded pleased, even though she was quiet.'},
   {t:'Arousal', m:'how calm or energised someone feels.', s:'He was talking fast and moving a lot, so his arousal seemed high.'},
   {t:'Mood', m:'a more spread-out feeling that can last days to weeks, often with no clear cause.', s:'That might just be his mood today, not a reaction to me.'},
   {t:'Emotional granularity', m:'how finely someone can tell their feelings apart.', s:'Was it annoyance or disappointment? Finding the exact word builds emotional granularity.'},
   {t:'Alexithymia', m:'difficulty identifying and describing your own feelings. A dimension, never a label to put on someone.', s:'He said he struggles to name his feelings, which researchers study as alexithymia.'},
   {t:'Reappraisal', m:'changing how you see a situation, which can change how you feel about it.', s:'She used reappraisal and saw her nerves as energy.'},
   {t:'Suppression', m:'hiding the outward signs of a feeling.', s:'He stayed calm in the meeting, but that could have been suppression.'},
   {t:'Emotional contagion', m:'catching another person’s feeling, often automatically.', s:'The whole room seemed tense, possibly through emotional contagion.'}
  ]
 },
 research: {
  point: 'Research tells you what is likely across many people, not what is true for this one person.',
  say: [
   {q:'studies say people who do that are liars', c:'Research suggests that cue is linked to stress on average, but it doesn\'t tell us about this person.', w:'Honest hedging. Keep the claim exactly as strong as the evidence.'}
  ],
  words: [
   {t:'Evidence', m:'what the studies actually found.', s:'What\'s the evidence for that, or is it just a popular claim?'},
   {t:'Effect size', m:'how big a finding is, not just whether it exists.', s:'It\'s real, but the effect size is small.'},
   {t:'Replication', m:'when other researchers repeat a study and get the same result.', s:'Has that been replicated, or is it one study?'},
   {t:'Correlation', m:'two things that go together, without one causing the other.', s:'That\'s a correlation, not proof of cause.'},
   {t:'Background', m:'someone\'s upbringing, culture and life story, as things to listen for.', s:'Her background might shape this, but I\'ll ask rather than assume.'}
  ]
 }
},
/* Home learning-path levels (shown on each level page, below its own introduction, which stays as recorded). */
path: {
 m1: {point:'Notice someone\'s normal, look for several signs together, and only say what you mean.',
  say:{q:'he crossed his arms, he hates this', c:'He crossed his arms, but he does that a lot and the room is cold. I\'ll wait for more.', w:'Honest hedging. Baseline and context before any read.'},
  words:[{t:'Baseline',m:'someone\'s normal behaviour.',s:'Let me get his baseline first.'},{t:'Cluster',m:'several signs that agree.',s:'I need a cluster, not one cue.'},{t:'Context',m:'what just happened and where you are.',s:'Context explains most of it.'},{t:'Sincerity',m:'meaning what you say.',s:'If I don\'t mean it, I don\'t say it.'}]},
 m2: {point:'Listen for what people keep coming back to. Treat it as a question, never a verdict.',
  say:{q:'she wants attention', c:'She keeps mentioning her promotion, so I\'ll ask how it\'s going and really listen.', w:'Observation, then question. Meet the need sincerely, without naming it.'},
  words:[{t:'Significance',m:'wanting to matter and make an impact.',s:'He lights up when I ask for his take.'},{t:'Acceptance',m:'wanting to belong.',s:'She talks about "us" a lot. I\'ll include her.'},{t:'Approval',m:'wanting to know you\'re doing OK.',s:'I\'ll praise the effort, not just the result.'},{t:'Listening prompt',m:'a question to hold while you listen.',s:'It\'s a prompt, not a label.'}]},
 m3: {point:'Faces, eyes and hands show effort, stress and comfort. Read changes against the baseline.',
  say:{q:'his face looked weird', c:'His smile dropped for a second when I mentioned his old boss.', w:'Name the specific thing. Which part, and when.'},
  words:[{t:'Micro-expression',m:'a very quick flash of feeling on the face.',s:'There was a quick flash of something when I said it.'},{t:'Illustrator',m:'a hand movement that draws what you say.',s:'He was drawing the plan in the air.'},{t:'Adaptor',m:'a self-touch that tracks stress.',s:'That neck touch is an adaptor, not a lie.'},{t:'Comfort cue',m:'a sign someone feels at ease.',s:'Her shoulders dropped. That\'s a comfort cue.'}]},
 m4: {point:'How something is said often matters as much as what is said. Listen to pitch, pace and pauses.',
  say:{q:'she sounded off', c:'Her voice went higher and faster when the budget came up.', w:'Name the specific thing. Pitch and pace are easier to check than "off".'},
  words:[{t:'Pitch',m:'how high or low a voice is.',s:'His pitch went up on that answer.'},{t:'Pace',m:'how fast someone talks.',s:'She slowed her pace right down.'},{t:'Pause',m:'a short silence, often before something that matters.',s:'Pause after the key point.'},{t:'Prosody',m:'the melody and rhythm of speech.',s:'The words were fine, but the prosody sounded flat.'}]},
 m5: {point:'Open warmly, listen more than you talk, and slow down when things get hard.',
  say:{q:'ok so what do you do', c:'What\'s been keeping you busy lately, work or otherwise?', w:'Clean structure. An open question gives them room to choose the topic.'},
  words:[{t:'Open question',m:'a question that can\'t be answered with yes or no.',s:'Let me ask that as an open question.'},{t:'Active listening',m:'showing you\'ve heard by reflecting it back.',s:'So what I\'m hearing is the timing worries you.'},{t:'De-escalate',m:'calm a tense moment down.',s:'Let\'s slow down and de-escalate this.'},{t:'Repair',m:'fixing a moment that went wrong.',s:'I came across badly earlier. Can I try again?'}]},
 m6: {point:'Personality, background and wellbeing shape behaviour. Hold them as possibilities to ask about.',
  say:{q:'he\'s like that cos of how he grew up', c:'His upbringing might play a part, but I\'d rather ask him than guess.', w:'Honest hedging. Background is something to listen for, never an explanation you hand someone.'},
  words:[{t:'Trait',m:'a lasting tendency, like being outgoing.',s:'He seems quite introverted, at least at work.'},{t:'Birth order',m:'whether someone was the eldest, middle, youngest or only child.',s:'Being the eldest might shape that, maybe.'},{t:'Culture',m:'the shared habits and norms someone grew up with.',s:'That gesture means something else in her culture.'},{t:'Wellbeing',m:'how someone is doing, body and mind.',s:'If it keeps happening, it may be worth suggesting a GP.'}]},
 m7: {point:'Put it together: practise a little, review what you got wrong, and use one idea for real each day.',
  say:{q:'i want to get better at reading people', c:'This week I\'ll do one Play scene a day and use one Say line in a real conversation.', w:'Name the specific thing. A plan with a number is one you can actually follow.'},
  words:[{t:'Review',m:'going back over what you learned.',s:'Five minutes of review before bed.'},{t:'Feedback',m:'information about how you did.',s:'The reveal gave me good feedback on that read.'},{t:'Habit',m:'something you do without having to decide.',s:'I want this to become a habit, not a project.'},{t:'Streak',m:'how many days in a row you\'ve practised.',s:'Don\'t break the streak.'}]}
}
};
