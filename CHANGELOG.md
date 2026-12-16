# Changelog

## [1.0.2](https://github.com/OpenPlexApi/OpenPlexApi.Specification/compare/v1.0.1...v1.0.2) (2026-12-16)


### Bug Fixes

* **spec:** accept the quoted -1 sentinel for useOriginalTitle ([#8](https://github.com/OpenPlexApi/OpenPlexApi.Specification/issues/8)) ([6afe4e6](https://github.com/OpenPlexApi/OpenPlexApi.Specification/commit/6afe4e685c68d4be408bc805841cf148f34bceab))

## [1.0.1](https://github.com/OpenPlexApi/OpenPlexApi.Specification/compare/v1.0.0...v1.0.1) (2026-12-16)


### Bug Fixes

* **spec:** accept Plex playback IDs, optional resource flags and library visibility code 2 ([#6](https://github.com/OpenPlexApi/OpenPlexApi.Specification/issues/6)) ([c53c984](https://github.com/OpenPlexApi/OpenPlexApi.Specification/commit/c53c984caf24dd597dc8eae59839dc47523cee05))

## [1.0.0](https://github.com/OpenPlexApi/OpenPlexApi.Specification/compare/v0.3.2...v1.0.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* **pms:** section search requires type. Selected metadata can omit previously required nested IDs and tags, and deepAnalysisVersion can be a digit string.

### Features

* **pms:** document library filters and validate observed responses ([a085005](https://github.com/OpenPlexApi/OpenPlexApi.Specification/commit/a085005dc8db451f63a5da275e5ab764b74d451f))


### Bug Fixes

* **pms:** use int64 format for mediaId and partId path parameters ([8567ffc](https://github.com/OpenPlexApi/OpenPlexApi.Specification/commit/8567ffc09ee68933572fb7ccd58ec43f09396ca2))

## [0.3.2](https://github.com/OpenPlexApi/OpenPlexApi.Specification/compare/v0.3.1...v0.3.2) (2026-12-11)


### Bug Fixes

* accept numeric strings in Plex audio and subtitle streams ([#3](https://github.com/OpenPlexApi/OpenPlexApi.Specification/issues/3)) ([1ceda7d](https://github.com/OpenPlexApi/OpenPlexApi.Specification/commit/1ceda7de2776e4fcd6f5065e5e4e6f4792b26026))

## 0.3.1

### Fixed

- Corrected the PMS subtitle stream `score` contract to allow either a JSON number or a numeric string. Existing numeric values remain valid; the score's scale is not established, so clients must not assume a range or convert its meaning based on a scale.
