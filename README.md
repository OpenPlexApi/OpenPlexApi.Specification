# OpenPlex API Specification

An open-source OpenAPI specification for **Plex Media Server and Plex-hosted APIs**, including Plex.tv authentication, resource discovery, libraries, playback, and DVR.

This is a community project, not an official Plex product. Behavior can vary by server version, account permissions, and requested options.

## SDKs

| Language | Repository | Package | Status |
| --- | --- | --- | --- |
| C# / .NET | [OpenPlexApi.CSharp.SDK](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK) | [OpenPlexApi on NuGet](https://www.nuget.org/packages/OpenPlexApi) | Available |
| More languages | Coming soon | — | Planned |

More SDKs are coming. The C# SDK uses [OpenAPI Generator](https://openapi-generator.tech/); additional language SDKs can be generated from the same specification. See each SDK repository for installation, examples, compatibility, and release notes.

## Use the specification

Download the bundles from the [latest release](https://github.com/OpenPlexApi/OpenPlexApi.Specification/releases/latest):

| File | Purpose |
| --- | --- |
| `plex-open-api.yaml` | Referenced bundle for SDK generation and API tooling |
| `plex-open-api.dereferenced.yaml` | Expanded bundle for inspection |
| `*.sha256` | Checksums for verifying downloaded bundles |

Operations targeting Plex.tv or other hosted services declare their own server URLs. Use credentials intended for the destination service; do not send a PMS token indiscriminately to every host.

## Contribute

The maintained source is [`openapi/openapi.yaml`](openapi/openapi.yaml) and its referenced files under `openapi/`.

With Node.js 24 and Bun 1.4.5:

```sh
bun install --frozen-lockfile
bun --no-env-file run test:spec
```

This runs validator tests, lint, strict bundling, and offline PMS/cloud replay checks. Live requests require explicit authorization.

- [Contributor guide](CONTRIBUTING.md): validation, evidence, live checks, and releases
- [Architecture](ARCHITECTURE.md): schema ownership and response projections
- [Coverage ledger](COVERAGE.md): reviewed scenarios and remaining evidence gaps
- [Report an issue](https://github.com/OpenPlexApi/OpenPlexApi.Specification/issues)

## SDK updates

Manual spec publication dispatches generation of SDK candidates from the immutable release. Ordinary merges do not trigger SDK releases. SDK packages require separate approval of tested candidates; no scheduled polling is required. See [SDK automation setup](CONTRIBUTING.md#event-driven-sdk-validation) for scoped release-token and registry prerequisites.

The spec and SDKs follow independent versioning: spec releases describe wire changes, while SDK releases describe each language's public API changes. Every SDK release records its exact spec input. The [release blueprint](CONTRIBUTING.md#sdk-lifecycle-policy) defines manually approved candidates, separate changelogs and generation provenance. Workflows require operator credential/protection setup before activation.

## License

[MIT](LICENSE)
