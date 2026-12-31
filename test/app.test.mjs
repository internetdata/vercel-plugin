// The built app under `next start`, with a server standing in for the InternetData API.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { after, before, describe, test } from 'node:test';

const PAID = JSON.parse(await readFile(new URL('./fixtures/paid.json', import.meta.url), 'utf8'));
const FREE = JSON.parse(await readFile(new URL('./fixtures/free.json', import.meta.url), 'utf8'));
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

const VPN = '185.65.134.1';
const ON_FREE = '185.65.134.2';
const SLOW = '185.65.134.3';
const SPENT = '185.65.134.4';
const BROWSER = { accept: 'text/html,application/xhtml+xml' };

const seen = [];
const api = createServer((req, res) => {
    const ip = decodeURIComponent(req.url.slice(1));
    seen.push({ ip: ip, agent: req.headers['user-agent'], auth: req.headers.authorization });
    const send = (status, body) => {
        res.writeHead(status, { 'content-type': 'application/json' });
        res.end(JSON.stringify(body));
    };
    if (ip === SPENT) {
        send(429, { rc: 'QUOTA_EXCEEDED' });
    } else if (ip === SLOW) {
        setTimeout(() => send(200, { ...PAID, ip: ip }), 3000).unref();
    } else {
        send(200, { ...(ip === ON_FREE ? FREE : PAID), ip: ip });
    }
});

const apps = [];

before(async () => {
    api.listen(0, '127.0.0.1');
    await once(api, 'listening');
});

after(() => {
    apps.forEach((app) => app.kill());
    api.close();
    api.closeAllConnections();
});

async function start(env) {
    const port = 3100 + apps.length;
    const app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'], {
        env: {
            PATH: process.env.PATH, NEXT_TELEMETRY_DISABLED: '1', INTERNETDATA_API_KEY: 'test-key', TIMEOUT_MS: '500',
            INTERNETDATA_BASE_URL: `http://127.0.0.1:${api.address().port}`, ...env,
        },
    });
    apps.push(app);
    let log = '';
    for (const stream of [app.stdout, app.stderr]) {
        stream.setEncoding('utf8').on('data', (text) => {
            log += text;
        });
    }
    for (let i = 0; i < 100 && !log.includes('Ready in'); i++) {
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.match(log, /Ready in/, log);
    return {
        get: (path, ip, headers = {}) => fetch(`http://127.0.0.1:${port}${path}`, {
            headers: { 'x-forwarded-for': ip, ...headers }, redirect: 'manual',
        }),
        log: () => log,
    };
}

describe('with no rules', () => {
    let app;
    before(async () => {
        app = await start({});
    });

    test('every request carries its visitor, whatever header the visitor sent', async () => {
        const res = await app.get('/api/visitor', VPN, { 'x-internetdata': '{"matched":false,"signals":["forged"]}' });
        const visitor = await res.json();
        assert.equal(res.status, 200);
        assert.deepEqual([visitor.ip, visitor.matched, visitor.signals], [VPN, false, []]);
        assert.deepEqual(visitor.result, PAID);
        const sent = seen.find((call) => call.ip === VPN);
        assert.equal(sent.auth, 'Bearer test-key');
        assert.match(sent.agent, new RegExp(`^internetdata-vercel/${version.replaceAll('.', '\\.')} internetdata`));
    });

    test('an address is looked up once', async () => {
        const count = () => seen.filter((call) => call.ip === '185.65.134.9').length;
        await app.get('/api/visitor', '185.65.134.9');
        await app.get('/', '185.65.134.9');
        assert.equal(count(), 1);
    });

    test('Next.js\'s own files are no lookup', async () => {
        const [chunk] = /\/_next\/static\/[^"]+/.exec(await (await app.get('/', VPN, BROWSER)).text());
        assert.equal((await app.get(chunk, '185.65.134.10')).status, 200);
        assert.equal(seen.some((call) => call.ip === '185.65.134.10'), false);
    });

    test('the page shows the visitor, and a sample one', async () => {
        const html = await (await app.get('/', VPN, BROWSER)).text();
        assert.match(html, /Amsterdam, The Netherlands/);
        assert.match(html, /AS39351 31173 Services AB/);
        assert.match(html, /Goes through/);
        assert.match(await (await app.get('/?visitor=tor', VPN, BROWSER)).text(), /171\.25\.193\.25/);
    });

    test('a lookup that fails lets the visitor through and says why', async () => {
        for (const [ip, error] of [[SLOW, 'network'], [SPENT, 'quota_exceeded']]) {
            const res = await app.get('/api/visitor', ip);
            const visitor = await res.json();
            assert.deepEqual([res.status, visitor.ip, visitor.matched, visitor.error], [200, ip, false, error]);
        }
        assert.match(app.log(), /raised quota_exceeded/);
    });
});

describe('with rules', () => {
    let app;
    before(async () => {
        app = await start({
            BLOCK: 'vpn', ALLOW_IPS: '185.65.134.20', ALLOW_PATHS: '/api/health', BLOCK_COUNTRIES: 'CU',
        });
    });

    test('a match is refused before the app runs, in the visitor\'s own format', async () => {
        const page = await app.get('/', VPN, BROWSER);
        assert.deepEqual([page.status, page.headers.get('cache-control')], [403, 'no-store']);
        assert.match(await page.text(), /through a VPN/);
        const call = await app.get('/api/visitor', VPN);
        assert.deepEqual([call.status, await call.json()], [403, { error: 'access denied' }]);
        assert.match(app.log(), /"internetdata":"block","ip":"185\.65\.134\.1","signals":\["vpn"\]/);
        for (const path of ['/icon.svg', '/blog/a.png', '/api/visitor/x.css']) {
            assert.equal((await app.get(path, VPN)).status, 403, `${path} only looks like a file`);
        }
    });

    test('a rule the plan can\'t answer matches no one and is logged once', async () => {
        for (let i = 0; i < 3; i++) {
            assert.equal((await app.get(`/?${i}`, ON_FREE)).status, 200);
        }
        assert.equal(app.log().split('BLOCK names vpn, but your plan').length - 1, 1);
    });

    test('an allowed address or path is not looked up', async () => {
        const res = await app.get('/api/visitor', '185.65.134.20', { 'x-internetdata': '{}' });
        assert.deepEqual([res.status, await res.json()], [200, null]);
        assert.equal((await app.get('/api/health', '185.65.134.21')).status, 404);
        assert.equal((await app.get('/api/health', VPN, { 'X-Original-URL': '/status' })).status, 403);
        assert.equal(seen.some((call) => ['185.65.134.20', '185.65.134.21'].includes(call.ip)), false);
    });
});

test('ACTION=log tags a match and lets it through', async () => {
    const app = await start({ BLOCK_ASNS: 'AS39351', ACTION: 'log' });
    const res = await app.get('/api/visitor', ON_FREE);
    const visitor = await res.json();
    assert.deepEqual([res.status, visitor.matched, visitor.signals], [200, true, ['asn']]);
});

test('a setting that is wrong checks no one, and the page names it', async () => {
    const app = await start({ BLOCK: 'proxies', INTERNETDATA_API_KEY: '' });
    const res = await app.get('/', '185.65.134.30', BROWSER);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /INTERNETDATA_API_KEY/);
    assert.doesNotMatch(html, /proxies&quot;|is not set/, 'what a variable holds is no visitor\'s to read');
    assert.match(app.log(), /INTERNETDATA_API_KEY is not set; BLOCK names "proxies"/);
    assert.equal(seen.some((call) => call.ip === '185.65.134.30'), false);
});
