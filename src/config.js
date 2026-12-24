// Default API URL sent to the drone during Bluetooth provisioning.
// The drone's firmware appends `/api/...` to this base (see src/tokenManager.py).
export const DEFAULT_API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(
  /\/+$/,
  '',
)

export const API_BASE_URL = `${DEFAULT_API_URL}/api`
