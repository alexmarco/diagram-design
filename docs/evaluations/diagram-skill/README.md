# Diagram skill evaluation

Use the installed `skill-creator` workflow for execution, grading, aggregation, human review, and iteration. This directory supplies only the diagram-specific cases and fixtures; [`scripts/evaluate-with-pi.js`](../../../scripts/evaluate-with-pi.js) replaces its Claude executor with Pi. It does not implement another grading framework or viewer.

The [visual profile validation](style-profile-validation/README.md) records the authored library and incident examples and their local PowerShell checks.

## Cases and fixed setup

[`evals.json`](evals.json) uses the `skill-creator/references/schemas.md` fields: `skill_name`, `evals`, integer `id`, `prompt`, `expected_output`, `files`, and `expectations`. Because the evaluation is outside the distributed skill, this adapter resolves `files` relative to this definition directory and stages them under `inputs/`. Both configurations receive the same prompt and fixture contents.

| ID  | Case                                      | Human review focus                                                          |
| --- | ----------------------------------------- | --------------------------------------------------------------------------- |
| 1   | Architecture from application source      | Source fidelity, request versus background paths, visual hierarchy          |
| 2   | Composite-key library model               | Key and cardinality legibility, join-entity semantics, optionality          |
| 3   | Existing diagram with manual edits        | Preservation without unrelated changes, clear retry arrows, no overlaps     |
| 4   | Dense incident procedure in a narrow page | Legibility at 760 pixels, complete branches, useful overview or split views |

Compare `current` and `revised` skill snapshots, **not** skill versus no skill. Use the standard configuration names `with_skill` for revised and `without_skill` for current; both explicitly load a skill. Run each case once per configuration in a fresh process and directory. Additional attempts belong in a new iteration with their reason recorded; never overwrite a failed run.

The fixed executor is OpenAI `gpt-6.1-sol`, reasoning `medium`. Pi 1.4.0 lists it under provider ID `openai-codex`, not `openai`. The adapter pins these exact CLI values and records observed model identities, including any provider response model. It rejects a reported selection or reasoning mismatch. An absent reported reasoning level remains `null`; it is not claimed as independently verified.

Keep Pi's user settings, model configuration, environment, browser, and installed dependencies unchanged across the comparison. Global settings and system-prompt files can still affect Pi: disabled context files do not reset all user configuration. Record any relevant overrides in the result summary. The manifest records Pi version, skill content hashes, fixture hashes, definition hash, and dependency-lock hash. Snapshot hashes exclude `node_modules`, `.git`, `.pi`, and Python caches.

## Prepare and launch with Pi

Requirements: the repository's existing Node.js dependencies and Chrome/Chromium, Git Bash, authenticated Pi, Python 3.10 or later, and an installed `skill-creator`. No new npm dependencies are needed. Check Pi without making a model request:

```bash
pi --version
pi --no-extensions --no-skills --no-context-files --offline --list-models gpt-6.1-sol
npm test
```

Choose the current and revised snapshot directories before launching. For a committed baseline, `git archive <commit> skills/diagram-design` can extract it into the ignored `workspace/` directory. The revised snapshot can be a separate extracted revision or the working skill directory. Do not change either snapshot during an iteration. Identical hashes are useful for an executor smoke test, but cannot establish a skill improvement. A revised skill is not supplied by this preparation issue.

From the repository root, preview one run; this makes no files and no model requests:

```bash
CURRENT_SKILL='path/to/current/diagram-design'
REVISED_SKILL='path/to/revised/diagram-design'
ITERATION='docs/evaluations/diagram-skill/workspace/iteration-1'
node scripts/evaluate-with-pi.js --skill "$CURRENT_SKILL" --eval 1 \
  --run-dir "$ITERATION/eval-1/without_skill/run-1"
```

Inspect the preview, then launch the eight independent processes using the same adapter. This command **does make model requests**. It starts each pair together, waits for both, and stops before the next case if either executor fails:

```bash
for id in 1 2 3 4; do
  node scripts/evaluate-with-pi.js --skill "$REVISED_SKILL" --eval "$id" \
    --run-dir "$ITERATION/eval-$id/with_skill/run-1" --execute &
  revised_pid=$!
  node scripts/evaluate-with-pi.js --skill "$CURRENT_SKILL" --eval "$id" \
    --run-dir "$ITERATION/eval-$id/without_skill/run-1" --execute &
  current_pid=$!
  revised_status=0; wait "$revised_pid" || revised_status=$?
  current_status=0; wait "$current_pid" || current_status=$?
  if [ "$revised_status" -ne 0 ] || [ "$current_status" -ne 0 ]; then break; fi
done
```

Each `run-1/` contains the standard `eval_metadata.json`, `outputs/`, and `timing.json`, plus `run_manifest.json`, `execution.json`, staged `inputs/`, and a local `skill/` copy. Case 4 also starts with a working documentation page in `outputs/`. Dependencies are linked from the repository's already-installed `node_modules`; only compare snapshots compatible with that same locked runtime. There is no installation or fallback to another model.

Pi runs with `--no-session`, only the explicit skill and base file/shell tools, no extensions or MCP, no discovered context files, and no trusted project configuration. A separate working directory is **not a security sandbox**: Pi retains the account's filesystem and network permissions. Use only the synthetic fixtures here; run under a restricted account or environment if stronger isolation is needed.

