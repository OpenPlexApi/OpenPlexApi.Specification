# OpenPlex API Specification

[`openapi/openapi.yaml`](openapi/openapi.yaml) is the maintained OpenAPI entry point for Plex Media Server (PMS) and the Plex cloud APIs. Edit the modules under `openapi/`, not the generated bundle or the local import.

## Contributor quickstart

Use the CI toolchain (Node.js 24 and Bun 1.4.5). From the repository root:

```sh
bun install --frozen-lockfile
bun run lint
bun run bundle
```

The scripts are listed in [`package.json`](package.json). Prism CLI is pinned at `5.16.0` as a development dependency, but has no package script. CI does not run the Prism proxy or make live Plex requests; it validates a synthetic HAR offline. See [local validation](#validate-and-bundle) for optional live checks.

## Edit the specification

- `openapi/paths/pms/` contains PMS paths. `openapi/paths/cloud/` groups cloud paths by their declared server, including `api/v1/`, `api/v2/`, `clients/api/v2/`, and `discover/`. Keep all HTTP methods for a path in the same file. File placement does not change the path or server URL in the contract.
- Path filenames mirror the route where possible, retaining `{parameters}` and extensions. `root.yaml` represents `/`; `_colon/` represents the literal `:/` segment so paths can be checked out on Windows.
- `openapi/components/` holds reusable objects. Schemas are grouped by domain under `schemas/`; reusable request parameters are grouped by location under `parameters/`. Register new reusable components and paths in the root document, and reference their files relative to the file that uses them.
- Follow the [architecture guide](ARCHITECTURE.md#field--selection--operation-projection) when adding data: define values by domain, then select them in a named response or request model. Do not import presence guarantees from another operation.
- Reference navigation follows the service a client calls, then its capability. Cloud tags are service-qualified in the canonical bundle (for example `Plex.tv v2 - Users` versus PMS `Users`). Clients generated using tags may need to update group/class names; the service prefix does not change request URLs or operation IDs.

The layout follows the [Redocly OpenAPI Starter](https://redocly.com/docs/cli/openapi-starter). For changes to what Plex sends or accepts, follow the [upstream review procedure](#review-upstream-changes); do not infer a wire guarantee from an example.

## Validate and bundle

`bun run bundle` creates two standalone YAML files from the same source. Both are uploaded in the `plex-openapi` validation artifact:

| File in `dist/` | Use |
| --- | --- |
| `plex-open-api.yaml` | **Canonical SDK and contract-diff input.** References target named components inside the file, not the modular source tree. |
| `plex-open-api.dereferenced.yaml` | Inspection and consumers that require expanded schemas. YAML aliases represent shared or recursive objects; do not assume this representation can be converted to JSON. |

Both declare [OpenAPI 3.1.2](https://spec.openapis.org/oas/v3.1.2.html). The [published SDK generator](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK/blob/825645015384821a6f8e49436253a7f69dd7877c/generate.mjs) serializes its filtered input as JSON, so use the referenced bundle. A [3.2.1](https://spec.openapis.org/oas/v3.2.1.html) trial with the existing operations passed the Kiota 1.39.0 C# library pilot, but OpenAPI Generator 7.28.0 rejected the document. Recheck both before switching minor versions or adopting new dialect features. `info.version` is the project's release version, independent of `openapi`.

Pull requests compare the merged result with the exact base commit and block breaking changes and new lint warnings. [Four route-specific exceptions](.redocly.lint-ignore.yaml) preserve two literal trailing slashes and two pairs of templates distinguished by service or HTTP method. All other paths remain subject to both rules; invalid examples and undocumented client errors are not exempt. Offline drift compares synthetic HAR exchanges against the bundled contract without contacting PMS; it does not establish that a live server or generated SDK behaves the same.

To reproduce the comparison after bundling, use `bash scripts/check-contract.sh /path/to/base-checkout`. It uses `jq` and `oasdiff` (on Linux x86-64 it downloads a checksum-pinned CLI if none is installed).

PR validation also runs the installed [Redocly `drift` CLI](https://redocly.com/docs/cli/commands/drift) against the [synthetic PMS exchanges](tests/fixtures/pms/library.har). It reads HAR locally, without contacting a server or needing credentials. CI checks the JSON report as well as the command's exit status: an empty capture, an unmatched exchange, or a finding must not pass. From the repository root, run the full offline check (lint, bundle, and fixture drift; requires `jq`):

```sh
bun --no-env-file run test:spec
```

**Live evidence is separate.** On PMS `1.43.5.11079-b3b13e506`, section discovery returned numeric `0` for `Directory[].hidden` on all 21 sections. Sparse movie and show listings retained tag objects with no attributes; a movie part retained just `size`. Default movie detail included streams without `key` and external `Rating` objects with `image`, `type`, and numeric `value`. The listing and detail projections describe these separately from full media and tag objects. The HAR exercises these shapes with synthetic data, not private server captures.

### Optional live check: Schemathesis

Install [uv](https://docs.astral.sh/uv/getting-started/installation/) for `uvx`, and create a root `.env` readable only by you (`chmod 600 .env`). Set both values for an authorized HTTPS PMS; `.env` is ignored by Git.

```dotenv
PMS_URL=https://pms.example.test
PLEX_TOKEN=replace-with-your-server-access-token
```

```sh
bun --no-env-file run test:pms
```

This command rebuilds the spec and tests the explicit read-only PMS allowlist in [`schemathesis.toml`](schemathesis.toml). It expects HTTP 200 and validates the JSON responses. It does not run coverage, fuzzing, stateful tests, authentication probes, or follow redirects. For a shared PMS, use a TLS-valid connection URL and the server-specific access token returned by Plex resource discovery. Admin-only operations may still reject a non-owner token. Keep failure output private: it can contain server data even when the token is redacted. Cloud routes and operations that modify state or trigger work are not run. Public CI still runs only offline validation.

### Cloud contract evidence

The [synthetic cloud HAR](tests/fixtures/cloud/plex.har) replays JSON cases observed on Plex.tv v2 and Discover on 2026-12-05 with a throwaway account. The flags endpoint returned an array of feature records; `/webhooks` returned 404 and `/user/webhooks` returned 403 for this account, so webhook success is not verified. Discover required both search selectors for the tested catalog search. Watchlist add and remove both accepted `PUT` with a catalog `ratingKey`, returned a `MediaContainer` acknowledgement, and changed then restored the throwaway watchlist. Run `bun --no-env-file run test:drift:cloud` after bundling to check these cases offline.

A subsequent cloud batch observed XML on the legacy Home and users lists, and a string-valued preference map on the account opt-out route. It also observed JSON `404` on `/ip`, Plex Cloud server lookup, and the public download catalog; JSON `403` on server user features and access tokens; and JSON `405` on `GET /api/v2/server`. These errors are documented without treating them as proof that the success cases work.

Both legacy XML and v2 JSON PIN creation returned `201 Created`. Polling an unlinked v2 PIN returned `200` with null `authToken` and `newRegistration`; no PIN was linked. Legacy resource and friend lists returned XML at `/api/resources` and `/api/users/`, without a duplicated `/api` prefix.

For the throwaway account, reading view-state sync consent returned JSON. Writing the same consent value with `PUT ?consent=<boolean>` returned an empty `204`, and a subsequent read confirmed the value was unchanged. Claim token issuance returned JSON `200`; no server was claimed.

### Optional live check: Prism and curl

After bundling, set `PMS_URL` to the origin of an authorized PMS (scheme, host and port only; no token). Start the installed proxy in one terminal:

```sh
bunx --no-install prism proxy dist/plex-open-api.yaml "${PMS_URL:?Set PMS_URL to the authorized PMS origin}" --host 127.0.0.1 --port 4010 --errors --no-cors --verboseLevel silent
```

In a second terminal, start with a bounded, public read to check routing. For an authenticated listing, set `PLEX_HEADER_FILE` to an owner-readable-only file outside the repository containing the `X-Plex-Token` header. Pass the file to curl with `-H @file`, not the token in the URL or command line. `SECTION_ID` must be a known section on this server.

```sh
curl --silent --show-error --max-time 10 -H 'Accept: application/json' http://127.0.0.1:4010/identity
curl --silent --show-error --max-time 10 -H "@${PLEX_HEADER_FILE:?Set PLEX_HEADER_FILE}" \
  -H 'Accept: application/json' -H 'X-Plex-Client-Identifier: openplex-local-verification' \
  -H 'X-Plex-Pms-Api-Version: 1.0.0' \
  "http://127.0.0.1:4010/library/sections/${SECTION_ID:?Set SECTION_ID}/all?X-Plex-Container-Start=0&X-Plex-Container-Size=1"
```

Keep the item and paging fixed. For the sparse case, append `&includeFields=ratingKey,updatedAt,size,totalSize,offset`; for detail, request `/library/metadata/{ratingKey}` for that same item. A `500 application/problem+json` **with Prism validation violations** is the proxy’s error response, not evidence that PMS returned 500. Check whether each violation says `request` or `response`. Report only version, role, scenario, status/media type and affected property paths. Raw output and HAR can contain personal data even when the token is masked. Stop the proxy with Ctrl-C; do not run it against a private PMS from public CI.

### Generated C# client check

To check the library pilot against the generated C# client, use a disposable checkout of [the SDK repository](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK). Run `bun run generate.mjs /absolute/path/to/dist/plex-open-api.yaml` there, then run the following from this spec repository with .NET 10:

```sh
dotnet run --project tests/library-sdk/LibraryPilot.csproj -p:GeneratedSdkProject=/absolute/path/to/OpenPlexApi.CSharp.csproj
```

The verifier calls the generated GET operations with an in-memory HTTP transport. No Plex token or live server is needed. Sparse metadata and provider IDs outside the original three prefixes are intentional response-contract changes; check consumers before releasing.

## Review upstream changes

Keep upstream snapshots in the ignored `import/` directory. For PMS, save the OpenAPI document from the [official PMS reference](https://developer.plex.tv/pms/) and record its `info.version`, URL, and SHA-256. Compare two pinned PMS snapshots with `oasdiff changelog OLD NEW` to identify upstream changes; check the affected PMS modules before porting anything.

For community evidence, pin the [original LukasParke specification](https://github.com/LukasParke/plex-api-spec) to a commit SHA and compare it with the previous snapshot. For cloud claims, identify the actual service and corroborate the behavior; the official PMS reference does not establish a plex.tv contract. Cite the revision or sanitized observation in the PR. Never overwrite the maintained contract with an upstream snapshot.

## Release the specification

Publish a GitHub Release from a `vMAJOR.MINOR.PATCH` tag. The release workflow validates that revision, attaches both bundles and an individual `.sha256` checksum for each, then sends the **referenced** bundle's checksum in the existing `spec-released` event to [OpenPlexApi.CSharp.SDK](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK). A push or pull request validates but does not publish a release or notify the SDK. To resend the event for a published tag, run the spec release workflow manually with the same tag.

Dispatch requires an organization-owned GitHub App installed on `OpenPlexApi.CSharp.SDK` with repository **Contents: Read and write** permission. Set `SDK_DISPATCH_APP_CLIENT_ID` as an Actions variable and `SDK_DISPATCH_APP_PRIVATE_KEY` as an Actions secret in this repository.
