const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'pages', 'CampaignIntelligentModule', 'index.js');

try {
  let content = fs.readFileSync(filePath, 'utf8');
  
  console.log('🎨 Aplicando padrão do Dashboard...');
  
  // Remover imports desnecessários de Card components se existirem
  content = content.replace(/import.*Card.*from.*card.*;\n?/g, '');
  
  // Substituir componentes Card por divs simples com estilo inline (padrão Dashboard)
  content = content.replace(/<Card className="[^"]*">/g, '<div className="bg-white rounded-xl border shadow-sm" style={{ borderColor: \'#DDDDDD\' }}>');
  content = content.replace(/<\/Card>/g, '</div>');
  
  // Substituir CardHeader por div simples
  content = content.replace(/<CardHeader[^>]*>/g, '<div className="p-4 pb-2">');
  content = content.replace(/<\/CardHeader>/g, '</div>');
  
  // Substituir CardTitle por h3 simples
  content = content.replace(/<CardTitle[^>]*>/g, '<h3 className="text-sm font-medium" style={{ color: \'#5E5E5E\' }}>');
  content = content.replace(/<\/CardTitle>/g, '</h3>');
  
  // Substituir CardContent por div simples
  content = content.replace(/<CardContent[^>]*>/g, '<div className="px-4 pb-4">');
  content = content.replace(/<\/CardContent>/g, '</div>');
  
  // Substituir classes de cor customizadas por estilos inline
  content = content.replace(/text-primary-\d+/g, 'inline-color-primary');
  content = content.replace(/text-success-\d+/g, 'inline-color-success');
  content = content.replace(/text-secondary-\d+/g, 'inline-color-secondary');
  content = content.replace(/text-warning-\d+/g, 'inline-color-warning');
  content = content.replace(/text-gray-\d+/g, 'inline-color-gray');
  
  // Substituir por estilos inline depois
  content = content.replace(/inline-color-primary/g, '" style={{ color: \'#00142a\' }}');
  content = content.replace(/inline-color-success/g, '" style={{ color: \'#00CC00\' }}');
  content = content.replace(/inline-color-secondary/g, '" style={{ color: \'#b48032\' }}');
  content = content.replace(/inline-color-warning/g, '" style={{ color: \'#FFCC00\' }}');
  content = content.replace(/inline-color-gray/g, '" style={{ color: \'#5E5E5E\' }}');
  
  // Corrigir className quebrados
  content = content.replace(/className="[^"]*" style=/g, (match) => {
    return match.replace('" style=', ' " style=');
  });
  
  fs.writeFileSync(filePath, content, 'utf8');
  
  console.log('✅ Padrão do Dashboard aplicado!');
  console.log('🚀 Execute: npm run build');

} catch (error) {
  console.error('❌ Erro:', error.message);
}