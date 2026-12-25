import { ask, big, grid, match, order, pic, row, slide, type TopicSeed } from "./dsl";

export const class5: TopicSeed[] = [
  {
    key: "c5-maths-area", grade: 5, subject: "maths", unit: ["Measurement", "नाप"], name: ["Perimeter and area", "परिमिति र क्षेत्रफल"], requires: ["c3-maths-multiply"],
    objectives: [["Find the perimeter of rectangles", "आयतको परिमिति निकाल्न"], ["Find the area of rectangles", "आयतको क्षेत्रफल निकाल्न"]],
    lesson: [
      slide(grid(4, 3), ["A garden is 4 m long and 3 m wide.", "एउटा बगैँचा ४ मि. लामो र ३ मि. चौडा छ।"]),
      slide(big("4 + 3 + 4 + 3 = 14 m"), ["Perimeter: walk all the way round. 14 m.", "परिमिति: वरिपरि एक फन्को। १४ मि.।"]),
      slide(big("4 × 3 = 12 m²"), ["Area: the squares inside. 4 × 3 = 12 square metres.", "क्षेत्रफल: भित्रका वर्ग। ४ × ३ = १२ वर्ग मि.।"]),
    ],
    activities: [
      { name: ["Count the squares", "वर्ग गन"], questions: [
        ask(["How many squares are inside?", "भित्र कति वर्ग छन्?"], ["10", "7", "14"], ["2 rows with 5 in each.", "२ लहर, हरेकमा ५।"], { v: grid(5, 2), o: 1 }),
        ask(["What is the area? (each square is 1 cm²)", "क्षेत्रफल कति हो? (हरेक वर्ग १ वर्ग से.मि.)"], ["12", "14", "7"], ["Multiply length by width.", "लम्बाइलाई चौडाइले गुणन गर।"], { v: grid(4, 3), o: 1 }),
        ask(["What is the area? (each square is 1 cm²)", "क्षेत्रफल कति हो? (हरेक वर्ग १ वर्ग से.मि.)"], ["24", "20", "10"], ["6 in each row, 4 rows.", "हरेक लहरमा ६, जम्मा ४ लहर।"], { v: grid(6, 4), o: 1, d: 2 }),
        ask(["A room is 8 m by 5 m. What is its area?", "कोठा ८ मि. लामो र ५ मि. चौडा छ। क्षेत्रफल कति?"], ["40 m²", "26 m²", "13 m²"], ["Area is length × width.", "क्षेत्रफल = लम्बाइ × चौडाइ।"], { o: 1, d: 2 }),
        ask(["Area is 18 cm² and length is 6 cm. What is the width?", "क्षेत्रफल १८ वर्ग से.मि. र लम्बाइ ६ से.मि. छ। चौडाइ कति?"], ["3 cm", "12 cm", "24 cm"], ["6 times what makes 18?", "६ लाई कतिले गुणन गर्दा १८ हुन्छ?"], { o: 1, d: 3 }),
      ] },
      { name: ["Walk around", "वरिपरि हिँड"], questions: [
        ask(["What is the perimeter? (each side of a square is 1 cm)", "परिमिति कति हो? (हरेक वर्गको भुजा १ से.मि.)"], ["10 cm", "6 cm", "5 cm"], ["Add all four sides: 3 + 2 + 3 + 2.", "चारै भुजा जोड: ३ + २ + ३ + २।"], { v: grid(3, 2) }),
        ask(["A square has sides of 5 cm. What is its perimeter?", "वर्गको भुजा ५ से.मि. छ। परिमिति कति?"], ["20 cm", "25 cm", "10 cm"], ["A square has 4 equal sides.", "वर्गका ४ भुजा बराबर हुन्छन्।"], { d: 2 }),
        ask(["A field is 10 m by 6 m. How much fence goes all the way round?", "खेत १० मि. लामो र ६ मि. चौडा छ। वरिपरि बार लगाउन कति चाहिन्छ?"], ["32 m", "60 m", "16 m"], ["Going round means perimeter.", "वरिपरि भनेको परिमिति हो।"], { d: 2 }),
        ask(["You want to paint a wall. What do you need to find?", "भित्तामा रङ लगाउन के निकाल्नुपर्छ?"], [["Area", "क्षेत्रफल"], ["Perimeter", "परिमिति"]], ["Paint covers the whole surface.", "रङले पूरै सतह ढाक्छ।"], { o: 1, d: 2 }),
        ask(["Perimeter is 14 cm and length is 4 cm. What is the width?", "परिमिति १४ से.मि. र लम्बाइ ४ से.मि. छ। चौडाइ कति?"], ["3 cm", "10 cm", "6 cm"], ["Half the perimeter is length + width.", "परिमितिको आधा = लम्बाइ + चौडाइ।"], { d: 3 }),
      ] },
      { name: ["Shape pairs", "आकृतिका जोडी"], questions: [
        match(["Match the shape to its area.", "आकृति र क्षेत्रफल मिलाऊ।"], [[grid(3, 3), "9"], [grid(4, 2), "8"], [grid(5, 3), "15"]], ["Rows times squares in a row.", "लहर × हरेक लहरका वर्ग।"], { o: 1 }),
        match(["Match the sides to the perimeter.", "भुजा र परिमिति मिलाऊ।"], [["2 cm, 3 cm", "10 cm"], ["4 cm, 5 cm", "18 cm"], ["6 cm, 1 cm", "14 cm"]], ["Add the two sides, then double.", "दुई भुजा जोडेर दोब्बर गर।"], { d: 2 }),
      ] },
      { name: ["Small to large", "सानोदेखि ठुलो"], questions: [
        order(["Smallest area to biggest.", "सानोदेखि ठुलो क्षेत्रफल।"], [grid(2, 1), grid(2, 2), grid(3, 2), grid(4, 3)], ["Count the squares inside.", "भित्रका वर्ग गन।"], { o: 1 }),
        order(["Smallest area to biggest.", "सानोदेखि ठुलो क्षेत्रफल।"], ["2 × 5", "3 × 4", "4 × 5", "5 × 6"], ["Multiply each pair.", "हरेक जोडी गुणन गर।"], { o: 1, d: 2 }),
        order(["How do we find a perimeter?", "परिमिति कसरी निकाल्ने?"], [["Measure the length and width", "लम्बाइ र चौडाइ नाप्ने"], ["Add them", "दुवै जोड्ने"], ["Multiply by 2", "२ ले गुणन गर्ने"]], ["You need the sides first.", "पहिले भुजा थाहा हुनुपर्छ।"], { d: 2 }),
      ] },
    ],
  },
  {
    key: "c5-science-water", grade: 5, subject: "science", unit: ["Our Earth", "हाम्रो पृथ्वी"], name: ["The water cycle", "जलचक्र"],
    objectives: [["Explain how water moves in the water cycle", "जलचक्रमा पानी कसरी घुम्छ बताउन"]],
    lesson: [
      slide(pic("sun"), ["The sun warms rivers and lakes. Water rises as vapour.", "घामले नदी र ताल तताउँछ। पानी बाफ बनेर माथि जान्छ।"]),
      slide(pic("cloud"), ["High up it cools and makes clouds.", "माथि चिसिएर बादल बन्छ।"]),
      slide(pic("rain"), ["The drops fall as rain, and flow back to the rivers.", "थोपाहरू वर्षा भई झर्छन् र फेरि नदीमा पुग्छन्।"]),
    ],
    activities: [
      { name: ["Water quiz", "पानीका प्रश्न"], questions: [
        ask(["What warms the water so it rises?", "पानीलाई तताएर माथि पठाउने के हो?"], [pic("sun"), pic("moon"), pic("cloud")], ["We feel its heat in the day.", "दिनमा यसको तातो लाग्छ।"]),
        ask(["What is water vapour turning into water drops called?", "बाफ चिसिएर पानीका थोपा बन्नुलाई के भनिन्छ?"], [["Condensation", "सङ्घनन"], ["Evaporation", "वाष्पीकरण"], ["Rainfall", "वर्षा"]], ["It happens when vapour cools.", "बाफ चिसिँदा यो हुन्छ।"], { d: 2 }),
        ask(["Wet clothes dry in the sun. Why?", "भिजेका लुगा घाममा किन सुक्छन्?"], [["Water evaporates", "पानी बाफ बनेर उड्छ"], ["Water freezes", "पानी जम्छ"], ["Clothes drink it", "लुगाले पिउँछ"]], ["The water goes into the air.", "पानी हावामा जान्छ।"], { v: pic("sun"), d: 2 }),
        ask(["What are clouds mostly made of?", "बादल प्रायः केले बनेको हुन्छ?"], [["Tiny water drops", "पानीका साना थोपा"], ["Smoke", "धुवाँ"], ["Cotton", "कपास"]], ["Rain comes from them.", "यसैबाट पानी पर्छ।"], { v: pic("cloud") }),
      ] },
      { name: ["Match the step", "चरण मिलाऊ"], questions: [match(["Match each step to its meaning.", "चरण र अर्थ मिलाऊ।"], [[["Evaporation", "वाष्पीकरण"], ["Water becomes vapour", "पानी बाफ बन्छ"]], [["Condensation", "सङ्घनन"], ["Vapour becomes drops", "बाफ थोपा बन्छ"]], [["Rainfall", "वर्षा"], ["Drops fall down", "थोपा तल झर्छ"]]], ["Follow the water on its journey.", "पानीको यात्रा पछ्याऊ।"], { d: 2 })] },
      { name: ["Water's journey", "पानीको यात्रा"], questions: [order(["Put the water cycle in order.", "जलचक्र क्रमले मिलाऊ।"], [["The sun warms the water", "घामले पानी तताउँछ"], ["Vapour rises", "बाफ माथि जान्छ"], ["Clouds form", "बादल बन्छ"], ["Rain falls", "पानी पर्छ"]], ["It starts with heat.", "यो तापबाट सुरु हुन्छ।"])] },
    ],
  },
  {
    key: "c5-nepali-tense", grade: 5, subject: "nepali", unit: ["Grammar", "व्याकरण"], name: ["Past, present, future", "क्रियाको काल"],
    objectives: [["Recognise the tense of a sentence", "वाक्यको काल पहिचान गर्न"]],
    lesson: [
      slide(big("म खान्छु।"), ["Present: it happens now or every day.", "वर्तमान काल: अहिले वा सधैँ हुने काम।"]),
      slide(big("मैले खाएँ।"), ["Past: it already happened.", "भूत काल: भइसकेको काम।"]),
      slide(big("म खानेछु।"), ["Future: it will happen later.", "भविष्यत् काल: पछि हुने काम।"]),
    ],
    activities: [
      { name: ["Which tense?", "कुन काल?"], questions: [
        ask(["Tense of 'म भोलि पोखरा जानेछु।'?", "'म भोलि पोखरा जानेछु।' कुन काल हो?"], ["भविष्यत्", "भूत", "वर्तमान"], ["Look at 'भोलि'.", "'भोलि' शब्द हेर।"]),
        ask(["Tense of 'हामीले हिजो खेल्यौँ।'?", "'हामीले हिजो खेल्यौँ।' कुन काल हो?"], ["भूत", "वर्तमान", "भविष्यत्"], ["Look at 'हिजो'.", "'हिजो' शब्द हेर।"]),
        ask(["Choose the present tense.", "वर्तमान कालको वाक्य रोज।"], ["ऊ किताब पढ्छ।", "उसले किताब पढ्यो।", "ऊ किताब पढ्नेछ।"], ["It happens every day.", "सधैँ हुने काम हो।"], { v: pic("book"), d: 2 }),
        ask(["Fill in: 'सीताले हिजो गीत ___।'", "खाली ठाउँ भर: 'सीताले हिजो गीत ___।'"], ["गाइन्", "गाउँछिन्", "गाउनेछिन्"], ["'हिजो' means it is over.", "'हिजो' भनेको भइसकेको हो।"], { d: 2 }),
      ] },
      { name: ["Time pairs", "कालका जोडी"], questions: [
        match(["Match the word to the tense.", "शब्द र काल मिलाऊ।"], [["हिजो", "भूत"], ["अहिले", "वर्तमान"], ["भोलि", "भविष्यत्"]], ["Which one has already gone?", "बितिसकेको कुन हो?"]),
        match(["Match the verb to the tense.", "क्रिया र काल मिलाऊ।"], [["लेख्यो", "भूत"], ["लेख्छ", "वर्तमान"], ["लेख्नेछ", "भविष्यत्"]], ["Say 'भोलि' before each one.", "हरेक अगाडि 'भोलि' भनेर हेर।"], { d: 2 }),
      ] },
    ],
  },
  {
    key: "c5-english-compare", grade: 5, subject: "english", unit: ["Describing things", "वर्णन गर्ने"], name: ["Comparing", "तुलना"],
    objectives: [["Compare things with -er and -est", "-er र -est ले तुलना गर्न"]],
    lesson: [
      slide(row("tree", "flower"), "The tree is taller than the flower."),
      slide(big("tall · taller · tallest"), "Two things: add er. Three or more: the ... est."),
      slide(pic("mountain"), "Sagarmatha is the highest mountain in the world."),
    ],
    activities: [
      { name: ["Choose the word", "शब्द रोज"], questions: [
        ask(["A bus is ___ than a ball.", "A bus is ___ than a ball."], ["bigger", "big", "biggest"], ["We compare two things.", "दुई वस्तु तुलना गरिएको छ।"], { v: row("bus", "ball") }),
        ask(["Sagarmatha is the ___ mountain.", "Sagarmatha is the ___ mountain."], ["highest", "higher", "high"], ["Look at 'the'.", "'the' हेर।"], { v: pic("mountain") }),
        ask(["My bag is ___ than yours.", "My bag is ___ than yours."], ["heavier", "heavyer", "heaviest"], ["Change y to i, then add er.", "y लाई i बनाएर er थप।"], { d: 2 }),
        ask(["This mango is ___ than that one.", "This mango is ___ than that one."], ["better", "gooder", "best"], ["Good is a special word.", "Good विशेष शब्द हो।"], { v: pic("mango"), d: 3 }),
      ] },
      { name: ["Word pairs", "शब्दका जोडी"], questions: [match(["Match the words.", "शब्द मिलाऊ।"], [["small", "smaller"], ["hot", "hotter"], ["happy", "happier"], ["good", "better"]], ["Look at how each word begins.", "शब्दको सुरु हेर।"], { d: 2 })] },
      { name: ["Word steps", "शब्दका खुड्किला"], questions: [order(["Put the words in order, least to most.", "कमदेखि बढी क्रम मिलाऊ।"], ["long", "longer", "longest"], ["est means the most.", "est ले सबैभन्दा बढी जनाउँछ।"])] },
    ],
  },
  {
    key: "c5-social-community", grade: 5, subject: "social", unit: ["Living together", "मिलेर बस्ने"], name: ["Rights and duties", "अधिकार र कर्तव्य"],
    objectives: [["Give examples of children's rights and duties", "बालअधिकार र कर्तव्यका उदाहरण दिन"]],
    lesson: [
      slide(pic("book"), ["Every child has the right to go to school.", "हरेक बालबालिकालाई विद्यालय जान पाउने अधिकार छ।"]),
      slide(pic("hand"), ["We also have duties, such as helping and sharing.", "सघाउने र बाँड्ने जस्ता कर्तव्य पनि हुन्छन्।"]),
      slide(pic("house"), ["Rights and duties together make a good community.", "अधिकार र कर्तव्य मिलेर राम्रो समाज बन्छ।"]),
    ],
    activities: [
      { name: ["Right or duty?", "अधिकार कि कर्तव्य?"], questions: [
        ask(["Which one is a right of every child?", "हरेक बालबालिकाको अधिकार कुन हो?"], [["To learn", "शिक्षा पाउने"], ["To hurt others", "अरूलाई दुख दिने"], ["To break things", "सामान फुटाउने"]], ["It happens at school.", "यो विद्यालयमा हुन्छ।"], { v: pic("book") }),
        ask(["Which one is a duty?", "कर्तव्य कुन हो?"], [["Keeping the classroom clean", "कक्षा सफा राख्ने"], ["Getting health care", "उपचार पाउने"], ["Having a name", "नाम पाउने"]], ["A duty is something we do for others.", "अरूका लागि गर्ने काम कर्तव्य हो।"], { d: 2 }),
        ask(["A friend is treated badly because of their family. What should we do?", "परिवारका कारण साथीलाई हेपिएको छ। के गर्नुपर्छ?"], [["Stand by them and tell a teacher", "साथ दिने र शिक्षकलाई भन्ने"], ["Join in", "आफू पनि हेप्ने"], ["Laugh", "हाँस्ने"]], ["Everyone deserves equal respect.", "सबैले समान सम्मान पाउनुपर्छ।"], { d: 2 }),
        ask(["When is a class election fair?", "कक्षाको चुनाव कहिले निष्पक्ष हुन्छ?"], [["When everyone can vote freely", "सबैले आफूखुसी मत दिन पाउँदा"], ["When only friends vote", "साथीले मात्र मत दिँदा"], ["When one person decides", "एक जनाले मात्र निर्णय गर्दा"]], ["Every voice counts.", "हरेकको आवाज महत्त्वपूर्ण हुन्छ।"], { d: 3 }),
      ] },
      { name: ["Helpers around us", "हाम्रा सहयोगी"], questions: [
        match(["Who does what?", "कसले के गर्छ?"], [[["Teacher", "शिक्षक"], ["Teaches", "पढाउने"]], [["Farmer", "किसान"], ["Grows food", "अन्न उब्जाउने"]], [["Nurse", "नर्स"], ["Cares for the sick", "बिरामीको हेरचाह गर्ने"]]], ["Think of who you have met.", "तिमीले भेटेका मानिस सम्झ।"]),
        match(["Match the right to the example.", "अधिकार र उदाहरण मिलाऊ।"], [[["Education", "शिक्षा"], ["Going to school", "विद्यालय जाने"]], [["Health", "स्वास्थ्य"], ["Getting vaccines", "खोप पाउने"]], [["Play", "खेल"], ["Time to play", "खेल्ने समय पाउने"]]], ["Read both sides first.", "पहिले दुवैतिर पढ।"], { d: 2 }),
      ] },
    ],
  },
  {
    key: "c5-health-safety", grade: 5, subject: "health", unit: ["Safety", "सुरक्षा"], name: ["Safe on the road and at home", "बाटो र घरमा सुरक्षा"],
    objectives: [["Choose safe actions in everyday situations", "दैनिक अवस्थामा सुरक्षित काम रोज्न"]],
    lesson: [
      slide(pic("bus"), ["Stop, look both ways, and use the zebra crossing.", "रोकिऔँ, दुवैतिर हेरौँ र जेब्राक्रसिङबाट बाटो काटौँ।"]),
      slide(pic("hand"), ["For a small cut: wash with clean water and cover it.", "सानो घाउ भए सफा पानीले धोएर छोपौँ।"]),
      slide(pic("house"), ["In an earthquake: drop, cover and hold on.", "भुइँचालो आउँदा: घुँडा टेकौँ, ओत लागौँ र समातौँ।"]),
    ],
    activities: [
      { name: ["What is safe?", "सुरक्षित के हो?"], questions: [
        ask(["Where should you cross a busy road?", "व्यस्त सडक कहाँबाट काट्नुपर्छ?"], [["At the zebra crossing", "जेब्राक्रसिङबाट"], ["Between parked cars", "रोकिएका गाडीबीचबाट"], ["Anywhere, running", "जहाँबाट पनि दौडेर"]], ["Look for the white stripes.", "सेता धर्का खोज।"], { v: pic("bus") }),
        ask(["The ground shakes and you are in class. What do you do first?", "कक्षामा हुँदा भुइँचालो आयो। पहिले के गर्ने?"], [["Drop and get under a desk", "घुँडा टेकेर बेन्चमुनि ओत लाग्ने"], ["Run down the stairs", "भर्‍याङबाट दौडने"], ["Jump from the window", "झ्यालबाट हाम फाल्ने"]], ["Protect your head first.", "पहिले टाउको जोगाऊ।"], { d: 2 }),
        ask(["What should you do with a small cut first?", "सानो घाउ लाग्दा पहिले के गर्ने?"], [["Wash it with clean water", "सफा पानीले धुने"], ["Put mud on it", "माटो लगाउने"], ["Hide it", "लुकाउने"]], ["Keep germs out.", "कीटाणु पस्न नदिने।"]),
        ask(["You see a loose electric wire. What do you do?", "झुन्डिएको बिजुलीको तार देख्यौ। के गर्ने?"], [["Stay away and tell an adult", "टाढै बसेर ठुलालाई भन्ने"], ["Touch it", "छुने"], ["Pour water on it", "पानी हाल्ने"]], ["Electricity can hurt you badly.", "बिजुली धेरै खतरनाक हुन्छ।"], { d: 2 }),
      ] },
      { name: ["Safe steps", "सुरक्षित चरण"], questions: [
        order(["How do you cross the road?", "बाटो कसरी काट्ने?"], [["Stop at the edge", "छेउमा रोकिने"], ["Look both ways", "दुवैतिर हेर्ने"], ["Wait until it is clear", "गाडी नआउन्जेल पर्खने"], ["Walk across", "हिँडेर काट्ने"]], ["Never start by walking.", "हिँडिहाल्नु हुँदैन।"]),
        order(["Care for a small cut.", "सानो घाउको हेरचाह।"], [["Wash the cut", "घाउ धुने"], ["Dry it gently", "बिस्तारै सुकाउने"], ["Cover it", "छोप्ने"]], ["Clean it before covering.", "छोप्नुअघि सफा गर।"], { d: 2 }),
      ] },
    ],
  },
];
