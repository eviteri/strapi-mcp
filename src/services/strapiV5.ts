import { createStrapiBase, StrapiBaseConfig, StrapiBaseClient } from './strapiBase'
import { STRAPI_PATHS } from '../const/endpoints'
import {
  FindManyInput,
  FindOneInput,
  CreateInput,
  UpdateInput,
  DeleteInput,
} from '../types/mcp'
import {
  StrapiV5ListResponse,
  StrapiV5SingleResponse,
  ServiceResult,
} from '../types/strapi'

export type StrapiV5Client = StrapiBaseClient & {
  findMany: (input: FindManyInput) => Promise<ServiceResult<StrapiV5ListResponse>>
  findOne: (input: FindOneInput) => Promise<ServiceResult<StrapiV5SingleResponse>>
  create: (input: CreateInput) => Promise<ServiceResult<StrapiV5SingleResponse>>
  update: (input: UpdateInput) => Promise<ServiceResult<StrapiV5SingleResponse>>
  delete: (input: DeleteInput) => Promise<ServiceResult<{ data: null }>>
}

export const createStrapiV5Client = (config: StrapiBaseConfig): StrapiV5Client => {
  const base = createStrapiBase(config)

  const findMany = (input: FindManyInput): Promise<ServiceResult<StrapiV5ListResponse>> =>
    base.get<StrapiV5ListResponse>(STRAPI_PATHS.api(input.contentType), {
      filters: input.filters,
      populate: input.populate,
      sort: input.sort,
      pagination: { page: input.page, pageSize: input.pageSize },
      fields: input.fields,
      locale: input.locale,
    })

  const findOne = (input: FindOneInput): Promise<ServiceResult<StrapiV5SingleResponse>> =>
    base.get<StrapiV5SingleResponse>(STRAPI_PATHS.apiEntry(input.contentType, input.id), {
      populate: input.populate,
      fields: input.fields,
      locale: input.locale,
    })

  const create = (input: CreateInput): Promise<ServiceResult<StrapiV5SingleResponse>> =>
    base.post<StrapiV5SingleResponse>(STRAPI_PATHS.api(input.contentType), {
      data: input.data,
    })

  const update = (input: UpdateInput): Promise<ServiceResult<StrapiV5SingleResponse>> =>
    base.put<StrapiV5SingleResponse>(STRAPI_PATHS.apiEntry(input.contentType, input.id), {
      data: input.data,
    })

  const deleteEntry = (input: DeleteInput): Promise<ServiceResult<{ data: null }>> =>
    base.del<{ data: null }>(STRAPI_PATHS.apiEntry(input.contentType, input.id))

  return {
    ...base,
    findMany,
    findOne,
    create,
    update,
    delete: deleteEntry,
  }
}
