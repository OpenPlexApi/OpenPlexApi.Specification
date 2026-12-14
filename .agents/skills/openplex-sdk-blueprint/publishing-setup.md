# Publishing setup and recovery

Use this checklist with the [SDK blueprint](SKILL.md). Inspect the current repository and registry first. Skip completed bootstrap steps. Account setup, repository changes and release approval are separate authorizations.

## GitHub coordination

1. Verify the checkout, origin, default branch and workflow filenames. Use the `OpenPlexApi` organization and the canonical repositories below. Preserve divergent local checkouts.
2. For cross-repository automation, have an owner create a fine-grained `RELEASE_TOKEN` with resource owner `OpenPlexApi`. Select `OpenPlexApi.Specification` and the four SDK repositories below. Grant repository Actions, Contents and Pull requests read/write for dispatch, callbacks and release proposals. Leave organization permissions unset. Check approval and expiration.
3. Store the token as an Actions organization secret with **Selected repositories** restricted to the same set. Token scope and secret visibility are separate. Verify by name and workflow results only. Never request token values, login links or 2FA codes in chat, or copy a local login into CI.
4. Check each SDK's `sdk-release` environment. OpenPlex uses manual dispatch of the approved candidate on the default branch, with no second environment reviewer or wait timer. Respect any additional protections already in place. Grant `id-token: write` to OIDC publishing jobs only. Use job-scoped GitHub permissions for artifact reads and release writes, not the cross-repo token for registry uploads.
5. Rehearse without publishing: inspect the release proposal, dispatch a pinned candidate, and verify its callback in the spec repository's `sdk-results.yml` artifact. Match repository, source run ID, attempt, spec tag, SDK version, SHA and state. A successful sender alone does not prove receipt.

## Registry setup

For GitHub OIDC policies, match owner `OpenPlexApi`, the exact repository name below, workflow filename `publish.yml` (not its path), and environment `sdk-release`. Check those values against the publishing job before registration, especially after renames. Keep package ownership, team permissions, author metadata and the identity that uploaded a version distinct.

### NuGet: OpenPlexApi.CSharp.SDK

