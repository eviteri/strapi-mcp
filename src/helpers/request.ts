import { StrapiQueryParams } from '../types/strapi'

const serializeFilters = (filters: Record<string, unknown>, prefix = 'filters'): string => {
  const parts: string[] = []

  const recurse = (obj: Record<string, unknown>, currentPrefix: string): void => {
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = `${currentPrefix}[${key}]`
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        recurse(value as Record<string, unknown>, fullKey)
      } else if (Array.isArray(value)) {
        value.forEach((item, index) => {
          parts.push(`${fullKey}[${index}]=${encodeURIComponent(String(item))}`)
        })
      } else {
        parts.push(`${fullKey}=${encodeURIComponent(String(value))}`)
      }
    }
  }

  recurse(filters, prefix)
  return parts.join('&')
}

const serializePopulate = (populate: string | Record<string, unknown>): string => {
  if (typeof populate === 'string') {
    return `populate=${encodeURIComponent(populate)}`
  }
  return serializeFilters(populate, 'populate')
}

const serializeSort = (sort: string | string[]): string => {
  if (typeof sort === 'string') {
    return `sort=${encodeURIComponent(sort)}`
  }
  return sort.map((s, i) => `sort[${i}]=${encodeURIComponent(s)}`).join('&')
}

const serializeFields = (fields: string[]): string =>
  fields.map((f, i) => `fields[${i}]=${encodeURIComponent(f)}`).join('&')

const serializePagination = (pagination: NonNullable<StrapiQueryParams['pagination']>): string => {
  const parts: string[] = []
  if (pagination.page !== undefined) parts.push(`pagination[page]=${pagination.page}`)
  if (pagination.pageSize !== undefined) parts.push(`pagination[pageSize]=${pagination.pageSize}`)
  if (pagination.start !== undefined) parts.push(`pagination[start]=${pagination.start}`)
  if (pagination.limit !== undefined) parts.push(`pagination[limit]=${pagination.limit}`)
  return parts.join('&')
}

export const buildQueryString = (params: StrapiQueryParams): string => {
  const parts: string[] = []

  if (params.filters) parts.push(serializeFilters(params.filters))
  if (params.populate) parts.push(serializePopulate(params.populate))
  if (params.sort) parts.push(serializeSort(params.sort))
  if (params.fields) parts.push(serializeFields(params.fields))
  if (params.pagination) parts.push(serializePagination(params.pagination))
  if (params.publicationState) parts.push(`publicationState=${params.publicationState}`)
  if (params.locale) parts.push(`locale=${encodeURIComponent(params.locale)}`)

  const joined = parts.filter(Boolean).join('&')
  return joined ? `?${joined}` : ''
}

export const buildAuthHeader = (token: string): Record<string, string> => ({
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
})
