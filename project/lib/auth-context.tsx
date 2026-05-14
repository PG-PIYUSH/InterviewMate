"use client"

import { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

type User = {
  name: string
  token: string
  role?: string
  id?: string
}

type AuthContextType = {
  isAuthenticated: boolean
  user: User | null
  login: (userData: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Check localStorage on mount
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
      setIsAuthenticated(true)
    }
  }, [])

  const login = (userData: User) => {
    setUser(userData)
    setIsAuthenticated(true)
    localStorage.setItem('user', JSON.stringify(userData))
    console.log('User logged in:', userData.name)
    
    // Redirect based on user role
    if (userData.role === 'recruiter') {
      router.push('/dashboard/recruiter')
    } else if (userData.role === 'institution') {
      router.push('/dashboard/institution')
    } else {
      router.push('/dashboard/candidate')
    }
  }

  const logout = () => {
    // Attempt server-side logout (revoke token jti)
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const parsed = JSON.parse(stored);
        const token = parsed.token;
        if (token) {
          fetch('http://localhost:4000/user/logout', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }).catch((err) => console.warn('Logout request failed', err));
        }
      }
    } catch (e) {
      console.warn('Error while calling logout endpoint', e);
    }

    // Clear client state
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('user')
    router.push('/signin')
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}