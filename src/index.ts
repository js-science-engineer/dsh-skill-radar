import {
  REFINE_LLM_BATCH_SIZE,
  buildRefinePrompt,
  chunkSkills,
  collectSkills as collectCoreSkills,
  defaultRefinementFile,
  loadRefinements,
  mergeRefinementResults,
  parseRefineResponse,
  recommendSkills as recommendCoreSkills,
  saveRefinements,
  type CollectSkillsOptions,
  type NativeSkillProvider,
  type NativeSkillSummary,
  type Recommendation,
  type RefineParseResult,
} from "./core.js";

export {
  CATEGORIES,
  SOURCE_LABELS,
  STAGE_TEMPLATES,
  TEMPLATE_LABELS,
  bm25Scores,
  buildChainChecklist,
  buildFlowPrompt,
  buildRefinePrompt,
  defaultRefinementFile,
  defaultSkillSources,
  loadRefinements,
  parseRefineResponse,
  saveRefinements,
  findSkill,
  scoreSkill,
  searchSkills,
  skillInvocation,
  sourceLabel,
  stageChecklist,
} from "./core.js";
export type {
  ChainCandidate,
  ChainSkill,
  ChainStage,
  CollectSkillsOptions,
  NativeSkillProvider,
  NativeSkillSummary,
  Recommendation,
  SkillCategory,
  SkillRecord,
  SkillSource,
} from "./core.js";

export const name = "dsh-skill-radar";
export const inject = ["tools"];

let nativeSkillList: NativeSkillProvider | null = null;
let llmService: any = null;

function getLlm(ctx: any): any {
  return (
    llmService ??
    (typeof ctx?.get === "function" ? ctx.get("llm") : undefined) ??
    ctx?.llm ??
    null
  );
}

function registerLlm(ctx: any) {
  if (typeof ctx?.inject !== "function") return;
  try {
    ctx.inject(["llm"], (llmCtx: any) => {
      const llm =
        llmCtx.llm ??
        (typeof llmCtx.get === "function" ? llmCtx.get("llm") : undefined);
      if (!llm) return;
      const register = () => {
        llmService = llm;
        return () => {
          if (llmService === llm) llmService = null;
        };
      };
      if (typeof llmCtx.effect === "function") {
        llmCtx.effect(register, "skill-radar llm service");
      } else {
        register();
      }
    });
  } catch {
    // Hosts without an llm service keep using local rule-based labels.
  }
}

async function callHostLlm(
  llm: any,
  prompt: { system: string; user: string },
  preferred: { provider?: string; model?: string },
  signal?: AbortSignal
): Promise<{ text: string; provider: string; model: string }> {
  if (!llm || typeof llm.listProviders !== "function") {
    throw new Error("当前宿主没有可用的模型服务（llm）。请先在 DSH 中配置模型；技能库仍会使用本地规则标签。");
  }
  const rawProviders = await llm.listProviders();
  const providers = Array.isArray(rawProviders) ? rawProviders : [];
  if (!providers.length) throw new Error("当前宿主没有可用的模型提供方");
  const idOf = (item: any) => (typeof item === "string" ? item : String(item?.id ?? item?.name ?? ""));
  const preferredProvider = preferred.provider
    ? providers.find((item: any) => idOf(item) === preferred.provider)
    : undefined;
  const providerId = idOf(preferredProvider ?? providers[0]);
  if (!providerId) throw new Error("无法确定模型提供方");
  const rawModels = typeof llm.listModels === "function" ? await llm.listModels(providerId) : [];
  const models = Array.isArray(rawModels) ? rawModels : [];
  const fallbackModel =
    models.find((item: any) => item?.default || item?.isDefault) ?? models[0];
  const modelId = preferred.model || idOf(fallbackModel);
  if (!modelId) throw new Error(`提供方 ${providerId} 没有可用模型`);
  if (typeof llm.prepareCall !== "function") {
    throw new Error("当前宿主的 llm 服务不支持 prepareCall");
  }
  const call = await llm.prepareCall({ provider: providerId, model: modelId, maxTokens: 4096 }, signal);
  if (!call || typeof call.stream !== "function") {
    throw new Error("llm prepareCall 没有返回可用的 stream");
  }
  const options = {
    ...(call.config ?? {}),
    messages: [{ role: "user", content: [{ type: "text", text: prompt.user }] }],
    system: prompt.system,
    signal,
  };
  let text = "";
  for await (const chunk of call.stream(options)) {
    if (!chunk || typeof chunk !== "object") continue;
    if (chunk.type === "text-delta") {
      text += String(chunk.text ?? "");
    } else if (chunk.type === "finish") {
      const kind = chunk.reason?.kind;
      if (kind === "error" || kind === "aborted") {
        const message = chunk.reason?.failure?.message || chunk.reason?.message || kind;
        throw new Error("模型调用中止：" + message);
      }
    }
  }
  if (!text.trim()) throw new Error("模型没有返回文本内容");
  return { text, provider: providerId, model: modelId };
}

