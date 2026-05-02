export type StrapiPagination = {
  page: number
  pageSize: number
  pageCount: number
  total: number
}

export type StrapiMeta = {
  pagination?: StrapiPagination
}

export type StrapiV4Attributes = Record<string, unknown>

export type StrapiV4Entry = {
  id: number
  attributes: StrapiV4Attributes
}

export type StrapiV4SingleResponse<T = StrapiV4Attributes> = {
  data: { id: number; attributes: T }
  meta: StrapiMeta
}

export type StrapiV4ListResponse<T = StrapiV4Attributes> = {
  data: Array<{ id: number; attributes: T }>
  meta: StrapiMeta
}

export type StrapiV5Entry = {
  id: number
  documentId: string
} & Record<string, unknown>

export type StrapiV5SingleResponse = {
  data: StrapiV5Entry
  meta: StrapiMeta
}

export type StrapiV5ListResponse = {
  data: StrapiV5Entry[]
  meta: StrapiMeta
}

export type StrapiUser = {
  id: number
  username: string
  email: string
  confirmed: boolean
  blocked: boolean
  role?: {
    id: number
    name: string
    type: string
  }
  createdAt: string
  updatedAt: string
}

export type StrapiRole = {
  id: number
  name: string
  description: string
  type: string
  nb_users?: number
}

export type StrapiQueryParams = {
  filters?: Record<string, unknown>
  populate?: string | Record<string, unknown>
  sort?: string | string[]
  pagination?: {
    page?: number
    pageSize?: number
    start?: number
    limit?: number
  }
  fields?: string[]
  publicationState?: 'live' | 'preview'
  locale?: string
}

export type ServiceResult<T> =
  | { data: T; error: null }
  | { data: null; error: StrapiError }

export type StrapiError = {
  status: number
  message: string
  details?: unknown
}
