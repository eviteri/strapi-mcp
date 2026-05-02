import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { z } from 'zod'

import { mcpTextContent, mcpErrorContent } from '../helpers/response'
import { ServiceResult } from '../types/strapi'

type ToolHandler<TShape extends z.ZodRawShape, TOutput> = (
  input: z.infer<z.ZodObject<TShape>>,
) => Promise<ServiceResult<TOutput>>

type LooseToolRegistrar = (
  name: string,
  description: string,
  shape: z.ZodRawShape,
  cb: (input: unknown) => Promise<CallToolResult>,
) => unknown

export const registerTool = <TShape extends z.ZodRawShape, TOutput>(
  server: McpServer,
  name: string,
  description: string,
  schema: z.ZodObject<TShape>,
  handler: ToolHandler<TShape, TOutput>,
): void => {
  const register = server.tool.bind(server) as unknown as LooseToolRegistrar
  register(name, description, schema.shape, async (input) => {
    const result = await handler(input as z.infer<z.ZodObject<TShape>>)
    if (result.error) return mcpErrorContent(result.error)
    return mcpTextContent(result.data)
  })
}
