import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Application error", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-surface px-6 text-on-surface">
          <div className="w-full max-w-lg rounded-2xl border border-outline-variant bg-surface-container-lowest p-8 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-tertiary">
              Unexpected error
            </p>
            <h1 className="mt-3 font-display-xl text-3xl font-semibold">
              The matchday feed broke.
            </h1>
            <p className="mt-3 text-sm text-on-surface-variant">
              {this.state.message ||
                "Something went wrong while rendering this screen."}
            </p>
            <button
              type="button"
              className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary"
              onClick={() => {
                this.setState({ hasError: false, message: "" });
                window.location.assign("/");
              }}
            >
              Back to home
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
