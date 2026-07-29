import React, { Component, type ReactNode } from 'react';

interface Props { children: ReactNode }
interface State { hasError: boolean; error: Error | null }

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen grid place-items-center p-8 text-center" dir="rtl">
          <div>
            <h1 className="text-xl font-black mb-4">حدث خطأ غير متوقع</h1>
            <p className="text-sm opacity-60 mb-6">{this.state.error?.message}</p>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/'; }}
              className="px-6 py-2 rounded-xl font-bold text-sm"
              style={{ background: 'var(--gold)', color: 'var(--bg-page)' }}
            >
              العودة إلى الرئيسية
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
