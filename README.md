# NUWAY MCP

[![mcptry](https://mcptry.com/badge/co.nuway/nuway)](https://mcptry.com/servers/co.nuway/nuway)

Connect AI assistants (Claude, Cursor, VS Code Copilot, ChatGPT agents, n8n and any other
[Model Context Protocol](https://modelcontextprotocol.io) client) to your NUWAY account.
The assistant can talk to your AI workers, read conversations, leads and meetings, and
manage what your AI workers know.

Everything runs on NUWAY's hosted MCP server:

```text
https://ai.nuway.co/mcp
```

This repository holds a small local bridge for clients that can only start local
(stdio) servers, such as Claude Desktop. If your client accepts a server URL, you do
not need it.

## 1. Get your API key

In the NUWAY dashboard, open the **API** page and copy your company API key
(`nwk_...`). The key is shown once; if you lose it, make a new one there (the old one
stops working).

The key gives access to one company: the one it was made for. Keep it secret.

## 2. Connect your assistant

### Clients that accept a URL (recommended)

Send the key in the `X-API-KEY` header (or `Authorization: Bearer nwk_...`).

**Claude Code**

```bash
claude mcp add --transport http nuway https://ai.nuway.co/mcp --header "X-API-KEY: nwk_your_key"
```

**Cursor** (`~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "nuway": {
      "url": "https://ai.nuway.co/mcp",
      "headers": { "X-API-KEY": "nwk_your_key" }
    }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "nuway": {
      "type": "http",
      "url": "https://ai.nuway.co/mcp",
      "headers": { "X-API-KEY": "nwk_your_key" }
    }
  }
}
```

**OpenAI Agents SDK (Python)**

```python
from agents.mcp import MCPServerStreamableHttp

nuway = MCPServerStreamableHttp(params={
    "url": "https://ai.nuway.co/mcp",
    "headers": {"X-API-KEY": "nwk_your_key"},
})
```

### Clients that only run local servers (Claude Desktop)

Needs Node.js 18 or newer. In `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "nuway": {
      "command": "npx",
      "args": ["-y", "github:nuwayco/nuway-mcp"],
      "env": { "NUWAY_API_KEY": "nwk_your_key" }
    }
  }
}
```

| Variable | |
|---|---|
| `NUWAY_API_KEY` | Your company API key (required) |
| `NUWAY_MCP_URL` | Server address, default `https://ai.nuway.co/mcp` |

The bridge lists and runs the hosted server's tools, so new tools appear without
updating it.

## Tools

| Area | Tools |
|---|---|
| Chat | `chat`: send a customer message to your AI workers (auto, support, sales or scheduler) and get the reply; pass `session_id` to continue a conversation. Meetings are booked through chat with the scheduler. |
| Conversations | `list_conversations`, `get_conversation`, `get_conversation_messages` |
| Leads | `list_leads`, `get_lead` |
| Meetings | `list_team_members`, `list_meetings`, `get_availability`, `cancel_meeting` |
| Knowledge | `list_knowledge`, `add_faq`, `update_faq`, `add_knowledge_text`, `add_knowledge_pages`, `delete_knowledge` |
| Sales-call campaigns | `list_campaigns`, `get_campaign`, `add_campaign_contacts` |
| Opt-outs | `list_opt_outs`, `add_opt_out` |
| Webhooks | `list_webhooks`, `add_webhook`, `delete_webhook` |

Send messages and knowledge in your customers' own language; NUWAY answers in theirs.

## Good to know

- **Billing.** A `chat` message is billed like a website chat message. New FAQs, text and
  web pages are trained in the background and billed as training; they reach your AI
  workers a minute or two later.
- **Real actions.** `add_campaign_contacts` places real phone calls, `cancel_meeting`
  emails the host and the attendee, and the `delete_*` tools remove data. Clients that
  ask before running such tools will ask you first.
- **Limits.** Each HTTP request to the server counts against your key's limit
  (60 per minute unless NUWAY raised it for you). Request more on the dashboard's API page.
- **Errors.** A refused call comes back as a tool error with the reason, for example
  `404: Lead not found` or `402` when the plan and wallet can't cover a chat message.

## Support

support@nuway.co · [nuway.co](https://nuway.co)
