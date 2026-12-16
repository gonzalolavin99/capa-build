import assert from "node:assert/strict";
import * as m from "./dist/index.js";

assert.equal(m.summary([4, 5]), 9);
