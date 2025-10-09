import React from 'react';

class SafeComponentWrapper extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Atualiza o state para mostrar a UI de fallback
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log do erro para debugging
    console.error('SafeComponentWrapper capturou um erro:', error, errorInfo);
    
    // Se o erro está relacionado a MutationObserver, tenta recovery
    if (error.message && error.message.includes('MutationObserver')) {
      console.log('Tentando recovery de MutationObserver...');
      
      // Reset após um pequeno delay
      setTimeout(() => {
        this.setState({ hasError: false, error: null });
      }, 2000);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full max-w-4xl mx-auto p-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Erro temporário detectado
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>
                    O componente encontrou um erro técnico e está se recuperando. 
                    Aguarde um momento...
                  </p>
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    className="bg-yellow-50 text-yellow-800 rounded-md p-2 text-sm hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-yellow-600 focus:ring-offset-2 focus:ring-offset-yellow-50"
                    onClick={() => window.location.reload()}
                  >
                    Recarregar página
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default SafeComponentWrapper;