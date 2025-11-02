export const formatProductURL = (input: string): string => {
  return (
    input
      // Convert to lowercase
      .toLowerCase()
      // Remove any parentheses, trademarks, and copyright symbols
      .replace(/[()™©]/g, "")
      // Replace '+', '_', '.', and '/' with '-'
      .replace(/[+_.\/]/g, "-")
      // Remove special escape characters like &, <, >, ", and '
      .replace(/[&<>\"']/g, "")
      // Replace multiple consecutive '-' with a single '-'
      .replace(/-+/g, "-")
      // Remove any leading or trailing '-'
      .replace(/^-|-$/g, "")
  );
};
