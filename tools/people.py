"""One shared set of people-profiling categories: what you are noticing about a person.
Used by Watch (Hughes + other analysts), Appearance & movement, the framework library and Hughes Ask browse.
Stream: 'main' = research / evidence; 'non' = teacher or practitioner claims (Hughes, Behavior Panel, Van Edwards, Giang, Navarro...)."""
import re
CATS=[
 ('baseline','Baseline','Their normal first: how they look and sound when relaxed, so you can see change.'),
 ('clusters','Clusters','Several changes together, not one cue on its own.'),
 ('face','Face & expressions','Brows, mouth, smiles, micro-moments in the face.'),
 ('eyes','Eyes & gaze','Eye contact, blinking, looking away, eye blocks.'),
 ('body','Hands & gestures','Hands, arms, touching, self-soothing, illustrators.'),
 ('posture','Posture, walk & movement','How they sit, stand, lean, orient, walk and move.'),
 ('voice','Voice & tone','Pitch, pace, pauses, volume, laughter.'),
 ('words','Pronouns & words','The words they pick: pronouns, tense, distancing, hedges, repeats.'),
 ('stress','Stress cues','Signs of pressure or discomfort, and of comfort returning.'),
 ('emotion','Emotion','What they seem to feel, and whether it fits the moment.'),
 ('deception','Deception cues','Credibility checks. A mismatch is a question to ask, never proof of a lie.'),
 ('needs','Needs & approval','What they seem to want from the talk. Listening prompts, never labels.'),
 ('personality','Personality & decision style','Lasting traits, how they decide, what they value.'),
 ('background','Age, origin & background','What a voice or look may hint about age, region, gender or job. Averages, not verdicts.'),
 ('impressions','First impressions & presence','The first seconds, confidence, status, charisma.'),
 ('appearance','Appearance & grooming','Clothes, colour, hair, accessories, tattoos, shoes, smell.'),
 ('rapport','Rapport & conversation','Listening, questions, warmth, connection.'),
 ('conflict','Conflict & defensiveness','Why people get defensive, and what calms things down.'),
 ('influence','Spotting influence & manipulation','How to notice pressure tactics and protect yourself.'),
 ('care','Wellbeing & care signs','Kind prompts: when it may be worth suggesting a GP. Never a diagnosis.'),
]
KEYS=[c[0] for c in CATS]
KW={
 'baseline':r'baselin|their normal|usual behaviou?r|deviat|change from',
 'clusters':r'cluster',
 'face':r'\bface\b|facial|expression|\bbrows?\b|eyebrow|smil|smirk|\blips?\b|mouth|\bjaw\b|\bchin\b|nostril|micro.?express|contempt|grimace|\bnose\b',
 'eyes':r'\beyes?\b|gaze|blink|eye contact|eye block|looking away|glance|stare|sunglass',
 'body':r'\bhands?\b|gesture|illustrator|\barms?\b|finger|palm|self.?sooth|self.?touch|pacif|rubbing|scratch|touch(es|ing)? (his|her|their)|shrug|fidget|body language',
 'posture':r'posture|\blean|slump|\bstance|\bsits?\b|sitting|standing|\bwalk|gait|stride|\bfeet\b|\bfoot\b|\blegs?\b|orient|torso|shoulders?|movement|freez',
 'voice':r'\bvoice|\btone\b|pitch|\bpace\b|pause|volume|laugh|vocal|speech rate|sigh|swallow|throat',
 'words':r'pronoun|\bwords?\b|(?<!body )language|\btense\b|distanc|hedg|phrase|qualif|repeat|statement|wording|linguistic|(?<!non)(?<!non-)verbal|denial|\bsaid\b|sentence',
 'stress':r'stress|anxi|pressure|discomfort|nervous|\bcalm|comfort|composure|tension|cortisol|threat',
 'emotion':r'emotion|grief|sad|anger|angry|\bfear|disgust|joy|remorse|shame|guilt|empathy|feeling|\bcry|tears|frustrat|mood',
 'deception':r'decepti|\blie\b|\blies\b|lying|liar|truth|credib|honest|deny|denial|cover.?up|conceal|fake|false',
 'needs':r'\bneeds?\b|approval|significance|acceptance|validation|recognition|belong|six needs|status seek|people.?pleas|wants? to be seen',
 'personality':r'personalit|trait|decision style|decision map|sensory|values|introvert|extravert|narciss|psychopath|dark triad|temperament|identity|character',
 'background':r'\bage\b|ageing|aging|accent|dialect|regional|gender|\bjob\b|occupation|profession',
 'impressions':r'first impression|impression|confiden|presence|charism|status|dominan|authority|power|seconds|likab|warmth and competence|room',
 'appearance':r'cloth|outfit|dress|colou?r|\bhair|groom|accessor|tattoo|pierc|shoes|jewel|smell|odou?r|scent|appearance|beard|makeup|watch\b|glasses|uniform',
 'rapport':r'rapport|conversation|listen|question|connect|warm|trust|small talk|relationship|elicit|curio|empath',
 'conflict':r'argument|conflict|defensiv|overreact|blame|accus|escalat|de-?escalat|snap|hostil|criticism|fight',
 'influence':r'manipulat|gaslight|coerc|cult|persua|influence|scam|con artist|cold read|pressure tactic|protect yourself|groom(ing)? victims|predator|red flag',
 'care':r'\bGP\b|doctor|health|illness|depress|self.?neglect|wellbeing|well-being|medical|hygiene|exhaust|burnout',
}
RX={k:re.compile(v,re.I) for k,v in KW.items()}
def tag(text, start=(), limit=None):
    s=[k for k in KEYS if k in set(start)]
    for k in KEYS:
        if k not in s and RX[k].search(text or ''): s.append(k)
    s=[k for k in KEYS if k in s]
    return s[:limit] if limit else s
