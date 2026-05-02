# Strapi MCP — Development Guidelines

## TypeScript Standards

**Types over interfaces** — always use `type` aliases, never `interface`.

```ts
type UserEntry = {
  id: number
  email: string
}
```

**Arrow functions everywhere** — no `function` keyword declarations.

```ts
const fetchEntry = async (id: number): Promise<UserEntry> => { ... }
```

**No `any`** — use `unknown` and narrow, or define a proper type. If a third-party boundary forces it, cast through `unknown` and document the narrowing.

**No comments** — name things well enough that a comment would be redundant. If you feel the urge to add a comment, rename the variable or extract a helper instead.

**No emoji** — in code, logs, or documentation.

## Project Conventions

### Folder layout

```
src/
  const/       constants (strings, numbers, config keys)
  types/       re-usable, shared types
  services/    clients for external systems (Strapi, etc.)
  helpers/     pure, re-usable utility functions
  routes/      MCP tool handlers (one file per domain per version)
```

**Local helpers and types** — if a helper or type is only needed by one file, place it in the same folder as that file with a `_` prefix (e.g., `_crudHelpers.ts`, `_crudTypes.ts`). Do not promote it to `src/helpers/` or `src/types/` unless at least two separate files need it.

### File length

Keep every file under 300 lines. When a file approaches that limit, extract cohesive logic into a sibling file in the same directory.

### Naming

- Files: `camelCase.ts`
- Types: `PascalCase`
- Constants: `SCREAMING_SNAKE_CASE` for primitive values, `camelCase` for structured objects
- Functions and variables: `camelCase`, descriptive enough to remove the need for comments

### Error handling

Use `Result`-style returns (`{ data, error }`) at service boundaries so callers can branch without try/catch at every callsite. Throw only for truly unexpected programmer errors.

## Environment

Strapi credentials live in environment variables only — never hard-coded.

```
STRAPI_V4_URL=https://...
STRAPI_V4_TOKEN=...
STRAPI_V5_URL=https://...
STRAPI_V5_TOKEN=...
PORT=3000
```
