export function sessionTypeLabel(value: string): string {
  if (value.toLowerCase() === "private" || value.toLowerCase() === "onsite") return "Onsite";
  if (value.toLowerCase() === "online") return "Online";
  return value.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}
