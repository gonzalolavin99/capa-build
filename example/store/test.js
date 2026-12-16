import assert from "node:assert/strict";
import * as m from "./dist/index.js";

assert.equal(m.receipt(), "Due: 450");
