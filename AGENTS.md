# OpenPlex API Spec agent guide

## Start here

- [README](README.md): setup, exact validation commands, upstream review, and release procedure. [ARCHITECTURE](ARCHITECTURE.md): how to choose fields and projections, weigh evidence, and assess compatibility. [GLOSSARY](GLOSSARY.md): what a Plex service, expansion, and projection mean here.
- The maintained input is [`openapi/openapi.yaml`](openapi/openapi.yaml). Follow its `$ref` to the owning module. Edit `openapi/`, not `dist/`, generated SDK sources, or ignored `import/` snapshots.
- Use established tools directly. Do **not** create custom scripts for editing, crawling, validation, or converting traffic. If a capability is missing, research the tools’ primary documentation and propose a choice before adding infrastructure. For a live request, use curl through the installed Prism proxy; for offline traffic, use Redocly drift.

## Edit the contract

- Identify an operation by **effective server/base path, HTTP method, and literal path template**. Keep all methods for that path in one file. Preserve path spelling (including trailing slashes), `_colon/` filename mapping, server overrides, `operationId`, security, parameter location/serialization, and wire casing. Tags organize by service then capability; changing a canonical tag can rename an SDK class without changing the URL.
- Define the **value** once in the owning domain’s `fields/`. The parent maps the exact wire property name to that value. Put `required` on a projection only when that response guarantees presence across supported queries. Omitted, `null`, `[]`, and `{}` are different. Do not invent a default, closed enum, or range from a single capture.
- Compare [ListedMetadata](openapi/components/schemas/metadata/ListedMetadata.yaml) with [DetailMetadata](openapi/components/schemas/metadata/DetailMetadata.yaml) before changing a shared model. A sparse listing can return `Genre: [{}]` and parts with only `size`. Detail can return a typed stream without `key`. Do not loosen `Tag`, `Part`, or `Stream` for unrelated consumers to fix one response.
- `guid` is a string; `Guid` is an array of external IDs. `rating` is numeric; `Rating` in library listing/detail is an array of external rating objects. `LibrarySection.hidden` uses [BoolIntOrString](openapi/components/schemas/common/BoolIntOrString.yaml); that does not make every `hidden` field or existing numeric `BoolInt` parameter a union. Match concept, encoding, and units—not just names.
- Reuse a named selection when its fields recur. Compose the contents of `MediaContainer` rather than layering multiple wrappers that redefine it. `allOf` cannot remove a required field. Name object items of shared arrays, keep filenames distinct even on case-insensitive systems, and rebase relative refs when moving fields. Register named public models and reusable parameters in the root. Do not add a wrapper per flag combination or generator-specific shims.
- Correct a bad example against the schema; correct the schema only with evidence. For PMS, cite the official reference or a versioned, sanitized observation. For cloud claims, pin the community source or provide service-specific observations—not PMS behavior by analogy. Separate wire corrections from mechanical moves.

## SDK generation — mandatory

- Generate one full Kiota SDK and one `OpenPlexApi` NuGet package from the canonical combined PMS and Plex-hosted services spec. Keep the project and solution at the SDK repository root. Use `OpenPlexClient` under the `OpenPlexApi` root namespace; native sub-namespaces and request-builder layout are allowed. Use a separate client and request adapter for each effective server/base path.
- Change the wire contract only to match evidence. Downstream, use only supported generator configuration. **Never hand-write or hand-edit C# to compensate for generation, edit SDK output directly, use custom templates, or rewrite emitted source with regex, scripts, or other post-processing.** Do not alter the spec to coax a generator into emitting a particular SDK shape. If configuration cannot meet a requirement, report the blocker and keep the release on hold.
- Before switching generators or releasing, verify full operation coverage by method, literal path, and destination. Verify representative request serialization, credential isolation, JSON decoding, and HTTP streaming separately from compilation. Document XML decoding and WebSocket upgrades as unsupported by the stock SDK; they do not block SDK release and must remain accurately documented in the spec.
- Every SDK release must commit the exact generated source, tag that commit, and publish a GitHub Release with the built `.nupkg`. Verify the released source and package identity before NuGet publication. Validation-only builds must not publish. Release only on explicit request.

## Verify the change

- CI uses Node.js 24 and Bun 1.4.5. Run `bun install --frozen-lockfile`, `bun run lint`, and `bun run bundle`. Expect **zero active lint findings**. The scoped [rule/path exceptions](.redocly.lint-ignore.yaml) preserve real Plex routes and HTTP upgrades; never regenerate a blanket ignore file or weaken schemas to get green lint.
- Use `dist/plex-open-api.yaml` (internal refs) for SDK generation, drift, and `bash scripts/check-contract.sh /path/to/base-checkout`. The second output, `dist/plex-open-api.dereferenced.yaml`, is for inspection. The `openapi` dialect and project `info.version` are separate version numbers.
- For changed behavior update the [synthetic HAR](tests/fixtures/pms/library.har). Run the [same drift gate as CI](.github/workflows/validate.yml): require a nonempty corpus, all exchanges matched, zero skipped and zero findings. Example validation, wire diff, live conformance, and SDK decoding answer different questions. Do not report one as proof of the others.
- For a public model, casing, composition, or tag change, generate from the **candidate referenced bundle** in a disposable SDK checkout using the pinned native Kiota settings. Verify the affected SDK request and response behavior before release; the old C# pilot targets the earlier rewritten snapshot, not native Kiota output. For workflow changes, run `actionlint .github/workflows/validate.yml .github/workflows/spec-release.yml`.

## Live checks and larger migrations

- Only use an explicitly authorized server. Bind Prism to loopback in strict proxy mode (`--errors`); send a known-good read as a control, then change one variable on the **same item**. Use explicit `Accept`, a client identifier, the intended API-version header, a one-item page, and bounded timeouts. Some GETs trigger work: no blind crawling, arbitrary link following, playback, tuning, or refresh. Keep real PMS access out of public PR jobs.
- Distinguish upstream status from Prism’s own `500 application/problem+json` on a validation violation. Record the operation, PMS version, media type, options and failing field paths—not tokens, cookies, private URLs, machine IDs, titles, or raw HAR. Stop the proxy after use. Report the cases actually exercised; one server cannot prove all versions, roles, or media types.
- Delegate repeatable migrations by disjoint file/domain ownership. One integrator owns the root registry, a **before-edit bundle** (including pre-existing working-tree changes), and final checks. Compare resolved shapes for lost wrapper keys, `required` lists, formats and extensions. Run strict bundling to catch filename collisions, check SDK members for casing collisions, and check new field files for missing or unused refs. A worker’s completion report is not verification.
- Release only on explicit request. The [release workflow](.github/workflows/spec-release.yml) attaches both bundles and individual checksums; it notifies the downstream C# SDK repository with the **referenced** checksum. Do not publish an SDK from this repo.

## Agent skills

- **OpenAPI authoring, bundling, preview, or diagnostics:** read [redocly-cli](.agents/skills/redocly-cli/SKILL.md).
- **Lint policy, configurable rules, or plugins:** read [redocly-lint-rules](.agents/skills/redocly-lint-rules/SKILL.md).
- **Markdown lint setup:** use [recheck-config](.agents/skills/recheck-config/SKILL.md) only when configuring Recheck. Use [recheck-lint](.agents/skills/recheck-lint/SKILL.md) once the project enables it.
