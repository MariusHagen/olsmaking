import { test } from "node:test";
import assert from "node:assert/strict";
import { gjengen } from "../site/gjeng.mjs";

test("uten navn står det Gjengen, og eierformen midt i en setning har liten forbokstav", () => {
  for (const tomt of [undefined, null, "", "   "]) {
    assert.deepEqual(gjengen(tomt), { navn: "Gjengen", eier: "Gjengens", eierIsetning: "gjengens", satt: false });
  }
});

test("et navn får s i eierform, eller apostrof når det slutter på s, x eller z", () => {
  assert.equal(gjengen("Naboene").eier, "Naboenes");
  assert.equal(gjengen("  Naboene  ").navn, "Naboene");
  assert.equal(gjengen("Mats").eier, "Mats'");
  assert.equal(gjengen("Felix").eier, "Felix'");
  assert.equal(gjengen("Inez").eier, "Inez'");
  assert.equal(gjengen("Kontoret").eierIsetning, "Kontorets");
});

test("store bokstaver på slutten får også apostrof", () => {
  assert.equal(gjengen("TEAM BOSS").eier, "TEAM BOSS'");
});
