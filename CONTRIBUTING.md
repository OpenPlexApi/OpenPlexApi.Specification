# Contributing to OpenPlex API Specification

This repository maintains one OpenAPI contract for Plex Media Server (PMS) and Plex-hosted services. [`openapi/openapi.yaml`](openapi/openapi.yaml) is the entry point; edit the owning modules under `openapi/`, not generated bundles or upstream snapshots. This is a community-maintained specification, not an official Plex SDK or a guarantee that every operation works on every server version or account.

## Use the specification

Download `plex-open-api.yaml` and `plex-open-api.yaml.sha256` from a [published spec release](https://github.com/OpenPlexApi/OpenPlexApi.Specification/releases). With both files in the same directory, run `sha256sum --check plex-open-api.yaml.sha256`. Use the referenced bundle to generate clients, import the contract into API tools, or compare wire behavior. Use the dereferenced bundle for inspection.

To determine a request URL, combine the operation's effective server/base path with its literal path template. For example, PMS `GET /identity` uses your server origin, Plex.tv v2 `GET /resources` uses `https://plex.tv/api/v2`, and Discover `GET /library/sections/watchlist/all` uses `https://discover.provider.plex.tv`. The legacy path `/api/resources` already includes `/api` and uses `https://plex.tv` as its base. Tags group operations for navigation; they do not choose the destination. Use the token appropriate to the target, and check the operation's response media types instead of assuming JSON.

For .NET installation and usage, see the [C# SDK repository](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK) and [OpenPlexApi NuGet package](https://www.nuget.org/packages/OpenPlexApi). Downstream repositories own their generator configuration and SDK release workflows.

For `GET /user` and `POST /users/signin` on Plex.tv v2, the `400` and `401` responses share the `PlexErrorResponse` schema. When regenerating a client, update catches for these two operations to the shared error type; use the HTTP status and `errors[].code` to distinguish failures such as a verification challenge. The wire responses and their status codes have not changed.

## Contributor quickstart

Use the CI toolchain (Node.js 24 and Bun 1.4.5). From the repository root:

```sh
bun install --frozen-lockfile
bun --no-env-file run test:spec
```

`test:spec` lints and bundles the combined contract and checks both PMS and Plex-hosted synthetic HAR fixtures; it requires `jq`. See [`package.json`](package.json) for the individual checks. CI does not make live Plex requests. The [live validation sections](#optional-live-check-schemathesis) explain how to opt in locally with an authorized PMS.

After `bun run bundle`, run `bun --no-env-file run test:contract` to test the current bundle and its `dist/bundle-meta.json` dependency list. Rebuild after changing any source YAML. The [contract tests](tests/contract/) compare operation destinations and paths with [the inventory](coverage-operations.yaml), check schema registration and enum mappings, and exercise request and response encodings. For a wire correction, pair a known-good case with a minimally different invalid case. Use the actual operation response schema so that a change to the selected projection cannot silently bypass the test.

## Preview the API reference

After `bun run bundle`, run `bun --no-env-file run docs` and open `dist/pages/index.html`. The root redirects to `docs/`. Redocly renders the referenced bundle with the [site configuration](docs/redocly.yaml) and [API Info guide](docs/api-info.md). The YAML download is the unmodified bundle, not the site-specific description.

The validation workflow builds the reference on pushes and pull requests. Only successful pushes to `master` deploy to [GitHub Pages](https://openplexapi.github.io/OpenPlexApi.Specification/docs/). The source link identifies the build commit, not necessarily a published release.

## Edit the specification

- `openapi/paths/pms/` contains PMS paths. `openapi/paths/cloud/` groups cloud paths by their declared server, including `api/v1/`, `api/v2/`, `clients/api/v2/`, and `discover/`. Keep all HTTP methods for a path in the same file. File placement does not change the path or server URL in the contract.
- Path filenames mirror the route where possible, retaining `{parameters}` and extensions. `root.yaml` represents `/`; `_colon/` represents the literal `:/` segment so paths can be checked out on Windows.
- `openapi/components/` holds reusable objects. Schemas are grouped by domain under `schemas/`; reusable request parameters are grouped by location under `parameters/`. Register new reusable components and paths in the root document, and reference their files relative to the file that uses them.
- Follow the [architecture guide](ARCHITECTURE.md#field--selection--operation-projection) when adding data: define values by domain, then select them in a named response or request model. Do not import presence guarantees from another operation.
- Reference navigation follows the service a client calls, then its capability. Cloud tags are service-qualified in the canonical bundle (for example `Plex.tv v2 - Users` versus PMS `Users`). Clients generated using tags may need to update group/class names; the service prefix does not change request URLs or operation IDs.
- Numeric and non-descriptive enum values carry `x-enum-varnames` for readable generated members. Keep names double-quoted, unique PascalCase strings in exactly the same order as `enum`; preserve wire values and existing `x-speakeasy-enums`. Inline boolean-integer flags retain their own defaults rather than inheriting a different default solely to reuse a schema.

The layout follows the [Redocly OpenAPI Starter](https://redocly.com/docs/cli/openapi-starter). For changes to what Plex sends or accepts, follow the [upstream review procedure](#review-upstream-changes); do not infer a wire guarantee from an example.

## Validate and bundle

`bun run bundle` creates two standalone YAML files from the same source. Both are uploaded in the `plex-openapi` validation artifact:

| File in `dist/` | Use |
| --- | --- |
| `plex-open-api.yaml` | **Canonical SDK and contract-diff input.** References target named components inside the file, not the modular source tree. |
| `plex-open-api.dereferenced.yaml` | Inspection and consumers that require expanded schemas. YAML aliases represent shared or recursive objects; do not assume this representation can be converted to JSON. |

Both declare [OpenAPI 3.1.2](https://spec.openapis.org/oas/v3.1.2.html). The [C# SDK workflow](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK/blob/master/.github/workflows/regenerate.yml) passes the referenced bundle directly to pinned Kiota. Recheck generator compatibility before switching dialect versions or adopting new dialect features. `info.version` is the project's release version, independent of `openapi`.

Pull requests compare the merged result with the exact base commit and block breaking changes and new lint warnings. [Route-specific exceptions](.redocly.lint-ignore.yaml) preserve two literal trailing slashes, two pairs of templates distinguished by service or HTTP method, and the two WebSocket handshakes that succeed with HTTP 101 rather than 2xx. Offline drift compares synthetic HAR exchanges against the bundled contract without contacting PMS; it does not establish that a live server or generated SDK behaves the same.

To reproduce the comparison after bundling, use `bash scripts/check-contract.sh /path/to/base-checkout`. It uses `jq` and `oasdiff` (on Linux x86-64 it downloads a checksum-pinned CLI if none is installed).

PR validation also runs the installed [Redocly `drift` CLI](https://redocly.com/docs/cli/commands/drift) against the [synthetic PMS corpus](tests/fixtures/pms). It reads HAR locally, without contacting a server or needing credentials. CI checks the JSON report as well as the command's exit status: an empty capture, an unmatched exchange, or a finding must not pass. From the repository root, run the full offline check (validator regressions, lint, bundle, and fixture drift; requires `jq`):

```sh
bun --no-env-file run test:spec
```

**Fixture privacy:** Never put a real export in the checkout, even temporarily. Write synthetic examples from public field descriptions, using invented titles and IDs, `example.test` hosts, documentation addresses and obviously unusable credential values. Only the request origin for cloud matching should use a real public service URL. Check query strings, headers, form fields, nested bodies, XML, comments and encoded values locally before staging. Do not copy real values into issue reports or CI output.

Run `bun --no-env-file run test:fixtures` before staging. Both drift commands require the exact file set and SHA-256 digests in [the fixture allowlist](tests/fixture-privacy.test.js). For an intentional change, review the entire affected file first, then use `sha256sum` on that file and update its entry. Never refresh the allowlist automatically. This check detects unreviewed changes, not personal data in a file someone approves. CI runs after a push and cannot undo disclosure.

The [observed PMS corpus](tests/fixtures/pms/observed-1.43.6.har) and [optional-field cases](tests/fixtures/pms/includeOptionalFields.har) contain anonymized projections of live responses, not raw captures. The creator version identifies the server build. Only approved schema fields were retained. Values, identifiers, array lengths and paging totals are not evidence of the original data. See [the evidence ledger](COVERAGE.md#anonymized-pms-response-sampling).

**Live evidence is separate.** On PMS `1.43.5.11079-b3b13e506`, section discovery returned numeric `0` for `Directory[].hidden` on all 21 sections. Sparse movie and show listings retained tag objects with no attributes; a movie part retained just `size`. Default movie detail included streams without `key` and external `Rating` objects with `image`, `type`, and numeric `value`. The listing and detail projections describe these separately from full media and tag objects. The HAR exercises these shapes with synthetic data, not private server captures.

On that PMS build, a JSON check with API version `1.0.0` compared the same matched movie across listing and detail variants. The listing omitted `Guid` by default, included it with `includeGuids=1`, and retained `Genre: [{}]` and a size-only part under the sparse field selection. A second one-item page returned a different item, with `offset: 1` and the same `totalSize`; its pagination headers agreed with the body. Detail returned `Guid` both by default and with `includeGuids=true`; `excludeFields=title,summary` removed those fields while leaving nested media and external IDs intact. An earlier check on the same build observed an unmatched movie omit `Guid` in listing and detail even when requested; that case was not reproduced in the later bounded run. These observations cover the tested movie scenarios, not every library, account role, or server version.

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

Webhook configuration and webhook delivery are separate contracts. [Pinned Python PlexAPI source](https://github.com/pkkid/python-plexapi/blob/2423fbfff7cb293b58dc2007806dfdeb3233e2bd/plexapi/myplex.py#L765-L787) is the evidence for the account route's XML URL list and form-encoded replacement request; successful configuration was not observed in the live checks above.

The play queue creation and mutation responses use the [Plex PMS reference](https://developer.plex.tv/pms/) and its queue examples. The replay uses synthetic IDs and shows creation and shuffle returning queue attributes and item IDs inside `MediaContainer`; it does not establish live behavior.

The play queue GET replay includes two occurrences of the same metadata item with distinct queue item IDs. The GET model retains the existing string schema for `playQueueLastAddedItemID`; the fixture does not establish that field's wire encoding. On PMS `1.43.6.11212-fa660d0cd`, `GET /playQueues/1` returned HTML `404`, so the successful conversion queue response remains unverified.

On the same PMS build, `GET /library/metadata/{ids}/theme/{timestamp}` returned `200 audio/mpeg3` for one server-hosted show theme. Keep that media type for the artwork route; the separate `/library/metadata/{ids}/file` route was not tested. The Plex reference describes what queue reset does, but not its response body.

For `GET` and `PUT /library/metadata/{ids}`, supply the comma-separated IDs as one path value. PMS metadata edits use top-level query keys (for example `title` or `genre[0].tag.thumb`), not a literal `args` key. Native Kiota generates `Args` as a string rather than expanding that query object. For arbitrary edits, use a URI with individually encoded keys and values and the request builder's `WithUrl`, restricted to the same trusted PMS origin.

On PMS `1.43.6.11212-fa660d0cd`, `GET /library/metadata/{ids}` with an encoded comma returned two items. The second item's audio stream encoded `lra` as a numeric JSON string and `streamIdentifier` as a decimal JSON string. The spec accepts those forms alongside the existing numeric forms, and the synthetic replay covers both string fields. A literal comma was rejected by Prism before forwarding; this does not establish how PMS handles a literal comma directly.

On the same PMS build, `GET /livetv/sessions` returned `403 text/html` with a token that could read the library. Prism rejected a dotted `channel` value before it reached PMS, so this does not verify the filter type or a successful session payload. The DASH response MIME type and Plex.tv password request still need operation-specific evidence. Legacy Plex.tv `/api/resources` is documented as raw XML rather than as the unrelated PMS tuner model; its attributes remain unverified.

Prioritize Plex.tv v2 `GET /resources` next: [Reaparr's server discovery](https://github.com/Reaparr/Reaparr/blob/3727dc99bcd3096f456831e1e858886a8018d419/src/PlexApi/PlexAccount/GetAccessiblePlexServers/GetAccessiblePlexServersCommandHandler.cs) uses a default view and a second view requesting HTTPS, relay, and IPv6, then combines their connection data. Verify both views with a disposable account that has owned and shared servers, especially optional server access tokens and connection fields. Follow with [Reaparr's account sign-in flow](https://github.com/Reaparr/Reaparr/blob/3727dc99bcd3096f456831e1e858886a8018d419/src/PlexApi/PlexAccount/PlexSignIn/PlexSignInCommandHandler.cs), including the verification-code case, using a separate authorized account. This is prioritization from consumer source, not a usage-frequency ranking or a new cloud conformance result.

Resource discovery also exposes an optional boolean `searchEnabled`, observed on 2026-12-05 for a shared server reporting PMS `1.43.5.11079-b3b13e506`. The synthetic cloud replay covers this field without claiming that the original request's connection flags were retained. Paired default/HTTPS/relay/IPv6 live coverage remains outstanding; see [the maintenance ledger](COVERAGE.md).

Client identity bootstrap and JWT exchange use no account-token header in [Python PlexAPI revision `2423fbfff7cb293b58dc2007806dfdeb3233e2bd`](https://github.com/pkkid/python-plexapi/blob/2423fbfff7cb293b58dc2007806dfdeb3233e2bd/plexapi/myplex.py); device JWK registration still requires one. Exchange returns `auth_token`, distinct from account `authToken`. Public key responses observed on 2026-12-05 contain `crv` and `x` for Ed25519 keys. Offline fixtures cover these shapes; the exchange fixture is source-derived, not a successful live exchange.

Maintenance coverage and compatibility decisions are recorded in [COVERAGE.md](COVERAGE.md) and the [effective-server operation inventory](coverage-operations.yaml). The current maintenance candidate includes source-backed PMS settings, metadata-provider management, section facets, loudness analysis, and MyPlex operations. Documented empty HTML acknowledgements replace invented JSON success objects. These are intentional wire corrections; compatibility checks report them and releases remain separate decisions.

The installed Redocly 2.87.0 has a reproducible Bun patch for query serialization in drift: comma-separated arrays and exploded form objects are decoded before normal schema validation. `bun run test:validator` includes positive wire cases and real-CLI negative cases. Keep the patch while this upstream limitation exists; remove it only when an upstream release passes those same regressions. No findings or replay cases are suppressed.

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

The [C# SDK repository](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK) feeds the full referenced bundle directly to pinned Kiota and builds one `OpenPlexApi` package. `OpenPlexClient` uses native Kiota namespaces and request builders. Configure a separate client and adapter for each effective base path, with credentials scoped to the intended destination. The SDK does not select that destination automatically. XML decoding and WebSocket upgrades are not supported by the stock SDK; the spec still documents them. SSE is a separate HTTP streaming operation.

For a candidate, follow the SDK's native generation or Actions dry-run instructions. Check methods and literal paths, then separately verify request destinations, credential isolation, JSON decoding, and HTTP streaming. A successful build or operation count is not live conformance. The existing library pilot targets the earlier rewritten snapshot, not native Kiota output.

## Review upstream changes

Keep upstream snapshots in the ignored `import/` directory. For PMS, save the OpenAPI document from the [official PMS reference](https://developer.plex.tv/pms/) and record its `info.version`, URL, and SHA-256. Compare two pinned PMS snapshots with `oasdiff changelog OLD NEW` to identify upstream changes; check the affected PMS modules before porting anything.

For community evidence, pin the [original LukasParke specification](https://github.com/LukasParke/plex-api-spec) to a commit SHA and compare it with the previous snapshot. For cloud claims, identify the actual service and corroborate the behavior; the official PMS reference does not establish a plex.tv contract. Cite the revision or sanitized observation in the PR. Never overwrite the maintained contract with an upstream snapshot.

## Release the specification

Version proposals are managed by `release-proposal.yml` using Release Please and Conventional Commits. It updates `version.txt`, `.release-please-manifest.json`, `openapi/openapi.yaml` and the changelog in a PR; merging the PR does not publish. The initial release baseline is 0.3.0. Breaking changes increment major even below 1.0.

After reviewing and merging a version proposal, run `spec-candidate.yml` on master. It runs the full spec gate and uploads `spec-release-candidate-<attempt>`, containing the exact bundles, checksums, changelog and `spec-manifest.json`. Review the candidate run, attempt and full commit SHA. Run `spec-release.yml` with that `candidate_run`, `candidate_attempt` and `candidate_sha` to approve publication. Publication downloads those exact artifacts without rebuilding, rejects moved master for a new release, and stages assets on a draft before publishing. Retrying verifies existing assets byte-for-byte; it never replaces published assets. A rerun creates a separate candidate attempt and requires its own approval.

**SDK publication is separately approved.** Spec publication invokes the notification workflow to prepare SDK candidates, not publish SDK packages. SDK versions are independent. Approve an SDK's own verified candidate through its repository's publish workflow.

## SDK lifecycle policy

The specification and each SDK use **independent Semantic Versioning**. A spec version describes wire-contract compatibility; an SDK version describes that language's public API compatibility. SDK releases record the spec version, commit and referenced-bundle checksum they implement. An SDK-only fix may release against the same spec, and a no-change generation does not require a package release.

Conventional Commits propose each repository's next version and changelog: `fix` → patch, `feat` → minor, and `!`/`BREAKING CHANGE` → major, including before 1.0. Validate branch commits and review compatibility separately: generator, template, configuration, dependency and runtime changes can break an SDK even when the spec is unchanged. Compatibility findings can require a larger bump than the commit label.

Ordinary merges publish nothing. Accumulate release proposals, then manually approve exact tested candidates. Freeze each candidate's inputs and artifacts; a corrected candidate against the same spec is a new recorded run, not a replacement of an existing package. Retry transient publication failures with the approved artifacts. Published packages and tags are immutable.

The target pipeline is immutable spec input → generation proposal → public API and behavioral checks → candidate package → manual publication approval → registry verification. SDK completion events update a central compatibility manifest with independent package versions, spec mappings, source revisions, checksums and status. Ready SDKs can release independently; failed candidates remain visible without permanently preventing a later attempt.

Keep three reports: the **spec changelog** explains wire changes, the **SDK changelog** explains user-visible package changes and migration steps, and the **generation report** records exact inputs, results and artifacts, including failed/no-change runs. Shared behavior and acceptance gates matter more than identical API shapes across languages.

The [SDK blueprint](.agents/skills/openplex-sdk-blueprint/SKILL.md) contains the repository-creation, acceptance, security, dispatch, provenance and recovery requirements. Workflow source is not proof of activation: scoped release credentials, repository/environment protections and registry trusted publishers must be configured and end-to-end runs verified before production publication.

## Event-driven SDK validation

`notify-sdks.yml` is called after successful manual spec publication, or manually for a published spec tag. It resolves each SDK default branch to an exact SHA and dispatches `candidate.yml` with `spec_tag` and `sdk_sha`. It no longer runs after ordinary master validation, preventing per-merge generation storms.

Configure `RELEASE_TOKEN` as an organization Actions secret restricted to the specification and four SDK repositories. Use a dedicated fine-grained PAT restricted to those repositories, with Contents write, Actions write and Pull requests write permissions; grant no organization administration permission. Rotate it before expiry. Do not copy an operator's interactive login token into CI. No GitHub App, App ID or private key is required. Registry publication credentials remain separate.

Enable Actions to create pull requests and protect master with the Conventional Commits and validation checks. Publication is manually started with the exact tested candidate. SDK `sdk-release` environments identify the trusted publisher; they have no required reviewer or wait-time gate. Configure each registry's trusted publisher separately. No registry credentials belong in the spec repository.

SDK completion workflows send `sdk-result` events identifying both the run ID and attempt. `sdk-results.yml` accepts only four allowlisted repositories, verifies the completed attempt through GitHub, and downloads its attempt-specific result artifact. It writes the verified outcome to the workflow summary and retains `record.json` as an Actions artifact for 90 days. Failed attempts remain visible in workflow history. The receiver does not check out the repository, create branches, or commit status files. SDK repositories retain their own candidate and publication provenance.

No scheduled polling or external webhook receiver is required. Missing release-token or registry configuration fails explicitly. Do not trigger real publication to test setup; first exercise candidate generation and callback reporting, then obtain explicit publication authorization.

