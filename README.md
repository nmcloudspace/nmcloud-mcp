# NMCloud MCP Server

A read-only Model Context Protocol (MCP) server for NMCloud — static residential ISP VPN exits in the US, Japan, Singapore and Germany (230 GB/month), the standalone `$1 3-Day Trial` package (3 days / 10GB total), USDT (ERC20) payment and NMCloud prepaid cards/account tools for AI agents.

> Website: <https://nmcloud.space/> · API base: <https://api.nmcloud.space>  
> Full Agent SKILL: <https://github.com/nmcloudspace/nmcloud-agent-skill> · VPN Skill: <https://github.com/nmcloudspace/nmcloud-vpn-skill>

## Install and configure

Requires Node.js >= 18 (or Bun). From a clone:

```bash
npm install
node src/index.js
```

Example MCP client configuration (Claude Desktop / Cursor / compatible clients):

```json
{
  "mcpServers": {
    "nmcloud": {
      "command": "node",
      "args": ["/absolute/path/to/nmcloud-mcp/src/index.js"],
      "env": {
        "NMCLOUD_API_BASE": "https://api.nmcloud.space",
        "NMCLOUD_AGENT_TOKEN": "asan_..."
      }
    }
  }
}
```

- `NMCLOUD_API_BASE` defaults to `https://api.nmcloud.space`.
- `NMCLOUD_AGENT_TOKEN` is optional for public tools and required for account/order/VPN tools. Treat it as a password; never commit it or paste it into logs. Ask the user before creating or using an account token.

## Tools (read-only)

| Tool | Auth | Purpose |
|---|---|---|
| `nmcloud_get_content_catalog` | no | Read the public documentation catalog |
| `nmcloud_get_content_doc` | auth docs only | Read a document by slug (`user-guide`, `help-faq`, `agent-policy`, `agent-overview`, `api-user`, `agent-guide`, `api-agent`) |
| `nmcloud_get_pricing` | no | Read public VPN plan pricing (millidollars) |
| `nmcloud_get_trial_status` | bearer | Read `$1 3-day trial` availability, limits, quota and reason (read-only) |
| `nmcloud_list_skus` | bearer | List current products/SKUs |
| `nmcloud_get_account` | bearer | Read account profile, role and balances |
| `nmcloud_list_orders` | bearer | List own orders |
| `nmcloud_get_order` | bearer | Read one own order by ID |
| `nmcloud_list_vpn_subscriptions` | bearer | List own VPN subscriptions (subscription links are secrets) |

This server does **not** place orders (including trial orders), pay, activate cards, create redemption links or approve the agent program. For write/payment actions, use the documented NMCloud APIs through the Agent SKILL only after explicit user confirmation and following the latest Content API docs (`api-user`, `api-agent`, `agent-policy`). Trial orders are created only with `POST /trial/order` JSON after checking `GET /trial/status`; the trial SKU is rejected by `/orders/create`.

## Safety and compliance

- Read current manuals and policies via the Content API first; do not hardcode or invent rules.
- Never expose tokens, passwords, subscription URLs or redemption links in logs, code or chat.
- Never access `/admin/*`; never read other users' data or bypass permissions/rate limits.
- External payment is USDT on ERC20 only; prepaid cards/credits are internal account balances.
- See [`COMPLIANCE.md`](./COMPLIANCE.md) and <https://nmcloud.space/help#agent-policy>.

## License

MIT for the server code; NMCloud name and brand assets in `assets/` are trademarks of NMCloud and excluded from the MIT grant. See [`LICENSE`](./LICENSE).
