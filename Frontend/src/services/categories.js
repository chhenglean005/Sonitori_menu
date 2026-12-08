const STORAGE_KEY = "grand-hotel-menu-categories";

function normalizeLegacyCategories(value) {
  if (!Array.isArray(value) || value.some((category) => typeof category !== "string")) {
    throw new Error("Saved categories have an invalid format. Clear the saved menu categories and try again.");
  }

  return value
    .map((category) => category.trim())
    .filter((category, index, list) => (
      category &&
      category.toLowerCase() !== "all" &&
      list.findIndex((other) => other.toLowerCase() === category.toLowerCase()) === index
    ));
}

export function getLegacyCategories() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === null) return [];

  try {
    return normalizeLegacyCategories(JSON.parse(saved));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("Saved categories could not be read. Clear the saved menu categories and try again.");
    }
    throw error;
  }
}

export function clearLegacyCategories() {
  window.localStorage.removeItem(STORAGE_KEY);
}
