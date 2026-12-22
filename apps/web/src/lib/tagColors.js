import { tagKey } from "@/lib/tags.js";

// Neighboring slots alternate hue families. The primary teal range (170-200)
// stays empty so a tag never reads as the live-device indicator.
export const TAG_PALETTE = [
  { label: "Violeta", color: "var(--tag-violet)" },
  { label: "Laranja", color: "var(--tag-orange)" },
  { label: "Azul", color: "var(--tag-blue)" },
  { label: "Verde", color: "var(--tag-green)" },
  { label: "Magenta", color: "var(--tag-magenta)" },
  { label: "Âmbar", color: "var(--tag-amber)" },
  { label: "Céu", color: "var(--tag-sky)" },
  { label: "Coral", color: "var(--tag-coral)" },
  { label: "Lima", color: "var(--tag-lime)" },
  { label: "Índigo", color: "var(--tag-indigo)" },
  { label: "Rosa", color: "var(--tag-pink)" },
  { label: "Oliva", color: "var(--tag-olive)" },
  { label: "Roxo", color: "var(--tag-purple)" },
  { label: "Vermelho", color: "var(--tag-red)" },
];

function tagHash(name) {
  const key = tagKey(name);
  let hash = 1779033703 ^ key.length;

  for (let index = 0; index < key.length; index += 1) {
    hash = Math.imul(hash ^ key.charCodeAt(index), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }

  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return (hash ^ (hash >>> 16)) >>> 0;
}

export function tagPaletteIndex(name) {
  return tagHash(name) % TAG_PALETTE.length;
}

export function tagPaletteEntry(name) {
  return TAG_PALETTE[tagPaletteIndex(name)];
}

export function tagColor(name) {
  return tagPaletteEntry(name).color;
}
