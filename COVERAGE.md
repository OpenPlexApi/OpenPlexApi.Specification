# Contract maintenance coverage

## Resume checkpoint

Baseline: `bcfc79d98051f8d1ef65c7b3b33faba8a17127c5` (clean worktree at start). Review date: 2026-12-10. Maintained input: `openapi/openapi.yaml`. No publication authorized. Local commits are authorized after verification.

Inventory identity is effective server/base path + HTTP method + literal path. The baseline has 407 operations, including 53 Plex-hosted operations. PMS uses all three server templates declared at the root; these are alternative deployments, not three separate capabilities. The path registry and referenced Path Items at the baseline commit are the authoritative complete inventory. The per-operation ledger is being materialized from Redocly's resolved baseline (`dist/maintenance-baseline.json`, ignored, reproducible from that commit). Do not count a tag or an operation ID as a destination.

Statuses: **unreviewed**, **in progress**, **verified** (only the stated scope), **blocked** (specific missing evidence or permission). An offline replay is not live verification. A reviewed request does not establish all response fields. Missing operations are tracked separately from malformed existing operations.

## Priority and capability ledger

| Priority | Capability | Baseline operations | Status | Scope / next action |
| --- | --- | ---: | --- | --- |
| 1 | Plex.tv v2 resources | 1 | in progress | Default request and `includeHttps=1&includeRelay=1&includeIPv6=1`; owned/shared resources, omitted access token, connection fields |
| 2 | Plex.tv v2 authentication | 10 | in progress | Sign-in verification code, PIN linking, token lifecycle; compare pinned consumers |
| 2 | Client identity authentication | 4 | in progress | JWK registration, keys, nonce, JWT exchange |
| 3 | PMS General / Users | 31 | in progress | Security resources, transient tokens, MyPlex account/claim/reachability, startup responses |
| 3 | PMS Play Queue / Download Queue / Transcoder | 27 | in progress | Account boundaries, media response selection, stream/manifest formats |
| 4 | Plex.tv v2 users / general | 15 | in progress | Home, sharing, view-state, webhooks; errors do not establish success schemas |
| 4 | Plex.tv v1 authentication / users | 11 | in progress | Effective base paths, XML representation, sharing request bodies |
| 4 | Plex.tv root authentication / general / users | 6 | in progress | Legacy PIN, account, invitation and catalog contracts |
| 4 | Discover | 4 | in progress | Search selectors, watchlist projection and mutation contracts |
| 5 | PMS Library / Content | 140 | unreviewed | Compare documented default/sparse projections and field ownership |
| 5 | PMS Hubs / Search | 18 | unreviewed | Child envelopes, expansion and pagination |
| 5 | PMS Collections / Library Collections | 4 | unreviewed | Membership, ordering and artwork |
| 5 | PMS Playlist / Playlists / Library Playlists | 17 | unreviewed | Enumeration, items, generators and mutations |
| 6 | PMS Playback / Timeline / Rate | 31 | unreviewed | Destination, state reporting and playback commands; no live execution |
| 6 | PMS Status / Events | 9 | unreviewed | Session projections, SSE and WebSocket distinctions |
| 7 | PMS DVRs / EPG / Live TV / Devices / Subscriptions | 57 | unreviewed | Hardware/role/version boundaries; no tuning or scanning |
| 8 | PMS Activities / Butler / Preferences / Provider / Log / UltraBlur / Updater | 22 | unreviewed | Administration and supporting capabilities |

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


## Resume procedure

Continue with client identity bootstrap security and token response casing, then the remaining capabilities in priority order. For a supported correction update the owning field/projection, operation documentation, sanitized replay and this ledger; run `bun --no-env-file run test:spec` and compare candidate against baseline. SDK generation is explicitly out of scope per the user's 2026-12-10 instruction. Commit only verified YAML batches. Never promote unreviewed work to blocked merely because a live account is unavailable.
