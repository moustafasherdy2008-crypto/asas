/*
  © 2026 مصطفي هاني شردي (Mustafa Hany Sherdy) — كل الحقوق محفوظة.
  هذا الملف مِلك صاحبه، ومحمي بملف LICENSE في جذر المستودع.
*/
/* أساس — curriculum data (all content hand-checked) */
(function () {
  const AR = [
    { c: 'ا', name: 'أَلِف',   joins: false, words: [{ w: 'أسد', e: '🦁' }, { w: 'أرنب', e: '🐰' }, { w: 'أناناس', e: '🍍' }] },
    { c: 'ب', name: 'بَاء',   joins: true,  words: [{ w: 'بطة', e: '🦆' }, { w: 'باب', e: '🚪' }, { w: 'برتقال', e: '🍊' }] },
    { c: 'ت', name: 'تَاء',   joins: true,  words: [{ w: 'تفاح', e: '🍎' }, { w: 'تمساح', e: '🐊' }, { w: 'تاج', e: '👑' }] },
    { c: 'ث', name: 'ثَاء',   joins: true,  words: [{ w: 'ثعلب', e: '🦊' }, { w: 'ثور', e: '🐂' }, { w: 'ثلج', e: '❄️' }] },
    { c: 'ج', name: 'جِيم',   joins: true,  words: [{ w: 'جمل', e: '🐪' }, { w: 'جبل', e: '⛰️' }, { w: 'جزر', e: '🥕' }] },
    { c: 'ح', name: 'حَاء',   joins: true,  words: [{ w: 'حصان', e: '🐴' }, { w: 'حوت', e: '🐳' }, { w: 'حمامة', e: '🕊️' }] },
    { c: 'خ', name: 'خَاء',   joins: true,  words: [{ w: 'خروف', e: '🐑' }, { w: 'خبز', e: '🍞' }, { w: 'خيار', e: '🥒' }] },
    { c: 'د', name: 'دَال',   joins: false, words: [{ w: 'دب', e: '🐻' }, { w: 'دجاجة', e: '🐔' }, { w: 'دراجة', e: '🚲' }] },
    { c: 'ذ', name: 'ذَال',   joins: false, words: [{ w: 'ذئب', e: '🐺' }, { w: 'ذرة', e: '🌽' }, { w: 'ذهب', e: '🪙' }] },
    { c: 'ر', name: 'رَاء',   joins: false, words: [{ w: 'ريشة', e: '🪶' }, { w: 'روبوت', e: '🤖' }, { w: 'رجل', e: '🚶' }] },
    { c: 'ز', name: 'زَاي',   joins: false, words: [{ w: 'زرافة', e: '🦒' }, { w: 'زهرة', e: '🌸' }, { w: 'زيتون', e: '🫒' }] },
    { c: 'س', name: 'سِين',   joins: true,  words: [{ w: 'سمكة', e: '🐟' }, { w: 'سيارة', e: '🚗' }, { w: 'ساعة', e: '⏰' }] },
    { c: 'ش', name: 'شِين',   joins: true,  words: [{ w: 'شمس', e: '☀️' }, { w: 'شجرة', e: '🌳' }, { w: 'شمعة', e: '🕯️' }] },
    { c: 'ص', name: 'صَاد',   joins: true,  words: [{ w: 'صقر', e: '🦅' }, { w: 'صاروخ', e: '🚀' }, { w: 'صندوق', e: '📦' }] },
    { c: 'ض', name: 'ضَاد',   joins: true,  words: [{ w: 'ضفدع', e: '🐸' }, { w: 'ضرس', e: '🦷' }, { w: 'ضوء', e: '💡' }] },
    { c: 'ط', name: 'طَاء',   joins: true,  words: [{ w: 'طائرة', e: '✈️' }, { w: 'طماطم', e: '🍅' }, { w: 'طاووس', e: '🦚' }] },
    { c: 'ظ', name: 'ظَاء',   joins: true,  words: [{ w: 'ظرف', e: '✉️' }, { w: 'ظبي', e: '🦌' }, { w: 'ظفر', e: '💅' }] },
    { c: 'ع', name: 'عَيْن',  joins: true,  words: [{ w: 'عنب', e: '🍇' }, { w: 'عين', e: '👁️' }, { w: 'عصفور', e: '🐦' }] },
    { c: 'غ', name: 'غَيْن',  joins: true,  words: [{ w: 'غزال', e: '🦌' }, { w: 'غيمة', e: '☁️' }, { w: 'غوريلا', e: '🦍' }] },
    { c: 'ف', name: 'فَاء',   joins: true,  words: [{ w: 'فيل', e: '🐘' }, { w: 'فراولة', e: '🍓' }, { w: 'فراشة', e: '🦋' }] },
    { c: 'ق', name: 'قَاف',   joins: true,  words: [{ w: 'قمر', e: '🌙' }, { w: 'قلم', e: '✏️' }, { w: 'قطة', e: '🐈' }] },
    { c: 'ك', name: 'كَاف',   joins: true,  words: [{ w: 'كلب', e: '🐕' }, { w: 'كتاب', e: '📕' }, { w: 'كرة', e: '⚽' }] },
    { c: 'ل', name: 'لَام',   joins: true,  words: [{ w: 'ليمون', e: '🍋' }, { w: 'لمبة', e: '💡' }, { w: 'لحم', e: '🍖' }] },
    { c: 'م', name: 'مِيم',   joins: true,  words: [{ w: 'موز', e: '🍌' }, { w: 'مفتاح', e: '🔑' }, { w: 'ماء', e: '💧' }] },
    { c: 'ن', name: 'نُون',   joins: true,  words: [{ w: 'نحلة', e: '🐝' }, { w: 'نجمة', e: '⭐' }, { w: 'نمر', e: '🐯' }] },
    { c: 'ه', name: 'هَاء',   joins: true,  words: [{ w: 'هدية', e: '🎁' }, { w: 'هلال', e: '🌙' }, { w: 'هاتف', e: '📱' }] },
    { c: 'و', name: 'وَاو',   joins: false, words: [{ w: 'وردة', e: '🌹' }, { w: 'ولد', e: '👦' }, { w: 'ورق', e: '📄' }] },
    { c: 'ي', name: 'يَاء',   joins: true,  words: [{ w: 'يد', e: '✋' }, { w: 'يمامة', e: '🕊️' }, { w: 'ياسمين', e: '🌼' }] }
  ];

  /* word families used for building + reading */
  const BUILD = [
    { word: 'باب', letters: ['ب', 'ا', 'ب'], e: '🚪' },
    { word: 'قلم', letters: ['ق', 'ل', 'م'], e: '✏️' },
    { word: 'شمس', letters: ['ش', 'م', 'س'], e: '☀️' },
    { word: 'بيت', letters: ['ب', 'ي', 'ت'], e: '🏠' },
    { word: 'حوت', letters: ['ح', 'و', 'ت'], e: '🐳' },
    { word: 'جمل', letters: ['ج', 'م', 'ل'], e: '🐪' },
    { word: 'وردة', letters: ['و', 'ر', 'د', 'ة'], e: '🌹' },
    { word: 'نور', letters: ['ن', 'و', 'ر'], e: '💡' },
    { word: 'سوق', letters: ['س', 'و', 'ق'], e: '🛒' },
    { word: 'نار', letters: ['ن', 'ا', 'ر'], e: '🔥' }
  ];
  const READ = [
    { word: 'باب', e: '🚪' }, { word: 'قلم', e: '✏️' }, { word: 'شمس', e: '☀️' },
    { word: 'بيت', e: '🏠' }, { word: 'حوت', e: '🐳' }, { word: 'جمل', e: '🐪' },
    { word: 'كرة', e: '⚽' }, { word: 'كتاب', e: '📕' }, { word: 'سمكة', e: '🐟' },
    { word: 'قمر', e: '🌙' }, { word: 'نار', e: '🔥' }, { word: 'وردة', e: '🌹' }
  ];

  const HARAKAT = [
    { mark: 'َ', name: 'فَتْحَة', label: 'فتحة', sample: { l: 'ب', d: 'بَ' }, word: 'بطة', e: '🦆', note: 'صوت قصير: أَ' },
    { mark: 'ُ', name: 'ضَمَّة', label: 'ضمة', sample: { l: 'ب', d: 'بُ' }, word: 'برتقال', e: '🍊', note: 'صوت قصير: أُو' },
    { mark: 'ِ', name: 'كَسْرَة', label: 'كسرة', sample: { l: 'ب', d: 'بِ' }, word: 'بنت', e: '👧', note: 'صوت قصير: إِي' },
    { mark: 'ْ', name: 'سُكُون', label: 'سكون', sample: { l: 'م', d: 'مْ' }, word: 'شمس', e: '☀️', note: 'حرف ساكن من غير حركة' }
  ];

  const EN = [
    { c: 'A', words: [{ w: 'Apple', e: '🍎' }, { w: 'Ant', e: '🐜' }, { w: 'Arm', e: '💪' }] },
    { c: 'B', words: [{ w: 'Ball', e: '⚽' }, { w: 'Bear', e: '🐻' }, { w: 'Banana', e: '🍌' }] },
    { c: 'C', words: [{ w: 'Cat', e: '🐈' }, { w: 'Car', e: '🚗' }, { w: 'Cake', e: '🎂' }] },
    { c: 'D', words: [{ w: 'Dog', e: '🐕' }, { w: 'Duck', e: '🦆' }, { w: 'Door', e: '🚪' }] },
    { c: 'E', words: [{ w: 'Egg', e: '🥚' }, { w: 'Elephant', e: '🐘' }, { w: 'Eye', e: '👁️' }] },
    { c: 'F', words: [{ w: 'Fish', e: '🐟' }, { w: 'Flower', e: '🌸' }, { w: 'Frog', e: '🐸' }] },
    { c: 'G', words: [{ w: 'Goat', e: '🐐' }, { w: 'Grapes', e: '🍇' }, { w: 'Gift', e: '🎁' }] },
    { c: 'H', words: [{ w: 'Hat', e: '👒' }, { w: 'Horse', e: '🐴' }, { w: 'House', e: '🏠' }] },
    { c: 'I', words: [{ w: 'Ice cream', e: '🍦' }, { w: 'Insect', e: '🐞' }, { w: 'Ice', e: '🧊' }] },
    { c: 'J', words: [{ w: 'Juice', e: '🧃' }, { w: 'Jacket', e: '🧥' }, { w: 'Jellyfish', e: '🪼' }] },
    { c: 'K', words: [{ w: 'Key', e: '🔑' }, { w: 'Kite', e: '🪁' }, { w: 'King', e: '👑' }] },
    { c: 'L', words: [{ w: 'Lion', e: '🦁' }, { w: 'Lemon', e: '🍋' }, { w: 'Leaf', e: '🍃' }] },
    { c: 'M', words: [{ w: 'Moon', e: '🌙' }, { w: 'Monkey', e: '🐒' }, { w: 'Milk', e: '🥛' }] },
    { c: 'N', words: [{ w: 'Nose', e: '👃' }, { w: 'Net', e: '🥅' }, { w: 'Nine', e: '9️⃣' }] },
    { c: 'O', words: [{ w: 'Orange', e: '🍊' }, { w: 'Owl', e: '🦉' }, { w: 'Octopus', e: '🐙' }] },
    { c: 'P', words: [{ w: 'Pen', e: '🖊️' }, { w: 'Pizza', e: '🍕' }, { w: 'Pig', e: '🐖' }] },
    { c: 'Q', words: [{ w: 'Queen', e: '👸' }, { w: 'Question', e: '❓' }] },
    { c: 'R', words: [{ w: 'Rabbit', e: '🐰' }, { w: 'Rainbow', e: '🌈' }, { w: 'Robot', e: '🤖' }] },
    { c: 'S', words: [{ w: 'Sun', e: '☀️' }, { w: 'Star', e: '⭐' }, { w: 'Snake', e: '🐍' }] },
    { c: 'T', words: [{ w: 'Tree', e: '🌳' }, { w: 'Tiger', e: '🐯' }, { w: 'Train', e: '🚂' }] },
    { c: 'U', words: [{ w: 'Umbrella', e: '☂️' }, { w: 'Up', e: '⬆️' }, { w: 'Unicorn', e: '🦄' }] },
    { c: 'V', words: [{ w: 'Van', e: '🚐' }, { w: 'Violin', e: '🎻' }, { w: 'Volcano', e: '🌋' }] },
    { c: 'W', words: [{ w: 'Water', e: '💧' }, { w: 'Whale', e: '🐳' }, { w: 'Watch', e: '⌚' }] },
    { c: 'X', words: [{ w: 'X-ray', e: '🩻' }, { w: 'Xylophone', e: '🎵' }] },
    { c: 'Y', words: [{ w: 'Yo-yo', e: '🪀' }, { w: 'Yellow', e: '💛' }, { w: 'Yacht', e: '⛵' }] },
    { c: 'Z', words: [{ w: 'Zebra', e: '🦓' }, { w: 'Zero', e: '0️⃣' }] }
  ];

  const SHAPES = [
    { id: 'circle', name: 'دائرة', sides: 0 },
    { id: 'square', name: 'مربع', sides: 4 },
    { id: 'triangle', name: 'مثلث', sides: 3 },
    { id: 'rectangle', name: 'مستطيل', sides: 4 },
    { id: 'star', name: 'نجمة', sides: 10 },
    { id: 'oval', name: 'بيضاوي', sides: 0 }
  ];

  const NUM_NAMES = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة',
    'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر', 'عشرون'];

  const TRACKS = [
    {
      id: 'ar', title: 'عربي', sub: 'حروف وكلمات', glyph: 'ا', hue: 'ar',
      units: [
        { id: 'ar1', title: 'حروف ١', sub: 'ا · ب · ت · ث · ج · ح · خ', lesson: { kind: 'letters', items: AR.slice(0, 7) }, quiz: { kind: 'arLetters', pool: AR.slice(0, 7) } },
        { id: 'ar2', title: 'حروف ٢', sub: 'د · ذ · ر · ز · س · ش · ص', lesson: { kind: 'letters', items: AR.slice(7, 14) }, quiz: { kind: 'arLetters', pool: AR.slice(7, 14) } },
        { id: 'ar3', title: 'حروف ٣', sub: 'ض · ط · ظ · ع · غ · ف · ق', lesson: { kind: 'letters', items: AR.slice(14, 21) }, quiz: { kind: 'arLetters', pool: AR.slice(14, 21) } },
        { id: 'ar4', title: 'حروف ٤', sub: 'ك · ل · م · ن · ه · و · ي', lesson: { kind: 'letters', items: AR.slice(21, 28) }, quiz: { kind: 'arLetters', pool: AR.slice(21, 28) } },
        { id: 'ar5', title: 'أشكال الحروف', sub: 'الحرف في أول ووسط وآخر الكلمة', lesson: { kind: 'shapes', items: AR }, quiz: { kind: 'arShapes', pool: AR } },
        { id: 'ar6', title: 'الحركات', sub: 'فتحة · ضمة · كسرة · سكون', lesson: { kind: 'harakat', items: HARAKAT }, quiz: { kind: 'arHarakat' } },
        { id: 'ar7', title: 'الكلمات', sub: 'نكوّن كلمة ونقراها', lesson: { kind: 'words', items: BUILD }, quiz: { kind: 'arWords' } }
      ]
    },
    {
      id: 'math', title: 'حساب', sub: 'أعداد وأشكال', glyph: '٣', hue: 'math',
      units: [
        { id: 'm1', title: 'الأعداد ١–١٠', sub: 'نعدّ ونعرف الأرقام', lesson: { kind: 'numbers', from: 1, to: 10 }, quiz: { kind: 'mathCount', from: 1, to: 10 } },
        { id: 'm2', title: 'الأعداد ١١–٢٠', sub: 'نكمل لحد عشرين', lesson: { kind: 'numbers', from: 11, to: 20 }, quiz: { kind: 'mathCount', from: 1, to: 20 } },
        { id: 'm3', title: 'الأشكال', sub: 'دائرة · مربع · مثلث', lesson: { kind: 'shapeLesson', items: SHAPES }, quiz: { kind: 'mathShapes' } },
        { id: 'm4', title: 'المقارنة', sub: 'أكبر · أصغر · أكثر · أقل', lesson: { kind: 'compareLesson' }, quiz: { kind: 'mathCompare', to: 20 } },
        { id: 'm5', title: 'الجمع', sub: 'نجمع لحد ٢٠', lesson: { kind: 'addLesson' }, quiz: { kind: 'mathAdd', max: 20 } },
        { id: 'm6', title: 'الطرح', sub: 'نطرح لحد ٢٠', lesson: { kind: 'subLesson' }, quiz: { kind: 'mathSub', max: 20 } }
      ]
    },
    {
      id: 'en', title: 'إنجليزي', sub: 'حروف وكلمات', glyph: 'ABC', hue: 'en',
      units: [
        { id: 'en1', title: 'A – G', sub: 'أول ٧ حروف', lesson: { kind: 'enLetters', items: EN.slice(0, 7) }, quiz: { kind: 'enLetters', pool: EN.slice(0, 7) } },
        { id: 'en2', title: 'H – N', sub: 'الحروف اللي بعدها', lesson: { kind: 'enLetters', items: EN.slice(7, 14) }, quiz: { kind: 'enLetters', pool: EN.slice(7, 14) } },
        { id: 'en3', title: 'O – T', sub: 'نكمل الحروف', lesson: { kind: 'enLetters', items: EN.slice(14, 20) }, quiz: { kind: 'enLetters', pool: EN.slice(14, 20) } },
        { id: 'en4', title: 'U – Z', sub: 'آخر الحروف', lesson: { kind: 'enLetters', items: EN.slice(20, 26) }, quiz: { kind: 'enLetters', pool: EN.slice(20, 26) } },
        { id: 'en5', title: 'Capital و small', sub: 'A a · B b · C c', lesson: { kind: 'enCase', items: EN }, quiz: { kind: 'enCase', pool: EN } },
        { id: 'en6', title: 'أول حرف', sub: 'نعرف أول حرف في الكلمة', lesson: { kind: 'enFirst', pool: EN }, quiz: { kind: 'enFirst', pool: EN } }
      ]
    }
  ];

  window.CONTENT = { AR, EN, BUILD, READ, HARAKAT, SHAPES, NUM_NAMES, TRACKS };
})();
