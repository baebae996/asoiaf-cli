import { Command, Option, InvalidArgumentError } from "commander";
export interface Flags {
  character?: string;
  location?: string;
  match?: string;
  organization?: string;
  detail: "simple" | "detailed";
  continent?: string;
  at?: string;
  ages?: boolean;
  lineage?: string;
  current?: boolean;
  wild?: boolean;
  status?: string;
  condition?: string;
  season?: string;

  zoom?: string;
  nearby?: boolean;
  depth: number;
  from?: number;
  to?: number;
  limit?: number;
  house?: string;
  gender?: string;
  faction?: string;
  region?: string;
  rider?: string | boolean;
  title?: string;
  episode?: string;
  appeared?: boolean;
  sort?: string;
  type?: string;
  history?: boolean;
  line?: string;
  direction?: string;
  siblings?: boolean;
  spouses?: boolean;
  generation?: number;
  recursive?: boolean;
  riders?: boolean;
  root?: string;
  includeSpouses?: boolean;
  includeBranches?: boolean;
  all?: boolean;
}
export function positive(value: string) {
  if (
    !/^\d+$/.test(value) ||
    Number(value) < 1 ||
    !Number.isSafeInteger(Number(value))
  )
    throw new InvalidArgumentError("Expected a positive integer");
  return Number(value);
}
export function choice(
  command: Command,
  key: string,
  choices: string[],
  fallback?: string,
) {
  const option = new Option("--" + key + " <value>").choices(choices);
  if (fallback) option.default(fallback);
  command.addOption(option);
}
export function range(command: Command) {
  command
    .option("--from <year>", "Start year AC", positive)
    .option("--to <year>", "End year AC", positive);
}
export function treeOptions(c: Command) {
  c.option("--depth <generations>", "Generations to expand", positive, 2);
}
