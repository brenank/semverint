# Change Log - semverint

<!-- This log was last generated on Sat, 19 Dec 2026 19:18:22 GMT and should not be manually modified. -->

<!-- Start content -->

## 3.0.0

Sat, 19 Dec 2026 19:18:22 GMT

### Major changes

- Encode prerelease identifier types, lengths, and boundaries in ASCII order; preserve exact decimal values and enforce maxSemverInt on every result. Recompute stored integers from their original SemVer values before comparing them with v3 results. Digit budgets must be nonnegative safe integers with a positive total output width; maxSemverInt must be a nonnegative bigint. (brenankly@gmail.com)

## 2.0.2

Thu, 15 Jan 2026 04:53:37 GMT

### Patches

- add: .js extensions to internal imports (brenankly@gmail.com)

## 2.0.1

Wed, 06 Nov 2024 17:24:51 GMT

### Patches

- fix: commonjs (brenankly@gmail.com)

## 2.0.0

Thu, 31 Oct 2024 03:35:17 GMT

### Major changes

- break: update defaults & readme (brenankly@gmail.com)

## 1.0.0

Wed, 30 Oct 2024 22:02:01 GMT

### Major changes

- initial release (brenankly@gmail.com)
