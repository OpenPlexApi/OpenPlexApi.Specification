# Maintaining the Plex API contract

**Decision: organize operations by service and capability; author their data types field first.** A Plex field has one definition within its domain. An operation selects the fields it can return and owns the conditions under which they appear. The files that make authoring precise should not force SDK users to unwrap a class for every field.

This is the maintenance standard and migration target, not a claim that every existing operation meets it. [The contributor guide](CONTRIBUTING.md) describes today's edit, validation and release commands. [The glossary](GLOSSARY.md) defines the Plex terms used here.

## Where an operation belongs

Identify an operation by **effective service and base path + HTTP method + literal path template**. The same path on PMS and plex.tv is not the same operation. Parameters, response projections and media types are variants of an operation, not new routes.

- **Source:** keep one Path Item per file, with all its methods together, under `openapi/paths/pms/` or `openapi/paths/cloud/` by effective server. Preserve literal path keys, trailing slashes, server overrides, wire casing, authentication and `operationId`. Keep the existing `_colon/` filename convention. Register the path in [the maintained entry point](openapi/openapi.yaml); never edit the bundle.
- **Reference and SDK tags:** organize the reference by the service a client calls, then by capability. The canonical operation tags distinguish plex.tv v2, plex.tv v1, the plex.tv root service, client identity, and Discover; PMS capability tags sit in the PMS groups. Register every tag in exactly one `x-tagGroups` entry. Choose the group by the operation's effective server rather than guessing from its route.
- **Compatibility:** service-qualified tags are an intentional SDK grouping change. A generator using tags may rename client classes even when the HTTP request is identical. Preserve literal routes, the effective server and operation IDs, and review the public client surface before release.
- **Delivery:** keep one maintained catalog and the existing combined bundle while it is faithful. If two services need different contracts at the *same method and path*, publish service-specific descriptions from the same maintained modules rather than inventing a route or silently dropping one definition. Test effective request URLs independently of folder names.

## Why restore field-first authoring?

In the legacy checkout, `src/paths/library/metadata/[ratingKey]/get-media-meta-data.yaml` and `src/paths/library/sections/[sectionKey]/get-library-items.yaml` both assemble `MediaContainer → Metadata[] → Media[] → Part[] → Stream[]` from field files. The section listing also selects paging fields. This makes the difference between operations reviewable without redefining the meaning of a rating key or file size. Its downside is visible in the same two files: nearly identical runs of dozens of references obscure the few that differ. And `src/models/meta-data/rating-key.yaml` requires its parent to contain `ratingKey`, even for a consumer that only wants to reuse the string definition.

The current [metadata envelope](openapi/components/schemas/containers/MediaContainerWithMetadata.yaml) makes the opposite tradeoff: `Directory`, `Metadata`, `Photo` and `Video` can all reference one metadata model. That is economical, but not enough to tell a section-list caller which children to expect. Keep the legacy unit of reuse, add named selections to avoid repetition, and move presence rules to the receiving object.

### Field → selection → operation projection

1. **Field.** Default to one value-schema file per Plex field, organized by owning concept, even on first use. For new metadata fields, for example, use `openapi/components/schemas/metadata/fields/`. Define type, meaning, units, constraints and realistic examples. The file describes the **value**, not an object requiring the property on its parent. Use filenames such as `guid.yaml` and `external-guids.yaml` that remain distinct on case-insensitive filesystems. The parent supplies the exact wire names `guid` and `Guid`.
2. **Selection.** When operations repeatedly select the same fields together, give that selection a domain name and reference the field files from its `properties`. A selection is shorthand, not the owner of the fields. An operation needing three of five selects those three directly or uses a smaller shared selection. `allOf` adds constraints; it cannot remove fields or cancel a `required` declaration. Avoid long chains of anonymous intersections.
3. **Projection.** The operation references a named response shape assembled from selected fields, nested objects and the correct envelope. Put `required` on the object that can guarantee presence, not in the field file. Distinguish absent, `null`, empty array, and present with a value. A flag requesting more data is not a promise that the item has that data. Keep the query-to-field relationship in the operation description and in paired scenario fixtures; a response schema alone cannot inspect the originating HTTP query.

When a referenced array contains objects, give its item type a domain name (`DirectoryPivot`, `DeviceConnection`, etc.) rather than leaving its properties anonymous. This prevents a generator from naming the item after an unrelated route. Keep each field's constraints on the same value schema; verify the generated client's typed members, not only the bundle.

**PMS returns a selection of fields, not a complete record.** Within the same Plex object and representation, a field keeps its wire name, type and meaning when the query changes. The query controls whether it is sent. An omitted `Guid` array says nothing about whether a movie has external IDs; it is not `[]` or `null`. Clients merging a listing into cached detail must not erase known IDs just because the listing omitted them. Do not introduce defaults to make missing fields look populated.

**Requiredness follows evidence and scope.** `required` means present in every response that the schema describes; it is not a synonym for non-null or non-empty. Omitted optional fields, explicit `null`, empty arrays and populated values are distinct. A sparse/listing projection may require fewer fields than detail, and a detail projection may include fields omitted from listings. Keep these response models scoped rather than treating one broad object as proof of all operation shapes.

