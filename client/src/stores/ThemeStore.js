import { create } from "zustand"

/**
 * Theme store state interface
 * @typedef {Object} ThemeState
 * @property {string} id - The theme ID
 * @property {string} name - The theme name
 * @property {string} slug - The theme slug
 * @property {string} description - The theme description
 * @property {string} previewImage - The preview image URL
 * @property {boolean} isActive - Whether the theme is active
 */

/**
 * Create the theme store
 * @returns {import("zustand").CreateStore<ThemeState>} The theme store
 */
export const useThemeStore = create((set) => ({
  id: "",
  name: "",
  slug: "",
  description: "",
  previewImage: "",
  isActive: false,
}))
