import { ask, big, match, order, pic, row, shape, slide, type TopicSeed } from "./dsl";

export const class1: TopicSeed[] = [
  {
    key: "c1-maths-count", grade: 1, subject: "maths", unit: ["Numbers", "सङ्ख्या"], name: ["Counting to 10", "१० सम्म गन्ने"],
    objectives: [["Count up to 10 things", "१० वटासम्म वस्तु गन्न"], ["Put numbers to 10 in order", "१० सम्मका सङ्ख्या क्रममा राख्न"]],
    lesson: [
      slide(pic("mango", 1), ["Touch and count. One mango!", "छुँदै गनौँ। एउटा आँप!"]),
      slide(pic("mango", 3), ["One, two, three. Three mangoes!", "एक, दुई, तीन। तीनवटा आँप!"]),
      slide(pic("bird", 5), ["The last number you say tells how many. Five birds!", "अन्तिममा भनेको सङ्ख्या नै जम्मा हो। पाँचवटा चरा!"]),
    ],
    activities: [
      { name: ["How many?", "कति वटा?"], questions: [
        ask(["How many apples?", "स्याउ कति वटा छन्?"], ["3", "2", "5"], ["Touch each apple and count.", "हरेक स्याउ छुँदै गन।"], { v: pic("apple", 3) }),
        ask(["How many fish?", "माछा कति वटा छन्?"], ["5", "4", "6"], ["Count one fish at a time.", "एक-एक गरी माछा गन।"], { v: pic("fish", 5) }),
        ask(["How many balls?", "बल कति वटा छन्?"], ["2", "1", "4"], ["Say: one, ...", "भन: एक, ..."], { v: pic("ball", 2) }),
        ask(["How many stars?", "तारा कति वटा छन्?"], ["7", "6", "8"], ["Count the top row first, then go on.", "पहिले माथिको लहर गन, अनि बाँकी गन।"], { v: pic("star", 7), d: 2 }),
        ask(["How many eggs?", "अण्डा कति वटा छन्?"], ["9", "8", "10"], ["Go slowly so you don't miss one.", "नछुटाई बिस्तारै गन।"], { v: pic("egg", 9), d: 2 }),
        ask(["Which shows 4?", "४ वटा कुनमा छ?"], [pic("leaf", 4), pic("leaf", 3), pic("leaf", 6)], ["Count the leaves in each box.", "हरेक कोठाका पात गन।"], { d: 2 }),
      ] },
      { name: ["Next number", "अर्को सङ्ख्या"], questions: [
        ask(["What comes after 4?", "४ पछि कुन सङ्ख्या आउँछ?"], ["5", "3", "6"], ["Count: 1, 2, 3, 4, ...", "गन: 1, 2, 3, 4, ..."], { o: 1 }),
        ask(["What comes before 8?", "८ भन्दा ठ्याक्कै अघि कुन सङ्ख्या आउँछ?"], ["7", "9", "6"], ["Count up to 8. What did you say just before it?", "८ सम्म गन। ८ भन्नुअघि के भन्यौ?"], { o: 1, d: 2 }),
        ask(["What is missing? 5, 6, __, 8", "कुन छुट्यो? 5, 6, __, 8"], ["7", "4", "9"], ["Count on from 5.", "५ बाट अगाडि गन।"], { o: 1, d: 2 }),
        ask(["Which number is the biggest?", "सबैभन्दा ठुलो सङ्ख्या कुन हो?"], ["9", "6", "3"], ["Which one do you say last when you count?", "गन्दा सबैभन्दा पछि कुन आउँछ?"], { o: 1, d: 2 }),
      ] },
      { name: ["Match the number", "सङ्ख्या मिलाऊ"], questions: [
        match(["Match the pictures to the number.", "चित्र र सङ्ख्या मिलाऊ।"], [[pic("mango", 1), "1"], [pic("mango", 2), "2"], [pic("mango", 3), "3"]], ["Count the mangoes first.", "पहिले आँप गन।"]),
        match(["Match the pictures to the number.", "चित्र र सङ्ख्या मिलाऊ।"], [[pic("ball", 4), "4"], [pic("flower", 5), "5"], [pic("bird", 6), "6"]], ["Count each group slowly.", "हरेक समूह बिस्तारै गन।"], { d: 2 }),
        match(["Match the number to its name.", "सङ्ख्या र नाम मिलाऊ।"], [["2", ["two", "दुई"]], ["5", ["five", "पाँच"]], ["7", ["seven", "सात"]], ["10", ["ten", "दश"]]], ["Say each number aloud.", "हरेक सङ्ख्या ठुलो स्वरले भन।"], { d: 2 }),
      ] },
      { name: ["Number train", "सङ्ख्याको रेल"], questions: [
        order(["Smallest to biggest.", "सानोदेखि ठुलो मिलाऊ।"], ["1", "2", "3", "4"], ["Start counting from 1.", "१ बाट गन्न सुरु गर।"], { o: 1 }),
        order(["Smallest to biggest.", "सानोदेखि ठुलो मिलाऊ।"], ["2", "5", "7", "9"], ["Which one do you say first when you count?", "गन्दा पहिले कुन आउँछ?"], { o: 1, d: 2 }),
        order(["Biggest to smallest.", "ठुलोदेखि सानो मिलाऊ।"], ["10", "8", "6", "3"], ["Start with the biggest number.", "सबैभन्दा ठुलोबाट सुरु गर।"], { o: 1, d: 3 }),
      ] },
    ],
  },
  {
    key: "c1-nepali-letters", grade: 1, subject: "nepali", unit: ["Letters", "वर्ण"], name: ["First letters", "सुरुका वर्ण"],
    objectives: [["Recognise letters and the sounds words begin with", "वर्ण र शब्दको पहिलो ध्वनि चिन्न"]],
    lesson: [
      slide(big("क"), ["This letter is ka.", "यो क हो। क बाट कलम।"]),
      slide(pic("house"), ["Ghar begins with gha.", "घ बाट घर। घ... घर!"]),
      slide(pic("fish"), ["Machha begins with ma.", "म बाट माछा। म... माछा!"]),
    ],
    activities: [
      { name: ["Which letter?", "कुन वर्ण?"], questions: [
        ask(["Which letter does 'घर' begin with?", "'घर' कुन वर्णबाट सुरु हुन्छ?"], ["घ", "म", "क"], ["Say 'घर' slowly. What do you hear first?", "'घर' बिस्तारै भन। पहिले के सुनियो?"], { v: pic("house") }),
        ask(["Which letter does 'कलम' begin with?", "'कलम' कुन वर्णबाट सुरु हुन्छ?"], ["क", "ल", "म"], ["Say 'कलम' slowly.", "'कलम' बिस्तारै भन।"]),
        ask(["Which picture begins with 'म'?", "'म' बाट सुरु हुने चित्र कुन हो?"], [pic("fish"), pic("house"), pic("cow")], ["Say each picture's name in Nepali.", "हरेक चित्रको नाम भन।"], { d: 2 }),
        ask(["Which one is 'ब'?", "'ब' कुन हो?"], ["ब", "व", "क"], ["Look for the line inside the round part.", "गोलोभित्र धर्को भएको खोज।"], { d: 2 }),
      ] },
      { name: ["Letters and pictures", "वर्ण र चित्र"], questions: [
        match(["Match the letter to the picture.", "वर्ण र चित्र मिलाऊ।"], [["घ", pic("house")], ["म", pic("fish")], ["ग", pic("cow")]], ["Say the picture's name in Nepali.", "चित्रको नाम भन।"]),
        match(["Match the word to the picture.", "शब्द र चित्र मिलाऊ।"], [["फूल", pic("flower")], ["रुख", pic("tree")], ["हात", pic("hand")]], ["Read the first letter.", "पहिलो वर्ण पढ।"], { d: 2 }),
      ] },
      { name: ["Letter order", "वर्णक्रम"], questions: [
        order(["Put the letters in order.", "वर्ण क्रमले मिलाऊ।"], ["क", "ख", "ग", "घ"], ["Sing the letters: ka, kha...", "गाऊ: क, ख..."]),
        order(["Put the vowels in order.", "स्वर वर्ण क्रमले मिलाऊ।"], ["अ", "आ", "इ", "ई"], ["Begin with 'अ'.", "'अ' बाट सुरु गर।"], { d: 2 }),
      ] },
    ],
  },
  {
    key: "c1-english-letters", grade: 1, subject: "english", unit: ["My first words", "मेरा पहिला शब्द"], name: ["Letters and words", "अक्षर र शब्द"],
    objectives: [["Match beginning letters to simple words", "सजिला शब्दको पहिलो अक्षर चिन्न"]],
    lesson: [
      slide(pic("apple"), "A is for apple."), slide(pic("ball"), "B is for ball."), slide(pic("cat"), "C is for cat."),
    ],
    activities: [
      { name: ["What is it?", "यो के हो?"], questions: [
        ask(["What is this?", "यो के हो?"], ["cat", "dog", "cow"], ["It says meow. It begins with C.", "यो म्याउँ गर्छ। C बाट सुरु हुन्छ।"], { v: pic("cat") }),
        ask(["What does 'ball' begin with?", "'ball' कुन अक्षरबाट सुरु हुन्छ?"], ["B", "D", "A"], ["Say b-b-ball.", "b-b-ball भन।"], { v: pic("ball") }),
        ask(["Find the sun.", "sun कुन हो?"], [pic("sun"), pic("moon"), pic("star")], ["We see it in the day.", "यो दिनमा देखिन्छ।"]),
        ask(["Which is the small letter for 'D'?", "'D' को सानो अक्षर कुन हो?"], ["d", "b", "p"], ["Its round part is on the left.", "यसको गोलो भाग बायाँतिर हुन्छ।"], { d: 2 }),
      ] },
      { name: ["Word friends", "शब्दका साथी"], questions: [
        match(["Match the word to the picture.", "शब्द र चित्र मिलाऊ।"], [["egg", pic("egg")], ["fish", pic("fish")], ["bus", pic("bus")]], ["Look at the first letter.", "पहिलो अक्षर हेर।"]),
        match(["Match big and small letters.", "ठुला र साना अक्षर मिलाऊ।"], [["A", "a"], ["G", "g"], ["M", "m"], ["R", "r"]], ["Say the letter's name.", "अक्षरको नाम भन।"], { d: 2 }),
      ] },
      { name: ["ABC train", "ABC रेल"], questions: [order(["Put the letters in order.", "अक्षर क्रमले मिलाऊ।"], ["A", "B", "C", "D"], ["Sing the ABC song.", "ABC गीत गाऊ।"]), order(["Put the letters in order.", "अक्षर क्रमले मिलाऊ।"], ["E", "F", "G", "H"], ["Sing from A and listen for E.", "A बाट गाऊ र E कहाँ आउँछ सुन।"], { d: 2 })] },
    ],
  },
  {
    key: "c1-serofero-body", grade: 1, subject: "serofero", unit: ["Me and my family", "म र मेरो परिवार"], name: ["My body", "मेरो शरीर"],
    objectives: [["Name body parts and what they do", "शरीरका अङ्ग र तिनको काम बताउन"]],
    lesson: [
      slide(pic("eye"), ["We see with our eyes.", "हामी आँखाले हेर्छौँ।"]),
      slide(pic("ear"), ["We hear with our ears.", "हामी कानले सुन्छौँ।"]),
      slide(row("nose", "mouth", "hand"), ["Nose to smell, mouth to eat, hands to hold!", "नाकले सुँघ्ने, मुखले खाने, हातले समाउने!"]),
    ],
    activities: [
      { name: ["What do we use?", "केले गर्छौँ?"], questions: [
        ask(["What do we hear with?", "हामी केले सुन्छौँ?"], [pic("ear"), pic("eye"), pic("hand")], ["Cover them and sounds get quiet.", "यसलाई छोप्दा आवाज कम सुनिन्छ।"]),
        ask(["What do we see with?", "हामी केले हेर्छौँ?"], [pic("eye"), pic("nose"), pic("ear")], ["Close them and it goes dark.", "यसलाई बन्द गर्दा अँध्यारो हुन्छ।"]),
        ask(["What do we smell a flower with?", "फूलको बास्ना केले लिन्छौँ?"], [pic("nose"), pic("mouth"), pic("eye")], ["It is in the middle of your face.", "यो अनुहारको बीचमा हुन्छ।"], { v: pic("flower") }),
        ask(["How many fingers are on one hand?", "एउटा हातमा कति औँला हुन्छन्?"], ["5", "4", "10"], ["Hold up one hand and count.", "एउटा हात उठाएर गन।"], { d: 2 }),
      ] },
      { name: ["Parts and jobs", "अङ्ग र काम"], questions: [
        match(["What does each part do?", "कुन अङ्गले के गर्छ?"], [[pic("eye"), ["see", "हेर्ने"]], [pic("ear"), ["hear", "सुन्ने"]], [pic("mouth"), ["eat", "खाने"]]], ["Touch the part on your own body.", "आफ्नै शरीरमा त्यो अङ्ग छोऊ।"]),
        match(["Match the part to its name.", "अङ्ग र नाम मिलाऊ।"], [[pic("hand"), ["hand", "हात"]], [pic("nose"), ["nose", "नाक"]], [pic("eye"), ["eye", "आँखा"]]], ["Look at the first letter.", "पहिलो वर्ण हेर।"]),
      ] },
    ],
  },
];
