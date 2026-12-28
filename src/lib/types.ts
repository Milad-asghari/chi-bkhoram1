/* ===========================================================
   نوع‌های مشترک برنامه — «چی بخورم؟»
   =========================================================== */

export type Meal = "breakfast" | "lunch" | "dinner" | "snack";
export type LocationMode = "gps" | "manual";

export interface GeoCoords {
  lat: number;
  lng: number;
}

export interface AppLocation {
  mode: LocationMode;
  province?: string;
  city?: string;
  neighborhood?: string;
  label: string;
  coords?: GeoCoords;
  /** زمانی که موقعیت با reverse-geocoding تعیین شده */
  resolvedAt?: string;
}

export interface Profile {
  age: number | null;
  height: number | null;
  weight: number | null;
  gender: "" | "male" | "female";
  activity: "" | "low" | "medium" | "high";
  goal: "" | "lose" | "gain" | "maintain";
  favoriteFoods: string[];
  dislikedFoods: string[];
  allergies: string[];
  dietRestrictions: string[];
  specialDiet: string;
  budget: number | null;
  location: AppLocation | null;
}

export interface Condition {
  meal?: string;
  time?: number | null;
  budget?: number | null;
  cuisine?: string;
  weightPref?: "" | "light" | "normal" | "heavy";
  excludeToday?: string[];
  wantTerms?: string[];
  preferHealthy?: boolean;
  freeText?: string;
}

export interface FridgeItem {
  id: string; // کلید یکتا
  name: string; // نام نمایشی (کانن)
  qty: number | null; // مقدار (اختیاری)
  unit: string; // واحد
  expiry: string | null; // تاریخ انقضا ISO (اختیاری)
  addedAt: string;
  category: string;
}

export interface ScoredFood {
  food: import("./foods").Food;
  score: number;
  raw: number;
  factors: string[];
  excluded: boolean;
  wantHit: boolean;
}

export interface FeedbackState {
  liked: string[]; // foodId
  disliked: string[]; // foodId
  /** غذاهایی که در نتیجه‌ی «نمی‌خوام» رد شده‌اند؛ در همین جلسه تکرار نمی‌شوند */
  rejectedThisSession: string[];
}

export interface PriceQuote {
  amount: number;
  currency: string;
  source: string;
  sourceUrl?: string;
  fetchedAt: string;
}

export interface PlanDay {
  day: string;
  slots: Record<string, string | null>;
}

export interface ScoredFood {
  food: import("./foods").Food;
  score: number;
  raw: number;
  factors: string[];
  excluded: boolean;
  wantHit: boolean;
}

export interface RealRestaurant {
  id: string; // osm type/id
  name: string;
  type: string; // restaurant | fast_food | cafe
  cuisine?: string;
  lat: number;
  lng: number;
  distanceM: number;
  address?: string;
  phone?: string;
  website?: string;
  openingHours?: string;
  takeaway?: string;
  osmUrl: string;
  mapsUrl: string;
  source: string; // نام منبع داده
  fetchedAt: string;
}
