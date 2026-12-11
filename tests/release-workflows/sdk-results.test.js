import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const workflow = Bun.YAML.parse(readFileSync(new URL("../../.github/workflows/sdk-results.yml", import.meta.url), "utf8"));
const verification = workflow.jobs.record.steps.find(step => step.name === "Verify source run and result").run;
const directories = [];
afterEach(() => { for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true }); });

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "openplex-results-"));
  directories.push(root);
  return root;
}
function run(root, script, env = {}) {
  return Bun.spawnSync(["bash", "-c", script], {
    cwd: root,
    env: { PATH: process.env.PATH, HOME: root, GIT_CONFIG_NOSYSTEM: "1", GITHUB_REPOSITORY: "OpenPlexApi/OpenPlexApi.Specification", GITHUB_ENV: join(root, "env"), GITHUB_STEP_SUMMARY: join(root, "summary"), ...env },
    stdout: "pipe", stderr: "pipe",
  });
}
function success(result) {
  expect(result.exitCode, result.stderr.toString()).toBe(0);
}
const repository = "OpenPlexApi/OpenPlexApi.Python.SDK";
const sha = "1".repeat(40);
function verify(root, attempt, conclusion, overrides = {}, state = "ready") {
  writeFileSync(join(root, "run-fixture.json"), JSON.stringify({ run_attempt: Number(attempt), head_branch: "master", repository: { full_name: repository }, status: "completed", event: "workflow_dispatch", path: ".github/workflows/candidate.yml", conclusion, head_sha: sha, html_url: "https://github.com/example/run", ...overrides }));
  writeFileSync(join(root, "result-fixture.json"), JSON.stringify({ spec_tag: "v0.5.0", sdk_version: "2.3.1-preview.2", sdk_sha: sha, state }));
  return run(root, `
    gh() {
      case "$*" in
        "api repos/$SDK_REPOSITORY/actions/runs/$RUN_ID/attempts/$RUN_ATTEMPT") cat run-fixture.json ;;
        "api repos/$SDK_REPOSITORY --jq .default_branch") echo master ;;
        "run download $RUN_ID --repo $SDK_REPOSITORY --name sdk-result-$RUN_ATTEMPT --dir result") mkdir result; cp result-fixture.json result/result.json ;;
        "release view v0.5.0 --repo $GITHUB_REPOSITORY --json isDraft --jq .isDraft") echo false ;;
        *) echo "unexpected gh: $*" >&2; return 99 ;;
      esac
    }
    ${verification}
  `, { SDK_REPOSITORY: repository, RUN_ID: "123", RUN_ATTEMPT: attempt });
}

test("failed attempt and successful retry retain independent identities and SDK versions", () => {
  const failed = fixture();
  success(verify(failed, "1", "failure"));
  expect(JSON.parse(readFileSync(join(failed, "record.json"), "utf8"))).toMatchObject({ state: "failed", run_id: "123", run_attempt: "1" });
  expect(readFileSync(join(failed, "summary"), "utf8")).toContain("Python.SDK — failed");
  const ready = fixture();
  success(verify(ready, "2", "success"));
  expect(JSON.parse(readFileSync(join(ready, "record.json"), "utf8"))).toMatchObject({ state: "ready", spec_tag: "v0.5.0", sdk_version: "2.3.1-preview.2", run_attempt: "2" });
  expect(readFileSync(join(ready, "summary"), "utf8")).toContain("/actions/runs/123/attempts/2");
});

test("review-required remains visible without being accepted as publication", () => {
  const root = fixture();
  success(verify(root, "1", "success", {}, "review-required"));
  expect(JSON.parse(readFileSync(join(root, "record.json"), "utf8")).state).toBe("review-required");
  expect(verify(fixture(), "1", "success", { path: ".github/workflows/publish.yml" }, "review-required").exitCode).not.toBe(0);
});

test.each([
  { run_attempt: 2 }, { head_branch: "untrusted" }, { status: "in_progress" },
  { event: "pull_request" }, { path: ".github/workflows/other.yml" },
  { repository: { full_name: "outsider/repository" } },
])("rejects callback with mismatched provenance %j", override => {
  const root = fixture();
  expect(verify(root, "1", "success", override).exitCode).not.toBe(0);
});

