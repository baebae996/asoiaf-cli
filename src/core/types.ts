export type Canon = "show" | "book";
export interface Person {
  location?: string;
  biography?: string;
  id: string;
  name: string;
  gender: string;
  house?: string;
  parents?: string[];
  partners?: string[];
  faction?: string;
  titles?: string[];
  aliases?: string[];
  page: string;
  actors?: string[];
  episodes?: string[];
  birth?: number;
  age?: number;
  ageSeason?: number;
}
export interface House {
  name: string;
  region: string;
  seat: string;
  liege: string;
  words: string;
  arms: string;
  heads: string[];
  faction: string;
  wealth: string;
  branches?: string[];
  lands?: Record<string, string[]>;
  root?: string;
}
export interface Dragon {
  name: string;
  riders: string[];
  trait: string;
  size: string;
  faction: string;
  aliases: string[];
}
