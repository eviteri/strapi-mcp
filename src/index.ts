import 'dotenv/config'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js'
import express from 'express'

import { healthRouter } from './routes/health'
import { registerV4CrudTools } from './routes/v4Crud'
import { registerV4UserTools } from './routes/v4Users'
import { registerV5CrudTools } from './routes/v5Crud'
import { registerV5UserTools } from './routes/v5Users'
import { createStrapiV4Client } from './services/strapiV4'
import { createStrapiV5Client } from './services/strapiV5'

const resolveRequiredEnv = (key: string): string => {
  const value = process.env[key]
  if (!value) throw new Error(`Missing required environment variable: ${key}`)
  return value
}

type AppClients = {
  v4: ReturnType<typeof createStrapiV4Client>
  v5: ReturnType<typeof createStrapiV5Client>
}

const buildClients = (): AppClients => {
  const v4Config = {
    baseUrl: resolveRequiredEnv('STRAPI_V4_URL'),
    token: resolveRequiredEnv('STRAPI_V4_TOKEN'),
  }
  const v5Config = {
    baseUrl: resolveRequiredEnv('STRAPI_V5_URL'),
    token: resolveRequiredEnv('STRAPI_V5_TOKEN'),
  }
  return {
    v4: createStrapiV4Client(v4Config),
    v5: createStrapiV5Client(v5Config),
  }
}

const buildMcpServer = (
  v4Client: ReturnType<typeof createStrapiV4Client>,
  v5Client: ReturnType<typeof createStrapiV5Client>,
): McpServer => {
  const server = new McpServer({
    name: 'strapi-mcp',
    version: '1.0.0',
  })

  registerV4CrudTools(server, v4Client)
  registerV4UserTools(server, v4Client)
  registerV5CrudTools(server, v5Client)
  registerV5UserTools(server, v5Client)

  return server
}

const startServer = (): void => {
  const { v4, v5 } = buildClients()
  const mcpServer = buildMcpServer(v4, v5)

  const app = express()
  app.use(express.json())
  app.use(healthRouter)

  const activeTransports: Record<string, SSEServerTransport> = {}

  app.get('/sse', async (_req, res) => {
    const transport = new SSEServerTransport('/messages', res)
    activeTransports[transport.sessionId] = transport
    res.on('close', () => {
      delete activeTransports[transport.sessionId]
    })
    await mcpServer.connect(transport)
  })

  app.post('/messages', async (req, res) => {
    const sessionId = req.query['sessionId'] as string
    const transport = activeTransports[sessionId]
    if (!transport) {
      res.status(404).json({ error: 'Session not found' })
      return
    }
    await transport.handlePostMessage(req, res)
  })

  const port = Number(process.env['PORT'] ?? 3000)
  app.listen(port, () => {
    process.stdout.write(`strapi-mcp listening on port ${port}\n`)
    process.stdout.write(`SSE endpoint: http://localhost:${port}/sse\n`)
  })
}

startServer()
