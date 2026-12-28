/* ===========================================================
   پایگاه غذاهای خانگی و ایرانی — «چی بخورم؟»
   پورت‌شده از نسخه‌ی اصلی بدون هیچ تغییری در دانش غذا
   (مواد، کالری تقریبی، زمان آماده‌سازی، برچسب‌های رژیمی)

   ⚠️ قیمت و امتیاز ساختگی حذف شده‌اند. قیمت فقط در صورت
   اتصال منبع واقعی (سرویس مجاز با توافق تجاری) نمایش داده
   می‌شود؛ در غیر این صورت «قیمت در دسترس نیست».
   =========================================================== */

export type Meal = "breakfast" | "lunch" | "dinner" | "snack";

export interface Food {
  id: string;
  name: string;
  emoji: string;
  cuisine: string;
  meals: Meal[];
  weight: "light" | "normal" | "heavy";
  calories: number; // تقریبی
  prepTime: number; // دقیقه
  ingredients: string[];
  diet: {
    vegetarian: boolean;
    vegan: boolean;
    glutenFree: boolean;
    dairyFree: boolean;
    lowCarb: boolean;
  };
  allergens: string[];
}

export const FOODS: Food[] = [
  {
    "id": "chicken-kabab",
    "name": "جوجه کباب",
    "emoji": "🍗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 520,
    "prepTime": 25,
    "ingredients": [
      "مرغ",
      "زعفران",
      "لیمو",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "chicken-salad",
    "name": "سالاد مرغ",
    "emoji": "🥗",
    "cuisine": "سالاد",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 320,
    "prepTime": 10,
    "ingredients": [
      "مرغ",
      "کاهو",
      "گوجه",
      "خیار",
      "سس مخصوص"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "chicken-veg-stew",
    "name": "خوراک مرغ و سبزیجات",
    "emoji": "🥘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 410,
    "prepTime": 20,
    "ingredients": [
      "مرغ",
      "هویج",
      "لوبیا سبز",
      "فلفل دلمه‌ای"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "ghormeh-sabzi",
    "name": "قورمه سبزی",
    "emoji": "🍲",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 480,
    "prepTime": 40,
    "ingredients": [
      "گوشت گوسفندی",
      "سبزی قورمه",
      "لوبیا قرمز",
      "لیمو عمانی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "adasi",
    "name": "عدسی",
    "emoji": "🥣",
    "cuisine": "ایرانی",
    "meals": [
      "breakfast",
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 250,
    "prepTime": 15,
    "ingredients": [
      "عدس",
      "پیاز",
      "سیر",
      "زردچوبه"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "chicken-pizza",
    "name": "پیتزا مرغ",
    "emoji": "🍕",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 650,
    "prepTime": 20,
    "ingredients": [
      "خمیر پیتزا",
      "مرغ",
      "پنیر",
      "سس گوجه"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات"
    ]
  },
  {
    "id": "grilled-salmon",
    "name": "ماهی سالمون گریل",
    "emoji": "🐟",
    "cuisine": "دریایی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 400,
    "prepTime": 25,
    "ingredients": [
      "ماهی سالمون",
      "لیمو",
      "سبزیجات کبابی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "ماهی"
    ]
  },
  {
    "id": "veg-omelette",
    "name": "املت سبزیجات",
    "emoji": "🍳",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 280,
    "prepTime": 10,
    "ingredients": [
      "تخم‌مرغ",
      "گوجه",
      "فلفل دلمه‌ای",
      "پنیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ",
      "لبنیات"
    ]
  },
  {
    "id": "protein-smoothie",
    "name": "اسموتی پروتئین",
    "emoji": "🥤",
    "cuisine": "سالم",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 220,
    "prepTime": 5,
    "ingredients": [
      "موز",
      "شیر بادام",
      "پودر پروتئین",
      "دارچین"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "kuku-sabzi",
    "name": "کوکو سبزی",
    "emoji": "🧆",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "normal",
    "calories": 300,
    "prepTime": 20,
    "ingredients": [
      "سبزی",
      "تخم‌مرغ",
      "گردو",
      "زعفران"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ",
      "آجیل و مغزها"
    ]
  },
  {
    "id": "veggie-burger",
    "name": "برگر گیاهی",
    "emoji": "🍔",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 520,
    "prepTime": 15,
    "ingredients": [
      "برگر گیاهی",
      "نان برگر",
      "کاهو",
      "گوجه"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "yogurt-cucumber",
    "name": "ماست و خیار",
    "emoji": "🥒",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 120,
    "prepTime": 5,
    "ingredients": [
      "ماست",
      "خیار",
      "نعنا"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": true
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "chicken-tomato-onion",
    "name": "خوراک مرغ با گوجه و پیاز",
    "emoji": "🍅",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 380,
    "prepTime": 25,
    "ingredients": [
      "مرغ",
      "گوجه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "tomato-omelette",
    "name": "املت گوجه",
    "emoji": "🍳",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 240,
    "prepTime": 10,
    "ingredients": [
      "تخم‌مرغ",
      "گوجه"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "tomato-cucumber-salad",
    "name": "سالاد گوجه و خیار",
    "emoji": "🥗",
    "cuisine": "سالاد",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 90,
    "prepTime": 8,
    "ingredients": [
      "گوجه",
      "خیار",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "fried-potato",
    "name": "سیب‌زمینی سرخ‌کرده",
    "emoji": "🍟",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 300,
    "prepTime": 15,
    "ingredients": [
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "fried-egg",
    "name": "نیمرو",
    "emoji": "🍳",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast"
    ],
    "weight": "light",
    "calories": 150,
    "prepTime": 5,
    "ingredients": [
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "eggplant-tomato-stew",
    "name": "خوراک بادمجان و گوجه",
    "emoji": "🍆",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 260,
    "prepTime": 30,
    "ingredients": [
      "بادمجان",
      "گوجه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "potato-kuku",
    "name": "کوکو سیب‌زمینی",
    "emoji": "🥔",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "normal",
    "calories": 320,
    "prepTime": 25,
    "ingredients": [
      "سیب‌زمینی",
      "تخم‌مرغ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "potato-tomato-stew",
    "name": "خوراک سیب‌زمینی و گوجه",
    "emoji": "🥘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 280,
    "prepTime": 25,
    "ingredients": [
      "سیب‌زمینی",
      "گوجه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "eggplant-potato-fry",
    "name": "بادمجان و سیب‌زمینی سرخ‌شده",
    "emoji": "🍆",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 400,
    "prepTime": 35,
    "ingredients": [
      "بادمجان",
      "سیب‌زمینی",
      "گوجه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "green-bean-tomato-stew",
    "name": "خوراک لوبیا سبز و گوجه",
    "emoji": "🫛",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 240,
    "prepTime": 25,
    "ingredients": [
      "لوبیا سبز",
      "گوجه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "koobideh",
    "name": "کباب کوبیده",
    "emoji": "🍢",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 650,
    "prepTime": 30,
    "ingredients": [
      "گوشت چرخ‌کرده",
      "پیاز",
      "گوجه",
      "برنج"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "zereshk-polo-morgh",
    "name": "زرشک‌پلو با مرغ",
    "emoji": "🍛",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 700,
    "prepTime": 45,
    "ingredients": [
      "مرغ",
      "برنج",
      "زرشک",
      "زعفران"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "gheimeh",
    "name": "خورشت قیمه",
    "emoji": "🍲",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 620,
    "prepTime": 60,
    "ingredients": [
      "گوشت گوسفندی",
      "لپه",
      "سیب‌زمینی",
      "لیمو عمانی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "fesenjan",
    "name": "فسنجان",
    "emoji": "🍲",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 680,
    "prepTime": 60,
    "ingredients": [
      "مرغ",
      "گردو",
      "رب انار",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "آجیل و مغزها"
    ]
  },
  {
    "id": "ash-reshteh",
    "name": "آش رشته",
    "emoji": "🥣",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 380,
    "prepTime": 50,
    "ingredients": [
      "رشته",
      "لوبیا چیتی",
      "عدس",
      "سبزی"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "adas-polo",
    "name": "عدس‌پلو",
    "emoji": "🍚",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 480,
    "prepTime": 40,
    "ingredients": [
      "عدس",
      "برنج",
      "پیاز",
      "کشمش"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "loobia-polo",
    "name": "لوبیا‌پلو",
    "emoji": "🍛",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 640,
    "prepTime": 45,
    "ingredients": [
      "لوبیا سبز",
      "برنج",
      "گوشت چرخ‌کرده",
      "گوجه"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "baghali-polo",
    "name": "باقالی‌پلو با مرغ",
    "emoji": "🍛",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 680,
    "prepTime": 50,
    "ingredients": [
      "باقالی",
      "برنج",
      "شوید",
      "مرغ"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "kotlet",
    "name": "کتلت",
    "emoji": "🥘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 450,
    "prepTime": 35,
    "ingredients": [
      "گوشت چرخ‌کرده",
      "سیب‌زمینی",
      "پیاز",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "mirza-ghasemi",
    "name": "میرزا قاسمی",
    "emoji": "🍆",
    "cuisine": "ایرانی",
    "meals": [
      "breakfast",
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 280,
    "prepTime": 30,
    "ingredients": [
      "بادمجان",
      "تخم‌مرغ",
      "گوجه",
      "سیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "kashk-bademjan",
    "name": "کشک بادمجان",
    "emoji": "🍆",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 320,
    "prepTime": 35,
    "ingredients": [
      "بادمجان",
      "کشک",
      "پیاز",
      "نعنا"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": true
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "macaroni",
    "name": "ماکارونی",
    "emoji": "🍝",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 620,
    "prepTime": 30,
    "ingredients": [
      "ماکارونی",
      "گوشت چرخ‌کرده",
      "گوجه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "estanboli-polo",
    "name": "استانبولی‌پلو",
    "emoji": "🍛",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 600,
    "prepTime": 45,
    "ingredients": [
      "برنج",
      "سیب‌زمینی",
      "گوجه",
      "گوشت چرخ‌کرده"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "dolmeh-felfel",
    "name": "دلمه فلفل دلمه‌ای",
    "emoji": "🫑",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 420,
    "prepTime": 50,
    "ingredients": [
      "فلفل دلمه‌ای",
      "برنج",
      "گوشت چرخ‌کرده",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "soup-jo",
    "name": "سوپ جو",
    "emoji": "🥣",
    "cuisine": "ایرانی",
    "meals": [
      "breakfast",
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 300,
    "prepTime": 40,
    "ingredients": [
      "جو",
      "هویج",
      "مرغ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "abgoosht",
    "name": "آبگوشت",
    "emoji": "🍲",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 720,
    "prepTime": 90,
    "ingredients": [
      "گوشت گوسفندی",
      "نخود",
      "سیب‌زمینی",
      "گوجه"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "chicken-soup",
    "name": "سوپ مرغ و سبزیجات",
    "emoji": "🍜",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 240,
    "prepTime": 30,
    "ingredients": [
      "مرغ",
      "هویج",
      "کرفس",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "tahchin",
    "name": "ته‌چین مرغ",
    "emoji": "🍚",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 690,
    "prepTime": 60,
    "ingredients": [
      "مرغ",
      "برنج",
      "ماست",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات",
      "تخم‌مرغ"
    ]
  },
  {
    "id": "kuku-kadoo",
    "name": "کوکو کدو",
    "emoji": "🥒",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 220,
    "prepTime": 30,
    "ingredients": [
      "کدو",
      "تخم‌مرغ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "loobia-chiti",
    "name": "خوراک لوبیا چیتی",
    "emoji": "🫘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 330,
    "prepTime": 45,
    "ingredients": [
      "لوبیا چیتی",
      "پیاز",
      "گوجه"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "omelette-mushroom",
    "name": "املت قارچ",
    "emoji": "🍄",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "lunch"
    ],
    "weight": "light",
    "calories": 260,
    "prepTime": 15,
    "ingredients": [
      "قارچ",
      "تخم‌مرغ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "spinach-egg",
    "name": "اسفناج و تخم‌مرغ",
    "emoji": "🥬",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "lunch"
    ],
    "weight": "light",
    "calories": 230,
    "prepTime": 15,
    "ingredients": [
      "اسفناج",
      "تخم‌مرغ",
      "سیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "season-salad",
    "name": "سالاد فصل",
    "emoji": "🥗",
    "cuisine": "سالاد",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 110,
    "prepTime": 10,
    "ingredients": [
      "کاهو",
      "خیار",
      "گوجه",
      "هویج"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "cabbage-salad",
    "name": "سالاد کلم و هویج",
    "emoji": "🥗",
    "cuisine": "سالاد",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 120,
    "prepTime": 10,
    "ingredients": [
      "کلم",
      "هویج",
      "لیمو"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "egg-sandwich",
    "name": "ساندویچ تخم‌مرغ",
    "emoji": "🥪",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "normal",
    "calories": 360,
    "prepTime": 10,
    "ingredients": [
      "نان",
      "تخم‌مرغ",
      "گوجه"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "تخم‌مرغ"
    ]
  },
  {
    "id": "falafel-sandwich",
    "name": "ساندویچ فلافل",
    "emoji": "🥙",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "normal",
    "calories": 480,
    "prepTime": 20,
    "ingredients": [
      "نخود",
      "نان",
      "گوجه",
      "خیار"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "grilled-chicken-sandwich",
    "name": "ساندویچ مرغ گریل",
    "emoji": "🥪",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 470,
    "prepTime": 20,
    "ingredients": [
      "مرغ",
      "نان",
      "کاهو",
      "گوجه"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "hamburger",
    "name": "همبرگر",
    "emoji": "🍔",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 720,
    "prepTime": 15,
    "ingredients": [
      "گوشت چرخ‌کرده",
      "نان برگر",
      "کاهو",
      "گوجه",
      "پنیر"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات"
    ]
  },
  {
    "id": "margherita",
    "name": "پیتزا مارگاریتا",
    "emoji": "🍕",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 600,
    "prepTime": 20,
    "ingredients": [
      "خمیر پیتزا",
      "پنیر",
      "سس گوجه",
      "ریحان"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات"
    ]
  },
  {
    "id": "pasta-alfredo",
    "name": "پاستا آلفردو",
    "emoji": "🍝",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 680,
    "prepTime": 25,
    "ingredients": [
      "پاستا",
      "خامه",
      "پنیر",
      "قارچ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات"
    ]
  },
  {
    "id": "fried-fish",
    "name": "ماهی سرخ‌شده",
    "emoji": "🐟",
    "cuisine": "دریایی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 450,
    "prepTime": 25,
    "ingredients": [
      "ماهی",
      "لیمو",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "ماهی"
    ]
  },
  {
    "id": "shrimp-polo",
    "name": "میگو‌پلو",
    "emoji": "🍤",
    "cuisine": "دریایی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 560,
    "prepTime": 40,
    "ingredients": [
      "میگو",
      "برنج",
      "پیاز",
      "گوجه"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "ماهی"
    ]
  },
  {
    "id": "grilled-trout",
    "name": "قزل‌آلای کبابی",
    "emoji": "🐟",
    "cuisine": "دریایی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 380,
    "prepTime": 30,
    "ingredients": [
      "ماهی قزل‌آلا",
      "لیمو",
      "سبزیجات کبابی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "ماهی"
    ]
  },
  {
    "id": "tuna-salad",
    "name": "سالاد تن ماهی",
    "emoji": "🥗",
    "cuisine": "سالاد",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 280,
    "prepTime": 10,
    "ingredients": [
      "تن ماهی",
      "کاهو",
      "ذرت",
      "خیار"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "ماهی"
    ]
  },
  {
    "id": "bread-cheese-walnut",
    "name": "نان و پنیر و گردو",
    "emoji": "🧀",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast"
    ],
    "weight": "normal",
    "calories": 340,
    "prepTime": 5,
    "ingredients": [
      "نان",
      "پنیر",
      "گردو",
      "خیار"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات",
      "آجیل و مغزها"
    ]
  },
  {
    "id": "halim",
    "name": "حلیم",
    "emoji": "🥣",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast"
    ],
    "weight": "heavy",
    "calories": 520,
    "prepTime": 20,
    "ingredients": [
      "گندم",
      "مرغ",
      "دارچین"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "sheer-berenj",
    "name": "شیر برنج",
    "emoji": "🍚",
    "cuisine": "ایرانی",
    "meals": [
      "snack",
      "breakfast"
    ],
    "weight": "normal",
    "calories": 320,
    "prepTime": 30,
    "ingredients": [
      "برنج",
      "شیر",
      "شکر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "strawberry-smoothie",
    "name": "اسموتی توت‌فرنگی",
    "emoji": "🍓",
    "cuisine": "سالم",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 190,
    "prepTime": 5,
    "ingredients": [
      "توت‌فرنگی",
      "موز",
      "ماست"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "mushroom-soup",
    "name": "سوپ قارچ",
    "emoji": "🍄",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 210,
    "prepTime": 25,
    "ingredients": [
      "قارچ",
      "خامه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "meat-greenbean",
    "name": "خوراک گوشت و لوبیا سبز",
    "emoji": "🥘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 430,
    "prepTime": 45,
    "ingredients": [
      "گوشت گوسفندی",
      "لوبیا سبز",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "koofteh-tabrizi",
    "name": "کوفته تبریزی",
    "emoji": "🍲",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 640,
    "prepTime": 75,
    "ingredients": [
      "گوشت چرخ‌کرده",
      "برنج",
      "نخود",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "corn-butter",
    "name": "ذرت مکزیکی",
    "emoji": "🌽",
    "cuisine": "سالم",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 180,
    "prepTime": 10,
    "ingredients": [
      "ذرت",
      "کره"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "zucchini-stew",
    "name": "خوراک کدو و گوجه",
    "emoji": "🥒",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 150,
    "prepTime": 25,
    "ingredients": [
      "کدو",
      "گوجه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "chicken-potato-puree",
    "name": "پوره سیب‌زمینی با مرغ",
    "emoji": "🍗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 480,
    "prepTime": 35,
    "ingredients": [
      "سیب‌زمینی",
      "مرغ",
      "شیر"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "pan-kabab",
    "name": "کباب تابه‌ای",
    "emoji": "🍳",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 520,
    "prepTime": 30,
    "ingredients": [
      "گوشت چرخ‌کرده",
      "پیاز",
      "گوجه",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "chicken-potato-oven",
    "name": "مرغ و سیب‌زمینی تنوری",
    "emoji": "🍗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 520,
    "prepTime": 50,
    "ingredients": [
      "مرغ",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "pan-chicken",
    "name": "مرغ سرخ‌شده",
    "emoji": "🍗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 420,
    "prepTime": 25,
    "ingredients": [
      "مرغ"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "boiled-egg",
    "name": "تخم‌مرغ آب‌پز",
    "emoji": "🥚",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 155,
    "prepTime": 12,
    "ingredients": [
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "cucumber-cheese",
    "name": "خیار و پنیر",
    "emoji": "🥒",
    "cuisine": "سالم",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 150,
    "prepTime": 5,
    "ingredients": [
      "خیار",
      "پنیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": true
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "chicken-mushroom",
    "name": "مرغ و قارچ",
    "emoji": "🍗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 380,
    "prepTime": 25,
    "ingredients": [
      "مرغ",
      "قارچ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "chicken-yogurt",
    "name": "مرغ ماستی",
    "emoji": "🍗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 400,
    "prepTime": 30,
    "ingredients": [
      "مرغ",
      "ماست",
      "سیر"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": true
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "chelo-morgh",
    "name": "چلو مرغ",
    "emoji": "🍚",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 640,
    "prepTime": 40,
    "ingredients": [
      "مرغ",
      "برنج"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "chicken-macaroni",
    "name": "ماکارونی با مرغ",
    "emoji": "🍝",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 560,
    "prepTime": 30,
    "ingredients": [
      "مرغ",
      "ماکارونی",
      "گوجه"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "chicken-zucchini",
    "name": "مرغ و کدو",
    "emoji": "🥒",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 330,
    "prepTime": 30,
    "ingredients": [
      "مرغ",
      "کدو",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "chicken-cabbage-stirfry",
    "name": "مرغ و کلم سرخ‌شده",
    "emoji": "🥬",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 350,
    "prepTime": 25,
    "ingredients": [
      "مرغ",
      "کلم",
      "هویج"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "chicken-cutlet",
    "name": "کتلت مرغ",
    "emoji": "🥘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 420,
    "prepTime": 35,
    "ingredients": [
      "مرغ",
      "سیب‌زمینی",
      "تخم‌مرغ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "chicken-soup-simple",
    "name": "سوپ مرغ",
    "emoji": "🍜",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 230,
    "prepTime": 35,
    "ingredients": [
      "مرغ",
      "هویج",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "meat-potato",
    "name": "خوراک گوشت و سیب‌زمینی",
    "emoji": "🥔",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 470,
    "prepTime": 35,
    "ingredients": [
      "گوشت چرخ‌کرده",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "meat-eggplant",
    "name": "خوراک گوشت و بادمجان",
    "emoji": "🍆",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 460,
    "prepTime": 50,
    "ingredients": [
      "گوشت گوسفندی",
      "بادمجان",
      "گوجه"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "meat-zucchini",
    "name": "خوراک گوشت و کدو",
    "emoji": "🥒",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 420,
    "prepTime": 45,
    "ingredients": [
      "گوشت چرخ‌کرده",
      "کدو",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "onion-omelette",
    "name": "املت پیاز",
    "emoji": "🍳",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "lunch"
    ],
    "weight": "light",
    "calories": 230,
    "prepTime": 10,
    "ingredients": [
      "تخم‌مرغ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "potato-omelette",
    "name": "املت سیب‌زمینی",
    "emoji": "🍳",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 330,
    "prepTime": 15,
    "ingredients": [
      "تخم‌مرغ",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "cheese-omelette",
    "name": "املت پنیر",
    "emoji": "🍳",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "lunch"
    ],
    "weight": "light",
    "calories": 290,
    "prepTime": 10,
    "ingredients": [
      "تخم‌مرغ",
      "پنیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ",
      "لبنیات"
    ]
  },
  {
    "id": "spinach-omelette",
    "name": "املت اسفناج",
    "emoji": "🥬",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "lunch"
    ],
    "weight": "light",
    "calories": 210,
    "prepTime": 12,
    "ingredients": [
      "اسفناج",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "eggplant-omelette",
    "name": "املت بادمجان",
    "emoji": "🍆",
    "cuisine": "ایرانی",
    "meals": [
      "breakfast",
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 260,
    "prepTime": 20,
    "ingredients": [
      "بادمجان",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "zucchini-omelette",
    "name": "املت کدو",
    "emoji": "🥒",
    "cuisine": "ایرانی",
    "meals": [
      "breakfast",
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 200,
    "prepTime": 15,
    "ingredients": [
      "کدو",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "kateh-egg",
    "name": "کته با نیمرو",
    "emoji": "🍚",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 520,
    "prepTime": 30,
    "ingredients": [
      "برنج",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "pasta-cheese",
    "name": "ماکارونی با پنیر",
    "emoji": "🧀",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 520,
    "prepTime": 20,
    "ingredients": [
      "ماکارونی",
      "پنیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات"
    ]
  },
  {
    "id": "pasta-tomato",
    "name": "ماکارونی با سس گوجه",
    "emoji": "🍝",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 440,
    "prepTime": 25,
    "ingredients": [
      "ماکارونی",
      "گوجه",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "lentil-potato",
    "name": "خوراک عدس و سیب‌زمینی",
    "emoji": "🥘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 340,
    "prepTime": 35,
    "ingredients": [
      "عدس",
      "سیب‌زمینی",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "beans-potato",
    "name": "خوراک لوبیا و سیب‌زمینی",
    "emoji": "🥘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 360,
    "prepTime": 40,
    "ingredients": [
      "لوبیا چیتی",
      "سیب‌زمینی",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "chickpea-stew",
    "name": "خوراک نخود",
    "emoji": "🫘",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 330,
    "prepTime": 40,
    "ingredients": [
      "نخود",
      "پیاز",
      "گوجه"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "fried-zucchini",
    "name": "کدو سرخ‌شده",
    "emoji": "🥒",
    "cuisine": "سالم",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 140,
    "prepTime": 15,
    "ingredients": [
      "کدو"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "fried-eggplant",
    "name": "بادمجان سرخ‌شده",
    "emoji": "🍆",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "normal",
    "calories": 230,
    "prepTime": 20,
    "ingredients": [
      "بادمجان"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "fried-mushroom",
    "name": "قارچ سرخ‌شده",
    "emoji": "🍄",
    "cuisine": "سالم",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 120,
    "prepTime": 12,
    "ingredients": [
      "قارچ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "mushroom-onion",
    "name": "قارچ و پیاز",
    "emoji": "🍄",
    "cuisine": "سالم",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 130,
    "prepTime": 15,
    "ingredients": [
      "قارچ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "cabbage-carrot-plain",
    "name": "سالاد کلم",
    "emoji": "🥗",
    "cuisine": "سالاد",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 90,
    "prepTime": 8,
    "ingredients": [
      "کلم",
      "هویج"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": []
  },
  {
    "id": "yogurt-cucumber-plain",
    "name": "ماست و خیار (ساده)",
    "emoji": "🥒",
    "cuisine": "سالم",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 100,
    "prepTime": 4,
    "ingredients": [
      "ماست",
      "خیار"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": true
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "bread-cheese",
    "name": "نان و پنیر",
    "emoji": "🧀",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "normal",
    "calories": 300,
    "prepTime": 3,
    "ingredients": [
      "نان",
      "پنیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات"
    ]
  },
  {
    "id": "bread-egg",
    "name": "نان و تخم‌مرغ",
    "emoji": "🥪",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "normal",
    "calories": 330,
    "prepTime": 8,
    "ingredients": [
      "نان",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "تخم‌مرغ"
    ]
  },
  {
    "id": "bread-cheese-tomato",
    "name": "نان و پنیر و گوجه",
    "emoji": "🥪",
    "cuisine": "صبحانه‌ای",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "normal",
    "calories": 320,
    "prepTime": 5,
    "ingredients": [
      "نان",
      "پنیر",
      "گوجه"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات"
    ]
  },
  {
    "id": "baked-potato-cheese",
    "name": "سیب‌زمینی با پنیر",
    "emoji": "🥔",
    "cuisine": "فست‌فود",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "normal",
    "calories": 380,
    "prepTime": 35,
    "ingredients": [
      "سیب‌زمینی",
      "پنیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "boiled-potato",
    "name": "سیب‌زمینی پخته",
    "emoji": "🥔",
    "cuisine": "سالم",
    "meals": [
      "lunch",
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 160,
    "prepTime": 25,
    "ingredients": [
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "boiled-corn",
    "name": "ذرت پخته",
    "emoji": "🌽",
    "cuisine": "سالم",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 130,
    "prepTime": 15,
    "ingredients": [
      "ذرت"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "plain-fish",
    "name": "ماهی سرخ‌شده ساده",
    "emoji": "🐟",
    "cuisine": "دریایی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 380,
    "prepTime": 20,
    "ingredients": [
      "ماهی"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "ماهی"
    ]
  },
  {
    "id": "kalam-polo",
    "name": "کلم‌پلو",
    "emoji": "🍚",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 600,
    "prepTime": 50,
    "ingredients": [
      "کلم",
      "برنج",
      "گوشت چرخ‌کرده"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "havij-polo",
    "name": "هویج‌پلو با مرغ",
    "emoji": "🥕",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "heavy",
    "calories": 620,
    "prepTime": 50,
    "ingredients": [
      "هویج",
      "برنج",
      "مرغ"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "veg-stew",
    "name": "خوراک سبزیجات",
    "emoji": "🥗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 200,
    "prepTime": 25,
    "ingredients": [
      "هویج",
      "کدو",
      "سیب‌زمینی"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "veg-soup",
    "name": "سوپ سبزیجات",
    "emoji": "🍜",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "dinner"
    ],
    "weight": "light",
    "calories": 170,
    "prepTime": 30,
    "ingredients": [
      "هویج",
      "سیب‌زمینی",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "lentil-soup",
    "name": "سوپ عدس",
    "emoji": "🥣",
    "cuisine": "ایرانی",
    "meals": [
      "breakfast",
      "lunch",
      "dinner"
    ],
    "weight": "normal",
    "calories": 260,
    "prepTime": 35,
    "ingredients": [
      "عدس",
      "هویج",
      "پیاز"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "banana-yogurt",
    "name": "موز و ماست",
    "emoji": "🍌",
    "cuisine": "سالم",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 200,
    "prepTime": 3,
    "ingredients": [
      "موز",
      "ماست"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "banana-milk",
    "name": "موز و شیر",
    "emoji": "🥛",
    "cuisine": "سالم",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 230,
    "prepTime": 4,
    "ingredients": [
      "موز",
      "شیر"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "papcorn-khanegi",
    "name": "پاپ‌کورن خانگی",
    "emoji": "🍿",
    "cuisine": "سالم",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 320,
    "prepTime": 10,
    "ingredients": [
      "ذرت مخصوص پاپ‌کورن",
      "روغن",
      "نمک"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "ajil-shabneshini",
    "name": "آجیل شب‌نشینی",
    "emoji": "🥜",
    "cuisine": "ایرانی",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 590,
    "prepTime": 5,
    "ingredients": [
      "پسته",
      "بادام",
      "فندق",
      "کشمش"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "آجیل و مغزها"
    ]
  },
  {
    "id": "chips-sibzamini-khanegi",
    "name": "چیپس سیب‌زمینی خانگی",
    "emoji": "🥔",
    "cuisine": "سالم",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 480,
    "prepTime": 20,
    "ingredients": [
      "سیب‌زمینی",
      "روغن",
      "نمک"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "salad-olviyeh",
    "name": "سالاد الویه",
    "emoji": "🥗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "snack"
    ],
    "weight": "normal",
    "calories": 340,
    "prepTime": 30,
    "ingredients": [
      "سیب‌زمینی",
      "تخم‌مرغ",
      "مرغ",
      "خیارشور",
      "سس مایونز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "تخم‌مرغ"
    ]
  },
  {
    "id": "salad-makaroni",
    "name": "سالاد ماکارونی",
    "emoji": "🥗",
    "cuisine": "ایرانی",
    "meals": [
      "lunch",
      "snack"
    ],
    "weight": "normal",
    "calories": 350,
    "prepTime": 25,
    "ingredients": [
      "ماکارونی",
      "سوسیس",
      "خیارشور",
      "ذرت",
      "سس مایونز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "تخم‌مرغ"
    ]
  },
  {
    "id": "morgh-sokhari",
    "name": "مرغ سوخاری",
    "emoji": "🍗",
    "cuisine": "فست‌فود",
    "meals": [
      "dinner",
      "snack"
    ],
    "weight": "normal",
    "calories": 430,
    "prepTime": 30,
    "ingredients": [
      "مرغ",
      "آرد سوخاری",
      "تخم‌مرغ"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "تخم‌مرغ"
    ]
  },
  {
    "id": "naghet-morgh",
    "name": "ناگت مرغ خانگی",
    "emoji": "🍗",
    "cuisine": "فست‌فود",
    "meals": [
      "dinner",
      "snack"
    ],
    "weight": "light",
    "calories": 380,
    "prepTime": 25,
    "ingredients": [
      "مرغ چرخ‌کرده",
      "آرد سوخاری",
      "تخم‌مرغ",
      "پیاز"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "تخم‌مرغ"
    ]
  },
  {
    "id": "zeytoun-parvardeh",
    "name": "زیتون پرورده",
    "emoji": "🫒",
    "cuisine": "ایرانی",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 180,
    "prepTime": 15,
    "ingredients": [
      "زیتون",
      "گردو",
      "رب انار"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": true
    },
    "allergens": [
      "آجیل و مغزها"
    ]
  },
  {
    "id": "khorma-gerdou",
    "name": "خرما و گردو",
    "emoji": "🌰",
    "cuisine": "ایرانی",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 210,
    "prepTime": 5,
    "ingredients": [
      "خرما",
      "گردو"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "آجیل و مغزها"
    ]
  },
  {
    "id": "tost-penir-gerdou",
    "name": "تست پنیر و گردو",
    "emoji": "🍞",
    "cuisine": "ایرانی",
    "meals": [
      "breakfast",
      "snack"
    ],
    "weight": "light",
    "calories": 290,
    "prepTime": 8,
    "ingredients": [
      "نان تست",
      "پنیر",
      "گردو",
      "عسل"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "لبنیات",
      "آجیل و مغزها"
    ]
  },
  {
    "id": "halva",
    "name": "حلوا",
    "emoji": "🍮",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "snack"
    ],
    "weight": "normal",
    "calories": 410,
    "prepTime": 30,
    "ingredients": [
      "آرد گندم",
      "روغن",
      "شکر",
      "زعفران",
      "گلاب"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن"
    ]
  },
  {
    "id": "ferni",
    "name": "فرنی",
    "emoji": "🍮",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 250,
    "prepTime": 25,
    "ingredients": [
      "شیر",
      "آرد برنج",
      "شکر",
      "گلاب"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  },
  {
    "id": "masghati",
    "name": "مسقطی",
    "emoji": "🍮",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 300,
    "prepTime": 35,
    "ingredients": [
      "آرد برنج",
      "شکر",
      "روغن",
      "زعفران",
      "گلاب"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "sholeh-zard",
    "name": "شله‌زرد",
    "emoji": "🍮",
    "cuisine": "ایرانی سنتی",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 280,
    "prepTime": 40,
    "ingredients": [
      "آرد برنج",
      "شکر",
      "زعفران",
      "گلاب",
      "دارچین"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "salad-miveh",
    "name": "سالاد میوه",
    "emoji": "🍉",
    "cuisine": "سالم",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 140,
    "prepTime": 10,
    "ingredients": [
      "سیب",
      "موز",
      "پرتقال",
      "انگور"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": true,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "jelly-miveh",
    "name": "ژله میوه‌ای",
    "emoji": "🍮",
    "cuisine": "سالم",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 160,
    "prepTime": 15,
    "ingredients": [
      "پودر ژله",
      "میوه‌های فصل",
      "آب"
    ],
    "diet": {
      "vegetarian": false,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": []
  },
  {
    "id": "cake-sadeh-khanegi",
    "name": "کیک ساده خانگی",
    "emoji": "🍰",
    "cuisine": "ایرانی",
    "meals": [
      "snack"
    ],
    "weight": "normal",
    "calories": 380,
    "prepTime": 45,
    "ingredients": [
      "آرد",
      "تخم‌مرغ",
      "شکر",
      "روغن"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": false,
      "dairyFree": true,
      "lowCarb": false
    },
    "allergens": [
      "گلوتن",
      "تخم‌مرغ"
    ]
  },
  {
    "id": "bastani-khanegi",
    "name": "بستنی خانگی ساده",
    "emoji": "🍨",
    "cuisine": "سالم",
    "meals": [
      "snack"
    ],
    "weight": "light",
    "calories": 270,
    "prepTime": 20,
    "ingredients": [
      "شیر",
      "خامه",
      "شکر",
      "وانیل"
    ],
    "diet": {
      "vegetarian": true,
      "vegan": false,
      "glutenFree": true,
      "dairyFree": false,
      "lowCarb": false
    },
    "allergens": [
      "لبنیات"
    ]
  }
];

export const PANTRY_ITEMS = ["نمک","فلفل","روغن","سیر","زردچوبه","دارچین","شکر","آب"];
export const MEAL_LABELS = {"breakfast":"صبحانه","lunch":"ناهار","dinner":"شام","snack":"میان‌وعده"};
export const WEIGHT_LABELS = {"light":"سبک","normal":"معمولی","heavy":"سنگین"};
