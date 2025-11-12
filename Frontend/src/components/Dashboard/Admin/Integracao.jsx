import { useEffect, useState } from 'react';
import {
    FaBolt,
    FaCheck,
    FaCopy,
    FaDatabase,
    FaExclamationTriangle,
    FaEye,
    FaEyeSlash,
    FaInfoCircle,
    FaLink,
    FaSave,
    FaSpinner,
    FaSync,
    FaTrash
} from 'react-icons/fa';
import integracaoService from '../../../services/integracaoService';

const Integracao = () => {
  const [config, setConfig] = useState(integracaoService.getDefaultConfig());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [status, setStatus] = useState('disconnected');
  const [sistemaInfo, setSistemaInfo] = useState(null);
  const [showSecret, setShowSecret] = useState(false);
  const [testando, setTestando] = useState(false);
  const [carregandoConfig, setCarregandoConfig] = useState(true);

  useEffect(() => {
    console.log('🔍 Inicializando componente de integração...');
    
    // 🔥 ATUALIZADO: Carregar configuração do backend
    const loadConfig = async () => {
      try {
        setCarregandoConfig(true);
        await integracaoService.init(); // Garantir que o service está inicializado
        const savedConfig = integracaoService.getConfig();
        setConfig(savedConfig);
        
        console.log('📋 Configuração carregada:', {
          sistemaCentralUrl: savedConfig.sistemaCentralUrl,
          clientId: savedConfig.clientId,
          ativo: savedConfig.ativo,
          id: savedConfig.id
        });
        
        // Verificar status automaticamente se já houver configuração ativa
        if (savedConfig.ativo && savedConfig.sistemaCentralUrl && savedConfig.clientId) {
          console.log('🔄 Verificando status da conexão automaticamente...');
          setTimeout(() => {
            verificarStatusConexao();
          }, 1000);
        } else {
          console.log('ℹ️ Nenhuma configuração ativa para verificação automática');
        }
      } catch (error) {
        console.error('❌ Erro ao carregar configuração:', error);
        showMessage('❌ Erro ao carregar configuração do servidor', 'error');
      } finally {
        setCarregandoConfig(false);
      }
    };
    
    loadConfig();
  }, []);

  const showMessage = (msg, type = 'info') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validarConfiguracao = () => {
    console.log('🔍 Validando configuração:', {
      sistemaCentralUrl: config.sistemaCentralUrl,
      clientId: config.clientId,
      redirectUrl: config.redirectUrl,
      ativo: config.ativo
    });
    
    if (!config.sistemaCentralUrl?.trim()) {
      showMessage('URL do sistema central é obrigatória', 'error');
      return false;
    }
    
    if (!config.clientId?.trim()) {
      showMessage('Client ID é obrigatório', 'error');
      return false;
    }
    
    if (!config.redirectUrl?.trim()) {
      showMessage('URL de redirecionamento é obrigatória', 'error');
      return false;
    }

    try {
      new URL(config.sistemaCentralUrl);
      new URL(config.redirectUrl);
    } catch (e) {
      showMessage('URLs devem ter formato válido (http:// ou https://)', 'error');
      return false;
    }

    return true;
  };

  const verificarStatusConexao = async () => {
    console.log('🔐 Verificando status da conexão...');
    
    if (!validarConfiguracao()) return;

    setLoading(true);
    try {
      const result = await integracaoService.validarConfiguracao(config);
      
      if (result.valid) {
        setStatus('connected');
        setSistemaInfo(result.data.sistema);
        showMessage('✅ Conexão estabelecida com sucesso! Sistema autorizado.', 'success');
        
        // 🔥 ATUALIZADO: Se a configuração atual não está ativa no BD, sugerir ativação
        if (!config.ativo) {
          showMessage('💡 Conexão válida! Clique em "Salvar Configuração" para ativar no sistema.', 'info');
        }
      } else {
        setStatus('disconnected');
        showMessage(`❌ ${result.error || 'Sistema não autorizado ou inválido'}`, 'error');
      }
    } catch (error) {
      setStatus('disconnected');
      showMessage('❌ Erro inesperado ao verificar conexão', 'error');
      console.error('💥 Erro:', error);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 ATUALIZADO: Salvar configuração no backend
  const salvarConfiguracao = async () => {
    if (!validarConfiguracao()) return;

    setLoading(true);
    try {
      const result = await integracaoService.saveConfig(config);
      
      if (result.success) {
        showMessage(result.message || '✅ Configuração salva com sucesso na Base de dados!', 'success');
        
        // Atualizar configuração local com possíveis dados do backend (como ID)
        if (result.configuracao) {
          setConfig(result.configuracao);
        }
        
        // Verificar conexão após salvar
        setTimeout(() => verificarStatusConexao(), 500);
      } else {
        showMessage(`❌ ${result.error || 'Erro ao salvar configuração'}`, 'error');
      }
    } catch (error) {
      showMessage('❌ Erro ao salvar configuração', 'error');
      console.error('💥 Erro:', error);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 ATUALIZADO: Limpar configuração do backend
  const limparConfiguracao = async () => {
    setLoading(true);
    try {
      const result = await integracaoService.clearConfig();
      
      if (result.success) {
        setConfig(integracaoService.getDefaultConfig());
        setStatus('disconnected');
        setSistemaInfo(null);
        showMessage(result.message || '⚙️ Configuração removida com sucesso', 'info');
      } else {
        showMessage(`❌ ${result.error || 'Erro ao limpar configuração'}`, 'error');
      }
    } catch (error) {
      showMessage('❌ Erro ao limpar configuração', 'error');
      console.error('💥 Erro:', error);
    } finally {
      setLoading(false);
    }
  };

  const testarIntegracao = () => {
    if (!validarConfiguracao()) return;

    setTestando(true);
    const loginUrl = integracaoService.getLoginUrl();
    
    if (loginUrl) {
      console.log('🔗 Abrindo URL de teste:', loginUrl);
      
      // Abrir em nova aba para teste
      const newWindow = window.open(loginUrl, '_blank');
      
      setTimeout(() => {
        setTestando(false);
        if (newWindow && !newWindow.closed) {
          showMessage('🔗 Página de login aberta em nova aba. Faça login para testar.', 'info');
        } else {
          showMessage('⚠️ Não foi possível abrir a página de login. Verifique se o popup foi bloqueado.', 'error');
        }
      }, 2000);
    } else {
      setTestando(false);
      showMessage('❌ Não foi possível gerar URL de teste. Verifique a configuração.', 'error');
    }
  };

  const copiarConfiguracao = () => {
    const configText = `URL do Sistema Central: ${config.sistemaCentralUrl}\nClient ID: ${config.clientId}\nURL de Redirecionamento: ${config.redirectUrl}${config.clientSecret ? `\nClient Secret: ${config.clientSecret}` : ''}\nStatus: ${config.ativo ? 'Ativo' : 'Inativo'}${config.id ? `\nID no BD: ${config.id}` : ''}`;
    
    navigator.clipboard.writeText(configText)
      .then(() => showMessage('📋 Configuração copiada para a área de transferência', 'success'))
      .catch(() => showMessage('❌ Erro ao copiar configuração', 'error'));
  };

  const configuracaoRapida = () => {
    const configRapida = integracaoService.aplicarConfiguracaoTeste();
    setConfig(configRapida);
    showMessage('⚡ Configuração de teste aplicada! Preencha o Client ID e clique em "Verificar Conexão".', 'success');
  };

  // 🔥 NOVO: Recarregar configuração do backend
  const recarregarConfiguracao = async () => {
    setCarregandoConfig(true);
    try {
      await integracaoService.loadConfigFromBackend();
      const savedConfig = integracaoService.getConfig();
      setConfig(savedConfig);
      showMessage('🔄 Configuração recarregada do servidor', 'success');
    } catch (error) {
      console.error('❌ Erro ao recarregar configuração:', error);
      showMessage('❌ Erro ao recarregar configuração', 'error');
    } finally {
      setCarregandoConfig(false);
    }
  };

  // 🔥 NOVO: Verificar status da configuração no BD
  const verificarStatusBD = async () => {
    setLoading(true);
    try {
      const status = await integracaoService.checkConfigStatus();
      if (status.success) {
        showMessage(`📊 Status: ${status.configuracoesAtivas} configuração(ões) ativa(s) de ${status.totalConfiguracoes} total`, 'info');
      } else {
        showMessage('❌ Erro ao verificar status do BD', 'error');
      }
    } catch (error) {
      showMessage('❌ Erro ao verificar status do BD', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Integração com Sistema Central</h1>
            <p className="text-gray-600">Configure a integração com o sistema centralizado de autenticação</p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`px-4 py-2 rounded-full font-semibold flex items-center gap-2 ${
              status === 'connected' 
                ? 'bg-green-100 text-green-800 border border-green-200' 
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}>
              {status === 'connected' ? <FaCheck /> : <FaExclamationTriangle />}
              {status === 'connected' ? 'Conectado' : 'Desconectado'}
            </div>
            <div className={`px-3 py-2 rounded-full font-semibold flex items-center gap-2 ${
              config.ativo 
                ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                : 'bg-gray-100 text-gray-800 border border-gray-200'
            }`}>
              <FaDatabase />
              {config.ativo ? 'BD Ativo' : 'BD Inativo'}
            </div>
          </div>
        </div>

        {/* Mensagem */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            messageType === 'error' ? 'bg-red-100 text-red-700 border border-red-200' :
            messageType === 'success' ? 'bg-green-100 text-green-700 border border-green-200' :
            'bg-blue-100 text-blue-700 border border-blue-200'
          }`}>
            <div className="flex items-center gap-2">
              {messageType === 'error' ? <FaExclamationTriangle /> : 
               messageType === 'success' ? <FaCheck /> : <FaInfoCircle />}
              {message}
            </div>
          </div>
        )}

        {/* Informações do Sistema Conectado */}
        {status === 'connected' && sistemaInfo && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
              <FaCheck /> Sistema Conectado com Sucesso
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div><strong>Nome:</strong> {sistemaInfo.nome}</div>
              <div><strong>Domínio:</strong> {sistemaInfo.dominio}</div>
              <div><strong>Client ID:</strong> <code className="bg-gray-100 px-1 rounded">{sistemaInfo.clientId}</code></div>
              <div><strong>Status:</strong> <span className={`px-2 py-1 rounded-full text-xs ${sistemaInfo.ativo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {sistemaInfo.ativo ? 'Ativo' : 'Inativo'}
              </span></div>
              {sistemaInfo.descricao && (
                <div className="md:col-span-2">
                  <strong>Descrição:</strong> {sistemaInfo.descricao}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Informações da Configuração no BD */}
        {config.id && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <FaDatabase /> Configuração Armazenada na Base de dados
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-blue-700">
              <div><strong>ID:</strong> {config.id}</div>
              <div><strong>Status:</strong> <span className={`px-2 py-1 rounded-full text-xs ${config.ativo ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                {config.ativo ? 'Ativo' : 'Inativo'}
              </span></div>
              <div><strong>Actualizado em:</strong> {config.atualizadoEm ? new Date(config.atualizadoEm).toLocaleString() : 'N/A'}</div>
            </div>
          </div>
        )}

        {/* Formulário de Configuração */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL do Sistema Central *
            </label>
            <input
              type="url"
              name="sistemaCentralUrl"
              value={config.sistemaCentralUrl}
              onChange={handleInputChange}
              placeholder="http://69.62.126.224:8086"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={carregandoConfig}
            />
            <p className="text-xs text-gray-500 mt-1">
              URL completa do sistema centralizado (incluindo http:// ou https://)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client ID *
              </label>
              <input
                type="text"
                name="clientId"
                value={config.clientId}
                onChange={handleInputChange}
                placeholder="Cole o Client ID fornecido pelo sistema central"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={carregandoConfig}
              />
              <p className="text-xs text-gray-500 mt-1">
                Fornecido pelo administrador do sistema central
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client Secret
              </label>
              <div className="relative">
                <input
                  type={showSecret ? "text" : "password"}
                  name="clientSecret"
                  value={config.clientSecret}
                  onChange={handleInputChange}
                  placeholder="Opcional - cole o Client Secret se fornecido"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={carregandoConfig}
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  disabled={carregandoConfig}
                >
                  {showSecret ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Fornecido pelo sistema central (opcional para teste)
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL de Redirecionamento *
            </label>
            <input
              type="url"
              name="redirectUrl"
              value={config.redirectUrl}
              onChange={handleInputChange}
              placeholder="http://69.62.126.224:86/callback"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={carregandoConfig}
            />
            <p className="text-xs text-gray-500 mt-1">
              URL para onde os usuários serão redirecionados após login/cadastro no sistema central
            </p>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={salvarConfiguracao}
            disabled={loading || carregandoConfig}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
          >
            {loading ? <FaSpinner className="animate-spin" /> : <FaSave />}
            {loading ? 'Salvando...' : 'Salvar no BD'}
          </button>

          <button
            onClick={verificarStatusConexao}
            disabled={loading || carregandoConfig}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-green-300 transition-colors"
          >
            {loading ? <FaSpinner className="animate-spin" /> : <FaLink />}
            {loading ? 'Verificando...' : 'Verificar Conexão'}
          </button>

          <button
            onClick={configuracaoRapida}
            disabled={carregandoConfig}
            className="flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 disabled:bg-orange-300 transition-colors"
          >
            <FaBolt />
            Configuração Rápida
          </button>

          {status === 'connected' && (
            <button
              onClick={testarIntegracao}
              disabled={testando || carregandoConfig}
              className="flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 disabled:bg-purple-300 transition-colors"
            >
              {testando ? <FaSpinner className="animate-spin" /> : 'Testar Integração'}
              {testando ? 'Abrindo...' : 'Testar Integração'}
            </button>
          )}

          <button
            onClick={copiarConfiguracao}
            disabled={carregandoConfig}
            className="flex items-center gap-2 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 disabled:bg-gray-300 transition-colors"
          >
            <FaCopy />
            Copiar Config
          </button>

          <button
            onClick={recarregarConfiguracao}
            disabled={carregandoConfig}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors"
          >
            <FaSync className={carregandoConfig ? 'animate-spin' : ''} />
            Recarregar
          </button>

          <button
            onClick={verificarStatusBD}
            disabled={loading}
            className="flex items-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 disabled:bg-teal-300 transition-colors"
          >
            <FaDatabase />
            Status BD
          </button>

          <button
            onClick={limparConfiguracao}
            disabled={loading || carregandoConfig}
            className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 disabled:bg-red-300 transition-colors"
          >
            <FaTrash />
            Limpar Tudo
          </button>
        </div>

        {/* Indicador de Carregamento */}
        {carregandoConfig && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 text-blue-700">
              <FaSpinner className="animate-spin" />
              <span>Carregando configuração do servidor...</span>
            </div>
          </div>
        )}

        {/* Instruções */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
            <FaInfoCircle /> Como configurar a integração:
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-blue-700">
            <li>Obtenha o <strong>Client ID</strong> do administrador do sistema central</li>
            <li>Preencha os campos obrigatórios (*) no formulário acima</li>
            <li>Clique em <strong>"Salvar no BD"</strong> para guardar no banco de dados</li>
            <li>Clique em <strong>"Verificar Conexão"</strong> para testar</li>
            <li>Se conectar, clique em <strong>"Testar Integração"</strong> para abrir o login</li>
            <li>Após login no sistema central, você será redirecionado de volta</li>
          </ol>
          <div className="mt-3 p-3 bg-blue-100 rounded-lg">
            <p className="text-sm text-blue-800 font-semibold">💡 Novidade:</p>
            <p className="text-sm text-blue-700">As configurações agora são salvas no <strong>banco de dados</strong> e persistem entre diferentes navegadores!</p>
          </div>
        </div>

        {/* Status da Integração */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-2">Status da Integração:</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div>
              <strong>Autenticação:</strong>{' '}
              <span className={status === 'connected' ? 'text-green-600' : 'text-red-600'}>
                {status === 'connected' ? 'Centralizada' : 'Local'}
              </span>
            </div>
            <div>
              <strong>Armazenamento:</strong>{' '}
              <span className={config.id ? 'text-green-600' : 'text-gray-600'}>
                {config.id ? 'Banco de Dados' : 'LocalStorage'}
              </span>
            </div>
            <div>
              <strong>Login:</strong>{' '}
              <span className={status === 'connected' ? 'text-green-600' : 'text-gray-600'}>
                {status === 'connected' ? 'Redirecionar' : 'Local'}
              </span>
            </div>
            <div>
              <strong>Configuração:</strong>{' '}
              <span className={config.ativo ? 'text-green-600' : 'text-yellow-600'}>
                {config.ativo ? 'Ativa' : 'Inativa'}
              </span>
            </div>
          </div>
        </div>

        {/* Informações de Debug (apenas desenvolvimento) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-2">🔧 Debug Info:</h4>
            <div className="text-xs text-yellow-700 font-mono">
              <div>Config ID: {config.id || 'null'}</div>
              <div>Ativo: {config.ativo ? 'true' : 'false'}</div>
              <div>Carregando: {carregandoConfig ? 'true' : 'false'}</div>
              <div>Loading: {loading ? 'true' : 'false'}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Integracao;