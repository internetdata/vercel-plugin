# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 1.0.18 - 2027-01-02

### Fixes

- Take `s.r.l`, `s.p.a` or `b.v` in lowercase behind a company's name in `BLOCK_COMPANIES`, as in `Example Hosting, s.r.l`. It was refused as a wrong setting, and then every visitor got in ([`be37631`](https://github.com/internetdata/vercel-plugin/commit/be376314203fef47dd39635aa6d5a5295935089f))
- Check the visitor at more spellings of a path out of `/assets`, such as `/assets/img..%E9/admin` and `/assets/img..%00x` ([`1384652`](https://github.com/internetdata/vercel-plugin/commit/1384652b756e5fe82b7ef8a9be6ec4b7a0fd74d5))

## 1.0.17 - 2027-01-02

### Fixes

- Check the visitor at a path such as `/assets../admin` when `/assets` is allowed. A server that puts a folder in the prefix's place could open a folder beside it with no check ([`8fbf7b6`](https://github.com/internetdata/vercel-plugin/commit/8fbf7b6e39e513cb52d6254c6e4472cfe8c8c63a), [`d96f959`](https://github.com/internetdata/vercel-plugin/commit/d96f959b028e0f65cabe647ef2628061d7511c9f))
- After an allowed prefix that ends in a dot, check the visitor where a server could stop reading the path behind a space or a stray byte too ([`8fbf7b6`](https://github.com/internetdata/vercel-plugin/commit/8fbf7b6e39e513cb52d6254c6e4472cfe8c8c63a))

## 1.0.16 - 2027-01-01

### Fixes

- Check the visitor when an allowed prefix ends in a dot and the server can stop reading the path there. ([`be31d58`](https://github.com/internetdata/vercel-plugin/commit/be31d5867ca8ed753d29c635a30ceb5c88b3c23b))
- File names that start with a dot and a space still match, even with a percent sign in the name ([`46c6a7a`](https://github.com/internetdata/vercel-plugin/commit/46c6a7aa3fcae6605c083190ea0cab06e9a276f0))

## 1.0.15 - 2026-12-31

### Fixes

- Check visitors when the server can strip an allowed prefix using `X-Script-Name` ([`36a1daa`](https://github.com/internetdata/vercel-plugin/commit/36a1daaca6bf21b071ba1a6b19ffd7c020a50a65))
- Check the last part of an allowed prefix for a dot even when it is encoded, without looking up ordinary files deeper in that folder ([`36a1daa`](https://github.com/internetdata/vercel-plugin/commit/36a1daaca6bf21b071ba1a6b19ffd7c020a50a65))

## 1.0.14 - 2026-12-31

### Fixes

- Check the visitor when a header can send a request for an allowed path to a different page. An address you allowed still gets through ([`f72ed10`](https://github.com/internetdata/vercel-plugin/commit/f72ed10cdb776920bb008d474fe45e874c362fc4))
- Check more paths that can leave an allowed directory and leave file names with a dot beside an emoji alone ([`f72ed10`](https://github.com/internetdata/vercel-plugin/commit/f72ed10cdb776920bb008d474fe45e874c362fc4))

## 1.0.13 - 2026-12-31

### Fixes

- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/.%C2.%E9admin` and `/webhooks/%c0%ae%c0%ae%c0%c0admin` ([`bad2b72`](https://github.com/internetdata/vercel-plugin/commit/bad2b72bfdf58821c37b6f4959b44ae722d02adb), [`b5c1134`](https://github.com/internetdata/vercel-plugin/commit/b5c11346216b8a8d6b076cd06e3a368b3aa73f22))
- Leave names such as `%8A.%8A.%8Akoda.pdf` alone under `ALLOW_PATHS`, where every initial is an accent in an old encoding ([`bad2b72`](https://github.com/internetdata/vercel-plugin/commit/bad2b72bfdf58821c37b6f4959b44ae722d02adb))

## 1.0.12 - 2026-12-30

### Fixes

- Check a visitor whose path under `ALLOW_PATHS` is more than some 100,000 characters long. The check failed on one, so whoever sent it got in ([`d556033`](https://github.com/internetdata/vercel-plugin/commit/d55603323acae247d4ed412bd92de4d5b37d762e))
- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/%u00c0%ud841%u00ae%u00c0%ud841%u00ae/admin`, and `/files/..%00x` where the allowed path is `/files/.` ([`d556033`](https://github.com/internetdata/vercel-plugin/commit/d55603323acae247d4ed412bd92de4d5b37d762e), [`4b2003a`](https://github.com/internetdata/vercel-plugin/commit/4b2003a30fb57cebc7aa78abfc3e6ff28e24efc2))
- Leave names such as `%C9.%C9.%C9tude.pdf` alone under `ALLOW_PATHS`, where every initial is an accent in an old encoding ([`d556033`](https://github.com/internetdata/vercel-plugin/commit/d55603323acae247d4ed412bd92de4d5b37d762e))
- Stop saying to write the `@` in an `INTERNETDATA_BASE_URL` as `%40`. Where a password holds a slash, that sent your key to another host ([`d556033`](https://github.com/internetdata/vercel-plugin/commit/d55603323acae247d4ed412bd92de4d5b37d762e))
- Take the InternetData library's 3.11.0, which recognizes more crawlers. It refuses every `INTERNETDATA_BASE_URL` with an `@` past its host, so one with an `@` in its path is a wrong setting now ([`d556033`](https://github.com/internetdata/vercel-plugin/commit/d55603323acae247d4ed412bd92de4d5b37d762e))

## 1.0.11 - 2026-12-29

### Fixes

- Read any path under `ALLOW_PATHS` in milliseconds. One request with a crafted path could keep the function busy until the platform stopped it ([`b03fa5d`](https://github.com/internetdata/vercel-plugin/commit/b03fa5d2262d9002f5c0f00ce45baf2c4d1b518e), [`9640fa1`](https://github.com/internetdata/vercel-plugin/commit/9640fa1cfb5c1013f74ce0433e36e405edbd25fe))
- Leave long ordinary paths alone under `ALLOW_PATHS`. One past 4096 characters was looked up, such as a signed token, and its visitor could be refused ([`b03fa5d`](https://github.com/internetdata/vercel-plugin/commit/b03fa5d2262d9002f5c0f00ce45baf2c4d1b518e), [`9640fa1`](https://github.com/internetdata/vercel-plugin/commit/9640fa1cfb5c1013f74ce0433e36e405edbd25fe))
- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/%c0%c0%ae%c0%c0%ae/admin` ([`b03fa5d`](https://github.com/internetdata/vercel-plugin/commit/b03fa5d2262d9002f5c0f00ce45baf2c4d1b518e), [`9640fa1`](https://github.com/internetdata/vercel-plugin/commit/9640fa1cfb5c1013f74ce0433e36e405edbd25fe))
- Take an `INTERNETDATA_BASE_URL` with an `@` in its path wherever the InternetData library takes it. 1.0.10 called every one a wrong setting, and then checked nobody ([`9640fa1`](https://github.com/internetdata/vercel-plugin/commit/9640fa1cfb5c1013f74ce0433e36e405edbd25fe))
- Take `s.as, example.com; example.net` in `BLOCK_COMPANIES` as the three domains it names ([`9640fa1`](https://github.com/internetdata/vercel-plugin/commit/9640fa1cfb5c1013f74ce0433e36e405edbd25fe))

## 1.0.10 - 2026-12-29

### Fixes

- Leave ordinary file names alone under `ALLOW_PATHS`. One with a full-width sign, a percent sign or an accent in an old encoding, such as `50％.pdf`, was looked up, and its visitor could be refused ([`f8b0cce`](https://github.com/internetdata/vercel-plugin/commit/f8b0ccec09e8c009844646359735c0a3ce985cd8), [`da783e1`](https://github.com/internetdata/vercel-plugin/commit/da783e1ee1c2f13f0aff7217a69347c020d8eb8c), [`99c8eea`](https://github.com/internetdata/vercel-plugin/commit/99c8eea70ea99604cfe791a0c9ac4047532996a3))
- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/%ef%b8%b0/admin`, and any that is too long or too tangled to read through ([`f8b0cce`](https://github.com/internetdata/vercel-plugin/commit/f8b0ccec09e8c009844646359735c0a3ce985cd8), [`da783e1`](https://github.com/internetdata/vercel-plugin/commit/da783e1ee1c2f13f0aff7217a69347c020d8eb8c), [`99c8eea`](https://github.com/internetdata/vercel-plugin/commit/99c8eea70ea99604cfe791a0c9ac4047532996a3))
- Name an `INTERNETDATA_BASE_URL` with an `@` in its path as a wrong setting. The InternetData library refuses one from this version on, and every visitor would have been let through ([`da783e1`](https://github.com/internetdata/vercel-plugin/commit/da783e1ee1c2f13f0aff7217a69347c020d8eb8c))
- Take `Example.com, S.R.L;` as one company in `BLOCK_COMPANIES`, as the semicolon after it says ([`da783e1`](https://github.com/internetdata/vercel-plugin/commit/da783e1ee1c2f13f0aff7217a69347c020d8eb8c), [`99c8eea`](https://github.com/internetdata/vercel-plugin/commit/99c8eea70ea99604cfe791a0c9ac4047532996a3))
- Take the InternetData library's 3.10.1, which recognizes three more crawlers ([`f8b0cce`](https://github.com/internetdata/vercel-plugin/commit/f8b0ccec09e8c009844646359735c0a3ce985cd8))

## 1.0.9 - 2026-12-28

### Fixes

- Look up more paths that can step out of `ALLOW_PATHS`: ones with a dot or slash encoded twice in part (`/webhooks/..%e0%2580%25afadmin`), in broken UTF-8, or written as a look-alike such as the full-width dot. A visitor you refuse could get in with one on a server that still takes it for one ([`9e3018c`](https://github.com/internetdata/vercel-plugin/commit/9e3018c145f42bf952f1d0df90d4689273729965), [`b7a9393`](https://github.com/internetdata/vercel-plugin/commit/b7a9393ce184da33469afa882f3a6669a52e0e36), [`a8bc343`](https://github.com/internetdata/vercel-plugin/commit/a8bc3439fec368f94b8858de276767fbc0eb9eeb))
- Take a domain and a legal form with dots, such as `Example.com, S.R.L`, in `BLOCK_COMPANIES` again. It switched every check off since the last release ([`b7a9393`](https://github.com/internetdata/vercel-plugin/commit/b7a9393ce184da33469afa882f3a6669a52e0e36), [`a8bc343`](https://github.com/internetdata/vercel-plugin/commit/a8bc3439fec368f94b8858de276767fbc0eb9eeb))
- Leave `INTERNETDATA_BASE_URL` out of the log when an address with a zone, such as `fe80::1%x`, is answered as a bad request. A visitor can write one where the app runs off its platform ([`9e3018c`](https://github.com/internetdata/vercel-plugin/commit/9e3018c145f42bf952f1d0df90d4689273729965))

## 1.0.8 - 2026-12-28

### Fixes

- Look up every path that can step out of `ALLOW_PATHS`, whatever is written between or in place of its dots. `/webhooks/..%20x`, `/webhooks/%2%00e%2%00e%00x` and `/webhooks/%c0%ae%c0%ae/admin` got past, so a visitor you refuse could get in that way ([`2414757`](https://github.com/internetdata/vercel-plugin/commit/2414757a254965bb9882cc213cb8562e6789d8e5), [`4753c37`](https://github.com/internetdata/vercel-plugin/commit/4753c372cb53787a97b4c95bf89fa8219133a7e3))
- Rest the lookups for half a minute when a gateway answers three in a row with a refusal page of its own. Each visitor waited for one ([`2414757`](https://github.com/internetdata/vercel-plugin/commit/2414757a254965bb9882cc213cb8562e6789d8e5))
- Say in the log when every lookup is answered as a bad request, as with a wrong `INTERNETDATA_BASE_URL`. Nobody was checked and nothing said so ([`4753c37`](https://github.com/internetdata/vercel-plugin/commit/4753c372cb53787a97b4c95bf89fa8219133a7e3))
- Take a company that ends in a legal form with dots, such as `Example Hosting, S.R.L`, in `BLOCK_COMPANIES`. It switched every check off ([`4753c37`](https://github.com/internetdata/vercel-plugin/commit/4753c372cb53787a97b4c95bf89fa8219133a7e3))

## 1.0.7 - 2026-12-28

### Fixes

- Look up a path that steps out of `ALLOW_PATHS` in front of a `%00`, such as `/webhooks/..%00x`. A server that stops reading there takes it for `/`, and it was taken for one under `/webhooks/` ([`c8683da`](https://github.com/internetdata/vercel-plugin/commit/c8683daa49344e5d082762448736f09fea154c54), [`fb01942`](https://github.com/internetdata/vercel-plugin/commit/fb01942f6d5ccbf47cc2f5bfe0ebd0e1d4ff44f7))
- Cut a name in the `X-InternetData` header only where leaving out the rest isn't enough, and never in the middle of a character. PHP refused the whole header over half of one ([`c8683da`](https://github.com/internetdata/vercel-plugin/commit/c8683daa49344e5d082762448736f09fea154c54))
- Go on looking visitors up after one lookup is refused by a gateway's own page, where every lookup stopped for half a minute ([`fb01942`](https://github.com/internetdata/vercel-plugin/commit/fb01942f6d5ccbf47cc2f5bfe0ebd0e1d4ff44f7))
- Keep a login out of the log when it's written into `INTERNETDATA_BASE_URL` with no `https://` in front ([`fb01942`](https://github.com/internetdata/vercel-plugin/commit/fb01942f6d5ccbf47cc2f5bfe0ebd0e1d4ff44f7))
- Say in the README that `ALLOW_PATHS` leaves out your app's `basePath`. Since 1.0.6, a path written with it in front no longer matches ([`c8683da`](https://github.com/internetdata/vercel-plugin/commit/c8683daa49344e5d082762448736f09fea154c54))

## 1.0.6 - 2026-12-27

### Fixes

- Look up a path that can step out of `ALLOW_PATHS`, such as `/webhooks/..%252Fadmin`, which was taken for one under `/webhooks/`. A visitor you refuse could get in that way ([`783abc2`](https://github.com/internetdata/vercel-plugin/commit/783abc21e3273e3e2d219fce032f1c9a6dc4cd9e), [`95da696`](https://github.com/internetdata/vercel-plugin/commit/95da6967c6bb2efc46e7986cd5b8ffaa8abfbc90))
- Say in the README how an app with a `proxy.ts` of its own calls this one. Ending on a `NextResponse.next()` hands your pages a header the visitor forged ([`783abc2`](https://github.com/internetdata/vercel-plugin/commit/783abc21e3273e3e2d219fce032f1c9a6dc4cd9e))
- Name a wrong setting on the page without what it holds, which could be a key pasted into the wrong one. Your project's log has the rest ([`783abc2`](https://github.com/internetdata/vercel-plugin/commit/783abc21e3273e3e2d219fce032f1c9a6dc4cd9e))
- Ask a visitor no answer came for to try again in a minute, where `FAIL_CLOSED` showed them your `BLOCK_MESSAGE` ([`783abc2`](https://github.com/internetdata/vercel-plugin/commit/783abc21e3273e3e2d219fce032f1c9a6dc4cd9e))
- Stop holding each request for another refusal once your key is refused or your quota is used up. The API is asked again every half minute ([`783abc2`](https://github.com/internetdata/vercel-plugin/commit/783abc21e3273e3e2d219fce032f1c9a6dc4cd9e))
- Send a lookup once more when its connection had closed while the platform kept the code paused ([`783abc2`](https://github.com/internetdata/vercel-plugin/commit/783abc21e3273e3e2d219fce032f1c9a6dc4cd9e))
- Leave `/webhooks/group%2Fproject` alone with `ALLOW_PATHS=/webhooks/`, since it steps out of nothing ([`783abc2`](https://github.com/internetdata/vercel-plugin/commit/783abc21e3273e3e2d219fce032f1c9a6dc4cd9e))
- Keep the `X-InternetData` header within 7,000 characters when a name in it is very long ([`783abc2`](https://github.com/internetdata/vercel-plugin/commit/783abc21e3273e3e2d219fce032f1c9a6dc4cd9e), [`95da696`](https://github.com/internetdata/vercel-plugin/commit/95da6967c6bb2efc46e7986cd5b8ffaa8abfbc90))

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
