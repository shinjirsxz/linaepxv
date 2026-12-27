import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { isBypassPath, isMaintenance, msUntilOnline } from "./lib/maintenance";
import { renderMaintenancePage } from "./lib/maintenance-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Maintenance otomatis 00.00-01.00 WIB (lihat src/lib/maintenance.ts)
    const now = Date.now();
    if (isMaintenance(now)) {
      const { pathname } = new URL(request.url);
      if (!isBypassPath(pathname)) {
        const retryAfter = String(Math.ceil(msUntilOnline(now) / 1000));
        const headers = { "retry-after": retryAfter, "cache-control": "no-store" };
        // API dan server function dijawab JSON, halaman biasa dijawab HTML
        if (pathname.startsWith("/api/") || pathname.startsWith("/_serverFn")) {
          return Response.json({ ok: false, error: "Sedang maintenance" }, { status: 503, headers });
        }
        return new Response(renderMaintenancePage(now), {
          status: 503,
          headers: { ...headers, "content-type": "text/html; charset=utf-8" },
        });
      }
    }

    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
