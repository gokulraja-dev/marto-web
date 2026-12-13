import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ErrorFallback } from './error-fallback'

interface Props {
  children: ReactNode
  /** Custom fallback; defaults to the shared `ErrorFallback`. */
  fallback?: ReactNode
  /** Reporting hook (e.g. a future error-tracking service). Do not pass user data or tokens. */
  onError?: (error: Error, info: ErrorInfo) => void
}

interface State {
  failed: boolean
}

/** Catches render errors in its subtree. Does not catch event-handler or async errors. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info)
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? <ErrorFallback />) : this.props.children
  }
}
