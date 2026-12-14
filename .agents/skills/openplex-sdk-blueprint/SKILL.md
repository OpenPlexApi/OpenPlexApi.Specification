---
name: openplex-sdk-blueprint
description: Use when creating an OpenPlex SDK repository, configuring registry ownership or trusted publishing, changing generation or package documentation, assessing SDK versions, implementing dispatch, or preparing and recovering releases.
---

# OpenPlex SDK blueprint

## Purpose and authority

Implement reliable language SDKs from the maintained OpenPlex wire contract. Read the spec repository's AGENTS.md and the target SDK repository's instructions before changes. This blueprint defines required behavior, not a claim that the infrastructure already exists. Inspect current workflows, credentials by name only, package ownership, branches, and release history. Report gaps explicitly. Do not create repositories, push changes, provision credentials, or publish without authorization for that operation.

The spec owns wire semantics. SDK repositories own language APIs, generation configuration, templates, dependencies, packaging and their own releases. Default new SDKs to OpenAPI Generator, the tool used by the current C# SDK, but do not change the wire contract to satisfy it. Prefer stock generation and idiomatic APIs; justify minimal tracked templates/configuration. Never hand-edit or rewrite generated source after generation.

## Version and change policy

- Spec and SDK packages have independent SemVer versions. Spec SemVer describes wire-contract compatibility; SDK SemVer describes the language's public API compatibility. Never copy info.version into the package version solely to align numbers.
- Conventional Commits propose each repository's version: fix is patch, feat is minor, and ! or BREAKING CHANGE is major, including below 1.0. Validate branch commits. Compatibility evidence may require a higher bump than a commit label; do not lower a bump to make automation pass.
- Assess SDK changes from the spec, generator, templates, configuration, handwritten integration code, dependencies and minimum runtime. A wire-neutral enum rename can still break an SDK API.
- SDK-only fixes can release against the same spec version. Unchanged generated output does not require a package release. A new spec version can be recorded as verified compatible with an existing package without pretending it was that package's generation input.
- Freeze inputs and artifacts for each candidate run. A failed candidate can be superseded by a new run against the same spec with corrected SDK inputs. Published packages and source tags are immutable.
- Accumulate changes in release proposals. Ordinary merges and generation runs do not publish. Manual approval must identify the exact tested candidate, package version and artifact digests. A central manual approval may cover several ready SDKs without coupling their version numbers.

## 1. Establish a repository

1. Confirm language, package/repository identity, registry ownership, supported runtimes, license, default branch and maintainer. Check facts through repository and registry APIs rather than guessing availability.
2. Initial rollout: align C# first, then TypeScript and Python, then Go. Existing repositories and package identities take precedence over proposed names. Do not mark an SDK supported until its acceptance gates pass.
3. Evaluate the pinned generator with the full referenced bundle. Select the language generator/library and supported configuration using current primary documentation. Record limitations before introducing templates.
4. Adopt the target language's normal package layout and source API. Keep regeneration configuration/templates, acceptance tests, public API baselines, changelog and release provenance versioned. Keep credentials and temporary downloads out of source control.
5. Document installation, runtime support, implemented spec version, separate service clients/credentials, basic usage, errors, streaming, limitations, migration instructions and issue reporting.
6. Use standard build, test, versioning and publishing tools. Prefer reusable workflows and small language-specific jobs over a bespoke orchestration service. Introduce dependencies or infrastructure only with authorization.

Before provisioning registry accounts, organization ownership, or publishing credentials, follow [Publishing setup and recovery](publishing-setup.md). It records the distinct npm bootstrap, PyPI pending-publisher, NuGet identity, and Go tag requirements. Recheck current provider documentation before applying commands; configured trust is not proof of a successful upload.

## 2. Define immutable generation inputs

Use dist/plex-open-api.yaml, the referenced combined bundle; do not generate from ignored upstream imports or the dereferenced inspection bundle. A release candidate uses an immutable published spec tag/commit and verifies its checksum. A PR preview may use a candidate bundle but must be visibly non-publishable until approved release inputs are resolved.

Record the following in a machine-readable generation manifest, with a versioned schema:

| Group | Required information |
| --- | --- |
| Spec | Repository, version, tag, full commit SHA, bundle asset name and SHA-256 |
| SDK | Repository, input commit SHA, language, candidate package version |
| Generator | Tool version, artifact digest, generator/library selection |
| Configuration | Config and template revisions/digests, all generation options |
| Build | Runtime/toolchain versions, dependency lock identity, workflow/run URL |
| Output | Generated source revision, package identity/version, artifact SHA-256 values |
| Verification | Operation inventory result, public API comparison, behavioral test results |

