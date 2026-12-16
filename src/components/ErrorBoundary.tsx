import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full flex items-center justify-center p-6 bg-[#FEF9C3]">
          <div className="max-w-sm w-full rounded-3xl bg-white border-[3px] border-[#1E1B18] shadow-[0_6px_0_#1E1B18] p-6 text-center">
            <h2 className="font-display font-bold text-xl text-[#1E1B18] mb-2">
              Oops! Something went wrong
            </h2>
            <p className="font-hand text-sm text-slate-600 mb-4 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="sketch-btn px-6 py-2.5 rounded-full bg-[#BEF264] font-display font-bold text-base"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
