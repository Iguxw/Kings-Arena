import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const wrangler = resolve(projectRoot, "node_modules/wrangler/bin/wrangler.js");
const persistTo = ".wrangler/state";

if (!existsSync(wrangler)) {
  throw new Error("Wrangler não encontrado. Execute npm ci dentro de kings-arena.");
}

function run(args) {
  const result = spawnSync(
    process.execPath,
    [
      wrangler,
      "d1",
      "execute",
      "DB",
      "--config",
      "wrangler.local.jsonc",
      "--local",
      "--persist-to",
      persistTo,
      ...args,
    ],
    { cwd: projectRoot, encoding: "utf8" },
  );

  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.stderr.write(result.stderr || "");
    throw new Error("Não foi possível preparar o banco D1 local.");
  }
  return result.stdout;
}

function hasTable(table) {
  const output = run([
    "--command",
    `SELECT name FROM sqlite_master WHERE type='table' AND name='${table}'`,
    "--json",
  ]);
  const response = JSON.parse(output);
  return response.some((batch) => batch.results?.some((row) => row.name === table));
}

for (const [table, migration] of [
  ["arena_state", "drizzle/0000_moaning_thunderbolts.sql"],
  ["integration_secrets", "drizzle/0001_glorious_thor_girl.sql"],
]) {
  if (hasTable(table)) {
    console.log(`Tabela ${table}: já existe.`);
    continue;
  }
  run(["--file", migration]);
  console.log(`Tabela ${table}: criada.`);
}
