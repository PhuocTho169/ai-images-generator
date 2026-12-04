/**
 * Minimal `cn` helper (shadcn-compatible call signature).
 * Joins truthy class values so components can compose conditional classes
 * without pulling in clsx / tailwind-merge.
 */
export function cn(...inputs) {
  return inputs.flat().filter(Boolean).join(" ")
}

export default cn
