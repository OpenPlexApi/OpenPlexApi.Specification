# Plex API contract

## Terms

**Plex service:** The system that owns an operation (for example, PMS or a plex.tv service). Similar paths on different services can have different contracts.

**Field:** The value Plex sends under a particular wire name in a particular context and representation. Its schema owns its meaning, type and units, not whether an operation always sends it.

**Selection:** A named group of fields reused together. A projection can select a smaller group instead; it does not inherit every field of a different response.

**Response projection:** The fields and child objects an operation can return for a request and context. Listing, sparse, and detail responses may have different projections of the same item.

**Expansion:** Data requested in addition to the ordinary projection. A request for expansion does not guarantee that data exists for every item.

**Media container:** An envelope used by many PMS responses; it can carry paging metadata, child items, and attributes shared by those items.

**Rating key:** A library metadata item's server-local identifier. Do not substitute a folder token, play-queue membership ID, or `guid` for it. Preserve the documented wire type in each context.

**Media item, part, and stream:** A metadata item can describe multiple playable media versions (`Media`). A version has one or more files or playable units (`Part`); a file can contain tracks (`Stream`). A sparse library response can retain these child objects without all their attributes.

For editing guidance, current validation, and evidence boundaries, see [the contributor guide](CONTRIBUTING.md) and [architecture](ARCHITECTURE.md).
