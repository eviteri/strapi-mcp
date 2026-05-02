# strapi-mcp

An MCP (Model Context Protocol) server that exposes two Strapi instances — one v4 and one v5 — as typed LLM tools over HTTP/SSE. Built with Node.js, TypeScript, and Express.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
STRAPI_V4_URL=https://your-v4-strapi.example.com
STRAPI_V4_TOKEN=your-v4-api-token

STRAPI_V5_URL=https://your-v5-strapi.example.com
STRAPI_V5_TOKEN=your-v5-api-token

PORT=3000
```

API tokens are created in your Strapi dashboard under **Settings → API Tokens**.

### 3. Run the server

```bash
# Development (hot reload)
npm run dev

# Production
npm run build && npm start
```

The server starts on `http://localhost:3000` by default.

---

## Connecting an MCP client

The server uses the **SSE transport**. Point your MCP client at:

| Endpoint | Method | Purpose |
|---|---|---|
| `/sse` | `GET` | Open the SSE stream (MCP connection entry point) |
| `/messages?sessionId=<id>` | `POST` | Send JSON-RPC messages |
| `/health` | `GET` | Health check |

**Claude Desktop** (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "strapi-mcp": {
      "url": "http://localhost:3000/sse"
    }
  }
}
```

---

## Project structure

```
src/
├── index.ts                   Entry point — Express app + MCP server wiring
├── const/
│   ├── endpoints.ts           Strapi URL path builders
│   └── toolNames.ts           MCP tool name constants for v4 and v5
├── types/
│   ├── strapi.ts              Shared Strapi response/request types
│   └── mcp.ts                 Zod schemas and inferred types for tool inputs
├── services/
│   ├── strapiBase.ts          Base HTTP client (fetch wrapper, user/role methods)
│   ├── strapiV4.ts            Strapi v4 content API client
│   └── strapiV5.ts            Strapi v5 content API client (documentId-aware)
├── helpers/
│   ├── request.ts             Query string serialisation, auth header builder
│   └── response.ts            Result builders, MCP content formatters
└── routes/
    ├── _toolRegistration.ts   Generic registerTool helper used by all route files
    ├── health.ts              GET /health Express route
    ├── v4Crud.ts              Registers strapi_v4_* CRUD tools
    ├── v4Users.ts             Registers strapi_v4_* user/role tools
    ├── v5Crud.ts              Registers strapi_v5_* CRUD tools
    └── v5Users.ts             Registers strapi_v5_* user/role tools
```

Files prefixed with `_` are local to their directory and not imported elsewhere in the project.

---

## Available tools

All tools are available as MCP tool calls. Each instance (v4 / v5) has its own set with a matching prefix.

### Content CRUD

| Tool | Input | Description |
|---|---|---|
| `strapi_v4_findMany` | `contentType`, `filters?`, `populate?`, `sort?`, `page?`, `pageSize?`, `fields?`, `locale?` | List entries with optional filtering and pagination |
| `strapi_v4_findOne` | `contentType`, `id`, `populate?`, `fields?`, `locale?` | Fetch a single entry by numeric ID |
| `strapi_v4_create` | `contentType`, `data`, `locale?` | Create a new entry |
| `strapi_v4_update` | `contentType`, `id`, `data`, `locale?` | Update an existing entry |
| `strapi_v4_delete` | `contentType`, `id` | Delete an entry |

Replace `v4` with `v5` for the Strapi v5 variants. In v5, `id` can also be a `documentId` string.

### Users & permissions

| Tool | Input | Description |
|---|---|---|
| `strapi_v4_findUsers` | `filters?`, `sort?`, `pagination?` | List users |
| `strapi_v4_findUser` | `id` | Fetch a single user by numeric ID |
| `strapi_v4_createUser` | `username`, `email`, `password`, `role?`, `confirmed?`, `blocked?` | Create a user |
| `strapi_v4_updateUser` | `id`, any subset of user fields | Update a user |
| `strapi_v4_deleteUser` | `id` | Delete a user |
| `strapi_v4_findRoles` | *(none)* | List all permission roles |

Same tools exist with the `strapi_v5_` prefix.

---

## Usage examples

### List published articles (v4)

```json
{
  "tool": "strapi_v4_findMany",
  "arguments": {
    "contentType": "articles",
    "filters": { "publishedAt": { "$notNull": true } },
    "populate": "author",
    "sort": "publishedAt:desc",
    "page": 1,
    "pageSize": 10
  }
}
```

### Fetch a single product by documentId (v5)

```json
{
  "tool": "strapi_v5_findOne",
  "arguments": {
    "contentType": "products",
    "id": "abc123documentId",
    "populate": "*"
  }
}
```

### Create a blog post (v4)

```json
{
  "tool": "strapi_v4_create",
  "arguments": {
    "contentType": "articles",
    "data": {
      "title": "Hello world",
      "body": "First post content",
      "author": 3
    }
  }
}
```

### Update a product price (v5)

```json
{
  "tool": "strapi_v5_update",
  "arguments": {
    "contentType": "products",
    "id": "abc123documentId",
    "data": { "price": 49.99 }
  }
}
```

### Filter users by role

```json
{
  "tool": "strapi_v4_findUsers",
  "arguments": {
    "filters": { "role": { "type": { "$eq": "editor" } } },
    "sort": "createdAt:desc"
  }
}
```

### Create a user and assign a role

```json
{
  "tool": "strapi_v5_createUser",
  "arguments": {
    "username": "jane.doe",
    "email": "jane@example.com",
    "password": "SecurePass1!",
    "role": 2,
    "confirmed": true
  }
}
```

### List all roles

```json
{
  "tool": "strapi_v4_findRoles",
  "arguments": {}
}
```

---

## Development scripts

| Script | Description |
|---|---|
| `npm run dev` | Start with hot reload via ts-node-dev |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build |
| `npm run typecheck` | Type-check without emitting files |
| `npm run lint` | Run ESLint across `src/` |
| `npm run lint:fix` | Auto-fix ESLint violations |
| `npm run format` | Format all source files with Prettier |
| `npm run format:check` | Check formatting without writing (CI-safe) |

---

## Error handling

All service methods return a `{ data, error }` result type. When a tool call fails, the MCP response includes `isError: true` with a JSON body containing:

```json
{
  "status": 404,
  "message": "Not Found",
  "details": {}
}
```

Network failures (DNS, timeout, unreachable host) are captured as `status: 0`.
