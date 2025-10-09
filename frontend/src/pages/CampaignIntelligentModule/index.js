import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Input } from '../../components/ui/input';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { 
  BarChart3, 
  Users, 
  MessageSquare, 
  TrendingUp,
  Zap,
  Brain,
  Target,
  RefreshCw,
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  Phone,
  Mail,
  MessageCircle,
  Send,
  Clock,
  Package,
  CheckCircle
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';

// CSS customizado para as tabs seguindo o design system
const tabsCustomStyles = `
  .custom-tabs-trigger {
    color: #5E5E5E;
    background-color: #FFFFFF;
    border: 1px solid #DDDDDD;
  }
  
  .custom-tabs-trigger[data-state="active"],
  .custom-tabs-trigger[aria-selected="true"] {
    background-color: #00142a !important;
    color: #FFFFFF !important;
    border-color: #00142a !important;
    box-shadow: 0px 1px 2px 0px rgba(16,24,40,0.05);
  }
  
  .custom-tabs-trigger:hover:not([data-state="active"]):not([aria-selected="true"]) {
    background-color: #F9F9F9 !important;
    color: #00142a !important;
    border-color: #00142a !important;
  }
`;

/* VERSÃO ALTERNATIVA COM COR DOURADA - descomente para usar:
const tabsCustomStyles = \`
  .custom-tabs-trigger {
    color: #5E5E5E;
    background-color: #FFFFFF;
    border: 1px solid #DDDDDD;
  }
  
  .custom-tabs-trigger[data-state="active"] {
    background-color: #b48032 !important;
    color: #FFFFFF !important;
    border-color: #b48032 !important;
    box-shadow: 0px 1px 2px 0px rgba(16,24,40,0.05);
  }
  
  .custom-tabs-trigger:hover:not([data-state="active"]) {
    background-color: #FFF8E6 !important;
    color: #b48032 !important;
    border-color: #b48032 !important;
  }
\`;
*/

const CampaignIntelligentModuleContent = () => {
  const { campaignId } = useParams();
  
  // Estado da campanha
  const [campaign, setCampaign] = useState(null);
  const [metrics, setMetrics] = useState({
    totalContacts: 0,
    activeContacts: 0,
    responseRate: 0,
    conversionRate: 0
  });
  const [loading, setLoading] = useState(true);
  
  // Estado para gestão de leads
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchingLeads, setSearchingLeads] = useState(false);
  
  // Estado para controlar a tab ativa
  const [activeTab, setActiveTab] = useState('leads');
  
  useEffect(() => {
    // Carregamento de dados da campanha
    const loadCampaignData = async () => {
      try {
        setLoading(true);
        
        // Dados da campanha
        setCampaign({
          id: campaignId || 'demo',
          name: `Campanha Inteligente #${campaignId || 'demo'}`,
          status: 'active',
          createdAt: new Date().toISOString()
        });
        
        setMetrics({
          totalContacts: 0,
          activeContacts: 0,
          responseRate: 0,
          conversionRate: 0
        });
      } catch (error) {
        console.error('Erro ao carregar dados da campanha:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCampaignData();
    loadLeads();
  }, [campaignId]);

  // Função para buscar leads via n8n
  const handleIntelligentSearch = async () => {
    if (!searchQuery.trim()) {
      toast.warning('Digite um termo de busca');
      return;
    }

    try {
      setSearchingLeads(true);
      
      // Fazer requisição POST para o n8n
      const response = await api.post('/integration/search-leads', {
        campaignId: campaignId || 'demo',
        searchQuery: searchQuery.trim()
      });

      console.log('Resposta da API:', response.data);

      // Processar resposta da API
      const { leads: newLeads, success, total, duplicates } = response.data;

      if (success && Array.isArray(newLeads) && newLeads.length > 0) {
        // Converter formato da API para formato do frontend
        const processedLeads = newLeads.map((lead) => ({
          id: Date.now() + Math.random(),
          name: lead.nome || lead.name || 'Lead sem nome',
          phone: lead.telefone || lead.phone || lead.number || '',
          email: lead.email || '',
          location: lead.localizacao || lead.location || '',
          status: 'active',
          lastContact: new Date().toISOString(),
          tags: ['n8n'],
          source: 'n8n Search'
        }));

        // Recarregar lista completa do banco ao invés de adicionar manualmente
        await loadLeads();
        
        // Mensagem de sucesso com informações sobre duplicatas
        let message = `🎉 ${processedLeads.length} novos leads encontrados e salvos!`;
        if (duplicates > 0) {
          message += ` (${duplicates} duplicatas ignoradas)`;
        }
        toast.success(message);
      } else {
        // Verificar se houve apenas duplicatas
        if (duplicates > 0) {
          toast.warning(`Encontrados ${duplicates} leads, mas todos já existem na lista`);
        } else {
          toast.warning('Nenhum lead encontrado para esta busca');
        }
      }
      
      setSearchQuery('');
    } catch (error) {
      console.error('Erro ao buscar leads via n8n:', error);
      
      // Tratamento específico de erros
      if (error.response?.status === 400 && error.response?.data?.error?.includes('N8N_WEBHOOK_NOT_CONFIGURED')) {
        toast.error('❌ Webhook n8n não configurado. Configure em Integrações.');
      } else if (error.response?.status === 408) {
        toast.error('⏱️ Timeout na busca. O n8n pode estar lento.');
      } else if (error.response?.data?.error) {
        toast.error(`Erro: ${error.response.data.error}`);
      } else {
        toast.error('Erro ao conectar com o n8n. Verifique as configurações.');
      }
    } finally {
      setSearchingLeads(false);
    }
  };

  const loadLeads = async () => {
    try {
      setLeadsLoading(true);
      
      console.log('Carregando leads para campaignId:', campaignId || 'demo');
      
      // Carregar leads salvos no banco
      const response = await api.get(`/integration/campaigns/${campaignId || 'demo'}/leads`);
      
      console.log('Resposta da API de leads:', response.data);
      
      if (response.data.success) {
        const existingLeads = response.data.leads.map(lead => ({
          id: lead.id,
          name: lead.name,
          phone: lead.phone,
          email: lead.email || '',
          location: lead.location || '',
          status: 'active',
          lastContact: lead.createdAt,
          tags: [lead.source || 'manual'],
          source: lead.source || 'manual',
          leadListName: lead.leadListName
        }));
        
        setLeads(existingLeads);
        setFilteredLeads(existingLeads);
        
        console.log(`${existingLeads.length} leads carregados do banco de dados`);
        
        if (existingLeads.length > 0) {
          toast.success(`${existingLeads.length} leads carregados`);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar leads:', error);
      
      if (error.response?.status === 404) {
        console.log('Nenhum lead encontrado (404)');
      } else if (error.response?.status === 500) {
        console.error('Erro interno do servidor:', error.response?.data);
        toast.error('Erro interno do servidor ao carregar leads');
      } else {
        console.error('Erro desconhecido:', error.message);
        toast.error('Erro ao carregar lista de leads');
      }
      
      // Se der erro, mantém lista vazia
      setLeads([]);
      setFilteredLeads([]);
    } finally {
      setLeadsLoading(false);
    }
  };

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredLeads(leads);
    } else {
      const filtered = leads.filter(lead =>
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone.includes(searchTerm) ||
        (lead.email && lead.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (lead.location && lead.location.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredLeads(filtered);
    }
  }, [searchTerm, leads]);

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F9F9F9' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-2 mb-8">
            <Skeleton className="h-8 w-[300px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border shadow-sm p-6" style={{ borderColor: '#DDDDDD' }}>
                <Skeleton className="h-4 w-[100px] mb-2" />
                <Skeleton className="h-8 w-[60px] mb-1" />
                <Skeleton className="h-3 w-[80px]" />
              </div>
            ))}
          </div>
          
          <div className="mt-8">
            <Skeleton className="h-[400px] w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F9F9F9' }}>
      <style>{tabsCustomStyles}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#1E1E1E' }}>
              {campaign?.name || 'Campanhas Inteligentes'}
            </h1>
            <p className="text-sm" style={{ color: '#5E5E5E' }}>
              Dashboard inteligente com insights automatizados e métricas em tempo real
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="bg-white border rounded-full px-3 py-1 flex items-center gap-2" 
                 style={{ borderColor: '#DDDDDD', backgroundColor: '#E0FAD0' }}>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#00CC00' }}></div>
              <span className="text-sm font-medium" style={{ color: '#007000' }}>Ativa</span>
            </div>
            <button 
              className="bg-white border rounded-full px-4 py-2 flex items-center gap-2 hover:shadow-sm transition-shadow"
              style={{ borderColor: '#DDDDDD' }}
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="w-4 h-4" style={{ color: '#5E5E5E' }} />
              <span className="text-sm" style={{ color: '#5E5E5E' }}>Atualizar</span>
            </button>
          </div>
        </div>

        {/* Métricas Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {/* Total de Contatos */}
          <div className="bg-white rounded-xl border shadow-sm p-6 hover:shadow-md transition-shadow duration-200" 
               style={{ borderColor: '#DDDDDD', borderLeft: '4px solid #00142a' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#5E5E5E' }}>
                  Total de Contatos
                </p>
                <p className="text-2xl font-bold" style={{ color: '#00142a' }}>
                  {leads.length.toLocaleString()}
                </p>
                <p className="text-xs mt-1" style={{ color: '#5E5E5E' }}>
                  Total de leads coletados
                </p>
              </div>
              <Users className="h-8 w-8" style={{ color: '#00142a' }} />
            </div>
          </div>

          {/* Contatos Ativos */}
          <div className="bg-white rounded-xl border shadow-sm p-6 hover:shadow-md transition-shadow duration-200" 
               style={{ borderColor: '#DDDDDD', borderLeft: '4px solid #00CC00' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#5E5E5E' }}>
                  Leads com Telefone
                </p>
                <p className="text-2xl font-bold" style={{ color: '#00CC00' }}>
                  {leads.filter(lead => lead.phone).length.toLocaleString()}
                </p>
                <p className="text-xs mt-1" style={{ color: '#5E5E5E' }}>
                  {leads.length > 0 ? ((leads.filter(lead => lead.phone).length / leads.length) * 100).toFixed(1) : 0}% com telefone
                </p>
              </div>
              <MessageSquare className="h-8 w-8" style={{ color: '#00CC00' }} />
            </div>
          </div>

          {/* Taxa de Resposta */}
          <div className="bg-white rounded-xl border shadow-sm p-6 hover:shadow-md transition-shadow duration-200" 
               style={{ borderColor: '#DDDDDD', borderLeft: '4px solid #b48032' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#5E5E5E' }}>
                  Leads com Email
                </p>
                <p className="text-2xl font-bold" style={{ color: '#b48032' }}>
                  {leads.filter(lead => lead.email).length.toLocaleString()}
                </p>
                <p className="text-xs mt-1" style={{ color: '#5E5E5E' }}>
                  {leads.length > 0 ? ((leads.filter(lead => lead.email).length / leads.length) * 100).toFixed(1) : 0}% com email
                </p>
              </div>
              <TrendingUp className="h-8 w-8" style={{ color: '#b48032' }} />
            </div>
          </div>

          {/* Taxa de Conversão */}
          <div className="bg-white rounded-xl border shadow-sm p-6 hover:shadow-md transition-shadow duration-200" 
               style={{ borderColor: '#DDDDDD', borderLeft: '4px solid #FFCC00' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#5E5E5E' }}>
                  Leads com Localização
                </p>
                <p className="text-2xl font-bold" style={{ color: '#FFCC00' }}>
                  {leads.filter(lead => lead.location).length.toLocaleString()}
                </p>
                <p className="text-xs mt-1" style={{ color: '#5E5E5E' }}>
                  {leads.length > 0 ? ((leads.filter(lead => lead.location).length / leads.length) * 100).toFixed(1) : 0}% com localização
                </p>
              </div>
              <Target className="h-8 w-8" style={{ color: '#FFCC00' }} />
            </div>
          </div>
        </div>

        {/* Tabs de Conteúdo */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList 
            className="grid w-full grid-cols-2 p-1"
            style={{ backgroundColor: '#F9F9F9', borderRadius: '100px', padding: '4px' }}
          >
            <TabsTrigger 
              value="leads" 
              className="custom-tabs-trigger flex items-center gap-2 transition-all duration-200"
              style={{ 
                borderRadius: '100px',
                padding: '10px 16px',
                fontSize: '16px',
                fontWeight: 'medium'
              }}
            >
              <Users className="w-4 h-4" />
              Gestão de Leads
            </TabsTrigger>
            <TabsTrigger 
              value="reports" 
              className="custom-tabs-trigger flex items-center gap-2 transition-all duration-200"
              style={{ 
                borderRadius: '100px',
                padding: '10px 16px',
                fontSize: '16px',
                fontWeight: 'medium'
              }}
            >
              <BarChart3 className="w-4 h-4" />
              Relatórios
            </TabsTrigger>
          </TabsList>

          {/* Tab Content: Leads */}
          <TabsContent value="leads" className="space-y-4">
            {/* Busca Inteligente */}
            <div className="bg-white rounded-xl border shadow-sm p-6" style={{ borderColor: '#DDDDDD' }}>
              <div className="flex items-center gap-3 mb-4">
                <Brain className="w-6 h-6" style={{ color: '#00142a' }} />
                <h3 className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
                  Busca Inteligente de Leads
                </h3>
              </div>
              
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    placeholder="Digite palavras-chave para buscar leads (ex: 'imobiliária São Paulo')"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg"
                  />
                </div>
                <Button
                  onClick={handleIntelligentSearch}
                  disabled={searchingLeads}
                  className="px-6 rounded-full"
                  style={{ backgroundColor: '#00142a', borderRadius: '100px', color: 'white' }}
                >
                  {searchingLeads ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  {searchingLeads ? 'Buscando...' : 'Buscar'}
                </Button>
              </div>
              
              <p className="text-sm mt-2" style={{ color: '#5E5E5E' }}>
                Use nossa IA para encontrar leads qualificados automaticamente através do n8n
              </p>
            </div>

            {/* Lista de Leads */}
            <div className="bg-white rounded-xl border shadow-sm" style={{ borderColor: '#DDDDDD' }}>
              <div className="p-6 border-b" style={{ borderColor: '#DDDDDD' }}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
                    Leads Coletados
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-sm" style={{ color: '#5E5E5E' }}>
                      {filteredLeads.length} leads
                    </span>
                  </div>
                </div>
                
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: '#9A9A9A' }} />
                  <Input
                    placeholder="Buscar por nome, telefone ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 rounded-lg"
                  />
                </div>
              </div>
              
              <div className="overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50" style={{ backgroundColor: '#F9F9F9' }}>
                      <TableHead className="font-semibold text-sm" style={{ color: '#1E1E1E' }}>Nome</TableHead>
                      <TableHead className="font-semibold text-sm" style={{ color: '#1E1E1E' }}>Telefone</TableHead>
                      <TableHead className="font-semibold text-sm" style={{ color: '#1E1E1E' }}>Email</TableHead>
                      <TableHead className="font-semibold text-sm" style={{ color: '#1E1E1E' }}>Localização</TableHead>
                      <TableHead className="w-[50px] font-semibold text-sm" style={{ color: '#1E1E1E' }}>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leadsLoading ? (
                      [...Array(5)].map((_, i) => (
                        <TableRow key={i}>
                          <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-[140px]" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-[160px]" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-[30px]" /></TableCell>
                        </TableRow>
                      ))
                    ) : filteredLeads.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-12">
                          <div className="flex flex-col items-center gap-3">
                            <Users className="w-12 h-12" style={{ color: '#9A9A9A' }} />
                            <div>
                              <h3 className="font-medium mb-1" style={{ color: '#1E1E1E' }}>
                                {searchTerm ? 'Nenhum lead encontrado' : 'Nenhum lead cadastrado'}
                              </h3>
                              <p className="text-sm" style={{ color: '#5E5E5E' }}>
                                {searchTerm 
                                  ? 'Tente ajustar os filtros de busca' 
                                  : 'Use a busca inteligente acima para encontrar novos leads'}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredLeads.map((lead) => (
                        <TableRow 
                          key={lead.id} 
                          className="hover:bg-gray-50"
                        >
                          <TableCell className="font-medium" style={{ color: '#1E1E1E' }}>
                            <div className="flex flex-col">
                              <span>{lead.name}</span>
                              {lead.leadListName && (
                                <span className="text-xs text-gray-500 mt-1">
                                  {lead.leadListName}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm" style={{ color: '#5E5E5E' }}>
                              {lead.phone && (
                                <div className="flex items-center gap-1">
                                  <Phone className="w-3 h-3" />
                                  {lead.phone}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm" style={{ color: '#5E5E5E' }}>
                              {lead.email || '-'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm" style={{ color: '#5E5E5E' }}>
                              {lead.location || '-'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-gray-100 h-9 w-9 p-0">
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-white border rounded-lg shadow-md">
                                <DropdownMenuItem className="hover:bg-gray-50">
                                  <MessageCircle className="w-4 h-4 mr-2" />
                                  Enviar Mensagem
                                </DropdownMenuItem>
                                <DropdownMenuItem className="hover:bg-gray-50">
                                  <Phone className="w-4 h-4 mr-2" />
                                  Fazer Ligação
                                </DropdownMenuItem>
                                <DropdownMenuItem className="hover:bg-gray-50">
                                  <Mail className="w-4 h-4 mr-2" />
                                  Enviar Email
                                </DropdownMenuItem>
                                <DropdownMenuItem className="hover:bg-gray-50">
                                  <Users className="w-4 h-4 mr-2" />
                                  Ver Perfil
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          {/* Tab Content: Reports */}
          <TabsContent value="reports" className="space-y-4">
            <div className="bg-white rounded-xl border shadow-sm p-6" style={{ borderColor: '#DDDDDD' }}>
              <h3 className="text-lg font-semibold mb-2" style={{ color: '#1E1E1E' }}>
                Relatórios Avançados
              </h3>
              <p className="text-sm mb-6" style={{ color: '#5E5E5E' }}>
                Métricas detalhadas e análises de performance da campanha
              </p>
              
              <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg" style={{ borderColor: '#DDDDDD' }}>
                <div className="text-center space-y-2">
                  <BarChart3 className="w-12 h-12 mx-auto" style={{ color: '#9A9A9A' }} />
                  <h3 className="font-semibold" style={{ color: '#1E1E1E' }}>Relatórios</h3>
                  <p className="text-sm max-w-md" style={{ color: '#5E5E5E' }}>
                    Gráficos interativos, exportação de dados e insights 
                    detalhados sobre o desempenho da sua campanha.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CampaignIntelligentModuleContent;