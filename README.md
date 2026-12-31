# [<img src="https://s3.internetdata.io/internetdata-public/brand/mark.svg" alt="InternetData" height="28"/>](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=vercel-plugin) InternetData Vercel Template

[![release](https://img.shields.io/github/v/release/internetdata/vercel-plugin)](CHANGELOG.md)
[![license](https://img.shields.io/github/license/internetdata/vercel-plugin)](LICENSE)

The official [InternetData](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=vercel-plugin) template for Vercel: a Next.js app that looks up every visitor in its proxy, before a page renders, and hands your pages and API routes who's behind the request. It can refuse visitors by country, network, company, or whether they come through a VPN, a proxy or Tor.

![The template's page for a visitor on a VPN in Amsterdam, with their network, company and signals](https://raw.githubusercontent.com/internetdata/vercel-plugin/main/assets/screenshot.png)

## Getting Started

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Finternetdata%2Fvercel-plugin&env=INTERNETDATA_API_KEY&envDescription=Your%20InternetData%20API%20key%3A%20free%2C%20with%20no%20card&envLink=https%3A%2F%2Fapp.internetdata.io&project-name=internetdata&repository-name=internetdata-vercel)

1. Create a free API key, with no card, in the [InternetData console](https://app.internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=vercel-plugin).
2. Click **Deploy with Vercel** above. Vercel copies this repository into your Git account, asks for the key and deploys the app.
3. Open the deployment. Its page shows what the lookup says about you, and about a VPN, a Tor node and a cloud server.
4. Replace `app/page.tsx` with your own, and keep `proxy.ts` and `lib/`.

To add it to an app you already have, copy `proxy.ts` and `lib/` beside its `app` folder, which some projects keep in `src/`, and run `npm install @internetdata/internetdata internetdata-next zod`. Set `resolveJsonModule` and `allowImportingTsExtensions` to `true` in `tsconfig.json`. If your app has a `proxy.ts` of its own, save this one as `visitor-proxy.ts`, copy its `matcher` into yours, import its `proxy` as `visitorProxy`, and end yours with `return visitorProxy(request)`. A `NextResponse.next()` of your own there would hand your pages an `x-internetdata` header the visitor forged.

## Read the visitor

`readVisitor` gives a Server Component or a Route Handler what the proxy found:

```tsx
import { headers } from 'next/headers';
import { readVisitor } from '../lib/visitor.ts';

export default async function Page() {
    const visitor = readVisitor(await headers());
    return <p>Prices in {visitor?.result?.location.currency_code ?? 'USD'}</p>;
}
```

It travels on the `x-internetdata` request header as JSON. The proxy deletes any copy a visitor sends, so your app can trust it.

```json
{"ip":"185.65.134.1","matched":true,"signals":["vpn"],"result":{"ip":"185.65.134.1","is_vpn":true,"location":{"country":"NL","city":"Amsterdam"},"asn":{"asn":39351,"name":"31173 Services AB"}}}
```

`result` is the API's answer with the fields your plan includes, and a field it doesn't include is absent, never `false`. `matched` says whether the visitor matched your rules, and `signals` which ones. `exempt` is `verified-bot` for a crawler let through, and `error` says why a lookup failed.

## Settings

Out of the box no one is refused. Set these as environment variables on your Vercel project, under **Settings** > **Environment Variables**, then redeploy. Locally, copy `.env.example` to `.env.local`.

| Variable | Default | What it does |
| --- | --- | --- |
| `INTERNETDATA_API_KEY` | | Your API key |
| `BLOCK` | | Signals to act on, from the table below, separated by commas |
| `BLOCK_COUNTRIES` | | Countries to act on, as two-letter codes, such as `CU, IR, KP` |
| `ALLOW_COUNTRIES` | | The only countries to let through; set this or `BLOCK_COUNTRIES` |
| `BLOCK_ASNS` | | Networks to act on by AS number, such as `AS9009, AS14061` |
| `BLOCK_COMPANIES` | | Companies to act on by domain or full name, separated by semicolons, such as `example.com; Example Hosting, Inc.` |
| `ACTION` | `block` | `block` answers a visitor who matches with a `403`; `log` lets them through marked |
| `ALLOW_IPS` | | Addresses and ranges never looked up, such as `203.0.113.7, 2001:db8::/32` |
| `ALLOW_PATHS` | | Skip lookups for paths starting with one of these prefixes, such as `/webhooks/, /api/health`. A path that can lead outside the prefix, or a request with `X-Original-URL`, `X-Rewrite-URL`, `X-Script-Name`, `SCRIPT_NAME` or `PATH_INFO`, still gets checked unless the address is in `ALLOW_IPS` |
| `BLOCK_MESSAGE` | | The sentence a refused visitor reads, in place of one naming what was found |
| `FAIL_CLOSED` | `false` | `true` refuses visitors while the API can't be reached, and asks them to try again in a minute |
| `FORWARD` | `true` | Whether the answer reaches your app |
| `TIMEOUT_MS` | `2500` | How long a lookup may hold a request before the visitor is let through |
| `CACHE_TTL` | `3600` | How long an answer is kept, in seconds |

## Signals

| Signal | Matches | Answered on |
| --- | --- | --- |
| `tor` | Any Tor node | a free key |
| `relay` | iCloud Private Relay and company web gateways, mostly ordinary people | a free key |
| `vpn` | Commercial and self-hosted VPN servers | a paid plan |
| `pubproxy` | Open proxies anyone can connect through | a paid plan that includes it |
| `resproxy` | Home connections rented out as proxies | a paid plan that includes it |
| `mobproxy` | Phone connections rented out as proxies | a paid plan that includes it |
| `dcproxy` | Proxies running in datacenters | a paid plan that includes it |
| `ispproxy` | Datacenter proxies on an internet provider's address space | a paid plan that includes it |
| `hosting` | Servers at hosting and cloud providers | a paid plan |
| `smtp` | Addresses that run a mail server | a paid plan that includes it |

Country and network rules work on a free key, and company rules on a paid plan that includes the company, at the volume you need. The [pricing page](https://internetdata.io/pricing?utm_source=readme&utm_medium=referral&utm_campaign=vercel-plugin) says which plan answers what. A rule on something your plan doesn't answer never matches, and the proxy logs that once.

A crawler whose operator vouches for its address, such as Googlebot, is never refused, where your plan answers `bot`. Without that, let the ranges your search engines publish through with `ALLOW_IPS` before you act on `hosting` or let in only some countries. The log reminds you once. A privacy relay is judged as a relay alone, even where it runs on a hosting network or its address is also seen in a proxy pool.

## Costs and failures

Each instance of the proxy keeps an address's answer for an hour, and Next.js's own static files are never looked up. A file in `public/` is, since a path that looks like a file can be a page of yours: name its folder in `ALLOW_PATHS` to leave it alone. If the API doesn't answer within `TIMEOUT_MS`, or your quota is used up, the visitor goes through and the header says why, unless `FAIL_CLOSED` is `true`. After a refused key or a used-up quota, the API is asked again every half minute. A setting that's wrong stops the proxy checking anyone until it's fixed: the template's page names it, and your project's log says what's wrong with it.

## What it sends

The visitor's IP address, with your API key, to `https://api.internetdata.io`. Nothing else about the visitor leaves your app.

## Development

`npm install`, then `npm run dev`. Your own address is a private one there, so nothing is looked up: pick a sample visitor on the page. `npm test` builds the app and runs it against a stand-in for the API.

## Other Libraries

There are official InternetData client libraries available for many languages including PHP, Python, Go, Java, and Ruby. See our GitHub at https://github.com/internetdata for more.

## About InternetData

Geolocation, anonymity, ownership, network, service and domain data for any IP address, AS or domain, by API or as databases you download.

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://s3.internetdata.io/internetdata-public/brand/logo-dark.svg"><img src="https://s3.internetdata.io/internetdata-public/brand/logo.svg" alt="InternetData" height="40"/></picture>](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=vercel-plugin)

## License

This project is licensed under the [MIT License](LICENSE).
