import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally omit telemetry/external error reporting to preserve user privacy
  }

  private handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="app-shell flex min-h-[100dvh] w-full items-center justify-center p-6">
          <div className="glass-frosted-panel max-w-md w-full rounded-3xl p-6 text-center space-y-4 text-slate-900">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">V.ROUTE</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              화면을 불러오는 중 일시적인 문제가 발생했어요. 새로고침하면 바로 복구됩니다.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="lg-cta-sky inline-flex min-h-[44px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-bold cursor-pointer"
            >
              다시 불러오기
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
