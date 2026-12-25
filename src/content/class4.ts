import { ask, big, frac, match, order, pic, row, slide, type TopicSeed } from "./dsl";

export const class4: TopicSeed[] = [
  {
    key: "c4-maths-fractions", grade: 4, subject: "maths", unit: ["Fractions", "भिन्न"], name: ["Parts of a whole", "पूर्णका भागहरू"], requires: ["c3-maths-multiply"],
    objectives: [["Read and write fractions", "भिन्न पढ्न र लेख्न"], ["Compare and order simple fractions", "सजिला भिन्न तुलना गर्न र क्रममा राख्न"]],
    lesson: [
      slide(frac(1, 2), ["Cut a roti into 2 equal parts. One part is a half, 1/2.", "रोटीलाई २ बराबर भाग गरौँ। एक भाग आधा, 1/2 हो।"]),
      slide(frac(3, 4), ["4 equal parts, 3 coloured. That is 3/4.", "४ बराबर भागमा ३ भाग रङ्गिए। यो 3/4 हो।"]),
      slide(big("3/4"), ["The bottom number is all the equal parts. The top is the parts we count.", "तलको अङ्क जम्मा बराबर भाग हो। माथिको अङ्क हामीले लिएको भाग हो।"]),
    ],
    activities: [
      { name: ["Read the fraction", "भिन्न पढ"], questions: [
        ask(["What fraction is coloured?", "कति भाग रङ्गिएको छ?"], ["1/2", "1/3", "2/1"], ["How many equal parts? How many coloured?", "जम्मा कति बराबर भाग? कति रङ्गिएको?"], { v: frac(1, 2) }),
        ask(["What fraction is coloured?", "कति भाग रङ्गिएको छ?"], ["2/3", "3/2", "1/3"], ["Count all the parts for the bottom number.", "तलको अङ्कका लागि सबै भाग गन।"], { v: frac(2, 3) }),
        ask(["What fraction is coloured?", "कति भाग रङ्गिएको छ?"], ["5/8", "3/8", "5/3"], ["Coloured parts go on top.", "रङ्गिएको भाग माथि लेखिन्छ।"], { v: frac(5, 8), d: 2 }),
        ask(["Which shows 1/4?", "1/4 कुनमा छ?"], [frac(1, 4), frac(1, 3), frac(3, 4)], ["Look for 4 equal parts with 1 coloured.", "४ बराबर भागमा १ रङ्गिएको खोज।"]),
        ask(["In 3/5, what does the 5 tell us?", "3/5 मा ५ ले के बताउँछ?"], [["All the equal parts", "जम्मा बराबर भाग"], ["The coloured parts", "रङ्गिएको भाग"], ["Nothing", "केही पनि होइन"]], ["It is the bottom number.", "यो तलको अङ्क हो।"], { d: 2 }),
      ] },
      { name: ["Which is bigger?", "कुन ठुलो?"], questions: [
        ask(["Which is bigger?", "कुन ठुलो हो?"], ["3/4", "1/4"], ["The parts are the same size. Which has more?", "भाग उत्रै छन्। धेरै कुनमा छ?"], { o: 1 }),
        ask(["Which is bigger?", "कुन ठुलो हो?"], ["1/2", "1/4"], ["Fewer parts means each part is bigger.", "कम भाग गर्दा हरेक भाग ठुलो हुन्छ।"], { o: 1, d: 2, why: ["Sharing with 2 people gives more than sharing with 4.", "४ जनाभन्दा २ जनालाई बाँड्दा धेरै भाग पुग्छ।"] }),
        ask(["Which equals 1/2?", "1/2 सँग बराबर कुन हो?"], [frac(2, 4), frac(1, 4), frac(3, 4)], ["Half of the circle must be coloured.", "गोलोको आधा भाग रङ्गिएको हुनुपर्छ।"], { o: 1, d: 2 }),
        ask(["Which equals 1 whole?", "१ पूर्णसँग बराबर कुन हो?"], ["6/6", "1/6", "5/6"], ["All the parts must be there.", "सबै भाग हुनुपर्छ।"], { o: 1, d: 2 }),
        ask(["Sita ate 2/8 and Ram ate 3/8 of a roti. How much did they eat together?", "सीताले रोटीको 2/8 र रामले 3/8 खाए। दुवैले जम्मा कति खाए?"], ["5/8", "5/16", "6/8"], ["The parts are the same size, so add only the top numbers.", "भाग उत्रै छन्, त्यसैले माथिका अङ्क मात्र जोड।"], { o: 1, d: 3 }),
      ] },
      { name: ["Fraction pairs", "भिन्नका जोडी"], questions: [
        match(["Match the picture to the fraction.", "चित्र र भिन्न मिलाऊ।"], [[frac(1, 3), "1/3"], [frac(2, 4), "2/4"], [frac(4, 5), "4/5"]], ["Count all the parts first.", "पहिले जम्मा भाग गन।"]),
        match(["Match the equal fractions.", "बराबर भिन्न मिलाऊ।"], [["1/2", "4/8"], ["1/3", "2/6"], ["3/4", "6/8"]], ["Multiply top and bottom by the same number.", "माथि र तल एउटै सङ्ख्याले गुणन गर।"], { o: 1, d: 3 }),
      ] },
      { name: ["Fraction ladder", "भिन्नको भर्‍याङ"], questions: [
        order(["Smallest to biggest.", "सानोदेखि ठुलो मिलाऊ।"], ["1/5", "2/5", "3/5", "4/5"], ["The parts are the same size.", "भाग सबै उत्रै छन्।"], { o: 1 }),
        order(["Smallest to biggest.", "सानोदेखि ठुलो मिलाऊ।"], [frac(1, 8), frac(1, 4), frac(1, 2)], ["Compare the coloured part.", "रङ्गिएको भाग तुलना गर।"], { o: 1, d: 2 }),
        order(["Smallest to biggest.", "सानोदेखि ठुलो मिलाऊ।"], ["1/4", "1/2", "3/4", "4/4"], ["Think of quarters: 1/2 is 2/4.", "चौथाइमा सोच: 1/2 भनेको 2/4 हो।"], { o: 1, d: 3 }),
      ] },
    ],
  },
  {
    key: "c4-science-lifecycle", grade: 4, subject: "science", unit: ["Living things", "सजीव"], name: ["Life cycles", "जीवनचक्र"],
    objectives: [["Tell living and non-living things apart", "सजीव र निर्जीव छुट्याउन"], ["Describe simple life cycles", "सजिला जीवनचक्र वर्णन गर्न"]],
    lesson: [
      slide(pic("egg", 4), ["A butterfly starts as a tiny egg on a leaf.", "पुतली पातमा सानो फुलबाट सुरु हुन्छ।"]),
      slide(pic("caterpillar"), ["A caterpillar comes out. It eats and eats!", "फुलबाट झुसिलकिरा निस्कन्छ र धेरै पात खान्छ!"]),
      slide(pic("chrysalis"), ["It rests inside a chrysalis and changes.", "त्यसपछि प्युपाभित्र बसेर बदलिन्छ।"]),
      slide(pic("butterfly"), ["A butterfly flies out and will lay eggs again.", "पुतली बनेर उड्छ र फेरि फुल पार्छ।"]),
    ],
    activities: [
      { name: ["Living or not?", "सजीव कि निर्जीव?"], questions: [
        ask(["Which one is living?", "सजीव कुन हो?"], [pic("hen"), pic("ball"), pic("cup")], ["Living things grow and need food.", "सजीव बढ्छन् र तिनलाई खाना चाहिन्छ।"]),
        ask(["Which one is not living?", "निर्जीव कुन हो?"], [pic("pencil"), pic("tree"), pic("fish")], ["Which one never grows?", "कहिल्यै नबढ्ने कुन हो?"]),
        ask(["What do all living things need?", "सबै सजीवलाई के चाहिन्छ?"], [["Water", "पानी"], ["Shoes", "जुत्ता"], ["Books", "किताब"]], ["Plants and animals both need it.", "बिरुवा र जनावर दुवैलाई चाहिन्छ।"]),
        ask(["A bus moves. Is it living?", "बस गुड्छ। के यो सजीव हो?"], [["No, it does not grow or eat", "होइन, यो बढ्दैन र खाँदैन"], ["Yes, because it moves", "हो, किनकि यो गुड्छ"]], ["Moving alone is not enough.", "गुड्नु मात्र पर्याप्त हुँदैन।"], { v: pic("bus"), d: 3 }),
      ] },
      { name: ["Life cycle quiz", "जीवनचक्र प्रश्न"], questions: [
        ask(["What comes out of a butterfly's egg?", "पुतलीको फुलबाट के निस्कन्छ?"], [pic("caterpillar"), pic("butterfly"), pic("bird")], ["It crawls and eats leaves.", "यो घस्रिन्छ र पात खान्छ।"], { o: 1 }),
        ask(["What is this stage called?", "यो अवस्थालाई के भनिन्छ?"], [["Pupa", "प्युपा"], ["Egg", "फुल"], ["Adult", "वयस्क"]], ["It is resting and changing inside.", "भित्र बसेर बदलिँदै छ।"], { o: 1, v: pic("chrysalis"), d: 2 }),
        ask(["What does a chick hatch from?", "चल्ला केबाट निस्कन्छ?"], [pic("egg"), pic("seed"), pic("flower")], ["A hen lays it.", "यो कुखुरीले पार्छ।"], { o: 1, v: pic("hen") }),
        ask(["A young frog that lives in water is a...", "पानीमा बस्ने भ्यागुताको बच्चालाई के भनिन्छ?"], [["Tadpole", "चेपागाँडा"], ["Caterpillar", "झुसिलकिरा"], ["Chick", "चल्ला"]], ["It has a tail and no legs at first.", "सुरुमा यसको पुच्छर हुन्छ, खुट्टा हुँदैन।"], { o: 1, d: 2 }),
        ask(["What happens after the adult butterfly lays eggs?", "वयस्क पुतलीले फुल पारेपछि के हुन्छ?"], [["The cycle starts again", "चक्र फेरि सुरु हुन्छ"], ["The cycle stops for ever", "चक्र सधैँका लागि रोकिन्छ"], ["It becomes an egg", "ऊ आफैँ फुल बन्छ"]], ["Think of a wheel turning.", "घुम्ने पाङ्ग्रा सम्झ।"], { o: 1, d: 3 }),
      ] },
      { name: ["Babies and parents", "बच्चा र वयस्क"], questions: [
        match(["Match the start to the adult.", "सुरुको अवस्था र वयस्क मिलाऊ।"], [[pic("seed"), pic("tree")], [pic("egg"), pic("hen")], [pic("caterpillar"), pic("butterfly")]], ["What will each one grow into?", "हरेक बढेर के बन्छ?"], { o: 1 }),
        match(["Match the living thing to its food.", "जीव र खाना मिलाऊ।"], [[["Cow", "गाई"], ["Grass", "घाँस"]], [["Caterpillar", "झुसिलकिरा"], ["Leaves", "पात"]], [["Cat", "बिरालो"], ["Mouse", "मुसो"]]], ["Which one hunts?", "सिकार गर्ने कुन हो?"], { d: 2 }),
        match(["Match the stage to its name.", "अवस्था र नाम मिलाऊ।"], [[pic("egg"), ["Egg", "फुल"]], [pic("caterpillar"), ["Larva", "लार्भा"]], [pic("chrysalis"), ["Pupa", "प्युपा"]], [pic("butterfly"), ["Adult", "वयस्क"]]], ["Larva is the crawling stage.", "लार्भा घस्रने अवस्था हो।"], { o: 1, d: 3 }),
      ] },
      { name: ["Put the cycle in order", "चक्रको क्रम मिलाऊ"], questions: [
        order(["The life of a butterfly.", "पुतलीको जीवन।"], [pic("egg"), pic("caterpillar"), pic("chrysalis"), pic("butterfly")], ["It starts on a leaf, very small.", "यो पातमा धेरै सानो भई सुरु हुन्छ।"], { o: 1 }),
        order(["The life of a hen.", "कुखुरीको जीवन।"], [["Egg", "अण्डा"], ["Chick", "चल्ला"], ["Hen", "कुखुरी"]], ["What hatches?", "अण्डाबाट के निस्कन्छ?"], { o: 1 }),
        order(["The life of a frog.", "भ्यागुताको जीवन।"], [["Eggs in water", "पानीमा फुल"], ["Tadpole", "चेपागाँडा"], ["Tadpole with legs", "खुट्टा आएको चेपागाँडा"], ["Frog", "भ्यागुतो"]], ["Legs grow later.", "खुट्टा पछि आउँछ।"], { o: 1, d: 3 }),
      ] },
    ],
  },
  {
    key: "c4-nepali-nouns", grade: 4, subject: "nepali", unit: ["Grammar", "व्याकरण"], name: ["Nouns and pronouns", "नाम र सर्वनाम"],
    objectives: [["Find nouns and pronouns in sentences", "वाक्यमा नाम र सर्वनाम चिन्न"]],
    lesson: [
      slide(row("book", "house", "cow"), ["Words that name people, places and things are nouns.", "व्यक्ति, ठाउँ वा वस्तु जनाउने शब्द नाम हो।"]),
      slide(big("सीता → उनी"), ["A pronoun stands in for a noun.", "नामको सट्टा आउने शब्द सर्वनाम हो।"]),
      slide(big("म · तिमी · ऊ · हामी"), ["These are pronouns.", "यी सर्वनाम हुन्।"]),
    ],
    activities: [
      { name: ["Noun or pronoun?", "नाम कि सर्वनाम?"], questions: [
        ask(["Which word is a noun?", "नाम शब्द कुन हो?"], ["पोखरा", "उनी", "दौडनु"], ["It names a place.", "यसले ठाउँ जनाउँछ।"]),
        ask(["Which word is a pronoun?", "सर्वनाम शब्द कुन हो?"], ["हामी", "किताब", "राम्रो"], ["It stands in for people's names.", "यो मानिसको नामको सट्टा आउँछ।"]),
        ask(["'गीता विद्यालय जान्छिन्।' Which is right for 'गीता'?", "'गीता विद्यालय जान्छिन्।' 'गीता' को सट्टा के आउँछ?"], ["उनी", "म", "तिमी"], ["We are talking about someone else.", "अरू कसैको कुरा भइरहेको छ।"], { d: 2 }),
        ask(["Find the noun: 'ऊ बल खेल्छ।'", "नाम शब्द खोज: 'ऊ बल खेल्छ।'"], ["बल", "ऊ", "खेल्छ"], ["Which one can you hold?", "हातले समाउन मिल्ने कुन हो?"], { d: 2, v: pic("ball") }),
      ] },
      { name: ["Name pairs", "नामका जोडी"], questions: [
        match(["What does each noun name?", "कुन नामले के जनाउँछ?"], [["सगरमाथा", ["Mountain", "हिमाल"]], ["कोशी", ["River", "नदी"]], ["काठमाडौँ", ["City", "सहर"]]], ["Think of the map of Nepal.", "नेपालको नक्सा सम्झ।"]),
        match(["Match the word to its kind.", "शब्द र प्रकार मिलाऊ।"], [["रुख", ["Noun", "नाम"]], ["तपाईं", ["Pronoun", "सर्वनाम"]], ["हिँड्नु", ["Verb", "क्रिया"]]], ["A verb is something you do.", "क्रियाले काम जनाउँछ।"], { d: 3 }),
      ] },
    ],
  },
  {
    key: "c4-english-past", grade: 4, subject: "english", unit: ["Telling stories", "कथा भन्ने"], name: ["Yesterday", "हिजोको कुरा"],
    objectives: [["Use simple past verbs", "भूतकालका सजिला क्रिया प्रयोग गर्न"]],
    lesson: [
      slide(big("play → played"), "Today I play. Yesterday I played."),
      slide(big("go → went"), "Some verbs change completely. Go becomes went."),
      slide(pic("kite"), "Last Dashain, we flew kites!"),
    ],
    activities: [
      { name: ["Choose the verb", "क्रिया रोज"], questions: [
        ask(["Yesterday I ___ football.", "Yesterday I ___ football."], ["played", "play", "playing"], ["Yesterday is in the past. Add ed.", "Yesterday भनेको भूतकाल हो। ed थप।"], { v: pic("ball") }),
        ask(["We ___ to school yesterday.", "We ___ to school yesterday."], ["went", "go", "goed"], ["Go is a special verb.", "Go विशेष क्रिया हो।"], { d: 2 }),
        ask(["She ___ an apple this morning.", "She ___ an apple this morning."], ["ate", "eat", "eated"], ["Eat is a special verb.", "Eat विशेष क्रिया हो।"], { v: pic("apple"), d: 2 }),
        ask(["Which sentence is about the past?", "भूतकालको वाक्य कुन हो?"], ["It rained last night.", "It is raining now.", "It will rain."], ["Look for 'last night'.", "'last night' खोज।"], { v: pic("rain"), d: 2 }),
      ] },
      { name: ["Now and then", "अहिले र पहिले"], questions: [
        match(["Match present and past.", "वर्तमान र भूत मिलाऊ।"], [["walk", "walked"], ["see", "saw"], ["come", "came"]], ["Say 'yesterday I...' before each one.", "हरेक अगाडि 'yesterday I...' भन।"], { d: 2 }),
      ] },
      { name: ["Build a sentence", "वाक्य बनाऊ"], questions: [order(["Put the words in order.", "शब्द क्रमले मिलाऊ।"], ["We", "saw", "a", "big kite"], ["Start with who.", "'कसले' बाट सुरु गर।"], { d: 2 })] },
    ],
  },
  {
    key: "c4-social-nepal", grade: 4, subject: "social", unit: ["Our country", "हाम्रो देश"], name: ["Our Nepal", "हाम्रो नेपाल"],
    objectives: [["Recognise national symbols and regions of Nepal", "नेपालका राष्ट्रिय चिह्न र भूभाग चिन्न"]],
    lesson: [
      slide(pic("mountain"), ["Nepal has mountains, hills and the flat Terai.", "नेपालमा हिमाल, पहाड र तराई छन्।"]),
      slide(pic("flower"), ["Our national flower is the rhododendron, laligurans.", "हाम्रो राष्ट्रिय फूल लालीगुराँस हो।"]),
      slide(pic("cow"), ["The cow is our national animal and the danphe our national bird.", "गाई राष्ट्रिय जनावर र डाँफे राष्ट्रिय पक्षी हो।"]),
    ],
    activities: [
      { name: ["Know Nepal", "नेपाल चिनौँ"], questions: [
        ask(["What is Nepal's national flower?", "नेपालको राष्ट्रिय फूल कुन हो?"], [["Rhododendron", "लालीगुराँस"], ["Marigold", "सयपत्री"], ["Rose", "गुलाफ"]], ["It blooms red on the hills in spring.", "वसन्तमा पहाडमा रातो फुल्छ।"]),
        ask(["What is Nepal's national animal?", "नेपालको राष्ट्रिय जनावर कुन हो?"], [pic("cow"), pic("dog"), pic("cat")], ["It gives us milk.", "यसले दुध दिन्छ।"]),
        ask(["What is the highest mountain in the world?", "संसारको सबैभन्दा अग्लो हिमाल कुन हो?"], [["Sagarmatha", "सगरमाथा"], ["Machhapuchhre", "माछापुच्छ्रे"], ["Annapurna", "अन्नपूर्ण"]], ["In English it is also called Mount Everest.", "अङ्ग्रेजीमा यसलाई माउन्ट एभरेस्ट भनिन्छ।"], { v: pic("mountain") }),
        ask(["How many provinces does Nepal have?", "नेपालमा कति प्रदेश छन्?"], ["7", "5", "14"], ["As many as the days in a week.", "हप्ताका दिन जति।"], { d: 2 }),
      ] },
      { name: ["Match Nepal", "नेपाल मिलाऊ"], questions: [match(["Match the symbol.", "राष्ट्रिय चिह्न मिलाऊ।"], [[["National bird", "राष्ट्रिय पक्षी"], ["Danphe", "डाँफे"]], [["National animal", "राष्ट्रिय जनावर"], ["Cow", "गाई"]], [["National flower", "राष्ट्रिय फूल"], ["Rhododendron", "लालीगुराँस"]]], ["The danphe is a colourful bird of the high hills.", "डाँफे उच्च पहाडको रङ्गीन चरा हो।"])] },
      { name: ["North to south", "उत्तरदेखि दक्षिण"], questions: [order(["Put the regions in order, north to south.", "भूभाग उत्तरदेखि दक्षिण मिलाऊ।"], [["Mountains", "हिमाल"], ["Hills", "पहाड"], ["Terai", "तराई"]], ["The snow is in the north.", "हिउँ उत्तरतिर हुन्छ।"], { d: 2 })] },
    ],
  },
  {
    key: "c4-health-food", grade: 4, subject: "health", unit: ["Healthy living", "स्वस्थ जीवन"], name: ["Balanced food", "सन्तुलित खाना"],
    objectives: [["Explain what different foods do for the body", "खानाले शरीरलाई गर्ने फाइदा बताउन"]],
    lesson: [
      slide(pic("rice"), ["Rice, roti and potato give us energy.", "भात, रोटी र आलुले शक्ति दिन्छन्।"]),
      slide(row("egg", "fish", "milk"), ["Dal, eggs, fish and milk help us grow.", "दाल, अण्डा, माछा र दुधले बढ्न मद्दत गर्छन्।"]),
      slide(row("apple", "banana", "mango"), ["Fruit and vegetables protect us from illness.", "फलफूल र तरकारीले रोगबाट जोगाउँछन्।"]),
    ],
    activities: [
      { name: ["Food for me", "मेरो खाना"], questions: [
        ask(["Which food gives us lots of energy?", "धेरै शक्ति दिने खाना कुन हो?"], [pic("rice"), pic("apple"), pic("leaf")], ["We eat it with dal.", "दालसँग खान्छौँ।"]),
        ask(["Which food helps our body grow?", "शरीर बढ्न मद्दत गर्ने खाना कुन हो?"], [["Dal", "दाल"], ["Sweets", "मिठाई"], ["Fizzy drink", "सोडा"]], ["It is made from lentils.", "यो गेडागुडीबाट बन्छ।"], { d: 2 }),
        ask(["What is the best drink when you are thirsty?", "तिर्खा लाग्दा सबैभन्दा राम्रो पेय के हो?"], [["Clean water", "सफा पानी"], ["Fizzy drink", "सोडा"], ["Tea with sugar", "चिनी हालेको चिया"]], ["It has no sugar.", "यसमा चिनी हुँदैन।"], { v: pic("cup") }),
        ask(["Which meal is balanced?", "सन्तुलित खाना कुन हो?"], [["Rice, dal and vegetables", "भात, दाल र तरकारी"], ["Only rice", "भात मात्र"], ["Only biscuits", "बिस्कुट मात्र"]], ["Look for different kinds of food.", "फरक-फरक खाना भएको खोज।"], { d: 2 }),
      ] },
      { name: ["Food and its job", "खाना र काम"], questions: [
        match(["What does each food do?", "कुन खानाले के गर्छ?"], [[["Rice", "भात"], ["Gives energy", "शक्ति दिन्छ"]], [["Egg", "अण्डा"], ["Helps us grow", "बढ्न मद्दत गर्छ"]], [["Fruit", "फलफूल"], ["Protects from illness", "रोगबाट जोगाउँछ"]]], ["Remember the lesson.", "पाठ सम्झ।"], { d: 2 }),
        match(["Match the picture to the name.", "चित्र र नाम मिलाऊ।"], [[pic("milk"), ["Milk", "दुध"]], [pic("banana"), ["Banana", "केरा"]], [pic("fish"), ["Fish", "माछा"]]], ["Say each name.", "हरेकको नाम भन।"]),
      ] },
    ],
  },
];
