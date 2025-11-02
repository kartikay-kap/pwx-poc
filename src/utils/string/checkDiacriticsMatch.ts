export const checkDiacriticsMatch = (text1: string, text2: string): boolean => {
  try {
    const collator = new Intl.Collator("en", { sensitivity: "base" });
    return collator.compare(text1, text2) === 0;
  } catch (e) {
    return text1.toLowerCase() === text2.toLowerCase();
  }
};
