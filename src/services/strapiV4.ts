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
  StrapiV4ListResponse,
  StrapiV4SingleResponse,
  StrapiV4Attributes,
  ServiceResult,
} from '../types/strapi'

export type StrapiV4Client = StrapiBaseClient & {
  findMany: (input: FindManyInput) => Promise<ServiceResult<StrapiV4ListResponse>>
  findOne: (input: FindOneInput) => Promise<ServiceResult<StrapiV4SingleResponse>>
  create: (input: CreateInput) => Promise<ServiceResult<StrapiV4SingleResponse>>
  update: (input: UpdateInput) => Promise<ServiceResult<StrapiV4SingleResponse>>
  delete: (input: DeleteInput) => Promise<ServiceResult<StrapiV4SingleResponse>>
}

export const createStrapiV4Client = (config: StrapiBaseConfig): StrapiV4Client => {
  const base = createStrapiBase(config)

  const findMany = (input: FindManyInput): Promise<ServiceResult<StrapiV4ListResponse>> =>
    base.get<StrapiV4ListResponse>(STRAPI_PATHS.api(input.contentType), {
      filters: input.filters,
      populate: input.populate,
      sort: input.sort,
      pagination: { page: input.page, pageSize: input.pageSize },
      fields: input.fields,
      locale: input.locale,
    })

  const findOne = (input: FindOneInput): Promise<ServiceResult<StrapiV4SingleResponse>> =>
    base.get<StrapiV4SingleResponse>(STRAPI_PATHS.apiEntry(input.contentType, input.id), {
      populate: input.populate,
      fields: input.fields,
      locale: input.locale,
    })

  const create = (input: CreateInput): Promise<ServiceResult<StrapiV4SingleResponse>> =>
    base.post<StrapiV4SingleResponse>(STRAPI_PATHS.api(input.contentType), {
      data: input.data as StrapiV4Attributes,
    })

  const update = (input: UpdateInput): Promise<ServiceResult<StrapiV4SingleResponse>> =>
    base.put<StrapiV4SingleResponse>(STRAPI_PATHS.apiEntry(input.contentType, input.id), {
      data: input.data as StrapiV4Attributes,
    })

  const deleteEntry = (input: DeleteInput): Promise<ServiceResult<StrapiV4SingleResponse>> =>
    base.del<StrapiV4SingleResponse>(STRAPI_PATHS.apiEntry(input.contentType, input.id))

  return {
    ...base,
    findMany,
    findOne,
    create,
    update,
    delete: deleteEntry,
  }
}
