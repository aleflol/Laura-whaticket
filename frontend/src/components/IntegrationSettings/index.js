import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { Settings, Link, CheckCircle, AlertCircle } from 'lucide-react';

const IntegrationSettings = () => {
  const [n8nWebhookUrl, setN8nWebhookUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    loadN8nConfig();
  }, []);

  const loadN8nConfig = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/integrations/n8n');
      setN8nWebhookUrl(data.webhookUrl || '');
    } catch (error) {
      console.error('Erro ao carregar configuração n8n:', error);
      toast.error('Erro ao carregar configurações');
    } finally {
      setLoading(false);
    }
  };

  const saveN8nConfig = async () => {
    if (!n8nWebhookUrl.trim()) {
      toast.error('URL do webhook é obrigatória');
      return;
    }

    if (!n8nWebhookUrl.startsWith('http')) {
      toast.error('URL deve começar com http:// ou https://');
      return;
    }

    try {
      setSaving(true);
      await api.put('/integrations/n8n', {
        webhookUrl: n8nWebhookUrl.trim()
      });
      toast.success('Configuração salva com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar configuração:', error);
      toast.error('Erro ao salvar configuração');
    } finally {
      setSaving(false);
    }
  };

  const testN8nConnection = async () => {
    if (!n8nWebhookUrl.trim()) {
      toast.error('Configure a URL do webhook primeiro');
      return;
    }

    // Verificar se a configuração foi salva
    try {
      const configResponse = await api.get('/integrations/n8n');
      if (!configResponse.data.webhookUrl) {
        toast.error('Salve a configuração do webhook antes de testar');
        return;
      }
    } catch (error) {
      toast.error('Erro ao verificar configuração. Salve primeiro.');
      return;
    }

    try {
      setLoading(true);
      setTestResult(null);

      // Teste simples - enviar uma requisição de teste
      const response = await api.post(`/integration/campaigns/1/search-leads`, {
        searchQuery: 'teste de conexão'
      });

      setTestResult({
        success: true,
        message: `Conexão estabelecida! ${response.data.totalSaved || 0} leads encontrados.`
      });
    } catch (error) {
      console.error('Erro no teste de conexão:', error);

      let errorMessage = 'Erro desconhecido';
      if (error.response?.data?.message) {
        // Usar mensagem específica do backend
        const backendMessage = error.response.data.message;
        if (backendMessage.includes('ERR_N8N_WEBHOOK_NOT_CONFIGURED')) {
          errorMessage = 'Webhook n8n não configurado. Salve a configuração primeiro.';
        } else if (backendMessage.includes('ERR_INVALID_N8N_RESPONSE')) {
          errorMessage = 'O webhook n8n não retornou um array válido de leads.';
        } else if (backendMessage.includes('ERR_N8N_REQUEST_FAILED')) {
          errorMessage = 'Erro ao conectar com o webhook n8n. Verifique a URL.';
        } else if (backendMessage.includes('ERR_SEARCH_QUERY_REQUIRED')) {
          errorMessage = 'Consulta de busca é obrigatória.';
        } else {
          errorMessage = backendMessage;
        }
      } else if (error.response?.status === 400) {
        errorMessage = 'Erro na configuração ou resposta do webhook';
      } else if (error.response?.status === 408) {
        errorMessage = 'Timeout - webhook não respondeu em 30 segundos';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Erro no servidor n8n';
      } else {
        errorMessage = error.message || 'Erro de conexão';
      }

      setTestResult({
        success: false,
        message: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            Configurações de Integração
          </CardTitle>
          <CardDescription>
            Configure integrações externas para automatizar a coleta de leads
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Configuração n8n */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Link className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold">Integração n8n</h3>
            </div>

            <div className="space-y-2">
              <Label htmlFor="n8n-webhook">URL do Webhook n8n</Label>
              <Input
                id="n8n-webhook"
                type="url"
                placeholder="https://seu-n8n-instance.com/webhook/lead-search"
                value={n8nWebhookUrl}
                onChange={(e) => setN8nWebhookUrl(e.target.value)}
                disabled={loading}
              />
              <p className="text-sm text-gray-600">
                Configure o webhook no n8n que receberá as buscas de leads e retornará os resultados.
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={saveN8nConfig}
                disabled={saving || loading}
                variant="default"
              >
                {saving ? 'Salvando...' : 'Salvar Configuração'}
              </Button>

              <Button
                onClick={testN8nConnection}
                disabled={loading || !n8nWebhookUrl.trim()}
                variant="outline"
              >
                {loading ? 'Testando...' : 'Testar Conexão'}
              </Button>
            </div>

            {testResult && (
              <Alert className={testResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                {testResult.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                )}
                <AlertDescription className={testResult.success ? 'text-green-800' : 'text-red-800'}>
                  {testResult.message}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Documentação */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Como configurar o n8n</h3>

            <div className="space-y-3 text-sm text-gray-700">
              <div>
                <strong>1. Crie um workflow no n8n</strong>
                <p>Configure um webhook trigger que receba requisições POST.</p>
              </div>

              <div>
                <strong>2. Configure os nós</strong>
                <p>Adicione nós para buscar leads (Google Maps, Instagram, Facebook, etc.) baseados no campo "query".</p>
              </div>

              <div>
                <strong>3. Formato de resposta</strong>
                <p>O webhook deve retornar um JSON array no formato:</p>
                <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
{`[
  {
    "nome": "Empresa X",
    "telefone": "+551199999999",
    "email": "opcional",
    "localizacao": "São Paulo"
  }
]`}
                </pre>
              </div>

              <div>
                <strong>4. Teste a integração</strong>
                <p>Use o botão "Testar Conexão" para verificar se está funcionando.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IntegrationSettings;