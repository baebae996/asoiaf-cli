// Editorial index. People identify participants in the indexed scene, not a cast list.
// Each season module follows broadcast order. See guide.article for episode references.
export const threads = {
  crown: "The succession",
  court: "Power at court",
  sea: "The Velaryon fleet and the Stepstones",
  friends: "Rhaenyra and Alicent",
  dragons: "Dragons and their riders",
  drift: "The Driftmark succession",
  north: "Alliances in the North and Vale",
  revenge: "Retaliation between the two courts",
  rivers: "The Riverlands campaign",
  visions: "Daemon at Harrenhal",
  war: "Cole's campaign",
  seeds: "The dragonseeds",
  capital: "Life and rule in the capital",
  reach: "The Hightower campaign",
};
export type Thread = keyof typeof threads;
export const categories = [
  "political",
  "family",
  "office",
  "military",
  "dragon",
  "other",
] as const;
export function scene(
  episode: string,
  thread: Thread,
  type: (typeof categories)[number],
  location: string,
  people: string[],
  event: string,
  aliases: string[] = [],
  related: Thread[] = [],
) {
  return {
    episode,
    threads: [thread, ...related],
    type,
    location,
    people,
    highlight: false,
    familyChange: false,
    event,
    aliases,
  };
}
export function familyChange(...args: Parameters<typeof scene>) {
  return { ...scene(...args), familyChange: true };
}
export type Scene = ReturnType<typeof scene>;
export function highlight(row: Scene): Scene {
  return { ...row, highlight: true };
}
