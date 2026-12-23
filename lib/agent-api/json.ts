/** Private, uncacheable JSON responses for the agent API. No database access. */
export const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  Vary: 'Authorization',
};

export function agentJson(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: privateHeaders });
}
