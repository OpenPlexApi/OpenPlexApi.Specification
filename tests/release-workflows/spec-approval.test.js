import { afterEach, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const workflow = Bun.YAML.parse(readFileSync(new URL("../../.github/workflows/spec-release.yml", import.meta.url), "utf8"));
const verification = workflow.jobs.publish.steps.find(step => step.name === "Verify and download approved candidate").run;
const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });
const sha = "a".repeat(40);
const digest = body => createHash("sha256").update(body).digest("hex");

function approve(options = {}) {
  const root = mkdtempSync(join(tmpdir(), "openplex-approval-"));
  roots.push(root);
  mkdirSync(join(root, "sealed"));
  const bundle = "openapi: 3.1.2\ninfo:\n  version: 0.5.0\n";
  const manifest = JSON.stringify({ schemaVersion: 1, spec: { repository: "OpenPlexApi/OpenPlexApi.Specification", version: "0.5.0", tag: "v0.5.0", commit: sha, bundleSha256: digest(bundle) }, candidateRun: "123", candidateAttempt: options.manifestAttempt ?? "2" });
  writeFileSync(join(root, "sealed", "plex-open-api.yaml"), options.changedBundle ? bundle + "paths: {}\n" : bundle);
  writeFileSync(join(root, "sealed", "spec-manifest.json"), manifest);
  writeFileSync(join(root, "sealed", "SHA256SUMS"), `${digest(bundle)}  plex-open-api.yaml\n${digest(manifest)}  spec-manifest.json\n`);
  writeFileSync(join(root, "run-fixture.json"), JSON.stringify({ status: "completed", conclusion: options.conclusion ?? "success", run_attempt: options.runAttempt ?? 2, event: "workflow_dispatch", head_branch: "master", head_sha: sha, path: ".github/workflows/spec-candidate.yml" }));
  return Bun.spawnSync(["bash", "-c", `
    gh() {
      case "$*" in
        "api repos/$GITHUB_REPOSITORY/actions/runs/123/attempts/2") cat run-fixture.json ;;
        "run download 123 --repo $GITHUB_REPOSITORY --name spec-release-candidate-2 --dir candidate") cp -r sealed candidate ;;
        *) echo "unexpected remote write or request: $*" >&2; return 99 ;;
      esac
    }
    ${verification}
  `], { cwd: root, env: { PATH: process.env.PATH, GITHUB_REPOSITORY: "OpenPlexApi/OpenPlexApi.Specification", CANDIDATE_RUN: "123", CANDIDATE_ATTEMPT: "2", CANDIDATE_SHA: options.approvedSha ?? sha }, stdout: "pipe", stderr: "pipe" });
}

test("approves the exact successful sealed attempt without rebuilding or remote writes", () => {
  const result = approve();
  expect(result.exitCode, result.stderr.toString()).toBe(0);
});
test.each([
  { changedBundle: true },
  { manifestAttempt: "1" },
  { runAttempt: 1 },
  { approvedSha: "b".repeat(40) },
  { conclusion: "failure" },
])("rejects substituted candidate or stale approval %j", options => {
  expect(approve(options).exitCode).not.toBe(0);
});