function refineFileOption(options: CollectSkillsOptions): string {
  return options.refineFile !== undefined ? options.refineFile : defaultRefinementFile();
}

export async function collectSkills(options: CollectSkillsOptions = {}) {
  return collectCoreSkills({
    ...options,
    refineFile: refineFileOption(options),
    native: options.native !== undefined ? options.native : nativeSkillList,
  });
}

export async function recommendSkills(
  query: string,
  limit = 8,
  options: CollectSkillsOptions = {}
): Promise<Recommendation> {
  return recommendCoreSkills(query, limit, {
    ...options,
    refineFile: refineFileOption(options),
    native: options.native !== undefined ? options.native : nativeSkillList,
  });
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function registerRoutes(ctx: any) {
  if (typeof ctx.inject !== "function") return;
  ctx.inject(["connection"], (connCtx: any) => {
    const connection =
      connCtx.connection ??
      (typeof connCtx.get === "function" ? connCtx.get("connection") : undefined);
    if (!connection?.fetch?.register) return;
    const skillsHandler = async () => {
      try {
        const data = await collectSkills();
        return jsonResponse({ ok: true, data });
      } catch (error) {
        return jsonResponse({ ok: false, error: String(error) }, 500);
      }
    };
    const recommendHandler = async (request: Request) => {
      try {
        const url = new URL(request.url);
        const query = url.searchParams.get("q") ?? "";
        const limit = Number(url.searchParams.get("limit") ?? 8);
        const data = await recommendSkills(query, limit);
        return jsonResponse({ ok: true, data });
      } catch (error) {
        return jsonResponse({ ok: false, error: String(error) }, 500);
      }
    };
    const refineHandler = async (request: Request) => {
      const file = defaultRefinementFile();
      try {
        if (request.method === "GET") {
          const refinements = loadRefinements(file);
          const llm = getLlm(ctx);
          return jsonResponse({
            ok: true,
            data: {
              file,
              count: Object.keys(refinements).length,
              refinements,
              hasLlm: Boolean(llm) && typeof llm.listProviders === "function",
            },
          });
        }
        let body: any = {};
        try {
          const raw = await request.text();
          if (raw && raw.trim()) body = JSON.parse(raw);
        } catch {
          body = {};
        }
        const action = String(body?.action ?? "refine");
        if (action === "clear") {
          const existing = loadRefinements(file);
          saveRefinements({}, file);
          return jsonResponse({ ok: true, data: { cleared: Object.keys(existing).length, file } });
        }
        if (action === "revert") {
          const rawName = String(body?.name ?? "").trim();
          if (!rawName) return jsonResponse({ ok: false, error: "缺少技能名" }, 400);
          const existing = loadRefinements(file);
          let key = rawName.toLowerCase();
          if (!existing[key]) {
            const { skills } = await collectSkills({ refineFile: "" });
            const hit =
              skills.find((skill) => skill.name.toLowerCase() === key) ??
              skills.find((skill) => skill.name.toLowerCase().includes(key)) ??
              skills.find((skill) => skill.badge.toLowerCase().includes(key));
            if (hit) key = hit.name.toLowerCase();
          }
          if (!existing[key]) {
            return jsonResponse({ ok: true, data: { reverted: false, name: rawName, file } });
          }
          delete existing[key];
          saveRefinements(existing, file);
          return jsonResponse({ ok: true, data: { reverted: true, name: key, file } });
        }
        const llm = getLlm(ctx);
        if (!llm) {
          return jsonResponse(
            {
              ok: false,
              error: "当前宿主没有可用的模型服务（llm）。请先在 DSH 中配置模型；技能库仍会使用本地规则标签。",
            },
            503
          );
        }
        const { skills } = await collectSkills({ refineFile: "" });
        const requested: string[] = Array.isArray(body?.names)
          ? body.names.map((name: any) => String(name).toLowerCase())
          : [];
        const pool = requested.length
          ? skills.filter((skill) => requested.includes(skill.name.toLowerCase()))
          : skills;
        if (!pool.length) return jsonResponse({ ok: false, error: "没有可精修的技能" }, 400);
        const batches = chunkSkills(pool, REFINE_LLM_BATCH_SIZE);
        let merged = loadRefinements(file);
        let applied = 0;
        const skipped: RefineParseResult["skipped"] = [];
        let modelLabel = "";
        for (const batch of batches) {
          const prompt = buildRefinePrompt(batch);
          const result = await callHostLlm(
            llm,
            prompt,
            { provider: body?.provider, model: body?.model },
            request.signal
          );
          modelLabel = result.provider + "/" + result.model;
          const parsed = parseRefineResponse(result.text, batch);
          merged = mergeRefinementResults(merged, parsed, { model: modelLabel });
          applied += parsed.applied.length;
          skipped.push(...parsed.skipped);
        }
        saveRefinements(merged, file);
        return jsonResponse({
          ok: true,
          data: {
            applied,
            skipped,
            model: modelLabel,
            file,
            total: Object.keys(merged).length,
            batches: batches.length,
          },
        });
      } catch (error) {
        return jsonResponse(
          { ok: false, error: error instanceof Error ? error.message : String(error) },
          500
        );
      }
    };
    const register = () => {
      const disposers = [
        connection.fetch.register({
          path: "/api/skill-radar/skills",
          methods: ["GET"],
          requestBody: "buffered",
          fetch: skillsHandler,
        }),
        connection.fetch.register({
          path: "/api/skill-radar/recommend",
          methods: ["GET"],
          requestBody: "buffered",
          fetch: recommendHandler,
        }),
        connection.fetch.register({
          path: "/api/skill-radar/refine",
          methods: ["GET", "POST"],
          requestBody: "buffered",
          fetch: refineHandler,
        }),
      ];
      return () => {
        for (const dispose of disposers) void dispose();
      };
    };
    if (typeof connCtx.effect === "function") {
      connCtx.effect(register, "skill-radar routes");
    } else {
      register();
    }
  });
}
function registerNativeSkills(ctx: any) {
  if (typeof ctx.inject !== "function") return;
  ctx.inject(["skills"], (skillsCtx: any) => {
    const registry =
      skillsCtx.skills ??
      (typeof skillsCtx.get === "function" ? skillsCtx.get("skills") : undefined);
    if (!registry || typeof registry.list !== "function") return;
    const register = () => {
      const provider: NativeSkillProvider = async (): Promise<NativeSkillSummary[]> => {
        const list = await registry.list();
        return Array.isArray(list) ? list : [];
      };
      nativeSkillList = provider;
      return () => {
        if (nativeSkillList === provider) nativeSkillList = null;
      };
    };
    if (typeof skillsCtx.effect === "function") {
      skillsCtx.effect(register, "skill-radar native skill catalog");
    } else {
      register();
    }
  });
}

export function apply(ctx: any) {
  registerNativeSkills(ctx);
  registerLlm(ctx);
  registerRoutes(ctx);
  const registerTool = () =>
    ctx.tools.register({
      name: "recommend_skills",
      description:
        "Recommend locally installed agent skills for a user task or project. Reads the live DSH skill catalog plus dsh/codex/agents/cc-switch/claude/cursor/windsurf/opencode/roo/cline libraries, dedupes by skill name, ranks with bilingual BM25 plus category triggers, and builds an ordered project map. Each stage includes primary and backup skills, a wake-up instruction, expected output, and acceptance criteria. Use it at the start of a multi-step task and again when the goal changes.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "User task or project description, Chinese or English."
          },
          limit: {
            type: "number",
            description: "Maximum number of candidates to return. Default 8, max 20."
          }
        },
        required: ["query"],
        additionalProperties: false
      },
      output: {
        schema: { type: "object" },
        render: (_args: any, value: any) => {
          const chain = Array.isArray(value?.chain) ? value.chain : [];
          if (chain.length) {
            const lines = chain.map((stage: any, index: number) => {
              const skills = Array.isArray(stage.skills) ? stage.skills : [];
              const primary = skills.find((skill: any) => skill.role === "primary") ?? skills[0];
              const backup = skills.find((skill: any) => skill.role === "backup") ?? skills[1];
              const skillLine = (skill: any) =>
                skill ? skill.badge + " (" + skill.name + ")" : "未匹配";
              return (
                String(index + 1) + ". " + stage.title + " — " + stage.hint +
                "\n   主选: " + skillLine(primary) + " | 备选: " + skillLine(backup) +
                "\n   产出: " + String(stage.output ?? "") +
                "\n   验收: " + String(stage.acceptance ?? "") +
                "\n   唤醒: " + String(stage.wake ?? "")
              );
            });
            return [{ type: "text", text: "skill-radar · 项目节点技能地图\n" + lines.join("\n") }];
          }
          const candidates = Array.isArray(value?.candidates) ? value.candidates : [];
          const lines = candidates.map(
            (candidate: any) =>
              "- [" +
              candidate.categoryZh +
              "] " +
              candidate.name +
              " (" +
              candidate.badge +
              ")" +
              (candidate.purposeZh ? " — " + candidate.purposeZh : "")
          );
          const header =
            "skill-radar: matched " + candidates.length + "/" + String(value?.total ?? 0) + " skills.";
          return [{ type: "text", text: lines.length ? header + "\n" + lines.join("\n") : header }];
        }
      },
      async execute(args: any) {
        return recommendSkills(String(args?.query ?? ""), Number(args?.limit) || 8);
      },
      presentCall(args: any) {
        return {
          card: "generic",
          title: "Skill Radar",
          kind: "search",
          rawInput: args?.query ? String(args.query) : undefined
        };
      }
    });
  if (typeof ctx.effect === "function") {
    ctx.effect(registerTool, "skill-radar recommend_skills tool");
  } else {
    registerTool();
  }
}
