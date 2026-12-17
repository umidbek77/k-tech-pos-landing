import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-muted px-4">
        <div className="text-center">
          <h1 className="mb-3 text-2xl font-bold">Xatolik yuz berdi / Произошла ошибка / Something went wrong</h1>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 rounded-lg bg-primary px-5 py-2 font-semibold text-primary-foreground"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
