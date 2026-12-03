// app/(dashboard)/dashboard/page.tsx
// Tableau de bord principal — protégé par (dashboard)/layout.tsx + Suspense
import { Suspense } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getStoreContext } from '@/lib/auth/get-store-context'
import { formatTND } from '@/lib/utils'
import {
  TrendingUp,
  ShoppingCart,
  Package,
  AlertTriangle,
  Users,
  CreditCard,
  UserCog,
  Settings,
} from 'lucide-react'

async function DashboardContent() {
  const ctx = await getStoreContext()
  const supabase = await createClient()
  const storeId = ctx.store.id
  const lang = ctx.profile.preferred_lang
  const isRTL = lang === 'ar'
  const today = new Date().toISOString().split('T')[0]

  const [salesRes, expensesRes, productsRes, customersRes] = await Promise.all([
    supabase
      .from('sales')
      .select('total_amount, amount_paid')
      .eq('store_id', storeId)
      .gte('sale_date', today),
    supabase
      .from('expenses')
      .select('amount')
      .eq('store_id', storeId)
      .eq('expense_date', today),
    supabase
      .from('products')
      .select('id, quantity, low_stock_alert')
      .eq('store_id', storeId)
      .eq('is_active', true),
    supabase
      .from('customers')
      .select('credit_balance')
      .eq('store_id', storeId)
      .gt('credit_balance', 0),
  ])

  const todaySales = (salesRes.data ?? []).reduce((s, r) => s + Number(r.total_amount ?? 0), 0)
  const todayExpenses = (expensesRes.data ?? []).reduce((s, r) => s + Number(r.amount ?? 0), 0)
  const totalCredit = (customersRes.data ?? []).reduce((s, r) => s + Number(r.credit_balance ?? 0), 0)
  const lowStockCount = (productsRes.data ?? []).filter(
    (p) => Number(p.quantity) <= Number(p.low_stock_alert)
  ).length

  const kpis = [
    {
      label: isRTL ? 'مبيعات اليوم' : "Ventes aujourd'hui",
      value: formatTND(todaySales, lang),
      icon: <TrendingUp size={20} />,
      color: 'text-green-600 bg-green-100',
    },
    {
      label: isRTL ? 'مصاريف اليوم' : "Dépenses aujourd'hui",
      value: formatTND(todayExpenses, lang),
      icon: <CreditCard size={20} />,
      color: 'text-orange-600 bg-orange-100',
    },
    {
      label: isRTL ? 'ديون العملاء' : 'Crédit clients',
      value: formatTND(totalCredit, lang),
      icon: <Users size={20} />,
      color: 'text-purple-600 bg-purple-100',
    },
    {
      label: isRTL ? 'تنبيهات المخزون' : 'Alertes stock bas',
      value: String(lowStockCount),
      icon: <AlertTriangle size={20} />,
      color: 'text-red-600 bg-red-100',
    },
  ]

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isRTL ? 'لوحة القيادة' : 'Tableau de bord'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {new Date().toLocaleDateString(isRTL ? 'ar-TN' : 'fr-TN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        {(ctx.role === 'owner' || ctx.role === 'manager' || ctx.profile.is_super_admin) && (
          <div className="flex items-center gap-2">
            <Link
              href="/settings/members"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <UserCog size={16} />
              <span>{isRTL ? 'الأعضاء والأدوار' : 'Membres & Rôles'}</span>
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              <Settings size={16} />
              <span>{isRTL ? 'إعدادات المتجر' : 'Paramètres'}</span>
            </Link>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">{kpi.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1.5">{kpi.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.color}`}>
                {kpi.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Emplacements modules à venir */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs h-60 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <ShoppingCart size={36} className="mx-auto mb-3 opacity-35" />
            <p className="text-sm">
              {isRTL ? 'إحصائيات المبيعات (المرحلة القادمة)' : 'Analytique des ventes (prochaine étape)'}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs h-60 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <Package size={36} className="mx-auto mb-3 opacity-35" />
            <p className="text-sm">
              {isRTL ? 'أفضل المنتجات مبيعاً (المرحلة القادمة)' : 'Top produits vendus (prochaine étape)'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded-lg" />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-white rounded-2xl border border-gray-100" />
            ))}
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  )
}
