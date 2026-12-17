import { test } from "node:test";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";
import {
  buildPlan,
  collectEvents,
  executePlan,
} from "../scripts/evaluate-with-pi.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const directory = join(root, "docs/evaluations/diagram-skill");
const definition = JSON.parse(
  readFileSync(join(directory, "evals.json"), "utf8"),
);
const skill = join(root, "skills/diagram-design");

function temporaryDirectory(t) {
  const path = mkdtempSync(join(tmpdir(), "diagram-eval-"));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

const assistant = (overrides = {}) => ({
  type: "message_end",
  message: {
    role: "assistant",
    provider: "openai-codex",
    model: "gpt-6.1-sol",
    thinkingLevel: "medium",
    stopReason: "stop",
    usage: {
      input: 10,
      output: 4,
      reasoning: 2,
      cacheRead: 3,
      cacheWrite: 0,
      totalTokens: 17,
    },
    content: [{ type: "text", text: "PRIVATE\u2028TEXT" }],
    ...overrides,
  },
});
const settled = { type: "agent_settled", aborted: false };
const eventStream = (events) =>
  Readable.from([
    events.map((event) => JSON.stringify(event)).join("\r\n") + "\n",
  ]);

test("evals use the skill-creator schema with four stable cases and existing fixtures", () => {
  assert.equal(definition.skill_name, "diagram-design");
  assert.deepEqual(
    definition.evals.map(({ id }) => id),
    [1, 2, 3, 4],
  );
  for (const evaluation of definition.evals) {
    assert.ok(evaluation.prompt);
    assert.ok(evaluation.expected_output);
    assert.ok(evaluation.expectations.length);
    for (const file of evaluation.files)
      assert.ok(existsSync(join(directory, file)), file);
  }
});

test("plans pin the model and use the same relative prompt and input hashes for both skills", (t) => {
  const workspace = temporaryDirectory(t);
  const first = buildPlan({
    skill,
    evalId: 1,
    runDir: join(workspace, "old_skill/run-1"),
  });
  const second = buildPlan({
    skill,
    evalId: 1,
    runDir: join(workspace, "with_skill/run-1"),
  });
  assert.equal(first.prompt, second.prompt);
  assert.deepEqual(first.inputs, second.inputs);
  assert.equal(first.skill_hash, second.skill_hash);
  assert.equal(first.provider, "openai-codex");
  assert.equal(first.model, "gpt-6.1-sol");
  assert.equal(first.thinking, "medium");
  for (const flag of [
    "--no-session",
    "--no-context-files",
    "--no-extensions",
    "--no-mcp",
    "--no-skills",
    "--no-approve",
  ]) {
    assert.ok(first.args.includes(flag), flag);
  }
  assert.ok(first.args.includes("./skill"));
  assert.ok(!existsSync(first.run_dir), "planning makes no output directories");
  assert.throws(
    () => buildPlan({ skill, evalId: 99, runDir: workspace }),
    /Unknown eval/,
  );
});

test("usage counts final messages once, includes compaction, and never stores content", async () => {
  const final = assistant();
  const wire = JSON.stringify(final) + "\r\n" + JSON.stringify(settled) + "\n";
  const fragmented = await collectEvents(
    Readable.from([...Buffer.from(wire)].map((byte) => Buffer.from([byte]))),
  );
  assert.equal(
    fragmented.success,
    true,
    "UTF-8 fragments and Unicode separators are not record boundaries",
  );
  const metrics = await collectEvents(
    eventStream([
      { type: "message_update", usage: final.message.usage },
      { type: "tool_execution_start", toolName: "read" },
      { type: "tool_execution_end", isError: true },
      final,
      { type: "turn_end", message: final.message },
      { type: "agent_end", messages: [final.message] },
      { type: "compaction_end", result: { usage: { totalTokens: 5 } } },
      settled,
    ]),
  );
  assert.equal(metrics.total_tokens, 22);
  assert.equal(metrics.total_steps, 1);
  assert.equal(metrics.total_tool_calls, 1);
  assert.equal(metrics.errors_encountered, 1);
  assert.equal(metrics.success, true);
  assert.ok(!JSON.stringify(metrics).includes("PRIVATE"));
});

test("zero exit alone cannot turn a failed or truncated Pi run into a success", async () => {
  for (const events of [
    [assistant({ stopReason: "error" }), settled],
    [assistant({ stopReason: "length" }), settled],
    [assistant(), { ...settled, aborted: true }],
    [assistant()],
    [assistant({ model: "other-model" }), settled],
    [assistant({ thinkingLevel: "high" }), settled],
  ]) {
    assert.equal((await collectEvents(eventStream(events))).success, false);
  }
  const recovered = await collectEvents(
    eventStream([
      assistant({ stopReason: "error" }),
      { type: "agent_end", willRetry: true },
      assistant(),
      settled,
    ]),
  );
  assert.equal(recovered.success, true);
  const missingUsage = await collectEvents(
    eventStream([assistant({ usage: undefined }), settled]),
  );
  assert.equal(missingUsage.total_tokens, null);
  await assert.rejects(
    collectEvents(Readable.from(["not JSON\n"])),
    /Invalid Pi JSONL/,
  );
});

test("an execution stages only task inputs and skill, writes standard timing, and refuses overwrite", async (t) => {
  const workspace = temporaryDirectory(t);
  const plan = buildPlan({
    skill,
    evalId: 4,
    runDir: join(workspace, "eval-4/with_skill/run-1"),
  });
  // A local fake process emits Pi events. No model request or Pi credentials are involved.
  const fake = join(workspace, "fake-pi.cjs");
  writeFileSync(
    fake,
    `process.stdout.write(${JSON.stringify(JSON.stringify(assistant()) + "\n" + JSON.stringify(settled) + "\n")});`,
  );
  const result = await executePlan(plan, {
    command: process.execPath,
    args: [fake],
    version: "test",
  });
  assert.equal(result.success, true);
  assert.ok(existsSync(join(plan.run_dir, "skill/SKILL.md")));
  assert.ok(
    existsSync(
      join(plan.run_dir, "inputs/constrained-docs/incident-response.md"),
    ),
  );
  assert.ok(!existsSync(join(plan.run_dir, "inputs/library-loan-schema.md")));
  assert.ok(existsSync(join(plan.run_dir, "outputs/incident-response.md")));
  const timing = JSON.parse(
    readFileSync(join(plan.run_dir, "timing.json"), "utf8"),
  );
  assert.equal(timing.total_tokens, 17);
  assert.ok(timing.duration_ms >= 0);
  const metadata = JSON.parse(
    readFileSync(join(plan.run_dir, "eval_metadata.json"), "utf8"),
  );
  assert.equal(metadata.eval_id, 4);
  assert.equal(metadata.prompt, plan.prompt);
  assert.ok(
    !readFileSync(join(plan.run_dir, "execution.json"), "utf8").includes(
      "PRIVATE",
    ),
  );
  await assert.rejects(executePlan(plan), /EEXIST/);
});

test(
  "standard skill-creator aggregation and viewer accept adapter output",
  {
    skip:
      !process.env.SKILL_CREATOR_PATH &&
      "Set SKILL_CREATOR_PATH for the installed-tool compatibility check",
  },
  async (t) => {
    const creator = process.env.SKILL_CREATOR_PATH;
    const workspace = temporaryDirectory(t);
    const fake = join(workspace, "fake-pi.cjs");
    writeFileSync(
      fake,
      `process.stdout.write(${JSON.stringify(JSON.stringify(assistant()) + "\n" + JSON.stringify(settled) + "\n")});`,
    );
    for (const [evalId, configuration] of definition.evals.flatMap(({ id }) =>
      ["with_skill", "without_skill"].map((configuration) => [
        id,
        configuration,
      ]),
    )) {
      const plan = buildPlan({
        skill,
        evalId,
        runDir: join(workspace, `eval-${evalId}`, configuration, "run-1"),
      });
      await executePlan(plan, {
        command: process.execPath,
        args: [fake],
        version: "test",
      });
      writeFileSync(
        join(plan.run_dir, "outputs", "artifact.txt"),
        "Compatibility test only, not an evaluation result.",
      );
      writeFileSync(
        join(plan.run_dir, "grading.json"),
        JSON.stringify({
          expectations: [
            {
              text: "Adapter artifact exists",
              passed: true,
              evidence: "Local fake-process test",
            },
          ],
          summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
        }),
      );
    }
    const instructions = readFileSync(join(directory, "README.md"), "utf8");
    const aggregationCode = instructions.match(/<<'PY'\n([\s\S]*?)\nPY/)[1];
    execFileSync("python", ["-B", "-", creator, workspace], {
      input: aggregationCode,
    });
    const benchmark = JSON.parse(
      readFileSync(join(workspace, "benchmark.json"), "utf8"),
    );
    assert.equal(benchmark.runs.length, 8);
    assert.equal(benchmark.metadata.runs_per_configuration, 1);
    assert.equal(
      benchmark.metadata.executor_model,
      "openai-codex/gpt-6.1-sol (medium)",
    );
    assert.ok(benchmark.runs.every(({ result }) => result.tokens === 17));
    const review = join(workspace, "review.html");
    execFileSync("python", [
      join(creator, "eval-viewer/generate_review.py"),
      workspace,
      "--benchmark",
      join(workspace, "benchmark.json"),
      "--static",
      review,
    ]);
    const html = readFileSync(review, "utf8");
    assert.match(html, /Read skill\/SKILL\.md/);
    assert.ok(!html.includes("(No prompt found)"));
  },
);

test("manual edit fixture retains the original note and source identities", () => {
  const diagram = JSON.parse(
    readFileSync(
      join(directory, "fixtures/manual-edit/starter.excalidraw"),
      "utf8",
    ),
  );
  const note = diagram.elements.find(
    ({ id }) => id === "manual-note-release-window",
  );
  assert.equal(note.text, "Release freeze: 2026-05-01");
  assert.ok(diagram.elements.find(({ id }) => id === "box-start"));
});
