import { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

import { StrapiError, ServiceResult } from '../types/strapi'

export const buildError = (status: number, message: string, details?: unknown): StrapiError => ({
  status,
  message,
  details,
})

export const buildSuccess = <T>(data: T): ServiceResult<T> => ({
  data,
  error: null,
})

export const buildFailure = <T>(error: StrapiError): ServiceResult<T> => ({
  data: null,
  error,
})

export const parseStrapiErrorBody = async (response: Response): Promise<StrapiError> => {
  try {
    const body = await response.json() as { error?: { message?: string; details?: unknown } }
    const message = body.error?.message ?? response.statusText
    return buildError(response.status, message, body.error?.details)
  } catch {
    return buildError(response.status, response.statusText)
  }
}

export const mcpTextContent = (value: unknown): CallToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(value, null, 2) }],
})

export const mcpErrorContent = (error: StrapiError): CallToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(error, null, 2) }],
  isError: true,
})
