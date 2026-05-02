import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { registerTool } from './_toolRegistration'
import { V4_TOOL_NAMES } from '../const/toolNames'
import { StrapiV4Client } from '../services/strapiV4'
import {
  findUsersSchema,
  findUserSchema,
  createUserSchema,
  updateUserSchema,
  deleteUserSchema,
  findRolesSchema,
} from '../types/mcp'

export const registerV4UserTools = (server: McpServer, client: StrapiV4Client): void => {
  registerTool(
    server,
    V4_TOOL_NAMES.findUsers,
    'List users in Strapi v4 with optional filters and pagination.',
    findUsersSchema,
    (input) => client.findUsers(input),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.findUser,
    'Fetch a single user by ID from Strapi v4.',
    findUserSchema,
    (input) => client.findUser(input.id),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.createUser,
    'Create a new user in Strapi v4.',
    createUserSchema,
    (input) => client.createUser(input),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.updateUser,
    'Update an existing user in Strapi v4 by ID.',
    updateUserSchema,
    (input) => client.updateUser(input),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.deleteUser,
    'Delete a user from Strapi v4 by ID.',
    deleteUserSchema,
    (input) => client.deleteUser(input.id),
  )

  registerTool(
    server,
    V4_TOOL_NAMES.findRoles,
    'List all user roles defined in Strapi v4.',
    findRolesSchema,
    (_input) => client.findRoles(),
  )
}
