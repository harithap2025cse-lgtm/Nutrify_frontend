import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nutrify_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// If the token is rejected on a protected call, sign the user out cleanly.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const isAuthCall = url.includes('/users/login') || url.includes('/users/register')
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('nutrify_token')
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  }
)

export default api
