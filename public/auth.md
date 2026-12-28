# Auth.md

## Site: Box Mate Shipping Containers — Commercial & Retail Catalog

## Agent Registration
No authentication required. All container product specs, pricing, and API endpoints are publicly accessible.

## Public Resources
| Resource | URL |
|---|---|
| Product Catalog | https://boxmatecontainers.com.au/shop/ |
| B2B Wholesale | https://boxmatecontainers.com.au/wholesale/ |
| FAQ & Clearances | https://boxmatecontainers.com.au/faq/ |
| Products API | https://boxmatecontainers.com.au/api/products |
| MCP Streamable Server | https://boxmatecontainers.com.au/api/mcp |

## Authentication

```json
{
  "agent_auth": {
    "register_uri": null,
    "identity_types_supported": ["none"],
    "credential_types_supported": ["none"],
    "notes": "No authentication required. All container specs and public APIs are accessible."
  }
}
```

## Ordering
Human-in-the-loop required. Agents may browse containers and prepare draft orders.
Orders are completed by a human via WhatsApp or the formal checkout request form.
