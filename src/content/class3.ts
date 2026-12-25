import { ask, big, groups, match, order, pic, row, slide, type TopicSeed } from "./dsl";

export const class3: TopicSeed[] = [
  {
    key: "c3-maths-multiply", grade: 3, subject: "maths", unit: ["Multiplication", "गुणन"], name: ["Equal groups", "बराबर समूह"], requires: ["c2-maths-place"],
    objectives: [["See multiplication as equal groups", "गुणनलाई बराबर समूहका रूपमा बुझ्न"], ["Recall multiplication facts for 2, 3, 4, 5 and 10", "२, ३, ४, ५ र १० को गुणन तालिका प्रयोग गर्न"]],
    lesson: [
      slide(groups("apple", 3, 2), ["3 groups with 2 apples in each.", "३ समूह, हरेकमा २ स्याउ।"]),
      slide(big("2 + 2 + 2 = 6"), ["Add the groups: 2 + 2 + 2 = 6.", "समूह जोडौँ: २ + २ + २ = ६।"]),
      slide(big("3 × 2 = 6"), ["The short way: 3 times 2 is 6.", "छोटो तरिका: ३ गुणा २ बराबर ६।"]),
    ],
    activities: [
      { name: ["Count the groups", "समूह गन"], questions: [
        ask(["How many mangoes altogether?", "जम्मा कति आँप छन्?"], ["6", "5", "8"], ["Add 3 and 3.", "३ र ३ जोड।"], { v: groups("mango", 2, 3) }),
        ask(["Which matches the picture?", "चित्रसँग कुन मिल्छ?"], ["4 × 2", "4 + 2", "2 × 2"], ["Count the groups, then how many are in each.", "समूह गन, अनि हरेकमा कति छन् गन।"], { v: groups("ball", 4, 2) }),
        ask(["How many eggs altogether?", "जम्मा कति अण्डा छन्?"], ["15", "8", "12"], ["Count in fives: 5, 10, ...", "पाँचका दरले गन: ५, १०, ..."], { v: groups("egg", 3, 5), d: 2 }),
        ask(["5 + 5 + 5 + 5 is the same as...", "५ + ५ + ५ + ५ भनेको..."], ["4 × 5", "5 × 5", "4 + 5"], ["How many fives are there?", "कति वटा ५ छन्?"], { d: 2 }),
        ask(["2 cows have how many legs altogether?", "२ वटा गाईका जम्मा कति खुट्टा हुन्छन्?"], ["8", "4", "6"], ["One cow has 4 legs.", "एउटा गाईका ४ खुट्टा हुन्छन्।"], { v: pic("cow", 2), d: 2 }),
      ] },
      { name: ["Times tables", "गुणन तालिका"], questions: [
        ask("2 × 6 = ?", ["12", "8", "26"], ["It is 6 + 6.", "यो ६ + ६ हो।"], { o: 1 }),
        ask("3 × 4 = ?", ["12", "7", "9"], ["Count in fours: 4, 8, ...", "चारका दरले गन: ४, ८, ..."], { o: 1 }),
        ask("5 × 7 = ?", ["35", "30", "12"], ["5 × 6 is 30. Add one more 5.", "५ × ६ = ३०। अझै एउटा ५ थप।"], { o: 1, d: 2 }),
        ask("10 × 9 = ?", ["90", "19", "100"], ["Nine tens.", "नौ वटा दश।"], { o: 1, d: 2 }),
        ask("4 × ? = 20", ["5", "4", "16"], ["Count in fours until you reach 20.", "२० नपुगेसम्म चारका दरले गन।"], { o: 1, d: 3 }),
      ] },
      { name: ["Fact pairs", "गुणनका जोडी"], questions: [
        match(["Match the groups to the total.", "समूह र जम्मा मिलाऊ।"], [[groups("star", 2, 2), "4"], [groups("star", 2, 4), "8"], [groups("star", 3, 3), "9"]], ["Count the stars in each group.", "हरेक समूहका तारा गन।"]),
        match(["Match each fact to its answer.", "गुणन र उत्तर मिलाऊ।"], [["2 × 5", "10"], ["3 × 5", "15"], ["4 × 5", "20"], ["5 × 5", "25"]], ["Count in fives.", "पाँचका दरले गन।"], { o: 1, d: 2 }),
        match(["Match the same answers.", "उत्तर उस्तै हुने मिलाऊ।"], [["2 × 6", "3 × 4"], ["2 × 10", "4 × 5"], ["3 × 10", "5 × 6"]], ["Work out both sides.", "दुवैतिर हिसाब गर।"], { o: 1, d: 3 }),
      ] },
      { name: ["Skip counting", "फड्किँदै गन्ने"], questions: [
        order(["Count in threes.", "तीनका दरले गन।"], ["3", "6", "9", "12"], ["Add 3 each time.", "हरेक पटक ३ थप।"], { o: 1 }),
        order(["Smallest answer to biggest.", "सानो उत्तरदेखि ठुलो उत्तर।"], ["2 × 3", "2 × 4", "3 × 5", "4 × 10"], ["Work out each one first.", "पहिले हरेकको हिसाब गर।"], { o: 1, d: 3 }),
      ] },
    ],
  },
  {
    key: "c3-nepali-vachan", grade: 3, subject: "nepali", unit: ["Grammar", "व्याकरण"], name: ["One and many", "एकवचन र बहुवचन"],
    objectives: [["Tell singular and plural words apart", "एकवचन र बहुवचन छुट्याउन"]],
    lesson: [
      slide(pic("book"), ["Kitaab: one book.", "एउटा किताब। यो एकवचन हो।"]),
      slide(pic("book", 3), ["Kitaabharu: many books.", "धेरै किताबहरू। यो बहुवचन हो।"]),
      slide(big("फूल + हरू = फूलहरू"), ["Add 'haru' to mean many.", "'हरू' थपेपछि बहुवचन बन्छ।"]),
    ],
    activities: [
      { name: ["One or many?", "एक कि धेरै?"], questions: [
        ask(["Which word means many?", "बहुवचन कुन हो?"], ["रुखहरू", "रुख", "पात"], ["Look for 'हरू'.", "'हरू' भएको खोज।"]),
        ask(["What is the plural of 'चरो'?", "'चरो' को बहुवचन कुन हो?"], ["चराहरू", "चरो", "चरी"], ["'चरो' changes to 'चरा' first.", "पहिले 'चरो' बदलिएर 'चरा' हुन्छ।"], { v: pic("bird", 3), d: 2 }),
        ask(["What is the singular of 'केटाहरू'?", "'केटाहरू' को एकवचन कुन हो?"], ["केटो", "केटी", "केटीहरू"], ["Think of only one boy.", "एउटा मात्र सम्झ।"], { d: 2 }),
        ask(["Which sentence is right?", "कुन वाक्य सही हो?"], ["फूलहरू फुले।", "फूलहरू फुल्यो।"], ["Many flowers need a plural verb.", "धेरै भए क्रिया पनि बहुवचनमा हुन्छ।"], { d: 3, v: pic("flower", 4) }),
      ] },
      { name: ["Pair them", "जोडी मिलाऊ"], questions: [
        match(["Match singular to plural.", "एकवचन र बहुवचन मिलाऊ।"], [["घर", "घरहरू"], ["कुकुर", "कुकुरहरू"], ["किताब", "किताबहरू"]], ["Find the same word with 'हरू'.", "'हरू' थपिएको उही शब्द खोज।"]),
        match(["Match singular to plural.", "एकवचन र बहुवचन मिलाऊ।"], [["म", "हामी"], ["ऊ", "उनीहरू"], ["यो", "यी"]], ["Use each one in a sentence.", "हरेकलाई वाक्यमा प्रयोग गर।"], { d: 2 }),
      ] },
    ],
  },
  {
    key: "c3-english-days", grade: 3, subject: "english", unit: ["Time and days", "समय र दिन"], name: ["Days of the week", "हप्ताका दिन"],
    objectives: [["Name the days of the week in order", "हप्ताका दिन क्रमैले भन्न"]],
    lesson: [
      slide(pic("sun"), "A week has seven days. Sunday is the first day here."),
      slide(big("Sun · Mon · Tue"), "Sunday, Monday, Tuesday..."),
      slide(big("Wed · Thu · Fri · Sat"), "...Wednesday, Thursday, Friday, Saturday!"),
    ],
    activities: [
      { name: ["Which day?", "कुन दिन?"], questions: [
        ask(["Which day comes after Monday?", "Monday पछि कुन दिन आउँछ?"], ["Tuesday", "Sunday", "Friday"], ["Say: Sunday, Monday, ...", "भन: Sunday, Monday, ..."]),
        ask(["Which day comes before Friday?", "Friday अघि कुन दिन आउँछ?"], ["Thursday", "Saturday", "Monday"], ["It begins with Th.", "यो Th बाट सुरु हुन्छ।"], { d: 2 }),
        ask(["How many days are in a week?", "एक हप्तामा कति दिन हुन्छन्?"], ["seven", "five", "ten"], ["Count them on your fingers.", "औँलामा गन।"]),
        ask(["If today is Saturday, tomorrow is...", "आज Saturday भए भोलि..."], ["Sunday", "Friday", "Monday"], ["A new week starts.", "नयाँ हप्ता सुरु हुन्छ।"], { d: 2 }),
      ] },
      { name: ["Day names", "दिनका नाम"], questions: [match(["Match English and Nepali.", "अङ्ग्रेजी र नेपाली मिलाऊ।"], [["Sunday", "आइतबार"], ["Tuesday", "मङ्गलबार"], ["Friday", "शुक्रबार"], ["Saturday", "शनिबार"]], ["Saturday is the weekly holiday.", "Saturday मा बिदा हुन्छ।"], { d: 2 })] },
      { name: ["Week train", "हप्ताको रेल"], questions: [order(["Put the days in order.", "दिन क्रमले मिलाऊ।"], ["Sunday", "Monday", "Tuesday", "Wednesday"], ["Start the week with Sunday.", "Sunday बाट सुरु गर।"]), order(["Put the days in order.", "दिन क्रमले मिलाऊ।"], ["Wednesday", "Thursday", "Friday", "Saturday"], ["Saturday comes last.", "Saturday अन्तिममा आउँछ।"], { d: 2 })] },
    ],
  },
  {
    key: "c3-serofero-living", grade: 3, subject: "serofero", unit: ["Plants and animals", "बोटबिरुवा र जनावर"], name: ["Plants around us", "हाम्रा वरिपरिका बिरुवा"],
    objectives: [["Describe what plants need and how they grow", "बिरुवालाई चाहिने कुरा र वृद्धि बताउन"]],
    lesson: [
      slide(pic("seed"), ["A seed sleeps in the soil.", "बिउ माटोमुनि सुतेको हुन्छ।"]),
      slide(row("sun", "rain", "sprout"), ["Water and warmth wake it up. A sprout grows!", "पानी र न्यानोले बिउ उम्रिन्छ। टुसा आयो!"]),
      slide(pic("tree"), ["With sunlight, air and water it becomes a big plant.", "घाम, हावा र पानी पाएर ठुलो बिरुवा बन्छ।"]),
    ],
    activities: [
      { name: ["Plant questions", "बिरुवाका प्रश्न"], questions: [
        ask(["What does a plant grow from?", "बिरुवा केबाट उम्रिन्छ?"], [pic("seed"), pic("ball"), pic("cup")], ["It is small and goes under the soil.", "यो सानो हुन्छ र माटोमुनि रोपिन्छ।"]),
        ask(["Which part is usually green and makes food?", "प्रायः हरियो हुने र खाना बनाउने भाग कुन हो?"], [pic("leaf"), pic("flower"), pic("seed")], ["Trees have very many of them.", "रुखमा यो धेरै हुन्छ।"], { d: 2 }),
        ask(["What do plants need?", "बिरुवालाई के चाहिन्छ?"], [["Water and sunlight", "पानी र घाम"], ["Only darkness", "अँध्यारो मात्र"], ["Sweets", "मिठाई"]], ["Think of a garden on a good day.", "बगैँचा सम्झ।"]),
        ask(["Which part holds the plant in the soil?", "बिरुवालाई माटोमा अड्याउने भाग कुन हो?"], [["Root", "जरा"], ["Flower", "फूल"], ["Leaf", "पात"]], ["It is hidden underground.", "यो जमिनमुनि लुकेको हुन्छ।"], { d: 2 }),
      ] },
      { name: ["How a plant grows", "बिरुवा कसरी बढ्छ"], questions: [
        order(["Put the plant's growth in order.", "बिरुवाको वृद्धि क्रमले मिलाऊ।"], [pic("seed"), pic("sprout"), pic("tree")], ["What goes into the soil first?", "माटोमा पहिले के रोपिन्छ?"]),
        order(["How do we plant a seed?", "बिउ कसरी रोप्ने?"], [["Dig the soil", "माटो खन्ने"], ["Put in the seed", "बिउ राख्ने"], ["Cover it with soil", "माटोले छोप्ने"], ["Give water", "पानी हाल्ने"]], ["You need a hole first.", "पहिले खाल्डो चाहिन्छ।"], { d: 2 }),
      ] },
    ],
  },
];
