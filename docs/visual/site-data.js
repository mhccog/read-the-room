/* Read the Room · Visual layer data. One entry per area: a lead picture, key points, and jump chips.
   img: [file, created?]  created scenes are marked; real photos show their credit.
   Research topics not listed here get a lead from researchFallback, so future topics pick the layer up. */
window.RTR_SITE_VISUAL = {
  credits: {
    'r-reception': {by:'quinn.anya', lic:'CC BY-SA 2.0', licUrl:'https://creativecommons.org/licenses/by-sa/2.0/', src:'https://www.flickr.com/photos/53326337@N00/7048073333'},
    'r-conference': {by:'D Coetzee', lic:'CC0 1.0', licUrl:'https://creativecommons.org/publicdomain/zero/1.0/', src:'https://www.flickr.com/photos/29507259@N02/8444406962'},
    'r-picnic': {by:'D Coetzee', lic:'CC0 1.0', licUrl:'https://creativecommons.org/publicdomain/zero/1.0/', src:'https://www.flickr.com/photos/29507259@N02/5872061296'},
    'r-phone3': {by:'adifromusa', lic:'CC BY-SA 2.0', licUrl:'https://creativecommons.org/licenses/by-sa/2.0/', src:'https://www.flickr.com/photos/72657207@N00/451476892'},
    'r-circle': {by:'ironypoisoning', lic:'CC BY-SA 2.0', licUrl:'https://creativecommons.org/licenses/by-sa/2.0/', src:'https://www.flickr.com/photos/22251936@N00/28178019396'},
    'r-watch': {by:'Nephius Mugalu', lic:'CC BY-SA 4.0', licUrl:'https://creativecommons.org/licenses/by-sa/4.0/', src:'https://commons.wikimedia.org/wiki/File:Nephthaly.jpg'}
  },
  areas: {
    home: {img:'c-cafe-women', created:true, alt:'Two women talking at a cafe table',
      check:{q:'Someone folds their arms while you talk. What is the best first step?',opts:[['Decide they disagree with you'],['Compare with how they usually sit, and check the room',1],['Copy them to build rapport']],why:'One cue has many causes, like a cold room. Compare with their baseline and check kindly.'},
      keys:['Look first, then listen.','Compare with how they were before.','Check kindly. Never label.'],
      jumps:[['Your path','.hm-sec:has(.hm-h)'],['Picture rounds','#play-visual']],
      nav:true},
    say: {img:'c-men', created:true, alt:'Two men talking, one gesturing with an open hand',
      check:{q:'Which opener gives the other person the easiest way in?',opts:[['Tell me about the project you mentioned.',1],['You must be really stressed about work.'],['So, what do you do?']],why:'An open, specific invitation lets them choose what to share. A guess about their feelings puts words in their mouth.'},
      keys:['Start with a one-word grabber.','Match the line to the moment.','Only say what you mean.'],
      jumps:[['Six needs','#needsBtn'],['Line generator','#sayApp']]},
    profile: {img:'c-profile', created:true, alt:'A woman standing, listening attentively',
      check:{q:'You notice someone keeps mentioning awards and titles. What is the best use of that?',opts:[['Label them as a significance type'],['Treat it as a hunch to test by listening for what matters to them',1],['Ignore it, because talk means nothing']],why:'The six needs are listening prompts, never labels. Listen for what they keep coming back to.'},
      keys:['Baseline on easy small talk.','Listen for what they care about.','Needs are prompts, never labels.'],
      jumps:[['Six needs','#needsGuide'],['How to read','#groups']]},
    cues: {img:'photos/head-tilt-1.webp', created:false, credit:{by:'Vicky Wilson on behalf of Claire Cunningham Projects', lic:'CC BY 4.0', licUrl:'https://creativecommons.org/licenses/by/4.0/', src:'https://commons.wikimedia.org/wiki/File:Claire_Cunningham_Photo_A.R.jpg'}, alt:'A person with their head tilted slightly to one side while listening',
      check:{q:'What makes a body cue worth more attention?',opts:[['It appears once, very clearly'],['It comes with other cues and differs from their baseline',1],['It matches a list you memorised']],why:'Baseline first, clusters of cues, and context. One movement is not a verdict.'},
      keys:['Baseline first.','Look for clusters of cues.','Check the setting: cold, noise, comfort.'],
      jumps:[['Body regions','#regions'],['Hands','#hands']]},
    talk: {img:'c-pair', created:true, alt:'Two people facing each other and smiling',
      check:{q:'Someone tells you about a hard week. What helps most first?',opts:[['Offer a quick fix'],['Show you heard them, then ask what they need',1],['Tell a harder story of your own']],why:'Answer what they care about. Ask whether they want ideas or would rather you just listen.'},
      keys:['Pick the goal first.','Answer what they care about.','Keep it warm and sincere.'],
      jumps:[['By goal','#goalList'],['By need','#needList']]},
    watch: {img:'c-bar', created:true, alt:'Two people talking closely in a busy bar',
      check:{q:'In a clip, someone looks away while answering. What can you conclude?',opts:[['They are hiding something'],['Very little on its own; look for clusters and context',1],['They are bored by the question']],why:'Cues are indicators, not proof. No single cue shows honesty.'},
      keys:['Watch the words, voice and body.','Notice what changes.','Cues are indicators, not proof.'],
      jumps:[['Choose a collection','#watchSeg']]},
    people: {img:'r-reception', created:false, alt:'People talking at a reception',
      check:{q:'What makes a good note about someone you met?',opts:[['A label like shy or difficult'],['A short, kind note of what they care about',1],['A guess about their personality type']],why:'Note what they care about, keep it short and kind, and treat it as a prompt for next time.'},
      keys:['Note what they care about.','Keep notes short and kind.','Saved only on this device.'],
      jumps:[['Your people','#peopleList']]},
    learn: {img:'c-party', created:true, alt:'Six people talking at a relaxed gathering',
      check:{q:'Which way of learning a card sticks best?',opts:[['Read it once quickly'],['Say the idea back in your own words',1],['Highlight every line']],why:'Saying it back in your own words shows whether it has sunk in.'},
      keys:['One card at a time.','Say the idea back in your own words.','Try one thing today.'],
      jumps:[['Cards','#learnApp']]},
    research: {img:'r-circle', created:false, alt:'A small group sitting in a circle, talking',
      check:{q:'A study finds a pattern across many people. What does it tell you about the person in front of you?',opts:[['What is likely, not what is true for them',1],['Exactly what they feel'],['Nothing at all']],why:'Research shows what is likely. It never says what is true for one person.'},
      keys:['Research shows what is likely.','It never says what is true for one person.','Every topic has background and development.'],
      jumps:[['Topics','.rs-hublist']]},
    play: {img:'c-feet', created:true, alt:'Four people standing in a bright hall, talking',
      check:{q:'After you make a call in a scene, what matters most?',opts:[['Getting it right first time'],['Seeing which clues mattered and why',1],['Answering as fast as you can']],why:'Play is practice. The feedback shows which clues mattered, so you read more carefully next time.'},
      keys:['Read the picture or scene.','Make your call.','See which clues mattered.'],
      jumps:[['Picture rounds','#play-visual']]},
    hands: {img:'hands/images/beats.jpg', created:false, credit:{by:'Mark Turin', lic:'CC BY-SA 3.0', licUrl:'https://creativecommons.org/licenses/by-sa/3.0', src:'https://commons.wikimedia.org/wiki/File:Mark_Turin_lecturing.jpg'}, alt:'A speaker using beat gestures with both hands while lecturing',
      check:{q:'Someone rubs their hands together while talking. What does that show?',opts:[['That they are lying'],['Possibly stress, cold or habit; check the context',1],['That they are confident']],why:'Hands can show stress, effort or engagement, but never lies. Look for change and clusters.'},
      keys:['Hands show stress, effort and engagement.','Hands never show lies.','Look for change and clusters.'],
      jumps:[['Catalogue','#hnView']]},
    framework: {img:'c-man-a', created:true, alt:'A man leaning in and smiling while listening',
      keys:['Words: what they choose to say.','Voice and body: how they say it.','Put it together, then check kindly.'],
      jumps:[['Communication','[data-heading="communication"]'],['Behaviour','[data-heading="behaviour"]'],['Body language','[data-heading="body"]'],['Profiling','[data-heading="profiling"]']]}
  },
  research: {
    'six-needs': {img:'c-pair', created:true, check:{q:"How should you use the six needs?",opts:["As labels for the people you meet", "As prompts for what to listen for", 1, "As a way to predict what someone will do"],why:"Everyone leans on one or two needs. They are hunches you test by listening, never labels."}, keys:['Listen for what they keep coming back to.','Everyone leans on one or two needs.','Prompts to listen, never labels.']},
    'baseline': {img:'c-man-b', created:true, check:{q:"Why learn how someone is on easy topics?",opts:["To catch them out later", "To have their own baseline to compare with", 1, "To decide their personality"],why:"Notice change from their own baseline, and look for clusters, not one cue."}, keys:['Learn how they are on easy topics.','Notice change from their own baseline.','Look for clusters, not one cue.']},
    'background-cues': {img:'r-picnic', created:false, check:{q:"Someone mentions where they grew up. What is the best response?",opts:["Judge them by their background", "Treat it as background, and ask and listen", 1, "Assume their views from it"],why:"Background can shape how people talk. Never judge someone by how they look."}, keys:['Background can shape how people talk.','Never judge someone by how they look.','Ask and listen instead of guessing.']},
    'appearance': {img:'r-conference', created:false, check:{q:"What can someone's clothes tell you?",opts:["Their character", "Something about their choices and context, not who they are", 1, "Whether they can be trusted"],why:"Clothes and grooming are choices. Never judge a person by looks."}, keys:['Clothes and grooming are choices.','Choices can hint at context, not character.','Never judge a person by looks.']},
    'body-movement': {img:'c-feet', created:true, check:{q:"A person shifts their feet once. What does it tell you?",opts:["They want to leave", "Little on its own; compare with their baseline", 1, "They are impatient"],why:"Notice posture, hands and feet, and compare with their baseline. One movement is not a verdict."}, keys:['Notice posture, hands and feet.','Compare with their baseline.','One movement is not a verdict.']},
    'face-eyes': {img:'c-sun', created:true, check:{q:"Someone squints while you talk outside. What should you check first?",opts:["Whether they doubt you", "The light and setting", 1, "Whether they are bored"],why:"Light and setting change expressions. Look at the face and eyes together, and check before you decide."}, keys:['Look at the face and eyes together.','Light and setting change expressions.','Check before you decide.']},
    'voice': {diagram:'voice', img:'c-phone', created:true, check:{q:"Someone's voice sounds tense. What is the fairest reading?",opts:["They are being dishonest", "It may be stress; compare with their usual voice", 1, "They are angry with you"],why:"Listen to tone, pace and pauses, and compare with their usual voice. Stress is not dishonesty."}, keys:['Listen to tone, pace and pauses.','Compare with their usual voice.','Stress is not dishonesty.']},
    'prosody': {diagram:'prosody', img:'c-men', created:true, check:{q:"What does prosody mean here?",opts:["The words someone picks", "How something is said: pace, pitch and pauses", 1, "How loudly a room echoes"],why:"How you say it shapes how it lands. Practise out loud."}, keys:['How you say it shapes how it lands.','Pace, pitch and pauses carry meaning.','Practise out loud.']},
    'words': {diagram:'words', img:'c-cafe-women', created:true, check:{q:"Someone keeps saying \"we\" and \"us\". What is a fair use of that?",opts:["Decide they are a team player", "Treat it as a clue to ask about", 1, "Ignore their word choices"],why:"Listen to the words people choose. Words are clues to ask about."}, keys:['Listen to the words people choose.','Pronouns can hint at what matters.','Words are clues to ask about.']},
    'rapport': {img:'c-party', created:true, alt:'', check:{q:"What builds rapport best?",opts:["Copying every move they make", "Warmth and attention, matching their pace gently", 1, "Talking more than they do"],why:"Rapport grows from warmth and attention. Be sincere, never copy blindly."}, keys:['Rapport grows from warmth and attention.','Match their pace gently.','Be sincere, never copy blindly.']},
    'feelings': {img:'c-woman-b', created:true, check:{q:"Someone says \"I'm fine\" but their voice and posture have changed. What helps?",opts:["Take the words at face value only", "Notice the cluster, and ask kindly", 1, "Tell them what they really feel"],why:"Feelings show in clusters, and people show feelings differently. Ask kindly rather than assume."}, keys:['Feelings show in clusters.','People show feelings differently.','Ask kindly rather than assume.']},
    'stress-emotion': {img:'c-interview', created:true, check:{q:"Someone shows signs of stress. What does that prove?",opts:["That they are lying", "That something is stirring; stress is not lying", 1, "That they dislike you"],why:"Stress can show in body and voice. Look for change from baseline."}, keys:['Stress can show in body and voice.','Stress is not lying.','Look for change from baseline.']},
    'deception': {img:'c-back', created:true, check:{q:"Which cue shows that someone is lying?",opts:["Looking away", "No single cue shows lying", 1, "Touching the face"],why:"Stress is not dishonesty. Look at context and check kindly."}, keys:['No single cue shows lying.','Stress is not dishonesty.','Look at context and check kindly.']},
    'conflict': {img:'c-closed', created:true, check:{q:"Tension rises in a conversation. What helps first?",opts:["Speak louder to be heard", "Slow down and lower your voice", 1, "Point out that they are angry"],why:"Notice tension early. Listen before you answer."}, keys:['Notice tension early.','Slow down and lower your voice.','Listen before you answer.']},
    'influence': {img:'r-phone3', created:false, check:{q:"Someone pushes you to decide right now. What can you do?",opts:["Decide immediately to be polite", "Pause before deciding", 1, "Push back just as hard"],why:"Notice pressure and urgency. Protect your own choice."}, keys:['Notice pressure and urgency.','You can pause before deciding.','Protect your own choice.']},
    'impressions': {img:'r-reception', created:false, check:{q:"You form a first impression in seconds. What should you remember?",opts:["First impressions are usually right", "They form fast and can be wrong, so give people time", 1, "They never change"],why:"First impressions form fast. Give people time."}, keys:['First impressions form fast.','They can be wrong.','Give people time.']},
    'personality': {img:'c-open-hall', created:true, check:{q:"Someone decides differently from you. What is the best approach?",opts:["Label their personality type", "Describe what you notice, and don't label", 1, "Assume they are being difficult"],why:"Listen for values and choices. People differ in how they decide."}, keys:['Listen for values and choices.','People differ in how they decide.','Describe, don\'t label.']},
    'parents': {diagram:'background', img:'c-pair', created:true, check:{q:"Someone resembles a parent in how they talk. What does that mean?",opts:["They will act just like that parent", "It is background, not destiny", 1, "Their family decides their character"],why:"Family shapes habits and speech. Treat it as background, not a label."}, keys:['Family shapes habits and speech.','Resemblance is not destiny.','Treat it as background, not a label.']},
    'lisp': {diagram:'speech', img:'c-men', created:true, check:{q:"Someone speaks with a lisp. What does it tell you about them?",opts:["They are less confident", "Nothing about their character; it is a way of speaking", 1, "They are nervous"],why:"A lisp is a way of speaking. Listen to the person, not the sound."}, keys:['A lisp is a way of speaking.','It says nothing about character.','Listen to the person, not the sound.']},
    'wellbeing': {img:'c-woman-a', created:true, check:{q:"You notice a change in someone that lasts. What comes first?",opts:["Analyse what it means", "Care, and suggest support kindly", 1, "Point it out in front of others"],why:"Notice changes that last. Care comes before analysis."}, keys:['Notice changes that last.','Care comes before analysis.','Suggest support kindly.']},
    'acne': {img:'c-cafe-women', created:true, alt:'Two women talking warmly across a cafe table', check:{q:"A friend mentions their acne. What helps most?",opts:["Point out what might be causing it", "Listen, and respond warmly if they raise it", 1, "Tell them it is nothing to worry about"],why:"Acne says nothing about who someone is. Don't comment on someone's skin, but if they raise it, listen and respond warmly."}, keys:['Hormones and genes are the main drivers.','Acne says nothing about who someone is.','If they raise it, listen and respond warmly.']},
    'reread': {diagram:'reread', img:'c-cafe-women', created:true, check:{q:"You want to remember a text next week. What is the best next step after reading it twice?",opts:["Read it several more times straight away", "Close it and try to recall the main points, then revisit it later", 1, "Read it faster so you save time"],why:"Further immediate rereads usually add less. Trying to recall without looking and spreading study out tend to help memory last."}, keys:['The second read usually gives most of the extra gain.','Spread reads out and try to recall.','Rereading a message can have many reasons.']}
  },
  homeViews: {
    path: {img:'c-man-a', created:true, alt:'A man listening and smiling across a table', keys:['One level at a time.','Tick a step when it has sunk in.','Listen to the level if you prefer.']},
    hub: {img:'c-party', created:true, alt:'A group of people talking at a gathering', keys:['Pick a topic and follow its links.','Start with the basics, then practise.','Everything is saved on this device.']},
    review: {img:'c-woman-a', created:true, alt:'A woman listening across a table', keys:['Recall first, then show the answer.','Short and spaced beats long and rare.','Come back tomorrow for the next few.']},
    practise: {img:'c-open-hall', created:true, alt:'Four people talking in a bright hall', keys:['One small challenge for this week.','Try it in a real conversation.','Notice what happened, kindly.']},
    saved: {img:'r-reception', created:false, alt:'People talking at a reception', keys:['Your saved pages live here.','Saved only on this device.','Tap one to open it again.']}
  },
  rereadDiagram: {
      learn:{
        title:'What can another read add?',
        steps:[
          {b:'1st read',h:'First read: find the main idea',p:'Notice what the text is about and what still feels unclear.',f:'Mark one passage to return to.'},
          {b:'2nd read',h:'Second read: usually the biggest gain',p:'Most of the extra benefit over a single read seems to come from the second. The text often feels faster and easier.',f:'Familiarity alone doesn’t prove you remember it.'},
          {b:'3rd +',h:'Further reads: usually smaller gains',p:'Reading again straight away usually adds less each time. Coming back after a gap can help the information last longer.',f:'If you’ll need it later, leave a gap.'},
          {b:'Recall',h:'Close the page and recall',p:'Try to explain the main idea without looking. Then open the page and check what you missed.',f:'For lasting memory, recall usually beats more rereading.'}
        ]
      },
      message:{
        title:'Why might someone reread a message?',
        steps:[
          {b:'1st read',h:'First read: get the gist',p:'The reader looks for the main point, any action and any timing.',f:'Put your main point first.'},
          {b:'2nd read',h:'Second read: check a detail',p:'They may be checking a time, an address or the meaning of a sentence.',f:'Rereading often has an ordinary reason.'},
          {b:'3rd +',h:'More reads: several possibilities',p:'They might be enjoying the message, unsure about its tone, or worried about how to reply.',f:'The number of reads doesn’t tell you which.'},
          {b:'Ask',h:'If it’s unclear, ask kindly',p:'“I wasn’t sure how you meant that. Could you explain?”',f:'If they say your message was unclear, restate your point warmly.'}
        ]
      }
    },
  researchFallback: {img:'c-cafe-women', created:true, keys:['Read the picture, then the key points.','Open a section when you want more.','Every point is a prompt, not a label.']}
};
