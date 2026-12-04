import { create } from "zustand"

/**
 * Model store state interface
 * @typedef {Object} ModelState
 * @property {string} id - The model ID
 * @property {string} name - The model name
 * @property {string} slug - The model slug
 * @property {string} description - The model description
 * @property {boolean} isActive - Whether the model is active
 */

/**
 * Create the model store
 * @returns {import("zustand").CreateStore<ModelState>} The model store
 */
export const useModelStore = create((set) => ({
  id: "",
  name: "",
  slug: "",
  description: "",
  isActive: false,
}))
