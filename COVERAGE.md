# Contract maintenance coverage

## Resume checkpoint

Baseline: `bcfc79d98051f8d1ef65c7b3b33faba8a17127c5` (clean worktree at start). Review date: 2026-12-10. Maintained input: `openapi/openapi.yaml`. No publication authorized. Local commits are authorized after verification.

Inventory identity is effective server/base path + HTTP method + literal path. The baseline has 407 operations (354 PMS, 53 Plex-hosted). [coverage-operations.yaml](coverage-operations.yaml) inventories the current candidate. The contract tests compare that inventory with the bundle. The ledger's default remains unreviewed for full wire behavior; named review scopes and blocked scenarios override that default. Root PMS templates are alternative deployments, not three separate capabilities.

Statuses: **unreviewed**, **in progress**, **verified** (only the stated scope), **blocked** (specific missing evidence or permission). An offline replay is not live verification. A reviewed request does not establish all response fields. Missing operations are tracked separately from malformed existing operations.

## Priority and capability ledger

| Priority | Capability | Baseline operations | Status | Scope / next action |
| --- | --- | ---: | --- | --- |
| 1 | Plex.tv v2 resources | 1 | verified / blocked | Optional searchEnabled and replay verified; paired live views, missing tokens, owned/relay/IPv6 scenarios blocked |
| 2 | Plex.tv v2 authentication | 10 | verified / blocked | Pinned sign-in request encoding reviewed; exact verification challenge and new live success cases blocked |
| 2 | Client identity authentication | 4 | verified | Source-backed token-header, key and exchange casing corrections; offline replay only |
| 3 | PMS General / Users | 31 | verified | MyPlex family, security-resource access rule and transient token request inspected; named scenarios only |
| 3 | PMS Play Queue / Download Queue / Transcoder | 27 | verified | Official method/parameter/media/status comparison; acknowledgements and transcode flags replayed, no streaming runtime |
| 4 | Plex.tv v2 users / general | 15 | verified / blocked | Sharing query fixes and prior replay retained; Home/webhook success and mutations require account evidence |
| 4 | Plex.tv v1 authentication / users | 11 | verified / blocked | Home/PIN and sharing requests corrected from pinned source; success schemas remain unverified |
| 4 | Plex.tv root authentication / general / users | 6 | blocked | Prior observed error/XML evidence retained; new success guarantees require operation-specific evidence |
| 4 | Discover | 4 | verified | Existing synthetic observed scenarios preserved; no new live verification |
| 5 | PMS Library / Content | 140 | verified / blocked | Cross-cutting request/status/media review, facets, loudness, mutation replies; nested shape review incomplete and conflicts retained |
| 5 | PMS Hubs / Search | 18 | verified | Popular hub added, managed-hub move and acknowledgement corrections; scoped offline cases |
| 5 | PMS Collections / Library Collections | 4 | verified | Required creation title and documented mutation acknowledgement review |
| 5 | PMS Playlist / Playlists / Library Playlists | 17 | verified | Integer smart filter, upload/action acknowledgements; undocumented extra routes remain unreviewed |
| 6 | PMS Playback / Timeline / Rate | 31 | verified / blocked | Scrobble selector alternatives and acknowledgements; legacy player commands need source/runtime evidence |
| 6 | PMS Status / Events | 9 | verified | Termination acknowledgement and protocol exceptions retained; no event runtime verification |
| 7 | PMS DVRs / EPG / Live TV / Devices / Subscriptions | 57 | verified / blocked | Discovery method and mutation replies corrected; provider EPG inconsistencies explicitly blocked |
| 8 | PMS Activities / Butler / Preferences / Provider / Log / UltraBlur / Updater | 22 | verified | Settings/provider additions, log text body, documented replies/errors; source and replay scope only |

## Resource evidence

