export const routes = {
  catalogue: '/',
  record: '/regles/:identifier',
} as const

export function withIdentifier(path: string, identifier: string): string {
  return path.replace(':identifier', encodeURIComponent(identifier))
}

export function recordPath(identifier: string): string {
  return withIdentifier(routes.record, identifier)
}

// useFetch infers the response type of the server route from this template literal type
export function recordApiPath(identifier: string): `/api/records/${string}` {
  return `/api/records/${encodeURIComponent(identifier)}`
}
