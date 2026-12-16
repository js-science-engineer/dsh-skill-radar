import assert from "node:assert/strict";
import Module, { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const extensionPath = fileURLToPath(new URL("../adapters/vscode/dist/extension.js", import.meta.url));

test("VS Code extension activates, renders the radar webview, and copies text", async () => {
  const copied = [];
  const commands = new Map();
  let provider;
  const vscodeMock = {
    Uri: { parse: (value) => value, file: (value) => value },
    env: {
      clipboard: {
        writeText: async (text) => {
          copied.push(text);
        },
      },
    },
    commands: {
      registerCommand: (name, fn) => {
        commands.set(name, fn);
        return { dispose() {} };
      },
      executeCommand: async () => {},
    },
    window: {
      registerWebviewViewProvider: (_id, value) => {
        provider = value;
        return { dispose() {} };
      },
    },
    workspace: {
      getConfiguration: () => ({ get: () => [] }),
      workspaceFolders: [],
      onDidChangeConfiguration: () => ({ dispose() {} }),
    },
  };

  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === "vscode") return vscodeMock;
    return originalLoad.call(this, request, parent, isMain);
  };

  try {
    delete require.cache[require.resolve(extensionPath)];
    const extension = require(extensionPath);
    const context = { subscriptions: [], extensionUri: "file:///extension" };
    extension.activate(context);
    assert.ok(provider);
    assert.equal(typeof commands.get("skillRadar.open"), "function");
    assert.equal(typeof commands.get("skillRadar.refresh"), "function");

    let onMessage;
    const webviewView = {
      webview: {
        options: {},
        html: "",
        postMessage: async () => true,
        onDidReceiveMessage: (handler) => {
          onMessage = handler;
          return { dispose() {} };
        },
      },
      onDidDispose: () => ({ dispose() {} }),
    };
    provider.resolveWebviewView(webviewView);
    assert.match(webviewView.webview.html, /技能雷达/);
    assert.match(webviewView.webview.html, /节点地图/);
    assert.match(webviewView.webview.html, /script-src 'nonce-/);

    const script = webviewView.webview.html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/);
    assert.ok(script, "webview inline script should be present");
    new Function(script[1]);

    assert.equal(typeof onMessage, "function");
    await onMessage({ type: "copy", text: "请使用「测试」(test-skill)" });
    assert.deepEqual(copied, ["请使用「测试」(test-skill)"]);
    for (const disposable of context.subscriptions) disposable.dispose?.();
  } finally {
    Module._load = originalLoad;
  }
});
