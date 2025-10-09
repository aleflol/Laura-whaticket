const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'pages', 'CampaignIntelligentModule', 'index.js');

// Mapeamento de classes personalizadas para classes Tailwind corretas
const classReplacements = {
  // Typography
  'text-displaySM': 'text-display-sm',
  'text-displayMD': 'text-display-md',
  'text-textXL': 'text-text-xl',
  'text-textLG': 'text-text-lg',
  'text-textMD': 'text-text-md',
  'text-textSM': 'text-text-sm',
  'text-textXS': 'text-text-xs',

  // Primary colors
  'text-primary-dark': 'text-primary-900',
  'text-primary-medium': 'text-primary-600',
  'text-primary-light': 'text-primary-300',
  'bg-primary-lightSurface': 'bg-primary-50',
  'bg-primary-darkSurface': 'bg-primary-100',
  'bg-primary-medium': 'bg-primary-600',
  'bg-primary-dark': 'bg-primary-900',
  'border-primary-lightSurface': 'border-primary-50',
  'border-primary-darkSurface': 'border-primary-100',
  'border-primary-medium': 'border-primary-600',
  'hover:bg-primary-dark': 'hover:bg-primary-700',

  // Secondary colors
  'text-secondary-medium': 'text-secondary-600',
  'text-secondary-dark': 'text-secondary-900',
  'bg-secondary-lightSurface': 'bg-secondary-50',
  'bg-secondary-darkSurface': 'bg-secondary-100',
  'bg-secondary-medium': 'bg-secondary-600',
  'border-secondary-darkSurface': 'border-secondary-100',
  'border-secondary-medium': 'border-secondary-600',

  // Gray colors
  'text-gray-dark': 'text-gray-900',
  'text-gray-medium': 'text-gray-500',
  'text-gray-mediumLight': 'text-gray-400',
  'bg-gray-lightSurface': 'bg-gray-50',
  'bg-gray-darkSurface': 'bg-gray-100',
  'border-gray-light': 'border-gray-200',
  'border-gray-mediumLight': 'border-gray-400',
  'hover:bg-gray-lightSurface': 'hover:bg-gray-50',
  'hover:text-gray-dark': 'hover:text-gray-900',

  // Success colors
  'text-success-dark': 'text-success-700',
  'text-success-medium': 'text-success-600',
  'bg-success-lightSurface': 'bg-success-50',
  'bg-success-darkSurface': 'bg-success-100',
  'bg-success-medium': 'bg-success-500',
  'bg-success-dark': 'bg-success-700',
  'border-success-darkSurface': 'border-success-100',
  'border-success-medium': 'border-success-500',
  'border-l-success-medium': 'border-l-success-500',

  // Warning colors
  'text-warning-dark': 'text-warning-700',
  'text-warning-medium': 'text-warning-600',
  'bg-warning-lightSurface': 'bg-warning-50',
  'bg-warning-darkSurface': 'bg-warning-100',
  'bg-warning-medium': 'bg-warning-500',
  'border-warning-darkSurface': 'border-warning-100',
  'border-warning-medium': 'border-warning-500',

  // Error colors
  'text-error-dark': 'text-error-700',
  'text-error-medium': 'text-error-500',
  'bg-error-lightSurface': 'bg-error-50',
  'bg-error-darkSurface': 'bg-error-100',
  'bg-error-medium': 'bg-error-500',
  'border-error-darkSurface': 'border-error-100',
  'border-error-medium': 'border-error-500',

  // Base colors
  'bg-base-white': 'bg-white',
  'text-base-white': 'text-white',

  // Border radius
  'rounded-pill': 'rounded-pill'
};

try {
  let content = fs.readFileSync(filePath, 'utf8');
  
  console.log('Corrigindo classes Tailwind...');
  
  // Aplicar todas as substituições
  Object.entries(classReplacements).forEach(([oldClass, newClass]) => {
    const regex = new RegExp(oldClass, 'g');
    const matches = content.match(regex);
    if (matches) {
      console.log(`Substituindo ${matches.length} ocorrências de "${oldClass}" por "${newClass}"`);
      content = content.replace(regex, newClass);
    }
  });

  // Salvar arquivo corrigido
  fs.writeFileSync(filePath, content, 'utf8');
  
  console.log('✅ Classes Tailwind corrigidas com sucesso!');
  console.log('🚀 Agora rode: npm run build');

} catch (error) {
  console.error('❌ Erro ao corrigir classes:', error.message);
}