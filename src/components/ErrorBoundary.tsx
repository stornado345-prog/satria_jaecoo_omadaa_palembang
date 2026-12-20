import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kendala saat memuat halaman.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled UI Error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3F6FA] px-6 py-16">
          <div className="max-w-lg w-full bg-white rounded-2xl p-8 shadow-sm text-center">
            <h1 className="text-2xl font-bold text-[#06172F] mb-3">
              Terjadi Gangguan Tampilan
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Mohon muat ulang halaman. Jika kendala berlanjut, silakan hubungi Satria Tornado langsung melalui WhatsApp 0857-6467-9505.
            </p>
            <p className="text-xs text-slate-400 mb-6 break-words">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-[#0755B8] text-white text-sm font-semibold hover:bg-[#1677FF] transition-colors"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
