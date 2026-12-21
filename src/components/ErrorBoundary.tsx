import { Component, ErrorInfo, ReactNode } from 'react';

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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Uncaught app error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#f4ecd8] p-6">
          <div className="max-w-md rounded-2xl border border-[#cfb994] bg-[#fffaf0] p-6 text-center shadow-lg">
            <h1 className="font-display text-2xl font-bold text-[#3a2819] mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-[#6b5844] mb-4 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#2f6f3c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#275e32] cursor-pointer"
            >
              Reload Farm
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
