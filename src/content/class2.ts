import { ask, big, blocks, match, order, pic, row, slide, type TopicSeed } from "./dsl";

export const class2: TopicSeed[] = [
  {
    key: "c2-maths-place", grade: 2, subject: "maths", unit: ["Numbers", "सङ्ख्या"], name: ["Tens and ones", "दश र एक"], requires: ["c1-maths-count"],
    objectives: [["Say how many tens and ones are in a number", "सङ्ख्यामा कति दश र कति एक छन् बताउन"], ["Compare and order two-digit numbers", "दुई अङ्कका सङ्ख्या तुलना गर्न र क्रममा राख्न"]],
    lesson: [
      slide(blocks(0, 10), ["Here are 10 ones.", "यहाँ १० वटा एक छन्।"]),
      slide(blocks(1, 0), ["Join 10 ones and you get 1 ten!", "१० वटा एक जोड्दा १ दश बन्छ!"]),
      slide(blocks(2, 4), ["2 tens and 4 ones make 24.", "२ दश र ४ एक मिलेर २४ हुन्छ।"]),
    ],
    activities: [
      { name: ["Read the blocks", "ब्लक पढ"], questions: [
        ask(["What number is this?", "यो कुन सङ्ख्या हो?"], ["13", "31", "4"], ["The long bar is 10. Then count the ones.", "लामो पाटा १० हो। अनि एक गन।"], { v: blocks(1, 3) }),
        ask(["What number is this?", "यो कुन सङ्ख्या हो?"], ["25", "52", "7"], ["Count the tens first: 10, 20.", "पहिले दश गन: १०, २०।"], { v: blocks(2, 5) }),
        ask(["What number is this?", "यो कुन सङ्ख्या हो?"], ["40", "4", "14"], ["There are only tens. Count 10, 20, 30...", "यहाँ दश मात्र छन्। १०, २०, ३०... गन।"], { v: blocks(4, 0), d: 2 }),
        ask(["How many tens are in 36?", "३६ मा कति दश छन्?"], ["3", "6", "9"], ["Look at the left digit.", "बायाँको अङ्क हेर।"], { v: blocks(3, 6) }),
        ask(["How many ones are in 58?", "५८ मा कति एक छन्?"], ["8", "5", "13"], ["Look at the right digit.", "दायाँको अङ्क हेर।"], { d: 2 }),
      ] },
      { name: ["Build the number", "सङ्ख्या बनाऊ"], questions: [
        ask(["Which shows 21?", "२१ कुनमा छ?"], [blocks(2, 1), blocks(1, 2)], ["21 has 2 tens.", "२१ मा २ दश हुन्छन्।"]),
        ask(["6 tens and 2 ones make...", "६ दश र २ एक भनेको..."], ["62", "26", "8"], ["6 tens is 60. Now add 2.", "६ दश भनेको ६० हो। अब २ जोड।"], { d: 2 }),
        ask(["What is the 7 worth in 74?", "७४ मा ७ को मान कति हो?"], ["70", "7", "4"], ["The 7 is in the tens place.", "७ दशको स्थानमा छ।"], { d: 3, why: ["7 tens make 70.", "७ दश भनेको ७० हो।"] }),
        ask(["Which number is bigger?", "ठुलो सङ्ख्या कुन हो?"], ["51", "15"], ["Compare the tens first.", "पहिले दश तुलना गर।"], { o: 1 }),
        ask(["What is 10 more than 34?", "३४ भन्दा १० बढी कति हुन्छ?"], ["44", "35", "24"], ["Add one more ten. The ones stay the same.", "एउटा दश थप। एक उस्तै रहन्छ।"], { o: 1, d: 3 }),
      ] },
      { name: ["Block pairs", "ब्लकका जोडी"], questions: [
        match(["Match the blocks to the number.", "ब्लक र सङ्ख्या मिलाऊ।"], [[blocks(1, 2), "12"], [blocks(2, 1), "21"], [blocks(3, 0), "30"]], ["Count the long bars first.", "पहिले लामा पाटा गन।"]),
        match(["Match the number to its parts.", "सङ्ख्या र यसका भाग मिलाऊ।"], [["45", "40 + 5"], ["54", "50 + 4"], ["49", "40 + 9"], ["94", "90 + 4"]], ["The left digit tells the tens.", "बायाँको अङ्कले दश बताउँछ।"], { d: 2 }),
      ] },
      { name: ["Number ladder", "सङ्ख्याको भर्‍याङ"], questions: [
        order(["Smallest to biggest.", "सानोदेखि ठुलो मिलाऊ।"], ["10", "20", "30", "40"], ["Count in tens.", "दशका दरले गन।"], { o: 1 }),
        order(["Smallest to biggest.", "सानोदेखि ठुलो मिलाऊ।"], ["17", "27", "71", "72"], ["Compare tens first, then ones.", "पहिले दश, अनि एक तुलना गर।"], { o: 1, d: 2 }),
        order(["Biggest to smallest.", "ठुलोदेखि सानो मिलाऊ।"], ["86", "68", "60", "38"], ["Which has the most tens?", "सबैभन्दा धेरै दश कुनमा छ?"], { o: 1, d: 3 }),
      ] },
    ],
  },
  {
    key: "c2-nepali-opposites", grade: 2, subject: "nepali", unit: ["Words", "शब्द भण्डार"], name: ["Opposite words", "उल्टो अर्थ दिने शब्द"],
    objectives: [["Find words with opposite meanings", "उल्टो अर्थ दिने शब्द पत्ता लगाउन"]],
    lesson: [
      slide(big("ठुलो × सानो"), ["Thulo and sano are opposites.", "ठुलो र सानो उल्टो अर्थ दिने शब्द हुन्।"]),
      slide(row("sun", "moon"), ["Din is day. Raat is night.", "दिनको उल्टो रात।"]),
      slide(big("माथि × तल"), ["Maathi is up. Tala is down.", "माथिको उल्टो तल।"]),
    ],
    activities: [
      { name: ["Find the opposite", "उल्टो खोज"], questions: [
        ask(["What is the opposite of 'ठुलो'?", "'ठुलो' को उल्टो अर्थ दिने शब्द कुन हो?"], ["सानो", "अग्लो", "मोटो"], ["Think of an elephant and an ant.", "हात्ती र कमिला सम्झ।"]),
        ask(["What is the opposite of 'दिन'?", "'दिन' को उल्टो अर्थ दिने शब्द कुन हो?"], ["रात", "घाम", "बिहान"], ["The moon and stars come out.", "जून र तारा देखिन्छन्।"], { v: pic("moon") }),
        ask(["What is the opposite of 'तातो'?", "'तातो' को उल्टो अर्थ दिने शब्द कुन हो?"], ["चिसो", "मिठो", "नयाँ"], ["Snow feels like this.", "हिउँ छुँदा यस्तो हुन्छ।"]),
        ask(["What is the opposite of 'नयाँ'?", "'नयाँ' को उल्टो अर्थ दिने शब्द कुन हो?"], ["पुरानो", "राम्रो", "सफा"], ["Think of a book used for years.", "धेरै वर्ष चलाएको किताब सम्झ।"], { d: 2 }),
      ] },
      { name: ["Opposite pairs", "उल्टो जोडी"], questions: [
        match(["Match the opposites.", "उल्टो अर्थका शब्द मिलाऊ।"], [["माथि", "तल"], ["भित्र", "बाहिर"], ["अगाडि", "पछाडि"]], ["Point with your hand as you say it.", "भन्दै हातले देखाऊ।"]),
        match(["Match the opposites.", "उल्टो अर्थका शब्द मिलाऊ।"], [["हाँस्नु", "रुनु"], ["उठ्नु", "बस्नु"], ["आउनु", "जानु"]], ["Act out each word.", "हरेक शब्दको अभिनय गर।"], { d: 2 }),
      ] },
    ],
  },
  {
    key: "c2-english-plural", grade: 2, subject: "english", unit: ["Words around me", "मेरा वरिपरिका शब्द"], name: ["One and many", "एक र धेरै"],
    objectives: [["Use simple plural words", "सजिला बहुवचन शब्द प्रयोग गर्न"]],
    lesson: [
      slide(pic("dog", 1), "One dog."), slide(pic("dog", 3), "Three dogs. We add s."), slide(pic("bus", 2), "One bus, two buses. Here we add es."),
    ],
    activities: [
      { name: ["One or many?", "एक कि धेरै?"], questions: [
        ask(["What do you see?", "के देख्यौ?"], ["cats", "cat"], ["Is there one, or more than one?", "एउटा छ कि धेरै?"], { v: pic("cat", 3) }),
        ask(["What do you see?", "के देख्यौ?"], ["a book", "books"], ["Count them.", "गनेर हेर।"], { v: pic("book") }),
        ask(["One bus, two ...", "One bus, two ..."], ["buses", "bus", "buss"], ["After s we add es.", "s पछि es थपिन्छ।"], { d: 2, v: pic("bus", 2) }),
        ask(["Which is right?", "कुन सही हो?"], ["two eggs", "two egg", "one eggs"], ["Two is more than one.", "दुई भनेको एकभन्दा धेरै हो।"], { d: 2 }),
      ] },
      { name: ["Match one and many", "एक र धेरै मिलाऊ"], questions: [
        match(["Match one to many.", "एक र धेरै मिलाऊ।"], [["bird", "birds"], ["ball", "balls"], ["tree", "trees"]], ["Find the same word with s.", "s थपिएको उही शब्द खोज।"]),
        match(["Match the words to the picture.", "शब्द र चित्र मिलाऊ।"], [["a flower", pic("flower")], ["two flowers", pic("flower", 2)], ["three leaves", pic("leaf", 3)]], ["Count the things.", "वस्तु गन।"], { d: 2 }),
      ] },
    ],
  },
  {
    key: "c2-serofero-clean", grade: 2, subject: "serofero", unit: ["Healthy habits", "स्वस्थ बानी"], name: ["Clean and healthy", "सफा र स्वस्थ"],
    objectives: [["Follow daily habits that keep us clean and healthy", "सफा र स्वस्थ रहने दैनिक बानी अपनाउन"]],
    lesson: [
      slide(row("soap", "hand"), ["Wash your hands with soap before you eat.", "खाना खानुअघि साबुनपानीले हात धोऔँ।"]),
      slide(pic("brush"), ["Brush your teeth in the morning and at night.", "बिहान र बेलुका दाँत माझौँ।"]),
      slide(row("banana", "milk", "rice"), ["Good food helps us grow.", "पोसिलो खानाले हामीलाई बढ्न मद्दत गर्छ।"]),
    ],
    activities: [
      { name: ["Good habits", "राम्रो बानी"], questions: [
        ask(["What should we do before eating?", "खाना खानुअघि के गर्नुपर्छ?"], [["Wash our hands", "हात धुने"], ["Play in mud", "माटोमा खेल्ने"], ["Go to sleep", "सुत्ने"]], ["Germs can sit on our hands.", "हातमा कीटाणु हुन सक्छन्।"], { v: pic("rice") }),
        ask(["What do we clean our teeth with?", "दाँत केले सफा गर्छौँ?"], [pic("brush"), pic("pencil"), pic("cup")], ["We use it every morning.", "बिहानै चलाउँछौँ।"]),
        ask(["Where should rubbish go?", "फोहोर कहाँ फाल्नुपर्छ?"], [["In the bin", "डस्टबिनमा"], ["In the river", "खोलामा"], ["On the road", "बाटोमा"]], ["It keeps our village and town clean.", "यसो गर्दा गाउँ र सहर सफा रहन्छ।"]),
        ask(["What should we do when we cough?", "खोक्दा के गर्नुपर्छ?"], [["Cover our mouth", "मुख छोप्ने"], ["Cough on friends", "साथीतिर खोक्ने"], ["Shout", "कराउने"]], ["Keep germs away from others.", "कीटाणु अरूलाई नसरोस्।"], { d: 2 }),
      ] },
      { name: ["Step by step", "एक-एक गरी"], questions: [
        order(["How do we wash our hands?", "हात कसरी धुने?"], [["Wet hands", "हात भिजाउने"], ["Rub with soap", "साबुन दल्ने"], ["Rinse with water", "पानीले पखाल्ने"], ["Dry hands", "हात सुकाउने"]], ["Soap needs water first.", "साबुन लगाउनुअघि पानी चाहिन्छ।"]),
        order(["Put the school morning in order.", "विद्यालय जाने बिहानको क्रम मिलाऊ।"], [["Wake up", "उठ्ने"], ["Eat a meal", "खाना खाने"], ["Walk to school", "विद्यालय जाने"]], ["What do you do first in the morning?", "बिहान पहिले के गर्छौ?"], { d: 2 }),
      ] },
    ],
  },
];
