import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { registerTool } from './_toolRegistration'
import { V5_TOOL_NAMES } from '../const/toolNames'
import { StrapiV5Client } from '../services/strapiV5'
import {
  findUsersSchema,
  findUserSchema,
  createUserSchema,
  updateUserSchema,
  deleteUserSchema,
  findRolesSchema,
} from '../types/mcp'

export const registerV5UserTools = (server: McpServer, client: StrapiV5Client): void => {
  registerTool(
    server,
    V5_TOOL_NAMES.findUsers,
    'List users in Strapi v5 with optional filters and pagination.',
    findUsersSchema,
    (input) => client.findUsers(input),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.findUser,
    'Fetch a single user by ID from Strapi v5.',
    findUserSchema,
    (input) => client.findUser(input.id),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.createUser,
    'Create a new user in Strapi v5.',
    createUserSchema,
    (input) => client.createUser(input),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.updateUser,
    'Update an existing user in Strapi v5 by ID.',
    updateUserSchema,
    (input) => client.updateUser(input),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.deleteUser,
    'Delete a user from Strapi v5 by ID.',
    deleteUserSchema,
    (input) => client.deleteUser(input.id),
  )

  registerTool(
    server,
    V5_TOOL_NAMES.findRoles,
    'List all user roles defined in Strapi v5.',
    findRolesSchema,
    (_input) => client.findRoles(),
  )
}
