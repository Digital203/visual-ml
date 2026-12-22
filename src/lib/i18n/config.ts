export type Locale = "zh" | "en";

export const LOCALES: { id: Locale; label: string; short: string }[] = [
  { id: "zh", label: "中文", short: "中" },
  { id: "en", label: "English", short: "EN" },
];

export const DEFAULT_LOCALE: Locale = "zh";
export const LOCALE_STORAGE_KEY = "vml-locale";
