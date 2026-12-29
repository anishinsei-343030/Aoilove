'use client'

import { Component, type ReactNode } from 'react'
import { reportDiagnostic } from '@/lib/diagnostics'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  // Serializable boolean prop so Server Components can opt into the reload fallback
  // without passing functions/event handlers across the RSC boundary.
  withFallback?: boolean
  label?: string
}
interface State { hasError: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error) {
    void reportDiagnostic('react-error', `${this.props.label ?? 'ui'}: ${error.message}`)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    if (this.props.fallback !== undefined) return this.props.fallback
    if (this.props.withFallback) {
      return (
        <main className="relative z-10 min-h-screen flex items-center justify-center px-6 text-center">
          <div className="max-w-sm p-6 rounded-2xl bg-glass border border-glass-border">
            <p className="text-text-primary/80 text-base mb-4">
              This page stumbled for a moment. Let&apos;s try that again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2 rounded-full border border-starlight/40 text-starlight text-sm hover:bg-starlight/10 transition-colors"
            >
              Reload page
            </button>
          </div>
        </main>
      )
    }
    return null
  }
}
