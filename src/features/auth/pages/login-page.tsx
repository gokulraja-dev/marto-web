import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'
import { parseApiError } from '../api-errors'
import { useLogin } from '../api/use-auth-mutations'
import { AuthLayout } from '../components/auth-layout'
import { SessionLoading } from '../components/session-loading'
import { homePathFor } from '../home-path'
import { loginSchema, type LoginValues } from '../schemas'

interface LoginState {
  from?: string
  registered?: boolean
  email?: string
  role?: 'BUYER' | 'SELLER'
}

export function LoginPage() {
  useDocumentTitle('Sign in')
  const status = useAuthStore((s) => s.status)
  const role = useAuthStore((s) => s.user?.role)
  const state = (useLocation().state as LoginState | null) ?? {}
  const login = useLogin()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: state.email ?? '', password: '' },
  })

  if (status === 'initializing') return <SessionLoading />
  // Signed in (including right after a successful login): continue to where they were headed.
  if (status === 'authenticated') return <Navigate to={state.from ?? homePathFor(role)} replace />

  function onSubmit(values: LoginValues) {
    login.mutate(values, {
      onError: (error) => {
        const { status, detail } = parseApiError(error)
        const message =
          status === 401 || status === 403
            ? (detail ?? 'Invalid email or password')
            : 'Something went wrong. Please try again.'
        setError('root', { message })
      },
    })
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in"
      intro="Pick up your conversations and orders where you left them."
    >
      {state.registered && (
        <p role="status" className="mb-6 flex items-start gap-3 bg-sage p-4 text-sm text-forest">
          <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0" />
          {state.role === 'SELLER'
            ? 'Account created. Sign in to set up your seller profile.'
            : 'Account created. Sign in to continue.'}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {errors.root && (
          <p role="alert" className="border border-danger/40 bg-danger/5 p-4 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>
          {login.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-8 text-sm text-ink-muted">
        New to Marto?{' '}
        <Link to="/register" className="font-medium text-forest underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
