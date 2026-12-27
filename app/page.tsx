import { headers } from 'next/headers';
import Link from 'next/link';

import type { LookupResponse } from '@internetdata/internetdata';

import { SIGNALS, type Settings, type Signal } from '../lib/config.ts';
import type { VisitorRecord } from '../lib/record.ts';
import { lookUp, problems, readVisitor, settings } from '../lib/visitor.ts';

// Addresses to try your rules on, beside your own. Each costs one lookup an hour.
const SAMPLES = [
    { id: 'vpn', name: 'VPN', ip: '185.65.134.1' },
    { id: 'tor', name: 'Tor', ip: '171.25.193.25' },
    { id: 'cloud', name: 'Cloud', ip: '8.8.8.8' },
] as const;

const SIGNAL_NAMES: Record<Signal, string> = {
    vpn: 'VPN',
    tor: 'Tor',
    pubproxy: 'Public proxy',
    resproxy: 'Residential proxy',
    mobproxy: 'Mobile proxy',
    dcproxy: 'Datacenter proxy',
    ispproxy: 'ISP proxy',
    hosting: 'Hosting',
    relay: 'Privacy relay',
    smtp: 'Mail server',
};

export default async function Page({ searchParams }: { searchParams: Promise<{ visitor?: string | string[] }> }) {
    const { visitor: picked } = await searchParams;
    const sample = SAMPLES.find((s) => s.id === picked);
    const visitor = sample === undefined ? readVisitor(await headers()) : await lookUp(sample.ip);

    return (
        <main>
            <header className="intro">
                <p className="eyebrow">Next.js + InternetData</p>
                <h1>Know who’s behind every request</h1>
                <p className="lede">
                    <code>proxy.ts</code> looked this visitor up before the page rendered. Your pages and API routes
                    read the answer from a request header.
                </p>
            </header>
            <nav className="tabs" aria-label="Visitor to show">
                <Tab href="/" current={sample === undefined}>You</Tab>
                {SAMPLES.map((s) => (
                    <Tab key={s.id} href={`/?visitor=${s.id}`} current={s === sample}>{s.name}</Tab>
                ))}
            </nav>
            {problems.length > 0 ? <Problems /> : <Visitor visitor={visitor} />}
            {settings === undefined ? null : <><Usage visitor={visitor} /><Rules settings={settings} /></>}
        </main>
    );
}

function Tab({ href, current, children }: { href: string; current: boolean; children: string }) {
    return <Link href={href} scroll={false} prefetch={false} aria-current={current ? 'page' : undefined}>{children}</Link>;
}

function Visitor({ visitor }: { visitor: VisitorRecord | undefined }) {
    if (visitor === undefined) {
        return (
            <section className="card">
                <p>This request carried no record. Either <code>FORWARD</code> is <code>false</code>, or its address or path is on an allow list.</p>
            </section>
        );
    }
    const answer = visitor.result;
    return (
        <section className="card" aria-labelledby="visitor">
            <div className="summary">
                <h2 id="visitor" className="address" translate="no">{visitor.ip ?? 'Unknown address'}</h2>
                <Outcome visitor={visitor} />
            </div>
            {answer === undefined
                ? <p className="note">The lookup failed (<code>{visitor.error}</code>), so the visitor goes through unless <code>FAIL_CLOSED</code> is <code>true</code>.</p>
                : <Answer answer={answer} matched={visitor.signals} />}
            <details>
                <summary>The <code>x-internetdata</code> header</summary>
                <pre tabIndex={0}>{JSON.stringify(visitor, null, 2)}</pre>
            </details>
        </section>
    );
}

function Outcome({ visitor }: { visitor: VisitorRecord }) {
    if (!visitor.matched) {
        return <p className="outcome pass">{visitor.exempt === undefined ? 'Goes through' : 'Goes through, a verified bot'}</p>;
    }
    const refused = settings?.action === 'block';
    return <p className="outcome match">{refused ? 'Refused' : 'Logged'}: {visitor.signals.join(', ')}</p>;
}

