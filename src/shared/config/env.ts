const defaultApiUrl = 'http://3.212.166.108/api/v1'

export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || defaultApiUrl).replace(/\/$/, ''),
  appName: import.meta.env.VITE_APP_NAME || 'Frimeet Dashboard',
}
