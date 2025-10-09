const axios = require('axios');

async function testProducts() {
  const baseURL = 'http://localhost:8081';
  
  try {
    console.log('Testando endpoint de listagem de produtos...');
    
    // Primeiro preciso fazer login para obter o token
    const loginResponse = await axios.post(`${baseURL}/auth/login`, {
      email: 'admin@admin.com', // Ajustar conforme necessário
      password: 'admin123'      // Ajustar conforme necessário
    });
    
    const token = loginResponse.data.token;
    console.log('Login realizado com sucesso');
    
    // Testar listagem de produtos
    const productsResponse = await axios.get(`${baseURL}/products`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Produtos encontrados:', productsResponse.data.count);
    console.log('Dados:', productsResponse.data);
    
  } catch (error) {
    console.error('Erro no teste:', error.response?.data || error.message);
  }
}

testProducts();