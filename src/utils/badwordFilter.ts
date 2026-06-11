import badwords from '@/../mock/badwords.json';

export function containsBadword(text: string): boolean {
  const lowerText = text.toLowerCase();
  return badwords.some(word => lowerText.includes(word.toLowerCase()));
}

export function filterBadword(text: string): string {
  let result = text;
  badwords.forEach(word => {
    const regex = new RegExp(word, 'gi');
    result = result.replace(regex, '*'.repeat(word.length));
  });
  return result;
}

export function filterBadWords(text: string): {
  hasBadWord: boolean;
  foundWords: string[];
  filteredText: string;
} {
  const lowerText = text.toLowerCase();
  const foundWords = badwords.filter((word) =>
    lowerText.includes(word.toLowerCase())
  );
  let filteredText = text;
  badwords.forEach((word) => {
    const regex = new RegExp(word, 'gi');
    filteredText = filteredText.replace(regex, '*'.repeat(word.length));
  });
  return {
    hasBadWord: foundWords.length > 0,
    foundWords,
    filteredText,
  };
}

export const BADWORD_ERROR_MESSAGE = '宜摄念，勿造口业';
