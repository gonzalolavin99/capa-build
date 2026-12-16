import assert from "node:assert/strict";
import * as m from "./dist/index.js";
if (process.env.CAPA_FAIL === "1") throw Error("Simulated failure");
assert.equal(m.cents(2.25), 225);
