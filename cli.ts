import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";
import { performance } from "node:perf_hooks";
type Unit = {
  name: string;
  dir: string;
  deps: string[];
  scripts: Record<string, string>;
};
export function discover(root: string) {
  const pkgs = readdirSync(root, { withFileTypes: true })
    .filter(
      (d) =>
        d.isDirectory() && !["node_modules", ".git", "dist"].includes(d.name),
    )
    .flatMap((d) => {
      const dir = join(root, d.name);
      if (!readdirSync(dir).includes("package.json")) return [];
      const p = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
      if (!p.name) throw Error("Unnamed package " + dir);
      return [
        {
          name: String(p.name),
          dir,
          deps: Object.keys({
            ...p.dependencies,
            ...p.devDependencies,
            ...p.optionalDependencies,
          }),
          scripts: p.scripts ?? {},
        },
      ] as Unit[];
    });
  if (!pkgs.length) throw Error("No package folders found in " + root);
  const map = new Map(pkgs.map((p) => [p.name, p]));
  if (map.size !== pkgs.length) throw Error("Duplicate package name");
  for (const p of pkgs) p.deps = p.deps.filter((d) => map.has(d)).sort();
  return map;
}
export function order(graph: Map<string, Unit>) {
  const sorted: Unit[] = [],
    done = new Set<string>();
  function visit(id: string, path: string[]) {
    if (path.includes(id)) throw Error("Cycle: " + [...path, id].join(" -> "));
    if (done.has(id)) return;
    const pkg = graph.get(id)!;
    for (const dep of pkg.deps) visit(dep, [...path, id]);
    done.add(id);
    sorted.push(pkg);
  }
  for (const id of [...graph.keys()].sort()) visit(id, []);
  return sorted;
}
function execute(pkg: Unit, task: string) {
  const npm = process.env.npm_execpath;
  if (!npm) throw Error("Run via npm start");
  return (
    spawnSync(process.execPath, [npm, "run", "--silent", task], {
      cwd: pkg.dir,
      stdio: "inherit",
    }).status === 0
  );
}
export function run(packages: Unit[], tasks: string[], exec = execute) {
  const failed = new Set<string>();
  return packages.map((pkg) => {
    const start = performance.now();
    const blockers = pkg.deps.filter((d) => failed.has(d));
    let status = blockers.length ? "blocked" : "skipped";
    const ran: string[] = [];
    if (!blockers.length)
      for (const task of tasks) {
        if (!Object.hasOwn(pkg.scripts, task)) continue;
        ran.push(task);
        status = exec(pkg, task) ? "passed" : "failed";
        if (status === "failed") break;
      }
    if (["failed", "blocked"].includes(status)) failed.add(pkg.name);
    return {
      name: pkg.name,
      status,
      steps: ran.join(", "),
      blockedBy: blockers.join(", "),
      ms: Math.round(performance.now() - start),
    };
  });
}
if (import.meta.main) {
  const [root = "packages", ...args] = process.argv.slice(2);
  const packages = order(discover(resolve(root)));
  if (args[0] === "--plan")
    console.table(
      packages.map((p) => ({ name: p.name, dependencies: p.deps.join(", ") })),
    );
  else {
    const rows = run(packages, args.length ? args : ["build", "test"]);
    console.table(rows);
    if (rows.some((r) => r.status === "failed")) process.exitCode = 1;
  }
}
