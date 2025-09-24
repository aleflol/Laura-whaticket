const axios = require('axios');

async function testLogin() {
  try {
    console.log('🔍 Testando login na API...');
    
    const response = await axios.post('http://localhost:8081/auth/login', {
      email: 'admin@admin.com',
      password: '123456'
    });

    console.log('✅ Login bem-sucedido!');
    console.log('📋 Dados da resposta:');
    console.log('- Token:', response.data.token ? 'Token gerado ✅' : 'Token não encontrado ❌');
    console.log('- Usuário:', response.data.user?.name || 'Nome não encontrado');
    console.log('- Email:', response.data.user?.email || 'Email não encontrado');
    console.log('- Profile:', response.data.user?.profile || 'Profile não encontrado');
    console.log('- Super:', response.data.user?.super || 'Super não encontrado');
    
    // Testar uma requisição autenticada
    if (response.data.token) {
      console.log('\n🔍 Testando requisição autenticada...');
      
      const authResponse = await axios.get('http://localhost:8081/queue', {
        headers: {
          'Authorization': `Bearer ${response.data.token}`
        }
      });
      
      console.log('✅ Requisição autenticada bem-sucedida!');
      console.log('📋 Status:', authResponse.status);
    }

  } catch (error) {
    console.error('❌ Erro no teste:');
    if (error.response) {
      console.error('- Status:', error.response.status);
      console.error('- Mensagem:', error.response.data?.error || error.response.data);
    } else {
      console.error('- Erro:', error.message);
    }
  }
}

testLogin();