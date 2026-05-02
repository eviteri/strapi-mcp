import { STRAPI_PATHS } from '../const/endpoints'
import { buildQueryString, buildAuthHeader } from '../helpers/request'
import { buildSuccess, buildFailure, parseStrapiErrorBody } from '../helpers/response'
import {
  FindUsersInput,
  CreateUserInput,
  UpdateUserInput,
} from '../types/mcp'
import {
  StrapiQueryParams,
  ServiceResult,
  StrapiUser,
  StrapiRole,
} from '../types/strapi'

export type StrapiBaseConfig = {
  baseUrl: string
  token: string
}

const executeRequest = async <T>(
  url: string,
  options: RequestInit,
): Promise<ServiceResult<T>> => {
  try {
    const response = await fetch(url, options)
    if (!response.ok) {
      const error = await parseStrapiErrorBody(response)
      return buildFailure(error)
    }
    const body = await response.json() as T
    return buildSuccess(body)
  } catch (err) {
    return buildFailure({
      status: 0,
      message: err instanceof Error ? err.message : 'Network error',
    })
  }
}

export type StrapiBaseClient = {
  get: <T>(path: string, params?: StrapiQueryParams) => Promise<ServiceResult<T>>
  post: <T>(path: string, data: unknown) => Promise<ServiceResult<T>>
  put: <T>(path: string, data: unknown) => Promise<ServiceResult<T>>
  del: <T>(path: string) => Promise<ServiceResult<T>>
  findUsers: (input: FindUsersInput) => Promise<ServiceResult<StrapiUser[]>>
  findUser: (id: number) => Promise<ServiceResult<StrapiUser>>
  createUser: (input: CreateUserInput) => Promise<ServiceResult<StrapiUser>>
  updateUser: (input: UpdateUserInput) => Promise<ServiceResult<StrapiUser>>
  deleteUser: (id: number) => Promise<ServiceResult<StrapiUser>>
  findRoles: () => Promise<ServiceResult<{ roles: StrapiRole[] }>>
}

export const createStrapiBase = (config: StrapiBaseConfig): StrapiBaseClient => {
  const headers = buildAuthHeader(config.token)

  const get = <T>(path: string, params?: StrapiQueryParams): Promise<ServiceResult<T>> => {
    const qs = params ? buildQueryString(params) : ''
    return executeRequest<T>(`${config.baseUrl}${path}${qs}`, { method: 'GET', headers })
  }

  const post = <T>(path: string, data: unknown): Promise<ServiceResult<T>> =>
    executeRequest<T>(`${config.baseUrl}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    })

  const put = <T>(path: string, data: unknown): Promise<ServiceResult<T>> =>
    executeRequest<T>(`${config.baseUrl}${path}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    })

  const del = <T>(path: string): Promise<ServiceResult<T>> =>
    executeRequest<T>(`${config.baseUrl}${path}`, { method: 'DELETE', headers })

  const findUsers = (input: FindUsersInput): Promise<ServiceResult<StrapiUser[]>> => {
    const params: StrapiQueryParams = {
      filters: input.filters,
      sort: input.sort,
      pagination: input.pagination
        ? { start: input.pagination.start, limit: input.pagination.limit }
        : undefined,
    }
    return get<StrapiUser[]>(STRAPI_PATHS.users, params)
  }

  const findUser = (id: number): Promise<ServiceResult<StrapiUser>> =>
    get<StrapiUser>(STRAPI_PATHS.user(id))

  const createUser = (input: CreateUserInput): Promise<ServiceResult<StrapiUser>> =>
    post<StrapiUser>(STRAPI_PATHS.users, input)

  const updateUser = ({ id, ...fields }: UpdateUserInput): Promise<ServiceResult<StrapiUser>> =>
    put<StrapiUser>(STRAPI_PATHS.user(id), fields)

  const deleteUser = (id: number): Promise<ServiceResult<StrapiUser>> =>
    del<StrapiUser>(STRAPI_PATHS.user(id))

  const findRoles = (): Promise<ServiceResult<{ roles: StrapiRole[] }>> =>
    get<{ roles: StrapiRole[] }>(STRAPI_PATHS.roles)

  return { get, post, put, del, findUsers, findUser, createUser, updateUser, deleteUser, findRoles }
}

