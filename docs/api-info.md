OpenPlex is a community project covering Plex Media Server (PMS) and Plex-hosted APIs. This reference tracks `master` and may include changes since the [latest release](https://github.com/OpenPlexApi/OpenPlexApi.Specification/releases/latest).

## API Info

### Check your PMS version

On the machine running PMS, set `PLEX_TOKEN` in your shell. Set `PLEX_CLIENT_ID` to a unique identifier you reuse for this client. Then read the server information:

```bash
curl --fail-with-body --max-time 10 \
  -H 'Accept: application/json' \
  -H "X-Plex-Client-Identifier: ${PLEX_CLIENT_ID:?}" \
  -H "X-Plex-Token: ${PLEX_TOKEN:?}" \
  http://127.0.0.1:32400/
```

Look for `MediaContainer.version` in the JSON response. A `401` means you should check your token and server access. If PMS returns `503` during startup, wait for the interval in `Retry-After` before trying again.

### Choose the destination

| Service | Example request | What it reads |
| --- | --- | --- |
| Your PMS | `GET /library/sections` | Libraries on your server |
| plex.tv v2 | `GET https://plex.tv/api/v2/resources` | Resources available to your account |
| Discover | `GET https://discover.provider.plex.tv/library/sections/watchlist/all` | Your watchlist |

Use the server shown for each operation. For a remote PMS, use its trusted HTTPS address instead of the loopback address above. Only send credentials intended for that service. Keep tokens out of URLs and shared logs.

### Sign in through plex.tv

For the PIN flow, create a PIN with `POST /pins` on plex.tv v2. Ask the user to enter the code at [plex.tv/link](https://plex.tv/link). Check `GET /pins/{pinId}` with the same client identifier for `authToken`. Reuse the token rather than creating a PIN for every request.

### Formats and pagination

For PMS operations that offer both XML and JSON, request JSON explicitly with `Accept: application/json`. Check the listed media types first: some legacy endpoints return only XML, and streams return media rather than a JSON object.

On endpoints that support pagination, send `X-Plex-Container-Start: 0` and `X-Plex-Container-Size: 20` for the first page. Check whether PMS actually paginated the response. For a paginated `MediaContainer`, advance by the returned `size` from its `offset`, not the requested page size. Stop on an empty page or when you reach `totalSize` if present.

### Client SDKs

Use the SDK for [C#](https://github.com/OpenPlexApi/OpenPlexApi.CSharp.SDK), [TypeScript](https://github.com/OpenPlexApi/OpenPlexApi.TypeScript.SDK), [Python](https://github.com/OpenPlexApi/OpenPlexApi.Python.SDK) or [Go](https://github.com/OpenPlexApi/OpenPlexApi.Go.SDK). SDK versions are independent of the specification version.
