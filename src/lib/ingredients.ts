/* ===========================================================
   کاتالوگ مواد غذایی یخچال — «چی بخورم؟»
   هر ماده: نام کانونی + مترادف‌ها + دسته + واحد پیش‌فرض.
   همه‌ی مواد دستور غذاهای پایگاه غذا باید در این کاتالوگ
   پوشش داده شوند؛ در غیر این صورت تطبیق یخچال می‌شکند.
   =========================================================== */

export type IngredientCategory =
  | "protein"
  | "vegetable"
  | "herb"
  | "fruit"
  | "dried"
  | "dairy"
  | "grain"
  | "legume"
  | "canned"
  | "sauce"
  | "spice"
  | "drink"
  | "other";

export const CATEGORY_LABELS: Record<IngredientCategory, string> = {
  protein: "گوشت و پروتئین",
  vegetable: "سبزیجات",
  herb: "سبزی و گیاهان معطر",
  fruit: "میوه‌ها",
  dried: "خشکبار و مغزها",
  dairy: "لبنیات",
  grain: "نان و غلات",
  legume: "حبوبات",
  canned: "کنسرو و بسته‌ای",
  sauce: "سس و چاشنی",
  spice: "ادویه",
  drink: "نوشیدنی‌ها",
  other: "متفرقه",
};

export interface IngredientDef {
  id: string; // کلید کانونی
  name: string; // نام نمایشی
  category: IngredientCategory;
  synonyms: string[]; // اسم‌های دیگر که همه یک ماده حساب می‌شوند
  unit: string; // واحد پیش‌فرض مقدار
  pantry?: boolean; // جزو مواد همیشگی خانه (لازم نیست در یخچال ثبت شود)
}

const P = "عدد";
const K = "کیلوگرم";
const G = "گرم";
const L = "لیتر";
const B = "بسته";
const C = "قوطی";

