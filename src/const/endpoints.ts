export const STRAPI_PATHS = {
  api: (contentType: string) => `/api/${contentType}`,
  apiEntry: (contentType: string, id: string | number) => `/api/${contentType}/${id}`,
  users: '/api/users',
  user: (id: number) => `/api/users/${id}`,
  usersMe: '/api/users/me',
  usersCount: '/api/users/count',
  roles: '/api/users-permissions/roles',
  role: (id: number) => `/api/users-permissions/roles/${id}`,
} as const
