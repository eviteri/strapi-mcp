import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { registerTool } from './_toolRegistration'
import { V5_TOOL_NAMES } from '../const/toolNames'
import { StrapiV5Client } from '../services/strapiV5'
import {
  findManySchema,
  findOneSchema,
  createSchema,
  updateSchema,
  deleteSchema,
} from '../types/mcp'

export const registerV5CrudTools = (server: McpServer, client: StrapiV5Client): void => {
  registerTool(
    server,
    V5_TOOL_NAMES.findMany,
    'List entries from a Strapi v5 content type with optional filters, sorting, and pagination. Use documentId as the entry identifier.',
    findManySchema,
    (input) => client.findMany(input),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.findOne,
    'Fetch a single entry by ID or documentId from a Strapi v5 content type.',
    findOneSchema,
    (input) => client.findOne(input),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.create,
    'Create a new entry in a Strapi v5 content type.',
    createSchema,
    (input) => client.create(input),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.update,
    'Update an existing entry in a Strapi v5 content type by documentId.',
    updateSchema,
    (input) => client.update(input),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.delete,
    'Delete an entry from a Strapi v5 content type by documentId.',
    deleteSchema,
    (input) => client.delete(input),
  )
}
