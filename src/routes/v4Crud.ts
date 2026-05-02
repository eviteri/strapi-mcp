import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { registerTool } from './_toolRegistration'
import { V4_TOOL_NAMES } from '../const/toolNames'
import { StrapiV4Client } from '../services/strapiV4'
import {
  findManySchema,
  findOneSchema,
  createSchema,
  updateSchema,
  deleteSchema,
} from '../types/mcp'

export const registerV4CrudTools = (server: McpServer, client: StrapiV4Client): void => {
  registerTool(
    server,
    V4_TOOL_NAMES.findMany,
    'List entries from a Strapi v4 content type with optional filters, sorting, and pagination.',
    findManySchema,
    (input) => client.findMany(input),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.findOne,
    'Fetch a single entry by ID from a Strapi v4 content type.',
    findOneSchema,
    (input) => client.findOne(input),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.create,
    'Create a new entry in a Strapi v4 content type.',
    createSchema,
    (input) => client.create(input),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.update,
    'Update an existing entry in a Strapi v4 content type by ID.',
    updateSchema,
    (input) => client.update(input),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.delete,
    'Delete an entry from a Strapi v4 content type by ID.',
    deleteSchema,
    (input) => client.delete(input),
  )
}
