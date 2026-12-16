import assert from "node:assert/strict";
import * as m from "./dist/index.js";

assert.equal(m.total(1.25, 4), 500);
