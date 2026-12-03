'use client'
// components/layout/lang-sync.tsx
// Synchronise la langue et la direction RTL/LTR sur <html> et dans le store Zustand
import { useEffect } from 'react'
import { useLangStore } from '@/store/lang-store'
import type { Lang } from '@/lib/i18n/translations'

export function LangSync({ initialLang }: { initialLang?: Lang }) {
  const { lang, setLang } = useLangStore()

  useEffect(() => {
    if (initialLang && initialLang !== lang) {
      setLang(initialLang)
    } else {
      document.documentElement.lang = lang
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    }
  }, [initialLang, lang, setLang])

  return null
}