Do not include secrets, private server URLs or raw live captures. A manifest records reproducibility inputs; it is not proof of byte-for-byte reproducibility unless that has been tested. Use native build attestations where available; do not claim a SLSA level without meeting its requirements.

## 3. Generate and prepare a candidate

1. Resolve exact inputs and verify checksums. Reject mutable latest references for release generation.
2. Generate into a clean disposable directory using pinned tooling. Preserve handwritten integration files and templates. Use approved trash tooling for cleaning an existing checkout when requested; never delete unrelated work.
3. Compare output to the previous released SDK. Separate public API changes, implementation changes and incidental generator churn. If no meaningful change exists, report a no-change run rather than publishing an empty release.
4. Open/update a generated-source release proposal with the candidate version, spec mapping, changes, compatibility impact and test evidence. Do not regenerate from moving branches after approval.
5. Build the distributable from the exact candidate source. Source tags and package contents must correspond. Generated source is committed and tagged as part of an authorized release; a failed publication retry must not regenerate or create a different source tree.

Treat the maintained root README as a release input. Freeze it before packing, include it in candidate checksums and documentation-sensitive change detection, and verify the packaged description against that snapshot. During publication, compare the snapshot with the README at the exact approved source commit, not the current default branch. See [Package-page documentation](publishing-setup.md#package-page-documentation) for each registry's representation.

## 4. Acceptance contract

Each SDK implements equivalent observable scenarios using its language-native tests and deterministic local HTTP fixtures. Shared fixture inputs and expected wire behavior are versioned; language-specific public APIs need not match C#'s facade or response wrapper.

### Contract and operation coverage

- Lint and strictly bundle the candidate spec. Run the spec repository's documented replay gate for wire changes; require nonempty corpus, all exchanges matched, zero skips/findings.
- Compare complete operation coverage by effective server/base path, HTTP method and literal path, including trailing slashes. Counts alone are insufficient. Any unsupported operation is explicit and blocks a claim of full coverage.
- Use wire-contract comparison separately from generated-public-API comparison. Neither replaces the other.

### Generated API and runtime compatibility

- Compile/typecheck on documented supported runtimes and run package installation/import smoke tests.
- Compare public types, methods, signatures, enum members, dependency requirements and minimum runtimes against the previous package. Use established language-native tooling; where automation is incomplete, require explicit review of the public API diff.
- Check exact casing and naming collisions, especially guid/Guid and rating/Rating. Numeric enum names must remain descriptive without changing wire values.
- Breaking changes require an appropriate SDK version bump and migration notes, even if the spec version is unchanged.

### Behavioral scenarios

- Destination selection for PMS, Plex.tv and other hosted services; no token leakage across clients or redirects.
- Authentication/header handling and caller-controlled cancellation/timeouts.
- Path escaping, query arrays/objects, numeric booleans, empty sentinel values, form bodies and content types.
- Sparse responses, omitted fields, null, empty arrays/objects, integer/string unions, unknown fields and unfamiliar enum values. Preserve or report unsupported values predictably; do not silently substitute defaults.
- Response envelopes, mixed-case properties, structured errors and non-success responses.
- Binary request/response bodies and streaming with bounded memory, disposal and cancellation.
- Document XML decoding and WebSocket upgrade support per language. Unsupported capabilities remain accurate in the spec and explicit in the SDK; never fake support.

Real Plex credentials never enter public PR CI. Live checks are optional additional evidence, explicitly authorized and scoped; synthetic success is not a live conformance claim. Never weaken a test/schema or suppress failures to produce a release.

Exercise default effective destinations, not only overridden loopback URLs: an in-process transport can capture the real PMS, Plex.tv v2, and hosted-service URLs without contacting Plex. Include query serialization and numeric/string union roundtrips when those contracts change. Validate fresh generator output and the installed distributable; modified or stale local generated files are not release evidence.

## 5. Event-driven lifecycle

Spec publication dispatches generation to supported SDK repositories. SDK-only changes may initiate their own candidate using a pinned spec. GitHub workflow_dispatch or repository_dispatch and authenticated completion callbacks are sufficient; avoid scheduled polling and a separate webhook server unless a demonstrated need exists.

Event payloads identify the spec version/commit/checksum, SDK input revision and correlation ID. Treat payload data as untrusted: validate allowed repositories, revisions, artifact provenance and event sources; use fixed workflow destinations. Privileged jobs must not execute untrusted PR code or interpolate event values into shell source. Use a dedicated fine-grained RELEASE_TOKEN restricted to participating repositories for cross-repository work, and registry trusted publishing/OIDC where supported. No GitHub App is required. Keep credentials out of manifests and rotate expiring tokens.

Candidate states: queued → generating → testing → ready → published, with explicit failed, superseded and no-change outcomes. Dispatch acceptance is only queued, never published. Validate callbacks and reject stale callbacks that would overwrite a newer candidate. Duplicate dispatch/completion events must be idempotent using the full input identity, not only the spec version.

Keep verified cross-repository results in GitHub Actions summaries and retained artifacts. Do not create a generated status branch or commit status records; each SDK's published manifest and candidate artifacts provide its durable provenance.

No ordinary merge auto-publishes. Generation-on-merge may be used for previews but must be clearly separated from release publication. The existing validation notification workflow, if present, is not automatically a compliant release orchestrator; assess and migrate it explicitly.

## 6. Publish and recover

1. Present a ready candidate's version, changelog, spec mapping, public API impact, source revision and package digests for manual approval. Do not combine approval with an unreviewed rebuild.
2. Verify branch/tag ownership, registry credentials and package identity. If the approved commit or artifacts changed, invalidate approval and prepare a new candidate.
3. Publish exact tested artifacts and tag exact generated source. Use immutable version tags; for Go major versions 2+, configure and verify the /vN module path and generated imports before approval.
4. Verify registry identity, availability and artifact integrity using the registry's supported APIs. Update the manifest only from verified results.
5. Registry publication is not atomic across languages. Ready SDKs may publish independently. Record partial status visibly; do not advertise every SDK as available because the spec release exists.
6. Retry transient upload failures with the same approved artifacts. If a version exists, verify it matches; never overwrite it. If code/config must change before publication, create a new candidate and approval. If the package is already public, fix it in a new SDK release.
7. A failed SDK does not block unrelated SDKs or future spec releases. Preserve failure history and last-known-good package links; a generation failure does not permanently reserve a package version.

An accepted upload and public availability are separate states. If upload succeeded but registry lookup returns 404, preserve the approved artifacts and check processing before retrying any upload. Finalize the GitHub release only after registry integrity verification. Use [Recovery checkpoints](publishing-setup.md#recovery-checkpoints) for delayed visibility, tag permissions, draft assets, and release-proposal reconciliation.

## 7. User-facing release information

Maintain three distinct reports:

- **Spec changelog:** wire additions/corrections, evidence, compatibility impact and affected operations.
- **SDK changelog:** implemented spec version, public API changes, bug fixes, dependency/runtime changes and migration examples. State explicitly when a release only fixes SDK behavior against an unchanged spec.
- **Generation report:** exact inputs, run result, generated diff, tests, limitations and output digests, including failed/no-change runs.

A central compatibility manifest/table maps each spec to SDK package versions, repositories, generated source commits, package links and statuses. Distinguish built-from from subsequently tested-against. Preserve historical mappings. It must not infer publication from an event receipt or silently equate independently versioned packages.

## 8. Rollout and completion proof

Align C# with this contract before copying workflow patterns. Introduce TypeScript/Python and then Go behind the same acceptance scenarios. Before enabling publication, rehearse duplicate dispatch, checksum mismatch, stale callback, moved source revision, failing generation/test, missing credential and partial upload recovery without publishing real packages.

Completion report must name changed repositories/files, checks actually run, verified artifact/version mappings, unresolved limitations and operator prerequisites. Do not call provisioning operational until credentials, repository configuration and an authorized end-to-end event path are verified. No commit, push, repository creation or release is implied by implementing this blueprint.

## Primary references

Consult current primary documentation when implementing tooling; these are architecture references, not permission to switch tools:

- https://semver.org/ — package public API compatibility
- https://www.conventionalcommits.org/en/v1.0.0/ — commit semantics
- https://github.com/googleapis/release-please — accumulating release proposals; publication is separate
- https://openapi-generator.tech/docs/generators/ — generator capabilities/configuration
- https://www.speakeasy.com/docs/sdks/manage/versioning — spec/generator/configuration version impact
- https://buildwithfern.com/learn/sdks/current/deep-dives/self-hosted-versioning — complete SDK output compatibility
- https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows — dispatch/completion events and security
- https://slsa.dev/spec/v1.2/provenance — build inputs and artifact provenance
