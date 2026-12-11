import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6 py-12 text-[#F5EFE6]">
          <div className="glass-surface-strong max-w-lg w-full p-8 text-center">
            <h1 className="font-serif text-3xl font-medium text-[#FAF4EC]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone-300">
              We couldn’t complete the database request. Please refresh and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[40px] items-center bg-[#9F1239] px-5 py-2 text-xs font-medium text-[#FAF4EC] transition-colors hover:bg-[#BE185D] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
