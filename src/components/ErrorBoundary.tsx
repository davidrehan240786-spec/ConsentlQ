import * as React from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  declare props: Readonly<ErrorBoundaryProps>;
  declare state: ErrorBoundaryState;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error("ConsentIQ runtime error boundary caught:", error, errorInfo);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleGoHome = (): void => {
    window.location.assign("/");
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-[100dvh] bg-black text-white flex items-center justify-center p-4 sm:p-6"
        >
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-red-500/15 border border-red-500/25 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5 text-red-400" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  Something went wrong
                </h1>
                <p className="text-xs text-white/50">
                  ConsentIQ encountered an unexpected runtime error.
                </p>
              </div>
            </div>

            {this.state.error?.message && (
              <div className="rounded-2xl border border-white/10 bg-black/50 p-4 overflow-x-auto">
                <p className="font-mono text-xs text-red-300 break-words">
                  {this.state.error.message}
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-white text-black font-bold text-sm px-5 py-2.5 hover:bg-white/90 transition-colors cursor-pointer"
              >
                <RotateCcw className="size-4" />
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 text-white font-semibold text-sm px-5 py-2.5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Home className="size-4" />
                Back to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