CONCEPT={'Baseline':'baseline','Clusters':'clusters','Deception cues':'deception','Stress cues':'stress','Pronouns & words':'words','Needs & approval':'needs','Emotion':'emotion'}
REGION={'Eyes':'eyes','Face':'face','Neck & shoulders':'posture','Arms & hands':'body','Torso & breathing':'posture','Legs & feet':'posture','Objects':'body','Voice & words':'voice'}
FW_TOPIC={'melody':['voice'],'pitch':['voice'],'volume':['voice'],'pace':['voice'],'mood':['emotion'],'status':['impressions'],'thinking':['words'],'match':['rapport'],'personality':['personality'],'baseline':['baseline'],'clusters':['clusters'],'region':['background'],'gender':['background'],'job':['background'],'age':['background'],'needs':['needs']}
AP_TOPIC={'talks':['rapport'],'clothes':['appearance'],'acc':['appearance'],'hair':['appearance'],'ink':['appearance'],'shoes':['appearance'],'colour':['appearance'],'smell':['appearance'],
 'posture':['posture'],'walk':['posture'],'gaze':['eyes'],'body':['body'],'mind':['personality'],'impressions':['impressions'],'face':['face']}

def tag_item(x, topicmap):
    """Hub library items (Appearance, framework): topic mapping first, then up to 2 strong keyword matches from the title."""
    sc={k:0.0 for k in KEYS}
    for t in x.get('topics',[]):
        for k in topicmap.get(t,[]): sc[k]+=3
    if x.get('care') or x.get('type')=='health': sc['care']+=3
    txt=(x.get('title','') or x.get('text',''))
    for k in KEYS:
        if k in ('influence','care','needs'): continue
        if RX[k].search(txt): sc[k]+=2
        if k in ('face','eyes','body','posture','voice','emotion','stress','words'): sc[k]+=min(1,0.5*len(RX[k].findall(x.get('get','') or '')))
    forced=[k for k in KEYS if sc[k]>=3]
    rest=[k for k in sorted(KEYS,key=lambda k:-sc[k]) if sc[k]>=2 and k not in forced][:2]
    return [k for k in KEYS if k in forced or k in rest]
def people_list():
    return [{'k':k,'l':l,'d':d} for k,l,d in CATS]
