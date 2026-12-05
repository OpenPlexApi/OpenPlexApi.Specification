# OpenPlex API Specification

[`openapi/openapi.yaml`](openapi/openapi.yaml) is the maintained OpenAPI entry point for Plex Media Server (PMS) and the Plex cloud APIs. Edit the modules under `openapi/`, not the generated bundle or the local import.

## Edit the specification

- `openapi/paths/pms/` contains PMS paths. `openapi/paths/cloud/` groups cloud paths by their declared server, including `api/v1/`, `api/v2/`, `clients/api/v2/`, and `discover/`. Keep all HTTP methods for a path in the same file. File placement does not change the path or server URL in the contract.
- Path filenames mirror the route where possible, retaining `{parameters}` and extensions. `root.yaml` represents `/`; `_colon/` represents the literal `:/` segment so paths can be checked out on Windows.
- `openapi/components/` holds reusable objects. Schemas are grouped by domain under `schemas/`; reusable request parameters are grouped by location under `parameters/`. Register new reusable components and paths in the root document, and reference their files relative to the file that uses them.
- Follow the [architecture guide](ARCHITECTURE.md#field--selection--operation-projection) when adding data: define values by domain, then select them in a named response or request model. Do not import presence guarantees from another operation.
- Reference navigation follows the service a client calls, then its capability. Cloud tags are service-qualified in the canonical bundle (for example `Plex.tv v2 - Users` versus PMS `Users`). Clients generated using tags may need to update group/class names; the service prefix does not change request URLs or operation IDs.

The layout follows the [Redocly OpenAPI Starter](https://redocly.com/docs/cli/openapi-starter). Use the [official PMS reference](https://developer.plex.tv/pms/) and the [community Plex spec](https://github.com/OpenPlexApi/OpenPlexApi.Specification) to verify contract changes. Keep local upstream snapshots under `import/`; that directory is ignored.

## Validate and bundle

With Bun and Node.js 24 installed, run from the repository root:

```sh
bun install --frozen-lockfile
bun run lint
bun run bundle
```

`bun run bundle` creates two standalone YAML files from the same source. Both are uploaded in the `plex-openapi` validation artifact:

| File in `dist/` | Use |
| --- | --- |
| `plex-open-api.yaml` | **Canonical SDK and contract-diff input.** References target named components inside the file, not the modular source tree. |
| `plex-open-api.dereferenced.yaml` | Inspection and consumers that require expanded schemas. YAML aliases represent shared or recursive objects; do not assume this representation can be converted to JSON. |

Both declare [OpenAPI 3.1.2](https://spec.openapis.org/oas/v3.1.2.html). The [published SDK generator](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK/blob/825645015384821a6f8e49436253a7f69dd7877c/generate.mjs) serializes its filtered input as JSON, so use the referenced bundle. A [3.2.1](https://spec.openapis.org/oas/v3.2.1.html) trial with the existing operations passed the Kiota 1.39.0 C# library pilot, but OpenAPI Generator 7.28.0 rejected the document. Recheck both before switching minor versions or adopting new dialect features. `info.version` is the project's release version, independent of `openapi`.

Pull requests compare the merged result with the exact base commit and block breaking changes and new lint warnings. [Four route-specific exceptions](.redocly.lint-ignore.yaml) preserve two literal trailing slashes and two pairs of templates distinguished by service or HTTP method. All other paths remain subject to both rules; invalid examples and undocumented client errors are not exempt.

To reproduce the comparison after bundling, use `bash scripts/check-contract.sh /path/to/base-checkout`. It uses `jq` and `oasdiff` (on Linux x86-64 it downloads a checksum-pinned CLI if none is installed).

PR validation also runs the installed [Redocly `drift` CLI](https://redocly.com/docs/cli/commands/drift) against the [synthetic PMS exchanges](tests/fixtures/pms/library.har). It reads HAR locally, without contacting a server or needing credentials. CI checks the JSON report as well as the command's exit status: an empty capture, an unmatched exchange, or a finding must not pass. For the same coverage report locally, after bundling run:

```sh
bunx --no-install redocly drift tests/fixtures/pms/library.har --api dist/plex-open-api.yaml --server https://pms.example.test --rules undocumented-endpoint,schema-consistency --coverage
```

**Live evidence is separate.** On PMS `1.43.5.11079-b3b13e506`, six read-only JSON GETs (identity, section discovery, three listings of the same movie, and detail) all returned 200. Three bodies matched the structural schema. Section discovery disagreed on `Directory[].hidden`; sparse listing retained nested elements without required tag/media/part fields; detail omitted `Stream[].key` and `Rating[].tag`. These observations are not represented as passing live captures in the synthetic fixture. Reproduce on another media type or server version before generalizing.

For the next verification batch, compare a normal one-item movie listing and the same sparse listing using [Prism's validation proxy](https://github.com/stoplightio/prism/blob/master/docs/guides/03-validation-proxy.md), or [Wiretap](https://github.com/pb33f/wiretap) if a visual monitor is preferred. A candidate tool should accept the normal response and identify the missing nested field in the sparse one. Keep live calls off public PR runners; record PMS version, role, media type, and query flags. For route discovery, review a local Plex Web network capture and compare **observed** routes with the spec. Never publish a raw HAR, token, server address, or private library payload. Report fixture coverage separately from live scenarios passed / attempted; neither proves completeness.

To check the library pilot against the generated C# client, use a disposable checkout of [the SDK repository](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK). Run `bun run generate.mjs /absolute/path/to/dist/plex-open-api.yaml` there, then run the following from this spec repository with .NET 10:

```sh
dotnet run --project tests/library-sdk/LibraryPilot.csproj -p:GeneratedSdkProject=/absolute/path/to/OpenPlexApi.CSharp.csproj
```

The verifier calls the generated GET operations with an in-memory HTTP transport. No Plex token or live server is needed. Sparse metadata and provider IDs outside the original three prefixes are intentional response-contract changes; check consumers before releasing.

## Review upstream changes

Keep upstream snapshots in the ignored `import/` directory. For PMS, save the OpenAPI document from the [official PMS reference](https://developer.plex.tv/pms/) and record its `info.version`, URL, and SHA-256. Compare two pinned PMS snapshots with `oasdiff changelog OLD NEW` to identify upstream changes; check the affected PMS modules before porting anything.

For cloud, download the [community Plex spec](https://github.com/OpenPlexApi/OpenPlexApi.Specification) at an exact commit SHA and compare it with the previous community snapshot. Review cloud operations separately by effective server and confirm behavior before porting it. Cite the version or commit and list contract changes in the PR; never replace the combined spec with either upstream snapshot.

## Release the specification

Publish a GitHub Release from a `vMAJOR.MINOR.PATCH` tag. The release workflow validates that revision, attaches both bundles and an individual `.sha256` checksum for each, then sends the **referenced** bundle's checksum in the existing `spec-released` event to [OpenPlexApi.CSharp.SDK](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK). To resend the event, run the spec release workflow manually with the same tag.

Dispatch requires an organization-owned GitHub App installed on `OpenPlexApi.CSharp.SDK` with repository **Contents: Read and write** permission. Set `SDK_DISPATCH_APP_CLIENT_ID` as an Actions variable and `SDK_DISPATCH_APP_PRIVATE_KEY` as an Actions secret in this repository.
