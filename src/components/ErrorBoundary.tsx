import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-sm border border-black/5">
            <h2 className="font-serif text-2xl font-medium mb-2">Something interrupted your session</h2>
            <p className="text-sm text-[#6B655E] mb-6 leading-relaxed">
              We encountered an unexpected issue while syncing your nutrition log.
            </p>
            <p className="text-xs text-[#9A9288] bg-[#F2ECE3] rounded-xl p-3 mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-3 px-4 rounded-xl bg-[#1C1917] text-white text-sm font-medium hover:bg-black transition-colors"
            >
              Reload Aahara
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
