# Capa

Dependency-aware serial task runner for TypeScript and JavaScript workspaces.

## Quick start

Use Node.js 24.20 or later in the 24.x series and npm. Install with `npm ci` including optional dependencies and package install scripts. Once installed, the demo runs locally.

Run `npm run demo` for a four-package sample. Core supplies pricing, store consumes pricing, and reports runs independently. Set CAPA_FAIL=1 for one run to simulate a failed core test. Reports still passes while pricing and store are blocked.

## Local workspace

```sh
npm start -- example --plan
npm start -- example build test
npm start -- ../my-project/packages test
```

Pass a directory of immediate package folders. Install each project's dependencies first. Run only on trusted workspaces because package scripts execute locally. No glob expansion or nested discovery.

The CLI links local packages by name from dependencies, devDependencies and optionalDependencies, ignoring version ranges. A sorted depth-first traversal rejects cycles before executing scripts. The runner invokes npm serially with inherited output, skips missing scripts and reports elapsed time and blocked dependents. Failure sets exit code 1. The example build copies JS modules into dist and the tests import those outputs.

## Verification

Run `npm run check` for strict TypeScript checks and `npm test` for the test suite. See [Roadmap](ROADMAP.md) for future work. MIT licensed.
