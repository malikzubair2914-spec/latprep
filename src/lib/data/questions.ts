import type { Question, Difficulty } from '@/lib/types';
import { topics } from './curriculum';

/**
 * MCQ bank for the LAT.
 *
 * Format per entry (compact to keep the file readable):
 *   [ statement, [A, B, C, D], correctIndex(0-3), explanation, difficulty, topicSuffix? ]
 *
 * `topicSuffix` links a question to a curriculum topic (matched by slug suffix),
 * enabling topic-wise practice filters. Administrators can add more via CSV import.
 */

type Seed = [string, [string, string, string, string], 0 | 1 | 2 | 3, string, Difficulty, string?];

const bank: Record<string, Seed[]> = {
  'sub-eng': [
    ['Which word is the closest synonym of "abundant"?', ['Scarce', 'Plentiful', 'Hidden', 'Weak'], 1, '"Abundant" means existing in large quantities, i.e. plentiful.', 'easy', 'synonyms'],
    ['Which word is the antonym of "benevolent"?', ['Kind', 'Generous', 'Cruel', 'Noble'], 2, '"Benevolent" means kind and well-meaning; its opposite is cruel.', 'easy', 'antonyms'],
    ['Choose the correct preposition: "He has been living here ___ 2010."', ['for', 'since', 'from', 'at'], 1, 'Use "since" with a specific point in time (2010) in the present perfect continuous.', 'medium', 'prepositions'],
    ['Choose the correct form: "She ___ to school every day."', ['go', 'goes', 'going', 'gone'], 1, 'Third-person singular in the simple present takes "-es": she goes.', 'easy', 'tenses'],
    ['One-word substitution for "a person who loves books":', ['Bibliophile', 'Bibliographer', 'Philatelist', 'Numismatist'], 0, 'A bibliophile is a lover or collector of books.', 'medium', 'one-word-substitution'],
    ['One-word substitution for "a person who studies stars and planets":', ['Astrologer', 'Astronomer', 'Geologist', 'Botanist'], 1, 'An astronomer scientifically studies celestial objects.', 'easy', 'one-word-substitution'],
    ['Idiom: "To let the cat out of the bag" means:', ['To free an animal', 'To reveal a secret', 'To create confusion', 'To waste time'], 1, 'It means to disclose a secret, usually by accident.', 'medium', 'idioms-phrases'],
    ['Idiom: "Once in a blue moon" means:', ['Very rarely', 'Frequently', 'At night', 'Never'], 0, 'It describes something that happens extremely rarely.', 'easy', 'idioms-phrases'],
    ['Choose the correct passive voice: "She wrote a letter."', ['A letter is written by her', 'A letter was written by her', 'A letter has written', 'A letter were written by her'], 1, 'Past simple passive uses "was/were + past participle".', 'medium', 'active-passive-voice'],
    ['Convert to indirect speech: He said, "I am tired."', ['He said that he is tired', 'He said that he was tired', 'He says he was tired', 'He said I am tired'], 1, 'Present tense backshifts to past in reported speech: "am" → "was".', 'medium', 'direct-indirect-speech'],
    ['Choose the correct sentence:', ['He don\u2019t like tea', "He doesn't like tea", 'He not like tea', "He didn't liked tea"], 1, 'Third-person singular negative of "do" is "doesn\u2019t" + base verb.', 'easy', 'sentence-correction'],
    ['Which word is spelled correctly?', ['Occurence', 'Occurrence', 'Ocurrence', 'Occurance'], 1, 'The correct spelling doubles both "c" and "r": occurrence.', 'medium', 'sentence-correction'],
    ['In "Quickly he ran to the gate", "quickly" functions as a(n):', ['adjective', 'adverb', 'verb', 'noun'], 1, 'It modifies the verb "ran", so it is an adverb.', 'easy', 'parts-of-speech'],
    ['Choose the correct verb: "Each of the boys ___ present."', ['are', 'were', 'is', 'have'], 2, '"Each" is singular, so it takes the singular verb "is".', 'medium', 'subject-verb-agreement'],
    ['Which word is the closest synonym of "candid"?', ['Frank', 'Rude', 'Shy', 'Clever'], 0, '"Candid" means honest and straightforward, i.e. frank.', 'medium', 'synonyms'],
    ['Which word is the antonym of "transparent"?', ['Clear', 'Opaque', 'Visible', 'Open'], 1, '"Opaque" means not able to be seen through — the opposite of transparent.', 'medium', 'antonyms'],
    ['Which word is the closest synonym of "lucid"?', ['Confusing', 'Clear', 'Dark', 'Loud'], 1, '"Lucid" means expressed clearly and easy to understand.', 'medium', 'synonyms'],
    ['Which word is the antonym of "meticulous"?', ['Careful', 'Careless', 'Rapid', 'Lazy'], 1, 'Meticulous means extremely careful; the opposite is careless.', 'medium', 'antonyms'],
    ['Choose the correct preposition: "She is good ___ mathematics."', ['in', 'at', 'on', 'with'], 1, 'The fixed collocation is "good at" a subject or skill.', 'easy', 'prepositions'],
    ['Identify the correct tense: "By next year, he ___ his degree."', ['will complete', 'will have completed', 'completes', 'completed'], 1, 'Future perfect ("will have completed") marks completion before a future point.', 'hard', 'tenses'],
  ],
  'sub-gk': [
    ['What is the capital of Australia?', ['Sydney', 'Melbourne', 'Canberra', 'Perth'], 2, 'Canberra is the capital; Sydney and Melbourne are larger cities.', 'easy', 'countries-capitals'],
    ['Which is the largest ocean?', ['Atlantic', 'Indian', 'Arctic', 'Pacific'], 3, 'The Pacific Ocean is the largest and deepest ocean.', 'easy', 'continents-oceans'],
    ['Where is the headquarters of the United Nations?', ['Geneva', 'New York', 'Paris', 'Vienna'], 1, 'The UN Headquarters is in New York City, USA.', 'easy', 'united-nations'],
    ['In which year was the United Nations founded?', ['1919', '1945', '1948', '1950'], 1, 'The UN was founded on 24 October 1945.', 'medium', 'united-nations'],
    ['Where is the headquarters of the OIC?', ['Jeddah', 'Riyadh', 'Cairo', 'Istanbul'], 0, 'The Organisation of Islamic Cooperation is headquartered in Jeddah, Saudi Arabia.', 'medium', 'oic-saarc-asean'],
    ['Where is the secretariat of SAARC located?', ['Dhaka', 'Kathmandu', 'New Delhi', 'Colombo'], 1, 'SAARC\u2019s secretariat is in Kathmandu, Nepal.', 'medium', 'oic-saarc-asean'],
    ['What is the currency of Japan?', ['Yuan', 'Won', 'Yen', 'Ringgit'], 2, 'Japan uses the yen.', 'easy', 'countries-capitals'],
    ['Which river is generally regarded as the longest in the world?', ['Amazon', 'Nile', 'Yangtze', 'Mississippi'], 1, 'The Nile is traditionally cited as the longest river (~6,650 km).', 'medium', 'rivers-mountains-deserts'],
    ['Which is the largest hot desert in the world?', ['Sahara', 'Gobi', 'Thar', 'Kalahari'], 0, 'The Sahara is the largest hot desert.', 'medium', 'rivers-mountains-deserts'],
    ['Who is credited with inventing the telephone?', ['Thomas Edison', 'Alexander Graham Bell', 'Guglielmo Marconi', 'Nikola Tesla'], 1, 'Alexander Graham Bell patented the telephone in 1876.', 'easy', 'scientists-inventors'],
    ['Who is known as the "Father of the Computer"?', ['Charles Babbage', 'Alan Turing', 'Bill Gates', 'Isaac Newton'], 0, 'Charles Babbage designed the Analytical Engine.', 'medium', 'scientists-inventors'],
    ['Which gas do plants primarily absorb for photosynthesis?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], 2, 'Plants absorb carbon dioxide and release oxygen.', 'easy', 'biology-basics'],
    ['What is the approximate speed of light in a vacuum?', ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10⁵ m/s', '3 × 10¹⁰ m/s'], 0, 'Light travels at about 3 × 10⁸ metres per second.', 'medium', 'physics-basics'],
    ['Which is the largest continent by area?', ['Africa', 'Asia', 'Europe', 'North America'], 1, 'Asia is the largest continent.', 'easy', 'continents-oceans'],
    ['Which is the smallest country in the world by area?', ['Monaco', 'Vatican City', 'Nauru', 'San Marino'], 1, 'Vatican City is the smallest sovereign state.', 'medium', 'countries-capitals'],
    ['Which is the highest mountain above sea level?', ['K2', 'Mount Everest', 'Kangchenjunga', 'Lhotse'], 1, 'Mount Everest (8,849 m) is the highest peak.', 'easy', 'rivers-mountains-deserts'],
    ['Where is the headquarters of the IMF?', ['New York', 'Washington, D.C.', 'London', 'Zurich'], 1, 'The IMF is headquartered in Washington, D.C.', 'medium', 'imf-world-bank-wto'],
    ['Where is the headquarters of the WTO?', ['Geneva', 'Paris', 'Brussels', 'Rome'], 0, 'The World Trade Organization is based in Geneva.', 'medium', 'imf-world-bank-wto'],
    ['Which planet is closest to the Sun?', ['Venus', 'Mercury', 'Mars', 'Earth'], 1, 'Mercury is the innermost planet.', 'easy', 'physics-basics'],
    ['Approximately how many member states does the OIC have?', ['50', '57', '60', '45'], 1, 'The OIC has 57 member states.', 'hard', 'oic-saarc-asean'],
  ],
  'sub-is': [
    ['How many surahs are there in the Holy Quran?', ['112', '114', '116', '110'], 1, 'The Quran contains 114 surahs.', 'easy', 'introduction-to-quran'],
    ['In which cave did the first revelation occur?', ['Cave of Sawr', 'Cave of Hira', 'Cave of Uhud', 'Cave of Safa'], 1, 'The first revelation came in the Cave of Hira.', 'easy', 'life-in-makkah'],
    ['How many pillars of Islam are there?', ['4', '5', '6', '7'], 1, 'Islam has five pillars.', 'easy', 'five-pillars'],
    ['Who was the first Caliph of Islam?', ['Umar (RA)', 'Abu Bakr (RA)', 'Uthman (RA)', 'Ali (RA)'], 1, 'Abu Bakr Siddiq (RA) was the first caliph.', 'easy', 'khulafa-e-rashideen'],
    ['In which year (AH) did the Battle of Badr take place?', ['1 AH', '2 AH', '3 AH', '5 AH'], 1, 'The Battle of Badr occurred in 2 AH.', 'medium', 'ghazwat'],
    ['Which is the longest surah of the Quran?', ['Al-Fatiha', 'Al-Baqarah', 'Yaseen', 'Al-Kahf'], 1, 'Surah Al-Baqarah is the longest surah.', 'medium', 'major-themes'],
    ['To which city did the Prophet ﷺ migrate (Hijrah)?', ['Taif', 'Madinah', 'Abyssinia', 'Yemen'], 1, 'The Hijrah was to Madinah.', 'easy', 'life-in-madinah'],
    ['How many Khulafa-e-Rashideen were there?', ['3', '4', '5', '6'], 1, 'There were four rightly-guided caliphs.', 'easy', 'khulafa-e-rashideen'],
    ['Which was the first Ghazwa (battle) of Islam?', ['Uhud', 'Badr', 'Khandaq', 'Tabuk'], 1, 'Badr was the first major battle.', 'medium', 'ghazwat'],
    ['During whose caliphate was the Quran first compiled into a single book?', ['Abu Bakr (RA)', 'Umar (RA)', 'Uthman (RA)', 'Ali (RA)'], 0, 'It was first compiled under Abu Bakr (RA); standardised under Uthman (RA).', 'hard', 'hadith-sciences'],
    ['Who is known as "Saifullah" (the Sword of Allah)?', ['Khalid bin Waleed', 'Saad bin Abi Waqas', 'Hamza', 'Bilal'], 0, 'Khalid bin Waleed (RA) was titled Saifullah.', 'medium', 'islamic-history'],
    ['How many obligatory (fard) prayers are there each day?', ['3', '4', '5', '6'], 2, 'There are five obligatory daily prayers.', 'easy', 'five-pillars'],
  ],
  'sub-ps': [
    ['When did Pakistan come into being?', ['14 August 1946', '14 August 1947', '23 March 1947', '15 August 1947'], 1, 'Pakistan gained independence on 14 August 1947.', 'easy', 'lahore-resolution'],
    ['Who was the first Governor-General of Pakistan?', ['Liaquat Ali Khan', 'Muhammad Ali Jinnah', 'Khawaja Nazimuddin', 'Iskander Mirza'], 1, 'Quaid-e-Azam Muhammad Ali Jinnah was the first Governor-General.', 'easy', 'early-reformists'],
    ['In which year was the Lahore Resolution passed?', ['1930', '1940', '1945', '1946'], 1, 'The Lahore Resolution was passed on 23 March 1940.', 'easy', 'lahore-resolution'],
    ['When did the Constitution of 1973 come into effect?', ['1971', '1973', '1977', '1985'], 1, 'The 1973 Constitution took effect on 14 August 1973.', 'medium', 'constitution-1973'],
    ['What is the capital of Punjab, Pakistan?', ['Multan', 'Lahore', 'Rawalpindi', 'Faisalabad'], 1, 'Lahore is the provincial capital of Punjab.', 'easy', 'provinces-capitals'],
    ['Which is the longest river of Pakistan?', ['Jhelum', 'Chenab', 'Indus', 'Ravi'], 2, 'The Indus is the longest river in Pakistan.', 'easy', 'rivers-mountains-pk'],
    ['Which is the highest peak of Pakistan?', ['Nanga Parbat', 'K2', 'Rakaposhi', 'Tirich Mir'], 1, 'K2 (8,611 m) is the highest peak in Pakistan.', 'medium', 'rivers-mountains-pk'],
    ['Allama Iqbal presented the idea of a separate Muslim state in his Allahabad Address in:', ['1928', '1930', '1940', '1945'], 1, 'Iqbal\u2019s Allahabad Address was delivered in 1930.', 'medium', 'two-nation-theory'],
    ['Who was the first President of Pakistan?', ['Muhammad Ali Jinnah', 'Iskander Mirza', 'Ayub Khan', 'Yahya Khan'], 1, 'Iskander Mirza became the first President in 1956.', 'hard', 'early-constitutions'],
    ['What is the national language of Pakistan?', ['Punjabi', 'English', 'Urdu', 'Sindhi'], 2, 'Urdu is the national language of Pakistan.', 'easy', 'national-personalities'],
    ['Pakistan\u2019s first constitution was enforced in:', ['1947', '1956', '1962', '1973'], 1, 'The first constitution was enforced in 1956.', 'medium', 'early-constitutions'],
    ['The Faisal Mosque is located in:', ['Karachi', 'Lahore', 'Islamabad', 'Peshawar'], 2, 'Faisal Mosque is in Islamabad.', 'easy', 'important-landmarks'],
  ],
  'sub-urdu': [
    ['محاورہ "آگ بگولہ ہونا" کا مطلب ہے:', ['بہت خوش ہونا', 'شدید غصے میں ہونا', 'ڈر جانا', 'سو جانا'], 1, 'آگ بگولہ ہونا یعنی شدید غصے میں آ جانا۔', 'medium', 'muhavarat'],
    ['"کتاب" کی درست جمع کیا ہے؟', ['کتب', 'کتابیں', 'دونوں درست ہیں', 'کتابے'], 2, '"کتُب" اور "کتابیں" دونوں استعمال ہوتے ہیں۔', 'medium', 'ism-fail-harf'],
    ['"روشنی" کا متضاد کیا ہے؟', ['چاند', 'اندھیرا', 'شام', 'سورج'], 1, 'روشنی کا متضاد "اندھیرا" ہے۔', 'easy', 'mutradif-mutazad'],
    ['"خوش" کا مترادف کیا ہے؟', ['غمگین', 'شاداں', 'بے حال', 'ناراض'], 1, 'خوش کا مترادف "شاداں" ہے۔', 'easy', 'mutradif-mutazad'],
    ['"گلشن" کا مطلب کیا ہے؟', ['پھولوں کا باغ', 'صحرا', 'پہاڑ', 'دریا'], 0, 'گلشن یعنی پھولوں کا باغ۔', 'medium', 'classical-prose'],
    ['ضرب المثل "نو دو گیارہ ہونا" کا مطلب ہے:', ['بہت خوش ہونا', 'لڑائی جھگڑا ہونا', 'بھاگ جانا', 'سونا'], 1, 'نو دو گیارہ ہونا یعنی لڑائی جھگڑا ہونا۔', 'hard', 'muhavarat'],
    ['"مہربانی" کا مترادف کیا ہے؟', ['شفقت', 'سختی', 'نفرت', 'حسد'], 0, 'مہربانی کا مترادف "شفقت" ہے۔', 'easy', 'mutradif-mutazad'],
    ['"عالم" کی جمع کیا ہے؟', ['عالمین', 'علماء', 'عالمی', 'علم'], 0, '"عالم" کی جمع "عالمین" ہے۔', 'medium', 'ism-fail-harf'],
    ['اردو غزل کا "بابا آدم" کس شاعر کو کہا جاتا ہے؟', ['ولی دکنی', 'غالب', 'میر', 'اقبال'], 0, 'ولی دکنی کو اردو غزل کا بابا آدم کہا جاتا ہے۔', 'hard', 'poetry'],
    ['"لفظ" کی جمع کیا ہے؟', ['الفاظ', 'لفظوں', 'لفظی', 'لفظیاں'], 0, '"لفظ" کی جمع "الفاظ" ہے۔', 'easy', 'ism-fail-harf'],
    ['محاورہ "ہاتھ ملنا" کا مطلب ہے:', ['خوش ہونا', 'پچھتانا / شرمندہ ہونا', 'رقص کرنا', 'حیران ہونا'], 1, 'ہاتھ ملنا یعنی پچھتانا یا شرمندہ ہونا۔', 'hard', 'muhavarat'],
    ['"مضمون" کا مترادف کیا ہے؟', ['مقالہ', 'نظم', 'غزل', 'خط'], 0, 'مضمون کا مترادف "مقالہ" ہے۔', 'medium', 'classical-prose'],
  ],
  'sub-math': [
    ['What is 15% of 200?', ['25', '30', '35', '40'], 1, '10% = 20, 5% = 10, so 15% = 30.', 'easy', 'percentages'],
    ['What is the average of 4, 8, 10 and 14?', ['8', '9', '10', '12'], 1, 'Sum = 36; 36 ÷ 4 = 9.', 'easy', 'averages'],
    ['Two numbers are in the ratio 2:3 and sum to 25. What is the larger number?', ['10', '15', '12', '18'], 1, '5 parts = 25, so 1 part = 5; larger = 3 × 5 = 15.', 'medium', 'ratios-proportions'],
    ['3/4 + 1/4 = ?', ['1', '1/2', '4/8', '2'], 0, 'Like fractions add across the numerator: 4/4 = 1.', 'easy', 'operations-fractions'],
    ['If x + 5 = 12, what is x?', ['5', '6', '7', '8'], 2, 'x = 12 − 5 = 7.', 'easy', 'simple-equations'],
    ['What is the area of a rectangle measuring 8 cm by 5 cm?', ['13 cm²', '26 cm²', '40 cm²', '45 cm²'], 2, 'Area = length × width = 8 × 5 = 40 cm².', 'easy', 'perimeter-area'],
    ['What is 25% of 80?', ['15', '20', '25', '30'], 1, '80 ÷ 4 = 20.', 'easy', 'percentages'],
    ['What is the perimeter of a square with a side of 6 cm?', ['12 cm', '24 cm', '36 cm', '18 cm'], 1, 'Perimeter = 4 × side = 4 × 6 = 24 cm.', 'easy', 'perimeter-area'],
  ],
};

/** Resolve a topic suffix (e.g. "synonyms") to a topic id within a subject. */
function resolveTopicId(subjectId: string, suffix?: string): string | undefined {
  if (!suffix) return undefined;
  const match = topics.find((t) => t.subjectId === subjectId && t.slug.endsWith(`-${suffix}`));
  return match?.id;
}

export const questions: Question[] = [];
let counter = 0;
for (const [subjectId, seeds] of Object.entries(bank)) {
  seeds.forEach((seed, i) => {
    const [statement, options, correctIndex, explanation, difficulty, topicSuffix] = seed;
    counter += 1;
    const topicId = resolveTopicId(subjectId, topicSuffix);
    const topic = topics.find((t) => t.id === topicId);
    questions.push({
      id: `q-${subjectId.replace('sub-', '')}-${i + 1}`,
      subjectId,
      topicId,
      chapterId: topic?.chapterId,
      difficulty,
      statement,
      options,
      correctIndex,
      explanation,
      lessonSlug: topic?.slug,
    });
  });
}

export const questionBankSize = counter;

export function getQuestionsBySubject(subjectId: string): Question[] {
  return questions.filter((q) => q.subjectId === subjectId);
}

export function getQuestionsByTopic(topicId: string): Question[] {
  return questions.filter((q) => q.topicId === topicId);
}

export function getQuestionsByChapter(chapterId: string): Question[] {
  return questions.filter((q) => q.chapterId === chapterId);
}

export function getQuestionById(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}
