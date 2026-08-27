import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error in component tree:', error, errorInfo);
  }

  public handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          style={{
            width: '100vw',
            height: '100vh',
            background: '#0b1329',
            backgroundImage: 'radial-gradient(circle at center, #1e293b 0%, #0b1329 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            padding: '24px',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              maxWidth: '480px',
              width: '100%',
              background: 'rgba(15, 23, 42, 0.95)',
              border: '2px solid #ca8a04',
              borderRadius: '20px',
              padding: '32px 24px',
              textAlign: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚓</div>
            <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#facc15', margin: '0 0 12px 0' }}>
              عذراً، حدث خطأ غير متوقع في اللعبة
            </h2>
            <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '24px' }}>
              تم حفظ تقدمك وبياناتك في الأمان. يمكنك الضغط على الزر أدناه لإعادة تشغيل اللعبة ومواصلة مغامرتك البحرية.
            </p>
            <button
              onClick={this.handleReload}
              style={{
                backgroundColor: '#ca8a04',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '14px 28px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(202, 138, 4, 0.4)',
                transition: 'all 0.2s',
              }}
            >
              🔄 إعادة تشغيل اللعبة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
