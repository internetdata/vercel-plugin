# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 1.0.1 - 2026-12-24

### Fixes

- Never refuse a visitor on iCloud Private Relay, WARP or a company gateway as a proxy: `relay` alone decides about them ([`3ad8b18`](https://github.com/internetdata/vercel-plugin/commit/3ad8b1828ec5e5b5909b80b283635a859bf86038))
- Log a failed lookup and a refused key once a minute, rather than once ([`3ad8b18`](https://github.com/internetdata/vercel-plugin/commit/3ad8b1828ec5e5b5909b80b283635a859bf86038))

## 1.0.0 - 2026-12-23

### Features

- Look up every visitor in a Next.js app's proxy, and refuse the ones your rules match ([`f355660`](https://github.com/internetdata/vercel-plugin/commit/f3556601f7955398d423906eac1efcad46254886))
