import { randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import * as vscode from "vscode";
import {
  SOURCE_LABELS,
  buildChainChecklist,
  buildFlowPrompt,
  collectSkills,
  defaultRefinementFile,
  defaultSkillSources,
  recommendSkills,
  type Recommendation,
  type SkillSource,
} from "../../../src/core";
import { renderWebviewHtml } from "./webview";

function expandHome(value: string): string {
  if (value === "~") return homedir();
  if (value.startsWith("~/") || value.startsWith("~\\")) return join(homedir(), value.slice(2));
  return value;
}

function parseExtraSkillDir(value: string): SkillSource {
  const eq = value.indexOf("=");
  const hasKey = eq > 0 && !/^[A-Za-z]:[\\/]/.test(value);
  const key = hasKey ? value.slice(0, eq) : "custom";
  const rawDir = hasKey ? value.slice(eq + 1) : value;
  return { key, dir: resolve(expandHome(rawDir.trim())) };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class SkillRadarViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = "skillRadar.sidebar";

  private view?: vscode.WebviewView;
  private lastTask = "";
  private recommendation?: Recommendation;

  constructor(private readonly extensionUri: vscode.Uri) {}

  resolveWebviewView(webviewView: vscode.WebviewView): void {
    this.view = webviewView;
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.extensionUri],
    };
    webviewView.webview.html = renderWebviewHtml(randomBytes(16).toString("base64url"));
    webviewView.webview.onDidReceiveMessage((message) => {
      void this.onMessage(message);
    });
    webviewView.onDidDispose(() => {
      if (this.view === webviewView) this.view = undefined;
    });
  }

  async refresh(): Promise<void> {
    try {
      const { skills, categories } = await collectSkills({ sources: this.sources(), refineFile: defaultRefinementFile() });
      await this.post({
        type: "skills",
        skills,
        categories,
        sourceLabels: SOURCE_LABELS,
      });
      if (this.lastTask) await this.recommend(this.lastTask);
    } catch (error) {
      await this.post({ type: "error", message: "读取技能失败：" + errorMessage(error) });
    }
  }

  private sources(): SkillSource[] {
    const extra =
      vscode.workspace.getConfiguration("skillRadar").get<string[]>("extraSkillDirs") ?? [];
    const projectDir = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    return [
      ...extra
        .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
        .map(parseExtraSkillDir),
      ...defaultSkillSources({ projectDir }),
    ];
  }

  private async recommend(task: string): Promise<void> {
    if (!task) return;
    this.lastTask = task;
    try {
      const recommendation = await recommendSkills(task, 12, { sources: this.sources(), refineFile: defaultRefinementFile() });
      this.recommendation = recommendation;
      await this.post({ type: "recommendation", task, recommendation });
    } catch (error) {
      await this.post({ type: "error", message: "生成失败：" + errorMessage(error) });
    }
  }

  private async copy(text: string): Promise<void> {
    try {
      await vscode.env.clipboard.writeText(text);
    } catch (error) {
      await this.post({ type: "error", message: "复制失败：" + errorMessage(error) });
    }
  }

  private async onMessage(message: unknown): Promise<void> {
    if (!message || typeof message !== "object") return;
    const payload = message as Record<string, unknown>;
    const type = payload.type;
    if (type === "ready" || type === "refresh") {
      await this.refresh();
      return;
    }
    if (type === "copy") {
      await this.copy(String(payload.text ?? ""));
      return;
    }
    if (type === "recommend") {
      await this.recommend(String(payload.task ?? "").trim());
      return;
    }
    if (type === "prompt" || type === "checklist") {
      const task = String(payload.task ?? "").trim();
      if (!task) return;
      try {
        const recommendation =
          this.recommendation && this.lastTask === task
            ? this.recommendation
            : await recommendSkills(task, 12, { sources: this.sources(), refineFile: defaultRefinementFile() });
        this.recommendation = recommendation;
        this.lastTask = task;
        const text =
          type === "prompt"
            ? buildFlowPrompt(recommendation, task)
            : buildChainChecklist(recommendation, task);
        await this.copy(text);
      } catch (error) {
        await this.post({ type: "error", message: "复制失败：" + errorMessage(error) });
      }
    }
  }

  private async post(message: unknown): Promise<void> {
    if (!this.view) return;
    await this.view.webview.postMessage(message);
  }
}

export function activate(context: vscode.ExtensionContext): void {
  const provider = new SkillRadarViewProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(SkillRadarViewProvider.viewType, provider, {
      webviewOptions: { retainContextWhenHidden: true },
    }),
    vscode.commands.registerCommand("skillRadar.open", async () => {
      await vscode.commands.executeCommand("workbench.view.extension.skill-radar-container");
      await vscode.commands.executeCommand("skillRadar.sidebar.focus");
    }),
    vscode.commands.registerCommand("skillRadar.refresh", () => provider.refresh()),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("skillRadar.extraSkillDirs")) void provider.refresh();
    })
  );
}

export function deactivate(): void {}
