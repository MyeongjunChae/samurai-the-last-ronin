export interface Chapter {
  id: string;
  number: string;
  value: number;
  eyebrow: string;
  title: string;
  label: string;
  titleLines: string[];
  description: string;
  jp: string;
  scene: "village" | "forest" | "shrine" | "castle" | "duel" | "sunrise";
  align: "left" | "right" | "center";
  accent: string;
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: "chapter-1",
    number: "I",
    value: 1,
    eyebrow: "A Legend Written in Silence",
    title: "The Last Ronin",
    label: "The Forgotten Village",
    titleLines: ["THE LAST", "RONIN."],
    description:
      "In a world consumed by war, one warrior walks a path of honor, vengeance and redemption.",
    jp: "村",
    scene: "village",
    align: "left",
    accent: "#E9A34D",
  },
  {
    id: "chapter-2",
    number: "II",
    value: 2,
    eyebrow: "Chapter II — The Silent Forest",
    title: "Where Every Shadow Hides a Story",
    label: "The Silent Forest",
    titleLines: ["WHERE EVERY SHADOW", "HIDES A STORY."],
    description:
      "The bamboo remembers every footstep. Beyond the torii, the living world holds its breath.",
    jp: "森",
    scene: "forest",
    align: "right",
    accent: "#9DB8A1",
  },
  {
    id: "chapter-3",
    number: "III",
    value: 3,
    eyebrow: "Chapter III — The Ronin's Oath",
    title: "A Warrior Without a Master",
    label: "The Ronin's Oath",
    titleLines: ["A WARRIOR", "WITHOUT A MASTER."],
    description:
      "He swore an oath to the dead. The blade at his side carries the names of everyone he could not save.",
    jp: "誓",
    scene: "shrine",
    align: "left",
    accent: "#E8A0B2",
  },
  {
    id: "chapter-4",
    number: "IV",
    value: 4,
    eyebrow: "Chapter IV — The Enemy Fortress",
    title: "The Past Cannot Remain Buried",
    label: "The Enemy Fortress",
    titleLines: ["THE PAST CANNOT", "REMAIN BURIED."],
    description:
      "Behind these walls waits the man who burned his village. Tonight, the fortress will answer for it.",
    jp: "城",
    scene: "castle",
    align: "right",
    accent: "#B52632",
  },
  {
    id: "chapter-5",
    number: "V",
    value: 5,
    eyebrow: "Chapter V — The Final Duel",
    title: "Honor Is Paid in Steel",
    label: "The Final Duel",
    titleLines: ["HONOR IS PAID", "IN STEEL."],
    description:
      "Moonlight on a wet blade. Two warriors. One truth. The space between heartbeats becomes an eternity.",
    jp: "刃",
    scene: "duel",
    align: "left",
    accent: "#C9D7E8",
  },
  {
    id: "chapter-6",
    number: "VI",
    value: 6,
    eyebrow: "Chapter VI — The Last Ronin",
    title: "The End of One Legend",
    label: "The Last Ronin",
    titleLines: ["THE END OF", "ONE LEGEND.", "THE BEGINNING", "OF ANOTHER."],
    description:
      "The beginning of another. Some battles are fought with a sword. Others are fought within.",
    jp: "道",
    scene: "sunrise",
    align: "center",
    accent: "#E9A34D",
  },
] as const;

export function chapterById(id: string): Chapter | undefined {
  return CHAPTERS.find((chapter) => chapter.id === id);
}
