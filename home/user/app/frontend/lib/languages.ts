export const LANGUAGES = [
    'English',
    'Amharic',
    'Somali',
    'Oromo',
    'Tigrinya',
    'Arabic',
] as const;

export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_FLAGS: Record<Language, string> = {
    English: '🇺🇸',
    Amharic: '🇪🇹',
    Somali: '🇸🇴',
    Oromo: '🇪🇹',
    Tigrinya: '🇪🇷',
    Arabic: '🇸🇦',
};

export const LANGUAGE_NATIVE: Record<Language, string> = {
    English: 'English',
    Amharic: 'አማርኛ',
    Somali: 'Soomaali',
    Oromo: 'Afaan Oromoo',
    Tigrinya: 'ትግርኛ',
    Arabic: 'العربية',
};
