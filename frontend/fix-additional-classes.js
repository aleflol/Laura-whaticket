const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'pages', 'CampaignIntelligentModule', 'index.js');

// Correções adicionais específicas
const additionalReplacements = {
  // Classes que podem não existir - substituir por equivalentes
  'text-gray-mediumLight': 'text-gray-400',
  'hover:bg-gray-lightSurface': 'hover:bg-gray-50',
  'hover:text-gray-dark': 'hover:text-gray-900',
  'hover:border-gray-mediumLight': 'hover:border-gray-400',
  'focus:border-primary-medium': 'focus:border-primary-600'
};

try {
  let content = fs.readFileSync(filePath, 'utf8');
  
  console.log('Aplicando correções adicionais...');
  
  // Aplicar correções adicionais
  Object.entries(additionalReplacements).forEach(([oldClass, newClass]) => {
    const regex = new RegExp(oldClass, 'g');
    const matches = content.match(regex);
    if (matches) {
      console.log(`Corrigindo ${matches.length} ocorrências de "${oldClass}" para "${newClass}"`);
      content = content.replace(regex, newClass);
    }
  });

  // Salvar arquivo corrigido
  fs.writeFileSync(filePath, content, 'utf8');
  
  console.log('✅ Correções adicionais aplicadas!');

} catch (error) {
  console.error('❌ Erro ao aplicar correções adicionais:', error.message);
}