import { createGuard, defaultIpSelector } from 'internetdata-next';
import { NextResponse, type NextRequest } from 'next/server';

import { isAllowed } from './lib/config.ts';
import { RECORD_HEADER, headerValue, visitorRecord } from './lib/record.ts';
import { refusal } from './lib/refusal.ts';
import { judge } from './lib/rules.ts';
import { client, settings, warn } from './lib/visitor.ts';

// Pages and API routes, never a static file: a visitor refused the page gets nothing from its images.
export const config = {
    matcher: ['/((?!_next/static|_next/image|.*\\.(?:avif|css|gif|ico|jpe?g|js|map|mp4|otf|png|svg|ttf|txt|webm|webp|woff2?|xml)$).*)'],
};

const guard = client === undefined || settings === undefined
    ? undefined
    : createGuard({ client: client, timeoutMs: settings.timeoutMs, retries: 0 });

export async function proxy(request: NextRequest): Promise<NextResponse> {
    // Any copy of the header a visitor sent goes first, which is what lets your app trust it.
    const headers = new Headers(request.headers);
    headers.delete(RECORD_HEADER);
    try {
        const refused = await check(request, headers);
        if (refused !== undefined) {
            return refused;
        }
    } catch (err) {
        // A failure of our own never takes your site down.
        console.error('[internetdata] letting a request through after an error:', err);
    }
    return NextResponse.next({ request: { headers: headers } });
}

// The refusal of a visitor your rules match. For any other, the record goes on the request's headers.
async function check(request: NextRequest, headers: Headers): Promise<NextResponse | undefined> {
    const path = request.nextUrl.pathname;
    if (guard === undefined || settings === undefined || isAllowed(settings, defaultIpSelector(request), path)) {
        return undefined;
    }
    const lookup = await guard(request);
    if (lookup === undefined) {
        return undefined;
    }
    const verdict = judge(lookup, settings, warn);
    if (verdict.matched) {
        console.log(JSON.stringify({
            internetdata: settings.action, ip: lookup.ip, signals: verdict.signals, path: path,
        }));
        if (settings.action === 'block') {
            const refused = refusal(request.headers.get('accept'), lookup.ip, verdict.signals, settings.blockMessage);
            return new NextResponse(refused.body, refused);
        }
    }
    if (settings.forward) {
        headers.set(RECORD_HEADER, headerValue(visitorRecord(lookup, verdict)));
    }
    return undefined;
}
