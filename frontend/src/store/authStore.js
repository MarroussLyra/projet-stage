import { create } from 'zustand'
import api from '../lib/axios'

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  loading: false,

  login: async (email, password) => {
  set({ loading: true })
  const res = await api.post('/api/login', { email, password })
  const { user, token } = res.data
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
  set({ user, token, loading: false })
  return user
},

  logout: async () => {
    await api.post('/api/logout')
    localStorage.clear()
    set({ user: null, token: null })
  },

  loadUser: async () => {
    try {
      const res = await api.get('/api/me')
      set({ user: res.data })
    } catch {
      localStorage.clear()
      set({ user: null, token: null })
    }
  },
}))