Plex wire casing is significant: `rating` is numeric, while `Rating` in the [library detail projection](openapi/components/schemas/metadata/DetailMetadata.yaml) is an array of external ratings. Likewise `guid` is a string and `Guid` an array of external identifiers. Preserve both in generated clients, regardless of payload order. [BoolIntOrString](openapi/components/schemas/common/BoolIntOrString.yaml) describes a boolean encoded as integer `0`/`1` or string `'0'`/`'1'`; it is not a coercion rule for other booleans. A media `Part` is a file or playable unit; a `Stream` is an audio, video, or subtitle track within it.

The [PMS API Info](https://developer.plex.tv/pms/#section/API-Info) distinguishes selecting attributes (`includeFields`), selecting child elements (`includeElements`) and requesting additions (`includeOptionalFields` / `includeOptionalElements`). Availability and API-version semantics matter; some operations ignore a selection or always send particular fields. Document a flag only on operations known to support it. A result filter or page-size limit changes *which items* are returned, not necessarily the fields of each item.

For example, the [shared metadata fields](openapi/components/schemas/metadata/MetadataFields.yaml) select two distinct wire names:

```yaml
type: object
properties:
  guid:
    $ref: ./fields/guid.yaml            # one Plex item identifier
  Guid:
    $ref: ./fields/external-guids.yaml  # array of external identifier objects
```

Use domain-specific definitions when the meaning or encoding differs: a part's `decision` is not a stream's [`decision`](openapi/components/schemas/containers/MediaContainerWithDecision.yaml). Do not unify strings with integers, JSON booleans with `0`/`1`, or milliseconds with seconds because their names look alike. Reuse request parameters only when wire name, location, serialization and semantics agree. Test XML attributes/elements and JSON arrays as their own representations. Do not infer one by mechanically converting the other.

The [playback decision response](openapi/components/schemas/containers/MediaContainerWithDecision.yaml) illustrates this distinction. Its playback and download-queue consumers share [result codes](openapi/components/schemas/playback/PlaybackDecisionCodes.yaml), but the response selects a [part decision](openapi/components/schemas/playback/fields/part-decision.yaml) and a [stream decision](openapi/components/schemas/playback/fields/stream-decision.yaml) separately. `burn` belongs to the stream, not the containing part. The bandwidth at evaluation time is also distinct from the bitrate recorded when a download was queued.

Keep a play queue's ID, an item's ID **within** that queue, and the selected library metadata ID distinct. In the current contract even `playQueueLastAddedItemID` has two encodings: string in [PlayQueueResponse](openapi/components/schemas/media/PlayQueueResponse.yaml), integer in [MediaContainerWithPlayQueue](openapi/components/schemas/containers/MediaContainerWithPlayQueue.yaml). Preserve that distinction until versioned evidence supports a wire correction. For downloads, `done` describes a queue, whereas `available` and `expired` describe an item; these are separate status fields, not a common queue enum.

Record **known values** without declaring the list exhaustive. Use a closed `enum`, range, regex, or `additionalProperties: false` only with evidence for the restriction in that context. The legacy external-GUID schema's regex admitted only three provider prefixes; three examples do not establish that every other prefix is invalid. Preserve unknown values in SDKs unless the contract really is closed. Keep generator-specific workarounds downstream, not in the wire model.

## What earns a place in the spec?

Use [official PMS API Info](https://developer.plex.tv/pms/#section/API-Info) for server semantics as well as individual route descriptions. For example, its startup-maintenance `503` and `Retry-After` behavior is worth reviewing across operations, not just on the root path. Treat the [LukasParke community spec](https://github.com/LukasParke/plex-api-spec), the legacy field files and fixtures, and the [community source tracked in the README](https://github.com/OpenPlexApi/OpenPlexApi.Specification) as identifiable sources, not interchangeable authoritative snapshots. Do not apply PMS claims to cloud operations by analogy.

| Status of a claim | What maintainers do |
| --- | --- |
| Reported | Add the operation, field or value to a public candidate inventory with a source link. Do not generate an SDK promise from the report alone. |
| Documented or observed | Cite a pinned first-party reference or a reproducible sanitized observation. Publish only the claim it supports, with service, version, role, media type, flags and relevant library conditions. A claim can have both kinds of evidence. |
| Conflicting | Retain both sources. Recheck the smallest scenario that distinguishes them. Qualify by version or context when established; otherwise keep the disagreement visible rather than tightening the contract. |

For upstream review, record URL, commit or document version, retrieval date and checksum where available. Keep bulk snapshots in ignored `import/`; keep publishable evidence references and sanitized minimal fixtures under version control. Diff successive pinned snapshots by service, review additions **and** removals, and port individual verified changes. Upstream omission is not evidence of Plex removal. Write independent descriptions, retain required attribution and review reuse terms before copying prose or examples. Resolve the repository's [MIT license](LICENSE) versus the entry point's Apache 2.0 declaration before promising licensing terms for derived artifacts.

### Definition of documented

A new or changed operation needs a stable ID, primary capability, useful summary and a description of the outcome. Document effective service, authentication/role, prerequisites, parameter encoding and defaults when known, query-dependent fields, success and relevant error status/headers/body, supported media types, and a short sanitized example. Link the evidence for non-obvious behavior; label unknowns. Don't invent a bound or error body to fill a template. A bodyless response needs an explanation, not a fabricated example.

Prefer an example that teaches the operation over a dump of every optional field. [EPG search](openapi/paths/pms/livetv/epg/search.yaml) has a useful one-line description but a success example with hundreds of lines of placeholder values. Replace examples like this as operations are touched. Do not loosen a schema to make a synthetic example pass.

## Validation and coverage

**Current proof boundary:** CI resolves and lints the contract, checks diffs, and compares a synthetic PMS HAR with the referenced bundle. The C# library pilot checks selected generated-client behavior. Neither establishes that every schema matches a live Plex server; live scenarios remain separately evidenced and scoped. See [contributor validation details](CONTRIBUTING.md#validate-and-bundle) for current commands and coverage.

| Layer | What it should prove |
| --- | --- |
| Credential-free PR checks | Resolve refs; check stable IDs, service ownership, navigation and docs for changed operations. Validate examples and sanitized fixtures against the **bundled** operation, status and media type. Include positive and negative cases: an omitted optional array passes; a string in its place fails. Keep breaking wire changes separate from source moves. |
| Fixture drift report | Compare observed property paths and values with the documented projection, without modifying the schema to reject unknown properties. Report an undocumented field separately from a type mismatch. Attribute each difference to a scenario and evidence revision. Never silently regenerate the contract from a capture. |
| Opt-in Plex verifier (“surfer”) | Use a disposable owner-controlled PMS with seeded test libraries. Inventory routes from pinned docs and sanitized normal-client recordings; match by service, method and path template. Replay only reviewed, bounded scenarios with known side effects. Do not guess paths or follow arbitrary returned URLs; GET can trigger work. Keep cloud verification separately authorized, not an automatic extension of PMS runs. |
| SDK acceptance | Start with the existing C# consumer: generate from the exact release candidate, compile, check public names, verify host/parameter serialization and deserialize representative fixtures including unfamiliar values. Compare `guid` and `Guid` independently. Add each new language against the same fixtures and checksum. Generation alone is not a passing test. |

Run live scenarios outside untrusted PRs, with minimal permissions, explicit timeouts and a request budget. Never publish tokens, cookies, raw URLs with credentials, account IDs, private hostnames, library paths or unsanitized payloads. Preserve wire types and meaningful relationships when replacing identifiers. An unavailable tuner or Plex Pass feature is **not exercised**, not a passing test. Review drift before updating fixtures. A flaky or unreachable test server is not by itself a breaking spec change.

Publish counts with their denominators and inventory revision, broken down by service:

- **Inventory coverage:** represented known operations / distinct sourced candidate operations in scope. Show reported-only and disputed candidates separately.
- **Documentation coverage:** operations meeting the checklist / published operations.
- **Verification coverage:** passing scenarios / eligible defined scenarios for a named version, configuration and role. Report failed, skipped, and inapplicable counts alongside the fraction; distinguish fixture replay from live verification.

Target 100% of these *named sets*, not “100% of all Plex behavior.” Keep public PRs strict for changed operations and track inherited gaps as a baseline; a new gap is not offset by fixing an unrelated one.

## Applying the rule to library operations

On PMS `1.43.5.11079`, a matched movie in the [section listing](openapi/paths/pms/library/sections/%7BsectionId%7D/all.yaml) had a `guid` string by default and gained a `Guid` array with `includeGuids=1`. [Detail for the same movie](openapi/paths/pms/library/metadata/%7Bids%7D.yaml) included the array even with the flag omitted or false. An unmatched movie omitted the array in both operations when requested. These are observations for JSON on that server, not universal defaults.

For the remaining library routes, choose a response by **what its children represent**, not by the URL prefix or the spelling of `Directory`. Section enumeration returns library sections; a folder listing can return metadata items; tag browsing returns tags. Reuse the existing projection unchanged when it already fits. A hub, audio sample, binary download or status-only acknowledgement does not become a metadata item because it lives under `/library`. For each new or changed projection:

1. **Establish presence.** Mark a property required only if this specific response always returns it across supported queries. A populated fixture or a default request is insufficient. If `includeFields` can select only `ratingKey` and `updatedAt`, the shared item cannot require `key` and `title`. Add a stronger guarantee on a narrower projection only with evidence.
2. **Compose the response.** Reuse field schemas; select the appropriate child array and envelope. Document conditions beside the operation. Do not copy a listing's expansion defaults onto detail or vice versa.
3. **Check both shapes.** Compare a normal response with a sparse one, validate both against the bundle, and check that SDKs preserve distinct wire names. A known field with the wrong type should fail; an omitted optional field should not. Separate source refactors from deliberate changes to requiredness in release notes.

Migrate capability by capability as evidence arrives. Keep behavior corrections, example improvements and mechanical decomposition distinguishable in review; version intentional public breaks rather than disguising them as a refactor.
