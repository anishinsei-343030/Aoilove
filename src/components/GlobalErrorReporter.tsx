'use client'

import { useEffect } from 'react'
import { reportDiagnostic } from '@/lib/diagnostics'

export function GlobalErrorReporter() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      void reportDiagnostic('pageerror', e.message || 'unknown error')
    }
    const onRejection = (e: PromiseRejectionEvent) => {
      void reportDiagnostic('unhandled-rejection', String(e.reason))
    }
    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  return null
}
