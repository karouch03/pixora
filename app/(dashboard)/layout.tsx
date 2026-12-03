// app/(dashboard)/layout.tsx
// Layout protégé du tableau de bord — vérifie Auth + appartenance active à une boutique
import { Suspense } from 'react'
import { getStoreContext } from '@/lib/auth/get-store-context'
import { AppShell } from '@/components/layout/app-shell'

async function AuthenticatedLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const ctx = await getStoreContext()

  return (
    <AppShell
      store={ctx.store}
      user={{
        id: ctx.user.id,
        email: ctx.user.email,
        full_name: ctx.profile.full_name,
        avatar_url: ctx.profile.avatar_url,
        preferred_lang: ctx.profile.preferred_lang,
      }}
      userRole={ctx.role}
      isAdmin={ctx.profile.is_super_admin}
    >
      {children}
    </AppShell>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AuthenticatedLayoutContent>{children}</AuthenticatedLayoutContent>
    </Suspense>
  )
}
