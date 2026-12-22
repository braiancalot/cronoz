import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: { classGroups: { shadow: [{ shadow: ["card"] }] } },
});

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
