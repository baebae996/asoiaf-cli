import test from "node:test";
import assert from "node:assert/strict";
import { Catalog } from "../dist/core/catalog.js";

const shared = {
  Cannibal: [],
  "Grey Ghost": [],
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

for (const canon of ["show", "book"])
  for (const lineage of ["legal", "biological"]) {
    test(
      canon +
        " / " +
        lineage +
        " pedigrees have valid reciprocal links and no ancestry cycles",
      () => {
        const db = new Catalog(canon, lineage);
        assert.equal(
          new Set(db.people.map((p) => p.id)).size,
          db.people.length,
        );
        assert.equal(
          new Set(db.people.map((p) => p.name)).size,
          db.people.length,
        );
        const complete = new Set();
        function visit(p, path) {
          assert.ok(!path.has(p), p.name);
          if (complete.has(p)) return;
          const parents = db.parents(p);
          assert.ok(parents.length <= 2);
          assert.equal(new Set(parents).size, parents.length);
          for (const q of parents) {
            assert.ok(db.children(q).includes(p));
            visit(q, new Set([...path, p]));
          }
          for (const id of p.partners ?? [])
            assert.ok(db.spouses(db.byId(id)).includes(p));
          for (const q of db.siblings(p)) assert.ok(db.siblings(q).includes(p));
          complete.add(p);
        }
        for (const pair of db.siblingPairs) for (const id of pair) db.byId(id);
        for (const p of db.people) visit(p, new Set());
      },
    );
  }
