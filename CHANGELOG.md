# Changelog

## [0.3.2](https://github.com/OpenPlexApi/OpenPlexApi.Specification/compare/v0.3.1...v0.3.2) (2026-12-11)


### Bug Fixes

* accept numeric strings in Plex audio and subtitle streams ([#3](https://github.com/OpenPlexApi/OpenPlexApi.Specification/issues/3)) ([1ceda7d](https://github.com/OpenPlexApi/OpenPlexApi.Specification/commit/1ceda7de2776e4fcd6f5065e5e4e6f4792b26026))

## 0.3.1

### Fixed

- Corrected the PMS subtitle stream `score` contract to allow either a JSON number or a numeric string. Existing numeric values remain valid; the score's scale is not established, so clients must not assume a range or convert its meaning based on a scale.
