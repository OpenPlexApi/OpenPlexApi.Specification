# Changelog

## 0.3.1

### Fixed

- Corrected the PMS subtitle stream `score` contract to allow either a JSON number or a numeric string. Existing numeric values remain valid; the score's scale is not established, so clients must not assume a range or convert its meaning based on a scale.
