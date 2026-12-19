/**
 * Sanitizes a string by removing
 * - All non-alphanumeric characters
 * - Trim
 * - Lowercase
 */
export const sanitizeString = (str: string) => {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 ]/gi, "");
};
