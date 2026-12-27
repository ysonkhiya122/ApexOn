/**
 * Nationality → flag emoji mapping for F1 drivers and constructors.
 * Used by avatar/badge components since the Jolpica API provides no photos.
 */
export const nationalityFlag = (nationality: string): string => {
  const map: Record<string, string> = {
    British: '🇬🇧',
    Dutch: '🇳🇱',
    Monegasque: '🇲🇨',
    Spanish: '🇪🇸',
    French: '🇫🇷',
    German: '🇩🇪',
    Italian: '🇮🇹',
    Australian: '🇦🇺',
    Mexican: '🇲🇽',
    Japanese: '🇯🇵',
    Austrian: '🇦🇹',
    Belgian: '🇧🇪',
    Brazilian: '🇧🇷',
    Canadian: '🇨🇦',
    Chinese: '🇨🇳',
    Colombian: '🇨🇴',
    Danish: '🇩🇰',
    Finnish: '🇫🇮',
    Hungarian: '🇭🇺',
    Indian: '🇮🇳',
    Irish: '🇮🇪',
    'New Zealander': '🇳🇿',
    Polish: '🇵🇱',
    Portuguese: '🇵🇹',
    Russian: '🇷🇺',
    'South African': '🇿🇦',
    'South Korean': '🇰🇷',
    Swedish: '🇸🇪',
    Thai: '🇹🇭',
    Turkish: '🇹🇷',
    Ukrainian: '🇺🇦',
    American: '🇺🇸',
    Argentine: '🇦🇷',
    Chilean: '🇨🇱',
    Czech: '🇨🇿',
    Romanian: '🇷🇴',
    'San Marino': '🇸🇲',
    Singaporean: '🇸🇬',
    'United States': '🇺🇸',
  };
  return map[nationality] || '🏁';
};

/** Extract initials from a full name (e.g. "Fernando Alonso" → "FA"). */
export const initials = (...parts: string[]): string => {
  const clean = parts
    .filter(Boolean)
    .map((part) => part.trim())
    .filter(Boolean);
  if (clean.length === 0) return '?';
  if (clean.length === 1) return clean[0].slice(0, 2).toUpperCase();
  return (clean[0][0] + clean[1][0]).toUpperCase();
};
