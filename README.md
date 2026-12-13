# OpenPlex API Specification

An open-source OpenAPI specification for **Plex Media Server and Plex-hosted APIs**, including Plex.tv authentication, resource discovery, libraries, playback, and DVR.

This is a community project, not an official Plex product. Behavior can vary by server version, account permissions, and requested options.

## SDKs

| Language | Repository | Published package | Version |
| --- | --- | --- | --- |
| C# / .NET | [OpenPlexApi.CSharp.SDK](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK) | [OpenPlexApi on NuGet](https://www.nuget.org/packages/OpenPlexApi) | `0.3.2-preview` |
| TypeScript / JavaScript | [OpenPlexApi.TypeScript.SDK](https://github.com/OpenPlexApi/OpenPlexApi.TypeScript.SDK) | [openplexapi on npm](https://www.npmjs.com/package/openplexapi) | `0.2.1` |
| Python | [OpenPlexApi.Python.SDK](https://github.com/OpenPlexApi/OpenPlexApi.Python.SDK) | [openplexapi on PyPI](https://pypi.org/project/openplexapi/) | `0.2.0` |
| Go | [OpenPlexApi.Go.SDK](https://github.com/OpenPlexApi/OpenPlexApi.Go.SDK) | [github.com/OpenPlexApi/OpenPlexApi.Go.SDK](https://pkg.go.dev/github.com/OpenPlexApi/OpenPlexApi.Go.SDK) | `v0.2.0` |

All four SDK repositories generate from this specification with OpenAPI Generator and language-specific configuration/templates. Each SDK has its own version and release approval. A successful candidate build is not a published package or proof of every API operation; see each repository for tested behavior and limitations.

## Use the specification

Browse the [API reference](https://openplexapi.github.io/OpenPlexApi.Specification/docs/) for operations, parameters, and schemas.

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

This runs validator tests, lint, strict bundling, contract regression tests, and offline PMS/cloud replay checks. Live requests require explicit authorization.

- [Contributor guide](CONTRIBUTING.md): validation, evidence, live checks, and releases
- [Architecture](ARCHITECTURE.md): schema ownership and response projections
- [Coverage ledger](COVERAGE.md): reviewed scenarios and remaining evidence gaps
- [Report an issue](https://github.com/OpenPlexApi/OpenPlexApi.Specification/issues)

## SDK updates

Manual spec publication dispatches SDK candidate generation from the immutable release. You can also run **Notify SDK repositories** with an existing spec tag. Ordinary merges do not publish packages. Each SDK requires compatibility review and a separate manually launched publication workflow. See [SDK automation setup](CONTRIBUTING.md#event-driven-sdk-validation) for authentication and setup.

The spec and SDKs follow independent versioning: spec releases describe wire changes, while SDK releases describe each language's public API changes. Verified SDK outcomes are retained as GitHub Actions summaries and artifacts, not commits on a status branch. All four SDKs have published releases. npm and PyPI publication use trusted publishing; Go releases are immutable Git tags distributed through the Go module proxy.

## License

[MIT](LICENSE)
