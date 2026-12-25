# NMCloud MCP Server

NMCloud 只读 Model Context Protocol (MCP) 服务：面向 AI Agent 提供美国/日本/新加坡/德国静态住宅 ISP VPN（230GB/月）、独立 `$1 三天体验包`（3 天 / 10GB 总量）、USDT（ERC20）支付及账户/订单/订阅查询工具。

> 官网：<https://nmcloud.space/> · API Base：<https://api.nmcloud.space>  
> 完整 Agent SKILL：<https://github.com/nmcloudspace/nmcloud-agent-skill> · VPN Skill：<https://github.com/nmcloudspace/nmcloud-vpn-skill>

## 安装与配置

需要 Node.js >= 18（或 Bun）。克隆后运行：

```bash
npm install
node src/index.js
```

MCP 客户端配置示例（Claude Desktop / Cursor / 兼容客户端）：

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

- `NMCLOUD_API_BASE` 默认 `https://api.nmcloud.space`。
- `NMCLOUD_AGENT_TOKEN` 对公开工具可选，对账户/订单/VPN 工具必填；等同密码，不要提交或写入日志。创建或使用账号 Token 前先询问用户。

## 工具（只读）

| 工具 | 认证 | 用途 |
|---|---|---|
| `nmcloud_get_content_catalog` | 否 | 读取公开文档目录 |
| `nmcloud_get_content_doc` | 登录文档需要 | 按 slug 读取文档（`user-guide`、`help-faq`、`agent-policy`、`agent-overview`、`api-user`、`agent-guide`、`api-agent`） |
| `nmcloud_get_pricing` | 否 | 读取公开 VPN 套餐价格（毫美元） |
| `nmcloud_get_trial_status` | Bearer | 查询 `$1 三天体验包` 可购状态、限额、配额与原因（只读） |
| `nmcloud_list_skus` | Bearer | 列出当前商品/SKU |
| `nmcloud_get_account` | Bearer | 读取账号资料、角色与余额 |
| `nmcloud_list_orders` | Bearer | 列出自己的订单 |
| `nmcloud_get_order` | Bearer | 按订单 ID 查询自己的订单 |
| `nmcloud_list_vpn_subscriptions` | Bearer | 列出自己的 VPN 订阅（订阅链接等同敏感凭证） |

本服务**不会**下单（含体验包）、付款、激活储值卡、生成兑换链接或审批代理。写操作/支付请通过 Agent SKILL 按最新 Content API 文档（`api-user`、`api-agent`、`agent-policy`）在用户明确确认后调用。体验包仅支持先用 `GET /trial/status` 查询状态、再用 `POST /trial/order` JSON 下单；通用 `/orders/create` 拒绝体验 SKU。

## 安全与合规

- 先通过 Content API 读取最新手册与政策；不要编造规则。
- 不泄露 Token、密码、订阅链接、兑换链接到日志/代码/聊天。
- 不访问 `/admin/*`，不读取他人数据，不绕过权限/限流。
- 对外支付仅 USDT（ERC20）；储值卡/信用点为站内账户余额。
- 详见 [`COMPLIANCE.md`](./COMPLIANCE.md) 与 <https://nmcloud.space/help#agent-policy>。

## 许可

服务端代码采用 MIT；NMCloud 名称及 `assets/` 下品牌素材为 NMCloud 商标，不包含在 MIT 授权内。详见 [`LICENSE`](./LICENSE)。
