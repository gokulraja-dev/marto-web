import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth-store'
import { fetchCurrentUser, login, logoutRequest, registerBuyer } from './auth-api'
import { endSession } from './session'

export function useRegister() {
  return useMutation({ mutationFn: registerBuyer })
}

export function useLogin() {
  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { access_token } = await login(credentials)
      const { setAccessToken, setUser, setAnonymous } = useAuthStore.getState()
      setAccessToken(access_token)
      try {
        // The login response has no role; /auth/me is the source of truth.
        setUser(await fetchCurrentUser())
      } catch (error) {
        setAnonymous()
        throw error
      }
    },
  })
}

export function useLogout() {
  const navigate = useNavigate()
  return useMutation({
    mutationFn: logoutRequest,
    // Clear local state even if the request fails: the user asked to sign out.
    onSettled: () => {
      endSession({ byUser: true })
      navigate('/')
    },
  })
}
