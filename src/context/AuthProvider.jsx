import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'

function decodeToken(token) {
  try {
    const encodedPayload = token.split('.')[1]
    if (!encodedPayload) return null

    const base64 = encodedPayload
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(encodedPayload.length / 4) * 4, '=')
    const bytes = atob(base64)
    const decoded = JSON.parse(decodeURIComponent(
      Array.from(bytes, character =>
        `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`
      ).join('')
    ))

    if (!decoded || typeof decoded !== 'object') return null
    return decoded.exp && decoded.exp * 1000 <= Date.now() ? null : decoded
  } catch {
    return null
  }
}

function readStoredToken() {
  const storedToken = localStorage.getItem('nutrify_token')
  if (!storedToken) return null
  if (decodeToken(storedToken)) return storedToken

  localStorage.removeItem('nutrify_token')
  return null
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken)
  const user = useMemo(() => token ? decodeToken(token) : null, [token])

  useEffect(() => {
    if (!user?.exp) return undefined

    const remaining = user.exp * 1000 - Date.now()
    const timeout = window.setTimeout(() => {
      localStorage.removeItem('nutrify_token')
      setToken(null)
    }, Math.max(0, Math.min(remaining, 2147483647)))

    return () => window.clearTimeout(timeout)
  }, [user])

  const login = useCallback(nextToken => {
    const account = decodeToken(nextToken)
    if (!account) {
      throw new Error('The server returned an invalid sign-in token.')
    }

    localStorage.setItem('nutrify_token', nextToken)
    setToken(nextToken)
    return account
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('nutrify_token')
    setToken(null)
  }, [])

  const value = useMemo(
    () => ({ token, user, login, logout }),
    [token, user, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
