import test from "node:test";
import assert from "node:assert/strict";
import { discover, order, run } from "./cli.ts";
test("cycle detection before execution", () => {
  const graph = discover("example");
  graph.get("core")!.deps.push("store");
  assert.throws(() => order(graph), /Cycle/);
});
test("failure only blocks transitive consumers", () => {
  const graph = order(discover("example"));
  const result = run(
    graph,
    ["build", "test"],
    (pkg, task) => pkg.name !== "core" || task !== "test",
  );
  assert.deepEqual(Object.fromEntries(result.map((r) => [r.name, r.status])), {
    core: "failed",
    pricing: "blocked",
    store: "blocked",
    reports: "passed",
  });
});
test("plan respects dependencies and skip semantics", () => {
  const list = order(discover("example"));
  assert.ok(
    list.findIndex((p) => p.name === "pricing") <
      list.findIndex((p) => p.name === "store"),
  );
  assert.ok(run(list, ["missing"]).every((r) => r.status === "skipped"));
});
