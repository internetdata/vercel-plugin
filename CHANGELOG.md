# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 1.0.5 - 2026-12-27

### Fixes

- Say in the log when `BLOCK_COMPANIES` reads names with only commas between them, such as `Example Inc, Acme Inc`, as one company. Put a semicolon between two ([`9f5b9bf`](https://github.com/internetdata/vercel-plugin/commit/9f5b9bf4a97df493b50666e680de1dcd890a905a))
- Take an `INTERNETDATA_BASE_URL` with an `@` in its path, which was refused as a login ([`b25e84b`](https://github.com/internetdata/vercel-plugin/commit/b25e84bb1f71cc26a1de0c7eec2f2d8cdf2fc95e))
- Take SDK 3.9.1, which recognizes four more crawlers ([`e15c69e`](https://github.com/internetdata/vercel-plugin/commit/e15c69e7f3db12de00c63e15f361c56155b90063))

## 1.0.4 - 2026-12-26

### Fixes

- Drop a visitor's own copy of the `X-InternetData` header when its name holds any mark a web server reads as a dash, such as `~` ([`3db49a8`](https://github.com/internetdata/vercel-plugin/commit/3db49a8a6eb91f729fa98e502f3ad4919b2e2435))
- Take SDK 3.9.0, and name an `INTERNETDATA_BASE_URL` with a login in it as a wrong setting ([`3db49a8`](https://github.com/internetdata/vercel-plugin/commit/3db49a8a6eb91f729fa98e502f3ad4919b2e2435)), ([`e567688`](https://github.com/internetdata/vercel-plugin/commit/e567688cb045d317db7d7449024420b67273ab3a))

## 1.0.3 - 2026-12-24

### Fixes

- Drop a visitor's own copy of the `X-InternetData` header when its name is spelled with a dot, which PHP reads as the same name ([`e6e2a1d`](https://github.com/internetdata/vercel-plugin/commit/e6e2a1d92a47c2aa15691053502604a699358b18))
- Stop holding each new visitor for the whole time limit in an outage where the API answers with an error page, or with headers alone ([`dd0f816`](https://github.com/internetdata/vercel-plugin/commit/dd0f816b624d60da608466938b9a2eb6f4a055cc))

## 1.0.2 - 2026-12-24

### Fixes

- Go on judging an address whose answer is kept while the API is down, rather than letting it through ([`d3b1e36`](https://github.com/internetdata/vercel-plugin/commit/d3b1e362f3698981f39f674b392a78e7a1d367a3))
- Name the visitor's address in the record and the log of a lookup that failed during an outage, and have one lookup try the API after each rest ([`d3b1e36`](https://github.com/internetdata/vercel-plugin/commit/d3b1e362f3698981f39f674b392a78e7a1d367a3))
- Say in the log that a visitor was refused, not let through, when a lookup fails under `FAIL_CLOSED` ([`d3b1e36`](https://github.com/internetdata/vercel-plugin/commit/d3b1e362f3698981f39f674b392a78e7a1d367a3))
- Take a company whose name holds a domain in `BLOCK_COMPANIES`, such as `Amazon.com, Inc.`, which stopped every check ([`d3b1e36`](https://github.com/internetdata/vercel-plugin/commit/d3b1e362f3698981f39f674b392a78e7a1d367a3))

## 1.0.1 - 2026-12-24

### Fixes

- Never refuse a visitor on iCloud Private Relay, WARP or a company gateway as a proxy: `relay` alone decides about them ([`3ad8b18`](https://github.com/internetdata/vercel-plugin/commit/3ad8b1828ec5e5b5909b80b283635a859bf86038))
- Log a failed lookup and a refused key once a minute, rather than once ([`3ad8b18`](https://github.com/internetdata/vercel-plugin/commit/3ad8b1828ec5e5b5909b80b283635a859bf86038))

## 1.0.0 - 2026-12-23

### Features

- Look up every visitor in a Next.js app's proxy, and refuse the ones your rules match ([`f355660`](https://github.com/internetdata/vercel-plugin/commit/f3556601f7955398d423906eac1efcad46254886))
