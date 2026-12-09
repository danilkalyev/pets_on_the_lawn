import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const folder = mkdtempSync(join(tmpdir(), "lawn-check-"));
try {
  const file = join(folder, "rules.mjs");
  await build({
    entryPoints: ["tests/rules.ts"],
    outfile: file,
    bundle: true,
    platform: "node",
    format: "esm",
    define: { "import.meta.env.BASE_URL": '"./"' },
  });
  const result = spawnSync(process.execPath, [file], { stdio: "inherit" });
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(folder, { recursive: true, force: true });
}