The adapter consumes JSONL in memory and discards conversation text, thinking, tool arguments/results, and stderr. It records elapsed time around the Pi process and sums final message usage, including reported compaction/nested usage, without counting streaming updates twice. Tokens are provider-reported stream totals, not a billing audit; unreported/background provider work is not measurable here. Missing token usage is `null`, never estimated. A zero process exit alone does not indicate success: the final response must complete normally and Pi must report `agent_settled` without aborting. Executor success does not establish diagram correctness.

## Continue in skill-creator

Load `skill-creator`, then follow its **Grade, aggregate, and launch the viewer** step using these adaptations:

- Give the grader the run's `eval_metadata.json`, `inputs/`, `outputs/`, `execution.json`, and the fixed evaluator revision. No transcript is available by design; evaluate output-based expectations and do not invent process evidence.
- Automate deterministic checks: actual file contents, `validate.js`, fresh rendering, original element IDs/note coordinates, Markdown text preservation, relative embed targets, and PNG dimensions. Use the same evaluator scripts for both snapshots. Store verification renders outside `outputs/` so grading cannot silently replace the agent's deliverables.
- Verify schema/source relationships from the actual diagram and fixtures, not just label presence. Keep subjective clarity, hierarchy, publication-size legibility, and split/overview decisions for human review in the existing viewer.
- Save the standard `grading.json` with `expectations: [{text, passed, evidence}]` and `summary`. Copy available execution counters from `execution.json`. Leave `timing` out of `grading.json`: the installed aggregator reads tokens from sibling `timing.json` only when it uses that timing file. Never use character counts as token estimates.
- Do not aggregate incomplete comparisons or runs with `total_tokens: null`; retain the unavailable value and discuss the limitation separately rather than reporting zero. Record executor failures, even when the task is retried.

For example, validate an output and produce independent 760-pixel verification exports without changing the original deliverables:

```bash
RUN="$ITERATION/eval-4/with_skill/run-1"
mkdir -p "$RUN/checks"
node skills/diagram-design/scripts/validate.js "$RUN/outputs/incident.excalidraw"
node skills/diagram-design/references/render_excalidraw.js \
  "$RUN/outputs/incident.excalidraw" --output "$RUN/checks/incident.png" --width 760 --scale 1
```

Use the actual output filename. `--width` is CSS pixels; the default scale is 2. Check physical PNG dimensions from the file, not just the renderer argument. Do not award the width expectation because a grader's resized copy fits while the agent's PNG does not.

Set `CREATOR` to the installed skill directory, for example `C:/Users/AlejandroMarco/.agents/skills/skill-creator`. Reuse its Python aggregator directly. This small invocation checks completeness and replaces the installed script's placeholder model names and hard-coded three-run metadata; it does not reimplement aggregation:

```bash
CREATOR='C:/Users/AlejandroMarco/.agents/skills/skill-creator'
python -B - "$CREATOR" "$ITERATION" <<'PY'
import json
import sys
from pathlib import Path
sys.path.insert(0, sys.argv[1])
from scripts.aggregate_benchmark import generate_benchmark, generate_markdown
workspace = Path(sys.argv[2])
for eval_id in range(1, 5):
    for config in ("with_skill", "without_skill"):
        run = workspace / f"eval-{eval_id}" / config / "run-1"
        assert json.loads((run / "execution.json").read_text())["success"], run
        assert json.loads((run / "timing.json").read_text())["total_tokens"] is not None, run
        assert (run / "grading.json").is_file(), run
benchmark = generate_benchmark(workspace, "diagram-design")
benchmark["metadata"].update(executor_model="openai-codex/gpt-6.1-sol (medium)",
    analyzer_model="human review", runs_per_configuration=1,
    skill_path="See per-run run_manifest.json")
benchmark["notes"] = ["with_skill=revised; without_skill=current; both load a skill.",
    "Four heterogeneous tasks, one run each: descriptive results, no statistical claims."]
(workspace / "benchmark.json").write_text(json.dumps(benchmark, indent=2) + "\n")
(workspace / "benchmark.md").write_text(generate_markdown(benchmark) + "\n")
PY
python "$CREATOR/eval-viewer/generate_review.py" "$ITERATION" \
  --skill-name diagram-design --benchmark "$ITERATION/benchmark.json" \
  --static "$ITERATION/review.html"
```

Open `review.html`, review each pair at the same publication size, and download feedback through the existing viewer. Save the download as `$ITERATION/feedback.json`. The per-run metadata supplies the viewer's prompt without a transcript. Use its normal `--previous-workspace` option for subsequent iterations.

## Versioned results and limits

The synthetic fixtures and prompts are versioned. The runtime `workspace/` is ignored. After real runs and human review, explicitly copy approved generated diagrams, the integrated page, and a concise `summary.md` into `results/<iteration>/`. Do not commit staged skills, dependency links, raw sessions, transcripts, or the embedded review HTML. Review artifacts for sensitive content before adding them.

The summary must record snapshot hashes/commits, definition/evaluator revisions, Pi and model settings, output paths, objective check evidence, elapsed time and available token counts, failures/repeats, and human review notes. Explain observed quality and effort trade-offs, including any manual corrections and limitations. Four heterogeneous tasks with one run each do not support statistical claims. Preparation tests and fake executor outputs are not evaluation findings; no quality gain is claimed until real comparisons are reviewed.
