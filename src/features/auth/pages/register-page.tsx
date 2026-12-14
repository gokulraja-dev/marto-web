import { useForm, useWatch } from 'react-hook-form'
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
import { homePathFor } from '../home-path'
import { registerSchema, type RegisterValues } from '../schemas'

const ROLE_OPTIONS = [
  { value: 'BUYER', label: 'Buy products', hint: 'Browse sellers and place orders.' },
  { value: 'SELLER', label: 'Sell products', hint: 'Open a storefront and receive orders.' },
] as const

export function RegisterPage() {
  useDocumentTitle('Create account')
  const status = useAuthStore((s) => s.status)
  const sessionRole = useAuthStore((s) => s.user?.role)
  const navigate = useNavigate()
  const registerUser = useRegister()

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstname: '',
      lastname: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'BUYER',
    },
  })

  const role = useWatch({ control, name: 'role' })

  if (status === 'initializing') return <SessionLoading />
  if (status === 'authenticated') return <Navigate to={homePathFor(sessionRole)} replace />

  function onSubmit(values: RegisterValues) {
    // confirmPassword is frontend-only; the backend never sees it.
    const payload = {
      firstname: values.firstname,
      lastname: values.lastname,
      email: values.email,
      password: values.password,
      role: values.role,
    }
    registerUser.mutate(payload, {
      onSuccess: () =>
        navigate('/login', {
          replace: true,
          state: { registered: true, email: payload.email, role: payload.role },
        }),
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
      eyebrow="Join Marto"
      title="Create your account"
      intro={
        role === 'SELLER'
          ? 'List your products, receive orders and talk to buyers directly.'
          : 'Discover sellers, ask questions and place orders — all in one place.'
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {errors.root && (
          <p role="alert" className="border border-danger/40 bg-danger/5 p-4 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <fieldset>
          <legend className="block text-sm font-medium text-forest">I want to</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer flex-col rounded-xl border border-line bg-white p-4 shadow-xs transition hover:border-forest/40 has-[:checked]:border-forest has-[:checked]:bg-sage has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest"
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    value={option.value}
                    className="size-4 accent-forest"
                    {...register('role')}
                  />
                  <span className="font-medium text-forest">{option.label}</span>
                </span>
                <span className="mt-1 pl-7 text-sm text-ink-muted">{option.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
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
        <Button type="submit" size="lg" className="w-full" disabled={registerUser.isPending}>
          {registerUser.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {registerUser.isPending ? 'Creating account…' : 'Create account'}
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
