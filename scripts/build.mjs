import { build } from "esbuild";
import { chmodSync, copyFileSync, readFileSync } from "node:fs";

const packageVersion = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8")
).version;

const shared = {
  bundle: true,
  sourcemap: false,
  logLevel: "info"
};

await build({
  ...shared,
  entryPoints: ["src/core.ts"],
  outfile: "lib/core.js",
  platform: "node",
  format: "esm",
  target: "node22",
  external: ["node:*", "yaml"]
});

await build({
  ...shared,
  entryPoints: ["src/cli.ts"],
  outfile: "lib/cli.js",
  platform: "node",
  format: "esm",
  target: "node22",
  external: ["node:*"],
  define: {
    __SKILL_RADAR_VERSION__: JSON.stringify(String(packageVersion))
  },
  banner: {
    js: [
      "#!/usr/bin/env node",
      "import { createRequire as __srCreateRequire } from 'node:module';",
      "const require = __srCreateRequire(import.meta.url);"
    ].join("\n")
  }
});
copyFileSync("lib/cli.js", "skills/skill-radar/skill-radar.mjs");
try {
  chmodSync("lib/cli.js", 0o755);
  chmodSync("skills/skill-radar/skill-radar.mjs", 0o755);
} catch {
  // Windows permissions are inherited; Unix gets executable bits.
}

await build({
  ...shared,
  entryPoints: ["src/index.ts"],
  outfile: "lib/index.js",
  platform: "node",
  format: "esm",
  target: "node22",
  external: ["node:*", "yaml"]
});

// DSH client bundles are not plain CommonJS files: the web loader evaluates
// them in a browser scope and expects a lazy factory registered through
// `window.__ModuleLoader__.load`. Keep esbuild's CJS transform for dependency
// handling, then provide the small module/exports/require environment inside
// that factory.
await build({
  ...shared,
  entryPoints: ["src/client.tsx"],
  outfile: "lib/client.js",
  platform: "browser",
  format: "cjs",
  target: "es2020",
  jsx: "transform",
  external: ["react"],
  banner: {
    js: [
      "window.__ModuleLoader__.load({",
      "  id: 'dsh-skill-radar',",
      "  factory: (require) => {",
      "    var module = { exports: {} };",
      "    var exports = module.exports;"
    ].join("\n")
  },
  footer: {
    js: ["    return module.exports;", "  }", "});"].join("\n")
  }
});
