import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'
import { parseApiError } from '../api-errors'
import { useRegister } from '../api/use-auth-mutations'
import { AuthLayout } from '../components/auth-layout'
import { SessionLoading } from '../components/session-loading'
import { registerSchema, type RegisterValues } from '../schemas'

export function RegisterPage() {
  useDocumentTitle('Create account')
  const status = useAuthStore((s) => s.status)
  const navigate = useNavigate()
  const registerBuyer = useRegister()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstname: '', lastname: '', email: '', password: '', confirmPassword: '' },
  })

  if (status === 'initializing') return <SessionLoading />
  if (status === 'authenticated') return <Navigate to="/" replace />

  function onSubmit(values: RegisterValues) {
    // confirmPassword is frontend-only; the backend never sees it.
    const payload = {
      firstname: values.firstname,
      lastname: values.lastname,
      email: values.email,
      password: values.password,
    }
    registerBuyer.mutate(payload, {
      onSuccess: () =>
        navigate('/login', { replace: true, state: { registered: true, email: payload.email } }),
      onError: (error) => {
        const { status, fieldErrors } = parseApiError(error)
        if (status === 409) {
          setError('email', {
            message: 'This email is already registered. Try signing in instead.',
          })
        } else if (Object.keys(fieldErrors).length > 0) {
          for (const [field, message] of Object.entries(fieldErrors)) {
            setError(field as keyof typeof fieldErrors, { message })
          }
        } else {
          setError('root', { message: 'Something went wrong. Please try again.' })
        }
      },
    })
  }

  return (
    <AuthLayout
      eyebrow="Join as a buyer"
      title="Create your account"
      intro="Discover sellers, ask questions and place orders — all in one place."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {errors.root && (
          <p role="alert" className="border border-danger/40 bg-danger/5 p-4 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="First name"
            autoComplete="given-name"
            error={errors.firstname?.message}
            {...register('firstname')}
          />
          <TextField
            label="Last name"
            autoComplete="family-name"
            error={errors.lastname?.message}
            {...register('lastname')}
          />
        </div>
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
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register('password')}
        />
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" className="w-full" disabled={registerBuyer.isPending}>
          {registerBuyer.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {registerBuyer.isPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-8 text-sm text-ink-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-forest underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
