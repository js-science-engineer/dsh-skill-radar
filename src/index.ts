import {
  collectSkills as collectCoreSkills,
  recommendSkills as recommendCoreSkills,
  type CollectSkillsOptions,
  type NativeSkillProvider,
  type NativeSkillSummary,
  type Recommendation,
} from "./core.js";

export {
  CATEGORIES,
  SOURCE_LABELS,
  STAGE_TEMPLATES,
  TEMPLATE_LABELS,
  bm25Scores,
  buildChainChecklist,
  buildFlowPrompt,
  defaultSkillSources,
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

export async function collectSkills(options: CollectSkillsOptions = {}) {
  return collectCoreSkills({
    ...options,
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
