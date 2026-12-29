import episode from "./episode/commands/index.js";
import character from "./character/commands/index.js";
import dragon from "./dragon/commands/index.js";
import faction from "./faction/commands/index.js";
import house from "./house/commands/index.js";
import institution from "./institution/commands/index.js";
import map from "./map/commands/index.js";
import military from "./military/commands/index.js";
import relation from "./character/commands/global-relation.js";
import timeline from "./timeline/commands/index.js";
export const commands = [
  ...episode,
  ...character,
  ...dragon,
  ...faction,
  ...house,
  ...institution,
  ...map,
  ...military,
  relation,
  ...timeline,
];
