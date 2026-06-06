import { Component, type ReactNode, type ErrorInfo } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="flex min-h-screen items-center justify-center bg-black p-8 text-center">
          <div className="max-w-md">
            <p className="font-display text-3xl text-mysl-red">Something broke</p>
            <pre className="mt-4 overflow-auto rounded border border-mysl-muted/30 bg-[#111] p-4 text-left font-sans text-xs text-mysl-offwhite">
              {this.state.error?.message ?? "Unknown error"}
            </pre>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-full bg-mysl-red px-6 py-2 font-sans text-sm text-white"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}