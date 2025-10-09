const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'pages', 'CampaignIntelligentModule', 'index.js');

try {
  let content = fs.readFileSync(filePath, 'utf8');
  
  console.log('🧹 Limpando código...');
  
  // Remover espaços extras antes de style
  content = content.replace(/ +style=/g, ' style=');
  
  // Atualizar container principal para padrão Dashboard
  content = content.replace(
    '<div className="w-full max-w-7xl mx-auto p-6 space-y-6">',
    '<div className="min-h-screen" style={{ backgroundColor: \'#F9F9F9\' }}>\n      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">'
  );
  
  // Adicionar fechamento extra do container
  const lastDivIndex = content.lastIndexOf('</div>');
  if (lastDivIndex !== -1) {
    content = content.slice(0, lastDivIndex) + '      </div>\n    </div>\n  );' + content.slice(lastDivIndex + 6);
  }
  
  // Corrigir estrutura final
  content = content.replace(/}\s*$/, '');
  content += '\n};\n\n// Adicionar exportação padrão\nexport default CampaignIntelligentModuleContent;\n';
  
  fs.writeFileSync(filePath, content, 'utf8');
  
  console.log('✅ Código limpo!');
  console.log('🚀 Execute: npm run build');

} catch (error) {
  console.error('❌ Erro:', error.message);
}