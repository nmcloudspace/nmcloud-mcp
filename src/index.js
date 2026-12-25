#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const API_BASE = (process.env.NMCLOUD_API_BASE || "https://api.nmcloud.space").replace(/\/+$/, "");
const TOKEN = (process.env.NMCLOUD_AGENT_TOKEN || "").trim();
const AUTH_SLUGS = new Set(["agent-guide", "api-agent"]);

async function apiRequest(path, { data, auth = false, method = "GET", lang } = {}) {
  const url = new URL(API_BASE + path);
  if (method === "GET" && data !== undefined) {
    url.searchParams.set("data", JSON.stringify(data));
  }
  const headers = {
    Accept: "application/json",
    "Accept-Language": lang === "zh" ? "zh" : "en",
  };
  if (auth) {
    if (!TOKEN) {
      throw new Error(
        "NMCLOUD_AGENT_TOKEN is not set. Ask the user before creating or using an account token."
      );
    }
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  const res = await fetch(url, {
    method,
    headers,
    ...(method === "POST" ? { body: JSON.stringify(data ?? {}) } : {}),
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(`NMCloud API returned non-JSON (HTTP ${res.status})`);
  }
  if (!res.ok) {
    throw new Error(`NMCloud API HTTP ${res.status}: ${body?.message || body?.data || "request failed"}`);
  }
  if (body.result !== 0) {
    const detail = typeof body.data === "string" ? body.data : JSON.stringify(body.data);
    throw new Error(`NMCloud API error ${body.result}: ${detail}`);
  }
  return body.data;
}

function textResult(data) {
  return {
    content: [
      {
        type: "text",
        text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

function tool(handler) {
  return async (args) => {
    try {
      return textResult(await handler(args));
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error instanceof Error ? error.message : String(error)}` }],
        isError: true,
      };
    }
  };
}

const langSchema = z.enum(["en", "zh"]).optional().describe("Language: en or zh (default: en)");

const server = new McpServer({
  name: "nmcloud-mcp",
  version: "1.0.0",
});

server.registerTool(
  "nmcloud_get_content_catalog",
  {
    title: "Get NMCloud documentation catalog",
    description:
      "Read the NMCloud public documentation catalog (slugs, titles, visibility, canonical URLs, version). Read docs before acting.",
    inputSchema: { lang: langSchema },
  },
  tool(async ({ lang }) => apiRequest("/ano/content/catalog", { data: { lang: lang || "en" }, lang }))
);

server.registerTool(
  "nmcloud_get_content_doc",
  {
    title: "Get NMCloud documentation",
    description:
      "Read an NMCloud document by slug (user-guide, help-faq, agent-policy, agent-overview, api-user, agent-guide, api-agent). Auth docs require NMCLOUD_AGENT_TOKEN.",
    inputSchema: {
      slug: z.string().min(1).describe("Document slug"),
      lang: langSchema,
    },
  },
  tool(async ({ slug, lang }) => {
    const auth = AUTH_SLUGS.has(slug);
    return apiRequest(auth ? "/content/doc" : "/ano/content/doc", {
      data: { slug, lang: lang || "en" },
      auth,
      lang,
    });
  })
);

server.registerTool(
  "nmcloud_get_pricing",
  {
    title: "Get NMCloud VPN pricing",
    description:
      "Read public NMCloud VPN plan pricing (USDT ERC20 only). Prices are millidollars (1 USD = 1000).",
    inputSchema: {},
  },
  tool(async () => apiRequest("/ano/pricing", { data: {} }))
);

server.registerTool(
  "nmcloud_get_trial_status",
  {
    title: "Get NMCloud trial package status",
    description:
      "Read the authenticated NMCloud account's $1 3-day trial package availability, limits, quota and ineligibility reason using NMCLOUD_AGENT_TOKEN. The trial SKU is standalone (3 days / 10GB total / US, JP, SG, DE / USDT ERC20 only). Read-only; does not create orders or pay.",
    inputSchema: {},
  },
  tool(async () => apiRequest("/trial/status", { data: {}, auth: true }))
);

server.registerTool(
  "nmcloud_list_skus",
  {
    title: "List NMCloud products",
    description:
      "List current NMCloud SKUs/products using NMCLOUD_AGENT_TOKEN. Read-only; ask the user before orders or payments.",
    inputSchema: {},
  },
  tool(async () => apiRequest("/skus/list", { data: {}, auth: true }))
);

server.registerTool(
  "nmcloud_get_account",
  {
    title: "Get NMCloud account",
    description:
      "Read the current NMCloud account profile, role, balances and payment capabilities using NMCLOUD_AGENT_TOKEN.",
    inputSchema: {},
  },
  tool(async () => apiRequest("/home/data", { data: {}, auth: true }))
);

server.registerTool(
  "nmcloud_list_orders",
  {
    title: "List NMCloud orders",
    description: "List the authenticated NMCloud user's orders using NMCLOUD_AGENT_TOKEN (read-only).",
    inputSchema: {},
  },
  tool(async () => apiRequest("/orders/list", { data: {}, auth: true }))
);

server.registerTool(
  "nmcloud_get_order",
  {
    title: "Get NMCloud order",
    description: "Read one NMCloud order by ID using NMCLOUD_AGENT_TOKEN (read-only).",
    inputSchema: {
      orderid: z.number().int().positive().describe("NMCloud order ID"),
    },
  },
  tool(async ({ orderid }) => apiRequest("/orders/get", { data: { orderid }, auth: true }))
);

server.registerTool(
  "nmcloud_list_vpn_subscriptions",
  {
    title: "List NMCloud VPN subscriptions",
    description:
      "List the authenticated NMCloud user's VPN subscriptions and subscription links using NMCLOUD_AGENT_TOKEN. Treat subscription links as secrets.",
    inputSchema: {},
  },
  tool(async () => apiRequest("/vpn/list", { data: {}, auth: true }))
);

const transport = new StdioServerTransport();
await server.connect(transport);
