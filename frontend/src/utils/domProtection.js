// Proteção DOM Global - Executado antes de qualquer outro código
(function() {
  'use strict';
  
  console.log('🛡️ Inicializando proteção DOM global...');
  
  // Salva as referências originais imediatamente
  const OriginalMutationObserver = window.MutationObserver;
  const originalObserve = MutationObserver.prototype.observe;
  
  // Função de validação de target extremamente segura
  function isValidTarget(target) {
    try {
      if (!target) return false;
      if (typeof target !== 'object') return false;
      if (!('nodeType' in target)) return false;
      
      const validNodeTypes = [
        Node.ELEMENT_NODE, 
        Node.DOCUMENT_NODE, 
        Node.DOCUMENT_FRAGMENT_NODE
      ];
      
      if (!validNodeTypes.includes(target.nodeType)) return false;
      
      // Casos especiais para document e body
      if (target === document || target === document.documentElement) return true;
      if (target === document.body && document.body) return true;
      
      // Verifica se está no DOM
      if (document.contains && !document.contains(target)) return false;
      
      return true;
    } catch (error) {
      console.warn('Erro na validação de target:', error);
      return false;
    }
  }
  
  // Substitui MutationObserver globalmente
  window.MutationObserver = function SafeMutationObserver(callback) {
    console.log('🔍 Novo MutationObserver criado:', {
      callback: callback?.name || 'anonymous',
      stack: new Error().stack?.split('\n').slice(0, 3).join('\n')
    });
    
    const observer = new OriginalMutationObserver(callback);
    
    observer.observe = function(target, options) {
      console.log('🔍 Tentativa de observe:', {
        target: target,
        targetType: typeof target,
        nodeType: target?.nodeType,
        tagName: target?.tagName,
        isBody: target === document.body,
        options: options,
        stack: new Error().stack?.split('\n').slice(0, 3).join('\n')
      });
      
      if (!isValidTarget(target)) {
        console.warn('🚫 MutationObserver bloqueado - target inválido:', target);
        return;
      }
      
      try {
        return originalObserve.call(this, target, options);
      } catch (error) {
        console.error('🚫 Erro ao executar observe:', error);
        return;
      }
    };
    
    return observer;
  };
  
  // Preserva propriedades e prototype
  window.MutationObserver.prototype = OriginalMutationObserver.prototype;
  Object.setPrototypeOf(window.MutationObserver, OriginalMutationObserver);
  
  // Interceptador de erros global
  window.addEventListener('error', function(event) {
    if (event.error && event.error.message) {
      const message = event.error.message;
      if (message.includes('MutationObserver') || 
          message.includes('parameter 1 is not of type') ||
          message.includes('Failed to execute') ||
          (message.includes('observe') && message.includes('Node'))) {
        console.warn('🚫 Erro MutationObserver interceptado:', message);
        event.preventDefault();
        event.stopPropagation();
        return false;
      }
    }
  }, true);
  
  console.log('✅ Proteção DOM global ativada');
})();