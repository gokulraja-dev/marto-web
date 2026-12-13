import { z } from 'zod'

// Limits mirror the backend (UserCreate / LoginRequest). `confirmPassword` is frontend-only.
export const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password').max(128),
})
export type LoginValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    firstname: z
      .string()
      .trim()
      .min(1, 'Enter your first name')
      .max(100, 'Keep it under 100 characters'),
    lastname: z
      .string()
      .trim()
      .min(1, 'Enter your last name')
      .max(100, 'Keep it under 100 characters'),
    email: z.email('Enter a valid email address'),
    password: z.string().min(8, 'Use at least 8 characters').max(128, 'Use at most 128 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    role: z.enum(['BUYER', 'SELLER']),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
export type RegisterValues = z.infer<typeof registerSchema>
