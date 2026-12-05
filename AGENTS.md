# OpenPlex API Spec agent guide

## Edit the contract

- Start at `openapi/openapi.yaml`: follow the route or component `$ref` to the module that owns it. Match neighboring files. Keep one Path Item per file and all its HTTP methods together.
- Choose PMS or cloud by the effective server, not by the route prefix. Keep literal path keys, server overrides, `operationId`s, security and wire field casing stable during refactors. `Guid` and `guid`, for example, are distinct fields.
- For documentation fixes, correct examples to match the schema rather than loosening the schema. For wire changes, cite official PMS docs for PMS and pin the community source or record versioned, sanitized observations for cloud. See the upstream review procedure in [README.md](README.md).
- Edit only the modular source. `dist/` is generated and `import/` is local evidence. Keep credentials and unsanitized Plex payloads out of examples and fixtures.

## Verify

- From the repo root: `bun install --frozen-lockfile`, `bun run lint`, and `bun run bundle`. The deliverable is `dist/plex-open-api.yaml`.
- With a separate base checkout, run `bash scripts/check-contract.sh /path/to/base-checkout` after bundling. Investigate new warnings and breaking changes; keep intentional contract changes separate from layout or example fixes.
- For workflow edits, run `actionlint .github/workflows/validate.yml`. The C# generator is experimental; keep generator workarounds out of the canonical contract.

## Agent skills

- **OpenAPI authoring, bundling, preview, or diagnostics:** read [redocly-cli](.agents/skills/redocly-cli/SKILL.md).
- **Lint policy, configurable rules, or plugins:** read [redocly-lint-rules](.agents/skills/redocly-lint-rules/SKILL.md).
- **Markdown lint setup:** use [recheck-config](.agents/skills/recheck-config/SKILL.md) only when configuring Recheck. Use [recheck-lint](.agents/skills/recheck-lint/SKILL.md) once the project enables it.
