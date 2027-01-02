import { InternetDataError } from '@internetdata/internetdata';
import type { Lookup } from '@internetdata/internetdata/middleware';

import { createClient, onceEach, reconnecting, resting } from './client.ts';
import { parseSettings } from './config.ts';
import { visitorRecord, type VisitorRecord } from './record.ts';
import { judge } from './rules.ts';

export { readVisitor } from './record.ts';

const USER_AGENT = 'internetdata-vercel/1.0.17';

export const warn = onceEach((message) => console.warn(message));

const parsed = parseSettings(process.env);

/**
 * What is wrong with the environment variables, each opening with the variable's name. No one is checked until it's empty.
 * It repeats what a variable holds, which can be a key pasted into the wrong one, so it's for the log and never a page.
 */
export const problems = parsed.ok ? [] : parsed.problems;
export const settings = parsed.ok ? parsed.settings : undefined;
export const client = settings === undefined
    ? undefined
    : createClient(settings, USER_AGENT, 10_000, resting(reconnecting(fetch)));

if (problems.length > 0) {
    warn(`checking no one until these are fixed: ${problems.join('; ')}`);
}

/** Look up any address and judge it by your rules, as the proxy does a visitor's. */
export async function lookUp(ip: string): Promise<VisitorRecord | undefined> {
    if (client === undefined || settings === undefined) {
        return undefined;
    }
    let lookup: Lookup;
    try {
        lookup = { ip: ip, result: await client.lookup(ip), blocked: false };
    } catch (err) {
        const error = err instanceof InternetDataError ? err : new InternetDataError('network', String(err));
        warn(`a lookup failed (${error.kind}): ${error.message}`);
        lookup = { ip: ip, error: error, blocked: false };
    }
    return visitorRecord(lookup, judge(lookup, settings, warn));
}
