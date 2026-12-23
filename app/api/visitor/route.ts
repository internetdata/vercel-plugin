import { readVisitor } from '../../../lib/visitor.ts';

/** The visitor behind this request, as the proxy found them. */
export function GET(request: Request): Response {
    return Response.json(readVisitor(request.headers) ?? null, { headers: { 'cache-control': 'no-store' } });
}
