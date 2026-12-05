# Plex API contract

This glossary distinguishes what Plex calls, what it returns and what changes with a request.

## Language

**Plex service**:
The specific Plex system that owns an operation, such as a Plex Media Server, the plex.tv account service or a cloud metadata provider. Similar paths on different services need not have the same behavior.

**Response projection**:
The selection of Plex fields an operation can return for a particular request and context. Two operations can share field meanings without sharing a projection.

**Expansion**:
Additional data a client asks Plex to include in a **response projection**, such as external identifiers. Requesting an expansion does not imply that data exists for every item.

**Media container**:
The envelope around many Plex Media Server responses. It can carry paging information, child items and attributes shared by those items.
