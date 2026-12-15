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

await build({
  ...shared,
  entryPoints: ["src/client.tsx"],
  outfile: "lib/client.js",
  platform: "browser",
  format: "cjs",
  target: "es2020",
  jsx: "transform",
  external: ["react"]
});