- Consumer: [Reaparr discovery at `3727dc99bcd3096f456831e1e858886a8018d419`](https://github.com/Reaparr/Reaparr/blob/3727dc99bcd3096f456831e1e858886a8018d419/src/PlexApi/PlexAccount/GetAccessiblePlexServers/GetAccessiblePlexServersCommandHandler.cs). Makes both resource requests and merges connections. Its handling of empty tokens is not proof that the wire property is omitted or null.
- Existing private observation inspected only through value-free field/type summaries: 2026-12-05 throwaway account, one shared server reporting PMS `1.43.5.11079-b3b13e506`; JSON included boolean `searchEnabled`, an access token, and three HTTPS connections with `IPv6: false` and `relay: false`. The capture alone does not recover the exact query options. No private values copied into this ledger.
- Paired live default/expanded requests, owned servers, missing tokens and actual relay/IPv6 connections: **blocked** pending an explicitly authorized disposable account covering those cases and a service-scoped credential source. Existing `.env` credentials are not assumed to be an account token or new authorization.
- Keep current requiredness unchanged until a versioned observation or explicit service-specific guarantee settles omitted/null fields. Do not interpret consumer defaults as wire evidence.

## Tooling and verification

- Read repository instructions, README and architecture before review. Skills used: redocly-cli, ponytail, hunter; navigating-code for semantic-tool capability assessment.
- `bun install --frozen-lockfile`: passed, no dependency changes.
- Before-edit strict Redocly bundle: passed; canonical baseline saved as ignored `dist/maintenance-baseline.json`.
- YAML LSP does not implement references; WebStorm unavailable; Rider has no open project. User authorized installing/configuring needed tooling. Codebase Memory index created for this exact repository, without persistent repository artifacts. Redocly resolves OpenAPI references; JSON-pointer inspection of the resolved baseline is available for contract dependencies.
- Resource batch adds only optional `PlexDevice.searchEnabled`, corrects the relay description, and adds a synthetic cloud replay. Existing requiredness is unchanged. Resolved references show `CloudResourcesResponse` and the existing PMS `ClientListResponse` both use `PlexDevice`.
- Resource verification: `bun --no-env-file run test:spec` passed (zero active lint findings, strict bundles, nonempty PMS/cloud drift with all exchanges matched and zero skips/findings). `oasdiff breaking` passed; changelog reports exactly two informational optional-property additions (`GET /resources` and `GET /clients`). No breaking changes.
- Native Kiota could not execute because of filesystem permissions. User then explicitly narrowed this task to YAML specification maintenance and instructed skipping all SDK generation. No generated source was changed; native client verification is not claimed. The unexecuted new C# harness was removed.

## Client identity batch

- `https://clients.plex.tv/api/v2`: `GET /auth/nonce`, `GET /auth/keys`, `POST /auth/token` now override inherited account-token security. `POST /auth/jwk` retains it. Evidence: Python PlexAPI `2423fbfff7cb293b58dc2007806dfdeb3233e2bd`, `MyPlexJWTLogin._headers`, `_getPlexNonce`, `_getPlexPublicJWK`, `_exchangePlexJWT`, `_registerPlexDevice`.
- Exchange response gets its own projection with `auth_token`; unrelated JWK registration response remains unchanged pending successful response evidence. Intentional compatibility correction: exchange no longer advertises `authToken`, `clientIdentifier`, or `jwt` response fields. No unsupported aliases retained.
- Public key `crv`/`x` fields come from the prior 2026-12-05 client identity observation; registration JWK `alg`/`use` come from pinned `_publicJWK`. All added properties remain optional. RSA fields remain supported; one Ed25519 sample does not exclude RSA.
- Three replay cases added: public keys, nonce, source-derived token exchange. The exchange fixture retains the pre-existing 200 status, not a new success-status observation. No live exchange, signature validation, or registration mutation performed. `bun --no-env-file run test:spec` passed: zero active lint findings, strict bundles, PMS 22/22 and cloud 21/21 exchanges matched with zero skips/findings. `oasdiff breaking` passed; cumulative changelog has 13 informational changes, all accounted for by the resource and identity corrections above. Removed exchange fields are an intentional consumer-facing correction even though oasdiff does not classify their removal as breaking.

## Plex Home request batch

- Existing `https://plex.tv/api` operations now describe source-proven query inputs: `POST /home/users` (`title` or `invitedEmail`), `PUT /home/users/{userId}` (`pin`, `currentPin`, including empty `pin=`), and `POST /home/users/{id}/switch` (`pin`). Evidence: pinned Python PlexAPI methods `createHomeUser`, `createExistingUser`, `setPin`, `removePin`, `switchHomeUser`.
- No six-digit verification-code restriction inferred from Reaparr validation; client validation is not a Plex guarantee. No PIN length or numeric conversion imposed.
- Existing success responses are not promoted to verified. Source-derived request replay uses the already documented synthetic 401 HTML error; no successful Home mutation or switch was observed. Managed-user POST PIN actions remain separate missing-operation candidates until response evidence is available.
- `bun --no-env-file run test:spec` passed: zero active lint findings, strict bundles and both drift gates (22 PMS and 25 cloud exchanges; all matched, zero skips/findings). `oasdiff breaking` passed; five new optional query parameters explain this batch's additions. No success-response correction was inferred from an error fixture. Next: sharing JSON body/query omissions, then PMS findings.

## Sharing request batch

- `POST https://plex.tv/api/servers/{machineId}/shared_servers`: adds the JSON body used by pinned Python PlexAPI `inviteFriend`, `createHomeUser`, `createExistingUser` and `updateFriend`. `server_id` is a machine identifier; `shared_server.library_section_ids` selects libraries; recipient is `invited_email` or `invited_id`. `sharing_settings` uses string-encoded booleans and serialized filter strings. No requiredness inferred from a single consumer.
- `PUT https://plex.tv/api/v2/sharings/{userId}`: adds the six query inputs emitted by `updateFriend`, including empty filter clearing. Source includes a suspicious client-side condition around filterMusic; it still constructs that wire key, but no universal Plex acceptance claim is made.
- Existing success responses remain unverified and unchanged. Two source-derived synthetic request replays use already documented 401 responses. Missing update/delete share routes, privacy writes and restricted-user PIN POST require successful operation-specific response evidence; do not invent 200 envelopes for them.
- `bun --no-env-file run test:spec` passed: zero active lint findings, strict bundles, 22 PMS and 27 cloud exchanges matched with zero skips/findings. `oasdiff breaking` passed; this batch adds one optional request body and six optional query parameters, with no response changes.

## PMS MyPlex batch

- Official [PMS API 1.2.5 reference](https://developer.plex.tv/pms/) (retrieved 2026-12-10; API 1.2.4/1.2.5 support PMS >= 1.43.6) documents the eight MyPlex operations. Specific anchors: `myPlexGetAccount`, `myPlexDeleteAccount`, `myPlexClaim`, `myPlexLaunch`, `myPlexGetPin`, `myPlexPinRedirect`, `myPlexRefreshFeatures`, `myPlexRefreshReachability`. Changelog PM-6210/PM-6354.
- Corrected `GET /myplex/account` and `POST /myplex/claim` to `MyPlex` status rather than Plex.tv profile/claim-token issuance models. Added required claim-token query parameter and explicit admin-only security. Corrected reachability to empty HTML acknowledgement, required X-Plex-Product, background semantics and 403 conditions.
- Added five documented missing operations: `DELETE /myplex/account`, `GET /myplex/launch`, `POST /myplex/pin`, `GET /myplex/pinRedirect`, `PUT /myplex/refreshFeatures`. No live mutation or work-triggering GET was executed. All eight have synthetic offline scenarios from the official descriptions; unclaim is exercised only as a documented 403.
- Intentional compatibility corrections: required claim query/header inputs, admin-only claim security, two replaced JSON response shapes, and removed JSON success media type for reachability. Existing cloud account and claim-token issuance schemas remain unchanged for their actual consumers.
- No presence guarantee or closed state enum inferred from examples. New MyPlex projections are separate from account profiles. `bun --no-env-file run test:spec` passed: zero active lint findings, strict bundles, 30 PMS and 27 cloud exchanges matched with zero skips/findings. Inventory: 412 (359 PMS, 53 cloud).
- Compatibility gate intentionally reports 13 errors: removal of ten unrelated required account-profile properties from `GET /myplex/account`, the required claim `token` query, required reachability `X-Plex-Product` header, and removal of the false reachability JSON media type. These are documented wire corrections, not suppressed findings. No ignore/baseline policy changed; release remains on hold. The remaining changelog entries are the documented optional corrections and five added routes.

## Transcode-start request batch

- Official API 1.2.5 `transcodeStart` defines wildcard `start.*`, binary HTTP streaming as well as HLS/DASH, and integer `normalizeLoudness`/`boostDialog` flags. Removed the unsupported closed extension enum and added those flags. Preserved literal registered `start.{extension}` template and operationId.
- The review suggestion that `audio`/`subtitles` types were missing was rejected: the maintained shared transcodeType already contains all four official values. DASH remains text/html as in the official reference; no MIME correction inferred without wire evidence.
- Synthetic audio HLS replay added. No playback/transcoding request sent. Included in the integrated PMS verification batch below.

## Integrated PMS contract batch

- Official normalized source: `dist/official-pms-1.2.5.json`, extracted from the embedded reference document on 2026-12-10 using existing crawler/JSON tooling. SHA-256: `3f67381d8eb6a3ad9abd103e677a2a3133263a56973c71e7d7df4d50d25fc67f`. Bulk source remains ignored. Direct oasdiff against upstream failed on malformed adjacent `$ref`/schema content; the upstream snapshot was not rewritten to hide that failure.
- Added three server-settings operations, six codec/language/layout section facets, loudness analysis, popular-library hubs, artwork deletion, and twelve metadata-provider management operations. Settings include scalar/range/list updates, metadata, dependencies, limitations and atomic error responses. Requiredness and closed settings enums come from explicit official schemas, not examples.
- Corrected documented generic mutation acknowledgements from invented JSON success/binary bodies to the existing shared empty HTML response. Library, administration, playback/download and DVR cases are exercised in `tests/fixtures/pms/mutations.har`. Concrete JSON responses (including hub move and play queues) remain concrete. Hub move's previous success:true response is corrected to its documented managed-hub container.
- Corrected discovery from GET to POST while preserving operationId. Corrected playlist-list smart to integer 0/1 without changing collection creation's boolean. Removed the library listing's incorrect admin-only override. Added three officially required library query parameters and documented artwork/queue/UltraBlur/extras/composite failure cases.
- Removed the unsupported closed set of media-query property names: official examples include dynamic field/operator keys. The object remains form/explode, not a literal mediaQuery string. Existing six query consumers and new facets share this correction.
- CI/local PMS drift now reads the fixture directory, so library, mutation, provider and facet corpora all participate in the existing nonempty/all-matched/zero-skip/zero-finding gate. No validation severity or exception policy changed. SDK work remains excluded by user instruction.
- Integration checks passed: zero active lint findings, strict referenced/dereferenced bundles, 134/134 PMS and 27/27 cloud exchanges matched with zero skips/findings. Workflow actionlint passed. The patched validator's five tests passed, including a real-CLI test proving invalid array/object values and missing required data still fail. No live Plex operation was executed.
- Compatibility accounting: 86 reported breaking findings against the initial baseline, all intentional: 64 response-media removals, ten removed required account-profile fields, five required query/header corrections, two playlist smart encoding restrictions, three removed JSON log properties, one GET-to-POST discovery correction, and one shared-user authorization scope correction. No compatibility finding was suppressed and no release is authorized.
- Validator correction: Redocly 2.87.0 dropped explode metadata and did not decode exploded form objects/comma arrays. A Bun dependency patch fixes decoding before ordinary validation, with no Plex-specific key exceptions. Version 2.89.0 release notes did not contain this fix. The positive wire cases remain unchanged; negative CLI regressions reject bad values and missing fields. User explicitly authorized tool repair.

## Source conflicts and blocked candidates

- Four missing provider-specific EPG GET routes (`/tv.plex.providers.epg.{identifier}:{deviceId}/lineups/dvr/channels`, `/grid`, `/watchnow`, `/watchnow/all`) are blocked on inconsistent official success schemas/examples: boolean vs string isHd, numeric vs string size, and a missing MediaContainer wrapper. Need versioned sanitized responses for the exact provider/role/options or corrected official documentation.
- Subtitle upload: official method GET conflicts with its Post operationId and posted-body/error descriptions; maintained POST is unchanged. Need an isolated authorized upload or corrected reference. No GET upload route invented.
- Section composite image success: official empty-HTML response conflicts with image semantics, while maintained JSON success is also suspect. Success representation is blocked on actual response headers/body; documented 404 was added independently.
- EPG lineup compute: official describes an activity header but no success body; existing JSON lineup body remains unverified. Need authorized device/lineup observation. Omission of schema alone does not establish a bodyless response.
- `sectionId` on section listing: official string vs maintained numeric identifiers; no nonnumeric observation. No broad path type migration. Comma-separated metadata IDs retain the earlier evidence-backed string path representation.
- Official SSE/octet-stream and WebSocket/200 declarations conflict with protocol-specific maintained evidence. Preserve text/event-stream and HTTP101. Preserve bodyless204 despite upstream's HTML entry.
- Missing cloud share update/delete, privacy update, managed-user PIN POST and client-identity PIN operations have pinned request-side evidence but insufficient operation-specific response evidence. Need disposable authorized account/service responses; do not copy PMS schemas or infer successful response from an error.
- Legacy/unofficial maintained routes absent from the PMS reference are not deleted. They require pinned service-specific consumers or authorized observations before correction. Licensing mismatch (MIT LICENSE vs Apache entry-point declaration) remains a maintainer/legal decision; no licensing change inferred.


## Resume procedure

Resume from the explicit operation inventory and this record, not from scratch. Finish any pending check/commit recorded below first. Full nested-schema and version/role coverage remains unreviewed outside the named scenarios; use targeted official schema comparisons, pinned consumer evidence, or newly authorized captures. Prioritize unresolved source conflicts only when the missing evidence is available. SDK generation remains explicitly out of scope. Never call the specification error-free or label unreviewed work verified because lint passes.

## PMS root configuration batch

- Continued nested-envelope review found `GET /` incorrectly flattened instead of returning `MediaContainer`. Corrected the root envelope and PMS timeline configuration's documented string encodings for diagnostics, ownerFeatures and video bitrate/quality/resolution lists. Added optional streamDisplayTitleIncludesFormat from PM-5906. Source: official1.2.5 root/timeline response schemas and root JSON example.
- Kept a separate PMS configuration selection because the existing ServerConfiguration is also used by a legacy Plex.tv operation whose success representation is unverified. PMS evidence is not applied to that cloud consumer. Existing reusable scalar fields are retained; only the five differing wire encodings get PMS-specific values.
- Two synthetic root/timeline exchanges added. No live playback report. `bun --no-env-file run test:spec` passed: validator regressions, zero active lint findings, both strict bundles, 136 PMS and 27 cloud exchanges matched with zero skips/findings. Compatibility comparison against the preceding candidate reports exactly two allOf-removal findings for root/timeline, explained by the intentional envelope/PMS-specific projection replacement; cloud operations unchanged.


## Additional JSON envelope batch

- Official common-path top-level envelope comparison found collection creation incorrectly returning a bare collection, history deletion incorrectly returning bare container contents, and updater status incorrectly duplicating fields outside MediaContainer. Corrected those three without changing cloud schemas; source is official1.2.5 exact operation responses.
- Provider discovery remains blocked: official schema puts Feature on the container, while its example nests MediaProvider records. The maintained Provider/feature shape is suspect, but the disagreement does not establish a replacement. Need a versioned authorized GET /media/providers capture or a corrected official schema.
- Added three synthetic response exchanges; `bun --no-env-file run test:spec` passed with five validator tests, zero active lint findings, strict bundles, 139 PMS and 27 cloud exchanges matched with zero skips/findings. Compatibility accounting adds the expected updater allOf removal; collection/history corrections remove optional outer fields and add the documented envelope. No create/delete/update operation executed live.


## Latest resumable checkpoint

- Verified local commits: `b542cc5` resources; `5e709f0` client identity; `3d98105` Home query inputs; `f3d4e42` sharing requests; `55d9442` MyPlex; `41a3544` validator/corpus gate; `8ad1317` integrated PMS contracts; `640d8d7` root configuration; `16bda9a` remaining confirmed envelopes. Nothing pushed, tagged, published or released.
- Latest full gate: five validator regressions passed; zero active lint findings; strict bundles passed; 139/139 PMS and 27/27 cloud exchanges matched with zero skips/findings. PMS replay touches 125 of the combined inventory's 436 operations, not 100% behavior coverage. Workflow actionlint passed after the workflow change.
- Common official PMS paths were compared for method/path, required non-path inputs, scalar parameter type changes, explicit security differences, status/media types and top-level JSON wrappers. Named metadata/media/part/stream/hub/library-section scalar properties were compared; deeper compositions and all version/role combinations are not exhausted.
- Remaining scalar contradiction: official `media.optimizedForStreaming` says boolean, maintained media field is integer 0/1 while Part is boolean. No versioned sample settling the media encoding was found in the pinned official examples. Preserve the existing context-specific encoding; obtain a sanitized PMS response that includes Media.optimizedForStreaming before changing all projections.
- Remaining nested `Metadata.Rating` uses tag objects on broad full-metadata consumers while library listing/detail have scoped external rating projections. Need operation-specific response evidence before propagating library evidence to unrelated consumers. No broad loosening was performed.
- Next independent review slice: nested response compositions and requiredness for official common PMS operations, plus pinned consumer evidence for legacy/unofficial routes. These remain unreviewed, not falsely marked blocked. Live-only cases and contradictory source candidates retain the exact prerequisites listed above. This checkpoint is sufficient to resume without repeating the completed comparisons.


## Nested optimizer state review

- Official generator-item projection agrees with the maintained object-valued Metadata shape, but its explicit processingStateContext enum also includes diskFull. Added that missing value and a synthetic error-state replay. The declared model's allowed error outcome no longer rejects the documented disk-full state. Other reviewed generator state, media-grab operation, player/session and tag/directory scalar fields did not show an evidence-backed mismatch.
- Legacy cloud Home observation inspected only for types contains boolean subscription, unlike the maintained hub projection, but retained capture metadata does not establish exact request options/status. Record the mismatch candidate; do not convert an unproven body into a success schema. Password and legacy server-detail success remain evidence-blocked. No account operation was attempted.
- Verification passed: `bun --no-env-file run test:spec`, five validator regressions, zero active lint findings, strict bundles, 140/140 PMS and 27/27 cloud replays matched with zero skips/findings. oasdiff reports the added diskFull response enum value as a compatibility warning; it is an intentional documented value, not suppressed.


## Evidence boundary after the latest pass

- Additional named-model comparisons covered explicit scalar types and enum values in metadata, media, part, stream, hub, librarySection, directory, tag, mediaGrabOperation, transcodeSession, device, lineup and activity. No additional missing explicit enum values were found in that set. Generator diskFull was separately corrected. This is a bounded structural comparison, not a proof of runtime conformance or exhaustive nested-schema equivalence.
- Pinned Python PlexAPI confirms sharing section IDs are integers, invited IDs can originate from integer account IDs or XML strings, filters are serialized strings, and webhook replacement uses form keys. Those request corrections are already applied. Remaining cloud success uncertainties cannot be settled by consumer fallbacks accepting several HTTP codes or by captures without retained request/status provenance.
- Current concrete unresolved candidates require the evidence in the blocked ledger: paired owned/shared resource views; verification-code sign-in; legacy Home/server detail/password success; provider discovery and EPG schema/example conflicts; subtitle method conflict; composite-image and lineup response bodies; Media.optimizedForStreaming encoding. No more wire changes are justified by the evidence examined in this pass.
- No claim is made that every operation or nested field has been reviewed. The inventory intentionally retains unreviewed defaults outside the named scopes. A future pass should extend those scopes rather than rerun unchanged gates or re-audit committed batches.


## Nested comparison boundary

- A depth-four common-path JSON response comparison found only already-corrected timeline string/array fields and the known playQueueLastAddedItemID string/integer source disagreement. Existing observed integer queue behavior takes precedence; no reversal.
- Requiredness comparison surfaced eleven stricter selections: library-person tag, section language/type/uuid, and generator Media/tag/Guid fields. Official omission of requiredness alone is not proof of sparse responses on those operations. They remain unchanged pending an operation-specific sparse capture; do not weaken shared Tag/Media/Guid models by analogy with listing/detail.
- Explicit parameter enum comparison across matched official operations found no remaining omitted values. Legacy provider-specific and undocumented operations still require evidence; their absence upstream is not deletion evidence.


## Current evidence exhausted

- Extended common-path nested scalar-type and enum comparisons to depth eight. The only enum omission was diskFull, now fixed. Other differences reduce to already-corrected timeline list encodings, the documented queue-ID string/integer disagreement, external Guid.id incorrectly typed integer upstream (maintained strings are supported by prior observations), and the unresolved Media.optimizedForStreaming encoding. No further wire correction follows from those disagreements without new evidence.
- The actionable discrepancy set from the pinned official1.2.5 snapshot, pinned Reaparr/Python consumers and provenance-preserving prior observations is exhausted for the comparisons recorded here. Broader runtime/version/role coverage and unexamined semantics are not claimed complete; the ledger retains their unreviewed status.
- Resume prerequisites: an explicitly authorized disposable Plex account with owned/shared resources (plus relay/IPv6 reachability), a separate authorized 2FA account, and a resettable PMS with the relevant DVR/provider/media fixtures for the blocked cases. Alternatively, corrected official schemas or newly pinned consumer/status evidence can unblock individual candidates without live access.
- Final verification remains the last post-code-edit `bun --no-env-file run test:spec`: five validator regressions, zero active lint findings, strict bundles, 140 PMS and 27 cloud exchanges matched with zero skips/findings. Workflow actionlint passed. Intentional compatibility corrections remain reported; nothing was pushed or released. Latest code commit: `76c429a`.


## Continued review: omitted request options

- The earlier evidence-exhausted wording was too broad: independent review categories remained. Resumed with optional request-parameter omissions and missing response properties, without repeating completed comparisons.
- Official PMS API1.2.5 documents normalizeLoudness/boostDialog on download-queue add, transcode decision and subtitle transcoding, plus two client-profile headers on download-queue add. Added those eight optional inputs with exact locations and integer boolean encoding. Existing start-transcode options were already corrected.
- Added three synthetic replay scenarios; no download or transcode operation executed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 143 PMS and 27 cloud exchanges matched with zero skips/findings. oasdiff classifies all eight inputs as informational optional-parameter additions. Named response-property and operation-selection omission review continues independently.


## Hub item response selection

- Official GET /hubs/items references properties-MediaContainer, which includes a Metadata array. The maintained HubItemsResponse selected only paging fields, so generated consumers had no modeled item collection. Added the existing metadata-items selection and a populated paginated synthetic example/replay. No shared metadata requiredness changed.
- The remaining apparent section type/sort parameter omissions are already represented through exploded mediaQuery properties; no duplicate literal query parameter was added. Explicit response-header and serialization-setting comparisons found no further omissions among matched official operations.
- Hub response verified by `bun --no-env-file run test:spec`: five validator regressions, zero active lint findings, strict bundles, 144 PMS and 27 cloud exchanges matched with zero skips/findings. oasdiff reports the change from a direct object reference to allOf composition as an object-to-any warning and removals/additions; the inherited paging fields remain present via MediaContainer and the populated paginated replay passes. No field was removed. Operation-specific response omission research continues.


## DVR container composition correction

- Confirmed the operation-selection review's DVR concern: MediaContainerWithStatus is an envelope, not container contents. Both DVRResponse and DVRDeviceMutationResponse embedded that envelope inside MediaContainer, modeling status/paging under an erroneous second MediaContainer.
- Added a named StatusContainer content selection with existing paging/status field values and the documented optional message string, then replaced only the two DVR composition refs. The standalone /sync wrapper remains unchanged because no service-specific evidence established its shape.
- Two synthetic replay scenarios exercise both DVR projections with sibling status/message/paging/DVR properties. No DVR operation executed live. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 146 PMS and 27 cloud exchanges matched with zero skips/findings. oasdiff reports seven expected allOf-removal warnings and seven additions across the affected DVR operations; replacing the erroneously nested wrapper is an intentional wire correction.


## Audio capability and decision-selection omissions

- Official stream.canNormalizeLoudness is an optional boolean for audio streams. Added it to MetadataStream, preserving sparse/detail/full projections and existing requiredness. Replays cover true in a sparse listing and false in a detail stream without a key.
- The proposed DecisionMedia.selected omission was rejected during integration: MetadataMedia already supplies the exact boolean through inheritance. Removed the duplicate definition and retained the two decision replays to exercise independent Media.selected/Part.selected values. No DecisionMedia contract change is needed.
- Evidence: pinned official1.2.5 stream property and mediaContainerWithDecision Media selection. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 150 PMS and 27 cloud exchanges matched with zero skips/findings. oasdiff reports only informational optional-property additions for canNormalizeLoudness (103 resolved appearances); no requiredness change. No live playback, refresh, or download request executed.


## Optimizer persisted audio settings

- The deeper omitted-property comparison found normalizeLoudness and boostDialog missing from PlaylistGeneratorSettings. Unlike similarly named query flags, the official GET /playlists/{playlistId}/items/{generatorId} MediaSettings schema defines JSON booleans. Added separate owning field values without reusing integer query schemas.
- Populated generator replay preserves true/false and the already documented videoQuality upper boundary 100. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 151 PMS and 27 cloud exchanges matched with zero skips/findings. Both additions are informational optional response fields in oasdiff. Inspection of referenced playlist mutation response components also found further concrete response-selection work; continue there next.


## Referenced concrete mutation responses

- Previous media-type comparisons did not dereference non-generic reusable responses. That uncovered four playlist mutation operations still returning the invented SuccessResponse instead of the official playlist metadata envelope: append items, delete generator/item, modify optimizer generator, and move playlist item. Reused the established MediaContainerWithPlaylistMetadata selection.
- Marker update similarly references the marker response in the official document; reused MarkerResponse instead of success:true. Five synthetic replays added; no mutation executed.
- Queue reset's reused playlist response is suspicious for queue-specific IDs; kept it unchanged pending operation-specific corroboration rather than applying a playlist shape by analogy. Section create/refresh and DVR create have additional concrete referenced-response discrepancies queued next.
- `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 156 PMS and 27 cloud exchanges matched with zero skips/findings. oasdiff reports intentional removal of five optional success properties and addition of the actual envelopes; no HTTP destination or method changes. During editing, a generator request example fragment was accidentally replaced; it was restored from exact HEAD source and its parameter/example structure verified with js-yaml before continuing.


## Referenced administration response selections

- Resolved official reusable success components establish actual JSON bodies for section creation, stopping all section refreshes, and DVR creation. Replaced invented success:true models with the existing section-detail and corrected DVR selections, or a single empty MediaContainer respectively.
- Added three synthetic scenarios; no library/DVR creation or refresh cancellation executed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 159 PMS and 27 cloud exchanges matched with zero skips/findings. oasdiff reports three optional success-property removals and three actual envelope additions, all intentional. Queue reset remains separate because the reused playlist component is not sufficient evidence for queue-specific details.


## Explicit error representation omissions

- Official1.2.5 explicitly declares HTML for artwork retrieval 404 and security-resource 401; maintained status descriptions omitted their bodies. Added text/html strings and two exact synthetic error-body cases without altering status/access semantics.
- Other apparent error-media differences came from upstream responses that omit content entirely. An omitted upstream schema does not establish a bodyless error, so existing HTML responses are retained. Parameter default, explicit numeric bound and serialization-setting comparisons found no conflicting matched values.
- `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 161 PMS and 27 cloud exchanges matched with zero skips/findings. oasdiff classifies both media additions as informational. No requests sent to Plex. Explicit response-header type comparisons also found no mismatches in matched documented headers.


## Discover watchlist request evidence

- Pinned Python PlexAPI MyPlexAccount.watchlist supplies includeCollections=1 and includeExternalMedia=1, with optional sort and numeric type. The registered Discover GET /library/sections/watchlist/all omitted all four. Added their request contracts without claiming defaults, requiring the flags, or closing sort/type enums.
- Source-derived query replay uses the pre-existing empty watchlist response projection; it is not a new live observation. Alternate /available and /released paths remain unregistered until response/status evidence is established. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 161 PMS and 28 cloud exchanges matched with zero skips/findings. oasdiff classifies all four query additions as informational. Cloud credentials were not used.


## Explicit GeoIP address selector

- Pinned Python PlexAPI MyPlexAccount.geoip sends ip_address on GET https://plex.tv/api/v2/geoip. Added the optional string selector while retaining the previously observed no-selector request. The synthetic replay does not claim successful resolution of the documentation address.
- Rejected two scout suggestions: Accept is described through response negotiation rather than a forbidden OpenAPI Accept header parameter; a consumer's limit=30 default does not disprove a service-side default=10. No search default changed on that evidence.
- Timeline units agree with the official descriptions. Unbounded upstream integer declarations alone do not prove an observed value overflows the maintained media/part int32 range; no speculative format migration. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 161 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports the optional GeoIP selector as informational.


## Statistics and client request review

- Pinned Python PlexAPI `2423fbfff7cb293b58dc2007806dfdeb3233e2bd` (`plexapi/server.py`, PlexServer.bandwidth/resources) supplies six missing bandwidth filters (`at`, `at<`, `at>`, `bytes`, `bytes<`, `bytes>`) and resource `timespan`. Added these optional query inputs; documented the consumer's bin mapping without inventing server defaults.
- Bandwidth `lan` omission includes both local and remote traffic according to the pinned consumer documentation. Removed this parameter's inherited default=0 and documented 0=remote/1=local. The shared BoolInt schema is unchanged for other operations.
- Pinned `plexapi/client.py` supplies `commandID` and `wait` on GET `/player/timeline/poll`, including PMS-proxied requests. Added those optional inputs. Four synthetic requests replay existing 401 responses; they establish neither live behavior nor success schemas.
- Statistics XML parsers select StatisticsBandwidth/StatisticsResources rather than Directory; PMS clients are parsed using host/port/machineIdentifier rather than the cloud resource connection model. These are concrete success-model concerns, but XML attributes and client casts do not establish JSON wire types or wrappers. Block JSON replacements pending versioned sanitized JSON responses (status, media type, PMS version, role and query) for those three exact GET operations.
- Most maintained player control routes use POST while the pinned consumer uses GET, sometimes directly against players and sometimes through PMS. Do not silently convert POST operations or infer JSON success from its XML parser and multi-status fallback. Need PMS-proxy-specific method/status/media/body evidence or a pinned authoritative remote-control contract. No player command was executed.
- `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 165 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports nine optional query additions and removal of the misleading lan default, all informational. No method, destination or success response changed. Continue with the remaining pinned server request selectors and available consumer fixtures.


## Remaining server selectors and EXIF default

- Pinned Python PlexAPI PlexServer.browse sends includeFiles for both root and path-specific browsing; only the root operation modeled it. Added the path operation's optional integer 0/1 query without inferring a server default from the client. PlexServer.agents supplies numeric mediaType; added that missing optional query selector.
- Official PMS API1.2.5 describes photo transcode rotate as default true, but the parameter inherited BoolInt default=0. Replaced only this parameter's value schema with integer 0/1, preserving int32 and setting default=1. The source description, not a consumer's default, supports this correction. A scan of matched parameter descriptions found no other true-default BoolInt reference in the preceding candidate.
- Added three source-derived synthetic error-response exchanges, not successful browse/agent/image observations. Pinned tests/test_server.py corroborates the browse and agent inputs; its resource fixture in tests/payloads.py is XML, so it does not unblock JSON statistics replacement. No live filesystem or image-transcode requests executed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 168 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports two optional query additions and the intentional rotate default correction as informational.


## Inherited playlist flag defaults

- Expanded the description/default comparison beyond the word true. Official PMS API1.2.5 explicitly defaults photo queue recursive to 1, but its shared BoolInt supplied 0. Corrected the local schema to default=1. The same source says omitted playlist smart returns both kinds; removed the misleading inherited default=0 without changing accepted integer values.
- Playlist upload's official prose distinguishes default overwrite from explicit force=0 (create a dated duplicate). Removed the inherited default=0; did not invent a replacement default from the internally awkward force description. Existing semantics and response remain unchanged.
- Four synthetic exchanges cover omitted/explicit smart and the queue/upload request forms. Replay does not execute or prove server default behavior; the official descriptions supply that evidence. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 172 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports the recursive default correction and smart/force default removals as informational; previously recorded response-property additions in the cumulative comparison are unrelated to this batch.


## Queue window and listing serialization

- Official PMS API1.2.5 defaults includeBefore/includeAfter to 1; reusable parameters inherited BoolInt default=0. Corrected both local parameter schemas. Resolved candidate references identify only GET /playQueues/{playQueueId} as their operation consumer.
- Pinned Python PlexAPI PlexServer.playlists supplies sectionID (capital ID), title and comma-separated sort; PlexServer.search supplies includeExternalMedia on PMS /hubs/search. Added these missing optional inputs without importing cloud service behavior or client defaults.
- Playback-history sort already has an array schema, but implicitly exploded query serialization contradicted the official comma-separated description/example. Set form/explode=false; retained the public array type. Four synthetic exchanges cover these request forms. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 176 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports the four query additions and two queue-window default corrections as informational. Its changelog did not report the history serialization correction; that intentional request-encoding change is recorded here explicitly.


## Resumption checkpoint after server-consumer review

- Resumed from `0d3933a`; completed local batches `073f761` (statistics/polling), `fb25691` (browse/agents/rotation), `10b621f` (playlist defaults), followed by the queue-window/listing serialization batch recorded above. No pushes, tags, releases, live Plex requests or generated SDK changes.
- Completed this pass's pinned server.py request-selector review and client.py polling/method comparison, inspected their available server tests and payload fixtures, and compared explicit default prose for integer flags plus inline comma-separated array queries. The remaining inline comma-array candidate was history sort, now corrected. No additional supported correction remains in those examined sets; this is not exhaustive behavior verification of 436 operations.
- Concrete unresolved candidates now additionally include statistics, client-list and player-timeline JSON success models, and PMS-proxied player-control methods/responses. The pinned fixtures are XML and do not establish JSON wrappers/types; generic 200/201/204 client acceptance does not prove a specific operation's status. Obtain versioned sanitized success exchanges with effective server, method, literal path, media type, role and options, or a corrected/pinned service-specific reference.
- Earlier blockers remain: authorized owned/shared/relay/IPv6 account resource pairs, separate sign-in verification challenge evidence, cloud mutation success evidence, and resettable PMS/provider/DVR/media scenarios for the documented source conflicts. Existing credentials do not authorize new targets or mutations. Until those prerequisites or new documentary evidence are supplied, retain the affected contracts rather than guessing.
- Last post-contract-edit gate: `bun --no-env-file run test:spec`, five validator tests, zero active lint findings, both strict bundles, 176/176 PMS and 29/29 cloud exchanges, zero skips/findings. The PMS corpus touches 151 of the combined inventory's 436 operations. Fixture coverage is not live or SDK verification; SDK work remains excluded by the earlier user instruction. Unexamined version/role/response details retain unreviewed status.


## Continued unreviewed encoding and legacy review

- Resumed independent review rather than treating the examined subset as completion. Official PMS API1.2.5 channelsEnabled example is a comma-separated string of dotted channel identifiers; the maintained array implicitly serialized repeated query keys. Set form/explode=false and added its synthetic documented empty-container response. No tuner request executed.
- Corrected the collection-item PUT summary from generic update to removal, matching its existing description and the official operation. Preserved method and operationId: pinned Python PlexAPI removeItems uses DELETE on /library/metadata/{ratingKey}/items/{itemId}, a different literal path, so it does not disprove this PUT route.
- Notification filtering remains evidence-conflicted: official parameter name is filter, but all four examples spell filters. The pinned alert consumer sends no filter and uses the plural websocket path, so it settles neither spelling nor serialization. Need a corrected reference or bounded authorized subscription evidence before changing the contract. DVR creation likewise names device but embeds device[]= in an example; array syntax needs corroboration before a rename.
- Pinned sync.py provides request-side evidence for PMS /sync/items/{id} and cloud /devices/{clientId}/sync_items; XML parsing and generic accepted-status sets do not establish the maintained JSON success projections or missing operation response status. No broad conversion from XML to JSON performed. Existing global startup-maintenance prose/model and download-queue Retry-After=-1 already represent the reviewed official guidance. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 177 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff did not report the channelsEnabled serialization change; it is an intentional request-encoding correction, explicitly recorded rather than treated as unchanged behavior.


## Playlist import consumer selector

- Pinned Python PlexAPI Playlist._createFromM3U supplies sectionID alongside path on POST /playlists/upload. Added the missing optional numeric query selector, preserving exact uppercase ID and existing response contracts. The consumer's requirement for a music section does not establish universal server-requiredness, so no required flag was inferred.
- Added a source-derived synthetic 403 exchange; no filesystem import executed. Collection visibility metadataItemId is already modeled; metadata preference args already has OpenAPI's exploded form-object behavior, so neither warranted a duplicate selector or encoding change. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 178 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports the optional sectionID addition as informational; the cumulative force-default removal belongs to the earlier batch. Next independent slice: media and library consumers beyond the server.py/playlist.py request review.


## Library hub and maintenance request evidence

- Pinned Python PlexAPI library.py supplies comma-separated identifier and contentDirectoryID on GET /hubs. Corrected the existing identifier array serialization and added the missing section selector, accepting the consumer's playlists value without a numeric-only restriction. Resolved references identify GET /hubs as the sole hubIdentifiers consumer.
- Added section-hub includeStations/includeMyMixes, provider includeStorage and cleanup async selectors from the same pinned consumer. No consumer default became a server default; provider response conflicts remain separate. Four synthetic exchanges cover these queries without live hub reads, provider access or cleanup.
- MediaPart audio/subtitle/allParts and AudioStream levels subsample inputs already match. Optimizer rename uses the existing Item[title] deep-object projection. Legacy section creation uses POST /library/sections with location, unlike official POST /library/sections/all with locations; preserve the distinction rather than renaming the documented route's parameter by analogy. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 182 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports five optional query additions as informational; the identifier CSV serialization correction is recorded separately because the changelog omits it. Library consumer review continues from its remaining filtering/music methods.


## Metadata reload expansion inputs

- Pinned base.py PlexPartialObject._INCLUDES and PlexObject._buildDetailsKey establish eight omitted integer expansion flags and includeFields on metadata detail. Added them without copying client defaults or making response presence guarantees. Existing boolean expansion parameters retain their earlier observed representation; the source's use of integer encoding is a separate accepted-form candidate, not justification to remove boolean support.
- Synthetic 401 request covers all new selectors without media reads or refresh. Sonic adventure startID/endID and audio nearest limit/maxDistance are already modeled. Official augmentCount is itself restricted to 0/1 despite count wording, so no unsupported widening was made.
- Further source conflicts retained: section edit consumer uses repeated location while official uses locations; nearest official path uses string ids while maintained id is numeric; notification filter/filters remains unresolved. Request variants and access rules need operation-specific evidence before replacing supported contracts. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 183 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports all nine new query parameters as informational. Continuing into video consumer request paths and optimizer input shapes.


## Video child traversal and subtitle purpose

- Pinned video.py Show.seasons/Episode._season request excludeAllLeaves and index on metadata children; base.py adds includeGuids. Added the three missing inputs without assuming response presence or changing the existing authorization contract. A synthetic 401 covers the request only.
- Video.uploadSubtitles corroborates POST with raw file bytes, title=filename and format=extension. Corrected title's misleading filter description; kept the upload method/body already modeled. Search GET and download PUT on the same subtitles path remain separate missing-operation candidates requiring operation-specific status/media evidence; they must not be conflated with upload or inherit its 0/1 search preferences (search uses 0–3).
- Video.optimize exposes a further missing request mode on PUT /playlists/{playlistId}/items: nested Item keys instead of uri/playQueueID, including empty numeric settings. This needs a faithful optimizer-input projection separate from response settings; do not reuse response numeric schemas that reject empty request values. Child traversal verification passed with `bun --no-env-file run test:spec`: five validator regressions, zero active lint findings, strict bundles, 184 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports three optional child query additions as informational. Continuing with the optimizer request mode.


## Optimizer creation request mode

- Pinned Video.optimize sends bracketed Item query keys on PUT /playlists/{playlistId}/items. Added the missing optional request mode using exact literal wire parameter names, preserving empty custom targetTagID and empty media-setting values separately from omitted values. Response settings remain unchanged; their boolean policy and nonempty numeric types are not reused for these query encodings.
- Initial nested deepObject modeling failed drift with 13 undocumented nested keys. Replaced that undefined nested serialization with explicit bracketed query names; retained the complete fixture and all validation rules. No validator patch or generated-client workaround added. The synthetic request uses the existing 400 response without starting optimization. `bun --no-env-file run test:spec` passed after the correction: five validator regressions, zero active lint findings, strict bundles, 185 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports 18 optional query additions as informational. Fixture drift is not generated-client serialization proof.


## Plural artwork upload request modes

- Pinned mixins/resources.py ArtMixin.uploadArt and PosterMixin.uploadPoster use url queries or raw bytes for POST /library/metadata/{id}/arts and /posters. Both maintained operations exposed only multipart file bodies and omitted url. Added the source-backed url and raw-byte alternatives; the consumer does not establish a Content-Type allowlist, so the existing generic artwork wildcard-body convention is used.
- Retained the existing multipart representation pending evidence disproving it; this source establishes an additional mode, not rejection of every other mode. SuccessResponse remains unverified for these plural routes and is not replaced using the distinct singular artwork operation. Four synthetic 401 exchanges cover URL/raw requests; no image upload or remote fetch occurred. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 189 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports two optional url parameters and two raw-body media additions, all informational.


## User rating reset sentinel

- Pinned mixins/rating.py maps rate() to PUT /:/rate?rating=-1. Its tests/test_mixins.py edit_rating sets 10, reloads, resets, reloads and asserts userRating is absent. This operation-specific consumer/test evidence supports the reset sentinel omitted by the official 0–10 range and maintained schema.
- Added exactly -1 as an alternative to 0–10, not the whole negative fractional interval. Existing numeric ratings and requiredness are unchanged. Synthetic reset exchange uses the documented empty HTML acknowledgement; no live rating mutation or upstream test execution. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 190 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports informational type widening and top-level bounds removal; the 0–10 bounds remain enforced within their oneOf branch, while the other branch accepts only -1.


## Queue creation expansions and remaining method variants

- Pinned playqueue.py PlayQueue._createArgs sends includeChapters/includeRelated as integer flags on POST /playQueues. Added the missing optional selectors with no consumer-default propagation or chapter/related response-presence claim. Synthetic 400 exchange does not create a queue.
- settings.py writes top-level preference keys; the existing exploded form-object prefs contract represents that request. Queue retrieval/move/remove and split/merge request inputs reviewed here already match their maintained selections. XML parser conversions are not new JSON encoding evidence.
- Method/path variants remain distinct missing candidates: consumer library refresh GET versus official POST; singular firstCharacter versus official firstCharacters; metadata matches GET versus maintained PUT. These require operation-specific status/media evidence before adding a success contract. No work-triggering GET was sent. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 191 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports two optional queue query additions as informational.


## Nearest-track inherited access policy

- Comparing the official /library/metadata/{ids}/nearest with the maintained /library/metadata/{id}/nearest establishes the same method and URL structure despite the placeholder name. Official1.2.5 has no operation security override and inherits shared-user/admin access. Removed the maintained administrator-only override, retaining token authentication. This is contract correction, not a server permission change.
- Kept the literal template, operationId and numeric id unchanged: this batch does not settle multi-ID support or nonnumeric identifiers. The synthetic empty metadata response exercises the existing documented projection; offline drift cannot verify shared-user access. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 192 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports the added shared-user scope as a breaking finding; it is the intentional removal of the false admin-only restriction, not suppressed. Prior cumulative stream-property additions are unrelated.


## Settings dependency semantics

- Official PMS API1.2.5 explicitly limits DependsOn to three rules per setting, chains to three links and no cycles. The maintained array omitted the cardinality and reduced evaluation to an ambiguous sentence. Added maxItems=3 and documented chosen/default values, limitations, recursive dependencies and cross-group lookup; dependency targets cannot be lists or ranges. No cross-record validation or speculative runtime machinery added.
- Synthetic settings response exercises three rules, omitted/equal and notEqual conditions, and referenced settings at their defaults. The rule-count constraint comes from explicit documentation, not the sample. Existing SettingsResponse consumers (settings collection GET/PATCH and individual setting GET) inherit this field. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 29 cloud exchanges matched with zero skips/findings. oasdiff reports the three response maxItems constraints as informational. Dependency graph behavior itself is descriptive, not executable client validation.


## Discover search JSON projection

- Pinned myplex.py searchDiscover explicitly requests application/json and accesses MediaContainer.SearchResults[], selects id=external, then reads SearchResult[].Metadata.type. The maintained flat PMS Metadata[] projection was unrelated to that service-specific JSON parser. Replaced only Discover search's success selection with named cloud group/result/metadata projections.
- Model only the parser-established fields, with open objects and optional properties; no PMS requiredness, rating/media encoding, closed provider enum or universal presence guarantee imported. Removed the misleading full PMS example. Two synthetic successful-body shapes exercise nested movie/show records and absent SearchResults; 200 is the pre-existing documented status, not a newly observed status.
- Intentional public response projection correction; other PMS and Discover watchlist models remain unchanged. No cloud requests or SDK generation performed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 31 cloud exchanges matched with zero skips/findings. oasdiff reports the expected allOf-removal warning for the former PMS container composition plus the nested SearchResults addition. This is a deliberate response contract correction, not a mechanical model move.


## PIN linking form code

- Pinned myplex.py LINK resolves to https://plex.tv/api/v2/pins/link. MyPlexAccount.link sends form code, X-Plex-Product=Plex SSO and its account token header. The maintained form model exposed authToken/pin only. Added a form-specific code projection and product header, leaving the JSON representation unchanged because the source does not establish JSON code input.
- Existing optional authToken/pin form alternatives remain unverified, not disproved by one consumer. No code length, mandatory product value or new success response inferred. Added a synthetic existing 401 form exchange; no device linked. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 32 cloud exchanges matched with zero skips/findings. oasdiff reports the optional product header and form code property additions as informational.


## Browser OAuth strong-code selector

- Pinned MyPlexPinLogin._getCode sends strong=true on Plex.tv v2 POST /pins for OAuth mode. Added the missing optional boolean query and removed the unconditional four-character promise from the operation description. Manual PIN and browser OAuth remain modes of the same operation; no response length constraint or server default added.
- Synthetic 400 request covers the selector without issuing or linking a PIN. Client-identity PIN operations use a different service and remain independent missing-operation candidates. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 33 cloud exchanges matched with zero skips/findings. oasdiff reports the optional strong query addition as informational.


## Retained ping and GeoIP JSON field evidence

- Value-free inspection of retained cloud-ping.private.json and cloud-geoip.private.json found concrete JSON names/types missed by permissive earlier validation. The archived 2026-12-05 throwaway-account check recorded successful ping/GeoIP; no new live request or private location value was used.
- Ping returns boolean pong, not the generic success field. GeoIP uses code and time_zone, not country_code/timezone; it also exposes string continent_code/postal_code and boolean european_union_member/in_privacy_restricted_country/in_privacy_restricted_region. Added optional fields without inferring universal presence, formats or enums. Renamed obsolete field files and removed the incorrect wire names from this sole GeoIP consumer.
- Updated the earlier source-derived explicit-address fixture to corrected wire names and added sanitized no-selector GeoIP/ping replays. The synthetic explicit-address case still does not establish a successful address lookup. XML GeoLocation parsing corroborates most names but is not used to generalize its Unknown boolean sentinel into JSON. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 35 cloud exchanges matched with zero skips/findings. oasdiff reports informational property removals/additions; removing success/country_code/timezone is an intentional public-model correction despite that classification.


## Retained Discover result field types

- Value-free inspection of cloud-search.private.json corroborates the new SearchResults/SearchResult/Metadata envelope and establishes string title/ratingKey/guid, numeric result score and group/container sizes, string suggestedTerms items, and Genre objects with string id/tag. Added those optional consumer-facing fields using cloud-specific values; notably Genre.id must not inherit PMS's integer tag ID.
- Synthetic search replay contains invented titles, identifiers and scores only. No requiredness, score range or closed genre/provider set inferred. Other observed optional metadata fields remain open rather than receiving guessed PMS units/types; this batch models the identified selection. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 36 cloud exchanges matched with zero skips/findings. Cumulative oasdiff retains the intentional earlier envelope-removal warning and reports optional size/suggestedTerms additions; nested additions sit within the newly added SearchResults branch.


## Account profile visibility flags

- Retained GET /user JSON contains boolean profile.mediaPostsVisibility and profile.clearLogosVisibility, absent from UserProfile. Added optional owning field values without deriving defaults or requiredness from the account sample. Existing nullable language/profile values already accommodate the inspected capture.
- UserPlexAccount owns the profile selection; sign-in and legacy account responses reuse it, so additions are optional there without claiming operation-specific presence. Added a sanitized GET /user replay with synthetic identity and both boolean values. No account request or preference mutation executed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 37 cloud exchanges matched with zero skips/findings. oasdiff reports eight informational optional-property appearances across the four account response consumers.


## PIN location projection

- Retained final PIN creation and unlinked polling JSON both contain location objects with the same eleven wire names/types as the corrected GeoIP response. Added optional location to both PIN models using that existing selection; reuse is supported by direct same-service JSON evidence, not by field-name analogy.
- Two synthetic creation/poll replays preserve known 201/200 statuses and null authToken/newRegistration. Locations and PIN identifiers are invented. No new PIN issued, linked or polled; no presence guarantee added. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 39 cloud exchanges matched with zero skips/findings. oasdiff reports both location additions as informational.


## Watchlist section context

- Retained empty watchlist JSON includes string librarySectionID/librarySectionTitle alongside integer offset/totalSize/size. The existing generic metadata page omitted the two context fields. Added a watchlist-specific container selection with the exact string identifier encoding; PMS numeric section fields remain unchanged.
- Existing item arrays and their current types are retained, not reclassified from an empty response. Synthetic empty replay omits Metadata, matching the retained shape without claiming every empty response omits it. No watchlist request or mutation performed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 40 cloud exchanges matched with zero skips/findings. oasdiff reports an allOf replacement and apparent item-array removals because MetadataPage is now nested in the composition; the existing arrays remain inherited unchanged. Only the two optional context fields are new.


## Watchlist selector default correction

- The earlier consumer-backed includeCollections/includeExternalMedia additions unintentionally inherited default=0 from BoolInt despite explicitly documenting that service defaults were unknown. Removed those two inherited defaults while preserving integer format and accepted 0/1 values. This repairs this maintenance run's unsupported assertion, not a newly observed server behavior.
- Existing explicit-selector and omitted-selector cloud replays exercise both request forms. Claim token and consent retained JSON field/type checks agree with their current models; no changes warranted there. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 40 cloud exchanges matched with zero skips/findings. Accepted values, requiredness and response selections are unchanged by this default removal.


## Populated watchlist item fields

- Value-free inspection of retained watchlist-after.private.json found integer budget/revenue/imdbRatingCount, string publicPagesURL and boolean userState missing from the item selection. Added a WatchlistMetadata extension only for Discover watchlist Metadata items, preserving current inherited metadata fields and keeping unrelated PMS consumers unchanged.
- No currency, unit, requiredness or numeric bound inferred from the sample. The boolean userState is not the separate metadata-provider UserState object. Synthetic populated replay uses invented values; no watchlist change or external call performed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 193 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports five optional item additions and composition warnings/apparent removals; the existing Metadata/MetadataPage inheritance retains those fields rather than deleting them.


## Diagnostic archive response correction

- Pinned server.py downloadLogs/downloadDatabases stream their exact diagnostic routes through utils.download, which writes raw bytes, optionally derives a filename from Content-Disposition, and unpacks ZIP when requested. Replaced the logs application/json declaration and database success:true JSON model with binary responses under a wildcard media type; the consumer does not establish a precise response Content-Type.
- Optional Content-Disposition is documented without requiring it. Existing 200 status is retained, not inferred from the helper's generic accepted-status list. Two synthetic binary-placeholder replays check contract selection and headers, not ZIP validity or live streaming. No diagnostic collection was triggered. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 195 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports both removed application/json declarations as breaking changes; these intentional binary-response corrections are not suppressed. Exact live Content-Type and archive streaming remain unverified.


## List-entry value semantics

- Official settings Item.value describes the value held by an entry. The maintained SettingItem reused the top-level server-setting-value field, whose description says value is never present for a list. Separated the list-entry value definition with identical scalar/range types and correct ownership semantics, leaving top-level omission rules intact.
- Synthetic range-valued list replay includes a wraparound start/end ordering supported by the official range description. No new requiredness or bounds introduced. Current retained-response omission candidates were checked against existing corrections; tag/facet and provider conflicts remain evidence-limited rather than automatically importing mismatched upstream structures. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 196 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports no new shape change for the list-entry value; the cumulative settings cardinality findings belong to the earlier batch.


## External-player transcode URL selectors

- Pinned base.py Playable.getStreamURL emits fastSeek and X-Plex-Platform as query parameters for the registered start.{extension} URL. The maintained operation modeled neither fastSeek nor the exact query platform name (its header and lowercase platform are distinct). Added the two optional inputs without copying the consumer's defaults.
- Existing path/mediaIndex/partIndex/copyts/offset/protocol/bitrate/resolution inputs already cover the other constructed selectors. The consumer contains a partIndex lookup typo; it does not justify changing the server's parameter. Synthetic existing 400 replay does not start playback or transcoding. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 197 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports two optional query additions as informational.


## Corroborated statistics JSON response selections

- Independent pinned cplieger/plexapi server.go explicitly decodes MediaContainer.StatisticsBandwidth and MediaContainer.StatisticsResources using JSON tags; types.go confirms integer bytes/at and numeric host utilization. crt-hud's JSON collector plus sanitized bandwidth fixture corroborates integer account/device/bin fields and boolean lan. Varken's resource/bandwidth JSON fixtures corroborate fractional host/process utilization; its overlay cites Python PlexAPI, so it is supporting evidence, not an independent live capture.
- Replaced both unrelated Directory success projections with named statistics sample arrays. Fields remain optional, numbers have no invented utilization bounds, byte counts use int64, and response lan remains boolean unlike the request filter. Retained existing 200 statuses. Additional Device/Account payloads remain open, not falsely mapped to cloud resources.
- The earlier XML-only statistics blocker is resolved for this source-backed JSON model scope, not for live PMS versions, roles, entitlement behavior or unwrapped legacy responses. Client-list and player-poll response blockers remain. Two synthetic sample replays added; no dashboard requests executed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 199 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports the two Directory removals and named-statistics additions as informational; these are intentional public response model corrections.


## Local client discovery JSON projection

- Patina at e1294992d19ee98e181a2bec3a273f697e0fdff8 calls GET /clients through JSON Envelope decoding and reads Server entries as ServerDevice. Its Models/Server.swift explicitly selects local host/address/port/machineIdentifier/protocol fields. This corroborates Python PlexAPI's local-client parsing independently of cloud resources.
- Corrected ClientListResponse from flat paging/Server to MediaContainer.Server and replaced PlexDevice items with optional LocalClient fields. Cloud resource models remain unchanged. The sole operation consumer is GET /clients; existing 200 status is retained, not newly observed.
- Added a synthetic populated client replay. Source-backed JSON model scope is now actionable, while live server/client versions and discovery remain unverified. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 200 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports the expected response allOf-removal warning and MediaContainer addition; this intentional envelope/model correction is not a mechanical rename.


## Local server discovery selection

- The pinned Patina servers() JSON consumer explicitly selects MediaContainer.Server using the same ServerDevice decoder as clients(). Replaced GET /servers' unrelated Directory projection with a local-server response reusing the directly corroborated local discovery fields. No cloud resource fields or mandatory presence inferred.
- Added a synthetic server replay, preserving existing status and authentication. No discovery request executed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 201 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports the Directory removal and Server addition as informational; this is an intentional response selection correction.


## Corroborated provider discovery hierarchy

- cplieger/plexapi at 05d4215a21a4388dcf2bb3e45022a29372ca1ff5 Providers() decodes a MediaContainer with MediaProvider records, nested Feature arrays and Directory entries; types.go models string directory IDs and int64 duration/storage totals. This corroborates the official API1.2.5 example against its conflicting schema and Python PlexAPI's includeStorage traversal.
- Corrected ProvidersResponse from MediaContainer.Provider plus root-level feature fields to MediaContainer.MediaProvider[].Feature[].Directory[]. Reused documented server-configuration content, corrected Protocol to protocols, and kept sparse provider directories separate from required library-section fields. Removed the obsolete Protocol field file; the affected Provider/ProviderFeature models are consumed only by this response in the referenced baseline.
- Synthetic nested response includes both a populated storage directory and a sparse title-only directory. The first gate exposed an existing feature-key enum that confused feature types with request paths; official schema/example confirm a string path, so corrected the field instead of weakening validation. No provider request executed. Earlier nesting blocker is resolved for this source-backed scope, not all provider feature variants or live versions. `bun --no-env-file run test:spec` passed after correction: five validator regressions, zero active lint findings, strict bundles, 202 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports the expected root allOf-removal warning and corrected MediaContainer selection.


## Player timeline evidence boundary

- [Raycast Plexamp at c967a7ae799518254276c0918f2de2264185051b](https://github.com/raycast/extensions/blob/c967a7ae799518254276c0918f2de2264185051b/extensions/plexamp/src/plex-playback.ts) selects Timeline through an XML-oriented player request. [Music Assistant at 131a9822e112280f2a7352752bd7124db51c19ab](https://github.com/music-assistant/server/blob/131a9822e112280f2a7352752bd7124db51c19ab/music_assistant/providers/plex_connect/server.py) serves text/xml from its own player endpoints. Neither establishes PMS-proxied JSON success, so no timeline response change is justified. The ledger's exact JSON evidence prerequisite remains.

## Local system account response selection

- [cplieger/plexapi server.go](https://github.com/cplieger/plexapi/blob/05d4215a21a4388dcf2bb3e45022a29372ca1ff5/server.go) decodes GET /accounts as MediaContainer.Account; [types.go](https://github.com/cplieger/plexapi/blob/05d4215a21a4388dcf2bb3e45022a29372ca1ff5/types.go) defines integer id and string name. [Patina Admin.swift](https://github.com/madrazaldi/patina/blob/e1294992d19ee98e181a2bec3a273f697e0fdff8/ios/PatinaKit/Sources/PlexKit/Server/Admin.swift) independently selects accounts from that route. Official PMS API1.2.5 does not define /accounts.
- Replaced the unrelated Directory response with an optional Account array and server-local account projection; reused the existing local user identifier value. Existing status, authentication and shared Directory consumers are unchanged. Synthetic response exercises two named accounts; no requiredness or account-role guarantee inferred. No account enumeration executed.
- After adding the existing required client-identifier header to the synthetic request, `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 203 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports only the intentional Directory removal and Account addition on /accounts, both informational. SDK generation remains excluded by the earlier user instruction.


## Server-local device response selection

- Patina at e1294992d19ee98e181a2bec3a273f697e0fdff8 Admin.swift calls /devices and decodes Device records with id/name/platform/clientIdentifier/createdAt. Its numeric helpers alone do not prove JSON encodings; the [independent Singularr fixture at 5540efcd4ecf9df64c6b3008dbc012da6a70c6dd](https://github.com/silenthooligan/singularr/blob/5540efcd4ecf9df64c6b3008dbc012da6a70c6dd/app/tests/fixtures/plex_devices.json) corroborates integer IDs/timestamps and string fields, including empty clientIdentifier. This is pinned fixture evidence, not a versioned live capture.
- Replaced only /devices' tuner projection with SystemDevicesResponse/SystemDevice. Shared media-grabber Device and MediaContainerWithDevice remain unchanged for their other consumers; /player/resources remains an independent unresolved projection. Reused matching identifier/name/timestamp values, keeping local platform separate from cloud nullable platform. Synthetic replay uses invented values and empty clientIdentifier. No discovery, playback or device request executed.
- `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 204 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports three optional device-field additions and twenty tuner-field removals solely on /devices, all informational; those removals are intentional response-selection corrections, not tuner schema changes.


## Independent account preferences and history fields

- Singularr at 5540efcd4ecf9df64c6b3008dbc012da6a70c6dd supplies [plex_accounts.json](https://github.com/silenthooligan/singularr/blob/5540efcd4ecf9df64c6b3008dbc012da6a70c6dd/app/tests/fixtures/plex_accounts.json) with key/thumb, string audio/subtitle languages, boolean autoSelectAudio and integer subtitleMode, corroborated by the pinned Patina Account decoder. Added optional local account fields without importing cloud nullable languages or its default=true assertion.
- Its [plex_history.json](https://github.com/silenthooligan/singularr/blob/5540efcd4ecf9df64c6b3008dbc012da6a70c6dd/app/tests/fixtures/plex_history.json) contains string parentKey/grandparentKey/parentThumb/grandparentThumb/grandparentArt omitted by PlaybackHistoryMetadata. Reused the existing metadata values; both history response consumers receive optional additions, without asserting that individual-history responses always include them. Existing history field types already match the inspected fixture. The sessions fixture is empty and supplies no media-ID encoding evidence.
- Two synthetic replays added, with invented account/history values. No live request, account preference mutation or playback. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 206 PMS and 41 cloud exchanges matched with zero skips/findings. oasdiff reports sixteen informational optional-property appearances across /accounts and the two history consumers. Fixture evidence does not establish a PMS version or universal presence.


## Active-session media identifier encoding

- [cplieger/plexapi types.go at 05d4215a21a4388dcf2bb3e45022a29372ca1ff5](https://github.com/cplieger/plexapi/blob/05d4215a21a4388dcf2bb3e45022a29372ca1ff5/types.go) records quoted Media/Part/Stream IDs on PMS 1.43.3 sessions (2026-08-21). The [Tracearr fixture at 9c2277bbbf062f1bc7947800f666e08aa41dd861](https://github.com/connorgallopo/Tracearr/blob/9c2277bbbf062f1bc7947800f666e08aa41dd861/apps/server/src/test/mediaServerResponses/plex.json) corroborates those JSON strings, embedded streams without key and a transcoded part without key.
- Added session-only media/part/stream selections accepting quoted IDs alongside existing numeric IDs, and made part/stream key optional only there. Shared non-ID attributes moved intact into MediaFields/PartFields/StreamFields so library identifier types and requiredness remain unchanged. Named the session metadata item and preserved its existing tag/rating and player/user/session selections.
- Synthetic replay exercises quoted and numeric IDs plus keyless session records. No playback started. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 207 PMS and 41 cloud exchanges matched with zero skips/findings. Raw oasdiff reports structural composition churn; its supported --flatten-allof comparison resolves that to exactly five intentional breaking findings solely on /status/sessions: three identifier type widenings and two key requiredness relaxations. No resolved library contract change remains.
- Singularr music fixtures contain nullable originalTitle/studio and sparse sections but lack capture provenance sufficient to relax unrelated library models; those candidates remain unverified. Empty session fixtures and transcode-job lists do not establish active-media encodings. SDK generation remains excluded by the earlier user instruction.


## Active-session ratings and metadata fields

- The same pinned Tracearr sessions fixture explicitly contains Rating objects with image/type/string value, quoted librarySectionID and skipCount, string sessionKey, and a TranscodeSession object. Replaced only active-session Rating's unrelated tag selection with SessionRating, accepting numeric values alongside strings; library external ratings remain numeric.
- Moved common metadata attributes intact into CommonMetadataFields, retaining library section/skip-count integer definitions on MetadataFields and introducing session-only quoted/numeric alternatives. Added optional sessionKey and the existing TranscodeSession projection. No generic library field type, presence rule or cloud contract changed. Additional fixture-only fields remain unreviewed rather than receiving guessed semantics.
- Added a synthetic mixed-case rating/session replay and corrected the old tag-shaped operation example. No live request or playback. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 208 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports seventeen changes solely on /status/sessions: two intentional string type widenings, replacement of the false required Rating.tag and tag fields, and the five optional rating/session additions. No resolved library contract change remains.


## Active-session playback decisions

- The pinned Tracearr sessions fixture contains part decision/selected/bitrate/height/width and stream decision/location. Added those optional fields to session-only projections using the existing playback decision, selection, dimension and bitrate values; library projections are unchanged.
- Synthetic transcode replay covers all seven fields without executing playback. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 209 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly seven informational optional additions solely on /status/sessions. Player device/profile/playback identifiers and additional transcode details remain separate response-field review candidates.


## Player and transcode detail fields

- Pinned Patina Player decoding and Tracearr JSON corroborate device/profile; Tracearr also supplies distinct playbackId/playbackSessionId strings. Added those four optional fields to Player, whose response use is active playback.
- Pinned Go TranscodeSession decoding corroborates video/audio/subtitle decisions, output video/audio codecs and hardware decoding/encoding API names; Tracearr JSON independently supplies all except subtitleDecision. Added seven optional fields without closing decision enums or inferring hardware presence. Existing download-queue TranscodeSession consumers inherit optional fields without a promise of presence.
- Synthetic active-session replay exercises all eleven additions. No live playback, downloading or hardware-transcode test. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 210 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports twenty-five informational optional-property appearances across active sessions and the two download-item response consumers. Remaining numeric transcode offset/time fields need unit-specific evidence before assigning semantics.


## Active-session context and output dimensions

- Tracearr's pinned sessions fixture supplies librarySectionKey/librarySectionTitle/grandparentSlug and hardware decoding/encoding display names. Patina's TranscodeSession decoder and the [Rust fixture at e5492c471008311bf14a6e504efc2de3897e9879](https://github.com/worried-networking/plex-api.rs/blob/e5492c471008311bf14a6e504efc2de3897e9879/crates/plex-api/tests/mocks/transcode/video_sessions.json) corroborate output container/audioChannels/width/height. Added optional fields with existing matching values where available.
- Synthetic replay exercises all nine additions. No live playback or hardware test. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 211 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports twenty-one informational optional-property appearances across sessions and the two download-item response consumers. minOffsetAvailable/maxOffsetAvailable/timeStamp/remaining remain unmodeled pending exact units and semantics; sample magnitudes alone do not establish them.


## Transcode timing evidence boundary

- Pinned Python PlexAPI media.py does not document these transcode timing fields. Patina only converts their numeric values. Rust TranscodeSessionStats at e5492c471008311bf14a6e504efc2de3897e9879 says remaining only "appears" to be seconds and supplies no unit documentation for timeStamp/minOffsetAvailable/maxOffsetAvailable. No timing contract was inferred from casts or sample magnitudes.
- Required evidence: a pinned authoritative description of each field's units and reference point, or a versioned controlled observation that distinguishes elapsed seconds, milliseconds and timestamps. No live timing experiment is authorized or executed here. This blocks only those four timing fields, not independent session response review.


## Active-session credits and color arrays

- The pinned Tracearr sessions fixture encodes Director/Writer/Role/Producer IDs as strings. Added SessionTag using the same tag values and required tag name, but a session-specific quoted/numeric ID. Applied it only to these evidenced credit arrays, preserving unrelated Genre/Country/Autotag and library tags.
- Added the missing Producer selection and UltraBlurColors array, reusing the existing color object. Synthetic replay covers all four quoted credit IDs and four color strings. No live playback. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 212 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports the intentional shared credit-ID widening and two optional collection additions solely on /status/sessions.


## Active-session normalization flag encoding

- The pinned Tracearr audio streams contain string canNormalizeLoudness="0" while the official library stream definition is boolean. Moved the existing boolean selection back onto MetadataStream and added a session-only boolean/string alternative. No closed string enum inferred from one value; library and detail/listing boolean contracts remain unchanged.
- Synthetic session replay covers string zero and boolean true. User.id, Session bandwidth/id/location, remaining stream numeric types and player boolean types agree with the inspected fixture. No live playback. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 213 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly one intentional type-widening finding solely on the session normalization flag; resolved library contracts are unchanged.


## Recorded library context fields

- Tracearr at 9c2277bbbf062f1bc7947800f666e08aa41dd861 documents mediaServerResponses as sanitized recorded responses in mediaServerFakes.ts. Its client.ts maps library items to /library/sections/{id}/all and supplementary metadata to /library/metadata/{ratingKey}. The listing fixtures contain integer contentRatingAge, string loudnessAnalysisVersion and object-valued UltraBlurColors; metadata detail contains numeric-ID Producer entries and an UltraBlurColors object. These differ from active-session string credit IDs and color arrays, so the projections remain distinct.
- Added those optional listing/detail selections plus LibrarySection.metadataAgentProviderGroupId from the recorded section fixture. Reused the existing provider-group ID value after strict bundling caught the duplicate filename; corrected the synthetic fallback-route request to its documented headers. Three replays use invented values and preserve existing requiredness. No live library access. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 216 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports seven informational optional-property appearances across listing/detail and section-list consumers; fixture evidence does not establish a version-wide presence guarantee.


## Supplementary detail library context

- The pinned Tracearr supplementary metadata response also contains librarySectionKey/librarySectionTitle/grandparentSlug. Added these optional detail properties using the matching session-context values while retaining numeric detail librarySectionID. Synthetic episode replay checks all four context fields without live access.
- Remaining inspected library Media/Part/Stream scalar encodings agree with their maintained values, including integer IDs, boolean canNormalizeLoudness and int64 part sizes above 4 GiB. This fixture does not contain Media.optimizedForStreaming and cannot settle that earlier blocker. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 217 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports only three informational optional additions on metadata detail.


## Music analysis version and season context

- Tracearr's pinned recorded album listings and section leaves encode musicAnalysisVersion as a JSON string. Its client maps albums to section /all?type=9 and leaves to section /allLeaves. Added integer/string support only in the listing and section-leaf projections. Initial shared-field widening affected 109 responses including cloud consumers; rejected that breadth, restored the shared integer definition, and retained full leaf media/tag constraints in a dedicated selection. Unrelated metadata consumers remain unchanged.
- Recorded season listings also supply parentSlug/parentStudio/parentYear. Added these optional listing fields using existing matching values. Corrected the read-only leaf operation's misleading "Set" summary. Two synthetic replays cover the quoted version and season context. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 219 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff now reports only the two intentional analysis-version type widenings on section /all and /allLeaves plus three optional listing additions. No live library reads.


## Section-leaf ancestor context

- The pinned Tracearr section-leaf response contains grandparentSlug, parentStudio, parentYear and object-valued UltraBlurColors. Added those optional fields only to SectionLeafMetadata, reusing existing values. Synthetic episode replay covers all four fields; no live request. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 220 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly four informational additions solely on section /allLeaves.


## Section-leaf pagination and GUID selectors

- Tracearr at 9c2277bbbf062f1bc7947800f666e08aa41dd861 getLibraryLeaves sends X-Plex-Container-Start, X-Plex-Container-Size and includeGuids as query parameters on /library/sections/{id}/allLeaves. Added these missing optional inputs without copying client defaults or asserting GUID presence. Synthetic existing-401 replay verifies request serialization only; no live paging or GUID retrieval. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 221 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly three informational optional query additions on section /allLeaves.


## Incremental section-leaf sort

- The pinned Tracearr getLibraryLeavesSince delegates to fetchItemsSortedByUpdatedAt with the same /allLeaves route; that helper emits sort=updatedAt:desc. Added the missing optional string sort input and a synthetic existing-401 request replay. No server default, exhaustive sort-key set, stable paging order or live incremental completeness inferred. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 222 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly one informational optional sort query addition.


## Resume checkpoint after recorded-consumer review

- Latest verified contract commit: 4f61ed3 (incremental section-leaf sort). Earlier batches in this pass corrected local accounts/devices, session-specific identifiers/ratings/credits/normalization, playback details, library context and scoped music analysis versions. No push, tag, publication, SDK generation or live Plex request was performed.
- Last post-contract-edit gate: `bun --no-env-file run test:spec`, five validator regressions, zero active lint findings, strict bundles, 222 PMS and 41 cloud exchanges matched with zero skips/findings. PMS replay touches 168 of the combined inventory's 436 operations; this is not exhaustive behavior coverage. Composition-aware compatibility comparisons preserve intentional breaks and isolate projection changes from mechanical field extraction.
- Reviewed pinned Tracearr recorded responses for sections, listings, supplementary detail, albums/seasons/leaves and active sessions, with request mapping from client.ts and provenance from mediaServerFakes.ts. Singularr corroborates local accounts/devices/history; Patina and Go consumers corroborate named projections. Timing units, nullable music fields without retained capture provenance, Media.optimizedForStreaming, PMS-proxied player JSON and earlier cloud/provider conflicts retain their stated evidence prerequisites.
- Continue with the pinned Tracearr header-pagination request mode and remaining request mappings; do not repeat completed response-type comparisons or label unreviewed operation scopes blocked. Paired live resources still require an explicitly authorized disposable account with owned/shared/relay/IPv6 scenarios; existing credentials are not new authorization.


## Section-list header pagination

- The pinned Tracearr type-filtered album/season requests send X-Plex-Container-Start and X-Plex-Container-Size as HTTP headers; the maintained listing exposed only query parameters. Added the optional header forms without removing query support or asserting precedence if both forms are sent. The source's broad claim that query paging is ignored on type-filtered requests is not generalized across PMS versions from one consumer.
- Synthetic existing-401 replay checks both header values on an album-list query. No live pagination comparison. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 223 PMS and 41 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly two informational optional header additions on section listing.


## Browser OAuth PIN form mode

- Pinned Tracearr initiateOAuth sends POST https://plex.tv/api/v2/pins with URL-encoded strong=true, unlike the already modeled query form used by Python PlexAPI. Added the optional form representation and reused its boolean value for both locations. No precedence/default/length guarantee inferred.
- Synthetic existing-400 exchange tests form decoding only; no PIN issued or linked. Tracearr explicitly calls its strong-JWT response and refresh fields speculative/unconfirmed; those were rejected as contract evidence and no JWT refresh mode was added. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 223 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports only the optional PIN request-body addition.


## Literal section enumeration route boundary

- Tracearr client.ts uses GET /library/sections without a trailing slash; the maintained fallback route is /library/sections/ and the official1.2.5 route is /library/sections/all. Pinned response fixtures and consumer parsing corroborate section contents but do not retain the exact status/redirect exchange for the slashless route. No alias, redirect, access-policy replacement or new success status inferred. Need an exact bounded exchange or pinned route-specific status evidence before registering the missing literal route.
- The fallback's non-owner description and admin-only security conflict remains unresolved: an owner's successful consumer does not establish non-owner access. Preserve both the route spelling and authorization until role-specific evidence settles the contradiction.


## Provider feature actions and grid filters

- Official PMS API1.2.5 provider examples include flavor, scrobbleKey, unscrobbleKey, Action and GridChannelFilter. [Sloplex at 9c8448412532fe3a248c9afee317772459038f05](https://github.com/mtdewwolf/sloplex/blob/9c8448412532fe3a248c9afee317772459038f05/docs/evidence/plex-1.43.4-providers.json) independently records action/flavor/timeline paths on isolated PMS1.43.4 and identifies their shipped-client readers. XML evidence corroborates meanings, while the official JSON examples establish these encodings.
- Added optional feature fields and named action/filter items. No closed flavor enum, required property, or grid endpoint success contract inferred. Synthetic replay uses invented provider/filter data; no advertised path followed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 224 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly five informational optional additions on provider discovery.


## Provider directory context

- Official PMS API1.2.5 provider JSON examples supply agent/language/refreshing/scanner/uuid/scannedAt/hubKey/icon and Pivot objects. Added these optional directory fields with matching existing library values and a named existing DirectoryPivot item, without importing full LibrarySection requiredness.
- The same upstream examples contain malformed updatedAt strings ending with a quote as well as numeric timestamps. Left that field unmodeled rather than treating an apparent example typo as a new accepted timestamp representation; need a corrected reference or versioned JSON observation. Synthetic replay covers the nine supported additions. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 225 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly nine informational optional additions on provider discovery. No provider request executed.


## Provider discovery record identity

- Official PMS API1.2.5 MediaProvider JSON examples supply integer id/parentID and string providerIdentifier/epgSource/friendlyName. Added these optional discovery values separately from metadata-agent management identifiers, whose meaning is not interchangeable. No provider kind, presence or identifier range inferred.
- Synthetic discovery replay uses invented IDs/names and preserves the existing response status. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 226 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly five informational optional additions on provider discovery. No EPG access or provider discovery executed.


## Versioned queue lifecycle semantics

- Sloplex at 9c8448412532fe3a248c9afee317772459038f05 records isolated local-admin PMS1.43.4.10903 queue lifecycle observations: clearing retains the selected occurrence, timeline selection/offset changes do not advance queue version, and window=0 returns no metadata. Qualified the maintained unconditional clear/version descriptions and documented the zero-window case; no claim that every version behaves identically.
- Synthetic clear response preserves existing JSON types rather than converting the source's XML attribute strings into JSON evidence. No queue created, cleared or played here. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 227 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports no shape/parameter change; this is a version-qualified semantic correction, not new runtime verification.


## Queue deletion response freshness

- The pinned Sloplex queue-region observation records a deletion response with a reduced item window but pre-mutation version/count/marker attributes. Qualified the deletion operation's unconditional post-mutation response wording for PMS1.43.4.10903; no schema or universal consistency guarantee inferred.
- Synthetic JSON retains existing field encodings and exercises a smaller returned window with the prior count/version/marker. This illustrates the documented observation, not an actual deletion or proof of JSON wire types. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 228 PMS and 42 cloud exchanges matched with zero skips/findings. Only descriptive semantics and replay changed; response schemas and request parameters are unchanged.


## Recently-added home request evidence

- [Sloplex hub evidence at 9c8448412532fe3a248c9afee317772459038f05](https://github.com/mtdewwolf/sloplex/blob/9c8448412532fe3a248c9afee317772459038f05/docs/evidence/plex-1.43.4-hubs.json) records GET /hubs/home/recentlyAdded?type=1 returning 200 on isolated PMS1.43.4.10903. Added the missing optional numeric type selector without inferring an exhaustive enum or default.
- The recorded XML response has direct Video children, contradicting the maintained Hub wrapper, but does not establish the JSON child name or scalar types. JSON response replacement remains blocked on a pinned JSON decoder or versioned JSON exchange for this exact route. No XML-to-JSON conversion or role-policy inference performed.
- Synthetic existing-400 replay covers the selector only. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 229 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly one informational optional type query addition. No live hub request.


## Pinned hub consumer selectors

- [Patina Hubs.swift at e1294992d19ee98e181a2bec3a273f697e0fdff8](https://github.com/madrazaldi/patina/blob/e1294992d19ee98e181a2bec3a273f697e0fdff8/ios/PatinaKit/Sources/PlexKit/Server/Hubs.swift) sends includeLibraryPlaylists/includeStations on /hubs, includeLibraryPlaylists on section hubs, comma-separated contentDirectoryID on promoted hubs, and count on home recently-added. Added these five missing optional inputs without importing client defaults.
- Patina homeRecentlyAdded selects Hub, whereas the pinned PMS XML observation has direct Video children. This is conflicting evidence, not grounds to replace the JSON response; retain the exact-route JSON capture prerequisite. Four synthetic error exchanges cover request encoding only. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 233 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports exactly five informational optional query additions. No live request.


## DVR enumeration wire casing

- [MyPlexPlayer recorded fixture](https://github.com/biskyt/MyPlexPlayer/blob/ed88cbc4993a5537435c14a8989c11cc182c4ac6/core/src/test/resources/plex/livetv-dvrs.json), its exact-route test mapping and [owner-server findings](https://github.com/biskyt/MyPlexPlayer/blob/ed88cbc4993a5537435c14a8989c11cc182c4ac6/docs/plex-api.md) establish MediaContainer.Dvr for GET /livetv/dvrs, resolving the official schema/example casing conflict for enumeration.
- Added a list-specific response preserving existing container and DVR record fields, changing only this operation from DVR to Dvr. POST and item/mutation projections remain unchanged pending their own casing evidence. Synthetic list replay uses invented identifiers and does not access a tuner. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 234 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports only the intentional DVR removal and Dvr addition on enumeration, both informational.


## Recorded tuning response envelope

- MyPlexPlayer's pinned tune.json, exact-route test mapping and owner-server findings establish MediaContainer.MediaSubscription[].MediaGrabOperation[].Metadata, with Metadata an object and its key naming the live session. Replaced the unrelated direct metadata response with the existing subscription/grab projection and corrected the operation example. Added the observed query X-Plex-Session-Identifier, without making it mandatory.
- Documented that an inprogress response can precede tuner lock. No response status, mandatory field or universal timing guarantee inferred. Synthetic replay exercises the nested shape and query only; no tuning, streaming or recording performed. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 235 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports the optional session query, MediaSubscription addition and four intentionally removed unrelated outer item arrays, solely on tuning.


## Provider lineup channel route

- Official PMS API1.2.5 supplies the literal provider lineup route, method, parameters, 200 JSON and 404 HTML. MyPlexPlayer's pinned recorded lineup-channels.json and exact-route test mapping corroborate MediaContainer.Channel, string id/gridKey, string-or-number vcn, nullable thumb and boolean hd. The official isHd field remains a separate optional boolean/string value supported by its schema/example, not an alias for hd.
- Registered the missing operation with named provider-specific channel values and no required response fields. The earlier lineup blocker is resolved for this bounded combined evidence; grid/watchnow remain separate. Synthetic replay uses invented channels. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 236 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports only the new endpoint. Inventory is now 437 operations (384 PMS, 53 cloud); no EPG access.


## Provider grid request modes and airings

- Official PMS API1.2.5 supplies the provider grid route and channelGridKey/date mode. Pinned MyPlexPlayer guide() explicitly sends endsAt> and beginsAt< in Unix seconds without that pair; owner observations and recorded grid.json corroborate the all-channel window mode. Kept each pair documented without falsely requiring channel/date for the recorded alternate mode.
- Added a named programme/airing projection: Media contains scheduled airings, not file parts; Channel and Genre use existing sparse tag fields. Grid size accepts the recorded integer and official example's string without broadening the shared MediaContainer. Synthetic replays cover both request modes and count encodings. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 238 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports only the new endpoint. Inventory is now 438 operations (385 PMS, 53 cloud); no EPG request or tuning.


## Metadata detail marker selection

- MyPlexPlayer at ed88cbc4993a5537435c14a8989c11cc182c4ac6 documents owner-observed Marker arrays on metadata detail with includeMarkers, including credits and boolean final. Its PlexClientTest pins that shape; official PMS API1.2.5 independently includes a credits/final example. Added optional DetailMetadata.Marker, Marker.final and the missing credits enum value, preserving the documented singular credit value.
- Marker creation/update envelopes remain unchanged: official schemas flatten marker fields while the creation example nests Marker[]. Detail evidence cannot establish mutation envelopes. Attributes remains open/unmodeled pending stronger field-specific evidence. Existing boolean includeMarkers remains unchanged; this batch does not settle integer query support.
- Synthetic replay covers intro and final credits markers without live reads or writes. `bun --no-env-file run test:spec` passed: five validator regressions, zero active lint findings, strict bundles, 239 PMS and 42 cloud exchanges matched with zero skips/findings. Composition-aware oasdiff reports the optional detail Marker array, optional final on the two existing mutation consumers and two intentional credits enum-expansion findings. Mutation envelope uncertainty remains explicitly unresolved; no SDK verification or publication performed.

## Subtitle stream score encoding

- User-supplied Reaparr diagnostics on 2026-12-11 report seven OpenSubtitles subtitle streams with quoted scores: `"9511"`, `"14719"`, `"5654"`, `"1743"`, `"22459"`, `"6957"` and `"54567"`, across four library sections. The consuming package was OpenPlexApi `0.3.0-preview`; its MetadataStream converter called GetDecimal on the string and aborted the listing page. The PMS version was not supplied; no new live verification is claimed.
- Updated the shared stream score field to accept numeric strings alongside existing numbers, following the stream lra pattern. Removed the unsupported 0-100 description without assigning a replacement scale, range or default. Requiredness and other stream fields are unchanged.
- The synthetic library-listing replay covers all seven observed string values and the retained numeric representation. This is contract validation, not proof of generated C# decoding. The installed SDK still requires regeneration and decoding verification; no SDK files, package versions or release workflows were changed.

## Anonymized PMS response sampling

On 2026-12-12 an authorized PMS `1.43.6.11212-fa660d0cd` returned JSON for 91 retained read-only scenarios across 30 route templates. The client requested API `1.0.0` and one-item pages through strict loopback Prism. The account role was not independently established. Only schema-allowlisted projections were retained, with substitute values, bounded arrays and normalized request headers. No captured credentials, raw bodies or identifier map are part of the fixtures. The 88 [replay exchanges](tests/fixtures/pms/observed-1.43.6.har) test shape and encoding, not exact values or full property coverage.

- On the same movie and show per section, `Guid` was absent from default listings and present with `includeGuids=1`. For the sampled artist, it remained absent. Sparse movie selection preserved empty genre objects and a size-only part. Detail reads used `skipRefresh=1`. The track detail exposed string `albumGain`, `albumPeak`, `albumRange`, `gain`, `loudness`, `lra` and `peak`. Movie detail contained typed streams without `key`.
- Three [listing responses](tests/fixtures/pms/includeOptionalFields.har) returned 200 with `includeOptionalFields=summary` for movie, show and artist. The [PMS 1.2.5 reference](https://developer.plex.tv/pms/#section/API-Info) distinguishes additive selection from `includeFields` on API 1.0 and later. The optional string parameter is now documented and the three observations are in normal replay. The successful requests alone do not prove that `summary` was added.
- The sampling runs returned four upstream 403s, one 400, one 404 and two 500s. No error bodies were exported. The movie listing produced a matching `includeOptionalElements=Stream` sample; the show and artist runs did not retain a matching case. Aggregate error counts do not identify the failing URLs.

### Typed listings and optional fields

On 2026-12-12, two additional read-only passes on the same PMS build and API version retained 113 [typed listing, child and detail exchanges](tests/fixtures/pms/observed-typed-1.43.6.har) and 191 [paging, selection and sorting exchanges](tests/fixtures/pms/observed-pages-1.43.6.har). Each file uses its own substitute identifiers. The comparison used the original item ID in memory, a fixed page of one and one changed selector. Neither raw identifiers nor their mappings were saved.

- `includeOptionalFields=summary,tagline` retained titles on all seven matched items without adding a previously absent requested field. `includeFields=ratingKey,summary,tagline,size,totalSize,offset` omitted titles on those items.
- On the next page, `includeOptionalFields=thumbBlurHash,artBlurHash` added both attributes to the sampled movie, show and season, only `thumbBlurHash` to the episode and album, and neither to the artist and track. All retained their titles. These are individual observations, not availability guarantees by type.
- The passes made 371 requests including identity and section selection controls. Strict Prism rejected eight detail responses. Four ancestor and eight section reads returned 404, one section read returned 403, and two global reads timed out. These cases are not in the passing corpus. Anonymous projections exclude unknown fields, replace scalar values and bound arrays. They test selected encodings, not full responses.

### Sparse detail, bandwidth and library shortcuts

On 2026-12-12, PMS `1.43.6.11212-fa660d0cd`, `Accept: application/json`, API `1.0.0`, account role not independently established. The [21 anonymized follow-up exchanges](tests/fixtures/pms/observed-detail-shortcuts-1.43.6.har) retain selected nested shapes and HTTP outcomes. All IDs, scalar values and error text are substitutes.

- Compared each default detail with `skipRefresh=1` against the same item plus a single selector. With `includeFields=ratingKey,type,title,size,offset,totalSize`, movie, show, season, episode and track responses were HTTP 200 from PMS but failed Prism requiredness checks. The selection can omit `Guid[].id`, tag text, media and part IDs, part keys and stream identifiers/types. The detail projection accepts the observed empty objects and title-only streams. Full `Tag`, `Part` and `Stream` keep their original required fields.
- Movie, episode and track detail with `includeBandwidths=1` returned `deepAnalysisVersion` as a digit string and `requiredBandwidths` as a comma-separated string. The detail part still accepts integer versions. After correction all eight detail responses passed strict Prism. This changes previously required response fields and the analysis-version type for SDK consumers.
- For an episode and a track, `/library/metadata/{id}/parent` and `/grandparent` returned HTML 404. Fetching `parentRatingKey` and `grandparentRatingKey` directly via `GET /library/metadata/{ids}` returned JSON 200 with the expected identity in all four cases.
- On the same accessible movie section, `byYear`, `byDecade`, `byFolder`, `tags`, `hubs`, `movies`, `byResolution` and `byContentRating` returned HTML 404. The section's `location` returned HTML 403. The typed `/all?type=1` listing, `/folder`, `/filters` and `/hubs/sections/{sectionId}?count=1` returned JSON 200. No universal route removal is inferred. Separate `group=resolution` and `group=genre` probes returned upstream 500; these are not verified alternatives.

### Section listing selectors and movie grouping

On 2026-12-12, [118 anonymized exchanges](tests/fixtures/pms/observed-selectors-1.43.6.har) from PMS `1.43.6.11212-fa660d0cd` cover `GET /library/sections/{sectionId}/all` and `GET /library/metadata/{ids}`. The client requested JSON, API `1.0.0` and one-item pages. The account role is unknown. The fixture keeps selected fields, caps arrays and substitutes identifiers, private values and error bodies.

Strict Prism rejected 23 HTTP 200 listings before the correction:

- Eight movie, show, season and episode listings returned `Guid: [{}]` when `includeGuids=1` was combined with `excludeFields=id` or an `includeFields` list without `id`.
- Nine movie, episode and track listings with `includeOptionalElements=Stream` omitted `Stream[].id`, `Stream[].streamType` or both, depending on field selection.
- Six listings for those same three types returned `deepAnalysisVersion` as a digit string with `includeBandwidths=1`, both with and without explicit stream expansion.

The listing now shares the selectable ID, media and stream schemas with detail. With `allOf` flattened, oasdiff flagged four breaking response changes on `/all`: three fields became optional and the version accepts digit strings as well as integers. The next comparison checked section leaves separately.

`includeElements=Metadata,Genre` did not remove `Media` from the sampled movie, episode or track in either operation. In detail, `includeOptionalFields=thumbBlurHash,artBlurHash` added both fields to the movie and show, only `thumbBlurHash` to the season, episode and album, and neither to the artist and track. All seven retained their titles.

On the same movie section, `group=title`, `year`, `contentRating` and `decade` returned JSON 200. This does not establish how PMS grouped the results. `group=resolution` and `group=genre` returned HTML 500 from PMS itself. The live retest excluded those two errors. All 74 successful listings and 42 detail cases passed strict Prism after the correction, as did 20 control reads.

### Children, leaves, collection items and section hubs

On 2026-12-12, PMS `1.43.6.11212-fa660d0cd` returned HTTP 200 JSON for 209 read-only requests, including 47 controls. The client sent `X-Plex-Pms-Api-Version: 1.0.0` and the two pagination headers for one-item pages. The account role is unknown. The [129 browse exchanges](tests/fixtures/pms/observed-browse-1.43.6.har) and [33 second-page hub exchanges](tests/fixtures/pms/observed-hubs-1.43.6.har) keep selected fields and types. IDs, titles, paths, counts and bandwidth values are substitutes. The comparison checked each item's original rating key in memory before retaining a selector variant.

Strict Prism rejected 93 responses before the correction. Each row counts responses, not individual missing properties. All 209 reads passed the live retest, including all 162 retained cases.

| GET operation | Retained | Rejected before correction |
| --- | ---: | ---: |
| `/library/sections/{sectionId}/allLeaves` | 33 | 24 |
| `/library/metadata/{id}/children` | 34 | 17 |
| `/library/metadata/{id}/grandchildren` | 22 | 16 |
| `/library/metadata/{ids}/allLeaves` | 22 | 14 |
| `/library/collections/{collectionId}/items` | 11 | 7 |
| `/hubs/sections/{sectionId}` | 36 | 15 |
| `/library/sections/{sectionId}/collections` | 3 | 0 |
| `/playlists?type=15` | 1 | 0 |

- `includeFields=ratingKey,type,title,offset,size,totalSize` and `excludeFields=id,tag,key,streamType` affected nested objects. Tags and external IDs could be empty, media and part IDs could disappear, and parts could omit `key`. The server returned a numeric `grandparentRatingKey` on the season and album children containers but strings on their items.
- `includeOptionalElements=Stream` added streams to section leaves, children of seasons and albums, and grandchildren of shows and artists. Some streams lacked `key`; restrictive selection left empty or title-only objects. Item-level `/allLeaves`, movie collection items and the sampled hubs accepted the selector without adding streams. The [Plex API reference](https://developer.plex.tv/pms/#section/API-Info) describes selectors as requests, not guarantees.
- With `includeBandwidths=1`, parts returned digit strings for `deepAnalysisVersion`. Both the part and its expanded streams could carry `requiredBandwidths` as a comma-separated string. `includeOptionalFields=thumbBlurHash,artBlurHash` added available hashes without dropping the title.
- With `count=1`, the first movie, show and music hubs had no items. Header offset 1 returned a movie, an episode and an album respectively. The flat playlist list was empty, so this run did not exercise playlist contents.

The default oasdiff comparison flagged five changed `allOf` compositions. With `allOf` flattened, it reported 60 optionality changes and six type widenings across the first six operations. Existing SDKs may still require the omitted fields or expect an integer version. The tests keep full folder metadata and non-section hubs separate from these corrections.

### Recent items, search and related hubs

On 2026-12-12, PMS `1.43.6.11212-fa660d0cd` returned JSON for [112 recent, global and detail cases](tests/fixtures/pms/observed-recent-1.43.6.har), [65 discovery cases](tests/fixtures/pms/observed-discovery-1.43.6.har) and [29 section searches](tests/fixtures/pms/observed-search-1.43.6.har). Each request used API `1.0.0` and one-item pagination headers. The account role is unknown. The fixtures retain selected fields and types, with substitute values and bounded arrays. Comparisons used the original rating keys in memory. An initial projection truncated deeply nested streams; the discovery fixture comes from a fresh pass that retained the stream objects.

Strict Prism rejected 100 successful responses before correction: 21 global library queries, seven global recent items, 15 section recent items, 15 section newest items, ten section searches, ten hub searches and 11 on each related-items route. All 206 retained cases and 69 controls passed the live retest. These counts exclude untyped search errors, additional diagnostic reads and repeated samples.

- `GET /library/sections/{sectionId}/search` returned HTML 400 without `type` in the movie, show and music sections, with or without a search term. Adding `type=1`, `type=2` or `type=8` respectively returned JSON 200. With the type unchanged, `query=the` returned a match and `query=openplexzzzzfixture` returned `size: 0` without `Metadata`. The request regression covers the missing type outside the valid replay corpus. `GET /hubs/search` instead requires `query`; matches carried a string `score` unless field selection omitted it.
- Global `/library/all` and `/library/recentlyAdded` returned `librarySectionID` on items. Section `/recentlyAdded` and `/newest` returned it on the page. Sparse selections could leave empty tags and external IDs or size-only parts. `includeBandwidths=1` returned digit strings for `deepAnalysisVersion` on playable items.
- `GET /hubs/home/recentlyAdded?type=1&count=1` returned `MediaContainer.Metadata` directly. The old schema accepted that undeclared property without validating it. The grouped `Hub` form remains supported. The sampled type 4 and type 9 pages were empty.
- `/library/metadata/{ids}/related` and `/hubs/metadata/{metadataId}/related` returned external ratings and keyless embedded streams for the movie, even without expansion flags. Selecting fields left type-only ratings and empty or title-only streams. Episode and track related pages were empty, as were all three extras pages. The sampled movie and episode detail requests did not establish populated marker or chapter shapes.

The default oasdiff comparison flagged the new required section-search parameter and 34 response warnings. With `allOf` flattened, it flagged the same parameter, 80 changes to optional response fields, eight wider analysis-version types and removal of the required rating tag on two related routes. Existing SDKs may need changes before they can decode these results.

### Section navigation, query metadata and provider totals

PMS `1.43.6.11212-fa660d0cd`, API `1.0.0`, JSON, one-item pages, account role not independently established. The [84 navigation cases](tests/fixtures/pms/observed-navigation-1.43.6.har), [12 sort and field cases](tests/fixtures/pms/observed-facets-1.43.6.har) and [12 index cases](tests/fixtures/pms/observed-index-1.43.6.har) retain selected properties and their types, not private values, actual counts or complete arrays. The operation inventory now has 439 entries (386 PMS, 53 cloud).

- `GET /library/sections/{sectionId}/firstCharacter` was advertised by `Meta.Type[].Sort[].firstCharacterKey` for movie, show and music sections. The singular path returned JSON 200 with `Directory` buckets and integer sizes without parameters, with `type` alone and with each of `sort=titleSort:asc` and `sort=titleSort:desc` plus the type. The reference's plural `firstCharacters` returned HTML 404 on all three sections without parameters, with type alone and with type plus ascending sort. Both paths remain documented. The singular index is not the `firstCharacter` query flag on `/all`.
- `includeMeta=1` exposed `Type[].Filter`, `Sort`, `Field`, active flags and `FieldType[].Operator`. Restricting the response to `ratingKey,type,key,active,offset,size,totalSize` omitted titles and left key-only operators. The `/filters` directories carried string `filterType` values. `includeStorage=1` returned integer `durationTotal` and `storageTotal` on the provider's content feature itself, absent with omission or `0`.
- Strict Prism rejected six movie and three show responses from `/unwatched` before correction. Field selection can leave empty tags and IDs or parts with only a size. Bandwidth expansion can return a digit string for the part analysis version. The corrected projection keeps full `Directory`, `Photo` and `Video` items, tag-based `Rating` and integer `musicAnalysisVersion`. A scoped flattened comparison with the former `MediaContainerWithMetadata` response flagged ten optionality changes and one wider analysis version, all under `Metadata`.
- Active sessions and the two metadata-agent listings returned HTML 403. Playback history returned empty JSON pages, including with query and header pagination. No populated history, active playback or play queue was verified. The successful retest covered the 108 retained cases plus 66 controls. All 17 unwatched cases passed again after narrowing that projection.

### Section filter values and matching items

PMS `1.43.6.11212-fa660d0cd`, API `1.0.0`, JSON, authenticated read access, role not independently verified. Requests used one-item pages and an explicit client identifier. The fixtures keep selected fields and headers, with substituted identifiers, titles, links, counts and query values. They do not establish whether a header can be omitted. The inventory now has 458 operations (405 PMS, 53 cloud).

- [45 filter pages](tests/fixtures/pms/observed-filter-values-1.43.6.har) and [60 comparison pages](tests/fixtures/pms/observed-filter-pages-1.43.6.har) cover 19 section filter paths with and without `type`, 13 codec, language and layout controls and 10 requests at offset 1. All returned JSON 200. Empty pages omitted `Directory`. Show director, writer and producer choices were populated without `type` but absent with `type=2`. Only empty edition title pages were observed.
- Filter entries had string `key` and `title` values. Some had `fastKey`, a thumbnail or a genre `type`. Pages could include `title2`, artwork and a Boolean `nocache`. The `year`, `decade`, `resolution` and `contentRating` paths return choices, not the items expected from the unavailable `by…` shortcuts.
- [23 listing cases](tests/fixtures/pms/observed-filter-queries-1.43.6.har) cover choice keys and no-match controls. For movie and show studios the key was already percent-encoded. Sending it once matched the same first result and total as encoding the display name once. Encoding the key again returned empty pages. Album studio keys were numeric strings. The track rating choices were populated, but filtering by the selected rating returned no tracks. No matching edition was verified.
- Twelve requests to advertised `hdr`, `dovi`, `atmos`, `inProgress`, `unmatched` and `unwatchedLeaves` paths returned HTML 404. These are not documented as working value lists. The [28 Boolean queries](tests/fixtures/pms/observed-filter-flags-1.43.6.har) used `filter` as a top-level key on `/all`, including `hdr10plus`. Across 14 pairs, changing only `0` to `1` changed both the total and first item or its presence. The paired queries covered movies, shows, episodes and artists. They do not verify every item's underlying media characteristics.
