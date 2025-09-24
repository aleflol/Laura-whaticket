const fs = require('fs');
const path = require('path');

function updateBaileysImports(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      updateBaileysImports(filePath);
    } else if (file.endsWith('.ts') || file.endsWith('.js')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Substituir imports
      const updated = content.replace(/@adiwajshing\/baileys/g, 'baileys');
      
      if (content !== updated) {
        fs.writeFileSync(filePath, updated);
        console.log(`✅ Atualizado: ${filePath}`);
      }
    }
  });
}

console.log('🔄 Atualizando imports do Baileys...');
updateBaileysImports('./src');
console.log('✅ Todos os imports atualizados!');