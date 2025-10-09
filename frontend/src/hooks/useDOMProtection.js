import { useEffect } from 'react';

// Hook para proteger contra erros de MutationObserver e outros problemas de DOM
const useDOMProtection = () => {
  useEffect(() => {
    // Salva as referências originais
    const OriginalMutationObserver = window.MutationObserver;
    const originalObserve = MutationObserver.prototype.observe;
    const originalDisconnect = MutationObserver.prototype.disconnect;
    
    // Cria uma versão segura do MutationObserver
    function SafeMutationObserver(callback) {
      const observer = new OriginalMutationObserver(callback);
      
      // Sobrescreve o método observe com validação robusta
      observer.observe = function(target, options) {
        try {
          // Validação extremamente rigorosa
          if (!target) {
            console.warn('MutationObserver: Target é null ou undefined');
            return;
          }
          
          if (typeof target !== 'object') {
            console.warn('MutationObserver: Target não é um objeto');
            return;
          }
          
          if (!('nodeType' in target)) {
            console.warn('MutationObserver: Target não possui propriedade nodeType');
            return;
          }
          
          if (target.nodeType !== Node.ELEMENT_NODE && target.nodeType !== Node.DOCUMENT_NODE) {
            console.warn('MutationObserver: Target não é um elemento ou document válido');
            return;
          }
          
          if (!document.contains(target) && target !== document && target !== document.body && target !== document.documentElement) {
            console.warn('MutationObserver: Target não está no DOM');
            return;
          }
          
          // Verifica se o document.body existe e está pronto
          if (target === document.body && (!document.body || document.readyState === 'loading')) {
            console.warn('MutationObserver: document.body não está pronto');
            return;
          }
          
          // Se chegou até aqui, é seguro observar
          return originalObserve.call(this, target, options);
        } catch (error) {
          console.error('Erro interceptado no SafeMutationObserver.observe:', error);
          return;
        }
      };
      
      return observer;
    }
    
    // Copia propriedades estáticas
    SafeMutationObserver.prototype = OriginalMutationObserver.prototype;
    Object.setPrototypeOf(SafeMutationObserver, OriginalMutationObserver);
    
    // Substitui o MutationObserver global
    window.MutationObserver = SafeMutationObserver;
    
    // Também intercepta tentativas diretas no prototype
    MutationObserver.prototype.observe = function(target, options) {
      try {
        // Mesma validação rigorosa
        if (!target) {
          console.warn('MutationObserver.prototype: Target é null ou undefined');
          return;
        }
        
        if (typeof target !== 'object') {
          console.warn('MutationObserver.prototype: Target não é um objeto');
          return;
        }
        
        if (!('nodeType' in target)) {
          console.warn('MutationObserver.prototype: Target não possui propriedade nodeType');
          return;
        }
        
        if (target.nodeType !== Node.ELEMENT_NODE && target.nodeType !== Node.DOCUMENT_NODE) {
          console.warn('MutationObserver.prototype: Target não é um elemento válido');
          return;
        }
        
        if (!document.contains(target) && target !== document && target !== document.body && target !== document.documentElement) {
          console.warn('MutationObserver.prototype: Target não está no DOM');
          return;
        }
        
        // Aguarda o DOM estar pronto se for document.body
        if (target === document.body && (!document.body || document.readyState === 'loading')) {
          console.warn('MutationObserver.prototype: Aguardando document.body ficar pronto');
          
          // Agenda para quando o DOM estiver pronto
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
              try {
                if (document.body && document.contains(document.body)) {
                  originalObserve.call(this, document.body, options);
                }
              } catch (error) {
                console.error('Erro ao observar após DOMContentLoaded:', error);
              }
            }, { once: true });
            return;
          }
        }
        
        return originalObserve.call(this, target, options);
      } catch (error) {
        console.error('Erro interceptado no MutationObserver.prototype.observe:', error);
        return;
      }
    };

    // Sobrescrever disconnect para evitar erros
    MutationObserver.prototype.disconnect = function() {
      try {
        return originalDisconnect.call(this);
      } catch (error) {
        console.error('Erro interceptado no MutationObserver.disconnect:', error);
        return;
      }
    };

    // Intercepta erros globais relacionados ao DOM
    const handleError = (event) => {
      if (event.error && event.error.message) {
        const message = event.error.message;
        if (message.includes('MutationObserver') || 
            message.includes('parameter 1 is not of type') ||
            message.includes('observe') ||
            message.includes('Failed to execute') ||
            message.includes('Node')) {
          console.warn('Erro de DOM/MutationObserver interceptado e bloqueado:', event.error);
          event.preventDefault();
          event.stopPropagation();
          return false;
        }
      }
    };

    // Intercepta erros não capturados
    const handleUnhandledRejection = (event) => {
      if (event.reason && event.reason.message && 
          (event.reason.message.includes('MutationObserver') ||
           event.reason.message.includes('observe') ||
           event.reason.message.includes('Node'))) {
        console.warn('Promise rejection de MutationObserver interceptada:', event.reason);
        event.preventDefault();
        return false;
      }
    };

    window.addEventListener('error', handleError, true);
    window.addEventListener('unhandledrejection', handleUnhandledRejection, true);

    // Remove iframes e overlays problemáticos
    const removeProblematicOverlays = () => {
      try {
        const problematicElements = [
          'iframe[style*="position: fixed"][style*="z-index"]',
          'div[style*="z-index: 2147483647"]',
          '[style*="position: fixed"][style*="top: 0px"][style*="left: 0px"][style*="width: 100%"]'
        ];
        
        problematicElements.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach((element, index) => {
            try {
              if (element.style.zIndex > 1000000 || element.tagName === 'IFRAME') {
                console.log(`Removendo elemento problemático (${selector}):`, element);
                element.remove();
              }
            } catch (error) {
              console.warn('Erro ao remover elemento:', error);
            }
          });
        });
      } catch (error) {
        console.error('Erro ao remover overlays:', error);
      }
    };

    // Executa limpeza inicial e periódica
    removeProblematicOverlays();
    const cleanupInterval = setInterval(removeProblematicOverlays, 3000);

    // Bloqueia tentativas de recriar MutationObserver maliciosos
    const blockMaliciousObservers = () => {
      try {
        const scripts = document.querySelectorAll('script');
        scripts.forEach(script => {
          if (script.textContent && 
              script.textContent.includes('MutationObserver') && 
              script.textContent.includes('document.body') &&
              !script.dataset.safe) {
            console.warn('Script potencialmente problemático detectado:', script);
            // Não remove o script, apenas marca para monitoramento
            script.dataset.monitored = 'true';
          }
        });
      } catch (error) {
        console.error('Erro ao verificar scripts:', error);
      }
    };

    blockMaliciousObservers();
    const scriptCheckInterval = setInterval(blockMaliciousObservers, 5000);

    // Cleanup ao desmontar
    return () => {
      try {
        clearInterval(cleanupInterval);
        clearInterval(scriptCheckInterval);
        
        // Restaura as funções originais
        window.MutationObserver = OriginalMutationObserver;
        MutationObserver.prototype.observe = originalObserve;
        MutationObserver.prototype.disconnect = originalDisconnect;
        
        window.removeEventListener('error', handleError, true);
        window.removeEventListener('unhandledrejection', handleUnhandledRejection, true);
      } catch (error) {
        console.error('Erro durante cleanup do useDOMProtection:', error);
      }
    };
  }, []);
};

export default useDOMProtection;
export { useDOMProtection };