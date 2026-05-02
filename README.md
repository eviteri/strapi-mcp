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

### GitHub Copilot (VS Code)

GitHub Copilot in VS Code can call MCP tools when used in **Agent mode**.

**Requirements**

- VS Code 1.99 or newer
- An active GitHub Copilot subscription
- MCP enabled in your org's Copilot policy (admin-controlled — if you don't see Agent mode, check with your admin)

**1. Make sure the server is running**

```bash
npm run dev
```

It should be reachable at `http://localhost:3000/sse`.

**2. Register the server with Copilot**

Create `.vscode/mcp.json` in your workspace (recommended — keeps the config with the project) or add it to your VS Code user settings:

```json
{
  "servers": {
    "strapi-mcp": {
      "type": "sse",
      "url": "http://localhost:3000/sse"
    }
  }
}
```

VS Code will pick it up automatically. To register it globally instead, run the **MCP: Add Server** command from the Command Palette (`Cmd/Ctrl + Shift + P`) and choose **HTTP / SSE**, then enter the URL.

**3. Use the tools**

1. Open Copilot Chat (`Ctrl + Alt + I` / `Cmd + Ctrl + I`).
2. Switch the chat mode dropdown from **Ask** to **Agent**.
3. Click the tool icon — you should see the `strapi_v4_*` and `strapi_v5_*` tools listed under `strapi-mcp`. Toggle them on.
4. Ask things in natural language, e.g.:
   - *"List the 5 most recently published articles from Strapi v4."*
   - *"Create a new product in Strapi v5 called 'Test Item' priced at 19.99."*
   - *"Show me all users with the editor role."*

Copilot will pick the right tool, fill in arguments, run the call, and summarize the result. The first call requires you to confirm the tool invocation.

**Troubleshooting**

- **Tools don't appear** — check the **Output** panel → `MCP` channel; confirm the server is reachable, and that you switched to **Agent** mode.
- **Connection refused** — make sure `npm run dev` is running and `PORT` matches the URL in `mcp.json`.
- **Auth errors from Strapi** — verify `STRAPI_V4_TOKEN` / `STRAPI_V5_TOKEN` in `.env`.

> Note: GitHub Copilot's MCP support currently lives in **VS Code Agent mode** only. The web version at `github.com/copilot` and the JetBrains/Visual Studio plugins do not yet connect to local MCP servers.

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

## Deploying to Cloud Foundry (PCF / Tanzu)

This repo includes a `manifest.yml` and `.cfignore` so the app can be pushed straight to a Pivotal / VMware Tanzu Cloud Foundry foundation using the standard Node.js buildpack.

### What's already set up

- **`manifest.yml`** — single-instance app, 256 MB memory, `nodejs_buildpack`, HTTP health check on `/health`.
- **`.cfignore`** — keeps `node_modules/`, `dist/`, `.env`, IDE files, and other clutter out of the uploaded droplet.
- **`package.json`** — `engines.node` pinned to `20.x`, plus a `heroku-postbuild` script that runs `tsc` during staging so the buildpack produces a fresh `dist/`.
- **`PORT`** — already read from `process.env.PORT`, which the platform injects.

### 1. Log in and target a space

```bash
cf login -a https://api.your-pcf-foundation.example.com
cf target -o your-org -s your-space
```

### 2. Set environment variables

Strapi credentials must live as Cloud Foundry env vars — never in `.env` (which is excluded by `.cfignore` and never uploaded):

```bash
cf set-env strapi-mcp STRAPI_V4_URL   https://your-v4-strapi.example.com
cf set-env strapi-mcp STRAPI_V4_TOKEN your-v4-api-token
cf set-env strapi-mcp STRAPI_V5_URL   https://your-v5-strapi.example.com
cf set-env strapi-mcp STRAPI_V5_TOKEN your-v5-api-token
```

For tighter security, store the tokens in a **user-provided service** (or Credhub) and bind it to the app instead of using plain env vars.

### 3. Push

```bash
cf push
```

The first push creates the app, runs `npm install`, runs `tsc` via `heroku-postbuild`, then boots `npm start`. After it succeeds, `cf apps` shows the route, e.g. `https://strapi-mcp.apps.your-foundation.example.com`.

If you set the env vars **after** the first push, run `cf restage strapi-mcp` so the new values take effect.

### 4. Point your MCP client at the deployed URL

Replace the local URL in any client config with the Cloud Foundry route:

```json
{
  "servers": {
    "strapi-mcp": {
      "type": "sse",
      "url": "https://strapi-mcp.apps.your-foundation.example.com/sse"
    }
  }
}
```

You can sanity-check the deploy with:

```bash
curl https://strapi-mcp.apps.your-foundation.example.com/health
```

### Important caveats for SSE on Cloud Foundry

The MCP transport uses Server-Sent Events, which is a long-lived HTTP connection. A few platform quirks to know:

- **Idle timeout** — GoRouter typically closes idle connections after ~900 s. The MCP SDK sends keepalives, so this is usually fine; if you see drops, check `cf logs strapi-mcp --recent` and ask your platform team about the configured timeout.
- **Sticky sessions** — `/sse` and the matching `POST /messages?sessionId=…` **must hit the same app instance**, because session state lives in process memory. The manifest keeps `instances: 1` for safety. If you scale horizontally, enable session affinity (`JSESSIONID` cookie) on the route or move sessions into Redis.
- **TLS** — GoRouter terminates HTTPS for you; the app itself stays plain HTTP. No app-side certificate config needed.
- **Logs** — `cf logs strapi-mcp --recent` for the last lines, `cf logs strapi-mcp` to tail.

### Common commands

| Command | Purpose |
|---|---|
| `cf push` | Build and deploy the app |
| `cf apps` | List apps and routes |
| `cf env strapi-mcp` | Show all env vars for the app |
| `cf set-env strapi-mcp KEY value` | Set an env var (run `cf restage` after) |
| `cf restage strapi-mcp` | Re-stage with current env vars |
| `cf restart strapi-mcp` | Restart without re-staging |
| `cf logs strapi-mcp --recent` | Last log lines |
| `cf logs strapi-mcp` | Tail logs live |
| `cf scale strapi-mcp -m 512M` | Resize memory |
| `cf delete strapi-mcp` | Tear down the app |

---

## Development scripts

| Script | Description |
|---|---|
| `npm run dev` | Start with hot reload via tsx watch |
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
