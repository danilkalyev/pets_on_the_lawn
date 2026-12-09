import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const folder = mkdtempSync(join(tmpdir(), "lawn-check-"));
const groups = process.argv.slice(2);
if (groups.some((group) => !["unit", "integration"].includes(group))) {
  throw new Error("Укажите unit или integration.");
}
try {
  for (const group of groups.length ? groups : ["unit", "integration"]) {
    const tests = readdirSync(join("tests", group))
      .filter((name) => name.endsWith(".test.ts"))
      .sort();
    for (const test of tests) {
      const file = join(folder, `${group}-${test}.mjs`);
      await build({
        entryPoints: [join("tests", group, test)],
        outfile: file,
        bundle: true,
        platform: "node",
        format: "esm",
        define: { "import.meta.env.BASE_URL": '"./"' },
      });
      const result = spawnSync(process.execPath, [file], { stdio: "inherit" });
      if (result.status !== 0) {
        process.exitCode = result.status ?? 1;
        break;
      }
    }
    if (process.exitCode) break;
  }
} finally {
  rmSync(folder, { recursive: true, force: true });
}
