# OpenPlex API Specification

[`openapi/openapi.yaml`](openapi/openapi.yaml) is the maintained OpenAPI entry point for Plex Media Server (PMS) and the Plex cloud APIs. Edit the modules under `openapi/`, not the generated bundle or the local import.

## Edit the specification

- `openapi/paths/pms/` contains PMS paths. `openapi/paths/cloud/` groups cloud paths by their declared server, including `api/v1/`, `api/v2/`, `clients/api/v2/`, and `discover/`. Keep all HTTP methods for a path in the same file. File placement does not change the path or server URL in the contract.
- Path filenames mirror the route where possible, retaining `{parameters}` and extensions. `root.yaml` represents `/`; `_colon/` represents the literal `:/` segment so paths can be checked out on Windows.
- `openapi/components/` holds reusable objects. Schemas are grouped by domain under `schemas/`; reusable request parameters are grouped by location under `parameters/`. Register new reusable components and paths in the root document, and reference their files relative to the file that uses them.

The layout follows the [Redocly OpenAPI Starter](https://redocly.com/docs/cli/openapi-starter). Use the [official PMS reference](https://developer.plex.tv/pms/) and the [community Plex spec](https://github.com/OpenPlexApi/OpenPlexApi.Specification) to verify contract changes. Keep local upstream snapshots under `import/`; that directory is ignored.

## Validate and bundle

With Bun and Node.js 24 installed, run from the repository root:

```sh
bun install --frozen-lockfile
bun run lint
bun run bundle
```

GitHub Actions uploads `dist/plex-open-api.yaml` as the `plex-openapi` artifact. Pull requests compare the merged result with the exact base commit, blocking breaking changes and new lint warnings without hiding inherited warnings. The first migration PR has no modular base to compare. The two existing trailing slashes are part of their literal routes.

To reproduce the comparison after bundling, use `bash scripts/check-contract.sh /path/to/base-checkout`. It uses `jq` and `oasdiff` (on Linux x86-64 it downloads a checksum-pinned CLI if none is installed).

## Review upstream changes

Keep upstream snapshots in the ignored `import/` directory. For PMS, save the OpenAPI document from the [official PMS reference](https://developer.plex.tv/pms/) and record its `info.version`, URL, and SHA-256. Compare two pinned PMS snapshots with `oasdiff changelog OLD NEW` to identify upstream changes; check the affected PMS modules before porting anything.

For cloud, download the [community Plex spec](https://github.com/OpenPlexApi/OpenPlexApi.Specification) at an exact commit SHA and compare it with the previous community snapshot. Review cloud operations separately by effective server and confirm behavior before porting it. Cite the version or commit and list contract changes in the PR; never replace the combined spec with either upstream snapshot.

## Release the specification

Publish a GitHub Release from a `vMAJOR.MINOR.PATCH` tag. The release workflow validates that revision, attaches `plex-open-api.yaml` and its SHA-256 checksum, then sends a `spec-released` event to [OpenPlexApi.CSharp.SDK](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK). To resend the event, run the spec release workflow manually with the same tag.

Dispatch requires an organization-owned GitHub App installed on `OpenPlexApi.CSharp.SDK` with repository **Contents: Read and write** permission. Set `SDK_DISPATCH_APP_CLIENT_ID` as an Actions variable and `SDK_DISPATCH_APP_PRIVATE_KEY` as an Actions secret in this repository.
