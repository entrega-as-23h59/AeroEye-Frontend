export function resolveStorageUrl(raw) {
  if (!raw) return ''
  const value = String(raw).trim()
  if (/^(https?:\/\/|data:|blob:)/i.test(value)) return value

  const baseUrl = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
  const cleanPath = value.replace(/^\/+/, '')

  if (!baseUrl) {
    return cleanPath.startsWith('storage/') ? `/${cleanPath}` : `/storage/${cleanPath}`
  }

  if (cleanPath.startsWith('storage/')) {
    return `${baseUrl}/${cleanPath}`
  }

  return `${baseUrl}/storage/${cleanPath}`
}