function Answer({ answer, matched }: { answer: LookupResponse; matched: string[] }) {
    if (answer.is_bogon) {
        return <p className="note">A private address, as you get on your own machine, so there’s nothing to look up. Pick a sample visitor above.</p>;
    }
    const { location, asn, company } = answer;
    const place = [location.city, location.country_name].filter((part) => part !== undefined && part !== '').join(', ');
    return (
        <>
            <dl>
                <Fact name="Location" value={place === '' ? undefined : `${location.flag_emoji} ${place}`} />
                <Fact name="Network" value={asn.asn === 0 ? undefined : `AS${asn.asn} ${asn.name}`} />
                <Fact name="Company" value={company?.name} missing={company === undefined} />
                <Fact name="Hostname" value={answer.hostname} />
            </dl>
            <h3>Signals</h3>
            <ul className="signals">
                {SIGNALS.map((signal) => {
                    const flag = answer[`is_${signal}`];
                    const state = flag === undefined ? 'absent' : (flag ? 'yes' : 'no');
                    const words = { absent: 'not in your plan', yes: 'yes', no: 'no' }[state];
                    return (
                        <li key={signal} data-state={state} data-matched={matched.includes(signal) || undefined}>
                            {SIGNAL_NAMES[signal]}<span className="state">{words}</span>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

function Fact({ name, value, missing = false }: { name: string; value: string | undefined; missing?: boolean }) {
    const known = value !== undefined && value !== '';
    return (
        <div>
            <dt>{name}</dt>
            <dd className={known ? undefined : 'unknown'}>{known ? value : (missing ? 'Not in your plan' : 'Not known')}</dd>
        </div>
    );
}

function Usage({ visitor }: { visitor: VisitorRecord | undefined }) {
    const answer = visitor?.result;
    const lines = [
        ['visitor?.result?.location.country', answer?.location.country],
        ['visitor?.result?.asn.name', answer?.asn.name],
        ['visitor?.signals', visitor?.signals],
    ] as const;
    return (
        <section className="card" aria-labelledby="usage">
            <h2 id="usage">Read it in your app</h2>
            <pre tabIndex={0}><code>
                {'const visitor = readVisitor(await headers());\n\n'}
                {lines.map(([code, value]) => (
                    <span key={code}>{code} <span className="comment">{`// ${JSON.stringify(value)}\n`}</span></span>
                ))}
            </code></pre>
        </section>
    );
}

function Rules({ settings: rules }: { settings: Settings }) {
    const rows = [
        ['BLOCK', rules.block.join(', ')],
        ['BLOCK_COUNTRIES', rules.blockCountries.join(', ')],
        ['ALLOW_COUNTRIES', rules.allowCountries.join(', ')],
        ['BLOCK_ASNS', rules.blockAsns.map((asn) => `AS${asn}`).join(', ')],
        ['BLOCK_COMPANIES', rules.blockCompanies.join(', ')],
        ['ACTION', rules.action],
    ] as const;
    return (
        <section className="card" aria-labelledby="rules">
            <h2 id="rules">Your rules</h2>
            <p className="note">
                Set them as environment variables on your Vercel project and redeploy. With none set, no one is
                refused and every request is tagged.
            </p>
            <dl className="settings">
                {rows.map(([name, value]) => (
                    <div key={name}>
                        <dt><code translate="no">{name}</code></dt>
                        <dd className={value === '' ? 'unknown' : undefined}>{value === '' ? 'Not set' : value}</dd>
                    </div>
                ))}
            </dl>
            <p className="links">
                <a href="https://docs.internetdata.io/integrations/vercel">Every setting</a>
                <a href="https://app.internetdata.io">Your API key</a>
            </p>
        </section>
    );
}

// The names alone, since a problem's text repeats what the variable holds and anyone can open this page.
function Problems() {
    const names = problems.map((problem) => problem.split(' ', 1)[0]);
    return (
        <section className="card" aria-labelledby="problems">
            <h2 id="problems">Fix these first</h2>
            <p className="note">No one is looked up until these environment variables are right. Your project’s log says what’s wrong with each:</p>
            <ul className="problems">{names.map((name) => <li key={name}><code translate="no">{name}</code></li>)}</ul>
        </section>
    );
}
