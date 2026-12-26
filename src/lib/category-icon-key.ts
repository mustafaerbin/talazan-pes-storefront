/** Kategori adından ikon anahtarı çıkarır (yalnızca görsel; veri modeli değişmez). */
export type CategoryIconKey =
  | "shoe"
  | "bed"
  | "car-care"
  | "car"
  | "shirt"
  | "bag"
  | "phone"
  | "gem"
  | "tag";

const RULES: Array<[RegExp, CategoryIconKey]> = [
  [/ayakkab|terlik|sandalet|bot\b|sneaker/i, "shoe"],
  [/yatak|kamp|uyku/i, "bed"],
  [/bak[ıi]m|temizlik|cila|oto\s/i, "car-care"],
  [/ara[çc]|oto|otomobil/i, "car"],
  [/giyim|tişört|tisort|gömlek|mont|palto|elbise/i, "shirt"],
  [/çanta|canta|aksesuar/i, "bag"],
  [/telefon|elektronik|kulakl/i, "phone"],
  [/takı|taki|mücevher|saat/i, "gem"],
];

export function categoryIconKey(name: string): CategoryIconKey {
  const n = name.toLocaleLowerCase("tr-TR");
  for (const [re, key] of RULES) if (re.test(n)) return key;
  return "tag";
}
