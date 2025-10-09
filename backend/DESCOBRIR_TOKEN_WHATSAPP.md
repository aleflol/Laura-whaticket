# 🔍 Como Descobrir o Token Correto do WhatsApp

## 📊 **Consultar Tokens no Banco:**

### **SQL para verificar tokens:**
```sql
SELECT id, name, token, companyId, status FROM Whatsapps WHERE companyId = 1;
```

### **Ou via Node.js (se tiver acesso ao console):**
```javascript
const { Whatsapp } = require('./src/models');
Whatsapp.findAll({ where: { companyId: 1 } }).then(whatsapps => {
  whatsapps.forEach(w => {
    console.log(`ID: ${w.id}, Nome: ${w.name}, Token: ${w.token}`);
  });
});
```

## 🔧 **Criar Token de Teste:**

### **Se não houver tokens válidos, vou criar um endpoint para gerar:**

```sql
-- Inserir token de teste (substitua 1 pelo seu companyId)
UPDATE Whatsapps 
SET token = 'test-token-whatsapp-2025' 
WHERE companyId = 1 
AND id = (SELECT MIN(id) FROM Whatsapps WHERE companyId = 1);
```

## 🎯 **Testar Token:**

### **No N8N, use:**
```
Authorization: Bearer test-token-whatsapp-2025
```

## 📝 **Verificar se WhatsApp existe:**
```sql
SELECT COUNT(*) FROM Whatsapps WHERE companyId = 1;
```

**Se retornar 0, não há WhatsApp cadastrado para a empresa.**