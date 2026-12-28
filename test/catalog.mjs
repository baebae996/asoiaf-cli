import test from "node:test";
import assert from "node:assert/strict";
import { Catalog } from "../dist/catalog.js";

const shared = {
  Vhagar: ["visenya", "baelon", "laena", "aemond"],
  Caraxes: ["aemon", "daemon"],
  Meleys: ["alyssa", "rhaenys"],
  Syrax: ["rhaenyra"],
  Sunfyre: ["aegon"],
  Dreamfyre: ["elderRhaena", "helaena"],
  Tessarion: ["daeron"],
  Vermithor: ["jae", "hugh"],
  Silverwing: ["alysanne", "ulf"],
  Seasmoke: ["laenor", "addam"],
  Moondancer: ["baela"],
  Vermax: ["jace"],
  Arrax: ["luke"],
  Tyraxes: ["joff"],
  Meraxes: ["conquerorR"],
  Quicksilver: ["aenys", "uncrowned"],
  Stormcloud: ["aegon3"],
};
for (const canon of ["show", "book"]) {
  test(canon + " rider histories and reverse lookups agree", () => {
    const db = new Catalog(canon, "legal");
    const expected = {
      ...shared,
      ...(canon === "show"
        ? {
            Balerion: ["daenys", "aegon1", "maegor", "viserys"],
            Sheepstealer: ["rhaena"],
          }
        : {
            Balerion: ["aegon1", "maegor", "aerea", "viserys"],
            Sheepstealer: ["nettles"],
            Morning: ["rhaena"],
          }),
    };
    assert.deepEqual(
      Object.fromEntries(db.dragons.map((d) => [d.name, d.riders])),
      expected,
    );
    for (const d of db.dragons)
      for (const id of d.riders) assert.deepEqual(db.mounts(db.byId(id)), [d]);
  });
}
