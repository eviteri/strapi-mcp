import { z } from 'zod'

export const findManySchema = z.object({
  contentType: z.string().describe('Strapi content type plural API ID, e.g. "articles"'),
  filters: z.record(z.unknown()).optional().describe('Strapi filters object'),
  populate: z.union([z.string(), z.record(z.unknown())]).optional().describe('Fields/relations to populate'),
  sort: z.union([z.string(), z.array(z.string())]).optional().describe('Sort fields, e.g. "createdAt:desc"'),
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
  fields: z.array(z.string()).optional().describe('Specific fields to return'),
  locale: z.string().optional(),
})

export const findOneSchema = z.object({
  contentType: z.string().describe('Strapi content type plural API ID'),
  id: z.union([z.string(), z.number()]).describe('Entry ID'),
  populate: z.union([z.string(), z.record(z.unknown())]).optional(),
  fields: z.array(z.string()).optional(),
  locale: z.string().optional(),
})

export const createSchema = z.object({
  contentType: z.string().describe('Strapi content type plural API ID'),
  data: z.record(z.unknown()).describe('Entry fields to create'),
  locale: z.string().optional(),
})

export const updateSchema = z.object({
  contentType: z.string().describe('Strapi content type plural API ID'),
  id: z.union([z.string(), z.number()]).describe('Entry ID or documentId'),
  data: z.record(z.unknown()).describe('Fields to update'),
  locale: z.string().optional(),
})

export const deleteSchema = z.object({
  contentType: z.string().describe('Strapi content type plural API ID'),
  id: z.union([z.string(), z.number()]).describe('Entry ID or documentId'),
})

export const findUsersSchema = z.object({
  filters: z.record(z.unknown()).optional(),
  sort: z.union([z.string(), z.array(z.string())]).optional(),
  pagination: z.object({
    start: z.number().int().nonnegative().optional(),
    limit: z.number().int().positive().max(100).optional(),
  }).optional(),
})

export const findUserSchema = z.object({
  id: z.number().int().positive(),
})

export const createUserSchema = z.object({
  username: z.string(),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.number().int().positive().optional().describe('Role ID'),
  confirmed: z.boolean().optional(),
  blocked: z.boolean().optional(),
})

export const updateUserSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.number().int().positive().optional(),
  confirmed: z.boolean().optional(),
  blocked: z.boolean().optional(),
})

export const deleteUserSchema = z.object({
  id: z.number().int().positive(),
})

export const findRolesSchema = z.object({})

export type FindManyInput = z.infer<typeof findManySchema>
export type FindOneInput = z.infer<typeof findOneSchema>
export type CreateInput = z.infer<typeof createSchema>
export type UpdateInput = z.infer<typeof updateSchema>
export type DeleteInput = z.infer<typeof deleteSchema>
export type FindUsersInput = z.infer<typeof findUsersSchema>
export type FindUserInput = z.infer<typeof findUserSchema>
export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type DeleteUserInput = z.infer<typeof deleteUserSchema>
