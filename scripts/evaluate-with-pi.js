import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const evaluationDirectory = join(root, "docs/evaluations/diagram-skill");
const provider = "openai-codex";
const model = "gpt-6.1-sol";
const thinking = "medium";
const excluded = new Set(["node_modules", ".git", ".pi", "__pycache__"]);
const hash = (value) => createHash("sha256").update(value).digest("hex");
const writeJson = (path, value) =>
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");

function snapshotFiles(directory, prefix = "") {
  return readdirSync(join(directory, prefix), { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name, "en"))
    .flatMap((entry) => {
      if (excluded.has(entry.name)) return [];
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isSymbolicLink())
        throw new Error(`Skill snapshot contains a symlink: ${path}`);
      return entry.isDirectory()
        ? snapshotFiles(directory, path)
        : [
            {
              path,
              sha256: hash(readFileSync(join(directory, path))),
            },
          ];
    });
}

export function buildPlan({ skill, evalId, runDir }) {
  const definition = readFileSync(join(evaluationDirectory, "evals.json"));
  const evaluation = JSON.parse(definition).evals.find(
    ({ id }) => id === evalId,
  );
  if (!evaluation) throw new Error(`Unknown eval: ${evalId}`);
  const skillPath = resolve(skill);
  if (!existsSync(join(skillPath, "SKILL.md")))
    throw new Error("Skill snapshot needs SKILL.md");
  const files = snapshotFiles(skillPath);
  const inputs = evaluation.files.map((file) => ({
    source: file,
    path: file.replace(/^fixtures\//, "inputs/"),
    sha256: hash(readFileSync(join(evaluationDirectory, file))),
  }));
  const prompt = `Read skill/SKILL.md and follow this skill for the task below. Use Git Bash for shell commands. Work only inside this run directory, do not install dependencies, and do not save conversation transcripts. Save deliverables directly in outputs/.\n\n${evaluation.prompt}`;
  const args = [
    "--mode",
    "json",
    "--no-session",
    "--offline",
    "--provider",
    provider,
    "--model",
    model,
    "--thinking",
    thinking,
    "--no-extensions",
    "--no-mcp",
    "--no-skills",
    "--skill",
    "./skill",
    "--no-context-files",
    "--no-prompt-templates",
    "--no-themes",
    "--no-approve",
    "--tools",
    "read,bash,edit,write",
    prompt,
  ];
  return {
    eval_id: evalId,
    eval_name: [
      "architecture-from-source",
      "composite-key-data-model",
      "preserve-manual-edits",
      "constrained-docs-flow",
    ][evalId - 1],
    prompt,
    assertions: evaluation.expectations,
    provider,
    model,
    thinking,
    run_dir: resolve(runDir),
    skill_path: skillPath,
    skill_hash: hash(JSON.stringify(files)),
    skill_files: files,
    inputs,
    definition_hash: hash(definition),
    args,
  };
}

// Retain only metrics, never message text, thinking, tool arguments, or tool results.
export async function collectEvents(stream) {
  let buffer = "";
  let tokens = 0;
  let usageComplete = true;
  let finalStopReason;
  let settled = false;
  let identityMatches = true;
  const identities = new Map();
  const metrics = {
    total_steps: 0,
    total_tool_calls: 0,
    errors_encountered: 0,
  };
  const addUsage = (usage) => {
    if (Number.isFinite(usage?.totalTokens) && usage.totalTokens >= 0)
      tokens += usage.totalTokens;
    else usageComplete = false;
  };
  const consume = (line) => {
    if (!line.trim()) return;
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      throw new Error("Invalid Pi JSONL (content discarded)");
    }
    if (event.type === "message_end" && event.message?.role === "assistant") {
      const message = event.message;
      metrics.total_steps++;
      finalStopReason = message.stopReason;
      addUsage(message.usage);
      const identity = {
        provider: message.provider,
        model: message.model,
        response_model: message.responseModel ?? message.model,
        thinking: message.thinkingLevel ?? null,
        provider_thinking: message.providerThinkingLevel ?? null,
      };
      identities.set(JSON.stringify(identity), identity);
      if (
        identity.provider !== provider ||
        identity.model !== model ||
        (identity.thinking !== null && identity.thinking !== thinking)
      )
        identityMatches = false;
    }
    if (
      event.type === "message_end" &&
      event.message?.role === "toolResult" &&
      event.message.usage
    ) {
      addUsage(event.message.usage);
    }
    if (event.type === "compaction_end" && event.result)
      addUsage(event.result.usage);
    if (event.type === "tool_execution_start") metrics.total_tool_calls++;
    if (event.type === "tool_execution_end" && event.isError)
      metrics.errors_encountered++;
    if (event.type === "agent_settled") settled = !event.aborted;
  };
  stream.setEncoding("utf8");
  for await (const chunk of stream) {
    buffer += chunk;
    let newline;
    while ((newline = buffer.indexOf("\n")) !== -1) {
      consume(buffer.slice(0, newline).replace(/\r$/, ""));
      buffer = buffer.slice(newline + 1);
    }
  }
  if (buffer.trim()) consume(buffer);
  return {
    ...metrics,
    total_tokens: usageComplete && tokens > 0 ? tokens : null,
    observed_models: [...identities.values()],
    final_stop_reason: finalStopReason ?? null,
    success: settled && finalStopReason === "stop" && identityMatches,
  };
}