export const INGREDIENTS: IngredientDef[] = [
  /* ---------- گوشت و پروتئین ---------- */
  { id: "مرغ", name: "مرغ", category: "protein", synonyms: ["سینه مرغ", "ران مرغ", "فیله مرغ", "گوشت مرغ", "مرغ کامل", "بال مرغ", "مرغ گوشتی", "جوجه"], unit: K },
  { id: "گوشت گوسفندی", name: "گوشت گوسفندی", category: "protein", synonyms: ["گوشت گوساله", "گوشت گاو", "گوشت قرمز", "گوشت خورشتی", "گوشت", "ماهیچه", "ران گوسفند", "بیف"], unit: K },
  { id: "گوشت چرخ‌کرده", name: "گوشت چرخ‌کرده", category: "protein", synonyms: ["چرخ‌کرده", "گوشت چرخ کرده", "قیمه", "می‌تلف"], unit: K },
  { id: "میگو", name: "میگو", category: "protein", synonyms: ["میگو دریایی", "میگوی سفید"], unit: K },
  { id: "ماهی", name: "ماهی", category: "protein", synonyms: ["ماهی سفید", "ماهی تازه", "کپور", "فیل ماهی", "هوور", "طلبا"], unit: K },
  { id: "ماهی سالمون", name: "ماهی سالمون", category: "protein", synonyms: ["سالمون"], unit: K },
  { id: "ماهی قزل‌آلا", name: "ماهی قزل‌آلا", category: "protein", synonyms: ["قزل‌آلا", "قزل آلا"], unit: K },
  { id: "تخم‌مرغ", name: "تخم‌مرغ", category: "protein", synonyms: ["تخم مرغ", "تخممرغ"], unit: P },
  { id: "سوسیس", name: "سوسیس", category: "protein", synonyms: ["سوسیس آلمانی", "سوسیس کاکس"], unit: B },
  { id: "کالباس", name: "کالباس", category: "protein", synonyms: ["سالامی", "مورتادلا"], unit: B },
  { id: "ژامبون", name: "ژامبون", category: "protein", synonyms: ["ژامبون مرغ", "ژامبون گوشت"], unit: B },
  { id: "برگر گیاهی", name: "برگر گیاهی", category: "protein", synonyms: ["برگر سویا", "برگر عدس"], unit: B },
  { id: "سویا", name: "سویا", category: "protein", synonyms: ["پروتئین سویا", "سویا پروتئینه"], unit: G },
  { id: "پودر پروتئین", name: "پودر پروتئین", category: "protein", synonyms: ["وی پروتئین", "پروتئین وی"], unit: G },
  { id: "دل و جگر", name: "دل و جگر", category: "protein", synonyms: ["جگر", "جگر گوشت", "دل", "قلمبه", "سیرابی"], unit: K },
  { id: "بلدرچین", name: "بلدرچین", category: "protein", synonyms: [], unit: P },
  { id: "بوقلمون", name: "بوقلمون", category: "protein", synonyms: ["فیله بوقلمون", "تاتار"], unit: K },

  /* ---------- سبزیجات ---------- */
  { id: "پیاز", name: "پیاز", category: "vegetable", synonyms: ["پیاز زرد", "پیاز سفید", "پیاز قرمز", "پیاز داغ"], unit: K },
  { id: "گوجه", name: "گوجه", category: "vegetable", synonyms: ["گوجه فرنگی", "گوجه‌فرنگی", "توت فرنگی سبز"], unit: K },
  { id: "خیار", name: "خیار", category: "vegetable", synonyms: ["خیار سبز", "خیار چنبر"], unit: K },
  { id: "سیب‌زمینی", name: "سیب‌زمینی", category: "vegetable", synonyms: ["سیب زمینی", "پوستین"], unit: K },
  { id: "بادمجان", name: "بادمجان", category: "vegetable", synonyms: ["بادنجان"], unit: K },
  { id: "کدو", name: "کدو", category: "vegetable", synonyms: ["کدو سبز", "کدو مسمایی"], unit: K },
  { id: "قارچ", name: "قارچ", category: "vegetable", synonyms: ["قارچ دکمه‌ای", "قارچ خوراکی", "قارچ صدفی"], unit: K },
  { id: "هویج", name: "هویج", category: "vegetable", synonyms: [], unit: K },
  { id: "فلفل دلمه‌ای", name: "فلفل دلمه‌ای", category: "vegetable", synonyms: ["فلفل دلمه", "فلفل سبز", "فلفل رنگی", "دلمه"], unit: K },
  { id: "فلفل تند", name: "فلفل تند", category: "vegetable", synonyms: ["فلفل قرمز تند", "فلفل چیلی"], unit: G },
  { id: "کاهو", name: "کاهو", category: "vegetable", synonyms: ["کاهو فرانسوی", "کاهو رومی"], unit: P },
  { id: "کلم", name: "کلم", category: "vegetable", synonyms: ["کلم پیچ", "کلم گل", "کلم بروکلی", "بروکلی"], unit: P },
  { id: "اسفناج", name: "اسفناج", category: "vegetable", synonyms: ["اسفناج تازه"], unit: K },
  { id: "کرفس", name: "کرفس", category: "vegetable", synonyms: [], unit: P },
  { id: "ذرت", name: "ذرت", category: "vegetable", synonyms: ["بلال", "ذرت شیرین"], unit: P },
  { id: "لوبیا سبز", name: "لوبیا سبز", category: "vegetable", synonyms: ["لوبیا سبز تازه", "لوبیا فرنگی"], unit: K },
  { id: "بادمجان کبابی", name: "بادمجان کبابی", category: "vegetable", synonyms: ["بادمجان گریل"], unit: K },
  { id: "تره‌فرنگی", name: "تره‌فرنگی", category: "vegetable", synonyms: ["تره فرنگی"], unit: P },
  { id: "شلغم", name: "شلغم", category: "vegetable", synonyms: [], unit: K },
  { id: "گل کلم", name: "گل کلم", category: "vegetable", synonyms: ["گل‌کلم"], unit: P },
  { id: "کدو حلوایی", name: "کدو حلوایی", category: "vegetable", synonyms: [], unit: K },
  { id: "چغندر", name: "چغندر", category: "vegetable", synonyms: ["لَبو", "چغندر پخته"], unit: K },
  { id: "زیتون", name: "زیتون", category: "vegetable", synonyms: ["زیتون پرورده", "زیتون سبز"], unit: B },

  /* ---------- سبزی و گیاهان معطر ---------- */
  { id: "سیر", name: "سیر", category: "herb", synonyms: [], unit: P, pantry: true },
  { id: "سبزی", name: "سبزی", category: "herb", synonyms: ["سبزی خوردن", "سبزی تازه"], unit: B },
  { id: "سبزی قورمه", name: "سبزی قورمه", category: "herb", synonyms: ["سبزی قورمه سبزی", "سبزی خورشتی", "سبزی پلو"], unit: B },
  { id: "ریحان", name: "ریحان", category: "herb", synonyms: [], unit: B },
  { id: "نعنا", name: "نعنا", category: "herb", synonyms: ["نعناع"], unit: B },
  { id: "شوید", name: "شوید", category: "herb", synonyms: ["شویت"], unit: B },
  { id: "جعفری", name: "جعفری", category: "herb", synonyms: [], unit: B },
  { id: "تره", name: "تره", category: "herb", synonyms: [], unit: B },
  { id: "گلپر", name: "گلپر", category: "herb", synonyms: ["گلپر پودر شده"], unit: G, pantry: true },

  /* ---------- میوه‌ها ---------- */
  { id: "لیمو", name: "لیمو", category: "fruit", synonyms: ["لیمو ترش", "لیمو تازه", "آبلیمو تازه"], unit: P },
  { id: "توت‌فرنگی", name: "توت‌فرنگی", category: "fruit", synonyms: ["توت فرنگی", "فرابونی"], unit: B },
  { id: "موز", name: "موز", category: "fruit", synonyms: [], unit: K },
  { id: "سیب", name: "سیب", category: "fruit", synonyms: ["سیب قرمز", "سیب سبز", "سیب زرد"], unit: K },
  { id: "پرتقال", name: "پرتقال", category: "fruit", synonyms: ["نارنج"], unit: K },
  { id: "انار", name: "انار", category: "fruit", synonyms: [], unit: P },
  { id: "انگور", name: "انگور", category: "fruit", synonyms: ["غوره"], unit: K },
  { id: "هلو", name: "هلو", category: "fruit", synonyms: ["شفتالو"], unit: K },
  { id: "زردآلو", name: "زردآلو", category: "fruit", synonyms: [], unit: K },
  { id: "طالبی", name: "طالبی", category: "fruit", synonyms: ["ملون"], unit: P },
  { id: "هندوانه", name: "هندوانه", category: "fruit", synonyms: [], unit: P },
  { id: "آلو", name: "آلو", category: "fruit", synonyms: ["آلو بخارا", "آلوچه"], unit: K },
  { id: "خرما", name: "خرما", category: "fruit", synonyms: ["رطب", "خرمای مضافتی"], unit: K },
  { id: "کیوی", name: "کیوی", category: "fruit", synonyms: ["کیوی فرنگی"], unit: P },
  { id: "لبو", name: "لبو", category: "fruit", synonyms: ["لیمو شیرین"], unit: P },

  /* ---------- خشکبار و مغزها ---------- */
  { id: "کشمش", name: "کشمش", category: "dried", synonyms: ["کشمش پلویی", "کشمش سبز", "سوناخ"], unit: G },
  { id: "گردو", name: "گردو", category: "dried", synonyms: ["مغز گردو"], unit: G },
  { id: "بادام", name: "بادام", category: "dried", synonyms: ["مغز بادام", "بادام درختی"], unit: G },
  { id: "پسته", name: "پسته", category: "dried", synonyms: ["مغز پسته"], unit: G },
  { id: "فندق", name: "فندق", category: "dried", synonyms: ["مغز فندق"], unit: G },
  { id: "تخم ژاپنی", name: "تخم ژاپنی", category: "dried", synonyms: ["خاس", "تخمه ژاپنی"], unit: G },
  { id: "تخم کدو", name: "تخم کدو", category: "dried", synonyms: ["تخمه کدو"], unit: G },
  { id: "نارگیل", name: "نارگیل", category: "dried", synonyms: ["پودر نارگیل", "نارگیل خشک"], unit: G },

  /* ---------- لبنیات ---------- */
  { id: "پنیر", name: "پنیر", category: "dairy", synonyms: ["پنیر فتا", "پنیر لیقوان", "پنیر سفید", "پنیر پیتزا", "پنیر خامه‌ای", "پنیر موزارلا", "پنیر سیاه‌مزرعه"], unit: K },
  { id: "ماست", name: "ماست", category: "dairy", synonyms: ["ماست چکیده", "ماست کم‌چرب", "ماست موسیر"], unit: K },
  { id: "شیر", name: "شیر", category: "dairy", synonyms: ["شیر کم‌چرب", "شیر پرچرب", "شیر پاستوریزه"], unit: L },
  { id: "کره", name: "کره", category: "dairy", synonyms: ["کره حیوانی", "کره گیاهی"], unit: G },
  { id: "خامه", name: "خامه", category: "dairy", synonyms: ["خامه قنادی", "خامه صبحانه"], unit: B },
  { id: "کشک", name: "کشک", category: "dairy", synonyms: [], unit: B },
  { id: "دوغ", name: "دوغ", category: "dairy", synonyms: ["دوغ آبعلی"], unit: L },
  { id: "شیر بادام", name: "شیر بادام", category: "dairy", synonyms: ["شیر گیاهی", "شیر سویا"], unit: L },
  { id: "ماست یونانی", name: "ماست یونانی", category: "dairy", synonyms: ["گریک یوگرت"], unit: B },

  /* ---------- نان و غلات ---------- */
  { id: "نان", name: "نان", category: "grain", synonyms: ["نان لواش", "نان سنگک", "نان بربری", "نان تافتون", "نان تست", "نان باگت"], unit: B },
  { id: "برنج", name: "برنج", category: "grain", synonyms: ["برنج ایرانی", "برنج طارم", "برنج پخته", "برنج هندی"], unit: K },
  { id: "ماکارونی", name: "ماکارونی", category: "grain", synonyms: ["پاستا", "اسپاگتی", "فرم‌های پاستا", "پنه", "فیدلیو"], unit: B },
  { id: "رشته", name: "رشته", category: "grain", synonyms: ["رشته آش", "رشته پلو", "نودل"], unit: B },
  { id: "خمیر پیتزا", name: "خمیر پیتزا", category: "grain", synonyms: ["خمیر آماده پیتزا"], unit: B },
  { id: "نان برگر", name: "نان برگر", category: "grain", synonyms: ["نان همبرگر", "نان هات‌داگ"], unit: B },
  { id: "آرد", name: "آرد", category: "grain", synonyms: ["آرد سفید", "آرد گندم"], unit: K, pantry: true },
  { id: "جو", name: "جو", category: "grain", synonyms: ["جو پرک", "بلغور جو", "جو پوست‌کنده"], unit: G },
  { id: "گندم", name: "گندم", category: "grain", synonyms: ["گندم پرک", "بلغور گندم"], unit: G },
  { id: "کورن‌فلکس", name: "کورن‌فلکس", category: "grain", synonyms: ["کورن فلکس"], unit: B },
  { id: "نان تاکو", name: "نان تاکو", category: "grain", synonyms: ["تورتیلا"], unit: B },
  { id: "جوانه گندم", name: "جوانه گندم", category: "grain", synonyms: ["گندم جوانه‌زده"], unit: B },

  /* ---------- حبوبات ---------- */
  { id: "عدس", name: "عدس", category: "legume", synonyms: ["عدس سبز", "عدس قرمز", "عدس پخته"], unit: K },
  { id: "لوبیا قرمز", name: "لوبیا قرمز", category: "legume", synonyms: ["لوبیا", "لوبیا کشیش"], unit: K },
  { id: "لوبیا چیتی", name: "لوبیا چیتی", category: "legume", synonyms: ["لوبیا سفید"], unit: K },
  { id: "لپه", name: "لپه", category: "legume", synonyms: [], unit: K },
  { id: "نخود", name: "نخود", category: "legume", synonyms: ["نخود آب‌پز"], unit: K },
  { id: "باقالی", name: "باقالی", category: "legume", synonyms: ["باقلا", "باقلی", "باقالا"], unit: K },
  { id: "ماش", name: "ماش", category: "legume", synonyms: ["لوبیا ماش"], unit: K },

  /* ---------- کنسرو و بسته‌ای ---------- */
  { id: "تن ماهی", name: "تن ماهی", category: "canned", synonyms: ["کنسرو تن", "کنسرو ماهی", "تونا"], unit: C },
  { id: "کنسرو ذرت", name: "کنسرو ذرت", category: "canned", synonyms: ["ذرت کنسروی"], unit: C },
  { id: "کنسرو نخود", name: "کنسرو نخود", category: "canned", synonyms: ["نخود کنسروی", "کنسرو لوبیا"], unit: C },
  { id: "رب گوجه", name: "رب گوجه", category: "canned", synonyms: ["رب گوجه‌فرنگی", "رب"], unit: C, pantry: true },
  { id: "عسل", name: "عسل", category: "canned", synonyms: ["عسل طبیعی"], unit: B },
  { id: "مربا", name: "مربا", category: "canned", synonyms: ["مربای توت‌فرنگی", "مربای آلبالو", "مربای بهار نارنج"], unit: B },
  { id: "کره مغزها", name: "کره مغزها", category: "canned", synonyms: ["کره بادام‌زمینی", "کره فندق"], unit: B },

  /* ---------- سس و چاشنی ---------- */
  { id: "سس گوجه", name: "سس گوجه", category: "sauce", synonyms: ["کچاپ", "سس کچاپ"], unit: B },
  { id: "سس مخصوص", name: "سس مخصوص", category: "sauce", synonyms: ["سس سالاد", "سس رنچ", "سس هزار جزیره"], unit: B },
  { id: "سس مایونز", name: "سس مایونز", category: "sauce", synonyms: ["مایونز"], unit: B },
  { id: "سس خردل", name: "سس خردل", category: "sauce", synonyms: ["خردل"], unit: B },
  { id: "سس سویا", name: "سس سویا", category: "sauce", synonyms: ["سویا سس"], unit: B },
  { id: "سرکه", name: "سرکه", category: "sauce", synonyms: ["سرکه سیب", "سرکه انگور"], unit: B, pantry: true },
  { id: "آبغوره", name: "آبغوره", category: "sauce", synonyms: [], unit: B },
  { id: "آبلیمو", name: "آبلیمو", category: "sauce", synonyms: ["آب لیمو"], unit: B },
  { id: "رب انار", name: "رب انار", category: "sauce", synonyms: [], unit: B },
  { id: "سس فلفل", name: "سس فلفل", category: "sauce", synonyms: ["تاباسکو", "سس تند"], unit: B },

  /* ---------- ادویه (بیشترشان جزو مواد همیشگی خانه) ---------- */
  { id: "نمک", name: "نمک", category: "spice", synonyms: [], unit: G, pantry: true },
  { id: "فلفل سیاه", name: "فلفل سیاه", category: "spice", synonyms: ["فلفل", "پودر فلفل"], unit: G, pantry: true },
  { id: "روغن", name: "روغن", category: "spice", synonyms: ["روغن سرخ‌کردنی", "روغن زیتون", "روغن مایع", "روغن کنجد"], unit: L, pantry: true },
  { id: "زردچوبه", name: "زردچوبه", category: "spice", synonyms: [], unit: G, pantry: true },
  { id: "دارچین", name: "دارچین", category: "spice", synonyms: [], unit: G, pantry: true },
  { id: "شکر", name: "شکر", category: "spice", synonyms: ["قند", "شکر سفید"], unit: K, pantry: true },
  { id: "آب", name: "آب", category: "spice", synonyms: [], unit: L, pantry: true },
  { id: "زعفران", name: "زعفران", category: "spice", synonyms: ["زعفران سائیده"], unit: G },
  { id: "زرشک", name: "زرشک", category: "spice", synonyms: ["زرشک پلویی"], unit: G },
  { id: "لیمو عمانی", name: "لیمو عمانی", category: "spice", synonyms: ["لیمو عمانی خشک", "لیمو امانی"], unit: G },
  { id: "زیره", name: "زیره", category: "spice", synonyms: ["زیره سبز", "زیره سیاه"], unit: G },
  { id: "اویشن", name: "اویشن", category: "spice", synonyms: ["آویشن"], unit: G },
  { id: "پاپریکا", name: "پاپریکا", category: "spice", synonyms: ["فلفل پاپریکا"], unit: G },
  { id: "جوز هندی", name: "جوز هندی", category: "spice", synonyms: ["نوت مگ"], unit: G },
  { id: "فلفل قرمز", name: "فلفل قرمز", category: "spice", synonyms: ["فلفل قرمز پودری", "چلی پودر"], unit: G },
  { id: "سماق", name: "سماق", category: "spice", synonyms: [], unit: G },
  { id: "کاکائو", name: "کاکائو", category: "spice", synonyms: ["پودر کاکائو"], unit: G },
  { id: "وانیل", name: "وانیل", category: "spice", synonyms: ["پودر وانیل", "اسنس وانیل"], unit: G },
  { id: "زنجبیل", name: "زنجبیل", category: "spice", synonyms: ["پودر زنجبیل", "زنجبیل تازه"], unit: G },

  /* ---------- نوشیدنی‌ها ---------- */
  { id: "آبمیوه", name: "آبمیوه", category: "drink", synonyms: ["آب پرتقال", "آب سیب", "آبمیوه صنعتی"], unit: L },
  { id: "چای", name: "چای", category: "drink", synonyms: ["چای خشک", "چای سیاه"], unit: G },
  { id: "قهوه", name: "قهوه", category: "drink", synonyms: ["اسپرسو", "قهوه فوری", "نسکافه"], unit: G },
  { id: "نوشابه", name: "نوشابه", category: "drink", synonyms: ["کولا"], unit: C },
  { id: "شربت", name: "شربت", category: "drink", synonyms: ["شربت نعنا", "خاکشیر", "شربت شاتوت"], unit: B },
  { id: "نخ‌آب", name: "نخ‌آب", category: "drink", synonyms: ["نارگیل آب"], unit: B },

  /* ---------- متفرقه ---------- */
  { id: "ژله", name: "ژله", category: "other", synonyms: ["پودر ژله"], unit: B },
  { id: "بیسکویت", name: "بیسکویت", category: "other", synonyms: ["بیسکویت ترب", "کلوچه"], unit: B },
  { id: "شکلات", name: "شکلات", category: "other", synonyms: ["شکلات تخته‌ای", "تراشه شکلات", "چیپس شکلاتی"], unit: B },
  { id: "چیپس", name: "چیپس", category: "other", synonyms: ["چیپس سیب‌زمینی"], unit: B },
  { id: "پاپ‌کورن", name: "پاپ‌کورن", category: "other", synonyms: ["ذرت بوداده"], unit: B },
  { id: "عصاره گوشت", name: "عصاره گوشت", category: "other", synonyms: ["بوتیون", "قرص بوتیون"], unit: B, pantry: true },
];

/* ---------- ساخت نقشه‌ی مترادف‌ها ---------- */
export const CANON_MAP: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const ing of INGREDIENTS) {
    map[ing.id] = ing.id;
    for (const syn of ing.synonyms) map[syn] = ing.id;
  }
  return map;
})();

export const INGREDIENT_BY_ID: Record<string, IngredientDef> = (() => {
  const m: Record<string, IngredientDef> = {};
  for (const ing of INGREDIENTS) m[ing.id] = ing;
  return m;
})();

export const PANTRY_ITEM_IDS = new Set(
  INGREDIENTS.filter((i) => i.pantry).map((i) => i.id)
);

export function ingredientsByCategory(): Record<IngredientCategory, IngredientDef[]> {
  const out = {} as Record<IngredientCategory, IngredientDef[]>;
  for (const ing of INGREDIENTS) {
    (out[ing.category] ||= []).push(ing);
  }
  return out;
}
