// lib/validations/auth.ts
// Schémas Zod pour la validation des formulaires d'authentification, onboarding et membres
import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().min(1, 'Email requis').email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis').min(6, 'Minimum 6 caractères'),
})

export const registerSchema = z
  .object({
    full_name: z.string().min(1, 'Nom requis').min(2, 'Minimum 2 caractères'),
    email: z.string().min(1, 'Email requis').email('Email invalide'),
    password: z
      .string()
      .min(8, 'Minimum 8 caractères')
      .regex(/[A-Z]/, 'Au moins une majuscule')
      .regex(/[0-9]/, 'Au moins un chiffre'),
    password_confirm: z.string().min(1, 'Confirmation requise'),
    preferred_lang: z.enum(['fr', 'ar']),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['password_confirm'],
  })

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email requis').email('Email invalide'),
})

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Minimum 8 caractères')
      .regex(/[A-Z]/, 'Au moins une majuscule')
      .regex(/[0-9]/, 'Au moins un chiffre'),
    password_confirm: z.string().min(1, 'Confirmation requise'),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['password_confirm'],
  })

export const onboardingSchema = z.object({
  store_name: z
    .string()
    .min(2, 'Minimum 2 caractères')
    .max(100, 'Maximum 100 caractères'),
  store_name_ar: z.string().max(100).optional(),
  business_type: z.string().min(1, "Type d'activité requis"),
  phone: z
    .string()
    .regex(/^[+\d\s()-]{8,20}$/, 'Numéro invalide')
    .optional()
    .or(z.literal('')),
  address: z.string().max(255).optional(),
  city: z.string().max(100).optional(),
  currency: z.literal('TND'),
  preferred_lang: z.enum(['fr', 'ar']),
})

export const addMemberSchema = z.object({
  user_id: z.string().uuid('UUID utilisateur invalide'),
  role: z.enum(['manager', 'cashier', 'accountant', 'viewer']),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
export type OnboardingInput = z.infer<typeof onboardingSchema>
export type AddMemberInput = z.infer<typeof addMemberSchema>