export async function executePlan(plan, launch) {
  mkdirSync(dirname(plan.run_dir), { recursive: true });
  mkdirSync(plan.run_dir); // Never overwrite a previous run, even a failed one.
  const skillDestination = join(plan.run_dir, "skill");
  cpSync(plan.skill_path, skillDestination, {
    recursive: true,
    filter: (path) =>
      !excluded.has(relative(plan.skill_path, path).split(/[\\/]/).at(-1)),
  });
  // Reuse the already-installed runtime; it is not part of either skill snapshot.
  const dependencies = join(root, "node_modules");
  if (existsSync(dependencies))
    symlinkSync(
      dependencies,
      join(skillDestination, "node_modules"),
      "junction",
    );
  for (const input of plan.inputs) {
    const destination = join(plan.run_dir, input.path);
    mkdirSync(dirname(destination), { recursive: true });
    cpSync(join(evaluationDirectory, input.source), destination);
  }
  mkdirSync(join(plan.run_dir, "outputs"));
  if (plan.eval_id === 4) {
    cpSync(
      join(plan.run_dir, "inputs/constrained-docs/incident-response.md"),
      join(plan.run_dir, "outputs/incident-response.md"),
    );
  }
  writeJson(join(plan.run_dir, "eval_metadata.json"), {
    eval_id: plan.eval_id,
    eval_name: plan.eval_name,
    prompt: plan.prompt,
    assertions: plan.assertions,
  });
  writeJson(join(plan.run_dir, "run_manifest.json"), {
    ...plan,
    dependency_lock_hash: hash(readFileSync(join(root, "package-lock.json"))),
    pi_version:
      launch?.version ??
      execFileSync("bash", ["-c", "exec pi --version"], {
        encoding: "utf8",
      }).trim(),
  });
  const startedAt = new Date().toISOString();
  const start = performance.now();
  const child = spawn(
    launch?.command ?? "bash",
    launch?.args ?? ["-c", 'exec pi "$@"', "pi", ...plan.args],
    {
      cwd: plan.run_dir,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  // Consume both pipes; stderr can also contain private content and is discarded.
  child.stderr.resume();
  const completion = new Promise((resolveCompletion) => {
    child.once("error", () =>
      resolveCompletion({ exit_code: null, spawn_error: true }),
    );
    child.once("close", (code, signal) =>
      resolveCompletion({ exit_code: code, signal }),
    );
  });
  let metrics;
  try {
    metrics = await collectEvents(child.stdout);
  } catch {
    child.kill();
    metrics = { success: false, total_tokens: null, invalid_stream: true };
  }
  const status = await completion;
  const duration = performance.now() - start;
  writeJson(join(plan.run_dir, "timing.json"), {
    total_tokens: metrics.total_tokens,
    duration_ms: duration,
    total_duration_seconds: duration / 1000,
    started_at: startedAt,
    finished_at: new Date().toISOString(),
  });
  const result = {
    ...metrics,
    ...status,
    success: metrics.success && status.exit_code === 0,
  };
  writeJson(join(plan.run_dir, "execution.json"), result);
  return result;
}

async function main() {
  const { values } = parseArgs({
    options: {
      skill: { type: "string" },
      eval: { type: "string" },
      "run-dir": { type: "string" },
      execute: { type: "boolean", default: false },
    },
  });
  if (!values.skill || !values.eval || !values["run-dir"]) {
    throw new Error(
      "Usage: node scripts/evaluate-with-pi.js --skill PATH --eval 1..4 --run-dir PATH [--execute]",
    );
  }
  const plan = buildPlan({
    skill: values.skill,
    evalId: Number(values.eval),
    runDir: values["run-dir"],
  });
  if (!values.execute) {
    console.log(JSON.stringify(plan, null, 2));
    return;
  }
  const result = await executePlan(plan);
  console.log(JSON.stringify({ run_dir: plan.run_dir, ...result }, null, 2));
  if (!result.success) process.exitCode = 1;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
