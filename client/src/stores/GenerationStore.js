import { create } from "zustand"

/**
 * Generation state interface
 * @typedef {Object} GenerationState
 * @property {boolean} isGenerating - Whether a generation is in progress
 * @property {"PENDING" | "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED"} generationStatus - The current generation status
 * @property {string | null} generationId - The current generation ID
 * @param {boolean} isGenerating - Whether a generation is in progress
 * @param {"PENDING" | "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED"} status - The generation status
 */
export const useGenerationStore = create((set) => ({
  isGenerating: false,
  generationStatus: "PENDING",
  generationId: null,
  setGenerating: (isGenerating) => set({ isGenerating }),
  setStatus: (status) => set({ generationStatus: status }),
  setGenerationId: (id) => set({ generationId: id }),
  reset: () => set({
    isGenerating: false,
    generationStatus: "PENDING",
    generationId: null,
  }),
}))
