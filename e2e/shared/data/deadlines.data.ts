const IMPORTANT_ENTITY = {
  'Wpis do wykazu': '3 października 2026 r. termin minął',
  'Wdrożenie obowiązków': '3 kwietnia 2027 r.',
  'Kary pieniężne': '3 kwietnia 2028 r.',
};

export const DEADLINES = {
  essentialEntity: {
    'Wpis do wykazu': IMPORTANT_ENTITY['Wpis do wykazu'],
    'Wdrożenie obowiązków': IMPORTANT_ENTITY['Wdrożenie obowiązków'],
    'Pierwszy audyt podmiotu kluczowego': '3 kwietnia 2028 r.',
    'Kary pieniężne': IMPORTANT_ENTITY['Kary pieniężne'],
  },
  importantEntity: IMPORTANT_ENTITY,
  none: {},
} as const;
