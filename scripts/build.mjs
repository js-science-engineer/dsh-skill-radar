import { build } from "esbuild";

const shared = {
  bundle: true,
  sourcemap: false,
  logLevel: "info"
};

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
