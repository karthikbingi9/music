import {test} from "node:test";
import assert from "node:assert/strict";
import {scoreCatalog} from "../src/lib/scoring/deepCutEngine";
import {demos} from "../src/lib/mock-data/catalogs";
test("three complete fictional catalogs with bounded deterministic scores",()=>{assert.equal(demos.length,3);for(const c of demos){const s=scoreCatalog(c.tracks);assert.equal(s.length,24);assert.deepEqual(s,scoreCatalog(c.tracks));assert.ok(s.some(t=>t.gem));for(const t of s){assert.ok(t.popularity>=0&&t.popularity<=100);assert.ok(t.acclaim>=0&&t.acclaim<=100);assert.equal(t.disparity,t.acclaim-t.popularity);}}});
test("missing or streaming metrics are excluded",()=>{const t=demos[0].tracks[0];assert.deepEqual(scoreCatalog([{...t,listeners:undefined},{...t,source:"spotify"},{...t,source:"apple"},{...t,listeners:0}]),[]);});
