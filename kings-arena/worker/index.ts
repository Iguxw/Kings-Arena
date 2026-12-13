import {secureResponse} from '../lib/request-security';
import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    // Local-only standalone demo mode. Keep this opt-in in the ignored .dev.vars
    // file; every visitor to a public tunnel is treated as the same organizer.
    if ((env as any).PUBLIC_DEMO_MODE === "true") {
      const headers = new Headers(request.headers);
      if (!headers.has("oai-authenticated-user-id")) {
        headers.set("oai-authenticated-user-id", "local_public_demo");
        headers.set("oai-authenticated-user-email", "local-demo@example.invalid");
        headers.set("oai-authenticated-user-full-name", "Organizador da demonstração");
      }
      request = new Request(request, { headers });
    }

    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    return secureResponse(await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx)),new URL(request.url).pathname);
  },
};

export default worker;