- Confirm the publishing account can publish `OpenPlexApi`. Register the [NuGet trusted publishing policy](https://learn.microsoft.com/en-us/nuget/nuget-org/trusted-publishing) and set the repository variable `NUGET_USER` to the NuGet profile name, not an email address or GitHub organization.
- Use `NuGet/login` in the publish job to exchange OIDC for a temporary key just before uploading the approved `.nupkg`. Verify the exact version, including any `-preview` suffix, and restore it from NuGet in a clean consumer project.

### npm: OpenPlexApi.TypeScript.SDK

1. Keep `openplexapi` **unscoped**. Check package ownership, the generated `repository.url` against the actual GitHub repository, and author attribution to OpenPlex API. A scope change creates a different package.
2. **First publication only:** if the package does not exist and npm requires it before registering trust, have the authorized maintainer sign in, confirm `npm whoami`, and complete interactive 2FA to publish the approved `.tgz` by absolute path with `--ignore-scripts --access public`. Check its digest first. Use neither a placeholder release nor a bootstrap token. Skip this step for an existing package.
3. Configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) for the publishing job. The current workflow uses direct `npm publish`, so stage-only permission is insufficient. Verify with `npm trust list openplexapi`. Use a supported hosted runner and npm CLI with OIDC support, without an `NPM_TOKEN` fallback. Confirm the first actual OIDC upload before any provider registration deadline. Verifying a previously uploaded version does not exercise OIDC.
4. For [organization management without a scope](https://docs.npmjs.com/about-organization-scopes-and-packages/#managing-unscoped-packages), check team membership before granting access. The intended team is `open-plex-api:developers`. If missing and authorized, use `npm access grant read-write open-plex-api:developers openplexapi` with interactive confirmation. Verify with `npm access list packages open-plex-api:developers`, not just the individual collaborators list. This does not rewrite a historical publisher.
5. Verify the public tarball, intended dist-tag, author, publisher and provenance. For a GitHub OIDC upload expect GitHub Actions as publisher, not the npm organization. Install the exact public version in a clean directory and run the HTTP fixtures.

### PyPI: OpenPlexApi.Python.SDK

- Use a verified PyPI account with 2FA. For a new `openplexapi` project, register a [pending GitHub publisher](https://pypi.org/manage/account/publishing/) under the account. It [does not reserve the name](https://docs.pypi.org/trusted-publishers/creating-a-project-through-oidc/). For an existing project, check its project-level publisher instead. Use the PyPA publishing action with OIDC and only the frozen distribution files, not a `PYPI_TOKEN`.
- **Organization verification is separate from publishing.** If PyPI requests evidence for `open-plex-api`, the applicant must make their membership public in [OpenPlexApi → People](https://github.com/orgs/OpenPlexApi/people) and link their GitHub account under [PyPI Account associations](https://pypi.org/manage/account/#account-associations). Confirm public membership via `gh api --include orgs/OpenPlexApi/public_members/USERNAME` (204). The applicant confirms the private association in PyPI and submits both profile and organization links through the request page on pypi.org. A public membership check alone does not verify the association or organization approval.
- After approval and explicit transfer authorization, the owner uses **Your organizations → Manage → Projects → Transfer existing project** for `openplexapi`. Verify [ownership and collaborator roles](https://docs.pypi.org/organization-accounts/actions/project-actions/), existing versions and publisher settings. Keep the project name and release history. Confirm OIDC again at the next approved release.
- Check the exact wheel filename and SHA-256 in [PyPI release metadata](https://docs.pypi.org/api/json/), download and compare the bytes, then install from PyPI in a fresh virtual environment and run the client tests outside generated source.

### Go: OpenPlexApi.Go.SDK

- No separate registry token or upload. Verify `module github.com/OpenPlexApi/OpenPlexApi.Go.SDK` in `go.mod` at the **tagged tree root** for v0/v1. Reject v2+ until the module path and generated imports carry the matching major suffix.
- Stage only the approved module tree. Keep downloaded artifacts outside the checkout. The `v<version>` tag publishes the source; GitHub release attachments are supporting evidence, not what `go get` downloads.
- Use the [public module proxy](https://go.dev/doc/modules/publishing) and checksum database to download the exact version. Check the resolved module path, version, tag commit and checksums, then run consumer tests against that download. Check pkg.go.dev indexing and license visibility separately.

## Package-page documentation

Use the SDK root `README.md` from the candidate input SHA. Include install instructions, a tested example, runtime requirements, limitations and absolute links. Keep the one-line package summary separate. Change generator inputs, not generated runtime files. Stage the README after generation and before packing. Include it in review hashes and no-change detection even when version stamps are ignored.

| Destination | Verify in the actual candidate |
| --- | --- |
| NuGet | `PackageReadmeFile` resolves to the embedded `README.md` in the `.nupkg`. Check the nuspec reference and the file bytes. |
| npm | Extract `package/README.md` from the packed `.tgz` and compare it with the root README. Install the tarball by absolute path so npm cannot interpret it as GitHub shorthand. |
| PyPI | Build from the generated package directory. Parse the wheel's `.dist-info/METADATA`: require Markdown content type and compare the description body with the README, allowing only packaging newline normalization. |
| pkg.go.dev | Check the module-root `README.md` in the frozen tree and again in the tree staged for the tag. |

Include the canonical copy in the candidate archive and checksum list. At publish time compare it with the approved commit and the package or module, not with a moving branch. A documentation edit on GitHub alone does not refresh published versions. Update the [spec SDK directory](../../../README.md#sdks) only from verified releases.

## Recovery checkpoints

1. **Proposal missing or wrong bump:** compare the published manifest's SDK input commit with default-branch history. A generated-source tag on a separate branch can cause Release Please to count old features again. If needed, set `last-release-sha` to the verified input commit, then advance or remove that override after publication. Only replace `autorelease: pending` with `autorelease: tagged` on a merged proposal after confirming the matching tag and public release.
2. **Green candidate, not ready:** inspect `result.json`. `no-change` needs no upload. For `review-required`, review the API report and bind the assessment to the actual baseline, version and input hashes using that SDK's workflow. Rerun the candidate and verify the new attempt. A compatibility assessment is not permission to publish. Resolve any acceptance hold with test evidence, not by skipping checks.
3. **Approval:** verify the run, attempt, workflow, branch, repository, manifest, checksums and source SHA. Present the package version, spec mapping, changes and digests before dispatch. Supply `candidate_run`, `candidate_attempt` and the workflow's selected identity (`candidate_sha` for TypeScript, Python and Go; `sdk_version` for C#). Reject expired or superseded artifacts. Never rebuild inside publication.
4. **Tag push denied:** stop and report the rejected permission. A frozen tree can include older workflow files. Do not broaden CI credentials. Only with separate authorization may a maintainer stage that exact tree in a disposable checkout, verify it, and push just the approved tag. On retry compare the existing tag tree; never move it.
5. **Upload accepted but not visible:** check the exact version with a bounded wait. Distinguish processing from a staged release needing human approval. A 404, npm `ETARGET` or `0.0.0-stage` is not proof of failure. Do not resubmit while uncertain. Once visible, match the public artifact to the approved digest and skip upload on retry. Stop on a mismatch.
6. **Partial GitHub release:** inspect drafts with `gh release view` by tag. Propagate lookup failures instead of treating error output as an asset digest. Compare existing files, add only missing draft assets and verify the full checksum list. After public verification, confirm the release is not a draft and the central result matches this publication attempt. Preserve failed attempts separately.
